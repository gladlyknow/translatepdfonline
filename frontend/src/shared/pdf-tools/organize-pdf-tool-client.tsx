'use client';

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  FileOutput,
  FileText,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  RotateCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';

import {
  formatBytes,
  hasPdfSignature,
  isPdfFile,
  LOCAL_PDF_TOOL_LIMITS,
  organizePdfBuffer,
} from '@/shared/lib/local-pdf-tools';
import { cn } from '@/shared/lib/utils';

import type { OrganizePdfToolContent } from './page-pdf-tool-content';

type PageCard = {
  id: string;
  sourcePageIndex: number;
  rotation: number;
  thumbnail: string;
  selected: boolean;
};

function errorCode(error: unknown) {
  return error instanceof Error && error.message ? error.message : 'DEFAULT';
}

async function renderPageCards(
  bytes: Uint8Array,
  onProgress: (done: number, total: number) => void
): Promise<PageCard[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }
  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    isEvalSupported: false,
  });
  const document = await loadingTask.promise;
  try {
    if (!document.numPages) throw new Error('PDF_HAS_NO_PAGES');
    if (document.numPages > LOCAL_PDF_TOOL_LIMITS.pageToolMaxPages) {
      throw new Error('TOO_MANY_PAGES');
    }
    const cards: PageCard[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: Math.min(1, 180 / base.width),
      });
      const canvas = window.document.createElement('canvas');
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
      cards.push({
        id: `${pageNumber - 1}-${crypto.randomUUID()}`,
        sourcePageIndex: pageNumber - 1,
        rotation: 0,
        thumbnail: canvas.toDataURL('image/jpeg', 0.72),
        selected: false,
      });
      canvas.width = 1;
      canvas.height = 1;
      page.cleanup();
      onProgress(pageNumber, document.numPages);
    }
    return cards;
  } finally {
    await document.destroy();
  }
}

