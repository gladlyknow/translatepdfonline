import type { SupportedLocale } from '@/config/pdf-tool-registry';
import type { ConverterToolSpec } from '@/shared/blocks/seo/tool-specs-card';

export type SecondaryToolSlug =
  | 'pdf-to-text'
  | 'image-to-text'
  | 'pdf-to-word-doc'
  | 'pdf-to-excel'
  | 'pdf-to-md'
  | 'jpg-to-word'
  | 'photo-to-word'
  | 'contract-comparison';

export type LocalizedSecondaryMeta = {
  eyebrow: string;
  spec: ConverterToolSpec;
};

const RETENTION_7D: Record<SupportedLocale, string> = {
  en: 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
  zh: '通常约 7 天自动清理（支持手动删除）',
  es: 'Limpieza automática programada tras ~7 días (borrado manual disponible)',
  fr: 'Suppression automatique planifiée après ~7 jours (suppression manuelle possible)',
  it: 'Eliminazione automatica programmata dopo ~7 giorni (rimozione manuale disponibile)',
  el: 'Προγραμματισμένη αυτόματη εκκαθάριση μετά από ~7 ημέρες (υποστηρίζεται χειροκίνητη διαγραφή)',
  ja: '約 7 日後に自動削除予定（手動削除にも対応）',
  ko: '약 7일 후 자동 삭제 예정 (수동 삭제 지원)',
  de: 'Geplante automatische Löschung nach ca. 7 Tagen (manuelles Löschen möglich)',
  ru: 'Плановое автоудаление примерно через 7 дней (доступно ручное удаление)',
};

const LIMIT_37_5MB_OCR: Record<SupportedLocale, string> = {
  en: '~37.5 MB raw file (50 MB Base64 API limit)',
  zh: '原文件建议 ≤ 37.5 MB（Base64 编码后 50 MB 上限）',
  es: '~37,5 MB en archivo original (50 MB en Base64)',
  fr: '~37,5 Mo en fichier brut (50 Mo en Base64)',
  it: '~37,5 MB file originale (50 MB in Base64)',
  el: '~37,5 MB αρχικό αρχείο (50 MB σε Base64)',
  ja: '元ファイル約 37.5 MB（Base64 上限 50 MB）',
  ko: '원본 파일 약 37.5 MB (Base64 50 MB 한도)',
  de: '~37,5 MB Originaldatei (50 MB Base64-Limit)',
  ru: '~37,5 МБ исходный файл (лимит 50 МБ в Base64)',
};

const LIMIT_50MB: Record<SupportedLocale, string> = {
  en: 'Up to 50 MB per file',
  zh: '单文件上限 50 MB',
  es: 'Hasta 50 MB por archivo',
  fr: 'Jusqu’à 50 Mo par fichier',
  it: 'Fino a 50 MB per file',
  el: 'Έως 50 MB ανά αρχείο',
  ja: '1 ファイル最大 50 MB',
  ko: '파일당 최대 50 MB',
  de: 'Bis zu 50 MB pro Datei',
  ru: 'До 50 МБ на файл',
};

const LIMIT_50MB_RANGE: Record<SupportedLocale, string> = {
  en: 'Up to 50 MB per PDF (page-range selection supported)',
  zh: '单文件上限 50 MB（支持指定页码范围）',
  es: 'Hasta 50 MB por PDF (admite selección de rango de páginas)',
  fr: 'Jusqu’à 50 Mo par PDF (sélection de plage de pages prise en charge)',
  it: 'Fino a 50 MB per PDF (supporto selezione intervallo di pagine)',
  el: 'Έως 50 MB ανά PDF (υποστηρίζεται επιλογή εύρους σελίδων)',
  ja: '1 PDF 最大 50 MB（ページ範囲指定に対応）',
  ko: 'PDF당 최대 50 MB (페이지 범위 선택 지원)',
  de: 'Bis zu 50 MB pro PDF (Seitenbereichsauswahl unterstützt)',
  ru: 'До 50 МБ на PDF (поддерживается выбор диапазона страниц)',
};

function safeLocale(locale: string): SupportedLocale {
  const valid: SupportedLocale[] = [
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
  ];
  return valid.includes(locale as SupportedLocale)
    ? (locale as SupportedLocale)
    : 'en';
}

const TOOL_SPECS: Record<
  SecondaryToolSlug,
  Record<
    SupportedLocale,
    {
      eyebrow: string;
      inputFormats: string;
      outputFormats: string;
      sizeLimit?: string;
      rows: [string, string, string][];
    }
  >
