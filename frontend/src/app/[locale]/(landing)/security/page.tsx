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
    matrixTitle: string;
    headers: [string, string, string];
    rows: [string, string, string][];
    retentionTitle: string;
    retentionPoints: string[];
    providersTitle: string;
    providersBody: string;
    limitsTitle: string;
    limitsBody: string;
    policyLinks: { href: string; label: string }[];
  }
> = {
  en: {
    metaTitle: 'Security & Data Handling — TranslatePDFOnline',
    metaDescription:
      'How TranslatePDFOnline handles files across browser-local PDF utilities and cloud OCR/translation workflows, including HTTPS transport, account isolation, and ~7-day scheduled deletion.',
    eyebrow: 'Security & Data Handling',
    h1: 'How Your Documents Are Processed, Isolated, and Deleted',
    lead: 'We separate browser-local PDF utilities from account-based cloud OCR and translation workflows so you can verify exactly where a file travels before uploading.',
    matrixTitle: 'Browser-Local vs. Cloud Processing Comparison',
    headers: ['Dimension', 'Browser-Local PDF Tools', 'Cloud OCR, Translation & Compare'],
    rows: [
      ['Tools covered', 'Merge, Compress, Split, Organize PDF', 'OCR Translator, PDF/Image converters, Document Comparison, REST API'],
      ['File upload to server', 'None — processed inside your browser tab', 'Uploaded over HTTPS to Cloudflare R2 via presigned URL'],
      ['Account & sign-in', 'Not required', 'Required before upload and processing'],
      ['Access control', 'Stays strictly on your local device', 'Scoped to the authenticated account; no public share links'],
      ['Retention & deletion', 'Nothing stored on our servers', 'Scheduled automatic deletion after ~7 days; manual deletion supported'],
    ],
    retentionTitle: 'Encryption, Isolation & Deletion Controls',
    retentionPoints: [
      'All network transfers between your browser, API routes, and cloud storage use HTTPS/TLS.',
      'Cloud translation, conversion, and document comparison tasks are isolated by authenticated user ID.',
      'You can remove historical tasks from your account interface, and stored objects in Cloudflare R2 are normally scheduled for deletion after approximately 7 days (subject to our Privacy Policy and legal exceptions).',
      'Payment checkout and subscription billing are handled by Creem; we do not store full payment card numbers on our servers.',
    ],
    providersTitle: 'Infrastructure & Subprocessors',
    providersBody:
      'Cloud workflows rely on Cloudflare (Workers, Queues, R2 object storage), PostgreSQL database hosting, OCR and AI translation APIs for text recognition and translation, and Creem for payment processing. Browser-local PDF tools do not transmit document bytes to these services.',
    limitsTitle: 'Transparency Note',
    limitsBody:
      'We publish factual operational practices rather than claiming unverified third-party certifications. For regulated, classified, or legally sensitive files, review your organization’s internal compliance rules—or use the browser-local utilities when only structural PDF edits are needed.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Privacy Policy' },
      { href: '/terms-of-service', label: 'Terms of Service' },
      { href: '/about', label: 'About TranslatePDFOnline' },
      { href: '/docs', label: 'Documentation Hub' },
    ],
  },
  zh: {
    metaTitle: '安全与数据处理说明 — TranslatePDFOnline',
    metaDescription:
      '详细说明 TranslatePDFOnline 浏览器本地 PDF 工具与云端 OCR/翻译服务的文件流向、HTTPS 加密传输、账号隔离与约 7 天自动清理机制。',
    eyebrow: '安全与数据处理',
    h1: '文件在哪里处理、如何隔离以及何时删除',
    lead: '我们在架构上严格区分浏览器本地 PDF 工具与账号型云端 OCR/翻译服务，让你在上传文件之前就能清楚核实数据边界。',
    matrixTitle: '浏览器本地处理 vs. 云端处理对比',
    headers: ['维度', '浏览器本地 PDF 工具', '云端 OCR、翻译与文档对比'],
    rows: [
      ['涵盖工具', '合并、压缩、拆分、页面整理', 'OCR 翻译、PDF/图片格式转换、合同文档对比、REST API'],
      ['是否上传服务器', '不上传——在当前浏览器标签页内完成', '通过 HTTPS 预签名直传至 Cloudflare R2 存储'],
      ['登录要求', '无需登录账号，不消耗积分', '上传和处理前需登录账号'],
      ['访问隔离', '文件始终留在本地设备', '严格按登录账号 ID 隔离，不生成公开分享链接'],
      ['保留与删除', '本站服务器不留存任何文件', '通常按约 7 天自动计划删除；支持在历史记录中主动删除'],
    ],
    retentionTitle: '传输加密、权限隔离与删除控制',
    retentionPoints: [
      '浏览器、API 路由与云端存储之间全程采用 HTTPS/TLS 加密传输。',
      '云端翻译、格式转换与文档对比任务均按登录账号隔离，仅本人可访问或下载。',
      '可在历史面板随时手动删除任务；Cloudflare R2 对象存储中的上传文件与输出文件通常按约 7 天自动清理（受公开隐私政策与法律例外约束）。',
      '付费与订阅由支付服务商 Creem 处理，本站服务器不存储完整支付卡号。',
    ],
    providersTitle: '基础设施与服务商说明',
    providersBody:
      '云端任务依赖 Cloudflare（Workers、Queues、R2 对象存储）、PostgreSQL 数据库、OCR 与 AI 翻译接口及 Creem 支付服务。浏览器本地 PDF 工具不会向上述云端服务传输文档内容。',
    limitsTitle: '透明边界声明',
    limitsBody:
      '我们如实公开当前运行机制，不宣称未经核验的企业安全认证。如涉及高度敏感、涉密或受行业合规监管的文件，请结合所在机构的安全规范评估，或仅使用不上传文件的浏览器本地工具。',
    policyLinks: [
      { href: '/privacy-policy', label: '隐私政策' },
      { href: '/terms-of-service', label: '服务条款' },
      { href: '/about', label: '关于我们' },
      { href: '/docs', label: '使用文档中心' },
    ],
  },
  es: {
    metaTitle: 'Seguridad y tratamiento de datos — TranslatePDFOnline',
    metaDescription:
      'Cómo procesa, aísla y elimina TranslatePDFOnline tus documentos en herramientas PDF locales y flujos OCR en la nube (HTTPS y borrado automático en ~7 días).',
    eyebrow: 'Seguridad y datos',
    h1: 'Dónde se procesan tus documentos, cómo se aíslan y cuándo se eliminan',
    lead: 'Separamos las herramientas PDF locales en tu navegador de los servicios OCR y traducción en la nube para que sepas exactamente cómo viaja cada archivo antes de subirlo.',
    matrixTitle: 'Comparativa: procesamiento local vs. en la nube',
    headers: ['Aspecto', 'Herramientas PDF locales', 'Traducción, OCR y comparación en la nube'],
    rows: [
      ['Herramientas', 'Unir, comprimir, dividir y organizar PDF', 'Traductor PDF, conversores, comparación de documentos y API REST'],
      ['Subida al servidor', 'Ninguna: se procesa en tu pestaña del navegador', 'Subida cifrada por HTTPS a Cloudflare R2'],
      ['Cuenta e inicio de sesión', 'No requerido, sin créditos', 'Requerido antes de subir y procesar'],
      ['Control de acceso', 'El archivo permanece en tu dispositivo', 'Aislado por cuenta; sin enlaces públicos'],
      ['Retención y borrado', 'Nada se guarda en nuestros servidores', 'Borrado automático tras ~7 días o eliminación manual'],
    ],
    retentionTitle: 'Cifrado, aislamiento y control de eliminación',
    retentionPoints: [
      'Todas las transferencias entre navegador, API y almacenamiento usan cifrado HTTPS/TLS.',
      'Las tareas de traducción, conversión y comparación quedan aisladas por usuario autenticado.',
      'Puedes borrar tareas del historial en cualquier momento; los archivos en Cloudflare R2 se programan para borrado automático tras unos 7 días.',
      'Los pagos y suscripciones se gestionan mediante Creem; nunca almacenamos números completos de tarjeta.',
    ],
    providersTitle: 'Infraestructura y proveedores',
    providersBody:
      'Los flujos en la nube utilizan Cloudflare (Workers, Queues, R2), PostgreSQL, APIs de traducción documental y OCR de Baidu AI Cloud, y Creem para pagos. Las herramientas locales no envían archivos a estos servicios.',
    limitsTitle: 'Nota de transparencia',
    limitsBody:
      'Publicamos prácticas operativas reales sin atribuirnos certificaciones no verificadas. Para documentos altamente confidenciales o regulados, revisa las políticas internas de tu organización o utiliza solo las herramientas locales.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Política de privacidad' },
      { href: '/terms-of-service', label: 'Términos de servicio' },
      { href: '/about', label: 'Sobre nosotros' },
      { href: '/docs', label: 'Documentación' },
    ],
  },
  fr: {
    metaTitle: 'Sécurité et gestion des données — TranslatePDFOnline',
    metaDescription:
      'Comment TranslatePDFOnline traite, isole et supprime vos fichiers entre outils PDF locaux dans le navigateur et services cloud OCR (HTTPS et suppression après ~7 jours).',
    eyebrow: 'Sécurité et données',
    h1: 'Où vos documents sont traités, comment ils sont isolés et supprimés',
    lead: 'Nous séparons clairement les outils PDF locaux dans le navigateur des services cloud OCR et traduction afin que vous sachiez précisément où circule chaque fichier.',
    matrixTitle: 'Comparaison : traitement local vs cloud',
    headers: ['Critère', 'Outils PDF locaux', 'Traduction, OCR et comparaison cloud'],
    rows: [
      ['Outils concernés', 'Fusionner, compresser, diviser, organiser PDF', 'Traducteur PDF, convertisseurs, comparaison et API REST'],
      ['Envoi vers le serveur', 'Aucun — exécuté localement dans le navigateur', 'Transfert HTTPS vers le stockage Cloudflare R2'],
      ['Compte requis', 'Non requis, sans crédits', 'Connexion requise avant l’import et le traitement'],
      ['Contrôle d’accès', 'Reste sur votre appareil', 'Cloisonné par compte ; aucun lien public'],
      ['Conservation et suppression', 'Rien n’est stocké sur nos serveurs', 'Suppression automatique après ~7 jours ou suppression manuelle'],
    ],
    retentionTitle: 'Chiffrement, isolement et suppression',
    retentionPoints: [
      'Tous les échanges entre le navigateur, les API et le stockage utilisent HTTPS/TLS.',
      'Chaque tâche cloud est isolée par identifiant de compte authentifié.',
      'Vous pouvez supprimer vos tâches depuis l’historique à tout moment ; les objets Cloudflare R2 sont programmés pour une suppression automatique après environ 7 jours.',
      'Les paiements sont gérés par Creem ; aucun numéro de carte complet n’est conservé sur nos serveurs.',
    ],
    providersTitle: 'Infrastructure et sous-traitants',
    providersBody:
      'Les flux cloud s’appuient sur Cloudflare (Workers, Queues, R2), PostgreSQL, les API de traduction documentaire et OCR Baidu AI Cloud, et Creem pour les paiements. Les outils locaux ne transmettent aucun fichier à ces services.',
    limitsTitle: 'Note de transparence',
    limitsBody:
      'Nous décrivons nos pratiques opérationnelles réelles sans revendiquer de certification non vérifiée. Pour des documents soumis à des exigences réglementaires strictes, vérifiez vos règles internes ou privilégiez les outils locaux.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Politique de confidentialité' },
      { href: '/terms-of-service', label: 'Conditions d’utilisation' },
      { href: '/about', label: 'À propos' },
      { href: '/docs', label: 'Documentation' },
    ],
  },
  it: {
    metaTitle: 'Sicurezza e gestione dei dati — TranslatePDFOnline',
    metaDescription:
      'Come TranslatePDFOnline elabora, isola ed elimina i file tra strumenti PDF locali nel browser e servizi cloud OCR (HTTPS e cancellazione automatica dopo ~7 giorni).',
    eyebrow: 'Sicurezza e dati',
    h1: 'Come vengono elaborati, isolati ed eliminati i tuoi documenti',
    lead: 'Separiamo gli strumenti PDF locali nel browser dai flussi OCR e traduzione in cloud così puoi verificare esattamente dove viaggiano i file prima di caricarli.',
    matrixTitle: 'Confronto: elaborazione locale vs cloud',
    headers: ['Aspetto', 'Strumenti PDF locali', 'Traduzione, OCR e confronto in cloud'],
    rows: [
      ['Strumenti inclusi', 'Unisci, comprimi, dividi, organizza PDF', 'Traduttore PDF, convertitori, confronto documenti, API REST'],
      ['Invio al server', 'Nessuno: eseguito nella scheda del browser', 'Caricamento HTTPS verso Cloudflare R2'],
      ['Account richiesto', 'Non richiesto, gratuito', 'Richiesto prima del caricamento'],
      ['Controllo accessi', 'Resta sul dispositivo locale', 'Isolato per account autenticato; nessun link pubblico'],
      ['Conservazione', 'Nessun file salvato sui nostri server', 'Eliminazione automatica dopo ~7 giorni o rimozione manuale'],
    ],
    retentionTitle: 'Crittografia, isolamento e cancellazione',
    retentionPoints: [
      'Tutti i trasferimenti tra browser, API e storage utilizzano HTTPS/TLS.',
      'Le attività cloud di traduzione, conversione e confronto sono isolate per singolo account.',
      'Puoi eliminare manualmente la cronologia in qualsiasi momento; i file su Cloudflare R2 sono programmati per l’eliminazione automatica dopo circa 7 giorni.',
      'I pagamenti sono gestiti da Creem; non archiviamo numeri completi di carte di credito.',
    ],
    providersTitle: 'Infrastruttura e fornitori',
    providersBody:
      'I servizi cloud utilizzano Cloudflare (Workers, Queues, R2), PostgreSQL, API di traduzione documentale e OCR Baidu AI Cloud, e Creem per i pagamenti. Gli strumenti locali non inviano file a tali servizi.',
    limitsTitle: 'Nota di trasparenza',
    limitsBody:
      'Pubblichiamo pratiche operative verificabili senza vantare certificazioni non comprovate. Per file regolamentati o sensibili verifica le policy interne o utilizza solo gli strumenti locali.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Informativa sulla privacy' },
      { href: '/terms-of-service', label: 'Termini di servizio' },
      { href: '/about', label: 'Chi siamo' },
      { href: '/docs', label: 'Documentazione' },
    ],
  },
  el: {
    metaTitle: 'Ασφάλεια & διαχείριση δεδομένων — TranslatePDFOnline',
    metaDescription:
      'Πώς το TranslatePDFOnline επεξεργάζεται, απομονώνει και διαγράφει τα αρχεία σας σε τοπικά εργαλεία PDF και cloud OCR (HTTPS και αυτόματη διαγραφή ~7 ημερών).',
    eyebrow: 'Ασφάλεια & δεδομένα',
    h1: 'Πώς επεξεργάζονται, απομονώνονται και διαγράφονται τα έγγραφά σας',
    lead: 'Διαχωρίζουμε τα τοπικά εργαλεία PDF στον περιηγητή από τις υπηρεσίες cloud OCR και μετάφρασης, ώστε να γνωρίζετε πού πηγαίνει κάθε αρχείο πριν τη μεταφόρτωση.',
    matrixTitle: 'Σύγκριση: τοπική επεξεργασία vs cloud',
    headers: ['Κριτήριο', 'Τοπικά εργαλεία PDF', 'Cloud μετάφραση, OCR & σύγκριση'],
    rows: [
      ['Εργαλεία', 'Συγχώνευση, συμπίεση, διαχωρισμός, οργάνωση PDF', 'Μεταφραστής PDF, μετατροπείς, σύγκριση εγγράφων, REST API'],
      ['Μεταφόρτωση σε server', 'Καμία — εκτελείται τοπικά στον περιηγητή', 'Αποστολή μέσω HTTPS σε Cloudflare R2'],
      ['Λογαριασμός', 'Δεν απαιτείται, χωρίς πιστώσεις', 'Απαιτείται σύνδεση πριν την επεξεργασία'],
      ['Έλεγχος πρόσβασης', 'Παραμένει στη συσκευή σας', 'Απομονωμένο ανά λογαριασμό· χωρίς δημόσιους συνδέσμους'],
      ['Διατήρηση & διαγραφή', 'Τίποτα δεν αποθηκεύεται στους servers μας', 'Αυτόματη διαγραφή περίπου στις 7 ημέρες ή χειροκίνητη διαγραφή'],
    ],
    retentionTitle: 'Κρυπτογράφηση, απομόνωση & έλεγχος διαγραφής',
    retentionPoints: [
      'Όλες οι μεταφορές δεδομένων χρησιμοποιούν κρυπτογράφηση HTTPS/TLS.',
      'Οι εργασίες cloud απομονώνονται ανά συνδεδεμένο χρήστη.',
      'Μπορείτε να διαγράψετε το ιστορικό εργασιών ανά πάσα στιγμή· τα αρχεία στο Cloudflare R2 προγραμματίζονται για αυτόματη διαγραφή μετά από περίπου 7 ημέρες.',
      'Οι πληρωμές διεκπεραιώνονται μέσω Creem χωρίς αποθήκευση πλήρων αριθμών κάρτας.',
    ],
    providersTitle: 'Υποδομή & πάροχοι',
    providersBody:
      'Οι cloud υπηρεσίες βασίζονται σε Cloudflare (Workers, Queues, R2), PostgreSQL, Baidu AI Cloud για μετάφραση εγγράφων/OCR και Creem για πληρωμές. Τα τοπικά εργαλεία δεν μεταδίδουν δεδομένα αρχείων.',
    limitsTitle: 'Σημείωση διαφάνειας',
    limitsBody:
      'Δημοσιεύουμε πραγματικές λειτουργικές πρακτικές χωρίς ατεκμηρίωτους ισχυρισμούς πιστοποίησης. Για ιδιαίτερα ευαίσθητα έγγραφα συμβουλευτείτε την πολιτική του οργανισμού σας ή χρησιμοποιήστε μόνο τα τοπικά εργαλεία.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Πολιτική απορρήτου' },
      { href: '/terms-of-service', label: 'Όροι χρήσης' },
      { href: '/about', label: 'Σχετικά με εμάς' },
      { href: '/docs', label: 'Τεκμηρίωση' },
    ],
  },
  ja: {
    metaTitle: 'セキュリティとデータ管理 — TranslatePDFOnline',
    metaDescription:
      'ブラウザ内ローカル PDF ツールとクラウド OCR 翻訳におけるデータ経路、HTTPS 暗号化、アカウント隔離、約 7 日間の自動削除ポリシーをご案内します。',
    eyebrow: 'セキュリティとデータ管理',
    h1: 'ファイルの処理場所・隔離・削除の仕組み',
    lead: 'ブラウザ内で完結するローカル PDF ツールとアカウント制クラウド OCR・翻訳を明確に分離し、アップロード前にデータの流れを確認できるようにしています。',
    matrixTitle: 'ブラウザ内ローカル処理 vs クラウド処理の比較',
    headers: ['項目', 'ローカル PDF ツール', 'クラウド OCR・翻訳・文書比較'],
    rows: [
      ['対象ツール', '結合・圧縮・分割・ページ整理', 'PDF 翻訳、各種形式変換、文書比較、REST API'],
      ['サーバー送信', 'なし（ブラウザタブ内で処理）', 'HTTPS 経由で Cloudflare R2 へ暗号化送信'],
      ['ログイン要否', '不要・無料', 'アップロードと実行にログインが必要'],
      ['アクセス制御', '端末内のみに保持', 'ログイン中のアカウントごとに隔離（公開リンクなし）'],
      ['保持と削除', '当社サーバーに保存されません', '約 7 日で自動削除（履歴からいつでも手動削除可能）'],
    ],
    retentionTitle: '暗号化・アカウント隔離・削除管理',
    retentionPoints: [
      'ブラウザ・API・ストレージ間の通信はすべて HTTPS/TLS で暗号化されます。',
      'クラウド上の翻訳・変換・比較タスクはユーザー ID ごとに厳格に隔離されます。',
      '履歴パネルからいつでも手動削除でき、Cloudflare R2 上のファイルは約 7 日後に自動削除されるようスケジュールされます。',
      '決済は Creem で処理され、クレジットカード番号の全文は当社サーバーに保存しません。',
    ],
    providersTitle: 'インフラと外部サービス',
    providersBody:
      'クラウド処理では Cloudflare（Workers / Queues / R2）、PostgreSQL、Baidu AI Cloud の文書翻訳・OCR API、決済処理に Creem を利用します。ローカル PDF ツールはこれらのクラウドへファイル内容を送信しません。',
    limitsTitle: '透明性に関する注記',
    limitsBody:
      '未検証の認証を掲げるのではなく、実際の運用仕様をそのまま公開しています。機密性の高い文書を扱う場合は所属組織の規程をご確認のうえ、構造編集のみであればローカルツールをご利用ください。',
    policyLinks: [
      { href: '/privacy-policy', label: 'プライバシーポリシー' },
      { href: '/terms-of-service', label: '利用規約' },
      { href: '/about', label: '運営・製品方針' },
      { href: '/docs', label: 'ドキュメント' },
    ],
  },
  ko: {
    metaTitle: '보안 및 데이터 처리 — TranslatePDFOnline',
    metaDescription:
      '브라우저 로컬 PDF 도구와 클라우드 OCR·번역 서비스의 파일 이동 경로, HTTPS 암호화, 계정 격리 및 약 7일 자동 삭제 정책을 안내합니다.',
    eyebrow: '보안 및 데이터 처리',
    h1: '문서의 처리 위치, 계정 격리 및 자동 삭제 기준',
    lead: '브라우저 로컬 PDF 도구와 계정 기반 클라우드 OCR·번역을 명확히 구분하여 파일 업로드 전에 데이터 처리 범위를 직접 확인할 수 있습니다.',
    matrixTitle: '브라우저 로컬 처리 vs 클라우드 처리 비교',
    headers: ['항목', '브라우저 로컬 PDF 도구', '클라우드 OCR·번역·문서 비교'],
    rows: [
      ['포함 도구', 'PDF 합치기, 압축, 분할, 페이지 정리', 'PDF 번역, 형식 변환, 문서 비교, REST API'],
      ['서버 업로드', '없음 — 현재 브라우저 탭에서 처리', 'HTTPS로 Cloudflare R2 스토리지에 암호화 업로드'],
      ['로그인 여부', '로그인·크레딧 불필요', '업로드 및 실행 전 로그인 필요'],
      ['접근 제어', '사용자 기기에만 유지', '로그인 계정별 격리(공개 공유 링크 미생성)'],
      ['보관 및 삭제', '서버에 파일이 저장되지 않음', '약 7일 후 자동 삭제, 기록에서 언제든 수동 삭제 가능'],
    ],
    retentionTitle: '전송 암호화, 격리 및 삭제 제어',
    retentionPoints: [
      '브라우저, API 및 클라우드 스토리지 간 모든 통신은 HTTPS/TLS로 암호화됩니다.',
      '클라우드 번역·변환·비교 작업은 인증된 계정 ID 단위로 격리됩니다.',
      '작업 기록에서 언제든 수동 삭제할 수 있으며 Cloudflare R2의 원본·결과 파일은 약 7일 후 자동 삭제되도록 예약됩니다.',
      '결제 및 구독은 Creem을 통해 처리되며 전체 카드 번호를 당사 서버에 저장하지 않습니다.',
    ],
    providersTitle: '인프라 및 외부 처리 서비스',
    providersBody:
      '클라우드 워크플로는 Cloudflare(Workers, Queues, R2), PostgreSQL, Baidu AI Cloud 문서 번역·OCR API, 결제용 Creem을 사용합니다. 브라우저 로컬 도구는 파일을 외부 서버로 전송하지 않습니다.',
    limitsTitle: '투명성 안내',
    limitsBody:
      '검증되지 않은 인증 문구 대신 실제 운영 방식을 사실대로 공개합니다. 규제 대상이거나 기밀 등급이 높은 문서는 사내 보안 규정을 확인하거나 로컬 전용 도구만 이용해 주세요.',
    policyLinks: [
      { href: '/privacy-policy', label: '개인정보 처리방침' },
      { href: '/terms-of-service', label: '이용약관' },
      { href: '/about', label: '서비스 소개' },
      { href: '/docs', label: '사용 문서' },
    ],
  },
  de: {
    metaTitle: 'Sicherheit & Datenverarbeitung — TranslatePDFOnline',
    metaDescription:
      'Wie TranslatePDFOnline Dateien in lokalen Browser-Tools und Cloud-OCR-Workflows verarbeitet, isoliert und nach ca. 7 Tagen automatisch löscht.',
    eyebrow: 'Sicherheit & Daten',
    h1: 'Wie Ihre Dokumente verarbeitet, isoliert und gelöscht werden',
    lead: 'Wir trennen lokale Browser-PDF-Tools strikt von kontobasierten Cloud-OCR- und Übersetzungsdiensten, damit Sie vor dem Hochladen genau wissen, wo Ihre Daten bleiben.',
    matrixTitle: 'Vergleich: Lokale Browser-Verarbeitung vs. Cloud',
    headers: ['Kriterium', 'Lokale PDF-Tools', 'Cloud-OCR, Übersetzung & Vergleich'],
    rows: [
      ['Enthaltene Tools', 'Zusammenfügen, Komprimieren, Teilen, Organisieren', 'PDF-Übersetzer, Konverter, Dokumentenvergleich, REST API'],
      ['Server-Upload', 'Keiner – Verarbeitung direkt im Browser-Tab', 'Verschlüsselter HTTPS-Upload in Cloudflare R2'],
      ['Konto & Anmeldung', 'Nicht erforderlich, ohne Credits', 'Vor dem Upload und Start erforderlich'],
      ['Zugriffsschutz', 'Dateien bleiben auf Ihrem Gerät', 'Strikt pro Benutzerkonto isoliert; keine öffentlichen Links'],
      ['Aufbewahrung & Löschung', 'Keine Speicherung auf unseren Servern', 'Automatische Löschung nach ca. 7 Tagen; manuell jederzeit löschbar'],
    ],
    retentionTitle: 'Verschlüsselung, Isolation & Löschkontrolle',
    retentionPoints: [
      'Sämtliche Übertragungen zwischen Browser, API und Speicher erfolgen über HTTPS/TLS.',
      'Cloud-Aufträge sind strikt an das angemeldete Benutzerkonto gebunden.',
      'Sie können Aufgaben im Verlauf jederzeit manuell löschen; Dateien in Cloudflare R2 sind für die automatische Löschung nach etwa 7 Tagen vorgesehen.',
      'Zahlungen und Abonnements werden über Creem abgewickelt; wir speichern keine vollständigen Kartendaten.',
    ],
    providersTitle: 'Infrastruktur & Dienstleister',
    providersBody:
      'Cloud-Funktionen nutzen Cloudflare (Workers, Queues, R2), PostgreSQL, Dokumentübersetzungs- und OCR-APIs von Baidu AI Cloud sowie Creem für Zahlungen. Lokale Browser-Tools senden keine Dateiinhalte an diese Dienste.',
    limitsTitle: 'Hinweis zur Transparenz',
    limitsBody:
      'Wir dokumentieren reale Betriebsabläufe statt unbestätigter Zertifizierungen. Prüfen Sie bei regulierten oder vertraulichen Unterlagen bitte Ihre internen Richtlinien oder nutzen Sie ausschließlich die lokalen Tools.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Datenschutzerklärung' },
      { href: '/terms-of-service', label: 'Nutzungsbedingungen' },
      { href: '/about', label: 'Über uns' },
      { href: '/docs', label: 'Dokumentation' },
    ],
  },
  ru: {
    metaTitle: 'Безопасность и обработка данных — TranslatePDFOnline',
    metaDescription:
      'Как TranslatePDFOnline обрабатывает, изолирует и удаляет документы в локальных браузерных инструментах и облачных OCR-сервисах (HTTPS и автоудаление через ~7 дней).',
    eyebrow: 'Безопасность и данные',
    h1: 'Где обрабатываются документы, как они изолируются и когда удаляются',
    lead: 'Мы разделяем локальные PDF-инструменты в браузере и облачные OCR-сервисы, чтобы вы заранее понимали путь каждого файла до его загрузки.',
    matrixTitle: 'Сравнение: локальная обработка vs облако',
    headers: ['Параметр', 'Локальные PDF-инструменты', 'Облачный OCR, перевод и сравнение'],
    rows: [
      ['Инструменты', 'Объединить, сжать, разделить, организовать PDF', 'Переводчик PDF, конвертеры, сравнение документов, REST API'],
      ['Загрузка на сервер', 'Нет — обработка выполняется во вкладке браузера', 'Передача по HTTPS в хранилище Cloudflare R2'],
      ['Аккаунт и вход', 'Не требуются, без кредитов', 'Требуется вход перед загрузкой и запуском'],
      ['Контроль доступа', 'Файлы остаются на вашем устройстве', 'Изоляция по аккаунту; без публичных ссылок'],
      ['Хранение и удаление', 'На серверах ничего не сохраняется', 'Автоудаление примерно через 7 дней или вручную в любой момент'],
    ],
    retentionTitle: 'Шифрование, изоляция и управление удалением',
    retentionPoints: [
      'Вся передача данных между браузером, API и хранилищем защищена HTTPS/TLS.',
      'Облачные задачи перевода, конвертации и сравнения привязаны к учётной записи пользователя.',
      'Вы можете удалить задачи из истории вручную; файлы в Cloudflare R2 автоматически удаляются примерно через 7 дней.',
      'Оплата и подписки обрабатываются через Creem; полные данные карт не хранятся на наших серверах.',
    ],
    providersTitle: 'Инфраструктура и провайдеры',
    providersBody:
      'Облачные функции используют Cloudflare (Workers, Queues, R2), PostgreSQL, API перевода и OCR Baidu AI Cloud и платёжную систему Creem. Локальные инструменты не передают файлы в облако.',
    limitsTitle: 'Принцип прозрачности',
    limitsBody:
      'Мы публикуем фактические технические процессы без неподтверждённых сертификатов. Для документов с жёсткими требованиями комплаенса сверьтесь с внутренними правилами компании или используйте только локальные инструменты.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Политика конфиденциальности' },
      { href: '/terms-of-service', label: 'Условия использования' },
      { href: '/about', label: 'О сервисе' },
      { href: '/docs', label: 'Документация' },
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
    canonicalUrl: '/security',
    indexLocales: trustEntityLocales,
    hreflangLocales: trustEntityLocales,
  })(input);
}

