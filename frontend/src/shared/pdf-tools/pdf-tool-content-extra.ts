import type { PdfToolContent } from './pdf-tool-content';

export type ExtraPdfToolLocale =
  | 'es'
  | 'fr'
  | 'it'
  | 'el'
  | 'ja'
  | 'ko'
  | 'de'
  | 'ru';

export const MERGE_EXTRA_LOCALES: Record<ExtraPdfToolLocale, PdfToolContent> = {
  es: {
    metadata: {
      title: 'Unir PDF online — Privado, local y sin subir archivos',
      description:
        'Combina hasta 20 archivos PDF en el orden que elijas. Los archivos permanecen en tu navegador sin subirse al servidor.',
      keywords:
        'unir PDF, combinar archivos PDF, juntar PDF online, fusionar PDF privado',
    },
    eyebrow: 'Herramienta PDF local en el navegador',
    title: 'Une archivos PDF en el orden que elijas',
    description:
      'Añade dos o más PDF, ordénalos y descarga un solo documento combinado. Todo se ejecuta localmente en tu navegador, sin subir archivos al servidor.',
    privacyNote:
      'Tus archivos seleccionados permanecen en este dispositivo mientras la página está abierta.',
    tool: {
      dropTitle: 'Suelta archivos PDF aquí',
      dropDescription: 'Elige entre 2 y 20 PDF, hasta 100 MB en total.',
      chooseFiles: 'Elegir archivos PDF',
      addFiles: 'Añadir más PDF',
      remove: 'Quitar',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      clear: 'Limpiar lista',
      action: 'Unir PDF',
      working: 'Combinando páginas…',
      resultTitle: 'Tu PDF combinado está listo',
      download: 'Descargar PDF unido',
      tryAgain: 'Unir otro lote',
      files: 'archivos',
      pages: 'páginas',
      originalSize: 'Tamaño original',
      outputSize: 'Tamaño combinado',
      saved: 'menor',
      noReduction: 'El tamaño puede variar al reconstruir el PDF.',
      progress: 'Procesando',
      modeLabel: 'Modo',
      errors: {
        NOT_PDF: 'Selecciona únicamente archivos PDF.',
        BAD_SIGNATURE: 'Uno de los archivos no parece ser un PDF válido.',
        TOO_MANY_FILES: 'Puedes unir hasta 20 archivos a la vez.',
        TOO_LARGE: 'El tamaño total combinado debe ser de 100 MB o menos.',
        MERGE_REQUIRES_TWO_FILES: 'Añade al menos dos archivos PDF.',
        PDF_HAS_NO_PAGES: 'Uno de los PDF seleccionados no tiene páginas.',
        DEFAULT:
          'No se pudo leer uno de estos PDF. No se admiten archivos cifrados o dañados.',
      },
    },
    stepsTitle: 'Cómo combinar archivos PDF',
    steps: [
      { title: 'Añade archivos', description: 'Selecciona al menos dos documentos PDF.' },
      { title: 'Define el orden', description: 'Sube o baja archivos antes de unirlos.' },
      { title: 'Descarga el resultado', description: 'Genera y guarda el PDF combinado localmente.' },
    ],
    limitsTitle: 'Límites de esta herramienta',
    limits: [
      'Entre 2 y 20 archivos PDF y un máximo de 100 MB en total por lote.',
      'Las páginas se copian en el orden de los archivos conservando su secuencia interna.',
      'No se admiten PDF protegidos con contraseña o dañados.',
      'Marcadores, formularios, adjuntos y firmas digitales pueden perderse al reconstruir.',
    ],
    useCasesTitle: 'Usos habituales al unir PDF',
    useCases: [
      { title: 'Informes y anexos', description: 'Reúne un informe y sus anexos en un único archivo.' },
      { title: 'Facturas y recibos', description: 'Agrupa comprobantes mensuales en un solo documento.' },
      { title: 'Expedientes y solicitudes', description: 'Combina formularios, currículum y certificados en orden.' },
    ],
    detailsTitle: 'Privacidad y salida',
    details: [
      'La unión se ejecuta en tu navegador actual; los archivos no se envían a nuestros servidores.',
      'El navegador reconstruye el árbol de páginas en un nuevo PDF. Revisa formularios y firmas tras descargar.',
    ],
    faqTitle: 'Preguntas sobre unir PDF',
    faq: [
      { question: '¿Se suben mis PDF al servidor?', answer: 'No. Los archivos se leen y combinan directamente en tu navegador.' },
      { question: '¿Cuántos archivos puedo combinar?', answer: 'Hasta 20 archivos PDF con un máximo combinado de 100 MB.' },
      { question: '¿Se conservan las firmas digitales?', answer: 'No. Al reconstruir el documento en un nuevo PDF, las firmas digitales previas dejan de ser válidas.' },
      { question: '¿Puedo reordenar páginas sueltas?', answer: 'Usa nuestra herramienta local «Organizar PDF» para reordenar, rotar o eliminar páginas individuales.' },
    ],
    relatedTitle: 'Sigue trabajando con tu PDF',
    related: [
      { href: '/split-pdf', title: 'Dividir PDF', description: 'Extrae rangos o páginas individuales en un ZIP.' },
      { href: '/organize-pdf', title: 'Organizar PDF', description: 'Reordena, rota, elimina o extrae páginas.' },
      { href: '/compress-pdf', title: 'Comprimir PDF', description: 'Reduce el tamaño con modos de calidad claros.' },
    ],
  },
  fr: {
    metadata: {
      title: 'Fusionner PDF en ligne — Local, privé et sans envoi serveur',
      description:
        'Assemblez jusqu’à 20 fichiers PDF dans l’ordre de votre choix. Vos fichiers restent dans votre navigateur sans envoi serveur.',
      keywords:
        'fusionner PDF, combiner PDF, assembler fichiers PDF, fusion PDF locale',
    },
    eyebrow: 'Outil PDF local dans le navigateur',
    title: 'Fusionnez vos PDF dans l’ordre de votre choix',
    description:
      'Ajoutez deux PDF ou plus, organisez leur ordre et téléchargez un document unique. Le traitement s’effectue localement dans votre navigateur.',
    privacyNote:
      'Vos fichiers sélectionnés restent sur cet appareil pendant toute l’opération.',
    tool: {
      dropTitle: 'Déposez vos fichiers PDF ici',
      dropDescription: 'Choisissez 2 à 20 PDF, jusqu’à 100 Mo au total.',
      chooseFiles: 'Choisir des PDF',
      addFiles: 'Ajouter des PDF',
      remove: 'Retirer',
      moveUp: 'Monter',
      moveDown: 'Descendre',
      clear: 'Vider la liste',
      action: 'Fusionner les PDF',
      working: 'Assemblage des pages…',
      resultTitle: 'Votre PDF fusionné est prêt',
      download: 'Télécharger le PDF fusionné',
      tryAgain: 'Fusionner d’autres fichiers',
      files: 'fichiers',
      pages: 'pages',
      originalSize: 'Taille initiale',
      outputSize: 'Taille fusionnée',
      saved: 'plus léger',
      noReduction: 'La taille peut varier lors de la reconstruction du PDF.',
      progress: 'Traitement',
      modeLabel: 'Mode',
      errors: {
        NOT_PDF: 'Veuillez sélectionner uniquement des fichiers PDF.',
        BAD_SIGNATURE: 'L’un des fichiers ne semble pas être un PDF valide.',
        TOO_MANY_FILES: 'Vous pouvez fusionner jusqu’à 20 fichiers à la fois.',
        TOO_LARGE: 'La taille totale ne doit pas dépasser 100 Mo.',
        MERGE_REQUIRES_TWO_FILES: 'Ajoutez au moins deux fichiers PDF.',
        PDF_HAS_NO_PAGES: 'Un fichier PDF sélectionné ne contient aucune page.',
        DEFAULT:
          'Impossible de lire l’un de ces PDF. Les fichiers protégés ou endommagés ne sont pas pris en charge.',
      },
    },
    stepsTitle: 'Comment fusionner des PDF',
    steps: [
      { title: 'Ajoutez vos fichiers', description: 'Sélectionnez au moins deux documents PDF.' },
      { title: 'Réglez l’ordre', description: 'Déplacez les fichiers vers le haut ou le bas.' },
      { title: 'Téléchargez', description: 'Créez et enregistrez le PDF fusionné localement.' },
    ],
    limitsTitle: 'Ce que prend en charge cet outil',
    limits: [
      'De 2 à 20 fichiers PDF pour un maximum de 100 Mo au total.',
      'Les pages sont copiées dans l’ordre des fichiers tout en conservant leur ordre interne.',
      'Les PDF chiffrés ou corrompus ne peuvent pas être ouverts.',
      'Les signets, formulaires, pièces jointes et signatures numériques peuvent ne pas être conservés.',
    ],
    useCasesTitle: 'Cas d’usage courants',
    useCases: [
      { title: 'Rapports et annexes', description: 'Réunissez un rapport et ses pièces justificatives en un fichier.' },
      { title: 'Factures et reçus', description: 'Regroupez les justificatifs d’un mois dans un seul PDF.' },
      { title: 'Dossiers de candidature', description: 'Assemblez CV, formulaire et certificats dans le bon ordre.' },
    ],
    detailsTitle: 'Confidentialité et résultat',
    details: [
      'La fusion s’exécute localement dans cet onglet du navigateur sans envoi vers nos serveurs.',
      'Le navigateur reconstruit un nouveau PDF. Vérifiez formulaires, liens et signatures après téléchargement.',
    ],
    faqTitle: 'Questions sur la fusion PDF',
    faq: [
      { question: 'Mes PDF sont-ils envoyés en ligne ?', answer: 'Non. Vos fichiers sont traités directement dans votre navigateur.' },
      { question: 'Combien de PDF puis-je assembler ?', answer: 'Jusqu’à 20 fichiers PDF et 100 Mo cumulés.' },
      { question: 'Les signatures numériques sont-elles conservées ?', answer: 'Non, la reconstruction du fichier invalide les signatures existantes.' },
      { question: 'Comment réorganiser des pages précises ?', answer: 'Utilisez l’outil local « Organiser PDF » pour trier, pivoter ou supprimer des pages.' },
    ],
    relatedTitle: 'Continuer avec votre PDF',
    related: [
      { href: '/split-pdf', title: 'Diviser un PDF', description: 'Exportez des plages ou chaque page dans un ZIP.' },
      { href: '/organize-pdf', title: 'Organiser les pages', description: 'Réorganisez, pivotez, supprimez ou extrayez des pages.' },
      { href: '/compress-pdf', title: 'Compresser un PDF', description: 'Réduisez le poids avec des choix de qualité clairs.' },
    ],
  },
  it: {
    metadata: {
      title: 'Unisci PDF online — Locale, privato e senza caricamento',
      description:
        'Combina fino a 20 file PDF nell’ordine che preferisci. I file restano nel tuo browser e non vengono caricati sul server.',
      keywords:
        'unisci PDF, combina file PDF, fondi PDF online, unire PDF privato',
    },
    eyebrow: 'Strumento PDF locale nel browser',
    title: 'Unisci i file PDF nell’ordine che preferisci',
    description:
      'Aggiungi due o più PDF, impostane l’ordine e scarica un unico documento. L’elaborazione avviene localmente nel browser senza inviare file al server.',
    privacyNote:
      'I file selezionati restano su questo dispositivo finché la pagina rimane aperta.',
    tool: {
      dropTitle: 'Trascina qui i file PDF',
      dropDescription: 'Scegli da 2 a 20 PDF, fino a 100 MB in totale.',
      chooseFiles: 'Scegli file PDF',
      addFiles: 'Aggiungi altri PDF',
      remove: 'Rimuovi',
      moveUp: 'Sposta su',
      moveDown: 'Sposta giù',
      clear: 'Svuota elenco',
      action: 'Unisci PDF',
      working: 'Unione delle pagine in corso…',
      resultTitle: 'Il tuo PDF unito è pronto',
      download: 'Scarica PDF unito',
      tryAgain: 'Unisci altri file',
      files: 'file',
      pages: 'pagine',
      originalSize: 'Dimensione iniziale',
      outputSize: 'Dimensione finale',
      saved: 'più leggero',
      noReduction: 'La dimensione può variare durante la ricostruzione del PDF.',
      progress: 'Elaborazione',
      modeLabel: 'Modalità',
      errors: {
        NOT_PDF: 'Seleziona solo file PDF.',
        BAD_SIGNATURE: 'Uno dei file non sembra essere un PDF valido.',
        TOO_MANY_FILES: 'Puoi unire fino a 20 file alla volta.',
        TOO_LARGE: 'La dimensione complessiva non deve superare 100 MB.',
        MERGE_REQUIRES_TWO_FILES: 'Aggiungi almeno due file PDF.',
        PDF_HAS_NO_PAGES: 'Uno dei PDF selezionati non contiene pagine.',
        DEFAULT:
          'Impossibile leggere uno dei PDF. File protetti da password o danneggiati non sono supportati.',
      },
    },
    stepsTitle: 'Come unire file PDF',
    steps: [
      { title: 'Aggiungi i file', description: 'Seleziona almeno due documenti PDF.' },
      { title: 'Imposta l’ordine', description: 'Sposta i file in alto o in basso prima di unire.' },
      { title: 'Scarica', description: 'Crea e salva il PDF combinato localmente.' },
    ],
    limitsTitle: 'Limiti dello strumento',
    limits: [
      'Da 2 a 20 file PDF e massimo 100 MB totali per operazione.',
      'Le pagine vengono copiate seguendo l’ordine dei file.',
      'PDF protetti da password o danneggiati non possono essere aperti.',
      'Segnalibri, moduli, allegati e firme digitali potrebbero non sopravvivere alla ricostruzione.',
    ],
    useCasesTitle: 'Quando è utile unire PDF',
    useCases: [
      { title: 'Relazioni e allegati', description: 'Unisci un documento principale e i relativi allegati in un file.' },
      { title: 'Fatture e ricevute', description: 'Raccogli i documenti mensili in un solo PDF.' },
      { title: 'Pratiche e domande', description: 'Combina moduli, CV e certificati nella sequenza richiesta.' },
    ],
    detailsTitle: 'Privacy e comportamento dell’output',
    details: [
      'L’unione viene eseguita nella scheda corrente del browser senza invio al server.',
      'Il browser ricostruisce l’albero delle pagine in un nuovo PDF. Controlla moduli e firme dopo il download.',
    ],
    faqTitle: 'Domande su Unisci PDF',
    faq: [
      { question: 'I miei PDF vengono caricati online?', answer: 'No. I file vengono uniti localmente all’interno del browser.' },
      { question: 'Quanti file posso unire?', answer: 'Fino a 20 file PDF per un totale massimo di 100 MB.' },
      { question: 'Le firme digitali restano valide?', answer: 'No, la rigenerazione del PDF rimuove o invalida le firme digitali.' },
      { question: 'Posso riordinare singole pagine?', answer: 'Usa lo strumento locale «Organizza PDF» per spostare, ruotare o eliminare pagine.' },
    ],
    relatedTitle: 'Continua a lavorare sul tuo PDF',
    related: [
      { href: '/split-pdf', title: 'Dividi PDF', description: 'Esporta intervalli o singole pagine in uno ZIP.' },
      { href: '/organize-pdf', title: 'Organizza PDF', description: 'Riordina, ruota, elimina o estrai pagine.' },
      { href: '/compress-pdf', title: 'Comprimi PDF', description: 'Riduci il peso con opzioni di qualità trasparenti.' },
    ],
  },
  el: {
    metadata: {
      title: 'Συγχώνευση PDF online — Τοπικά και ιδιωτικά στον περιηγητή',
      description:
        'Συνδυάστε έως 20 αρχεία PDF με τη σειρά που επιλέγετε. Τα αρχεία παραμένουν στον περιηγητή σας χωρίς μεταφόρτωση.',
      keywords:
        'συγχώνευση PDF, ένωση PDF, συνδυασμός αρχείων PDF, τοπικό εργαλείο PDF',
    },
    eyebrow: 'Τοπικό εργαλείο PDF στον περιηγητή',
    title: 'Συγχωνεύστε αρχεία PDF με τη σειρά που θέλετε',
    description:
      'Προσθέστε δύο ή περισσότερα PDF, ταξινομήστε τα και κατεβάστε ένα ενιαίο έγγραφο. Η επεξεργασία γίνεται τοπικά στον περιηγητή σας.',
    privacyNote:
      'Τα επιλεγμένα αρχεία παραμένουν στη συσκευή σας και δεν αποστέλλονται σε διακομιστή.',
    tool: {
      dropTitle: 'Αποθέστε αρχεία PDF εδώ',
      dropDescription: 'Επιλέξτε 2–20 PDF, έως 100 MB συνολικά.',
      chooseFiles: 'Επιλογή αρχείων PDF',
      addFiles: 'Προσθήκη περισσότερων PDF',
      remove: 'Αφαίρεση',
      moveUp: 'Μετακίνηση πάνω',
      moveDown: 'Μετακίνηση κάτω',
      clear: 'Καθαρισμός λίστας',
      action: 'Συγχώνευση PDF',
      working: 'Συνδυασμός σελίδων…',
      resultTitle: 'Το συγχωνευμένο PDF είναι έτοιμο',
      download: 'Λήψη συγχωνευμένου PDF',
      tryAgain: 'Συγχώνευση άλλων αρχείων',
      files: 'αρχεία',
      pages: 'σελίδες',
      originalSize: 'Αρχικό μέγεθος',
      outputSize: 'Τελικό μέγεθος',
      saved: 'μικρότερο',
      noReduction: 'Το μέγεθος μπορεί να αλλάξει κατά την αναδόμηση του PDF.',
      progress: 'Επεξεργασία',
      modeLabel: 'Λειτουργία',
      errors: {
        NOT_PDF: 'Επιλέξτε μόνο αρχεία PDF.',
        BAD_SIGNATURE: 'Κάποιο αρχείο δεν φαίνεται να είναι έγκυρο PDF.',
        TOO_MANY_FILES: 'Μπορείτε να συγχωνεύσετε έως 20 αρχεία κάθε φορά.',
        TOO_LARGE: 'Το συνολικό μέγεθος πρέπει να είναι έως 100 MB.',
        MERGE_REQUIRES_TWO_FILES: 'Προσθέστε τουλάχιστον δύο αρχεία PDF.',
        PDF_HAS_NO_PAGES: 'Κάποιο επιλεγμένο PDF δεν περιέχει σελίδες.',
        DEFAULT:
          'Δεν ήταν δυνατή η ανάγνωση ενός PDF. Προστατευμένα ή κατεστραμμένα αρχεία δεν υποστηρίζονται.',
      },
    },
    stepsTitle: 'Πώς να συγχωνεύσετε PDF',
    steps: [
      { title: 'Προσθήκη αρχείων', description: 'Επιλέξτε τουλάχιστον δύο έγγραφα PDF.' },
      { title: 'Ορισμός σειράς', description: 'Μετακινήστε τα αρχεία πάνω ή κάτω πριν τη συγχώνευση.' },
      { title: 'Λήψη', description: 'Δημιουργήστε και αποθηκεύστε το ενιαίο PDF τοπικά.' },
    ],
    limitsTitle: 'Όρια εργαλείου συγχώνευσης',
    limits: [
      '2–20 αρχεία PDF και έως 100 MB συνολικά ανά παρτίδα.',
      'Οι σελίδες αντιγράφονται με τη σειρά των αρχείων.',
      'Αρχεία με κωδικό πρόσβασης ή κατεστραμμένα PDF δεν ανοίγουν.',
      'Σελιδοδείκτες, φόρμες, συνημμένα και ψηφιακές υπογραφές ενδέχεται να μην διατηρηθούν.',
    ],
    useCasesTitle: 'Συνήθεις χρήσεις',
    useCases: [
      { title: 'Αναφορές και παραρτήματα', description: 'Ενώστε κύριο κείμενο και συνοδευτικά έγγραφα σε ένα αρχείο.' },
      { title: 'Τιμολόγια και αποδείξεις', description: 'Συγκεντρώστε μηνιαία παραστατικά σε ένα PDF.' },
      { title: 'Αιτήσεις', description: 'Συνδυάστε έντυπα, βιογραφικό και πιστοποιητικά.' },
    ],
    detailsTitle: 'Απόρρητο και αποτέλεσμα',
    details: [
      'Η συγχώνευση εκτελείται τοπικά στον περιηγητή σας χωρίς αποστολή σε διακομιστή.',
      'Δημιουργείται ένα νέο PDF· ελέγξτε φόρμες, συνδέσμους και υπογραφές μετά τη λήψη.',
    ],
    faqTitle: 'Ερωτήσεις για τη συγχώνευση PDF',
    faq: [
      { question: 'Ανεβαίνουν τα αρχεία μου στον διακομιστή;', answer: 'Όχι. Η επεξεργασία γίνεται εξ ολοκλήρου τοπικά στον περιηγητή σας.' },
      { question: 'Πόσα αρχεία μπορώ να ενώσω;', answer: 'Έως 20 αρχεία PDF με μέγιστο σύνολο 100 MB.' },
      { question: 'Διατηρούνται οι ψηφιακές υπογραφές;', answer: 'Όχι. Η αναδόμηση σε νέο PDF ακυρώνει τυχόν ψηφιακές υπογραφές.' },
      { question: 'Πώς αλλάζω τη σειρά μεμονωμένων σελίδων;', answer: 'Χρησιμοποιήστε το τοπικό εργαλείο «Οργάνωση PDF».' },
    ],
    relatedTitle: 'Συνεχίστε με το PDF σας',
    related: [
      { href: '/split-pdf', title: 'Διαχωρισμός PDF', description: 'Εξαγωγή εύρους ή κάθε σελίδας σε ZIP.' },
      { href: '/organize-pdf', title: 'Οργάνωση PDF', description: 'Αναδιάταξη, περιστροφή, διαγραφή ή εξαγωγή σελίδων.' },
      { href: '/compress-pdf', title: 'Συμπίεση PDF', description: 'Μείωση μεγέθους με σαφείς επιλογές ποιότητας.' },
    ],
  },
  ja: {
    metadata: {
      title: 'PDF 結合（オンライン・ローカル処理）— サーバー送信なし',
      description:
        '最大 20 件の PDF ファイルを好きな順番で結合します。処理はすべてブラウザ内で完結し、サーバーへアップロードされません。',
      keywords:
        'PDF 結合, PDF まとめ, PDF 連結, ブラウザ PDF 結合, 安全 PDF 結合',
    },
    eyebrow: 'ブラウザ内ローカル PDF ツール',
    title: '複数の PDF を好きな順番で 1 つに結合',
    description:
      '2 つ以上の PDF を追加して順序を並べ替え、1 つのファイルとして保存できます。処理はブラウザ内でローカル実行され、サーバーへ送信されません。',
    privacyNote:
      '選択したファイルはこの端末のブラウザ内にとどまり、サーバーにはアップロードされません。',
    tool: {
      dropTitle: 'ここに PDF ファイルをドロップ',
      dropDescription: '2〜20 件の PDF（合計 100 MB まで）を選択してください。',
      chooseFiles: 'PDF ファイルを選択',
      addFiles: 'さらに PDF を追加',
      remove: '削除',
      moveUp: '上へ移動',
      moveDown: '下へ移動',
      clear: 'リストをクリア',
      action: 'PDF を結合',
      working: 'ページを結合しています…',
      resultTitle: '結合済み PDF の準備ができました',
      download: '結合済み PDF をダウンロード',
      tryAgain: '別の PDF を結合する',
      files: 'ファイル',
      pages: 'ページ',
      originalSize: '入力合計サイズ',
      outputSize: '結合後サイズ',
      saved: '削減',
      noReduction: 'PDF 再構築によりファイルサイズが変わる場合があります。',
      progress: '処理中',
      modeLabel: 'モード',
      errors: {
        NOT_PDF: 'PDF ファイルのみを選択してください。',
        BAD_SIGNATURE: '有効な PDF ではないファイルが含まれています。',
        TOO_MANY_FILES: '一度に結合できるのは最大 20 ファイルです。',
        TOO_LARGE: '合計サイズは 100 MB 以下にしてください。',
        MERGE_REQUIRES_TWO_FILES: '2 つ以上の PDF ファイルを追加してください。',
        PDF_HAS_NO_PAGES: 'ページが含まれない PDF があります。',
        DEFAULT:
          'PDF を読み込めませんでした。パスワード保護または破損したファイルには対応していません。',
      },
    },
    stepsTitle: 'PDF を結合する手順',
    steps: [
      { title: 'ファイルを追加', description: '2 つ以上の PDF ドキュメントを選択します。' },
      { title: '順番を設定', description: '結合前にファイルの上下順序を調整します。' },
      { title: 'ダウンロード', description: 'ブラウザ内で結合された PDF を保存します。' },
    ],
    limitsTitle: '対応範囲と制限',
    limits: [
      '1 回あたり 2〜20 ファイル、合計 100 MB まで対応します。',
      '各ファイル内のページ順を保ったまま、指定したファイル順で連結します。',
      'パスワード保護された PDF や破損ファイルは開けません。',
      'しおり・フォーム・添付ファイル・電子署名は再構築時に保持されない場合があります。',
    ],
    useCasesTitle: 'よくある活用シーン',
    useCases: [
      { title: '報告書と別添資料', description: '本文レポートと参考資料を 1 つの提出ファイルに統合。' },
      { title: '請求書・領収書のまとめ', description: '月次の経理書類を 1 冊の PDF として保管。' },
      { title: '申請書類のパッケージ化', description: '申込書・履歴書・証明書を指定順で結合。' },
    ],
    detailsTitle: 'プライバシーと出力仕様',
    details: [
      '結合処理は現在のブラウザタブ内で実行され、ファイルはサーバーへ送信されません。',
      '新しい PDF としてページツリーを再構築するため、重要なフォームや署名は保存後に確認してください。',
    ],
    faqTitle: 'PDF 結合に関するよくある質問',
    faq: [
      { question: 'ファイルはサーバーにアップロードされますか？', answer: 'いいえ。すべてお使いのブラウザ内でローカル処理されます。' },
      { question: '何ファイルまで結合できますか？', answer: '最大 20 ファイル、合計 100 MB まで対応しています。' },
      { question: '電子署名は維持されますか？', answer: 'いいえ。新しい PDF として再構成されるため既存の電子署名は無効になります。' },
      { question: 'ページ単位の並べ替えはできますか？', answer: 'ページ単位の並べ替え・回転・削除は「PDF ページ整理」をご利用ください。' },
    ],
    relatedTitle: '関連ローカル PDF ツール',
    related: [
      { href: '/split-pdf', title: 'PDF 分割', description: 'ページ範囲指定または全ページ分割で ZIP 出力。' },
      { href: '/organize-pdf', title: 'PDF ページ整理', description: 'ページの並べ替え・回転・削除・抽出。' },
      { href: '/compress-pdf', title: 'PDF 圧縮', description: '画質モードを選んで容量を削減。' },
    ],
  },
  ko: {
    metadata: {
      title: 'PDF 병합 온라인 — 브라우저 로컬 처리, 업로드 없음',
      description:
        '최대 20개의 PDF 파일을 원하는 순서대로 병합하세요. 파일은 서버에 업로드되지 않고 브라우저에서 안전하게 처리됩니다.',
      keywords:
        'PDF 병합, PDF 합치기, PDF 파일 합치기, 로컬 PDF 병합',
    },
    eyebrow: '브라우저 로컬 PDF 도구',
    title: '원하는 순서대로 여러 PDF 파일 병합',
    description:
      '두 개 이상의 PDF를 추가하고 순서를 조정해 하나의 문서로 저장하세요. 모든 작업은 서버 업로드 없이 브라우저에서 로컬로 실행됩니다.',
    privacyNote:
      '선택한 파일은 이 기기의 브라우저에만 머무르며 서버로 전송되지 않습니다.',
    tool: {
      dropTitle: '여기에 PDF 파일을 끌어다 놓으세요',
      dropDescription: '2~20개의 PDF, 총 100 MB 이하를 선택하세요.',
      chooseFiles: 'PDF 파일 선택',
      addFiles: 'PDF 더 추가',
      remove: '제거',
      moveUp: '위로 이동',
      moveDown: '아래로 이동',
      clear: '목록 비우기',
      action: 'PDF 병합',
      working: '페이지 결합 중…',
      resultTitle: '병합된 PDF가 준비되었습니다',
      download: '병합된 PDF 다운로드',
      tryAgain: '다른 파일 병합하기',
      files: '파일',
      pages: '페이지',
      originalSize: '원본 크기',
      outputSize: '병합 크기',
      saved: '절감',
      noReduction: 'PDF 재구성 과정에서 파일 크기가 달라질 수 있습니다.',
      progress: '처리 중',
      modeLabel: '모드',
      errors: {
        NOT_PDF: 'PDF 파일만 선택해 주세요.',
        BAD_SIGNATURE: '유효한 PDF가 아닌 파일이 포함되어 있습니다.',
        TOO_MANY_FILES: '한 번에 최대 20개 파일까지 병합할 수 있습니다.',
        TOO_LARGE: '전체 파일 크기는 100 MB 이하여야 합니다.',
        MERGE_REQUIRES_TWO_FILES: '최소 2개 이상의 PDF 파일을 추가하세요.',
        PDF_HAS_NO_PAGES: '페이지가 없는 PDF 파일이 있습니다.',
        DEFAULT:
          'PDF를 읽을 수 없습니다. 암호로 보호되거나 손상된 파일은 지원되지 않습니다.',
      },
    },
    stepsTitle: 'PDF 병합 방법',
    steps: [
      { title: '파일 추가', description: '2개 이상의 PDF 문서를 선택하세요.' },
      { title: '순서 지정', description: '병합 전에 파일 순서를 위아래로 조정하세요.' },
      { title: '다운로드', description: '결합된 PDF를 기기에 바로 저장하세요.' },
    ],
    limitsTitle: '지원 범위 및 제한',
    limits: [
      '한 번에 2~20개 파일, 총 100 MB까지 지원합니다.',
      '각 파일의 페이지 순서를 유지한 채 선택한 파일 순서대로 결합됩니다.',
      '암호 보호 또는 손상된 PDF는 열 수 없습니다.',
      '책갈피, 입력 양식, 첨부 파일 및 전자 서명은 재구성 시 유지되지 않을 수 있습니다.',
    ],
    useCasesTitle: '주요 활용 사례',
    useCases: [
      { title: '보고서 및 부록 통합', description: '본문 보고서와 증빙 자료를 한 파일로 묶어 공유하세요.' },
      { title: '청구서·영수증 정리', description: '월별 증빙 문서를 하나의 PDF로 보관하세요.' },
      { title: '지원서 제출 패키지', description: '신청서, 이력서, 자격증 사본을 순서대로 합치세요.' },
    ],
    detailsTitle: '개인정보 보호 및 출력 동작',
    details: [
      '병합 작업은 현재 브라우저 탭에서 로컬로 실행되며 서버로 파일이 전송되지 않습니다.',
      '새 PDF로 페이지 트리를 다시 구성하므로 다운로드 후 양식과 서명을 확인하세요.',
    ],
    faqTitle: 'PDF 병합 자주 묻는 질문',
    faq: [
      { question: '파일이 서버로 업로드되나요?', answer: '아니요. 파일은 브라우저 안에서 로컬로만 처리됩니다.' },
      { question: '최대 몇 개까지 합칠 수 있나요?', answer: '최대 20개 파일, 합계 100 MB까지 병합할 수 있습니다.' },
      { question: '전자 서명이 유지되나요?', answer: '아니요. 새 PDF로 재작성되면 기존 전자 서명은 유지되지 않습니다.' },
      { question: '개별 페이지 순서를 바꾸고 싶어요.', answer: '로컬 「PDF 페이지 정리」 도구에서 페이지를 드래그·회전·삭제할 수 있습니다.' },
    ],
    relatedTitle: '계속 PDF 작업하기',
    related: [
      { href: '/split-pdf', title: 'PDF 분할', description: '페이지 범위나 개별 페이지를 ZIP으로 추출.' },
      { href: '/organize-pdf', title: 'PDF 페이지 정리', description: '페이지 순서 변경, 회전, 삭제 및 추출.' },
      { href: '/compress-pdf', title: 'PDF 압축', description: '명확한 품질 옵션으로 파일 용량 축소.' },
    ],
  },
  de: {
    metadata: {
      title: 'PDF zusammenfügen — Privat, lokal im Browser ohne Upload',
      description:
        'Fügen Sie bis zu 20 PDF-Dateien in Ihrer Wunschreihenfolge zusammen. Alle Dateien bleiben lokal in Ihrem Browser.',
      keywords:
        'PDF zusammenfügen, PDF verbinden, PDFs kombinieren, lokales PDF-Tool',
    },
    eyebrow: 'Lokales Browser-PDF-Werkzeug',
    title: 'PDF-Dateien in gewünschter Reihenfolge zusammenfügen',
    description:
      'Fügen Sie zwei oder mehr PDFs hinzu, legen Sie die Reihenfolge fest und laden Sie ein kombiniertes Dokument herunter — vollständig lokal im Browser.',
    privacyNote:
      'Ihre ausgewählten Dateien bleiben auf diesem Gerät und werden nicht auf unsere Server hochgeladen.',
    tool: {
      dropTitle: 'PDF-Dateien hier ablegen',
      dropDescription: '2–20 PDFs auswählen, insgesamt maximal 100 MB.',
      chooseFiles: 'PDF-Dateien wählen',
      addFiles: 'Weitere PDFs hinzufügen',
      remove: 'Entfernen',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
      clear: 'Liste leeren',
      action: 'PDFs zusammenfügen',
      working: 'Seiten werden kombiniert…',
      resultTitle: 'Ihr kombiniertes PDF ist bereit',
      download: 'Kombiniertes PDF herunterladen',
      tryAgain: 'Weitere PDFs verbinden',
      files: 'Dateien',
      pages: 'Seiten',
      originalSize: 'Eingabegröße',
      outputSize: 'Ausgabegröße',
      saved: 'kleiner',
      noReduction: 'Die Dateigröße kann sich beim Neuaufbau leicht ändern.',
      progress: 'Verarbeitung',
      modeLabel: 'Modus',
      errors: {
        NOT_PDF: 'Bitte wählen Sie ausschließlich PDF-Dateien.',
        BAD_SIGNATURE: 'Eine der Dateien scheint kein gültiges PDF zu sein.',
        TOO_MANY_FILES: 'Sie können höchstens 20 Dateien gleichzeitig verbinden.',
        TOO_LARGE: 'Die Gesamtgröße darf maximal 100 MB betragen.',
        MERGE_REQUIRES_TWO_FILES: 'Fügen Sie mindestens zwei PDF-Dateien hinzu.',
        PDF_HAS_NO_PAGES: 'Ein ausgewähltes PDF enthält keine Seiten.',
        DEFAULT:
          'Eines der PDFs konnte nicht gelesen werden. Passwortgeschützte oder beschädigte Dateien werden nicht unterstützt.',
      },
    },
    stepsTitle: 'So fügen Sie PDFs zusammen',
    steps: [
      { title: 'Dateien hinzufügen', description: 'Wählen Sie mindestens zwei PDF-Dokumente.' },
      { title: 'Reihenfolge festlegen', description: 'Verschieben Sie Dateien vor dem Verbinden.' },
      { title: 'Herunterladen', description: 'Erstellen und speichern Sie das kombinierte PDF lokal.' },
    ],
    limitsTitle: 'Unterstützter Umfang',
    limits: [
      '2–20 PDF-Dateien mit insgesamt bis zu 100 MB pro Vorgang.',
      'Seiten werden in der gewählten Dateireihenfolge übernommen.',
      'Passwortgeschützte oder beschädigte PDFs können nicht geöffnet werden.',
      'Lesezeichen, Formulare, Anhänge und digitale Signaturen gehen beim Neuaufbau möglicherweise verloren.',
    ],
    useCasesTitle: 'Typische Einsatzbereiche',
    useCases: [
      { title: 'Berichte & Anhänge', description: 'Hauptbericht und Anlagen zu einer Übergabedatei bündeln.' },
      { title: 'Rechnungen & Belege', description: 'Monatliche Belege in einem einzigen PDF sammeln.' },
      { title: 'Bewerbungsunterlagen', description: 'Anschreiben, Lebenslauf und Zeugnisse in korrekter Reihenfolge verbinden.' },
    ],
    detailsTitle: 'Datenschutz & Ausgabe',
    details: [
      'Das Zusammenfügen läuft direkt im aktuellen Browser-Tab ohne Server-Upload.',
      'Die Seitenstruktur wird als neues PDF erzeugt. Prüfen Sie wichtige Formulare und Signaturen nach dem Download.',
    ],
    faqTitle: 'Häufige Fragen zum Zusammenfügen',
    faq: [
      { question: 'Werden meine PDFs hochgeladen?', answer: 'Nein. Alle Dateien werden lokal in Ihrem Browser verarbeitet.' },
      { question: 'Wie viele Dateien sind möglich?', answer: 'Bis zu 20 PDF-Dateien mit insgesamt maximal 100 MB.' },
      { question: 'Bleiben digitale Signaturen erhalten?', answer: 'Nein, durch das Neuerstellen des PDFs verfallen vorhandene Signaturen.' },
      { question: 'Kann ich einzelne Seiten umsortieren?', answer: 'Nutzen Sie dafür unser lokales Tool «PDF organisieren».' },
    ],
    relatedTitle: 'Weiter mit Ihrem PDF arbeiten',
    related: [
      { href: '/split-pdf', title: 'PDF teilen', description: 'Seitenbereiche oder Einzelseiten als ZIP exportieren.' },
      { href: '/organize-pdf', title: 'PDF organisieren', description: 'Seiten sortieren, drehen, löschen oder extrahieren.' },
      { href: '/compress-pdf', title: 'PDF komprimieren', description: 'Dateigröße mit klaren Qualitätsstufen reduzieren.' },
    ],
  },
  ru: {
    metadata: {
      title: 'Объединить PDF онлайн — Локально в браузере без загрузки',
      description:
        'Объедините до 20 PDF-файлов в нужном порядке. Файлы остаются на вашем устройстве и не отправляются на сервер.',
      keywords:
        'объединить PDF, склеить PDF, соединить PDF файлы, локальный PDF',
    },
    eyebrow: 'Локальный PDF-инструмент в браузере',
    title: 'Объедините PDF-файлы в нужном порядке',
    description:
      'Добавьте два или более PDF, настройте последовательность и скачайте один объединённый документ. Вся обработка проходит локально в браузере.',
    privacyNote:
      'Выбранные файлы остаются на вашем устройстве и не передаются на сервер.',
    tool: {
      dropTitle: 'Перетащите PDF-файлы сюда',
      dropDescription: 'Выберите от 2 до 20 PDF, суммарно до 100 МБ.',
      chooseFiles: 'Выбрать PDF-файлы',
      addFiles: 'Добавить ещё PDF',
      remove: 'Удалить',
      moveUp: 'Вверх',
      moveDown: 'Вниз',
      clear: 'Очистить список',
      action: 'Объединить PDF',
      working: 'Объединение страниц…',
      resultTitle: 'Объединённый PDF готов',
      download: 'Скачать объединённый PDF',
      tryAgain: 'Объединить другой набор',
      files: 'файлов',
      pages: 'страниц',
      originalSize: 'Исходный размер',
      outputSize: 'Итоговый размер',
      saved: 'меньше',
      noReduction: 'Размер может незначительно меняться при пересборке PDF.',
      progress: 'Обработка',
      modeLabel: 'Режим',
      errors: {
        NOT_PDF: 'Пожалуйста, выберите только файлы PDF.',
        BAD_SIGNATURE: 'Один из файлов не является корректным PDF.',
        TOO_MANY_FILES: 'За один раз можно объединить до 20 файлов.',
        TOO_LARGE: 'Суммарный размер файлов не должен превышать 100 МБ.',
        MERGE_REQUIRES_TWO_FILES: 'Добавьте минимум два PDF-файла.',
        PDF_HAS_NO_PAGES: 'Один из выбранных PDF не содержит страниц.',
        DEFAULT:
          'Не удалось прочитать один из PDF. Защищённые паролем или повреждённые файлы не поддерживаются.',
      },
    },
    stepsTitle: 'Как объединить PDF',
    steps: [
      { title: 'Добавьте файлы', description: 'Выберите два или более PDF-документа.' },
      { title: 'Задайте порядок', description: 'Переместите файлы вверх или вниз перед объединением.' },
      { title: 'Скачайте результат', description: 'Создайте и сохраните единый PDF локально.' },
    ],
    limitsTitle: 'Ограничения инструмента',
    limits: [
      'От 2 до 20 PDF-файлов и не более 100 МБ суммарно за раз.',
      'Страницы копируются в порядке файлов с сохранением внутренней последовательности.',
      'Защищённые паролем и повреждённые PDF не поддерживаются.',
      'Закладки, формы, вложения и электронные подписи могут не сохраниться при пересборке.',
    ],
    useCasesTitle: 'Типичные сценарии',
    useCases: [
      { title: 'Отчёты и приложения', description: 'Соберите основной отчёт и приложения в один файл.' },
      { title: 'Счета и квитанции', description: 'Объедините ежемесячные документы в один PDF.' },
      { title: 'Пакеты заявок', description: 'Соедините анкету, резюме и сертификаты в нужном порядке.' },
    ],
    detailsTitle: 'Конфиденциальность и результат',
    details: [
      'Объединение выполняется во вкладке вашего браузера без отправки файлов на сервер.',
      'Браузер пересобирает структуру страниц в новый PDF. Проверьте формы и подписи после скачивания.',
    ],
    faqTitle: 'Вопросы об объединении PDF',
    faq: [
      { question: 'Загружаются ли мои PDF на сервер?', answer: 'Нет. Вся обработка выполняется локально в вашем браузере.' },
      { question: 'Сколько файлов можно объединить?', answer: 'До 20 PDF-файлов общим объёмом до 100 МБ.' },
      { question: 'Сохраняются ли электронные подписи?', answer: 'Нет. Пересборка в новый PDF аннулирует прежние электронные подписи.' },
      { question: 'Как переставить отдельные страницы?', answer: 'Воспользуйтесь локальным инструментом «Организовать PDF».' },
    ],
    relatedTitle: 'Продолжить работу с PDF',
    related: [
      { href: '/split-pdf', title: 'Разделить PDF', description: 'Экспорт диапазонов или каждой страницы в ZIP.' },
      { href: '/organize-pdf', title: 'Организовать PDF', description: 'Сортировка, поворот, удаление и извлечение страниц.' },
      { href: '/compress-pdf', title: 'Сжать PDF', description: 'Уменьшение размера с понятным выбором качества.' },
    ],
  },
};

