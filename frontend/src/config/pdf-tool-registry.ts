import type { Header } from '@/shared/types/blocks/landing';

export const ALL_LOCALES = [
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

export type SupportedLocale = (typeof ALL_LOCALES)[number];

/** 全站 10 种语言均完整支持合并、拆分、压缩、整理本地 PDF 工具 */
export const PDF_TOOL_LOCALES = ALL_LOCALES;
export type PdfToolLocale = SupportedLocale;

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
  navigation: Record<SupportedLocale, LocalizedToolCopy>;
};

const LOCAL_GROUP_LABELS: Record<SupportedLocale, string> = {
  en: 'Local PDF tools',
  zh: '本地 PDF 工具',
  es: 'Herramientas PDF locales',
  fr: 'Outils PDF locaux',
  it: 'Strumenti PDF locali',
  el: 'Τοπικά εργαλεία PDF',
  ja: 'ローカル PDF ツール',
  ko: '로컬 PDF 도구',
  de: 'Lokale PDF-Werkzeuge',
  ru: 'Локальные PDF-инструменты',
};

const CONVERT_GROUP_LABELS: Record<SupportedLocale, string> = {
  en: 'Convert & OCR',
  zh: '转换与 OCR',
  es: 'Conversión y OCR',
  fr: 'Conversion et OCR',
  it: 'Conversione e OCR',
  el: 'Μετατροπή & OCR',
  ja: '変換・OCR',
  ko: '변환 및 OCR',
  de: 'Konvertierung & OCR',
  ru: 'Конвертация и OCR',
};

const LOCAL_TOOL_TRANSLATIONS: Record<
  'merge-pdf' | 'compress-pdf' | 'split-pdf' | 'organize-pdf',
  Record<SupportedLocale, { title: string; description: string }>
> = {
  'merge-pdf': {
    en: { title: 'Merge PDF', description: 'Combine PDFs locally in your browser' },
    zh: { title: '合并 PDF', description: '在浏览器本地组合多个 PDF' },
    es: { title: 'Unir PDF', description: 'Combina archivos PDF localmente en tu navegador' },
    fr: { title: 'Fusionner PDF', description: 'Combinez des PDF localement dans le navigateur' },
    it: { title: 'Unisci PDF', description: 'Combina più PDF localmente nel browser' },
    el: { title: 'Συγχώνευση PDF', description: 'Συνδυάστε PDF τοπικά στον περιηγητή σας' },
    ja: { title: 'PDF 結合', description: 'ブラウザ内で複数 PDF をローカル結合' },
    ko: { title: 'PDF 병합', description: '브라우저에서 여러 PDF를 로컬로 병합' },
    de: { title: 'PDF zusammenfügen', description: 'PDFs direkt im Browser zusammenführen' },
    ru: { title: 'Объединить PDF', description: 'Объединяйте PDF локально в браузере' },
  },
  'compress-pdf': {
    en: { title: 'Compress PDF', description: 'Reduce size with explicit quality choices' },
    zh: { title: '压缩 PDF', description: '按明确的画质取舍减小文件' },
    es: { title: 'Comprimir PDF', description: 'Reduce el tamaño con modos claros de calidad' },
    fr: { title: 'Compresser PDF', description: 'Réduisez la taille avec des modes de qualité clairs' },
    it: { title: 'Comprimi PDF', description: 'Riduci il peso con scelte di qualità trasparenti' },
    el: { title: 'Συμπίεση PDF', description: 'Μειώστε το μέγεθος με σαφείς επιλογές ποιότητας' },
    ja: { title: 'PDF 圧縮', description: '画質モードを選んでファイル容量を削減' },
    ko: { title: 'PDF 압축', description: '명확한 품질 옵션으로 PDF 용량 축소' },
    de: { title: 'PDF komprimieren', description: 'Dateigröße mit klaren Qualitätsstufen reduzieren' },
    ru: { title: 'Сжать PDF', description: 'Уменьшите размер с понятным выбором качества' },
  },
  'split-pdf': {
    en: { title: 'Split PDF', description: 'Export page ranges or every page as a ZIP' },
    zh: { title: '拆分 PDF', description: '按页码范围或逐页导出 ZIP' },
    es: { title: 'Dividir PDF', description: 'Exporta rangos o cada página en un ZIP' },
    fr: { title: 'Diviser PDF', description: 'Exportez des plages ou chaque page en ZIP' },
    it: { title: 'Dividi PDF', description: 'Esporta intervalli o singole pagine in ZIP' },
    el: { title: 'Διαχωρισμός PDF', description: 'Εξαγωγή εύρους ή κάθε σελίδας σε ZIP' },
    ja: { title: 'PDF 分割', description: 'ページ範囲指定または全ページ分割で ZIP 出力' },
    ko: { title: 'PDF 분할', description: '페이지 범위 또는 개별 페이지를 ZIP으로 내보내기' },
    de: { title: 'PDF teilen', description: 'Seitenbereiche oder Einzelseiten als ZIP exportieren' },
    ru: { title: 'Разделить PDF', description: 'Экспорт диапазонов или каждой страницы в ZIP' },
  },
  'organize-pdf': {
    en: { title: 'Organize PDF', description: 'Reorder, rotate, delete, duplicate or extract pages' },
    zh: { title: '整理 PDF 页面', description: '排序、旋转、删除、复制或提取页面' },
    es: { title: 'Organizar PDF', description: 'Reordena, rota, elimina, duplica o extrae páginas' },
    fr: { title: 'Organiser PDF', description: 'Réorganisez, pivotez, supprimez ou extrayez des pages' },
    it: { title: 'Organizza PDF', description: 'Riordina, ruota, elimina, duplica o estrai pagine' },
    el: { title: 'Οργάνωση PDF', description: 'Αναδιάταξη, περιστροφή, διαγραφή ή εξαγωγή σελίδων' },
    ja: { title: 'PDF ページ整理', description: 'ページの並べ替え・回転・削除・複製・抽出' },
    ko: { title: 'PDF 페이지 정리', description: '페이지 순서 변경, 회전, 삭제, 복제 및 추출' },
    de: { title: 'PDF organisieren', description: 'Seiten sortieren, drehen, löschen oder extrahieren' },
    ru: { title: 'Организовать PDF', description: 'Сортировка, поворот, удаление и извлечение страниц' },
  },
};

