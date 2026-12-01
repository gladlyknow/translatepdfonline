import type { PdfToolLocale } from '@/config/pdf-tool-registry';

import type { PdfToolPageContent } from './pdf-tool-content';
import {
  ORGANIZE_EXTRA_LOCALES,
  SPLIT_EXTRA_LOCALES,
} from './page-pdf-tool-content-extra';

type SharedUploadCopy = {
  dropTitle: string;
  dropDescription: string;
  chooseFile: string;
  replaceFile: string;
  remove: string;
  pages: string;
  working: string;
  tryAgain: string;
  errors: Record<string, string>;
};

export type SplitPdfToolContent = SharedUploadCopy & {
  modeLabel: string;
  rangeMode: string;
  everyPageMode: string;
  rangeLabel: string;
  rangePlaceholder: string;
  rangeHelp: string;
  action: string;
  resultTitle: string;
  resultDescription: string;
  download: string;
  outputFiles: string;
};

export type OrganizePdfToolContent = SharedUploadCopy & {
  loadingPreview: string;
  selected: string;
  selectAll: string;
  clearSelection: string;
  rotateLeft: string;
  rotateRight: string;
  deleteSelected: string;
  duplicateSelected: string;
  extractSelected: string;
  saveOrganized: string;
  page: string;
  dragHint: string;
  moveEarlier: string;
  moveLater: string;
  resultTitle: string;
  download: string;
  extractResultTitle: string;
  downloadExtracted: string;
  continueEditing: string;
};

export type PagePdfToolContent<TTool> = PdfToolPageContent & { tool: TTool };

