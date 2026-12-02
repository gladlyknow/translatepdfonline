import { PDFDocument } from 'pdf-lib';

import { getAllConfigs } from '@/shared/models/config';
import { tryGetAlsCfEnv } from '@/shared/lib/worker-runtime-env';

const BAIDU_OAUTH_TOKEN_URL = 'https://aip.baidubce.com/oauth/2.0/token';
const BAIDU_DOC_TRANS_CREATE_URL =
  'https://aip.baidubce.com/rpc/2.0/mt/v3/doc-translation/create';
const BAIDU_DOC_TRANS_QUERY_URL =
  'https://aip.baidubce.com/rpc/2.0/mt/v3/doc-translation/query';

/** 百度文档翻译 Base64 字符上限为 50MB（官方错误码 216202） */
export const BAIDU_DOC_TRANS_MAX_BASE64_BYTES = 50 * 1024 * 1024;
/** 原始二进制约 37.5MB 对应 ~50MB Base64 */
export const BAIDU_DOC_TRANS_MAX_RAW_BYTES = Math.floor(
  (BAIDU_DOC_TRANS_MAX_BASE64_BYTES * 3) / 4
);

export type BaiduDocOutputFormat = 'pdf' | 'docx';

export type BaiduDocInputFormat =
  | 'doc'
  | 'docx'
  | 'pdf'
  | 'xls'
  | 'xlsx'
  | 'html'
  | 'htm'
  | 'ppt'
  | 'pptx'
  | 'txt'
  | 'xml';

export type BaiduDocTaskStatus =
  | 'NotStarted'
  | 'Running'
  | 'Succeeded'
  | 'Failed'
  | 'Expired';

export type BaiduDocOutputFile = {
  format: string;
  filename: string;
  size: number;
  url: string;
};

export type BaiduDocQueryData = {
  id: string;
  from?: string;
  to?: string;
  domain?: string;
  status: BaiduDocTaskStatus;
  reason?: string;
  input?: {
    format?: string;
    filename?: string;
    size?: number;
    character_count?: number;
  };
  output?: {
    files?: BaiduDocOutputFile[];
  };
  created_at?: number;
  updated_at?: number;
  expired_at?: number;
};

export type BaiduDocTranslateCredentials = {
  clientId: string;
  clientSecret: string;
};

export class BaiduDocTranslateError extends Error {
  readonly code: number | null;
  readonly retryable: boolean;
  readonly logId?: string | number;

  constructor(
    message: string,
    opts?: {
      code?: number | null;
      retryable?: boolean;
      logId?: string | number;
    }
  ) {
    super(message);
    this.name = 'BaiduDocTranslateError';
    this.code = opts?.code ?? null;
    this.retryable = opts?.retryable ?? false;
    this.logId = opts?.logId;
  }
}

/**
 * 站内 UILang（ISO-639-1）到百度大模型文档翻译语种代码的精确映射。
 * 注意：西班牙语为 spa、法语为 fra、日语为 jp、韩语为 kor（不可传 ISO 原码）。
 */
const UI_TO_BAIDU_LANG_MAP: Record<string, string> = {
  auto: 'auto',
  en: 'en',
  zh: 'zh',
  'zh-cn': 'zh',
  'zh-hans': 'zh',
  'zh-tw': 'cht',
  'zh-hant': 'cht',
  es: 'spa',
  spa: 'spa',
  fr: 'fra',
  fra: 'fra',
  it: 'it',
  el: 'el',
  ja: 'jp',
  jp: 'jp',
  ko: 'kor',
  kor: 'kor',
  de: 'de',
  ru: 'ru',
  pt: 'pt',
  ar: 'ara',
  th: 'th',
  vi: 'vie',
};

export function toBaiduDocTranslateLang(
  rawLang: string | null | undefined,
  role: 'from' | 'to'
): string {
  const normalized = String(rawLang ?? '')
    .trim()
    .toLowerCase();
  if (!normalized || normalized === 'auto') {
    if (role === 'from') return 'auto';
    throw new BaiduDocTranslateError('Target language is required', {
      code: 10001,
      retryable: false,
    });
  }
  const mapped = UI_TO_BAIDU_LANG_MAP[normalized];
  if (!mapped) {
    throw new BaiduDocTranslateError(
      `Unsupported translation language: ${normalized}`,
      { code: 10001, retryable: false }
    );
  }
  if (role === 'to' && mapped === 'auto') {
    throw new BaiduDocTranslateError('Target language cannot be auto', {
      code: 10001,
      retryable: false,
    });
  }
  return mapped;
}

export function normalizeBaiduOutputFormat(
  raw: string | null | undefined
): BaiduDocOutputFormat {
  const v = String(raw ?? '')
    .trim()
    .toLowerCase();
  return v === 'pdf' ? 'pdf' : 'docx';
}

