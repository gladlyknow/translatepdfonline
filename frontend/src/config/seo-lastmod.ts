/**
 * Sitemap <lastmod> registry.
 *
 * Google only trusts <lastmod> when it is consistently accurate, so do NOT bump
 * the default for unrelated releases. Update an entry only when the visible
 * content of that page (or page family) materially changes.
 *
 * Resolution order (first match wins):
 *   1. PAGE_LASTMOD   key: `${locale}:${pathname}`
 *   2. ROUTE_LASTMOD  key: `${pathname}` (all locales)
 *   3. DEFAULT_CONTENT_LASTMOD
 */
export const DEFAULT_CONTENT_LASTMOD = '2026-12-03';

const ROUTE_LASTMOD: Readonly<Record<string, string>> = {
  // 1e7734cc: home page + pricing page rebuilt / enriched
  '/': '2026-12-07',
  '/pricing': '2026-12-07',
};

const PAGE_LASTMOD: Readonly<Record<string, string>> = {
  // 1e7734cc (2026-12-07): copy updates in tool message files
  'en:/jpg-to-word': '2026-12-07',
  'ru:/jpg-to-word': '2026-12-07',
  'es:/image-to-text': '2026-12-07',
  'es:/docs/contract-comparison': '2026-12-07',
  'ko:/docs/ocr-workbench': '2026-12-07',
  // 1701c08b (2026-12-11): SERP title/description upgrades
  'en:/pdf-to-excel': '2026-12-11',
  'en:/pdf-to-text': '2026-12-11',
  'fr:/jpg-to-word': '2026-12-11',
  'ru:/pdf-to-text': '2026-12-11',
  // 2026-12-18: /docs/upload troubleshooting section (en/ru) + size-limit fix (fr/ru)
  'en:/docs/upload': '2026-12-18',
  'ru:/docs/upload': '2026-12-18',
  'fr:/docs/upload': '2026-12-18',
};

export function resolveContentLastmod(pathname: string, locale: string): string {
  return (
    PAGE_LASTMOD[`${locale}:${pathname}`] ??
    ROUTE_LASTMOD[pathname] ??
    DEFAULT_CONTENT_LASTMOD
  );
}
