import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import CompareResultPageClient from '@/shared/blocks/document-compare/compare-result-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ContractComparisonResultPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <ScopedIntlProvider namespaces={['pages.contract-comparison']}>
      <CompareResultPageClient jobId={id} />
    </ScopedIntlProvider>
  );
}
