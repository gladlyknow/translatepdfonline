import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { locales } from '@/config/locale';
import { canonicalSiteOrigin } from '@/config/seo-routes';
import { ScopedIntlProvider } from '@/core/i18n/scoped-provider';
import DocumentCompareClient from '@/shared/blocks/document-compare';
import { BreadcrumbJsonLd } from '@/shared/blocks/seo/breadcrumb-json-ld';
import { SoftwareApplicationJsonLd } from '@/shared/blocks/seo/software-json-ld';
import { ToolSpecsCard } from '@/shared/blocks/seo/tool-specs-card';
import { getMetadata } from '@/shared/lib/seo';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata = getMetadata({
  metadataKey: 'pages.contract-comparison',
  canonicalUrl: '/contract-comparison',
});

export default async function ContractComparisonPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'pages.contract-comparison',
  });

  const base = (envConfigs.app_url || canonicalSiteOrigin).replace(/\/+$/, '');
  const homeUrl = locale === envConfigs.locale ? base : `${base}/${locale}`;
  const canonical =
    locale === envConfigs.locale
      ? `${base}/contract-comparison`
      : `${base}/${locale}/contract-comparison`;
  const isZh = locale === 'zh';

  return (
    <ScopedIntlProvider namespaces={['pages.contract-comparison']}>
      <BreadcrumbJsonLd
        items={[
          { name: 'TranslatePDFOnline', url: homeUrl },
          { name: t('heroTitle'), url: canonical },
        ]}
      />
      <SoftwareApplicationJsonLd
        name={t('heroTitle')}
        description={t('metaDescription')}
        applicationCategory="BusinessApplication"
        isAccessibleForFree={false}
        url={canonical}
      />

      <div className="min-h-dvh w-full bg-background py-10 sm:py-14">
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
          <section className="mx-auto max-w-3xl px-4 pb-6 text-center sm:px-6">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Document & Clause Diff
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              {t('heroText')}
            </p>
          </section>

          <section className="w-full px-4 pb-6">
            <DocumentCompareClient />
          </section>

          <ToolSpecsCard
            locale={locale}
            spec={{
              inputFormats: 'PDF, DOCX, DOC, PNG, JPG, BMP, TIFF',
              outputFormats: isZh
                ? '双栏差异高亮对照视图（新增 / 删除 / 修改标记）'
                : 'Side-by-side insertion, deletion & modification diff view',
              sizeLimit: isZh ? '单份文档上限 50 MB' : 'Up to 50 MB per document',
              processing: 'server',
              accountModel: 'account-credits',
              retention: isZh
                ? '通常约 7 天自动清理（支持手动删除记录）'
                : 'Scheduled automatic cleanup after ~7 days (manual delete supported)',
              comparisonRows: isZh
                ? [
                    {
                      scenario: '合同初稿 vs 修订稿（PDF / Word）',
                      behavior: '对齐章节条款并逐句高亮新增、删除与措辞变更',
                      note: '自动比对仅辅助定位差异，不构成法律审查意见',
                    },
                    {
                      scenario: '跨格式比对（如盖章扫描件 vs Word 原稿）',
                      behavior: '先对扫描件执行 OCR 再与电子稿进行文本对齐',
                      note: '印章覆盖或低清扫描区域请人工逐字复核',
                    },
                  ]
                : [
                    {
                      scenario: 'Draft vs revised agreement (PDF / DOCX)',
                      behavior: 'Aligns clauses and highlights insertions, deletions & edits',
                      note: 'Diff output assists human review and is not legal advice',
                    },
                    {
                      scenario: 'Cross-format check (scanned PDF vs Word draft)',
                      behavior: 'Extracts scanned text via OCR before running text alignment',
                      note: 'Verify stamped signatures and handwritten margin edits manually',
                    },
                  ],
            }}
          />

          <section className="mx-auto mt-10 grid w-full max-w-5xl gap-4 px-4 pb-8 sm:px-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground">
                {t('scopeTitle')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t('scopeBody')}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground">
                {t('reviewTitle')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t('reviewBody')}
              </p>
            </div>
          </section>
        </div>
      </div>
    </ScopedIntlProvider>
  );
}
