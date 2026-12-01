/**
 * R2 presigned URLs & object operations (unified aws4fetch for Workers & Node 20+).
 *
 * Resolution order (each field filled from first non-empty source), except in
 * Queues consumer (`tryGetAlsCfEnv()`): only DB `r2_*` rows via `loadConfigsFromDatabase()`.
 * General Worker / Node:
 * 1) Worker: DB admin settings (`r2_*`) -> Env fallback
 * 2) Local Node: Env (`R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`) -> DB fallback
 */

import { AwsClient } from 'aws4fetch';
import { getAllConfigs, loadConfigsFromDatabase } from '@/shared/models/config';
import { isWorkersRuntime } from './env';
import { tryGetAlsCfEnv } from '@/shared/lib/worker-runtime-env';

export type TranslateR2S3Credentials = {
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string;
  source?: 'db' | 'env' | 'mixed';
};

function createAwsClient(creds: TranslateR2S3Credentials): AwsClient {
  return new AwsClient({
    service: 's3',
    region: 'auto',
    accessKeyId: creds.accessKeyId,
    secretAccessKey: creds.secretAccessKey,
  });
}

function getR2EnvFromProcess(): TranslateR2S3Credentials {
  const endpoint = (
    process.env.R2_ENDPOINT_URL ||
    process.env.R2_ENDPOINT ||
    ''
  )
    .trim()
    .replace(/\/$/, '');
  return {
    bucket: (process.env.R2_BUCKET ?? '').trim(),
    accessKeyId: (process.env.R2_ACCESS_KEY_ID ?? '').trim(),
    secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY ?? '').trim(),
    endpoint,
  };
}

function getR2EnvFromDb(c: Record<string, unknown>): TranslateR2S3Credentials {
  return {
    bucket: String(c.r2_bucket_name ?? '').trim(),
    accessKeyId: String(c.r2_access_key ?? '').trim(),
    secretAccessKey: String(c.r2_secret_key ?? '').trim(),
    endpoint: String(c.r2_endpoint ?? '')
      .trim()
      .replace(/\/$/, ''),
  };
}

function normalizeHttpsEndpoint(raw: string): string {
  const s = String(raw || '').trim().replace(/\/$/, '');
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' || !u.host) return '';
    return `${u.protocol}//${u.host}${u.pathname}`.replace(/\/$/, '');
  } catch {
    return '';
  }
}

function summarizeR2Key(key: string): string {
  const s = String(key || '').trim();
  if (!s) return '(empty)';
  return s.length > 96 ? `${s.slice(0, 96)}...` : s;
}

export async function resolveTranslateR2S3Env(): Promise<TranslateR2S3Credentials | null> {
  const fromEnv = getR2EnvFromProcess();
  const envNormalized: TranslateR2S3Credentials = {
    ...fromEnv,
    endpoint: normalizeHttpsEndpoint(fromEnv.endpoint),
  };

  if (tryGetAlsCfEnv()) {
    try {
      const c = await loadConfigsFromDatabase();
      const raw = getR2EnvFromDb(c as Record<string, unknown>);
      const dbOnly = {
        ...raw,
        endpoint: normalizeHttpsEndpoint(raw.endpoint),
      };
      const bucket = String(dbOnly.bucket || '').trim();
      const accessKeyId = String(dbOnly.accessKeyId || '').trim();
      const secretAccessKey = String(dbOnly.secretAccessKey || '').trim();
      const endpoint = normalizeHttpsEndpoint(String(dbOnly.endpoint || ''));
      if (!(bucket && accessKeyId && secretAccessKey && endpoint)) {
        return null;
      }
      return {
        bucket,
        accessKeyId,
        secretAccessKey,
        endpoint,
        source: 'db',
      };
    } catch {
      return null;
    }
  }

  let dbNormalized: TranslateR2S3Credentials | null = null;
  try {
    const c = await getAllConfigs();
    const raw = getR2EnvFromDb(c as Record<string, unknown>);
    dbNormalized = { ...raw, endpoint: normalizeHttpsEndpoint(raw.endpoint) };
  } catch {
    // DB 读取失败时走 fallback
  }

  const inWorkers = isWorkersRuntime();
  const primary = inWorkers ? dbNormalized : envNormalized;
  const fallback = inWorkers ? envNormalized : dbNormalized;

  const bucket = String(primary?.bucket || fallback?.bucket || '').trim();
  const accessKeyId = String(
    primary?.accessKeyId || fallback?.accessKeyId || ''
  ).trim();
  const secretAccessKey = String(
    primary?.secretAccessKey || fallback?.secretAccessKey || ''
  ).trim();
  const endpoint = normalizeHttpsEndpoint(
    String(primary?.endpoint || fallback?.endpoint || '')
  );

  if (!(bucket && accessKeyId && secretAccessKey && endpoint)) {
    return null;
  }

  const source: TranslateR2S3Credentials['source'] =
    bucket === primary?.bucket &&
    accessKeyId === primary?.accessKeyId &&
    secretAccessKey === primary?.secretAccessKey &&
    endpoint === primary?.endpoint
      ? inWorkers
        ? 'db'
        : 'env'
      : 'mixed';

  return { bucket, accessKeyId, secretAccessKey, endpoint, source };
}

