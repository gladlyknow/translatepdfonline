'use client';

import { Fragment, useState } from 'react';

import { Link, usePathname } from '@/core/i18n/navigation';
import { BrandLogo } from '@/shared/blocks/common/brand-logo';
import { LocaleSelector } from '@/shared/blocks/common/locale-selector';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { ThemeToggler } from '@/shared/blocks/common/theme-toggler';
import { SignUser } from '@/shared/blocks/sign/sign-user';
import { useTranslateHistoryDrawerOptional } from '@/shared/contexts/translate-history-drawer';
import { cn } from '@/shared/lib/utils';
import { NavItem } from '@/shared/types/blocks/common';
import { Header as HeaderType } from '@/shared/types/blocks/landing';

function NavItemIcon({
  item,
  className,
}: {
  item: NavItem;
  className?: string;
}) {
  const url =
    typeof item.icon_url === 'string' && item.icon_url.trim() !== ''
      ? item.icon_url.trim()
      : null;
  if (url) {
    return (
      <img
        src={url}
        alt=""
        className={cn('size-4 shrink-0', className)}
        width={16}
        height={16}
        decoding="async"
      />
    );
  }
  if (item.icon) {
    return (
      <SmartIcon
        name={item.icon as string}
        className={cn('size-4 shrink-0 text-muted-foreground', className)}
      />
    );
  }
  return null;
}

