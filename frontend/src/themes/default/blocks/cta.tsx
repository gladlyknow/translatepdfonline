import {
  TRANSLATE_PRIMARY_CTA_CLASSNAME,
  TRANSLATE_SECONDARY_OUTLINE_CTA_CLASSNAME,
} from '@/config/translate-ui';
import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

export function Cta({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  return (
    <section
      id={section.id}
      className={cn(
        'border-t border-border/70 bg-muted/30 py-14 md:py-20',
        section.className,
        className
      )}
    >
      <div className="container">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-6 rounded-xl border border-border bg-card p-8 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
              {section.title}
            </h2>
            {section.description ? (
              <p
                className="text-sm leading-6 text-muted-foreground sm:text-base"
                dangerouslySetInnerHTML={{ __html: section.description }}
              />
            ) : null}
          </div>

          {section.buttons && section.buttons.length > 0 ? (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {section.buttons.map((button, idx) => {
                const href = button.url || '/';
                const v = button.variant || 'default';
                const isOutline = v === 'outline';
                return (
                  <Button
                    asChild
                    size="default"
                    variant={isOutline ? 'outline' : 'default'}
                    className={cn(
                      'h-10 rounded-lg px-4 text-sm font-medium',
                      isOutline
                        ? TRANSLATE_SECONDARY_OUTLINE_CTA_CLASSNAME
                        : TRANSLATE_PRIMARY_CTA_CLASSNAME
                    )}
                    key={idx}
                  >
                    <Link
                      href={href}
                      target={button.target || '_self'}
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
        </div>
      </div>
    </section>
  );
}
