'use client';

import { useEffect, useState } from 'react';
import { Download, FileText, Loader2, ZoomIn, ZoomOut } from 'lucide-react';

import {
  parseDocxArrayBuffer,
  type DocxBlockNode,
  type DocxParagraphNode,
  type DocxRunNode,
  type ParsedDocxDocument,
} from '@/shared/lib/docx-browser-parser';
import { TRANSLATE_PRIMARY_CTA_CLASSNAME } from '@/config/translate-ui';
import { cn } from '@/shared/lib/utils';

type DocxPreviewPaneProps = {
  fileUrl: string;
  downloadUrl?: string | null;
  downloadLabel: string;
  loadingLabel?: string;
  fallbackTitle: string;
  fallbackHint: string;
};

function renderRun(
  run: DocxRunNode,
  idx: number,
  mediaUrls: Map<string, string>
) {
  if (run.type === 'break') {
    return <br key={idx} />;
  }
  if (run.type === 'image') {
    const src = mediaUrls.get(run.mediaPath);
    if (!src) return null;
    return (
      <img
        key={idx}
        src={src}
        alt={run.alt || 'Document illustration'}
        className="my-2 inline-block max-h-[480px] max-w-full rounded border border-slate-200/70 object-contain"
      />
    );
  }

  const style: React.CSSProperties = {};
  if (run.color) style.color = run.color;
  if (run.fontSizePt) style.fontSize = `${run.fontSizePt}pt`;

  const className = cn(
    run.bold && 'font-semibold',
    run.italic && 'italic',
    run.underline && 'underline',
    run.strike && 'line-through'
  );

  if (run.href) {
    return (
      <a
        key={idx}
        href={run.href}
        target="_blank"
        rel="noopener noreferrer"
        style={style}
        className={cn('text-sky-700 underline', className)}
      >
        {run.text}
      </a>
    );
  }

  return (
    <span key={idx} style={style} className={className || undefined}>
      {run.text}
    </span>
  );
}

function renderParagraph(
  p: DocxParagraphNode,
  idx: number,
  mediaUrls: Map<string, string>,
  inTable = false
) {
  const alignClass =
    p.align === 'center'
      ? 'text-center'
      : p.align === 'right'
        ? 'text-right'
        : p.align === 'justify'
          ? 'text-justify'
          : 'text-left';

  const headingClass =
    p.headingLevel === 1
      ? 'mt-5 mb-2.5 text-xl font-bold leading-snug text-slate-900'
      : p.headingLevel === 2
        ? 'mt-4 mb-2 text-lg font-semibold leading-snug text-slate-900'
        : p.headingLevel === 3
          ? 'mt-3 mb-1.5 text-base font-semibold leading-snug text-slate-900'
          : p.headingLevel === 4
            ? 'mt-2.5 mb-1 text-sm font-semibold leading-snug text-slate-900'
            : inTable
              ? 'my-0.5 text-[12.5px] leading-relaxed text-slate-800'
              : 'my-1.5 text-[13.5px] leading-relaxed text-slate-800';

  return (
    <p
      key={idx}
      className={cn(
        headingClass,
        alignClass,
        p.isListItem && 'pl-4 before:mr-2 before:content-["•"]'
      )}
    >
      {p.runs.map((run, rIdx) => renderRun(run, rIdx, mediaUrls))}
    </p>
  );
}

function renderBlock(
  block: DocxBlockNode,
  idx: number,
  mediaUrls: Map<string, string>
) {
  if (block.type === 'pageBreak') return null;
  if (block.type === 'paragraph') {
    return renderParagraph(block, idx, mediaUrls);
  }
  if (block.type === 'table') {
    return (
      <div key={idx} className="my-3 overflow-x-auto">
        <table className="w-full border-collapse border border-slate-300 text-left">
          <tbody>
            {block.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    colSpan={cell.colSpan > 1 ? cell.colSpan : undefined}
                    style={
                      cell.shading
                        ? { backgroundColor: cell.shading }
                        : undefined
                    }
                    className="border border-slate-300 px-2.5 py-1.5 align-top"
                  >
                    {cell.paragraphs.map((p, pIdx) =>
                      renderParagraph(p, pIdx, mediaUrls, true)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}

export function DocxPreviewPane({
  fileUrl,
  downloadUrl,
  downloadLabel,
  loadingLabel = 'Loading DOCX preview…',
  fallbackTitle,
  fallbackHint,
}: DocxPreviewPaneProps) {
  const [doc, setDoc] = useState<ParsedDocxDocument | null>(null);
  const [mediaUrls, setMediaUrls] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(fileUrl, { credentials: 'include' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const buf = await res.arrayBuffer();
        const parsed = await parseDocxArrayBuffer(buf);
        if (cancelled) return;

        const urlMap = new Map<string, string>();
        for (const [key, item] of parsed.media) {
          const copy = new Uint8Array(item.bytes.byteLength);
          copy.set(item.bytes);
          const blobUrl = URL.createObjectURL(
            new Blob([copy], { type: item.mimeType })
          );
          createdUrls.push(blobUrl);
          urlMap.set(key, blobUrl);
        }

        setMediaUrls(urlMap);
        setDoc(parsed);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Preview failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
      for (const u of createdUrls) {
        URL.revokeObjectURL(u);
      }
    };
  }, [fileUrl]);

  if (loading) {
    return (
      <div className="flex h-[calc(100dvh-11rem)] w-full flex-col items-center justify-center gap-3 p-8 text-center">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">{loadingLabel}</p>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="flex h-[calc(100dvh-11rem)] w-full flex-col items-center justify-center gap-4 p-8 text-center">
        <FileText className="size-10 text-primary" />
        <div className="max-w-sm">
          <p className="text-base font-semibold text-foreground">
            {fallbackTitle}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{fallbackHint}</p>
        </div>
        {downloadUrl ? (
          <a
            href={downloadUrl}
            download
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-medium',
              TRANSLATE_PRIMARY_CTA_CLASSNAME
            )}
          >
            <Download className="size-4" />
            {downloadLabel}
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-11rem)] w-full flex-col bg-slate-100/90 dark:bg-zinc-900/80">
      {/* Mini zoom toolbar */}
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
        <span className="font-medium">
          DOCX · {doc.pages.length}{' '}
          {doc.pages.length === 1 ? 'section' : 'sections'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(70, z - 10))}
            aria-label="Zoom out"
            className="inline-flex size-6 items-center justify-center rounded hover:bg-muted hover:text-foreground"
          >
            <ZoomOut className="size-3.5" />
          </button>
          <span className="w-10 text-center tabular-nums">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(140, z + 10))}
            aria-label="Zoom in"
            className="inline-flex size-6 items-center justify-center rounded hover:bg-muted hover:text-foreground"
          >
            <ZoomIn className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable paper pages */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div
          className="mx-auto space-y-5 origin-top transition-transform"
          style={{
            maxWidth: `${Math.round((760 * zoom) / 100)}px`,
            fontSize: `${zoom}%`,
          }}
        >
          {doc.pages.map((blocks, pageIdx) => (
            <article
              key={pageIdx}
              className="rounded-md border border-slate-200 bg-white px-6 py-7 text-slate-900 shadow-xs sm:px-9 sm:py-9"
            >
              {blocks.length > 0 ? (
                blocks.map((block, bIdx) =>
                  renderBlock(block, bIdx, mediaUrls)
                )
              ) : (
                <p className="text-center text-xs text-slate-400">—</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
