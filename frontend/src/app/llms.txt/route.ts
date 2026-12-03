import { livePdfTools } from '@/config/pdf-tool-registry';
import { canonicalSiteOrigin } from '@/config/seo-routes';

/**
 * GET /llms.txt — llmstxt.org compliant index for AI search engines and agents.
 */
export async function GET(request: Request) {
  void request;
  const base = canonicalSiteOrigin;
  const localTools = livePdfTools
    .filter((tool) => tool.llmsVisible && tool.processing === 'browser-local')
    .map(
      (tool) =>
        `- [${tool.navigation.en.title}](${base}${tool.path}): Browser-local utility (${tool.limits}). No account or credits required; files stay on your device. ${tool.outputRisks}`
    )
    .join('\n');

  const serverToolDescriptions: Record<string, string> = {
    'pdf-to-text':
      'Extract editable text from digital and scanned PDFs (~37.5 MB raw / 50 MB Base64) into Word (DOCX, default) or PDF across 10 languages. Requires sign-in and credits.',
    'pdf-to-word-doc':
      'Convert digital or scanned PDFs (up to 50 MB) into editable Microsoft Word (.docx) with best-effort paragraph and table reconstruction. Requires sign-in and credits.',
    'pdf-to-md':
      'Convert digital or scanned PDFs (up to 50 MB) into structured Markdown (.md) preserving headings, lists, and tables where supported. Requires sign-in and credits.',
    'pdf-to-excel':
      'Extract tables and numeric data from digital or scanned PDFs (up to 50 MB) into editable Excel (.xlsx) spreadsheets. Requires sign-in and credits.',
    'image-to-text':
      'Recognize text from PNG, JPG, WebP, and BMP photos or screenshots (~37.5 MB raw) into editable Word (DOCX, default) or PDF across 10 languages. Requires sign-in and credits.',
    'jpg-to-word':
      'Convert scanned JPG, PNG, and WebP document photos (up to 50 MB) into editable Microsoft Word (.docx) using cloud OCR. Requires sign-in and credits.',
  };

  const serverTools = livePdfTools
    .filter((tool) => tool.llmsVisible && tool.processing === 'server')
    .map(
      (tool) =>
        `- [${tool.navigation.en.title}](${base}${tool.path}): ${serverToolDescriptions[tool.id] ?? 'Cloud OCR and document conversion workflow; requires sign-in and current account credits.'}`
    )
    .join('\n');

  const content = `# TranslatePDFOnline — PDF Translation, OCR, and Document Tools

> A PDF workspace combining browser-local PDF utilities (no upload, no account) with cloud AI document translation, OCR conversion, and document comparison across 10 languages: English, Chinese, Spanish, French, German, Italian, Japanese, Korean, Russian, and Greek. Cloud translation uses layout-aware, best-effort formatting where the document and export format support it.

## Browser-Local PDF Utilities (No Upload, No Account)

${localTools}

## Cloud OCR, Translation & Document Workflows

- [OCR PDF Translator](${base}/ocrtranslator): Translate digital PDFs, scanned PDFs, and images (PNG, JPG, WebP, BMP) across 10 languages into editable Word (DOCX, default) or layout-preserved PDF, with an embedded-image OCR toggle (on by default) and on-demand side-by-side comparison.
${serverTools}
- [Document Comparison](${base}/contract-comparison): Compare an original and revised document (PDF, DOC, DOCX, WPS, PNG, JPG, BMP, TIFF up to 50 MB each) to review text additions, deletions, and edits side by side.

## Documentation & Guides

- [Documentation Hub](${base}/docs): Task-based workspace guide covering processing location, limits, and data handling.
- [OCR Document Translator Guide](${base}/docs/ocr-workbench): Step-by-step instructions for PDF/image translation, image-text OCR toggle, DOCX/PDF output selection, and side-by-side comparison.
- [Upload & Preparation Guide](${base}/docs/upload): Upload size limits (~37.5 MB raw / 50 MB Base64 for document translation), page ranges, and scan quality preparation.
- [PDF to Text Guide](${base}/docs/pdf-to-text): Extracting editable text from digital and scanned PDFs into DOCX or PDF.
- [Image to Text Guide](${base}/docs/image-to-text): Running OCR on PNG, JPG, BMP, and WebP images.
- [Document Comparison Guide](${base}/docs/contract-comparison): Supported formats, account isolation, and manual verification boundaries.
- [REST API Documentation](${base}/docs/api): Programmatic PDF translation with API keys (\`Authorization: Bearer <key>\` or \`X-API-Key\`).

## REST API & Machine-Readable Specs

- [OpenAPI 3.0 Specification](${base}/.well-known/openapi.json): Endpoints for \`/api/v1/upload/presigned\`, \`/api/v1/upload/presigned/complete\`, \`/api/v1/translate\`, and \`/api/v1/tasks/{taskId}\`.
- [Full Context for LLMs](${base}/llms-full.txt): Consolidated specification tables, limits, and product boundaries in one document.

## Product Boundaries

- Sign-in is required for cloud translation, OCR, conversion, and comparison processing. The 4 browser-local utilities listed above require no account and do not upload files.
- Cloud workflows consume credits. Estimated credit cost is shown before a task starts and rates are listed on the pricing page.
- Practical API limit for document translation is 50 MB after Base64 encoding (~37.5 MB raw binary). Split or compress larger PDFs locally first.
- Password-protected files, handwriting, low-resolution scans, unusual fonts, and complex tables may require preprocessing or manual review.
- Layout and formatting preservation are best effort, not guaranteed for every PDF.
- Uploaded and generated objects in cloud storage are scheduled for automatic deletion after approximately seven days, subject to the published privacy policy and legal requirements.

## Trust, Company & Legal

- [Home](${base}/)
- [About TranslatePDFOnline](${base}/about)
- [Security & Data Handling](${base}/security)
- [Pricing](${base}/pricing)
- [Blog](${base}/blog)
- [Privacy Policy](${base}/privacy-policy)
- [Terms of Service](${base}/terms-of-service)
- Contact: hello@translatepdfonline.com
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
