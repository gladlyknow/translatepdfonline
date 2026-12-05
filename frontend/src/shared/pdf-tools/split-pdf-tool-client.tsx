'use client';

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Trash2,
  UploadCloud,
} from 'lucide-react';

import {
  createStoredZip,
  formatBytes,
  hasPdfSignature,
  isPdfFile,
  LOCAL_PDF_TOOL_LIMITS,
  parsePdfPageRanges,
  readPdfPageCount,
  splitPdfBuffer,
} from '@/shared/lib/local-pdf-tools';
import { cn } from '@/shared/lib/utils';

import type { SplitPdfToolContent } from './page-pdf-tool-content';

function errorCode(error: unknown) {
  return error instanceof Error && error.message ? error.message : 'DEFAULT';
}

export function SplitPdfToolClient({
  content,
  privacyNote,
}: {
  content: SplitPdfToolContent;
  privacyNote: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<'ranges' | 'every-page'>('ranges');
  const [rangeValue, setRangeValue] = useState('1-3, 5');
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    url: string;
    name: string;
    fileCount: number;
    bytes: number;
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

    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const pages = await readPdfPageCount(bytes);
      setFile(selected);
      setPageCount(pages);
      setRangeValue(pages >= 3 ? '1-3' : `1-${pages}`);
    } catch (caught) {
      setKnownError(errorCode(caught));
    }
  };

  const onSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    await loadFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    await loadFile(event.dataTransfer.files?.[0]);
  };

  const clear = () => {
    setFile(null);
    setPageCount(0);
    setError('');
    revokeResult();
  };

  const process = async () => {
    if (!file || !pageCount) return;
    setProcessing(true);
    setError('');
    revokeResult();
    try {
      const ranges =
        mode === 'every-page'
          ? Array.from({ length: pageCount }, (_, index) => ({
              startPage: index + 1,
              endPage: index + 1,
              label: `${index + 1}`,
            }))
          : parsePdfPageRanges(rangeValue, pageCount);
      const base = file.name.replace(/\.pdf$/i, '').trim() || 'document';
      const source = new Uint8Array(await file.arrayBuffer());
      const outputs = await splitPdfBuffer(source, ranges);
      const zip = createStoredZip(
        outputs.map((output) => ({
          name: `${base}-pages-${output.label}.pdf`,
          bytes: output.bytes,
        }))
      );
      const url = URL.createObjectURL(
        new Blob([zip as BlobPart], { type: 'application/zip' })
      );
      downloadUrlRef.current = url;
      setResult({
        url,
        name: `${base}-split.zip`,
        fileCount: outputs.length,
        bytes: zip.byteLength,
      });
    } catch (caught) {
      setKnownError(errorCode(caught));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="border-border bg-card mx-auto w-full max-w-4xl rounded-3xl border p-4 text-left shadow-sm sm:p-7">
      {!result ? (
        <>
          {!file ? (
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
              <UploadCloud
                className="text-primary mx-auto size-10"
                aria-hidden
              />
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
                {content.chooseFile}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-border bg-background flex items-center gap-3 rounded-xl border p-4">
                <FileText
                  className="text-primary size-6 shrink-0"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-semibold">
                    {file.name}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {pageCount} {content.pages} · {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clear}
                  aria-label={content.remove}
                  title={content.remove}
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              <fieldset>
                <legend className="text-foreground mb-3 font-semibold">
                  {content.modeLabel}
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ['ranges', content.rangeMode],
                      ['every-page', content.everyPageMode],
                    ] as const
                  ).map(([value, label]) => (
                    <label
                      key={value}
                      className={cn(
                        'cursor-pointer rounded-xl border-2 p-4 text-sm font-semibold transition-colors',
                        mode === value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/40'
                      )}
                    >
                      <input
                        type="radio"
                        name="split-mode"
                        value={value}
                        checked={mode === value}
                        onChange={() => setMode(value)}
                        className="mr-2"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {mode === 'ranges' ? (
                <div>
                  <label
                    htmlFor="pdf-page-ranges"
                    className="text-foreground text-sm font-semibold"
                  >
                    {content.rangeLabel}
                  </label>
                  <input
                    id="pdf-page-ranges"
                    value={rangeValue}
                    onChange={(event) => setRangeValue(event.target.value)}
                    placeholder={content.rangePlaceholder}
                    className="border-border bg-background text-foreground focus:border-primary mt-2 w-full rounded-xl border px-4 py-3 outline-none"
                  />
                  <p className="text-muted-foreground mt-2 text-xs leading-5">
                    {content.rangeHelp}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={onSelect}
            aria-label={content.chooseFile}
            className="sr-only"
          />

          {error ? (
            <p
              role="alert"
              className="border-destructive/30 bg-destructive/5 text-destructive mt-5 rounded-xl border p-3 text-sm"
            >
              {error}
            </p>
          ) : null}

          {file ? (
            <button
              type="button"
              disabled={processing}
              onClick={process}
              className="bg-primary text-primary-foreground hover:bg-primary/90 mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold disabled:opacity-50"
            >
              {processing ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden />
              ) : null}
              {processing ? content.working : content.action}
            </button>
          ) : null}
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
            {content.resultDescription}
          </p>
          <p className="text-foreground mt-5 font-semibold">
            {result.fileCount} {content.outputFiles} ·{' '}
            {formatBytes(result.bytes)}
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

      <div className="text-muted-foreground mt-5 flex items-center justify-center gap-2 text-center text-xs">
        <LockKeyhole className="size-4 shrink-0" aria-hidden />
        <span>{privacyNote}</span>
      </div>
    </div>
  );
}
