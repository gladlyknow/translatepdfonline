import {
  ArrowUpRight,
  Combine,
  Files,
  FileSearch,
  FileSpreadsheet,
  FileText,
  GalleryVerticalEnd,
  Image,
  Languages,
  ScanText,
  Scissors,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import type { Section } from '@/shared/types/blocks/landing';

const icons = {
  Combine,
  Files,
  FileText,
  FileSpreadsheet,
  Image,
  Languages,
  ScanText,
  FileSearch,
  GalleryVerticalEnd,
  Scissors,
};

export function ToolGrid({ section }: { section: Section }) {
  if (section.disabled) return null;
  return (
    <section
      id={section.id}
      className="border-b border-border/70 bg-muted/30 py-14 sm:py-20"
    >
      <div className="container">
        <div className="max-w-2xl">
          {section.label ? (
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {section.label}
            </p>
          ) : null}
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {section.title}
          </h2>
          {section.description ? (
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {section.description}
            </p>
          ) : null}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {section.items?.map((item) => {
            const Icon =
              icons[(item.icon || 'Files') as keyof typeof icons] || Files;
            return (
              <Link
                key={item.title}
                href={item.url || '/'}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-foreground/30"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border/80 bg-muted/50 text-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    {item.tip ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                        <span>{item.tip}</span>
                        <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
