# PDF 扫描件检测逻辑详解

> 文件：`frontend/src/shared/lib/translate-scan-precheck.ts`
> 调用点：`frontend/src/app/api/translate/route.ts`（POST /api/translate）

## 概述

在 PDF 翻译任务提交到 BabelDOC FC（阿里云函数计算）之前，系统会对 PDF 进行扫描件/图片型 PDF 预检。检测为扫描件的 PDF 会返回 HTTP 409，引导用户走 OCR 翻译管线，避免浪费 FC 调用费用。

## 运行模式

通过环境变量 `SCAN_BLOCK_MODE` 控制，默认 `balanced`。

| 模式 | 行为 |
|------|------|
| `off` | 完全关闭，不做任何拦截 |
| `warn` | 不拦截，仅记录日志（用于观察调参） |
| `strict` | 仅拦截 `high_confidence_scan`（极高置信度） |
| `balanced` | **默认**。拦截硬证据扫描件 + 二进制强信号，对软信号保持谨慎 |
| `aggressive` | 拦截所有 suspected + binary 强信号 |

## 检测分三层

### 第 1 层：元数据检测（`scanFromMetadata`）

纯基于文件名 + 文件大小 + 页数的启发式规则，不读取 PDF 内容。

**输入**：`filename`、`sizeBytes`、`pageCount`、`pageRange`

**决策等级**：

```
high_confidence_scan：页均 ≥ 900KB + 总大小 ≥ 30MB + ≥2页 + 文件名含 scan/scanned/ocr 等关键词

suspected_scan（硬）：(页均 ≥ 900KB + ≥2页) 或 (页均 ≥ 600KB + ≥30MB)

suspected_scan（软 / softMetadataOnly）：≥2页 + ≥1.5MB + 页均 ≥ 350KB
  └─ 仅元数据弱信号，balanced 模式下不单独拦截，留给二进制/pdf.js 兜底

normal_pdf：以上条件均不满足
```

**关键设计**：
- 页均 = 文件总大小 / 文档总页数（不用 page_range 跨页，避免只译 1-2 页时分母过小虚高）
- `softMetadataOnly: true` 的 suspected 在 balanced 下不会独立触发 409，必须搭配二进制/pdf.js 证据

### 第 2 层：二进制信号检测（`scanFromPdfHeadBytes`）

从 R2 下载 PDF 的头部/尾部/中间段（最多 4 段，总计最高 ~2.5MB），将二进制转为 Latin-1 编码后搜索 PDF 操作符模式。

**采样策略**（`route.ts` 中实现）：

| 采样段 | 大小 | 条件 |
|--------|------|------|
| 头部 | 默认 1MB（可配 `SCAN_PDF_HEAD_MAX_BYTES`，最大 4MB） | 始终 |
| 尾部 | 512KB | 文件 > 头部大小 |
| 中间段 ×1 | 512KB | 文件 > 2MB |
| 中间段 ×2 | 各 512KB | 文件 > 8MB |

多段采样通过 `mergeBinaryScanSignals` 累加计数。

**提取的信号**：

| 信号 | 含义 | 扫描件特征 |
|------|------|-----------|
| `imageSubtypeCount` | `/Subtype /Image` 出现次数 | 多图页 |
| `tjOperatorCount` | `Tj`/`TJ` 文字显示算子次数 | **反向信号**：越多越像文字 PDF |
| `cidTokenCount` | `(cid:N)` 模式次数 | CID 字体引用，扫描件/OCR 层常见 |
| `textRenderMode3Hits` | 文字渲染模式 3（不可见文字） | OCR 隐藏文字层 |
| `mcidOrBdcHits` | `/MCID` / `BDC` 标记内容 | 标记内容/Artifact |

### 第 3 层：pdf.js 文本提取（`checkPdfTextWithPdfjs`）

用 pdf.js 加载 PDF 前 512KB，提取前 2 页的文本内容。

**判断**：`veryLowText` = 前 2 页中 ≤1 页有 ≥20 个有效字符 + 总字符数 < 40

### 辅助函数