export const PAGE_PDF_TOOL_CONTENT: {
  split: Record<PdfToolLocale, PagePdfToolContent<SplitPdfToolContent>>;
  organize: Record<PdfToolLocale, PagePdfToolContent<OrganizePdfToolContent>>;
} = {
  split: {
    en: {
      metadata: {
        title: 'Split PDF Online — Extract Ranges or Every Page Privately',
        description:
          'Split a PDF by page ranges or export every page. Processing and ZIP creation stay in your browser with no account or upload.',
        keywords:
          'split PDF, extract PDF pages, separate PDF pages, PDF page range, private PDF splitter',
      },
      eyebrow: 'Browser-local PDF tool',
      title: 'Split a PDF by ranges or into individual pages',
      description:
        'Choose page groups such as 1-3, 5 and 8-10, or export every page separately. The resulting PDFs are packaged into one ZIP in your browser.',
      privacyNote:
        'Your PDF and the generated ZIP stay on this device. No account, credits or server upload.',
      tool: {
        dropTitle: 'Drop one PDF here',
        dropDescription: 'Choose a PDF up to 50 MB and 100 pages.',
        chooseFile: 'Choose a PDF',
        replaceFile: 'Choose another PDF',
        remove: 'Remove file',
        pages: 'pages',
        working: 'Creating split PDFs…',
        tryAgain: 'Split another PDF',
        modeLabel: 'How should this PDF be split?',
        rangeMode: 'Page ranges',
        everyPageMode: 'Every page',
        rangeLabel: 'Page groups',
        rangePlaceholder: '1-3, 5, 8-10',
        rangeHelp:
          'Separate groups with commas. Each group becomes one PDF inside the ZIP.',
        action: 'Split PDF',
        resultTitle: 'Your split PDFs are ready',
        resultDescription: 'One ZIP contains all generated PDF files.',
        download: 'Download ZIP',
        outputFiles: 'PDF files',
        errors: {
          NOT_PDF: 'Please choose a PDF file.',
          BAD_SIGNATURE: 'This file does not appear to be a valid PDF.',
          TOO_LARGE: 'The PDF must be 50 MB or less.',
          TOO_MANY_PAGES: 'This browser tool supports up to 100 pages.',
          PDF_HAS_NO_PAGES: 'The selected PDF does not contain any pages.',
          INVALID_PAGE_RANGE:
            'Enter valid pages within this document, for example 1-3, 5, 8-10.',
          DEFAULT:
            'We could not read this PDF. Password-protected or damaged files are not supported.',
        },
      },
      stepsTitle: 'How to split a PDF',
      steps: [
        {
          title: 'Choose a PDF',
          description: 'Add one file with up to 100 pages.',
        },
        {
          title: 'Choose the page groups',
          description: 'Enter ranges or select the every-page option.',
        },
        {
          title: 'Download one ZIP',
          description: 'Save all generated PDFs in a single download.',
        },
      ],
      limitsTitle: 'Current split limits',
      limits: [
        'One PDF up to 50 MB and 100 pages per operation.',
        'Ranges use visible page positions, starting at page 1.',
        'A page may appear in more than one range when you intentionally repeat it.',
        'Password-protected or damaged PDFs cannot be opened.',
      ],
      useCasesTitle: 'When PDF splitting helps',
      useCases: [
        {
          title: 'Submit selected sections',
          description:
            'Extract only the pages required by an application portal.',
        },
        {
          title: 'Separate invoices',
          description: 'Turn a combined batch into one document per invoice.',
        },
        {
          title: 'Share a chapter',
          description:
            'Package one or more page ranges without sending the full file.',
        },
      ],
      detailsTitle: 'Privacy and output behavior',
      details: [
        'Splitting and ZIP creation run in the current browser tab. Files are not sent to the Translate PDF Online server.',
        'Each output is rebuilt as a new PDF. Bookmarks, attachments, form behavior and digital signatures may not survive.',
      ],
      faqTitle: 'PDF split questions',
      faq: [
        {
          question: 'Are my files uploaded?',
          answer: 'No. The source PDF is read and split inside your browser.',
        },
        {
          question: 'What does 1-3, 5 create?',
          answer:
            'It creates one PDF containing pages 1 through 3 and another containing page 5, both inside one ZIP.',
        },
        {
          question: 'Can the same page appear twice?',
          answer:
            'Yes. Repeating a page in separate groups intentionally includes it in multiple output PDFs.',
        },
        {
          question: 'Why is the result a ZIP?',
          answer:
            'Browsers handle one intentional download more reliably than many automatic PDF downloads.',
        },
      ],
      relatedTitle: 'Continue working with your PDF',
      related: [
        {
          href: '/organize-pdf',
          title: 'Organize PDF pages',
          description: 'Reorder, rotate, delete, duplicate or extract pages.',
        },
        {
          href: '/merge-pdf',
          title: 'Merge PDFs',
          description: 'Combine several PDFs locally in your browser.',
        },
        {
          href: '/compress-pdf',
          title: 'Compress a PDF',
          description: 'Reduce file size with clear quality choices.',
        },
      ],
    },
    zh: {
      metadata: {
        title: '在线拆分 PDF — 按页码范围或逐页提取',
        description:
          '按页码范围拆分 PDF，或把每页单独导出。处理与 ZIP 打包均在浏览器本地完成，无需登录或上传。',
        keywords: 'PDF拆分,提取PDF页面,PDF分页,按页码拆分PDF,本地PDF工具',
      },
      eyebrow: '浏览器本地 PDF 工具',
      title: '按页码范围或逐页拆分 PDF',
      description:
        '输入 1-3、5、8-10 这样的页码组，或把每一页单独导出。生成的 PDF 会在浏览器本地打包为一个 ZIP。',
      privacyNote:
        'PDF 与生成的 ZIP 只留在这台设备上，无需账户、积分或上传服务器。',
      tool: {
        dropTitle: '将一个 PDF 拖到这里',
        dropDescription: '支持不超过 50 MB、100 页的 PDF。',
        chooseFile: '选择 PDF',
        replaceFile: '选择其他 PDF',
        remove: '移除文件',
        pages: '页',
        working: '正在生成拆分文件…',
        tryAgain: '拆分其他 PDF',
        modeLabel: '希望如何拆分？',
        rangeMode: '按页码范围',
        everyPageMode: '每页一个文件',
        rangeLabel: '页码组',
        rangePlaceholder: '1-3, 5, 8-10',
        rangeHelp: '用逗号分隔。每个页码组会生成一个 PDF，并放入 ZIP。',
        action: '开始拆分',
        resultTitle: '拆分后的 PDF 已生成',
        resultDescription: '所有生成的 PDF 已放入一个 ZIP。',
        download: '下载 ZIP',
        outputFiles: '个 PDF 文件',
        errors: {
          NOT_PDF: '请选择 PDF 文件。',
          BAD_SIGNATURE: '该文件不是有效的 PDF。',
          TOO_LARGE: 'PDF 大小不能超过 50 MB。',
          TOO_MANY_PAGES: '此浏览器工具最多处理 100 页。',
          PDF_HAS_NO_PAGES: '所选 PDF 中没有页面。',
          INVALID_PAGE_RANGE: '请输入文档范围内的有效页码，例如 1-3, 5, 8-10。',
          DEFAULT: '无法读取这个 PDF。暂不支持加密、受损或结构异常的文件。',
        },
      },
      stepsTitle: '如何拆分 PDF',
      steps: [
        { title: '选择 PDF', description: '添加一个不超过 100 页的文件。' },
        { title: '设置页码组', description: '输入范围，或选择每页单独导出。' },
        { title: '下载一个 ZIP', description: '一次保存全部生成的 PDF。' },
      ],
      limitsTitle: '当前拆分范围',
      limits: [
        '每次一个 PDF，大小不超过 50 MB、页数不超过 100 页。',
        '页码按页面显示顺序计算，从第 1 页开始。',
        '如果有意重复输入，同一页可以出现在多个输出文件中。',
        '无法打开需要密码或已经受损的 PDF。',
      ],
      useCasesTitle: '适合哪些场景',
      useCases: [
        { title: '提交指定章节', description: '只提取申请系统要求的页面。' },
        { title: '拆开发票', description: '把合并的凭证拆成多个独立文件。' },
        {
          title: '分享部分内容',
          description: '只打包需要的页码范围，不发送完整文件。',
        },
      ],
      detailsTitle: '隐私与输出说明',
      details: [
        '拆分和 ZIP 打包在当前浏览器标签页中完成，文件不会发送到 Translate PDF Online 服务器。',
        '每个输出都会重建为新 PDF，书签、附件、表单交互和数字签名可能无法保留。',
      ],
      faqTitle: 'PDF 拆分常见问题',
      faq: [
        {
          question: '文件会上传吗？',
          answer: '不会。源 PDF 在浏览器本地读取和拆分。',
        },
        {
          question: '输入 1-3, 5 会得到什么？',
          answer:
            '会生成一个包含第 1 至 3 页的 PDF，以及一个只含第 5 页的 PDF，并放入同一 ZIP。',
        },
        {
          question: '同一页可以重复吗？',
          answer: '可以。把同一页放在不同页码组中，会在多个输出 PDF 中保留它。',
        },
        {
          question: '为什么下载 ZIP？',
          answer: '与连续触发多个 PDF 下载相比，一次明确下载一个 ZIP 更稳定。',
        },
      ],
      relatedTitle: '继续处理 PDF',
      related: [
        {
          href: '/organize-pdf',
          title: '整理 PDF 页面',
          description: '排序、旋转、删除、复制或提取页面。',
        },
        {
          href: '/merge-pdf',
          title: '合并 PDF',
          description: '在浏览器本地组合多个 PDF。',
        },
        {
          href: '/compress-pdf',
          title: '压缩 PDF',
          description: '按明确的画质取舍减小文件。',
        },
      ],
    },
    ...SPLIT_EXTRA_LOCALES,
  },
  organize: {
    en: {
      metadata: {
        title:
          'Organize PDF Pages Online — Reorder, Rotate & Extract Privately',
        description:
          'Preview and organize PDF pages in your browser. Reorder, rotate, delete, duplicate or extract pages with no account or upload.',
        keywords:
          'organize PDF pages, reorder PDF, rotate PDF pages, delete PDF pages, extract PDF pages',
      },
      eyebrow: 'Browser-local PDF tool',
      title: 'Organize PDF pages before you share or archive them',
      description:
        'Preview every page, drag it into order, rotate, delete or duplicate it, and extract selected pages when you need a separate document.',
      privacyNote:
        'Your PDF and page previews stay in this browser tab. No account, credits or server upload.',
      tool: {
        dropTitle: 'Drop one PDF here',
        dropDescription: 'Choose a PDF up to 50 MB and 100 pages.',
        chooseFile: 'Choose a PDF',
        replaceFile: 'Choose another PDF',
        remove: 'Remove file',
        pages: 'pages',
        working: 'Building your PDF…',
        tryAgain: 'Organize another PDF',
        loadingPreview: 'Rendering page previews',
        selected: 'selected',
        selectAll: 'Select all',
        clearSelection: 'Clear selection',
        rotateLeft: 'Rotate left',
        rotateRight: 'Rotate right',
        deleteSelected: 'Delete',
        duplicateSelected: 'Duplicate',
        extractSelected: 'Extract selected',
        saveOrganized: 'Save organized PDF',
        page: 'Page',
        dragHint:
          'Drag cards to reorder. Keyboard users can use the arrow buttons.',
        moveEarlier: 'Move earlier',
        moveLater: 'Move later',
        resultTitle: 'Your organized PDF is ready',
        download: 'Download organized PDF',
        extractResultTitle: 'Your extracted pages are ready',
        downloadExtracted: 'Download extracted PDF',
        continueEditing: 'Continue editing pages',
        errors: {
          NOT_PDF: 'Please choose a PDF file.',
          BAD_SIGNATURE: 'This file does not appear to be a valid PDF.',
          TOO_LARGE: 'The PDF must be 50 MB or less.',
          TOO_MANY_PAGES: 'This browser tool supports up to 100 pages.',
          PDF_HAS_NO_PAGES: 'Keep at least one page in the output.',
          SELECT_PAGES: 'Select at least one page for this action.',
          DEFAULT:
            'We could not read this PDF. Password-protected or damaged files are not supported.',
        },
      },
      stepsTitle: 'How to organize PDF pages',
      steps: [
        {
          title: 'Choose a PDF',
          description: 'Load one document and wait for page previews.',
        },
        {
          title: 'Edit the page list',
          description: 'Drag, rotate, delete, duplicate or select pages.',
        },
        {
          title: 'Save or extract',
          description: 'Download the complete order or only selected pages.',
        },
      ],
      limitsTitle: 'Current organizer limits',
      limits: [
        'One PDF up to 50 MB and 100 pages per operation.',
        'Drag-and-drop and arrow controls both change page order.',
        'Rotation applies in 90-degree steps; duplicate pages can be edited independently.',
        'Password-protected or damaged PDFs cannot be opened.',
      ],
      useCasesTitle: 'When page organization helps',
      useCases: [
        {
          title: 'Fix scan order',
          description: 'Put pages back in sequence and rotate sideways scans.',
        },
        {
          title: 'Remove extra pages',
          description:
            'Delete blank pages or unrelated attachments before sharing.',
        },
        {
          title: 'Create an excerpt',
          description:
            'Select a useful subset and download it as a separate PDF.',
        },
      ],
      detailsTitle: 'Privacy and output behavior',
      details: [
        'Preview rendering and PDF rebuilding happen in the current browser tab. The file is not sent to the Translate PDF Online server.',
        'The output is a rebuilt PDF. Bookmarks, attachments, forms, links, layers and digital signatures may change or disappear.',
      ],
      faqTitle: 'PDF organizer questions',
      faq: [
        {
          question: 'Are page previews uploaded?',
          answer: 'No. PDF.js renders the thumbnails inside your browser.',
        },
        {
          question: 'How do I reorder pages?',
          answer: 'Drag a page card, or use its left and right arrow controls.',
        },
        {
          question: 'Does Extract selected change my full page list?',
          answer:
            'No. It downloads a separate PDF containing the selected cards in their current order.',
        },
        {
          question: 'Can I undo every edit?',
          answer:
            'Choose the original file again to reset all page changes. Keep the source until you verify the download.',
        },
      ],
      relatedTitle: 'Continue working with your PDF',
      related: [
        {
          href: '/split-pdf',
          title: 'Split a PDF',
          description: 'Export page groups or every page in one ZIP.',
        },
        {
          href: '/merge-pdf',
          title: 'Merge PDFs',
          description: 'Combine several PDFs locally in your browser.',
        },
        {
          href: '/compress-pdf',
          title: 'Compress a PDF',
          description: 'Reduce file size with clear quality choices.',
        },
      ],
    },
    zh: {
      metadata: {
        title: '在线整理 PDF 页面 — 排序、旋转、删除与提取',
        description:
          '在浏览器本地预览和整理 PDF 页面。支持排序、旋转、删除、复制与提取，无需账户或上传。',
        keywords: '整理PDF页面,PDF页面排序,旋转PDF,删除PDF页面,提取PDF页面',
      },
      eyebrow: '浏览器本地 PDF 工具',
      title: '分享或归档前，先整理 PDF 页面',
      description:
        '预览每一页，拖动调整顺序，旋转、删除或复制页面，也可以把选中的页面提取为独立文档。',
      privacyNote:
        'PDF 和页面预览只留在当前浏览器标签页，无需账户、积分或上传服务器。',
      tool: {
        dropTitle: '将一个 PDF 拖到这里',
        dropDescription: '支持不超过 50 MB、100 页的 PDF。',
        chooseFile: '选择 PDF',
        replaceFile: '选择其他 PDF',
        remove: '移除文件',
        pages: '页',
        working: '正在生成 PDF…',
        tryAgain: '整理其他 PDF',
        loadingPreview: '正在生成页面预览',
        selected: '页已选择',
        selectAll: '全选',
        clearSelection: '取消选择',
        rotateLeft: '向左旋转',
        rotateRight: '向右旋转',
        deleteSelected: '删除',
        duplicateSelected: '复制',
        extractSelected: '提取所选页面',
        saveOrganized: '保存整理后的 PDF',
        page: '第',
        dragHint: '拖动卡片调整顺序；键盘用户可以使用方向按钮。',
        moveEarlier: '向前移动',
        moveLater: '向后移动',
        resultTitle: '整理后的 PDF 已生成',
        download: '下载整理后的 PDF',
        extractResultTitle: '提取的页面已生成',
        downloadExtracted: '下载提取后的 PDF',
        continueEditing: '继续编辑页面',
        errors: {
          NOT_PDF: '请选择 PDF 文件。',
          BAD_SIGNATURE: '该文件不是有效的 PDF。',
          TOO_LARGE: 'PDF 大小不能超过 50 MB。',
          TOO_MANY_PAGES: '此浏览器工具最多处理 100 页。',
          PDF_HAS_NO_PAGES: '输出中至少需要保留一页。',
          SELECT_PAGES: '请先选择至少一页。',
          DEFAULT: '无法读取这个 PDF。暂不支持加密、受损或结构异常的文件。',
        },
      },
      stepsTitle: '如何整理 PDF 页面',
      steps: [
        { title: '选择 PDF', description: '加载一个文档并等待页面预览生成。' },
        {
          title: '编辑页面列表',
          description: '拖动、旋转、删除、复制或选择页面。',
        },
        {
          title: '保存或提取',
          description: '下载完整顺序，或只下载所选页面。',
        },
      ],
      limitsTitle: '当前整理范围',
      limits: [
        '每次一个 PDF，大小不超过 50 MB、页数不超过 100 页。',
        '拖放与方向按钮都可以改变页面顺序。',
        '每次旋转 90 度；复制后的页面可以独立编辑。',
        '无法打开需要密码或已经受损的 PDF。',
      ],
      useCasesTitle: '适合哪些场景',
      useCases: [
        {
          title: '修正扫描顺序',
          description: '把页面放回正确顺序，并旋转横置的扫描页。',
        },
        { title: '移除多余页面', description: '分享前删除空白页或无关附件。' },
        { title: '制作节选', description: '选择需要的页面，下载为单独 PDF。' },
      ],
      detailsTitle: '隐私与输出说明',
      details: [
        '页面预览和 PDF 重建都在当前浏览器标签页完成，文件不会发送到 Translate PDF Online 服务器。',
        '输出是重新构建的 PDF，书签、附件、表单、链接、图层和数字签名可能改变或丢失。',
      ],
      faqTitle: 'PDF 页面整理常见问题',
      faq: [
        {
          question: '页面预览会上传吗？',
          answer: '不会。缩略图由 PDF.js 在浏览器本地渲染。',
        },
        {
          question: '如何调整页面顺序？',
          answer: '拖动页面卡片，或使用卡片上的向前、向后按钮。',
        },
        {
          question: '提取所选页面会改变完整列表吗？',
          answer: '不会。它会按当前顺序生成一个只含所选页面的独立 PDF。',
        },
        {
          question: '如何撤销全部修改？',
          answer: '重新选择原文件即可重置页面；确认下载结果前请保留源文件。',
        },
      ],
      relatedTitle: '继续处理 PDF',
      related: [
        {
          href: '/split-pdf',
          title: '拆分 PDF',
          description: '按页码组或逐页导出一个 ZIP。',
        },
        {
          href: '/merge-pdf',
          title: '合并 PDF',
          description: '在浏览器本地组合多个 PDF。',
        },
        {
          href: '/compress-pdf',
          title: '压缩 PDF',
          description: '按明确的画质取舍减小文件。',
        },
      ],
    },
    ...ORGANIZE_EXTRA_LOCALES,
  },
};
