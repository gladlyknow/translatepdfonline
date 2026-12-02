import { safeJsonLdStringify } from './breadcrumb-json-ld';
import { ORGANIZATION_ID } from './organization-json-ld';

export type SoftwareAppProps = {
  name?: string;
  description?: string;
  applicationCategory?: string;
  operatingSystem?: string;
  price?: string;
  priceCurrency?: string;
  isAccessibleForFree?: boolean;
  url?: string;
  inLanguage?: string;
};

export function SoftwareApplicationJsonLd({
  name = 'TranslatePDFOnline Tool',
  description = 'Online PDF workflow tool for translation, OCR, format conversion, and document comparison.',
  applicationCategory = 'UtilitiesApplication',
  operatingSystem = 'Web',
  price,
  priceCurrency = 'USD',
  isAccessibleForFree,
  url,
  inLanguage,
}: SoftwareAppProps = {}) {
  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    applicationCategory,
    description,
    operatingSystem,
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  };
  if (typeof isAccessibleForFree === 'boolean') {
    payload.isAccessibleForFree = isAccessibleForFree;
  }
  if (price !== undefined) {
    payload.offers = {
      '@type': 'Offer',
      price,
      priceCurrency,
    };
  } else if (isAccessibleForFree === false) {
    payload.offers = {
      '@type': 'AggregateOffer',
      lowPrice: '5',
      highPrice: '89',
      priceCurrency,
      offerCount: 5,
    };
  }
  if (url) {
    payload.url = url;
  }
  if (inLanguage) {
    payload.inLanguage = inLanguage;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(payload) }}
    />
  );
}
