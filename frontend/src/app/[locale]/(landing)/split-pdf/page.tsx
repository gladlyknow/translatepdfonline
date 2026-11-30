import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { getMetadata } from '@/shared/lib/seo';
import { LocalPdfToolPage } from '@/shared/pdf-tools/local-pdf-tool-page';
import { PAGE_PDF_TOOL_CONTENT } from '@/shared/pdf-tools/page-pdf-tool-content';
import {
  isPdfToolLocale,
  PDF_TOOL_LOCALES,
} from '@/shared/pdf-tools/pdf-tool-content';
import { SplitPdfToolClient } from '@/shared/pdf-tools/split-pdf-tool-client';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return PDF_TOOL_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(input: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await input.params;
  if (!isPdfToolLocale(locale)) return {};
  return getMetadata({
    ...PAGE_PDF_TOOL_CONTENT.split[locale].metadata,
    canonicalUrl: '/split-pdf',
    indexLocales: PDF_TOOL_LOCALES,
    hreflangLocales: PDF_TOOL_LOCALES,
  })(input);
}

export default async function SplitPdfPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPdfToolLocale(locale)) notFound();
  setRequestLocale(locale);
  const content = PAGE_PDF_TOOL_CONTENT.split[locale];
  const url = `https://translatepdfonline.com${locale === 'en' ? '' : `/${locale}`}/split-pdf`;

  return (
    <>
      <SoftwareApplicationJsonLd
        name={content.title}
        description={content.metadata.description}
        applicationCategory="UtilitiesApplication"
        url={url}
      />
      <HomeFaqJsonLd items={content.faq} />
      <LocalPdfToolPage content={content}>
        <SplitPdfToolClient
          content={content.tool}
          privacyNote={content.privacyNote}
        />
      </LocalPdfToolPage>
    </>
  );
}