export function sanitizeBaiduFilenamePrefix(
  filename: string | null | undefined
): string {
  const base = String(filename ?? 'document')
    .replace(/\.[^./\\]+$/, '')
    .replace(/[\\/:*?"<>|\r\n]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  const safe = base || 'document';
  const suffix = '_translated';
  // 官方限制：output.filename_prefix 长度需 <= 50 字符（含后缀）
  const maxBaseChars = 50 - suffix.length; // 39
  return Array.from(safe).slice(0, maxBaseChars).join('') + suffix;
}

function readEnvString(
  source: Record<string, unknown> | undefined,
  key: string
): string {
  if (!source) return '';
  const val = source[key];
  return typeof val === 'string' ? val.trim() : '';
}

async function tryGetOpenNextCloudflareEnv(): Promise<
  Record<string, unknown> | undefined
> {
  try {
    const mod = (await import('@opennextjs/cloudflare')) as unknown as {
      getCloudflareContext?: () => { env?: Record<string, unknown> };
    };
    const ctx = mod.getCloudflareContext?.();
    if (ctx?.env && typeof ctx.env === 'object') {
      return ctx.env;
    }
  } catch {
    // 非 OpenNext 运行时（如单元测试、本地 Node、独立 Queue Consumer）忽略
  }
  return undefined;
}

export async function resolveBaiduDocTranslateCredentials(): Promise<BaiduDocTranslateCredentials | null> {
  // 1. 优先读 process.env
  let clientId = (process.env.BAIDU_CLIENT_ID ?? '').trim();
  let clientSecret = (process.env.BAIDU_CLIENT_SECRET ?? '').trim();

  // 2. 独立 Worker ALS env 绑定
  if (!clientId || !clientSecret) {
    const alsEnv = tryGetAlsCfEnv();
    clientId ||= readEnvString(alsEnv, 'BAIDU_CLIENT_ID');
    clientSecret ||= readEnvString(alsEnv, 'BAIDU_CLIENT_SECRET');
  }

  // 3. OpenNext Cloudflare Context env 绑定
  if (!clientId || !clientSecret) {
    const cfEnv = await tryGetOpenNextCloudflareEnv();
    clientId ||= readEnvString(cfEnv, 'BAIDU_CLIENT_ID');
    clientSecret ||= readEnvString(cfEnv, 'BAIDU_CLIENT_SECRET');
  }

  // 4. 数据库 config 表兜底（管理后台配置）
  if (!clientId || !clientSecret) {
    try {
      const cfg = await getAllConfigs();
      clientId ||= String(cfg.baidu_client_id ?? '').trim();
      clientSecret ||= String(cfg.baidu_client_secret ?? '').trim();
    } catch {
      // 无数据库环境下安全忽略
    }
  }

  if (!clientId || !clientSecret) {
    return null;
  }
  return { clientId, clientSecret };
}

export async function hasBaiduDocTranslateCredentials(): Promise<boolean> {
  return (await resolveBaiduDocTranslateCredentials()) !== null;
}

type CachedToken = {
  token: string;
  expiresAt: number;
};

const tokenCache = new Map<string, CachedToken>();

export function clearBaiduDocTranslateTokenCache(): void {
  tokenCache.clear();
}

export async function getBaiduDocTranslateAccessToken(
  opts?: {
    credentials?: BaiduDocTranslateCredentials;
    forceRefresh?: boolean;
    fetchImpl?: typeof fetch;
  }
): Promise<string> {
  const creds = opts?.credentials ?? (await resolveBaiduDocTranslateCredentials());
  if (!creds) {
    throw new BaiduDocTranslateError(
      'Baidu Document Translation credentials missing (BAIDU_CLIENT_ID / BAIDU_CLIENT_SECRET)',
      { code: 100, retryable: false }
    );
  }

  const cacheKey = `${creds.clientId}:${creds.clientSecret.slice(0, 6)}`;
  const now = Date.now();
  if (!opts?.forceRefresh) {
    const cached = tokenCache.get(cacheKey);
    if (cached && cached.expiresAt > now + 60_000) {
      return cached.token;
    }
  }

  const fetchFn = opts?.fetchImpl ?? fetch;
  const params = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
  });

  const res = await fetchFn(`${BAIDU_OAUTH_TOKEN_URL}?${params.toString()}`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
  });
  const json = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };
  if (!res.ok || !json.access_token) {
    throw new BaiduDocTranslateError(
      json.error_description ||
        json.error ||
        `Baidu OAuth token request failed (HTTP ${res.status})`,
      { code: res.status, retryable: res.status >= 500 || res.status === 429 }
    );
  }

  const ttlSec =
    typeof json.expires_in === 'number' && json.expires_in > 600
      ? json.expires_in - 300
      : 3600;
  tokenCache.set(cacheKey, {
    token: json.access_token,
    expiresAt: now + ttlSec * 1000,
  });
  return json.access_token;
}

