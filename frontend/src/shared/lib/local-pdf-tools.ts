export const LOCAL_PDF_TOOL_LIMITS = {
  mergeMaxFiles: 20,
  mergeMaxTotalBytes: 100 * 1024 * 1024,
  compressMaxBytes: 50 * 1024 * 1024,
  compressMaxPages: 100,
  pageToolMaxBytes: 50 * 1024 * 1024,
  pageToolMaxPages: 100,
  maxRenderedPixelsPerPage: 8_000_000,
} as const;

export type CompressionMode = 'preserve-text' | 'balanced' | 'strong';

export const COMPRESSION_PRESETS: Record<
  Exclude<CompressionMode, 'preserve-text'>,
  { dpi: number; jpegQuality: number }
> = {
  balanced: { dpi: 120, jpegQuality: 0.78 },
  strong: { dpi: 96, jpegQuality: 0.62 },
};

export type PdfProcessResult = {
  bytes: Uint8Array;
  pageCount: number;
  sourceBytes: number;
  outputBytes: number;
  reduced: boolean;
  rasterized: boolean;
};

export type PdfPageRange = {
  startPage: number;
  endPage: number;
  label: string;
};

export type OrganizedPdfPage = {
  sourcePageIndex: number;
  rotation: number;
};

export function isPdfFile(file: Pick<File, 'name' | 'type'>): boolean {
  return (
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  );
}

export async function hasPdfSignature(file: Blob): Promise<boolean> {
  const prefix = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d];
  return prefix.some((_, index) =>
    signature.every((byte, offset) => prefix[index + offset] === byte)
  );
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** index;
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

export function outputFileName(sourceName: string, suffix: string): string {
  const base = sourceName.replace(/\.pdf$/i, '').trim() || 'document';
  return `${base}-${suffix}.pdf`;
}

export function keepSmallerPdfBytes(
  source: Uint8Array,
  candidate: Uint8Array
): Uint8Array {
  return candidate.byteLength < source.byteLength ? candidate : source;
}

export async function readPdfPageCount(bytes: Uint8Array): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const source = await PDFDocument.load(bytes);
  const pageCount = source.getPageCount();
  if (pageCount === 0) throw new Error('PDF_HAS_NO_PAGES');
  if (pageCount > LOCAL_PDF_TOOL_LIMITS.pageToolMaxPages) {
    throw new Error('TOO_MANY_PAGES');
  }
  return pageCount;
}

export function parsePdfPageRanges(
  value: string,
  pageCount: number
): PdfPageRange[] {
  const parts = value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) throw new Error('INVALID_PAGE_RANGE');

  return parts.map((part) => {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error('INVALID_PAGE_RANGE');
    const startPage = Number(match[1]);
    const endPage = Number(match[2] || match[1]);
    if (
      !Number.isSafeInteger(startPage) ||
      !Number.isSafeInteger(endPage) ||
      startPage < 1 ||
      endPage < startPage ||
      endPage > pageCount
    ) {
      throw new Error('INVALID_PAGE_RANGE');
    }
    return {
      startPage,
      endPage,
      label: startPage === endPage ? `${startPage}` : `${startPage}-${endPage}`,
    };
  });
}

export async function splitPdfBuffer(
  input: Uint8Array,
  ranges: readonly PdfPageRange[]
): Promise<{ bytes: Uint8Array; pageCount: number; label: string }[]> {
  const { PDFDocument } = await import('pdf-lib');
  const source = await PDFDocument.load(input);
  const pageCount = source.getPageCount();
  if (pageCount === 0) throw new Error('PDF_HAS_NO_PAGES');

  const results = [];
  for (const range of ranges) {
    if (
      range.startPage < 1 ||
      range.endPage < range.startPage ||
      range.endPage > pageCount
    ) {
      throw new Error('INVALID_PAGE_RANGE');
    }
    const output = await PDFDocument.create();
    const indices = Array.from(
      { length: range.endPage - range.startPage + 1 },
      (_, index) => range.startPage - 1 + index
    );
    const pages = await output.copyPages(source, indices);
    for (const page of pages) output.addPage(page);
    const bytes = await output.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    results.push({ bytes, pageCount: pages.length, label: range.label });
  }
  return results;
}

