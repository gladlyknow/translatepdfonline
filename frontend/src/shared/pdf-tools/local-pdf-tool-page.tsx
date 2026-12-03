import type { ReactNode } from 'react';
import { ArrowUpRight, Check, ChevronDown, Languages, ShieldCheck } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

import type { SupportedLocale } from '@/config/pdf-tool-registry';

import type { PdfToolPageContent } from './pdf-tool-content';

const HANDOFF_COPY: Record<
  SupportedLocale,
  { text: string; cta: string }
> = {
  en: {
    text: 'Prepared your pages locally and need multilingual output? Continue in the 10-language PDF Translator.',
    cta: 'Open PDF Translator',
  },
  zh: {
    text: '完成本地拆分、合并或整理后需要翻译外文页面？可将处理后的 PDF 送入多语种 PDF 翻译工作台。',
    cta: '前往 PDF 翻译',
  },
  es: {
    text: '¿Ya preparaste tus páginas localmente y necesitas traducirlas? Continúa en el traductor de PDF en 10 idiomas.',
    cta: 'Abrir traductor PDF',
  },
  fr: {
    text: 'Vos pages sont prêtes et vous devez les traduire ? Poursuivez dans le traducteur PDF en 10 langues.',
    cta: 'Ouvrir le traducteur PDF',
  },
  it: {
    text: 'Hai preparato le pagine localmente e devi tradurle? Continua nel traduttore PDF in 10 lingue.',
    cta: 'Apri traduttore PDF',
  },
  el: {
    text: 'Ετοιμάσατε τις σελίδες σας τοπικά και χρειάζεστε μετάφραση; Συνεχίστε στον μεταφραστή PDF 10 γλωσσών.',
    cta: 'Άνοιγμα μεταφραστή PDF',
  },
  ja: {
    text: 'ローカルで PDF を整理したあとに翻訳が必要ですか？10 言語対応の PDF 翻訳ワークベンチへ進めます。',
    cta: 'PDF 翻訳を開く',
  },
  ko: {
    text: '로컬에서 PDF를 정리한 뒤 번역이 필요하신가요? 10개 언어 PDF 번역 작업대에서 이어서 진행하세요.',
    cta: 'PDF 번역 열기',
  },
  de: {
    text: 'Seiten lokal vorbereitet und eine Übersetzung nötig? Wechseln Sie direkt zum 10-Sprachen-PDF-Übersetzer.',
    cta: 'PDF-Übersetzer öffnen',
  },
  ru: {
    text: 'Подготовили страницы локально и нужен перевод? Перейдите в переводчик PDF на 10 языков.',
    cta: 'Открыть переводчик PDF',
  },
};

export function LocalPdfToolPage({
  locale = 'en',
  content,
  children,
}: {
  locale?: string;
  content: PdfToolPageContent;
  children: ReactNode;
}) {
  const handoff =
    HANDOFF_COPY[locale as SupportedLocale] ?? HANDOFF_COPY.en;

  return (
    <div className="min-h-dvh bg-background">
      {/* Studio Workspace Header & Interactive Tool */}
      <section className="border-b border-border/70 py-10 sm:py-14">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {content.eyebrow}
            </p>
            <h1 className="mt-2.5 text-3xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              {content.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              {content.description}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-5xl">{children}</div>

          {/* Strategic Local-to-Cloud Workflow Handoff Bridge */}
          <div className="mx-auto mt-6 flex max-w-5xl flex-col items-start justify-between gap-3 rounded-xl border border-border/80 bg-muted/40 px-5 py-3.5 text-xs sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Languages className="size-4 shrink-0 text-primary" aria-hidden />
              <span>{handoff.text}</span>
            </div>
            <Link
              href="/ocrtranslator"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              <span>{handoff.cta}</span>
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* 01 - 02 - 03 Editorial Steps */}
      <section className="border-b border-border/70 bg-muted/25 py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {content.stepsTitle}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {content.steps.map((step, index) => (
                <article
                  key={step.title}
                  className="border-t border-border pt-5"
                >
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2.5 text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Boundaries & Privacy Architecture */}
      <section className="border-b border-border/70 py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {content.limitsTitle}
              </h2>
              <ul className="mt-6 space-y-3.5">
                {content.limits.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
                  >
                    <Check
                      className="mt-1 size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="size-5 text-primary" aria-hidden />
                <h2 className="text-base font-semibold text-foreground">
                  {content.detailsTitle}
                </h2>
              </div>
              <div className="mt-4 space-y-3.5 text-sm leading-6 text-muted-foreground">
                {content.details.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Common Scenarios */}
      <section className="border-b border-border/70 bg-muted/25 py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {content.useCasesTitle}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {content.useCases.map((useCase) => (
                <article
                  key={useCase.title}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <h3 className="text-sm font-semibold text-foreground">
                    {useCase.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {useCase.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Native Crawlable FAQ */}
      <section className="border-b border-border/70 py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {content.faqTitle}
            </h2>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {content.faq.map((item, idx) => (
                <details key={item.question} open={idx === 0} className="group py-1">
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
          </div>
        </div>
      </section>

      {/* Related PDF Workflows */}
      <section className="py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {content.relatedTitle}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {content.related.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <ArrowUpRight
                        className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                        aria-hidden
                      />
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
