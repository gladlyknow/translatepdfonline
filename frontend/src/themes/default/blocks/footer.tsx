import { defaultLocale, localeNames, locales } from '@/config/locale';
import { Link } from '@/core/i18n/navigation';
import { BrandLogo } from '@/shared/blocks/common/brand-logo';
import { Copyright } from '@/shared/blocks/common/copyright';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { cn } from '@/shared/lib/utils';
import { NavItem } from '@/shared/types/blocks/common';
import { Footer as FooterType } from '@/shared/types/blocks/landing';

function brandDescriptionLooksLikeHtml(s: string): boolean {
  return /<[a-z][\s\S]*>/i.test(s);
}

function PaymentsWithCreemHighlight({ text }: { text: string }) {
  const parts = text.split(/(Creem)/gi);
  return (
    <p className="text-xs leading-5 text-muted-foreground">
      {parts.map((part, i) =>
        part.toLowerCase() === 'creem' ? (
          <span key={i} className="font-medium text-foreground">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

export function Footer({ footer }: { footer: FooterType }) {
  const supportEmail = footer.support_email?.trim();
  const supportLabel = footer.support_label ?? 'Support:';
  const payments = footer.payments_statement?.trim();
  const navColumns = footer.nav?.items ?? [];

  return (
    <footer
      id={footer.id}
      className={cn(
        'border-t border-border/80 bg-muted/35 text-foreground overflow-x-hidden',
        footer.className
      )}
    >
      <div className="container py-12 lg:py-16">
        {/* Top Swiss Editorial Grid: Brand Column + Structured Navigation Columns */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-4">
            {footer.brand ? <BrandLogo brand={footer.brand} /> : null}

            {footer.brand?.description ? (
              <p className="max-w-sm text-sm leading-6 text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
                {brandDescriptionLooksLikeHtml(footer.brand.description) ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: footer.brand.description,
                    }}
                  />
                ) : (
                  footer.brand.description
                )}
              </p>
            ) : null}

            {supportEmail ? (
              <div className="space-y-1.5 pt-1 text-xs text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">
                    {supportLabel}
                  </span>{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                    title={`${supportLabel} ${supportEmail}`}
                  >
                    {supportEmail}
                  </a>
                </p>
                {payments ? <PaymentsWithCreemHighlight text={payments} /> : null}
              </div>
            ) : null}
          </div>

          {navColumns.length > 0 ? (
            <div
              className={cn(
                'grid gap-8 sm:grid-cols-2 lg:col-span-8',
                navColumns.length >= 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'
              )}
            >
              {navColumns.map((item, idx) => (
                <div key={idx} className="min-w-0 space-y-3">
                  {item.url ? (
                    <Link
                      href={item.url}
                      target={item.target || '_self'}
                      className="block text-xs font-semibold tracking-wider text-foreground uppercase transition-colors hover:text-primary"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <h3 className="text-xs font-semibold tracking-wider text-foreground uppercase">
                      {item.title}
                    </h3>
                  )}

                  <ul className="space-y-2 text-sm">
                    {item.children?.map((subItem, iidx) => (
                      <li key={iidx}>
                        <Link
                          href={subItem.url || '/'}
                          target={subItem.target || '_self'}
                          title={subItem.title || ''}
                          className="inline-block text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {subItem.title || ''}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Crawlable International Hreflang Directory Row */}
        <div className="mt-10 border-t border-border/70 pt-6">
          <nav
            aria-label="Languages"
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground"
          >
            {locales.map((loc) => {
              const href = loc === defaultLocale ? '/' : `/${loc}`;
              return (
                <a
                  key={loc}
                  href={href}
                  hrefLang={loc}
                  lang={loc}
                  className="inline-flex min-h-8 items-center rounded px-1.5 py-1 transition-colors hover:text-foreground"
                >
                  {localeNames[loc]}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom Legal, Copyright & Social Bar */}
        <div className="mt-6 flex flex-col gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div>
              {footer.copyright ? (
                <span dangerouslySetInnerHTML={{ __html: footer.copyright }} />
              ) : footer.brand ? (
                <Copyright
                  brand={footer.brand}
                  className="text-xs text-muted-foreground"
                />
              ) : null}
            </div>

            {footer.agreement?.items?.length ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {footer.agreement.items.map((item: NavItem, index: number) => (
                  <Link
                    key={index}
                    href={item.url || '/'}
                    target={item.target || '_self'}
                    className="inline-flex min-h-8 items-center py-1 transition-colors hover:text-foreground"
                  >
                    {item.title || ''}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {footer.social?.items?.length ? (
            <div className="flex items-center gap-1.5">
              {footer.social.items.map((item: NavItem, index) => (
                <Link
                  key={index}
                  href={item.url || '/'}
                  target={item.target || '_self'}
                  title={item.title || ''}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={item.title || 'Social link'}
                >
                  {item.icon && (
                    <SmartIcon name={item.icon as string} size={16} />
                  )}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
