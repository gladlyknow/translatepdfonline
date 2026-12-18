import { ChevronDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { Link } from '@/core/i18n/navigation';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import {
  ToolSpecsCard,
  type ConverterToolSpec,
} from '@/shared/blocks/seo/tool-specs-card';
import {
  isOcrWorkbenchMode,
  type OcrWorkbenchSearchParams,
} from '@/shared/lib/ocr-workbench-mode';
import { getMetadata } from '@/shared/lib/seo';

import { OcrTranslatePageClient } from './OcrTranslatePageClient';

const getOcrMetadata = getMetadata({
  metadataKey: 'pages.ocr-translator.metadata',
  canonicalUrl: '/ocrtranslator',
});

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<OcrWorkbenchSearchParams>;
}) {
  const [metadata, query] = await Promise.all([
    getOcrMetadata({ params }),
    searchParams,
  ]);

  if (!isOcrWorkbenchMode(query)) return metadata;

  return {
    ...metadata,
    robots: {
      index: false,
      follow: false,
    },
  };
}

const OCR_TRANSLATOR_SPECS: Record<string, ConverterToolSpec> = {
  en: {
    inputFormats: 'Digital PDF, Scanned PDF, PNG, JPG, WebP, BMP',
    outputFormats: 'Editable Word (DOCX, default) or layout-preserved PDF',
    sizeLimit: '~37.5 MB raw file (50 MB Base64 API limit)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Auto-deleted after ~7 days; manual delete anytime',
    comparisonRows: [
      {
        scenario: 'Digital PDF (selectable text)',
        behavior: 'Direct document translation; image OCR toggle can stay on or off',
        note: 'Default DOCX is easy to edit; switch to PDF for page layout view',
      },
      {
        scenario: 'Scanned PDF / embedded images',
        behavior: 'Keep image-text translation enabled (default ON) for OCR + translation',
        note: 'Verify numbers, proper nouns, stamps, and dense tables',
      },
      {
        scenario: 'Single image (PNG / JPG / WebP)',
        behavior: 'Wrapped into a page automatically with image OCR enabled',
        note: 'Crop shadows and skewed edges before upload for sharper results',
      },
    ],
  },
  zh: {
    inputFormats: '电子版 PDF、扫描件 PDF、PNG、JPG、WebP、BMP',
    outputFormats: '可编辑 Word（DOCX，默认）或保留版式 PDF',
    sizeLimit: '原始文件约 37.5 MB（Base64 编码后 ≤ 50 MB）',
    processing: 'server',
    accountModel: 'account-credits',
    retention: '约 7 天自动清理，支持随时手动删除',
    comparisonRows: [
      {
        scenario: '电子版 PDF（含可选中文字）',
        behavior: '整篇保留结构翻译；可根据是否含图自由开关「翻译图片内文字」',
        note: '默认导出 DOCX 方便二次编辑，也可切为 PDF 对照阅读',
      },
      {
        scenario: '扫描件 PDF / 含图文档',
        behavior: '保持默认开启「翻译图片内文字」，自动识别并翻译扫描页与插图',
        note: '交付前建议核对专有名词、金额数字、印章与复杂表格',
      },
      {
        scenario: '单页图片（PNG / JPG / WebP）',
        behavior: '自动封装并启用图片文字翻译',
        note: '清晰正向拍摄、避免强反光与阴影可显著提升识别准确度',
      },
    ],
  },
  es: {
    inputFormats: 'PDF digital, PDF escaneado, PNG, JPG, WebP y BMP',
    outputFormats: 'Word editable (DOCX, predeterminado) o PDF con diseño conservado',
    sizeLimit: '~37,5 MB en archivo original (50 MB en Base64)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Eliminación automática a los ~7 días o borrado manual',
  },
  fr: {
    inputFormats: 'PDF numérique, PDF scanné, PNG, JPG, WebP et BMP',
    outputFormats: 'Word modifiable (DOCX, par défaut) ou PDF avec mise en page',
    sizeLimit: '~37,5 Mo en fichier brut (50 Mo en Base64)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Suppression automatique après ~7 jours ou suppression manuelle',
  },
  it: {
    inputFormats: 'PDF digitale, PDF scansionato, PNG, JPG, WebP e BMP',
    outputFormats: 'Word modificabile (DOCX, predefinito) o PDF con impaginazione',
    sizeLimit: '~37,5 MB file originale (50 MB in Base64)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Eliminazione automatica dopo ~7 giorni o rimozione manuale',
  },
  el: {
    inputFormats: 'Ψηφιακό PDF, σαρωμένο PDF, PNG, JPG, WebP και BMP',
    outputFormats: 'Επεξεργάσιμο Word (DOCX, προεπιλογή) ή PDF με διάταξη',
    sizeLimit: '~37,5 MB αρχικό αρχείο (50 MB σε Base64)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Αυτόματη διαγραφή σε ~7 ημέρες ή χειροκίνητη διαγραφή',
  },
  ja: {
    inputFormats: 'デジタル PDF、スキャン PDF、PNG、JPG、WebP、BMP',
    outputFormats: '編集可能な Word（DOCX・既定）またはレイアウト保持 PDF',
    sizeLimit: '元ファイル約 37.5 MB（Base64 上限 50 MB）',
    processing: 'server',
    accountModel: 'account-credits',
    retention: '約 7 日で自動削除（いつでも手動削除可能）',
  },
  ko: {
    inputFormats: '디지털 PDF, 스캔 PDF, PNG, JPG, WebP, BMP',
    outputFormats: '편집 가능한 Word(DOCX·기본) 또는 레이아웃 유지 PDF',
    sizeLimit: '원본 파일 약 37.5 MB(Base64 50 MB 한도)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: '약 7일 후 자동 삭제, 언제든 수동 삭제 가능',
  },
  de: {
    inputFormats: 'Digitales PDF, gescanntes PDF, PNG, JPG, WebP, BMP',
    outputFormats: 'Bearbeitbares Word (DOCX, Standard) oder PDF mit Layout-Erhalt',
    sizeLimit: '~37,5 MB Originaldatei (50 MB Base64-Limit)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Automatische Löschung nach ~7 Tagen oder jederzeit manuell',
  },
  ru: {
    inputFormats: 'Цифровой PDF, отсканированный PDF, PNG, JPG, WebP, BMP',
    outputFormats: 'Редактируемый Word (DOCX по умолчанию) или PDF с сохранением вёрстки',
    sizeLimit: '~37,5 МБ исходный файл (лимит 50 МБ в Base64)',
    processing: 'server',
    accountModel: 'account-credits',
    retention: 'Автоудаление примерно через 7 дней или вручную в любой момент',
  },
};

