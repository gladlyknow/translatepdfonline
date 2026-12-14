import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import {
  ConversionToolHeroHeader,
  ConversionToolPageShell,
} from '@/shared/blocks/conversion-tool-page-shell';
import DocumentCompareClient from '@/shared/blocks/document-compare';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import {
  getDocsGuideLink,
  getLocalCrossLinks,
  getSecondaryToolMeta,
} from '@/shared/blocks/seo/converter-specs-i18n';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { getMetadata } from '@/shared/lib/seo';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.contract-comparison',
  canonicalUrl: '/contract-comparison',
});

export default async function ContractComparisonPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'pages.contract-comparison',
  });

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = locale === envConfigs.locale ? base : `${base}/${locale}`;
  const canonical =
    locale === envConfigs.locale
      ? `${base}/contract-comparison`
      : `${base}/${locale}/contract-comparison`;
  const toolMeta = getSecondaryToolMeta('contract-comparison', locale);
  const localCrossLinks = getLocalCrossLinks(locale, ['merge-pdf', 'split-pdf']);

  const stripStepPrefix = (s: string) => s.replace(/^\d+\.\s*/, '');

  return (
    <ScopedIntlProvider namespaces={['pages.contract-comparison']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: t('heroTitle'), url: canonical },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={t('heroTitle')}
        description={t('metaDescription')}
        applicationCategory="BusinessApplication"
        isAccessibleForFree={false}
        url={canonical}
      />

      <ConversionToolPageShell
        locale={locale}
        spec={toolMeta.spec}
        howItWorksTitle={t('howItWorks')}
        steps={[
          {
            step: '1',
            title: stripStepPrefix(t('howStep1Title')),
            desc: t('howStep1Desc'),
          },
          {
            step: '2',
            title: stripStepPrefix(t('howStep2Title')),
            desc: t('howStep2Desc'),
          },
          {
            step: '3',
            title: stripStepPrefix(t('howStep3Title')),
            desc: t('howStep3Desc'),
          },
        ]}
        whyHeading={t('scopeTitle')}
        whyItems={[
          { title: t('scopeTitle'), desc: t('scopeBody') },
          { title: t('reviewTitle'), desc: t('reviewBody') },
        ]}
        docsLink={getDocsGuideLink(locale, 'contract-comparison')}
        exploreHeading={t('exploreMoreHeading')}
        exploreLinks={[
          {
            href: '/pdf-to-text',
            icon: 'pdf.png',
            label: t('explorePdfToText') || 'PDF to Text',
            desc: t('explorePdfToTextDesc'),
          },
          {
            href: '/image-to-text',
            icon: 'generalocr.svg',
            label: t('exploreImageToText') || 'Image to Text',
            desc: t('exploreImageToTextDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('explorePdfTranslate') || 'PDF Translate',
            desc: t('explorePdfTranslateDesc'),
          },
          ...localCrossLinks,
        ]}
      >
        <ConversionToolHeroHeader
          eyebrow={toolMeta.eyebrow}
          heroTitle={t('heroTitle')}
          heroText={t('heroText')}
        />
        <div className="mt-8 w-full px-4">
          <DocumentCompareClient />
        </div>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
