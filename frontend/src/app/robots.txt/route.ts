import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin, isCanonicalSiteHost } from '@/config/seo-routes';

const NON_DEFAULT_LOCALES = locales.filter((l) => l !== defaultLocale);

const BASE_DISALLOW = [
  '/api/',
  '/admin/',
  '/chat',
  '/chat/',
  '/src/',
  '/docs/src/',
  '/translate/',
];

const LOCALIZED_DISALLOW = NON_DEFAULT_LOCALES.flatMap((locale) => [
  `/${locale}/admin/`,
  `/${locale}/chat`,
  `/${locale}/chat/`,
  `/${locale}/translate/`,
  `/${locale}/docs/src/`,
]);

const DISALLOW = [...BASE_DISALLOW, ...LOCALIZED_DISALLOW];

export function buildRobotsTxt(sitemapUrl: string): string {
  const searchAgents = [
    '*',
    'Googlebot',
    'Googlebot-Image',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Claude-SearchBot',
    'Applebot',
  ];
  const lines: string[] = [];
  for (const agent of searchAgents) {
    lines.push(`User-agent: ${agent}`);
    lines.push('Allow: /');
    for (const path of DISALLOW) {
      lines.push(`Disallow: ${path}`);
    }
    lines.push('');
  }
  lines.push(`Sitemap: ${sitemapUrl}`);
  lines.push(`# LLMs index: ${canonicalSiteOrigin}/llms.txt`);
  lines.push(`# LLMs full context: ${canonicalSiteOrigin}/llms-full.txt`);
  lines.push('');
  return lines.join('\n');
}

export async function GET(request: Request) {
  const url = new URL(request.url);

  if (!isCanonicalSiteHost(url.hostname)) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300',
      },
    });
  }

  return new Response(buildRobotsTxt(`${canonicalSiteOrigin}/sitemap.xml`), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

export const revalidate = 3600;
