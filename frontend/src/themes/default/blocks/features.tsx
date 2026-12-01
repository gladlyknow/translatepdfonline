import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

export function Features({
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
        'border-b border-border/70 py-14 sm:py-20',
        section.className,
        className
      )}
    >
      <div className="container">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {section.title}
          </h2>
          {section.description ? (
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {section.description}
            </p>
          ) : null}
        </div>

        <div className="mt-10 grid overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-3">
          {section.items?.map((item, idx) => (
            <div
              className="space-y-2.5 border-b border-border p-6 sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-last-child(-n+3)]:border-b-0"
              key={idx}
            >
              <div className="flex items-center gap-2.5">
                {item.icon ? (
                  <SmartIcon
                    name={item.icon as string}
                    size={18}
                    className="text-primary"
                  />
                ) : null}
                <h3 className="text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
