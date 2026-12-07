import { ChevronDown } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

export type PricingFaqItem = {
  question: string;
  answer: string;
};

type PricingGuideCopy = {
  usageHeading: string;
  usageIntro: string;
  colDoc: string;
  colPages: string;
  colCredits: string;
  colNotes: string;
  rows: Array<{
    doc: string;
    pages: string;
    multiplier: number | null;
    freeLabel?: string;
    note: string;
  }>;
  boundaryHeading: string;
  boundaryBody: string;
  faqHeading: string;
  faqs: Array<{ q: string; a: string }>;
  links: {
    ocr: string;
    merge: string;
    compress: string;
    split: string;
    organize: string;
    security: string;
    about: string;
  };
};

function renderCredits(template: string, creditsPerPage: number): string {
  return template
    .replaceAll('{rate}', String(creditsPerPage))
    .replaceAll('{x10}', String(creditsPerPage * 10))
    .replaceAll('{x50}', String(creditsPerPage * 50))
    .replaceAll('{topupPages}', String(Math.floor(500 / Math.max(1, creditsPerPage))));
}

const GUIDE_COPY: Record<string, PricingGuideCopy> = {
  en: {
    usageHeading: 'Credit Usage Examples & Billing Boundaries',
    usageIntro:
      'Cloud OCR translation and format conversion are billed transparently at {rate} credits per page before each job starts. A single $5 top-up (500 credits) covers up to {topupPages} pages and never expires.',
    colDoc: 'Typical workflow',
    colPages: 'Scope',
    colCredits: 'Estimated credits',
    colNotes: 'Billing rule',
    rows: [
      { doc: 'Single-page invoice or scan (OCR PDF / image)', pages: '1 page', multiplier: 1, note: 'Editable DOCX (default) or PDF output' },
      { doc: 'Standard contract or academic paper', pages: '10 pages', multiplier: 10, note: 'Failed tasks are never billed' },
      { doc: 'Technical manual or multi-chapter report', pages: '50 pages', multiplier: 50, note: 'Supports custom page range selection' },
      { doc: 'Merge, Compress, Split & Organize PDF', pages: 'Unlimited local', multiplier: null, freeLabel: '0 credits (Free)', note: 'Runs locally in your browser; no upload' },
    ],
    boundaryHeading: 'Two Clear Tiers: Cloud Credits vs. Free Browser-Local Utilities',
    boundaryBody:
      'Credits apply only to server-side cloud OCR translation, document format conversion, contract comparison, and REST API tasks. Everyday structural utilities—merging, compressing, splitting, and organizing PDFs—run locally in your browser tab without credits or server uploads.',
    faqHeading: 'Billing & Credits FAQ',
    faqs: [
      {
        q: 'How are translation credits calculated?',
        a: 'Cloud PDF translation currently uses {rate} credits per processed page. You can restrict page ranges before launching a job so you only pay for the pages you need, and failed tasks do not deduct credits.',
      },
      {
        q: 'Do one-time top-up credits expire?',
        a: 'No. One-time top-up packs ($5 for 500 credits, up to {topupPages} pages) never expire. Monthly, quarterly, semi-annual, and annual subscription credits refresh each billing cycle and reset at cycle end.',
      },
      {
        q: 'Which PDF tools are free without credits?',
        a: 'Merge PDF, Compress PDF, Split PDF, and Organize PDF execute directly in your browser using client-side libraries. Files stay on your device and consume 0 credits.',
      },
      {
        q: 'How are payments, cancellations, and file retention handled?',
        a: 'Checkout and subscriptions are processed securely by Creem in USD. You can cancel recurring subscriptions anytime from account settings; used credits are non-refundable. Cloud files expire automatically after ~7 days and can be deleted manually anytime.',
      },
    ],
    links: {
      ocr: 'OCR PDF Translator',
      merge: 'Merge PDF',
      compress: 'Compress PDF',
      split: 'Split PDF',
      organize: 'Organize PDF',
      security: 'Security & Data Handling',
      about: 'About TranslatePDFOnline',
    },
  },
  zh: {
    usageHeading: '积分消耗示例与计费边界说明',
    usageIntro:
      '云端 OCR 翻译与格式转换按当前公示费率（每页 {rate} 积分）计费，任务启动前即明确显示所需积分。单次 5 美元充值（500 积分）可处理多达 {topupPages} 页文档，且永久有效不过期。',
    colDoc: '常见文档场景',
    colPages: '页数规模',
    colCredits: '预计消耗积分',
    colNotes: '计费说明',
    rows: [
      { doc: '单页发票、证明或图片扫描件翻译', pages: '1 页', multiplier: 1, note: '默认输出可编辑 DOCX，也可切换 PDF' },
      { doc: '常规双语合同或学术论文', pages: '10 页', multiplier: 10, note: '任务执行失败不扣费' },
      { doc: '产品手册或长篇行业报告', pages: '50 页', multiplier: 50, note: '支持指定页码范围，按需翻译' },
      { doc: '合并、压缩、拆分与排序 PDF', pages: '本地不限次', multiplier: null, freeLabel: '0 积分（免费）', note: '浏览器本地完成，无需上传文件' },
    ],
    boundaryHeading: '明确区分：云端积分服务 vs. 浏览器本地免费工具',
    boundaryBody:
      '仅需调用云端 OCR 识别、整篇版式翻译、文档格式转换、合同文本对比或 REST API 时才会消耗账号积分。日常 PDF 合并、压缩、拆分和页面排序完全在本地浏览器运行，不上传服务器也不消耗积分。',
    faqHeading: '计费与积分常见问题',
    faqs: [
      {
        q: 'PDF 翻译积分如何计算？',
        a: '当前云端 PDF 翻译按每页 {rate} 积分计算。您可以在提交前设置页码范围仅翻译关键页，若任务异常失败系统不会扣除积分。',
      },
      {
        q: '单次充值积分与订阅积分有效期有何区别？',
        a: '单次购买的充值积分包（5 美元 / 500 积分，约可译 {topupPages} 页）永久有效不会过期；月度/季度/半年/年度订阅赠送的周期积分在当期结束时清零并随新周期发放。',
      },
      {
        q: '哪些 PDF 工具无需积分即可免费使用？',
        a: '合并 PDF、压缩 PDF、拆分 PDF 与页面排序工具均在浏览器本地执行，文件不会离开当前设备，全程 0 积分免费使用。',
      },
      {
        q: '支付安全、取消订阅与文件保留政策是什么？',
        a: '所有订单均通过 Creem 以美元安全结算，订阅方案可随时在账号设置中取消（已消耗积分不支持退款）。云端上传与输出文件约 7 天后自动清理，也可随时手动删除。',
      },
    ],
    links: {
      ocr: 'PDF OCR 翻译',
      merge: '合并 PDF',
      compress: '压缩 PDF',
      split: '拆分 PDF',
      organize: '页面排序',
      security: '安全与数据处理',
      about: '关于我们',
    },
  },
  es: {
    usageHeading: 'Ejemplos de consumo de créditos y límites de facturación',
    usageIntro:
      'La traducción PDF con OCR y la conversión en la nube cuestan {rate} créditos por página, visibles antes de iniciar cada tarea. Un paquete único de 5 USD (500 créditos) cubre hasta {topupPages} páginas y nunca caduca.',
    colDoc: 'Tipo de documento',
    colPages: 'Extensión',
    colCredits: 'Créditos estimados',
    colNotes: 'Regla de cobro',
    rows: [
      { doc: 'Factura escaneada o imagen de una página', pages: '1 página', multiplier: 1, note: 'Salida en Word DOCX (predeterminado) o PDF' },
      { doc: 'Contrato estándar o artículo académico', pages: '10 páginas', multiplier: 10, note: 'Las tareas fallidas no consumen créditos' },
      { doc: 'Manual técnico o informe extenso', pages: '50 páginas', multiplier: 50, note: 'Permite elegir un rango de páginas específico' },
      { doc: 'Unir, Comprimir, Dividir y Organizar PDF', pages: 'Uso local ilimitado', multiplier: null, freeLabel: '0 créditos (Gratis)', note: 'Se procesa localmente en el navegador sin subir archivos' },
    ],
    boundaryHeading: 'Dos niveles claros: créditos en la nube frente a herramientas locales gratuitas',
    boundaryBody:
      'Los créditos solo se utilizan para tareas de servidor como traducción OCR de PDF, conversión a Word/Excel/Markdown, comparación de contratos y la API REST. Las utilidades estructurales (unir, comprimir, dividir y organizar PDF) funcionan localmente en tu navegador sin gastar créditos.',
    faqHeading: 'Preguntas frecuentes sobre precios y créditos',
    faqs: [
      {
        q: '¿Cómo se calculan los créditos por documento?',
        a: 'Cada página traducida en la nube consume {rate} créditos. Puedes indicar un rango de páginas antes de procesar para pagar solo por las hojas necesarias; si una tarea falla, no se descuenta ningún crédito.',
      },
      {
        q: '¿Caducan los créditos de recarga única?',
        a: 'No. Los paquetes de recarga única (5 USD por 500 créditos, hasta {topupPages} páginas) nunca caducan. Los créditos de suscripción mensual, trimestral, semestral o anual se renuevan en cada ciclo.',
      },
      {
        q: '¿Qué herramientas PDF son gratuitas sin créditos?',
        a: 'Unir PDF, Comprimir PDF, Dividir PDF y Organizar PDF se ejecutan directamente en tu navegador sin subir tus archivos al servidor y cuestan 0 créditos.',
      },
      {
        q: '¿Cómo funcionan los pagos, cancelaciones y la retención de archivos?',
        a: 'Creem procesa los pagos de forma segura en USD. Puedes cancelar tu suscripción en cualquier momento; los créditos ya utilizados no son reembolsables. Los archivos en la nube se eliminan automáticamente tras ~7 días o cuando tú los borres.',
      },
    ],
    links: {
      ocr: 'Traductor PDF OCR',
      merge: 'Unir PDF',
      compress: 'Comprimir PDF',
      split: 'Dividir PDF',
      organize: 'Organizar PDF',
      security: 'Seguridad y datos',
      about: 'Acerca de',
    },
  },
  fr: {
    usageHeading: 'Exemples de consommation de crédits et règles de facturation',
    usageIntro:
      'La traduction PDF OCR et la conversion cloud sont facturées {rate} crédits par page, affichés avant le lancement. Une recharge ponctuelle de 5 USD (500 crédits) couvre jusqu’à {topupPages} pages et n’expire jamais.',
    colDoc: 'Cas d’usage courant',
    colPages: 'Volume',
    colCredits: 'Crédits estimés',
    colNotes: 'Règle de facturation',
    rows: [
      { doc: 'Facture scannée ou justificatif d’une page', pages: '1 page', multiplier: 1, note: 'Export Word DOCX (par défaut) ou PDF' },
      { doc: 'Contrat commercial ou article scientifique', pages: '10 pages', multiplier: 10, note: 'Aucun crédit débité en cas d’échec' },
      { doc: 'Notice technique ou rapport complet', pages: '50 pages', multiplier: 50, note: 'Sélection de plage de pages disponible' },
      { doc: 'Fusionner, Compresser, Diviser et Organiser PDF', pages: 'Local illimité', multiplier: null, freeLabel: '0 crédit (Gratuit)', note: 'Traitement local dans le navigateur sans envoi' },
    ],
    boundaryHeading: 'Frontière claire : crédits cloud vs outils locaux gratuits',
    boundaryBody:
      'Les crédits s’appliquent uniquement aux tâches cloud (traduction PDF OCR, conversion Word/Excel/Markdown, comparaison de contrats et API REST). Les outils de structure PDF (fusion, compression, découpage, réorganisation) s’exécutent localement dans votre navigateur sans crédit.',
    faqHeading: 'Questions fréquentes sur les tarifs et crédits',
    faqs: [
      {
        q: 'Comment sont calculés les crédits de traduction ?',
        a: 'Chaque page PDF traduite via le cloud consomme {rate} crédits. Vous pouvez limiter la plage de pages avant de lancer la tâche et aucune tâche en erreur n’est facturée.',
      },
      {
        q: 'Les crédits achetés en recharge ponctuelle expirent-ils ?',
        a: 'Non. Une recharge unique de 5 USD (500 crédits, jusqu’à {topupPages} pages) reste valable sans limite de durée. Les crédits d’abonnement sont renouvelés à chaque cycle.',
      },
      {
        q: 'Quels outils PDF sont gratuits sans crédits ?',
        a: 'Fusionner PDF, Compresser PDF, Diviser PDF et Organiser PDF fonctionnent entièrement dans votre navigateur sans téléversement et consomment 0 crédit.',
      },
      {
        q: 'Comment sont gérés le paiement, l’annulation et la conservation des fichiers ?',
        a: 'Les paiements en USD sont sécurisés par Creem. Les abonnements sont résiliables à tout moment ; les crédits déjà consommés ne sont pas remboursables. Les fichiers cloud sont supprimés automatiquement après ~7 jours ou manuellement à tout moment.',
      },
    ],
    links: {
      ocr: 'Traducteur PDF OCR',
      merge: 'Fusionner PDF',
      compress: 'Compresser PDF',
      split: 'Diviser PDF',
      organize: 'Organiser PDF',
      security: 'Sécurité et données',
      about: 'À propos',
    },
  },
  it: {
    usageHeading: 'Esempi di consumo crediti e regole di fatturazione',
    usageIntro:
      'La traduzione PDF OCR e la conversione cloud utilizzano {rate} crediti per pagina, mostrati prima dell’avvio. Una ricarica singola da 5 USD (500 crediti) copre fino a {topupPages} pagine e non scade mai.',
    colDoc: 'Scenario tipico',
    colPages: 'Dimensione',
    colCredits: 'Crediti stimati',
    colNotes: 'Regola di addebito',
    rows: [
      { doc: 'Fattura scansionata o documento di 1 pagina', pages: '1 pagina', multiplier: 1, note: 'Esportazione Word DOCX (predefinita) o PDF' },
      { doc: 'Contratto aziendale o articolo scientifico', pages: '10 pagine', multiplier: 10, note: 'Le attività non riuscite non scalano crediti' },
      { doc: 'Manuale tecnico o report multipagina', pages: '50 pagine', multiplier: 50, note: 'Supporta intervallo pagine personalizzato' },
      { doc: 'Unisci, Comprimi, Dividi e Organizza PDF', pages: 'Locale illimitato', multiplier: null, freeLabel: '0 crediti (Gratis)', note: 'Elaborazione locale nel browser senza caricamento' },
    ],
    boundaryHeading: 'Separazione chiara: crediti cloud vs strumenti locali gratuiti',
    boundaryBody:
      'I crediti servono solo per i servizi cloud lato server (traduzione PDF OCR, conversione in Word/Excel/Markdown, confronto contratti e API REST). Gli strumenti locali per unire, comprimere, dividere e riordinare PDF lavorano nel browser a costo zero.',
    faqHeading: 'Domande frequenti su prezzi e crediti',
    faqs: [
      {
        q: 'Come vengono calcolati i crediti per pagina?',
        a: 'La traduzione PDF nel cloud consuma {rate} crediti per pagina elaborata. Puoi scegliere l’intervallo di pagine prima dell’avvio e in caso di errore non viene addebitato alcun credito.',
      },
      {
        q: 'I crediti delle ricariche singole hanno una scadenza?',
        a: 'No. I pacchetti una tantum (5 USD per 500 crediti, fino a {topupPages} pagine) non scadono mai. I crediti inclusi negli abbonamenti si rinnovano a ogni ciclo di fatturazione.',
      },
      {
        q: 'Quali strumenti PDF sono gratuiti senza crediti?',
        a: 'Unisci PDF, Comprimi PDF, Dividi PDF e Organizza PDF operano interamente nel tuo browser, mantengono i file sul dispositivo e richiedono 0 crediti.',
      },
      {
        q: 'Come funzionano pagamenti, disdetta e conservazione dei file?',
        a: 'I pagamenti in USD sono gestiti in sicurezza da Creem. Puoi annullare l’abbonamento in qualsiasi momento; i crediti già usati non sono rimborsabili. I file cloud vengono eliminati automaticamente dopo ~7 giorni o manualmente in ogni momento.',
      },
    ],
    links: {
      ocr: 'Traduttore PDF OCR',
      merge: 'Unisci PDF',
      compress: 'Comprimi PDF',
      split: 'Dividi PDF',
      organize: 'Organizza PDF',
      security: 'Sicurezza e dati',
      about: 'Chi siamo',
    },
  },
  de: {
    usageHeading: 'Credit-Verbrauchsbeispiele & Abrechnungsgrenzen',
    usageIntro:
      'Cloud-OCR-Übersetzung und Dokumentkonvertierung werden transparent mit {rate} Credits pro Seite vor dem Start berechnet. Ein einmaliges 5-USD-Paket (500 Credits) deckt bis zu {topupPages} Seiten ab und verfällt nie.',
    colDoc: 'Typischer Anwendungsfall',
    colPages: 'Umfang',
    colCredits: 'Geschätzte Credits',
    colNotes: 'Abrechnungsregel',
    rows: [
      { doc: 'Einseitige Rechnung oder gescanntes Dokument', pages: '1 Seite', multiplier: 1, note: 'Bearbeitbares DOCX (Standard) oder PDF' },
      { doc: 'Vertrag oder Fachartikel', pages: '10 Seiten', multiplier: 10, note: 'Fehlgeschlagene Aufträge werden nicht berechnet' },
      { doc: 'Technisches Handbuch oder Bericht', pages: '50 Seiten', multiplier: 50, note: 'Seitenbereich vorab wählbar' },
      { doc: 'PDF zusammenfügen, komprimieren, teilen & organisieren', pages: 'Lokal unbegrenzt', multiplier: null, freeLabel: '0 Credits (Kostenlos)', note: 'Läuft lokal im Browser ohne Server-Upload' },
    ],
    boundaryHeading: 'Klare Trennung: Cloud-Credits vs. kostenlose lokale Browser-Tools',
    boundaryBody:
      'Credits gelten ausschließlich für serverseitige Cloud-OCR-Übersetzung, Formatkonvertierung, Vertragsvergleich und die REST-API. Lokale Struktur-Tools (Zusammenfügen, Komprimieren, Teilen, Organisieren) laufen direkt im Browser ohne Credits.',
    faqHeading: 'Häufige Fragen zu Preisen & Credits',
    faqs: [
      {
        q: 'Wie werden Übersetzungs-Credits berechnet?',
        a: 'Die Cloud-PDF-Übersetzung benötigt {rate} Credits pro verarbeiteter Seite. Über die Seitenauswahl zahlen Sie nur für benötigte Seiten; fehlgeschlagene Aufträge kosten keine Credits.',
      },
      {
        q: 'Verfallen einmalig gekaufte Credit-Pakete?',
        a: 'Nein. Einmalige Aufladungen (5 USD für 500 Credits, bis zu {topupPages} Seiten) laufen nie ab. Abo-Credits gelten jeweils für den aktuellen Abrechnungszeitraum.',
      },
      {
        q: 'Welche PDF-Werkzeuge sind ohne Credits nutzbar?',
        a: 'PDF zusammenfügen, PDF komprimieren, PDF teilen und PDF organisieren laufen vollständig lokal in Ihrem Browser und verbrauchen 0 Credits.',
      },
      {
        q: 'Wie funktionieren Zahlung, Kündigung und Dateilöschung?',
        a: 'Zahlungen erfolgen sicher in USD über Creem. Abonnements lassen sich jederzeit kündigen; bereits verbrauchte Credits sind nicht erstattungsfähig. Cloud-Dateien werden nach ca. 7 Tagen automatisch gelöscht oder jederzeit manuell entfernt.',
      },
    ],
    links: {
      ocr: 'PDF-OCR-Übersetzer',
      merge: 'PDF zusammenfügen',
      compress: 'PDF komprimieren',
      split: 'PDF teilen',
      organize: 'PDF organisieren',
      security: 'Sicherheit & Daten',
      about: 'Über uns',
    },
  },
  ja: {
    usageHeading: 'クレジット消費の目安と課金ポリシー',
    usageIntro:
      'クラウド OCR 翻訳・形式変換は 1 ページあたり {rate} クレジットで、実行前に必要数が明示されます。5 USD の買い切りパック（500 クレジット）は最大 {topupPages} ページ分に対応し、有効期限はありません。',
    colDoc: '主な利用シーン',
    colPages: 'ページ数',
    colCredits: '目安クレジット',
    colNotes: '課金ルール',
    rows: [
      { doc: '1 ページの請求書・スキャン画像翻訳', pages: '1 ページ', multiplier: 1, note: '編集可能な DOCX（既定）または PDF 出力' },
      { doc: '契約書・論文・ビジネス資料', pages: '10 ページ', multiplier: 10, note: 'エラー失敗時はクレジット非消費' },
      { doc: '技術マニュアル・長文レポート', pages: '50 ページ', multiplier: 50, note: 'ページ範囲指定で必要箇所のみ翻訳可能' },
      { doc: 'PDF 結合・圧縮・分割・ページ整理', pages: 'ローカル無制限', multiplier: null, freeLabel: '0 クレジット（無料）', note: 'ブラウザ内ローカル処理・サーバー送信なし' },
    ],
    boundaryHeading: '明確な区分：クラウド従量クレジットと無料ローカルツール',
    boundaryBody:
      'クレジットが必要なのは、サーバー側で実行する OCR 翻訳・Word/Excel/Markdown 変換・契約書比較・REST API のみです。PDF の結合・圧縮・分割・並び替えはお使いのブラウザ内で完結し、クレジット不要で利用できます。',
    faqHeading: '料金・クレジットに関するよくある質問',
    faqs: [
      {
        q: '翻訳クレジットはどのように計算されますか？',
        a: '現在のクラウド PDF 翻訳は 1 ページあたり {rate} クレジットです。開始前にページ範囲を絞って必要なページだけ翻訳でき、失敗したジョブは課金されません。',
      },
      {
        q: '買い切りクレジットパックに有効期限はありますか？',
        a: 'ありません。5 USD（500 クレジット・最大 {topupPages} ページ相当）の都度購入分は無期限で使えます。サブスクリプション付与分は各請求サイクル終了時にリセットされます。',
      },
      {
        q: 'クレジット不要で無料で使える機能はどれですか？',
        a: 'PDF 結合、PDF 圧縮、PDF 分割、PDF ページ整理の 4 ツールはすべてブラウザ内でローカル処理され、0 クレジットでご利用いただけます。',
      },
      {
        q: '決済・解約・アップロードファイルの保管期間はどうなっていますか？',
        a: 'USD 決済は Creem により安全に処理されます。サブスクリプションはいつでも解約可能で、消費済みクレジットの返金は対象外です。クラウド上のファイルは約 7 日で自動削除され、手動削除も可能です。',
      },
    ],
    links: {
      ocr: 'PDF OCR 翻訳',
      merge: 'PDF 結合',
      compress: 'PDF 圧縮',
      split: 'PDF 分割',
      organize: 'PDF ページ整理',
      security: 'セキュリティとデータ管理',
      about: '運営情報',
    },
  },
  ko: {
    usageHeading: '크레딧 사용량 예시 및 과금 기준',
    usageIntro:
      '클라우드 OCR 번역과 문서 변환은 페이지당 {rate} 크레딧으로 작업 시작 전 투명하게 안내됩니다. 5 USD 일회성 충전(500 크레딧)으로 최대 {topupPages}페이지까지 처리할 수 있으며 만료되지 않습니다.',
    colDoc: '대표 문서 작업',
    colPages: '분량',
    colCredits: '예상 크레딧',
    colNotes: '과금 원칙',
    rows: [
      { doc: '1페이지 영수증·스캔 이미지 번역', pages: '1페이지', multiplier: 1, note: '편집 가능한 DOCX(기본) 또는 PDF 출력' },
      { doc: '표준 계약서·학술 논문', pages: '10페이지', multiplier: 10, note: '실패한 작업은 크레딧 미차감' },
      { doc: '기술 매뉴얼·장문 보고서', pages: '50페이지', multiplier: 50, note: '페이지 범위 지정으로 필요한 쪽만 번역' },
      { doc: 'PDF 병합·압축·분할·페이지 정리', pages: '로컬 무제한', multiplier: null, freeLabel: '0 크레딧 (무료)', note: '브라우저 로컬 처리, 서버 업로드 없음' },
    ],
    boundaryHeading: '클라우드 크레딧 기능 vs. 무료 브라우저 로컬 도구',
    boundaryBody:
      '크레딧은 서버 측 OCR PDF 번역, Word/Excel/Markdown 변환, 문서 비교, REST API에만 사용됩니다. PDF 병합·압축·분할·정리 도구는 브라우저 탭 안에서 로컬로 실행되며 크레딧을 소모하지 않습니다.',
    faqHeading: '요금 및 크레딧 자주 묻는 질문',
    faqs: [
      {
        q: '번역 크레딧은 어떻게 계산되나요?',
        a: '클라우드 PDF 번역은 처리 페이지당 {rate} 크레딧이 적용됩니다. 작업 전에 페이지 범위를 지정할 수 있으며, 오류로 실패한 작업은 차감되지 않습니다.',
      },
      {
        q: '일회성 충전 크레딧은 만료되나요?',
        a: '아니요. 5 USD(500 크레딧, 최대 {topupPages}페이지) 충전 팩은 유효기간 없이 유지됩니다. 정기 구독 크레딧은 결제 주기 종료 시 갱신됩니다.',
      },
      {
        q: '크레딧 없이 무료로 쓸 수 있는 PDF 도구는 무엇인가요?',
        a: 'PDF 병합, PDF 압축, PDF 분할, PDF 페이지 정리는 파일이 기기 밖으로 나가지 않는 로컬 도구로 0 크레딧에 무료로 사용할 수 있습니다.',
      },
      {
        q: '결제, 구독 해지 및 파일 보관 정책은 어떻게 되나요?',
        a: '결제는 Creem을 통해 USD로 안전하게 처리되며 구독은 언제든 해지할 수 있습니다(이미 사용한 크레딧은 환불 불가). 클라우드 파일은 약 7일 후 자동 삭제되며 언제든 수동 삭제할 수 있습니다.',
      },
    ],
    links: {
      ocr: 'PDF OCR 번역기',
      merge: 'PDF 병합',
      compress: 'PDF 압축',
      split: 'PDF 분할',
      organize: 'PDF 페이지 정리',
      security: '보안 및 데이터 처리',
      about: '서비스 소개',
    },
  },
  ru: {
    usageHeading: 'Примеры расхода кредитов и правила тарификации',
    usageIntro:
      'Облачный OCR-перевод PDF и конвертация стоят {rate} кредитов за страницу — точная сумма видна до запуска задачи. Разовый пакет за 5 USD (500 кредитов) покрывает до {topupPages} страниц и никогда не сгорает.',
    colDoc: 'Типовая задача',
    colPages: 'Объём',
    colCredits: 'Оценка кредитов',
    colNotes: 'Правило списания',
    rows: [
      { doc: 'Одностраничный скан, счёт или фото документа', pages: '1 стр.', multiplier: 1, note: 'Редактируемый DOCX (по умолчанию) или PDF' },
      { doc: 'Договор или научная статья', pages: '10 стр.', multiplier: 10, note: 'За неуспешные задачи кредиты не списываются' },
      { doc: 'Техническое руководство или отчёт', pages: '50 стр.', multiplier: 50, note: 'Можно выбрать нужный диапазон страниц' },
      { doc: 'Объединение, сжатие, разделение и сортировка PDF', pages: 'Локально без лимита', multiplier: null, freeLabel: '0 кредитов (Бесплатно)', note: 'Выполняется в браузере без загрузки на сервер' },
    ],
    boundaryHeading: 'Чёткое разделение: облачные кредиты и бесплатные локальные инструменты',
    boundaryBody:
      'Кредиты расходуются только на серверные функции: OCR-перевод PDF, конвертацию в Word/Excel/Markdown, сравнение договоров и REST API. Базовые операции с PDF (объединение, сжатие, разделение, сортировка) работают локально в браузере бесплатно.',
    faqHeading: 'Частые вопросы о тарифах и кредитах',
    faqs: [
      {
        q: 'Как рассчитывается расход кредитов за перевод PDF?',
        a: 'Облачный перевод PDF тарифицируется по ставке {rate} кредитов за страницу. Перед запуском можно указать диапазон страниц, а при сбое обработки кредиты не списываются.',
      },
      {
        q: 'Сгорают ли кредиты из разовых пакетов пополнения?',
        a: 'Нет. Разовые пакеты пополнения (5 USD за 500 кредитов — до {topupPages} страниц) действуют бессрочно. Кредиты по подписке обновляются каждый расчётный период.',
      },
      {
        q: 'Какие инструменты PDF бесплатны и не требуют кредитов?',
        a: 'Объединить PDF, Сжать PDF, Разделить PDF и Упорядочить PDF работают локально в вашем браузере: файлы не покидают устройство и расходуют 0 кредитов.',
      },
      {
        q: 'Как устроены оплата, отмена подписки и хранение файлов?',
        a: 'Оплата в USD безопасно обрабатывается через Creem. Подписку можно отменить в любой момент; уже использованные кредиты не возвращаются. Облачные файлы автоматически удаляются примерно через 7 дней или вручную в любой момент.',
      },
    ],
    links: {
      ocr: 'OCR-переводчик PDF',
      merge: 'Объединить PDF',
      compress: 'Сжать PDF',
      split: 'Разделить PDF',
      organize: 'Упорядочить PDF',
      security: 'Безопасность и данные',
      about: 'О сервисе',
    },
  },
  el: {
    usageHeading: 'Παραδείγματα κατανάλωσης πιστώσεων & όρια χρέωσης',
    usageIntro:
      'Η μετάφραση PDF με OCR και η μετατροπή στο cloud χρεώνονται με {rate} πιστώσεις ανά σελίδα, ορατές πριν την έναρξη. Ένα πακέτο 5 USD (500 πιστώσεις) καλύπτει έως {topupPages} σελίδες και δεν λήγει ποτέ.',
    colDoc: 'Τυπικό έγγραφο',
    colPages: 'Έκταση',
    colCredits: 'Εκτίμηση πιστώσεων',
    colNotes: 'Κανόνας χρέωσης',
    rows: [
      { doc: 'Μονοσέλιδο τιμολόγιο ή σάρωση', pages: '1 σελίδα', multiplier: 1, note: 'Επεξεργάσιμο DOCX (προεπιλογή) ή PDF' },
      { doc: 'Σύμβαση ή επιστημονικό άρθρο', pages: '10 σελίδες', multiplier: 10, note: 'Αποτυχημένες εργασίες δεν χρεώνονται' },
      { doc: 'Τεχνικό εγχειρίδιο ή αναφορά', pages: '50 σελίδες', multiplier: 50, note: 'Υποστηρίζει επιλογή εύρους σελίδων' },
      { doc: 'Συγχώνευση, Συμπίεση, Διαχωρισμός & Οργάνωση PDF', pages: 'Τοπικά απεριόριστα', multiplier: null, freeLabel: '0 πιστώσεις (Δωρεάν)', note: 'Εκτελείται τοπικά στον περιηγητή χωρίς μεταφόρτωση' },
    ],
    boundaryHeading: 'Σαφής διαχωρισμός: πιστώσεις cloud vs δωρεάν τοπικά εργαλεία',
    boundaryBody:
      'Οι πιστώσεις αφορούν αποκλειστικά τις υπηρεσίες cloud (μετάφραση PDF OCR, μετατροπή σε Word/Excel/Markdown, σύγκριση συμβάσεων και REST API). Τα τοπικά εργαλεία PDF εκτελούνται στον περιηγητή με 0 πιστώσεις.',
    faqHeading: 'Συχνές ερωτήσεις για τιμές & πιστώσεις',
    faqs: [
      {
        q: 'Πώς υπολογίζονται οι πιστώσεις ανά σελίδα;',
        a: 'Η cloud μετάφραση PDF απαιτεί {rate} πιστώσεις ανά σελίδα. Μπορείτε να ορίσετε εύρος σελίδων πριν την εκκίνηση και οι αποτυχημένες εργασίες δεν αφαιρούν πιστώσεις.',
      },
      {
        q: 'Λήγουν οι πιστώσεις από εφάπαξ αγορά;',
        a: 'Όχι. Τα εφάπαξ πακέτα (5 USD για 500 πιστώσεις, έως {topupPages} σελίδες) δεν λήγουν ποτέ. Οι πιστώσεις συνδρομής ανανεώνονται σε κάθε κύκλο χρέωσης.',
      },
      {
        q: 'Ποια εργαλεία PDF είναι δωρεάν χωρίς πιστώσεις;',
        a: 'Η Συγχώνευση, Συμπίεση, Διαχωρισμός και Οργάνωση PDF εκτελούνται τοπικά στον περιηγητή σας χωρίς μεταφόρτωση και κοστίζουν 0 πιστώσεις.',
      },
      {
        q: 'Πώς λειτουργούν οι πληρωμές, η ακύρωση και η διατήρηση αρχείων;',
        a: 'Οι πληρωμές σε USD διεκπεραιώνονται με ασφάλεια μέσω Creem. Οι συνδρομές ακυρώνονται οποτεδήποτε· οι χρησιμοποιημένες πιστώσεις δεν επιστρέφονται. Τα αρχεία cloud διαγράφονται αυτόματα σε ~7 ημέρες ή χειροκίνητα.',
      },
    ],
    links: {
      ocr: 'Μεταφραστής PDF OCR',
      merge: 'Συγχώνευση PDF',
      compress: 'Συμπίεση PDF',
      split: 'Διαχωρισμός PDF',
      organize: 'Οργάνωση PDF',
      security: 'Ασφάλεια & δεδομένα',
      about: 'Σχετικά',
    },
  },
};