> = {
  'pdf-to-text': {
    en: {
      eyebrow: 'OCR & Document Translation',
      inputFormats: 'PDF (digital text & scanned pages)',
      outputFormats: 'Translated PDF / DOCX & OCR text review',
      rows: [
        [
          'Digital text-layer PDF',
          'Reads embedded text with reading-order layout analysis',
          'Check multi-column flow and repeated headers/footers',
        ],
        [
          'Scanned / image-only PDF',
          'Runs optical character recognition (OCR) per page automatically',
          '200+ DPI scans yield cleaner text; verify stamped areas',
        ],
        [
          'Dense tables & formulas',
          'Preserves readable structure across paragraphs and tables',
          'Use PDF to Excel when strict spreadsheet columns are needed',
        ],
      ],
    },
    zh: {
      eyebrow: 'PDF 文字识别与文档翻译',
      inputFormats: 'PDF（电子文字版与扫描图像版）',
      outputFormats: '保版式译文 PDF / 可编辑 DOCX 与对照预览',
      rows: [
        [
          '原生文字型 PDF',
          '读取内嵌文字并按阅读顺序进行版面分段与翻译',
          '核对多栏跨页段落与页眉页脚内容',
        ],
        [
          '扫描件 / 纯图片型 PDF',
          '自动启用图片文字识别（OCR）并结合大模型上下文翻译',
          '建议扫描分辨率 ≥ 200 DPI，复核印章遮挡区域',
        ],
        [
          '含复杂表格或财务报表',
          '按版面结构输出可读文本或对应排版译文',
          '如需严格单元格列结构建议改用「PDF 转 Excel」',
        ],
      ],
    },
    es: {
      eyebrow: 'OCR y traducción de PDF',
      inputFormats: 'PDF (texto digital y páginas escaneadas)',
      outputFormats: 'PDF / DOCX traducido y vista comparativa',
      rows: [
        [
          'PDF con texto digital',
          'Extrae el texto incrustado respetando el orden de lectura',
          'Revisa columnas múltiples y encabezados o pies repetidos',
        ],
        [
          'PDF escaneado o solo imagen',
          'Ejecuta OCR automático por página y traduce el contenido',
          'Escaneos de 200+ DPI ofrecen mayor precisión en sellos y notas',
        ],
        [
          'Tablas densas y fórmulas',
          'Mantiene una estructura legible en párrafos y bloques',
          'Usa PDF a Excel cuando necesites columnas de hoja de cálculo',
        ],
      ],
    },
    fr: {
      eyebrow: 'OCR et traduction PDF',
      inputFormats: 'PDF (texte numérique et pages scannées)',
      outputFormats: 'PDF / DOCX traduit et aperçu comparatif',
      rows: [
        [
          'PDF texte numérique',
          'Lit le texte intégré avec analyse de l’ordre de lecture',
          'Vérifiez les mises en page multi-colonnes et en-têtes',
        ],
        [
          'PDF scanné ou image',
          'Applique l’OCR sur chaque page avant la traduction',
          'Un scan ≥ 200 DPI améliore la reconnaissance des zones tamponnées',
        ],
        [
          'Tableaux denses et formules',
          'Conserve une structure claire par paragraphes et tableaux',
          'Utilisez PDF en Excel pour des colonnes strictes de tableur',
        ],
      ],
    },
    it: {
      eyebrow: 'OCR e traduzione PDF',
      inputFormats: 'PDF (testo digitale e pagine scansionate)',
      outputFormats: 'PDF / DOCX tradotto e anteprima affiancata',
      rows: [
        [
          'PDF con testo digitale',
          'Estrae il testo incorporato rispettando l’ordine di lettura',
          'Verifica colonne multiple e intestazioni o piè di pagina',
        ],
        [
          'PDF scansionato o immagine',
          'Esegue l’OCR automatico per pagina e traduce i contenuti',
          'Scansioni a 200+ DPI offrono risultati più puliti sui timbri',
        ],
        [
          'Tabelle dense e formule',
          'Mantiene struttura leggibile di paragrafi e tabelle',
          'Usa PDF in Excel se servono colonne rigide da foglio di calcolo',
        ],
      ],
    },
    el: {
      eyebrow: 'OCR και μετάφραση PDF',
      inputFormats: 'PDF (ψηφιακό κείμενο & σαρωμένες σελίδες)',
      outputFormats: 'Μεταφρασμένο PDF / DOCX και παράλληλη προεπισκόπηση',
      rows: [
        [
          'Ψηφιακό PDF με κείμενο',
          'Διαβάζει το ενσωματωμένο κείμενο με σωστή σειρά ανάγνωσης',
          'Ελέγξτε πολύστηλες σελίδες και κεφαλίδες/υποσέλιδα',
        ],
        [
          'Σαρωμένο PDF / εικόνα',
          'Εκτελεί αυτόματα OCR ανά σελίδα και μεταφράζει το περιεχόμενο',
          'Σαρώσεις 200+ DPI δίνουν πιο καθαρή αναγνώριση σε σφραγίδες',
        ],
        [
          'Πυκνοί πίνακες & τύποι',
          'Διατηρεί αναγνώσιμη δομή παραγράφων και πινάκων',
          'Χρησιμοποιήστε PDF σε Excel για αυστηρές στήλες λογιστικού φύλλου',
        ],
      ],
    },
    ja: {
      eyebrow: 'OCR・PDF ドキュメント翻訳',
      inputFormats: 'PDF（テキスト埋め込み版・スキャン画像版）',
      outputFormats: 'レイアウト維持 PDF / 編集用 DOCX・見比べプレビュー',
      rows: [
        [
          'デジタルテキスト PDF',
          '埋め込み文字を読み取り、段組みの読み順に沿って解析・翻訳',
          '多段組の改行やヘッダー・フッターの繰り返しを確認してください',
        ],
        [
          'スキャン・画像ベース PDF',
          '各ページに OCR を自動適用し、文脈を保って翻訳',
          '200 DPI 以上のスキャンを推奨（印影や手書き箇所は要目視確認）',
        ],
        [
          '複雑な表・数式を含むページ',
          '段落および表の構造を保った読みやすい形式で出力',
          '厳密なセル単位の表計算が必要な場合は「PDF Excel 変換」をご利用ください',
        ],
      ],
    },
    ko: {
      eyebrow: 'OCR 및 PDF 문서 번역',
      inputFormats: 'PDF (디지털 텍스트 및 스캔 페이지)',
      outputFormats: '레이아웃 유지 PDF / 편집용 DOCX 및 나란히 비교',
      rows: [
        [
          '디지털 텍스트 PDF',
          '내장된 텍스트를 읽기 순서와 레이아웃 기준으로 분석·번역',
          '다단 편집과 반복 머리글·바닥글 흐름을 확인하세요',
        ],
        [
          '스캔 / 이미지 전용 PDF',
          '페이지별 OCR 문자 인식을 자동 수행한 뒤 문맥 번역',
          '200 DPI 이상 스캔을 권장하며 도장·손글씨 영역은 확인이 필요합니다',
        ],
        [
          '복잡한 표 및 수식',
          '문단과 표의 읽기 구조를 최대한 유지해 출력',
          '정확한 셀 단위 표가 필요하면 PDF Excel 변환을 사용하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'OCR & PDF-Übersetzung',
      inputFormats: 'PDF (digitaler Text & gescannte Seiten)',
      outputFormats: 'Übersetztes PDF / DOCX & Vergleichsansicht',
      rows: [
        [
          'Digitales Text-PDF',
          'Liest eingebetteten Text in korrekter Lesereihenfolge aus',
          'Prüfen Sie Mehrspalten-Layouts sowie Kopf- und Fußzeilen',
        ],
        [
          'Gescanntes / Bild-PDF',
          'Führt automatisch OCR pro Seite aus und übersetzt den Inhalt',
          'Scans ab 200 DPI liefern sauberere Ergebnisse; Stempel prüfen',
        ],
        [
          'Komplexe Tabellen & Formeln',
          'Bewahrt eine gut lesbare Absatz- und Tabellenstruktur',
          'Nutzen Sie PDF in Excel für strenge Tabellenkalkulations-Spalten',
        ],
      ],
    },
    ru: {
      eyebrow: 'OCR и перевод PDF',
      inputFormats: 'PDF (текстовые и отсканированные страницы)',
      outputFormats: 'Переведённый PDF / DOCX и параллельный просмотр',
      rows: [
        [
          'Цифровой PDF с текстовым слоем',
          'Считывает встроенный текст с учётом порядка чтения и колонок',
          'Проверьте многоколоночную вёрстку и колонтитулы',
        ],
        [
          'Скан / PDF из изображений',
          'Автоматически выполняет OCR каждой страницы и перевод',
          'Рекомендуется скан от 200 DPI; проверьте области с печатями',
        ],
        [
          'Плотные таблицы и формулы',
          'Сохраняет читаемую структуру абзацев и табличных блоков',
          'Для строгих таблиц используйте инструмент «PDF в Excel»',
        ],
      ],
    },
  },

  'image-to-text': {
    en: {
      eyebrow: 'Image OCR & Translation',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'Translated PDF / DOCX & OCR text review',
      rows: [
        [
          'UI screenshots & digital captures (PNG / WebP)',
          'Recognizes crisp printed text, logs, and slide copy via OCR',
          'Avoid heavy compression on small font sizes (<10px)',
        ],
        [
          'Multilingual labels & scanned photos',
          'Auto-wraps image into a lossless page for OCR & 10-language translation',
          'Switch to JPG to Word if you only need an editable .docx copy',
        ],
      ],
    },
    zh: {
      eyebrow: '图片文字识别与翻译',
      inputFormats: 'PNG、JPG / JPEG、BMP、WebP',
      outputFormats: '保版式译文 PDF / 可编辑 DOCX 与图文对照',
      rows: [
        [
          '电脑/手机高清屏幕截图（PNG / WebP）',
          '高精度识别界面文字、报错日志或幻灯片段落',
          '避免过度有损压缩导致小字号边缘模糊',
        ],
        [
          '外文产品标签 / 单页扫描图',
          '自动无损封装为单页文档执行 OCR 与 10 语种大模型翻译',
          '如仅需原语种 Word 排版稿，可改用「JPG 转 Word」',
        ],
      ],
    },
    es: {
      eyebrow: 'OCR y traducción de imágenes',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'PDF / DOCX traducido y vista comparativa',
      rows: [
        [
          'Capturas de pantalla (PNG / WebP)',
          'Reconoce texto impreso, registros y diapositivas mediante OCR',
          'Evita compresión excesiva en fuentes muy pequeñas',
        ],
        [
          'Etiquetas y escaneos multilingües',
          'Convierte la imagen para ejecutar OCR y traducción en 10 idiomas',
          'Usa JPG a Word si solo necesitas un archivo .docx editable',
        ],
      ],
    },
    fr: {
      eyebrow: 'OCR et traduction d’images',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'PDF / DOCX traduit et aperçu comparatif',
      rows: [
        [
          'Captures d’écran (PNG / WebP)',
          'Reconnaît le texte net, les journaux et les diapositives par OCR',
          'Évitez une forte compression sur les petites polices',
        ],
        [
          'Documents scannés multilingues',
          'Intègre l’image sans perte pour l’OCR et la traduction en 10 langues',
          'Passez à JPG en Word pour obtenir uniquement un fichier .docx',
        ],
      ],
    },
    it: {
      eyebrow: 'OCR e traduzione immagini',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'PDF / DOCX tradotto e anteprima affiancata',
      rows: [
        [
          'Screenshot e catture digitali (PNG / WebP)',
          'Estrae testo nitido, log e slide tramite OCR',
          'Evita compressioni elevate sui caratteri molto piccoli',
        ],
        [
          'Immagini scansionate multilingua',
          'Prepara l’immagine per OCR e traduzione in 10 lingue',
          'Usa JPG in Word se ti serve solo un file .docx modificabile',
        ],
      ],
    },
    el: {
      eyebrow: 'OCR και μετάφραση εικόνας',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'Μεταφρασμένο PDF / DOCX και προεπισκόπηση',
      rows: [
        [
          'Στιγμιότυπα οθόνης (PNG / WebP)',
          'Αναγνωρίζει καθαρό τυπωμένο κείμενο και διαφάνειες μέσω OCR',
          'Αποφύγετε έντονη συμπίεση σε πολύ μικρές γραμματοσειρές',
        ],
        [
          'Πολύγλωσσες σαρωμένες εικόνες',
          'Εκτελεί OCR και μετάφραση σε 10 γλώσσες',
          'Επιλέξτε JPG σε Word εάν χρειάζεστε μόνο επεξεργάσιμο .docx',
        ],
      ],
    },
    ja: {
      eyebrow: '画像 OCR・翻訳',
      inputFormats: 'PNG、JPG / JPEG、BMP、WebP',
      outputFormats: '翻訳済み PDF / DOCX・画像見比べ表示',
      rows: [
        [
          '画面スクリーンショット（PNG / WebP）',
          'UI テキスト・エラーログ・資料画像を OCR で高精度抽出',
          '小さい文字は過度な圧縮を避けると認識精度が上がります',
        ],
        [
          '外国語ラベル・スキャン画像',
          '画像を自動変換し OCR と 10 言語ドキュメント翻訳を実行',
          '編集用 Word のみ必要な場合は「JPG Word 変換」をご利用ください',
        ],
      ],
    },
    ko: {
      eyebrow: '이미지 OCR 및 번역',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: '번역된 PDF / DOCX 및 원본 비교 보기',
      rows: [
        [
          '화면 스크린샷 (PNG / WebP)',
          '선명한 인쇄 텍스트, 로그, 슬라이드 문구를 OCR로 추출',
          '작은 글꼴은 과도한 손실 압축을 피하는 것이 좋습니다',
        ],
        [
          '다국어 라벨·스캔 이미지',
          '이미지를 자동 변환해 OCR 및 10개 언어 문서 번역 수행',
          '편집용 Word 파일만 필요하면 JPG Word 변환을 이용하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'Bild-OCR & Übersetzung',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'Übersetztes PDF / DOCX & Vergleichsansicht',
      rows: [
        [
          'Screenshots & digitale Aufnahmen (PNG / WebP)',
          'Erkennt gedruckten Text, Protokolle und Folien per OCR',
          'Starke Komprimierung bei sehr kleiner Schrift vermeiden',
        ],
        [
          'Mehrsprachige Scans & Etiketten',
          'Verpackt das Bild verlustfrei für OCR & 10-Sprachen-Übersetzung',
          'Nutzen Sie JPG in Word, wenn Sie nur eine .docx-Datei benötigen',
        ],
      ],
    },
    ru: {
      eyebrow: 'OCR и перевод изображений',
      inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
      outputFormats: 'Переведённый PDF / DOCX и сравнение',
      rows: [
        [
          'Скриншоты экрана (PNG / WebP)',
          'Распознаёт печатный текст, логи и слайды с помощью OCR',
          'Избегайте сильного сжатия для мелкого шрифта',
        ],
        [
          'Многоязычные сканы и фото',
          'Упаковывает изображение для OCR и перевода на 10 языков',
          'Если нужен только редактируемый .docx, откройте «JPG в Word»',
        ],
      ],
    },
  },

  'pdf-to-word-doc': {
    en: {
      eyebrow: 'PDF to DOCX',
      inputFormats: 'PDF (text-based & scanned documents)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.en,
      rows: [
        [
          'Single-column reports & contracts',
          'Reconstructs headings, body paragraphs & editable Word tables',
          'Verify page breaks and numbered clause continuity',
        ],
        [
          'Scanned PDFs (no embedded text)',
          'Applies OCR before generating editable DOCX paragraphs',
          'Proofread proper nouns and low-contrast stamped regions',
        ],
        [
          'Multi-column layouts & custom fonts',
          'Best-effort structural layout reconstruction',
          'Fine-tune column spacing and floating figures in Word',
        ],
      ],
    },
    zh: {
      eyebrow: 'PDF 转 Word (.docx)',
      inputFormats: 'PDF（文字版与扫描文档）',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.zh,
      rows: [
        [
          '标准单栏报告 / 合同 PDF',
          '重建标题层级、正文段落与可编辑表格框线',
          '重点检查分页符与条款编号连续性',
        ],
        [
          '扫描件 PDF（无内嵌文字层）',
          '先通过 OCR 识别文字再生成可编辑 DOCX 段落',
          '低清晰度或倾斜扫描页需人工核对专有名词',
        ],
        [
          '多栏排版 / 嵌入式特殊字体',
          '按版面结构尽力还原（Best-effort 重建）',
          '导出后建议在 Word 中微调行距与跨栏图表位置',
        ],
      ],
    },
    es: {
      eyebrow: 'PDF a DOCX',
      inputFormats: 'PDF (documentos digitales y escaneados)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.es,
      rows: [
        [
          'Informes y contratos de una columna',
          'Reconstruye títulos, párrafos y tablas editables en Word',
          'Verifica saltos de página y numeración de cláusulas',
        ],
        [
          'PDF escaneados sin capa de texto',
          'Aplica OCR antes de generar párrafos DOCX editables',
          'Revisa nombres propios y sellos de bajo contraste',
        ],
        [
          'Diseños multicolumna y fuentes especiales',
          'Reconstrucción estructural aproximada (best-effort)',
          'Ajusta el espaciado y figuras flotantes en Word',
        ],
      ],
    },
    fr: {
      eyebrow: 'PDF vers DOCX',
      inputFormats: 'PDF (documents numériques et scannés)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.fr,
      rows: [
        [
          'Rapports et contrats sur une colonne',
          'Reconstruit titres, paragraphes et tableaux Word modifiables',
          'Vérifiez les sauts de page et la numérotation',
        ],
        [
          'PDF scannés sans texte intégré',
          'Applique l’OCR avant de générer le fichier DOCX',
          'Relisez les noms propres et zones tamponnées',
        ],
        [
          'Mises en page multi-colonnes',
          'Reconstruction structurelle au mieux (best-effort)',
          'Ajustez les marges et graphiques dans Word si besoin',
        ],
      ],
    },
    it: {
      eyebrow: 'PDF in DOCX',
      inputFormats: 'PDF (documenti digitali e scansionati)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.it,
      rows: [
        [
          'Report e contratti a colonna singola',
          'Ricostruisce titoli, paragrafi e tabelle Word modificabili',
          'Controlla interruzioni di pagina e numerazione',
        ],
        [
          'PDF scansionati senza testo',
          'Esegue l’OCR prima di generare paragrafi DOCX',
          'Rileggi nomi propri e aree con timbri poco nitidi',
        ],
        [
          'Layout multicolonna e font personalizzati',
          'Ricostruzione strutturale best-effort',
          'Rifinisci spaziature e figure in Microsoft Word',
        ],
      ],
    },
    el: {
      eyebrow: 'PDF σε DOCX',
      inputFormats: 'PDF (ψηφιακά και σαρωμένα έγγραφα)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.el,
      rows: [
        [
          'Αναφορές & συμβάσεις μίας στήλης',
          'Αναδομεί επικεφαλίδες, παραγράφους και επεξεργάσιμους πίνακες',
          'Ελέγξτε τις αλλαγές σελίδας και την αρίθμηση',
        ],
        [
          'Σαρωμένα PDF χωρίς επίπεδο κειμένου',
          'Εφαρμόζει OCR πριν τη δημιουργία παραγράφων DOCX',
          'Ελέγξτε κύρια ονόματα και περιοχές με σφραγίδες',
        ],
        [
          'Πολύστηλες διατάξεις & ειδικές γραμματοσειρές',
          'Βέλτιστη δυνατή δομική ανακατασκευή',
          'Προσαρμόστε αποστάσεις και εικόνες στο Word',
        ],
      ],
    },
    ja: {
      eyebrow: 'PDF → Word (.docx)',
      inputFormats: 'PDF（テキスト版・スキャン文書）',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.ja,
      rows: [
        [
          '単一カラムの報告書・契約書 PDF',
          '見出し階層・本文段落・編集可能な Word 表を再構築',
          '改ページ位置や条項番号の連続性を確認してください',
        ],
        [
          'スキャン PDF（文字層なし）',
          'OCR で文字を認識したうえで編集可能な DOCX 段落を生成',
          '固有名詞や不鮮明な押印箇所は目視で校正してください',
        ],
        [
          '多段組レイアウト・特殊フォント',
          'レイアウト構造を可能な限り再現（ベストエフォート）',
          '出力後に Word 上で余白や図表配置を微調整してください',
        ],
      ],
    },
    ko: {
      eyebrow: 'PDF → Word (.docx)',
      inputFormats: 'PDF (텍스트 및 스캔 문서)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.ko,
      rows: [
        [
          '단일 컬럼 보고서·계약서 PDF',
          '제목 계층, 본문 문단, 편집 가능한 Word 표를 재구성',
          '페이지 나누기와 조항 번호 연속성을 확인하세요',
        ],
        [
          '스캔 PDF (텍스트 레이어 없음)',
          'OCR 인식 후 편집 가능한 DOCX 문단으로 변환',
          '고유명사와 흐릿한 도장 영역을 검수하세요',
        ],
        [
          '다단 레이아웃·특수 글꼴',
          '구조 기반 최선 복원(Best-effort)',
          'Word에서 간격과 그림 위치를 가볍게 다듬어 사용하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'PDF zu DOCX',
      inputFormats: 'PDF (Text- & gescannte Dokumente)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.de,
      rows: [
        [
          'Einspaltige Berichte & Verträge',
          'Rekonstruiert Überschriften, Absätze & bearbeitbare Tabellen',
          'Prüfen Sie Seitenumbrüche und fortlaufende Nummerierungen',
        ],
        [
          'Gescannte PDFs ohne Textebene',
          'Wendet OCR an und erzeugt bearbeitbare DOCX-Absätze',
          'Eigennamen und kontrastarme Stempelbereiche gegenlesen',
        ],
        [
          'Mehrspaltige Layouts & Spezialschriften',
          'Strukturelle Rekonstruktion nach Best-Effort-Prinzip',
          'Abstände und Abbildungen bei Bedarf in Word nachjustieren',
        ],
      ],
    },
    ru: {
      eyebrow: 'PDF в DOCX',
      inputFormats: 'PDF (текстовые и сканированные документы)',
      outputFormats: 'Microsoft Word (.docx)',
      sizeLimit: LIMIT_50MB_RANGE.ru,
      rows: [
        [
          'Одноколоночные отчёты и договоры',
          'Восстанавливает заголовки, абзацы и редактируемые таблицы Word',
          'Проверьте разрывы страниц и нумерацию пунктов',
        ],
        [
          'Отсканированные PDF без текстового слоя',
          'Применяет OCR перед созданием редактируемых абзацев DOCX',
          'Проверьте имена собственные и нечёткие печати',
        ],
        [
          'Многоколоночная вёрстка и редкие шрифты',
          'Структурное восстановление в режиме best-effort',
          'При необходимости подправьте отступы и рисунки в Word',
        ],
      ],
    },
  },

  'pdf-to-excel': {
    en: {
      eyebrow: 'PDF Table to XLSX',
      inputFormats: 'PDF with digital or scanned tables',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.en,
      rows: [
        [
          'Ruled financial schedules & statements',
          'Detects gridlines and maps cells into structured XLSX rows',
          'Reconcile column totals and decimal formatting before filing',
        ],
        [
          'Borderless whitespace-aligned tables',
          'Infers columns from horizontal alignment coordinates',
          'Check wrapped multi-line descriptions and merged headers',
        ],
        [
          'Scanned invoices & paper ledgers',
          'Combines table region detection with character OCR',
          'Verify low-contrast digits (e.g., 0/8, 1/7) against original PDF',
        ],
      ],
    },
    zh: {
      eyebrow: 'PDF 表格转 Excel (.xlsx)',
      inputFormats: '含电子表格或扫描表格的 PDF',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.zh,
      rows: [
        [
          '带清晰网格线的财务/对账报表',
          '自动检测行列边界并映射为独立 XLSX 单元格',
          '导出后请校验金额合计与小数位精度',
        ],
        [
          '无边框留白对齐表格',
          '基于列坐标与空白间距推断列结构',
          '核对跨行长文本是否被拆分到相邻行',
        ],
        [
          '扫描件发票与纸质清单 PDF',
          '先执行表格区域检测与 OCR，再写入工作表',
          '模糊数字（如 0/8、1/7）需人工二次核验',
        ],
      ],
    },
    es: {
      eyebrow: 'Tablas PDF a XLSX',
      inputFormats: 'PDF con tablas digitales o escaneadas',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.es,
      rows: [
        [
          'Estados financieros con cuadrícula',
          'Detecta bordes y asigna celdas en filas XLSX estructuradas',
          'Comprueba totales y formato decimal antes de presentar',
        ],
        [
          'Tablas sin bordes alineadas por espacios',
          'Infiere columnas según la alineación horizontal',
          'Revisa descripciones largas y encabezados combinados',
        ],
        [
          'Facturas escaneadas y listados en papel',
          'Combina detección de tablas con OCR de caracteres',
          'Verifica dígitos poco nítidos (0/8, 1/7) frente al original',
        ],
      ],
    },
    fr: {
      eyebrow: 'Tableaux PDF vers XLSX',
      inputFormats: 'PDF contenant des tableaux numériques ou scannés',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.fr,
      rows: [
        [
          'États financiers quadrillés',
          'Détecte les bordures et place chaque cellule dans XLSX',
          'Contrôlez les totaux et séparateurs décimaux',
        ],
        [
          'Tableaux sans bordures',
          'Déduit les colonnes d’après l’alignement horizontal',
          'Vérifiez les libellés multilignes et cellules fusionnées',
        ],
        [
          'Factures et relevés scannés',
          'Associe détection de zones de tableaux et OCR',
          'Vérifiez les chiffres peu contrastés (0/8, 1/7)',
        ],
      ],
    },
    it: {
      eyebrow: 'Tabelle PDF in XLSX',
      inputFormats: 'PDF con tabelle digitali o scansionate',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.it,
      rows: [
        [
          'Prospetti finanziari con griglia',
          'Rileva le linee e mappa le celle in righe XLSX ordinate',
          'Verifica totali e formattazione dei decimali',
        ],
        [
          'Tabelle senza bordi allineate',
          'Deduce le colonne dalle coordinate di allineamento',
          'Controlla testi su più righe e intestazioni unite',
        ],
        [
          'Fatture scansionate e registri cartacei',
          'Combina rilevamento tabella e OCR dei caratteri',
          'Controlla cifre poco contrastate (es. 0/8, 1/7)',
        ],
      ],
    },
    el: {
      eyebrow: 'Πίνακες PDF σε XLSX',
      inputFormats: 'PDF με ψηφιακούς ή σαρωμένους πίνακες',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.el,
      rows: [
        [
          'Οικονομικοί πίνακες με πλέγμα',
          'Εντοπίζει γραμμές και αντιστοιχίζει κελιά σε XLSX',
          'Επαληθεύστε σύνολα και δεκαδικά ψηφία',
        ],
        [
          'Πίνακες χωρίς περιγράμματα',
          'Υπολογίζει στήλες από την οριζόντια στοίχιση',
          'Ελέγξτε πολυγραμμικά κείμενα και συγχωνευμένες κεφαλίδες',
        ],
        [
          'Σαρωμένα τιμολόγια & λίστες',
          'Συνδυάζει ανίχνευση πίνακα με OCR',
          'Ελέγξτε θολά ψηφία (π.χ. 0/8, 1/7) με το πρωτότυπο',
        ],
      ],
    },
    ja: {
      eyebrow: 'PDF 表抽出 → XLSX',
      inputFormats: '表を含むデジタル・スキャン PDF',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.ja,
      rows: [
        [
          '罫線のある財務諸表・明細表',
          '罫線を検出して構造化された XLSX セルへマッピング',
          '出力後に合計金額や小数点表記を照合してください',
        ],
        [
          '罫線なし・空白揃えの表',
          '横方向の配置座標から列区切りを推定',
          '複数行に折り返された項目や結合見出しを確認してください',
        ],
        [
          'スキャン請求書・紙台帳 PDF',
          '表領域検出と文字 OCR を組み合わせてワークシート化',
          '不鮮明な数値（0/8、1/7 など）は原本と照合してください',
        ],
      ],
    },
    ko: {
      eyebrow: 'PDF 표 추출 → XLSX',
      inputFormats: '디지털·스캔 표가 포함된 PDF',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.ko,
      rows: [
        [
          '격자선이 뚜렷한 재무제표·명세서',
          '행·열 경계를 감지해 구조화된 XLSX 셀로 매핑',
          '합계 금액과 소수점 서식을 검산하세요',
        ],
        [
          '테두리 없는 공백 정렬 표',
          '가로 정렬 좌표로 열 구조를 추정',
          '여러 줄로 나뉜 설명과 병합된 헤더를 확인하세요',
        ],
        [
          '스캔 송장 및 종이 장부 PDF',
          '표 영역 감지와 문자 OCR을 결합해 시트로 출력',
          '흐릿한 숫자(0/8, 1/7 등)는 원본과 대조하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'PDF-Tabellen zu XLSX',
      inputFormats: 'PDF mit digitalen oder gescannten Tabellen',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.de,
      rows: [
        [
          'Tabellen mit Gitterlinien & Bilanzen',
          'Erkennt Linien und ordnet Zellen in strukturierte XLSX-Zeilen ein',
          'Summen und Dezimalstellen vor Weiterverwendung prüfen',
        ],
        [
          'Rahmenlose Tabellen',
          'Leitet Spalten aus horizontalen Abständen ab',
          'Mehrzeilige Texte und verbundene Kopfzeilen kontrollieren',
        ],
        [
          'Gescannte Rechnungen & Belege',
          'Kombiniert Tabellenerkennung mit OCR',
          'Kontrastarme Ziffern (0/8, 1/7) mit dem Original abgleichen',
        ],
      ],
    },
    ru: {
      eyebrow: 'Таблицы PDF в XLSX',
      inputFormats: 'PDF с цифровыми или отсканированными таблицами',
      outputFormats: 'Microsoft Excel (.xlsx)',
      sizeLimit: LIMIT_50MB_RANGE.ru,
      rows: [
        [
          'Финансовые отчёты с сеткой',
          'Распознаёт границы и переносит ячейки в строки XLSX',
          'Сверьте итоговые суммы и разделители разрядов',
        ],
        [
          'Таблицы без границ',
          'Определяет столбцы по горизонтальному выравниванию',
          'Проверьте многострочные ячейки и объединённые шапки',
        ],
        [
          'Сканы счетов и ведомостей',
          'Объединяет обнаружение таблиц и OCR символов',
          'Проверьте нечёткие цифры (0/8, 1/7) по оригиналу',
        ],
      ],
    },
  },

  'pdf-to-md': {
    en: {
      eyebrow: 'PDF to Markdown',
      inputFormats: 'Technical docs, research papers & scanned PDFs',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.en,
      rows: [
        [
          'Technical manuals & documentation',
          'Maps `# / ##` headings, bullet lists, and code blocks',
          'Ready for Git repos, Obsidian, Notion, or RAG pipelines',
        ],
        [
          'Two-column papers & tables',
          'Reflows reading order and formats Markdown pipe tables',
          'Review complex mathematical notation and nested footnotes',
        ],
      ],
    },
    zh: {
      eyebrow: 'PDF 转 Markdown (.md)',
      inputFormats: '技术文档、学术论文与扫描版 PDF',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.zh,
      rows: [
        [
          '技术手册 / API 规范文档',
          '映射 `# / ##` 标题层级、列表项与代码段落',
          '适合直接导入 Obsidian、Notion、Git 仓库或 RAG 知识库',
        ],
        [
          '学术论文（双栏 + 表格）',
          '重排双栏阅读顺序并转换 Markdown 管道表格',
          '复杂行内数学符号与脚注建议导出后检查语法',
        ],
      ],
    },
    es: {
      eyebrow: 'PDF a Markdown',
      inputFormats: 'Documentación técnica, artículos y PDF escaneados',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.es,
      rows: [
        [
          'Manuales técnicos y documentación',
          'Genera encabezados `# / ##`, listas y bloques de código',
          'Listo para Git, Obsidian, Notion o pipelines RAG',
        ],
        [
          'Artículos a dos columnas y tablas',
          'Reordena el flujo de lectura y formatea tablas Markdown',
          'Revisa fórmulas matemáticas complejas y notas al pie',
        ],
      ],
    },
    fr: {
      eyebrow: 'PDF vers Markdown',
      inputFormats: 'Manuels techniques, articles et PDF scannés',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.fr,
      rows: [
        [
          'Manuels et documentation technique',
          'Convertit les titres `# / ##`, listes et blocs de code',
          'Prêt pour Git, Obsidian, Notion ou vos pipelines RAG',
        ],
        [
          'Articles deux colonnes et tableaux',
          'Réorganise l’ordre de lecture et formate les tableaux Markdown',
          'Vérifiez les formules mathématiques et notes de bas de page',
        ],
      ],
    },
    it: {
      eyebrow: 'PDF in Markdown',
      inputFormats: 'Manuali tecnici, articoli e PDF scansionati',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.it,
      rows: [
        [
          'Manuali tecnici e documentazione',
          'Mappa titoli `# / ##`, elenchi e blocchi di codice',
          'Pronto per Git, Obsidian, Notion o pipeline RAG',
        ],
        [
          'Articoli a due colonne e tabelle',
          'Riordina la lettura e formatta le tabelle Markdown',
          'Controlla formule matematiche complesse e note',
        ],
      ],
    },
    el: {
      eyebrow: 'PDF σε Markdown',
      inputFormats: 'Τεχνικά εγχειρίδια, άρθρα και σαρωμένα PDF',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.el,
      rows: [
        [
          'Τεχνική τεκμηρίωση & εγχειρίδια',
          'Μετατρέπει επικεφαλίδες `# / ##`, λίστες και κώδικα',
          'Έτοιμο για Git, Obsidian, Notion ή ροές RAG',
        ],
        [
          'Δίστηλα άρθρα & πίνακες',
          'Αναδιατάσσει τη σειρά ανάγνωσης και πίνακες Markdown',
          'Ελέγξτε σύνθετους μαθηματικούς τύπους και υποσημειώσεις',
        ],
      ],
    },
    ja: {
      eyebrow: 'PDF → Markdown (.md)',
      inputFormats: '技術文書・論文・スキャン PDF',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.ja,
      rows: [
        [
          '技術マニュアル・仕様書',
          '`# / ##` 見出し・箇条書き・コードブロックを構造化出力',
          'Git、Obsidian、Notion、RAG 知識ベース投入に最適',
        ],
        [
          '2 段組論文・表組みドキュメント',
          '読み順を整え、Markdown パイプ表として整形',
          '複雑な数式記号や脚注は出力後に構文を確認してください',
        ],
      ],
    },
    ko: {
      eyebrow: 'PDF → Markdown (.md)',
      inputFormats: '기술 문서, 논문 및 스캔 PDF',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.ko,
      rows: [
        [
          '기술 매뉴얼·API 문서',
          '`# / ##` 제목, 목록, 코드 블록을 구조화하여 변환',
          'Git, Obsidian, Notion, RAG 파이프라인에 바로 활용 가능',
        ],
        [
          '2단 논문 및 표 문서',
          '읽기 순서를 재정렬하고 Markdown 표 형식으로 변환',
          '복잡한 수식 기호와 각주는 내보낸 뒤 검토하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'PDF zu Markdown',
      inputFormats: 'Technische Handbücher, Papers & gescannte PDFs',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.de,
      rows: [
        [
          'Technische Handbücher & Doku',
          'Wandelt `# / ##`-Überschriften, Listen und Codeblöcke um',
          'Direkt nutzbar für Git, Obsidian, Notion oder RAG-Pipelines',
        ],
        [
          'Zweispaltige Papers & Tabellen',
          'Korrigiert die Lesereihenfolge und erzeugt Markdown-Tabellen',
          'Komplexe mathematische Formeln und Fußnoten prüfen',
        ],
      ],
    },
    ru: {
      eyebrow: 'PDF в Markdown',
      inputFormats: 'Техдокументация, статьи и сканы PDF',
      outputFormats: 'Markdown (.md)',
      sizeLimit: LIMIT_50MB_RANGE.ru,
      rows: [
        [
          'Технические руководства и спецификации',
          'Преобразует заголовки `# / ##`, списки и блоки кода',
          'Подходит для Git, Obsidian, Notion и RAG-баз знаний',
        ],
        [
          'Двухколоночные статьи и таблицы',
          'Восстанавливает порядок чтения и таблицы Markdown',
          'Проверьте сложные математические формулы и сноски',
        ],
      ],
    },
  },

  'jpg-to-word': {
    en: {
      eyebrow: 'Scanned JPG to DOCX',
      inputFormats: 'JPG / JPEG (flatbed document scans & exported page images)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Flatbed scanner exports & archival JPG pages',
          'Detects headings, paragraphs, and ruled tables into editable DOCX',
          'Ideal for digitized office forms, certificates, and flat page exports',
        ],
        [
          'Handheld smartphone camera captures',
          'Sensitive to perspective skew, shadows, and curved spines',
          'For mobile camera captures, see our dedicated Photo to Word workflow',
        ],
      ],
    },
    zh: {
      eyebrow: '扫描图 JPG 转 Word (.docx)',
      inputFormats: 'JPG / JPEG（平板扫描仪图像、文档导出图）',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          '扫描仪导出的平整文档页（JPG）',
          '识别标题、正文段落与基础表格，生成标准 DOCX',
          '适合档案数字化、盖章扫描页重排成可编辑文稿',
        ],
        [
          '手机倾斜实拍纸质讲义或书页',
          '受透视畸变与局部阴影影响较大',
          '手机拍照场景建议使用专门优化的「照片转 Word」页面',
        ],
      ],
    },
    es: {
      eyebrow: 'JPG escaneado a DOCX',
      inputFormats: 'JPG / JPEG (escaneos planos e imágenes de páginas)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Escaneos planos de documentos JPG',
          'Detecta títulos, párrafos y tablas hacia DOCX editable',
          'Ideal para formularios digitalizados y certificados planos',
        ],
        [
          'Fotos tomadas con teléfono móvil',
          'Sensible a inclinación, sombras y lomos curvos',
          'Para fotos de cámara móvil, usa el flujo dedicado Foto a Word',
        ],
      ],
    },
    fr: {
      eyebrow: 'JPG scanné vers DOCX',
      inputFormats: 'JPG / JPEG (scans à plat et images de pages)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Pages scannées à plat (JPG)',
          'Reconnaît titres, paragraphes et tableaux en DOCX modifiable',
          'Idéal pour les archives, formulaires et certificats',
        ],
        [
          'Photos prises au smartphone',
          'Sensible à la perspective, aux ombres et aux pages courbées',
          'Pour les photos papier, préférez la page Photo en Word',
        ],
      ],
    },
    it: {
      eyebrow: 'JPG scansionato in DOCX',
      inputFormats: 'JPG / JPEG (scansioni piane e immagini di pagine)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Pagine da scanner piano (JPG)',
          'Rileva titoli, paragrafi e tabelle in DOCX modificabile',
          'Ideale per moduli digitalizzati e certificati piani',
        ],
        [
          'Foto scattate da smartphone',
          'Sensibile a prospettiva, ombre e dorsi curvi',
          'Per foto con fotocamera, usa il flusso Foto in Word',
        ],
      ],
    },
    el: {
      eyebrow: 'Σαρωμένο JPG σε DOCX',
      inputFormats: 'JPG / JPEG (σαρώσεις εγγράφων & εικόνες σελίδων)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Επίπεδες σαρώσεις εγγράφων (JPG)',
          'Αναγνωρίζει τίτλους, παραγράφους και πίνακες σε DOCX',
          'Ιδανικό για έντυπα γραφείου και πιστοποιητικά',
        ],
        [
          'Φωτογραφίες από κινητό τηλέφωνο',
          'Επηρεάζεται από γωνία λήψης, σκιές και καμπύλες σελίδες',
          'Για φωτογραφίες κινητού, χρησιμοποιήστε το «Φωτογραφία σε Word»',
        ],
      ],
    },
    ja: {
      eyebrow: 'スキャン JPG → DOCX',
      inputFormats: 'JPG / JPEG（スキャナー画像・書き出しページ画像）',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'フラットベッドスキャン画像（JPG）',
          '見出し・本文段落・罫線表を検出し編集用 DOCX を生成',
          '業務帳票・証明書・アーカイブ資料のテキスト化に最適',
        ],
        [
          'スマホ手持ち撮影の写真',
          '傾き・影・ノドの湾曲による影響を受けやすい傾向があります',
          'スマホ撮影書類は専用の「写真 Word 変換」ページをご利用ください',
        ],
      ],
    },
    ko: {
      eyebrow: '스캔 JPG → DOCX',
      inputFormats: 'JPG / JPEG (스캐너 이미지 및 문서 페이지 이미지)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          '평판 스캐너 문서 이미지 (JPG)',
          '제목, 본문 문단, 표를 인식해 편집 가능한 DOCX로 생성',
          '공문서, 증명서, 아카이브 스캔 페이지에 적합합니다',
        ],
        [
          '스마트폰 촬영 사진',
          '기울기, 그림자, 책 등 곡면의 영향을 받을 수 있습니다',
          '모바일 촬영 문서는 전용 「사진 Word 변환」 페이지를 이용하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'Gescanntes JPG zu DOCX',
      inputFormats: 'JPG / JPEG (Flachbettscans & exportierte Seitenbilder)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Flachbettscans & Archiv-JPGs',
          'Erkennt Überschriften, Absätze und Tabellen als bearbeitbares DOCX',
          'Ideal für digitalisierte Formulare und Urkunden',
        ],
        [
          'Smartphone-Kamerafotos',
          'Empfindlich gegenüber Perspektive, Schatten und Buchfalz',
          'Für Kamerafotos nutzen Sie unseren Bereich Foto in Word',
        ],
      ],
    },
    ru: {
      eyebrow: 'Скан JPG в DOCX',
      inputFormats: 'JPG / JPEG (сканы документов и изображения страниц)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Ровные сканы документов (JPG)',
          'Распознаёт заголовки, абзацы и таблицы в редактируемый DOCX',
          'Подходит для бланков, справок и архивных страниц',
        ],
        [
          'Снимки со смартфона',
          'Чувствительны к искажению перспективы и теням',
          'Для фото со смартфона используйте раздел «Фото в Word»',
        ],
      ],
    },
  },

  'photo-to-word': {
    en: {
      eyebrow: 'Camera Photo OCR to DOCX',
      inputFormats:
        'Camera photos (printed handouts, book spreads, notices & paper forms)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Overhead camera photos of printed handouts',
          'Extracts printed text blocks into editable DOCX paragraphs',
          'Hold camera parallel to page and avoid harsh shadow edges',
        ],
        [
          'Open book spreads with curved spine',
          'Best-effort line tracking across curved inner margins',
          'Capture one page at a time for cleaner paragraph flow',
        ],
        [
          'Handwritten margin notes & cursive script',
          'Printed text converts reliably; cursive handwriting is limited',
          'Proofread handwritten annotations manually in Word',
        ],
      ],
    },
    zh: {
      eyebrow: '实拍照片 OCR 转 Word (.docx)',
      inputFormats: '手机相机实拍照片（纸质讲义、书页、通知单、打印件 JPG）',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          '垂直俯拍的印刷纸质文件 / 课堂讲义',
          'OCR 提取正文段落并输出可编辑 Word 文稿',
          '拍摄时尽量避开手指遮挡与强反光阴影',
        ],
        [
          '翻开书籍双页（装订线弯曲）',
          '尽力识别弯曲行文字，可能出现行尾断句偏差',
          '建议单页压平拍摄，提升分栏准确度',
        ],
        [
          '手写批注 / 连笔笔记照片',
          '印刷体识别率高，潦草手写识别存在明显局限',
          '导出后务必对照原图逐段校对手写内容',
        ],
      ],
    },
    es: {
      eyebrow: 'Foto de cámara a DOCX',
      inputFormats: 'Fotos de documentos impresos, apuntes y formularios',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Fotos cenitales de documentos impresos',
          'Extrae bloques de texto en párrafos DOCX editables',
          'Mantén la cámara paralela y evita sombras fuertes',
        ],
        [
          'Páginas dobles de libros con lomo curvo',
          'Seguimiento aproximado de líneas en márgenes curvos',
          'Fotografía una página a la vez para un texto más limpio',
        ],
        [
          'Notas manuscritas al margen',
          'El texto impreso es fiable; la cursiva tiene limitaciones',
          'Revisa manualmente las anotaciones manuscritas en Word',
        ],
      ],
    },
    fr: {
      eyebrow: 'Photo papier vers DOCX',
      inputFormats: 'Photos de documents imprimés, polycopiés et pages de livres',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Photos à plat de documents imprimés',
          'Extrait le texte imprimé en paragraphes DOCX modifiables',
          'Tenez l’appareil parallèle à la page avec un éclairage uniforme',
        ],
        [
          'Doubles pages de livre courbées',
          'Suivi de lignes au mieux près de la reliure',
          'Prenez une page à la fois pour un résultat plus propre',
        ],
        [
          'Annotations manuscrites',
          'Fiable sur l’imprimé ; écriture cursive limitée',
          'Relisez les notes manuscrites dans Word après export',
        ],
      ],
    },
    it: {
      eyebrow: 'Foto documento in DOCX',
      inputFormats: 'Foto da smartphone di dispense, pagine di libri e moduli',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Foto dall’alto di fogli stampati',
          'Estrae blocchi di testo in paragrafi DOCX modificabili',
          'Tieni il telefono parallelo al foglio ed evita ombre nette',
        ],
        [
          'Libri aperti con dorso curvo',
          'Tracciamento best-effort delle righe vicino alla rilegatura',
          'Scatta una pagina per volta per un flusso più ordinato',
        ],
        [
          'Appunti scritti a mano',
          'Ottimo sul testo stampato; scrittura corsiva limitata',
          'Controlla manualmente le note manoscritte in Word',
        ],
      ],
    },
    el: {
      eyebrow: 'Φωτογραφία εγγράφου σε DOCX',
      inputFormats: 'Φωτογραφίες από κινητό (έντυπα, σελίδες βιβλίων, σημειώσεις)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Κάθετες φωτογραφίες τυπωμένων εγγράφων',
          'Εξάγει τυπωμένο κείμενο σε επεξεργάσιμες παραγράφους DOCX',
          'Κρατήστε την κάμερα παράλληλα και αποφύγετε σκιές',
        ],
        [
          'Ανοιχτά βιβλία με καμπύλη ράχη',
          'Βέλτιστη παρακολούθηση γραμμών στα εσωτερικά περιθώρια',
          'Φωτογραφίστε μία σελίδα κάθε φορά για καλύτερο αποτέλεσμα',
        ],
        [
          'Χειρόγραφες σημειώσεις',
          'Αξιόπιστο σε τυπωμένο κείμενο· περιορισμένο σε χειρόγραφο',
          'Ελέγξτε χειροκίνητα τις χειρόγραφες σημειώσεις στο Word',
        ],
      ],
    },
    ja: {
      eyebrow: 'スマホ撮影写真 → DOCX',
      inputFormats: 'スマホカメラ撮影写真（配布資料・書籍ページ・紙の通知書）',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          '真上から撮影した印刷資料・レジュメ',
          '活字ブロックを OCR 抽出し編集可能な DOCX 段落へ出力',
          '真上から均一な明るさで撮影し、影や指の映り込みを避けてください',
        ],
        [
          '見開き書籍ページ（ノドの湾曲）',
          '湾曲した行も可能な範囲で追跡して変換',
          '1 ページずつ平らに撮影すると文章の流れが整います',
        ],
        [
          '手書きメモ・書き込み',
          '活字は高精度ですが、崩した手書き文字には制限があります',
          '出力後に Word 上で手書き箇所を必ず確認してください',
        ],
      ],
    },
    ko: {
      eyebrow: '카메라 사진 OCR → DOCX',
      inputFormats: '스마트폰 촬영 사진 (인쇄 유인물, 책 페이지, 종이 문서)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          '수직으로 촬영한 인쇄 문서·강의 유인물',
          '인쇄 텍스트를 OCR로 추출해 편집 가능한 DOCX 문단 생성',
          '카메라를 종이와 평행하게 두고 강한 그림자를 피하세요',
        ],
        [
          '펼친 책 양면 (제본선 굴곡)',
          '휘어진 줄을 최선으로 추적해 변환',
          '한 페이지씩 촬영하면 문단 흐름이 훨씬 깔끔합니다',
        ],
        [
          '손글씨 메모·필기',
          '인쇄체는 정확하지만 흘려 쓴 필기체 인식에는 한계가 있습니다',
          '변환 후 Word에서 손글씨 부분을 직접 검수하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'Kamerafoto-OCR zu DOCX',
      inputFormats: 'Kamerafotos (Ausdrucke, Buchseiten, Handouts & Formulare)',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Senkrechte Fotos gedruckter Seiten',
          'Extrahiert gedruckte Textblöcke in bearbeitbare DOCX-Absätze',
          'Kamera parallel halten und harte Schatten vermeiden',
        ],
        [
          'Aufgeschlagene Buchseiten mit Wölbung',
          'Best-Effort-Zeilenerkennung entlang gebogener Ränder',
          'Für saubereren Textfluss Seite für Seite fotografieren',
        ],
        [
          'Handschriftliche Randnotizen',
          'Zuverlässig bei Druckschrift; Schreibschrift ist eingeschränkt',
          'Handschriftliche Notizen in Word manuell nachprüfen',
        ],
      ],
    },
    ru: {
      eyebrow: 'Фото с камеры в DOCX',
      inputFormats: 'Фотографии печатных документов, страниц книг и конспектов',
      outputFormats: 'Microsoft Word (.docx)',
      rows: [
        [
          'Фото печатных страниц сверху',
          'Распознаёт печатный текст в редактируемые абзацы DOCX',
          'Держите камеру параллельно листу при ровном освещении',
        ],
        [
          'Развороты книг с изгибом корешка',
          'Отслеживание строк на изогнутых полях в режиме best-effort',
          'Снимайте по одной странице для более точного переноса',
        ],
        [
          'Рукописные заметки на полях',
          'Печатный текст распознаётся точно; пропись ограничена',
          'Проверяйте рукописные пометки вручную в Word',
        ],
      ],
    },
  },

  'contract-comparison': {
    en: {
      eyebrow: 'Document & Clause Diff',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats:
        'Side-by-side insertion, deletion & modification diff view',
      rows: [
        [
          'Draft vs revised agreement (PDF / DOCX)',
          'Aligns clauses and highlights insertions, deletions & edits',
          'Diff output assists human review and is not legal advice',
        ],
        [
          'Cross-format check (scanned PDF vs Word draft)',
          'Extracts scanned text via OCR before running text alignment',
          'Verify stamped signatures and handwritten margin edits manually',
        ],
      ],
    },
    zh: {
      eyebrow: '文档与合同条款比对',
      inputFormats: 'PDF、DOCX、DOC、PNG、JPG、BMP、TIFF',
      outputFormats: '双栏差异高亮对照视图（新增 / 删除 / 修改标记）',
      rows: [
        [
          '合同初稿 vs 修订稿（PDF / Word）',
          '对齐章节条款并逐句高亮新增、删除与措辞变更',
          '自动比对仅辅助定位差异，不构成法律审查意见',
        ],
        [
          '跨格式比对（盖章扫描件 vs Word 原稿）',
          '先对扫描件执行 OCR 再与电子稿进行文本对齐',
          '印章覆盖或手写批注区域请人工逐字复核',
        ],
      ],
    },
    es: {
      eyebrow: 'Comparación de documentos y cláusulas',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Vista paralela con adiciones, eliminaciones y cambios',
      rows: [
        [
          'Borrador vs versión revisada (PDF / DOCX)',
          'Alinea cláusulas y resalta inserciones, borrados y ediciones',
          'Herramienta de apoyo a la revisión; no constituye asesoría legal',
        ],
        [
          'Cotejo multiformato (PDF escaneado vs Word)',
          'Aplica OCR al documento escaneado antes de comparar textos',
          'Revisa manualmente firmas selladas y notas manuscritas',
        ],
      ],
    },
    fr: {
      eyebrow: 'Comparaison de documents et clauses',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Vue côte à côte des ajouts, suppressions et modifications',
      rows: [
        [
          'Projet vs version révisée (PDF / DOCX)',
          'Aligne les clauses et surligne ajouts, suppressions et retouches',
          'Outil d’aide à la relecture ; ne constitue pas un avis juridique',
        ],
        [
          'Comparaison multi-format (PDF scanné vs Word)',
          'Extrait le texte par OCR avant d’aligner les deux versions',
          'Vérifiez manuellement les tampons et annotations manuscrites',
        ],
      ],
    },
    it: {
      eyebrow: 'Confronto documenti e clausole',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Vista affiancata con aggiunte, rimozioni e modifiche',
      rows: [
        [
          'Bozza vs versione rivista (PDF / DOCX)',
          'Allinea le clausole evidenziando aggiunte, eliminazioni e cambi',
          'Supporta la revisione umana e non costituisce consulenza legale',
        ],
        [
          'Confronto tra formati (PDF scansionato vs Word)',
          'Esegue l’OCR sulla scansione prima dell’allineamento testuale',
          'Verifica manualmente timbri, firme e note a margine',
        ],
      ],
    },
    el: {
      eyebrow: 'Σύγκριση εγγράφων & ρητρών',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Παράλληλη προβολή προσθηκών, διαγραφών & αλλαγών',
      rows: [
        [
          'Προσχέδιο έναντι αναθεωρημένου (PDF / DOCX)',
          'Ευθυγραμμίζει ρήτρες και επισημαίνει κάθε προσθήκη ή αλλαγή',
          'Βοηθά τον έλεγχο και δεν αποτελεί νομική συμβουλή',
        ],
        [
          'Σύγκριση διαφορετικών μορφών (σαρωμένο PDF vs Word)',
          'Εκτελεί OCR στη σάρωση πριν από τη σύγκριση κειμένου',
          'Ελέγξτε χειροκίνητα σφραγίδες, υπογραφές και χειρόγραφες σημειώσεις',
        ],
      ],
    },
    ja: {
      eyebrow: 'ドキュメント・契約条項比較',
      inputFormats: 'PDF、DOCX、DOC、PNG、JPG、BMP、TIFF',
      outputFormats: '追加・削除・修正箇所の 2 画面ハイライト比較ビュー',
      rows: [
        [
          '契約書初稿 vs 改訂版（PDF / DOCX）',
          '条項単位で整列し、追加・削除・文言修正を色分け表示',
          '差分確認の補助ツールであり、法的助言を提供するものではありません',
        ],
        [
          '異形式比較（押印スキャン PDF vs Word ドラフト）',
          'スキャン側を OCR 処理してからテキスト差分を照合',
          '印影や手書き追記箇所は目視で最終確認してください',
        ],
      ],
    },
    ko: {
      eyebrow: '문서 및 계약 조항 비교',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: '추가·삭제·수정 하이라이트 나란히 비교 보기',
      rows: [
        [
          '초안 vs 수정본 계약서 (PDF / DOCX)',
          '조항을 정렬하고 추가·삭제·문구 변경을 색상으로 강조',
          '검토 보조 도구이며 법률 자문을 대체하지 않습니다',
        ],
        [
          '교차 형식 비교 (스캔 PDF vs Word 초안)',
          '스캔 문서에 OCR을 적용한 뒤 텍스트 차이를 비교',
          '날인·서명과 여백 손글씨 수정은 직접 확인하세요',
        ],
      ],
    },
    de: {
      eyebrow: 'Dokument- & Klauselvergleich',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Nebeneinander-Diff für Einfügungen, Löschungen & Änderungen',
      rows: [
        [
          'Entwurf vs. überarbeitete Fassung (PDF / DOCX)',
          'Gleicht Klauseln ab und markiert Einfügungen, Löschungen & Änderungen',
          'Unterstützt die Prüfung und ersetzt keine Rechtsberatung',
        ],
        [
          'Formatübergreifend (Scan-PDF vs. Word-Entwurf)',
          'Liest den Scan per OCR aus und vergleicht anschließend den Text',
          'Stempel, Unterschriften und handschriftliche Randnotizen manuell prüfen',
        ],
      ],
    },
    ru: {
      eyebrow: 'Сравнение документов и пунктов',
      inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
      outputFormats: 'Параллельная подсветка добавлений, удалений и правок',
      rows: [
        [
          'Черновик vs обновлённый договор (PDF / DOCX)',
          'Сопоставляет пункты и выделяет вставки, удаления и правки',
          'Инструмент помогает в проверке и не является юридической консультацией',
        ],
        [
          'Сравнение разных форматов (скан PDF vs Word)',
          'Сначала выполняет OCR скана, затем сверяет текст',
          'Печати, подписи и рукописные пометки проверяйте вручную',
        ],
      ],
    },
  },
};

