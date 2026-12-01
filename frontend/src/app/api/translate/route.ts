/**
 * POST /api/translate — 兼容路由，统一委派至 OCR 翻译流水线 (/api/ocr/tasks)。
 */
import { POST as createOcrTask } from '@/app/api/ocr/tasks/route';

export async function POST(req: Request) {
  return createOcrTask(req);
}
