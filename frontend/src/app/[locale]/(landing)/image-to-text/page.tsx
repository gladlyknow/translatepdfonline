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

import { ImageToTextClient } from './ImageToTextClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.image-to-text',
  canonicalUrl: '/image-to-text',
});

export default async function ImageToTextPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.image-to-text' });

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
  const pageUrl = `${homeUrl}/image-to-text`;
  const isZh = locale === 'zh';

  return (
    <ScopedIntlProvider namespaces={['pages.image-to-text']}>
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
          inputFormats: 'PNG, JPG / JPEG, BMP, WebP',
          outputFormats: isZh ? '可复制纯文本 / 多语种 OCR 结果' : 'Copyable plain text & optional translated OCR output',
          sizeLimit: isZh ? '支持高清截图与单张扫描图像' : 'Supports high-DPI screenshots & single-page scans',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '电脑/手机高清屏幕截图（PNG / WebP）',
                  behavior: '高精度提取界面文字、报错日志或网页段落',
                  note: '避免过度有损压缩导致小字号边缘发虚',
                },
                {
                  scenario: '外文商品标签 / 扫描图提取并翻译',
                  behavior: '支持选择目标语言，在提取文字同时输出对照译文',
                  note: '如需导出带样式的 Word 文档请使用 JPG 转 Word',
                },
              ]
            : [
                {
                  scenario: 'UI screenshots & digital captures (PNG / WebP)',
                  behavior: 'Extracts crisp printed text, logs, and slide copy',
                  note: 'Avoid heavy compression on small font sizes (<10px)',
                },
                {
                  scenario: 'Multilingual image text recognition',
                  behavior: 'Recognizes source text and optionally translates into 10 languages',
                  note: 'Switch to JPG to Word if you need a formatted .docx file',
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
            href: '/jpg-to-word',
            icon: 'generalocr.svg',
            label: t('exploreJpgToWordLabel') || 'JPG to Word',
            desc: t('exploreJpgToWordDesc'),
          },
          {
            href: '/photo-to-word',
            icon: 'generalocr.svg',
            label: t('explorePhotoToWordLabel') || 'Photo to Word',
            desc: t('explorePhotoToWordDesc'),
          },
          {
            href: '/pdf-to-text',
            icon: 'pdf.png',
            label: t('explorePdfToTextLabel') || 'PDF to Text',
            desc: t('explorePdfToTextDesc'),
          },
          {
            href: '/ocrtranslator',
            icon: 'pdf.png',
            label: t('exploreTranslateLabel') || 'PDF Translate',
            desc: t('exploreTranslateDesc'),
          },
        ]}
      >
        <ImageToTextClient>
          <ConversionToolHeroHeader
            eyebrow="Image OCR"
            heroTitle={heroTitle}
            heroText={heroText}
            geoDescription={geoDescription}
            features={features}
          />
        </ImageToTextClient>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
