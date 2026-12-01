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

import { PdfToTextClient } from './PdfToTextClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.pdf-to-text',
  canonicalUrl: '/pdf-to-text',
});

export default async function PdfToTextPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.pdf-to-text' });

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

  const homeUrl =
    locale === defaultLocale
      ? canonicalSiteOrigin
      : `${canonicalSiteOrigin}/${locale}`;
  const pageUrl = `${homeUrl}/pdf-to-text`;
  const isZh = locale === 'zh';

  const localCrossLinks =
    locale === 'en' || locale === 'zh'
      ? [
          {
            href: '/merge-pdf',
            icon: 'pdf.png',
            label: isZh ? '合并 PDF（本地）' : 'Merge PDF (Local)',
            desc: isZh
              ? '在浏览器本地组合多个 PDF'
              : 'Combine PDFs locally in your browser without upload',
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
    <ScopedIntlProvider namespaces={['pages.pdf-to-text']}>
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
          inputFormats: isZh ? 'PDF（文字型与扫描图像型）' : 'PDF (digital text & scanned pages)',
          outputFormats: isZh ? 'TXT 纯文本、Markdown、在线复制' : 'TXT, Markdown, copyable plain text',
          sizeLimit: isZh ? '单文件上限 100 MB' : 'Up to 100 MB per upload',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '原生文字型 PDF',
                  behavior: '读取内嵌文本顺序并辅以版面分段识别',
                  note: '核对多栏跨页段落与页眉页脚过滤',
                },
                {
                  scenario: '扫描件 / 纯图片型 PDF',
                  behavior: '执行光学字符识别（OCR）提取可编辑文字',
                  note: '建议扫描分辨率 ≥ 200 DPI，复核印章遮挡处',
                },
                {
                  scenario: '含复杂表格或公式页',
                  behavior: '按阅读流输出纯文本或基础分隔结构',
                  note: '如需保留单元格列结构建议改用 PDF 转 Excel',
                },
              ]
            : [
                {
                  scenario: 'Digital text-layer PDF',
                  behavior: 'Extracts embedded characters with reading-order segmentation',
                  note: 'Check multi-column flow and repeated headers/footers',
                },
                {
                  scenario: 'Scanned / image-only PDF',
                  behavior: 'Runs optical character recognition (OCR) per page',
                  note: '200+ DPI scans yield cleaner text; verify stamped areas',
                },
                {
                  scenario: 'Dense tables & formulas',
                  behavior: 'Outputs linear text stream or lightweight delimiters',
                  note: 'Use PDF to Excel when strict spreadsheet columns are needed',
                },
              ],
        }}
        howItWorksTitle={howItWorksTitle}
        steps={[
          { step: '1', title: t('howStep1Title'), desc: t('howStep1Desc') },
          { step: '2', title: t('howStep2Title'), desc: t('howStep2Desc') },
          { step: '3', title: t('howStep3Title'), desc: t('howStep3Desc') },
        ]}
        faqHeading={t('faqHeading')}
        faqItems={faqItems}
        exploreHeading={exploreHeading}
        exploreLinks={[
          {
            href: '/pdf-to-word-doc',
            icon: 'pdf.png',
            label: 'PDF to Word',
            desc: t('exploreImageToTextDesc'),
          },
          {
            href: '/pdf-to-excel',
            icon: 'pdf.png',
            label: t('explorePdfToExcelLabel') || 'PDF to Excel',
            desc: t('explorePdfToExcelDesc'),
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
            label: t('exploreTranslateLabel') || 'OCR PDF Translator',
            desc: t('exploreTranslateDesc'),
          },
          ...localCrossLinks,
        ]}
      >
        <PdfToTextClient>
          <ConversionToolHeroHeader
            eyebrow="OCR & Text Extraction"
            heroTitle={heroTitle}
            heroText={heroText}
            geoDescription={geoDescription}
            features={features}
          />
        </PdfToTextClient>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
