import { LazyImage } from '@/shared/blocks/common';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/shared/components/ui/carousel';
import { resolveImageAlt } from '@/shared/lib/image-alt';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

export function FeaturesStep({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  const useCarousel = Boolean(section.carousel);
  const items = section.items ?? [];
  const stepGridClass =
    items.length > 4
      ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
      : items.length === 3
        ? 'md:grid-cols-3'
        : 'sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section
      id={section.id}
      className={cn(
        'border-b border-border/70 py-14 sm:py-20',
        section.className,
        className
      )}
    >
      <div className="container">
        <div className="max-w-2xl">
          {section.label ? (
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {section.label}
            </p>
          ) : null}
          <h2
            className={cn(
              'text-2xl font-semibold tracking-tight text-foreground sm:text-3xl',
              section.label ? 'mt-2' : ''
            )}
          >
            {section.title}
          </h2>
          {section.description ? (
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {section.description}
            </p>
          ) : null}
        </div>

        {useCarousel ? (
          <div className="relative mx-auto mt-10 max-w-5xl px-10 md:px-14">
            <Carousel opts={{ loop: true, align: 'start' }} className="w-full">
              <CarouselContent>
                {items.map((item, idx) => (
                  <CarouselItem key={idx}>
                    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          0{idx + 1}
                        </span>
                        <h3 className="text-base font-semibold text-foreground">
                          {item.title}
                        </h3>
                      </div>
                      {item.image?.src ? (
                        <div className="flex min-h-[120px] items-center justify-center rounded-lg border border-border/60 bg-muted/40 p-3">
                          <LazyImage
                            src={item.image.src}
                            alt={resolveImageAlt(
                              item.image.alt,
                              item.title || 'Step'
                            )}
                            width={item.image.width ?? 960}
                            height={item.image.height ?? 600}
                            className="max-h-[min(48vh,420px)] w-auto max-w-full object-contain"
                          />
                        </div>
                      ) : null}
                      <p className="text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-0 md:left-1" />
              <CarouselNext className="right-0 md:right-1" />
            </Carousel>
          </div>
        ) : null}

        {!useCarousel ? (
          <div className={cn('mt-10 grid gap-6', stepGridClass)}>
            {items.map((item, idx) => (
              <div
                className="border-t border-border pt-5"
                key={idx}
              >
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  0{idx + 1}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
