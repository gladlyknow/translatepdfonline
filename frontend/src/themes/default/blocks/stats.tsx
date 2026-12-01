import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

export function Stats({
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
        'border-b border-border/70 bg-muted/25 py-14 sm:py-20',
        section.className,
        className
      )}
    >
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {section.title}
          </h2>
          {section.description ? (
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {section.description}
            </p>
          ) : null}
        </div>

        <div className="mt-10 grid divide-y divide-border overflow-hidden rounded-xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
          {section.items?.map((item, idx) => (
            <div className="space-y-2 p-8 text-center" key={idx}>
              <h3 className="sr-only">
                {item.title} {item.description}
              </h3>
              <div className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                {item.title}
              </div>
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
