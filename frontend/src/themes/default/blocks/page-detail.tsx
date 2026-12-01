import { CalendarIcon } from 'lucide-react';

import { MarkdownPreview } from '@/shared/blocks/common/markdown-preview';

type PostType = {
  id: string;
  title: string;
  description?: string;
  created_at?: string;
  body?: React.ReactNode;
  content?: string;
};

export async function PageDetail({ post }: { post: PostType }) {
  return (
    <section id={post.id} className="py-12 md:py-16">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <header className="border-b border-border/80 pb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {post.title}
          </h1>
          {post.description ? (
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {post.description}
            </p>
          ) : null}
          {post.created_at ? (
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarIcon className="size-3.5" />
              <span>{post.created_at}</span>
            </div>
          ) : null}
        </header>

        <div className="pt-8">
          {post.body ? (
            <div className="docs space-y-4 text-[15px] leading-7 text-foreground">
              {post.body}
            </div>
          ) : post.content ? (
            <div className="space-y-4 text-[15px] leading-7 text-muted-foreground">
              <MarkdownPreview content={post.content} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
