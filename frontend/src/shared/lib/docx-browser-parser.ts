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
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  const stream = new Blob([copy])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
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
    const entryName = decoder
      .decode(nameBytes)
      .replace(/\\/g, '/')
      .replace(/^\/+/, '');
    ptr += 46 + fileNameLen + extraLen + commentLen;

    const lowerName = entryName.toLowerCase();
    // Only inflate XML/rels/media entries we actually render
    const needed =
      lowerName === 'word/document.xml' ||
      lowerName === 'word/_rels/document.xml.rels' ||
      lowerName.startsWith('word/media/');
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
      entries.set(lowerName, new Uint8Array(rawSlice));
    } else if (method === 8) {
      entries.set(lowerName, await inflateRaw(rawSlice));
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
  const cleaned = target
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/^\.\.\//, '')
    .toLowerCase();
  if (cleaned.startsWith('word/')) return cleaned;
  return `word/${cleaned}`;
}

function extractMathText(mathEl: Element): string {
  const parts: string[] = [];
  const all = mathEl.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    if (localName(all[i]) === 't' && all[i].textContent) {
      parts.push(all[i].textContent);
    }
  }
  return parts.join('');
}

function extractTextBoxBlocks(
  containerEl: Element,
  rels: Map<string, { target: string; external: boolean }>
): DocxBlockNode[] {
  const blocks: DocxBlockNode[] = [];
  const seen = new Set<Element>();
  const all = containerEl.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (localName(el) !== 'txbxContent' || seen.has(el)) continue;
    seen.add(el);
    collectBlocksFromContainer(el, rels, blocks);
  }
  return blocks;
}

function collectBlocksFromContainer(
  containerEl: Element,
  rels: Map<string, { target: string; external: boolean }>,
  out: DocxBlockNode[]
): void {
  for (const child of childElements(containerEl)) {
    const tag = localName(child);
    if (tag === 'p') {
      const { paragraph, nestedBlocks, pageBreakAfter } = parseParagraphElement(
        child,
        rels
      );
      if (paragraph.runs.length > 0) {
        out.push(paragraph);
      }
      if (nestedBlocks.length > 0) {
        out.push(...nestedBlocks);
      }
      if (pageBreakAfter) {
        out.push({ type: 'pageBreak' });
      }
    } else if (tag === 'tbl') {
      const tbl = parseTableElement(child, rels);
      if (tbl.rows.length > 0) {
        out.push(tbl);
      }
    } else if (tag === 'sdt') {
      const sdtContent = firstChild(child, 'sdtContent');
      if (sdtContent) {
        collectBlocksFromContainer(sdtContent, rels, out);
      }
    } else if (tag === 'AlternateContent') {
      const choice = firstChild(child, 'Choice');
      const fallback = firstChild(child, 'Fallback');
      const beforeLen = out.length;
      if (choice) collectBlocksFromContainer(choice, rels, out);
      if (out.length === beforeLen && fallback) {
        collectBlocksFromContainer(fallback, rels, out);
      }
    }
  }
}

function parseRunElement(
  runEl: Element,
  rels: Map<string, { target: string; external: boolean }>,
  href?: string
): {
  nodes: DocxRunNode[];
  nestedBlocks: DocxBlockNode[];
  hasPageBreak: boolean;
} {
  const nodes: DocxRunNode[] = [];
  const nestedBlocks: DocxBlockNode[] = [];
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

  const processVisualNode = (visualEl: Element) => {
    const txbx = extractTextBoxBlocks(visualEl, rels);
    if (txbx.length > 0) {
      nestedBlocks.push(...txbx);
    }
    const descendants = visualEl.getElementsByTagName('*');
    const seenImages = new Set<string>();
    for (let i = 0; i < descendants.length; i++) {
      const d = descendants[i];
      const dName = localName(d);
      if (dName === 'blip' || dName === 'imagedata') {
        const rId = attrByLocalName(d, 'embed') || attrByLocalName(d, 'id');
        if (rId && rels.has(rId)) {
          const rel = rels.get(rId)!;
          if (!rel.external) {
            const mediaPath = resolveWordMediaPath(rel.target);
            if (!seenImages.has(mediaPath)) {
              seenImages.add(mediaPath);
              nodes.push({ type: 'image', mediaPath });
            }
          }
        }
      }
    }
  };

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
      processVisualNode(child);
    } else if (tag === 'AlternateContent') {
      const choice = firstChild(child, 'Choice');
      const fallback = firstChild(child, 'Fallback');
      const beforeNodes = nodes.length;
      const beforeBlocks = nestedBlocks.length;
      if (choice) processVisualNode(choice);
      if (
        nodes.length === beforeNodes &&
        nestedBlocks.length === beforeBlocks &&
        fallback
      ) {
        processVisualNode(fallback);
      }
    }
  }

  return { nodes, nestedBlocks, hasPageBreak };
}

function parseParagraphElement(
  pEl: Element,
  rels: Map<string, { target: string; external: boolean }>
): {
  paragraph: DocxParagraphNode;
  nestedBlocks: DocxBlockNode[];
  pageBreakAfter: boolean;
} {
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
  const nestedBlocks: DocxBlockNode[] = [];
  let hasInlinePageBreak = false;

  for (const child of childElements(pEl)) {
    const tag = localName(child);
    if (tag === 'r') {
      const parsed = parseRunElement(child, rels);
      runs.push(...parsed.nodes);
      nestedBlocks.push(...parsed.nestedBlocks);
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
        nestedBlocks.push(...parsed.nestedBlocks);
        if (parsed.hasPageBreak) hasInlinePageBreak = true;
      }
    } else if (tag === 'oMath' || tag === 'oMathPara') {
      const mathText = extractMathText(child);
      if (mathText) {
        runs.push({ type: 'text', text: mathText, italic: true });
      }
    } else if (tag === 'sdt') {
      const sdtContent = firstChild(child, 'sdtContent');
      if (sdtContent) {
        for (const rChild of childElements(sdtContent, 'r')) {
          const parsed = parseRunElement(rChild, rels);
          runs.push(...parsed.nodes);
          nestedBlocks.push(...parsed.nestedBlocks);
        }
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
    nestedBlocks,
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

  const allBlocks: DocxBlockNode[] = [];
  collectBlocksFromContainer(bodyEl, rels, allBlocks);

  const pages: DocxBlockNode[][] = [[]];
  for (const blk of allBlocks) {
    if (blk.type === 'pageBreak') {
      if (pages[pages.length - 1].length > 0) {
        pages.push([]);
      }
    } else {
      pages[pages.length - 1].push(blk);
    }
  }

  const nonEmptyPages = pages.filter((p) => p.length > 0);
  return {
    pages: nonEmptyPages.length > 0 ? nonEmptyPages : [[]],
    media,
  };
}
