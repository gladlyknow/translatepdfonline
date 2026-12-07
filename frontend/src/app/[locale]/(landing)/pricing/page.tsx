import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin, currentPricingLocales } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import {
  getPricingFaqItems,
  PricingGuideSection,
} from '@/shared/blocks/seo/pricing-guide-section';
import { getMetadata } from '@/shared/lib/seo';
import { getTranslateCreditsPerPage } from '@/shared/lib/translate-billing';
import { getCurrentSubscription } from '@/shared/models/subscription';
import { getUserInfo } from '@/shared/models/user';
import { Pricing } from '@/themes/default/blocks/pricing';

export const revalidate = 3600;

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pricing.metadata',
  canonicalUrl: '/pricing',
  indexLocales: currentPricingLocales,
});

function applyCurrentCreditRate<T>(value: T, creditsPerPage: number): T {
  if (typeof value === 'string') {
    return value.replaceAll('{creditsPerPage}', String(creditsPerPage)) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) =>
      applyCurrentCreditRate(item, creditsPerPage)
    ) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        applyCurrentCreditRate(item, creditsPerPage),
      ])
    ) as T;
  }
  return value;
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // get current subscription
  let currentSubscription;
  try {
    const user = await getUserInfo();
    if (user) {
      currentSubscription = await getCurrentSubscription(user.id);
    }
  } catch (error) {
    console.log('getting current subscription failed:', error);
  }

  // get pricing data
  const t = await getTranslations('pages.pricing');
  let pricingSection;
  if (t.has('page.sections.pricing')) {
    pricingSection = t.raw('page.sections.pricing');
  } else {
    // de/es/ru still use the legacy pricing schema. Keep those routes usable
    // with the current English product data while they remain noindex.
    const fallback = await getTranslations({
      locale: defaultLocale,
      namespace: 'pages.pricing',
    });
    pricingSection = fallback.raw('page.sections.pricing');
  }
  const creditsPerPage = getTranslateCreditsPerPage();
  pricingSection = applyCurrentCreditRate(pricingSection, creditsPerPage);

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = locale === defaultLocale ? base : `${base}/${locale}`;
  const pricingUrl = `${homeUrl}/pricing`;
  const faqItems = getPricingFaqItems(locale, creditsPerPage);

  const pricingItems: Array<{
    title?: string;
    description?: string;
    price?: string;
    currency?: string;
    group?: string;
  }> = Array.isArray(pricingSection?.items) ? pricingSection.items : [];

  const offersJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TranslatePDFOnline',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: pricingUrl,
    inLanguage: locale,
    publisher: { '@id': ORGANIZATION_ID },
    offers: pricingItems
      .map((item) => {
        const numericPrice = String(item.price || '').replace(/[^0-9.]/g, '');
        if (!numericPrice) return null;
        return {
          '@type': 'Offer',
          name: item.title || 'Credits Plan',
          description: item.description || undefined,
          price: numericPrice,
          priceCurrency: item.currency || 'USD',
          url: pricingUrl,
          availability: 'https://schema.org/InStock',
        };
      })
      .filter(Boolean),
  };

  return (
    <ScopedIntlProvider namespaces={['pages.pricing']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          {
            name: String(pricingSection?.title || 'Pricing'),
            url: pricingUrl,
          },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(offersJsonLd) }}
      />
      <HomeFaqJsonLd items={faqItems} inLanguage={locale} />
      <Pricing
        section={pricingSection}
        currentSubscription={currentSubscription}
      />
      <PricingGuideSection locale={locale} creditsPerPage={creditsPerPage} />
    </ScopedIntlProvider>
  );
}
