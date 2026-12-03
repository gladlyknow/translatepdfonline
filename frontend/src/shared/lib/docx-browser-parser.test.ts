import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateRawSync } from 'node:zlib';

import { unzipDocxEntries } from './docx-browser-parser';

function buildTestZip(
  files: Array<{ name: string; data: Uint8Array; deflate?: boolean }>
): Uint8Array {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = new TextEncoder().encode(f.name);
    const compressed = f.deflate ? deflateRawSync(f.data) : f.data;
    const method = f.deflate ? 8 : 0;

    const local = new Uint8Array(30 + nameBytes.length + compressed.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, method, true);
    lv.setUint32(18, compressed.length, true);
    lv.setUint32(22, f.data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(compressed, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, method, true);
    cv.setUint32(20, compressed.length, true);
    cv.setUint32(24, f.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const centralSize = centralParts.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + centralSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

test('unzipDocxEntries extracts both Stored and Deflate OOXML and media entries', async () => {
  const xml =
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Hello 世界</w:t></w:r></w:p></w:body></w:document>';
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
  const zip = buildTestZip([
    {
      name: 'word/document.xml',
      data: new TextEncoder().encode(xml),
      deflate: true,
    },
    {
      name: 'word/media/image1.png',
      data: pngBytes,
      deflate: false,
    },
    {
      name: '[Content_Types].xml',
      data: new TextEncoder().encode('<Types/>'),
      deflate: true,
    },
  ]);

  const entries = await unzipDocxEntries(zip);
  assert.equal(entries.has('word/document.xml'), true);
  assert.equal(
    new TextDecoder().decode(entries.get('word/document.xml')),
    xml
  );
  assert.deepEqual(entries.get('word/media/image1.png'), pngBytes);
  // Non-rendered metadata entries are skipped
  assert.equal(entries.has('[Content_Types].xml'), false);
});
