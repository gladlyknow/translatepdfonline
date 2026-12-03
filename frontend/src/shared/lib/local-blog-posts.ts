export type LocalBlogPost = {
  id: string;
  slug: string;
  title: string;
  description: string;
  categories: string;
  authorName: string;
  image: string | null;
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

const UUID_LIKE_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isLowQualityTestPost(post: {
  slug?: string | null;
  title?: string | null;
  description?: string | null;
  content?: string | null;
}): boolean {
  const combined = `${post.title ?? ''}\n${post.description ?? ''}`;
  if (/#{4,}/.test(combined)) return true;
  if (/^\s*tell you\s*,?\s*how to translate/i.test(post.title ?? '')) return true;
  return false;
}

export function sanitizeCategoryLabel(
  raw: string | null | undefined,
  fallback = 'PDF Guide'
): string {
  if (!raw) return fallback;
  const first = raw
    .split(',')
    .map((s) => s.trim())
    .find((s) => Boolean(s) && !UUID_LIKE_RE.test(s));
  return first || fallback;
}

export function sanitizeAuthorLabel(raw: string | null | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || UUID_LIKE_RE.test(trimmed)) {
    return 'TranslatePDFOnline Editorial Team';
  }
  return trimmed;
}

export const LOCAL_BLOG_POSTS: readonly LocalBlogPost[] = [
  {
    id: 'local-translatepdfonline-complete-guide',
    slug: 'translatepdfonline-complete-guide',
    title:
      'TranslatePDFOnline Guide: PDF Translation, OCR Review, Local PDF Tools & REST API',
    description:
      'A factual walkthrough of TranslatePDFOnline — cloud OCR PDF translation across 10 languages, document conversion and comparison, browser-local merge/compress/split/organize utilities, and the developer REST API.',
    categories: 'PDF Translation, OCR, API, Document Tools',
    authorName: 'TranslatePDFOnline Editorial Team',
    image: null,
    createdAt: new Date('2026-12-01T00:00:00Z'),
    updatedAt: new Date('2026-12-03T00:00:00Z'),
    content: `When a PDF arrives in another language—or needs to be merged, compressed, split, converted, or compared before delivery—switching between disconnected utilities slows down the entire workflow.

**TranslatePDFOnline** organizes these everyday PDF jobs inside one web workspace with explicit boundaries between **browser-local PDF tools** (no upload, no account) and **account-based cloud OCR, translation, conversion, and comparison services**.

---

## 1. Two Clear Processing Models

Not every PDF task requires uploading a document to a server. TranslatePDFOnline separates workflows by where files are processed:

| Workflow Group | Tools Included | Processing Location | Access & Billing |
| --- | --- | --- | --- |
| **Browser-Local Utilities** | [Merge PDF](/merge-pdf), [Compress PDF](/compress-pdf), [Split PDF](/split-pdf), [Organize PDF](/organize-pdf) | Current browser tab (files stay on your device) | No account or credits required |
| **Cloud OCR & Translation** | [OCR PDF Translator](/ocrtranslator), [PDF to Text](/pdf-to-text), [PDF to Word](/pdf-to-word-doc), [PDF to Excel](/pdf-to-excel), [PDF to Markdown](/pdf-to-md), [Image to Text](/image-to-text), [JPG & Photo to Word](/jpg-to-word) | Cloud OCR and conversion workers (HTTPS in transit) | Sign-in required; uses current account credits |
| **Document Diff & API** | [Document Comparison](/contract-comparison), [REST API v1](/docs/api) | Cloud text extraction and job queue | Sign-in / API key required; uses current account credits |

---

## 2. Supported Languages (10 Languages, Bidirectional)

TranslatePDFOnline's interface and translation workflows currently support **10 languages**:

| Code | Language | Code | Language |
| --- | --- | --- | --- |
| \`en\` | English | \`ja\` | 日本語 |
| \`zh\` | 中文 | \`ko\` | 한국어 |
| \`es\` | Español | \`de\` | Deutsch |
| \`fr\` | Français | \`ru\` | Русский |
| \`it\` | Italiano | \`el\` | Ελληνικά |

---

## 3. Browser-Local PDF Utilities (No Upload Required)

If you only need structural changes before translating or sharing a document, four utilities run entirely inside your browser tab:

- **[Merge PDF](/merge-pdf)**: Combine 2–20 PDFs (up to 100 MB total), reorder files, and download a single combined PDF.
- **[Compress PDF](/compress-pdf)**: Choose between *Keep text* (rewrites object streams without rasterizing) and *Balanced* or *Strong visual* modes (explicitly trades selectable text and interactive elements for smaller size; never delivers a file larger than the original).
- **[Split PDF](/split-pdf)**: Export custom page ranges (such as \`1-3, 5, 8-10\`) or split every page into a single ZIP download.
- **[Organize PDF](/organize-pdf)**: Drag to reorder pages, rotate in 90-degree increments, delete, duplicate, or extract selected pages.

Because browser-side rebuilding constructs a new PDF structure, bookmarks, attachments, interactive forms, and digital signatures may change or be removed—keep a backup copy of your original file.

---

## 4. Cloud OCR Translation, Conversion & Comparison

### OCR PDF Translator (\`/ocrtranslator\`)
Upload a digital PDF, scanned PDF, or image (practical limit ~37.5 MB raw / 50 MB Base64), select source (or auto-detect) and target languages, and optionally limit the page range. Tasks default to editable **Word (DOCX)** with an optional **PDF** output mode, and include a toggle to translate text inside embedded images (enabled by default for scans). Open on-demand side-by-side comparison anytime to inspect pages against the original. Layout preservation is **layout-aware and best effort**—complex tables, uncommon fonts, handwriting, stamps, and low-resolution scans should be reviewed manually before distribution.

### Format Conversion Tools
- **[PDF to Word](/pdf-to-word-doc)** & **[PDF to Markdown](/pdf-to-md)**: Reconstruct editable \`.docx\` or structured \`.md\` files from digital or scanned PDFs.
- **[PDF to Excel](/pdf-to-excel)**: Extract tabular data into \`.xlsx\` spreadsheets (always verify merged cells and numeric formatting).
- **[PDF to Text](/pdf-to-text)** & **[Image to Text](/image-to-text)**: Extract editable text from PDFs, PNG, JPG, BMP, or WebP files into Word (DOCX) or PDF.
- **[JPG & Photo to Word](/jpg-to-word)**: Convert JPG, PNG, and WebP document photos or scans into editable \`.docx\` files.

### Document Comparison (\`/contract-comparison\`)
Upload an original and a revised file (PDF, DOC, DOCX, WPS, PNG, JPG/JPEG, BMP, or TIFF, up to 50 MB each) to inspect detected text additions, deletions, and modifications side by side. Comparison tasks are isolated to your signed-in account and can be deleted from history at any time. Always verify clauses, numbers, tables, signatures, and stamps against the original source files.

---

## 5. Developer REST API v1

Automate PDF translation inside scripts, CI pipelines, or AI agents using API keys created in **Settings → API Keys** (\`Authorization: Bearer <API_KEY>\` or \`X-API-Key: <API_KEY>\`).

1. Request a presigned upload URL via \`POST /api/v1/upload/presigned\` and PUT your PDF bytes directly to the returned \`upload_url\`.
2. Confirm upload completion via \`POST /api/v1/upload/presigned/complete\` with \`{ object_key, filename, size_bytes }\` to obtain \`document_id\`.
3. Submit the translation job via \`POST /api/v1/translate\`:

\`\`\`bash
curl -X POST https://translatepdfonline.com/api/v1/translate \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "document_id": "doc_xxx",
    "source_lang": "en",
    "target_lang": "zh",
    "page_range": "1-10"
  }'
\`\`\`

4. Poll \`GET /api/v1/tasks/{task_id}\` until \`status\` becomes \`completed\`, then review or download outputs from your account workspace.

See the full [API Documentation](/docs/api) and machine-readable [OpenAPI specification](/.well-known/openapi.json) for request schemas and rate-limit headers.

---

## 6. Credits, Privacy & Data Retention

- **Credits & Pricing**: Cloud translation, OCR, conversion, and comparison use credits according to the active runtime rate shown before each job starts. Failed tasks are not charged. Check [Pricing](/pricing) for current top-up and subscription plans.
- **Retention**: Uploaded files and generated outputs in Cloudflare R2 expire automatically after **7 days**, subject to our [Privacy Policy](/privacy-policy) and applicable law. Review full architectural details on our [Security & Data Handling](/security) page.`,
  },
  {
    id: 'local-how-to-work-with-photos-in-word',
    slug: 'how-to-work-with-photos-in-word',
    title:
      'How to Work with Photos in Word: Insert, Arrange, and Convert Document Photos',
    description:
      'Practical guide to inserting JPG photos in Microsoft Word, configuring text wrapping and captions, compressing image-heavy .docx files, and converting camera photos of documents into editable Word text with OCR.',
    categories: 'Image to Word, Document Tips',
    authorName: 'TranslatePDFOnline Editorial Team',
    image: null,
    createdAt: new Date('2026-12-01T00:00:00Z'),
    updatedAt: new Date('2026-12-03T00:00:00Z'),
    content: `Working with JPG photos inside Microsoft Word can quickly turn frustrating when images jump across pages, push tables apart, or inflate a document to 40 MB.

The reverse task is just as common: you have a phone photo of a printed page, form, or handout and need its text inside an editable \`.docx\` file without retyping every line.

This guide covers both workflows—practical Word layout techniques first, followed by how to convert document photos to editable Word text with realistic OCR expectations.

---

## 1. How to Insert a Photo (JPG) into a Word Document

There are three reliable ways to place a JPG into Word:

- **Ribbon**: Click **Insert** → **Pictures** → **This Device**, then select your JPG file.
- **Drag-and-drop**: Drag the JPG directly from File Explorer or Finder into the document.
- **Copy-paste**: Copy an image and paste into Word (\`Ctrl+V\` / \`Cmd+V\`).

Drag a corner handle—never a side handle—to resize while preserving aspect ratio.

**Practical tips:**
- JPG balances clarity and file size for photos; convert oversized BMP or uncompressed PNG photos before embedding.
- For printed pages captured on a phone, aim for crisp focus, even lighting, and minimal perspective skew.

---

## 2. How to Arrange Photos Next to Text (Text Wrapping)

When an inserted image breaks paragraph spacing, adjust its **Wrap Text** setting:

| Mode | Behavior | Best For |
| --- | --- | --- |
| **Square** | Text flows around a rectangular box | Reports, proposals, documentation |
| **Top and Bottom** | Text stops above and below the image | Full-width diagrams or screenshots |
| **Tight** | Text follows the image contour | Cutout graphics |
| **In Line with Text** | Image behaves like a single text character | Small inline icons or stable tables |
| **Behind Text** | Sits underneath body text | Watermarks or letterheads |
| **In Front of Text** | Floats above body text | Callouts or overlays |

Use a borderless table when you want two photos and captions to stay aligned without jumping during later edits.

---

## 3. How to Add Captions and Cross-References

1. Right-click the photo → **Insert Caption**.
2. Choose **Figure** and select **Below selected item**.
3. Enter a concise description after the figure number and click **OK**.
4. To cite it in text, click **Insert** → **Cross-reference** → **Figure** so numbering stays accurate if figures move.

---

## 4. How to Align, Resize, and Compress Multiple Photos in Word

- **Batch align**: Hold \`Shift\`, select multiple photos, then open **Picture Format** → **Align**.
- **Compress images inside \`.docx\`**: Select any photo → **Picture Format** → **Compress Pictures** → uncheck *Apply only to this picture* → choose **Print (220 ppi)** for print handouts or **Web (150 ppi)** for email sharing.
- If you later export the Word file to PDF and still need a smaller file for email, you can run [Compress PDF](/compress-pdf) locally in your browser without uploading the file.

---

## 5. How to Print Clear Photos from Word

1. Set the exact paper size and orientation under **Layout** → **Size** and **Orientation**.
2. Check **File** → **Options** → **Advanced** → **Image Size and Quality** and enable **Do not compress images in file** for print masters.
3. Match paper type (Matte / Glossy) in your printer driver before printing.

---

## 6. Converting Document Photos into Editable Word Text (OCR)

When your photo contains text you need to edit—such as a printed memo, book page, or invoice—use an OCR converter instead of manually retyping:

1. Open [JPG & Photo to Word](/jpg-to-word) for scanned pages, screenshots, or phone camera photos.
2. Sign in to your account and upload a JPG, PNG, or WebP image (up to 50 MB). Current credit usage is shown before processing starts.
3. Run OCR conversion and download the resulting \`.docx\` file.

### What to Review Before Using the Output

OCR attempts to reconstruct headings, paragraphs, and tables as closely as source image quality allows, but it is **not guaranteed to match the original layout on every photo**:

- Shadows, glare, tilted angles, curved book spines, handwriting, stamps, and faint ink reduce recognition accuracy.
- Always proofread numbers, names, dates, and table alignment against the original photo before sharing or archiving.
- Uploaded files and outputs in Cloudflare R2 are scheduled for automatic deletion after **7 days** (see our [Privacy Policy](/privacy-policy) and [Security & Data Handling](/security)).

### Related Workflows

- Need editable text extracted from screenshots across 10 languages? Try [Image to Text](/image-to-text).
- Working with multi-page PDFs instead of single photos? Use [PDF to Word](/pdf-to-word-doc) or [OCR PDF Translator](/ocrtranslator).
- Need to combine or trim PDF pages locally without uploading? Try [Merge PDF](/merge-pdf) or [Split PDF](/split-pdf).`,
  },
];

export function findLocalBlogPostBySlug(slug: string): LocalBlogPost | null {
  return LOCAL_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}
