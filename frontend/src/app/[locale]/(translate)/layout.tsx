import type { ReactNode } from 'react';
import { getLocale, getTranslations } from 'next-intl/server';

import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import { withRegisteredToolsNavigation } from '@/config/pdf-tool-registry';
import type {
  Footer as FooterType,
  Header as HeaderType,
} from '@/shared/types/blocks/landing';
import { Footer } from '@/themes/default/blocks/footer';
import { FooterWithTranslateBehavior } from '@/themes/default/blocks/FooterWithTranslateBehavior';
import { Header } from '@/themes/default/blocks/header';

import { TranslateAppShell } from './TranslateAppShell';

export default async function TranslateGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations('landing');
  const locale = await getLocale();
  const footer = t.raw('footer') as FooterType;
  const landingHeader = withRegisteredToolsNavigation(
    t.raw('header') as HeaderType,
    locale
  );

  return (
    <ScopedIntlProvider namespaces={['translate']}>
      <TranslateAppShell
        userNav={landingHeader.user_nav}
        header={<Header header={landingHeader} />}
        footer={
          <FooterWithTranslateBehavior>
            <Footer footer={footer} />
          </FooterWithTranslateBehavior>
        }
      >
        {children}
      </TranslateAppShell>
    </ScopedIntlProvider>
  );
}
