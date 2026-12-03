import { envConfigs } from '@/config';

import { safeJsonLdStringify } from './breadcrumb-json-ld';

const siteUrl = (envConfigs.app_url || 'https://translatepdfonline.com').replace(
  /\/$/,
  ''
);
export const ORGANIZATION_ID = `${siteUrl}/#organization`;
export const WEBSITE_ID = `${siteUrl}/#website`;

export function OrganizationJsonLd() {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'TranslatePDFOnline',
    url: `${siteUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/brand/logo-512.png`,
      width: 512,
      height: 512,
    },
    email: 'hello@translatepdfonline.com',
    foundingDate: '2025',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'hello@translatepdfonline.com',
        url: `${siteUrl}/docs`,
      },
    ],
    description:
      'PDF workspace for translation, OCR, document conversion, comparison, and browser-local merge, compression, split, and page organization tools.',
    sameAs: [
      'https://x.com/translatep73025',
      'https://github.com/translatepdfonline',
      'https://discord.com/invite/cJnmgtMEZd',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: safeJsonLdStringify(payload),
      }}
    />
  );
}

export function WebSiteJsonLd({ inLanguage }: { inLanguage?: string } = {}) {
  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'TranslatePDFOnline',
    url: `${siteUrl}/`,
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  };
  if (inLanguage) {
    payload.inLanguage = inLanguage;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: safeJsonLdStringify(payload),
      }}
    />
  );
}
