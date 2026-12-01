import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { getMetadata } from '@/shared/lib/seo';
import { LocalPdfToolPage } from '@/shared/pdf-tools/local-pdf-tool-page';
import { OrganizePdfToolClient } from '@/shared/pdf-tools/organize-pdf-tool-client';
import { PAGE_PDF_TOOL_CONTENT } from '@/shared/pdf-tools/page-pdf-tool-content';
import {
  isPdfToolLocale,
  PDF_TOOL_LOCALES,
} from '@/shared/pdf-tools/pdf-tool-content';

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
    ...PAGE_PDF_TOOL_CONTENT.organize[locale].metadata,
    canonicalUrl: '/organize-pdf',
    indexLocales: PDF_TOOL_LOCALES,
    hreflangLocales: PDF_TOOL_LOCALES,
  })(input);
}

export default async function OrganizePdfPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPdfToolLocale(locale)) notFound();
  setRequestLocale(locale);
  const content = PAGE_PDF_TOOL_CONTENT.organize[locale];
  const homeUrl = `https://translatepdfonline.com${locale === 'en' ? '' : `/${locale}`}`;
  const url = `${homeUrl}/organize-pdf`;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: content.title, url },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={content.title}
        description={content.metadata.description}
        applicationCategory="UtilitiesApplication"
        price="0"
        priceCurrency="USD"
        isAccessibleForFree
        url={url}
      />
      <HomeFaqJsonLd items={content.faq} />
      <LocalPdfToolPage locale={locale} content={content}>
        <OrganizePdfToolClient
          content={content.tool}
          privacyNote={content.privacyNote}
        />
      </LocalPdfToolPage>
    </>
  );
}
