/**
 * Zero-dependency browser/Node DOCX (.docx) OOXML unpacker & parser.
 * Uses Web Standard `DecompressionStream('deflate-raw')` to unzip Stored (0) and
 * Deflate (8) ZIP entries and converts `word/document.xml` + `word/_rels/document.xml.rels`
 * + `word/media/*` into structured blocks for crisp inline side-by-side comparison.
 */

export type DocxRunNode =
  | {
      type: 'text';
      text: string;
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      strike?: boolean;
      color?: string;
      fontSizePt?: number;
      href?: string;
    }
  | {
      type: 'break';
    }
  | {
      type: 'image';
      mediaPath: string;
      alt?: string;
    };

export type DocxParagraphNode = {
  type: 'paragraph';
  headingLevel?: 1 | 2 | 3 | 4;
  align?: 'left' | 'center' | 'right' | 'justify';
  isListItem?: boolean;
  runs: DocxRunNode[];
};

export type DocxTableCellNode = {
  colSpan: number;
  shading?: string;
  paragraphs: DocxParagraphNode[];
};

export type DocxTableNode = {
  type: 'table';
  rows: DocxTableCellNode[][];
};

export type DocxPageBreakNode = {
  type: 'pageBreak';
};

export type DocxBlockNode =
  | DocxParagraphNode
  | DocxTableNode
  | DocxPageBreakNode;

export type ParsedDocxDocument = {
  pages: DocxBlockNode[][];
  media: Map<string, { bytes: Uint8Array; mimeType: string }>;
};

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_FILE_HEADER_SIG = 0x02014b50;
const LOCAL_FILE_HEADER_SIG = 0x04034b50;

function mimeTypeForMediaPath(entryPath: string): string {
  const lower = entryPath.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  if (lower.endsWith('.bmp')) return 'image/bmp';
  return 'application/octet-stream';
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser does not support DecompressionStream');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  void writer.write(copy).then(() => writer.close());
  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Extracts entries from a ZIP buffer (supports Stored=0 and Deflate=8).
 */
export async function unzipDocxEntries(
  buffer: ArrayBuffer | Uint8Array
): Promise<Map<string, Uint8Array>> {
  const bytes =
    buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (EOCD) scanning backwards (up to 64 KiB + 22)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.byteLength - 65557);
  for (let i = bytes.byteLength - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Invalid DOCX archive: ZIP EOCD record not found');
  }

  const centralDirEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);
  const entries = new Map<string, Uint8Array>();

  let ptr = centralDirOffset;
  for (let idx = 0; idx < centralDirEntries; idx++) {
    if (ptr + 46 > bytes.byteLength) break;
    if (view.getUint32(ptr, true) !== CENTRAL_FILE_HEADER_SIG) break;

    const method = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const fileNameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const nameBytes = bytes.subarray(ptr + 46, ptr + 46 + fileNameLen);
    const entryName = decoder.decode(nameBytes).replace(/^\/+/, '');
    ptr += 46 + fileNameLen + extraLen + commentLen;

    // Only inflate XML/rels/media entries we actually render
    const needed =
      entryName === 'word/document.xml' ||
      entryName === 'word/_rels/document.xml.rels' ||
      entryName.startsWith('word/media/');
    if (!needed) continue;

    if (localHeaderOffset + 30 > bytes.byteLength) continue;
    if (view.getUint32(localHeaderOffset, true) !== LOCAL_FILE_HEADER_SIG) {
      continue;
    }
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    if (method === 0) {
      entries.set(entryName, new Uint8Array(rawSlice));
    } else if (method === 8) {
      entries.set(entryName, await inflateRaw(rawSlice));
    }
  }

  return entries;
}

function localName(el: Element): string {
  return el.localName || el.nodeName.replace(/^[^:]+:/, '');
}

function childElements(parent: Element, wantedLocalName?: string): Element[] {
  const out: Element[] = [];
  for (let i = 0; i < parent.childNodes.length; i++) {
    const node = parent.childNodes[i];
    if (node.nodeType === 1) {
      const el = node as Element;
      if (!wantedLocalName || localName(el) === wantedLocalName) {
        out.push(el);
      }
    }
  }
  return out;
}

function firstChild(parent: Element, wantedLocalName: string): Element | null {
  for (let i = 0; i < parent.childNodes.length; i++) {
    const node = parent.childNodes[i];
    if (node.nodeType === 1 && localName(node as Element) === wantedLocalName) {
      return node as Element;
    }
  }
  return null;
}

function attrByLocalName(el: Element, wantedLocalName: string): string | null {
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    const name = attr.localName || attr.name.replace(/^[^:]+:/, '');
    if (name === wantedLocalName) return attr.value;
  }
  return null;
}

function normalizeHexColor(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const clean = raw.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return undefined;
  if (clean.toLowerCase() === 'auto') return undefined;
  return `#${clean}`;
}

