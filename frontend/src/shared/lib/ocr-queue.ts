import { getCloudflareContext } from '@opennextjs/cloudflare';
import { and, asc, eq, isNull, lte, ne, or } from 'drizzle-orm';
import { PDFDocument } from 'pdf-lib';

import { db } from '@/core/db';
import { documents, translationTasks } from '@/config/db/schema';
import {
  BaiduDocTranslateError,
  createBaiduLlmDocTranslation,
  hasBaiduDocTranslateCredentials,
  normalizeBaiduOutputFormat,
  queryBaiduLlmDocTranslation,
  type BaiduDocOutputFormat,
} from '@/shared/lib/baidu-llm-doc-translate';
import { processDocConvertJob } from '@/shared/lib/doc-convert-process';
import { isWorkersRuntime } from '@/shared/lib/env';
import { processOcrTaskExport } from '@/shared/lib/ocr-export-queue';
import { toPublicOcrErrorMessage } from '@/shared/lib/ocr-public-error';
import {
  estimateTranslatedPages,
  getTranslateCreditsPerPage,
  isTranslateCreditsEnabled,
} from '@/shared/lib/translate-billing';
import { getObjectBody, putObject } from '@/shared/lib/translate-r2';
import { tryGetAlsCfEnv } from '@/shared/lib/worker-runtime-env';
import {
  consumeCredits,
  CreditTransactionScene,
} from '@/shared/models/credit';

export type OcrPipelineQueueBody =
  | {
      type: 'ocr_pipeline';
      taskId: string;
    }
  | {
      type: 'ocr_export_generate';
      taskId: string;
      exportId: string;
      format: 'pdf' | 'md' | 'html';
      pdfMode?: 'vector_shrink_only' | 'raster_snapshot';
    }
  | {
      type: 'doc_convert_poll';
      taskId: string;
    };

export type OcrStage = 'baidu_doc_submit' | 'baidu_doc_poll' | 'completed';

const DEFAULT_OCR_BATCH_SIZE = Math.min(
  2,
  Math.max(1, Number(process.env.OCR_DISPATCH_BATCH_SIZE || '2') || 2)
);
const OCR_TASK_TIMEOUT_MS = 20 * 60 * 1000;
const DEFAULT_MAX_ATTEMPTS = Math.max(
  1,
  Number(process.env.OCR_PIPELINE_MAX_ATTEMPTS || '4') || 4
);
const TASK_LEASE_MS = 25_000;
const POLL_THROTTLE_MS = 4_500;

const BAIDU_DOC_HANDLE_PREFIX = 'baidu_doc:';
const BAIDU_DOC_CFG_PREFIX = 'baidu_doc_cfg:';

export function encodeBaiduDocConfig(
  format: BaiduDocOutputFormat,
  transImage: 0 | 1 = 1
): string {
  return `${BAIDU_DOC_CFG_PREFIX}${normalizeBaiduOutputFormat(format)}:img${transImage === 0 ? '0' : '1'}`;
}

export function encodeBaiduDocHandle(
  baiduTaskId: string,
  format: BaiduDocOutputFormat,
  transImage: 0 | 1 = 1
): string {
  return `${BAIDU_DOC_HANDLE_PREFIX}${baiduTaskId}:${normalizeBaiduOutputFormat(format)}:img${transImage === 0 ? '0' : '1'}`;
}

