import {
  ArrowRight,
  Combine,
  Files,
  FileSearch,
  GalleryVerticalEnd,
  Languages,
  ScanText,
  Scissors,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import type { Section } from '@/shared/types/blocks/landing';

const icons = {
  Combine,
  Files,
  Languages,
  ScanText,
  FileSearch,
  GalleryVerticalEnd,
  Scissors,
};

export function ToolGrid({ section }: { section: Section }) {
  if (section.disabled) return null;
  return (
    <section id={section.id} className="bg-muted/30 border-y py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          {section.label ? (
            <p className="text-primary text-sm font-semibold tracking-wide uppercase">
              {section.label}
            </p>
          ) : null}
          <h2 className="text-foreground mt-2 text-2xl font-bold sm:text-4xl">
            {section.title}
          </h2>
          {section.description ? (
            <p className="text-muted-foreground mt-4 leading-7">
              {section.description}
            </p>
          ) : null}
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {section.items?.map((item) => {
            const Icon =
              icons[(item.icon || 'Files') as keyof typeof icons] || Files;
            return (
              <Link
                key={item.title}
                href={item.url || '/'}
                className="border-border bg-card hover:border-primary/50 group rounded-2xl border p-6 transition-colors"
              >
                <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </div>
                <h3 className="text-foreground mt-5 text-lg font-semibold">
                  {item.title}
                </h3>
                <p className="text-muted-foreground mt-2 min-h-12 text-sm leading-6">
                  {item.description}
                </p>
                <span className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                  {item.tip || ''}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
