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
    matrixTitle: string;
    headers: [string, string, string];
    rows: [string, string, string][];
    retentionTitle: string;
    retentionPoints: string[];
    providersTitle: string;
    providersBody: string;
    limitsTitle: string;
    limitsBody: string;
    policyLinks: { href: string; label: string }[];
  }
> = {
  en: {
    metaTitle: 'Security & Data Handling — TranslatePDFOnline',
    metaDescription:
      'How TranslatePDFOnline handles files across browser-local PDF utilities and cloud OCR/translation workflows, including HTTPS transport, account isolation, and ~7-day scheduled deletion.',
    eyebrow: 'Security & Data Handling',
    h1: 'How Your Documents Are Processed, Isolated, and Deleted',
    lead: 'We separate browser-local PDF utilities from account-based cloud OCR and translation workflows so you can verify exactly where a file travels before uploading.',
    matrixTitle: 'Browser-Local vs. Cloud Processing Comparison',
    headers: ['Dimension', 'Browser-Local PDF Tools', 'Cloud OCR, Translation & Compare'],
    rows: [
      ['Tools covered', 'Merge, Compress, Split, Organize PDF', 'OCR Translator, PDF/Image converters, Document Comparison, REST API'],
      ['File upload to server', 'None — processed inside your browser tab', 'Uploaded over HTTPS to Cloudflare R2 via presigned URL'],
      ['Account & sign-in', 'Not required', 'Required before upload and processing'],
      ['Access control', 'Stays strictly on your local device', 'Scoped to the authenticated account; no public share links'],
      ['Retention & deletion', 'Nothing stored on our servers', 'Scheduled automatic deletion after ~7 days; manual deletion supported'],
    ],
    retentionTitle: 'Encryption, Isolation & Deletion Controls',
    retentionPoints: [
      'All network transfers between your browser, API routes, and cloud storage use HTTPS/TLS.',
      'Cloud translation, conversion, and document comparison tasks are isolated by authenticated user ID.',
      'You can remove historical tasks from your account interface, and stored objects in Cloudflare R2 are normally scheduled for deletion after approximately 7 days (subject to our Privacy Policy and legal exceptions).',
      'Payment checkout and subscription billing are handled by Creem; we do not store full payment card numbers on our servers.',
    ],
    providersTitle: 'Infrastructure & Subprocessors',
    providersBody:
      'Cloud workflows rely on Cloudflare (Workers, Queues, R2 object storage), PostgreSQL database hosting, OCR and AI translation APIs for text recognition and translation, and Creem for payment processing. Browser-local PDF tools do not transmit document bytes to these services.',
    limitsTitle: 'Transparency Note',
    limitsBody:
      'We publish factual operational practices rather than claiming unverified third-party certifications. For regulated, classified, or legally sensitive files, review your organization’s internal compliance rules—or use the browser-local utilities when only structural PDF edits are needed.',
    policyLinks: [
      { href: '/privacy-policy', label: 'Privacy Policy' },
      { href: '/terms-of-service', label: 'Terms of Service' },
      { href: '/about', label: 'About TranslatePDFOnline' },
      { href: '/docs', label: 'Documentation Hub' },
    ],
  },
  zh: {
    metaTitle: '安全与数据处理说明 — TranslatePDFOnline',
    metaDescription:
      '详细说明 TranslatePDFOnline 浏览器本地 PDF 工具与云端 OCR/翻译服务的文件流向、HTTPS 加密传输、账号隔离与约 7 天自动清理机制。',
    eyebrow: '安全与数据处理',
    h1: '文件在哪里处理、如何隔离以及何时删除',
    lead: '我们在架构上严格区分浏览器本地 PDF 工具与账号型云端 OCR/翻译服务，让你在上传文件之前就能清楚核实数据边界。',
    matrixTitle: '浏览器本地处理 vs. 云端处理对比',
    headers: ['维度', '浏览器本地 PDF 工具', '云端 OCR、翻译与文档对比'],
    rows: [
      ['涵盖工具', '合并、压缩、拆分、页面整理', 'OCR 翻译、PDF/图片格式转换、合同文档对比、REST API'],
      ['是否上传服务器', '不上传——在当前浏览器标签页内完成', '通过 HTTPS 预签名直传至 Cloudflare R2 存储'],
      ['登录要求', '无需登录账号，不消耗积分', '上传和处理前需登录账号'],
      ['访问隔离', '文件始终留在本地设备', '严格按登录账号 ID 隔离，不生成公开分享链接'],
      ['保留与删除', '本站服务器不留存任何文件', '通常按约 7 天自动计划删除；支持在历史记录中主动删除'],
    ],
    retentionTitle: '传输加密、权限隔离与删除控制',
    retentionPoints: [
      '浏览器、API 路由与云端存储之间全程采用 HTTPS/TLS 加密传输。',
      '云端翻译、格式转换与文档对比任务均按登录账号隔离，仅本人可访问或下载。',
      '可在历史面板随时手动删除任务；Cloudflare R2 对象存储中的上传文件与输出文件通常按约 7 天自动清理（受公开隐私政策与法律例外约束）。',
      '付费与订阅由支付服务商 Creem 处理，本站服务器不存储完整支付卡号。',
    ],
    providersTitle: '基础设施与服务商说明',
    providersBody:
      '云端任务依赖 Cloudflare（Workers、Queues、R2 对象存储）、PostgreSQL 数据库、OCR 与 AI 翻译接口及 Creem 支付服务。浏览器本地 PDF 工具不会向上述云端服务传输文档内容。',
    limitsTitle: '透明边界声明',
    limitsBody:
      '我们如实公开当前运行机制，不宣称未经核验的企业安全认证。如涉及高度敏感、涉密或受行业合规监管的文件，请结合所在机构的安全规范评估，或仅使用不上传文件的浏览器本地工具。',
    policyLinks: [
      { href: '/privacy-policy', label: '隐私政策' },
      { href: '/terms-of-service', label: '服务条款' },
      { href: '/about', label: '关于我们' },
      { href: '/docs', label: '使用文档中心' },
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
    canonicalUrl: '/security',
    indexLocales: trustEntityLocales,
    hreflangLocales: trustEntityLocales,
  })(input);
}

