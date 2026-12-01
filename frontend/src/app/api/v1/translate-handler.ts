/**
 * Shared handler for POST /api/v1/translate and POST /api/v1/ocr.
 * 认证：API Key（Bearer token 或 X-API-Key header）。
 * 翻译引擎：OCR 流水线（Cloudflare Queues）。
 */
import { guardApikeyRequest, withRateLimitHeaders } from '@/shared/lib/apikey-guard';
import { logApiUsage } from '@/shared/lib/api-usage-log';
import {
  validateTranslateParams,
  lookupDocument,
  preparePageRange,
  checkCreditsForTranslate,
  insertTranslationTask,
  makeTaskId,
} from '@/shared/lib/translate-core';

export async function handleV1Translate(
  req: Request,
  endpoint: '/api/v1/translate' | '/api/v1/ocr' = '/api/v1/translate'
) {
  const startTime = Date.now();

  const guard = await guardApikeyRequest(req);
  if (!guard.ok) return guard.response;

  const { apikeyId, userId, rateCheck } = guard;

  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return Response.json({ detail: 'Invalid JSON body' }, { status: 400 });
    }

    const validation = validateTranslateParams(body);
    if (!validation.ok) return validation.error;

    const { documentId, sourceLang, targetLang, pageRange, sourceSliceObjectKey } =
      validation.params;

    const doc = await lookupDocument(documentId, userId);
    if (!doc) {
      void logApiUsage({
        apikeyId,
        userId,
        endpoint,
        method: 'POST',
        statusCode: 404,
        responseTimeMs: Date.now() - startTime,
      });
      return Response.json({ detail: 'Document not found' }, { status: 404 });
    }

    const docPages = doc.pageCount ?? null;
    const rangeResult = preparePageRange(pageRange, docPages);
    if (
      pageRange != null &&
      docPages != null &&
      docPages > 0 &&
      rangeResult.effective === null
    ) {
      return Response.json(
        {
          detail: `The selected page range does not overlap with this document (${docPages} page(s)).`,
          code: 'page_range_no_overlap',
          document_page_count: docPages,
        },
        { status: 400 }
      );
    }
    const effectiveRange = rangeResult.effective;

    const creditCheck = await checkCreditsForTranslate(userId, effectiveRange, docPages);
    if (!creditCheck.allowed) return creditCheck.error;

    const taskId = makeTaskId();
    try {
      await insertTranslationTask({
        taskId,
        userId,
        anonId: null,
        documentId,
        sourceLang,
        targetLang,
        pageRange: effectiveRange,
        pageRangeUserInput: rangeResult.userInputToStore,
        sourceSliceObjectKey,
        preprocessWithOcr: true,
        creditsEstimated: creditCheck.creditsNeeded,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      void logApiUsage({
        apikeyId,
        userId,
        taskId,
        endpoint,
        method: 'POST',
        statusCode: 500,
        creditsConsumed: 0,
        responseTimeMs: Date.now() - startTime,
      });
      return Response.json(
        { detail: msg || 'Failed to create translation task' },
        { status: 500 }
      );
    }

    try {
      const {
        dispatchPendingOcrJobs,
        enqueueOcrTask,
        ocrDispatchBatchSize,
        scheduleOcrDispatchInBackground,
        sendOcrPipelineQueueMessage,
      } = await import('@/shared/lib/ocr-queue');
      await enqueueOcrTask(taskId);
      const queuedOnCf = await sendOcrPipelineQueueMessage(taskId);
      if (!queuedOnCf.ok) {
        scheduleOcrDispatchInBackground(() =>
          dispatchPendingOcrJobs(ocrDispatchBatchSize())
        );
      }
    } catch (e) {
      console.error(`[${endpoint}] enqueue_failed`, taskId, e);
    }

    void logApiUsage({
      apikeyId,
      userId,
      taskId,
      endpoint,
      method: 'POST',
      statusCode: 200,
      creditsConsumed: creditCheck.creditsNeeded,
      ipAddress:
        req.headers.get('CF-Connecting-IP') ||
        req.headers.get('x-forwarded-for') ||
        undefined,
      userAgent: req.headers.get('user-agent') || undefined,
      responseTimeMs: Date.now() - startTime,
    });

    return withRateLimitHeaders(
      Response.json({
        task_id: taskId,
        status: 'queued',
        page_range_effective: effectiveRange,
        credits_estimated: creditCheck.creditsNeeded,
      }),
      rateCheck
    );
  } catch (e) {
    console.error(`[${endpoint}]`, e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Internal error' },
      { status: 500 }
    );
  }
}
