import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/mdx-components';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/page';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin, isCanonicalSiteUrl } from '@/config/seo-routes';
import { source } from '@/core/docs/source';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import { buildAlternates } from '@/shared/lib/hreflang';
import { toOpenGraphLocale } from '@/shared/lib/seo';

export const revalidate = 86400;
export const dynamic = 'force-static';
export const dynamicParams = true;

const DOCS_BREADCRUMB_LABEL: Record<string, string> = {
  en: 'Documentation',
  zh: '使用文档',
  es: 'Documentación',
  fr: 'Documentation',
  it: 'Documentazione',
  el: 'Τεκμηρίωση',
  ja: 'ドキュメント',
  ko: '문서',
  de: 'Dokumentation',
  ru: 'Документация',
};

export default async function DocsContentPage(props: {
  params: Promise<{ slug?: string[]; locale?: string }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug, params.locale);

  if (!page) notFound();

  const MDXContent = page.data.body;
  const locale = params.locale || defaultLocale;
  const localePrefix = locale !== defaultLocale ? `/${locale}` : '';
  const slugPath = params.slug?.length ? `/${params.slug.join('/')}` : '';
  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = localePrefix ? `${base}${localePrefix}` : `${base}/`;
  const docsHubUrl = `${base}${localePrefix}/docs`;
  const pageUrl = `${docsHubUrl}${slugPath}`;
  const previewImage = envConfigs.app_preview_image.startsWith('http')
    ? envConfigs.app_preview_image
    : `${base}${envConfigs.app_preview_image}`;

  const breadcrumbs = slugPath
    ? [
        { name: 'TranslatePDFOnline', url: homeUrl },
        {
          name: DOCS_BREADCRUMB_LABEL[locale] ?? 'Documentation',
          url: docsHubUrl,
        },
        { name: page.data.title, url: pageUrl },
      ]
    : [
        { name: 'TranslatePDFOnline', url: homeUrl },
        { name: page.data.title, url: docsHubUrl },
      ];

  const techArticleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: page.data.title,
    description: page.data.description,
    url: pageUrl,
    image: previewImage,
    dateModified: '2026-12-02',
    inLanguage: locale,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
  };

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLdStringify(techArticleJsonLd),
        }}
      />
      <DocsPage
        toc={page.data.toc}
        full={page.data.full}
        tableOfContent={{
          style: 'clerk',
        }}
      >
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody>
          <MDXContent
            components={getMDXComponents({
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

export async function generateStaticParams() {
  return source.generateParams('slug', 'locale');
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[]; locale?: string }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug, params.locale);
  if (!page) notFound();

  const locale = params.locale || defaultLocale;
  const slugPath = params.slug?.length ? `/${params.slug.join('/')}` : '';
  const docsPath = `/docs${slugPath}`;
  const localePrefix = locale !== defaultLocale ? `/${locale}` : '';
  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const canonical = `${base}${localePrefix}/docs${slugPath}`;
  const { languages } = buildAlternates(docsPath, locale);
  const previewImage = envConfigs.app_preview_image.startsWith('http')
    ? envConfigs.app_preview_image
    : `${base}${envConfigs.app_preview_image}`;

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'article',
      locale: toOpenGraphLocale(locale),
      url: canonical,
      title: page.data.title,
      description: page.data.description,
      siteName: envConfigs.app_name || 'TranslatePDFOnline',
      images: [{ url: previewImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.data.title,
      description: page.data.description,
      images: [previewImage],
      site: '@translatep73025',
    },
    robots: {
      index: isCanonicalSiteUrl(envConfigs.app_url),
      follow: true,
    },
  };
}
