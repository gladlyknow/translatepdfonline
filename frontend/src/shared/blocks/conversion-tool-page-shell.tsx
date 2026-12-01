import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import { ExploreMoreLinks, type ExploreLink } from '@/shared/blocks/explore-more-links';
import { ToolSpecsCard, type ConverterToolSpec } from '@/shared/blocks/seo/tool-specs-card';

export type ToolStepItem = {
  step: string;
  title: string;
  desc: string;
  img?: string;
};

export type ToolCardItem = {
  title: string;
  desc: string;
};

export type ToolFaqItem = {
  question: string;
  answer: string;
};

export function ConversionToolHeroHeader({
  eyebrow,
  heroTitle,
  heroText,
  geoDescription,
  features = [],
}: {
  eyebrow?: string;
  heroTitle: string;
  heroText: string;
  geoDescription?: string;
  features?: string[];
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 text-center sm:px-6">
      {eyebrow ? (
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        {heroTitle}
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
        {heroText}
      </p>
      {geoDescription ? (
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground/90">
          {geoDescription}
        </p>
      ) : null}
      {features.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {features.map((f) => (
            <span
              key={f}
              className="inline-flex items-center rounded-md border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              {f}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function ConversionToolPageShell({
  locale,
  children,
  spec,
  introLead,
  howItWorksTitle,
  steps,
  whyHeading,
  whyItems = [],
  useCasesHeading,
  useCaseItems = [],
  faqHeading,
  faqItems = [],
  exploreHeading,
  exploreLinks,
}: {
  locale: string;
  children: ReactNode;
  spec: ConverterToolSpec;
  introLead?: string;
  howItWorksTitle: string;
  steps: ToolStepItem[];
  whyHeading?: string;
  whyItems?: ToolCardItem[];
  useCasesHeading?: string;
  useCaseItems?: ToolCardItem[];
  faqHeading?: string;
  faqItems?: ToolFaqItem[];
  exploreHeading: string;
  exploreLinks: ExploreLink[];
}) {
  const stepColsClass =
    steps.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';

  return (
    <div className="min-h-dvh w-full bg-background pt-10 sm:pt-14">
      <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden pb-10">
        {children}
      </div>

      <ToolSpecsCard locale={locale} spec={spec} />

      {introLead ? (
        <section className="mx-auto mt-10 w-full max-w-5xl px-4 sm:px-6">
          <div className="rounded-xl border border-border bg-muted/25 p-5 sm:p-6">
            <p className="text-sm leading-7 text-muted-foreground sm:text-base">
              {introLead}
            </p>
          </div>
        </section>
      ) : null}

      {/* Editorial 01 / 02 / 03 Steps */}
      <section className="mx-auto mt-12 w-full max-w-5xl px-4 sm:px-6">
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {howItWorksTitle}
        </h2>
        <ol className={`mt-7 grid list-none gap-6 ${stepColsClass}`}>
          {steps.map((s, idx) => (
            <li
              key={s.step || idx}
              className="border-t border-border pt-5"
            >
              {s.img ? (
                <div className="mb-4 overflow-hidden rounded-lg border border-border bg-muted/30">
                  <img
                    src={s.img}
                    alt={s.title}
                    loading="lazy"
                    className="h-36 w-full object-cover"
                  />
                </div>
              ) : null}
              <span className="font-mono text-xs font-medium text-muted-foreground">
                0{idx + 1}
              </span>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {s.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {whyHeading && whyItems.length > 0 ? (
        <section className="mx-auto mt-12 w-full max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {whyHeading}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {whyItems.map((w, i) => (
              <article
                key={i}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {w.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {w.desc}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {useCasesHeading && useCaseItems.length > 0 ? (
        <section className="mx-auto mt-12 w-full max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {useCasesHeading}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {useCaseItems.map((u, i) => (
              <article
                key={i}
                className="rounded-xl border border-border bg-muted/20 p-5"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {u.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {u.desc}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {faqItems.length > 0 ? (
        <section className="mx-auto mt-12 w-full max-w-3xl px-4 pb-10 sm:px-6">
          {faqHeading ? (
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {faqHeading}
            </h2>
          ) : null}
          <div className="mt-6 divide-y divide-border border-y border-border">
            {faqItems.map((item, idx) => (
              <details key={idx} open={idx === 0} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-foreground select-none sm:text-[15px] [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="pb-4 pr-6">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <ExploreMoreLinks heading={exploreHeading} links={exploreLinks} />
    </div>
  );
}
