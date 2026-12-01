import { ChevronDown } from 'lucide-react';

import { cn } from '@/shared/lib/utils';
import { Section } from '@/shared/types/blocks/landing';

export function Faq({
  section,
  className,
}: {
  section: Section;
  className?: string;
}) {
  return (
    <section
      id={section.id}
      className={cn('py-16 md:py-20', section.className, className)}
    >
      <div className="container">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {section.title}
            </h2>
            {section.description ? (
              <p className="mt-3 text-base leading-7 text-muted-foreground">
                {section.description}
              </p>
            ) : null}
          </div>

          <div className="divide-y divide-border border-y border-border">
            {section.items?.map((item, idx) => (
              <details key={idx} open={idx === 0} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-foreground select-none [&::-webkit-details-marker]:hidden">
                  <span>{item.question || item.title || ''}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="pb-4 pr-6">
                  <p className="text-sm leading-7 text-muted-foreground">
                    {item.answer || item.description || ''}
                  </p>
                </div>
              </details>
            ))}
          </div>

          {section.tip ? (
            <p
              className="mt-6 text-sm text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: section.tip }}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
