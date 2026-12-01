import { ChevronDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { Link } from '@/core/i18n/navigation';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import {
  isOcrWorkbenchMode,
  type OcrWorkbenchSearchParams,
} from '@/shared/lib/ocr-workbench-mode';
import { getMetadata } from '@/shared/lib/seo';

import { OcrTranslatePageClient } from './OcrTranslatePageClient';

const getOcrMetadata = getMetadata({
  metadataKey: 'pages.ocr-translator.metadata',
  canonicalUrl: '/ocrtranslator',
});

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<OcrWorkbenchSearchParams>;
}) {
  const [metadata, query] = await Promise.all([
    getOcrMetadata({ params }),
    searchParams,
  ]);

  if (!isOcrWorkbenchMode(query)) return metadata;

  return {
    ...metadata,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function OcrTranslatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<OcrWorkbenchSearchParams>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const showLandingContent = !isOcrWorkbenchMode(query);
  const t = await getTranslations({
    locale,
    namespace: 'pages.ocr-translator',
  });
  const workflowSteps = [1, 2, 3, 4].map((step) => ({
    title: t(`workflow.step${step}Title` as any),
    description: t(`workflow.step${step}Description` as any),
  }));
  const faqItems = [1, 2, 3, 4].map((item) => ({
    question: t(`faq.q${item}` as any),
    answer: t(`faq.a${item}` as any),
  }));

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = locale === defaultLocale ? base : `${base}/${locale}`;
  const pageUrl = `${homeUrl}/ocrtranslator`;

  return (
    <>
      {showLandingContent ? (
        <>
          <BreadcrumbJsonLd
            items={[
              { name: 'TranslatePDFOnline', url: homeUrl },
              { name: t('h1'), url: pageUrl },
            ]}
          />
          <SoftwareApplicationJsonLd
            name={t('h1')}
            description={t('metadata.description')}
            applicationCategory="UtilitiesApplication"
            isAccessibleForFree={false}
            url={pageUrl}
          />
          <HomeFaqJsonLd items={faqItems} />
          <section className="border-b border-border/70 bg-background px-4 py-8 sm:px-6 sm:py-10">
            <div className="mx-auto max-w-5xl">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t('eyebrow')}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {t('h1')}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {t('intro')}
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border bg-muted/25 p-4 sm:p-5">
                  <h2 className="text-sm font-semibold text-foreground">
                    {t('useCasesTitle')}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {t('useCases')}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/25 p-4 sm:p-5">
                  <h2 className="text-sm font-semibold text-foreground">
                    {t('limitsTitle')}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {t('limits')}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}

      <OcrTranslatePageClient />

      {showLandingContent ? (
        <section className="border-t border-border/70 bg-background px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-3xl">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {t('workflow.title')}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {t('workflow.intro')}
              </p>
            </div>

            <ol className="mt-8 grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="border-t border-border pt-5"
                >
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2.5 text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {(['review', 'outputs', 'privacy'] as const).map((section) => (
                <article
                  key={section}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <h2 className="text-sm font-semibold text-foreground">
                    {t(`${section}.title`)}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {t(`${section}.description`)}
                  </p>
                </article>
              ))}
            </div>

            <section className="mt-12 max-w-3xl">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {t('faq.title')}
              </h2>
              <div className="mt-6 divide-y divide-border border-y border-border">
                {faqItems.map((item, idx) => (
                  <details key={item.question} open={idx === 0} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-foreground select-none sm:text-[15px] [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
                      />
                    </summary>
                    <div className="pb-4 pr-6">
                      <p className="text-sm leading-6 text-muted-foreground">
                        {item.answer}
                      </p>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                {t('reviewedLabel')}
              </p>
              <Link
                href="/docs/ocr-workbench"
                className="shrink-0 text-xs font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground sm:text-sm"
              >
                {t('guideLink')} →
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
