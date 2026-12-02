import { getTranslations, setRequestLocale } from 'next-intl/server';

import { cacheBustedPublicPath, envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin, isCanonicalSiteUrl } from '@/config/seo-routes';
import { buildAlternates } from '@/shared/lib/hreflang';

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  es: 'es_ES',
  fr: 'fr_FR',
  it: 'it_IT',
  el: 'el_GR',
  ja: 'ja_JP',
  ko: 'ko_KR',
  de: 'de_DE',
  ru: 'ru_RU',
};

export function toOpenGraphLocale(locale: string): string {
  return OG_LOCALE_MAP[locale] ?? 'en_US';
}

export function getMetadata(
  options: {
    title?: string;
    description?: string;
    keywords?: string;
    metadataKey?: string;
    canonicalUrl?: string;
    imageUrl?: string;
    appName?: string;
    noIndex?: boolean;
    indexLocales?: readonly string[];
    hreflangLocales?: readonly string[];
  } = {}
) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }) {
    const { locale } = await params;
    setRequestLocale(locale);

    const passedMetadata = {
      title: options.title,
      description: options.description,
      keywords: options.keywords,
    };

    const defaultMetadata = await getTranslatedMetadata(
      defaultMetadataKey,
      locale
    );

    let translatedMetadata: any = {};
    if (options.metadataKey) {
      translatedMetadata = await getTranslatedMetadata(
        options.metadataKey,
        locale
      );
    }

    const hasExplicitCanonical = Boolean(options.canonicalUrl);
    const canonicalUrl = hasExplicitCanonical
      ? await getCanonicalUrl(options.canonicalUrl || '', locale || '')
      : undefined;

    const alternatesPath =
      options.canonicalUrl && !options.canonicalUrl.startsWith('http')
        ? options.canonicalUrl
        : '/';
    const alternateLocales = options.hreflangLocales || options.indexLocales;
    const { languages: alternatesLanguages } = buildAlternates(
      alternatesPath,
      locale || defaultLocale,
      alternateLocales
    );

    const isIndexableLocale =
      !options.indexLocales || options.indexLocales.includes(locale);
    const shouldIndex =
      !options.noIndex &&
      isIndexableLocale &&
      isCanonicalSiteUrl(envConfigs.app_url);

    const title =
      passedMetadata.title || translatedMetadata.title || defaultMetadata.title;
    const description =
      passedMetadata.description ||
      translatedMetadata.description ||
      defaultMetadata.description;

    const appUrl = (envConfigs.app_url || canonicalSiteOrigin).replace(
      /\/+$/,
      ''
    );

    let imageUrl = options.imageUrl || envConfigs.app_preview_image;
    if (!imageUrl.startsWith('http')) {
      imageUrl = `${appUrl}${imageUrl}`;
    }

    const appName = options.appName || envConfigs.app_name || 'TranslatePDFOnline';

    const ogImageW = parseInt(envConfigs.app_preview_image_width, 10);
    const ogImageH = parseInt(envConfigs.app_preview_image_height, 10);
    const ogImageDims =
      Number.isFinite(ogImageW) &&
      Number.isFinite(ogImageH) &&
      ogImageW > 0 &&
      ogImageH > 0
        ? { width: ogImageW, height: ogImageH }
        : {};

    const ogImageEntry = {
      url: imageUrl.toString(),
      ...ogImageDims,
    };

    const activeLocales = alternateLocales ?? locales;
    const ogLocale = toOpenGraphLocale(locale || defaultLocale);
    const ogAlternateLocales = activeLocales
      .filter((loc) => loc !== (locale || defaultLocale))
      .map(toOpenGraphLocale);

    return {
      metadataBase: new URL(appUrl),
      title,
      description,
      keywords:
        passedMetadata.keywords ||
        translatedMetadata.keywords ||
        defaultMetadata.keywords,
      ...(hasExplicitCanonical && !options.noIndex
        ? {
            alternates: {
              canonical: canonicalUrl,
              ...(isIndexableLocale ? { languages: alternatesLanguages } : {}),
            },
          }
        : {}),
      icons: {
        icon: [
          {
            url: `${appUrl}/brand/logo.webp`,
            type: 'image/webp',
          },
          {
            url: `${appUrl}${cacheBustedPublicPath('/brand/logo-48.png')}`,
            sizes: '48x48',
            type: 'image/png',
          },
          {
            url: `${appUrl}${cacheBustedPublicPath('/brand/logo-96.png')}`,
            sizes: '96x96',
            type: 'image/png',
          },
          {
            url: `${appUrl}${cacheBustedPublicPath('/favicon.ico')}`,
            sizes: '48x48',
          },
        ],
        shortcut: [`${appUrl}/brand/logo.webp`],
        apple: [
          {
            url: `${appUrl}${cacheBustedPublicPath('/brand/logo-180.png')}`,
            sizes: '180x180',
            type: 'image/png',
          },
        ],
      },
      openGraph: {
        type: 'website',
        locale: ogLocale,
        alternateLocale: ogAlternateLocales,
        url: canonicalUrl,
        title,
        description,
        siteName: appName,
        images: [ogImageEntry],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImageEntry],
        site: '@translatep73025',
      },
      robots: {
        index: shouldIndex,
        follow: true,
      },
    };
  };
}

const defaultMetadataKey = 'common.metadata';

async function getTranslatedMetadata(metadataKey: string, locale: string) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: metadataKey });

  return {
    title: t.has('title')
      ? t('title')
      : t.has('metaTitle')
        ? t('metaTitle')
        : '',
    description: t.has('description')
      ? t('description')
      : t.has('metaDescription')
        ? t('metaDescription')
        : '',
    keywords: t.has('keywords') ? t('keywords') : '',
  };
}

async function getCanonicalUrl(canonicalUrl: string, locale: string) {
  if (!canonicalUrl) {
    canonicalUrl = '/';
  }

  if (!canonicalUrl.startsWith('http')) {
    if (!canonicalUrl.startsWith('/')) {
      canonicalUrl = `/${canonicalUrl}`;
    }

    canonicalUrl = `${envConfigs.app_url}${
      !locale || locale === defaultLocale ? '' : `/${locale}`
    }${canonicalUrl}`;

    if (locale !== defaultLocale && canonicalUrl.endsWith('/')) {
      canonicalUrl = canonicalUrl.slice(0, -1);
    }
  }

  return canonicalUrl;
}