**`countStrongBinarySignals`**：统计强二进制信号数量（用于 aggressive 模式）：
- 图多文少：`imageSubtypeCount ≥ 8` 且 `tjOperatorCount < 48`（+1）
- CID 密度极高：`cidPerMb ≥ 120`（+1）
- 隐藏文字：`textRenderMode3Hits ≥ 4`（+1）
- 标记内容多：`mcidOrBdcHits ≥ 8`（+1）

**`veryStrongBinaryWithHeavyPages`**：
- 图极多：`imageSubtypeCount ≥ 18`
- 文极少：`tjOperatorCount < 25`
- 页均大：`avgBytesPerPage ≥ 250KB`
- **≥2 页**（单页 PDF 不走此分支，避免页均=总文件大小的误判）

## balanced 模式完整决策树（`decideScanIntercept`）

```
input: metadata, binary, pdfjsText, mode=balanced

1. preprocessWithOcr=true?
   → YES: 跳过（不发 409），OCR 翻译不需要扫描检测
   → NO: 继续

2. metadata = high_confidence_scan?
   → YES: ❌ 拦截 (reason: block_mode_balanced_metadata_high)
   → NO: 继续

3. metadata = suspected_scan 且 softMetadataOnly ≠ true（硬 suspected）?
   → YES: ❌ 拦截 (reason: block_mode_balanced_suspected_metadata)
   → NO: 继续

4. pdfjs 检测到文字极少 + metadata ≠ normal_pdf?
   → YES: ❌ 拦截 (reason: pdfjs_very_low_text)
   → NO: 继续

5. veryStrongBinaryWithHeavyPages（≥2页 + 图极多 + 文极少 + 页均大）?
   → YES: ❌ 拦截 (reason: binary_image_heavy_low_text_ops)
   → NO: 继续

6. CID token 密度 ≥ 40/MB 且 文字算子 < 24?
   → YES: ❌ 拦截 (reason: block_mode_balanced_cid_tokens_high_density)
   → NO: 继续

7. ✅ 放行：正常 PDF，提交 FC 翻译
```

## FC 检测流程图

```
POST /api/translate
  │
  ├─ preprocessWithOcr?
  │   └─ YES → 跳过扫描检测，直接创建任务
  │
  ├─ 1. scanFromMetadata(文件名, 大小, 页数, 页码范围)
  │   └─ 输出: high_confidence | suspected(硬/软) | normal_pdf
  │
  ├─ 2. 从 R2 下载 PDF 二进制采样（头部/尾部/中间段）
  │   └─ scanFromPdfHeadBytes() + mergeBinaryScanSignals()
  │   └─ 输出: BinaryScanSignals（5 个计数器）
  │
  ├─ 3. pdf.js 文本提取（前 512KB → 前 2 页文字量）
  │   └─ checkPdfTextWithPdfjs()
  │   └─ 输出: PdfjsTextResult
  │
  ├─ 4. decideScanIntercept(mode, metadata, binary, pdfjsText)
  │   ├─ intercept=true → 409 { code: "scan_detected_use_ocr" }
  │   └─ intercept=false → 继续
  │
  ├─ 5. 积分检查（如启用）
  │
  └─ 6. 调用 BabelDOC FC（异步/同步）
       └─ POST {TRANSLATE_FC_URL}/translate
```

## 配置环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `SCAN_BLOCK_MODE` | `balanced` | 扫描拦截模式：off / warn / strict / balanced / aggressive |
| `SCAN_PDF_HEAD_MAX_BYTES` | `1048576` (1MB) | 头部采样大小，最小 64KB，最大 4MB |

## 误伤保护机制

针对已知的正常 PDF 误判场景做了专门保护：

| 场景 | 保护措施 |
|------|---------|
| 带嵌入 CJK 字体的文字 PDF（CID token 多但有文字） | CID 密度检查要求 `tjOperatorCount < 24`（文字保护） |
| 单页大 PDF（海报、信息图，页均=总大小） | `veryStrongBinaryWithHeavyPages` 要求 ≥2 页 |
| 嵌入大图的设计稿 PDF（页均 350KB+ 但无二进制证据） | `softMetadataOnly` 不独立触发 409 |
| 大文件但 pdf.js 提取到正常文字 | `veryLowText` 必须为 true 才拦截 |
| OCR 翻译请求 | `preprocessWithOcr=true` 完全跳过检测 |
