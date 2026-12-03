'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  History,
  Languages,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';

import { useSession } from '@/core/auth/client';
import { usePathname, useRouter } from '@/core/i18n/navigation';
import { TRANSLATE_PRIMARY_CTA_CLASSNAME } from '@/config/translate-ui';
import { DocxPreviewPane } from '@/shared/components/translate/DocxPreviewPane';
import { UploadDropzone } from '@/shared/components/translate/UploadDropzone';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { useAppContext } from '@/shared/contexts/app';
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

const TASK_PARAM = 'task';
const DOC_PARAM = 'document';
const VIEW_PARAM = 'view';
const SOURCE_LANG_PARAM = 'source_lang';
const TARGET_LANG_PARAM = 'target_lang';
const PAGE_RANGE_PARAM = 'page_range';
const POLL_INTERVAL_MS_ACTIVE = 3_500;
const HISTORY_PAGE_SIZE = 8;
const ACCEPT_FILES =
  'application/pdf,image/png,image/jpeg,image/webp,image/bmp';

type OutputFormat = 'pdf' | 'docx';

function toLang(v: string | null): UILang | '' {
  return toSupportedUiLang(v);
}

function isImageFilename(name: string | null | undefined): boolean {
  return Boolean(name && /\.(png|jpe?g|bmp|webp)$/i.test(name));
}

