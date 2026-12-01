'use client';

import { Fragment, useEffect, useRef, useState } from 'react';

import { Link, usePathname } from '@/core/i18n/navigation';
import { locales } from '@/config/locale';
import { livePdfTools } from '@/config/pdf-tool-registry';
import {
  BrandLogo,
  LocaleSelector,
  SignUser,
  SmartIcon,
  ThemeToggler,
} from '@/shared/blocks/common';
import { cn } from '@/shared/lib/utils';
import { useTranslateHistoryDrawerOptional } from '@/shared/contexts/translate-history-drawer';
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
    return <SmartIcon name={item.icon as string} className={className} />;
  }
  return null;
}

export function Header({ header }: { header: HeaderType }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const isScrolledRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter(Boolean);
  const historyDrawer = useTranslateHistoryDrawerOptional();
  const solidPages = [
    ...livePdfTools.map((tool) => tool.path.slice(1)),
    'contract-comparison',
    'blog',
    'upload',
    'translate',
    'ocrtranslator',
    'about',
    'security',
  ];
  const isHomePage =
    pathSegments.length === 0 ||
    (pathSegments.length === 1 &&
      locales.includes(pathSegments[0] as (typeof locales)[number]));
  const pageSlug =
    pathSegments.length === 1
      ? pathSegments[0]
      : pathSegments.length === 2 &&
          locales.includes(pathSegments[0] as (typeof locales)[number])
        ? pathSegments[1]
        : null;
  const isSolidPage = pageSlug ? solidPages.includes(pageSlug) : false;
  const headerSolid = isScrolled || isHomePage || isSolidPage;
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

  useEffect(() => {
    const handleScroll = () => {
      if (scrollRafRef.current != null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        const next = window.scrollY > 50;
        if (next === isScrolledRef.current) return;
        isScrolledRef.current = next;
        setIsScrolled(next);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current != null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, []);

  return (
    <header
      data-state={isMobileMenuOpen ? 'active' : 'inactive'}
      {...(headerSolid && { 'data-scrolled': true })}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className={cn(
          'absolute inset-x-0 top-0 z-50 h-18 border-transparent ring-1 ring-transparent transition-all duration-300',
          'in-data-scrolled:border-foreground/5 in-data-scrolled:bg-background in-data-scrolled:border-b',
          'max-lg:in-data-[state=active]:bg-background max-lg:h-14 max-lg:overflow-hidden max-lg:border-b max-lg:in-data-[state=active]:h-screen max-lg:in-data-[state=active]:overflow-y-auto'
        )}
      >
        <div className="container">
          <div className="relative flex flex-wrap items-center justify-between lg:flex-nowrap lg:py-5">
            <div className="flex items-center justify-between gap-8 max-lg:h-14 max-lg:w-full max-lg:border-b">
              {header.brand && <BrandLogo brand={header.brand} />}

              {/* Desktop SSR-visible Navigation (pure CSS dropdown so crawlers & AI parsers see all links in HTML) */}
              <nav
                aria-label="Primary navigation"
                className="hidden items-center lg:flex"
              >
                <ul className="flex flex-nowrap items-center gap-1">
                  {navItems.map((item, idx) => {
                    const hasChildren = Boolean(
                      item.children && item.children.length > 0
                    );
                    if (!hasChildren) {
                      const isActive =
                        item.is_active ||
                        (item.url ? pathname.endsWith(item.url) : false);
                      return (
                        <li key={item.id || idx}>
                          <Link
                            href={item.url || '/'}
                            target={item.target || '_self'}
                            title={item.title ?? ''}
                            onClick={(event) => handleNavItemClick(event, item)}
                            className={cn(
                              'text-foreground hover:bg-muted/30 hover:text-foreground inline-flex flex-row items-center gap-2 rounded-md px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors',
                              isActive && 'bg-muted/40 text-muted-foreground'
                            )}
                          >
                            <NavItemIcon item={item} />
                            {item.title}
                          </Link>
                        </li>
                      );
                    }

                    return (
                      <li
                        key={item.id || idx}
                        className="group/nav relative"
                      >
                        <button
                          type="button"
                          aria-haspopup="true"
                          className="text-foreground hover:bg-muted/30 inline-flex cursor-pointer flex-row items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors"
                        >
                          <NavItemIcon item={item} className="h-4 w-4" />
                          <span>{item.title}</span>
                          <SmartIcon
                            name="ChevronDown"
                            size={14}
                            className="text-muted-foreground transition-transform duration-200 group-hover/nav:rotate-180 group-focus-within/nav:rotate-180"
                          />
                        </button>
                        <div
                          className={cn(
                            'invisible pointer-events-none absolute top-full left-0 z-50 pt-2 opacity-0 transition-all duration-150',
                            'group-hover/nav:visible group-hover/nav:pointer-events-auto group-hover/nav:opacity-100',
                            'group-focus-within/nav:visible group-focus-within/nav:pointer-events-auto group-focus-within/nav:opacity-100',
                            item.id === 'tools-menu'
                              ? 'w-[40rem]'
                              : 'min-w-2xs w-72'
                          )}
                        >
                          <div className="border-foreground/5 bg-card ring-foreground/5 rounded-xl border p-2.5 shadow-lg ring-1">
                            <ul
                              className={cn(
                                'space-y-1',
                                item.id === 'tools-menu' &&
                                  'grid grid-cols-2 space-y-0 gap-x-3 gap-y-1'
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
                                        <li className="text-muted-foreground col-span-2 px-2 pt-2 text-xs font-semibold tracking-wide uppercase first:pt-0">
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
                                          className="hover:bg-muted/50 grid grid-cols-[auto_1fr] items-center gap-3 rounded-lg p-2 transition-colors"
                                        >
                                          <div className="bg-background ring-foreground/10 relative flex size-9 items-center justify-center rounded border border-transparent shadow-sm ring-1">
                                            <NavItemIcon item={subItem} />
                                          </div>
                                          <div className="min-w-0 space-y-0.5">
                                            <div className="text-foreground text-sm font-medium">
                                              {subItem.title}
                                            </div>
                                            {subItem.description ? (
                                              <p className="text-muted-foreground line-clamp-1 text-xs">
                                                {subItem.description}
                                              </p>
                                            ) : null}
                                          </div>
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

              {/* Hamburger button for mobile */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                aria-expanded={isMobileMenuOpen}
                className="relative z-20 -m-2.5 -mr-3 block cursor-pointer p-2.5 lg:hidden"
              >
                <SmartIcon
                  name="Menu"
                  size={20}
                  className="m-auto duration-200 in-data-[state=active]:scale-0 in-data-[state=active]:rotate-180 in-data-[state=active]:opacity-0"
                />
                <SmartIcon
                  name="X"
                  size={20}
                  className="absolute inset-0 m-auto scale-0 -rotate-180 opacity-0 duration-200 in-data-[state=active]:scale-100 in-data-[state=active]:rotate-0 in-data-[state=active]:opacity-100"
                />
              </button>
            </div>

            {/* Mobile navigation drawer */}
            {isMobileMenuOpen ? (
              <nav
                aria-label="Mobile navigation"
                className="w-full py-2 lg:hidden"
              >
                <ul className="divide-border/50 divide-y">
                  {navItems.map((item, idx) =>
                    item.children && item.children.length > 0 ? (
                      <li key={item.id || idx} className="py-1">
                        <details className="group">
                          <summary className="text-foreground flex cursor-pointer list-none items-center justify-between px-2 py-2.5 text-base font-medium">
                            <span>{item.title}</span>
                            <SmartIcon
                              name="ChevronDown"
                              size={16}
                              className="text-muted-foreground transition-transform group-open:rotate-180"
                            />
                          </summary>
                          <ul className="pb-3">
                            {item.children.map(
                              (subItem: NavItem, iidx: number) => {
                                const showGroup =
                                  subItem.group &&
                                  subItem.group !==
                                    item.children?.[iidx - 1]?.group;
                                return (
                                  <Fragment key={subItem.id || iidx}>
                                    {showGroup ? (
                                      <li className="text-muted-foreground px-3 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase first:pt-0">
                                        {subItem.group}
                                      </li>
                                    ) : null}
                                    <li>
                                      <Link
                                        href={subItem.url || '/'}
                                        onClick={(event) => {
                                          handleNavItemClick(
                                            event,
                                            subItem,
                                            () => setIsMobileMenuOpen(false)
                                          );
                                          if (!event.defaultPrevented) {
                                            setIsMobileMenuOpen(false);
                                          }
                                        }}
                                        title={subItem.title ?? ''}
                                        className="text-foreground hover:bg-muted/40 grid grid-cols-[auto_1fr] items-center gap-2.5 rounded-md px-3 py-2 text-sm"
                                      >
                                        <span
                                          aria-hidden
                                          className="flex items-center justify-center *:size-4"
                                        >
                                          <NavItemIcon item={subItem} />
                                        </span>
                                        <span>{subItem.title}</span>
                                      </Link>
                                    </li>
                                  </Fragment>
                                );
                              }
                            )}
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
                          className="text-foreground flex items-center gap-2.5 px-2 py-2.5 text-base font-medium"
                        >
                          <NavItemIcon item={item} />
                          <span>{item.title}</span>
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </nav>
            ) : null}

            {/* Header right section */}
            <div className="mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 in-data-[state=active]:flex max-lg:in-data-[state=active]:mt-6 md:flex-nowrap lg:m-0 lg:ml-auto lg:flex lg:w-auto lg:shrink-0 lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
              <div className="flex w-full flex-row items-center justify-end gap-4 sm:flex-row sm:gap-6 sm:space-y-0 md:w-fit">
                {header.buttons &&
                  header.buttons.map((button, idx) => (
                    <Link
                      key={idx}
                      href={button.url || '/'}
                      target={button.target || '_self'}
                      title={button.title ?? ''}
                      className={cn(
                        'focus-visible:ring-ring inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-1 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                        'h-7 px-3 ring-0',
                        button.variant === 'outline'
                          ? 'bg-background border-primary ring-foreground/10 hover:bg-muted/50 dark:ring-foreground/15 dark:hover:bg-muted/50 border border-transparent shadow-sm ring-1 shadow-black/15 duration-200'
                          : 'bg-primary text-primary-foreground hover:bg-primary/90 border-[0.5px] border-white/25 shadow-md ring-1 shadow-black/20 ring-(--ring-color) [--ring-color:color-mix(in_oklab,var(--color-foreground)15%,var(--color-primary))]'
                      )}
                    >
                      {button.icon && (
                        <SmartIcon
                          name={button.icon as string}
                          className="size-4"
                        />
                      )}
                      <span>{button.title}</span>
                    </Link>
                  ))}

                <Link
                  href="/docs"
                  className="text-muted-foreground hover:bg-accent hover:text-foreground inline-flex size-9 items-center justify-center rounded-full transition-colors"
                  title="Help"
                  aria-label="Help & Documentation"
                >
                  <SmartIcon name="HelpCircle" size={20} />
                </Link>
                {header.show_theme ? <ThemeToggler /> : null}
                {header.show_locale ? <LocaleSelector /> : null}
                <div className="flex-1 md:hidden" />
                {header.show_sign ? (
                  <SignUser userNav={header.user_nav} />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