function parseRelsXml(
  relsXml: string | null,
  domParser: DOMParser
): Map<string, { target: string; external: boolean }> {
  const map = new Map<string, { target: string; external: boolean }>();
  if (!relsXml) return map;
  const doc = domParser.parseFromString(relsXml, 'application/xml');
  const relEls = doc.getElementsByTagName('*');
  for (let i = 0; i < relEls.length; i++) {
    const el = relEls[i];
    if (localName(el) !== 'Relationship') continue;
    const id = el.getAttribute('Id');
    const target = el.getAttribute('Target');
    const mode = el.getAttribute('TargetMode');
    if (id && target) {
      map.set(id, { target, external: mode === 'External' });
    }
  }
  return map;
}

function resolveWordMediaPath(target: string): string {
  const cleaned = target.replace(/^\/+/, '').replace(/^\.\.\//, '');
  if (cleaned.startsWith('word/')) return cleaned;
  return `word/${cleaned}`;
}

function parseRunElement(
  runEl: Element,
  rels: Map<string, { target: string; external: boolean }>,
  href?: string
): { nodes: DocxRunNode[]; hasPageBreak: boolean } {
  const nodes: DocxRunNode[] = [];
  let hasPageBreak = false;

  const rPr = firstChild(runEl, 'rPr');
  let bold = false;
  let italic = false;
  let underline = false;
  let strike = false;
  let color: string | undefined;
  let fontSizePt: number | undefined;

  if (rPr) {
    const bEl = firstChild(rPr, 'b');
    if (bEl && attrByLocalName(bEl, 'val') !== '0' && attrByLocalName(bEl, 'val') !== 'false') {
      bold = true;
    }
    const iEl = firstChild(rPr, 'i');
    if (iEl && attrByLocalName(iEl, 'val') !== '0' && attrByLocalName(iEl, 'val') !== 'false') {
      italic = true;
    }
    const uEl = firstChild(rPr, 'u');
    if (uEl && attrByLocalName(uEl, 'val') !== 'none') {
      underline = true;
    }
    const sEl = firstChild(rPr, 'strike');
    if (sEl && attrByLocalName(sEl, 'val') !== '0' && attrByLocalName(sEl, 'val') !== 'false') {
      strike = true;
    }
    const colorEl = firstChild(rPr, 'color');
    if (colorEl) {
      color = normalizeHexColor(attrByLocalName(colorEl, 'val'));
    }
    const szEl = firstChild(rPr, 'sz');
    if (szEl) {
      const halfPts = Number(attrByLocalName(szEl, 'val'));
      if (Number.isFinite(halfPts) && halfPts > 0) {
        fontSizePt = Math.min(36, Math.max(8, halfPts / 2));
      }
    }
  }

  for (const child of childElements(runEl)) {
    const tag = localName(child);
    if (tag === 't') {
      const text = child.textContent ?? '';
      if (text) {
        nodes.push({
          type: 'text',
          text,
          bold: bold || undefined,
          italic: italic || undefined,
          underline: underline || undefined,
          strike: strike || undefined,
          color,
          fontSizePt,
          href,
        });
      }
    } else if (tag === 'tab') {
      nodes.push({ type: 'text', text: '\u00A0\u00A0\u00A0\u00A0' });
    } else if (tag === 'br') {
      const brType = attrByLocalName(child, 'type');
      if (brType === 'page') {
        hasPageBreak = true;
      } else {
        nodes.push({ type: 'break' });
      }
    } else if (tag === 'drawing' || tag === 'pict') {
      // Find any nested <a:blip r:embed="..."> or <v:imagedata r:id="...">
      const descendants = child.getElementsByTagName('*');
      for (let i = 0; i < descendants.length; i++) {
        const d = descendants[i];
        const dName = localName(d);
        if (dName === 'blip' || dName === 'imagedata') {
          const rId =
            attrByLocalName(d, 'embed') || attrByLocalName(d, 'id');
          if (rId && rels.has(rId)) {
            const rel = rels.get(rId)!;
            if (!rel.external) {
              nodes.push({
                type: 'image',
                mediaPath: resolveWordMediaPath(rel.target),
              });
            }
          }
        }
      }
    }
  }

  return { nodes, hasPageBreak };
}

function parseParagraphElement(
  pEl: Element,
  rels: Map<string, { target: string; external: boolean }>
): { paragraph: DocxParagraphNode; pageBreakAfter: boolean } {
  const pPr = firstChild(pEl, 'pPr');
  let headingLevel: 1 | 2 | 3 | 4 | undefined;
  let align: DocxParagraphNode['align'];
  let isListItem = false;
  let pageBreakBefore = false;

  if (pPr) {
    const pStyle = firstChild(pPr, 'pStyle');
    const styleVal = (pStyle && attrByLocalName(pStyle, 'val')) || '';
    const hm = styleVal.match(/^(?:Heading|Title|Subtitle)(\d)?$/i);
    if (hm) {
      if (/^Title$/i.test(styleVal)) headingLevel = 1;
      else if (/^Subtitle$/i.test(styleVal)) headingLevel = 2;
      else {
        const lvl = Number(hm[1] || '1');
        headingLevel = (lvl <= 1 ? 1 : lvl === 2 ? 2 : lvl === 3 ? 3 : 4) as
          | 1
          | 2
          | 3
          | 4;
      }
    }
    const jc = firstChild(pPr, 'jc');
    const jcVal = jc && attrByLocalName(jc, 'val');
    if (jcVal === 'center' || jcVal === 'right' || jcVal === 'left') {
      align = jcVal;
    } else if (jcVal === 'both' || jcVal === 'distribute') {
      align = 'justify';
    }
    if (firstChild(pPr, 'numPr')) {
      isListItem = true;
    }
    if (firstChild(pPr, 'pageBreakBefore')) {
      pageBreakBefore = true;
    }
  }

  const runs: DocxRunNode[] = [];
  let hasInlinePageBreak = false;

  for (const child of childElements(pEl)) {
    const tag = localName(child);
    if (tag === 'r') {
      const parsed = parseRunElement(child, rels);
      runs.push(...parsed.nodes);
      if (parsed.hasPageBreak) hasInlinePageBreak = true;
    } else if (tag === 'hyperlink') {
      const rId = attrByLocalName(child, 'id');
      const rel = rId ? rels.get(rId) : undefined;
      const href =
        rel?.external && /^https?:\/\//i.test(rel.target)
          ? rel.target
          : undefined;
      for (const hChild of childElements(child, 'r')) {
        const parsed = parseRunElement(hChild, rels, href);
        runs.push(...parsed.nodes);
        if (parsed.hasPageBreak) hasInlinePageBreak = true;
      }
    }
  }

  return {
    paragraph: {
      type: 'paragraph',
      headingLevel,
      align,
      isListItem: isListItem || undefined,
      runs,
    },
    pageBreakAfter: hasInlinePageBreak || pageBreakBefore,
  };
}

function parseTableElement(
  tblEl: Element,
  rels: Map<string, { target: string; external: boolean }>
): DocxTableNode {
  const rows: DocxTableCellNode[][] = [];
  for (const trEl of childElements(tblEl, 'tr')) {
    const cells: DocxTableCellNode[] = [];
    for (const tcEl of childElements(trEl, 'tc')) {
      const tcPr = firstChild(tcEl, 'tcPr');
      let colSpan = 1;
      let shading: string | undefined;
      if (tcPr) {
        const gs = firstChild(tcPr, 'gridSpan');
        const gsVal = gs ? Number(attrByLocalName(gs, 'val')) : 1;
        if (Number.isFinite(gsVal) && gsVal > 1) colSpan = gsVal;
        const shd = firstChild(tcPr, 'shd');
        if (shd) {
          shading = normalizeHexColor(attrByLocalName(shd, 'fill'));
        }
      }
      const paragraphs: DocxParagraphNode[] = [];
      for (const pEl of childElements(tcEl, 'p')) {
        paragraphs.push(parseParagraphElement(pEl, rels).paragraph);
      }
      cells.push({ colSpan, shading, paragraphs });
    }
    if (cells.length > 0) rows.push(cells);
  }
  return { type: 'table', rows };
}

/**
 * Parse a .docx ArrayBuffer into paginated blocks + media blobs (browser DOMParser).
 */
export async function parseDocxArrayBuffer(
  buffer: ArrayBuffer | Uint8Array,
  domParser: DOMParser = new DOMParser()
): Promise<ParsedDocxDocument> {
  const entries = await unzipDocxEntries(buffer);
  const decoder = new TextDecoder('utf-8');

  const docXmlBytes = entries.get('word/document.xml');
  if (!docXmlBytes) {
    throw new Error('Invalid DOCX: word/document.xml missing');
  }
  const docXml = decoder.decode(docXmlBytes);
  const relsBytes = entries.get('word/_rels/document.xml.rels');
  const rels = parseRelsXml(relsBytes ? decoder.decode(relsBytes) : null, domParser);

  const media = new Map<string, { bytes: Uint8Array; mimeType: string }>();
  for (const [entryName, data] of entries) {
    if (entryName.startsWith('word/media/')) {
      media.set(entryName, {
        bytes: data,
        mimeType: mimeTypeForMediaPath(entryName),
      });
    }
  }

  const xmlDoc = domParser.parseFromString(docXml, 'application/xml');
  const bodyEl = Array.from(xmlDoc.getElementsByTagName('*')).find(
    (el) => localName(el) === 'body'
  );
  if (!bodyEl) {
    throw new Error('Invalid DOCX: w:body element not found');
  }

  const pages: DocxBlockNode[][] = [[]];
  const currentPage = () => pages[pages.length - 1];

  for (const child of childElements(bodyEl)) {
    const tag = localName(child);
    if (tag === 'p') {
      const { paragraph, pageBreakAfter } = parseParagraphElement(child, rels);
      if (paragraph.runs.length > 0) {
        currentPage().push(paragraph);
      }
      if (pageBreakAfter && currentPage().length > 0) {
        pages.push([]);
      }
    } else if (tag === 'tbl') {
      const tbl = parseTableElement(child, rels);
      if (tbl.rows.length > 0) {
        currentPage().push(tbl);
      }
    }
  }

  const nonEmptyPages = pages.filter((p) => p.length > 0);
  return {
    pages: nonEmptyPages.length > 0 ? nonEmptyPages : [[]],
    media,
  };
}
