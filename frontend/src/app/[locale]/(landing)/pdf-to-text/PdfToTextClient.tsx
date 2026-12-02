'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from '@/core/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Clock, CloudUpload, FileText, Loader2, X } from 'lucide-react';

import { useAppContext } from '@/shared/contexts/app';
import { translateApi, type UILang } from '@/shared/lib/translate-api';
import { UploadDropzone } from '@/shared/components/translate/UploadDropzone';
import { LanguageSelector } from '@/shared/components/translate/LanguageSelector';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { TRANSLATE_PRIMARY_CTA_CLASSNAME } from '@/config/translate-ui';

type TranslateBillingClient = {
  enabled: boolean;
  creditsPerPage: number;
};

type CreditsModalState = {
  open: boolean;
  need: number | null;
  have: number | null;
};

async function fetchRemainingCreditsFromApi(): Promise<number | null> {
  const res = await fetch('/api/user/get-user-credits', {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) return null;
  const json = await res.json().catch(() => ({}));
  if (json.code !== 0) return null;
  const n = json.data?.remainingCredits;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

function InsufficientCreditsDialog({
  open,
  onOpenChange,
  need,
  have,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  need: number | null;
  have: number | null;
}) {
  const t = useTranslations('pages.pdf-to-text');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('creditsModalTitle')}</DialogTitle>
          <DialogDescription>
            {need != null && have != null
              ? t('creditsModalIntro', { need, have })
              : t('creditsModalIntroGeneric')}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          <Link
            href="/pricing?group=one-time"
            className="block w-full rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t('creditsModalBuyPack')}
          </Link>
          <p className="text-xs text-center text-muted-foreground">{t('creditsModalPlansHeading')}</p>
          <div className="grid grid-cols-2 gap-2">
            {([
              ['/pricing?group=monthly', t('creditsModalSubscribeMonthly')],
              ['/pricing?group=quarterly', t('creditsModalSubscribeQuarterly')],
              ['/pricing?group=semi-annual', t('creditsModalSubscribeSemiAnnual')],
              ['/pricing?group=yearly', t('creditsModalSubscribeYearly')],
            ] as const).map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-border bg-background px-3 py-2 text-center text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PdfToTextClient({ children }: { children?: ReactNode }) {
  const t = useTranslations('pages.pdf-to-text');
  const tHistory = useTranslations('translate.historyDrawer');
  const tUpload = useTranslations('translate.upload');
  const tHome = useTranslations('translate.home');
  const router = useRouter();
  const { user, setIsShowSignModal, fetchUserCredits } = useAppContext();

  const [documentId, setDocumentId] = useState<string | null>(null);
  const [lastUploadedFile, setLastUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const [targetLang, setTargetLang] = useState<UILang | ''>('');
  const [translateBilling, setTranslateBilling] = useState<TranslateBillingClient | null>(null);
  const [creditsModal, setCreditsModal] = useState<CreditsModalState>({ open: false, need: null, have: null });
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const launchLockRef = useRef(false);

  // 页面加载时获取计费配置
  useEffect(() => {
    translateApi
      .getBillingConfig()
      .then((c) =>
        setTranslateBilling({
          enabled: Boolean(c.credits_enabled),
          creditsPerPage: typeof c.credits_per_page === 'number' && c.credits_per_page > 0 ? c.credits_per_page : 10,
        })
      )
      .catch(() => setTranslateBilling(null));
  }, []);

  const handleUploaded = useCallback(
    async (docId: string, filename: string, sizeBytes: number) => {
      setDocumentId(docId);
      setLastUploadedFile({ name: filename, size: sizeBytes });
      setError(null);
    },
    []
  );

  const canStart = Boolean(documentId && targetLang);

  const handleStart = useCallback(async () => {
    if (!documentId || !targetLang || launchLockRef.current) return;
    launchLockRef.current = true;
    setLaunching(true);
    setError(null);

    try {
      // ─── 预检：积分检查 ──────────────────────────────
      if (translateBilling?.enabled) {
        if (!user?.id) {
          setIsShowSignModal(true);
          setLaunching(false);
          launchLockRef.current = false;
          return;
        }
        const balance = await fetchRemainingCreditsFromApi();
        if (balance == null) {
          setError(t('creditsLoadFailed'));
          setLaunching(false);
          launchLockRef.current = false;
          return;
        }
        const need = 1 * translateBilling.creditsPerPage; // OCR 按文件计费
        if (balance < need) {
          setCreditsModal({ open: true, need, have: balance });
          setLaunching(false);
          launchLockRef.current = false;
          return;
        }
      }

      // ─── 创建 OCR 任务 ──────────────────────────────
      const res = await translateApi.createOcrTask(documentId, 'auto', targetLang);
      router.push(`/ocrtranslator?task=${res.task_id}`);
    } catch (err: any) {
      if (err?.status === 401) {
        setIsShowSignModal(true);
      } else if (err?.status === 402) {
        const body = err?.body ?? {};
        setCreditsModal({
          open: true,
          need: typeof body.need === 'number' ? body.need : null,
          have: typeof body.have === 'number' ? body.have : null,
        });
      } else {
        const code = err?.body?.code;
        if (code === 'document_pages_required_for_billing') {
          setError(t('errorPageCountPending'));
        } else {
          setError(err instanceof Error ? err.message : t('errorGeneric'));
        }
      }
    } finally {
      setLaunching(false);
      launchLockRef.current = false;
    }
  }, [documentId, targetLang, translateBilling, user?.id, setIsShowSignModal, router, t]);

  const uploadedHint = lastUploadedFile
    ? `${lastUploadedFile.name} · ${(lastUploadedFile.size / 1024 / 1024).toFixed(2)} MB`
    : '';

  return (
    <>
      <InsufficientCreditsDialog
        open={creditsModal.open}
        onOpenChange={(open) => setCreditsModal((s) => ({ ...s, open }))}
        need={creditsModal.need}
        have={creditsModal.have}
      />

      {/* Children (Hero section) */}
      {children}

      {/* Upload + Controls */}
      <div className="mx-auto mt-8 w-full max-w-3xl px-4">
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs sm:p-7">
          <div className="mb-3 flex justify-end">
            <Link
              href="/ocrtranslator?history=1"
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Clock className="h-3.5 w-3.5" /> {tHistory('openHistory')}
            </Link>
          </div>
          {!documentId || !lastUploadedFile ? (
            <UploadDropzone
              onUploaded={handleUploaded}
              initialFile={null}
              variant="hero"
              heroLead={t('heroUploadLead')}
              heroSub={t('heroUploadSub')}
              heroHint={t('heroUploadHint')}
              fileTypeLabel="PDF"
              onRequireSignIn={() => setIsShowSignModal(true)}
            />
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary">
                <FileText size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {lastUploadedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(lastUploadedFile.size / 1024 / 1024).toFixed(2)} MB ·{' '}
                  {tUpload('success')}
                </p>
              </div>
              <button
                type="button"
                aria-label={tHome('delete')}
                disabled={launching}
                onClick={() => {
                  setDocumentId(null);
                  setLastUploadedFile(null);
                  setError(null);
                }}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          {/* Language + Start */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 sm:flex-1">
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                {t('selectTargetLang')}
              </label>
              <LanguageSelector
                value={targetLang}
                onChange={setTargetLang}
                placeholderKey="selectTargetLang"
              />
            </div>

            <button
              type="button"
              onClick={handleStart}
              disabled={!canStart || launching}
              className={cn(
                'flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium sm:w-auto sm:min-w-[180px]',
                TRANSLATE_PRIMARY_CTA_CLASSNAME,
                (!canStart || launching) && 'cursor-not-allowed opacity-50'
              )}
            >
              {launching ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {t('starting')}
                </>
              ) : (
                <>
                  <CloudUpload size={16} />
                  {t('startOcrPdf')}
                </>
              )}
            </button>
          </div>

          {error ? (
            <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-center text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </>
  );
}