export function classifyBaiduDocTranslateError(
  errorCode: number | null | undefined,
  errorMsg: string | null | undefined
): { message: string; retryable: boolean; isTokenExpired: boolean } {
  const code = typeof errorCode === 'number' ? errorCode : null;
  const raw = (errorMsg ?? '').trim();

  if (code === 110 || code === 111) {
    return {
      message: raw || 'Baidu access token expired',
      retryable: true,
      isTokenExpired: true,
    };
  }
  if (
    code === 1 ||
    code === 2 ||
    code === 4 ||
    code === 18 ||
    code === 19 ||
    code === 10000 ||
    code === 10002 ||
    code === 10003 ||
    code === 10004 ||
    code === 20100 ||
    code === 20101 ||
    code === 282000 ||
    code === 31001 ||
    code === 31006
  ) {
    return {
      message: raw || 'Translation service is temporarily busy; retrying.',
      retryable: true,
      isTokenExpired: false,
    };
  }
  if (code === 216202) {
    return {
      message:
        'File exceeds the 50 MB API limit (after base64 encoding). Split or compress the PDF and try again.',
      retryable: false,
      isTokenExpired: false,
    };
  }
  if (code === 31005) {
    return {
      message: 'Translation API quota limit reached. Please try again later.',
      retryable: false,
      isTokenExpired: false,
    };
  }
  if (code === 10001 || code === 216100 || code === 282003) {
    return {
      message: raw || 'Invalid translation request parameters.',
      retryable: false,
      isTokenExpired: false,
    };
  }
  if (code === 6 || code === 100) {
    return {
      message: raw || 'Baidu Document Translation API authorization error.',
      retryable: false,
      isTokenExpired: false,
    };
  }
  return {
    message:
      raw ||
      (code != null
        ? `Baidu Document Translation error (${code})`
        : 'Baidu Document Translation request failed'),
    retryable: false,
    isTokenExpired: false,
  };
}

function isPngBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  );
}

function isJpegBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  );
}

/**
 * 百度大模型文档翻译输入格式仅支持文档类型（pdf/docx/doc/...），不直接接收裸图像。
 * 对于 PNG/JPEG 图像，使用纯 JS `pdf-lib` 自动封装为 1 页无损 PDF，并配合 `trans_image: 1` 识别翻译。
 */
export async function wrapImageBytesAsSinglePagePdf(
  bytes: Uint8Array
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  let embedded;
  if (isPngBytes(bytes)) {
    embedded = await pdfDoc.embedPng(bytes);
  } else if (isJpegBytes(bytes)) {
    embedded = await pdfDoc.embedJpg(bytes);
  } else {
    throw new BaiduDocTranslateError(
      'Unsupported image format for PDF wrapping. Please upload PDF, PNG, or JPEG.',
      { code: 10001, retryable: false }
    );
  }
  const width = Math.max(1, embedded.width);
  const height = Math.max(1, embedded.height);
  const page = pdfDoc.addPage([width, height]);
  page.drawImage(embedded, { x: 0, y: 0, width, height });
  return pdfDoc.save();
}

export async function prepareInputForBaiduDocTranslation(params: {
  bytes: Uint8Array;
  filename: string;
}): Promise<{
  bytes: Uint8Array;
  format: BaiduDocInputFormat;
  filename: string;
}> {
  const lower = params.filename.toLowerCase();
  if (
    isPngBytes(params.bytes) ||
    isJpegBytes(params.bytes) ||
    /\.(png|jpe?g|webp|bmp)$/i.test(lower)
  ) {
    const pdfBytes = await wrapImageBytesAsSinglePagePdf(params.bytes);
    const pdfName = params.filename.replace(/\.[^.]+$/, '') + '.pdf';
    return {
      bytes: pdfBytes,
      format: 'pdf',
      filename: pdfName,
    };
  }

  const extMatch = lower.match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1] ?? 'pdf';
  const supported = new Set<BaiduDocInputFormat>([
    'doc',
    'docx',
    'pdf',
    'xls',
    'xlsx',
    'html',
    'htm',
    'ppt',
    'pptx',
    'txt',
    'xml',
  ]);
  const format: BaiduDocInputFormat = supported.has(ext as BaiduDocInputFormat)
    ? (ext as BaiduDocInputFormat)
    : 'pdf';

  return {
    bytes: params.bytes,
    format,
    filename: params.filename || `document.${format}`,
  };
}

function uint8ToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString(
    'base64'
  );
}

