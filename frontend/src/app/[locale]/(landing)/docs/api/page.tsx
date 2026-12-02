import { ChevronDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import { getMetadata } from '@/shared/lib/seo';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.docs-api',
  canonicalUrl: '/docs/api',
  indexLocales: [defaultLocale],
});

export default async function DocsApiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.docs-api' });

  const faqItems = [1, 2, 3, 4, 5]
    .map((n) => {
      const q = t(`seoFaq.q${n}` as any);
      const a = t(`seoFaq.a${n}` as any);
      return q && a ? { question: q, answer: a } : null;
    })
    .filter(Boolean) as { question: string; answer: string }[];

  const curlCode = `curl -X POST https://translatepdfonline.com/api/v1/translate \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "document_id": "doc_xxx",
    "source_lang": "en",
    "target_lang": "zh",
    "page_range": "1-10"
  }'`;

  const pythonCode = `import requests

url = "https://translatepdfonline.com/api/v1/translate"
headers = {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
}
data = {
    "document_id": "doc_xxx",
    "source_lang": "en",
    "target_lang": "zh",
    "page_range": "1-10"
}

response = requests.post(url, json=data, headers=headers)
print(response.json())  # {"task_id": "...", "status": "queued"}`;

  const nodeCode = `const response = await fetch(
  "https://translatepdfonline.com/api/v1/translate",
  {
    method: "POST",
    headers: {
      "Authorization": "Bearer YOUR_API_KEY",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      document_id: "doc_xxx",
      source_lang: "en",
      target_lang: "zh",
      page_range: "1-10"
    })
  }
);

const data = await response.json();
console.log(data); // { task_id: "...", status: "queued" }`;

  const localePrefix = locale !== defaultLocale ? `/${locale}` : '';
  const homeUrl = localePrefix
    ? `${canonicalSiteOrigin}${localePrefix}`
    : `${canonicalSiteOrigin}/`;
  const docsUrl = `${canonicalSiteOrigin}${localePrefix}/docs`;
  const apiUrl = `${canonicalSiteOrigin}${localePrefix}/docs/api`;

  const techArticleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: t('heroTitle'),
    description: t('heroText'),
    url: apiUrl,
    image: `${canonicalSiteOrigin}/preview.png`,
    dateModified: '2026-12-02',
    inLanguage: locale,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };

  const docsLabel = t.has('breadcrumbDocs')
    ? t('breadcrumbDocs')
    : 'Documentation';
  const eyebrowLabel = t.has('eyebrow')
    ? t('eyebrow')
    : 'REST API v1 Reference';
  const codeExamplesLabel = t.has('codeExamplesHeading')
    ? t('codeExamplesHeading')
    : 'Code Examples';

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: docsLabel, url: docsUrl },
          { name: t('heroTitle'), url: apiUrl },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLdStringify(techArticleJsonLd),
        }}
      />
      <HomeFaqJsonLd items={faqItems} inLanguage={locale} />

      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <header className="border-b border-border/80 pb-8">
            <p className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {eyebrowLabel}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              {t('heroText')}
            </p>
          </header>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-foreground">
              {t('authentication')}
            </h2>
            <p className="mt-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
              {t('authenticationDesc')}
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-foreground">
              {t('endpoint')}
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
                <span className="rounded bg-primary px-2 py-0.5 font-mono text-xs font-semibold text-primary-foreground">
                  POST
                </span>
                <code className="font-mono text-xs text-foreground sm:text-sm">
                  https://translatepdfonline.com/api/v1/translate
                </code>
              </div>
              <div className="p-5">
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {t('requestBody')}
                </h3>
                <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 font-mono text-xs leading-6 text-foreground">
{`{
  "document_id": "string (required)",
  "source_lang": "string (required) — en|zh|es|fr|it|el|ja|ko|de|ru",
  "target_lang": "string (required) — en|zh|es|fr|it|el|ja|ko|de|ru",
  "page_range": "string (optional) — e.g. '1-10' or '5'"
}`}
                </pre>
              </div>
            </div>
          </section>

          <section className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold text-foreground">
                {codeExamplesLabel}
              </h2>
              <a
                href="/.well-known/openapi.json"
                className="font-mono text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
              >
                OpenAPI 3.0 (/.well-known/openapi.json)
              </a>
            </div>
            <div className="mt-4 space-y-4">
              {[
                { label: t('curlExample'), code: curlCode },
                { label: t('pythonExample'), code: pythonCode },
                { label: t('nodeExample'), code: nodeCode },
              ].map((ex) => (
                <div
                  key={ex.label}
                  className="overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="border-b border-border bg-muted/35 px-4 py-2 text-xs font-semibold text-foreground">
                    {ex.label}
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-foreground">
                    {ex.code}
                  </pre>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold text-foreground">
                {t('rateLimiting')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t('rateLimitingDesc')}
              </p>
            </section>
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold text-foreground">
                {t('pricing')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t('pricingDesc')}
              </p>
            </section>
          </div>

          {faqItems.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {t('faqHeading')}
              </h2>
              <div className="mt-6 divide-y divide-border border-y border-border">
                {faqItems.map((item, idx) => (
                  <details key={idx} open={idx === 0} className="group py-1">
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
          ) : null}
        </div>
      </div>
    </>
  );
}