export async function organizePdfBuffer(
  input: Uint8Array,
  pages: readonly OrganizedPdfPage[]
): Promise<PdfProcessResult> {
  if (!pages.length) throw new Error('PDF_HAS_NO_PAGES');
  const { degrees, PDFDocument } = await import('pdf-lib');
  const source = await PDFDocument.load(input);
  const sourcePageCount = source.getPageCount();
  const output = await PDFDocument.create();

  for (const item of pages) {
    if (item.sourcePageIndex < 0 || item.sourcePageIndex >= sourcePageCount) {
      throw new Error('INVALID_PAGE_RANGE');
    }
    const [page] = await output.copyPages(source, [item.sourcePageIndex]);
    const angle =
      (((page.getRotation().angle + item.rotation) % 360) + 360) % 360;
    page.setRotation(degrees(angle));
    output.addPage(page);
  }

  const bytes = await output.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });
  return {
    bytes,
    pageCount: pages.length,
    sourceBytes: input.byteLength,
    outputBytes: bytes.byteLength,
    reduced: bytes.byteLength < input.byteLength,
    rasterized: false,
  };
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint16(view: DataView, offset: number, value: number) {
  view.setUint16(offset, value, true);
}

function writeUint32(view: DataView, offset: number, value: number) {
  view.setUint32(offset, value, true);
}

const ZIP_DOS_DATE_1980_01_01 = (1 << 5) | 1;

/** Build a standards-compliant stored ZIP without uploading or compressing data. */
export function createStoredZip(
  files: readonly { name: string; bytes: Uint8Array }[]
): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let localOffset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const checksum = crc32(file.bytes);
    const local = new Uint8Array(30 + name.byteLength + file.bytes.byteLength);
    const localView = new DataView(local.buffer);
    writeUint32(localView, 0, 0x04034b50);
    writeUint16(localView, 4, 20);
    writeUint16(localView, 6, 0x0800);
    writeUint16(localView, 8, 0);
    writeUint16(localView, 12, ZIP_DOS_DATE_1980_01_01);
    writeUint32(localView, 14, checksum);
    writeUint32(localView, 18, file.bytes.byteLength);
    writeUint32(localView, 22, file.bytes.byteLength);
    writeUint16(localView, 26, name.byteLength);
    local.set(name, 30);
    local.set(file.bytes, 30 + name.byteLength);
    localParts.push(local);

    const central = new Uint8Array(46 + name.byteLength);
    const centralView = new DataView(central.buffer);
    writeUint32(centralView, 0, 0x02014b50);
    writeUint16(centralView, 4, 20);
    writeUint16(centralView, 6, 20);
    writeUint16(centralView, 8, 0x0800);
    writeUint16(centralView, 10, 0);
    writeUint16(centralView, 14, ZIP_DOS_DATE_1980_01_01);
    writeUint32(centralView, 16, checksum);
    writeUint32(centralView, 20, file.bytes.byteLength);
    writeUint32(centralView, 24, file.bytes.byteLength);
    writeUint16(centralView, 28, name.byteLength);
    writeUint32(centralView, 42, localOffset);
    central.set(name, 46);
    centralParts.push(central);
    localOffset += local.byteLength;
  }

  const centralSize = centralParts.reduce(
    (total, part) => total + part.byteLength,
    0
  );
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  writeUint32(endView, 0, 0x06054b50);
  writeUint16(endView, 8, files.length);
  writeUint16(endView, 10, files.length);
  writeUint32(endView, 12, centralSize);
  writeUint32(endView, 16, localOffset);

  const output = new Uint8Array(localOffset + centralSize + end.byteLength);
  let offset = 0;
  for (const part of [...localParts, ...centralParts, end]) {
    output.set(part, offset);
    offset += part.byteLength;
  }
  return output;
}

