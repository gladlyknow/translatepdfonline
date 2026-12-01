import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { canonicalSiteOrigin, trustEntityLocales } from '@/config/seo-routes';
import { Link } from '@/core/i18n/navigation';
import {
  BreadcrumbJsonLd,
  safeJsonLdStringify,
} from '@/shared/blocks/seo/breadcrumb-json-ld';
import { ORGANIZATION_ID } from '@/shared/blocks/seo/organization-json-ld';
import { getMetadata } from '@/shared/lib/seo';

export const dynamic = 'force-static';

type TrustLocale = (typeof trustEntityLocales)[number];

function isTrustLocale(locale: string): locale is TrustLocale {
  return (trustEntityLocales as readonly string[]).includes(locale);
}

const COPY: Record<
  TrustLocale,
  {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    h1: string;
    lead: string;
    missionTitle: string;
    missionBody: string;
    modelTitle: string;
    models: { title: string; body: string }[];
    principlesTitle: string;
    principles: string[];
    contactTitle: string;
    contactBody: string;
    linksTitle: string;
    links: { href: string; label: string }[];
  }
> = {
  en: {
    metaTitle: 'About TranslatePDFOnline — Workspace Architecture & Editorial Standards',
    metaDescription:
      'Learn how TranslatePDFOnline separates browser-local PDF utilities from cloud OCR translation, how we verify product claims, and how to contact support.',
    eyebrow: 'About TranslatePDFOnline',
    h1: 'A Practical PDF Workspace Built Around Explicit Processing Boundaries',
    lead: 'TranslatePDFOnline combines browser-local PDF utilities with cloud OCR translation, format conversion, and document comparison so users know where files are processed, what changes in the output, and when credits apply.',
    missionTitle: 'What We Build',
    missionBody:
      'Everyday document workflows rarely stop at a single step: a scanned PDF may need to be split, translated across languages, converted into editable Word or Excel, or compared against a revised draft. Rather than promising effortless perfection, every tool on TranslatePDFOnline documents its real limits, upload requirements, and review checkpoints before you start.',
    modelTitle: 'Two Transparent Processing Models',
    models: [
      {
        title: 'Browser-Local PDF Utilities',
        body: 'Merge PDF, Compress PDF, Split PDF, and Organize PDF execute inside your current browser tab. Selected files stay on your device, and no account or credits are required.',
      },
      {
        title: 'Cloud OCR, Translation & Comparison',
        body: 'OCR PDF Translation (10 languages), PDF/Image format converters, Document Comparison, and REST API v1 run on encrypted cloud workers with account isolation, upfront credit visibility, and scheduled ~7-day cleanup.',
      },
    ],
    principlesTitle: 'Product & Documentation Standards',
    principles: [
      'Every public tool page must correspond to a working upload-to-download workflow—never a placeholder.',
      'Layout preservation and OCR accuracy are described as layout-aware and best effort, with explicit notes on handwriting, complex tables, and scans.',
      'Supported language counts (10 languages), file limits, and login requirements are verified against production code.',
      'Payments are processed securely via Creem; full card numbers are never stored on our servers.',
    ],
    contactTitle: 'Contact & Support',
    contactBody:
      'For product questions, billing assistance, or data deletion inquiries, reach our team at hello@translatepdfonline.com. Typical response time is 24–48 hours on business days.',
    linksTitle: 'Explore Key Resources',
    links: [
      { href: '/security', label: 'Security & Data Handling' },
      { href: '/ocrtranslator', label: 'OCR PDF Translator' },
      { href: '/merge-pdf', label: 'Merge PDF (Browser-Local)' },
      { href: '/docs', label: 'Documentation Hub' },
      { href: '/docs/api', label: 'Developer REST API' },
      { href: '/pricing', label: 'Pricing & Credits' },
    ],
  },
  zh: {
    metaTitle: '关于 TranslatePDFOnline — 产品架构与文档真实性标准',
    metaDescription:
      '了解 TranslatePDFOnline 如何区分浏览器本地 PDF 工具与云端 OCR 翻译服务、产品事实核验原则以及客服联系方式。',
    eyebrow: '关于我们',
    h1: '以透明处理边界为核心的在线 PDF 工作区',
    lead: 'TranslatePDFOnline 将浏览器本地 PDF 基础工具与云端 OCR 翻译、格式转换及文档对比整合在同一工作区，并在每个页面明确告知处理位置、计费规则与输出复核边界。',
    missionTitle: '我们在解决什么问题',
    missionBody:
      '真实的 PDF 处理往往是一条连续链路：先拆分或整理页码，再对扫描件做 OCR 翻译、转换为可编辑的 Word/Excel，或与修订稿比对差异。我们不在页面中做出脱离实际能力的绝对承诺，而是把格式上限、登录要求、本地/云端差异与复核要点前置写清。',
    modelTitle: '两套清晰分离的处理模式',
    models: [
      {
        title: '浏览器本地 PDF 工具',
        body: '合并 PDF、压缩 PDF、拆分 PDF 与页面整理完全在当前浏览器标签页中运行，文件不上传至本站服务器，也无需登录账号或消耗积分。',
      },
      {
        title: '云端 OCR、翻译与文档对比',
        body: '10 语言 OCR PDF 翻译、PDF/图片转 Word/Excel/Markdown/文字、合同文档对比及 REST API v1 在加密云端服务运行，按账号隔离并提供清晰的积分说明与约 7 天自动清理机制。',
      },
    ],
    principlesTitle: '产品与内容真实性准则',
    principles: [
      '所有公开工具页均对应真实可用的完整处理闭环，不上线空壳或等待名单页。',
      '版式保留与 OCR 识别均按“尽量还原 + 交付前复核”口径说明，明确提示手写、印章、复杂表格与模糊扫描的局限。',
      '支持语言（10 种）、文件上限与登录要求严格与线上生产代码保持一致。',
      '订阅与积分充值均通过 Creem 安全处理，本站服务器不存储完整银行卡信息。',
    ],
    contactTitle: '联系与支持',
    contactBody:
      '如有产品咨询、账单支持或数据删除需求，请发送邮件至 hello@translatepdfonline.com。工作日通常在 24–48 小时内回复。',
    linksTitle: '常用入口与说明',
    links: [
      { href: '/security', label: '安全与数据处理说明' },
      { href: '/ocrtranslator', label: 'OCR PDF 翻译工作台' },
      { href: '/merge-pdf', label: '合并 PDF（本地处理）' },
      { href: '/docs', label: '使用文档中心' },
      { href: '/pricing', label: '价格与积分说明' },
    ],
  },
};

