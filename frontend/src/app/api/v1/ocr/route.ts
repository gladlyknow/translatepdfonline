/**
 * POST /api/v1/ocr — API Key 创建 OCR 翻译任务（与 /api/v1/translate 共用处理逻辑）。
 */
import { handleV1Translate } from '../translate-handler';

export async function POST(req: Request) {
  return handleV1Translate(req, '/api/v1/ocr');
}
