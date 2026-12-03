import { lt, inArray, count } from 'drizzle-orm';
import { db } from '@/core/db';
import {
  docConvertTasks,
  documentCompareJob,
  documents,
  translationTaskExport,
  translationTasks,
} from '@/config/db/schema';
import { deleteObject } from '@/shared/lib/translate-r2';
import { UPLOAD_KEY_PREFIX } from '@/app/api/upload/constants';

const RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * POST /api/documents/cleanup-expired
 *
 * 清理超过 7 天保留期的文档、翻译任务、导出产物、格式转换任务与合同对比任务，
 * 并同步移除关联 R2 对象（与 Cloudflare R2 7 天前缀生命周期规则形成双保险）。
 * 仅限 cron 调用，需 x-cron-secret 头匹配 CRON_SECRET 环境变量。
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { detail: 'Cleanup not configured (CRON_SECRET missing)' },
      { status: 503 }
    );
  }
  const provided = req.headers.get('x-cron-secret');
  if (provided !== secret) {
    return Response.json({ detail: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();
    const cutoff = new Date(now.getTime() - RETENTION_MS);

    const expiredDocs = await db()
      .select({ id: documents.id, objectKey: documents.objectKey })
      .from(documents)
      .where(lt(documents.expiresAt, now));
    const docIds = expiredDocs.map((r: { id: string }) => r.id);

    const expiredTasks =
      docIds.length > 0
        ? await db()
            .select({
              id: translationTasks.id,
              outputObjectKey: translationTasks.outputObjectKey,
              sourceSliceObjectKey: translationTasks.sourceSliceObjectKey,
            })
            .from(translationTasks)
            .where(inArray(translationTasks.documentId, docIds))
        : [];
    const taskIds = expiredTasks.map((t: { id: string }) => t.id);

    const expiredExports =
      taskIds.length > 0
        ? await db()
            .select({
              r2Key: translationTaskExport.r2Key,
              sourceMarkdownObjectKey:
                translationTaskExport.sourceMarkdownObjectKey,
            })
            .from(translationTaskExport)
            .where(inArray(translationTaskExport.taskId, taskIds))
        : [];

    const expiredDocConverts = await db()
      .select({
        id: docConvertTasks.id,
        sourceR2Key: docConvertTasks.sourceR2Key,
        resultR2Key: docConvertTasks.resultR2Key,
      })
      .from(docConvertTasks)
      .where(lt(docConvertTasks.createdAt, cutoff));
    const docConvertIds = expiredDocConverts.map((r: { id: string }) => r.id);

    const expiredCompares = await db()
      .select({
        id: documentCompareJob.id,
        baseR2Key: documentCompareJob.baseR2Key,
        compareR2Key: documentCompareJob.compareR2Key,
        resultR2Key: documentCompareJob.resultR2Key,
      })
      .from(documentCompareJob)
      .where(lt(documentCompareJob.createdAt, cutoff));
    const compareIds = expiredCompares.map((r: { id: string }) => r.id);

    // 1. 汇总全部待删除的 R2 对象键（去重）
    const r2Keys = new Set<string>();
    for (const row of expiredDocs) {
      if (!row.objectKey) continue;
      r2Keys.add(row.objectKey);
      if (!row.objectKey.startsWith(UPLOAD_KEY_PREFIX)) {
        const filename = row.objectKey.split('/').pop() || '';
        if (filename) r2Keys.add(`${UPLOAD_KEY_PREFIX}${filename}`);
      }
    }
    for (const t of expiredTasks) {
      if (t.outputObjectKey) r2Keys.add(t.outputObjectKey);
      if (t.sourceSliceObjectKey) r2Keys.add(t.sourceSliceObjectKey);
    }
    for (const ex of expiredExports) {
      if (ex.r2Key) r2Keys.add(ex.r2Key);
      if (ex.sourceMarkdownObjectKey) r2Keys.add(ex.sourceMarkdownObjectKey);
    }
    for (const dc of expiredDocConverts) {
      if (dc.sourceR2Key) {
        r2Keys.add(dc.sourceR2Key);
        if (dc.sourceR2Key.endsWith('source.pdf')) {
          r2Keys.add(dc.sourceR2Key.replace(/source\.pdf$/, 'slice.pdf'));
        }
      }
      if (dc.resultR2Key) r2Keys.add(dc.resultR2Key);
    }
    for (const cmp of expiredCompares) {
      if (cmp.baseR2Key) r2Keys.add(cmp.baseR2Key);
      if (cmp.compareR2Key) r2Keys.add(cmp.compareR2Key);
      if (cmp.resultR2Key) r2Keys.add(cmp.resultR2Key);
    }

    let r2Deleted = 0;
    const r2Errors: string[] = [];
    for (const key of r2Keys) {
      try {
        await deleteObject(key);
        r2Deleted++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`[cleanup-expired] R2 delete failed for ${key}: ${msg}`);
        r2Errors.push(`${key}: ${msg}`);
      }
    }

    // 2. 删除 DB 中的关联记录
    let deletedTasks = 0;
    if (docIds.length > 0) {
      const [{ count: taskCount }] = await db()
        .select({ count: count() })
        .from(translationTasks)
        .where(inArray(translationTasks.documentId, docIds));
      deletedTasks = taskCount ?? 0;
      await db()
        .delete(translationTasks)
        .where(inArray(translationTasks.documentId, docIds));
      await db().delete(documents).where(inArray(documents.id, docIds));
    }
    if (docConvertIds.length > 0) {
      await db()
        .delete(docConvertTasks)
        .where(inArray(docConvertTasks.id, docConvertIds));
    }
    if (compareIds.length > 0) {
      await db()
        .delete(documentCompareJob)
        .where(inArray(documentCompareJob.id, compareIds));
    }

    return Response.json({
      retention_days: 7,
      deleted_documents: docIds.length,
      deleted_tasks: deletedTasks,
      deleted_doc_convert_tasks: docConvertIds.length,
      deleted_compare_jobs: compareIds.length,
      deleted_r2_objects: r2Deleted,
      r2_errors: r2Errors.length > 0 ? r2Errors : undefined,
    });
  } catch (e) {
    console.error('cleanup-expired failed:', e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Cleanup failed' },
      { status: 500 }
    );
  }
}
