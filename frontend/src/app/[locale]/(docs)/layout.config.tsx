import Image from 'next/image';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

import { i18n } from '@/core/docs/source';
import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';

const DOCS_NAV_LABELS: Record<
  string,
  {
    home: string;
    translator: string;
    merge: string;
    compress: string;
    pricing: string;
  }
> = {
  en: {
    home: 'Home',
    translator: 'PDF Translator',
    merge: 'Merge PDF',
    compress: 'Compress PDF',
    pricing: 'Pricing',
  },
  zh: {
    home: '首页',
    translator: 'PDF 翻译',
    merge: '合并 PDF',
    compress: '压缩 PDF',
    pricing: '定价',
  },
  es: {
    home: 'Inicio',
    translator: 'Traducir PDF',
    merge: 'Unir PDF',
    compress: 'Comprimir PDF',
    pricing: 'Precios',
  },
  fr: {
    home: 'Accueil',
    translator: 'Traduire PDF',
    merge: 'Fusionner PDF',
    compress: 'Compresser PDF',
    pricing: 'Tarifs',
  },
  it: {
    home: 'Home',
    translator: 'Traduci PDF',
    merge: 'Unisci PDF',
    compress: 'Comprimi PDF',
    pricing: 'Prezzi',
  },
  el: {
    home: 'Αρχική',
    translator: 'Μετάφραση PDF',
    merge: 'Συγχώνευση PDF',
    compress: 'Συμπίεση PDF',
    pricing: 'Τιμές',
  },
  ja: {
    home: 'ホーム',
    translator: 'PDF 翻訳',
    merge: 'PDF 結合',
    compress: 'PDF 圧縮',
    pricing: '料金',
  },
  ko: {
    home: '홈',
    translator: 'PDF 번역',
    merge: 'PDF 합치기',
    compress: 'PDF 압축',
    pricing: '요금',
  },
  de: {
    home: 'Startseite',
    translator: 'PDF übersetzen',
    merge: 'PDF zusammenfügen',
    compress: 'PDF komprimieren',
    pricing: 'Preise',
  },
  ru: {
    home: 'Главная',
    translator: 'Перевод PDF',
    merge: 'Объединить PDF',
    compress: 'Сжать PDF',
    pricing: 'Тарифы',
  },
};

export function baseOptions(locale: string): BaseLayoutProps {
  const prefix = locale && locale !== defaultLocale ? `/${locale}` : '';
  const labels = DOCS_NAV_LABELS[locale] ?? DOCS_NAV_LABELS.en;

  return {
    links: [
      {
        text: <span className="whitespace-nowrap">{labels.home}</span>,
        url: prefix || '/',
      },
      {
        text: <span className="whitespace-nowrap">{labels.translator}</span>,
        url: `${prefix}/ocrtranslator`,
      },
      {
        text: <span className="whitespace-nowrap">{labels.merge}</span>,
        url: `${prefix}/merge-pdf`,
      },
      {
        text: <span className="whitespace-nowrap">{labels.compress}</span>,
        url: `${prefix}/compress-pdf`,
      },
      {
        text: <span className="whitespace-nowrap">{labels.pricing}</span>,
        url: `${prefix}/pricing`,
      },
    ],
    nav: {
      title: (
        <span className="inline-flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-[7px] bg-[#082f3c] p-0.5">
            <Image
              src={envConfigs.app_logo}
              alt={envConfigs.app_name}
              width={24}
              height={24}
              className="size-6 rounded-[5px]"
            />
          </span>
          <span className="text-foreground text-base font-semibold tracking-tight">
            {envConfigs.app_name}
          </span>
        </span>
      ),
      transparentMode: 'top',
    },
    i18n,
  };
}
