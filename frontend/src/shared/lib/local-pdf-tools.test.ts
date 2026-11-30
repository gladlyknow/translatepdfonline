import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';

import {
  COMPRESSION_PRESETS,
  compressPdfFile,
  formatBytes,
  hasPdfSignature,
  isPdfFile,
  keepSmallerPdfBytes,
  mergePdfBuffers,
  outputFileName,
} from './local-pdf-tools';

async function samplePdf(pageCount: number) {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    const page = pdf.addPage([300, 400]);
    page.drawText(`Page ${index + 1}`);
  }
  return pdf.save();
}

test('mergePdfBuffers copies pages in input order', async () => {
  const first = await samplePdf(1);
  const second = await samplePdf(2);
  const result = await mergePdfBuffers([first, second]);
  const merged = await PDFDocument.load(result.bytes);

  assert.equal(result.pageCount, 3);
  assert.equal(merged.getPageCount(), 3);
  assert.equal(result.rasterized, false);
  assert.equal(result.sourceBytes, first.byteLength + second.byteLength);
  assert.equal(result.outputBytes, result.bytes.byteLength);
});

test('PDF file validation and output names accept common browser values', () => {
  assert.equal(isPdfFile({ name: 'report.PDF', type: '' }), true);
  assert.equal(
    isPdfFile({ name: 'report.bin', type: 'application/pdf' }),
    true
  );
  assert.equal(isPdfFile({ name: 'photo.jpg', type: 'image/jpeg' }), false);
  assert.equal(
    outputFileName(' quarterly report.PDF', 'compressed'),
    'quarterly report-compressed.pdf'
  );
  assert.equal(formatBytes(1024 * 1024), '1.0 MB');
});

test('PDF signature validation accepts a header within the first 1024 bytes', async () => {
  assert.equal(
    await hasPdfSignature(new Blob([new Uint8Array([0, 0, 0]), '%PDF-1.7'])),
    true
  );
  assert.equal(await hasPdfSignature(new Blob(['not a pdf'])), false);
});

test('visual compression presets disclose distinct quality levels', () => {
  assert.ok(COMPRESSION_PRESETS.balanced.dpi > COMPRESSION_PRESETS.strong.dpi);
  assert.ok(
    COMPRESSION_PRESETS.balanced.jpegQuality >
      COMPRESSION_PRESETS.strong.jpegQuality
  );
});

test('compression never replaces a PDF with a larger candidate', () => {
  const source = new Uint8Array(100);
  const smaller = new Uint8Array(80);
  const larger = new Uint8Array(120);

  assert.equal(keepSmallerPdfBytes(source, smaller), smaller);
  assert.equal(keepSmallerPdfBytes(source, larger), source);
});

test('preserve-text compression returns a valid PDF without rasterizing it', async () => {
  const source = await samplePdf(2);
  const file = new File([source as BlobPart], 'sample.pdf', {
    type: 'application/pdf',
  });
  const result = await compressPdfFile(file, 'preserve-text');
  const output = await PDFDocument.load(result.bytes);

  assert.equal(result.pageCount, 2);
  assert.equal(output.getPageCount(), 2);
  assert.equal(result.rasterized, false);
  assert.ok(result.outputBytes <= result.sourceBytes);
});