export function OrganizePdfToolClient({
  content,
  privacyNote,
}: {
  content: OrganizePdfToolContent;
  privacyNote: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceBytes, setSourceBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<PageCard[]>([]);
  const [draggingFile, setDraggingFile] = useState(false);
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    url: string;
    name: string;
    pageCount: number;
    bytes: number;
    extracted: boolean;
  } | null>(null);

  useEffect(
    () => () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    },
    []
  );

  const revokeResult = () => {
    if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    downloadUrlRef.current = null;
    setResult(null);
  };

  const setKnownError = (code: string) => {
    setError(content.errors[code] || content.errors.DEFAULT);
  };

  const loadFile = async (selected?: File) => {
    setError('');
    revokeResult();
    if (!selected) return;
    if (!isPdfFile(selected)) return setKnownError('NOT_PDF');
    if (!(await hasPdfSignature(selected)))
      return setKnownError('BAD_SIGNATURE');
    if (selected.size > LOCAL_PDF_TOOL_LIMITS.pageToolMaxBytes) {
      return setKnownError('TOO_LARGE');
    }
    setLoading(true);
    setProgress({ done: 0, total: 0 });
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const cards = await renderPageCards(bytes, (done, total) =>
        setProgress({ done, total })
      );
      setFile(selected);
      setSourceBytes(bytes);
      setPages(cards);
    } catch (caught) {
      setKnownError(errorCode(caught));
    } finally {
      setLoading(false);
    }
  };

  const onSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    await loadFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onFileDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDraggingFile(false);
    await loadFile(event.dataTransfer.files?.[0]);
  };

  const clear = () => {
    setFile(null);
    setSourceBytes(null);
    setPages([]);
    setError('');
    setProgress({ done: 0, total: 0 });
    revokeResult();
  };

  const selectedCount = pages.filter((page) => page.selected).length;
  const updateSelected = (update: (page: PageCard) => PageCard) => {
    if (!selectedCount) return setKnownError('SELECT_PAGES');
    setError('');
    setPages((current) =>
      current.map((page) => (page.selected ? update(page) : page))
    );
  };

  const rotateSelected = (angle: number) =>
    updateSelected((page) => ({
      ...page,
      rotation: (page.rotation + angle + 360) % 360,
    }));

  const deleteSelected = () => {
    if (!selectedCount) return setKnownError('SELECT_PAGES');
    if (selectedCount === pages.length)
      return setKnownError('PDF_HAS_NO_PAGES');
    setError('');
    setPages((current) => current.filter((page) => !page.selected));
  };

  const duplicateSelected = () => {
    if (!selectedCount) return setKnownError('SELECT_PAGES');
    setError('');
    setPages((current) =>
      current.flatMap((page) =>
        page.selected
          ? [
              { ...page, selected: false },
              {
                ...page,
                id: `${page.sourcePageIndex}-${crypto.randomUUID()}`,
                selected: false,
              },
            ]
          : page
      )
    );
  };

  const movePage = (id: string, direction: -1 | 1) => {
    setPages((current) => {
      const index = current.findIndex((page) => page.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const dropPage = (targetId: string) => {
    if (!draggedPageId || draggedPageId === targetId) return;
    setPages((current) => {
      const from = current.findIndex((page) => page.id === draggedPageId);
      const to = current.findIndex((page) => page.id === targetId);
      if (from < 0 || to < 0) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDraggedPageId(null);
  };

  const createResult = async (extracted: boolean) => {
    if (!sourceBytes || !file) return;
    const chosen = extracted ? pages.filter((page) => page.selected) : pages;
    if (!chosen.length)
      return setKnownError(extracted ? 'SELECT_PAGES' : 'PDF_HAS_NO_PAGES');
    setProcessing(true);
    setError('');
    revokeResult();
    try {
      const processed = await organizePdfBuffer(
        sourceBytes,
        chosen.map((page) => ({
          sourcePageIndex: page.sourcePageIndex,
          rotation: page.rotation,
        }))
      );
      const url = URL.createObjectURL(
        new Blob([processed.bytes as BlobPart], { type: 'application/pdf' })
      );
      downloadUrlRef.current = url;
      const base = file.name.replace(/\.pdf$/i, '').trim() || 'document';
      setResult({
        url,
        name: `${base}-${extracted ? 'extracted' : 'organized'}.pdf`,
        pageCount: processed.pageCount,
        bytes: processed.outputBytes,
        extracted,
      });
    } catch (caught) {
      setKnownError(errorCode(caught));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="border-border bg-card mx-auto w-full max-w-6xl rounded-3xl border p-4 text-left shadow-sm sm:p-7">
      {!file ? (
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setDraggingFile(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setDraggingFile(false)}
          onDrop={onFileDrop}
          className={cn(
            'rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
            draggingFile
              ? 'border-primary bg-primary/5'
              : 'border-border bg-muted/30'
          )}
        >
          {loading ? (
            <LoaderCircle
              className="text-primary mx-auto size-10 animate-spin"
              aria-hidden
            />
          ) : (
            <UploadCloud className="text-primary mx-auto size-10" aria-hidden />
          )}
          <h2 className="text-foreground mt-4 text-xl font-semibold">
            {loading ? content.loadingPreview : content.dropTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {loading && progress.total
              ? `${progress.done}/${progress.total}`
              : content.dropDescription}
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {content.chooseFile}
          </button>
        </div>
      ) : result ? (
        <div className="py-4 text-center" aria-live="polite">
          <CheckCircle2
            className="mx-auto size-12 text-emerald-600"
            aria-hidden
          />
          <h2 className="text-foreground mt-4 text-2xl font-semibold">
            {result.extracted
              ? content.extractResultTitle
              : content.resultTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {result.pageCount} {content.pages} · {formatBytes(result.bytes)}
          </p>
          <a
            href={result.url}
            download={result.name}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mx-auto mt-6 flex max-w-sm items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold"
          >
            <Download className="size-5" aria-hidden />
            {result.extracted ? content.downloadExtracted : content.download}
          </a>
          <button
            type="button"
            onClick={revokeResult}
            className="text-muted-foreground hover:text-foreground mt-4 text-sm underline underline-offset-4"
          >
            {content.continueEditing}
          </button>
        </div>
      ) : (
        <>
          <div className="border-border bg-background flex flex-wrap items-center gap-3 rounded-xl border p-4">
            <FileText className="text-primary size-6 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate text-sm font-semibold">
                {file.name}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {pages.length} {content.pages} · {formatBytes(file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={clear}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2"
              aria-label={content.remove}
              title={content.remove}
            >
              <Trash2 className="size-4" />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-auto text-sm">
              {selectedCount} {content.selected}
            </span>
            <button
              type="button"
              onClick={() =>
                setPages((current) =>
                  current.map((page) => ({ ...page, selected: true }))
                )
              }
              className="hover:bg-muted rounded-lg border px-3 py-2 text-xs font-medium"
            >
              {content.selectAll}
            </button>
            <button
              type="button"
              onClick={() =>
                setPages((current) =>
                  current.map((page) => ({ ...page, selected: false }))
                )
              }
              className="hover:bg-muted rounded-lg border px-3 py-2 text-xs font-medium"
            >
              {content.clearSelection}
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={() => rotateSelected(-90)}
              className="hover:bg-muted rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
              title={content.rotateLeft}
              aria-label={content.rotateLeft}
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={() => rotateSelected(90)}
              className="hover:bg-muted rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
              title={content.rotateRight}
              aria-label={content.rotateRight}
            >
              <RotateCw className="size-4" />
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={duplicateSelected}
              className="hover:bg-muted rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
              title={content.duplicateSelected}
              aria-label={content.duplicateSelected}
            >
              <Copy className="size-4" />
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={deleteSelected}
              className="text-destructive hover:bg-destructive/10 rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
              title={content.deleteSelected}
              aria-label={content.deleteSelected}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            {content.dragHint}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, index) => {
              const isQuarterTurn = Math.abs(page.rotation % 180) === 90;
              return (
              <article
                key={page.id}
                draggable
                onDragStart={() => setDraggedPageId(page.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => dropPage(page.id)}
                onDragEnd={() => setDraggedPageId(null)}
                className={cn(
                  'border-border bg-background relative rounded-xl border p-2 transition-opacity',
                  draggedPageId === page.id && 'opacity-40',
                  page.selected && 'ring-primary ring-2'
                )}
              >
                <label className="absolute top-3 left-3 z-10 flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background/90 shadow-xs">
                  <input
                    type="checkbox"
                    checked={page.selected}
                    onChange={(event) =>
                      setPages((current) =>
                        current.map((item) =>
                          item.id === page.id
                            ? { ...item, selected: event.target.checked }
                            : item
                        )
                      )
                    }
                    aria-label={`${content.page} ${index + 1}`}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPages((current) =>
                      current.map((item) =>
                        item.id === page.id
                          ? { ...item, selected: !item.selected }
                          : item
                      )
                    )
                  }
                  className="bg-muted flex aspect-[3/4] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg p-2"
                >
                  <img
                    src={page.thumbnail}
                    alt={`${content.page} ${index + 1}`}
                    className="max-h-full max-w-full shadow transition-transform"
                    style={{
                      transform: isQuarterTurn
                        ? `rotate(${page.rotation}deg) scale(0.74)`
                        : `rotate(${page.rotation}deg)`,
                    }}
                  />
                </button>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePage(page.id, -1)}
                    className="hover:bg-muted rounded p-1 disabled:opacity-30"
                    title={content.moveEarlier}
                    aria-label={content.moveEarlier}
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <span className="text-foreground text-xs font-semibold">
                    {content.page} {index + 1}
                  </span>
                  <button
                    type="button"
                    disabled={index === pages.length - 1}
                    onClick={() => movePage(page.id, 1)}
                    className="hover:bg-muted rounded p-1 disabled:opacity-30"
                    title={content.moveLater}
                    aria-label={content.moveLater}
                  >
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </article>
              );
            })}
          </div>

          {error ? (
            <p
              role="alert"
              className="border-destructive/30 bg-destructive/5 text-destructive mt-5 rounded-xl border p-3 text-sm"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => createResult(true)}
              className="border-primary text-primary hover:bg-primary/5 flex items-center justify-center gap-2 rounded-xl border px-5 py-3 font-semibold disabled:opacity-50"
            >
              <FileOutput className="size-5" aria-hidden />
              {content.extractSelected}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => createResult(false)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold disabled:opacity-50"
            >
              {processing ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden />
              ) : null}
              {processing ? content.working : content.saveOrganized}
            </button>
          </div>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={onSelect}
        aria-label={content.chooseFile}
        className="sr-only"
      />
      {!file && error ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive mt-5 rounded-xl border p-3 text-sm"
        >
          {error}
        </p>
      ) : null}
      <div className="text-muted-foreground mt-5 flex items-center justify-center gap-2 text-center text-xs">
        <LockKeyhole className="size-4 shrink-0" aria-hidden />
        <span>{privacyNote}</span>
      </div>
    </div>
  );
}
