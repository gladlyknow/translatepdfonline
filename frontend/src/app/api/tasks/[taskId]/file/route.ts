import { and, eq } from 'drizzle-orm';

import { db } from '@/core/db';
import { documents, translationTasks } from '@/config/db/schema';
import { getObjectBody, isR2Configured } from '@/shared/lib/translate-r2';

import { getTranslateAuth } from '../../../translate/auth';

function buildSafeDownloadFilename(
  originalFilename: string,
  role: 'translated' | 'source',
  ext: string
): string {
  const base = (originalFilename || 'document')
    .replace(/\.[^./\\]+$/, '')
    .replace(/[\\/:*?"<>|\r\n]+/g, '_')
    .trim();
  const safeBase = base || 'document';
  return role === 'translated'
    ? `${safeBase}_translated.${ext}`
    : `${safeBase}.${ext}`;
}

function contentTypeForExt(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'pdf':
      return 'application/pdf';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'bmp':
      return 'image/bmp';
    default:
      return 'application/octet-stream';
  }
}

export async function GET(
  req: Request,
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
      .where(and(eq(translationTasks.id, taskId), where))
      .limit(1);
    if (!task) {
      return Response.json({ detail: 'Task not found' }, { status: 404 });
    }
    if (!(await isR2Configured())) {
      return Response.json(
        { detail: 'Storage not configured' },
        { status: 503 }
      );
    }

    const [doc] = await db()
      .select()
      .from(documents)
      .where(eq(documents.id, task.documentId))
      .limit(1);

    const url = new URL(req.url);
    const role = url.searchParams.get('role') === 'source' ? 'source' : 'translated';
    const disposition =
      url.searchParams.get('disposition') === 'attachment'
        ? 'attachment'
        : 'inline';

    const r2Key =
      role === 'source'
        ? task.sourceSliceObjectKey ?? doc?.objectKey ?? null
        : task.outputObjectKey ?? null;

    if (!r2Key) {
      return Response.json({ detail: 'File not ready' }, { status: 404 });
    }

    const bytes = await getObjectBody(r2Key);
    const keyExt = r2Key.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? 'pdf';
    const docExt =
      doc?.filename?.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? 'pdf';
    const ext = role === 'translated' ? keyExt : docExt;
    const downloadName = buildSafeDownloadFilename(
      doc?.filename ?? 'document',
      role,
      ext
    );
    const asciiFallback = downloadName.replace(/[^\x20-\x7E]/g, '_');

    const headers = new Headers();
    headers.set('Content-Type', contentTypeForExt(ext));
    headers.set('Content-Length', String(bytes.byteLength));
    headers.set(
      'Content-Disposition',
      `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(downloadName)}`
    );
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set('Cache-Control', 'private, max-age=3600');

    return new Response(new Uint8Array(bytes), { status: 200, headers });
  } catch (e) {
    console.error('task file stream failed:', e);
    return Response.json(
      { detail: e instanceof Error ? e.message : 'File fetch failed' },
      { status: 500 }
    );
  }
}