export function getR2PublicBaseUrl(): string {
  const url = (
    process.env.R2_PUBLIC_URL ||
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    ''
  ).trim();
  return url.replace(/\/+$/, '');
}

export function encodeR2KeyForPublicUrl(key: string): string {
  return key
    .split('/')
    .map((s) => encodeURIComponent(s))
    .join('/');
}

function normalizePublicReadBaseUrl(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return `${u.protocol}//${u.host}${u.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

export async function resolveR2PublicReadBaseUrl(): Promise<string> {
  const fromEnv = normalizePublicReadBaseUrl(
    String(
      process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL || ''
    )
  );
  if (fromEnv) return fromEnv;
  if (typeof window !== 'undefined') return '';
  try {
    const cfg = await getAllConfigs();
    return normalizePublicReadBaseUrl(String(cfg['r2_domain'] ?? ''));
  } catch {
    return '';
  }
}

export async function isR2Configured(): Promise<boolean> {
  const creds = await resolveTranslateR2S3Env();
  const hasS3 = creds != null;
  const hasPublicRead = Boolean(getR2PublicBaseUrl());
  return hasS3 || (!isWorkersRuntime() && hasPublicRead);
}

export type CreatePresignedGetOptions = {
  responseContentDisposition?: string;
};

export async function createPresignedPut(
  key: string,
  contentType: string,
  expiresInSeconds = 600
): Promise<string> {
  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const inWorkers = isWorkersRuntime();
  console.log(
    '[r2/presign_put] config_resolved',
    JSON.stringify({
      source: creds.source ?? 'unknown',
      endpoint_host: (() => {
        try {
          return new URL(creds.endpoint).host;
        } catch {
          return '(invalid)';
        }
      })(),
      bucket: creds.bucket,
      key: summarizeR2Key(key),
      worker: inWorkers,
    })
  );
  const client = createAwsClient(creds);
  const url = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}?X-Amz-Expires=${expiresInSeconds}`;
  const signed = await client.sign(
    new Request(url, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
    }),
    { aws: { signQuery: true } }
  );
  return signed.url;
}