export function parseBaiduDocHandle(raw: string | null | undefined): {
  baiduTaskId: string | null;
  outputFormat: BaiduDocOutputFormat;
  transImage: 0 | 1;
  isInternalMarker: boolean;
} {
  const s = (raw ?? '').trim();
  if (s.startsWith(BAIDU_DOC_HANDLE_PREFIX)) {
    const rest = s.slice(BAIDU_DOC_HANDLE_PREFIX.length);
    const parts = rest.split(':');
    const baiduTaskId = parts[0]?.trim() || null;
    const outputFormat = normalizeBaiduOutputFormat(parts[1]);
    const transImage: 0 | 1 = parts[2] === 'img0' ? 0 : 1;
    return { baiduTaskId, outputFormat, transImage, isInternalMarker: true };
  }
  if (s.startsWith(BAIDU_DOC_CFG_PREFIX)) {
    const rest = s.slice(BAIDU_DOC_CFG_PREFIX.length);
    const parts = rest.split(':');
    const fmt = normalizeBaiduOutputFormat(parts[0]);
    const transImage: 0 | 1 = parts[1] === 'img0' ? 0 : 1;
    return {
      baiduTaskId: null,
      outputFormat: fmt,
      transImage,
      isInternalMarker: true,
    };
  }
  return {
    baiduTaskId: null,
    outputFormat: 'docx',
    transImage: 1,
    isInternalMarker: false,
  };
}

export function isInternalBaiduDocMarker(raw: string | null | undefined): boolean {
  return parseBaiduDocHandle(raw).isInternalMarker;
}

export function ocrDispatchBatchSize(): number {
  return Math.min(
    2,
    Math.max(1, Number(process.env.OCR_DISPATCH_BATCH_SIZE || '2') || 2)
  );
}

function nowIso(): string {
  return new Date().toISOString();
}

type QueueBinding = {
  send: (message: unknown, options?: { delaySeconds?: number }) => Promise<void>;
};

type QueueSendResult = {
  ok: boolean;
  reason?: string;
  errorName?: string;
  errorMessage?: string;
};

function getQueueBindingFromContext(): QueueBinding | null {
  try {
    const alsEnv = tryGetAlsCfEnv();
    const qAls = alsEnv?.OCR_PIPELINE_QUEUE as QueueBinding | undefined;
    if (qAls && typeof qAls.send === 'function') return qAls;
  } catch {
    // ignore
  }
  try {
    const ctx = getCloudflareContext() as unknown as {
      env?: { OCR_PIPELINE_QUEUE?: QueueBinding };
    };
    const q = ctx?.env?.OCR_PIPELINE_QUEUE;
    if (q && typeof q.send === 'function') return q;
  } catch {
    // ignore
  }
  return null;
}

function classifyEnqueueError(err: unknown): string {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (msg.includes('rate') || msg.includes('429')) return 'enqueue_rate_limited';
  if (msg.includes('timeout')) return 'enqueue_timeout';
  return 'enqueue_runtime_error';
}

function sanitizeErrorForLog(err: unknown): {
  errorName?: string;
  errorMessage?: string;
} {
  if (!(err instanceof Error)) {
    return { errorMessage: String(err).slice(0, 300) };
  }
  return {
    errorName: err.name?.slice(0, 80),
    errorMessage: err.message?.slice(0, 300),
  };
}

export function scheduleOcrDispatchInBackground(
  work: () => Promise<unknown>
): void {
  const running = work();
  if (isWorkersRuntime()) {
    try {
      const ctx = getCloudflareContext() as unknown as {
        ctx?: { waitUntil?: (p: Promise<unknown>) => void };
      };
      if (ctx?.ctx?.waitUntil) {
        ctx.ctx.waitUntil(running);
        return;
      }
    } catch {
      // fall through
    }
  }
  void running.catch((e) =>
    console.error(
      '[baidu-doc/pipeline] background_dispatch_failed',
      e instanceof Error ? e.message : String(e)
    )
  );
}

export async function enqueueOcrTask(taskId: string): Promise<void> {
  await db()
    .update(translationTasks)
    .set({
      status: 'queued',
      progressStage: 'baidu_doc_submit',
      progressPercent: 10,
      fcNextAttemptAt: new Date(),
      fcInvokeLeaseUntil: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(translationTasks.id, taskId),
        ne(translationTasks.status, 'cancelled')
      )
    );
}

