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

import { PdfToWordClient } from './PdfToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pdf-to-word-doc',
  canonicalUrl: '/pdf-to-word-doc',
});

export default async function PdfToWordDocPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-word-doc' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f));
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
    .filter((w) => Boolean(w.title));

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-word-doc`;
  const isZh = locale === 'zh';

  const localCrossLinks =
    locale === 'en' || locale === 'zh'
      ? [
          {
            href: '/split-pdf',
            icon: 'pdf.png',
            label: isZh ? '拆分 PDF（本地）' : 'Split PDF (Local)',
            desc: isZh
              ? '转换前先在浏览器本地拆出所需页码'
              : 'Extract specific page ranges locally before converting',
          },
          {
            href: '/compress-pdf',
            icon: 'pdf.png',
            label: isZh ? '压缩 PDF（本地）' : 'Compress PDF (Local)',
            desc: isZh
              ? '按清晰画质取舍在本地减小 PDF 体积'
              : 'Reduce PDF size locally with explicit quality modes',
          },
        ]
      : [];

  return (
    <ScopedIntlProvider namespaces={['pages.pdf-to-word-doc']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: heroTitle, url: pageUrl },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={heroTitle}
        description={t('metaDescription')}
        applicationCategory="UtilitiesApplication"
        isAccessibleForFree={false}
        url={pageUrl}
      />
      <HomeFaqJsonLd items={faqItems} />

      <ConversionToolPageShell
        locale={locale}
        spec={{
          inputFormats: isZh ? 'PDF（文字版与扫描文档）' : 'PDF (text-based & scanned documents)',
          outputFormats: 'Microsoft Word (.docx)',
          sizeLimit: isZh ? '单文件上限 50 MB（支持指定页码范围）' : 'Up to 50 MB per PDF (page-range selection supported)',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '标准单栏报告 / 合同 PDF',
                  behavior: '重建标题层级、段落与可编辑表格框线',
                  note: '重点检查分页符与条款编号连续性',
                },
                {
                  scenario: '扫描件 PDF（无内嵌文字层）',
                  behavior: '通过 OCR 识别文字并生成可编辑 DOCX 段落',
                  note: '低清晰度或倾斜扫描页需人工核对专有名词',
                },
                {
                  scenario: '多栏排版 / 嵌入式特殊字体',
                  behavior: '按版面结构尽力还原（Best-effort 重建）',
                  note: '导出后建议在 Word 中微调行距与跨栏图表位置',
                },
              ]
            : [
                {
                  scenario: 'Single-column reports & contracts',
                  behavior: 'Reconstructs headings, body paragraphs & editable Word tables',
                  note: 'Verify page breaks and numbered clause continuity',
                },
                {
                  scenario: 'Scanned PDFs (no embedded text)',
                  behavior: 'Applies OCR before generating editable DOCX paragraphs',
                  note: 'Proofread proper nouns and low-contrast stamped regions',
                },
                {
                  scenario: 'Multi-column layouts & custom fonts',
                  behavior: 'Best-effort structural layout reconstruction',
                  note: 'Fine-tune column spacing and floating figures in Word',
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
            href: '/pdf-to-md',
            icon: 'pdf.png',
            label: t('explorePdfToMdLabel') || 'PDF to Markdown',
            desc: t('explorePdfToMdDesc'),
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
            href: '/jpg-to-word',
            icon: 'generalocr.svg',
            label: t('exploreJpgToWordLabel') || 'JPG to Word',
            desc: t('exploreJpgToWordDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('exploreTranslateLabel') || 'PDF Translation',
            desc: t('exploreTranslateDesc'),
          },
          {
            href: '/contract-comparison',
            icon: 'pdf.png',
            label: t('exploreContractCompareLabel') || 'Document Comparison',
            desc: t('exploreContractCompareDesc'),
          },
          ...localCrossLinks,
        ]}
      >
        <PdfToWordClient>
          <ConversionToolHeroHeader
            eyebrow="PDF to DOCX"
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
