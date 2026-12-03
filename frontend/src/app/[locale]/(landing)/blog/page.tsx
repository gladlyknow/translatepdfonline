import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin, isCanonicalSiteUrl } from '@/config/seo-routes';
import { Link } from '@/core/i18n/navigation';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import {
  isLowQualityTestPost,
  LOCAL_BLOG_POSTS,
  sanitizeAuthorLabel,
  sanitizeCategoryLabel,
} from '@/shared/lib/local-blog-posts';
import { toOpenGraphLocale } from '@/shared/lib/seo';
import { getPosts, PostStatus, PostType } from '@/shared/models/post';

export const revalidate = 3600;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { page: pageParam } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.blog' });
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const canonical = page > 1 ? `${base}/blog?page=${page}` : `${base}/blog`;
  const title =
    page > 1 ? `${t('metaTitle')} — Page ${page}` : t('metaTitle');
  const description = t('metaDescription');
  const isDefault = locale === defaultLocale;
  const shouldIndex = isDefault && isCanonicalSiteUrl(envConfigs.app_url);
  const previewImage = envConfigs.app_preview_image.startsWith('http')
    ? envConfigs.app_preview_image
    : `${base}${envConfigs.app_preview_image}`;

  return {
    title,
    description,
    ...(isDefault
      ? {
          alternates: {
            canonical,
            languages: { en: canonical, 'x-default': canonical },
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      locale: toOpenGraphLocale(locale),
      url: canonical,
      title,
      description,
      siteName: envConfigs.app_name || 'TranslatePDFOnline',
      images: [{ url: previewImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [previewImage],
      site: '@translatep73025',
    },
    robots: { index: shouldIndex, follow: true },
  };
}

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

  let dbPosts: Awaited<ReturnType<typeof getPosts>> = [];
  try {
    dbPosts = await getPosts({
      type: PostType.ARTICLE,
      status: PostStatus.PUBLISHED,
      page: 1,
      limit: 200,
    });
  } catch {
    dbPosts = [];
  }

  const validDbPosts = dbPosts.filter((p) => !isLowQualityTestPost(p));
  const seenSlugs = new Set(validDbPosts.map((p) => p.slug));
  const mergedPosts = [
    ...validDbPosts,
    ...LOCAL_BLOG_POSTS.filter((lp) => !seenSlugs.has(lp.slug)),
  ].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );

  const total = mergedPosts.length;
  const posts = mergedPosts.slice((page - 1) * limit, page * limit);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const eyebrow = t.has('eyebrow') ? t('eyebrow') : 'Guides & Updates';
  const defaultCategory = t.has('defaultCategory')
    ? t('defaultCategory')
    : 'PDF Guide';

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: heroTitle,
    description: heroText,
    url: page > 1 ? `${canonicalSiteOrigin}/blog?page=${page}` : `${canonicalSiteOrigin}/blog`,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: `${canonicalSiteOrigin}/` },
          { name: heroTitle, url: `${canonicalSiteOrigin}/blog` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLdStringify(collectionJsonLd),
        }}
      />
      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <div className="container">
          <section className="mx-auto max-w-5xl border-b border-border/70 pb-10">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {eyebrow}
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
                            {sanitizeCategoryLabel(
                              post.categories,
                              defaultCategory
                            )}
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
                      <span>{sanitizeAuthorLabel(post.authorName)}</span>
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
    </>
  );
}