export async function sendOcrPipelineQueueMessage(
  taskId: string,
  opts?: { delaySeconds?: number }
): Promise<QueueSendResult> {
  try {
    const q = getQueueBindingFromContext();
    if (!q || typeof q.send !== 'function') {
      return { ok: false, reason: 'binding_unavailable' };
    }
    const payload: OcrPipelineQueueBody = { type: 'ocr_pipeline', taskId };
    if (opts?.delaySeconds && opts.delaySeconds > 0) {
      await q.send(payload, { delaySeconds: Math.min(300, Math.ceil(opts.delaySeconds)) });
    } else {
      await q.send(payload);
    }
    return { ok: true };
  } catch (e) {
    const reason = classifyEnqueueError(e);
    const sanitized = sanitizeErrorForLog(e);
    console.warn(
      '[baidu-doc/queue] enqueue_failed',
      JSON.stringify({ task_id: taskId, reason, ...sanitized })
    );
    return { ok: false, reason, ...sanitized };
  }
}

export async function sendOcrExportQueueMessage(params: {
  taskId: string;
  exportId: string;
  format: 'pdf' | 'md' | 'html';
  pdfMode?: 'vector_shrink_only' | 'raster_snapshot';
}): Promise<QueueSendResult> {
  try {
    const q = getQueueBindingFromContext();
    if (!q || typeof q.send !== 'function') {
      return { ok: false, reason: 'binding_unavailable' };
    }
    await q.send({
      type: 'ocr_export_generate',
      taskId: params.taskId,
      exportId: params.exportId,
      format: params.format,
      pdfMode: params.pdfMode,
    });
    return { ok: true };
  } catch (e) {
    const reason = classifyEnqueueError(e);
    const sanitized = sanitizeErrorForLog(e);
    return { ok: false, reason, ...sanitized };
  }
}

export async function sendDocConvertPollQueueMessage(
  taskId: string
): Promise<QueueSendResult> {
  try {
    const q = getQueueBindingFromContext();
    if (!q || typeof q.send !== 'function') {
      return { ok: false, reason: 'binding_unavailable' };
    }
    await q.send({ type: 'doc_convert_poll', taskId });
    return { ok: true };
  } catch (e) {
    const reason = classifyEnqueueError(e);
    const sanitized = sanitizeErrorForLog(e);
    return { ok: false, reason, ...sanitized };
  }
}

async function acquireTaskAdvanceLease(
  taskId: string,
  options?: { respectNextAttemptAt?: boolean }
): Promise<boolean> {
  const now = new Date();
  const leaseUntil = new Date(now.getTime() + TASK_LEASE_MS);
  const conditions = [
    eq(translationTasks.id, taskId),
    or(
      eq(translationTasks.status, 'queued'),
      eq(translationTasks.status, 'processing')
    ),
    or(
      isNull(translationTasks.fcInvokeLeaseUntil),
      lte(translationTasks.fcInvokeLeaseUntil, now)
    ),
  ];
  if (options?.respectNextAttemptAt) {
    conditions.push(
      or(
        isNull(translationTasks.fcNextAttemptAt),
        lte(translationTasks.fcNextAttemptAt, now)
      )
    );
  }
  const updated = await db()
    .update(translationTasks)
    .set({
      fcInvokeLeaseUntil: leaseUntil,
      fcLastInvokedAt: now,
      updatedAt: now,
    })
    .where(and(...conditions))
    .returning({ id: translationTasks.id });
  return updated.length > 0;
}

async function releaseTaskLease(taskId: string): Promise<void> {
  await db()
    .update(translationTasks)
    .set({
      fcInvokeLeaseUntil: null,
      updatedAt: new Date(),
    })
    .where(eq(translationTasks.id, taskId))
    .catch(() => {});
}

async function resolveBilledPageCount(params: {
  pageRange: string | null;
  documentPageCount: number | null;
  filename: string;
  sourceObjectKey: string;
}): Promise<number> {
  if (/\.(png|jpe?g|bmp|webp)$/i.test(params.filename)) {
    return 1;
  }
  let docPages =
    typeof params.documentPageCount === 'number' && params.documentPageCount > 0
      ? params.documentPageCount
      : null;

  if (docPages == null) {
    try {
      const pdfBytes = await getObjectBody(params.sourceObjectKey);
      const parsed = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const count = parsed.getPageCount();
      if (count > 0) docPages = count;
    } catch {
      // fallback to 1
    }
  }
  return Math.max(1, estimateTranslatedPages(params.pageRange, docPages ?? 1));
}

