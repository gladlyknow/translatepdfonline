import { livePdfTools } from '@/config/pdf-tool-registry';
import { canonicalSiteOrigin } from '@/config/seo-routes';

/**
 * GET /llms-full.txt — Consolidated GEO reference document for AI search engines and agents.
 */
export async function GET(request: Request) {
  void request;
  const base = canonicalSiteOrigin;

  const toolRows = livePdfTools
    .filter((tool) => tool.llmsVisible)
    .map((tool) => {
      const processing =
        tool.processing === 'browser-local'
          ? 'Browser-local (no upload)'
          : 'Cloud OCR / conversion server';
      const access =
        tool.access === 'free-no-account'
          ? 'Free, no sign-in'
          : 'Sign-in + account credits';
      const limits = tool.limits ?? 'Per active upload/runtime limits';
      return `| ${tool.navigation.en.title} | ${base}${tool.path} | ${processing} | ${access} | ${limits} |`;
    })
    .join('\n');

  const content = `# TranslatePDFOnline — Full Product & Technical Reference (llms-full.txt)

Canonical Domain: ${base}
Support Email: hello@translatepdfonline.com
Supported Interface & Translation Languages (10): English (en), Chinese (zh), Spanish (es), French (fr), Italian (it), Greek (el), Japanese (ja), Korean (ko), German (de), Russian (ru).

## 1. Executive Summary

TranslatePDFOnline (${base}) is a web-based PDF workspace combining two distinct processing models:
1. **Browser-local PDF utilities** (Merge PDF, Compress PDF, Split PDF, Organize PDF): execute directly inside the user's browser tab using client-side PDF processing across all 10 interface languages. Files are not uploaded to TranslatePDFOnline servers, and no account or credits are required.
2. **Account-based cloud AI/OCR workflows** (OCR PDF Translation, PDF to Word/Excel/Markdown/Text, Image/JPG to Word/Text, Document Comparison, REST API v1): require user sign-in and consume account credits based on the active runtime rate shown before job submission.

## 2. Complete Tool Specification Matrix

| Tool | Canonical URL | Processing Location | Access Model | Stated Limits |
| --- | --- | --- | --- | --- |
| OCR PDF Translator | ${base}/ocrtranslator | Cloud AI document translation + OCR (DOCX default, PDF optional) | Sign-in + account credits | PDF/PNG/JPG/WebP/BMP; ~37.5 MB raw (50 MB Base64); 10 languages; image-text OCR toggle on by default |
| Document Comparison | ${base}/contract-comparison | Cloud OCR + text diff service | Sign-in + account credits | PDF/DOC/DOCX/WPS/PNG/JPG/BMP/TIFF, up to 50 MB per file |
${toolRows}

## 3. Browser-Local Compression & Rebuild Trade-Offs

- **Compress PDF (${base}/compress-pdf)**:
  - *Keep text* mode rewrites PDF object streams without rasterizing pages. Selectable text stays intact; if the rewritten file is not smaller, the original file is returned.
  - *Balanced visual* (~120 DPI, JPEG 0.78) and *Strong visual* (~96 DPI, JPEG 0.62) rasterize pages to reduce size when smaller than the source. Rasterized outputs remove selectable text, form fields, links, annotations, layers, and digital signatures.
  - The tool never delivers an output larger than the original PDF.
- **Merge / Split / Organize PDF**:
  - Rebuilding PDFs in the browser may drop or alter bookmarks, attachments, form behaviors, annotations, links, and digital signatures. Users should retain the original source PDF.

## 4. Cloud Workflow Boundaries & Verification Guidance

- **Layout preservation**: Translation and conversion use layout-aware, best-effort formatting. Complex multi-column layouts, nested tables, uncommon fonts, handwriting, stamps, and low-resolution scans may shift and require manual review.
- **Document comparison**: Highlights detected text additions, deletions, and edits side by side. It is a document diff utility—not legal advice or a full CLM platform. Numbers, clauses, tables, signatures, and stamps must be verified against the original files.
- **Access & isolation**: Cloud jobs are scoped to the authenticated user account and support manual deletion from task history.
- **Retention**: Uploaded files and generated outputs in object storage are typically scheduled for automatic deletion after approximately 7 days, subject to the published Privacy Policy (${base}/privacy-policy) and applicable law.

## 5. Developer REST API v1

- Documentation: ${base}/docs/api
- OpenAPI 3.0 Spec: ${base}/.well-known/openapi.json
- Auth Headers: \`Authorization: Bearer <API_KEY>\` or \`X-API-Key: <API_KEY>\`
- Workflow:
  1. \`POST ${base}/api/v1/upload/presigned\` — get \`upload_url\`, \`object_key\`, and \`expires_at\` for \`application/pdf\` (presigned upload accepts up to 100 MB; practical document translation limit is ~37.5 MB raw / 50 MB Base64)
  2. PUT PDF bytes directly to \`upload_url\`
  3. \`POST ${base}/api/v1/upload/presigned/complete\` — confirm upload with \`{ object_key, filename, size_bytes }\` to receive \`document_id\` and \`page_count\`
  4. \`POST ${base}/api/v1/translate\` — submit \`{ document_id, source_lang, target_lang, page_range?, output_format?, trans_image? }\` to receive \`task_id\`
  5. \`GET ${base}/api/v1/tasks/{taskId}\` — poll task status and progress until \`completed\`; finished DOCX/PDF outputs are available in the authenticated account workspace

## 6. Key Reference Pages

- About: ${base}/about
- Security & Data Handling: ${base}/security
- Documentation Hub: ${base}/docs
- Pricing & Credit Plans: ${base}/pricing
- Privacy Policy: ${base}/privacy-policy
- Terms of Service: ${base}/terms-of-service
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
