import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { locales } from '@/config/locale';
import {
  browserLocalPdfTools,
  PDF_TOOL_LOCALES,
  withRegisteredToolsNavigation,
} from '@/config/pdf-tool-registry';
import { resolveImageAlt } from '@/shared/lib/image-alt';
import { isOcrWorkbenchMode } from '@/shared/lib/ocr-workbench-mode';
import { PAGE_PDF_TOOL_CONTENT } from '@/shared/pdf-tools/page-pdf-tool-content';
import { PDF_TOOL_CONTENT } from '@/shared/pdf-tools/pdf-tool-content';

const ROOT = process.cwd();
const MESSAGES_ROOT = path.join(ROOT, 'src/config/locale/messages');
const CONTENT_ROOT = path.join(ROOT, 'content');

function readJson(relativePath: string): Record<string, any> {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), 'utf8'));
}

function collectFiles(directory: string, extensions: Set<string>): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(fullPath, extensions);
    return extensions.has(path.extname(entry.name)) ? [fullPath] : [];
  });
}

test('every locale has dedicated home and OCR metadata plus a visible OCR H1', () => {
  for (const locale of locales) {
    const home = readJson(
      `src/config/locale/messages/${locale}/pages/index.json`
    );
    const ocr = readJson(
      `src/config/locale/messages/${locale}/pages/ocr-translator.json`
    );

    assert.ok(home.metadata?.title?.trim(), `${locale} home title`);
    assert.ok(home.metadata?.description?.trim(), `${locale} home description`);
    assert.ok(ocr.metadata?.title?.trim(), `${locale} OCR title`);
    assert.ok(ocr.metadata?.description?.trim(), `${locale} OCR description`);
    assert.ok(ocr.h1?.trim(), `${locale} OCR H1`);
    assert.ok(ocr.intro?.trim(), `${locale} OCR intro`);
  }
});

