import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { canonicalSiteOrigin, trustEntityLocales } from '@/config/seo-routes';
import { Link } from '@/core/i18n/navigation';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import { getMetadata } from '@/shared/lib/seo';

export const dynamic = 'force-static';

type TrustLocale = (typeof trustEntityLocales)[number];

function isTrustLocale(locale: string): locale is TrustLocale {
  return (trustEntityLocales as readonly string[]).includes(locale);
}

const COPY: Record<
  TrustLocale,
  {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    h1: string;
    lead: string;
    missionTitle: string;
    missionBody: string;
    modelTitle: string;
    models: { title: string; body: string }[];
    principlesTitle: string;
    principles: string[];
    contactTitle: string;
    contactBody: string;
    linksTitle: string;
    links: { href: string; label: string }[];
  }
> = {
  en: {
    metaTitle: 'About TranslatePDFOnline — Architecture & Standards',
    metaDescription:
      'Learn how TranslatePDFOnline separates browser-local PDF utilities from cloud OCR translation, how we verify product claims, and how to contact support.',
    eyebrow: 'About TranslatePDFOnline',
    h1: 'A Practical PDF Workspace Built Around Explicit Processing Boundaries',
    lead: 'TranslatePDFOnline combines browser-local PDF utilities with cloud OCR translation, format conversion, and document comparison so users know where files are processed, what changes in the output, and when credits apply.',
    missionTitle: 'What We Build',
    missionBody:
      'Everyday document workflows rarely stop at a single step: a scanned PDF may need to be split, translated across languages, converted into editable Word or Excel, or compared against a revised draft. Rather than promising effortless perfection, every tool on TranslatePDFOnline documents its real limits, upload requirements, and review checkpoints before you start.',
    modelTitle: 'Two Transparent Processing Models',
    models: [
      {
        title: 'Browser-Local PDF Utilities',
        body: 'Merge PDF, Compress PDF, Split PDF, and Organize PDF execute inside your current browser tab. Selected files stay on your device, and no account or credits are required.',
      },
      {
        title: 'Cloud OCR, Translation & Comparison',
        body: 'OCR PDF Translation (10 languages), PDF/Image format converters, Document Comparison, and REST API v1 run on encrypted cloud workers with account isolation, upfront credit visibility, and scheduled ~7-day cleanup.',
      },
    ],
    principlesTitle: 'Product & Documentation Standards',
    principles: [
      'Every public tool page must correspond to a working upload-to-download workflow—never a placeholder.',
      'Layout preservation and OCR accuracy are described as layout-aware and best effort, with explicit notes on handwriting, complex tables, and scans.',
      'Supported language counts (10 languages), file limits, and login requirements are verified against production code.',
      'Payments are processed securely via Creem; full card numbers are never stored on our servers.',
    ],
    contactTitle: 'Contact & Support',
    contactBody:
      'For product questions, billing assistance, or data deletion inquiries, reach our team at hello@translatepdfonline.com. Typical response time is 24–48 hours on business days.',
    linksTitle: 'Explore Key Resources',
    links: [
      { href: '/security', label: 'Security & Data Handling' },
      { href: '/ocrtranslator', label: 'OCR PDF Translator' },
      { href: '/merge-pdf', label: 'Merge PDF (Browser-Local)' },
      { href: '/docs', label: 'Documentation Hub' },
      { href: '/docs/api', label: 'Developer REST API' },
      { href: '/pricing', label: 'Pricing & Credits' },
    ],
  },
  zh: {
    metaTitle: '关于 TranslatePDFOnline — 产品架构与文档真实性标准',
    metaDescription:
      '了解 TranslatePDFOnline 如何区分浏览器本地 PDF 工具与云端 OCR 翻译服务、产品事实核验原则以及客服联系方式。',
    eyebrow: '关于我们',
    h1: '以透明处理边界为核心的在线 PDF 工作区',
    lead: 'TranslatePDFOnline 将浏览器本地 PDF 基础工具与云端 OCR 翻译、格式转换及文档对比整合在同一工作区，并在每个页面明确告知处理位置、计费规则与输出复核边界。',
    missionTitle: '我们在解决什么问题',
    missionBody:
      '真实的 PDF 处理往往是一条连续链路：先拆分或整理页码，再对扫描件做 OCR 翻译、转换为可编辑的 Word/Excel，或与修订稿比对差异。我们不在页面中做出脱离实际能力的绝对承诺，而是把格式上限、登录要求、本地/云端差异与复核要点前置写清。',
    modelTitle: '两套清晰分离的处理模式',
    models: [
      {
        title: '浏览器本地 PDF 工具',
        body: '合并 PDF、压缩 PDF、拆分 PDF 与页面整理完全在当前浏览器标签页中运行，文件不上传至本站服务器，也无需登录账号或消耗积分。',
      },
      {
        title: '云端 OCR、翻译与文档对比',
        body: '10 语言 OCR PDF 翻译、PDF/图片转 Word/Excel/Markdown/文字、合同文档对比及 REST API v1 在加密云端服务运行，按账号隔离并提供清晰的积分说明与约 7 天自动清理机制。',
      },
    ],
    principlesTitle: '产品与内容真实性准则',
    principles: [
      '所有公开工具页均对应真实可用的完整处理闭环，不上线空壳或等待名单页。',
      '版式保留与 OCR 识别均按“尽量还原 + 交付前复核”口径说明，明确提示手写、印章、复杂表格与模糊扫描的局限。',
      '支持语言（10 种）、文件上限与登录要求严格与线上生产代码保持一致。',
      '订阅与积分充值均通过 Creem 安全处理，本站服务器不存储完整银行卡信息。',
    ],
    contactTitle: '联系与支持',
    contactBody:
      '如有产品咨询、账单支持或数据删除需求，请发送邮件至 hello@translatepdfonline.com。工作日通常在 24–48 小时内回复。',
    linksTitle: '常用入口与说明',
    links: [
      { href: '/security', label: '安全与数据处理说明' },
      { href: '/ocrtranslator', label: '在线 PDF 翻译' },
      { href: '/merge-pdf', label: '合并 PDF（本地处理）' },
      { href: '/docs', label: '使用文档中心' },
      { href: '/pricing', label: '价格与积分说明' },
    ],
  },
  es: {
    metaTitle: 'Sobre TranslatePDFOnline — Arquitectura y estándares de calidad',
    metaDescription:
      'Descubre cómo TranslatePDFOnline separa las herramientas PDF locales en el navegador de los flujos OCR en la nube y cómo contactar con soporte.',
    eyebrow: 'Sobre TranslatePDFOnline',
    h1: 'Un espacio PDF práctico con límites de procesamiento claros',
    lead: 'TranslatePDFOnline reúne herramientas PDF locales en tu navegador con traducción OCR en la nube, conversión de formatos y comparación de documentos, indicando siempre dónde se procesa cada archivo.',
    missionTitle: 'Qué construimos',
    missionBody:
      'El trabajo diario con PDF rara vez termina en un solo paso: a menudo necesitas dividir un documento, traducirlo, pasarlo a Word o Excel editable o comparar revisiones. Cada página detalla límites reales, requisitos de acceso y puntos de verificación antes de empezar.',
    modelTitle: 'Dos modelos de procesamiento transparentes',
    models: [
      {
        title: 'Herramientas PDF locales en el navegador',
        body: 'Unir, comprimir, dividir y organizar PDF se ejecutan en tu pestaña del navegador. Los archivos no se suben a nuestros servidores y no necesitas cuenta ni créditos.',
      },
      {
        title: 'Traducción, OCR y comparación en la nube',
        body: 'La traducción de PDF en 10 idiomas (DOCX predeterminado o PDF), los conversores, la comparación de documentos y la API REST v1 funcionan con cifrado HTTPS, aislamiento por cuenta y borrado automático tras unos 7 días.',
      },
    ],
    principlesTitle: 'Nuestros principios de producto',
    principles: [
      'Cada página pública corresponde a una herramienta real y operativa, sin pantallas de relleno.',
      'La conservación del diseño y el OCR se presentan con expectativas realistas ante tablas complejas, escritura a mano o escaneos borrosos.',
      'El soporte de 10 idiomas, los límites de archivo y los requisitos de cuenta se verifican frente a producción.',
      'Los pagos se procesan de forma segura mediante Creem; nunca almacenamos números completos de tarjeta.',
    ],
    contactTitle: 'Contacto y soporte',
    contactBody:
      'Para consultas técnicas, facturación o eliminación de datos, escríbenos a hello@translatepdfonline.com. Solemos responder en 24–48 horas laborables.',
    linksTitle: 'Accesos clave',
    links: [
      { href: '/security', label: 'Seguridad y datos' },
      { href: '/ocrtranslator', label: 'Traductor de PDF' },
      { href: '/merge-pdf', label: 'Unir PDF (local)' },
      { href: '/docs', label: 'Documentación' },
      { href: '/pricing', label: 'Precios y créditos' },
    ],
  },
  fr: {
    metaTitle: 'À propos de TranslatePDFOnline — Architecture et fiabilité',
    metaDescription:
      'Découvrez comment TranslatePDFOnline distingue les outils PDF locaux dans le navigateur des services OCR dans le cloud, ainsi que nos engagements de transparence.',
    eyebrow: 'À propos',
    h1: 'Un espace PDF conçu autour de règles de traitement transparentes',
    lead: 'TranslatePDFOnline associe des outils PDF locaux dans le navigateur à la traduction OCR dans le cloud, à la conversion de formats et à la comparaison de documents, en précisant où chaque fichier est traité.',
    missionTitle: 'Notre approche',
    missionBody:
      'Traiter un PDF implique souvent plusieurs étapes : découper des pages, traduire un scan, convertir en document Word ou Excel modifiable, puis comparer deux versions. Chaque outil affiche ses limites réelles et les points à vérifier avant de démarrer.',
    modelTitle: 'Deux modes de traitement bien distincts',
    models: [
      {
        title: 'Outils PDF locaux dans le navigateur',
        body: 'Fusionner, compresser, diviser et organiser vos PDF s’exécutent directement dans votre navigateur. Aucun fichier n’est envoyé sur nos serveurs et aucun compte n’est requis.',
      },
      {
        title: 'Traduction, OCR et comparaison dans le cloud',
        body: 'La traduction PDF en 10 langues (Word DOCX par défaut ou PDF), la conversion, la comparaison de documents et l’API REST v1 utilisent des transferts HTTPS, un cloisonnement par compte et une suppression automatique après environ 7 jours.',
      },
    ],
    principlesTitle: 'Nos standards produit et documentation',
    principles: [
      'Chaque page d’outil publique correspond à un flux complet et fonctionnel.',
      'La préservation de la mise en page et l’OCR sont présentés avec honnêteté pour les scans complexes ou manuscrits.',
      'Les 10 langues prises en charge, les limites de taille et les tarifs sont alignés sur l’application en production.',
      'Les paiements sont traités de façon sécurisée par Creem ; aucune donnée bancaire complète n’est stockée sur nos serveurs.',
    ],
    contactTitle: 'Contact et assistance',
    contactBody:
      'Pour toute question produit, facturation ou demande de suppression de données, contactez-nous à hello@translatepdfonline.com (réponse habituelle sous 24 à 48 h ouvrées).',
    linksTitle: 'Ressources utiles',
    links: [
      { href: '/security', label: 'Sécurité et données' },
      { href: '/ocrtranslator', label: 'Traducteur PDF' },
      { href: '/merge-pdf', label: 'Fusionner PDF (local)' },
      { href: '/docs', label: 'Documentation' },
      { href: '/pricing', label: 'Tarifs et crédits' },
    ],
  },
  it: {
    metaTitle: 'Chi siamo — Architettura e trasparenza | TranslatePDFOnline',
    metaDescription:
      'Scopri come TranslatePDFOnline separa gli strumenti PDF locali nel browser dai flussi OCR cloud e come contattare il nostro team di supporto.',
    eyebrow: 'Chi siamo',
    h1: 'Uno spazio di lavoro PDF con confini di elaborazione chiari',
    lead: 'TranslatePDFOnline unisce strumenti PDF locali nel browser a traduzione OCR in cloud, conversione di formati e confronto documenti, indicando sempre dove vengono elaborati i file.',
    missionTitle: 'Cosa realizziamo',
    missionBody:
      'I flussi di lavoro sui PDF richiedono spesso più passaggi: dividere le pagine, tradurre scansioni, convertire in Word o Excel modificabile o confrontare revisioni. Ogni strumento mostra limiti reali e punti di controllo prima di iniziare.',
    modelTitle: 'Due modelli di elaborazione trasparenti',
    models: [
      {
        title: 'Strumenti PDF locali nel browser',
        body: 'Unisci, comprimi, dividi e organizza PDF funzionano nella scheda del browser senza caricare i file sui nostri server e senza account né crediti.',
      },
      {
        title: 'Traduzione, OCR e confronto in cloud',
        body: 'Traduzione PDF in 10 lingue (DOCX predefinito o PDF), conversioni, confronto documenti e API REST v1 usano trasporto HTTPS, isolamento per account ed eliminazione automatica dopo circa 7 giorni.',
      },
    ],
    principlesTitle: 'Standard di prodotto e trasparenza',
    principles: [
      'Ogni pagina pubblica corrisponde a uno strumento realmente operativo dall’inizio alla fine.',
      'Mantenimento del layout e OCR sono descritti con aspettative chiare per tabelle complesse o scansioni sfocate.',
      'Le 10 lingue supportate, i limiti di dimensione e le tariffe riflettono lo stato reale in produzione.',
      'I pagamenti sono gestiti in sicurezza tramite Creem; non salviamo numeri di carta completi.',
    ],
    contactTitle: 'Contatti e supporto',
    contactBody:
      'Per supporto tecnico, fatturazione o richieste sui dati, scrivi a hello@translatepdfonline.com. Rispondiamo in genere entro 24–48 ore lavorative.',
    linksTitle: 'Risorse principali',
    links: [
      { href: '/security', label: 'Sicurezza e dati' },
      { href: '/ocrtranslator', label: 'Traduttore PDF' },
      { href: '/merge-pdf', label: 'Unisci PDF (locale)' },
      { href: '/docs', label: 'Documentazione' },
      { href: '/pricing', label: 'Prezzi e crediti' },
    ],
  },
  el: {
    metaTitle: 'Σχετικά με το TranslatePDFOnline — Αρχιτεκτονική & διαφάνεια',
    metaDescription:
      'Μάθετε πώς το TranslatePDFOnline διαχωρίζει τα τοπικά εργαλεία PDF στον περιηγητή από τις υπηρεσίες cloud OCR και πώς να επικοινωνήσετε με την υποστήριξη.',
    eyebrow: 'Σχετικά με εμάς',
    h1: 'Ένας πρακτικός χώρος εργασίας PDF με σαφή όρια επεξεργασίας',
    lead: 'Το TranslatePDFOnline συνδυάζει τοπικά εργαλεία PDF στον περιηγητή με cloud μετάφραση OCR, μετατροπή μορφών και σύγκριση εγγράφων, εξηγώντας ξεκάθαρα πού επεξεργάζεται κάθε αρχείο.',
    missionTitle: 'Τι προσφέρουμε',
    missionBody:
      'Η καθημερινή διαχείριση PDF περιλαμβάνει πολλά βήματα: διαχωρισμό σελίδων, μετάφραση σαρωμένων εγγράφων, μετατροπή σε Word ή Excel και έλεγχο αλλαγών. Κάθε εργαλείο αναφέρει εκ των προτέρων τα πραγματικά όρια και τα σημεία ελέγχου.',
    modelTitle: 'Δύο διαφανή μοντέλα επεξεργασίας',
    models: [
      {
        title: 'Τοπικά εργαλεία PDF στον περιηγητή',
        body: 'Η συγχώνευση, η συμπίεση, ο διαχωρισμός και η οργάνωση PDF εκτελούνται τοπικά στη συσκευή σας, χωρίς μεταφόρτωση αρχείων και χωρίς λογαριασμό ή πιστώσεις.',
      },
      {
        title: 'Cloud μετάφραση, OCR & σύγκριση',
        body: 'Η μετάφραση PDF σε 10 γλώσσες (Word DOCX ως προεπιλογή ή PDF), οι μετατροπές, η σύγκριση εγγράφων και το REST API v1 εκτελούνται μέσω HTTPS με απομόνωση λογαριασμού και αυτόματη διαγραφή περίπου στις 7 ημέρες.',
      },
    ],
    principlesTitle: 'Αρχές αξιοπιστίας προϊόντος',
    principles: [
      'Κάθε δημόσια σελίδα εργαλείου αντιστοιχεί σε πλήρως λειτουργική ροή εργασίας.',
      'Η διατήρηση διάταξης και το OCR περιγράφονται ρεαλιστικά για χειρόγραφα, πίνακες και χαμηλής ανάλυσης σαρώσεις.',
      'Οι 10 υποστηριζόμενες γλώσσες και τα όρια αρχείων συμφωνούν με το σύστημα παραγωγής.',
      'Οι πληρωμές διεκπεραιώνονται με ασφάλεια μέσω Creem χωρίς αποθήκευση πλήρων στοιχείων κάρτας.',
    ],
    contactTitle: 'Επικοινωνία & υποστήριξη',
    contactBody:
      'Για ερωτήσεις προϊόντος, χρεώσεις ή διαγραφή δεδομένων επικοινωνήστε στο hello@translatepdfonline.com (συνήθης απόκριση εντός 24–48 εργάσιμων ωρών).',
    linksTitle: 'Χρήσιμοι σύνδεσμοι',
    links: [
      { href: '/security', label: 'Ασφάλεια & δεδομένα' },
      { href: '/ocrtranslator', label: 'Μεταφραστής PDF' },
      { href: '/merge-pdf', label: 'Συγχώνευση PDF (τοπικά)' },
      { href: '/docs', label: 'Τεκμηρίωση' },
      { href: '/pricing', label: 'Τιμές & πιστώσεις' },
    ],
  },
  ja: {
    metaTitle: 'TranslatePDFOnline について — 処理構造と透明性',
    metaDescription:
      'TranslatePDFOnline がブラウザ内ローカル PDF ツールとクラウド OCR 翻訳を明確に分離する理由、品質方針、サポート窓口をご案内します。',
    eyebrow: '運営・製品方針',
    h1: '処理の仕組みと境界を明確にしたオンライン PDF ワークスペース',
    lead: 'TranslatePDFOnline は、サーバー送信不要のブラウザ内 PDF ツールと、10 言語対応のクラウド OCR 翻訳・形式変換・文書比較を 1 つにまとめ、各ツールで処理場所・上限・料金を事前に明示します。',
    missionTitle: '私たちの取り組み',
    missionBody:
      '実務の PDF 作業は、ページ分割や圧縮からスキャン文書の翻訳、Word・Excel 変換、改訂版の差分確認まで一連の流れで進みます。誇張した約束はせず、入力上限やレイアウト再現の注意点を各ページで事前に確認できるようにしています。',
    modelTitle: '2 つの明確な処理モデル',
    models: [
      {
        title: 'ブラウザ内ローカル PDF ツール',
        body: 'PDF の結合・圧縮・分割・ページ整理はお使いのブラウザタブ内で完結します。ファイルはサーバーに送信されず、ログインやクレジットも不要です。',
      },
      {
        title: 'クラウド OCR・翻訳・文書比較',
        body: '10 言語の PDF 翻訳（既定の Word DOCX または PDF 出力）、各種変換、文書比較、REST API v1 は HTTPS 暗号化通信とアカウント隔離のもとで処理され、約 7 日で自動削除されます。',
      },
    ],
    principlesTitle: '製品とドキュメントの基準',
    principles: [
      '公開しているすべてのツールページは、アップロードから出力まで実際に動作する機能を提供します。',
      'レイアウト保持や OCR 精度は、手書き・複雑な表・低解像度スキャンの注意点を添えて誠実に案内します。',
      '対応 10 言語、容量上限、クレジット消費は本番環境の仕様と一致させています。',
      '決済は Creem を通じて安全に処理され、カード番号の全文を当社サーバーに保存しません。',
    ],
    contactTitle: 'お問い合わせ・サポート',
    contactBody:
      '機能・お支払い・データ削除に関するご相談は hello@translatepdfonline.com までご連絡ください。通常、営業日 24〜48 時間以内に返信いたします。',
    linksTitle: '関連ページ',
    links: [
      { href: '/security', label: 'セキュリティとデータ管理' },
      { href: '/ocrtranslator', label: 'PDF 翻訳ツール' },
      { href: '/merge-pdf', label: 'PDF 結合（ローカル）' },
      { href: '/docs', label: 'ドキュメント' },
      { href: '/pricing', label: '料金プラン' },
    ],
  },
  ko: {
    metaTitle: 'TranslatePDFOnline 소개 — 처리 구조와 원칙',
    metaDescription:
      '브라우저 로컬 PDF 도구와 클라우드 OCR 번역 워크플로를 명확히 구분하는 TranslatePDFOnline의 설계 원칙과 고객 지원 안내입니다.',
    eyebrow: '서비스 소개',
    h1: '처리 방식과 한계를 투명하게 공개하는 PDF 워크스페이스',
    lead: 'TranslatePDFOnline은 업로드 없는 브라우저 로컬 PDF 도구와 10개 언어 클라우드 OCR 번역·변환·문서 비교 기능을 한곳에 제공하며, 작업 전 처리 위치와 비용을 명확히 안내합니다.',
    missionTitle: '우리가 만드는 가치',
    missionBody:
      '실무 PDF 작업은 페이지 분할·압축부터 스캔 문서 번역, Word·Excel 변환, 수정본 비교까지 이어집니다. 과장된 약속 대신 파일 용량 한도, 로그인 여부, 최종 검토 포인트를 각 도구 페이지에 먼저 밝힙니다.',
    modelTitle: '두 가지 명확한 처리 모델',
    models: [
      {
        title: '브라우저 로컬 PDF 도구',
        body: 'PDF 합치기, 압축, 분할, 페이지 정리는 현재 브라우저 탭에서 바로 처리됩니다. 파일이 서버로 전송되지 않으며 계정이나 크레딧이 필요하지 않습니다.',
      },
      {
        title: '클라우드 OCR·번역·문서 비교',
        body: '10개 언어 PDF 번역(기본 Word DOCX 또는 PDF 출력), 형식 변환, 문서 비교, REST API v1은 HTTPS 암호화 전송과 계정별 격리 환경에서 처리되며 약 7일 후 자동 삭제됩니다.',
      },
    ],
    principlesTitle: '제품 및 문서 운영 기준',
    principles: [
      '공개된 모든 도구 페이지는 실제로 업로드부터 다운로드까지 동작하는 기능을 제공합니다.',
      '레이아웃 유지 및 OCR 정확도는 손글씨·복잡한 표·저화질 스캔의 한계를 함께 안내합니다.',
      '지원 10개 언어, 파일 한도, 요금 기준은 실제 운영 코드와 동일하게 유지합니다.',
      '결제는 Creem을 통해 안전하게 처리되며 전체 카드 번호를 서버에 저장하지 않습니다.',
    ],
    contactTitle: '문의 및 지원',
    contactBody:
      '기능 문의, 결제 지원, 데이터 삭제 요청은 hello@translatepdfonline.com으로 보내 주세요. 영업일 기준 보통 24~48시간 내에 답변드립니다.',
    linksTitle: '주요 바로가기',
    links: [
      { href: '/security', label: '보안 및 데이터 처리' },
      { href: '/ocrtranslator', label: 'PDF 번역기' },
      { href: '/merge-pdf', label: 'PDF 합치기(로컬)' },
      { href: '/docs', label: '사용 문서' },
      { href: '/pricing', label: '요금제 안내' },
    ],
  },
  de: {
    metaTitle: 'Über TranslatePDFOnline — Architektur & Qualitätsstandards',
    metaDescription:
      'Erfahren Sie, wie TranslatePDFOnline lokale Browser-PDF-Tools von Cloud-OCR-Workflows trennt, wie wir Angaben prüfen und wie Sie den Support erreichen.',
    eyebrow: 'Über uns',
    h1: 'Ein praxisnaher PDF-Arbeitsbereich mit klaren Verarbeitungsgrenzen',
    lead: 'TranslatePDFOnline verbindet lokale PDF-Tools im Browser mit Cloud-OCR-Übersetzung, Dateikonvertierung und Dokumentenvergleich – mit transparenter Angabe zu Verarbeitungsort, Limits und Credits.',
    missionTitle: 'Woran wir arbeiten',
    missionBody:
      'Im Alltag endet die Arbeit mit PDFs selten nach einem Schritt: Seiten werden aufgeteilt, gescannte Dokumente übersetzt, in bearbeitbares Word oder Excel umgewandelt oder mit einer neuen Fassung verglichen. Jede Tool-Seite nennt reale Grenzen und Prüfpunkte vorab.',
    modelTitle: 'Zwei klar getrennte Verarbeitungsmodelle',
    models: [
      {
        title: 'Lokale PDF-Tools im Browser',
        body: 'PDF zusammenfügen, komprimieren, teilen und Seiten organisieren laufen direkt im Browser-Tab. Ihre Dateien bleiben auf Ihrem Gerät – ohne Konto und ohne Credits.',
      },
      {
        title: 'Cloud-OCR, Übersetzung & Vergleich',
        body: 'PDF-Übersetzung in 10 Sprachen (Standard: bearbeitbares DOCX oder PDF), Konvertierungen, Dokumentenvergleich und REST API v1 laufen über verschlüsseltes HTTPS mit Kontotrennung und automatischer Löschung nach ca. 7 Tagen.',
      },
    ],
    principlesTitle: 'Unsere Produkt- und Transparenzstandards',
    principles: [
      'Jede öffentliche Tool-Seite bietet einen vollständig funktionsfähigen Arbeitsablauf ohne Platzhalter.',
      'Layout-Erhalt und OCR werden realistisch beschrieben – inklusive Hinweisen zu Handschrift, Tabellen und unscharfen Scans.',
      'Unterstützte 10 Sprachen, Dateilimits und Anmeldepflichten entsprechen dem Produktivsystem.',
      'Zahlungen werden sicher über Creem abgewickelt; vollständige Kartendaten werden nicht auf unseren Servern gespeichert.',
    ],
    contactTitle: 'Kontakt & Support',
    contactBody:
      'Bei Fragen zu Funktionen, Abrechnung oder Datenlöschung erreichen Sie uns unter hello@translatepdfonline.com. Wir antworten werktags in der Regel innerhalb von 24–48 Stunden.',
    linksTitle: 'Wichtige Bereiche',
    links: [
      { href: '/security', label: 'Sicherheit & Datenverarbeitung' },
      { href: '/ocrtranslator', label: 'PDF-Übersetzer' },
      { href: '/merge-pdf', label: 'PDF zusammenfügen (lokal)' },
      { href: '/docs', label: 'Dokumentation' },
      { href: '/pricing', label: 'Preise & Credits' },
    ],
  },
  ru: {
    metaTitle: 'О TranslatePDFOnline — Архитектура и стандарты качества',
    metaDescription:
      'Узнайте, как TranslatePDFOnline разделяет локальные браузерные PDF-инструменты и облачные OCR-сервисы, а также как связаться с поддержкой.',
    eyebrow: 'О сервисе',
    h1: 'Удобное рабочее пространство для PDF с прозрачными правилами обработки',
    lead: 'TranslatePDFOnline объединяет локальные инструменты PDF в браузере с облачным OCR-переводом, конвертацией форматов и сравнением документов — с чётким указанием места обработки и лимитов.',
    missionTitle: 'Что мы создаём',
    missionBody:
      'Работа с PDF редко ограничивается одним действием: часто нужно разделить файл, перевести скан, конвертировать в редактируемый Word или Excel либо сверить две редакции. На каждой странице заранее указаны реальные ограничения и рекомендации по проверке.',
    modelTitle: 'Две прозрачные модели обработки',
    models: [
      {
        title: 'Локальные PDF-инструменты в браузере',
        body: 'Объединение, сжатие, разделение и организация страниц PDF выполняются прямо во вкладке браузера. Файлы не загружаются на сервер, аккаунт и кредиты не требуются.',
      },
      {
        title: 'Облачный OCR, перевод и сравнение',
        body: 'Перевод PDF на 10 языков (по умолчанию Word DOCX или PDF с сохранением вёрстки), конвертация, сравнение документов и REST API v1 работают по HTTPS с изоляцией по аккаунту и автоудалением примерно через 7 дней.',
      },
    ],
    principlesTitle: 'Стандарты продукта и документации',
    principles: [
      'Каждая публичная страница инструмента соответствует реально работающему сервису.',
      'Сохранение вёрстки и точность OCR описываются реалистично — с предупреждениями о рукописном тексте, таблицах и качестве сканов.',
      'Поддержка 10 языков, лимиты размера и условия доступа соответствуют текущей версии сервиса.',
      'Платежи безопасно обрабатываются через Creem; полные реквизиты банковских карт не хранятся на наших серверах.',
    ],
    contactTitle: 'Контакты и поддержка',
    contactBody:
      'По вопросам работы сервиса, оплаты или удаления данных пишите на hello@translatepdfonline.com. Обычно мы отвечаем в течение 24–48 часов в рабочие дни.',
    linksTitle: 'Полезные разделы',
    links: [
      { href: '/security', label: 'Безопасность и данные' },
      { href: '/ocrtranslator', label: 'Переводчик PDF' },
      { href: '/merge-pdf', label: 'Объединить PDF (локально)' },
      { href: '/docs', label: 'Документация' },
      { href: '/pricing', label: 'Тарифы и кредиты' },
    ],
  },
};

