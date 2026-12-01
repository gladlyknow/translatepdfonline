import { getCloudflareContext } from '@opennextjs/cloudflare';

import { tryGetAlsCfEnv } from '@/shared/lib/worker-runtime-env';

export const isProduction = process.env.NODE_ENV === 'production';

/**
 * Static check for Cloudflare Workers global.
 * Note: OpenNext production Workers may omit `globalThis.Cloudflare`;
 * prefer `isWorkersRuntime()` inside request handlers.
 */
export const isCloudflareWorker =
  typeof globalThis !== 'undefined' && 'Cloudflare' in globalThis;

export function isWorkersRuntime(): boolean {
  if (isCloudflareWorker) return true;
  if (tryGetAlsCfEnv() != null) return true;
  try {
    const ctx = getCloudflareContext() as unknown as {
      env?: Record<string, unknown>;
    };
    return ctx?.env != null;
  } catch {
    return false;
  }
}
