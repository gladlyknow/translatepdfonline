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

import { JpgToWordClient } from '../jpg-to-word/JpgToWordClient';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.photo-to-word',
  canonicalUrl: '/photo-to-word',
});

export default async function PhotoToWordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.photo-to-word' });

  const heroTitle = t('heroTitle');
  const heroText = t('heroText');
  const geoDescription = t('geoDescription');
  const features = [1, 2, 3]
    .map((n) => t(`seoFeature${n}` as any))
    .filter((f: string) => Boolean(f));
  const howItWorksTitle = t('howItWorks');
  const whyHeading = t('whyHeading');
  const exploreHeading = t('exploreMoreHeading');
  const introLead = t('introLead');
  const useCasesHeading = t('useCasesHeading');

  const faqItems = [1, 2, 3, 4, 5, 6]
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
  const pageUrl = `${homeUrl}/photo-to-word`;
  const isZh = locale === 'zh';

  return (
    <ScopedIntlProvider namespaces={['pages.photo-to-word']}>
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
          inputFormats: isZh
            ? '手机相机实拍照片（纸质讲义、书页、通知单、白板打印件 JPG）'
            : 'Camera photos (printed handouts, book spreads, notices & paper forms in JPG)',
          outputFormats: 'Microsoft Word (.docx)',
          sizeLimit: isZh ? '单张实拍照片上限 50 MB（建议垂直俯拍、光线均匀）' : 'Up to 50 MB per photo (overhead framing & even lighting recommended)',
          processing: 'server',
          accountModel: 'account-credits',
          retention: isZh
            ? '通常约 7 天自动清理（支持手动删除）'
            : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
          comparisonRows: isZh
            ? [
                {
                  scenario: '垂直俯拍的印刷纸质文件 / 课堂讲义',
                  behavior: 'OCR 提取正文段落并输出可编辑 Word 文稿',
                  note: '拍摄时尽量避开手指遮挡与强反光阴影',
                },
                {
                  scenario: '翻开书籍双页（装订线弯曲）',
                  behavior: '尽力识别弯曲行文字，可能出现行尾断句偏差',
                  note: '建议单页压平拍摄，提升奇偶页分栏准确度',
                },
                {
                  scenario: '手写批注 / 连笔笔记照片',
                  behavior: '印刷体识别率高，潦草手写识别存在明显局限',
                  note: '导出后务必对照原图逐段校对手写内容',
                },
              ]
            : [
                {
                  scenario: 'Overhead camera photos of printed handouts',
                  behavior: 'Extracts printed text blocks into editable DOCX paragraphs',
                  note: 'Hold camera parallel to page and avoid harsh shadow edges',
                },
                {
                  scenario: 'Open book spreads with curved spine',
                  behavior: 'Best-effort line tracking across curved inner margins',
                  note: 'Capture one page at a time for cleaner paragraph flow',
                },
                {
                  scenario: 'Handwritten margin notes & cursive script',
                  behavior: 'Printed text converts reliably; cursive handwriting is limited',
                  note: 'Proofread handwritten annotations manually in Word',
                },
              ],
        }}
        introLead={introLead}
        howItWorksTitle={howItWorksTitle}
        steps={[
          {
            step: '1',
            title: t('howStep1Title'),
            desc: t('howStep1Desc'),
            img: '/imgs/features/drop-photo.png',
          },
          {
            step: '2',
            title: t('howStep2Title'),
            desc: t('howStep2Desc'),
            img: '/imgs/features/upload-convert.png',
          },
          {
            step: '3',
            title: t('howStep3Title'),
            desc: t('howStep3Desc'),
            img: '/imgs/features/converting-word.png',
          },
          {
            step: '4',
            title: t('howStep4Title'),
            desc: t('howStep4Desc'),
            img: '/imgs/features/download-word-photo.png',
          },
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
            href: '/jpg-to-word',
            icon: 'pdf.png',
            label: t('exploreJpgToWordLabel') || 'JPG to Word',
            desc: t('exploreJpgToWordDesc'),
          },
          {
            href: '/image-to-text',
            icon: 'generalocr.svg',
            label: t('exploreImageToTextLabel') || 'Image to Text',
            desc: t('exploreImageToTextDesc'),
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
            label: t('exploreTranslateLabel') || 'PDF Translation',
            desc: t('exploreTranslateDesc'),
          },
        ]}
      >
        <JpgToWordClient namespace="pages.photo-to-word">
          <ConversionToolHeroHeader
            eyebrow="Camera Photo OCR to DOCX"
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
