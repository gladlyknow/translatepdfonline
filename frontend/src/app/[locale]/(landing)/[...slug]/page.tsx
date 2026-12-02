import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { envConfigs } from '@/config';
import { canonicalSiteOrigin, isCanonicalSiteUrl } from '@/config/seo-routes';
import { buildAlternates } from '@/shared/lib/hreflang';
import { toOpenGraphLocale } from '@/shared/lib/seo';
import { getLocalPage } from '@/shared/models/post';
import '@/config/style/docs.css';

export const revalidate = 3600;

const RESERVED_SLUGS = new Set([
  'webpack-hmr',
  '__nextjs_original-stack-frame',
  'index',
  'ocr-translator',
  'ocrtranslator',
  'docs-api',
  'pricing',
  'blog',
  'about',
  'security',
  'photo-to-word',
  'jpg-to-word',
  'pdf-to-text',
  'image-to-text',
  'pdf-to-word-doc',
  'pdf-to-excel',
  'pdf-to-md',
  'contract-comparison',
  'merge-pdf',
  'compress-pdf',
  'split-pdf',
  'organize-pdf',
  'en', 'zh', 'es', 'fr', 'it', 'el', 'ja', 'ko', 'de', 'ru',
]);

const NOINDEX_STATIC_SLUGS = new Set(['privacy-policy', 'terms-of-service']);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  const staticPageSlug =
    typeof slug === 'string' ? slug : (slug as string[]).join('/') || '';

  if (
    staticPageSlug.includes('.') ||
    RESERVED_SLUGS.has(staticPageSlug) ||
    staticPageSlug.startsWith('_next')
  ) {
    notFound();
  }

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const canonicalUrl =
    locale !== envConfigs.locale
      ? `${base}/${locale}/${staticPageSlug}`
      : `${base}/${staticPageSlug}`;
  const previewImage = envConfigs.app_preview_image.startsWith('http')
    ? envConfigs.app_preview_image
    : `${base}${envConfigs.app_preview_image}`;

  const staticPage = await getLocalPage({ slug: staticPageSlug, locale });

  if (staticPage) {
    const title = staticPage.title || '';
    const description = staticPage.description || '';
    const shouldIndex =
      !NOINDEX_STATIC_SLUGS.has(staticPageSlug) &&
      isCanonicalSiteUrl(envConfigs.app_url);

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
        languages: shouldIndex
          ? buildAlternates(`/${staticPageSlug}`, locale).languages
          : undefined,
      },
      openGraph: {
        type: 'website',
        locale: toOpenGraphLocale(locale),
        url: canonicalUrl,
        title,
        description,
        siteName: envConfigs.app_name || 'TranslatePDFOnline',
        images: [{ url: previewImage }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [previewImage],
        site: '@translatep73025',
      },
      robots: {
        index: shouldIndex,
        follow: true,
      },
    };
  }

  const slugArr = typeof slug === 'string' ? [slug] : (slug as string[]);
  const dynamicPageSlug = slugArr.join('.') || '';

  if (
    slugArr[0] === 'tasks' &&
    slugArr.length >= 3 &&
    (slugArr[2] === 'output-preview-url' || slugArr[2] === 'view')
  ) {
    notFound();
  }

  const messageKey = `pages.${dynamicPageSlug}`;
  try {
    const t = await getTranslations({ locale, namespace: messageKey });

    if (t.has('metadata')) {
      const title = t.raw('metadata.title');
      const description = t.raw('metadata.description');
      const shouldIndex = isCanonicalSiteUrl(envConfigs.app_url);

      return {
        title,
        description,
        alternates: {
          canonical: canonicalUrl,
          languages: buildAlternates(`/${staticPageSlug}`, locale).languages,
        },
        openGraph: {
          type: 'website',
          locale: toOpenGraphLocale(locale),
          url: canonicalUrl,
          title,
          description,
          siteName: envConfigs.app_name || 'TranslatePDFOnline',
          images: [{ url: previewImage }],
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: [previewImage],
          site: '@translatep73025',
        },
        robots: {
          index: shouldIndex,
          follow: true,
        },
      };
    }
  } catch {
    // Missing namespace -> 404 below
  }

  notFound();
}

export default async function DynamicPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const staticPageSlug =
    typeof slug === 'string' ? slug : (slug as string[]).join('/') || '';

  if (
    staticPageSlug.includes('.') ||
    RESERVED_SLUGS.has(staticPageSlug) ||
    staticPageSlug.startsWith('_next')
  ) {
    return notFound();
  }

  const staticPage = await getLocalPage({ slug: staticPageSlug, locale });

  if (staticPage) {
    const Page = await getThemePage('static-page');
    return <Page locale={locale} post={staticPage} />;
  }

  const slugArr = typeof slug === 'string' ? [slug] : (slug as string[]);
  const dynamicPageSlug = slugArr.join('.') || '';

  if (
    slugArr[0] === 'tasks' &&
    slugArr.length >= 3 &&
    (slugArr[2] === 'output-preview-url' || slugArr[2] === 'view')
  ) {
    return notFound();
  }

  const messageKey = `pages.${dynamicPageSlug}`;

  try {
    const t = await getTranslations({ locale, namespace: messageKey });

    if (t.has('page')) {
      const Page = await getThemePage('dynamic-page');
      return <Page locale={locale} page={t.raw('page')} />;
    }
  } catch {
    return notFound();
  }

  return notFound();
}
