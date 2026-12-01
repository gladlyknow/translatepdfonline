import {
  isPdfToolLocale,
  PDF_TOOL_LOCALES,
  type PdfToolLocale,
} from '@/config/pdf-tool-registry';

import {
  COMPRESS_EXTRA_LOCALES,
  MERGE_EXTRA_LOCALES,
} from './pdf-tool-content-extra';

export { isPdfToolLocale, PDF_TOOL_LOCALES };
export type PdfToolKind = 'merge' | 'compress';

export type PdfToolContent = {
  metadata: { title: string; description: string; keywords: string };
  eyebrow: string;
  title: string;
  description: string;
  privacyNote: string;
  tool: {
    dropTitle: string;
    dropDescription: string;
    chooseFiles: string;
    addFiles: string;
    remove: string;
    moveUp: string;
    moveDown: string;
    clear: string;
    action: string;
    working: string;
    resultTitle: string;
    download: string;
    tryAgain: string;
    files: string;
    pages: string;
    originalSize: string;
    outputSize: string;
    saved: string;
    noReduction: string;
    progress: string;
    modeLabel: string;
    modes?: Record<
      'preserve-text' | 'balanced' | 'strong',
      { title: string; description: string }
    >;
    errors: Record<string, string>;
  };
  stepsTitle: string;
  steps: { title: string; description: string }[];
  limitsTitle: string;
  limits: string[];
  useCasesTitle: string;
  useCases: { title: string; description: string }[];
  detailsTitle: string;
  details: string[];
  faqTitle: string;
  faq: { question: string; answer: string }[];
  relatedTitle: string;
  related: { href: string; title: string; description: string }[];
};

export type PdfToolPageContent = Omit<PdfToolContent, 'tool'>;

export const PDF_TOOL_CONTENT: Record<
  PdfToolKind,
  Record<PdfToolLocale, PdfToolContent>
