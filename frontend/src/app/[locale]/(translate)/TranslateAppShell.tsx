'use client';

import type { ReactNode } from 'react';
import { usePathname } from '@/core/i18n/navigation';

import { TranslateShellHeader } from '@/shared/components/translate/TranslateShellHeader';
import type { UserNav } from '@/shared/types/blocks/common';

import { TranslateFooterWorkbenchProvider } from '@/shared/contexts/translate-footer-workbench';
import { TranslateHistoryDrawerProvider } from '@/shared/contexts/translate-history-drawer';
import { TranslateHeaderAppearanceProvider } from '@/shared/contexts/translate-header-appearance';
import { TranslateShellChromeProvider } from '@/shared/contexts/translate-shell-chrome';

export function TranslateAppShell({
  children,
  footer,
  userNav,
  header,
}: {
  children: ReactNode;
  footer?: ReactNode;
  userNav?: UserNav;
  header?: ReactNode;
}) {
  const pathname = usePathname();
  const shellVariant = pathname.includes('/ocrtranslator') ? 'ocr' : 'translate';

  return (
    <TranslateHeaderAppearanceProvider defaultAppearance="onDark">
      <TranslateFooterWorkbenchProvider>
        <TranslateShellChromeProvider>
          <TranslateHistoryDrawerProvider>
            <div className="flex min-h-screen flex-col bg-background">
              {header ?? (
                <TranslateShellHeader
                  userNav={userNav}
                  variant={shellVariant}
                />
              )}
              <main className="flex min-h-[calc(100dvh-4rem)] flex-1 flex-col">
                {children}
              </main>
              {footer}
            </div>
          </TranslateHistoryDrawerProvider>
        </TranslateShellChromeProvider>
      </TranslateFooterWorkbenchProvider>
    </TranslateHeaderAppearanceProvider>
  );
}
