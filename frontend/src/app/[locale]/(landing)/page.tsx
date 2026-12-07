import { getTranslations, setRequestLocale } from 'next-intl/server';

import { locales } from '@/config/locale';
import { getMetadata } from '@/shared/lib/seo';
import { DynamicPage } from '@/shared/types/blocks/landing';
import { HomeFaqJsonLd } from '@/shared/blocks/seo/home-faq-json-ld';
import { WebSiteJsonLd } from '@/shared/blocks/seo/organization-json-ld';
import { Cta } from '@/themes/default/blocks/cta';
import { Faq } from '@/themes/default/blocks/faq';
import { Features } from '@/themes/default/blocks/features';
import { FeaturesStep } from '@/themes/default/blocks/features-step';
import { Hero } from '@/themes/default/blocks/hero';
import { ToolGrid } from '@/themes/default/blocks/tool-grid';

const HOME_BLOCKS: Record<string, React.ComponentType<{ section: any }>> = {
  hero: Hero,
  'tool-grid': ToolGrid,
  'features-step': FeaturesStep,
  features: Features,
  faq: Faq,
  cta: Cta,
};

// Landing 页内容完全来自 i18n JSON，无数据库查询。
// dynamic='auto' + revalidate=3600：首次请求动态生成（获取正确的 canonical/OG/hreflang URL），
// 后续走 ISR 缓存。CF Worker 运行时变量在动态生成时可见，不再受 force-static 构建期限制。
export const revalidate = 3600;

export const generateMetadata = getMetadata({
  metadataKey: 'pages.index.metadata',
  canonicalUrl: '/',
});

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'pages.index' });

  // get page data
  const page: DynamicPage = t.raw('page');

  // FAQ 结构化数据：从首页 faq 区块取问答，输出 schema.org FAQPage 富摘要
  const faqItems = ((page as any).sections?.faq?.items ?? [])
    .map((it: any) => ({ question: it?.question, answer: it?.answer }))
    .filter((it: any) => it.question && it.answer);

  const sections = page.sections;
  const sectionKeys =
    sections == null
      ? []
      : page.show_sections != null
        ? page.show_sections.filter((k) => sections[k] != null)
        : Object.keys(sections);

  const renderedSections = sectionKeys.map((sectionKey) => {
    const section = sections?.[sectionKey];
    if (!section || section.disabled === true) return null;
    const blockName = section.block || section.id || sectionKey;
    const Block = HOME_BLOCKS[blockName];
    if (!Block) return null;
    return <Block key={sectionKey} section={section} />;
  });

  // 注：Hero 内原生 <img fetchPriority="high" srcSet=...> 已由 React 19 自动提升为单条
  // <link rel="preload" as="image" ...>，不再手写第二条重复 preload。
  return (
    <>
      <WebSiteJsonLd inLanguage={locale} />
      <HomeFaqJsonLd items={faqItems} inLanguage={locale} />
      {renderedSections}
    </>
  );
}