async function settleOcrBillingOnCompleted(params: {
  taskId: string;
  userId: string | null;
  creditConsumeId: string | null;
  creditsEstimated: number | null;
  pageRange: string | null;
  documentPageCount: number | null;
  filename: string;
  sourceObjectKey: string;
}): Promise<{
  creditConsumeId: string | null;
  creditsCharged: number | null;
  billingError: string | null;
  skipReason?: string;
}> {
  if (!isTranslateCreditsEnabled()) {
    return {
      creditConsumeId: params.creditConsumeId,
      creditsCharged: null,
      billingError: null,
      skipReason: 'billing_disabled',
    };
  }
  if (!params.userId) {
    return {
      creditConsumeId: params.creditConsumeId,
      creditsCharged: null,
      billingError: null,
      skipReason: 'anonymous_task',
    };
  }
  if (params.creditConsumeId) {
    return {
      creditConsumeId: params.creditConsumeId,
      creditsCharged: params.creditsEstimated,
      billingError: null,
      skipReason: 'already_charged',
    };
  }

  const billedPages = await resolveBilledPageCount({
    pageRange: params.pageRange,
    documentPageCount: params.documentPageCount,
    filename: params.filename,
    sourceObjectKey: params.sourceObjectKey,
  });
  const creditsPerPage = getTranslateCreditsPerPage();
  const amount = Math.max(0, billedPages * creditsPerPage);
  if (amount <= 0) {
    return {
      creditConsumeId: null,
      creditsCharged: 0,
      billingError: null,
      skipReason: 'zero_amount',
    };
  }

  try {
    const consumeRecord = await consumeCredits({
      userId: params.userId,
      credits: amount,
      scene: CreditTransactionScene.TRANSLATE,
      description: `Document translation (${billedPages}p) task ${params.taskId}`,
      metadata: JSON.stringify({
        taskId: params.taskId,
        billedPages,
        creditsPerPage,
        engine: 'baidu_llm_doc_translation',
      }),
    });
    return {
      creditConsumeId: consumeRecord?.id ?? null,
      creditsCharged: amount,
      billingError: null,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      creditConsumeId: null,
      creditsCharged: null,
      billingError: msg.slice(0, 500),
    };
  }
}

async function markTaskFailed(params: {
  taskId: string;
  stage: OcrStage;
  errorCode: string;
  errorMessage: string;
  attempts: number;
}): Promise<void> {
  await db()
    .update(translationTasks)
    .set({
      status: 'failed',
      progressStage: params.stage,
      errorCode: params.errorCode,
      errorMessage: toPublicOcrErrorMessage(params.errorMessage).slice(0, 500),
      fcDispatchAttemptCount: params.attempts,
      fcNextAttemptAt: null,
      fcInvokeLeaseUntil: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(translationTasks.id, params.taskId),
        ne(translationTasks.status, 'cancelled')
      )
    );
}

/**
 * 推进单个百度大模型文档翻译任务（幂等、带原子租约锁）：
 * - 阶段 1 (`baidu_doc_submit`): 从 R2 读取源 PDF（或页切片 / 图片自动转单页 PDF）并提交百度 mt/v3/doc-translation/create
 * - 阶段 2 (`baidu_doc_poll`): 轮询 query；若 Succeeded 立即回源下载持久化到 R2 并结算积分完成任务
 */