export function generateStaticParams() {
  return trustEntityLocales.map((locale) => ({ locale }));
}

export async function generateMetadata(input: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await input.params;
  if (!isTrustLocale(locale)) return {};
  const copy = COPY[locale];
  return getMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    canonicalUrl: '/about',
    indexLocales: trustEntityLocales,
    hreflangLocales: trustEntityLocales,
  })(input);
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isTrustLocale(locale)) notFound();
  setRequestLocale(locale);

  const copy = COPY[locale];
  const homeUrl =
    locale === 'en' ? canonicalSiteOrigin : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/about`;

  const aboutPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    mainEntity: { '@id': ORGANIZATION_ID },
  };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: copy.eyebrow, url: pageUrl },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLdStringify(aboutPageJsonLd),
        }}
      />
      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
            {copy.h1}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            {copy.lead}
          </p>

          <section className="mt-10 rounded-xl border border-border bg-card p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.missionTitle}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-7 sm:text-base">
              {copy.missionBody}
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.modelTitle}
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {copy.models.map((item) => (
                <div
                  key={item.title}
                  className="border-border bg-card rounded-xl border p-6"
                >
                  <h3 className="text-foreground text-base font-semibold">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-6">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-border bg-card mt-10 rounded-xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.principlesTitle}
            </h2>
            <ul className="text-muted-foreground mt-4 list-disc space-y-2.5 pl-5 text-sm leading-6 sm:text-base">
              {copy.principles.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>

          <section className="border-border bg-card mt-10 rounded-xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.contactTitle}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-7 sm:text-base">
              {copy.contactBody}
            </p>
            <div className="mt-4">
              <a
                href="mailto:hello@translatepdfonline.com"
                className="text-primary text-sm font-medium underline underline-offset-4"
              >
                hello@translatepdfonline.com
              </a>
            </div>
          </section>

          <section className="mt-10 border-t pt-8">
            <h2 className="text-foreground text-lg font-semibold">
              {copy.linksTitle}
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {copy.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-border bg-card hover:bg-accent/50 text-foreground rounded-xl border px-4 py-2 text-sm font-medium transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
