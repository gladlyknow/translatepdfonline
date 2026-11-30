import type { Header } from '@/shared/types/blocks/landing';

export const PDF_TOOL_LOCALES = ['en', 'zh'] as const;

export type PdfToolLocale = (typeof PDF_TOOL_LOCALES)[number];
export type PdfToolProcessing = 'browser-local' | 'server';
export type PdfToolAccess = 'free-no-account' | 'credits' | 'mixed';
export type PdfToolStatus = 'planned' | 'beta' | 'live';
export type PdfToolGroup = 'local' | 'convert';

type LocalizedToolCopy = {
  title: string;
  description: string;
  group: string;
};

export type PdfToolDefinition = {
  id: string;
  path: string;
  icon: string;
  group: PdfToolGroup;
  status: PdfToolStatus;
  locales: readonly string[];
  processing: PdfToolProcessing;
  access: PdfToolAccess;
  navigationOrder: number;
  homeFeatured: boolean;
  footerVisible: boolean;
  sitemapVisible: boolean;
  llmsVisible: boolean;
  limits?: string;
  outputRisks?: string;
  navigation: Record<PdfToolLocale, LocalizedToolCopy>;
};

const ALL_LOCALES = [
  'en',
  'zh',
  'es',
  'fr',
  'it',
  'el',
  'ja',
  'ko',
  'de',
  'ru',
] as const;

/**
 * Product registry for public PDF tools.
 *
 * Availability, processing location, access model and route visibility belong
 * here. Long-form page copy remains localized alongside each page so a future
 * translation cannot silently change product behavior.
 */
