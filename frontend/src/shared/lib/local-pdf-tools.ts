export const LOCAL_PDF_TOOL_LIMITS = {
  mergeMaxFiles: 20,
  mergeMaxTotalBytes: 100 * 1024 * 1024,
  compressMaxBytes: 50 * 1024 * 1024,
  compressMaxPages: 100,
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