export function generateStaticParams() {
  return trustEntityLocales.map((locale) => ({ locale }));
}

export async function generateMetadata(input: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await input.params;
  if (!isTrustLocale(locale)) return {};
  const copy = COPY[locale];
  return getMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    canonicalUrl: '/about',
    indexLocales: trustEntityLocales,
    hreflangLocales: trustEntityLocales,
  })(input);
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isTrustLocale(locale)) notFound();
  setRequestLocale(locale);

  const copy = COPY[locale];
  const homeUrl =
    locale === 'en' ? canonicalSiteOrigin : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/about`;

  const aboutPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    mainEntity: { '@id': ORGANIZATION_ID },
  };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: copy.eyebrow, url: pageUrl },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLdStringify(aboutPageJsonLd),
        }}
      />
      <div className="min-h-dvh w-full bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {copy.h1}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            {copy.lead}
          </p>

          <section className="mt-10 rounded-xl border border-border bg-card p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.missionTitle}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-7 sm:text-base">
              {copy.missionBody}
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.modelTitle}
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {copy.models.map((item) => (
                <div
                  key={item.title}
                  className="border-border bg-card rounded-2xl border p-6"
                >
                  <h3 className="text-foreground text-base font-semibold">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-6">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-border bg-card mt-10 rounded-2xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.principlesTitle}
            </h2>
            <ul className="text-muted-foreground mt-4 list-disc space-y-2.5 pl-5 text-sm leading-6 sm:text-base">
              {copy.principles.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>

          <section className="border-border bg-card mt-10 rounded-2xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.contactTitle}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-7 sm:text-base">
              {copy.contactBody}
            </p>
            <div className="mt-4">
              <a
                href="mailto:hello@translatepdfonline.com"
                className="text-primary text-sm font-medium underline underline-offset-4"
              >
                hello@translatepdfonline.com
              </a>
            </div>
          </section>

          <section className="mt-10 border-t pt-8">
            <h2 className="text-foreground text-lg font-semibold">
              {copy.linksTitle}
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {copy.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-border bg-card hover:bg-accent/50 text-foreground rounded-xl border px-4 py-2 text-sm font-medium transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
