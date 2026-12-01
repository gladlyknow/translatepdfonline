'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { History } from 'lucide-react';

import { Link, useRouter } from '@/core/i18n/navigation';
import { LocaleSelector, ThemeToggler } from '@/shared/blocks/common';
import { SignUser } from '@/shared/blocks/sign/sign-user';
import { useTranslateHistoryDrawerOptional } from '@/shared/contexts/translate-history-drawer';
import { useTranslateShellChromeOptional } from '@/shared/contexts/translate-shell-chrome';
import type { UserNav } from '@/shared/types/blocks/common';

export function TranslateShellHeader({
  userNav,
  variant = 'translate',
}: {
  userNav?: UserNav;
  variant?: 'translate' | 'ocr';
}) {
  const t = useTranslations('translate.shell');
  const brand = variant === 'ocr' ? t('brandShortOcr') : t('brandShort');
  const router = useRouter();
  const historyDrawer = useTranslateHistoryDrawerOptional();
  const shellChrome = useTranslateShellChromeOptional();
  const searchParams = useSearchParams();

  const ocrHref = useMemo(() => {
    const tgt = searchParams?.get('target_lang')?.trim();
    return tgt
      ? `/ocrtranslator?target_lang=${encodeURIComponent(tgt)}`
      : '/ocrtranslator';
  }, [searchParams]);

  if (shellChrome?.headerCollapsed) {
    return null;
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border/80 bg-background/95 px-4 backdrop-blur-md sm:px-6">
      <Link
        href="/"
        title={brand}
        className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
      >
        <span className="relative flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-[#082f3c] ring-1 ring-black/10 dark:ring-white/15">
          <Image
            src="/brand/logo.webp"
            alt="TranslatePDFOnline"
            width={30}
            height={30}
            className="h-full w-full object-contain"
            priority
          />
        </span>
        <span className="hidden flex-col items-start sm:flex">
          <span className="text-[15px] leading-tight font-semibold tracking-[-0.02em] text-foreground">
            {brand}
          </span>
          {variant === 'ocr' ? (
            <span className="text-[11px] leading-tight text-muted-foreground">
              {t('brandSubtitleOcr')}
            </span>
          ) : null}
        </span>
      </Link>

      <nav
        className="flex items-center gap-1 sm:gap-2"
        aria-label={t('navAria')}
      >
        <Link
          href="/translate?recent=1"
          title={t('navPdfTranslate')}
          className="inline-flex h-9 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground sm:text-sm"
        >
          {t('navPdfTranslate')}
        </Link>
        <Link
          href={ocrHref}
          title={t('navPdfOcr')}
          className="inline-flex h-9 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground sm:text-sm"
        >
          {t('navPdfOcr')}
        </Link>
        <Link
          href="/pricing"
          title={t('pricing')}
          className="hidden h-9 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground md:inline-flex"
        >
          {t('pricing')}
        </Link>
        <Link
          href="/docs"
          className="hidden h-9 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground md:inline-flex"
        >
          {t('docs')}
        </Link>
        <button
          type="button"
          title={t('historyNav')}
          onClick={() => {
            if (historyDrawer) {
              historyDrawer.openHistory();
            } else {
              router.push('/upload#translate-history');
            }
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground sm:text-sm"
        >
          <History className="size-4 shrink-0" />
          <span className="hidden sm:inline">{t('historyNav')}</span>
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          <LocaleSelector />
          <ThemeToggler />
        </div>

        <div className="ml-1 shrink-0">
          <SignUser signButtonSize="sm" userNav={userNav} />
        </div>
      </nav>
    </header>
  );
}
