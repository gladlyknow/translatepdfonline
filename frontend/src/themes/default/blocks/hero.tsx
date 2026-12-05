import Image from 'next/image';

import {
  TRANSLATE_PRIMARY_CTA_CLASSNAME,
  TRANSLATE_SECONDARY_OUTLINE_CTA_CLASSNAME,
} from '@/config/translate-ui';
import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

function responsiveSrcset(src: string): string | undefined {
  if (!src || src.startsWith('http')) return undefined;
  const m = src.match(/^(.*?)(\.\w+)$/);
  if (!m) return undefined;
  return `${m[1]}-672${m[2]} 672w, ${src} 1000w, ${m[1]}-1344${m[2]} 1344w`;
}

function responsiveSmallSrc(src: string): string {
  if (!src || src.startsWith('http')) return src;
  const m = src.match(/^(.*?)(\.\w+)$/);
  if (!m) return src;
  return `${m[1]}-672${m[2]}`;
}

export function Hero({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  const isTranslateWorkspace = section.variant === 'translateDark';
  const heroImageAltFallback =
    section.title?.replace(/<[^>]*>/g, '').trim() ||
    'TranslatePDFOnline workspace preview';

  const previewSrc = section.image_invert?.src || section.image?.src || '';
  const previewAlt =
    section.image_invert?.alt || section.image?.alt || heroImageAltFallback;
  const previewWidth =
    section.image_invert?.width || section.image?.width || 1000;
  const previewHeight =
    section.image_invert?.height || section.image?.height || 610;

  return (
    <section
      id={section.id}
      className={cn(
        'relative border-b border-border/70 bg-background py-14 sm:py-20 lg:py-24',
        className
      )}
    >
      <div className="container">
        <div className="mx-auto max-w-4xl text-center">
          {section.announcement?.title ? (
            <Link
              href={section.announcement.url || '/ocrtranslator'}
              target={section.announcement.target || '_self'}
              title={section.announcement.title}
              className="mb-6 inline-flex items-center gap-2 rounded-md border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              <span>{section.announcement.title}</span>
              <SmartIcon name="ArrowRight" size={12} />
            </Link>
          ) : null}

          <h1 className="text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance [word-break:auto-phrase] text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.14]">
            {section.title}
          </h1>

          {section.description ? (
            <p
              className="mx-auto mt-5 max-w-2xl text-base leading-7 text-balance text-muted-foreground sm:text-lg"
              dangerouslySetInnerHTML={{ __html: section.description }}
            />
          ) : null}

          {section.buttons && section.buttons.length > 0 ? (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {section.buttons.map((button, idx) => {
                const v = button.variant || 'default';
                const isPrimary = v === 'dark' || v === 'default';
                return (
                  <Button
                    asChild
                    size="lg"
                    variant={isPrimary ? 'default' : 'outline'}
                    className={cn(
                      'h-11 rounded-lg px-5 text-sm font-medium',
                      isPrimary
                        ? TRANSLATE_PRIMARY_CTA_CLASSNAME
                        : TRANSLATE_SECONDARY_OUTLINE_CTA_CLASSNAME
                    )}
                    key={idx}
                  >
                    <Link
                      href={button.url ?? '/'}
                      target={button.target ?? '_self'}
                      title={button.title ?? ''}
                    >
                      {button.icon ? (
                        <SmartIcon
                          name={button.icon as string}
                          className="size-4"
                        />
                      ) : null}
                      <span>{button.title}</span>
                    </Link>
                  </Button>
                );
              })}
            </div>
          ) : null}

          {section.tip ? (
            <p
              className="mt-4 text-xs text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: section.tip }}
            />
          ) : null}
        </div>

        {previewSrc ? (
          <div className="mx-auto mt-12 max-w-5xl sm:mt-14">
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <div
                aria-hidden
                className="flex h-9 items-center justify-between border-b border-border/80 bg-muted/50 px-4"
              >
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  translatepdfonline.com
                </span>
                <span className="w-10" />
              </div>

              {isTranslateWorkspace ? (
                <div
                  className="w-full bg-background"
                  style={{ aspectRatio: `${previewWidth} / ${previewHeight}` }}
                >
                  <img
                    className="block h-full w-full object-cover bg-background"
                    src={responsiveSmallSrc(previewSrc)}
                    srcSet={responsiveSrcset(previewSrc)}
                    sizes="(max-width: 768px) calc(100vw - 32px), 1000px"
                    width={previewWidth}
                    height={previewHeight}
                    alt={previewAlt}
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
              ) : (
                <div
                  className="w-full bg-background"
                  style={{ aspectRatio: `${previewWidth} / ${previewHeight}` }}
                >
                  <Image
                    className="block h-full w-full object-cover bg-background"
                    src={previewSrc}
                    alt={previewAlt}
                    width={previewWidth}
                    height={previewHeight}
                    sizes="(max-width: 768px) calc(100vw - 32px), 1000px"
                    loading="eager"
                    fetchPriority="high"
                    unoptimized={previewSrc.startsWith('http')}
                  />
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