export function getSecondaryToolMeta(
  slug: SecondaryToolSlug,
  locale: string
): LocalizedSecondaryMeta {
  const loc = safeLocale(locale);
  const entry = TOOL_SPECS[slug][loc] ?? TOOL_SPECS[slug].en;
  return {
    eyebrow: entry.eyebrow,
    spec: {
      inputFormats: entry.inputFormats,
      outputFormats: entry.outputFormats,
      sizeLimit: entry.sizeLimit ?? LIMIT_50MB[loc],
      processing: 'server',
      accountModel: 'account-credits',
      retention: RETENTION_7D[loc],
      comparisonRows: entry.rows.map(([scenario, behavior, note]) => ({
        scenario,
        behavior,
        note,
      })),
    },
  };
}

const LOCAL_CROSS_COPY: Record<
  'merge-pdf' | 'split-pdf' | 'compress-pdf' | 'organize-pdf',
  Record<SupportedLocale, { label: string; desc: string }>
> = {
  'merge-pdf': {
    en: { label: 'Merge PDF (Local)', desc: 'Combine PDFs locally in your browser without upload' },
    zh: { label: '合并 PDF（本地）', desc: '在浏览器本地组合多个 PDF，无需上传' },
    es: { label: 'Unir PDF (Local)', desc: 'Combina archivos PDF localmente en tu navegador' },
    fr: { label: 'Fusionner PDF (Local)', desc: 'Assemblez vos PDF localement dans le navigateur' },
    it: { label: 'Unisci PDF (Locale)', desc: 'Combina più PDF localmente nel browser' },
    el: { label: 'Συγχώνευση PDF (Τοπικά)', desc: 'Συνδυάστε PDF τοπικά στον περιηγητή σας' },
    ja: { label: 'PDF 結合（ローカル）', desc: 'アップロード不要でブラウザ内で PDF を結合' },
    ko: { label: 'PDF 병합 (로컬)', desc: '업로드 없이 브라우저에서 PDF 파일 병합' },
    de: { label: 'PDF zusammenfügen (Lokal)', desc: 'PDFs direkt im Browser ohne Upload kombinieren' },
    ru: { label: 'Объединить PDF (Локально)', desc: 'Склейка PDF в браузере без загрузки на сервер' },
  },
  'split-pdf': {
    en: { label: 'Split PDF (Local)', desc: 'Extract specific page ranges locally before converting' },
    zh: { label: '拆分 PDF（本地）', desc: '转换前先在浏览器本地拆出所需页码' },
    es: { label: 'Dividir PDF (Local)', desc: 'Extrae rangos de páginas localmente en el navegador' },
    fr: { label: 'Diviser PDF (Local)', desc: 'Extrayez des plages de pages localement avant conversion' },
    it: { label: 'Dividi PDF (Locale)', desc: 'Estrai intervalli di pagine localmente nel browser' },
    el: { label: 'Διαχωρισμός PDF (Τοπικά)', desc: 'Εξαγάγετε εύρη σελίδων τοπικά πριν τη μετατροπή' },
    ja: { label: 'PDF 分割（ローカル）', desc: '変換前に必要なページだけをローカル抽出' },
    ko: { label: 'PDF 분할 (로컬)', desc: '변환 전 필요한 페이지만 브라우저에서 분할' },
    de: { label: 'PDF teilen (Lokal)', desc: 'Seitenbereiche vorab lokal im Browser extrahieren' },
    ru: { label: 'Разделить PDF (Локально)', desc: 'Извлеките нужные страницы локально перед конвертацией' },
  },
  'compress-pdf': {
    en: { label: 'Compress PDF (Local)', desc: 'Reduce PDF size locally with explicit quality modes' },
    zh: { label: '压缩 PDF（本地）', desc: '按清晰画质取舍在本地减小 PDF 体积' },
    es: { label: 'Comprimir PDF (Local)', desc: 'Reduce el tamaño del PDF localmente en tu navegador' },
    fr: { label: 'Compresser PDF (Local)', desc: 'Réduisez la taille d’un PDF localement selon la qualité' },
    it: { label: 'Comprimi PDF (Locale)', desc: 'Riduci le dimensioni del PDF localmente nel browser' },
    el: { label: 'Συμπίεση PDF (Τοπικά)', desc: 'Μειώστε το μέγεθος PDF τοπικά στον περιηγητή' },
    ja: { label: 'PDF 圧縮（ローカル）', desc: '画質モードを選んでブラウザ内で PDF を軽量化' },
    ko: { label: 'PDF 압축 (로컬)', desc: '품질 모드를 선택해 브라우저에서 PDF 용량 축소' },
    de: { label: 'PDF komprimieren (Lokal)', desc: 'PDF-Größe lokal im Browser gezielt reduzieren' },
    ru: { label: 'Сжать PDF (Локально)', desc: 'Уменьшите размер PDF локально с выбором качества' },
  },
  'organize-pdf': {
    en: { label: 'Organize PDF (Local)', desc: 'Reorder, rotate, delete or extract pages in browser' },
    zh: { label: '整理 PDF（本地）', desc: '在浏览器本地排序、旋转、删除或提取页面' },
    es: { label: 'Organizar PDF (Local)', desc: 'Reordena, rota, elimina o extrae páginas en el navegador' },
    fr: { label: 'Organiser PDF (Local)', desc: 'Réorganisez, pivotez ou supprimez des pages localement' },
    it: { label: 'Organizza PDF (Locale)', desc: 'Riordina, ruota, elimina o estrai pagine localmente' },
    el: { label: 'Οργάνωση PDF (Τοπικά)', desc: 'Αναδιάταξη, περιστροφή ή διαγραφή σελίδων τοπικά' },
    ja: { label: 'PDF ページ整理（ローカル）', desc: 'ページの並べ替え・回転・削除・抽出をローカル実行' },
    ko: { label: 'PDF 페이지 정리 (로컬)', desc: '브라우저에서 페이지 순서 변경·회전·삭제·추출' },
    de: { label: 'PDF organisieren (Lokal)', desc: 'Seiten im Browser sortieren, drehen oder entfernen' },
    ru: { label: 'Организовать PDF (Локально)', desc: 'Сортировка, поворот и удаление страниц в браузере' },
  },
};