export default async function OcrTranslatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<OcrWorkbenchSearchParams>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const showLandingContent = !isOcrWorkbenchMode(query);
  const t = await getTranslations({
    locale,
    namespace: 'pages.ocr-translator',
  });
  const workflowSteps = [1, 2, 3, 4].map((step) => ({
    title: t(`workflow.step${step}Title` as any),
    description: t(`workflow.step${step}Description` as any),
  }));
  const faqItems = [1, 2, 3, 4].map((item) => ({
    question: t(`faq.q${item}` as any),
    answer: t(`faq.a${item}` as any),
  }));

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = locale === defaultLocale ? base : `${base}/${locale}`;
  const pageUrl = `${homeUrl}/ocrtranslator`;

  return (
    <>
      {showLandingContent ? (
        <>
          <BreadcrumbJsonLd
            items={[
              { name: 'TranslatePDFOnline', url: homeUrl },
              { name: t('h1'), url: pageUrl },
            ]}
          />
          <SoftwareApplicationJsonLd
            name={t('h1')}
            description={t('metadata.description')}
            applicationCategory="UtilitiesApplication"
            isAccessibleForFree={false}
            url={pageUrl}
            inLanguage={locale}
          />
          <HomeFaqJsonLd items={faqItems} inLanguage={locale} />
        </>
      ) : null}

      <OcrTranslatePageClient
        heroTitle={t('h1')}
        heroSubtitle={t('intro')}
      />

      {showLandingContent ? (
        <section className="border-t border-border/70 bg-background px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-muted/25 p-5">
                <h2 className="text-sm font-semibold text-foreground">
                  {t('useCasesTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {t('useCases')}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/25 p-5">
                <h2 className="text-sm font-semibold text-foreground">
                  {t('limitsTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {t('limits')}
                </p>
              </div>
            </div>

            <ToolSpecsCard
              locale={locale}
              spec={OCR_TRANSLATOR_SPECS[locale] ?? OCR_TRANSLATOR_SPECS.en}
              className="mt-10 px-0 sm:px-0"
            />

            <div className="mt-12 max-w-3xl">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {t('workflow.title')}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {t('workflow.intro')}
              </p>
            </div>

            <ol className="mt-8 grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="border-t border-border pt-5"
                >
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2.5 text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {(['review', 'outputs', 'privacy'] as const).map((section) => (
                <article
                  key={section}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <h2 className="text-sm font-semibold text-foreground">
                    {t(`${section}.title`)}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {t(`${section}.description`)}
                  </p>
                </article>
              ))}
            </div>

            <section className="mt-12 max-w-3xl">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {t('faq.title')}
              </h2>
              <div className="mt-6 divide-y divide-border border-y border-border">
                {faqItems.map((item, idx) => (
                  <details key={item.question} open={idx === 0} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-foreground select-none sm:text-[15px] [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
                      />
                    </summary>
                    <div className="pb-4 pr-6">
                      <p className="text-sm leading-6 text-muted-foreground">
                        {item.answer}
                      </p>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                {t('reviewedLabel')}
              </p>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <Link
                  href="/docs/ocr-workbench"
                  className="text-xs font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground sm:text-sm"
                >
                  {t('guideLink')} →
                </Link>
                <Link
                  href="/docs/upload"
                  className="text-xs font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground sm:text-sm"
                >
                  {t('uploadGuideLink')} →
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
