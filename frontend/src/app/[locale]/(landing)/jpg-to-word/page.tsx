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

import { JpgToWordClient } from './JpgToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.jpg-to-word',
  canonicalUrl: '/jpg-to-word',
});

export default async function JpgToWordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.jpg-to-word' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f));
  const howItWorksTitle = t('howItWorks');
  const whyHeading = t('whyHeading');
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
  const pageUrl = `${homeUrl}/jpg-to-word`;
  const isZh = locale === 'zh';

  return (
    <ScopedIntlProvider namespaces={['pages.jpg-to-word']}>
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
          inputFormats: isZh ? 'JPG / JPEG（平板扫描仪图像、文档导出图）' : 'JPG / JPEG (flatbed document scans & exported page images)',
          outputFormats: 'Microsoft Word (.docx)',
          sizeLimit: isZh ? '单张图像上限 50 MB' : 'Up to 50 MB per JPG image',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '扫描仪导出的平整文档页（JPG）',
                  behavior: '识别标题、正文段落与基础表格，生成标准 DOCX',
                  note: '适合档案数字化、盖章扫描页重排成可编辑文稿',
                },
                {
                  scenario: '手机倾斜实拍纸质讲义或书页',
                  behavior: '受透视畸变与局部阴影影响较大',
                  note: '手机拍照场景请使用专门针对实拍指南优化的「照片转 Word」页面',
                },
              ]
            : [
                {
                  scenario: 'Flatbed scanner exports & archival JPG pages',
                  behavior: 'Detects headings, paragraphs, and ruled tables into editable DOCX',
                  note: 'Ideal for digitized office forms, certificates, and flat page exports',
                },
                {
                  scenario: 'Handheld smartphone camera captures',
                  behavior: 'Sensitive to perspective skew, shadows, and curved spines',
                  note: 'For mobile camera captures, see our dedicated Photo to Word workflow',
                },
              ],
        }}
        howItWorksTitle={howItWorksTitle}
        steps={[
          {
            step: '1',
            title: t('howStep1Title'),
            desc: t('howStep1Desc'),
            img: '/imgs/features/upload-photo.png',
          },
          {
            step: '2',
            title: t('howStep2Title'),
            desc: t('howStep2Desc'),
            img: '/imgs/features/convert-to-word.png',
          },
          {
            step: '3',
            title: t('howStep3Title'),
            desc: t('howStep3Desc'),
            img: '/imgs/features/download-word.png',
          },
        ]}
        whyHeading={whyHeading}
        whyItems={whyItems}
        faqHeading={t('faqHeading')}
        faqItems={faqItems}
        exploreHeading={exploreHeading}
        exploreLinks={[
          {
            href: '/photo-to-word',
            icon: 'generalocr.svg',
            label: t('explorePhotoToWordLabel') || 'Photo to Word',
            desc: t('explorePhotoToWordDesc'),
          },
          {
            href: '/pdf-to-word-doc',
            icon: 'pdf.png',
            label: t('explorePdfToWordDocLabel') || 'PDF to Word',
            desc: t('explorePdfToWordDocDesc'),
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
        ]}
      >
        <JpgToWordClient>
          <ConversionToolHeroHeader
            eyebrow="Scanned JPG to DOCX"
            heroTitle={heroTitle}
            heroText={heroText}
            geoDescription={geoDescription}
            features={features}
          />
        </JpgToWordClient>
      </ConversionToolPageShell>
    </ScopedIntlProvider>
  );
}