const CONVERT_TOOL_TRANSLATIONS: Record<
  string,
  Record<SupportedLocale, { title: string; description: string }>
> = {
  'pdf-to-text': {
    en: { title: 'PDF to Text', description: 'Extract selectable & scanned text' },
    zh: { title: 'PDF 转文字', description: '提取数字版与扫描件文本' },
    es: { title: 'PDF a Texto', description: 'Extraer texto digital y escaneado' },
    fr: { title: 'PDF en Texte', description: 'Extraire le texte numérique et scanné' },
    it: { title: 'PDF in Testo', description: 'Estrai testo digitale e scansionato' },
    el: { title: 'PDF σε Κείμενο', description: 'Εξαγωγή κειμένου με OCR' },
    ja: { title: 'PDF テキスト抽出', description: 'デジタル・スキャンPDFから文字抽出' },
    ko: { title: 'PDF 텍스트 추출', description: '디지털·스캔 PDF 텍스트 추출' },
    de: { title: 'PDF in Text', description: 'Text aus digitalen & gescannten PDFs' },
    ru: { title: 'PDF в текст', description: 'Извлечение текста и OCR сканов' },
  },
  'pdf-to-word-doc': {
    en: { title: 'PDF to Word', description: 'Convert PDF pages into editable DOCX' },
    zh: { title: 'PDF 转 Word', description: '转换为可编辑的 DOCX 文档' },
    es: { title: 'PDF a Word', description: 'Convertir PDF a DOCX editable' },
    fr: { title: 'PDF en Word', description: 'Convertir un PDF en DOCX modifiable' },
    it: { title: 'PDF in Word', description: 'Converti PDF in DOCX modificabile' },
    el: { title: 'PDF σε Word', description: 'Μετατροπή PDF σε επεξεργάσιμο DOCX' },
    ja: { title: 'PDF Word 変換', description: '編集可能な DOCX 文書へ変換' },
    ko: { title: 'PDF Word 변환', description: '편집 가능한 DOCX 문서로 변환' },
    de: { title: 'PDF in Word', description: 'PDF in bearbeitbares DOCX umwandeln' },
    ru: { title: 'PDF в Word', description: 'Конвертация PDF в редактируемый DOCX' },
  },
  'pdf-to-md': {
    en: { title: 'PDF to Markdown', description: 'Structured headings, lists & tables' },
    zh: { title: 'PDF 转 Markdown', description: '导出结构化标题、列表与表格' },
    es: { title: 'PDF a Markdown', description: 'Exportar encabezados y tablas en MD' },
    fr: { title: 'PDF en Markdown', description: 'Titres, listes et tableaux structurés' },
    it: { title: 'PDF in Markdown', description: 'Titoli, elenchi e tabelle in MD' },
    el: { title: 'PDF σε Markdown', description: 'Δομημένη εξαγωγή σε Markdown' },
    ja: { title: 'PDF Markdown 変換', description: '見出し・表を構造化 Markdown へ出力' },
    ko: { title: 'PDF Markdown 변환', description: '제목·표를 구조화된 MD로 변환' },
    de: { title: 'PDF in Markdown', description: 'Überschriften & Tabellen als MD' },
    ru: { title: 'PDF в Markdown', description: 'Структурированный экспорт в MD' },
  },
  'pdf-to-excel': {
    en: { title: 'PDF to Excel', description: 'Extract tabular schedules to XLSX' },
    zh: { title: 'PDF 转 Excel', description: '识别表格并导出为 XLSX 工作表' },
    es: { title: 'PDF a Excel', description: 'Extraer tablas de PDF a hojas XLSX' },
    fr: { title: 'PDF en Excel', description: 'Extraire les tableaux vers XLSX' },
    it: { title: 'PDF in Excel', description: 'Estrai tabelle PDF in fogli XLSX' },
    el: { title: 'PDF σε Excel', description: 'Εξαγωγή πινάκων σε φύλλα XLSX' },
    ja: { title: 'PDF Excel 変換', description: 'PDF内の表データを XLSX へ抽出' },
    ko: { title: 'PDF Excel 변환', description: 'PDF 표 데이터를 XLSX 시트로 추출' },
    de: { title: 'PDF in Excel', description: 'Tabellen aus PDF nach XLSX extrahieren' },
    ru: { title: 'PDF в Excel', description: 'Извлечение таблиц PDF в XLSX' },
  },
  'image-to-text': {
    en: { title: 'Image to Text', description: 'OCR text from PNG, JPG & WebP' },
    zh: { title: '图片转文字', description: '从截图与扫描图片识别文字' },
    es: { title: 'Imagen a Texto', description: 'OCR para capturas e imágenes' },
    fr: { title: 'Image en Texte', description: 'Reconnaissance OCR depuis images' },
    it: { title: 'Immagine in Testo', description: 'OCR da immagini e schermate' },
    el: { title: 'Εικόνα σε Κείμενο', description: 'Αναγνώριση κειμένου OCR από εικόνες' },
    ja: { title: '画像 テキスト抽出', description: '画像・スクリーンショットからOCR抽出' },
    ko: { title: '이미지 텍스트 추출', description: '이미지·스크린샷 OCR 텍스트 추출' },
    de: { title: 'Bild in Text', description: 'OCR-Texterkennung für Bilder' },
    ru: { title: 'Изображение в текст', description: 'OCR-распознавание текста с картинок' },
  },
  'jpg-to-word': {
    en: { title: 'JPG to Word', description: 'Turn scanned JPG/PNG pages into DOCX' },
    zh: { title: 'JPG 转 Word', description: '标准扫描图与截图转可编辑 DOCX' },
    es: { title: 'JPG a Word', description: 'Imágenes escaneadas JPG/PNG a DOCX' },
    fr: { title: 'JPG en Word', description: 'Images scannées JPG/PNG vers DOCX' },
    it: { title: 'JPG in Word', description: 'Immagini JPG/PNG scansionate in DOCX' },
    el: { title: 'JPG σε Word', description: 'Μετατροπή εικόνων JPG/PNG σε DOCX' },
    ja: { title: 'JPG Word 変換', description: 'スキャン画像 JPG/PNG を DOCX へ変換' },
    ko: { title: 'JPG Word 변환', description: '스캔 이미지 JPG/PNG를 DOCX로 변환' },
    de: { title: 'JPG in Word', description: 'Gescannte JPG/PNG-Seiten in DOCX' },
    ru: { title: 'JPG в Word', description: 'Сканы JPG/PNG в документ DOCX' },
  },
  'photo-to-word': {
    en: { title: 'Photo to Word', description: 'Camera photos & handouts to DOCX' },
    zh: { title: '照片转 Word', description: '手机实拍纸质文档与讲义转 DOCX' },
    es: { title: 'Foto a Word', description: 'Fotos de documentos en papel a DOCX' },
    fr: { title: 'Photo en Word', description: 'Photos de documents papier en DOCX' },
    it: { title: 'Foto in Word', description: 'Foto di documenti cartacei in DOCX' },
    el: { title: 'Φωτογραφία σε Word', description: 'Φωτογραφίες εγγράφων σε DOCX' },
    ja: { title: '写真 Word 変換', description: 'スマホ撮影の紙書類を DOCX へ変換' },
    ko: { title: '사진 Word 변환', description: '카메라 촬영 문서를 DOCX로 변환' },
    de: { title: 'Foto in Word', description: 'Abfotografierte Dokumente in DOCX' },
    ru: { title: 'Фото в Word', description: 'Фотографии бумажных документов в DOCX' },
  },
};

