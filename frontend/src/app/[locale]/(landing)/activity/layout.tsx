import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import { ConsoleLayout } from '@/shared/blocks/console/layout';

// 账户页不允许被索引（历史已收录的 /activity/* 依赖此 noindex 被 Google 移出索引库）
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function ActivityLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations('activity.sidebar');

  // settings title
  const title = t('title');

  // settings nav
  const nav = t.raw('nav');

  const topNav = t.raw('top_nav');

  return (
    <ScopedIntlProvider namespaces={['activity']}>
      <ConsoleLayout
        title={title}
        nav={nav}
        topNav={topNav}
        className="py-16 md:py-20"
      >
        {children}
      </ConsoleLayout>
    </ScopedIntlProvider>
  );
}
