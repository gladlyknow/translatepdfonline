import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';

import { defaultLocale } from '@/config/locale';
import { getMetadata } from '@/shared/lib/seo';
import { getPosts, getPostsCount, PostStatus, PostType } from '@/shared/models/post';

export const revalidate = 3600;

export const generateMetadata = getMetadata({
  metadataKey: 'pages.blog',
  canonicalUrl: '/blog',
  indexLocales: [defaultLocale],
});

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.blog' });

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const limit = 12;

  const [posts, total] = await Promise.all([
    getPosts({ type: PostType.ARTICLE, status: PostStatus.PUBLISHED, page, limit }),
    getPostsCount({ type: PostType.ARTICLE, status: PostStatus.PUBLISHED }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');

  return (
    <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
      <div className="container">
        <section className="mx-auto max-w-5xl border-b border-border/70 pb-10">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Editorial & Guides
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            {heroText}
          </p>
        </section>

        <section className="mx-auto mt-10 w-full max-w-5xl">
          {posts.length === 0 ? (
            <div className="rounded-xl border border-border bg-muted/20 py-16 text-center">
              <p className="text-sm text-muted-foreground">{t('noPosts')}</p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
                  >
                    <div>
                      {post.image ? (
                        <div className="aspect-video w-full overflow-hidden border-b border-border bg-muted/30">
                          <img
                            src={post.image}
                            alt={post.title || ''}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="truncate font-medium">
                            {post.categories
                              ? post.categories
                                  .split(',')
                                  .filter(Boolean)[0]
                                  ?.trim()
                              : 'PDF Guide'}
                          </span>
                          {post.createdAt ? (
                            <time className="shrink-0 tabular-nums">
                              {new Date(post.createdAt).toLocaleDateString(
                                locale,
                                {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                }
                              )}
                            </time>
                          ) : null}
                        </div>

                        <h2 className="mt-2.5 line-clamp-2 text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
                          {post.title}
                        </h2>

                        {post.description ? (
                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                            {post.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/60 px-5 py-3 text-xs text-muted-foreground">
                      <span>{post.authorName || 'TranslatePDFOnline'}</span>
                      <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="mt-10 flex items-center justify-center gap-3">
                  {page > 1 ? (
                    <Link
                      href={`/blog?page=${page - 1}`}
                      className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      ← {t('previousPage')}
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-border/60 px-3.5 py-2 text-xs text-muted-foreground/50">
                      ← {t('previousPage')}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {page} / {totalPages}
                  </span>
                  {page < totalPages ? (
                    <Link
                      href={`/blog?page=${page + 1}`}
                      className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      {t('nextPage')} →
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-border/60 px-3.5 py-2 text-xs text-muted-foreground/50">
                      {t('nextPage')} →
                    </span>
                  )}
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
