import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';

export type ConverterComparisonRow = {
  scenario: string;
  behavior: string;
  note: string;
};

export type ConverterToolSpec = {
  inputFormats: string;
  outputFormats: string;
  sizeLimit: string;
  processing: 'server' | 'browser-local';
  accountModel: 'account-credits' | 'no-account-free';
  retention: string;
  comparisonRows?: ConverterComparisonRow[];
};

type SpecLabels = {
  heading: string;
  input: string;
  output: string;
  limit: string;
  processing: string;
  account: string;
  retention: string;
  serverValue: string;
  localValue: string;
  accountValue: string;
  freeValue: string;
  securityLink: string;
  matrixHeading: string;
  colScenario: string;
  colBehavior: string;
  colNote: string;
  workspaceLinksHeading: string;
  links: {
    ocr: string;
    merge: string;
    compress: string;
    split: string;
    organize: string;
    pricing: string;
    about: string;
    security: string;
  };
};

const LABELS: Record<string, SpecLabels> = {
  en: {
    heading: 'Technical Specifications & Processing Boundaries',
    input: 'Accepted input',
    output: 'Output format',
    limit: 'Upload limit',
    processing: 'Execution mode',
    account: 'Access & billing',
    retention: 'Retention policy',
    serverValue: 'Encrypted cloud OCR & conversion service',
    localValue: 'Browser-local execution (files stay on device)',
    accountValue: 'Sign-in required; billed at displayed credit rate',
    freeValue: 'Free browser-local tool',
    securityLink: 'Data handling & retention details →',
    matrixHeading: 'Input Source & Expected Output Behavior',
    colScenario: 'Document source',
    colBehavior: 'Processing mechanism',
    colNote: 'Verification checkpoint',
    workspaceLinksHeading: 'Local PDF Tools & Trust Resources',
    links: {
      ocr: 'OCR PDF Translator',
      merge: 'Merge PDF',
      compress: 'Compress PDF',
      split: 'Split PDF',
      organize: 'Organize PDF',
      pricing: 'Pricing',
      about: 'About',
      security: 'Security',
    },
  },
  zh: {
    heading: '技术规格与处理边界',
    input: '支持输入',
    output: '输出格式',
    limit: '文件上限',
    processing: '运行模式',
    account: '访问与计费',
    retention: '保留与清理',
    serverValue: '加密云端 OCR 与文档转换队列',
    localValue: '浏览器本地运行（文件留在当前设备）',
    accountValue: '需登录账号；按界面公示积分规则计费',
    freeValue: '浏览器本地免费工具',
    securityLink: '查看数据处理与保留说明 →',
    matrixHeading: '不同文档类型的处理机制与复核要点',
    colScenario: '文档来源类型',
    colBehavior: '识别与转换机制',
    colNote: '交付前复核建议',
    workspaceLinksHeading: '本地 PDF 工具与安全信任入口',
    links: {
      ocr: 'PDF OCR 翻译',
      merge: '合并 PDF',
      compress: '压缩 PDF',
      split: '拆分 PDF',
      organize: '页面排序',
      pricing: '定价方案',
      about: '关于我们',
      security: '安全与数据',
    },
  },
  es: {
    heading: 'Especificaciones técnicas y límites de procesamiento',
    input: 'Formato de entrada',
    output: 'Formato de salida',
    limit: 'Límite de archivo',
    processing: 'Procesamiento',
    account: 'Acceso y créditos',
    retention: 'Retención de datos',
    serverValue: 'Servicio OCR en la nube cifrado en tránsito',
    localValue: 'Ejecución local en el navegador',
    accountValue: 'Requiere iniciar sesión; usa créditos de la cuenta',
    freeValue: 'Herramienta local en el navegador',
    securityLink: 'Seguridad y datos →',
    matrixHeading: 'Comportamiento según el tipo de documento',
    colScenario: 'Tipo de origen',
    colBehavior: 'Mecanismo',
    colNote: 'Punto de revisión',
    workspaceLinksHeading: 'Herramientas PDF locales y confianza',
    links: {
      ocr: 'Traductor PDF OCR',
      merge: 'Unir PDF',
      compress: 'Comprimir PDF',
      split: 'Dividir PDF',
      organize: 'Organizar PDF',
      pricing: 'Precios',
      about: 'Acerca de',
      security: 'Seguridad',
    },
  },
  fr: {
    heading: 'Spécifications techniques et limites de traitement',
    input: 'Format d’entrée',
    output: 'Format de sortie',
    limit: 'Limite de taille',
    processing: 'Mode de traitement',
    account: 'Accès et crédits',
    retention: 'Conservation',
    serverValue: 'Service cloud OCR chiffré en transit',
    localValue: 'Exécution locale dans le navigateur',
    accountValue: 'Connexion requise ; tarif en crédits affiché avant tâche',
    freeValue: 'Outil local dans le navigateur',
    securityLink: 'Sécurité et données →',
    matrixHeading: 'Comportement selon le type de document',
    colScenario: 'Source du document',
    colBehavior: 'Mécanisme',
    colNote: 'Vérification conseillée',
    workspaceLinksHeading: 'Outils PDF locaux et confiance',
    links: {
      ocr: 'Traducteur PDF OCR',
      merge: 'Fusionner PDF',
      compress: 'Compresser PDF',
      split: 'Diviser PDF',
      organize: 'Organiser PDF',
      pricing: 'Tarifs',
      about: 'À propos',
      security: 'Sécurité',
    },
  },
  de: {
    heading: 'Technische Spezifikationen & Verarbeitungsgrenzen',
    input: 'Eingabeformat',
    output: 'Ausgabeformat',
    limit: 'Dateilimit',
    processing: 'Verarbeitung',
    account: 'Zugang & Credits',
    retention: 'Aufbewahrung',
    serverValue: 'Verschlüsselter Cloud-OCR- & Konvertierungsdienst',
    localValue: 'Lokale Verarbeitung im Browser',
    accountValue: 'Anmeldung erforderlich; Abrechnung nach angezeigten Credits',
    freeValue: 'Lokales Browser-Werkzeug',
    securityLink: 'Sicherheit & Daten →',
    matrixHeading: 'Verhalten nach Dokumenttyp',
    colScenario: 'Dokumentquelle',
    colBehavior: 'Verarbeitung',
    colNote: 'Prüfhinweis',
    workspaceLinksHeading: 'Lokale PDF-Tools & Vertrauen',
    links: {
      ocr: 'PDF-OCR-Übersetzer',
      merge: 'PDF zusammenfügen',
      compress: 'PDF komprimieren',
      split: 'PDF teilen',
      organize: 'PDF organisieren',
      pricing: 'Preise',
      about: 'Über uns',
      security: 'Sicherheit',
    },
  },
  it: {
    heading: 'Specifiche tecniche e limiti di elaborazione',
    input: 'Formato di input',
    output: 'Formato di output',
    limit: 'Limite file',
    processing: 'Elaborazione',
    account: 'Accesso e crediti',
    retention: 'Conservazione',
    serverValue: 'Servizio cloud OCR crittografato in transito',
    localValue: 'Elaborazione locale nel browser',
    accountValue: 'Accesso richiesto; consumo crediti mostrato prima dell’avvio',
    freeValue: 'Strumento locale nel browser',
    securityLink: 'Sicurezza e dati →',
    matrixHeading: 'Comportamento per tipo di documento',
    colScenario: 'Origine documento',
    colBehavior: 'Meccanismo',
    colNote: 'Controllo consigliato',
    workspaceLinksHeading: 'Strumenti PDF locali e trasparenza',
    links: {
      ocr: 'Traduttore PDF OCR',
      merge: 'Unisci PDF',
      compress: 'Comprimi PDF',
      split: 'Dividi PDF',
      organize: 'Organizza PDF',
      pricing: 'Prezzi',
      about: 'Chi siamo',
      security: 'Sicurezza',
    },
  },
  ja: {
    heading: '技術仕様と処理境界',
    input: '対応入力形式',
    output: '出力形式',
    limit: 'ファイル上限',
    processing: '処理環境',
    account: '利用条件・クレジット',
    retention: '保存期間',
    serverValue: '暗号化クラウド OCR・変換ワーカー',
    localValue: 'ブラウザ内ローカル処理',
    accountValue: 'ログインが必要（実行前に消費クレジットを表示）',
    freeValue: 'ブラウザ内ローカルツール',
    securityLink: 'データ管理の詳細 →',
    matrixHeading: '原稿タイプ別の処理動作と確認ポイント',
    colScenario: '原稿タイプ',
    colBehavior: '処理方式',
    colNote: '確認ポイント',
    workspaceLinksHeading: 'ローカル PDF ツール・信頼性情報',
    links: {
      ocr: 'PDF OCR 翻訳',
      merge: 'PDF 結合',
      compress: 'PDF 圧縮',
      split: 'PDF 分割',
      organize: 'PDF ページ整理',
      pricing: '料金プラン',
      about: '運営情報',
      security: 'セキュリティ',
    },
  },
  ko: {
    heading: '기술 사양 및 처리 경계',
    input: '지원 입력 형식',
    output: '출력 형식',
    limit: '파일 제한',
    processing: '처리 방식',
    account: '계정 및 크레딧',
    retention: '보관 정책',
    serverValue: '암호화된 클라우드 OCR 및 변환 워커',
    localValue: '브라우저 로컬 처리',
    accountValue: '로그인 필요 (작업 전 크레딧 비용 표시)',
    freeValue: '브라우저 로컬 도구',
    securityLink: '데이터 처리 안내 →',
    matrixHeading: '문서 유형별 처리 방식 및 검수 포인트',
    colScenario: '문서 유형',
    colBehavior: '처리 메커니즘',
    colNote: '검수 권장 사항',
    workspaceLinksHeading: '로컬 PDF 도구 및 신뢰 안내',
    links: {
      ocr: 'PDF OCR 번역기',
      merge: 'PDF 병합',
      compress: 'PDF 압축',
      split: 'PDF 분할',
      organize: 'PDF 페이지 정리',
      pricing: '요금제',
      about: '소개',
      security: '보안 및 데이터',
    },
  },
  ru: {
    heading: 'Технические характеристики и границы обработки',
    input: 'Входной формат',
    output: 'Выходной формат',
    limit: 'Лимит файла',
    processing: 'Режим обработки',
    account: 'Доступ и кредиты',
    retention: 'Хранение файлов',
    serverValue: 'Облачный OCR и конвертация по защищённому HTTPS',
    localValue: 'Локальная обработка в браузере',
    accountValue: 'Требуется вход; стоимость в кредитах видна до запуска',
    freeValue: 'Локальный браузерный инструмент',
    securityLink: 'Безопасность и данные →',
    matrixHeading: 'Особенности обработки по типам документов',
    colScenario: 'Тип исходника',
    colBehavior: 'Механизм',
    colNote: 'Что проверить',
    workspaceLinksHeading: 'Локальные PDF-инструменты и безопасность',
    links: {
      ocr: 'OCR-переводчик PDF',
      merge: 'Объединить PDF',
      compress: 'Сжать PDF',
      split: 'Разделить PDF',
      organize: 'Упорядочить PDF',
      pricing: 'Тарифы',
      about: 'О сервисе',
      security: 'Безопасность',
    },
  },
  el: {
    heading: 'Τεχνικές προδιαγραφές & όρια επεξεργασίας',
    input: 'Μορφή εισόδου',
    output: 'Μορφή εξόδου',
    limit: 'Όριο αρχείου',
    processing: 'Τρόπος εκτέλεσης',
    account: 'Πρόσβαση & πιστώσεις',
    retention: 'Διατήρηση αρχείων',
    serverValue: 'Κρυπτογραφημένη υπηρεσία cloud OCR & μετατροπής',
    localValue: 'Τοπική εκτέλεση στον περιηγητή',
    accountValue: 'Απαιτείται σύνδεση· εμφάνιση πιστώσεων πριν την έναρξη',
    freeValue: 'Τοπικό εργαλείο περιηγητή',
    securityLink: 'Ασφάλεια & δεδομένα →',
    matrixHeading: 'Συμπεριφορά ανά τύπο εγγράφου',
    colScenario: 'Πηγή εγγράφου',
    colBehavior: 'Μηχανισμός',
    colNote: 'Σημείο ελέγχου',
    workspaceLinksHeading: 'Τοπικά εργαλεία PDF & εμπιστοσύνη',
    links: {
      ocr: 'Μεταφραστής PDF OCR',
      merge: 'Συγχώνευση PDF',
      compress: 'Συμπίεση PDF',
      split: 'Διαχωρισμός PDF',
      organize: 'Οργάνωση PDF',
      pricing: 'Τιμές',
      about: 'Σχετικά',
      security: 'Ασφάλεια',
    },
  },
};

