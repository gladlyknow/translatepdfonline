'use client';

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Trash2,
  UploadCloud,
} from 'lucide-react';

import {
  CompressionMode,
  formatBytes,
  hasPdfSignature,
  isPdfFile,
  LOCAL_PDF_TOOL_LIMITS,
  outputFileName,
  PdfProcessResult,
} from '@/shared/lib/local-pdf-tools';
import { cn } from '@/shared/lib/utils';

import type { PdfToolContent, PdfToolKind } from './pdf-tool-content';

type Props = {
  kind: PdfToolKind;
  content: PdfToolContent['tool'];
  privacyNote: string;
};

function errorCode(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'DEFAULT';
}

export function LocalPdfToolClient({ kind, content, privacyNote }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<CompressionMode>('preserve-text');
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState('');
  const [result, setResult] = useState<
    (PdfProcessResult & { url: string; name: string }) | null
  >(null);

  useEffect(
    () => () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    },
    []
  );

  const resetResult = () => {
    if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    downloadUrlRef.current = null;
    setResult(null);
    setProgress({ done: 0, total: 0 });
  };

  const setKnownError = (code: string) => {
    setError(content.errors[code] || content.errors.DEFAULT);
  };

  const addFiles = async (incoming: File[]) => {
    setError('');
    resetResult();
    const selected = kind === 'compress' ? incoming.slice(0, 1) : incoming;
    if (!selected.length) return;
    if (selected.some((file) => !isPdfFile(file))) {
      setKnownError('NOT_PDF');
      return;
    }

    const signatures = await Promise.all(selected.map(hasPdfSignature));
    if (signatures.some((valid) => !valid)) {
      setKnownError('BAD_SIGNATURE');
      return;
    }

    if (kind === 'compress') {
      if (selected[0].size > LOCAL_PDF_TOOL_LIMITS.compressMaxBytes) {
        setKnownError('TOO_LARGE');
        return;
      }
      setFiles(selected);
      return;
    }

    const next = [...files, ...selected];
    if (next.length > LOCAL_PDF_TOOL_LIMITS.mergeMaxFiles) {
      setKnownError('TOO_MANY_FILES');
      return;
    }
    if (
      next.reduce((total, file) => total + file.size, 0) >
      LOCAL_PDF_TOOL_LIMITS.mergeMaxTotalBytes
    ) {
      setKnownError('TOO_LARGE');
      return;
    }
    setFiles(next);
  };

  const onSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    await addFiles(Array.from(event.target.files || []));
    event.target.value = '';
  };

  const onDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    await addFiles(Array.from(event.dataTransfer.files));
  };

  const remove = (index: number) => {
    setFiles((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    );
    setError('');
    resetResult();
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  };

  const clear = () => {
    setFiles([]);
    setError('');
    resetResult();
  };

  const process = async () => {
    if (kind === 'merge' && files.length < 2) {
      setKnownError('MERGE_REQUIRES_TWO_FILES');
      return;
    }
    if (kind === 'compress' && files.length !== 1) return;

    setProcessing(true);
    setError('');
    resetResult();
    try {
      let processed: PdfProcessResult;
      if (kind === 'merge') {
        const { mergePdfBuffers } =
          await import('@/shared/lib/local-pdf-tools');
        const buffers = await Promise.all(
          files.map(async (file) => new Uint8Array(await file.arrayBuffer()))
        );
        processed = await mergePdfBuffers(buffers);
      } else {
        const { compressPdfFile } =
          await import('@/shared/lib/local-pdf-tools');
        processed = await compressPdfFile(files[0], mode, (done, total) =>
          setProgress({ done, total })
        );
      }

      const blob = new Blob([processed.bytes as BlobPart], {
        type: 'application/pdf',
      });
      const url = URL.createObjectURL(blob);
      downloadUrlRef.current = url;
      setResult({
        ...processed,
        url,
        name:
          kind === 'merge'
            ? 'merged-document.pdf'
            : outputFileName(files[0].name, 'compressed'),
      });
    } catch (caught) {
      setKnownError(errorCode(caught));
    } finally {
      setProcessing(false);
    }
  };

  const totalSize = files.reduce((total, file) => total + file.size, 0);
  const canProcess =
    !processing && (kind === 'merge' ? files.length >= 2 : files.length === 1);
  const savedPercent = result?.reduced
    ? Math.max(
        0,
        Math.round((1 - result.outputBytes / result.sourceBytes) * 100)
      )
    : 0;

  return (
    <div className="border-border bg-card mx-auto w-full max-w-4xl rounded-3xl border p-4 shadow-sm sm:p-7">
      {!result ? (
        <>
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
              dragging
                ? 'border-primary bg-primary/5'
                : 'border-border bg-muted/30'
            )}
          >
            <UploadCloud className="text-primary mx-auto size-10" aria-hidden />
            <h2 className="text-foreground mt-4 text-xl font-semibold">
              {content.dropTitle}
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              {content.dropDescription}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {files.length ? content.addFiles : content.chooseFiles}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple={kind === 'merge'}
              onChange={onSelect}
              aria-label={content.chooseFiles}
              className="sr-only"
            />
          </div>

          {files.length > 0 ? (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-muted-foreground text-sm">
                  {files.length} {content.files} · {formatBytes(totalSize)}
                </p>
                <button
                  type="button"
                  onClick={clear}
                  className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
                >
                  {content.clear}
                </button>
              </div>
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="border-border bg-background flex items-center gap-3 rounded-xl border p-3"
                >
                  <FileText
                    className="text-primary size-5 shrink-0"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-sm font-medium">
                      {file.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {formatBytes(file.size)}
                    </p>
                  </div>
                  {kind === 'merge' ? (
                    <>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                        aria-label={content.moveUp}
                        title={content.moveUp}
                        className="hover:bg-muted rounded-lg p-2 disabled:opacity-30"
                      >
                        <ArrowUp className="size-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === files.length - 1}
                        onClick={() => move(index, 1)}
                        aria-label={content.moveDown}
                        title={content.moveDown}
                        className="hover:bg-muted rounded-lg p-2 disabled:opacity-30"
                      >
                        <ArrowDown className="size-4" />
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={content.remove}
                    title={content.remove}
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {kind === 'compress' && files.length === 1 && content.modes ? (
            <fieldset className="mt-6">
              <legend className="text-foreground mb-3 font-semibold">
                {content.modeLabel}
              </legend>
              <div className="grid gap-3 md:grid-cols-3">
                {(Object.keys(content.modes) as CompressionMode[]).map(
                  (value) => {
                    const option = content.modes?.[value];
                    if (!option) return null;
                    return (
                      <label
                        key={value}
                        className={cn(
                          'cursor-pointer rounded-xl border-2 p-4 transition-colors',
                          mode === value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/40'
                        )}
                      >
                        <input
                          type="radio"
                          name="compression-mode"
                          value={value}
                          checked={mode === value}
                          onChange={() => setMode(value)}
                          className="sr-only"
                        />
                        <span className="text-foreground block text-sm font-semibold">
                          {option.title}
                        </span>
                        <span className="text-muted-foreground mt-1 block text-xs leading-5">
                          {option.description}
                        </span>
                      </label>
                    );
                  }
                )}
              </div>
            </fieldset>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="border-destructive/30 bg-destructive/5 text-destructive mt-5 rounded-xl border p-3 text-sm"
            >
              {error}
            </p>
          ) : null}

          {processing && progress.total > 0 ? (
            <div className="mt-5" aria-live="polite">
              <div className="text-muted-foreground mb-2 flex justify-between text-xs">
                <span>{content.progress}</span>
                <span>
                  {progress.done}/{progress.total}
                </span>
              </div>
              <div className="bg-muted h-2 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full transition-[width]"
                  style={{
                    width: `${Math.round((progress.done / progress.total) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ) : null}

          <button
            type="button"
            disabled={!canProcess}
            onClick={process}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {processing ? (
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
            ) : null}
            {processing ? content.working : content.action}
          </button>
        </>
      ) : (
        <div className="py-4 text-center" aria-live="polite">
          <CheckCircle2
            className="mx-auto size-12 text-emerald-600"
            aria-hidden
          />
          <h2 className="text-foreground mt-4 text-2xl font-semibold">
            {content.resultTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {result.pageCount} {content.pages}
          </p>
          <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-xl p-4">
              <span className="text-muted-foreground block text-xs">
                {content.originalSize}
              </span>
              <strong className="text-foreground mt-1 block">
                {formatBytes(result.sourceBytes)}
              </strong>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <span className="text-muted-foreground block text-xs">
                {content.outputSize}
              </span>
              <strong className="text-foreground mt-1 block">
                {formatBytes(result.outputBytes)}
              </strong>
            </div>
          </div>
          <p className="text-muted-foreground mt-4 text-sm">
            {result.reduced
              ? `${savedPercent}% ${content.saved}`
              : content.noReduction}
          </p>
          <a
            href={result.url}
            download={result.name}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mx-auto mt-6 flex max-w-sm items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold"
          >
            <Download className="size-5" aria-hidden />
            {content.download}
          </a>
          <button
            type="button"
            onClick={clear}
            className="text-muted-foreground hover:text-foreground mt-4 text-sm underline underline-offset-4"
          >
            {content.tryAgain}
          </button>
        </div>
      )}

      <div className="text-muted-foreground mt-5 flex items-center justify-center gap-2 text-xs">
        <LockKeyhole className="size-4" aria-hidden />
        <span>{privacyNote}</span>
      </div>
    </div>
  );
}
