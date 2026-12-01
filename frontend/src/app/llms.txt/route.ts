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

  const serverTools = livePdfTools
    .filter((tool) => tool.llmsVisible && tool.processing === 'server')
    .map(
      (tool) =>
        `- [${tool.navigation.en.title}](${base}${tool.path}): Server-based OCR and document conversion workflow; requires sign-in and current account credits.`
    )
    .join('\n');

  const content = `# TranslatePDFOnline — PDF Translation, OCR, and Document Tools

> A PDF workspace for translation, OCR, conversion, comparison, and browser-local document utilities. The translation workflow uses layout-aware, best-effort formatting where the document and export format support it. The interface currently supports English, Chinese, Spanish, French, German, Italian, Japanese, Korean, Russian, and Greek.

## Browser-Local PDF Utilities (No Upload, No Account)

${localTools}

## Cloud OCR, Translation & Document Workflows

- [OCR PDF Translator](${base}/ocrtranslator): Translate digital and scanned PDFs across 10 languages with interactive OCR review and PDF, Markdown, or HTML export.
${serverTools}
- [Document Comparison](${base}/contract-comparison): Compare an original and revised document (PDF, DOC, DOCX, WPS, PNG, JPG, BMP, TIFF up to 50 MB each) to review text additions, deletions, and edits side by side.

## Documentation & Guides

- [Documentation Hub](${base}/docs): Task-based workspace guide covering processing location, limits, and data handling.
- [OCR Workbench Guide](${base}/docs/ocr-workbench): Step-by-step instructions for OCR translation, proofing, and PDF/Markdown/HTML exports.
- [Upload & Preparation Guide](${base}/docs/upload): Upload size limits, page ranges, and scan quality preparation for OCR translation.
- [PDF to Text Guide](${base}/docs/pdf-to-text): Extracting editable text from digital and scanned PDFs.
- [Image to Text Guide](${base}/docs/image-to-text): Running OCR on PNG, JPG, BMP, and WebP images.
- [Document Comparison Guide](${base}/docs/contract-comparison): Supported formats, account isolation, and manual verification boundaries.
- [REST API Documentation](${base}/docs/api): Programmatic PDF translation with API keys (\`Authorization: Bearer <key>\` or \`X-API-Key\`).

## REST API & Machine-Readable Specs

- [OpenAPI 3.0 Specification](${base}/.well-known/openapi.json): Endpoints for \`/api/v1/upload/presigned\`, \`/api/v1/translate\`, \`/api/v1/tasks/{taskId}\`, and \`/api/v1/tasks/{taskId}/markdown\`.
- [Full Context for LLMs](${base}/llms-full.txt): Consolidated specification tables, limits, and product boundaries in one document.

## Product Boundaries

- Sign-in is required for translation, OCR, conversion, and comparison processing. The browser-local utilities listed above are the stated exceptions.
- Processing for cloud workflows uses credits. Current rates and any active introductory offers are displayed before a task starts and on the pricing page.
- Password-protected files, handwriting, low-resolution scans, unusual fonts, and complex tables may require preprocessing or manual review.
- Layout and formatting preservation are best effort, not guaranteed for every PDF.
- Uploaded and generated objects are normally scheduled for deletion after approximately seven days, subject to the published privacy policy and legal requirements.

## Trust, Company & Legal

- [Home](${base})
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
