import { ReactNode } from 'react';

import { TranslateHistoryDrawerProvider } from '@/shared/contexts/translate-history-drawer';
import {
  Footer as FooterType,
  Header as HeaderType,
} from '@/shared/types/blocks/landing';
import { Footer } from '../blocks/footer';
import { FooterWithTranslateBehavior } from '../blocks/FooterWithTranslateBehavior';
import { Header } from '../blocks/header';
import { HeaderWithTranslateBehavior } from '../blocks/HeaderWithTranslateBehavior';

export default async function LandingLayout({
  children,
  header,
  footer,
}: {
  children: ReactNode;
  header: HeaderType;
  footer: FooterType;
}) {
  return (
    <TranslateHistoryDrawerProvider>
      <div className="flex min-h-screen w-full flex-col">
        <HeaderWithTranslateBehavior>
          <Header header={header} />
        </HeaderWithTranslateBehavior>
        <main className="w-full flex-1">{children}</main>
        <FooterWithTranslateBehavior>
          <Footer
            footer={{
              ...footer,
              nav: footer.nav?.items?.length ? footer.nav : header.nav,
            }}
          />
        </FooterWithTranslateBehavior>
      </div>
    </TranslateHistoryDrawerProvider>
  );
}