test('home pages expose a factual, highlight-safe content contract', () => {
  for (const locale of locales) {
    const home = readJson(
      `src/config/locale/messages/${locale}/pages/index.json`
    );
    const sections = home.page?.sections;
    const hero = sections?.hero;
    const faqItems = sections?.faq?.items ?? [];

    assert.ok(hero?.title?.trim(), `${locale} home H1`);
    assert.ok(hero?.highlight_text?.trim(), `${locale} home H1 highlight`);
    assert.ok(
      hero.title.includes(hero.highlight_text),
      `${locale} home highlight must be part of the H1`
    );
    assert.ok(faqItems.length >= 5, `${locale} concise home FAQ`);

    assert.equal(sections?.tools?.block, 'tool-grid', `${locale} tool hub`);
    const toolUrls = new Set(
      (sections?.tools?.items ?? []).map((item: any) => item.url)
    );
    assert.equal(toolUrls.has('/merge-pdf'), true, `${locale} merge entry`);
    assert.equal(
      toolUrls.has('/compress-pdf'),
      true,
      `${locale} compress entry`
    );
    assert.equal(toolUrls.has('/split-pdf'), true, `${locale} split entry`);
    assert.equal(
      toolUrls.has('/organize-pdf'),
      true,
      `${locale} organize entry`
    );
  }

  const featuresStep = fs.readFileSync(
    path.join(ROOT, 'src/themes/default/blocks/features-step.tsx'),
    'utf8'
  );
  assert.match(featuresStep, /!useCarousel \? \(/);
});

test('all 10 locales expose unified tools-menu navigation including local PDF utilities', () => {
  for (const locale of locales) {
    const landing = readJson(
      `src/config/locale/messages/${locale}/landing.json`
    );
    const header = withRegisteredToolsNavigation(landing.header, locale);
    const toolsMenus =
      header.nav?.items.filter((item) => item.id === 'tools-menu') ?? [];
    assert.equal(toolsMenus.length, 1, `${locale} single tools menu`);
    assert.ok(
      (toolsMenus[0]?.children?.length ?? 0) >= 10,
      `${locale} tools-menu populated with all 10 live tools`
    );

    const links = JSON.stringify(header.nav?.items ?? []);
    for (const tool of browserLocalPdfTools) {
      assert.match(links, new RegExp(tool.path), `${locale} ${tool.id} nav`);
    }
  }
});

test('GSC canonical favicon URL /brand/logo.webp and crawlable hreflang selector stay intact', () => {
  const seoSource = fs.readFileSync(
    path.join(ROOT, 'src/shared/lib/seo.ts'),
    'utf8'
  );
  assert.match(seoSource, /\/brand\/logo\.webp/);
  assert.match(seoSource, /logo-48\.png/);
  assert.match(seoSource, /logo-96\.png/);
  assert.match(seoSource, /logo-180\.png/);

  const localeSelector = fs.readFileSync(
    path.join(ROOT, 'src/shared/blocks/common/locale-selector.tsx'),
    'utf8'
  );
  assert.match(localeSelector, /hrefLang=\{loc\}/);
});

test('browser-local PDF tools publish complete boundaries across all 10 locales', () => {
  for (const kind of ['merge', 'compress'] as const) {
    for (const locale of PDF_TOOL_LOCALES) {
      const content = PDF_TOOL_CONTENT[kind][locale];
      assert.ok(content.metadata.title.trim(), `${kind} ${locale} title`);
      assert.ok(content.description.trim(), `${kind} ${locale} description`);
      assert.ok(content.privacyNote.trim(), `${kind} ${locale} privacy`);
      assert.ok(content.steps.length >= 3, `${kind} ${locale} steps`);
      assert.ok(content.limits.length >= 4, `${kind} ${locale} limits`);
      assert.ok(content.faq.length >= 4, `${kind} ${locale} FAQ`);
      if (locale !== 'en') {
        assert.notEqual(
          content.title,
          PDF_TOOL_CONTENT[kind].en.title,
          `${kind} ${locale} localized title`
        );
      }
    }
  }

  const compression = JSON.stringify(PDF_TOOL_CONTENT.compress);
  assert.match(compression, /selectable text|可选择文字/);
  assert.match(compression, /digital signatures|数字签名/);

  for (const kind of ['split', 'organize'] as const) {
    for (const locale of PDF_TOOL_LOCALES) {
      const content = PAGE_PDF_TOOL_CONTENT[kind][locale];
      assert.ok(content.metadata.title.trim(), `${kind} ${locale} title`);
      assert.ok(content.description.trim(), `${kind} ${locale} description`);
      assert.ok(content.privacyNote.trim(), `${kind} ${locale} privacy`);
      assert.ok(content.steps.length >= 3, `${kind} ${locale} steps`);
      assert.ok(content.limits.length >= 4, `${kind} ${locale} limits`);
      assert.ok(content.faq.length >= 4, `${kind} ${locale} FAQ`);
      if (locale !== 'en') {
        assert.notEqual(
          content.title,
          PAGE_PDF_TOOL_CONTENT[kind].en.title,
          `${kind} ${locale} localized title`
        );
      }
    }
  }
});

test('English and Chinese converter pages avoid absolute OCR and layout promises', () => {
  const converterPages = [
    'pdf-to-text',
    'image-to-text',
    'jpg-to-word',
    'pdf-to-word-doc',
    'pdf-to-excel',
    'pdf-to-md',
  ];
  const forbidden = [
    /complete in seconds|mirrors? (?:your|the) original|formatting intact/i,
    /preserves? (?:the )?original (?:layout|formatting)/i,
    /all text content|any PDF table/i,
    /完整保留|一模一样|原版一致|秒级|几秒完成|几秒钟内/i,
    /不会错列|任意照片|任何\s*PDF|全都能/i,
  ];

  for (const locale of ['en', 'zh']) {
    for (const page of converterPages) {
      const file = path.join(MESSAGES_ROOT, locale, 'pages', `${page}.json`);
      const content = fs.readFileSync(file, 'utf8');
      for (const pattern of forbidden) {
        assert.doesNotMatch(content, pattern, `${locale}/${page}: ${pattern}`);
      }
    }
  }
});

test('home pages do not publish high-risk free, browser-only, or absolute layout claims', () => {
  const homeFiles = locales.map((locale) =>
    path.join(MESSAGES_ROOT, locale, 'pages/index.json')
  );
  const forbidden = [
    /free AI PDF translator|free AI-powered|online for free|for free online/i,
    /everything (?:to translate PDF online )?happens in the browser/i,
    /at any scale/i,
    /mirrors? the original structure/i,
    /keeps? the original (?:fonts|layout|structure)/i,
    /and more\. We add pairs|and more\. New language pairs/i,
    /alles läuft im Browser|in jedem Maßstab/i,
    /όλα γίνονται στον περιηγητή|οποιαδήποτε κλίμακα/i,
    /todo (?:ocurre|se hace) en el navegador|cualquier escala/i,
    /tout se passe dans le navigateur|toute échelle/i,
    /tutto avviene nel browser|qualsiasi scala/i,
    /すべてブラウザ内で(?:安全に)?処理|あらゆる規模/i,
    /모든 과정이 브라우저|어떤 규모/i,
    /всё происходит в браузере|любом масштабе/i,
    /免费(?:在线)?(?:AI|PDF\s*翻译)|全程在浏览器|任意规模/i,
    /Konto- oder Gast|Λογαριασμός ή επισκέπτης|Cuenta o invitado/i,
    /Compte ou invité|Account o sessione ospite|アカウントまたはゲスト/i,
    /계정 또는 게스트|Аккаунт или гость|账号或访客/i,
  ];

  for (const file of homeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pattern of forbidden) {
      assert.doesNotMatch(
        content,
        pattern,
        `${path.relative(ROOT, file)}: ${pattern}`
      );
    }
  }
});