export const PDF_TOOL_REGISTRY: readonly PdfToolDefinition[] = [
  {
    id: 'merge-pdf',
    path: '/merge-pdf',
    icon: 'Files',
    group: 'local',
    status: 'live',
    locales: PDF_TOOL_LOCALES,
    processing: 'browser-local',
    access: 'free-no-account',
    navigationOrder: 10,
    homeFeatured: true,
    footerVisible: false,
    sitemapVisible: true,
    llmsVisible: true,
    limits: '2–20 PDFs, 100 MB total',
    outputRisks: 'Bookmarks, forms, attachments and signatures may change.',
    navigation: {
      en: {
        title: 'Merge PDF',
        description: 'Combine PDFs locally in your browser',
        group: 'Local PDF tools',
      },
      zh: {
        title: '合并 PDF',
        description: '在浏览器本地组合多个 PDF',
        group: '本地 PDF 工具',
      },
    },
  },
  {
    id: 'compress-pdf',
    path: '/compress-pdf',
    icon: 'Minimize2',
    group: 'local',
    status: 'live',
    locales: PDF_TOOL_LOCALES,
    processing: 'browser-local',
    access: 'free-no-account',
    navigationOrder: 20,
    homeFeatured: true,
    footerVisible: false,
    sitemapVisible: true,
    llmsVisible: true,
    limits: 'One PDF, 50 MB, 100 pages',
    outputRisks: 'Visual modes flatten pages and remove interactive content.',
    navigation: {
      en: {
        title: 'Compress PDF',
        description: 'Reduce size with explicit quality choices',
        group: 'Local PDF tools',
      },
      zh: {
        title: '压缩 PDF',
        description: '按明确的画质取舍减小文件',
        group: '本地 PDF 工具',
      },
    },
  },
  {
    id: 'split-pdf',
    path: '/split-pdf',
    icon: 'Scissors',
    group: 'local',
    status: 'live',
    locales: PDF_TOOL_LOCALES,
    processing: 'browser-local',
    access: 'free-no-account',
    navigationOrder: 30,
    homeFeatured: true,
    footerVisible: false,
    sitemapVisible: true,
    llmsVisible: true,
    limits: 'One PDF, 50 MB, 100 pages',
    outputRisks: 'Bookmarks, forms, attachments and signatures may change.',
    navigation: {
      en: {
        title: 'Split PDF',
        description: 'Export page ranges or every page as a ZIP',
        group: 'Local PDF tools',
      },
      zh: {
        title: '拆分 PDF',
        description: '按页码范围或逐页导出 ZIP',
        group: '本地 PDF 工具',
      },
    },
  },
  {
    id: 'organize-pdf',
    path: '/organize-pdf',
    icon: 'GalleryVerticalEnd',
    group: 'local',
    status: 'live',
    locales: PDF_TOOL_LOCALES,
    processing: 'browser-local',
    access: 'free-no-account',
    navigationOrder: 40,
    homeFeatured: true,
    footerVisible: false,
    sitemapVisible: true,
    llmsVisible: true,
    limits: 'One PDF, 50 MB, 100 pages',
    outputRisks: 'Bookmarks, forms, attachments and signatures may change.',
    navigation: {
      en: {
        title: 'Organize PDF',
        description: 'Reorder, rotate, delete, duplicate or extract pages',
        group: 'Local PDF tools',
      },
      zh: {
        title: '整理 PDF 页面',
        description: '排序、旋转、删除、复制或提取页面',
        group: '本地 PDF 工具',
      },
    },
  },
  ...[
    ['pdf-to-text', '/pdf-to-text', 'FileText', 'PDF to Text', 'PDF 转文字'],
    [
      'pdf-to-word-doc',
      '/pdf-to-word-doc',
      'FileText',
      'PDF to Word Doc',
      'PDF 转 Word',
    ],
    [
      'pdf-to-md',
      '/pdf-to-md',
      'FileText',
      'PDF to Markdown',
      'PDF 转 Markdown',
    ],
    [
      'pdf-to-excel',
      '/pdf-to-excel',
      'FileSpreadsheet',
      'PDF to Excel',
      'PDF 转 Excel',
    ],
    ['image-to-text', '/image-to-text', 'Image', 'Image to Text', '图片转文字'],
    ['jpg-to-word', '/jpg-to-word', 'Image', 'JPG to Word', 'JPG 转 Word'],
    [
      'photo-to-word',
      '/photo-to-word',
      'Image',
      'Photo to Word',
      '照片转 Word',
    ],
  ].map(([id, path, icon, enTitle, zhTitle], index): PdfToolDefinition => ({
    id,
    path,
    icon,
    group: 'convert',
    status: 'live',
    locales: ALL_LOCALES,
    processing: 'server',
    access: 'mixed',
    navigationOrder: 100 + index * 10,
    homeFeatured: false,
    footerVisible: false,
    sitemapVisible: true,
    llmsVisible: true,
    navigation: {
      en: {
        title: enTitle,
        description: 'Open the conversion workflow',
        group: 'Convert & OCR',
      },
      zh: {
        title: zhTitle,
        description: '打开转换处理流程',
        group: '转换与 OCR',
      },
    },
  })),
] as const;

export const livePdfTools = PDF_TOOL_REGISTRY.filter(
  (tool) => tool.status === 'live'
);

export const browserLocalPdfTools = livePdfTools.filter(
  (tool) => tool.processing === 'browser-local'
);

export function isPdfToolLocale(locale: string): locale is PdfToolLocale {
  return PDF_TOOL_LOCALES.includes(locale as PdfToolLocale);
}

export function withRegisteredToolsNavigation(
  header: Header,
  locale: string
): Header {
  if (!isPdfToolLocale(locale) || !header.nav) return header;

  const children = livePdfTools
    .filter((tool) => tool.locales.includes(locale))
    .sort((left, right) => left.navigationOrder - right.navigationOrder)
    .map((tool) => ({
      id: tool.id,
      title: tool.navigation[locale].title,
      description: tool.navigation[locale].description,
      group: tool.navigation[locale].group,
      url: tool.path,
      icon: tool.icon,
    }));

  return {
    ...header,
    nav: {
      ...header.nav,
      items: header.nav.items.map((item) =>
        item.id === 'tools-menu' ? { ...item, children } : item
      ),
    },
  };
}
