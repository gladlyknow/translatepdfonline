import assert from 'node:assert/strict';
import test from 'node:test';

import { ALL_LOCALES } from '@/config/pdf-tool-registry';
import {
  DEFAULT_CONTENT_LASTMOD,
  resolveContentLastmod,
} from '@/config/seo-lastmod';
import { getDocsGuideLink } from '@/shared/blocks/seo/converter-specs-i18n';

test('lastmod: default applies to untouched pages', () => {
  assert.equal(resolveContentLastmod('/merge-pdf', 'en'), DEFAULT_CONTENT_LASTMOD);
  assert.equal(resolveContentLastmod('/docs/upload', 'de'), DEFAULT_CONTENT_LASTMOD);
});

test('lastmod: route and page overrides win in order', () => {
  assert.equal(resolveContentLastmod('/pricing', 'de'), '2026-12-07');
  assert.equal(resolveContentLastmod('/', 'ja'), '2026-12-07');
  assert.equal(resolveContentLastmod('/pdf-to-text', 'en'), '2026-12-11');
  // page-level entry must not leak to other locales
  assert.equal(resolveContentLastmod('/pdf-to-text', 'de'), DEFAULT_CONTENT_LASTMOD);
});

test('lastmod: every date is a valid ISO date and not in the future', () => {
  const sample = [
    ['/', 'en'],
    ['/pricing', 'es'],
    ['/pdf-to-excel', 'en'],
    ['/jpg-to-word', 'fr'],
    ['/docs/contract-comparison', 'es'],
  ] as const;
  for (const [p, l] of sample) {
    const v = resolveContentLastmod(p, l);
    assert.match(v, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(new Date(`${v}T00:00:00Z`).getTime() <= Date.now());
  }
});

test('docs guide link: all 3 guides x 10 locales have a label and path', () => {
  for (const slug of ['pdf-to-text', 'image-to-text', 'contract-comparison'] as const) {
    for (const locale of ALL_LOCALES) {
      const link = getDocsGuideLink(locale, slug);
      assert.equal(link.href, `/docs/${slug}`);
      assert.ok(link.label.trim().length > 5, `${slug}/${locale} label missing`);
    }
  }
  // unknown locale falls back instead of throwing
  assert.ok(getDocsGuideLink('xx', 'pdf-to-text').label.length > 0);
});
