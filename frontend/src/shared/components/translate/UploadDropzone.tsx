'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CloudUpload } from 'lucide-react';
import { useSession } from '@/core/auth/client';
import { translateApi } from '@/shared/lib/translate-api';
import { normalizeImageFileForPdfWrap } from '@/shared/lib/client-image-normalize';

const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB, must match server
const PENDING_PICK_AFTER_LOGIN_KEY = 'translate_pending_pick_after_login';

export type UploadedFileStatus = 'idle' | 'uploading' | 'uploaded' | 'failed';

export type UploadedInfo = {
  name: string;
  size: number;
  status: UploadedFileStatus;
};

type Props = {
  onUploaded: (
    documentId: string,
    filename: string,
    sizeBytes: number,
    file?: File
  ) => void;
  initialFile?: { name: string; size: number } | null;
  /** 翻译页顶栏：降低高度，与设置区并排时更协调 */
  compactToolbar?: boolean;
  /** 漏斗首页：大拖拽区 + 营销文案 */
  variant?: 'default' | 'hero';
  /** 与 variant=hero 配合：深色渐变 Hero 上的玻璃态与发光描边 */
  heroTone?: 'light' | 'dark';
  onRequireSignIn?: () => void;
  locked?: boolean;
  lockedHint?: string;
  /** 接受的文件 MIME 类型，默认 application/pdf */
  accept?: string;
  /** variant=hero 时自定义主文案（覆盖 translate.home heroUploadLead） */
  heroLead?: string;
  /** variant=hero 时自定义副文案（覆盖 translate.home heroUploadSub） */
  heroSub?: string;
  /** variant=hero 时自定义语言提示行（覆盖 translate.home heroLanguagesHint） */
  heroHint?: string;
  /** 上传列表中显示的文件类型标签，不传则自动从 accept 推断 */
  fileTypeLabel?: string;
};

