import { Check, ShieldCheck } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

import { LocalPdfToolClient } from './local-pdf-tool-client';
import type { PdfToolContent, PdfToolKind } from './pdf-tool-content';

export function LocalPdfToolPage({
  kind,
  content,
}: {
  kind: PdfToolKind;
  content: PdfToolContent;
}) {
  return (
    <main className="bg-background min-h-dvh pt-20 lg:pt-24">
      <section className="mx-auto max-w-6xl px-4 pb-12 text-center sm:px-6">
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">
          {content.eyebrow}
        </p>
        <h1 className="text-foreground mx-auto mt-3 max-w-4xl text-3xl font-bold tracking-tight sm:text-5xl">
          {content.title}
        </h1>
        <p className="text-muted-foreground mx-auto mt-5 max-w-3xl text-base leading-7 sm:text-lg">
          {content.description}
        </p>
        <div className="mt-8">
          <LocalPdfToolClient
            kind={kind}
            content={content.tool}
            privacyNote={content.privacyNote}
          />
        </div>
      </section>

      <section className="border-border bg-muted/25 border-y">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-foreground text-center text-2xl font-bold sm:text-3xl">
            {content.stepsTitle}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {content.steps.map((step, index) => (
              <article
                key={step.title}
                className="border-border bg-card rounded-2xl border p-6"
              >
                <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-full text-sm font-bold">
                  {index + 1}
                </span>
                <h3 className="text-foreground mt-4 font-semibold">
                  {step.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-foreground text-2xl font-bold">
            {content.limitsTitle}
          </h2>
          <ul className="mt-6 space-y-4">
            {content.limits.map((item) => (
              <li
                key={item}
                className="text-muted-foreground flex gap-3 text-sm leading-6"
              >
                <Check
                  className="mt-0.5 size-5 shrink-0 text-emerald-600"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-border bg-card rounded-2xl border p-6">
          <ShieldCheck className="text-primary size-8" aria-hidden />
          <h2 className="text-foreground mt-4 text-xl font-bold">
            {content.detailsTitle}
          </h2>
          <div className="text-muted-foreground mt-4 space-y-4 text-sm leading-6">
            {content.details.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="border-border bg-muted/25 border-y">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-foreground text-center text-2xl font-bold">
            {content.useCasesTitle}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {content.useCases.map((useCase) => (
              <article
                key={useCase.title}
                className="border-border bg-background rounded-2xl border p-6"
              >
                <h3 className="text-foreground font-semibold">
                  {useCase.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {useCase.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h2 className="text-foreground text-center text-2xl font-bold">
          {content.faqTitle}
        </h2>
        <div className="mt-8 space-y-4">
          {content.faq.map((item) => (
            <article
              key={item.question}
              className="border-border rounded-2xl border p-5"
            >
              <h3 className="text-foreground font-semibold">{item.question}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="text-foreground text-center text-2xl font-bold">
          {content.relatedTitle}
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {content.related.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="border-border bg-card hover:border-primary/50 rounded-2xl border p-5 transition-colors"
            >
              <h3 className="text-foreground font-semibold">{item.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