export async function advanceBaiduDocTranslationTask(
  taskId: string,
  options?: {
    respectNextAttemptAt?: boolean;
    requeueOnPending?: boolean;
  }
): Promise<{
  advanced: boolean;
  status?: string;
  stage?: string;
  deferred?: boolean;
}> {
  const locked = await acquireTaskAdvanceLease(taskId, {
    respectNextAttemptAt: options?.respectNextAttemptAt,
  });
  if (!locked) {
    return { advanced: false };
  }

  let currentStage: OcrStage = 'baidu_doc_submit';
  let currentAttempt = 1;

  try {
    const [row] = await db()
      .select()
      .from(translationTasks)
      .where(eq(translationTasks.id, taskId))
      .limit(1);

    if (!row || row.status === 'completed' || row.status === 'failed' || row.status === 'cancelled') {
      await releaseTaskLease(taskId);
      return { advanced: false, status: row?.status };
    }

    // 超时保护（20 分钟）
    if (
      row.createdAt &&
      Date.now() - new Date(row.createdAt).getTime() > OCR_TASK_TIMEOUT_MS
    ) {
      await markTaskFailed({
        taskId,
        stage: currentStage,
        errorCode: 'baidu_doc_timeout_20m',
        errorMessage: 'Document translation timed out after 20 minutes.',
        attempts: row.fcDispatchAttemptCount ?? 0,
      });
      return { advanced: true, status: 'failed' };
    }

    // 独立队列 Consumer 若未绑定百度密钥，则优雅让渡给 Web Worker（不误判任务失败）
    const isStandaloneConsumer = Boolean(tryGetAlsCfEnv());
    const hasCreds = await hasBaiduDocTranslateCredentials();
    if (!hasCreds) {
      if (isStandaloneConsumer) {
        console.warn(
          '[baidu-doc/consumer] credentials_missing_defer_to_web',
          JSON.stringify({ task_id: taskId, at: nowIso() })
        );
        await db()
          .update(translationTasks)
          .set({
            fcInvokeLeaseUntil: null,
            fcNextAttemptAt: new Date(Date.now() + 2_000),
            updatedAt: new Date(),
          })
          .where(eq(translationTasks.id, taskId));
        return { advanced: false, deferred: true };
      }
      await markTaskFailed({
        taskId,
        stage: 'baidu_doc_submit',
        errorCode: 'baidu_credentials_missing',
        errorMessage:
          'Baidu Document Translation credentials (BAIDU_CLIENT_ID / BAIDU_CLIENT_SECRET) are not configured.',
        attempts: (row.fcDispatchAttemptCount ?? 0) + 1,
      });
      return { advanced: true, status: 'failed' };
    }

    const [doc] = await db()
      .select()
      .from(documents)
      .where(eq(documents.id, row.documentId))
      .limit(1);
    if (!doc) {
      await markTaskFailed({
        taskId,
        stage: 'baidu_doc_submit',
        errorCode: 'document_not_found',
        errorMessage: 'Source document no longer exists.',
        attempts: (row.fcDispatchAttemptCount ?? 0) + 1,
      });
      return { advanced: true, status: 'failed' };
    }

    const parsedHandle = parseBaiduDocHandle(row.outputPrimaryPath);
    const sourceKey = row.sourceSliceObjectKey ?? doc.objectKey;
    currentAttempt = (row.fcDispatchAttemptCount ?? 0) + 1;

    // ── 阶段 1：提交百度大模型文档翻译 ──────────────────────────
    if (!parsedHandle.baiduTaskId) {
      currentStage = 'baidu_doc_submit';
      const sourceBytes = await getObjectBody(sourceKey);
      const created = await createBaiduLlmDocTranslation({
        bytes: sourceBytes,
        filename: doc.filename || 'document.pdf',
        sourceLang: row.sourceLang || 'auto',
        targetLang: row.targetLang,
        outputFormat: parsedHandle.outputFormat,
        transImage: parsedHandle.transImage,
      });

      const handle = encodeBaiduDocHandle(
        created.baiduTaskId,
        parsedHandle.outputFormat,
        parsedHandle.transImage
      );
      await db()
        .update(translationTasks)
        .set({
          status: 'processing',
          progressStage: 'baidu_doc_poll',
          progressPercent: 25,
          outputPrimaryPath: handle,
          errorCode: null,
          errorMessage: null,
          fcDispatchAttemptCount: 0,
          fcNextAttemptAt: new Date(Date.now() + POLL_THROTTLE_MS),
          fcInvokeLeaseUntil: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(translationTasks.id, taskId),
            ne(translationTasks.status, 'cancelled')
          )
        );

      console.log(
        '[baidu-doc/submit] ok',
        JSON.stringify({
          task_id: taskId,
          baidu_task_id: created.baiduTaskId,
          input_format: created.inputFormat,
          output_format: parsedHandle.outputFormat,
          from: row.sourceLang || 'auto',
          to: row.targetLang,
        })
      );

      if (options?.requeueOnPending) {
        await sendOcrPipelineQueueMessage(taskId, { delaySeconds: 5 });
      }
      return { advanced: true, status: 'processing', stage: 'baidu_doc_poll' };
    }

    // ── 阶段 2：轮询百度翻译状态并持久化译文至 R2 ────────────────
    currentStage = 'baidu_doc_poll';
    const queryData = await queryBaiduLlmDocTranslation({
      baiduTaskId: parsedHandle.baiduTaskId,
    });

    if (queryData.status === 'NotStarted' || queryData.status === 'Running') {
      const nextPercent =
        queryData.status === 'NotStarted'
          ? Math.max(28, Math.min(40, (row.progressPercent ?? 25) + 3))
          : Math.max(42, Math.min(88, (row.progressPercent ?? 40) + 7));
      await db()
        .update(translationTasks)
        .set({
          status: 'processing',
          progressStage: 'baidu_doc_poll',
          progressPercent: nextPercent,
          fcNextAttemptAt: new Date(Date.now() + POLL_THROTTLE_MS),
          fcInvokeLeaseUntil: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(translationTasks.id, taskId),
            ne(translationTasks.status, 'cancelled')
          )
        );

      if (options?.requeueOnPending) {
        await sendOcrPipelineQueueMessage(taskId, { delaySeconds: 6 });
      }
      return { advanced: true, status: 'processing', stage: 'baidu_doc_poll' };
    }

    if (queryData.status === 'Failed' || queryData.status === 'Expired') {
      await markTaskFailed({
        taskId,
        stage: 'baidu_doc_poll',
        errorCode:
          queryData.status === 'Expired'
            ? 'baidu_doc_expired'
            : 'baidu_doc_failed',
        errorMessage:
          queryData.reason?.trim() ||
          (queryData.status === 'Expired'
            ? 'Baidu translation result expired before download.'
            : 'Baidu document translation failed.'),
        attempts: currentAttempt,
      });
      return { advanced: true, status: 'failed', stage: 'baidu_doc_poll' };
    }

    // status === 'Succeeded' -> 立即拉取译文并落 R2
    const files = queryData.output?.files ?? [];
    const targetFile =
      files.find(
        (f) => f.format?.toLowerCase() === parsedHandle.outputFormat
      ) ?? files[0];

    if (!targetFile?.url) {
      await markTaskFailed({
        taskId,
        stage: 'baidu_doc_poll',
        errorCode: 'baidu_doc_empty_output',
        errorMessage: 'Translation completed without an output file URL.',
        attempts: currentAttempt,
      });
      return { advanced: true, status: 'failed', stage: 'baidu_doc_poll' };
    }

    const downloadRes = await fetch(targetFile.url);
    if (!downloadRes.ok) {
      throw new BaiduDocTranslateError(
        `Failed to download translated file from Baidu (HTTP ${downloadRes.status})`,
        { code: downloadRes.status, retryable: downloadRes.status >= 500 || downloadRes.status === 429 }
      );
    }
    const translatedBytes = new Uint8Array(await downloadRes.arrayBuffer());
    if (translatedBytes.byteLength === 0) {
      throw new BaiduDocTranslateError('Downloaded translated file is empty', {
        code: 10000,
        retryable: true,
      });
    }

    const actualExt =
      targetFile.format?.toLowerCase() === 'docx' ||
      parsedHandle.outputFormat === 'docx'
        ? 'docx'
        : 'pdf';
    const contentType =
      actualExt === 'docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf';
    const outputKey = `translations/${taskId}/translated.${actualExt}`;

    await putObject(outputKey, translatedBytes, contentType);

    const billing = await settleOcrBillingOnCompleted({
      taskId,
      userId: row.userId ?? null,
      creditConsumeId: row.creditConsumeId ?? null,
      creditsEstimated: row.creditsEstimated ?? null,
      pageRange: row.pageRange ?? null,
      documentPageCount: doc.pageCount ?? null,
      filename: doc.filename ?? '',
      sourceObjectKey: sourceKey,
    });

    await db()
      .update(translationTasks)
      .set({
        status: 'completed',
        progressStage: 'completed',
        progressPercent: 100,
        outputObjectKey: outputKey,
        outputPrimaryPath: null,
        errorCode: null,
        errorMessage: null,
        creditConsumeId: billing.creditConsumeId,
        creditsCharged: billing.creditsCharged,
        billingError: billing.billingError,
        fcNextAttemptAt: null,
        fcDispatchAttemptCount: 0,
        fcInvokeLeaseUntil: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(translationTasks.id, taskId),
          ne(translationTasks.status, 'cancelled')
        )
      );

    console.log(
      '[baidu-doc/complete] ok',
      JSON.stringify({
        task_id: taskId,
        baidu_task_id: parsedHandle.baiduTaskId,
        output_key: outputKey,
        output_bytes: translatedBytes.byteLength,
        credits_charged: billing.creditsCharged,
        billing_error: billing.billingError,
      })
    );
    return { advanced: true, status: 'completed', stage: 'completed' };
  } catch (e) {
    const isRetryable =
      e instanceof BaiduDocTranslateError
        ? e.retryable
        : /timeout|network|fetch|502|503|504|429/i.test(
            e instanceof Error ? e.message : String(e)
          );
    const errMsg = e instanceof Error ? e.message : String(e);
    const errCode =
      e instanceof BaiduDocTranslateError && e.code != null
        ? `baidu_doc_${e.code}`
        : `${currentStage}_error`;

    if (isRetryable && currentAttempt < DEFAULT_MAX_ATTEMPTS) {
      const backoffMs = Math.min(30_000, 5_000 * currentAttempt);
      await db()
        .update(translationTasks)
        .set({
          status: currentStage === 'baidu_doc_poll' ? 'processing' : 'queued',
          progressStage: currentStage,
          fcDispatchAttemptCount: currentAttempt,
          fcNextAttemptAt: new Date(Date.now() + backoffMs),
          fcInvokeLeaseUntil: null,
          updatedAt: new Date(),
        })
        .where(eq(translationTasks.id, taskId));
      if (options?.requeueOnPending) {
        await sendOcrPipelineQueueMessage(taskId, {
          delaySeconds: Math.ceil(backoffMs / 1000),
        });
      }
      console.warn(
        '[baidu-doc/retry]',
        JSON.stringify({
          task_id: taskId,
          stage: currentStage,
          attempt: currentAttempt,
          error: errMsg.slice(0, 240),
        })
      );
      return { advanced: true, status: 'processing', stage: currentStage };
    }

    await markTaskFailed({
      taskId,
      stage: currentStage,
      errorCode: errCode,
      errorMessage: errMsg,
      attempts: currentAttempt,
    });
    console.error(
      '[baidu-doc/failed]',
      JSON.stringify({
        task_id: taskId,
        stage: currentStage,
        attempt: currentAttempt,
        error: errMsg.slice(0, 300),
      })
    );
    return { advanced: true, status: 'failed', stage: currentStage };
  }
}

