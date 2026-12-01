/**
 * Picks a subset of dotted message namespaces for NextIntlClientProvider so
 * public pages do not serialize unrelated admin/settings/other-page JSON.
 */
export function pickClientMessages(
  messages: Record<string, any>,
  paths: readonly string[]
): Record<string, any> {
  const out: Record<string, any> = {};

  for (const path of paths) {
    const keys = path.split('.');
    let src: any = messages;
    for (const key of keys) {
      if (src == null || typeof src !== 'object' || !(key in src)) {
        src = undefined;
        break;
      }
      src = src[key];
    }
    if (src === undefined) continue;

    let dst: any = out;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!dst[key] || typeof dst[key] !== 'object') {
        dst[key] = {};
      }
      dst = dst[key];
    }
    dst[keys[keys.length - 1]] = src;
  }

  return out;
}

export const BASE_CLIENT_MESSAGE_NAMESPACES = [
  'common',
  'landing',
  'translate.home',
  'translate.upload',
  'translate.historyDrawer',
  'translate.translate',
  'translate.languages',
] as const;