test('home image alt text and organization data stay descriptive and factual', () => {
  assert.equal(
    resolveImageAlt('benefits', 'OCR review preview'),
    'OCR review preview'
  );
  assert.equal(
    resolveImageAlt('  Detailed preview  ', 'Fallback'),
    'Detailed preview'
  );

  const organizationSchema = fs.readFileSync(
    path.join(ROOT, 'src/shared/blocks/seo/organization-json-ld.tsx'),
    'utf8'
  );

  assert.doesNotMatch(organizationSchema, /free online PDF translator/i);
  assert.doesNotMatch(
    organizationSchema,
    /preserv(?:e|es|ing) the original layout/i
  );
  assert.match(organizationSchema, /https:\/\/x\.com\/translatep73025/);
  assert.match(organizationSchema, /https:\/\/github\.com\/translatepdfonline/);
});

test('llms.txt states layout support as best effort and publishes product boundaries', () => {
  const llmsRoute = fs.readFileSync(
    path.join(ROOT, 'src/app/llms.txt/route.ts'),
    'utf8'
  );

  assert.match(llmsRoute, /layout-aware, best-effort formatting/i);
  assert.match(llmsRoute, /not guaranteed for every PDF/i);
  assert.match(llmsRoute, /Sign-in is required/i);
  assert.doesNotMatch(llmsRoute, /preserv(?:e|es|ing) original layout/i);
  assert.doesNotMatch(llmsRoute, /with preserved formatting/i);
});

