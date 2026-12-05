import { envConfigs } from '@/config';
import { defaultTheme } from '@/config/theme';

// 模块级缓存：避免同一 Worker 实例中重复 import() 同一文件
const pageCache = new Map<string, any>();
const layoutCache = new Map<string, any>();
const blockCache = new Map<string, any>();

/**
 * 显式静态 loader 映射表（替代 `import(\`@/themes/${theme}/blocks/${blockName}\`)` 通配上下文模块）。
 *
 * 原因：Webpack 遇到含变量的模板路径时会把 `src/themes/default/blocks/` 目录下**全部文件**
 * （包含未使用的 `features-flow.tsx` / `features-media.tsx` 所依赖的 `framer-motion` 87 KiB，
 * 以及 `page-detail.tsx` 所依赖的 `github-markdown-css` 5 KiB）一次性打进每个调用 `getThemeBlock`
 * 的页面（包括首页与 `/ocrtranslator`）。改用显式静态 loader 后，每个 block 按需独立分包。
 */
const DEFAULT_PAGE_LOADERS: Record<string, () => Promise<any>> = {
  'dynamic-page': () => import('@/themes/default/pages/dynamic-page'),
  'static-page': () => import('@/themes/default/pages/static-page'),
};

const DEFAULT_LAYOUT_LOADERS: Record<string, () => Promise<any>> = {
  landing: () => import('@/themes/default/layouts/landing'),
};

const DEFAULT_BLOCK_LOADERS: Record<string, () => Promise<any>> = {
  header: () => import('@/themes/default/blocks/header'),
  footer: () => import('@/themes/default/blocks/footer'),
  hero: () => import('@/themes/default/blocks/hero'),
  features: () => import('@/themes/default/blocks/features'),
  'features-list': () => import('@/themes/default/blocks/features-list'),
  'features-accordion': () =>
    import('@/themes/default/blocks/features-accordion'),
  'features-step': () => import('@/themes/default/blocks/features-step'),
  logos: () => import('@/themes/default/blocks/logos'),
  stats: () => import('@/themes/default/blocks/stats'),
  testimonials: () => import('@/themes/default/blocks/testimonials'),
  faq: () => import('@/themes/default/blocks/faq'),
  cta: () => import('@/themes/default/blocks/cta'),
  subscribe: () => import('@/themes/default/blocks/subscribe'),
  pricing: () => import('@/themes/default/blocks/pricing'),
  'tool-grid': () => import('@/themes/default/blocks/tool-grid'),
};

/**
 * get active theme
 */
export function getActiveTheme(): string {
  const theme = envConfigs.theme as string;

  if (theme) {
    return theme;
  }

  return defaultTheme;
}

/**
 * load theme page
 */
export async function getThemePage(pageName: string, theme?: string) {
  const loadTheme = theme || getActiveTheme();
  const cacheKey = `${loadTheme}:${pageName}`;

  if (pageCache.has(cacheKey)) {
    return pageCache.get(cacheKey);
  }

  const loader = DEFAULT_PAGE_LOADERS[pageName];
  if (!loader) {
    throw new Error(`Unknown theme page "${pageName}"`);
  }

  const importedPage = await loader();
  pageCache.set(cacheKey, importedPage.default);
  return importedPage.default;
}

/**
 * load theme layout
 */
export async function getThemeLayout(layoutName: string, theme?: string) {
  const loadTheme = theme || getActiveTheme();
  const cacheKey = `${loadTheme}:${layoutName}`;

  if (layoutCache.has(cacheKey)) {
    return layoutCache.get(cacheKey);
  }

  const loader = DEFAULT_LAYOUT_LOADERS[layoutName];
  if (!loader) {
    throw new Error(`Unknown theme layout "${layoutName}"`);
  }

  const importedLayout = await loader();
  layoutCache.set(cacheKey, importedLayout.default);
  return importedLayout.default;
}

/**
 * convert kebab-case to PascalCase
 */
function kebabToPascalCase(str: string): string {
  return str
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

/**
 * load theme block
 */
export async function getThemeBlock(blockName: string, theme?: string) {
  const loadTheme = theme || getActiveTheme();
  const pascalCaseName = kebabToPascalCase(blockName);
  const cacheKey = `${loadTheme}:${blockName}`;

  if (blockCache.has(cacheKey)) {
    const cached = blockCache.get(cacheKey);
    return cached[pascalCaseName] || cached[blockName];
  }

  const loader = DEFAULT_BLOCK_LOADERS[blockName];
  if (!loader) {
    throw new Error(`Unknown theme block "${blockName}"`);
  }

  const importedBlock = await loader();
  blockCache.set(cacheKey, importedBlock);
  const component = importedBlock[pascalCaseName] || importedBlock[blockName];
  if (!component) {
    throw new Error(`No valid export found in block "${blockName}"`);
  }
  return component;
}
