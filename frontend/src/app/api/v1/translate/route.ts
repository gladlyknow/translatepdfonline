/**
 * POST /api/v1/translate — 对外公开的稳定翻译 API 端点。
 */
import { handleV1Translate } from '../translate-handler';

export async function POST(req: Request) {
  return handleV1Translate(req, '/api/v1/translate');
}
