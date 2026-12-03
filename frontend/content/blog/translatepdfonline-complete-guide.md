---
slug: translatepdfonline-complete-guide
title: "TranslatePDFOnline Guide: PDF Translation, OCR Review, Local PDF Tools & REST API"
description: "A factual walkthrough of TranslatePDFOnline — cloud OCR PDF translation across 10 languages, document conversion and comparison, browser-local merge/compress/split/organize utilities, and the developer REST API."
categories: "PDF Translation, OCR, API, Document Tools"
authorName: "TranslatePDFOnline Editorial Team"
type: article
status: published
---

When a PDF arrives in another language—or needs to be merged, compressed, split, converted, or compared before delivery—switching between disconnected utilities slows down the entire workflow.

**TranslatePDFOnline** organizes these everyday PDF jobs inside one web workspace with explicit boundaries between **browser-local PDF tools** (no upload, no account) and **account-based cloud OCR, translation, conversion, and comparison services**.

![TranslatePDFOnline workspace overview — OCR PDF translation across 10 languages, document conversion, browser-local utilities, and REST API](https://storage.translatepdfonline.com/blob/blog/tpo-hero.jpg)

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
| `en` | English | `ja` | 日本語 |
| `zh` | 中文 | `ko` | 한국어 |
| `es` | Español | `de` | Deutsch |
| `fr` | Français | `ru` | Русский |
| `it` | Italiano | `el` | Ελληνικά |

![10 supported languages on TranslatePDFOnline — bidirectional translation across English, Chinese, Spanish, French, Italian, Greek, Japanese, Korean, German, and Russian](https://storage.translatepdfonline.com/blob/blog/tpo-languages.jpg)

---

## 3. Browser-Local PDF Utilities (No Upload Required)

If you only need structural changes before translating or sharing a document, four utilities run entirely inside your browser tab:

- **[Merge PDF](/merge-pdf)**: Combine 2–20 PDFs (up to 100 MB total), reorder files, and download a single combined PDF.
- **[Compress PDF](/compress-pdf)**: Choose between *Keep text* (rewrites object streams without rasterizing) and *Balanced* or *Strong visual* modes (explicitly trades selectable text and interactive elements for smaller size; never delivers a file larger than the original).
- **[Split PDF](/split-pdf)**: Export custom page ranges (such as `1-3, 5, 8-10`) or split every page into a single ZIP download.
- **[Organize PDF](/organize-pdf)**: Drag to reorder pages, rotate in 90-degree increments, delete, duplicate, or extract selected pages.

Because browser-side rebuilding constructs a new PDF structure, bookmarks, attachments, interactive forms, and digital signatures may change or be removed—keep a backup copy of your original file.

---

## 4. Cloud OCR Translation, Conversion & Comparison

### OCR PDF Translator (`/ocrtranslator`)
Upload a digital PDF, scanned PDF, or image (practical limit ~37.5 MB raw / 50 MB Base64), select source (or auto-detect) and target languages, and optionally limit the page range. Tasks default to editable **Word (DOCX)** with an optional **PDF** output mode, and include a toggle to translate text inside embedded images (enabled by default for scans). Open on-demand side-by-side comparison anytime to inspect pages against the original. Layout preservation is **layout-aware and best effort**—complex tables, uncommon fonts, handwriting, stamps, and low-resolution scans should be reviewed manually before distribution.

![OCR Translator workflow — upload, recognize, review, translate, and export](https://storage.translatepdfonline.com/blob/blog/tpo-ocr-workflow.jpg)

### Format Conversion Tools
- **[PDF to Word](/pdf-to-word-doc)** & **[PDF to Markdown](/pdf-to-md)**: Reconstruct editable `.docx` or structured `.md` files from digital or scanned PDFs.
- **[PDF to Excel](/pdf-to-excel)**: Extract tabular data into `.xlsx` spreadsheets (always verify merged cells and numeric formatting).
- **[PDF to Text](/pdf-to-text)** & **[Image to Text](/image-to-text)**: Extract editable text from PDFs, PNG, JPG, BMP, or WebP files into Word (DOCX) or PDF.
- **[JPG & Photo to Word](/jpg-to-word)**: Convert JPG, PNG, and WebP document photos or scans into editable `.docx` files.

### Document Comparison (`/contract-comparison`)
Upload an original and a revised file (PDF, DOC, DOCX, WPS, PNG, JPG/JPEG, BMP, or TIFF, up to 50 MB each) to inspect detected text additions, deletions, and modifications side by side. Comparison tasks are isolated to your signed-in account and can be deleted from history at any time. Always verify clauses, numbers, tables, signatures, and stamps against the original source files.

![Document tools suite — PDF to Text, Image to Text, JPG to Word, PDF to Word, and Document Comparison](https://storage.translatepdfonline.com/blob/blog/tpo-tools.jpg)

---

## 5. Developer REST API v1

Automate PDF translation inside scripts, CI pipelines, or AI agents using API keys created in **Settings → API Keys** (`Authorization: Bearer <API_KEY>` or `X-API-Key: <API_KEY>`).

1. Request a presigned upload URL via `POST /api/v1/upload/presigned` and PUT your PDF bytes directly to the returned `upload_url`.
2. Confirm upload completion via `POST /api/v1/upload/presigned/complete` with `{ object_key, filename, size_bytes }` to obtain `document_id`.
3. Submit the translation job via `POST /api/v1/translate`:

```bash
curl -X POST https://translatepdfonline.com/api/v1/translate \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "document_id": "doc_xxx",
    "source_lang": "en",
    "target_lang": "zh",
    "page_range": "1-10"
  }'
```

4. Poll `GET /api/v1/tasks/{task_id}` until `status` becomes `completed` (and review or download outputs from your account workspace).

See the full [API Documentation](/docs/api) and machine-readable [OpenAPI specification](/.well-known/openapi.json) for request schemas and rate-limit headers.

---

## 6. Credits, Privacy & Data Retention

- **Credits & Pricing**: Cloud translation, OCR, conversion, and comparison use credits according to the active runtime rate shown before each job starts. Check [Pricing](/pricing) for current top-up and subscription plans (and any active introductory offer).
- **Retention**: Uploaded files and generated outputs in cloud storage are normally scheduled for automatic deletion after approximately **7 days**, subject to our [Privacy Policy](/privacy-policy) and applicable law. Review full architectural details on our [Security & Data Handling](/security) page.
