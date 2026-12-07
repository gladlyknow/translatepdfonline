import '@/config/style/global.css';

import { Suspense } from 'react';
import { Inter, JetBrains_Mono, Merriweather } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import {
  BASE_CLIENT_MESSAGE_NAMESPACES,
  pickClientMessages,
} from '@/core/i18n/client-messages';
import { routing } from '@/core/i18n/config';
import { ThemeProvider } from '@/core/theme/provider';
import NextTopLoaderClient from '@/shared/blocks/common/next-top-loader-client';
import {
  ThirdPartyConfigTag,
  ThirdPartyScripts,
} from '@/shared/blocks/common/third-party-scripts';
import { UtmCapture } from '@/shared/blocks/common/utm-capture';
import { OrganizationJsonLd } from '@/shared/blocks/seo/organization-json-ld';
import { Toaster } from '@/shared/components/ui/sonner';
import { AppContextProvider } from '@/shared/contexts/app';
import { getMetadata } from '@/shared/lib/seo';
import { getPublicConfigs } from '@/shared/models/config';

const interSans = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'greek'],
  variable: '--font-inter',
  display: 'swap',
  // 关闭 4 个子集（latin/latin-ext/cyrillic/greek）的全局 <link rel="preload">，
  // 避免在移动端 4G 首屏抢占 Hero LCP 图片带宽（仍通过 @font-face unicode-range 按语种按需加载）。
  preload: false,
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-merriweather',
  display: 'swap',
  preload: false,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
});

export const generateMetadata = getMetadata();

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const allMessages = await getMessages({ locale });
  const clientMessages = pickClientMessages(
    allMessages as Record<string, any>,
    BASE_CLIENT_MESSAGE_NAMESPACES
  );

  let publicConfigs: Record<string, string> = {};
  try {
    publicConfigs = await getPublicConfigs();
  } catch {
    // Third-party scripts are optional and must never block rendering.
  }

  const adsenseCode = publicConfigs.adsense_code?.trim();

  return (
    <html
      lang={locale}
      className={`${interSans.variable} ${merriweather.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(document.cookie.split('; ').some(function(v){return v.indexOf('top_banner_dismissed=')===0}))document.documentElement.classList.add('top-banner-dismissed')}catch(e){}",
          }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="msvalidate.01" content="6EBFE9DC98D628BCDAB6A9BBCF26C8D0" />
        {adsenseCode ? (
          <meta name="google-adsense-account" content={adsenseCode} />
        ) : null}
        <ThirdPartyConfigTag configs={publicConfigs} />
      </head>
      <body
        suppressHydrationWarning
        className="overflow-x-hidden antialiased selection:bg-primary/15 selection:text-foreground"
      >
        <Suspense fallback={null}>
          <NextTopLoaderClient />
        </Suspense>
        <OrganizationJsonLd />
        <UtmCapture />
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <ThemeProvider>
            <AppContextProvider>
              {children}
              <Toaster position="top-center" richColors />
            </AppContextProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <ThirdPartyScripts />
      </body>
    </html>
  );
}
