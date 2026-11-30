'use client';

import { Fragment, useEffect, useRef, useState } from 'react';

// HelpCircle/Menu/X → SmartIcon 懒加载，减少首屏同步 lucide-react chunk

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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/components/ui/accordion';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger as RawNavigationMenuTrigger,
} from '@/shared/components/ui/navigation-menu';
import { useTranslateHistoryDrawerOptional } from '@/shared/contexts/translate-history-drawer';
import { useMedia } from '@/shared/hooks/use-media';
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
    return <SmartIcon name={item.icon as string} className={className} />;
  }
  return null;
}

// For Next.js hydration mismatch warning, conditionally render NavigationMenuTrigger only after mount to avoid inconsistency between server/client render
function NavigationMenuTrigger(
  props: React.ComponentProps<typeof RawNavigationMenuTrigger>
) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  // Only render after client has mounted, to avoid SSR/client render id mismatch
  if (!mounted) return null;
  return <RawNavigationMenuTrigger {...props} />;
}

export function Header({ header }: { header: HeaderType }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const isScrolledRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);
  const isLarge = useMedia('(min-width: 64rem)');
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
    // Listen to scroll event to enable header styles on scroll
    const handleScroll = () => {
      // Coalesce high-frequency scroll events & only update state when value changes.
      if (scrollRafRef.current != null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        const next = window.scrollY > 50;
        if (next === isScrolledRef.current) return;
        isScrolledRef.current = next;
        setIsScrolled(next);
      });
    };

    // Initialize once on mount.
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

  // Navigation menu for large screens
  const NavMenu = () => {
    return (
      <NavigationMenu
        viewport={false}
        className="**:data-[slot=navigation-menu-content]:top-10 max-lg:hidden"
      >
        <NavigationMenuList className="flex-nowrap gap-2">
          {navItems.map((item, idx) => {
            if (!item.children || item.children.length === 0) {
              return (
                <NavigationMenuLink key={idx} asChild>
                  <Link
                    href={item.url || ''}
                    target={item.target || '_self'}
                    title={item.title ?? ''}
                    onClick={(event) => handleNavItemClick(event, item)}
                    className={`text-foreground hover:bg-muted/30 hover:text-foreground flex flex-row items-center gap-2 px-4 py-1.5 text-sm whitespace-nowrap ${
                      item.is_active || pathname.endsWith(item.url as string)
                        ? 'bg-muted/40 text-muted-foreground'
                        : ''
                    }`}
                  >
                    <NavItemIcon item={item} />
                    {item.title}
                  </Link>
                </NavigationMenuLink>
              );
            }

            return (
              <NavigationMenuItem key={idx}>
                <NavigationMenuTrigger className="text-foreground flex flex-row items-center gap-2 text-sm whitespace-nowrap">
                  <NavItemIcon item={item} className="h-4 w-4" />
                  {item.title}
                </NavigationMenuTrigger>
                <NavigationMenuContent
                  className={cn(
                    'min-w-2xs origin-top p-0.5',
                    item.id === 'tools-menu' && 'min-w-[40rem]'
                  )}
                >
                  <div className="border-foreground/5 bg-card ring-foreground/5 rounded-[calc(var(--radius)-2px)] border border-transparent p-2 shadow ring-1">
                    <ul
                      className={cn(
                        'mt-1 space-y-2',
                        item.id === 'tools-menu' &&
                          'grid grid-cols-2 space-y-0 gap-x-3 gap-y-1'
                      )}
                    >
                      {item.children?.map((subItem: NavItem, index: number) => {
                        const showGroup =
                          subItem.group &&
                          subItem.group !== item.children?.[index - 1]?.group;
                        return (
                          <Fragment key={subItem.id || index}>
                            {showGroup ? (
                              <li className="text-muted-foreground col-span-2 px-2 pt-2 text-xs font-semibold tracking-wide uppercase first:pt-0">
                                {subItem.group}
                              </li>
                            ) : null}
                            <ListItem
                              href={subItem.url || ''}
                              target={subItem.target || '_self'}
                              title={subItem.title || ''}
                              description={subItem.description || ''}
                            >
                              <NavItemIcon item={subItem} />
                            </ListItem>
                          </Fragment>
                        );
                      })}
                    </ul>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>
    );
  };

  // Mobile menu using Accordion, shown on small screens
  const MobileMenu = ({ closeMenu }: { closeMenu: () => void }) => {
    return (
      <nav
        role="navigation"
        className="w-full [--color-border:--alpha(var(--color-foreground)/5%)] [--color-muted:--alpha(var(--color-foreground)/5%)]"
      >
        <Accordion
          type="single"
          collapsible
          className="-mx-4 mt-0.5 space-y-0.5 **:hover:no-underline"
        >
          {navItems.map((item, idx) => {
            return (
              <AccordionItem
                key={idx}
                value={item.title || ''}
                className="group relative border-b-0 before:pointer-events-none before:absolute before:inset-x-4 before:bottom-0 before:border-b"
              >
                {item.children && item.children.length > 0 ? (
                  <>
                    <AccordionTrigger className="data-[state=open]:bg-muted flex items-center justify-between px-4 py-3 text-lg **:!font-normal">
                      {item.title}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5">
                      <ul>
                        {item.children?.map((subItem: NavItem, iidx) => {
                          const showGroup =
                            subItem.group &&
                            subItem.group !== item.children?.[iidx - 1]?.group;
                          return (
                            <Fragment key={subItem.id || iidx}>
                              {showGroup ? (
                                <li className="text-muted-foreground px-4 pt-4 pb-1 text-xs font-semibold tracking-wide uppercase first:pt-0">
                                  {subItem.group}
                                </li>
                              ) : null}
                              <li>
                                <Link
                                  href={subItem.url || ''}
                                  onClick={closeMenu}
                                  onClickCapture={(event) =>
                                    handleNavItemClick(
                                      event,
                                      subItem,
                                      closeMenu
                                    )
                                  }
                                  title={subItem.title ?? ''}
                                  className="grid grid-cols-[auto_1fr] items-center gap-2.5 px-4 py-2"
                                >
                                  <div
                                    aria-hidden
                                    className="flex items-center justify-center *:size-4"
                                  >
                                    <NavItemIcon item={subItem} />
                                  </div>
                                  <div className="text-base">
                                    {subItem.title}
                                  </div>
                                </Link>
                              </li>
                            </Fragment>
                          );
                        })}
                      </ul>
                    </AccordionContent>
                  </>
                ) : (
                  <Link
                    href={item.url || ''}
                    onClick={(event) => {
                      handleNavItemClick(event, item, closeMenu);
                      if (!event.defaultPrevented) {
                        closeMenu();
                      }
                    }}
                    title={item.title ?? ''}
                    className="data-[state=open]:bg-muted grid grid-cols-[auto_1fr] items-center gap-2.5 px-4 py-3 text-lg **:!font-normal"
                  >
                    <div
                      aria-hidden
                      className="flex size-9 items-center justify-center *:size-4"
                    >
                      <NavItemIcon item={item} />
                    </div>
                    <span className="text-base">{item.title}</span>
                  </Link>
                )}
              </AccordionItem>
            );
          })}
        </Accordion>
      </nav>
    );
  };

  // List item for submenus in NavigationMenu
  function ListItem({
    title,
    description,
    children,
    href,
    target,
    ...props
  }: React.ComponentPropsWithoutRef<'li'> & {
    href: string;
    title: string;
    description?: string;
    target?: string;
  }) {
    return (
      <li {...props}>
        <NavigationMenuLink asChild>
          <Link
            href={href}
            target={target || '_self'}
            title={title}
            className="grid grid-cols-[auto_1fr] gap-3.5"
          >
            <div className="bg-background ring-foreground/10 relative flex size-9 items-center justify-center rounded border border-transparent shadow-sm ring-1">
              {children}
            </div>
            <div className="space-y-0.5">
              <div className="text-foreground text-sm font-medium">{title}</div>
              <p className="text-muted-foreground line-clamp-1 text-xs">
                {description}
              </p>
            </div>
          </Link>
        </NavigationMenuLink>
      </li>
    );
  }

  return (
    <>
      <header
        data-state={isMobileMenuOpen ? 'active' : 'inactive'}
        {...(headerSolid && { 'data-scrolled': true })}
        className="has-data-[state=open]:bg-background fixed inset-x-0 top-0 z-50 has-data-[state=open]:h-screen"
      >
        <div
          className={cn(
            'absolute inset-x-0 top-0 z-50 h-18 border-transparent ring-1 ring-transparent transition-all duration-300',
            'in-data-scrolled:border-foreground/5 in-data-scrolled:bg-background in-data-scrolled:border-b',
            'has-data-[state=open]:ring-foreground/5 has-data-[state=open]:bg-card has-data-[state=open]:h-[calc(var(--navigation-menu-viewport-height)+3.4rem)] has-data-[state=open]:border-b has-data-[state=open]:shadow-lg has-data-[state=open]:shadow-black/10',
            'max-lg:in-data-[state=active]:bg-background max-lg:h-14 max-lg:overflow-hidden max-lg:border-b max-lg:in-data-[state=active]:h-screen'
          )}
        >
          <div className="container">
            <div className="relative flex flex-wrap items-center justify-between lg:flex-nowrap lg:py-5">
              <div className="flex justify-between gap-8 max-lg:h-14 max-lg:w-full max-lg:border-b">
                {/* Brand Logo */}
                {header.brand && <BrandLogo brand={header.brand} />}

                {/* Desktop Navigation Menu */}
                {isLarge && <NavMenu />}
                {/* Hamburger menu button for mobile navigation */}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label={
                    isMobileMenuOpen == true ? 'Close Menu' : 'Open Menu'
                  }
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

              {/* Show mobile menu if needed */}
              {!isLarge && isMobileMenuOpen && (
                <MobileMenu closeMenu={() => setIsMobileMenuOpen(false)} />
              )}

              {/* Header right section: theme toggler, locale selector, sign, buttons */}
              <div className="mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 in-data-[state=active]:flex max-lg:in-data-[state=active]:mt-6 md:flex-nowrap lg:m-0 lg:ml-auto lg:flex lg:w-auto lg:shrink-0 lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
                <div className="flex w-full flex-row items-center justify-end gap-4 sm:flex-row sm:gap-6 sm:space-y-0 md:w-fit">
                  {header.buttons &&
                    header.buttons.map((button, idx) => (
                      <Link
                        key={idx}
                        href={button.url || ''}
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
                  <div className="flex-1 md:hidden"></div>
                  {header.show_sign ? (
                    <SignUser userNav={header.user_nav} />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