export const COMPRESS_EXTRA_LOCALES: Record<ExtraPdfToolLocale, PdfToolContent> = {
  es: {
    metadata: {
      title: 'Comprimir PDF online — Procesamiento local en el navegador',
      description:
        'Reduce el peso de un PDF localmente en tu navegador. Elige conservar texto seleccionable o compresión visual con transparencia.',
      keywords:
        'comprimir PDF, reducir tamaño PDF, optimizador PDF, compresión PDF local',
    },
    eyebrow: 'Herramienta PDF local en el navegador',
    title: 'Comprime un PDF eligiendo el equilibrio exacto de calidad',
    description:
      'Decide si deseas conservar el texto seleccionable o convertir páginas en imágenes más ligeras. Todo ocurre localmente en tu navegador.',
    privacyNote:
      'Tu PDF permanece en este dispositivo. Sin cuenta, créditos ni envío al servidor.',
    tool: {
      dropTitle: 'Suelta un PDF aquí',
      dropDescription: 'Elige un PDF de hasta 50 MB y 100 páginas.',
      chooseFiles: 'Elegir un PDF',
      addFiles: 'Elegir otro PDF',
      remove: 'Quitar',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      clear: 'Quitar archivo',
      action: 'Comprimir PDF',
      working: 'Comprimiendo PDF…',
      resultTitle: 'Compresión finalizada',
      download: 'Descargar PDF comprimido',
      tryAgain: 'Comprimir otro PDF',
      files: 'archivo',
      pages: 'páginas',
      originalSize: 'Tamaño original',
      outputSize: 'Tamaño final',
      saved: 'ahorrado',
      noReduction:
        'Este PDF ya estaba optimizado; el modo elegido no logró reducirlo más.',
      progress: 'Páginas procesadas',
      modeLabel: 'Modo de compresión',
      modes: {
        'preserve-text': {
          title: 'Conservar texto',
          description:
            'Reescribe objetos del PDF manteniendo texto seleccionable y enlaces; el ahorro puede ser moderado o nulo.',
        },
        balanced: {
          title: 'Visual equilibrado',
          description:
            'Prueba una copia JPEG a 120 DPI. Solo se usa si es más pequeña; elimina el texto seleccionable.',
        },
        strong: {
          title: 'Visual fuerte',
          description:
            'Prueba una copia JPEG a 96 DPI. Solo se aplica si reduce tamaño, con pérdida visual más notable.',
        },
      },
      errors: {
        NOT_PDF: 'Selecciona un archivo PDF.',
        BAD_SIGNATURE: 'Este archivo no parece ser un PDF válido.',
        TOO_LARGE: 'El PDF debe pesar 50 MB o menos.',
        TOO_MANY_PAGES: 'Esta herramienta admite hasta 100 páginas por PDF.',
        PDF_HAS_NO_PAGES: 'El PDF seleccionado no contiene páginas.',
        DEFAULT:
          'No se pudo leer este PDF. No se admiten archivos cifrados o dañados.',
      },
    },
    stepsTitle: 'Cómo reducir el tamaño de un PDF',
    steps: [
      { title: 'Elige un PDF', description: 'Carga un archivo de hasta 50 MB y 100 páginas.' },
      { title: 'Selecciona un modo', description: 'Conserva el texto o prioriza una copia visual más ligera.' },
      { title: 'Comprueba y descarga', description: 'Revisa el cambio real de tamaño y guarda el archivo.' },
    ],
    limitsTitle: 'Cómo elegir el modo adecuado',
    limits: [
      'Nunca se entrega un archivo más grande que el original; si no reduce peso, se devuelve el original.',
      'Los modos visuales convierten cada página en imagen y eliminan el texto seleccionable.',
      'Los modos de imagen no conservan formularios, enlaces, anotaciones ni firmas digitales.',
      'Los PDF ya optimizados o solo de texto pueden no reducirse más.',
    ],
    useCasesTitle: 'Cuándo conviene comprimir un PDF',
    useCases: [
      { title: 'Adjuntos de correo', description: 'Reduce documentos escaneados antes de enviarlos por email.' },
      { title: 'Portales con límite', description: 'Prepara una copia más ligera para formularios con tope de megas.' },
      { title: 'Copias de consulta', description: 'Crea versiones ligeras conservando aparte tu archivo original.' },
    ],
    detailsTitle: 'Comportamiento importante de la salida',
    details: [
      'Usa «Conservar texto» para contratos, formularios y documentos buscables.',
      'Usa un modo visual solo cuando el tamaño importe más que seleccionar texto o conservar firmas.',
    ],
    faqTitle: 'Preguntas sobre compresión PDF',
    faq: [
      { question: '¿Mi PDF sale de mi dispositivo?', answer: 'No. La compresión se ejecuta en tu navegador actual.' },
      { question: '¿Qué modo mantiene el texto buscable?', answer: '«Conservar texto» reescribe el PDF preservando el texto existente.' },
      { question: '¿Por qué no cambió el tamaño?', answer: 'Si el PDF ya está comprimido y el resultado no es menor, devolvemos el archivo original.' },
      { question: '¿Los modos visuales mantienen firmas?', answer: 'No. Al rasterizar las páginas como JPEG se eliminan formularios y firmas digitales.' },
    ],
    relatedTitle: 'Sigue trabajando con tu PDF',
    related: [
      { href: '/merge-pdf', title: 'Unir PDF', description: 'Combina varios PDF localmente en tu navegador.' },
      { href: '/split-pdf', title: 'Dividir PDF', description: 'Exporta rangos o cada página en un ZIP.' },
      { href: '/organize-pdf', title: 'Organizar PDF', description: 'Reordena, rota, elimina o extrae páginas.' },
    ],
  },
  fr: {
    metadata: {
      title: 'Compresser PDF en ligne — Traitement local dans le navigateur',
      description:
        'Réduisez la taille d’un PDF localement dans votre navigateur avec des modes transparents (conservation du texte ou compression visuelle).',
      keywords:
        'compresser PDF, réduire taille PDF, optimiser PDF, compression PDF locale',
    },
    eyebrow: 'Outil PDF local dans le navigateur',
    title: 'Compressez un PDF avec un mode clair et maîtrisé',
    description:
      'Choisissez de préserver le texte sélectionnable ou de reconstruire les pages en images plus légères. Le traitement reste dans votre navigateur.',
    privacyNote:
      'Votre PDF reste sur cet appareil. Aucun compte, crédit ou envoi serveur.',
    tool: {
      dropTitle: 'Déposez un PDF ici',
      dropDescription: 'Choisissez un PDF jusqu’à 50 Mo et 100 pages.',
      chooseFiles: 'Choisir un PDF',
      addFiles: 'Choisir un autre PDF',
      remove: 'Retirer',
      moveUp: 'Monter',
      moveDown: 'Descendre',
      clear: 'Retirer le fichier',
      action: 'Compresser le PDF',
      working: 'Compression du PDF…',
      resultTitle: 'Compression terminée',
      download: 'Télécharger le PDF compressé',
      tryAgain: 'Compresser un autre PDF',
      files: 'fichier',
      pages: 'pages',
      originalSize: 'Taille initiale',
      outputSize: 'Taille finale',
      saved: 'économisés',
      noReduction:
        'Ce PDF était déjà optimisé ; le mode choisi n’a pas permis de le réduire davantage.',
      progress: 'Pages traitées',
      modeLabel: 'Mode de compression',
      modes: {
        'preserve-text': {
          title: 'Préserver le texte',
          description:
            'Réécrit les objets PDF. Conserve texte sélectionnable et liens, mais le gain peut être faible ou nul.',
        },
        balanced: {
          title: 'Visuel équilibré',
          description:
            'Tente une copie JPEG à 120 DPI. Utilisée seulement si plus légère ; supprime le texte sélectionnable.',
        },
        strong: {
          title: 'Visuel fort',
          description:
            'Tente une copie JPEG à 96 DPI. Gain plus fort avec perte de netteté plus visible.',
        },
      },
      errors: {
        NOT_PDF: 'Veuillez sélectionner un fichier PDF.',
        BAD_SIGNATURE: 'Ce fichier ne semble pas être un PDF valide.',
        TOO_LARGE: 'Le PDF ne doit pas dépasser 50 Mo.',
        TOO_MANY_PAGES: 'Cet outil prend en charge jusqu’à 100 pages par PDF.',
        PDF_HAS_NO_PAGES: 'Le PDF sélectionné ne contient aucune page.',
        DEFAULT:
          'Impossible de lire ce PDF. Les fichiers protégés ou endommagés ne sont pas pris en charge.',
      },
    },
    stepsTitle: 'Comment réduire la taille d’un PDF',
    steps: [
      { title: 'Choisissez un PDF', description: 'Importez un fichier jusqu’à 50 Mo et 100 pages.' },
      { title: 'Sélectionnez un mode', description: 'Préservez le texte ou privilégiez une copie visuelle légère.' },
      { title: 'Vérifiez et téléchargez', description: 'Consultez la taille réelle avant/après puis enregistrez.' },
    ],
    limitsTitle: 'Choisir le bon mode de compression',
    limits: [
      'Aucun mode ne renvoie un fichier plus lourd que l’original.',
      'Les modes visuels convertissent chaque page en image et retirent le texte sélectionnable.',
      'Les modes image ne conservent ni formulaires, ni liens, ni signatures numériques.',
      'Un PDF déjà optimisé ou purement textuel peut ne pas diminuer.',
    ],
    useCasesTitle: 'Quand compresser un PDF',
    useCases: [
      { title: 'Pièces jointes e-mail', description: 'Allégez des documents scannés avant l’envoi.' },
      { title: 'Portails administratifs', description: 'Respectez une limite stricte de poids de fichier.' },
      { title: 'Copies d’archive', description: 'Créez des aperçus légers tout en gardant l’original.' },
    ],
    detailsTitle: 'Comportement important',
    details: [
      'Choisissez « Préserver le texte » pour contrats, formulaires et documents consultables.',
      'Utilisez un mode visuel uniquement lorsque la taille prime sur l’édition et les signatures.',
    ],
    faqTitle: 'Questions sur la compression PDF',
    faq: [
      { question: 'Le PDF quitte-t-il mon appareil ?', answer: 'Non. La compression s’exécute localement dans votre navigateur.' },
      { question: 'Quel mode garde le texte sélectionnable ?', answer: '« Préserver le texte » réécrit le fichier sans aplatir les pages.' },
      { question: 'Pourquoi la taille n’a-t-elle pas changé ?', answer: 'Si le candidat est plus lourd, l’outil conserve votre fichier original.' },
      { question: 'Les modes visuels gardent-ils les signatures ?', answer: 'Non. Chaque page devient une image JPEG plane.' },
    ],
    relatedTitle: 'Continuer avec votre PDF',
    related: [
      { href: '/merge-pdf', title: 'Fusionner PDF', description: 'Assemblez plusieurs PDF localement.' },
      { href: '/split-pdf', title: 'Diviser un PDF', description: 'Exportez des plages ou chaque page en ZIP.' },
      { href: '/organize-pdf', title: 'Organiser les pages', description: 'Réorganisez, pivotez, supprimez ou extrayez des pages.' },
    ],
  },
  it: {
    metadata: {
      title: 'Comprimi PDF online — Elaborazione locale nel browser',
      description:
        'Riduci le dimensioni di un PDF localmente nel browser scegliendo tra conservazione del testo o compressione visiva.',
      keywords:
        'comprimi PDF, riduci dimensione PDF, ottimizza PDF, compressione PDF locale',
    },
    eyebrow: 'Strumento PDF locale nel browser',
    title: 'Comprimi un PDF con scelte di qualità trasparenti',
    description:
      'Scegli se mantenere il testo selezionabile o convertire le pagine in immagini più leggere. Tutto avviene nel tuo browser.',
    privacyNote:
      'Il tuo PDF resta su questo dispositivo. Nessun account, credito o caricamento sul server.',
    tool: {
      dropTitle: 'Trascina qui un PDF',
      dropDescription: 'Scegli un PDF fino a 50 MB e 100 pagine.',
      chooseFiles: 'Scegli un PDF',
      addFiles: 'Scegli un altro PDF',
      remove: 'Rimuovi',
      moveUp: 'Sposta su',
      moveDown: 'Sposta giù',
      clear: 'Rimuovi file',
      action: 'Comprimi PDF',
      working: 'Compressione PDF in corso…',
      resultTitle: 'Compressione completata',
      download: 'Scarica PDF compresso',
      tryAgain: 'Comprimi un altro PDF',
      files: 'file',
      pages: 'pagine',
      originalSize: 'Dimensione originale',
      outputSize: 'Dimensione finale',
      saved: 'risparmiati',
      noReduction:
        'Questo PDF era già ottimizzato; la modalità scelta non lo ha reso più piccolo.',
      progress: 'Pagine elaborate',
      modeLabel: 'Modalità di compressione',
      modes: {
        'preserve-text': {
          title: 'Mantieni testo',
          description:
            'Riscrive gli oggetti PDF mantenendo testo selezionabile e link; la riduzione può essere minima.',
        },
        balanced: {
          title: 'Visivo bilanciato',
          description:
            'Genera una copia JPEG a 120 DPI solo se più piccola; rimuove il testo selezionabile.',
        },
        strong: {
          title: 'Visivo forte',
          description:
            'Genera una copia JPEG a 96 DPI solo se più leggera, con perdita di qualità più evidente.',
        },
      },
      errors: {
        NOT_PDF: 'Seleziona un file PDF.',
        BAD_SIGNATURE: 'Questo file non sembra essere un PDF valido.',
        TOO_LARGE: 'Il PDF deve essere al massimo 50 MB.',
        TOO_MANY_PAGES: 'Questo strumento supporta fino a 100 pagine per PDF.',
        PDF_HAS_NO_PAGES: 'Il PDF selezionato non contiene pagine.',
        DEFAULT:
          'Impossibile leggere questo PDF. File protetti da password o danneggiati non sono supportati.',
      },
    },
    stepsTitle: 'Come ridurre il peso di un PDF',
    steps: [
      { title: 'Scegli un PDF', description: 'Carica un file fino a 50 MB e 100 pagine.' },
      { title: 'Seleziona la modalità', description: 'Mantieni il testo o scegli una copia visiva più leggera.' },
      { title: 'Verifica e scarica', description: 'Controlla la riduzione reale e salva il risultato.' },
    ],
    limitsTitle: 'Scegliere la modalità giusta',
    limits: [
      'Nessuna modalità restituisce un file più pesante dell’originale.',
      'Le modalità visive trasformano le pagine in immagini rimuovendo il testo selezionabile.',
      'Le modalità immagine non mantengono moduli, link, annotazioni o firme digitali.',
      'PDF già ottimizzati o solo testuali potrebbero non ridursi ulteriormente.',
    ],
    useCasesTitle: 'Quando è utile comprimere PDF',
    useCases: [
      { title: 'Allegati email', description: 'Alleggerisci documenti scansionati prima dell’invio.' },
      { title: 'Portali con limiti', description: 'Rientra nei limiti di dimensione dei portali online.' },
      { title: 'Copie di archivio', description: 'Crea copie leggere conservando l’originale a parte.' },
    ],
    detailsTitle: 'Comportamento dell’output',
    details: [
      'Usa «Mantieni testo» per contratti, moduli e documenti ricercabili.',
      'Usa le modalità visive solo quando conta soprattutto ridurre i megabyte.',
    ],
    faqTitle: 'Domande sulla compressione PDF',
    faq: [
      { question: 'Il PDF lascia il mio dispositivo?', answer: 'No. La compressione gira localmente nella scheda del browser.' },
      { question: 'Quale modalità mantiene il testo selezionabile?', answer: '«Mantieni testo» riscrive il file preservando il testo.' },
      { question: 'Perché il peso non è cambiato?', answer: 'Se il file generato non è più piccolo, viene restituito l’originale.' },
      { question: 'Le modalità visive conservano le firme?', answer: 'No, trasformano ogni pagina in un’immagine JPEG piatta.' },
    ],
    relatedTitle: 'Continua con il tuo PDF',
    related: [
      { href: '/merge-pdf', title: 'Unisci PDF', description: 'Combina più PDF localmente nel browser.' },
      { href: '/split-pdf', title: 'Dividi PDF', description: 'Esporta intervalli o singole pagine in ZIP.' },
      { href: '/organize-pdf', title: 'Organizza PDF', description: 'Riordina, ruota, elimina o estrai pagine.' },
    ],
  },
  el: {
    metadata: {
      title: 'Συμπίεση PDF online — Τοπική επεξεργασία στον περιηγητή',
      description:
        'Μειώστε το μέγεθος ενός PDF τοπικά στον περιηγητή με διαφανείς επιλογές ποιότητας.',
      keywords:
        'συμπίεση PDF, μείωση μεγέθους PDF, τοπική συμπίεση PDF',
    },
    eyebrow: 'Τοπικό εργαλείο PDF στον περιηγητή',
    title: 'Συμπιέστε ένα PDF με σαφή έλεγχο ποιότητας',
    description:
      'Επιλέξτε διατήρηση επιλέξιμου κειμένου ή οπτική συμπίεση σε ελαφρύτερες εικόνες. Όλη η διαδικασία μένει στον περιηγητή σας.',
    privacyNote:
      'Το PDF παραμένει στη συσκευή σας χωρίς λογαριασμό ή αποστολή στον διακομιστή.',
    tool: {
      dropTitle: 'Αποθέστε ένα PDF εδώ',
      dropDescription: 'Επιλέξτε ένα PDF έως 50 MB και 100 σελίδες.',
      chooseFiles: 'Επιλογή PDF',
      addFiles: 'Επιλογή άλλου PDF',
      remove: 'Αφαίρεση',
      moveUp: 'Πάνω',
      moveDown: 'Κάτω',
      clear: 'Αφαίρεση αρχείου',
      action: 'Συμπίεση PDF',
      working: 'Συμπίεση PDF…',
      resultTitle: 'Η συμπίεση ολοκληρώθηκε',
      download: 'Λήψη συμπιεσμένου PDF',
      tryAgain: 'Συμπίεση άλλου PDF',
      files: 'αρχείο',
      pages: 'σελίδες',
      originalSize: 'Αρχικό μέγεθος',
      outputSize: 'Τελικό μέγεθος',
      saved: 'εξοικονόμηση',
      noReduction:
        'Το PDF ήταν ήδη βελτιστοποιημένο· η επιλεγμένη λειτουργία δεν το έκανε μικρότερο.',
      progress: 'Επεξεργασμένες σελίδες',
      modeLabel: 'Λειτουργία συμπίεσης',
      modes: {
        'preserve-text': {
          title: 'Διατήρηση κειμένου',
          description:
            'Αναδομεί αντικείμενα PDF διατηρώντας επιλέξιμο κείμενο και συνδέσμους.',
        },
        balanced: {
          title: 'Ισορροπημένη οπτική',
          description:
            'Δοκιμάζει αντίγραφο JPEG 120 DPI μόνο αν είναι μικρότερο· αφαιρεί το επιλέξιμο κείμενο.',
        },
        strong: {
          title: 'Ισχυρή οπτική',
          description:
            'Δοκιμάζει αντίγραφο JPEG 96 DPI με μεγαλύτερη μείωση μεγέθους και ορατή απώλεια ποιότητας.',
        },
      },
      errors: {
        NOT_PDF: 'Επιλέξτε αρχείο PDF.',
        BAD_SIGNATURE: 'Το αρχείο δεν φαίνεται να είναι έγκυρο PDF.',
        TOO_LARGE: 'Το PDF πρέπει να είναι έως 50 MB.',
        TOO_MANY_PAGES: 'Το εργαλείο υποστηρίζει έως 100 σελίδες ανά PDF.',
        PDF_HAS_NO_PAGES: 'Το επιλεγμένο PDF δεν περιέχει σελίδες.',
        DEFAULT:
          'Δεν ήταν δυνατή η ανάγνωση του PDF. Κρυπτογραφημένα ή κατεστραμμένα αρχεία δεν υποστηρίζονται.',
      },
    },
    stepsTitle: 'Πώς να μειώσετε το μέγεθος ενός PDF',
    steps: [
      { title: 'Επιλογή PDF', description: 'Προσθέστε ένα αρχείο έως 50 MB και 100 σελίδες.' },
      { title: 'Επιλογή λειτουργίας', description: 'Διατηρήστε το κείμενο ή προτιμήστε μικρότερο οπτικό αντίγραφο.' },
      { title: 'Έλεγχος και λήψη', description: 'Δείτε την πραγματική αλλαγή μεγέθους και αποθηκεύστε.' },
    ],
    limitsTitle: 'Επιλογή κατάλληλης λειτουργίας',
    limits: [
      'Ποτέ δεν επιστρέφεται μεγαλύτερο αρχείο από το αρχικό.',
      'Οι οπτικές λειτουργίες μετατρέπουν κάθε σελίδα σε εικόνα χωρίς επιλέξιμο κείμενο.',
      'Οι λειτουργίες εικόνας δεν διατηρούν φόρμες, συνδέσμους ή ψηφιακές υπογραφές.',
      'Ήδη βελτιστοποιημένα PDF ενδέχεται να μην μειωθούν περαιτέρω.',
    ],
    useCasesTitle: 'Πότε βοηθά η συμπίεση PDF',
    useCases: [
      { title: 'Συνημμένα email', description: 'Μειώστε σαρωμένα έγγραφα πριν την αποστολή.' },
      { title: 'Ηλεκτρονικές πύλες', description: 'Καλύψτε αυστηρά όρια μεγέθους αρχείων.' },
      { title: 'Αντίγραφα αναφοράς', description: 'Δημιουργήστε ελαφριά αντίγραφα διατηρώντας το πρωτότυπο.' },
    ],
    detailsTitle: 'Σημαντική συμπεριφορά εξόδου',
    details: [
      'Χρησιμοποιήστε «Διατήρηση κειμένου» για συμβάσεις και αναζητήσιμα έγγραφα.',
      'Επιλέξτε οπτική λειτουργία μόνο όταν το μικρότερο μέγεθος προέχει των διαδραστικών στοιχείων.',
    ],
    faqTitle: 'Ερωτήσεις για τη συμπίεση PDF',
    faq: [
      { question: 'Φεύγει το PDF από τη συσκευή μου;', answer: 'Όχι. Η συμπίεση τρέχει τοπικά στον περιηγητή σας.' },
      { question: 'Ποια λειτουργία κρατά το κείμενο επιλέξιμο;', answer: 'Η «Διατήρηση κειμένου».' },
      { question: 'Γιατί δεν άλλαξε το μέγεθος;', answer: 'Αν το αποτέλεσμα δεν είναι μικρότερο, επιστρέφεται το αρχικό PDF.' },
      { question: 'Διατηρούνται οι υπογραφές στις οπτικές λειτουργίες;', answer: 'Όχι, οι σελίδες μετατρέπονται σε επίπεδες εικόνες JPEG.' },
    ],
    relatedTitle: 'Συνεχίστε με το PDF σας',
    related: [
      { href: '/merge-pdf', title: 'Συγχώνευση PDF', description: 'Συνδυάστε πολλά PDF τοπικά στον περιηγητή.' },
      { href: '/split-pdf', title: 'Διαχωρισμός PDF', description: 'Εξαγωγή εύρους ή κάθε σελίδας σε ZIP.' },
      { href: '/organize-pdf', title: 'Οργάνωση PDF', description: 'Αναδιάταξη, περιστροφή, διαγραφή ή εξαγωγή σελίδων.' },
    ],
  },
  ja: {
    metadata: {
      title: 'PDF 圧縮（オンライン・ローカル処理）— 画質と容量を明確に選択',
      description:
        'ブラウザ内でローカルに PDF 容量を削減します。テキスト保持リライトと画像ベース圧縮を明確なトレードオフで選べます。',
      keywords:
        'PDF 圧縮, PDF サイズ縮小, PDF 軽量化, ブラウザ PDF 圧縮',
    },
    eyebrow: 'ブラウザ内ローカル PDF ツール',
    title: '画質と容量のバランスを選んで PDF を圧縮',
    description:
      '選択可能なテキストを保持するか、ページを軽量な画像として再構築するかを選べます。処理はブラウザ内で完結し、圧縮前後の実サイズを表示します。',
    privacyNote:
      'PDF はお使いの端末にとどまります。アカウント登録やサーバー送信は不要です。',
    tool: {
      dropTitle: 'ここに PDF を 1 件ドロップ',
      dropDescription: '50 MB・100 ページ以内の PDF を選択してください。',
      chooseFiles: 'PDF を選択',
      addFiles: '別の PDF を選択',
      remove: '削除',
      moveUp: '上へ',
      moveDown: '下へ',
      clear: 'ファイルを外す',
      action: 'PDF を圧縮',
      working: 'PDF を圧縮中…',
      resultTitle: '圧縮が完了しました',
      download: '圧縮済み PDF をダウンロード',
      tryAgain: '別の PDF を圧縮する',
      files: 'ファイル',
      pages: 'ページ',
      originalSize: '元のサイズ',
      outputSize: '圧縮後サイズ',
      saved: '削減',
      noReduction:
        'この PDF はすでに最適化されているため、選択したモードでは容量が減りませんでした。',
      progress: '処理済みページ',
      modeLabel: '圧縮モード',
      modes: {
        'preserve-text': {
          title: 'テキストを保持',
          description:
            'PDF オブジェクトを再構成し、選択可能なテキストやリンクを維持します（削減幅は小さい場合があります）。',
        },
        balanced: {
          title: 'バランス画質',
          description:
            '120 DPI の JPEG ページを生成します。元より小さい場合のみ採用され、テキスト選択は不可になります。',
        },
        strong: {
          title: '強力圧縮',
          description:
            '96 DPI の JPEG ページを生成します。容量削減効果が高い一方、画質低下が目立ちます。',
        },
      },
      errors: {
        NOT_PDF: 'PDF ファイルを選択してください。',
        BAD_SIGNATURE: '有効な PDF ファイルではないようです。',
        TOO_LARGE: 'PDF は 50 MB 以下にしてください。',
        TOO_MANY_PAGES: 'このブラウザツールは最大 100 ページまで対応します。',
        PDF_HAS_NO_PAGES: '選択した PDF にページが含まれていません。',
        DEFAULT:
          'PDF を読み込めませんでした。パスワード保護や破損ファイルには対応していません。',
      },
    },
    stepsTitle: 'PDF を圧縮する手順',
    steps: [
      { title: 'PDF を選択', description: '50 MB・100 ページ以内のファイルを読み込みます。' },
      { title: 'モードを選択', description: 'テキスト保持か軽量画像コピーかを選びます。' },
      { title: '結果を確認して保存', description: '実際のサイズ変化を確認してダウンロードします。' },
    ],
    limitsTitle: '適切な圧縮モードの選び方',
    limits: [
      '元ファイルより大きくなる場合は、自動的に元の PDF をそのまま返します。',
      '画質圧縮モードが適用されると各ページは画像化され、文字選択や検索はできなくなります。',
      '画像化モードではフォーム・リンク・注釈・電子署名は保持されません。',
      'すでに高圧縮な PDF やテキスト主体の文書はサイズがほとんど変わらないことがあります。',
    ],
    useCasesTitle: 'よくある活用シーン',
    useCases: [
      { title: 'メール添付の上限対策', description: 'スキャン資料を送信前に軽量化します。' },
      { title: '提出ポータルの容量制限', description: 'アップロード上限が厳しいフォーム用に調整します。' },
      { title: '参照用の軽量アーカイブ', description: '原本を別に保管しつつ閲覧用コピーを作成します。' },
    ],
    detailsTitle: '出力に関する注意事項',
    details: [
      '契約書・検索対象文書には「テキストを保持」を推奨します。',
      '画質圧縮モードはファイル容量の削減を最優先する場合にのみ使用し、原本は別途保管してください。',
    ],
    faqTitle: 'PDF 圧縮に関するよくある質問',
    faq: [
      { question: 'PDF はサーバーに送信されますか？', answer: 'いいえ。圧縮処理は現在のブラウザタブ内でローカル実行されます。' },
      { question: '検索・コピー可能なテキストを残せるモードは？', answer: '「テキストを保持」モードをご利用ください。' },
      { question: 'サイズが変わらなかったのはなぜですか？', answer: 'すでに最適化済みの PDF で圧縮候補の方が大きくなった場合、原本をそのまま返却します。' },
      { question: '画像圧縮モードで電子署名は残りますか？', answer: 'いいえ。ページが JPEG 画像に変換されるため電子署名やフォームは削除されます。' },
    ],
    relatedTitle: '関連ローカル PDF ツール',
    related: [
      { href: '/merge-pdf', title: 'PDF 結合', description: '複数の PDF をブラウザ内でローカル結合。' },
      { href: '/split-pdf', title: 'PDF 分割', description: 'ページ範囲や全ページを ZIP で出力。' },
      { href: '/organize-pdf', title: 'PDF ページ整理', description: '並べ替え・回転・削除・抽出。' },
    ],
  },
  ko: {
    metadata: {
      title: 'PDF 압축 온라인 — 브라우저 로컬 처리, 투명한 품질 선택',
      description:
        '브라우저에서 로컬로 PDF 용량을 줄이세요. 텍스트 유지 재작성 또는 이미지 기반 압축 모드를 명확히 선택할 수 있습니다.',
      keywords:
        'PDF 압축, PDF 용량 줄이기, PDF 크기 축소, 로컬 PDF 압축',
    },
    eyebrow: '브라우저 로컬 PDF 도구',
    title: '품질 기준을 직접 선택해 PDF 용량 압축',
    description:
      '선택 가능한 텍스트를 유지할지, 더 가벼운 이미지로 변환할지 선택하세요. 브라우저에서 로컬로 처리되며 실제 용량 변화를 보여줍니다.',
    privacyNote:
      'PDF 파일은 이 기기에만 머무르며 서버로 업로드되지 않습니다.',
    tool: {
      dropTitle: '여기에 PDF 파일 1개를 놓으세요',
      dropDescription: '50 MB 이하, 최대 100페이지 PDF를 선택하세요.',
      chooseFiles: 'PDF 선택',
      addFiles: '다른 PDF 선택',
      remove: '제거',
      moveUp: '위로',
      moveDown: '아래로',
      clear: '파일 제거',
      action: 'PDF 압축',
      working: 'PDF 압축 중…',
      resultTitle: '압축 완료',
      download: '압축된 PDF 다운로드',
      tryAgain: '다른 PDF 압축하기',
      files: '파일',
      pages: '페이지',
      originalSize: '원본 크기',
      outputSize: '압축 후 크기',
      saved: '절감',
      noReduction:
        '이미 최적화된 PDF여서 선택한 모드로는 크기를 더 줄일 수 없었습니다.',
      progress: '처리된 페이지',
      modeLabel: '압축 모드',
      modes: {
        'preserve-text': {
          title: '텍스트 유지',
          description:
            'PDF 구조를 재작성해 선택 가능한 텍스트와 링크를 유지합니다. 절감 폭은 작거나 없을 수 있습니다.',
        },
        balanced: {
          title: '균형 이미지 압축',
          description:
            '120 DPI JPEG 사본을 생성합니다. 더 작을 때만 적용되며 텍스트 선택 기능은 제거됩니다.',
        },
        strong: {
          title: '강력 이미지 압축',
          description:
            '96 DPI JPEG 사본을 생성합니다. 용량 감소 효과가 크지만 화질 저하가 더 뚜렷합니다.',
        },
      },
      errors: {
        NOT_PDF: 'PDF 파일을 선택해 주세요.',
        BAD_SIGNATURE: '유효한 PDF 파일이 아닌 것 같습니다.',
        TOO_LARGE: 'PDF는 50 MB 이하여야 합니다.',
        TOO_MANY_PAGES: '이 도구는 PDF당 최대 100페이지까지 지원합니다.',
        PDF_HAS_NO_PAGES: '선택한 PDF에 페이지가 없습니다.',
        DEFAULT:
          '이 PDF를 읽을 수 없습니다. 암호 보호 또는 손상된 파일은 지원되지 않습니다.',
      },
    },
    stepsTitle: 'PDF 크기 줄이는 방법',
    steps: [
      { title: 'PDF 선택', description: '50 MB·100페이지 이하 파일 1개를 불러오세요.' },
      { title: '모드 선택', description: '텍스트 유지 또는 가벼운 이미지 압축 중 선택하세요.' },
      { title: '확인 후 다운로드', description: '실제 용량 절감 결과를 확인하고 저장하세요.' },
    ],
    limitsTitle: '올바른 압축 모드 선택 가이드',
    limits: [
      '원본보다 큰 결과 파일은 절대 반환하지 않으며, 줄어들지 않으면 원본을 유지합니다.',
      '이미지 압축 모드가 적용되면 각 페이지가 이미지화되어 텍스트 선택이 불가능해집니다.',
      '이미지 모드는 입력 양식, 링크, 주석 및 전자 서명을 보존하지 않습니다.',
      '이미 압축된 PDF나 텍스트 위주 문서는 용량 변화가 적을 수 있습니다.',
    ],
    useCasesTitle: 'PDF 압축 활용 사례',
    useCases: [
      { title: '이메일 첨부 용량 맞추기', description: '스캔 문서를 발송 전 가볍게 줄이세요.' },
      { title: '제출 포털 업로드', description: '엄격한 용량 제한이 있는 온라인 서식에 맞추세요.' },
      { title: '열람용 경량 사본', description: '원본은 따로 보관하고 가벼운 참조본을 만드세요.' },
    ],
    detailsTitle: '출력 시 주의사항',
    details: [
      '계약서, 서식 및 검색이 필요한 문서에는 「텍스트 유지」 모드를 권장합니다.',
      '이미지 압축 모드는 용량 축소가 최우선일 때만 사용하고 원본을 별도로 보관하세요.',
    ],
    faqTitle: 'PDF 압축 자주 묻는 질문',
    faq: [
      { question: 'PDF가 기기 밖으로 전송되나요?', answer: '아니요. 현재 브라우저 탭에서 로컬로 실행됩니다.' },
      { question: '검색 가능한 텍스트를 유지하는 모드는?', answer: '「텍스트 유지」 모드를 선택하세요.' },
      { question: '왜 파일 크기가 줄지 않았나요?', answer: '이미 최적화된 PDF에서 결과물이 더 크면 원본을 그대로 반환합니다.' },
      { question: '이미지 모드에서 전자 서명이 유지되나요?', answer: '아니요. 페이지가 JPEG 이미지로 변환되어 양식과 전자 서명이 제거됩니다.' },
    ],
    relatedTitle: '계속 PDF 작업하기',
    related: [
      { href: '/merge-pdf', title: 'PDF 병합', description: '여러 PDF를 브라우저에서 로컬 병합.' },
      { href: '/split-pdf', title: 'PDF 분할', description: '페이지 범위나 개별 페이지를 ZIP으로 추출.' },
      { href: '/organize-pdf', title: 'PDF 페이지 정리', description: '페이지 순서 변경, 회전, 삭제 및 추출.' },
    ],
  },
  de: {
    metadata: {
      title: 'PDF komprimieren — Lokale Verarbeitung im Browser',
      description:
        'Verkleinern Sie PDFs lokal im Browser. Wählen Sie zwischen Texterhalt oder bildbasierter Komprimierung mit klaren Qualitätsstufen.',
      keywords:
        'PDF komprimieren, PDF verkleinern, PDF optimieren, lokale PDF-Komprimierung',
    },
    eyebrow: 'Lokales Browser-PDF-Werkzeug',
    title: 'PDF mit verständlichen Qualitätsstufen komprimieren',
    description:
      'Entscheiden Sie, ob auswählbarer Text erhalten bleibt oder Seiten als kleinere Bilder neu erzeugt werden — komplett lokal im Browser.',
    privacyNote:
      'Ihr PDF bleibt auf diesem Gerät. Kein Konto, keine Credits, kein Server-Upload.',
    tool: {
      dropTitle: 'Ein PDF hier ablegen',
      dropDescription: 'PDF bis 50 MB und maximal 100 Seiten wählen.',
      chooseFiles: 'PDF wählen',
      addFiles: 'Anderes PDF wählen',
      remove: 'Entfernen',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
      clear: 'Datei entfernen',
      action: 'PDF komprimieren',
      working: 'PDF wird komprimiert…',
      resultTitle: 'Komprimierung abgeschlossen',
      download: 'Komprimiertes PDF herunterladen',
      tryAgain: 'Weiteres PDF komprimieren',
      files: 'Datei',
      pages: 'Seiten',
      originalSize: 'Originalgröße',
      outputSize: 'Ausgabegröße',
      saved: 'gespart',
      noReduction:
        'Dieses PDF war bereits optimiert; der gewählte Modus konnte es nicht weiter verkleinern.',
      progress: 'Verarbeitete Seiten',
      modeLabel: 'Komprimierungsmodus',
      modes: {
        'preserve-text': {
          title: 'Text erhalten',
          description:
            'Schreibt PDF-Objekte neu. Behält auswählbaren Text und Links bei; die Einsparung kann gering oder null sein.',
        },
        balanced: {
          title: 'Ausgewogen (visuell)',
          description:
            'Erzeugt eine 120-DPI-JPEG-Kopie. Wird nur genutzt, wenn sie kleiner ist; entfernt auswählbaren Text.',
        },
        strong: {
          title: 'Stark (visuell)',
          description:
            'Erzeugt eine 96-DPI-JPEG-Kopie mit höherer Platzersparnis und deutlicherem Qualitätsverlust.',
        },
      },
      errors: {
        NOT_PDF: 'Bitte wählen Sie eine PDF-Datei.',
        BAD_SIGNATURE: 'Diese Datei scheint kein gültiges PDF zu sein.',
        TOO_LARGE: 'Das PDF darf maximal 50 MB groß sein.',
        TOO_MANY_PAGES: 'Dieses Werkzeug unterstützt bis zu 100 Seiten pro PDF.',
        PDF_HAS_NO_PAGES: 'Das ausgewählte PDF enthält keine Seiten.',
        DEFAULT:
          'Dieses PDF konnte nicht gelesen werden. Passwortgeschützte oder beschädigte Dateien werden nicht unterstützt.',
      },
    },
    stepsTitle: 'So verkleinern Sie ein PDF',
    steps: [
      { title: 'PDF auswählen', description: 'Laden Sie eine Datei bis 50 MB und 100 Seiten.' },
      { title: 'Modus wählen', description: 'Text behalten oder kompaktere Bildkopie erzeugen.' },
      { title: 'Prüfen & herunterladen', description: 'Größenvergleich prüfen und Ergebnis lokal speichern.' },
    ],
    limitsTitle: 'Den passenden Modus wählen',
    limits: [
      'Kein Modus liefert eine größere Datei als das Original zurück.',
      'Bei visuellen Modi wird jede Seite zum Bild und auswählbarer Text entfällt.',
      'Bildmodi erhalten weder Formulare, Links, Kommentare noch digitale Signaturen.',
      'Bereits optimierte oder reine Text-PDFs lassen sich oft kaum weiter verkleinern.',
    ],
    useCasesTitle: 'Wann PDF-Komprimierung hilft',
    useCases: [
      { title: 'E-Mail-Anhänge', description: 'Gescannte Unterlagen vor dem Versand verkleinern.' },
      { title: 'Upload-Portale', description: 'Strenge Dateigrößenlimits in Online-Formularen einhalten.' },
      { title: 'Leichte Archivkopien', description: 'Kompakte Ansichtskopien neben dem Original erstellen.' },
    ],
    detailsTitle: 'Wichtige Hinweise zur Ausgabe',
    details: [
      'Nutzen Sie «Text erhalten» für Verträge, Formulare und durchsuchbare Dokumente.',
      'Wählen Sie visuelle Modi nur, wenn geringe Dateigröße wichtiger ist als Textauswahl und Signaturen.',
    ],
    faqTitle: 'Fragen zur PDF-Komprimierung',
    faq: [
      { question: 'Verlässt das PDF mein Gerät?', answer: 'Nein. Die Komprimierung läuft lokal im aktuellen Browser-Tab.' },
      { question: 'Welcher Modus behält durchsuchbaren Text?', answer: '«Text erhalten» bewahrt vorhandenen Text und Struktur.' },
      { question: 'Warum blieb die Größe unverändert?', answer: 'Ist das erzeugte Ergebnis nicht kleiner, wird automatisch das Original zurückgegeben.' },
      { question: 'Bleiben Signaturen in visuellen Modi erhalten?', answer: 'Nein, da jede Seite als flaches JPEG gerendert wird.' },
    ],
    relatedTitle: 'Weiter mit Ihrem PDF arbeiten',
    related: [
      { href: '/merge-pdf', title: 'PDF zusammenfügen', description: 'Mehrere PDFs lokal im Browser verbinden.' },
      { href: '/split-pdf', title: 'PDF teilen', description: 'Seitenbereiche oder Einzelseiten als ZIP exportieren.' },
      { href: '/organize-pdf', title: 'PDF organisieren', description: 'Seiten sortieren, drehen, löschen oder extrahieren.' },
    ],
  },
  ru: {
    metadata: {
      title: 'Сжать PDF онлайн — Локальная обработка в браузере',
      description:
        'Уменьшите размер PDF локально в браузере. Выберите сохранение текста или визуальное сжатие с понятным влиянием на качество.',
      keywords:
        'сжать PDF, уменьшить размер PDF, оптимизация PDF, локальное сжатие PDF',
    },
    eyebrow: 'Локальный PDF-инструмент в браузере',
    title: 'Сожмите PDF с прозрачным выбором режима качества',
    description:
      'Выберите сохранение выделяемого текста или пересборку страниц в лёгкие изображения. Обработка идёт локально в браузере.',
    privacyNote:
      'Ваш PDF остаётся на устройстве. Без аккаунта, кредитов и загрузки на сервер.',
    tool: {
      dropTitle: 'Перетащите один PDF сюда',
      dropDescription: 'Выберите PDF до 50 МБ и 100 страниц.',
      chooseFiles: 'Выбрать PDF',
      addFiles: 'Выбрать другой PDF',
      remove: 'Удалить',
      moveUp: 'Вверх',
      moveDown: 'Вниз',
      clear: 'Удалить файл',
      action: 'Сжать PDF',
      working: 'Сжатие PDF…',
      resultTitle: 'Сжатие завершено',
      download: 'Скачать сжатый PDF',
      tryAgain: 'Сжать другой PDF',
      files: 'файл',
      pages: 'страниц',
      originalSize: 'Исходный размер',
      outputSize: 'Итоговый размер',
      saved: 'сэкономлено',
      noReduction:
        'Этот PDF уже оптимизирован; выбранный режим не сделал его меньше.',
      progress: 'Обработано страниц',
      modeLabel: 'Режим сжатия',
      modes: {
        'preserve-text': {
          title: 'Сохранить текст',
          description:
            'Перезаписывает объекты PDF, сохраняя выделяемый текст и ссылки; экономия может быть небольшой.',
        },
        balanced: {
          title: 'Сбалансированный (визуальный)',
          description:
            'Создаёт JPEG-копию 120 DPI только если она меньше оригинала; выделение текста удаляется.',
        },
        strong: {
          title: 'Сильный (визуальный)',
          description:
            'Создаёт JPEG-копию 96 DPI с заметным снижением размера и более выраженной потерей чёткости.',
        },
      },
      errors: {
        NOT_PDF: 'Пожалуйста, выберите файл PDF.',
        BAD_SIGNATURE: 'Этот файл не похож на корректный PDF.',
        TOO_LARGE: 'Размер PDF должен быть не более 50 МБ.',
        TOO_MANY_PAGES: 'Инструмент поддерживает до 100 страниц на PDF.',
        PDF_HAS_NO_PAGES: 'В выбранном PDF нет страниц.',
        DEFAULT:
          'Не удалось открыть PDF. Защищённые паролем или повреждённые файлы не поддерживаются.',
      },
    },
    stepsTitle: 'Как уменьшить размер PDF',
    steps: [
      { title: 'Выберите PDF', description: 'Загрузите файл до 50 МБ и 100 страниц.' },
      { title: 'Выберите режим', description: 'Сохраните текст или выберите компактную визуальную копию.' },
      { title: 'Проверьте и скачайте', description: 'Оцените реальную разницу в размере и сохраните файл.' },
    ],
    limitsTitle: 'Как выбрать подходящий режим',
    limits: [
      'Ни один режим не выдаёт файл больше исходного — при отсутствии экономии возвращается оригинал.',
      'В визуальных режимах каждая страница становится изображением без выделяемого текста.',
      'Режимы изображений не сохраняют формы, ссылки, аннотации и электронные подписи.',
      'Уже оптимизированные или чисто текстовые PDF могут не уменьшиться.',
    ],
    useCasesTitle: 'Когда полезно сжатие PDF',
    useCases: [
      { title: 'Вложения для почты', description: 'Уменьшите сканы перед отправкой по email.' },
      { title: 'Порталы с лимитами', description: 'Подгоните размер файла под строгие ограничения форм.' },
      { title: 'Лёгкие архивные копии', description: 'Создайте компактную копию для просмотра, сохранив оригинал.' },
    ],
    detailsTitle: 'Важные особенности вывода',
    details: [
      'Выбирайте «Сохранить текст» для договоров, форм и документов с поиском.',
      'Используйте визуальные режимы только когда размер важнее выделения текста и подписей.',
    ],
    faqTitle: 'Вопросы о сжатии PDF',
    faq: [
      { question: 'Покидает ли PDF моё устройство?', answer: 'Нет. Сжатие выполняется локально во вкладке браузера.' },
      { question: 'Какой режим сохраняет поиск по тексту?', answer: 'Режим «Сохранить текст».' },
      { question: 'Почему размер не изменился?', answer: 'Если сжатый вариант оказался не меньше, возвращается исходный PDF.' },
      { question: 'Сохраняются ли подписи в визуальных режимах?', answer: 'Нет, страницы преобразуются в плоские изображения JPEG.' },
    ],
    relatedTitle: 'Продолжить работу с PDF',
    related: [
      { href: '/merge-pdf', title: 'Объединить PDF', description: 'Склейте несколько PDF локально в браузере.' },
      { href: '/split-pdf', title: 'Разделить PDF', description: 'Экспорт диапазонов или каждой страницы в ZIP.' },
      { href: '/organize-pdf', title: 'Организовать PDF', description: 'Сортировка, поворот, удаление и извлечение страниц.' },
    ],
  },
};
