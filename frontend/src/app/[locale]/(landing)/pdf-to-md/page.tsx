import { getTranslations, setRequestLocale } from 'next-intl/server';

import { defaultLocale, locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import {
  ConversionToolHeroHeader,
  ConversionToolPageShell,
} from '@/shared/blocks/conversion-tool-page-shell';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { getMetadata } from '@/shared/lib/seo';

import { PdfToWordClient } from '../pdf-to-word-doc/PdfToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pdf-to-md',
  canonicalUrl: '/pdf-to-md',
});

export default async function PdfToMdPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-md' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f) && !f.startsWith('seoFeature'));
  const howItWorksTitle = t('howItWorks');
  const exploreHeading = t('exploreMoreHeading');

  const faqItems = [1, 2, 3, 4, 5]
    .map((n) => {
      const q = t(`seoFaq.q${n}` as any);
      const a = t(`seoFaq.a${n}` as any);
      return q && a ? { question: q, answer: a } : null;
    })
    .filter(Boolean) as { question: string; answer: string }[];

  const whyItems = [1, 2, 3]
    .map((n) => ({
      title: t(`why${n}Title` as any),
      desc: t(`why${n}Desc` as any),
    }))
    .filter((w) => Boolean(w.title) && !w.title.startsWith('why'));

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-md`;
  const isZh = locale === 'zh';

  const localCrossLinks =
    locale === 'en' || locale === 'zh'
      ? [
          {
            href: '/split-pdf',
            icon: 'pdf.png',
            label: isZh ? '拆分 PDF（本地）' : 'Split PDF (Local)',
            desc: isZh
              ? '按章节在本地拆分大型手册后再转 Markdown'
              : 'Split large manuals by chapter locally before Markdown export',
          },
        ]
      : [];

  return (
    <ScopedIntlProvider namespaces={['pages.pdf-to-md']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: heroTitle, url: pageUrl },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={heroTitle}
        description={t('metaDescription')}
        applicationCategory="DeveloperApplication"
        isAccessibleForFree={false}
        url={pageUrl}
      />
      <HomeFaqJsonLd items={faqItems} />

      <ConversionToolPageShell
        locale={locale}
        spec={{
          inputFormats: isZh ? '技术文档、论文与扫描版 PDF' : 'Technical docs, research papers & scanned PDFs',
          outputFormats: 'Markdown (.md)',
          sizeLimit: isZh ? '单文件上限 50 MB（支持页码范围）' : 'Up to 50 MB per upload (page-range supported)',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '技术手册 / API 规范文档',
                  behavior: '映射 `# / ##` 标题层级、列表项与代码段落',
                  note: '适合直接导入 Obsidian、Notion、Git 仓库或 RAG 知识库',
                },
                {
                  scenario: '学术论文（双栏 + 表格）',
                  behavior: '重排双栏阅读顺序并转换 Markdown 管道表格',
                  note: '复杂行内数学符号与角标建议导出后检查语法',
                },
              ]
            : [
                {
                  scenario: 'Technical manuals & documentation',
                  behavior: 'Maps `# / ##` headings, bullet lists, and code blocks',
                  note: 'Ready for Git repos, Obsidian, Notion, or RAG chunking pipelines',
                },
                {
                  scenario: 'Two-column papers & tables',
                  behavior: 'Reflows reading order and formats Markdown pipe tables',
                  note: 'Review complex mathematical notation and nested footnotes',
                },
              ],
        }}
        howItWorksTitle={howItWorksTitle}
        steps={[
          { step: '1', title: t('howStep1Title'), desc: t('howStep1Desc') },
          { step: '2', title: t('howStep2Title'), desc: t('howStep2Desc') },
          { step: '3', title: t('howStep3Title'), desc: t('howStep3Desc') },
        ]}
        whyHeading={t('whyHeading')}
        whyItems={whyItems}
        faqHeading={t('faqHeading')}
        faqItems={faqItems}
        exploreHeading={exploreHeading}
        exploreLinks={[
          {
            href: '/pdf-to-word-doc',
            icon: 'pdf.png',
            label: t('explorePdfToWordDocLabel') || 'PDF to Word',
            desc: t('explorePdfToWordDocDesc'),
          },
          {
            href: '/pdf-to-text',
            icon: 'pdf.png',
            label: t('explorePdfToTextLabel') || 'PDF to Text',
            desc: t('explorePdfToTextDesc'),
          },
          {
            href: '/pdf-to-excel',
            icon: 'pdf.png',
            label: t('explorePdfToExcelLabel') || 'PDF to Excel',
            desc: t('explorePdfToExcelDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('exploreTranslateLabel') || 'PDF Translation',
            desc: t('exploreTranslateDesc'),
          },
          {
            href: '/docs/api',
            icon: 'pdf.png',
            label: 'REST API v1',
            desc: isZh ? '通过 API 自动化处理 PDF 文档' : 'Automate PDF translation and OCR via REST API',
          },
          ...localCrossLinks,
        ]}
      >
        <PdfToWordClient namespace="pages.pdf-to-md" targetFormat="md">
          <ConversionToolHeroHeader
            eyebrow="PDF to Markdown"
            heroTitle={heroTitle}
            heroText={heroText}
            geoDescription={geoDescription}
            features={features}
          />
        </PdfToWordClient>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
