import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';

import {
  BASE_CLIENT_MESSAGE_NAMESPACES,
  pickClientMessages,
} from './client-messages';

export async function ScopedIntlProvider({
  namespaces,
  children,
}: {
  namespaces: readonly string[];
  children: ReactNode;
}) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  const picked = pickClientMessages(messages as Record<string, any>, [
    ...BASE_CLIENT_MESSAGE_NAMESPACES,
    ...namespaces,
  ]);

  return (
    <NextIntlClientProvider locale={locale} messages={picked}>
      {children}
    </NextIntlClientProvider>
  );
}