export function OcrTranslatePageClient({
  heroTitle,
  heroSubtitle,
}: {
  heroTitle?: string;
  heroSubtitle?: string;
}) {
  const t = useTranslations('translate.task');
  const tHome = useTranslations('translate.home');
  const tTranslate = useTranslations('translate.translate');
  const tLang = useTranslations('translate.languages');
  const tOcrWb = useTranslations('translate.ocrWorkbench');

  const wb = useCallback(
    (key: string, fallback: string) =>
      tOcrWb.has(key as any) ? tOcrWb(key as any) : fallback,
    [tOcrWb]
  );

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user, fetchUserCredits } = useAppContext();
  const { data: session, isPending: sessionPending } = useSession();
  const sessionUserId = session?.user?.id ?? null;

  const isCompareMode =
    searchParams.get(VIEW_PARAM) === 'compare' &&
    Boolean(searchParams.get(TASK_PARAM)?.trim());

  const [sourceLang, setSourceLang] = useState<UILang | ''>('');
  const [targetLang, setTargetLang] = useState<UILang | ''>('');
  const [pageRangeInput, setPageRangeInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('docx');
  const [translateImages, setTranslateImages] = useState(true);
  const [billingConfig, setBillingConfig] = useState<{
    enabled: boolean;
    creditsPerPage: number;
  } | null>(null);
  const [insufficientCredits, setInsufficientCredits] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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

  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskStatus, setTaskStatus] = useState<string | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskDetail | null>(null);
  const [taskView, setTaskView] = useState<TaskView | null>(null);

  const [mobileTab, setMobileTab] = useState<'source' | 'translated'>(
    'translated'
  );
  const [starting, setStarting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
  const [historyTaskPage, setHistoryTaskPage] = useState(0);

  const startLockRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollInFlightRef = useRef(false);

  const replaceQuery = useCallback(
    (patch: {
      taskId?: string | null;
      documentId?: string | null;
      view?: 'compare' | null;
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
      if (patch.view !== undefined) {
        if (patch.view) params.set(VIEW_PARAM, patch.view);
        else params.delete(VIEW_PARAM);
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

  // 从 URL 恢复指定任务（仅当 URL 含 ?task= 时加载）
  useEffect(() => {
    const tid = searchParams.get(TASK_PARAM)?.trim();
    if (!tid) {
      if (taskId) {
        setTaskId(null);
        setTaskStatus(null);
        setTaskDetail(null);
        setTaskView(null);
      }
      return;
    }
    if (taskId === tid && taskView?.task?.id === tid) return;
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
        }
      } catch {
        if (!cancelled) {
          replaceQuery({ taskId: null, view: null });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, taskId, taskView?.task?.id, replaceQuery]);

  // 从 URL 读取预设参数
  useEffect(() => {
    const qDoc = searchParams.get(DOC_PARAM);
    if (qDoc && !documentId) setDocumentId(qDoc);
    const qSource = toLang(searchParams.get(SOURCE_LANG_PARAM));
    const qTarget = toLang(searchParams.get(TARGET_LANG_PARAM));
    if (qSource && !sourceLang) setSourceLang(qSource);
    if (qTarget && !targetLang) setTargetLang(qTarget);
    const qRange = searchParams.get(PAGE_RANGE_PARAM)?.trim();
    if (qRange && !pageRangeInput) {
      setPageRangeInput(qRange);
      setShowAdvanced(true);
    }
    if (searchParams.get('history') === '1') {
      setHistoryOpen(true);
    }
  }, [searchParams, documentId, sourceLang, targetLang, pageRangeInput]);

  // 加载实时计费单价，用于提交前透明展示预估积分
  useEffect(() => {
    let cancelled = false;
    translateApi
      .getBillingConfig()
      .then((c) => {
        if (cancelled) return;
        setBillingConfig({
          enabled: Boolean(c.credits_enabled),
          creditsPerPage:
            typeof c.credits_per_page === 'number' && c.credits_per_page > 0
              ? c.credits_per_page
              : 10,
        });
      })
      .catch(() => {
        if (!cancelled) setBillingConfig(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 仅读取轻量元信息（不预加载完整 PDF，避免拖慢页面）
  useEffect(() => {
    if (!documentId) {
      setDocumentPageCount(null);
      return;
    }
    let cancelled = false;
    translateApi
      .getDocument(documentId)
      .then((doc) => {
        if (cancelled) return;
        setFilename(doc.filename);
        setDocumentSizeBytes(doc.size_bytes ?? null);
        setLastUploadedFile({ name: doc.filename, size: doc.size_bytes ?? 0 });
        const pc = isImageFilename(doc.filename)
          ? 1
          : typeof doc.page_count === 'number' && doc.page_count > 0
            ? doc.page_count
            : null;
        setDocumentPageCount(pc);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  // 轮询进行中的任务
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

  // 历史记录抽屉
  useEffect(() => {
    if (!historyOpen) return;
    if (!user?.id && !sessionUserId) {
      setRecentTasks([]);
      return;
    }
    let cancelled = false;
    translateApi
      .listTasks({
        limit: HISTORY_PAGE_SIZE,
        offset: historyTaskPage * HISTORY_PAGE_SIZE,
        ocrOnly: true,
      })
      .then((tasks) => {
        if (!cancelled) setRecentTasks(tasks);
      })
      .catch(() => {
        if (!cancelled) setRecentTasks([]);
      });
    return () => {
      cancelled = true;
    };
  }, [historyOpen, historyTaskPage, taskId, taskStatus, user?.id, sessionUserId]);

  const handleUploaded = useCallback(
    (docId: string, name: string, sizeBytes: number) => {
      setDocumentId(docId);
      setFilename(name);
      setDocumentSizeBytes(sizeBytes);
      setLastUploadedFile({ name, size: sizeBytes });
      setTaskId(null);
      setTaskStatus(null);
      setTaskDetail(null);
      setTaskView(null);
      setSubmitError(null);
      replaceQuery({
        taskId: null,
        view: null,
        documentId: docId,
      });
    },
    [replaceQuery]
  );

  const handleResetToNew = useCallback(() => {
    setDocumentId(null);
    setFilename(null);
    setDocumentSizeBytes(null);
    setDocumentPageCount(null);
    setLastUploadedFile(null);
    setTaskId(null);
    setTaskStatus(null);
    setTaskDetail(null);
    setTaskView(null);
    setPageRangeInput('');
    setSubmitError(null);
    replaceQuery({ taskId: null, documentId: null, view: null });
  }, [replaceQuery]);

  const handleStartTranslation = async () => {
    if (!documentId || !targetLang || starting || startLockRef.current) return;
    if (sourceLang && sourceLang === targetLang) {
      setSubmitError(tOcrWb('sameLangError'));
      return;
    }

    const isImg = isImageFilename(filename ?? lastUploadedFile?.name);
    const trimmedRange = pageRangeInput.trim();
    const rangeNorm = isImg ? null : normalizePageRangeInput(trimmedRange);
    if (!isImg && trimmedRange && !rangeNorm) {
      setSubmitError(
        wb(
          'invalidPageRangeError',
          'Invalid page range. Enter a single page (e.g. 5) or a range (e.g. 1-10).'
        )
      );
      return;
    }

    startLockRef.current = true;
    setStarting(true);
    setSubmitError(null);
    setInsufficientCredits(false);

    try {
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
          trans_image: isImg ? 1 : translateImages ? 1 : 0,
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
      replaceQuery({
        taskId: res.task_id,
        documentId,
        view: null,
      });
    } catch (e) {
      const err = e as Error & {
        status?: number;
        body?: Record<string, unknown>;
      };
      if (err.status === 402) {
        setInsufficientCredits(true);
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
    router.push(`/sign-in?callbackUrl=${encodeURIComponent(redirectTo)}`);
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
      return key ? tOcrWb(key as any) : stage.replace(/_/g, ' ');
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
    return Math.max(12, Math.min(94, taskDetail?.progress_percent ?? 20));
  }, [taskId, taskStatus, taskDetail?.progress_percent]);

  const effectiveOutputFormat: OutputFormat =
    taskView?.output_format === 'pdf' || taskView?.output_format === 'docx'
      ? taskView.output_format
      : outputFormat;
  const primaryDownloadUrl =
    taskStatus === 'completed' ? taskView?.primary_file_url ?? null : null;
  const sourceInlineUrl = taskId
    ? taskView?.source_pdf_url ||
      `/api/tasks/${encodeURIComponent(taskId)}/file?role=source&disposition=inline`
    : null;
  const translatedInlineUrl =
    taskStatus === 'completed' &&
    (effectiveOutputFormat === 'pdf' || effectiveOutputFormat === 'docx') &&
    taskId
      ? taskView?.translated_preview_url ||
        `/api/tasks/${encodeURIComponent(taskId)}/file?role=translated&disposition=inline`
      : null;
  const isSourceImage = isImageFilename(filename ?? lastUploadedFile?.name);
  const estimatedCredits = useMemo(() => {
    if (!billingConfig?.enabled || !documentId) return null;
    const basePages = isSourceImage ? 1 : documentPageCount;
    if (!basePages || basePages < 1) return null;
    const norm = isSourceImage ? null : normalizePageRangeInput(pageRangeInput);
    let pages = basePages;
    if (norm) {
      const m = norm.match(/^(\d+)(?:-(\d+))?$/);
      if (m) {
        const a = Math.max(1, Math.min(basePages, Number(m[1])));
        const b = Math.max(a, Math.min(basePages, Number(m[2] ?? m[1])));
        pages = b - a + 1;
      }
    }
    return {
      pages,
      credits: pages * billingConfig.creditsPerPage,
    };
  }, [billingConfig, documentId, isSourceImage, documentPageCount, pageRangeInput]);

  const openCompareConsole = useCallback(
    (tid: string) => {
      replaceQuery({ taskId: tid, view: 'compare' });
    },
    [replaceQuery]
  );

  const exitCompareConsole = useCallback(() => {
    replaceQuery({ view: null });
  }, [replaceQuery]);

  const historyDrawer = (
    <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{tOcrWb('recentTaskTitle')}</SheetTitle>
        </SheetHeader>
        <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
          {!user?.id && !sessionUserId ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                {wb(
                  'historySignInHint',
                  'Sign in to view your recent translation tasks.'
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setHistoryOpen(false);
                  handleRequireSignIn();
                }}
                className={cn(
                  'inline-flex h-9 items-center rounded-lg px-4 text-xs font-medium',
                  TRANSLATE_PRIMARY_CTA_CLASSNAME
                )}
              >
                {wb('historySignInBtn', 'Sign in')}
              </button>
            </div>
          ) : recentTasks.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {tOcrWb('recentTaskEmpty')}
            </p>
          ) : (
            recentTasks.map((one) => (
              <div
                key={one.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTaskId(one.id);
                    replaceQuery({ taskId: one.id, view: null });
                    setHistoryOpen(false);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-medium text-foreground">
                    {one.document_filename || one.id}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {one.status} · {(one.source_lang || 'auto').toUpperCase()} →{' '}
                    {one.target_lang.toUpperCase()}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  {one.status === 'completed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTaskId(one.id);
                        openCompareConsole(one.id);
                        setHistoryOpen(false);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <Columns2 className="size-3.5" />
                      {wb('compareShort', 'Compare')}
                    </button>
                  ) : null}
                  {confirmDeleteId === one.id ? (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await translateApi.deleteTask(one.id);
                          setRecentTasks((prev) =>
                            prev.filter((x) => x.id !== one.id)
                          );
                          if (taskId === one.id) {
                            handleResetToNew();
                          }
                        } catch {
                          toast.error(
                            wb('deleteTaskFailed', 'Failed to delete task.')
                          );
                        } finally {
                          setConfirmDeleteId(null);
                        }
                      }}
                      className="inline-flex h-8 items-center rounded-md bg-destructive px-2 text-xs font-medium text-destructive-foreground"
                    >
                      {tHome('delete')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={tHome('delete')}
                      onClick={() => setConfirmDeleteId(one.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <button
            type="button"
            disabled={historyTaskPage <= 0}
            onClick={() => setHistoryTaskPage((p) => Math.max(0, p - 1))}
            className="rounded-md border border-border px-3 py-1.5 text-xs disabled:opacity-40"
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
            className="rounded-md border border-border px-3 py-1.5 text-xs disabled:opacity-40"
          >
            {tOcrWb('historyNext')}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );

  // ════════════════════════════════════════════════════════════════
  // 视图 B：原文/译文对比控制台（仅用户点击「对比」后按需进入，原生秒开）
  // ════════════════════════════════════════════════════════════════
  if (isCompareMode && taskId) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] w-full flex-col bg-muted/20">
        {/* Console Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={exitCompareConsole}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="size-3.5" />
              {wb('backToSimple', 'Back')}
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {filename || taskView?.document_filename || taskId}
              </p>
              {targetLang ? (
                <p className="text-xs text-muted-foreground">
                  {sourceLang ? tLang(sourceLang) : tOcrWb('sourceAutoDetect')} →{' '}
                  {tLang(targetLang)}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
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

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
            >
              <History className="size-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">{tOcrWb('navHistLog')}</span>
            </button>

            {primaryDownloadUrl ? (
              <a
                href={primaryDownloadUrl}
                download
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium',
                  TRANSLATE_PRIMARY_CTA_CLASSNAME
                )}
              >
                <Download className="size-3.5" />
                {effectiveOutputFormat === 'docx'
                  ? tOcrWb('downloadTranslatedDocx')
                  : tOcrWb('downloadTranslatedPdf')}
              </a>
            ) : null}
          </div>
        </div>

        {/* Fast Native Side-by-Side Comparison Panes */}
        <div className="grid flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-2">
          {/* Source Document Pane */}
          <section
            className={cn(
              'flex min-h-[70vh] flex-col overflow-hidden rounded-xl border border-border bg-card',
              mobileTab !== 'source' && 'hidden md:flex'
            )}
          >
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5 text-xs">
              <span className="font-semibold text-foreground">
                {tOcrWb('mobileTabSource')}
              </span>
              {sourceInlineUrl ? (
                <a
                  href={sourceInlineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  {wb('openInNewTab', 'Open in new tab')}
                  <ExternalLink className="size-3" />
                </a>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col items-center justify-center bg-muted/20">
              {!sourceInlineUrl ? (
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              ) : isSourceImage ? (
                <img
                  src={sourceInlineUrl}
                  alt={filename ?? 'Source'}
                  className="max-h-[calc(100dvh-12rem)] max-w-full object-contain p-4"
                />
              ) : (
                <>
                  <div className="flex w-full items-center justify-between border-b border-border/60 bg-muted/40 px-4 py-2 text-xs text-muted-foreground md:hidden">
                    <span>
                      {wb(
                        'mobilePdfPreviewHint',
                        'If preview does not scroll on mobile, open in a new tab.'
                      )}
                    </span>
                    <a
                      href={sourceInlineUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 shrink-0 font-medium text-primary underline"
                    >
                      {wb('openInNewTab', 'Open in new tab')}
                    </a>
                  </div>
                  <iframe
                    title="Original PDF"
                    src={`${sourceInlineUrl}#view=FitH`}
                    className="h-[calc(100dvh-11rem)] w-full border-0 bg-white"
                  />
                </>
              )}
            </div>
          </section>

          {/* Translated Document Pane */}
          <section
            className={cn(
              'flex min-h-[70vh] flex-col overflow-hidden rounded-xl border border-border bg-card',
              mobileTab !== 'translated' && 'hidden md:flex'
            )}
          >
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5 text-xs">
              <span className="font-semibold text-foreground">
                {tOcrWb('translatedPanelTitle')}
              </span>
              {translatedInlineUrl && effectiveOutputFormat === 'pdf' ? (
                <a
                  href={translatedInlineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  {wb('openInNewTab', 'Open in new tab')}
                  <ExternalLink className="size-3" />
                </a>
              ) : primaryDownloadUrl && effectiveOutputFormat === 'docx' ? (
                <a
                  href={primaryDownloadUrl}
                  download
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <Download className="size-3" />
                  {tOcrWb('downloadTranslatedDocx')}
                </a>
              ) : null}
            </div>
            <div className="flex flex-1 items-center justify-center bg-muted/20">
              {taskAwaiting ? (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                  <Loader2 className="size-7 animate-spin text-primary" />
                  <p className="text-sm font-medium text-foreground">
                    {tOcrWb('translatedProcessingTitle')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stageLabel(taskDetail?.progress_stage)} · {taskProgress}%
                  </p>
                </div>
              ) : translatedInlineUrl && effectiveOutputFormat === 'docx' ? (
                <DocxPreviewPane
                  fileUrl={translatedInlineUrl}
                  downloadUrl={primaryDownloadUrl}
                  downloadLabel={tOcrWb('downloadTranslatedDocx')}
                  fallbackTitle={tOcrWb('translatedDocxReadyTitle')}
                  fallbackHint={tOcrWb('translatedDocxReadyHint')}
                />
              ) : translatedInlineUrl ? (
                <iframe
                  title="Translated PDF"
                  src={`${translatedInlineUrl}#view=FitH`}
                  className="h-[calc(100dvh-11rem)] w-full border-0 bg-white"
                />
              ) : primaryDownloadUrl ? (
                <div className="flex max-w-sm flex-col items-center gap-4 p-8 text-center">
                  <FileText className="size-10 text-primary" />
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {tOcrWb('translatedDocxReadyTitle')}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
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
              ) : (
                <p className="text-sm text-muted-foreground">
                  {tOcrWb('translatedEmptyHint')}
                </p>
              )}
            </div>
          </section>
        </div>

        {historyDrawer}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════
  // 视图 A：默认极简翻译主页（零冗余干扰、0ms 秒开、一步上传翻译下载）
  // ════════════════════════════════════════════════════════════════
  return (
    <div className="w-full bg-background px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-3xl">
        {/* Compact Centered Title */}
        {heroTitle ? (
          <div className="mb-8 text-center">
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
              {heroTitle}
            </h1>
            {heroSubtitle ? (
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                {heroSubtitle}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Single Clean Translator Card */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs sm:p-7">
          {/* Card Top Bar: Credits & History */}
          <div className="mb-4 flex items-center justify-between gap-2 text-xs">
            <div className="text-muted-foreground">
              {user?.id || sessionUserId ? (
                <button
                  type="button"
                  onClick={() => router.push('/pricing')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-foreground transition-colors hover:bg-muted"
                >
                  <span>{tHome('creditsRemaining')}:</span>
                  <strong className="tabular-nums">
                    {user?.credits?.remainingCredits ??
                      (sessionPending ? '…' : '—')}
                  </strong>
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <History className="size-3.5" />
              {wb('historyButton', 'History')}
            </button>
          </div>

          {/* State 1: Task Completed — Instant Download & Optional Compare */}
          {taskId && taskStatus === 'completed' ? (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-6" />
                </span>
                <h2 className="mt-4 text-xl font-semibold text-foreground">
                  {wb('translationReadyTitle', 'Translation ready')}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  {filename || taskView?.document_filename}
                  {targetLang
                    ? ` · ${sourceLang ? tLang(sourceLang) : tOcrWb('sourceAutoDetect')} → ${tLang(targetLang)}`
                    : ''}
                  {` · ${effectiveOutputFormat.toUpperCase()}`}
                </p>
              </div>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {primaryDownloadUrl ? (
                  <a
                    href={primaryDownloadUrl}
                    download
                    className={cn(
                      'inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-medium',
                      TRANSLATE_PRIMARY_CTA_CLASSNAME
                    )}
                  >
                    <Download className="size-4" />
                    {effectiveOutputFormat === 'docx'
                      ? tOcrWb('downloadTranslatedDocx')
                      : tOcrWb('downloadTranslatedPdf')}
                  </a>
                ) : null}

                <button
                  type="button"
                  onClick={() => openCompareConsole(taskId)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <Columns2 className="size-4" />
                  {wb('compareSideBySide', 'Compare Original & Translated')}
                </button>
              </div>

              <div className="border-t border-border/70 pt-4 text-center">
                <button
                  type="button"
                  onClick={handleResetToNew}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Plus className="size-3.5" />
                  {wb('translateAnother', 'Translate another file')}
                </button>
              </div>
            </div>
          ) : taskId && taskAwaiting ? (
            /* State 2: Task Translating */
            <div className="space-y-5 py-6">
              <div className="flex flex-col items-center text-center">
                <Loader2 className="size-9 animate-spin text-primary" />
                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  {tOcrWb('translatedProcessingTitle')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {filename || taskView?.document_filename}
                </p>
              </div>

              <div className="mx-auto max-w-md space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {stageLabel(taskDetail?.progress_stage) ||
                      tOcrWb('stageBaiduDocPoll')}
                  </span>
                  <span className="tabular-nums font-medium text-foreground">
                    {taskProgress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-500"
                    style={{ width: `${taskProgress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
                >
                  <RefreshCw
                    className={cn('size-3.5', refreshing && 'animate-spin')}
                  />
                  {tHome('refreshResult')}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={refreshing}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                >
                  <XCircle className="size-3.5" />
                  {tOcrWb('cancelTask')}
                </button>
              </div>
            </div>
          ) : taskId &&
            (taskStatus === 'failed' || taskStatus === 'cancelled') ? (
            /* State 3: Failed / Cancelled */
            <div className="space-y-5 py-6 text-center">
              <div className="flex flex-col items-center">
                <AlertCircle className="size-9 text-destructive" />
                <h2 className="mt-3 text-lg font-semibold text-foreground">
                  {taskStatus === 'cancelled' ? t('cancelled') : t('failed')}
                </h2>
                {taskDetail?.error_message ? (
                  <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                    {taskDetail.error_message}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={refreshing}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-medium',
                    TRANSLATE_PRIMARY_CTA_CLASSNAME
                  )}
                >
                  <RotateCcw className="size-4" />
                  {tOcrWb('retryAction')}
                </button>
                <button
                  type="button"
                  onClick={handleResetToNew}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {wb('translateAnother', 'Translate another file')}
                </button>
              </div>
            </div>
          ) : (
            /* State 0: Default Clean Upload & Translate Form */
            <div className="space-y-5">
              {!documentId ? (
                <UploadDropzone
                  onUploaded={handleUploaded}
                  initialFile={null}
                  variant="hero"
                  accept={ACCEPT_FILES}
                  heroLead={wb(
                    'uploadDropLead',
                    'Drop your PDF or image here, or click to select'
                  )}
                  heroSub={wb(
                    'uploadDropSub',
                    'Supports digital PDFs, scanned PDFs, PNG, and JPG (up to 37 MB)'
                  )}
                  heroHint={wb(
                    'uploadDropHint',
                    '10 languages · Default Word (DOCX) or layout-preserved PDF'
                  )}
                  onRequireSignIn={handleRequireSignIn}
                />
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/35 px-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
                      <FileText className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {filename ?? lastUploadedFile?.name}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {documentSizeBytes != null
                          ? `${(documentSizeBytes / 1024 / 1024).toFixed(2)} MB`
                          : '—'}
                        {documentPageCount != null
                          ? ` · ${documentPageCount}p`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetToNew}
                    aria-label={tHome('delete')}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Clean Single-Row Language Picker */}
              <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    {tOcrWb('sourceLangLabel')}
                  </span>
                  <select
                    value={sourceLang}
                    onChange={(e) =>
                      setSourceLang(e.target.value as UILang | '')
                    }
                    className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="">{tOcrWb('sourceAutoDetect')}</option>
                    {SUPPORTED_UI_LANGS.map((lang) => (
                      <option key={lang} value={lang}>
                        {tLang(lang)}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="hidden h-11 items-center justify-center text-muted-foreground sm:flex">
                  <ArrowRight className="size-4" />
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    {tOcrWb('targetLangLabel')}
                  </span>
                  <select
                    value={targetLang}
                    onChange={(e) =>
                      setTargetLang(e.target.value as UILang | '')
                    }
                    className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="">{tTranslate('selectTargetLang')}</option>
                    {SUPPORTED_UI_LANGS.map((lang) => (
                      <option key={lang} value={lang}>
                        {tLang(lang)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Compact Output Format (DOCX default) + Image OCR Toggle + Optional Page Range */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                  {(['docx', 'pdf'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setOutputFormat(fmt)}
                      className={cn(
                        'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                        outputFormat === fmt
                          ? 'bg-background text-foreground shadow-2xs'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {fmt === 'docx'
                        ? tOcrWb('outputFormatDocx')
                        : tOcrWb('outputFormatPdf')}
                    </button>
                  ))}
                </div>

                {!isSourceImage ? (
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <SlidersHorizontal className="size-3.5" />
                    {wb('pageRangeToggle', 'Page range (optional)')}
                  </button>
                ) : null}
              </div>

              {/* Translate Images in Document Toggle (default ON, user can disable for digital PDFs) */}
              <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/25 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    {wb(
                      'transImageLabel',
                      'Translate text inside images (required for scanned PDFs)'
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {isSourceImage
                      ? wb(
                          'transImageImageFileHint',
                          'Automatically enabled for uploaded image files.'
                        )
                      : wb(
                          'transImageHint',
                          'Keep enabled for scanned PDFs and embedded charts. Turn off for text-only digital PDFs if desired.'
                        )}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isSourceImage ? true : translateImages}
                  aria-label={wb(
                    'transImageLabel',
                    'Translate text inside images'
                  )}
                  disabled={isSourceImage}
                  onClick={() => setTranslateImages((v) => !v)}
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60',
                    (isSourceImage ? true : translateImages)
                      ? 'border-primary bg-primary'
                      : 'border-border bg-muted-foreground/25'
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform',
                      (isSourceImage ? true : translateImages)
                        ? 'translate-x-5.5'
                        : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {showAdvanced && !isSourceImage ? (
                <div className="rounded-lg border border-border bg-muted/25 p-3">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                      {wb('pageRangeToggle', 'Page range (optional)')}
                    </span>
                    <input
                      type="text"
                      value={pageRangeInput}
                      onChange={(e) => setPageRangeInput(e.target.value)}
                      placeholder={tOcrWb('ocrPageRangePlaceholder')}
                      className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>
              ) : null}

              {estimatedCredits ? (
                <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/20 px-3.5 py-2 text-xs text-muted-foreground">
                  <span>
                    {wb('estimatedCreditsLabel', 'Estimated cost before start')}
                  </span>
                  <span className="font-medium tabular-nums text-foreground">
                    {estimatedCredits.pages}p · {estimatedCredits.credits}{' '}
                    {wb('creditsUnit', 'credits')}
                  </span>
                </div>
              ) : null}

              {/* Primary Action CTA */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={handleStartTranslation}
                  disabled={!documentId || !targetLang || starting}
                  className={cn(
                    'flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium',
                    TRANSLATE_PRIMARY_CTA_CLASSNAME,
                    (!documentId || !targetLang || starting) &&
                      'cursor-not-allowed opacity-50'
                  )}
                >
                  {starting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Languages className="size-4" />
                  )}
                  {starting
                    ? tTranslate('submitting')
                    : tOcrWb('startTranslateBtn')}
                </button>
                {!documentId || !targetLang ? (
                  <p className="text-center text-xs text-muted-foreground">
                    {!documentId
                      ? wb(
                          'ctaHintUploadFirst',
                          'Upload a PDF or image to get started.'
                        )
                      : wb(
                          'ctaHintSelectTarget',
                          'Select a target language to start translation.'
                        )}
                  </p>
                ) : null}
              </div>

              {submitError ? (
                <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-center text-xs text-destructive">
                  <p>{submitError}</p>
                  {insufficientCredits ? (
                    <button
                      type="button"
                      onClick={() => router.push('/pricing')}
                      className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
                    >
                      {wb('goToPricingBtn', 'View credit plans')}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {historyDrawer}
    </div>
  );
}