function buildLocalNavigation(
  id: 'merge-pdf' | 'compress-pdf' | 'split-pdf' | 'organize-pdf'
): Record<SupportedLocale, LocalizedToolCopy> {
  const entries = {} as Record<SupportedLocale, LocalizedToolCopy>;
  for (const loc of ALL_LOCALES) {
    const copy = LOCAL_TOOL_TRANSLATIONS[id][loc];
    entries[loc] = {
      title: copy.title,
      description: copy.description,
      group: LOCAL_GROUP_LABELS[loc],
    };
  }
  return entries;
}

function buildConvertNavigation(
  id: string
): Record<SupportedLocale, LocalizedToolCopy> {
  const entries = {} as Record<SupportedLocale, LocalizedToolCopy>;
  for (const loc of ALL_LOCALES) {
    const copy = CONVERT_TOOL_TRANSLATIONS[id][loc];
    entries[loc] = {
      title: copy.title,
      description: copy.description,
      group: CONVERT_GROUP_LABELS[loc],
    };
  }
  return entries;
}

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
    navigation: buildLocalNavigation('merge-pdf'),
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
    navigation: buildLocalNavigation('compress-pdf'),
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
    navigation: buildLocalNavigation('split-pdf'),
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
    navigation: buildLocalNavigation('organize-pdf'),
  },
  ...(
    [
      ['pdf-to-text', '/pdf-to-text', 'FileText'],
      ['pdf-to-word-doc', '/pdf-to-word-doc', 'FileText'],
      ['pdf-to-md', '/pdf-to-md', 'FileText'],
      ['pdf-to-excel', '/pdf-to-excel', 'FileSpreadsheet'],
      ['image-to-text', '/image-to-text', 'Image'],
      ['jpg-to-word', '/jpg-to-word', 'Image'],
      ['photo-to-word', '/photo-to-word', 'Image'],
    ] as const
  ).map(([id, path, icon], index): PdfToolDefinition => ({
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
    navigation: buildConvertNavigation(id),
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
  if (!header.nav) return header;
  const safeLocale = (
    ALL_LOCALES.includes(locale as SupportedLocale) ? locale : 'en'
  ) as SupportedLocale;

  const children = livePdfTools
    .filter((tool) => tool.locales.includes(safeLocale))
    .sort((left, right) => left.navigationOrder - right.navigationOrder)
    .map((tool) => {
      const copy = tool.navigation[safeLocale] ?? tool.navigation.en;
      return {
        id: tool.id,
        title: copy.title,
        description: copy.description,
        group: copy.group,
        url: tool.path,
        icon: tool.icon,
      };
    });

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
