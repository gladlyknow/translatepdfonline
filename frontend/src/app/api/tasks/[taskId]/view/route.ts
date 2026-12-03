import { and, eq } from 'drizzle-orm';

import { db } from '@/core/db';
import { documents, translationTasks } from '@/config/db/schema';
import {
  isInternalBaiduDocMarker,
  parseBaiduDocHandle,
} from '@/shared/lib/ocr-queue';
import { createPresignedGet, isR2Configured } from '@/shared/lib/translate-r2';
import {
  listExportsForTask,
  OcrTaskExportStatus,
} from '@/shared/models/ocr_task_export';

import { getTranslateAuth } from '../../../translate/auth';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const { taskId } = await params;
    const { userId, anonId } = await getTranslateAuth();
    const where = userId
      ? eq(translationTasks.userId, userId)
      : eq(translationTasks.anonId, anonId);
    const [task] = await db()
      .select()
      .from(translationTasks)
      .where(and(eq(translationTasks.id, taskId), where));
    if (!task) {
      return Response.json({ detail: 'Task not found' }, { status: 404 });
    }
    const [doc] = await db()
      .select()
      .from(documents)
      .where(eq(documents.id, task.documentId));

    const documentFilename = doc?.filename ?? '';
    const documentSizeBytes = doc?.sizeBytes ?? 0;

    let sourcePdfUrl: string | null = null;
    let primaryFileUrl: string | null = null;
    let translatedPreviewUrl: string | null = null;
    const outputs: { filename: string; download_url: string }[] = [];

    const exportRows = task.preprocessWithOcr
      ? await listExportsForTask(taskId)
      : [];
    const readyPdfExport = exportRows.find(
      (r: (typeof exportRows)[number]) =>
        r.format === 'pdf' && r.status === OcrTaskExportStatus.ready && r.r2Key
    );

    const outputKey = readyPdfExport?.r2Key ?? task.outputObjectKey ?? null;
    const outputFormat: 'pdf' | 'docx' = outputKey
      ?.toLowerCase()
      .endsWith('.docx')
      ? 'docx'
      : outputKey?.toLowerCase().endsWith('.pdf')
        ? 'pdf'
        : parseBaiduDocHandle(task.outputPrimaryPath).outputFormat;

    if (await isR2Configured()) {
      const sourceKey = task.sourceSliceObjectKey ?? doc?.objectKey ?? null;
      if (sourceKey) {
        sourcePdfUrl = `/api/tasks/${encodeURIComponent(taskId)}/file?role=source&disposition=inline`;
      }

      if (outputKey && task.status === 'completed') {
        const baseName = (documentFilename || 'document').replace(/\.[^.]+$/, '');
        const downloadFilename = `${baseName}_translated.${outputFormat}`;
        primaryFileUrl = `/api/tasks/${encodeURIComponent(taskId)}/file?role=translated&disposition=attachment`;
        if (outputFormat === 'pdf' || outputFormat === 'docx') {
          translatedPreviewUrl = `/api/tasks/${encodeURIComponent(taskId)}/file?role=translated&disposition=inline`;
        }
        outputs.push({
          filename: downloadFilename,
          download_url: primaryFileUrl,
        });
      }

      // 兼容旧版独立 Markdown 输出（过滤内部 baidu_doc:* 句柄）
      const legacyMdKey =
        task.outputPrimaryPath && !isInternalBaiduDocMarker(task.outputPrimaryPath)
          ? task.outputPrimaryPath
          : null;
      if (legacyMdKey && task.status === 'completed') {
        try {
          const mdUrl = await createPresignedGet(legacyMdKey, 3600, {
            responseContentDisposition: 'attachment; filename="translation.md"',
          });
          outputs.push({
            filename: 'translation.md',
            download_url: mdUrl,
          });
        } catch {
          // ignore
        }
      }
    }

    return Response.json({
      task: {
        id: task.id,
        document_id: task.documentId,
        source_lang: task.sourceLang,
        target_lang: task.targetLang,
        page_range: task.pageRange,
        page_range_user_input: task.pageRangeUserInput ?? null,
        status: task.status,
        created_at: task.createdAt?.toISOString?.() ?? task.createdAt,
        updated_at: task.updatedAt?.toISOString?.() ?? task.updatedAt,
        error_code: task.errorCode,
        error_message: task.errorMessage,
        post_complete_hint: task.postCompleteHint ?? null,
        document_page_count: doc?.pageCount ?? null,
        progress_percent: task.progressPercent,
        progress_stage: task.progressStage,
        progress_current: task.progressCurrent,
        progress_total: task.progressTotal,
        preprocess_with_ocr: task.preprocessWithOcr,
      },
      document_filename: documentFilename,
      document_size_bytes: documentSizeBytes,
      output_format: outputFormat,
      outputs,
      primary_file_url: primaryFileUrl,
      translated_preview_url: translatedPreviewUrl,
      source_pdf_url: sourcePdfUrl,
      ocr_parse_result_url: null,
      can_download: Boolean(primaryFileUrl),
      exports: exportRows.map((row: (typeof exportRows)[number]) => ({
        id: row.id,
        format: row.format,
        status: row.status,
        error_message: row.errorMessage,
        updated_at: row.updatedAt?.toISOString?.() ?? row.updatedAt,
      })),
    });
  } catch (e) {
    console.error('get task view failed:', e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Get failed' },
      { status: 500 }
    );
  }
}
