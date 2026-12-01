/**
 * 为存在预生成变体的本地图片生成响应式 srcset。
 * 仅对已验证存在 `-672` / `-1344` 变体的图片启用，避免其他图片产生 404。
 */
const RESPONSIVE_IMAGE_ALLOWLIST = new Set([
  '/imgs/features/landing-page_new.webp',
]);

export function responsiveSrcset(src: string): string | undefined {
  if (!src || src.startsWith('http') || !RESPONSIVE_IMAGE_ALLOWLIST.has(src)) {
    return undefined;
  }
  const m = src.match(/^(.*?)(\.\w+)$/);
  if (!m) return undefined;
  return `${m[1]}-672${m[2]} 672w, ${src} 1000w, ${m[1]}-1344${m[2]} 1344w`;
}

export function smallImageVariant(src: string): string {
  if (!src || src.startsWith('http') || !RESPONSIVE_IMAGE_ALLOWLIST.has(src)) {
    return src;
  }
  const m = src.match(/^(.*?)(\.\w+)$/);
  if (!m) return src;
  return `${m[1]}-672${m[2]}`;
}
