import Image from 'next/image';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

import { i18n } from '@/core/docs/source';
import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';

export function baseOptions(locale: string): BaseLayoutProps {
  const prefix = locale && locale !== defaultLocale ? `/${locale}` : '';
  const isZh = locale === 'zh';

  return {
    links: [
      {
        text: isZh ? '首页' : 'Home',
        url: prefix || '/',
      },
      {
        text: isZh ? 'OCR 翻译' : 'OCR Translator',
        url: `${prefix}/ocrtranslator`,
      },
      ...(locale === 'en' || locale === 'zh'
        ? [
            {
              text: isZh ? '合并 PDF' : 'Merge PDF',
              url: `${prefix}/merge-pdf`,
            },
            {
              text: isZh ? '压缩 PDF' : 'Compress PDF',
              url: `${prefix}/compress-pdf`,
            },
          ]
        : []),
      {
        text: isZh ? '定价' : 'Pricing',
        url: `${prefix}/pricing`,
      },
    ],
    nav: {
      title: (
        <>
          <Image
            src={envConfigs.app_logo}
            alt={envConfigs.app_name}
            width={28}
            height={28}
            className=""
          />
          <span className="text-foreground text-lg font-semibold tracking-tight">
            {envConfigs.app_name}
          </span>
        </>
      ),
      transparentMode: 'top',
    },
    i18n,
  };
}