export async function mergePdfBuffers(
  inputs: readonly Uint8Array[]
): Promise<PdfProcessResult> {
  if (inputs.length < 2) {
    throw new Error('MERGE_REQUIRES_TWO_FILES');
  }

  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  let pageCount = 0;
  let sourceBytes = 0;

  for (const bytes of inputs) {
    sourceBytes += bytes.byteLength;
    const source = await PDFDocument.load(bytes);
    const indices = source.getPageIndices();
    const pages = await output.copyPages(source, indices);
    for (const page of pages) output.addPage(page);
    pageCount += pages.length;
  }

  if (pageCount === 0) throw new Error('PDF_HAS_NO_PAGES');

  const bytes = await output.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  return {
    bytes,
    pageCount,
    sourceBytes,
    outputBytes: bytes.byteLength,
    reduced: bytes.byteLength < sourceBytes,
    rasterized: false,
  };
}

async function canvasToJpeg(canvas: HTMLCanvasElement, quality: number) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality)
  );
  if (!blob) throw new Error('CANVAS_EXPORT_FAILED');
  return new Uint8Array(await blob.arrayBuffer());
}

export async function compressPdfFile(
  file: File,
  mode: CompressionMode,
  onProgress?: (completedPages: number, totalPages: number) => void
): Promise<PdfProcessResult> {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());
  const inputSize = sourceBytes.byteLength;
  const { PDFDocument } = await import('pdf-lib');

  if (mode === 'preserve-text') {
    const source = await PDFDocument.load(sourceBytes);
    const pageCount = source.getPageCount();
    if (pageCount === 0) throw new Error('PDF_HAS_NO_PAGES');
    if (pageCount > LOCAL_PDF_TOOL_LIMITS.compressMaxPages) {
      throw new Error('TOO_MANY_PAGES');
    }
    onProgress?.(pageCount, pageCount);
    const optimized = await source.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 40,
    });
    const bytes = keepSmallerPdfBytes(sourceBytes, optimized);
    return {
      bytes,
      pageCount,
      sourceBytes: inputSize,
      outputBytes: bytes.byteLength,
      reduced: bytes.byteLength < inputSize,
      rasterized: false,
    };
  }

  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }

  const loadingTask = pdfjs.getDocument({
    data: sourceBytes,
    isEvalSupported: false,
  });
  const source = await loadingTask.promise;

  try {
    if (source.numPages === 0) throw new Error('PDF_HAS_NO_PAGES');
    if (source.numPages > LOCAL_PDF_TOOL_LIMITS.compressMaxPages) {
      throw new Error('TOO_MANY_PAGES');
    }

    const output = await PDFDocument.create();
    const preset = COMPRESSION_PRESETS[mode];

    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      const page = await source.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      let scale = preset.dpi / 72;
      const requestedPixels =
        baseViewport.width * scale * baseViewport.height * scale;
      if (requestedPixels > LOCAL_PDF_TOOL_LIMITS.maxRenderedPixelsPerPage) {
        scale *= Math.sqrt(
          LOCAL_PDF_TOOL_LIMITS.maxRenderedPixelsPerPage / requestedPixels
        );
      }

      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) throw new Error('CANVAS_UNAVAILABLE');

      await page.render({
        canvas,
        canvasContext: context,
        viewport,
        background: '#ffffff',
      }).promise;

      const jpegBytes = await canvasToJpeg(canvas, preset.jpegQuality);
      const image = await output.embedJpg(jpegBytes);
      const outputPage = output.addPage([
        baseViewport.width,
        baseViewport.height,
      ]);
      outputPage.drawImage(image, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });

      canvas.width = 1;
      canvas.height = 1;
      page.cleanup();
      onProgress?.(pageNumber, source.numPages);
    }

    const rasterizedBytes = await output.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 20,
    });

    // PDF.js may transfer its input buffer to the worker. Re-read the browser
    // File only when that happened so a larger rasterized candidate can still
    // fall back to the intact source PDF.
    const originalBytes =
      sourceBytes.byteLength === inputSize
        ? sourceBytes
        : new Uint8Array(await file.arrayBuffer());
    const bytes = keepSmallerPdfBytes(originalBytes, rasterizedBytes);
    const rasterized = bytes === rasterizedBytes;

    return {
      bytes,
      pageCount: source.numPages,
      sourceBytes: inputSize,
      outputBytes: bytes.byteLength,
      reduced: bytes.byteLength < inputSize,
      rasterized,
    };
  } finally {
    await source.destroy();
  }
}
