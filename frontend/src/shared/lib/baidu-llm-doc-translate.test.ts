import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';

import {
  BaiduDocTranslateError,
  classifyBaiduDocTranslateError,
  clearBaiduDocTranslateTokenCache,
  createBaiduLlmDocTranslation,
  normalizeBaiduOutputFormat,
  queryBaiduLlmDocTranslation,
  sanitizeBaiduFilenamePrefix,
  toBaiduDocTranslateLang,
  wrapImageBytesAsSinglePagePdf,
} from './baidu-llm-doc-translate';

// Minimal valid 1x1 transparent PNG
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

test('toBaiduDocTranslateLang maps all 10 UI languages including non-ISO Baidu codes', () => {
  assert.equal(toBaiduDocTranslateLang('', 'from'), 'auto');
  assert.equal(toBaiduDocTranslateLang('auto', 'from'), 'auto');
  assert.equal(toBaiduDocTranslateLang('en', 'from'), 'en');
  assert.equal(toBaiduDocTranslateLang('zh', 'to'), 'zh');
  assert.equal(toBaiduDocTranslateLang('es', 'to'), 'spa');
  assert.equal(toBaiduDocTranslateLang('fr', 'to'), 'fra');
  assert.equal(toBaiduDocTranslateLang('it', 'to'), 'it');
  assert.equal(toBaiduDocTranslateLang('el', 'to'), 'el');
  assert.equal(toBaiduDocTranslateLang('ja', 'to'), 'jp');
  assert.equal(toBaiduDocTranslateLang('ko', 'to'), 'kor');
  assert.equal(toBaiduDocTranslateLang('de', 'to'), 'de');
  assert.equal(toBaiduDocTranslateLang('ru', 'to'), 'ru');

  assert.throws(
    () => toBaiduDocTranslateLang('auto', 'to'),
    BaiduDocTranslateError
  );
  assert.throws(
    () => toBaiduDocTranslateLang('', 'to'),
    BaiduDocTranslateError
  );
});

test('sanitizeBaiduFilenamePrefix enforces <= 50 char Baidu limit and strips unsafe chars', () => {
  const longName =
    'very_long_contract_filename_with_many_characters_2026_final_v3_signed_copy.pdf';
  const prefix = sanitizeBaiduFilenamePrefix(longName);
  assert.ok(prefix.length <= 50, `expected <= 50 chars, got ${prefix.length}`);
  assert.doesNotMatch(prefix, /[\\/:*?"<>|]/);
  assert.equal(
    sanitizeBaiduFilenamePrefix('测试/合同?.pdf'),
    '测试_合同__translated'
  );
  const longZh =
    '这是一份非常非常非常长的中文科研论文与供应商合作协议最终定稿签字扫描版文档2026.pdf';
  assert.ok(Array.from(sanitizeBaiduFilenamePrefix(longZh)).length <= 50);
});

test('normalizeBaiduOutputFormat defaults to docx and supports pdf override', () => {
  assert.equal(normalizeBaiduOutputFormat(undefined), 'docx');
  assert.equal(normalizeBaiduOutputFormat(''), 'docx');
  assert.equal(normalizeBaiduOutputFormat('docx'), 'docx');
  assert.equal(normalizeBaiduOutputFormat('PDF'), 'pdf');
});

test('wrapImageBytesAsSinglePagePdf wraps a PNG into a valid 1-page PDF', async () => {
  const pngBytes = Uint8Array.from(Buffer.from(TINY_PNG_BASE64, 'base64'));
  const pdfBytes = await wrapImageBytesAsSinglePagePdf(pngBytes);
  const parsed = await PDFDocument.load(pdfBytes);
  assert.equal(parsed.getPageCount(), 1);
});

test('OAuth token cache hits and refreshes once automatically on error_code 110', async () => {
  clearBaiduDocTranslateTokenCache();
  let tokenCalls = 0;
  let createCalls = 0;
  const capturedBodies: Record<string, unknown>[] = [];

  const mockFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    if (url.includes('/oauth/2.0/token')) {
      tokenCalls += 1;
      return new Response(
        JSON.stringify({
          access_token: `tok_${tokenCalls}`,
          expires_in: 2592000,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.includes('/mt/v3/doc-translation/create')) {
      createCalls += 1;
      capturedBodies.push(JSON.parse(String(init?.body || '{}')));
      if (createCalls === 1) {
        return new Response(
          JSON.stringify({
            error_code: 110,
            error_msg: 'Access token invalid or no longer valid',
            log_id: 111,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          result: { id: 'baidu_task_001' },
          log_id: 222,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.includes('/mt/v3/doc-translation/query')) {
      return new Response(
        JSON.stringify({
          log_id: 333,
          result: {
            data: {
              id: 'baidu_task_001',
              status: 'Succeeded',
              output: {
                files: [
                  {
                    format: 'pdf',
                    filename: 'sample_translated.pdf',
                    size: 1024,
                    url: 'https://example.com/sample_translated.pdf',
                  },
                ],
              },
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const creds = { clientId: 'test_cid', clientSecret: 'test_secret' };
  const samplePdf = await PDFDocument.create();
  samplePdf.addPage([200, 200]);
  const pdfBytes = await samplePdf.save();

  const created = await createBaiduLlmDocTranslation({
    bytes: pdfBytes,
    filename: 'sample.pdf',
    sourceLang: 'auto',
    targetLang: 'ja',
    outputFormat: 'pdf',
    credentials: creds,
    fetchImpl: mockFetch,
  });

  assert.equal(created.baiduTaskId, 'baidu_task_001');
  assert.equal(tokenCalls, 2);
  assert.equal(createCalls, 2);
  assert.equal((capturedBodies[1] as any).from, 'auto');
  assert.equal((capturedBodies[1] as any).to, 'jp');
  assert.equal((capturedBodies[1] as any).input.trans_image, 1);
  assert.deepEqual((capturedBodies[1] as any).output.formats, ['pdf']);

  // Query should reuse refreshed token (tokenCalls stays 2)
  const queried = await queryBaiduLlmDocTranslation({
    baiduTaskId: 'baidu_task_001',
    credentials: creds,
    fetchImpl: mockFetch,
  });
  assert.equal(tokenCalls, 2);
  assert.equal(queried.status, 'Succeeded');
  assert.equal(
    queried.output?.files?.[0]?.url,
    'https://example.com/sample_translated.pdf'
  );
});

test('classifyBaiduDocTranslateError distinguishes retryable and terminal errors', () => {
  assert.equal(classifyBaiduDocTranslateError(18, 'QPS limit').retryable, true);
  assert.equal(classifyBaiduDocTranslateError(10000, 'Internal').retryable, true);
  assert.equal(classifyBaiduDocTranslateError(10004, 'Too many').retryable, true);
  assert.equal(classifyBaiduDocTranslateError(216100, 'Invalid').retryable, false);
  assert.equal(classifyBaiduDocTranslateError(216202, 'Oversize').retryable, false);
  assert.equal(classifyBaiduDocTranslateError(31005, 'Quota').retryable, false);
  assert.equal(classifyBaiduDocTranslateError(111, 'Expired').isTokenExpired, true);
});