async function callBaiduDocApiWithTokenRetry<T>(params: {
  url: string;
  body: Record<string, unknown>;
  credentials?: BaiduDocTranslateCredentials;
  fetchImpl?: typeof fetch;
}): Promise<T> {
  const fetchFn = params.fetchImpl ?? fetch;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const token = await getBaiduDocTranslateAccessToken({
      credentials: params.credentials,
      forceRefresh: attempt > 0,
      fetchImpl: fetchFn,
    });
    const res = await fetchFn(
      `${params.url}?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          Accept: 'application/json',
        },
        body: JSON.stringify(params.body),
      }
    );

    const json = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const errCode =
      typeof json.error_code === 'number' ? json.error_code : null;
    const errMsg = typeof json.error_msg === 'string' ? json.error_msg : null;
    const logId =
      typeof json.log_id === 'number' || typeof json.log_id === 'string'
        ? json.log_id
        : undefined;

    if (errCode !== null && errCode !== 0) {
      const classified = classifyBaiduDocTranslateError(errCode, errMsg);
      if (classified.isTokenExpired && attempt === 0) {
        continue;
      }
      throw new BaiduDocTranslateError(classified.message, {
        code: errCode,
        retryable: classified.retryable,
        logId,
      });
    }

    if (!res.ok) {
      throw new BaiduDocTranslateError(
        errMsg || `Baidu Document Translation HTTP ${res.status}`,
        {
          code: res.status,
          retryable: res.status >= 500 || res.status === 429,
          logId,
        }
      );
    }

    return json as T;
  }

  throw new BaiduDocTranslateError(
    'Baidu Document Translation failed after token refresh retry',
    { code: 111, retryable: false }
  );
}

export async function createBaiduLlmDocTranslation(params: {
  bytes: Uint8Array;
  filename: string;
  sourceLang?: string | null;
  targetLang: string;
  outputFormat?: BaiduDocOutputFormat;
  transImage?: 0 | 1;
  credentials?: BaiduDocTranslateCredentials;
  fetchImpl?: typeof fetch;
}): Promise<{ baiduTaskId: string; inputFormat: BaiduDocInputFormat }> {
  const from = toBaiduDocTranslateLang(params.sourceLang, 'from');
  const to = toBaiduDocTranslateLang(params.targetLang, 'to');
  if (from !== 'auto' && from === to) {
    throw new BaiduDocTranslateError(
      'Source language and target language must be different.',
      { code: 10001, retryable: false }
    );
  }

  const prepared = await prepareInputForBaiduDocTranslation({
    bytes: params.bytes,
    filename: params.filename,
  });

  const base64Content = uint8ToBase64(prepared.bytes);
  if (base64Content.length > BAIDU_DOC_TRANS_MAX_BASE64_BYTES) {
    throw new BaiduDocTranslateError(
      'File exceeds the 50 MB API limit (after base64 encoding). Split or compress the PDF and try again.',
      { code: 216202, retryable: false }
    );
  }

  const outFormat = normalizeBaiduOutputFormat(params.outputFormat);
  const body = {
    from,
    to,
    input: {
      content: base64Content,
      format: prepared.format,
      filename: prepared.filename,
      trans_image: params.transImage ?? 1,
    },
    output: {
      formats: [outFormat],
      filename_prefix: sanitizeBaiduFilenamePrefix(prepared.filename),
    },
  };

  const json = await callBaiduDocApiWithTokenRetry<{
    result?: { id?: string };
    log_id?: number | string;
  }>({
    url: BAIDU_DOC_TRANS_CREATE_URL,
    body,
    credentials: params.credentials,
    fetchImpl: params.fetchImpl,
  });

  const baiduTaskId = json.result?.id?.trim();
  if (!baiduTaskId) {
    throw new BaiduDocTranslateError(
      'Baidu Document Translation create response missing result.id',
      { code: 10000, retryable: true, logId: json.log_id }
    );
  }

  return { baiduTaskId, inputFormat: prepared.format };
}

export async function queryBaiduLlmDocTranslation(params: {
  baiduTaskId: string;
  credentials?: BaiduDocTranslateCredentials;
  fetchImpl?: typeof fetch;
}): Promise<BaiduDocQueryData> {
  const id = params.baiduTaskId.trim();
  if (!id) {
    throw new BaiduDocTranslateError('Missing Baidu document translation task id', {
      code: 10001,
      retryable: false,
    });
  }

  const json = await callBaiduDocApiWithTokenRetry<{
    result?: { data?: BaiduDocQueryData };
    log_id?: number | string;
  }>({
    url: BAIDU_DOC_TRANS_QUERY_URL,
    body: { id },
    credentials: params.credentials,
    fetchImpl: params.fetchImpl,
  });

  const data = json.result?.data;
  if (!data || !data.status) {
    throw new BaiduDocTranslateError(
      'Baidu Document Translation query response missing result.data.status',
      { code: 10000, retryable: true, logId: json.log_id }
    );
  }

  return data;
}
