'use client';

import { useEffect, useRef } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLocale } from 'next-intl';

import { usePathname } from '@/core/i18n/navigation';
import { defaultLocale, localeNames, locales } from '@/config/locale';
import { cacheSet } from '@/shared/lib/cache';
import { cn } from '@/shared/lib/utils';

type LocaleSelectorProps = {
  type?: 'icon' | 'button';
};

const LOCALE_SHORT_CODES: Record<string, string> = {
  en: 'EN',
  zh: '中文',
  es: 'ES',
  fr: 'FR',
  it: 'IT',
  el: 'EL',
  ja: 'JA',
  ko: 'KO',
  de: 'DE',
  ru: 'RU',
};

// 全站 10 语种均已支持 4 个本地 PDF 工具以及 /about、/security 页面
const EN_ZH_ONLY_PREFIXES = new Set<string>([]);

const EN_ONLY_PREFIXES = new Set(['/blog', '/docs/api']);

export function resolveLocalizedHref(cleanPath: string, targetLocale: string): string {
  const normalized = !cleanPath || cleanPath === '' ? '/' : cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

  const isEnOnly =
    EN_ONLY_PREFIXES.has(normalized) || normalized.startsWith('/blog/');
  if (isEnOnly && targetLocale !== defaultLocale) {
    return `/${targetLocale}`;
  }

  const isEnZhOnly = EN_ZH_ONLY_PREFIXES.has(normalized);
  if (isEnZhOnly && targetLocale !== 'en' && targetLocale !== 'zh') {
    return targetLocale === defaultLocale ? '/' : `/${targetLocale}`;
  }

  if (targetLocale === defaultLocale) {
    return normalized;
  }
  return normalized === '/' ? `/${targetLocale}` : `/${targetLocale}${normalized}`;
}

export function stripAnyLocalePrefix(pathname: string): string {
  if (!pathname) return '/';
  for (const loc of locales) {
    const prefix = `/${loc}`;
    if (pathname === prefix) return '/';
    if (pathname.startsWith(`${prefix}/`)) {
      return pathname.slice(prefix.length) || '/';
    }
  }
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export function LocaleSelector({ type = 'icon' }: LocaleSelectorProps) {
  const currentLocale = useLocale();
  const pathname = usePathname() || '/';
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const cleanPath = stripAnyLocalePrefix(pathname);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        detailsRef.current?.open &&
        !detailsRef.current.contains(event.target as Node)
      ) {
        detailsRef.current.open = false;
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <details ref={detailsRef} className="group/locale relative">
      <summary
        className={cn(
          'inline-flex h-9 cursor-pointer list-none items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&::-webkit-details-marker]:hidden',
          type === 'button' && 'border border-border bg-background px-3 text-foreground'
        )}
      >
        <Globe className="size-3.5 shrink-0" aria-hidden />
        <span className="sr-only">Switch language: </span>
        <span>
          {type === 'button'
            ? localeNames[currentLocale]
            : (LOCALE_SHORT_CODES[currentLocale] ?? currentLocale.toUpperCase())}
        </span>
        <ChevronDown
          aria-hidden
          className="size-3 text-muted-foreground/80 transition-transform duration-150 group-open/locale:rotate-180"
        />
      </summary>

      <div className="absolute right-0 z-50 mt-1.5 w-44 rounded-lg border border-border bg-popover p-1 shadow-md">
        <ul className="space-y-0.5" role="menu" aria-label="Available languages">
          {locales.map((loc) => {
            const href = resolveLocalizedHref(cleanPath, loc);
            const active = loc === currentLocale;
            return (
              <li key={loc} role="none">
                <a
                  role="menuitem"
                  href={href}
                  hrefLang={loc}
                  lang={loc}
                  onClick={() => {
                    cacheSet('user-locale-preference', loc);
                    if (detailsRef.current) detailsRef.current.open = false;
                  }}
                  className={cn(
                    'flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors',
                    active
                      ? 'bg-muted font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                  )}
                >
                  <span>{localeNames[loc]}</span>
                  {active ? <Check className="size-3.5 text-primary" /> : null}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
