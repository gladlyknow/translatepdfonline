'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  History,
  Home,
  Languages,
  Link2,
  Link2Off,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';

import { useSession } from '@/core/auth/client';
import { usePathname, useRouter } from '@/core/i18n/navigation';
import { TRANSLATE_PRIMARY_CTA_CLASSNAME } from '@/config/translate-ui';
import { UploadDropzone } from '@/shared/components/translate/UploadDropzone';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { useAppContext } from '@/shared/contexts/app';
import { useTranslateShellChromeOptional } from '@/shared/contexts/translate-shell-chrome';
import {
  translateApi,
  type TaskDetail,
  type TaskView,
  type UILang,
} from '@/shared/lib/translate-api';
import { normalizePageRangeInput } from '@/shared/lib/translate-billing-estimate';
import {
  SUPPORTED_UI_LANGS,
  toSupportedUiLang,
} from '@/shared/lib/translate-langs';
import { cn } from '@/shared/lib/utils';

const PdfViewerPane = dynamic(
  () =>
    import('@/shared/components/translate/PdfViewerPane').then((m) => ({
      default: m.PdfViewerPane,
    })),
  { ssr: false }
);

const TASK_PARAM = 'task';
const DOC_PARAM = 'document';
const SOURCE_LANG_PARAM = 'source_lang';
const TARGET_LANG_PARAM = 'target_lang';
const PAGE_RANGE_PARAM = 'page_range';
const POLL_INTERVAL_MS_ACTIVE = 4_000;
const HISTORY_PAGE_SIZE = 6;
const ACCEPT_FILES =
  'application/pdf,image/png,image/jpeg,image/webp,image/bmp';

type OutputFormat = 'pdf' | 'docx';

function toLang(v: string | null): UILang | '' {
  return toSupportedUiLang(v);
}

function isImageFilename(name: string | null | undefined): boolean {
  return Boolean(name && /\.(png|jpe?g|bmp|webp)$/i.test(name));
}

