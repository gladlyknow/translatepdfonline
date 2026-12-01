import { and, eq } from 'drizzle-orm';

import { db } from '@/core/db';
import { translationTasks } from '@/config/db/schema';
import { advanceBaiduDocTranslationTask } from '@/shared/lib/ocr-queue';

import { getTranslateAuth } from '../../translate/auth';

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
    let [task] = await db()
      .select()
      .from(translationTasks)
      .where(and(eq(translationTasks.id, taskId), where));
    if (!task) {
      return Response.json({ detail: 'Task not found' }, { status: 404 });
    }

    // 节流懒推进：当任务处于 queued/processing 且到达轮询窗口时，在当前 Web Worker 推进一步
    if (
      task.preprocessWithOcr &&
      (task.status === 'queued' || task.status === 'processing')
    ) {
      const result = await advanceBaiduDocTranslationTask(taskId, {
        respectNextAttemptAt: true,
        requeueOnPending: false,
      });
      if (result.advanced) {
        const [refreshed] = await db()
          .select()
          .from(translationTasks)
          .where(and(eq(translationTasks.id, taskId), where));
        if (refreshed) task = refreshed;
      }
    }

    return Response.json({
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
      progress_percent: task.progressPercent,
      progress_stage: task.progressStage,
      progress_current: task.progressCurrent,
      progress_total: task.progressTotal,
      preprocess_with_ocr: task.preprocessWithOcr,
    });
  } catch (e) {
    console.error('get task failed:', e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Get failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    await db().delete(translationTasks).where(eq(translationTasks.id, taskId));
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error('delete task failed:', e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'Delete failed' },
      { status: 500 }
    );
  }
}