export async function handleOcrPipelineQueueBatch(params: {
  messages: Array<{ body: OcrPipelineQueueBody }>;
  executionCtx?: { waitUntil?: (promise: Promise<unknown>) => void };
}): Promise<void> {
  for (const msg of params.messages) {
    const body = msg.body;
    if (!body || typeof body !== 'object') continue;

    if (body.type === 'doc_convert_poll' && body.taskId) {
      await processDocConvertJob(body.taskId);
      continue;
    }

    if (body.type === 'ocr_export_generate' && body.taskId && body.exportId) {
      await processOcrTaskExport(body.exportId, { pdfMode: body.pdfMode });
      continue;
    }

    if ((body.type === 'ocr_pipeline' || !body.type) && body.taskId) {
      await advanceBaiduDocTranslationTask(body.taskId, {
        respectNextAttemptAt: false,
        requeueOnPending: true,
      });
    }
  }
}

export async function retryOcrTaskFromFailedStage(taskId: string): Promise<{
  ok: boolean;
  resumeStage?: OcrStage;
  needsDispatchFallback?: boolean;
}> {
  const [row] = await db()
    .select({
      id: translationTasks.id,
      status: translationTasks.status,
      preprocessWithOcr: translationTasks.preprocessWithOcr,
      outputPrimaryPath: translationTasks.outputPrimaryPath,
      errorCode: translationTasks.errorCode,
    })
    .from(translationTasks)
    .where(eq(translationTasks.id, taskId))
    .limit(1);

  if (
    !row ||
    !row.preprocessWithOcr ||
    (row.status !== 'failed' && row.status !== 'cancelled')
  ) {
    return { ok: false };
  }

  const handle = parseBaiduDocHandle(row.outputPrimaryPath);
  const canResumePoll =
    Boolean(handle.baiduTaskId) &&
    row.errorCode !== 'baidu_doc_expired' &&
    row.errorCode !== 'baidu_doc_failed';
  const resumeStage: OcrStage = canResumePoll
    ? 'baidu_doc_poll'
    : 'baidu_doc_submit';

  await db()
    .update(translationTasks)
    .set({
      status: 'queued',
      progressStage: resumeStage,
      progressPercent: resumeStage === 'baidu_doc_poll' ? 25 : 10,
      outputPrimaryPath: canResumePoll
        ? row.outputPrimaryPath
        : encodeBaiduDocConfig(handle.outputFormat, handle.transImage),
      errorCode: null,
      errorMessage: null,
      fcDispatchAttemptCount: 0,
      fcNextAttemptAt: new Date(),
      fcInvokeLeaseUntil: null,
      updatedAt: new Date(),
    })
    .where(eq(translationTasks.id, taskId));

  scheduleOcrDispatchInBackground(() =>
    advanceBaiduDocTranslationTask(taskId, {
      respectNextAttemptAt: false,
      requeueOnPending: false,
    })
  );

  const sendResult = await sendOcrPipelineQueueMessage(taskId);
  return {
    ok: true,
    resumeStage,
    needsDispatchFallback: !sendResult.ok,
  };
}

