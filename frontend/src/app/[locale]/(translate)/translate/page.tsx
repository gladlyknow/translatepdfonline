import { permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { defaultLocale } from '@/config/locale';

// FC 翻译流程已移除，/translate 永久重定向 (308) 到 OCR 翻译工作台
export default async function TranslatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const target =
    !locale || locale === defaultLocale
      ? '/ocrtranslator'
      : `/${locale}/ocrtranslator`;
  permanentRedirect(target);
}