export async function createPresignedGet(
  key: string,
  expiresInSeconds = 3600,
  options?: CreatePresignedGetOptions
): Promise<string> {
  if (!options?.responseContentDisposition) {
    const pubBase = await resolveR2PublicReadBaseUrl();
    if (pubBase) {
      return `${pubBase.replace(/\/$/, '')}/${encodeR2KeyForPublicUrl(key)}`;
    }
  }

  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const inWorkers = isWorkersRuntime();
  console.log(
    '[r2/presign_get] config_resolved',
    JSON.stringify({
      source: creds.source ?? 'unknown',
      endpoint_host: (() => {
        try {
          return new URL(creds.endpoint).host;
        } catch {
          return '(invalid)';
        }
      })(),
      bucket: creds.bucket,
      key: summarizeR2Key(key),
      worker: inWorkers,
    })
  );

  const client = createAwsClient(creds);
  const base = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}`;
  const u = new URL(base);
  u.searchParams.set('X-Amz-Expires', String(expiresInSeconds));
  if (options?.responseContentDisposition) {
    u.searchParams.set(
      'response-content-disposition',
      options.responseContentDisposition
    );
  }
  const signed = await client.sign(new Request(u.toString()), {
    aws: { signQuery: true },
  });
  return signed.url;
}

export async function resolveR2ObjectPublicUrl(
  key: string,
  presignExpiresSeconds = 7 * 24 * 3600
): Promise<string> {
  return createPresignedGet(key, presignExpiresSeconds);
}

export async function getObjectByteRange(
  key: string,
  startInclusive: number,
  endInclusive: number
): Promise<Uint8Array> {
  if (endInclusive < startInclusive || startInclusive < 0) {
    throw new Error('Invalid byte range');
  }
  const range = `bytes=${startInclusive}-${endInclusive}`;
  const inWorkers = isWorkersRuntime();

  if (!inWorkers) {
    const publicBase = await resolveR2PublicReadBaseUrl();
    if (publicBase) {
      const url = `${publicBase.replace(/\/$/, '')}/${encodeR2KeyForPublicUrl(key)}`;
      const res = await fetch(url, {
        headers: { Range: range },
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) {
        throw new Error(`R2 range get failed: ${res.status}`);
      }
      return new Uint8Array(await res.arrayBuffer());
    }
  }

  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const client = createAwsClient(creds);
  const base = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}`;
  const u = new URL(base);
  u.searchParams.set('X-Amz-Expires', '600');
  const signed = await client.sign(
    new Request(u.toString(), { method: 'GET', headers: { Range: range } }),
    { aws: { signQuery: true } }
  );
  const res = await fetch(signed.url, { headers: { Range: range } });
  if (!res.ok) {
    throw new Error(`R2 range get failed: ${res.status}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

export async function getObjectBody(key: string): Promise<Uint8Array> {
  const url = await createPresignedGet(key, 3600);
  const inWorkers = isWorkersRuntime();
  if (inWorkers) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`R2 get failed: ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }

  const timeoutMs = 90_000;
  const isTimeoutError = (e: unknown): boolean => {
    const err = e as Error & { cause?: { code?: string }; code?: string };
    return (
      err?.name === 'AbortError' ||
      err?.cause?.code === 'UND_ERR_CONNECT_TIMEOUT' ||
      (typeof err?.message === 'string' && err.message.includes('timeout'))
    );
  };

  let lastErr: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`R2 get failed: ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    } catch (e) {
      lastErr = e;
      if (!isTimeoutError(e) || attempt === 3) break;
    }
  }
  if (isTimeoutError(lastErr)) {
    throw new Error(
      'Storage connection timed out. Check network or try again later.'
    );
  }
  throw lastErr;
}

export async function putObject(
  key: string,
  body: Uint8Array,
  contentType = 'application/pdf'
): Promise<void> {
  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const client = createAwsClient(creds);
  const url = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}`;
  const req = new Request(url, {
    method: 'PUT',
    body: new Blob([body as BlobPart], { type: contentType }),
    headers: { 'Content-Type': contentType },
  });
  const signed = await client.sign(req);
  const res = await fetch(signed);
  if (!res.ok) throw new Error(`R2 put failed: ${res.status}`);
}

export async function deleteObject(key: string): Promise<void> {
  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const client = createAwsClient(creds);
  const url = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}`;
  const signed = await client.sign(new Request(url, { method: 'DELETE' }));
  const res = await fetch(signed);
  if (res.status === 404) return;
  if (!res.ok) throw new Error(`R2 delete failed: ${res.status}`);
}

export type R2HeadResult = {
  ok: boolean;
  contentLength: number | null;
};

export async function r2HeadObject(key: string): Promise<R2HeadResult> {
  const creds = await resolveTranslateR2S3Env();
  if (!creds) throw new Error('R2 not configured');
  const client = createAwsClient(creds);
  const url = `${creds.endpoint}/${creds.bucket}/${encodeR2KeyForPublicUrl(key)}`;
  const signed = await client.sign(new Request(url, { method: 'HEAD' }), {
    aws: { signQuery: true },
  });
  const res = await fetch(signed.url, { method: 'HEAD' });
  if (res.status === 404) {
    return { ok: false, contentLength: null };
  }
  if (!res.ok) {
    throw new Error(`R2 head failed: ${res.status}`);
  }
  const cl = res.headers.get('content-length');
  return {
    ok: true,
    contentLength: cl != null && cl !== '' ? parseInt(cl, 10) : null,
  };
}

export async function r2ObjectExists(key: string): Promise<boolean> {
  const h = await r2HeadObject(key);
  return h.ok;
}