export function UploadDropzone({
  onUploaded,
  initialFile,
  compactToolbar = false,
  variant = 'default',
  heroTone = 'light',
  onRequireSignIn,
  locked = false,
  lockedHint,
  accept = 'application/pdf',
  heroLead,
  heroSub,
  heroHint,
  fileTypeLabel,
}: Props) {
  const t = useTranslations('translate.upload');
  const tHome = useTranslations('translate.home');
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { data: session, isPending: sessionPending } = useSession();
  const isLoggedIn = Boolean(session?.user);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadedInfo, setUploadedInfo] = useState<UploadedInfo | null>(null);
  const [loginHint, setLoginHint] = useState<string | null>(null);
  const [pendingPickAfterLogin, setPendingPickAfterLogin] = useState(false);

  useEffect(() => {
    if (initialFile) {
      setUploadedInfo({
        name: initialFile.name,
        size: initialFile.size,
        status: 'uploaded',
      });
    } else {
      setUploadedInfo(null);
    }
  }, [initialFile]);

  function handleRequireSignIn() {
    setPendingPickAfterLogin(true);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(PENDING_PICK_AFTER_LOGIN_KEY, '1');
    }
    onRequireSignIn?.();
    setLoginHint(t('loginRequired'));
    setError(null);
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.sessionStorage.getItem(PENDING_PICK_AFTER_LOGIN_KEY) === '1') {
      setPendingPickAfterLogin(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !pendingPickAfterLogin || uploading) return;
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(PENDING_PICK_AFTER_LOGIN_KEY);
    }
    setPendingPickAfterLogin(false);
    setLoginHint(null);
    setTimeout(() => {
      inputRef.current?.click();
    }, 60);
  }, [isLoggedIn, pendingPickAfterLogin, uploading]);

  const uploadFile = useCallback(
    async (file: File) => {
      if (!isLoggedIn) {
        handleRequireSignIn();
        return;
      }
      const allowedTypes = accept
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (!allowedTypes.includes(file.type) && accept !== '*') {
        // 提取扩展名生成友好的错误提示
        const exts = [
          ...new Set(
            allowedTypes
              .map((t) => t.replace(/^[^/]+\//, '').toUpperCase())
              .filter(Boolean)
          ),
        ];
        setError(
          exts.length
            ? t('selectFileTypeOnly', { types: exts.join(', ') })
            : t('selectPdfOnly')
        );
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(t('fileTooLarge'));
        return;
      }
      setUploading(true);
      setError(null);
      setLoginHint(null);
      setUploadedInfo({ name: file.name, size: file.size, status: 'uploading' });
      setUploadProgress(0);
      const progressInterval = setInterval(() => {
        setUploadProgress((p) => Math.min(p + 12, 85));
      }, 200);
      try {
        const uploadTarget = await normalizeImageFileForPdfWrap(file);
        const uploadContentType =
          uploadTarget.type ||
          (/\.png$/i.test(uploadTarget.name)
            ? 'image/png'
            : /\.jpe?g$/i.test(uploadTarget.name)
              ? 'image/jpeg'
              : 'application/pdf');
        const presigned = await translateApi.createPresignedUpload(
          uploadTarget.name,
          uploadTarget.size,
          uploadContentType
        );
        const putRes = await fetch(presigned.upload_url, {
          method: 'PUT',
          body: uploadTarget,
          headers: {
            'Content-Type': uploadContentType,
          },
        });
        if (!putRes.ok) {
          throw new Error('Upload to storage failed');
        }
        clearInterval(progressInterval);
        setUploadProgress(100);
        const { document_id } = await translateApi.completePresignedUpload(
          presigned.object_key,
          uploadTarget.name,
          uploadTarget.size
        );
        onUploaded(document_id, uploadTarget.name, uploadTarget.size, uploadTarget);
        setUploadedInfo({
          name: uploadTarget.name,
          size: uploadTarget.size,
          status: 'uploaded',
        });
      } catch (e) {
        clearInterval(progressInterval);
        const err = e as Error & { status?: number };
        if (err.status === 401) {
          setError(t('loginRequired'));
          setUploadedInfo((prev) => (prev ? { ...prev, status: 'failed' } : null));
          return;
        }
        if (err.status === 503) {
          setError(t('storageUnavailable'));
          setUploadedInfo((prev) => (prev ? { ...prev, status: 'failed' } : null));
          return;
        }
        if (err.status === 403) {
          const msg = err.message || '';
          if (
            msg.includes('fingerprint_required') ||
            msg.includes('quota') ||
            msg.includes('login')
          ) {
            setLoginHint(t('loginHintQuotaExceeded'));
            setError(null);
            setUploadedInfo(null);
            return;
          }
        }
        setError(err instanceof Error ? err.message : t('error'));
        setUploadedInfo((prev) =>
          prev ? { ...prev, status: 'failed' } : null
        );
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    },
    [onUploaded, t, isLoggedIn, handleRequireSignIn]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (!isLoggedIn) {
        handleRequireSignIn();
        return;
      }
      const file = e.dataTransfer.files[0];
      if (file) uploadFile(file);
    },
    [uploadFile, isLoggedIn, handleRequireSignIn]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isLoggedIn) {
        handleRequireSignIn();
        e.target.value = '';
        return;
      }
      const file = e.target.files?.[0];
      if (file) uploadFile(file);
      e.target.value = '';
    },
    [uploadFile, isLoggedIn, handleRequireSignIn]
  );

  const hasFile = !!uploadedInfo;
  const statusCopy =
    uploadedInfo?.status === 'uploading'
      ? t('uploading')
      : uploadedInfo?.status === 'uploaded'
        ? t('success')
        : uploadedInfo?.status === 'failed'
          ? t('error')
          : '';

  const disabled = uploading || locked;
  const showLoginRequired = !sessionPending && !isLoggedIn;
  const isHero = variant === 'hero';
  const heroDark = isHero && heroTone === 'dark';
  const minH = isHero
    ? 'min-h-[200px] sm:min-h-[230px]'
    : compactToolbar
      ? 'min-h-[100px]'
      : 'min-h-[150px]';
  const borderTone = heroDark
    ? 'border-white/25 bg-white/5 hover:border-white/40'
    : 'border-border bg-muted/30 hover:border-foreground/30 hover:bg-muted/50';

  const dropzoneInner = (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed transition-colors duration-150 ${minH} ${
        disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
      } ${
        dragging
          ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
          : borderTone
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
        id={inputId}
      />
      <label
        htmlFor={disabled ? undefined : inputId}
        onClick={(e) => {
          if (locked) {
            e.preventDefault();
            return;
          }
          if (!isLoggedIn) {
            e.preventDefault();
            handleRequireSignIn();
          }
        }}
        className={`flex min-h-[44px] w-full flex-col items-center justify-center gap-2 ${
          isHero ? 'px-6 py-9' : compactToolbar ? 'px-3 py-3' : 'px-4 py-6'
        } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {hasFile ? (
          <div
            className={`w-full max-w-md rounded-lg border p-3 text-xs shadow-sm ${
              heroDark
                ? 'border-white/15 bg-slate-950/60 text-zinc-100 backdrop-blur-sm'
                : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-8 items-center justify-center rounded text-xs font-semibold ${
                  uploadedInfo.status === 'failed'
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300'
                }`}
              >
                {fileTypeLabel || (accept === 'application/pdf' ? 'PDF' : accept.replace(/image\//, '').toUpperCase().split(',')[0]?.trim() || 'FILE')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{uploadedInfo.name}</div>
                <div className="text-[11px] text-zinc-500">
                  {statusCopy}
                  {uploadedInfo.status !== 'uploading' && (
                    <>
                      {' '}
                      ·{' '}
                      {uploadedInfo.size > 0
                        ? `${(uploadedInfo.size / 1024 / 1024).toFixed(2)} MB`
                        : '— MB'}
                    </>
                  )}
                </div>
              </div>
            </div>
            {uploadedInfo.status === 'uploading' && (
              <div className="mt-3">
                <div className="mb-1 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                  <div
                    className="h-1 rounded-full bg-blue-500 transition-[width] duration-300 dark:bg-blue-400"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[11px] text-zinc-500">{t('uploading')}</p>
              </div>
            )}
          </div>
        ) : locked ? (
          <span className="text-center text-zinc-600 dark:text-zinc-300">
            {lockedHint || tHome('uploadOcrHint')}
          </span>
        ) : (
          <>
            {isHero ? (
              <>
                <span className="flex size-11 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                  <CloudUpload className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <span
                  className={`mt-1 text-center text-[15px] font-semibold ${
                    heroDark ? 'text-zinc-50' : 'text-foreground'
                  }`}
                >
                  {heroLead || tHome('heroUploadLead')}
                </span>
                <span
                  className={`max-w-md text-center text-sm ${
                    heroDark ? 'text-zinc-300' : 'text-muted-foreground'
                  }`}
                >
                  {heroSub || tHome('heroUploadSub')}
                </span>
                <span
                  className={`text-center text-xs ${
                    heroDark ? 'text-zinc-400' : 'text-muted-foreground/80'
                  }`}
                >
                  {heroHint || tHome('heroLanguagesHint')}
                </span>
                {showLoginRequired ? (
                  <span className="mt-2 inline-flex items-center rounded-lg bg-[#0e4a5a] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#0b3b48]">
                    {t('loginRequired')}
                  </span>
                ) : null}
              </>
            ) : (
              <>
                <span className="text-center text-sm text-muted-foreground">
                  {t('dropzone')}
                </span>
                {showLoginRequired ? (
                  <span className="text-center text-xs text-muted-foreground">
                    {t('loginRequired')}
                  </span>
                ) : null}
              </>
            )}
            {error && (
              <span className="text-sm text-destructive">{error}</span>
            )}
          </>
        )}
      </label>
      {hasFile && error && uploadedInfo?.status === 'failed' && (
        <p className="mt-1 max-w-md px-2 text-center text-sm text-destructive">
          {error}
        </p>
      )}
      {loginHint && (
        <div className="mt-3 w-full max-w-md rounded-lg border border-border bg-background px-3 py-2 text-center text-xs text-muted-foreground">
          {loginHint}
        </div>
      )}
    </div>
  );

  return dropzoneInner;
}