> = {
  merge: {
    en: {
      metadata: {
        title: 'Merge PDF Online — Private, Free & No Upload',
        description:
          'Combine up to 20 PDF files in your chosen order. Files stay in your browser and are not uploaded to our server.',
        keywords:
          'merge PDF, combine PDF files, join PDF online, private PDF merger',
      },
      eyebrow: 'Browser-local PDF tool',
      title: 'Merge PDF files in the order you choose',
      description:
        'Add two or more PDFs, arrange them, and download one combined document. This tool works locally in your browser—no account, credits, or server upload.',
      privacyNote:
        'Your selected files stay on this device while this page is open.',
      tool: {
        dropTitle: 'Drop PDF files here',
        dropDescription: 'Choose 2–20 PDFs, up to 100 MB in total.',
        chooseFiles: 'Choose PDF files',
        addFiles: 'Add more PDFs',
        remove: 'Remove',
        moveUp: 'Move up',
        moveDown: 'Move down',
        clear: 'Clear list',
        action: 'Merge PDFs',
        working: 'Combining pages…',
        resultTitle: 'Your merged PDF is ready',
        download: 'Download merged PDF',
        tryAgain: 'Merge another set',
        files: 'files',
        pages: 'pages',
        originalSize: 'Input size',
        outputSize: 'Merged size',
        saved: 'smaller',
        noReduction: 'File size can change when PDFs are rebuilt.',
        progress: 'Processing',
        modeLabel: 'Mode',
        errors: {
          NOT_PDF: 'Please choose PDF files only.',
          BAD_SIGNATURE: 'One of the files does not appear to be a valid PDF.',
          TOO_MANY_FILES: 'You can merge up to 20 files at a time.',
          TOO_LARGE: 'The combined input must be 100 MB or less.',
          MERGE_REQUIRES_TWO_FILES: 'Add at least two PDF files.',
          PDF_HAS_NO_PAGES: 'A selected PDF does not contain any pages.',
          DEFAULT:
            'We could not read one of these PDFs. Password-protected or damaged files are not supported.',
        },
      },
      stepsTitle: 'How to combine PDFs',
      steps: [
        {
          title: 'Add files',
          description: 'Select at least two PDF documents.',
        },
        {
          title: 'Set the order',
          description: 'Move files up or down before merging.',
        },
        {
          title: 'Download',
          description: 'Create and save the combined PDF locally.',
        },
      ],
      limitsTitle: 'What this merger supports',
      limits: [
        '2–20 PDF files and no more than 100 MB total per batch.',
        'Pages are copied in file order; the pages inside each file keep their order.',
        'Password-protected or damaged PDFs cannot be opened.',
        'Bookmarks, form behavior, attachments and digital signatures may not survive rebuilding.',
      ],
      useCasesTitle: 'Common ways to use PDF merge',
      useCases: [
        {
          title: 'Reports and appendices',
          description:
            'Join a report, exhibits and supporting material for one handoff.',
        },
        {
          title: 'Invoices and receipts',
          description:
            'Collect related records into a single monthly document.',
        },
        {
          title: 'Applications',
          description:
            'Combine a form, résumé and certificates in the requested order.',
        },
      ],
      detailsTitle: 'Privacy and output behavior',
      details: [
        'Merging runs in the current browser tab. The files are not sent to the Translate PDF Online server.',
        'The browser rebuilds the page tree into a new PDF. Check important forms, links and signatures after download.',
      ],
      faqTitle: 'PDF merge questions',
      faq: [
        {
          question: 'Are my PDFs uploaded?',
          answer:
            'No. This merge tool reads and combines them inside your browser.',
        },
        {
          question: 'Do I need an account?',
          answer:
            'No. Browser-local merge does not require sign-in or credits.',
        },
        {
          question: 'Can I change the file order?',
          answer:
            'Yes. Use the up and down controls before you start the merge.',
        },
        {
          question: 'Why will an encrypted PDF not merge?',
          answer:
            'This version cannot open password-protected PDFs. Remove the password in an authorized workflow first.',
        },
      ],
      relatedTitle: 'Continue working with your PDF',
      related: [
        {
          href: '/compress-pdf',
          title: 'Compress a PDF',
          description: 'Reduce a PDF locally with clear quality choices.',
        },
        {
          href: '/split-pdf',
          title: 'Split a PDF',
          description: 'Export page groups or every page in one ZIP.',
        },
        {
          href: '/organize-pdf',
          title: 'Organize PDF pages',
          description: 'Reorder, rotate, delete, duplicate or extract pages.',
        },
      ],
    },
    zh: {
      metadata: {
        title: '在线合并 PDF — 本地处理、免费、无需上传',
        description:
          '按指定顺序合并最多 20 个 PDF。文件只在浏览器本地处理，不上传到本站服务器。',
        keywords: 'PDF合并,在线合并PDF,合并PDF文件,本地PDF工具',
      },
      eyebrow: '浏览器本地 PDF 工具',
      title: '按指定顺序合并 PDF 文件',
      description:
        '添加两个或多个 PDF，调整文件顺序后下载一个合并文档。无需登录或积分，文件不会上传到本站服务器。',
      privacyNote: '所选文件仅在当前页面打开期间保留在这台设备上。',
      tool: {
        dropTitle: '将 PDF 文件拖到这里',
        dropDescription: '选择 2–20 个 PDF，总大小不超过 100 MB。',
        chooseFiles: '选择 PDF 文件',
        addFiles: '继续添加 PDF',
        remove: '移除',
        moveUp: '上移',
        moveDown: '下移',
        clear: '清空列表',
        action: '开始合并',
        working: '正在合并页面…',
        resultTitle: '合并后的 PDF 已生成',
        download: '下载合并 PDF',
        tryAgain: '合并其他文件',
        files: '个文件',
        pages: '页',
        originalSize: '输入大小',
        outputSize: '合并后大小',
        saved: '已减小',
        noReduction: '重建 PDF 后，文件大小可能发生变化。',
        progress: '处理进度',
        modeLabel: '模式',
        errors: {
          NOT_PDF: '请选择 PDF 文件。',
          BAD_SIGNATURE: '其中一个文件不是有效的 PDF。',
          TOO_MANY_FILES: '每次最多合并 20 个文件。',
          TOO_LARGE: '所选文件总大小不能超过 100 MB。',
          MERGE_REQUIRES_TWO_FILES: '请至少添加两个 PDF。',
          PDF_HAS_NO_PAGES: '所选 PDF 中没有可合并的页面。',
          DEFAULT: '无法读取其中一个 PDF。暂不支持加密、受损或结构异常的文件。',
        },
      },
      stepsTitle: '如何合并 PDF',
      steps: [
        { title: '添加文件', description: '选择至少两个 PDF 文档。' },
        { title: '调整顺序', description: '合并前将文件上移或下移。' },
        { title: '下载结果', description: '在本地生成并保存合并后的 PDF。' },
      ],
      limitsTitle: '当前支持范围',
      limits: [
        '每次 2–20 个 PDF，总大小不超过 100 MB。',
        '按文件列表顺序复制页面，每个文件内部页序保持不变。',
        '无法打开需要密码或已经受损的 PDF。',
        '重建后，书签、表单交互、附件和数字签名可能无法保留。',
      ],
      useCasesTitle: '适合哪些场景',
      useCases: [
        {
          title: '报告与附件',
          description: '把正文、附录和证明材料整理成一个交付文件。',
        },
        {
          title: '发票与收据',
          description: '把同一月份或同一项目的凭证集中归档。',
        },
        { title: '申请材料', description: '按要求组合表格、简历和证书。' },
      ],
      detailsTitle: '隐私与输出说明',
      details: [
        '合并在当前浏览器标签页内完成，文件不会发送到 Translate PDF Online 服务器。',
        '浏览器会把页面树重建为新 PDF。下载后请复核重要表单、链接和签名。',
      ],
      faqTitle: 'PDF 合并常见问题',
      faq: [
        {
          question: '文件会上传吗？',
          answer: '不会。此工具在浏览器中读取并合并文件。',
        },
        {
          question: '需要注册或积分吗？',
          answer: '不需要。浏览器本地合并不要求登录，也不消耗积分。',
        },
        {
          question: '可以调整文件顺序吗？',
          answer: '可以。开始合并前使用上移、下移按钮调整顺序。',
        },
        {
          question: '为什么加密 PDF 不能合并？',
          answer:
            '当前版本不能打开密码保护的 PDF。请在有权限的前提下先解除密码。',
        },
      ],
      relatedTitle: '继续处理 PDF',
      related: [
        {
          href: '/compress-pdf',
          title: '压缩 PDF',
          description: '在本地减小 PDF，并明确选择画质与可编辑性。',
        },
        {
          href: '/split-pdf',
          title: '拆分 PDF',
          description: '按页码组或逐页导出一个 ZIP。',
        },
        {
          href: '/organize-pdf',
          title: '整理 PDF 页面',
          description: '排序、旋转、删除、复制或提取页面。',
        },
      ],
    },
    ...MERGE_EXTRA_LOCALES,
  },
  compress: {
    en: {
      metadata: {
        title: 'Compress PDF Online — Private Browser Processing',
        description:
          'Reduce a PDF locally in your browser. Choose text-preserving rewrite or image-based compression with clear quality tradeoffs.',
        keywords:
          'compress PDF, reduce PDF size, PDF optimizer, private PDF compression',
      },
      eyebrow: 'Browser-local PDF tool',
      title: 'Compress a PDF with a mode you can understand',
      description:
        'Choose whether to keep selectable text or rebuild pages as smaller images. Processing stays in your browser and the result shows the actual size change.',
      privacyNote:
        'Your PDF stays on this device. No account, credits, or server upload.',
      tool: {
        dropTitle: 'Drop one PDF here',
        dropDescription: 'Choose a PDF up to 50 MB and 100 pages.',
        chooseFiles: 'Choose a PDF',
        addFiles: 'Choose another PDF',
        remove: 'Remove',
        moveUp: 'Move up',
        moveDown: 'Move down',
        clear: 'Remove file',
        action: 'Compress PDF',
        working: 'Compressing PDF…',
        resultTitle: 'Compression finished',
        download: 'Download compressed PDF',
        tryAgain: 'Compress another PDF',
        files: 'file',
        pages: 'pages',
        originalSize: 'Original size',
        outputSize: 'Output size',
        saved: 'saved',
        noReduction:
          'This PDF was already optimized; the selected mode did not make it smaller.',
        progress: 'Pages processed',
        modeLabel: 'Compression mode',
        modes: {
          'preserve-text': {
            title: 'Preserve text',
            description:
              'Rewrites PDF objects. Keeps selectable text, links and page quality, but savings may be small or zero.',
          },
          balanced: {
            title: 'Balanced visual',
            description:
              'Tries a 120 DPI JPEG copy. It is used only when smaller; selectable text is then removed.',
          },
          strong: {
            title: 'Strong visual',
            description:
              'Tries a 96 DPI JPEG copy. It is used only when smaller and has clearer quality loss.',
          },
        },
        errors: {
          NOT_PDF: 'Please choose a PDF file.',
          BAD_SIGNATURE: 'This file does not appear to be a valid PDF.',
          TOO_LARGE: 'The PDF must be 50 MB or less.',
          TOO_MANY_PAGES: 'This browser tool supports up to 100 pages per PDF.',
          PDF_HAS_NO_PAGES: 'The selected PDF does not contain any pages.',
          DEFAULT:
            'We could not read this PDF. Password-protected or damaged files are not supported.',
        },
      },
      stepsTitle: 'How to reduce PDF size',
      steps: [
        {
          title: 'Choose a PDF',
          description: 'Add one file up to 50 MB and 100 pages.',
        },
        {
          title: 'Choose a mode',
          description:
            'Keep text or trade editability for a smaller visual copy.',
        },
        {
          title: 'Check and download',
          description:
            'Review the actual before-and-after size, then save the result.',
        },
      ],
      limitsTitle: 'Choose the right compression mode',
      limits: [
        'No mode replaces the source with a larger result; the original PDF is returned when a candidate is not smaller.',
        'When balanced or strong compression succeeds, each page becomes an image and selectable text is removed.',
        'Image modes do not preserve forms, links, annotations, layers or digital signatures.',
        'Already optimized or mostly text-only PDFs may not become smaller.',
      ],
      useCasesTitle: 'When PDF compression helps',
      useCases: [
        {
          title: 'Email attachments',
          description:
            'Reduce scanned documents before sending when an attachment limit applies.',
        },
        {
          title: 'Portal uploads',
          description:
            'Prepare a visual copy for a form with a strict file-size limit.',
        },
        {
          title: 'Archive previews',
          description:
            'Create lighter reference copies while keeping the original separately.',
        },
      ],
      detailsTitle: 'Important output behavior',
      details: [
        'Use Preserve text for contracts, forms and searchable documents. It may report no reduction when the source is already efficient.',
        'Use a visual mode only when smaller size matters more than text selection and interactive features. Keep the original file.',
      ],
      faqTitle: 'PDF compression questions',
      faq: [
        {
          question: 'Does the PDF leave my device?',
          answer: 'No. This compression tool runs in the current browser tab.',
        },
        {
          question: 'Which mode keeps searchable text?',
          answer:
            'Preserve text keeps the existing text and interactive content where the PDF library can rewrite it.',
        },
        {
          question: 'Why did the size not change?',
          answer:
            'Many PDFs already use compressed images and efficient object streams. If the selected mode creates a larger candidate, this tool returns the original PDF instead.',
        },
        {
          question: 'Do visual modes keep forms or signatures?',
          answer:
            'No. They render each page into a flat JPEG image, so interactive content and digital signatures are removed.',
        },
      ],
      relatedTitle: 'Continue working with your PDF',
      related: [
        {
          href: '/merge-pdf',
          title: 'Merge PDFs',
          description: 'Combine several PDFs locally in your browser.',
        },
        {
          href: '/split-pdf',
          title: 'Split a PDF',
          description: 'Export page groups or every page in one ZIP.',
        },
        {
          href: '/organize-pdf',
          title: 'Organize PDF pages',
          description: 'Reorder, rotate, delete, duplicate or extract pages.',
        },
      ],
    },
    zh: {
      metadata: {
        title: '在线压缩 PDF — 浏览器本地处理',
        description:
          '在浏览器本地减小 PDF。可选择保留文字重写，或在明确了解画质和可编辑性影响后使用图像压缩。',
        keywords: 'PDF压缩,在线压缩PDF,减小PDF大小,本地PDF工具',
      },
      eyebrow: '浏览器本地 PDF 工具',
      title: '按实际用途选择 PDF 压缩方式',
      description:
        '可以保留可选择文字，也可以把页面重建为更小的图片。处理在浏览器本地完成，结果会显示真实的大小变化。',
      privacyNote: 'PDF 不会离开这台设备；无需注册、积分或上传服务器。',
      tool: {
        dropTitle: '将一个 PDF 拖到这里',
        dropDescription: '支持不超过 50 MB、100 页的 PDF。',
        chooseFiles: '选择 PDF',
        addFiles: '选择其他 PDF',
        remove: '移除',
        moveUp: '上移',
        moveDown: '下移',
        clear: '移除文件',
        action: '开始压缩',
        working: '正在压缩 PDF…',
        resultTitle: '压缩处理已完成',
        download: '下载压缩后的 PDF',
        tryAgain: '压缩其他 PDF',
        files: '个文件',
        pages: '页',
        originalSize: '原始大小',
        outputSize: '输出大小',
        saved: '已节省',
        noReduction: '该 PDF 已经做过优化；当前模式没有生成更小的文件。',
        progress: '已处理页面',
        modeLabel: '压缩方式',
        modes: {
          'preserve-text': {
            title: '保留文字',
            description:
              '重写 PDF 对象，保留可选择文字、链接和页面清晰度；体积可能只减少少量或不变。',
          },
          balanced: {
            title: '均衡图像',
            description:
              '尝试生成约 120 DPI 的 JPEG 副本；仅在更小时采用，采用后文字不可选择。',
          },
          strong: {
            title: '强力图像',
            description:
              '尝试生成约 96 DPI 的 JPEG 副本；仅在更小时采用，画质损失更明显。',
          },
        },
        errors: {
          NOT_PDF: '请选择 PDF 文件。',
          BAD_SIGNATURE: '该文件不是有效的 PDF。',
          TOO_LARGE: 'PDF 大小不能超过 50 MB。',
          TOO_MANY_PAGES: '此浏览器工具最多处理 100 页。',
          PDF_HAS_NO_PAGES: '所选 PDF 中没有页面。',
          DEFAULT: '无法读取这个 PDF。暂不支持加密、受损或结构异常的文件。',
        },
      },
      stepsTitle: '如何减小 PDF 大小',
      steps: [
        {
          title: '选择 PDF',
          description: '添加一个不超过 50 MB、100 页的文件。',
        },
        {
          title: '选择方式',
          description: '决定保留文字，还是用可编辑性换取更小的视觉副本。',
        },
        {
          title: '检查并下载',
          description: '查看处理前后的真实大小，再保存结果。',
        },
      ],
      limitsTitle: '如何选择压缩方式',
      limits: [
        '所有方式都不会用更大的结果替换源文件；候选结果不够小时会返回原 PDF。',
        '“均衡图像”或“强力图像”压缩成功时，每页会变成图片，文字无法再选择。',
        '图像模式不保留表单、链接、批注、图层和数字签名。',
        '已经优化过或以文字为主的 PDF，体积可能不会继续减小。',
      ],
      useCasesTitle: '哪些场景适合压缩',
      useCases: [
        {
          title: '邮件附件',
          description: '附件大小受限时，先减小扫描文档体积。',
        },
        {
          title: '系统上传',
          description: '为有严格大小限制的表单准备视觉副本。',
        },
        {
          title: '预览归档',
          description: '生成轻量参考副本，同时单独保存原文件。',
        },
      ],
      detailsTitle: '重要输出说明',
      details: [
        '合同、表单和可检索文档优先选择“保留文字”。源文件已经很高效时，可能不会变小。',
        '只有在体积比文字选择和交互功能更重要时才使用图像模式，并保留原文件。',
      ],
      faqTitle: 'PDF 压缩常见问题',
      faq: [
        {
          question: 'PDF 会离开我的设备吗？',
          answer: '不会。此工具在当前浏览器标签页中完成压缩。',
        },
        {
          question: '哪个模式保留可搜索文字？',
          answer: '“保留文字”会尽量保留现有文字和交互内容。',
        },
        {
          question: '为什么体积没有变化？',
          answer:
            '很多 PDF 已经使用压缩图片和高效对象流；如果所选方式生成的候选文件更大，工具会改为返回原 PDF。',
        },
        {
          question: '图像模式保留表单或签名吗？',
          answer:
            '不保留。每一页会变成扁平 JPEG 图片，交互内容和数字签名会被移除。',
        },
      ],
      relatedTitle: '继续处理 PDF',
      related: [
        {
          href: '/merge-pdf',
          title: '合并 PDF',
          description: '在浏览器本地组合多个 PDF。',
        },
        {
          href: '/split-pdf',
          title: '拆分 PDF',
          description: '按页码组或逐页导出一个 ZIP。',
        },
        {
          href: '/organize-pdf',
          title: '整理 PDF 页面',
          description: '排序、旋转、删除、复制或提取页面。',
        },
      ],
    },
    ...COMPRESS_EXTRA_LOCALES,
  },
};