export function ToolSpecsCard({
  locale,
  spec,
  className,
}: {
  locale: string;
  spec: ConverterToolSpec;
  className?: string;
}) {
  const l = LABELS[locale] ?? LABELS.en;
  const rows = [
    { label: l.input, value: spec.inputFormats },
    { label: l.output, value: spec.outputFormats },
    { label: l.limit, value: spec.sizeLimit },
    {
      label: l.processing,
      value: spec.processing === 'browser-local' ? l.localValue : l.serverValue,
    },
    {
      label: l.account,
      value:
        spec.accountModel === 'no-account-free'
          ? l.freeValue
          : l.accountValue,
    },
    { label: l.retention, value: spec.retention },
  ];

  return (
    <section
      aria-label={l.heading}
      className={cn(
        'mx-auto mt-12 w-full max-w-5xl px-4 sm:px-6',
        className
      )}
    >
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">{l.heading}</h2>
          <Link
            href="/security"
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {l.securityLink}
          </Link>
        </div>

        <dl className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-1 bg-card p-4">
              <dt className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {row.label}
              </dt>
              <dd className="text-sm leading-6 text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>

        {spec.comparisonRows && spec.comparisonRows.length > 0 ? (
          <div className="border-t border-border">
            <div className="border-b border-border bg-muted/25 px-5 py-2.5">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {l.matrixHeading}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/15 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">{l.colScenario}</th>
                    <th className="px-5 py-2.5 font-medium">{l.colBehavior}</th>
                    <th className="px-5 py-2.5 font-medium">{l.colNote}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {spec.comparisonRows.map((r) => (
                    <tr key={r.scenario}>
                      <td className="px-5 py-3 font-medium text-foreground">
                        {r.scenario}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {r.behavior}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {r.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        <div className="border-t border-border bg-muted/20 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-semibold tracking-wider text-muted-foreground uppercase">
              {l.workspaceLinksHeading}:
            </span>
            <Link
              href="/ocrtranslator"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.ocr}
            </Link>
            <Link
              href="/merge-pdf"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.merge}
            </Link>
            <Link
              href="/compress-pdf"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.compress}
            </Link>
            <Link
              href="/split-pdf"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.split}
            </Link>
            <Link
              href="/organize-pdf"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.organize}
            </Link>
            <Link
              href="/pricing"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.pricing}
            </Link>
            <Link
              href="/about"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.about}
            </Link>
            <Link
              href="/security"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {l.links.security}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