export default async function SecurityPage({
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
  const pageUrl = `${homeUrl}/security`;

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    publisher: { '@id': ORGANIZATION_ID },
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
          __html: safeJsonLdStringify(webPageJsonLd),
        }}
      />
      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {copy.h1}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            {copy.lead}
          </p>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-foreground">
              {copy.matrixTitle}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-border bg-muted/50 border-b">
                  <tr>
                    {copy.headers.map((h) => (
                      <th
                        key={h}
                        className="text-foreground px-4 py-3 font-semibold"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {copy.rows.map(([dim, localVal, cloudVal]) => (
                    <tr key={dim}>
                      <td className="text-foreground px-4 py-3 font-medium">
                        {dim}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {localVal}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {cloudVal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border-border bg-card mt-10 rounded-xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.retentionTitle}
            </h2>
            <ul className="text-muted-foreground mt-4 list-disc space-y-2.5 pl-5 text-sm leading-6 sm:text-base">
              {copy.retentionPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="border-border bg-card rounded-xl border p-6">
              <h2 className="text-foreground text-lg font-semibold">
                {copy.providersTitle}
              </h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {copy.providersBody}
              </p>
            </div>
            <div className="border-border bg-card rounded-xl border p-6">
              <h2 className="text-foreground text-lg font-semibold">
                {copy.limitsTitle}
              </h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {copy.limitsBody}
              </p>
            </div>
          </section>

          <section className="mt-10 border-t pt-8">
            <div className="flex flex-wrap gap-3">
              {copy.policyLinks.map((link) => (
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