export function getPricingFaqItems(
  locale: string,
  creditsPerPage: number
): PricingFaqItem[] {
  const copy = GUIDE_COPY[locale] ?? GUIDE_COPY.en;
  return copy.faqs.map((item) => ({
    question: renderCredits(item.q, creditsPerPage),
    answer: renderCredits(item.a, creditsPerPage),
  }));
}

export function PricingGuideSection({
  locale,
  creditsPerPage,
}: {
  locale: string;
  creditsPerPage: number;
}) {
  const copy = GUIDE_COPY[locale] ?? GUIDE_COPY.en;
  const faqItems = getPricingFaqItems(locale, creditsPerPage);

  return (
    <div className="border-t border-border/70 bg-background py-14 sm:py-16">
      <div className="container mx-auto max-w-5xl space-y-12">
        {/* Credit Usage Breakdown Table */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {copy.usageHeading}
          </h2>
          <p className="mt-2.5 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            {renderCredits(copy.usageIntro, creditsPerPage)}
          </p>

          <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">{copy.colDoc}</th>
                  <th className="px-5 py-3 font-semibold">{copy.colPages}</th>
                  <th className="px-5 py-3 font-semibold">{copy.colCredits}</th>
                  <th className="px-5 py-3 font-semibold">{copy.colNotes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {copy.rows.map((row) => (
                  <tr key={row.doc}>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {row.doc}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                      {row.pages}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-medium whitespace-nowrap text-foreground">
                      {row.multiplier === null
                        ? row.freeLabel
                        : `${row.multiplier * creditsPerPage}`}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cloud vs Browser-Local Boundary + Cross-Links */}
        <section className="rounded-xl border border-border bg-muted/25 p-6">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            {copy.boundaryHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {copy.boundaryBody}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
            <Link
              href="/ocrtranslator"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-foreground transition-colors hover:bg-muted"
            >
              {copy.links.ocr}
            </Link>
            <Link
              href="/merge-pdf"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-foreground transition-colors hover:bg-muted"
            >
              {copy.links.merge}
            </Link>
            <Link
              href="/compress-pdf"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-foreground transition-colors hover:bg-muted"
            >
              {copy.links.compress}
            </Link>
            <Link
              href="/split-pdf"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-foreground transition-colors hover:bg-muted"
            >
              {copy.links.split}
            </Link>
            <Link
              href="/organize-pdf"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-foreground transition-colors hover:bg-muted"
            >
              {copy.links.organize}
            </Link>
            <Link
              href="/security"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {copy.links.security}
            </Link>
            <Link
              href="/about"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {copy.links.about}
            </Link>
          </div>
        </section>

        {/* Localized Billing FAQ */}
        <section className="max-w-3xl">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {copy.faqHeading}
          </h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {faqItems.map((item, idx) => (
              <details key={item.question} open={idx === 0} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-foreground select-none sm:text-[15px] [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="pb-4 pr-6">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