export async function dispatchPendingOcrJobs(
  limit = DEFAULT_OCR_BATCH_SIZE,
  options?: { enqueueOnly?: boolean }
): Promise<{
  processed: number;
  task_ids: string[];
  mode: 'invoke' | 'enqueue_only';
}> {
  const now = new Date();
  const taskIds: string[] = [];
  const enqueueOnly = options?.enqueueOnly === true;

  const rows = await db()
    .select({ id: translationTasks.id })
    .from(translationTasks)
    .where(
      and(
        eq(translationTasks.preprocessWithOcr, true),
        or(
          eq(translationTasks.status, 'queued'),
          eq(translationTasks.status, 'processing')
        ),
        or(
          isNull(translationTasks.fcNextAttemptAt),
          lte(translationTasks.fcNextAttemptAt, now)
        ),
        or(
          isNull(translationTasks.fcInvokeLeaseUntil),
          lte(translationTasks.fcInvokeLeaseUntil, now)
        )
      )
    )
    .orderBy(asc(translationTasks.createdAt))
    .limit(Math.max(1, limit));

  for (const row of rows) {
    if (enqueueOnly) {
      const queued = await sendOcrPipelineQueueMessage(row.id);
      if (queued.ok) taskIds.push(row.id);
    } else {
      await advanceBaiduDocTranslationTask(row.id, {
        respectNextAttemptAt: true,
        requeueOnPending: false,
      });
      taskIds.push(row.id);
    }
  }

  return {
    processed: taskIds.length,
    task_ids: taskIds,
    mode: enqueueOnly ? 'enqueue_only' : 'invoke',
  };
}
