import { permanentRedirect } from 'next/navigation';

import { defaultLocale } from '@/config/locale';

export default async function PhotoToWordRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const target =
    locale && locale !== defaultLocale
      ? `/${locale}/jpg-to-word`
      : '/jpg-to-word';
  permanentRedirect(target);
}
