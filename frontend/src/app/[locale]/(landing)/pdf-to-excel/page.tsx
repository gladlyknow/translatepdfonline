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
  metadataKey: 'pages.pdf-to-excel',
  canonicalUrl: '/pdf-to-excel',
});

export default async function PdfToExcelPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-excel' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f));
  const introLead = t('introLead');
  const howItWorksTitle = t('howItWorks');
  const whyHeading = t('whyHeading');
  const useCasesHeading = t('useCasesHeading');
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

  const useCaseItems = [1, 2, 3, 4, 5]
    .map((n) => ({
      title: t(`useCase${n}Title` as any),
      desc: t(`useCase${n}Desc` as any),
    }))
    .filter((u) => Boolean(u.title));

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-excel`;
  const isZh = locale === 'zh';

  const localCrossLinks =
    locale === 'en' || locale === 'zh'
      ? [
          {
            href: '/split-pdf',
            icon: 'pdf.png',
            label: isZh ? '拆分 PDF（本地）' : 'Split PDF (Local)',
            desc: isZh
              ? '仅拆出包含财务报表的页码再转换'
              : 'Extract only table pages locally before spreadsheet export',
          },
          {
            href: '/merge-pdf',
            icon: 'pdf.png',
            label: isZh ? '合并 PDF（本地）' : 'Merge PDF (Local)',
            desc: isZh
              ? '在浏览器本地组合多个 PDF'
              : 'Combine PDFs locally in your browser without upload',
          },
        ]
      : [];

  return (
    <ScopedIntlProvider namespaces={['pages.pdf-to-excel']}>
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
          inputFormats: isZh ? '含电子表格或扫描表格的 PDF' : 'PDF with digital or scanned tables',
          outputFormats: 'Microsoft Excel (.xlsx)',
          sizeLimit: isZh ? '单文件上限 50 MB（支持按页码范围提取）' : 'Up to 50 MB per PDF (page-range filter supported)',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '带清晰网格线的财务/对账报表',
                  behavior: '自动检测行列边界并映射为独立 XLSX 单元格',
                  note: '导出后请校验金额合计与小数位精度',
                },
                {
                  scenario: '无边框留白对齐表格（Borderless Tables）',
                  behavior: '基于列坐标与空白间距推断列结构',
                  note: '核对跨行长文本是否被拆分到相邻行',
                },
                {
                  scenario: '扫描件发票与纸质清单 PDF',
                  behavior: '先执行表格区域检测与 OCR，再写入工作表',
                  note: '模糊数字（如 0/8、1/7）需人工二次核验',
                },
              ]
            : [
                {
                  scenario: 'Ruled financial schedules & statements',
                  behavior: 'Detects gridlines and maps cells into structured XLSX rows',
                  note: 'Reconcile column totals and decimal formatting before filing',
                },
                {
                  scenario: 'Borderless whitespace-aligned tables',
                  behavior: 'Infers columns from horizontal alignment coordinates',
                  note: 'Check wrapped multi-line descriptions and merged headers',
                },
                {
                  scenario: 'Scanned invoices & paper ledgers',
                  behavior: 'Combines table region detection with character OCR',
                  note: 'Verify low-contrast digits (e.g., 0/8, 1/7) against original PDF',
                },
              ],
        }}
        introLead={introLead}
        howItWorksTitle={howItWorksTitle}
        steps={[
          { step: '1', title: t('howStep1Title'), desc: t('howStep1Desc') },
          { step: '2', title: t('howStep2Title'), desc: t('howStep2Desc') },
          { step: '3', title: t('howStep3Title'), desc: t('howStep3Desc') },
        ]}
        whyHeading={whyHeading}
        whyItems={whyItems}
        useCasesHeading={useCasesHeading}
        useCaseItems={useCaseItems}
        faqHeading={t('faqHeading')}
        faqItems={faqItems}
        exploreHeading={exploreHeading}
        exploreLinks={[
          {
            href: '/pdf-to-word-doc',
            icon: 'pdf.png',
            label: t('explorePdfToWordLabel') || 'PDF to Word',
            desc: t('explorePdfToWordDesc'),
          },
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
            href: '/image-to-text',
            icon: 'generalocr.svg',
            label: t('exploreImageToTextLabel') || 'Image to Text',
            desc: t('exploreImageToTextDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('exploreTranslateLabel') || 'PDF Translation',
            desc: t('exploreTranslateDesc'),
          },
          ...localCrossLinks,
        ]}
      >
        <PdfToWordClient namespace="pages.pdf-to-excel" targetFormat="excel">
          <ConversionToolHeroHeader
            eyebrow="PDF Table to XLSX"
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
