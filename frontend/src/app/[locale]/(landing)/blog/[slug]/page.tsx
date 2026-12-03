import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin, isCanonicalSiteUrl } from '@/config/seo-routes';
import { MarkdownContent } from '@/shared/blocks/common/markdown-content';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import { buildAlternates } from '@/shared/lib/hreflang';
import {
  findLocalBlogPostBySlug,
  isLowQualityTestPost,
  sanitizeAuthorLabel,
  sanitizeCategoryLabel,
} from '@/shared/lib/local-blog-posts';
import { findPost, PostStatus } from '@/shared/models/post';

async function resolveBlogPost(slug: string) {
  let dbPost = null;
  try {
    dbPost = await findPost({ slug, status: PostStatus.PUBLISHED });
  } catch {
    dbPost = null;
  }
  if (dbPost && !isLowQualityTestPost(dbPost)) {
    return dbPost;
  }
  return findLocalBlogPostBySlug(slug);
}

export const revalidate = 3600;

function getPostImage(post: {
  image?: string | null;
  content?: string | null;
}) {
  if (post.image) return post.image;
  return post.content?.match(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/)?.[1];
}

function removeDuplicateMarkdownTitle(content: string) {
  return content.replace(/^\s*#\s+[^\n]+\r?\n+/, '');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (locale !== defaultLocale) {
    notFound();
  }

  const post = await resolveBlogPost(slug as string);
  if (!post) {
    return { title: 'Not Found' };
  }

  const { canonical } = buildAlternates(`/blog/${slug}`, locale);
  const image = getPostImage(post);

  return {
    title: post.title || 'Blog Post',
    description: post.description || undefined,
    openGraph: {
      type: 'article',
      url: canonical,
      title: post.title || 'Blog Post',
      description: post.description || undefined,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title || 'Blog Post',
      description: post.description || undefined,
      images: image ? [image] : undefined,
    },
    alternates: {
      canonical,
      languages: { en: canonical, 'x-default': canonical },
    },
    robots: { index: isCanonicalSiteUrl(envConfigs.app_url), follow: true },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (locale !== defaultLocale) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'pages.blog' });
  const post = await resolveBlogPost(slug as string);

  if (!post) {
    return notFound();
  }

  const rawPostImg = getPostImage(post);
  const resolvedPostImg = rawPostImg
    ? rawPostImg.startsWith('http')
      ? rawPostImg
      : `${canonicalSiteOrigin}${rawPostImg.startsWith('/') ? '' : '/'}${rawPostImg}`
    : `${canonicalSiteOrigin}/preview.png`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: resolvedPostImg,
    inLanguage: 'en',
    datePublished: post.createdAt
      ? new Date(post.createdAt).toISOString()
      : undefined,
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : undefined,
    author: {
      '@id': ORGANIZATION_ID,
    },
    publisher: {
      '@id': ORGANIZATION_ID,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${canonicalSiteOrigin}/blog/${slug}`,
    },
  };

  const breadcrumbs = [
    { name: 'TranslatePDFOnline', url: canonicalSiteOrigin },
    { name: 'Blog', url: `${canonicalSiteOrigin}/blog` },
    {
      name: post.title || 'Blog Post',
      url: `${canonicalSiteOrigin}/blog/${slug}`,
    },
  ];

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <article className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            href="/blog"
            className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>{t('backToBlog')}</span>
          </Link>

          <header className="border-b border-border/80 pb-8">
            {post.categories ? (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {post.categories
                  .split(',')
                  .map((cat: string) => sanitizeCategoryLabel(cat, ''))
                  .filter(Boolean)
                  .map((cat: string) => (
                    <span
                      key={cat}
                      className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                    >
                      {cat}
                    </span>
                  ))}
              </div>
            ) : null}

            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {post.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>
                {t('by')} {sanitizeAuthorLabel(post.authorName)}
              </span>
              {formattedDate ? (
                <span className="tabular-nums">
                  {t('publishedOn')} {formattedDate}
                </span>
              ) : null}
            </div>
          </header>

          {post.image ? (
            <div className="mt-8 overflow-hidden rounded-xl border border-border bg-muted/20">
              <img
                src={post.image}
                alt={post.title || ''}
                className="w-full object-cover"
              />
            </div>
          ) : null}

          {post.content ? (
            <div className="mt-8">
              <div className="prose prose-neutral dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-p:leading-7 prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-foreground prose-pre:border prose-pre:border-border prose-pre:bg-muted max-w-none">
                <MarkdownContent
                  content={removeDuplicateMarkdownTitle(post.content)}
                />
              </div>
            </div>
          ) : null}

          {/* Related Workspace Tools CTA */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-muted/30 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground">
                Ready to process your PDF?
              </h2>
              <p className="text-xs leading-5 text-muted-foreground">
                Translate digital & scanned PDFs across 10 languages or use browser-local utilities.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href="/ocrtranslator"
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <span>Open PDF Translator</span>
                <ArrowUpRight className="size-3.5" />
              </Link>
              <Link
                href="/merge-pdf"
                className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Local PDF Tools
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-border/70 pt-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              <span>{t('backToBlog')}</span>
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