test('top notices do not insert post-hydration layout spacers', () => {
  const topBanner = fs.readFileSync(
    path.join(ROOT, 'src/shared/blocks/common/top-banner.tsx'),
    'utf8'
  );
  const localeDetector = fs.readFileSync(
    path.join(ROOT, 'src/shared/blocks/common/locale-detector.tsx'),
    'utf8'
  );

  assert.match(topBanner, /useState\(enabled\)/);
  assert.match(topBanner, /top-banner-slot/);
  assert.doesNotMatch(topBanner, /setBannerHeight|ResizeObserver/);
  assert.doesNotMatch(topBanner, /document\.querySelector\(['"]header/);

  assert.match(localeDetector, /fixed right-4 bottom-4/);
  assert.doesNotMatch(localeDetector, /setBannerHeight|ResizeObserver/);
  assert.doesNotMatch(localeDetector, /document\.querySelector\(['"]header/);
});

test('OCR content cluster includes localized workflow, review, output, privacy, FAQ, and detailed docs', () => {
  const english = readJson(
    'src/config/locale/messages/en/pages/ocr-translator.json'
  );

  for (const locale of locales) {
    const ocr = readJson(
      `src/config/locale/messages/${locale}/pages/ocr-translator.json`
    );
    for (const key of ['title', 'intro']) {
      assert.ok(ocr.workflow?.[key]?.trim(), `${locale} OCR workflow ${key}`);
    }
    for (const step of [1, 2, 3, 4]) {
      assert.ok(
        ocr.workflow?.[`step${step}Title`]?.trim(),
        `${locale} OCR workflow step ${step} title`
      );
      assert.ok(
        ocr.workflow?.[`step${step}Description`]?.trim(),
        `${locale} OCR workflow step ${step} description`
      );
    }
    for (const section of ['review', 'outputs', 'privacy']) {
      assert.ok(ocr[section]?.title?.trim(), `${locale} OCR ${section} title`);
      assert.ok(
        ocr[section]?.description?.trim(),
        `${locale} OCR ${section} description`
      );
    }
    assert.ok(ocr.faq?.title?.trim(), `${locale} OCR FAQ title`);
    for (const item of [1, 2, 3, 4]) {
      assert.ok(ocr.faq?.[`q${item}`]?.trim(), `${locale} OCR FAQ q${item}`);
      assert.ok(ocr.faq?.[`a${item}`]?.trim(), `${locale} OCR FAQ a${item}`);
    }
    assert.ok(ocr.reviewedLabel?.trim(), `${locale} OCR reviewed label`);
    assert.ok(ocr.guideLink?.trim(), `${locale} OCR guide link`);

    if (locale !== 'en') {
      assert.notEqual(
        ocr.workflow.intro,
        english.workflow.intro,
        `${locale} localized OCR workflow`
      );
      assert.notEqual(
        ocr.faq.q1,
        english.faq.q1,
        `${locale} localized OCR FAQ`
      );
    }

    const docName =
      locale === 'en' ? 'ocr-workbench.mdx' : `ocr-workbench.${locale}.mdx`;
    const doc = fs.readFileSync(
      path.join(CONTENT_ROOT, 'docs', docName),
      'utf8'
    );
    assert.ok(doc.length >= 900, `${locale} detailed OCR guide length`);
    assert.match(doc, /description:\s*\S/, `${locale} OCR guide description`);
    assert.match(doc, /PDF/, `${locale} OCR guide PDF output`);
    assert.match(doc, /DOCX/, `${locale} OCR guide DOCX output`);
  }
});

test('OCR SEO content is omitted only when a task or document opens the workbench', () => {
  assert.equal(isOcrWorkbenchMode({}), false);
  assert.equal(isOcrWorkbenchMode({ target_lang: 'zh' }), false);
  assert.equal(isOcrWorkbenchMode({ task: '' }), false);
  assert.equal(isOcrWorkbenchMode({ task: 'task-123' }), true);
  assert.equal(isOcrWorkbenchMode({ document: 'document-123' }), true);
  assert.equal(isOcrWorkbenchMode({ task: [' ', 'task-456'] }), true);

  const ocrPage = fs.readFileSync(
    path.join(ROOT, 'src/app/[locale]/(translate)/ocrtranslator/page.tsx'),
    'utf8'
  );
  assert.match(ocrPage, /showLandingContent = !isOcrWorkbenchMode\(query\)/);
  assert.match(ocrPage, /\{showLandingContent \? \(/);
  assert.match(ocrPage, /if \(!isOcrWorkbenchMode\(query\)\) return metadata/);
  assert.match(ocrPage, /index: false/);
});

test('public content does not reintroduce unsupported Norwegian claims, no-signup claims, or www links', () => {
  const files = [
    ...collectFiles(MESSAGES_ROOT, new Set(['.json'])),
    ...collectFiles(CONTENT_ROOT, new Set(['.md', '.mdx'])),
  ];
  const globalForbidden = [
    /https:\/\/www\.translatepdfonline\.com/i,
    /Norwegian|Norweg|Norvég|Noruego|Norvegese|Νορβηγ|挪威|ノルウェ|노르웨|норвеж/i,
    /DeepSeek|BabelDOC|pdf2zh|AGPL/i,
    /online,\s*privat\s*und\s*online|Schrittenschnelle|online\s+online|OCR가|OCR를/i,
    /every new user (?:receives|gets)|new users receive/i,
    /每(?:个|位)新用户.{0,30}(?:获得|获赠|赠送)|新用户.{0,20}(?:获得|获赠|赠送)/i,
    /jeder neue Nutzer erhält|Neue (?:Nutzer|Benutzer) erhalten/i,
    /chaque nouvel utilisateur reçoit|les nouveaux utilisateurs reçoivent/i,
    /cada (?:nuevo usuario|usuario nuevo) recibe|los nuevos usuarios reciben/i,
    /ogni nuovo utente riceve|i nuovi utenti ricevono/i,
    /κάθε νέος χρήστης (?:λαμβάνει|παίρνει)|οι νέοι χρήστες λαμβάνουν/i,
    /すべての新規ユーザー.{0,20}(?:付与|獲得)|新規ユーザー.{0,20}(?:付与|獲得)/i,
    /모든 신규 사용자.{0,20}(?:받|제공)|신규 사용자.{0,20}(?:받|제공)/i,
    /каждый новый пользователь получает|новые пользователи получают/i,
  ];
  const cloudOnlyNoSignupForbidden = [
    /no\s+(?:account|sign[ -]?up)\s+(?:is\s+)?required/i,
    /无需(?:注册|账号|登录)|不用注册/i,
    /ohne Anmeldung|keine Anmeldung|kein Konto (?:nötig|erforderlich)/i,
    /sans (?:inscription|compte)|aucun compte requis/i,
    /sin (?:necesidad de )?(?:registro|cuenta)/i,
    /senza registrazione|nessun account richiesto/i,
    /χωρίς (?:εγγραφή|λογαριασμό)/i,
    /登録不要|アカウント登録なし|アカウント不要/i,
    /회원가입 없이|회원가입 불필요|가입 없이|가입 불필요|등록 불필요|계정 없이/i,
    /без регистрации|регистрация не требуется/i,
  ];

  const globalExtraCorruption = [
    /Word\s*[（(]DOCX[）)][,、]\s*Word\s*[（(]DOCX[）)]|\(DOCX\),\s*Word\s*\(DOCX\)/i,
    /바로으로/,
  ];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    for (const pattern of [...globalForbidden, ...globalExtraCorruption]) {
      assert.doesNotMatch(content, pattern, `${rel}: ${pattern}`);
    }
    if (
      rel.includes('/messages/ja/') ||
      rel.includes('/messages/ko/') ||
      rel.endsWith('.ja.mdx') ||
      rel.endsWith('.ko.mdx')
    ) {
      assert.doesNotMatch(content, /或\s*PDF/, `${rel}: Chinese particle 或 leaked into JA/KO`);
    }
    if (
      rel.endsWith('/pages/pdf-to-text.json') ||
      rel.endsWith('/pages/image-to-text.json') ||
      /content\/docs\/(?:pdf-to-text|image-to-text)(?:\.[a-z]{2})?\.mdx$/.test(rel)
    ) {
      assert.doesNotMatch(
        content,
        /\bTXT\b|\bHTML\b|workbench editor|ワークベンチ|워크벤치/i,
        `${rel}: retired TXT/HTML/workbench claim`
      );
    }
    const explainsLocalTools =
      rel.endsWith('/pages/index.json') ||
      rel.endsWith('/landing.json') ||
      rel.endsWith('/pages/pricing.json') ||
      rel.includes('content/docs/index');
    if (!explainsLocalTools) {
      for (const pattern of cloudOnlyNoSignupForbidden) {
        assert.doesNotMatch(content, pattern, `${rel}: ${pattern}`);
      }
    }
  }
});

test('runtime offers are conditional and current credit rates are injected at render time', () => {
  for (const locale of locales) {
    const landing = readJson(
      `src/config/locale/messages/${locale}/landing.json`
    );
    const pricing = readJson(
      `src/config/locale/messages/${locale}/pages/pricing.json`
    );
    const promoCredits = landing.header?.topbanner?.promoCredits;
    const pricingText = JSON.stringify(pricing);

    assert.match(
      promoCredits,
      /\{credits\}/,
      `${locale} dynamic signup credit`
    );
    assert.match(
      pricingText,
      /\{creditsPerPage\}/,
      `${locale} dynamic per-page rate`
    );
    assert.doesNotMatch(
      pricingText,
      /10\s*(?:credits|积分|crédits|créditos|crediti|πιστώσεις|クレジット|크레딧|кредит)/i,
      `${locale} hard-coded per-page rate`
    );
  }

  const landingLayout = fs.readFileSync(
    path.join(ROOT, 'src/app/[locale]/(landing)/layout.tsx'),
    'utf8'
  );
  const pricingPage = fs.readFileSync(
    path.join(ROOT, 'src/app/[locale]/(landing)/pricing/page.tsx'),
    'utf8'
  );
  assert.match(landingLayout, /initial_credits_enabled/);
  assert.match(landingLayout, /initial_credits_amount/);
  assert.match(pricingPage, /getTranslateCreditsPerPage/);
  assert.match(pricingPage, /applyCurrentCreditRate/);
});

test('contract comparison publishes factual scope and omits retired promotional blocks', () => {
  const retiredKeys = [
    'section1Title',
    'decisionMatrixTitle',
    'seoFaq',
    'relatedSearchesHeading',
    'geoFooterHeading',
  ];
  const english = readJson(
    'src/config/locale/messages/en/pages/contract-comparison.json'
  );

  for (const locale of locales) {
    const contract = readJson(
      `src/config/locale/messages/${locale}/pages/contract-comparison.json`
    );
    for (const key of [
      'metaTitle',
      'metaDescription',
      'heroTitle',
      'heroText',
      'scopeTitle',
      'scopeBody',
      'reviewTitle',
      'reviewBody',
      'howStep1Desc',
      'howStep2Desc',
      'howStep3Desc',
      'trustText',
    ]) {
      assert.ok(contract[key]?.trim(), `${locale} contract ${key}`);
    }
    for (const key of retiredKeys) {
      assert.equal(key in contract, false, `${locale} retired key ${key}`);
    }
    if (locale !== 'en') {
      for (const key of [
        'explorePdfToTextDesc',
        'exploreImageToTextDesc',
        'explorePdfTranslateDesc',
      ]) {
        assert.notEqual(
          contract[key],
          english[key],
          `${locale} localized ${key}`
        );
      }
    }
  }
});

test('priority PDF-to-text docs have non-empty frontmatter descriptions', () => {
  for (const locale of ['es', 'fr', 'it', 'zh']) {
    const content = fs.readFileSync(
      path.join(CONTENT_ROOT, `docs/pdf-to-text.${locale}.mdx`),
      'utf8'
    );
    assert.match(
      content,
      /description:\s*(?:>-\s*\n\s+\S|["']?\S.{15,})/
    );
  }
});

test('localized docs landing pages provide factual task navigation', () => {
  const staleOrSpeculative = [
    /\/translate\/upload/i,
    /www\.translatepdfonline\.com/i,
    /more language pairs|weitere Sprachpaare|más pares de idiomas/i,
    /d’autres paires de langues|altre coppie linguistiche/i,
    /περισσότερα ζεύγη γλωσσών|言語ペアは今後も拡張/i,
    /언어 쌍은 계속 확장|других языковых парах|持续扩展语言对/i,
    /FastAPI|Celery|DeepSeek|DocLayout-YOLO|react-pdf-selection|PyMuPDF|\bECS\b/,
  ];

  for (const locale of locales) {
    const fileName = locale === 'en' ? 'index.mdx' : `index.${locale}.mdx`;
    const content = fs.readFileSync(
      path.join(CONTENT_ROOT, 'docs', fileName),
      'utf8'
    );
    const prefix = locale === 'en' ? '' : `/${locale}`;
    const requiredLinks = [
      `${prefix}/ocrtranslator`,
      `${prefix}/docs/upload`,
      `${prefix}/docs/ocr-workbench`,
      `${prefix}/docs/pdf-to-text`,
      `${prefix}/docs/image-to-text`,
      `${prefix}/docs/contract-comparison`,
      `${prefix}/privacy-policy`,
      `${prefix}/terms-of-service`,
    ];

    assert.match(content, /^---\n[\s\S]*?title:\s*\S/m, `${locale} docs title`);
    assert.match(
      content,
      /^---\n[\s\S]*?description:\s*\S/m,
      `${locale} docs description`
    );
    assert.ok(content.length > 1300, `${locale} substantive docs landing page`);
    assert.match(content, /2026-10-27/, `${locale} product-fact review date`);
    assert.doesNotMatch(
      content.replace(/^---[\s\S]*?---\s*/, ''),
      /^#\s+/m,
      `${locale} docs body must not duplicate the template H1`
    );

    for (const link of requiredLinks) {
      assert.ok(content.includes(`](${link})`), `${locale} docs link ${link}`);
    }
    for (const pattern of staleOrSpeculative) {
      assert.doesNotMatch(content, pattern, `${locale} docs: ${pattern}`);
    }
  }
});

test('localized docs keep internal links inside the same locale cluster', () => {
  const docsFiles = collectFiles(
    path.join(CONTENT_ROOT, 'docs'),
    new Set(['.mdx'])
  );

  for (const file of docsFiles) {
    const match = path.basename(file).match(/\.([a-z]{2})\.mdx$/);
    if (!match) continue;

    const locale = match[1];
    const content = fs.readFileSync(file, 'utf8');
    const internalLinks = [...content.matchAll(/\]\((\/(?!\/)[^)]+)\)/g)].map(
      (link) => link[1]
    );

    for (const link of internalLinks) {
      assert.ok(
        link === `/${locale}` || link.startsWith(`/${locale}/`),
        `${path.relative(ROOT, file)} must not leave ${locale}: ${link}`
      );
    }
  }
});

test('local blog sources do not duplicate the page template H1', () => {
  const blogFiles = collectFiles(
    path.join(CONTENT_ROOT, 'blog'),
    new Set(['.md'])
  );
  for (const file of blogFiles) {
    const body = fs
      .readFileSync(file, 'utf8')
      .replace(/^---[\s\S]*?---\s*/, '');
    assert.doesNotMatch(body, /^#\s+/m, path.relative(ROOT, file));
  }
});

test('all 10 locales expose SSR footer navigation and direct /ocrtranslator links', () => {
  for (const locale of locales) {
    const landing = readJson(
      `src/config/locale/messages/${locale}/landing.json`
    );
    const navItems = landing.header?.nav?.items ?? [];
    assert.ok(
      navItems.some((item: any) => item.url === '/ocrtranslator'),
      `${locale} header must link directly to /ocrtranslator`
    );
    assert.equal(
      navItems.some((item: any) => item.url === '/upload'),
      false,
      `${locale} header must not point to noindex /upload`
    );
    const footerGroups = landing.footer?.nav?.items ?? [];
    assert.ok(
      footerGroups.length >= 3,
      `${locale} footer must publish structured navigation columns`
    );
  }
});

test('SSR header and home FAQ render crawlable content without client-only gates', () => {
  const headerSource = fs.readFileSync(
    path.join(ROOT, 'src/themes/default/blocks/header.tsx'),
    'utf8'
  );
  assert.doesNotMatch(headerSource, /\{isLarge && <NavMenu \/>\}/);
  assert.doesNotMatch(headerSource, /if \(!mounted\) return null/);

  const faqSource = fs.readFileSync(
    path.join(ROOT, 'src/themes/default/blocks/faq.tsx'),
    'utf8'
  );
  assert.match(faqSource, /<details[\s>]/);
  assert.match(faqSource, /<summary[\s>]/);
});

test('.well-known specs, legal pages, and GEO endpoints use canonical apex domain and current product facts', () => {
  for (const rel of [
    'public/.well-known/ai-plugin.json',
    'public/.well-known/openapi.json',
    'content/pages/privacy-policy.mdx',
    'content/pages/terms-of-service.mdx',
  ]) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(text, /www\.translatepdfonline\.com/i, `${rel} apex only`);
    assert.doesNotMatch(text, /support@translatepdfonline\.com/i, `${rel} hello@ email`);
    assert.doesNotMatch(text, /Retain legal review/i, `${rel} no draft notes`);
  }

  const llmsFull = fs.readFileSync(
    path.join(ROOT, 'src/app/llms-full.txt/route.ts'),
    'utf8'
  );
  assert.match(llmsFull, /Browser-local/i);
  assert.match(llmsFull, /\/api\/v1\/translate/);

  const uploadDocs = collectFiles(
    path.join(CONTENT_ROOT, 'docs'),
    new Set(['.mdx'])
  ).filter((f) => path.basename(f).startsWith('upload'));
  for (const file of uploadDocs) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /\/translate\/upload/, path.relative(ROOT, file));
    assert.ok(text.length > 700, `${path.relative(ROOT, file)} substantive guide`);
  }
});