export function Header({ header }: { header: HeaderType }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname() || '/';
  const historyDrawer = useTranslateHistoryDrawerOptional();
  const navItems = header.nav?.items ?? [];

  const isHistoryTriggerItem = (item: NavItem) => {
    const normalizedUrl = (item.url || '').toLowerCase();
    const normalizedTitle = (item.title || '').trim().toLowerCase();
    return (
      normalizedUrl.includes('#translate-history') ||
      normalizedTitle === 'history' ||
      normalizedTitle === '历史'
    );
  };

  const handleNavItemClick = (
    event: React.MouseEvent,
    item: NavItem,
    closeMenu?: () => void
  ) => {
    if (!isHistoryTriggerItem(item) || !historyDrawer) return;
    event.preventDefault();
    historyDrawer.openHistory();
    closeMenu?.();
  };

  return (
    <header
      data-state={isMobileMenuOpen ? 'active' : 'inactive'}
      className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85"
    >
      <div className="container">
        <div className="flex h-16 items-center justify-between gap-4 xl:gap-6">
          {/* Left: Brand + Desktop Navigation */}
          <div className="flex min-w-0 items-center gap-4 xl:gap-8">
            {header.brand && <BrandLogo brand={header.brand} />}

            {/* Desktop SSR-visible Navigation (pure CSS hover/focus panel so crawlers & AI parsers index all links) */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center lg:flex"
            >
              <ul className="flex items-center gap-0.5 xl:gap-1">
                {navItems.map((item, idx) => {
                  const hasChildren = Boolean(
                    item.children && item.children.length > 0
                  );
                  if (!hasChildren) {
                    const isActive =
                      item.is_active ||
                      (item.url
                        ? pathname === item.url ||
                          pathname.startsWith(`${item.url}/`)
                        : false);
                    return (
                      <li key={item.id || idx}>
                        <Link
                          href={item.url || '/'}
                          target={item.target || '_self'}
                          title={item.title ?? ''}
                          onClick={(event) => handleNavItemClick(event, item)}
                          className={cn(
                            'inline-flex h-9 items-center rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors xl:px-3',
                            isActive
                              ? 'bg-muted text-foreground'
                              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                          )}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id || idx} className="group/nav relative">
                      <button
                        type="button"
                        aria-haspopup="true"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground group-hover/nav:text-foreground xl:px-3"
                      >
                        <span>{item.title}</span>
                        <SmartIcon
                          name="ChevronDown"
                          size={14}
                          className="text-muted-foreground/80 transition-transform duration-150 group-hover/nav:rotate-180 group-focus-within/nav:rotate-180"
                        />
                      </button>

                      <div
                        className={cn(
                          'pointer-events-none invisible absolute top-full z-50 pt-2 opacity-0 transition-all duration-150',
                          'group-hover/nav:pointer-events-auto group-hover/nav:visible group-hover/nav:opacity-100',
                          'group-focus-within/nav:pointer-events-auto group-focus-within/nav:visible group-focus-within/nav:opacity-100',
                          item.id === 'tools-menu'
                            ? 'left-1/2 w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 xl:left-0 xl:translate-x-0'
                            : 'left-0 min-w-[17rem]'
                        )}
                      >
                        <div className="rounded-xl border border-border bg-popover p-3 shadow-lg">
                          <ul
                            className={cn(
                              'space-y-1',
                              item.id === 'tools-menu' &&
                                'grid grid-cols-2 gap-x-3 gap-y-0.5 space-y-0'
                            )}
                          >
                            {item.children?.map(
                              (subItem: NavItem, index: number) => {
                                const showGroup =
                                  subItem.group &&
                                  subItem.group !==
                                    item.children?.[index - 1]?.group;
                                return (
                                  <Fragment key={subItem.id || index}>
                                    {showGroup ? (
                                      <li className="col-span-2 mt-2 border-t border-border/60 px-2.5 pt-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase first:mt-0 first:border-t-0 first:pt-1">
                                        {subItem.group}
                                      </li>
                                    ) : null}
                                    <li>
                                      <Link
                                        href={subItem.url || '/'}
                                        target={subItem.target || '_self'}
                                        title={subItem.title || ''}
                                        onClick={(event) =>
                                          handleNavItemClick(event, subItem)
                                        }
                                        className="group/item flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/70"
                                      >
                                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-border/80 bg-background text-muted-foreground transition-colors group-hover/item:border-primary/30 group-hover/item:text-primary">
                                          <NavItemIcon item={subItem} />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="block text-[13px] leading-5 font-medium text-foreground">
                                            {subItem.title}
                                          </span>
                                          {subItem.description ? (
                                            <span className="line-clamp-1 block text-xs leading-4 text-muted-foreground">
                                              {subItem.description}
                                            </span>
                                          ) : null}
                                        </span>
                                      </Link>
                                    </li>
                                  </Fragment>
                                );
                              }
                            )}
                          </ul>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Right: Desktop Utility & Account Controls */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            {header.buttons?.map((button, idx) => (
              <Link
                key={idx}
                href={button.url || '/'}
                target={button.target || '_self'}
                title={button.title ?? ''}
                className={cn(
                  'inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3.5 text-xs font-medium whitespace-nowrap transition-colors',
                  button.variant === 'outline'
                    ? 'border border-border bg-background text-foreground hover:bg-muted/70'
                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                )}
              >
                {button.icon && (
                  <SmartIcon name={button.icon as string} className="size-3.5" />
                )}
                <span>{button.title}</span>
              </Link>
            ))}

            {!navItems.some((it) => it.url === '/docs') ? (
              <Link
                href="/docs"
                className="inline-flex h-9 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                title="Documentation"
              >
                Docs
              </Link>
            ) : null}

            {header.show_locale ? <LocaleSelector /> : null}
            {header.show_theme ? <ThemeToggler /> : null}
            {header.show_sign ? (
              <div className="ml-1">
                <SignUser userNav={header.user_nav} />
              </div>
            ) : null}
          </div>

          {/* Mobile Hamburger Trigger */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {header.show_locale ? <LocaleSelector /> : null}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
            >
              <SmartIcon
                name={isMobileMenuOpen ? 'X' : 'Menu'}
                size={18}
              />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border/70 py-3 lg:hidden"
          >
            <ul className="divide-y divide-border/50">
              {navItems.map((item, idx) =>
                item.children && item.children.length > 0 ? (
                  <li key={item.id || idx} className="py-1">
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-2 py-2.5 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
                        <span>{item.title}</span>
                        <SmartIcon
                          name="ChevronDown"
                          size={15}
                          className="text-muted-foreground transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <ul className="space-y-0.5 pb-2">
                        {item.children.map((subItem: NavItem, iidx: number) => {
                          const showGroup =
                            subItem.group &&
                            subItem.group !== item.children?.[iidx - 1]?.group;
                          return (
                            <Fragment key={subItem.id || iidx}>
                              {showGroup ? (
                                <li className="px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                  {subItem.group}
                                </li>
                              ) : null}
                              <li>
                                <Link
                                  href={subItem.url || '/'}
                                  onClick={(event) => {
                                    handleNavItemClick(event, subItem, () =>
                                      setIsMobileMenuOpen(false)
                                    );
                                    if (!event.defaultPrevented) {
                                      setIsMobileMenuOpen(false);
                                    }
                                  }}
                                  title={subItem.title ?? ''}
                                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                                >
                                  <NavItemIcon item={subItem} />
                                  <span>{subItem.title}</span>
                                </Link>
                              </li>
                            </Fragment>
                          );
                        })}
                      </ul>
                    </details>
                  </li>
                ) : (
                  <li key={item.id || idx} className="py-1">
                    <Link
                      href={item.url || '/'}
                      onClick={(event) => {
                        handleNavItemClick(event, item, () =>
                          setIsMobileMenuOpen(false)
                        );
                        if (!event.defaultPrevented) {
                          setIsMobileMenuOpen(false);
                        }
                      }}
                      title={item.title ?? ''}
                      className="flex items-center justify-between px-2 py-2.5 text-sm font-medium text-foreground"
                    >
                      <span>{item.title}</span>
                    </Link>
                  </li>
                )
              )}
              {!navItems.some((it) => it.url === '/docs') ? (
                <li className="py-1">
                  <Link
                    href="/docs"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-2 py-2.5 text-sm font-medium text-foreground"
                  >
                    <span>Docs</span>
                  </Link>
                </li>
              ) : null}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-border/70 px-2 pt-3">
              <div className="flex items-center gap-2">
                {header.show_theme ? <ThemeToggler /> : null}
              </div>
              {header.show_sign ? (
                <SignUser userNav={header.user_nav} />
              ) : null}
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
