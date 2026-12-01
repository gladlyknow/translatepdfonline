import { getTranslations, setRequestLocale } from 'next-intl/server';

import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import {
  ConversionToolHeroHeader,
  ConversionToolPageShell,
} from '@/shared/blocks/conversion-tool-page-shell';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import {
  getLocalCrossLinks,
  getSecondaryToolMeta,
} from '@/shared/blocks/seo/converter-specs-i18n';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { getMetadata } from '@/shared/lib/seo';

import { PdfToWordClient } from './PdfToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pdf-to-word-doc',
  canonicalUrl: '/pdf-to-word-doc',
});

export default async function PdfToWordDocPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-word-doc' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f));
  const howItWorksTitle = t('howItWorks');
  const exploreHeading = t('exploreMoreHeading');

  const faqItems = [1, 2, 3, 4, 5]
    .map((n) => {
      const q = t(`seoFaq.q${n}` as any);
      const a = t(`seoFaq.a${n}` as any);
      return q && a ? { question: q, answer: a } : null;
    })
    .filter(Boolean) as { question: string; answer: string }[];

  const whyItems = [1, 2, 3]
    .map((n) => ({
      title: t(`why${n}Title` as any),
      desc: t(`why${n}Desc` as any),
    }))
    .filter((w) => Boolean(w.title));

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-word-doc`;
  const toolMeta = getSecondaryToolMeta('pdf-to-word-doc', locale);
  const localCrossLinks = getLocalCrossLinks(locale, [
    'split-pdf',
    'compress-pdf',
  ]);

  return (
    <ScopedIntlProvider namespaces={['pages.pdf-to-word-doc']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: heroTitle, url: pageUrl },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={heroTitle}
        description={t('metaDescription')}
        applicationCategory="UtilitiesApplication"
        isAccessibleForFree={false}
        url={pageUrl}
      />
      <HomeFaqJsonLd items={faqItems} />

      <ConversionToolPageShell
        locale={locale}
        spec={toolMeta.spec}
        howItWorksTitle={howItWorksTitle}
        steps={[
          { step: '1', title: t('howStep1Title'), desc: t('howStep1Desc') },
          { step: '2', title: t('howStep2Title'), desc: t('howStep2Desc') },
          { step: '3', title: t('howStep3Title'), desc: t('howStep3Desc') },
        ]}
        whyHeading={t('whyHeading')}
        whyItems={whyItems}
        faqHeading={t('faqHeading')}
        faqItems={faqItems}
        exploreHeading={exploreHeading}
        exploreLinks={[
          {
            href: '/pdf-to-md',
            icon: 'pdf.png',
            label: t('explorePdfToMdLabel') || 'PDF to Markdown',
            desc: t('explorePdfToMdDesc'),
          },
          {
            href: '/pdf-to-text',
            icon: 'pdf.png',
            label: t('explorePdfToTextLabel') || 'PDF to Text',
            desc: t('explorePdfToTextDesc'),
          },
          {
            href: '/pdf-to-excel',
            icon: 'pdf.png',
            label: t('explorePdfToExcelLabel') || 'PDF to Excel',
            desc: t('explorePdfToExcelDesc'),
          },
          {
            href: '/jpg-to-word',
            icon: 'generalocr.svg',
            label: t('exploreJpgToWordLabel') || 'JPG to Word',
            desc: t('exploreJpgToWordDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('exploreTranslateLabel') || 'PDF Translation',
            desc: t('exploreTranslateDesc'),
          },
          {
            href: '/contract-comparison',
            icon: 'pdf.png',
            label: t('exploreContractCompareLabel') || 'Document Comparison',
            desc: t('exploreContractCompareDesc'),
          },
          ...localCrossLinks,
        ]}
      >
        <PdfToWordClient>
          <ConversionToolHeroHeader
            eyebrow={toolMeta.eyebrow}
            heroTitle={heroTitle}
            heroText={heroText}
            geoDescription={geoDescription}
            features={features}
          />
        </PdfToWordClient>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