export function OcrTranslatePageClient() {
  const t = useTranslations('translate.task');
  const tHome = useTranslations('translate.home');
  const tTranslate = useTranslations('translate.translate');
  const tLang = useTranslations('translate.languages');
  const tOcrWb = useTranslations('translate.ocrWorkbench');

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user, fetchUserCredits } = useAppContext();
  const { data: session, isPending: sessionPending } = useSession();
  const sessionUserId = session?.user?.id ?? null;
  const shellChrome = useTranslateShellChromeOptional();

  useLayoutEffect(() => {
    shellChrome?.setHeaderCollapsed(false);
  }, [shellChrome]);

  const [sourceLang, setSourceLang] = useState<UILang | ''>('');
  const [targetLang, setTargetLang] = useState<UILang | ''>('');
  const [pageRangeInput, setPageRangeInput] = useState('');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('pdf');

  const [documentId, setDocumentId] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [documentSizeBytes, setDocumentSizeBytes] = useState<number | null>(
    null
  );
  const [documentPageCount, setDocumentPageCount] = useState<number | null>(
    null
  );
  const [lastUploadedFile, setLastUploadedFile] = useState<{
    name: string;
    size: number;
  } | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string>('');
  const [sourceNumPages, setSourceNumPages] = useState<number | null>(null);
  const [translatedNumPages, setTranslatedNumPages] = useState<number | null>(
    null
  );

  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskStatus, setTaskStatus] = useState<string | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskDetail | null>(null);
  const [taskView, setTaskView] = useState<TaskView | null>(null);

  const [sourcePage, setSourcePage] = useState(1);
  const [translatedPage, setTranslatedPage] = useState(1);
  const [syncPages, setSyncPages] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [mobileTab, setMobileTab] = useState<'source' | 'translated'>('source');

  const [starting, setStarting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingDoc, setDeletingDoc] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pollEpoch, setPollEpoch] = useState(0);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [recentTasks, setRecentTasks] = useState<
    Array<{
      id: string;
      status: string;
      source_lang: string;
      target_lang: string;
      document_filename?: string | null;
      created_at: string;
    }>
  >([]);
  const [recentDocs, setRecentDocs] = useState<
    Array<{ id: string; filename: string; size_bytes: number; created_at: string }>
  >([]);
  const [historyTaskPage, setHistoryTaskPage] = useState(0);
  const [historyDocPage, setHistoryDocPage] = useState(0);

  const startLockRef = useRef(false);
  const blockAutoLoadRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollInFlightRef = useRef(false);

  const replaceQuery = useCallback(
    (patch: {
      taskId?: string | null;
      documentId?: string | null;
      sourceLang?: UILang | '' | null;
      targetLang?: UILang | '' | null;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      if (patch.taskId !== undefined) {
        if (patch.taskId) params.set(TASK_PARAM, patch.taskId);
        else params.delete(TASK_PARAM);
      }
      if (patch.documentId !== undefined) {
        if (patch.documentId) params.set(DOC_PARAM, patch.documentId);
        else params.delete(DOC_PARAM);
      }
      if (patch.sourceLang !== undefined) {
        if (patch.sourceLang) params.set(SOURCE_LANG_PARAM, patch.sourceLang);
        else params.delete(SOURCE_LANG_PARAM);
      }
      if (patch.targetLang !== undefined) {
        if (patch.targetLang) params.set(TARGET_LANG_PARAM, patch.targetLang);
        else params.delete(TARGET_LANG_PARAM);
      }
      const next = params.toString();
      const target = next ? `${pathname}?${next}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // 从 URL 恢复任务
  useEffect(() => {
    const tid = searchParams.get(TASK_PARAM)?.trim();
    if (!tid || taskId === tid) return;
    let cancelled = false;
    (async () => {
      try {
        const [detail, view] = await Promise.all([
          translateApi.getTask(tid),
          translateApi.getTaskView(tid).catch(() => null),
        ]);
        if (cancelled) return;
        setTaskId(tid);
        setTaskStatus(detail.status);
        setTaskDetail(detail);
        if (view) {
          setTaskView(view);
          setDocumentId(detail.document_id);
          setFilename(view.document_filename);
          setDocumentSizeBytes(view.document_size_bytes ?? null);
          setLastUploadedFile({
            name: view.document_filename,
            size: view.document_size_bytes ?? 0,
          });
          if (view.output_format === 'docx' || view.output_format === 'pdf') {
            setOutputFormat(view.output_format);
          }
          setSourceLang(toLang(detail.source_lang));
          if (detail.target_lang) setTargetLang(toLang(detail.target_lang));
          if (detail.status === 'completed') {
            setMobileTab('translated');
          }
        }
      } catch {
        if (!cancelled) {
          replaceQuery({ taskId: null });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, taskId, replaceQuery]);

  // 从 URL 读取 document / lang / page_range 预设
  useEffect(() => {
    const qDoc = searchParams.get(DOC_PARAM);
    if (qDoc && !documentId) setDocumentId(qDoc);
    const qSource = toLang(searchParams.get(SOURCE_LANG_PARAM));
    const qTarget = toLang(searchParams.get(TARGET_LANG_PARAM));
    if (qSource && !sourceLang) setSourceLang(qSource);
    if (qTarget && !targetLang) setTargetLang(qTarget);
    const qRange = searchParams.get(PAGE_RANGE_PARAM)?.trim();
    if (qRange && !pageRangeInput) setPageRangeInput(qRange);
  }, [searchParams, documentId, sourceLang, targetLang, pageRangeInput]);

  // 若无指定任务/文档，自动加载最近上传的文档（仅已登录用户）
  useEffect(() => {
    if (documentId || searchParams.get(TASK_PARAM) || blockAutoLoadRef.current)
      return;
    if (!sessionUserId) return;
    let cancelled = false;
    translateApi
      .listDocuments({ limit: 1, offset: 0 })
      .then((docs) => {
        if (!cancelled && docs.length > 0) {
          const d = docs[0];
          setDocumentId(d.id);
          setFilename(d.filename);
          setDocumentSizeBytes(d.size_bytes ?? null);
          setLastUploadedFile({ name: d.filename, size: d.size_bytes ?? 0 });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [documentId, searchParams, sessionUserId]);

  // 加载当前文档元信息与预览地址
  useEffect(() => {
    if (!documentId) {
      setDocumentPageCount(null);
      setSourcePreviewUrl('');
      setSourceNumPages(null);
      return;
    }
    let cancelled = false;
    Promise.all([
      translateApi.getDocument(documentId).catch(() => null),
      translateApi.getDocumentPreviewUrl(documentId, 1).catch(() => null),
    ]).then(([doc, preview]) => {
      if (cancelled) return;
      if (doc) {
        setFilename(doc.filename);
        setDocumentSizeBytes(doc.size_bytes ?? null);
        setLastUploadedFile({ name: doc.filename, size: doc.size_bytes ?? 0 });
        const pc = isImageFilename(doc.filename)
          ? 1
          : typeof doc.page_count === 'number' && doc.page_count > 0
            ? doc.page_count
            : null;
        setDocumentPageCount(pc);
      }
      if (preview?.preview_url) {
        setSourcePreviewUrl(preview.preview_url);
        if (preview.total_pages > 0) {
          setDocumentPageCount((prev) => prev ?? preview.total_pages);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  // 轮询任务状态（前端每 4 秒轮询并触发服务端懒推进）
  useEffect(() => {
    if (!taskId) return;
    let cancelled = false;
    const clearTimer = () => {
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
    const poll = async () => {
      if (cancelled || pollInFlightRef.current) return;
      pollInFlightRef.current = true;
      try {
        const detail = await translateApi.getTask(taskId);
        if (cancelled) return;
        setTaskStatus(detail.status);
        setTaskDetail(detail);

        if (
          detail.status === 'completed' ||
          detail.status === 'failed' ||
          detail.status === 'cancelled'
        ) {
          const view = await translateApi.getTaskView(taskId).catch(() => null);
          if (!cancelled && view) {
            setTaskView(view);
            if (detail.status === 'completed') {
              setMobileTab('translated');
              void fetchUserCredits?.();
            }
          }
          return;
        }

        pollTimerRef.current = setTimeout(() => {
          void poll();
        }, POLL_INTERVAL_MS_ACTIVE);
      } catch {
        if (!cancelled) {
          pollTimerRef.current = setTimeout(() => {
            void poll();
          }, POLL_INTERVAL_MS_ACTIVE);
        }
      } finally {
        pollInFlightRef.current = false;
      }
    };

    void poll();
    return () => {
      cancelled = true;
      clearTimer();
      pollInFlightRef.current = false;
    };
  }, [taskId, pollEpoch, fetchUserCredits]);

  // 加载历史抽屉
  useEffect(() => {
    if (!historyOpen) return;
    let cancelled = false;
    Promise.all([
      translateApi.listTasks({
        limit: HISTORY_PAGE_SIZE,
        offset: historyTaskPage * HISTORY_PAGE_SIZE,
        ocrOnly: true,
      }),
      translateApi.listDocuments({
        limit: HISTORY_PAGE_SIZE,
        offset: historyDocPage * HISTORY_PAGE_SIZE,
      }),
    ])
      .then(([tasks, docs]) => {
        if (cancelled) return;
        setRecentTasks(tasks);
        setRecentDocs(docs);
      })
      .catch(() => {
        if (!cancelled) {
          setRecentTasks([]);
          setRecentDocs([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [historyOpen, historyTaskPage, historyDocPage, taskId, taskStatus]);

  const handleUploaded = useCallback(
    (docId: string, name: string, sizeBytes: number) => {
      blockAutoLoadRef.current = false;
      setDocumentId(docId);
      setFilename(name);
      setDocumentSizeBytes(sizeBytes);
      setLastUploadedFile({ name, size: sizeBytes });
      setTaskId(null);
      setTaskStatus(null);
      setTaskDetail(null);
      setTaskView(null);
      setSubmitError(null);
      setSourcePage(1);
      setTranslatedPage(1);
      setTranslatedNumPages(null);
      setMobileTab('source');
      replaceQuery({
        taskId: null,
        documentId: docId,
        sourceLang: sourceLang || null,
        targetLang: targetLang || null,
      });
    },
    [replaceQuery, sourceLang, targetLang]
  );

  const handleDeleteDocument = async () => {
    if (!documentId || deletingDoc) return;
    if (!window.confirm(tHome('deleteDocumentConfirm'))) return;
    setDeletingDoc(true);
    try {
      await translateApi.deleteDocument(documentId);
      blockAutoLoadRef.current = true;
      setDocumentId(null);
      setFilename(null);
      setDocumentSizeBytes(null);
      setDocumentPageCount(null);
      setLastUploadedFile(null);
      setSourcePreviewUrl('');
      setTaskId(null);
      setTaskStatus(null);
      setTaskDetail(null);
      setTaskView(null);
      replaceQuery({ taskId: null, documentId: null });
    } finally {
      setDeletingDoc(false);
    }
  };

  const handleStartTranslation = async () => {
    if (!documentId || !targetLang || starting || startLockRef.current) return;
    if (sourceLang && sourceLang === targetLang) {
      setSubmitError(tOcrWb('sameLangError'));
      return;
    }

    startLockRef.current = true;
    setStarting(true);
    setSubmitError(null);

    try {
      const isImg = isImageFilename(filename ?? lastUploadedFile?.name);
      let effectivePageCount = isImg ? 1 : documentPageCount;
      if (!isImg && (effectivePageCount == null || effectivePageCount < 1)) {
        for (let i = 0; i < 4; i += 1) {
          const doc = await translateApi.getDocument(documentId).catch(() => null);
          if (doc?.page_count && doc.page_count > 0) {
            effectivePageCount = doc.page_count;
            setDocumentPageCount(doc.page_count);
            break;
          }
          if (i < 3) await new Promise((r) => setTimeout(r, 350));
        }
      }

      const rangeNorm = isImg ? null : normalizePageRangeInput(pageRangeInput);
      let sliceKey: string | null = null;
      if (rangeNorm) {
        const { buildPdfSliceBytes } = await import(
          '@/shared/lib/pdf-page-slice'
        );
        const [presign, preview] = await Promise.all([
          translateApi.getPresignedSlice(documentId, rangeNorm),
          translateApi.getDocumentPreviewUrl(documentId, 1),
        ]);
        const pdfRes = await fetch(preview.preview_url);
        if (!pdfRes.ok) {
          throw new Error(
            `Failed to download source PDF for slicing (${pdfRes.status})`
          );
        }
        const sliced = await buildPdfSliceBytes(
          await pdfRes.arrayBuffer(),
          rangeNorm
        );
        const put = await fetch(presign.upload_url, {
          method: 'PUT',
          body: new Blob([sliced], { type: 'application/pdf' }),
          headers: { 'Content-Type': 'application/pdf' },
        });
        if (!put.ok) {
          throw new Error(`Slice upload failed (${put.status})`);
        }
        sliceKey = presign.slice_object_key;
      }

      const res = await translateApi.createOcrTask(
        documentId,
        sourceLang || 'auto',
        targetLang,
        {
          page_range: rangeNorm,
          source_slice_object_key: sliceKey,
          output_format: outputFormat,
        }
      );

      if (
        res.page_range_adjusted === true &&
        res.page_range_user_input &&
        res.page_range_effective != null
      ) {
        toast.message(
          tHome('pageRangeAdjustedNotice', {
            userRange: res.page_range_user_input,
            effectiveRange: res.page_range_effective,
            docPages:
              typeof res.document_page_count === 'number'
                ? String(res.document_page_count)
                : '—',
          })
        );
      }

      setTaskId(res.task_id);
      setTaskStatus('queued');
      setTaskDetail(null);
      setTaskView(null);
      setTranslatedPage(1);
      setTranslatedNumPages(null);
      replaceQuery({
        taskId: res.task_id,
        documentId,
        sourceLang: sourceLang || null,
        targetLang,
      });
    } catch (e) {
      const err = e as Error & {
        status?: number;
        body?: Record<string, unknown>;
      };
      if (err.status === 402) {
        const need = typeof err.body?.need === 'number' ? err.body.need : null;
        const have = typeof err.body?.have === 'number' ? err.body.have : null;
        setSubmitError(
          need != null && have != null
            ? tTranslate('creditsModalIntro', {
                shortfall: String(Math.max(0, need - have)),
                need: String(need),
                have: String(have),
              })
            : tTranslate('creditsModalIntroGeneric')
        );
      } else if (err.body?.code === 'same_source_target_lang') {
        setSubmitError(tOcrWb('sameLangError'));
      } else {
        setSubmitError(
          e instanceof Error ? e.message : tTranslate('createTaskFailed')
        );
      }
    } finally {
      setStarting(false);
      startLockRef.current = false;
    }
  };

  const handleRefresh = async () => {
    if (!taskId || refreshing) return;
    setRefreshing(true);
    try {
      const detail = await translateApi.getTask(taskId);
      setTaskStatus(detail.status);
      setTaskDetail(detail);
      if (
        detail.status === 'completed' ||
        detail.status === 'failed' ||
        detail.status === 'cancelled'
      ) {
        const view = await translateApi.getTaskView(taskId).catch(() => null);
        if (view) setTaskView(view);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleCancel = async () => {
    if (!taskId || refreshing) return;
    setRefreshing(true);
    try {
      await translateApi.cancelTask(taskId);
      setTaskStatus('cancelled');
      setSubmitError(null);
      await handleRefresh();
    } catch (e) {
      setSubmitError(
        e instanceof Error ? e.message : tTranslate('createTaskFailed')
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleRetry = async () => {
    if (!taskId || refreshing) return;
    setRefreshing(true);
    try {
      await translateApi.retryOcrTask(taskId);
      setTaskStatus('queued');
      setSubmitError(null);
      setPollEpoch((n) => n + 1);
    } catch (e) {
      setSubmitError(
        e instanceof Error ? e.message : tTranslate('createTaskFailed')
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleRequireSignIn = () => {
    const qs = searchParams.toString();
    const redirectTo = qs ? `${pathname}?${qs}` : pathname;
    router.push(`/sign-in?redirect=${encodeURIComponent(redirectTo)}`);
  };

  const stageLabel = useCallback(
    (stage: string | null | undefined) => {
      if (!stage) return '';
      const map: Record<string, string> = {
        baidu_doc_submit: 'stageBaiduDocSubmit',
        baidu_doc_poll: 'stageBaiduDocPoll',
        completed: 'stageCompleted',
        task_created: 'stageTaskCreated',
      };
      const key = map[stage];
      return key ? tOcrWb(key) : stage.replace(/_/g, ' ');
    },
    [tOcrWb]
  );

  const taskAwaiting =
    Boolean(taskId) &&
    (taskStatus == null ||
      taskStatus === 'queued' ||
      taskStatus === 'processing');

  const taskProgress = useMemo(() => {
    if (!taskId) return 0;
    if (taskStatus === 'completed') return 100;
    if (taskStatus === 'failed' || taskStatus === 'cancelled') return 0;
    return Math.max(10, Math.min(95, taskDetail?.progress_percent ?? 18));
  }, [taskId, taskStatus, taskDetail?.progress_percent]);

  const effectiveSourceTotal =
    sourceNumPages ?? documentPageCount ?? 1;
  const effectiveTranslatedTotal =
    translatedNumPages ?? effectiveSourceTotal;

  const handleSourcePageChange = useCallback(
    (next: number) => {
      const clamped = Math.max(1, Math.min(effectiveSourceTotal, next));
      setSourcePage(clamped);
      if (syncPages) {
        setTranslatedPage(
          Math.max(1, Math.min(effectiveTranslatedTotal, clamped))
        );
      }
    },
    [effectiveSourceTotal, effectiveTranslatedTotal, syncPages]
  );

  const handleTranslatedPageChange = useCallback(
    (next: number) => {
      const clamped = Math.max(1, Math.min(effectiveTranslatedTotal, next));
      setTranslatedPage(clamped);
      if (syncPages) {
        setSourcePage(Math.max(1, Math.min(effectiveSourceTotal, clamped)));
      }
    },
    [effectiveSourceTotal, effectiveTranslatedTotal, syncPages]
  );

  const activeSourceUrl =
    (taskId ? taskView?.source_pdf_url : null) || sourcePreviewUrl || '';
  const translatedPreviewUrl =
    taskStatus === 'completed' ? taskView?.translated_preview_url ?? null : null;
  const primaryDownloadUrl =
    taskStatus === 'completed' ? taskView?.primary_file_url ?? null : null;
  const effectiveOutputFormat: OutputFormat =
    taskView?.output_format === 'docx' ? 'docx' : outputFormat;
  const isSourceImage = isImageFilename(filename ?? lastUploadedFile?.name);

  const restoringFromUrl =
    Boolean(searchParams.get(TASK_PARAM)?.trim()) && !taskId;

  if (restoringFromUrl) {
    return (
      <div className="flex min-h-[55vh] flex-1 flex-col items-center justify-center gap-3 p-8 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm">{t('restoring')}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] w-full min-w-0 flex-1 flex-col bg-muted/20 md:flex-row">
      {/* Left Control Sidebar */}
      <aside className="flex w-full shrink-0 flex-col gap-4 border-b border-border bg-background p-4 md:w-80 md:border-r md:border-b-0">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Home className="size-3.5 text-muted-foreground" />
              {tOcrWb('navHome')}
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <History className="size-3.5 text-muted-foreground" />
              {tOcrWb('navHistLog')}
            </button>
          </div>
          {user?.id || sessionUserId ? (
            <button
              type="button"
              onClick={() => router.push('/pricing')}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              title={tHome('buyCredits')}
            >
              <span className="tabular-nums font-semibold">
                {user?.credits?.remainingCredits ?? (sessionPending ? '…' : '—')}
              </span>
              <span className="text-muted-foreground">cr</span>
            </button>
          ) : null}
        </div>

        {/* File Upload Card */}
        <div className="space-y-2.5 rounded-xl border border-border bg-card p-3.5">
          <UploadDropzone
            onUploaded={handleUploaded}
            initialFile={lastUploadedFile}
            compactToolbar
            accept={ACCEPT_FILES}
            onRequireSignIn={handleRequireSignIn}
          />
          {documentId && (filename || lastUploadedFile) ? (
            <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs text-muted-foreground">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {filename ?? lastUploadedFile?.name}
                </p>
                <p className="mt-0.5 tabular-nums">
                  {documentSizeBytes != null
                    ? `${(documentSizeBytes / 1024 / 1024).toFixed(2)} MB`
                    : '—'}
                  {documentPageCount != null ? ` · ${documentPageCount}p` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDeleteDocument}
                disabled={deletingDoc}
                aria-label={tHome('deleteDocumentPermanently')}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50"
              >
                {deletingDoc ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
              </button>
            </div>
          ) : null}
        </div>

        {/* Translation Settings Card */}
        <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
          <div className="grid grid-cols-1 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                {tOcrWb('sourceLangLabel')}
              </span>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value as UILang | '')}
                disabled={starting || taskAwaiting}
                className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus:border-primary focus:outline-none disabled:opacity-60"
              >
                <option value="">{tOcrWb('sourceAutoDetect')}</option>
                {SUPPORTED_UI_LANGS.map((lang) => (
                  <option key={lang} value={lang}>
                    {tLang(lang)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                {tOcrWb('targetLangLabel')}
              </span>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value as UILang | '')}
                disabled={starting || taskAwaiting}
                className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus:border-primary focus:outline-none disabled:opacity-60"
              >
                <option value="">{tTranslate('selectTargetLang')}</option>
                {SUPPORTED_UI_LANGS.map((lang) => (
                  <option key={lang} value={lang}>
                    {tLang(lang)}
                  </option>
                ))}
              </select>
            </label>

            {!isSourceImage ? (
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {tOcrWb('pageRangeColumnShort')} ·{' '}
                  {tOcrWb('ocrPageRangePlaceholder')}
                </span>
                <input
                  type="text"
                  value={pageRangeInput}
                  onChange={(e) => setPageRangeInput(e.target.value)}
                  placeholder="1-5"
                  disabled={starting || taskAwaiting}
                  className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none disabled:opacity-60"
                />
              </label>
            ) : null}

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                {tOcrWb('outputFormatLabel')}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/40 p-1">
                {(['pdf', 'docx'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={starting || taskAwaiting}
                    onClick={() => setOutputFormat(fmt)}
                    className={cn(
                      'rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                      outputFormat === fmt
                        ? 'bg-background text-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {fmt === 'pdf'
                      ? tOcrWb('outputFormatPdf')
                      : tOcrWb('outputFormatDocx')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartTranslation}
            disabled={!documentId || !targetLang || starting || taskAwaiting}
            className={cn(
              'flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium',
              TRANSLATE_PRIMARY_CTA_CLASSNAME
            )}
          >
            {starting || taskAwaiting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Languages className="size-4" />
            )}
            {starting || taskAwaiting
              ? tTranslate('submitting')
              : tOcrWb('startTranslateBtn')}
          </button>

          {submitError ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {submitError}
            </p>
          ) : null}
        </div>

        {/* Active Task Status Card */}
        {taskId ? (
          <div className="space-y-2.5 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                {taskStatus === 'completed' ? (
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                ) : taskStatus === 'failed' || taskStatus === 'cancelled' ? (
                  <AlertCircle className="size-3.5 text-destructive" />
                ) : (
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                )}
                {taskStatus ? t(taskStatus as any) : t('restoring')}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label={tHome('refreshResult')}
                className="inline-flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('size-3.5', refreshing && 'animate-spin')}
                />
              </button>
            </div>

            {taskAwaiting && taskDetail?.progress_stage ? (
              <p className="text-xs text-muted-foreground">
                {stageLabel(taskDetail.progress_stage)}
              </p>
            ) : null}

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-500',
                  taskStatus === 'completed'
                    ? 'bg-emerald-600'
                    : taskStatus === 'failed'
                      ? 'bg-destructive'
                      : 'bg-primary'
                )}
                style={{ width: `${taskProgress}%` }}
              />
            </div>

            {taskStatus === 'completed' && primaryDownloadUrl ? (
              <a
                href={primaryDownloadUrl}
                download
                className={cn(
                  'flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium',
                  TRANSLATE_PRIMARY_CTA_CLASSNAME
                )}
              >
                <Download className="size-3.5" />
                {effectiveOutputFormat === 'docx'
                  ? tOcrWb('downloadTranslatedDocx')
                  : tOcrWb('downloadTranslatedPdf')}
              </a>
            ) : null}

            {taskAwaiting ? (
              <button
                type="button"
                onClick={handleCancel}
                disabled={refreshing}
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
              >
                <XCircle className="size-3.5" />
                {tOcrWb('cancelTask')}
              </button>
            ) : null}

            {(taskStatus === 'failed' || taskStatus === 'cancelled') ? (
              <div className="space-y-2">
                {taskDetail?.error_message ? (
                  <p className="text-xs text-destructive">
                    {taskDetail.error_message}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={refreshing}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted"
                >
                  <RotateCcw className="size-3.5" />
                  {tOcrWb('retryAction')}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </aside>

      {/* Right Side-by-Side Comparison Workspace */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Viewer Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
          {/* Mobile Pane Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5 md:hidden">
            <button
              type="button"
              onClick={() => setMobileTab('source')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium',
                mobileTab === 'source'
                  ? 'bg-background text-foreground shadow-2xs'
                  : 'text-muted-foreground'
              )}
            >
              {tOcrWb('mobileTabSource')}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('translated')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium',
                mobileTab === 'translated'
                  ? 'bg-background text-foreground shadow-2xs'
                  : 'text-muted-foreground'
              )}
            >
              {tOcrWb('mobileTabTranslated')}
            </button>
          </div>

          {/* Page Navigation & Sync */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSourcePageChange(sourcePage - 1)}
              disabled={sourcePage <= 1}
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40"
              aria-label={tOcrWb('pagesPrev')}
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-[4.5rem] text-center text-xs font-medium tabular-nums text-foreground">
              {sourcePage} / {effectiveSourceTotal}
            </span>
            <button
              type="button"
              onClick={() => handleSourcePageChange(sourcePage + 1)}
              disabled={sourcePage >= effectiveSourceTotal}
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40"
              aria-label={tOcrWb('pagesNext')}
            >
              <ChevronRight className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setSyncPages((s) => !s)}
              className={cn(
                'ml-1 hidden h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors md:inline-flex',
                syncPages
                  ? 'border-primary/40 bg-primary/5 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {syncPages ? (
                <Link2 className="size-3.5" />
              ) : (
                <Link2Off className="size-3.5" />
              )}
              {tOcrWb('syncPagesLabel')}
            </button>
          </div>

          {/* Zoom & Quick Download */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted"
              aria-label="Zoom out"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-11 text-center text-xs tabular-nums text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted"
              aria-label="Zoom in"
            >
              <Plus className="size-3.5" />
            </button>
            {taskStatus === 'completed' && primaryDownloadUrl ? (
              <a
                href={primaryDownloadUrl}
                download
                className={cn(
                  'ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium',
                  TRANSLATE_PRIMARY_CTA_CLASSNAME
                )}
              >
                <Download className="size-3.5" />
                <span className="hidden sm:inline">
                  {effectiveOutputFormat === 'docx'
                    ? tOcrWb('downloadTranslatedDocx')
                    : tOcrWb('downloadTranslatedPdf')}
                </span>
              </a>
            ) : null}
          </div>
        </div>

        {/* Dual Pane Grid */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-2">
          {/* Source Pane */}
          <section
            className={cn(
              'flex min-h-[420px] min-w-0 flex-col rounded-xl border border-border bg-card',
              mobileTab !== 'source' && 'hidden md:flex'
            )}
          >
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5 text-xs font-medium text-muted-foreground">
              <span>{tHome('sourceLabel')}</span>
              {filename ? (
                <span className="max-w-[60%] truncate text-foreground">
                  {filename}
                </span>
              ) : null}
            </div>
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-3">
              {!activeSourceUrl ? (
                <p className="max-w-xs text-center text-sm text-muted-foreground">
                  {tOcrWb('parseDemoNoOriginal')}
                </p>
              ) : isSourceImage ? (
                <img
                  src={activeSourceUrl}
                  alt={filename ?? 'Source document'}
                  className="max-h-[72vh] max-w-full rounded-lg border border-border object-contain"
                />
              ) : (
                <div className="w-full min-w-0 flex-1">
                  <PdfViewerPane
                    fileUrl={activeSourceUrl}
                    mode="source"
                    page={sourcePage}
                    onPageChange={handleSourcePageChange}
                    totalPages={documentPageCount ?? undefined}
                    onPdfNumPages={setSourceNumPages}
                    scale={zoom}
                    onScaleChange={setZoom}
                    showZoomControls={false}
                    showPageControls={false}
                  />
                </div>
              )}
            </div>
          </section>

          {/* Translated Pane */}
          <section
            className={cn(
              'flex min-h-[420px] min-w-0 flex-col rounded-xl border border-border bg-card',
              mobileTab !== 'translated' && 'hidden md:flex'
            )}
          >
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5 text-xs font-medium text-muted-foreground">
              <span>{tOcrWb('translatedPanelTitle')}</span>
              {targetLang ? (
                <span className="rounded border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {sourceLang ? tLang(sourceLang) : tOcrWb('sourceAutoDetect')} →{' '}
                  {tLang(targetLang)}
                </span>
              ) : null}
            </div>

            <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-3">
              {taskAwaiting ? (
                <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="text-sm font-semibold text-foreground">
                    {tOcrWb('translatedProcessingTitle')}
                  </p>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {tOcrWb('translatedProcessingHint')}
                  </p>
                  <div className="mt-1 w-full max-w-[220px]">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-500"
                        style={{ width: `${taskProgress}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
                      {stageLabel(taskDetail?.progress_stage)} · {taskProgress}%
                    </p>
                  </div>
                </div>
              ) : taskStatus === 'completed' &&
                effectiveOutputFormat === 'pdf' &&
                translatedPreviewUrl ? (
                <div className="w-full min-w-0 flex-1">
                  <PdfViewerPane
                    fileUrl={translatedPreviewUrl}
                    mode="target"
                    page={translatedPage}
                    onPageChange={handleTranslatedPageChange}
                    onPdfNumPages={setTranslatedNumPages}
                    scale={zoom}
                    onScaleChange={setZoom}
                    showZoomControls={false}
                    showPageControls={false}
                  />
                </div>
              ) : taskStatus === 'completed' && primaryDownloadUrl ? (
                <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-muted/40 text-primary">
                    <FileText className="size-6" />
                  </span>
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {tOcrWb('translatedDocxReadyTitle')}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      {tOcrWb('translatedDocxReadyHint')}
                    </p>
                  </div>
                  <a
                    href={primaryDownloadUrl}
                    download
                    className={cn(
                      'inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-medium',
                      TRANSLATE_PRIMARY_CTA_CLASSNAME
                    )}
                  >
                    <Download className="size-4" />
                    {tOcrWb('downloadTranslatedDocx')}
                  </a>
                </div>
              ) : taskStatus === 'failed' ? (
                <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
                  <AlertCircle className="size-8 text-destructive" />
                  <p className="text-sm font-semibold text-foreground">
                    {t('failed')}
                  </p>
                  {taskDetail?.error_message ? (
                    <p className="text-xs leading-5 text-muted-foreground">
                      {taskDetail.error_message}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <RotateCcw className="size-3.5" />
                    {tOcrWb('retryAction')}
                  </button>
                </div>
              ) : (
                <p className="max-w-xs text-center text-sm leading-6 text-muted-foreground">
                  {tOcrWb('translatedEmptyHint')}
                </p>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* History Drawer */}
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent side="left" className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{tOcrWb('navHistLog')}</SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex-1 space-y-6 overflow-y-auto pr-1">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">
                {tOcrWb('recentTaskTitle')}
              </p>
              {recentTasks.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {tOcrWb('recentTaskEmpty')}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {recentTasks.map((one) => (
                    <div key={one.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTaskId(one.id);
                          replaceQuery({ taskId: one.id });
                          setHistoryOpen(false);
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2 text-left text-xs transition-colors hover:bg-muted/60"
                      >
                        <p className="truncate font-medium text-foreground">
                          {one.document_filename || one.id}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {one.status} ·{' '}
                          {(one.source_lang || 'auto').toUpperCase()} →{' '}
                          {one.target_lang.toUpperCase()}
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label={tHome('delete')}
                        onClick={async () => {
                          await translateApi.deleteTask(one.id);
                          setRecentTasks((prev) =>
                            prev.filter((x) => x.id !== one.id)
                          );
                        }}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={historyTaskPage <= 0}
                  onClick={() => setHistoryTaskPage((p) => Math.max(0, p - 1))}
                  className="rounded border border-border px-2 py-1 text-xs disabled:opacity-40"
                >
                  {tOcrWb('historyPrev')}
                </button>
                <span className="text-xs text-muted-foreground">
                  {tOcrWb('historyPage', { page: historyTaskPage + 1 })}
                </span>
                <button
                  type="button"
                  disabled={recentTasks.length < HISTORY_PAGE_SIZE}
                  onClick={() => setHistoryTaskPage((p) => p + 1)}
                  className="rounded border border-border px-2 py-1 text-xs disabled:opacity-40"
                >
                  {tOcrWb('historyNext')}
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-semibold text-foreground">
                {tOcrWb('uploadedFileTitle')}
              </p>
              {recentDocs.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {tOcrWb('uploadedFileEmpty')}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {recentDocs.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleUploaded(doc.id, doc.filename, doc.size_bytes);
                          setHistoryOpen(false);
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2 text-left text-xs transition-colors hover:bg-muted/60"
                      >
                        <p className="truncate font-medium text-foreground">
                          {doc.filename}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                          {(doc.size_bytes / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label={tHome('delete')}
                        onClick={async () => {
                          await translateApi.deleteDocument(doc.id);
                          setRecentDocs((prev) =>
                            prev.filter((x) => x.id !== doc.id)
                          );
                        }}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={historyDocPage <= 0}
                  onClick={() => setHistoryDocPage((p) => Math.max(0, p - 1))}
                  className="rounded border border-border px-2 py-1 text-xs disabled:opacity-40"
                >
                  {tOcrWb('historyPrev')}
                </button>
                <span className="text-xs text-muted-foreground">
                  {tOcrWb('historyPage', { page: historyDocPage + 1 })}
                </span>
                <button
                  type="button"
                  disabled={recentDocs.length < HISTORY_PAGE_SIZE}
                  onClick={() => setHistoryDocPage((p) => p + 1)}
                  className="rounded border border-border px-2 py-1 text-xs disabled:opacity-40"
                >
                  {tOcrWb('historyNext')}
                </button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
