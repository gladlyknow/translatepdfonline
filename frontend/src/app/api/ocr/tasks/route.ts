import { and, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

import { db } from '@/core/db';
import { documents, translationTasks } from '@/config/db/schema';
import { normalizeBaiduOutputFormat } from '@/shared/lib/baidu-llm-doc-translate';
import { ensureDocumentPageCount } from '@/shared/lib/document-page-count';
import {
  advanceBaiduDocTranslationTask,
  encodeBaiduDocConfig,
  scheduleOcrDispatchInBackground,
  sendOcrPipelineQueueMessage,
} from '@/shared/lib/ocr-queue';
import {
  estimateTranslatedPages,
  getTranslateCreditsPerPage,
  intersectPageRangeWithDocument,
  isTranslateCreditsEnabled,
  normalizePageRangeInput,
  parseTranslatePageRange,
} from '@/shared/lib/translate-billing';
import { isSupportedUiLang } from '@/shared/lib/translate-langs';
import { getRemainingCredits } from '@/shared/models/credit';

import { getTranslateAuth } from '../../translate/auth';

export async function POST(req: Request) {
  try {
    const { userId, anonId } = await getTranslateAuth();
    const body = await req.json();
    const documentId = String(body.document_id || '').trim();
    let sourceLang = String(body.source_lang || '')
      .trim()
      .toLowerCase();
    if (sourceLang === 'auto') {
      sourceLang = '';
    }
    const targetLang = String(body.target_lang || '')
      .trim()
      .toLowerCase();
    const outputFormat = normalizeBaiduOutputFormat(body.output_format);
    const transImage: 0 | 1 =
      body.trans_image === false ||
      body.trans_image === 0 ||
      body.trans_image === '0'
        ? 0
        : 1;

    if (!documentId) {
      return Response.json({ detail: 'document_id required' }, { status: 400 });
    }
    if (!targetLang) {
      return Response.json({ detail: 'target_lang required' }, { status: 400 });
    }
    if (!isSupportedUiLang(targetLang)) {
      return Response.json(
        { detail: 'Unsupported target_lang' },
        { status: 400 }
      );
    }
    if (sourceLang && !isSupportedUiLang(sourceLang)) {
      return Response.json(
        { detail: 'Unsupported source_lang' },
        { status: 400 }
      );
    }
    if (sourceLang && sourceLang === targetLang) {
      return Response.json(
        {
          detail: 'Source language and target language must be different.',
          code: 'same_source_target_lang',
        },
        { status: 400 }
      );
    }

    const where = userId
      ? eq(documents.userId, userId)
      : eq(documents.anonId, anonId);
    const [doc] = await db()
      .select()
      .from(documents)
      .where(and(eq(documents.id, documentId), where))
      .limit(1);
    if (!doc) {
      return Response.json({ detail: 'Document not found' }, { status: 404 });
    }

    let pageRange: string | null = normalizePageRangeInput(body.page_range);
    const sourceSliceObjectKey =
      typeof body.source_slice_object_key === 'string'
        ? body.source_slice_object_key.trim()
        : null;

    if (pageRange != null && !parseTranslatePageRange(pageRange)) {
      return Response.json(
        {
          detail:
            'Invalid page_range. Use a single page (e.g. 5) or a range (e.g. 1-10).',
          code: 'invalid_page_range',
        },
        { status: 400 }
      );
    }
    if (sourceSliceObjectKey && !pageRange) {
      return Response.json(
        {
          detail: 'page_range is required when source_slice_object_key is set.',
          code: 'page_range_required',
        },
        { status: 400 }
      );
    }
    if (pageRange && !sourceSliceObjectKey) {
      return Response.json(
        {
          detail:
            'When page_range is set, upload a sliced PDF and pass source_slice_object_key.',
          code: 'slice_required',
        },
        { status: 400 }
      );
    }
    if (sourceSliceObjectKey) {
      const expectedPrefix = `slices/${documentId}/`;
      if (!sourceSliceObjectKey.startsWith(expectedPrefix)) {
        return Response.json(
          { detail: 'Invalid source_slice_object_key', code: 'invalid_slice_key' },
          { status: 400 }
        );
      }
    }

    let pageRangeUserInputDb: string | null = null;
    let pageRangeAdjusted = false;

    const billingOn = isTranslateCreditsEnabled();
    const needResolvedPages = billingOn || Boolean(pageRange);

    let resolvedPageCount: number | null = doc.pageCount ?? null;
    const isImageFile = /\.(png|jpe?g|bmp|webp)$/i.test(doc.filename);
    if (isImageFile) {
      resolvedPageCount = 1;
    }

    if (
      !isImageFile &&
      needResolvedPages &&
      (resolvedPageCount == null || resolvedPageCount < 1)
    ) {
      const pageCountResult = await ensureDocumentPageCount({
        documentId: doc.id,
        objectKey: doc.objectKey,
        knownPageCount: doc.pageCount ?? null,
        reason: pageRange ? 'ocr_page_range' : 'ocr_precheck',
      });
      resolvedPageCount = pageCountResult.pageCount;
    }

    if (pageRange) {
      if (resolvedPageCount == null || resolvedPageCount < 1) {
        return Response.json(
          {
            detail:
              'Document page count is still being prepared. Please retry in a few seconds.',
            code: 'document_pages_required_for_billing',
          },
          { status: 400 }
        );
      }
      const hit = intersectPageRangeWithDocument(pageRange, resolvedPageCount);
      if (!hit.ok) {
        return Response.json(
          {
            detail: 'Page range does not overlap this document.',
            code: 'page_range_no_overlap',
            document_page_count: resolvedPageCount,
          },
          { status: 400 }
        );
      }
      pageRange = hit.effectiveRange;
      pageRangeUserInputDb = hit.userInputToStore;
      pageRangeAdjusted = hit.adjusted;
    }

    let creditsEstimated: number | null = null;
    if (billingOn) {
      if (!userId) {
        return Response.json(
          {
            detail:
              'Sign in is required to start document translation when credits billing is enabled.',
            code: 'translate_login_required',
          },
          { status: 401 }
        );
      }
      if (resolvedPageCount == null || resolvedPageCount < 1) {
        return Response.json(
          {
            detail:
              'Document page count is still being prepared. Please retry in a few seconds.',
            code: 'document_pages_required_for_billing',
          },
          { status: 400 }
        );
      }
      const estimatedPages = pageRange
        ? estimateTranslatedPages(pageRange, resolvedPageCount)
        : resolvedPageCount;
      const creditsPerPage = getTranslateCreditsPerPage();
      creditsEstimated = estimatedPages * creditsPerPage;
      const balance = await getRemainingCredits(userId);
      if (balance < creditsEstimated) {
        return Response.json(
          {
            detail: `Insufficient credits: need ${creditsEstimated}, have ${balance}.`,
            code: 'insufficient_credits',
            need: creditsEstimated,
            have: balance,
            estimated_pages: estimatedPages,
            credits_per_page: creditsPerPage,
          },
          { status: 402 }
        );
      }
    }

    const effectiveTransImage: 0 | 1 = isImageFile ? 1 : transImage;
    const taskId = nanoid(21);
    await db().insert(translationTasks).values({
      id: taskId,
      userId: userId ?? null,
      anonId: userId ? null : anonId,
      documentId: doc.id,
      sourceLang,
      targetLang,
      pageRange,
      pageRangeUserInput: pageRangeUserInputDb,
      sourceSliceObjectKey: sourceSliceObjectKey ?? undefined,
      outputPrimaryPath: encodeBaiduDocConfig(
        outputFormat,
        effectiveTransImage
      ),
      status: 'queued',
      preprocessWithOcr: true,
      progressPercent: 10,
      progressStage: 'baidu_doc_submit',
      fcNextAttemptAt: new Date(),
      fcDispatchAttemptCount: 0,
      creditsEstimated,
    });

    // 立即在 Web Worker 后台触发首次提交，并同步入队保障断网/关页后台续跑
    scheduleOcrDispatchInBackground(() =>
      advanceBaiduDocTranslationTask(taskId, {
        respectNextAttemptAt: false,
        requeueOnPending: false,
      })
    );
    void sendOcrPipelineQueueMessage(taskId, { delaySeconds: 6 });

    return Response.json({
      task_id: taskId,
      output_format: outputFormat,
      trans_image: effectiveTransImage,
      page_range_effective: pageRange,
      page_range_adjusted: pageRangeAdjusted,
      page_range_user_input: pageRangeUserInputDb,
      document_page_count: resolvedPageCount,
    });
  } catch (e) {
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Create translation task failed' },
      { status: 500 }
    );
  }
}