export default async function SecurityPage({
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
  const pageUrl = `${homeUrl}/security`;

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    publisher: { '@id': ORGANIZATION_ID },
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
          __html: safeJsonLdStringify(webPageJsonLd),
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

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-foreground">
              {copy.matrixTitle}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-border bg-muted/50 border-b">
                  <tr>
                    {copy.headers.map((h) => (
                      <th
                        key={h}
                        className="text-foreground px-4 py-3 font-semibold"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {copy.rows.map(([dim, localVal, cloudVal]) => (
                    <tr key={dim}>
                      <td className="text-foreground px-4 py-3 font-medium">
                        {dim}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {localVal}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {cloudVal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border-border bg-card mt-10 rounded-2xl border p-6">
            <h2 className="text-foreground text-xl font-semibold">
              {copy.retentionTitle}
            </h2>
            <ul className="text-muted-foreground mt-4 list-disc space-y-2.5 pl-5 text-sm leading-6 sm:text-base">
              {copy.retentionPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="border-border bg-card rounded-2xl border p-6">
              <h2 className="text-foreground text-lg font-semibold">
                {copy.providersTitle}
              </h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {copy.providersBody}
              </p>
            </div>
            <div className="border-border bg-card rounded-2xl border p-6">
              <h2 className="text-foreground text-lg font-semibold">
                {copy.limitsTitle}
              </h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {copy.limitsBody}
              </p>
            </div>
          </section>

          <section className="mt-10 border-t pt-8">
            <div className="flex flex-wrap gap-3">
              {copy.policyLinks.map((link) => (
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
