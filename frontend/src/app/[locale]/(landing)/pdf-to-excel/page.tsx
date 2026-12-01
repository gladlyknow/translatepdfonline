import { getTranslations, setRequestLocale } from 'next-intl/server';

import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import { ExploreMoreLinks } from '@/shared/blocks/explore-more-links';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { ToolSpecsCard } from '@/shared/blocks/seo/tool-specs-card';
import { getMetadata } from '@/shared/lib/seo';

import { PdfToWordClient } from '../pdf-to-word-doc/PdfToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pdf-to-excel',
  canonicalUrl: '/pdf-to-excel',
});

export default async function PdfToExcelPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-excel' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => f);
  const introLead = t('introLead');
  const howItWorksTitle = t('howItWorks');
  const whyHeading = t('whyHeading');
  const useCasesHeading = t('useCasesHeading');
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
    .filter((w) => w.title);

  const useCaseItems = [1, 2, 3, 4, 5]
    .map((n) => ({
      title: t(`useCase${n}Title` as any),
      desc: t(`useCase${n}Desc` as any),
    }))
    .filter((u) => u.title);

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-excel`;
  const isZh = locale === 'zh';

  const localCrossLinks =
    locale === 'en' || locale === 'zh'
      ? [
          {
            href: '/merge-pdf',
            icon: 'pdf.png',
            label: isZh ? '合并 PDF（本地）' : 'Merge PDF (Local)',
            desc: isZh
              ? '在浏览器本地组合多个 PDF，无需登录'
              : 'Combine PDFs locally in your browser without upload',
          },
          {
            href: '/compress-pdf',
            icon: 'pdf.png',
            label: isZh ? '压缩 PDF（本地）' : 'Compress PDF (Local)',
            desc: isZh
              ? '按清晰画质取舍在本地减小 PDF 体积'
              : 'Reduce PDF size locally with explicit quality modes',
          },
        ]
      : [];

  return (
    <ScopedIntlProvider namespaces={['pages.pdf-to-excel']}>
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
      <div className="min-h-dvh w-full bg-background pt-14 lg:pt-18">
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
          <PdfToWordClient namespace="pages.pdf-to-excel" targetFormat="excel">
            <section className="text-center pb-2">
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
                {heroTitle}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg">
                {heroText}
              </p>
              {geoDescription ? (
                <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground leading-relaxed">
                  {geoDescription}
                </p>
              ) : null}
              {features.length > 0 ? (
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {features.map((f: string) => (
                    <span
                      key={f}
                      className="inline-flex items-center rounded-full border border-border bg-muted px-4 py-1.5 text-sm font-medium text-foreground"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              ) : null}
            </section>
          </PdfToWordClient>
        </div>

        <ToolSpecsCard
          locale={locale}
          spec={{
            inputFormats: 'PDF with digital or scanned tables',
            outputFormats: 'Editable Microsoft Excel (.xlsx)',
            sizeLimit: 'Up to 100 MB per upload (verify merged cells & numeric columns)',
            processing: 'server',
            accountModel: 'account-credits',
            retention: isZh
              ? '通常约 7 天自动清理（可随时手动删除）'
              : 'Typically scheduled for deletion after ~7 days (manual delete supported)',
          }}
        />

        {introLead ? (
          <section className="mx-auto w-full max-w-5xl mt-10 px-4">
            <p className="text-muted-foreground leading-relaxed text-base">
              {introLead}
            </p>
          </section>
        ) : null}

        <section className="mx-auto w-full max-w-5xl mt-10 px-4">
          <h2 className="text-2xl font-bold text-center mb-8 text-foreground">
            {whyHeading}
          </h2>
          <ul className="mx-auto max-w-3xl space-y-3">
            {whyItems.map((w, i) => (
              <li
                key={i}
                className="rounded-xl border border-border bg-card px-5 py-4"
              >
                <h3 className="text-base font-semibold text-foreground">
                  {w.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {w.desc}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-5xl mt-10 px-4">
          <h2 className="text-2xl font-bold text-center mb-8 text-foreground">
            {howItWorksTitle}
          </h2>
          <ol className="grid gap-6 md:grid-cols-3 list-none">
            {[
              { step: '1', title: t('howStep1Title'), desc: t('howStep1Desc') },
              { step: '2', title: t('howStep2Title'), desc: t('howStep2Desc') },
              { step: '3', title: t('howStep3Title'), desc: t('howStep3Desc') },
            ].map((s) => (
              <li
                key={s.step}
                className="rounded-2xl border-2 border bg-card p-6 text-center"
              >
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary text-lg font-bold">
                  {s.step}
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {s.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {useCaseItems.length > 0 ? (
          <section className="mx-auto w-full max-w-5xl mt-10 px-4">
            <h2 className="text-2xl font-bold text-center mb-8 text-foreground">
              {useCasesHeading}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {useCaseItems.map((u, i) => (
                <div
                  key={i}
                  className="rounded-2xl border-2 border bg-card p-6"
                >
                  <h3 className="text-base font-semibold text-foreground mb-2">
                    {u.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {u.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {faqItems.length > 0 ? (
          <section className="mx-auto max-w-5xl px-4 mt-10 border-t pt-8 pb-8">
            <h2 className="text-2xl font-bold text-center mb-8 text-foreground">
              {t('faqHeading')}
            </h2>
            <div className="mx-auto max-w-3xl space-y-6">
              {faqItems.map((item, i) => (
                <div key={i}>
                  <h3 className="text-base font-semibold text-foreground mb-2">
                    {item.question}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <ExploreMoreLinks
          heading={exploreHeading}
          links={[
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
              href: '/pdf-to-word-doc',
              icon: 'pdf.png',
              label: t('explorePdfToWordLabel') || 'PDF to Word Doc',
              desc: t('explorePdfToWordDesc'),
            },
            {
              href: '/image-to-text',
              icon: 'generalocr.svg',
              label: t('exploreImageToTextLabel') || 'Image to Text',
              desc: t('exploreImageToTextDesc'),
            },
            {
              href: '/jpg-to-word',
              icon: 'generalocr.svg',
              label: t('exploreJpgToWordLabel') || 'JPG to Word',
              desc: t('exploreJpgToWordDesc'),
            },
            {
              href: '/photo-to-word',
              icon: 'generalocr.svg',
              label: t('explorePhotoToWordLabel') || 'Photo to Word',
              desc: t('explorePhotoToWordDesc'),
            },
            {
              href: '/ocrtranslator',
              icon: 'pdf.png',
              label: t('exploreTranslateLabel') || 'PDF Translation',
              desc: t('exploreTranslateDesc'),
            },
            ...localCrossLinks,
          ]}
        />
      </div>
    </ScopedIntlProvider>
  );
}