export function getLocalCrossLinks(
  locale: string,
  ids: Array<'merge-pdf' | 'split-pdf' | 'compress-pdf' | 'organize-pdf'>
) {
  const loc = safeLocale(locale);
  return ids.map((id) => ({
    href: `/${id}`,
    icon: 'pdf.png',
    label: LOCAL_CROSS_COPY[id][loc].label,
    desc: LOCAL_CROSS_COPY[id][loc].desc,
  }));
}

export type DocsGuideSlug =
  | 'pdf-to-text'
  | 'image-to-text'
  | 'contract-comparison';

const DOCS_GUIDE_LABEL: Record<
  DocsGuideSlug,
  Record<SupportedLocale, string>
> = {
  'pdf-to-text': {
    en: 'Read the full PDF to Text guide',
    zh: '阅读完整的 PDF 转文本指南',
    es: 'Lee la guía completa de PDF a texto',
    fr: 'Lire le guide complet PDF vers texte',
    it: 'Leggi la guida completa PDF in testo',
    el: 'Διαβάστε τον πλήρη οδηγό PDF σε κείμενο',
    ja: 'PDF からテキストへの完全ガイドを読む',
    ko: 'PDF 텍스트 변환 전체 가이드 읽기',
    de: 'Vollständige Anleitung zu PDF in Text lesen',
    ru: 'Читать полное руководство: PDF в текст',
  },
  'image-to-text': {
    en: 'Read the full Image to Text guide',
    zh: '阅读完整的图片转文字指南',
    es: 'Lee la guía completa de imagen a texto',
    fr: 'Lire le guide complet image vers texte',
    it: 'Leggi la guida completa immagine in testo',
    el: 'Διαβάστε τον πλήρη οδηγό εικόνας σε κείμενο',
    ja: '画像からテキストへの完全ガイドを読む',
    ko: '이미지 텍스트 변환 전체 가이드 읽기',
    de: 'Vollständige Anleitung zu Bild in Text lesen',
    ru: 'Читать полное руководство: изображение в текст',
  },
  'contract-comparison': {
    en: 'Read the full Document Comparison guide',
    zh: '阅读完整的文档对比指南',
    es: 'Lee la guía completa de comparación de documentos',
    fr: 'Lire le guide complet de comparaison de documents',
    it: 'Leggi la guida completa al confronto di documenti',
    el: 'Διαβάστε τον πλήρη οδηγό σύγκρισης εγγράφων',
    ja: 'ドキュメント比較の完全ガイドを読む',
    ko: '문서 비교 전체 가이드 읽기',
    de: 'Vollständige Anleitung zum Dokumentenvergleich lesen',
    ru: 'Читать полное руководство: сравнение документов',
  },
};

/** Contextual link from a tool page to its in-depth docs guide (/docs/<slug>). */
export function getDocsGuideLink(locale: string, slug: DocsGuideSlug) {
  return {
    href: `/docs/${slug}`,
    label: DOCS_GUIDE_LABEL[slug][safeLocale(locale)],
  };
}
