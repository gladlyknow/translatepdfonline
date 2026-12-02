import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

export type ExploreLink = {
  href: string;
  icon: string;
  label: string;
  desc: string;
};

export function ExploreMoreLinks({
  heading,
  links,
}: {
  heading: string;
  links: ExploreLink[];
}) {
  const colsClass =
    links.length <= 4
      ? 'lg:grid-cols-4'
      : links.length === 6
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-3';

  return (
    <section className="mx-auto max-w-5xl px-4 pt-10 pb-16 sm:px-6">
      <h2 className="mb-6 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
        {heading}
      </h2>
      <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${colsClass}`}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex h-full flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/30"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-muted/50">
                  <Image
                    src={`/brand/icons/${link.icon}`}
                    alt=""
                    width={18}
                    height={18}
                    className="size-4.5 object-contain"
                  />
                </span>
                <ArrowUpRight
                  className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  aria-hidden
                />
              </div>
              <span className="mt-3 block text-sm font-semibold text-foreground">
                {link.label}
              </span>
              <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                {link.desc}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
