# TranslatePDFOnline 整改执行日志

> 用途：对[项目整改总表](./project-seo-gsc-remediation-plan.md)中的每一步保留“修改前证据 → 变更 → 部署 → 生产验证 → GSC 验证”。  
> 建立日期：2026-10-21  
> 规则：一项任务一条记录；未达到验收条件时，不得标记为“已完成”。

## 状态规范

| 状态             | 使用条件                                        |
| ---------------- | ----------------------------------------------- |
| 计划中           | 已定义范围和验收条件，尚未执行                  |
| 执行中           | 正在修改或验证                                  |
| 等待部署         | 本地验证通过，尚未进入目标环境                  |
| 等待生产         | develop 已验证，尚未发布到生产环境              |
| 等待外部刷新     | 代码和生产验证完成，但依赖 Google 重抓/报表刷新 |
| 需站点所有者操作 | 需要 GSC / GCP / Cloudflare 等账号内操作        |
| 已完成           | 所有验收条件和证据均齐全                        |
| 已回滚           | 变更撤回，并记录原因和回滚验证                  |

## 已执行记录

### EXEC-001 — 修复前 GSC 官方 API 基线

- 日期：2026-10-21
- 关联任务：SEO-001、SEO-004、SEO-005
- 状态：已完成
- 范围：domain property `sc-domain:translatepdfonline.com`；权限 `siteFullUser`。
- 操作：使用服务账号调用官方 Sites、Sitemaps、URL Inspection、Search Analytics API。
- 结果：检查 213 个 URL；154 PASS；59 非 PASS；API 错误 0。
- 非 PASS 构成：52 个 `Crawled - currently not indexed`、6 个 `Alternate page with proper canonical tag`、1 个 `Duplicate, Google chose different canonical than user`。
- Search Analytics：最近完整 28 天 21 点击、当时 1,268 展示；最近完整 90 天 57 点击、9,609 展示。近期展示会因数据新鲜度调整。
- 脱敏产物：`/tmp/translatepdfonline-gsc-2026-10-21-live-api`。
- 结论：修复前基线建立，不能据此代表修复后状态。

### EXEC-002 — 技术 SEO 与公开配置修复

- 日期：2026-10-21
- 关联任务：SEO-001、SEO-004、SEO-005
- 状态：已完成
- 提交：`bf2a3192`（`fix: harden SEO indexing and public config`）。
- 主要变更：统一 canonical/`hreflang`/语言路径；收敛 sitemap；调整 robots/noindex；阻止敏感服务端配置进入公开输出；增加 SEO 测试。
- 本地验证：构建和相关自动测试通过。
- 回滚点：提交的父提交；如回滚，必须重新检查 sitemap、robots、canonical 与公开配置，不能只看构建成功。

### EXEC-003 — develop 环境部署与验证

- 日期：2026-10-21
- 关联任务：部署验证
- 状态：已完成
- 分支 / 提交：`develop` / `bf2a3192`。
- Cloudflare：开发 Web Worker 与开发队列 Worker 构建均成功。
- 验证：开发环境 canonical、robots、sitemap、语言路径和敏感配置检查通过后，才进入生产分支。

### EXEC-004 — 生产部署核对

- 日期：2026-10-21
- 关联任务：部署验证、ENG-002
- 状态：已完成（分支命名整改仍待执行）
- 实际生产分支：`master`，不是 `main`。
- 远端状态：`origin/master` 与 `origin/develop` 均指向 `bf2a3192`。
- Cloudflare：生产 Web Worker 与生产队列 Worker 构建成功；生产部署时间约为 2026-10-21 05:49 UTC。
- 结论：用户所说的“main 已推送”在当前仓库实际对应 `master`；代码已进入生产，但需统一后续口径。

### EXEC-005 — 生产站 HTTP 与 sitemap 全量审计

- 日期：2026-10-21
- 关联任务：SEO-001、SEO-004、SEO-005
- 状态：已完成
- 在线 sitemap：172 个 `<loc>`；双 locale alternate 0。
- 全量页面结果：172/172 返回 200，且 `robots=index, follow`、HTML `lang` 正确、自引用 apex canonical 正确。
- 重定向：HTTP apex 和 `www` 深层链接均单跳 301 到 HTTPS apex，并保留路径与查询参数。
- robots：公开页面允许抓取，API、后台、账号、聊天等内部路径禁止抓取。
- 安全检查：页面公开配置中的敏感字段命中 0。
- 结论：当前生产输出的技术条件通过。

### EXEC-006 — 生产部署后 GSC 官方 API 审计

- 日期：2026-10-21
- 关联任务：SEO-001、SEO-003、SEO-004、SEO-005
- 状态：等待外部刷新
- 生成时间：2026-10-21 06:00:46 UTC。
- URL Inspection：172 个 URL；131 PASS；41 非 PASS；API 错误 0。
- 非 PASS 构成：37 个 `Crawled - currently not indexed`，4 个 `Alternate page with proper canonical tag`。
- 关键证据：172 个 URL 的 `lastCrawlTime` 全部早于本次生产部署；部署后重抓数 0。
- Sitemap API：`submitted=213` 仍是旧快照；同时返回 `indexed=0`、0 error、0 warning，但官方已将 `indexed` 字段标记为 deprecated / do not use，因此不能把它解读为 0 个页面被索引。
- Search Analytics：最近完整 28 天 21 点击 / 1,301 展示 / 1.61% CTR；最近完整 90 天 57 点击 / 9,609 展示 / 0.59% CTR。
- 报告校验：172 URL 与 172 Inspection 一致；报告中无敏感值。
- 脱敏产物：`/tmp/translatepdfonline-gsc-2026-10-21-after-main-bf2a3192`。
- 结论：生产修复有效，但 Google 尚未检查新版本；GSC 不能标记“完全解决”。
- 下一检查：D1 / D3 / D7 / D14。

### EXEC-007 — 建立整改总表与执行日志

- 日期：2026-10-21
- 关联任务：项目治理
- 状态：已完成
- 变更：新增 `project-seo-gsc-remediation-plan.md` 和本日志。
- 覆盖：问题清单、优先级、验收条件、41 个 GSC URL、18 个退出 sitemap 的 URL、产品扩展波次、GSC 复查计划和逐步记录模板。
- 验证：Markdown 差异检查、内部链接和问题 ID 检查通过后完成。

### EXEC-008 — SEO / GEO / 多语言内容层全量审计

- 日期：2026-10-21
- 关联任务：SEO-002、SEO-003、SEO-006、SEO-007、SEO-008、CNT-001、CNT-003、CNT-004、I18N-001、I18N-002、GEO-002、GEO-003、GEO-004
- 状态：已完成
- 范围：仓库内容、172 个生产 sitemap URL、结构化数据、GSC Search Analytics、多语言 JSON/MDX。
- 生产结果：172/172 返回 200；title 缺失 0；description 缺失 4；H1 数量异常 12；og:title 缺失 3；Twitter Card 缺失 0；JSON-LD 解析错误 0。
- 多语言结果：9 个非英语合同对比页存在可见英文模块；9 个非英语首页缺页面级 metadata；德/西/俄 pricing 结构仍与当前英文不一致。
- 内容事实：26 个文件存在 no-signup/no-account 类陈述，和 54 处登录要求冲突；14 个 locale 文件仍提到实际未支持的 Norwegian。
- 内链：公开内容存在 53 处 `www` 绝对链接。
- GEO 抓取：Googlebot、OAI-SearchBot、ChatGPT-User 访问首页均返回 200。
- Search Analytics：优先意图仍为 PDF 翻译、JPG to Word、PDF to Text；优先市场以美国、印度、菲律宾、德国、俄罗斯、西班牙等为主。
- 结论：技术 SEO 基础通过；内容事实、OCR 页语义、多语言本地化和实体可信度进入 P0/P1 整改。

### EXEC-009 — 建立 GSC 控制台手册和场景化本地化计划

- 日期：2026-10-21
- 关联任务：项目治理、SEO/GEO、多语言
- 状态：已完成
- 交付：`gsc-console-operation-guide.md`、`seo-geo-multilingual-audit-plan.md`。
- GSC 手册：包含 sitemap、URL Inspection、实时测试、请求索引、Pages 导出、验证修复、Search Analytics、CWV、结构化数据、D1/D3/D7/D14 和关闭标准。
- 多语言计划：使用“用户—文档—场景—痛点—能力—限制—CTA”brief，要求事实核对和母语审校，禁止逐句直译和关键词替换。
- 下一步：先执行安全密钥轮换和 GSC sitemap/代表 URL 操作，再启动 Phase A 功能事实清理。

### EXEC-010 — `/docs/upload` 重定向与 GSC 状态专项核验

- 日期：2026-10-21
- 关联任务：SEO-001、SEO-004、SEO-005
- 状态：等待外部刷新
- 本次范围：`https://www.translatepdfonline.com/docs/upload` 与 apex 规范 URL。
- 修改前证据：GSC 显示 `www` URL“网页会自动重定向”，最后抓取时间为 2026-08-12 20:39:17；引荐来源包含多语言 `/docs/upload` 页面。
- 现场验证：`www` URL 单跳 301 到 `https://translatepdfonline.com/docs/upload`；apex 返回 200、允许索引、使用 apex 自引用 canonical，并包含在当前 sitemap。
- 判断：`www` URL 不应独立收录，“网页会自动重定向”是预期状态；需要检查的是 apex URL。当前 GSC 抓取早于修复部署，不能以历史状态否定现有代码。
- 代码处置：本项不需要为 `www` URL取消重定向；本批同时清理公开内容中的 `www` 绝对内链，减少继续产生旧主机信号。
- GSC 后续：站点所有者在 domain property 中重新提交 sitemap，对 apex URL 执行实时测试并请求一次收录；D1/D3/D7/D14 复查 `lastCrawlTime`。
- 验收结论：代码/现场条件通过，Google 层等待重抓。

### EXEC-011 — SEO / GEO / 多语言 P0 内容整改批次

- 日期：2026-10-21
- 关联任务：CNT-FACT、CNT-001、CNT-003、CNT-004、CNT-005、SEO-002、SEO-006、SEO-007、SEO-008、I18N-001、I18N-002、GEO-004
- 状态：等待外部刷新
- 本次范围：产品事实基线、10 个 locale 的 OCR/首页/工具/定价内容、合同对比页、博客、docs、legal 内链和 SEO 内容契约。
- 明确不包含：Google 重抓结果、母语人工审校、品牌 About/Methodology/Security 页面、业务漏斗埋点、PDF 压缩/合并功能、de/es/ru pricing 旧 schema 完整迁移。
- 修改前证据：OCR 10 个 locale 无服务端 H1；9 个首页无页面级 metadata；4 个 docs description 为空；博客双 H1/OG 不完整；`www` 内链、Norwegian、免登录、固定赠送积分、固定费率和合同 CLM 夸大陈述仍存在。
- 变更内容：
  - 新建 `product-facts.md`，锁定语言、登录、积分、费率、格式、大小、保留和规范域名。
  - 为 OCR Translator 增加独立 locale metadata、服务端 H1、场景和限制模块。
  - 补 9 个首页 metadata；补 docs description；修博客双 H1、OG/Twitter 和 BlogPosting。
  - 合同对比页改为真实“两份文档差异定位 + 人工复核”场景，移除 CLM、认证和未经验证的效率承诺。
  - 清除公开内容中的 Norwegian、免登录、无条件赠送积分和 `www` 内链；非英语关联模块完成本地化。
  - 顶部注册赠送横幅读取后台开关和数量；关闭或数量无效时不显示。
  - pricing 每页积分在服务端按当前运行时配置注入，静态内容不再写死 10。
  - 新增 SEO 内容合同，阻止上述事实错误回归。
- 本地验证：locale JSON 全量解析通过；`pnpm test:seo` 13/13；`pnpm exec tsc --noEmit` 通过；`pnpm build` 通过，203/203 静态页面生成成功。
- 实际 HTML 抽查：`/zh/ocrtranslator`、`/fr/ocrtranslator`、`/zh/pricing`、`/ru/contract-comparison` 均只有 1 个 H1；title/canonical 存在；可见正文无未替换 `{creditsPerPage}`，无抽样免登录陈述。
- 工具链备注：独立 ESLint 命令因仓库缺少 ESLint 9 配置而无法启动；生产构建内置 lint/type 阶段与 TypeScript 检查通过。新增 ENG-003 跟踪，不伪报 lint 通过。
- 分支 / 提交：实现提交 `2c9e859f`，记录提交 `c49263ef`；截至 2026-10-27 均已进入 `origin/develop` 与 `origin/master`。
- Cloudflare 部署证据：dev Worker 于 2026-10-21 07:57:31 UTC 生成新部署并切换流量；部署前最后版本时间为 05:48:38 UTC。
- dev 验证：`/zh/ocrtranslator`、`/fr/ocrtranslator`、`/ru/contract-comparison`、`/zh/pricing` 均返回新内容、自引用 dev canonical 和单一 H1；OCR title 已独立；无可见 `{creditsPerPage}`、免登录承诺或旧 CLM 营销定位。俄语页保留“本工具不替代 CLM 或法律复核”的限制说明，属于事实边界而非能力宣称。
- 生产验证：2026-10-27 对当前 38 个非 PASS URL 全量检查，全部返回 200、`index,follow`、单 H1、自引用 canonical；生产已包含本批内容修复。
- GSC 验证：PASS 从 131 增至 134；`/es/docs/ocr-workbench`、`/ja/pdf-to-text` 在生产修改后重抓并恢复；仍有页面需要内容扩充或继续重抓。
- 验收结论：代码与生产层完成，Google 层等待后续抓取；不能把剩余未收录全部归因为本批失败。
- 回滚方式：回滚本批独立提交；不得回滚上一批 canonical/sitemap/robots 安全修复。
- 下一动作：继续按单一内容模板分批整改，并执行 GSC D1/D3/D7/D14。

### EXEC-012 — 2026-10-27 GSC 官方 API 复查

- 日期：2026-10-27
- 关联任务：SEO-001、SEO-003、SEO-004、SEO-005
- 状态：已完成
- 本次范围：domain property `sc-domain:translatepdfonline.com`；当前 sitemap 的 172 个 URL；Search Analytics 最近完整 28/90 天。
- 明确不包含：GSC“网页索引”界面全部历史 URL；本次没有控制台写操作，也没有调用 Google Indexing API。
- 官方 API 权限：`siteFullUser`。
- Sitemap API：`submitted=172`、`indexed=0`、0 error、0 warning、`lastDownloaded=2026-10-21T06:59:18.394Z`；`indexed` 为弃用字段，不作为全站收录数。
- URL Inspection：172 个 URL；134 PASS；38 非 PASS；API 错误 0。
- 非 PASS 构成：36 个 `Crawled - currently not indexed`；2 个 `Alternate page with proper canonical tag`。
- 相对 2026-10-21：恢复 `/docs/ocr-workbench`、`/docs/upload`、`/es/docs/ocr-workbench`、`/ja/pdf-to-text`；新增 `/de/docs/ocr-workbench`。
- 重抓后仍未收录：`/de/pdf-to-text`、`/es/docs`、`/fr/docs`、`/it`、`/it/pricing`、`/ja`，因此不能继续统一标记为“只需等待”。
- Search Analytics：2026-09-27 至 2026-10-24 为 17 点击 / 1,187 展示 / 1.43% CTR；2026-07-27 至 2026-10-24 为 57 点击 / 9,734 展示 / 0.59% CTR。
- 线上技术关联：38/38 非 PASS URL 返回 200、`index,follow`、单 H1、自引用 canonical；技术故障 0。
- 脱敏报告：`/tmp/translatepdfonline-gsc-2026-10-27-after-production-c49263ef-retry`；校验 172 URL = 172 Inspection，且无敏感值。
- 验收结论：上批修复带来净改善；SEO-005 的 sitemap 刷新已完成；剩余任务以内容质量、母语复核和重抓验证为主。
- 下一动作：按一个模板一个批次扩充内容，先处理 OCR 集群，再处理多语言 docs 首页。

### EXEC-013 — 多语言 OCR 内容集群扩充

- 日期：2026-10-27
- 关联任务：SEO-003、SEO-006、CNT-002、GEO-003、GEO-004
- 状态：生产已验证，等待 Google 重抓
- 本次范围：10 个 locale 的 `/ocrtranslator` 可见内容与 FAQ JSON-LD；10 份 `/docs/ocr-workbench` 指南；SEO 内容合同。
- 明确不包含：新 OCR 功能、费率调整、压缩/合并空壳页、第二个内容模板、生产请求收录、人工母语终审。
- 修改前证据：GSC 新增 `/de/docs/ocr-workbench` 未收录；`/es/ocrtranslator`、`/ja/ocrtranslator`、`/ru/ocrtranslator` 仍未收录；原 OCR 指南仅约 42–96 个空格分词，页面可见语义区仅有简介、场景和限制三个短模块。
- 场景 brief：扫描论文、供应商文件、技术手册与纸质档案；任务为“识别 → 校对 → 翻译 → 导出”，并明确复杂表格、手写、低清扫描、特殊字体和加密 PDF 的边界。
- 变更内容：新增 4 步工作流、校对清单、PDF/Markdown/HTML 输出说明、登录与约 7 天保留边界、4 组 FAQ、产品事实复核日期和指南内链；指南补充准备、逐步操作、导出、故障边界与隐私说明。
- 多语言原则：10 个语言分别按对应文档场景写作；产品事实一致，但问法、例子和语序不复用英文原句；未引入固定积分、免登录、无限能力或完美版式承诺。
- 自动合同：新增每个 locale 的 workflow/review/outputs/privacy/FAQ/复核日期/指南长度和导出格式检查。
- 本地验证：JSON 全部可解析；`pnpm test:seo` 14/14；`pnpm exec tsc --noEmit` 通过；`pnpm build` 通过，203/203 静态页面生成成功；`git diff --check` 通过。
- 实现提交：`31613085`（`feat: expand multilingual OCR content`）。
- Cloudflare 部署证据：`35bd27aa` 推送 `origin/develop` 后自动触发；dev 队列 Worker 构建于 2026-10-27 02:22:14 UTC 成功，dev Web Worker 构建于 02:23:56 UTC 成功。
- dev 验证：10 个 `/ocrtranslator` 与 10 个 `/docs/ocr-workbench` 共 20/20 返回 200、自引用 dev canonical、单 H1；新语言内容和指南标记存在；页面包含 FAQ JSON-LD；无未替换翻译键。
- 生产验证：10 个 `/ocrtranslator` 与 10 个 `/docs/ocr-workbench` 共 20/20 返回 200、自引用生产 canonical 和单 H1；流程首尾步骤、4 项 FAQ 与各语言复核日期均存在。
- GSC 验证：2026-10-27 10:07 UTC 的官方 API 仍显示 `/de/docs/ocr-workbench`、`/es/ocrtranslator`、`/ja/ocrtranslator`、`/ru/ocrtranslator` 未收录；对应 `lastCrawlTime` 全部早于本次生产部署，因此状态为等待新抓取，不归因于当前版本。
- 回滚方式：独立回滚 `31613085`；不会影响既有 canonical、sitemap、robots 和 OCR 功能代码。
- 下一动作：在 GSC 对四个代表 URL 执行实时测试并各请求一次收录；按 D1/D3/D7/D14 复查 `lastCrawlTime`。

### EXEC-014 — OCR 任务工作台被 SEO 内容下推

- 日期：2026-10-27
- 关联任务：SEO-006、产品可用性回归
- 状态：生产已验证
- 本次范围：`/ocrtranslator` 的普通落地页、`task` 任务恢复态和 `document` 文档恢复态；所有会跳转到该工作台的入口。
- 明确不包含：OCR 识别/翻译算法、任务数据、编辑器功能、营销内容删除、生产发布。
- 修改前证据：生产 URL `/ocrtranslator?task=...` 在工作台上方继续显示 “Translate scanned PDFs with OCR / Useful for / Before you start”，截图中工作台整体被下推约一个首屏内容区高度。
- 根因：`page.tsx` 无条件在 `OcrTranslatePageClient` 前后渲染落地页 SEO 内容；固定视口的 OCR shell 未区分内容浏览态与任务操作态。
- 同类入口审计：`/pdf-to-text`、`/image-to-text`、`/upload` 和历史任务均跳转到同一个 `/ocrtranslator?task=...`，因此共享本次修复；`/translate` 仅重定向到 OCR 路由；其他转换页未使用相同 `task` 工作台结构，未发现同类下推问题。
- 变更内容：服务器读取查询参数；仅非空 `task` 或 `document` 进入工作台模式，并移除首屏、FAQ JSON-LD 和底部说明，同时输出 `noindex,nofollow`；普通 `/ocrtranslator` 及仅含语言预选参数的 URL 保留完整 SEO/GEO 内容和原 canonical。
- 本地验证：SEO 合同 15/15；TypeScript 通过；生产构建通过并生成 203/203 静态页面，OCR 路由按请求动态渲染；浏览器验证普通页 H1 存在、`task`/`document` 工作台 H1 不存在、工具区直接位于主内容顶部。
- 实现提交：`4d1ca2ef`（`fix: preserve OCR workbench viewport`），已推送 `origin/develop`。
- Cloudflare 部署证据：dev 队列 Worker 构建于 2026-10-27 02:51:19 UTC 成功，dev Web Worker 构建于 02:52:07 UTC 成功。
- dev 验证：普通 `/ocrtranslator` 保留 1 个 H1 和落地页内容；英文 `task`、`document` 与中文 `task` 三种工作台 URL 均为 0 个落地页 H1/H2，任务区直接进入加载态；任务 URL 为 `noindex,nofollow`，canonical 指向对应语言的无参数 `/ocrtranslator`。
- 生产验证：用户提供的真实 `/ocrtranslator?task=...` URL 为 0 个落地页 H1/H2，输出 `noindex,nofollow`，canonical 指向无参数 `/ocrtranslator`；营销内容不再占用工作台首屏。
- 回滚方式：回滚本次独立提交；不影响 OCR API、任务状态或文档数据。
- 下一动作：产品侧继续抽样已登录任务的编辑、滚动与导出交互；SEO 内容下推问题已完成生产验收。

### EXEC-015 — 十种语言首页 SEO / GEO 事实与结构整改

- 日期：2026-10-27
- 关联任务：SEO-003、CNT-001、SEO-002、GEO-002、GEO-003、PERF-001
- 状态：生产已验证，等待 Google 重抓
- 本次范围：10 个 locale 首页文案、H1 高亮逻辑、首页步骤模块、图片替代文本、Organization JSON-LD 与 SEO 内容合同。
- 明确不包含：生产发布、GSC 请求收录、About/Team/Methodology/Security 页面、原创效果测试数据、人工母语终审、PDF 压缩/合并功能和首页包体优化。
- 修改前证据：英文首页 H1 被拼成 `Translate PDF OnlineFree AI-powered PDF translation online`；启用轮播时五个操作步骤仍在隐藏网格中重复输出；首页反复使用 `translate PDF online`，FAQ 有 13 项；十种语言存在“免费”“全部在浏览器处理”“保持原始布局”“游客可处理”等与实际产品不一致或过强的表述；语言统计仍为 `8+`；Organization description 使用 Free 与绝对版式承诺，`sameAs` 只指向站点自身。GSC 2026-10-27 基线中 `/es`、`/it`、`/ja` 为 `Crawled - currently not indexed`。
- 变更内容：
  - 高亮文本只有在确实属于标题时才拆分 H1，避免标题与旧高亮词拼接。
  - 轮播和网格改为互斥渲染，消除同一组步骤的重复可见 DOM。
  - 10 个 locale 分别改写首页 title、description、H1、场景、限制、登录/积分、后端处理、保留期、OCR 和版式边界；支持语言数统一为实际的 10。
  - 首页 FAQ 从 13 项收敛为 6 个可核对问题，不再把同义关键词扩展成问答。
  - 9 个非英文首页清理“账号或游客”旧描述，统一为实际的账号处理流程；翻译按各语言文档场景组织，不逐句复制英文。
  - Organization JSON-LD 改为可验证的产品描述，并使用网站已公开的 X 与 GitHub 资料；没有虚构评分、客户数或认证。
  - 泛化的 `introduce`、`benefits`、`usage` 图片 alt 在渲染时回退到本地化的区块或条目标题。
  - 新增首页真实性、H1 高亮、FAQ 数量、语言数量、重复步骤、图片 alt 与 Organization 数据的回归合同。
- 本地验证：`pnpm test:seo` 18/18；`pnpm exec tsc --noEmit` 通过；`pnpm build` 通过并生成 203/203 静态页面；构建后的英/西/意/日/中页面均为单 H1，英文五个流程步骤在可见 DOM 中各出现 1 次；`git diff --check` 通过。
- 实现提交：`c8b0b2de`（`fix: strengthen multilingual homepage SEO`），已推送 `origin/develop`。
- Cloudflare 部署证据：dev 队列 Worker 与 dev Web Worker 的 GitHub 检查均为 `completed/success`；完成时间分别为 2026-10-27 09:44:13 UTC 与 09:44:57 UTC。
- dev 验证：10/10 locale 首页返回新版本；title 与 locale 内容一致；每页只有 1 个正确 H1；五个操作步骤各只输出 1 次；FAQ JSON-LD 为 6 项；Organization 包含公开 X 与 GitHub 资料；旧 `Free AI-powered PDF translation online` 不再出现。
- 生产验证：10/10 locale 首页 title、H1、五步流程、6 项 FAQ JSON-LD、Organization 与 canonical 均通过；旧 Free H1 不再出现。`master` 提交 `9cd4f298` 的生产 Web/队列 Worker 均成功。
- GSC 验证：2026-10-27 10:07 UTC 官方 API 中 `/es`、`/it`、`/ja` 仍为 `Crawled - currently not indexed`，`lastCrawlTime` 分别为 2026-08-04、2026-10-23、2026-10-23，均早于本次生产部署；普通网页不能使用 Indexing API，本批不宣称收录已解决。
- 回滚方式：独立回滚 `c8b0b2de`；不会影响 OCR API、任务数据、canonical、robots 或 sitemap 路由注册表。
- 下一动作：在 GSC 对 `/es`、`/it`、`/ja` 做实时测试和一次人工请求收录，按 D1/D3/D7/D14 复查；继续 docs 首页、pricing、GEO 证据与性能批次。

### EXEC-016 — `9cd4f298` 生产部署与 GSC 官方 API 复查

- 日期：2026-10-27
- 关联任务：SEO-001、SEO-003、SEO-004、SEO-005、SEO-006、EXEC-013、EXEC-014、EXEC-015
- 状态：生产部署完成，Google 重抓待观察
- 本次范围：`master` 最新提交、Cloudflare 生产部署、10 个首页、20 个 OCR 内容页/指南、真实 OCR 任务 URL、sitemap、robots、规范跳转和 GSC 只读 API。
- Cloudflare 证据：`master` 指向 `9cd4f298`；生产队列 Worker 于 2026-10-27 09:59:55 UTC 成功，生产 Web Worker 于 10:01:59 UTC 成功；同次 dev Web/队列检查也成功。
- 生产现场：10/10 首页为正确单 H1，五步各输出 1 次，FAQ JSON-LD 为 6 项，Organization 有两个公开资料链接；20/20 OCR 内容页/指南为 200、单 H1、自引用 canonical；真实任务 URL 无营销 H1/H2、为 `noindex,nofollow`；sitemap 为 172 个 apex URL且无 `www`；robots 指向正确 sitemap 并未屏蔽 OAI-SearchBot。
- 重定向遗留：`http://www.translatepdfonline.com/docs/upload?probe=...` 当前经过 `http www → https www → https apex` 两次 301，路径和查询参数保留，最终 200。HTTPS `www` 和 HTTP apex 各自为单跳；合并 HTTP+www 需要 Cloudflare Redirect Rule，不在本批代码中擅自修改。
- GSC API：生成时间 2026-10-27T10:07:23.991Z，property `sc-domain:translatepdfonline.com`，权限 `siteFullUser`；172 Inspection，134 PASS，36 个 `Crawled - currently not indexed`，2 个 `Alternate page with proper canonical tag`，API 错误 0。
- Sitemap API：1 个 sitemap，`submitted=172`、0 error、0 warning，`lastDownloaded=2026-10-21T06:59:18.394Z`；弃用的 `indexed=0` 不作为全站收录数。
- Search Analytics：最近完整 28 天 17 点击 / 1,187 展示 / 1.43% CTR；最近完整 90 天 57 点击 / 9,734 展示 / 0.59% CTR。
- 对比上次报告：4 个 URL 的 `lastCrawlTime` 更新，索引结论没有变化；重点首页/OCR URL 均尚未抓取本次 10:01 UTC 后版本。
- 脱敏报告：`/tmp/translatepdfonline-gsc-2026-10-27-after-production-9cd4f298`；报告校验通过，172 URL = 172 Inspection，四个文件权限均为 600，无敏感值。
- 验收结论：生产部署成功；Google 层属于等待重抓，不能把 38 个历史非 PASS 状态解释为本次上线失败。
- 下一动作：站点所有者在 GSC 中重新提交现有 sitemap；对 `/es`、`/it`、`/ja` 及四个 OCR 代表 URL 做实时测试并各请求一次收录；D1/D3/D7/D14 复查。

### EXEC-017 — 十种语言 docs 首页任务导航重构

- 日期：2026-10-27
- 关联任务：SEO-003、CNT-001、CNT-002、GEO-003
- 状态：dev 已验证，等待生产
- 本次范围：10 个 locale 的 `/docs` 首页、产品事实表和 SEO 内容合同。
- 明确不包含：工具功能开发、生产发布、GSC 请求收录、AGPL 法律判断、品牌方法/安全独立页和人工母语终审。
- 修改前证据：`/es/docs`、`/fr/docs` 在 2026-10-25 重抓后仍未收录；旧 docs 首页包含不存在的 `/translate/upload` 入口、未来语言扩展承诺、游客/会话历史暗示，以及 FastAPI、DeepSeek、Celery、ECS 等未纳入稳定产品事实合同的实现描述；部分语言只列出 8 种语言。
- 场景 brief：用户先按“翻译 PDF、OCR、提取文本、图片识别、版本对比”选择任务，再查看登录/积分、扫描质量、页面范围、输出复核、后端处理、HTTPS 与约 7 天保留边界。
- 变更内容：10 个语言分别重写 title、description 和 6 个任务区块；使用当前 locale 的工具、指南和法律链接；列出实际 10 种语言；删除错误入口、未来承诺、游客暗示和不稳定实现细节；增加可见产品事实复核日期。
- 自动合同：要求每个 locale 有本地化 `/ocrtranslator`、五份指南、隐私/条款链接和复核日期；阻止 `/translate/upload`、`www`、未来语言扩展和未稳定技术栈描述回归。
- 本地验证：`pnpm test:seo` 19/19；`pnpm exec tsc --noEmit` 通过；`pnpm build` 通过并生成 203/203 静态页面；10 个 docs 首页构建结果均为单 H1、6 个 H2、正确本地化链接、无旧声明；`git diff --check` 通过。
- 实现提交：`cb9f167a`（`docs: rebuild multilingual documentation hubs`），已推送 `origin/develop`。
- Cloudflare dev：队列 Worker 于 2026-10-27 10:19:54 UTC 成功，Web Worker 于 10:20:25 UTC 成功。
- dev 验证：10/10 `/docs` 首页返回新 title 与单 H1、6 个任务区块、本地化工具/指南链接、自引用 dev canonical 和 `2026-10-27` 复核日期；旧路由、`www` 与不稳定技术栈词均未出现。
- 生产 / GSC：尚未执行；不宣称 `/es/docs`、`/fr/docs` 已改善。
- 回滚方式：独立回滚 `cb9f167a`；不影响工具 API、用户文件、路由索引策略或上一批首页/OCR 修复。
- 下一动作：产品事实与母语抽样通过后合入生产；生产后优先检查 `/es/docs`、`/fr/docs`、`/it/docs`、`/ja/docs` 并按 D1/D3/D7/D14 复查。

### EXEC-018 — 2026-11-24 GSC 官方 API 与生产现场复查

- 日期：2026-11-24
- 关联任务：SEO-001、SEO-003、SEO-004、SEO-005、EDGE-001
- 状态：已完成（Google 索引继续监测）
- 本次范围：domain property `sc-domain:translatepdfonline.com`；当前 sitemap 的 172 个 URL；Search Analytics 最近完整 28/90 天；44 个非 PASS URL 的生产现场；主机重定向链。
- 明确不包含：GSC“网页索引”界面全部历史 URL、控制台写操作、Google Indexing API、Cloudflare Redirect Rule 修改。
- 官方 API：权限 `siteFullUser`；172 Inspection；128 PASS；44 非 PASS；API 错误 0；44 个状态全部为 Google 原文 `Crawled - currently not indexed`。
- 对比 2026-11-02：PASS 153 → 128，非 PASS 19 → 44；5 个旧问题恢复，30 个页面从 PASS 变为非 PASS。30 个中 19 个有新的抓取时间，11 个没有新抓取，只能记为存储状态变化。
- Sitemap API：`submitted=172`、`indexed=0`、0 error、0 warning、`lastDownloaded=2026-11-15T00:16:25.665Z`；弃用的 `indexed` 字段不作为全站收录数。
- Search Analytics：2026-10-25 至 2026-11-21 为 28 点击 / 2,155 展示 / 1.30% CTR；最近完整 90 天为 69 点击 / 6,815 展示 / 1.01% CTR。
- 生产关联：44 个 URL 最终全部确认 200、自引用 canonical、允许索引、单 H1、位于 sitemap；`/es/docs/pdf-to-text` 首次并发检查瞬时失败，单独复核后通过。
- 重定向遗留：`http://www.../docs/upload?probe=20261124` 仍为两次 301 后到 HTTPS apex，路径和查询参数保留，最终 200；EDGE-001 未解决。
- 脱敏产物：`/tmp/translatepdfonline-gsc-2026-11-24-current`、`/tmp/translatepdfonline-gsc-live-2026-11-24.json`；主报告验证 172 URL = 172 Inspection，未写入敏感值。
- 验收结论：没有新的技术索引类型故障；未收录数量回升不能解释为 sitemap/canonical 失效，重点转为语言集群、内容模板和 Google 重新评估。
- 下一动作：部署 EXEC-019 后只对确认变更的代表 URL做实时测试和一次请求收录；导出 GSC 页面索引 CSV补齐 API 数据缺口。

### EXEC-019 — 多语言内链、首页 CLS、GEO 事实边界与 Lint 基线

- 日期：2026-11-24
- 关联任务：I18N-003、PERF-001、GEO-005、ENG-003、SEO-003
- 状态：dev 已验证，等待生产
- 本次范围：27 份本地化 MDX、顶部促销条、语言建议、`llms.txt`、SEO 合同、ESLint 9 flat config 与少量正确性修复。
- 明确不包含：平均扩写 44 个 GSC 页面、PDF 压缩/合并功能、Cloudflare 规则、GSC 请求收录、服务账号密钥轮换、历史 lint warning 全量清零。
- 修改前证据：德/希/西/法/意/日/韩/俄/中文每种语言各 13 个无 locale 内链，共 117 个；移动 PSI CLS 0.298；两个顶部组件在 hydration 后测量高度并修改全局 header/sidebar；`llms.txt` 使用绝对版式保留；`pnpm lint` 因缺少配置无法启动。
- 变更内容：
  - 117 个内链全部指向当前语言路径，覆盖 contract comparison、image to text、PDF to text 三组指南。
  - 新增扫描全部本地化 MDX 的语言集群合同，禁止无 locale 内链回归。
  - 顶部促销条改为首屏稳定的普通文档流内容；已关闭状态在首屏绘制前隐藏；语言建议改为右下固定浮层；移除动态占位、ResizeObserver 和全局 header/sidebar 改写。
  - `llms.txt` 改为 layout-aware / best effort，补充登录、复杂扫描、版式、保留期和政策链接边界。
  - 新增 ESLint 9 flat config；修复本批发现的条件 Hooks、动态模块变量命名和 HOC display name 等正确性问题；高存量 `any` 规则暂不阻断。
- 本地验证：SEO 合同 22/22；TypeScript 通过；ESLint 542 个文件、0 error、309 warning；生产构建通过；构建产物 161 个静态路由与 11 个动态路由；locale-less 内链复核为 0。
- 构建后冒烟：本地生产服务的 `/`、`/de/docs`、`/es/docs/pdf-to-text`、`/llms.txt` 均返回 200；前三个 HTML 页面均为单 H1，canonical 存在；`llms.txt` 输出新的 best-effort 边界和政策链接。
- 分支 / 提交：`develop` 提交 `f2aae3ae`（`fix: improve multilingual SEO and page stability`），已推送 `origin/develop`。
- Cloudflare 部署证据：`f2aae3ae` 的 dev Web Worker 构建成功，队列 Worker 首次构建失败；相同配置的本地 dry-run 可成功生成约 7.8 MB bundle并识别三类绑定。文档提交 `982ed963` 触发的 dev Web Build `09ed8856-7612-4a60-a511-36789440e50e` 与队列 Build `2c15c431-f126-4b36-832e-c3bdd9ffc48b` 随后均成功，第一次队列失败确认为偶发构建。
- dev 现场验证：首页、德语 PDF to Text 指南、西语 Image to Text 指南、OCR 任务态与 `llms.txt` 均为 200；HTML 代表页 canonical 正确；普通页面单 H1，任务态 0 个营销 H1 且为 `noindex,nofollow`；德语/西语代表指南无跨回默认语言的工具内链。
- dev 性能验证：移动 PageSpeed Lab 两次结果的 CLS 为 0.096 / 0.048，性能评分 90 / 95，LCP 均为 1.2 秒；整改前记录为 CLS 0.298。dev 的 SEO 分数 69 由环境级 `noindex,follow` 影响，不作为生产 SEO 评分。
- 生产验证：未执行。
- GSC 验证：本批部署前不请求收录，不宣称 44 个问题已经改善。
- 回滚方式：分别回滚 MDX 内链、通知组件、`llms.txt` 与 lint 配置；不修改用户数据、API 协议、sitemap 路由数量或 canonical 生成。
- 下一动作：完成生产合入决定；生产部署后复测首页 CLS、117 个本地化内链合同和代表 URL，再按 D1/D3/D7/D14 观察 GSC 新抓取。

### EXEC-020 — GSC 本地密钥文件权限复核

- 日期：2026-11-24
- 关联任务：SEC-001
- 状态：需站点所有者操作
- 修改前证据：`glmusr.env` 为 `0644 root:root`，包含 GSC、Cloudflare、R2 等环境变量；文件已被 Git 忽略且当前 Git 历史检查未显示该文件被跟踪。
- 操作：尝试将权限改为 0600；当前执行用户不是文件所有者，系统返回 `Operation not permitted`，未绕过所有权或复制密钥。
- 验收结论：文件权限问题尚未解决；GSC API 可读只证明当前密钥有效，不能证明旧密钥已在 Google Cloud 撤销。
- 下一动作：由 root/文件所有者执行 `chmod 600 /android/glmusr/translatepdfonline/glmusr.env`，随后在 Google Cloud IAM 撤销旧服务账号密钥并更新安全存储。

### EXEC-021 — `f2aae3ae` / `982ed963` Cloudflare dev 构建核验

- 日期：2026-11-24
- 关联任务：EXEC-019、PERF-001、部署回归
- 状态：已完成
- 本次范围：`develop` 提交 `f2aae3ae` 的 GitHub Check、Cloudflare dev Web/队列构建状态和队列 Worker 本地打包。
- 明确不包含：生产发布、Cloudflare 运行时变量修改、Queue consumer 重绑、GSC 请求收录。
- 修改前证据：同一提交触发两个 Cloudflare dev 检查；Web 成功，队列失败；失败检查只返回 Build ID，没有 annotation 或错误正文。
- 验证内容：dev Web Worker `0417039b-5f53-434e-8a8b-b792fc17dee4` 为 `completed/success`；dev 队列 Worker `024cb180-35f6-4ba6-be86-39f16749fb2a` 为 `completed/failure`；本地队列 dry-run 成功，bundle 约 7.8 MB / gzip 约 1.7 MB，三类绑定均正确识别。
- 重试记录：通过 GitHub Checks API对原 Cloudflare check suite 发起 re-request，接口返回 201但未创建新 Check Run；随后 `982ed963` 的正常分支推送创建两个新 Build，Web 与队列均成功。
- 日志限制：第一次失败的 Cloudflare日志未能通过现有 Builds API令牌读取，浏览器连接也受桌面应用版本限制；没有猜测错误原因，也没有为掩盖外部故障而修改 Worker 代码。
- 验收结论：同一队列代码本地 dry-run 与下一次 Cloudflare Build 均成功，第一次失败按偶发构建关闭；dev Web 和队列均已部署。
- 下一动作：生产合入前保留 Build ID 作为审计证据；若同项目连续出现两次同类失败，再升级为 Cloudflare 构建设置/权限专项。

### EXEC-022 — 首页 CLS 与 dev 代表页回归

- 日期：2026-11-24
- 关联任务：PERF-001、I18N-003、GEO-005、SEO-006
- 状态：dev 已完成，等待生产
- 本次范围：dev 首页两次移动 PSI、代表多语言指南、OCR 任务态和 `llms.txt`。
- 现场结果：两次移动 Lab CLS 为 0.096 / 0.048，性能评分 90 / 95，LCP 均为 1.2 秒；整改前记录为 CLS 0.298。两次主要剩余机会均为约 113 KiB 未使用 JavaScript。
- SEO 解释：dev 环境统一输出 `noindex,follow`，因此 Lighthouse SEO 为 69；这是防止开发环境被索引的预期设置，不代表生产页 metadata/canonical 失败。
- 页面结果：首页、两份本地化指南、OCR 任务态、`llms.txt` 全部 200；代表 HTML 页面 canonical正确；普通页单 H1；任务态无营销 H1且为 `noindex,nofollow`；德语和西语代表指南无跨 locale 工具内链。
- 验收结论：CLS 修复在两次 dev Lab 测试中均进入良好阈值；语言集群、GEO 边界和任务态回归通过。
- 下一动作：生产发布后对真实首页重复 3 次移动 PSI并取中位数；继续按约 113 KiB 未使用 JavaScript 机会拆分首屏包体。

### EXEC-023 — 中英文页面产品重构与 PDF 合并/压缩

- 日期：2026-11-30
- 执行人：Codex
- 关联任务：PROD-001、CNT-001、CNT-002、GEO-001、SEO-003
- 状态：生产已验证，等待 Google 首次抓取
- 本次范围：英文、中文首页与导航；PDF 合并、PDF 压缩真实功能；英文、中文 PDF 转文字、图片转文字、JPG/照片转 Word、PDF 转 Word/Excel/Markdown 的主要内容事实整改；sitemap、结构化数据、`llms.txt` 与自动测试。
- 明确不包含：其他八种语言重构；拆分/页面整理/JPG↔PDF；生产部署；GSC 请求收录；品牌 About/Methodology/Security 页面；签名法律能力。
- 修改前证据：首页仍按单一翻译工具组织；导航无基础 PDF 工具；七类转换页出现“任意文件、免费、秒级、完整保留版式、印章/手写全部保留”等与登录、积分、服务器处理和 OCR 边界冲突的陈述；Wave 1 压缩/合并仍为待执行。
- 市场证据：Smallpdf、iLovePDF、Adobe Acrobat、PDF24 官方目录均覆盖合并、压缩、拆分、页面整理和图片互转；完整调研与波次写入 `page-content-product-rebuild-plan.md`。
- 变更内容：首页改为按任务选择的 PDF 工作区；导航增加 PDF Tools；合并支持 2–20 文件排序并在浏览器本地生成；压缩提供保留文字、均衡图像、强力图像三种明确取舍；新工具仅发布英文、中文；七类转换页去除主要绝对承诺并增加复核边界。
- 影响 URL：`/`、`/zh`、`/merge-pdf`、`/zh/merge-pdf`、`/compress-pdf`、`/zh/compress-pdf`，以及英文、中文七类 OCR/转换落地页。
- 隐私与功能边界：合并和压缩不上传本站服务器、不要求登录或积分；图像压缩候选文件只有在更小时才采用，采用后会移除可选择文字和交互内容；任何压缩模式都不会交付比源 PDF 更大的结果；重建 PDF 可能不保留书签、表单行为、附件或数字签名。
- 本地验证：`pnpm exec tsc --noEmit` 通过；PDF 工具测试 6/6；SEO/内容合同 25/25；`git diff --check` 通过；生产构建成功并生成 207/207 静态页面（原 203 页 + 新增 4 页）。独立 ESLint 仍受仓库既有缺失 `eslint-plugin-react-hooks` 影响，构建记录了同一 ENG-003 工具链问题，但编译、类型、静态生成和退出码均成功。
- 页面输出回归：`/zh`、`/zh/merge-pdf`、`/zh/compress-pdf` 返回 200；新页面单 H1、SoftwareApplication/FAQ JSON-LD 存在；`/fr/merge-pdf` 与 `/fr/compress-pdf` 返回 404；本地 sitemap 只新增英文、中文四个工具 URL。开发配置按预期输出 dev canonical 和 `noindex,follow`。
- 真实浏览器回归：两份测试 PDF 合并后为 3 页，结果 Blob 和 `merged-document.pdf` 下载属性有效；保留文字压缩完成并在无收益时返回原文件；首次强力图像压缩发现 1.1 KB 源文件生成 22 KB 候选文件，随后增加所有模式“不交付更大文件”保护并重新部署；复测显示 1.1 KB → 1.1 KB、返回原文件、下载文件名有效，浏览器控制台无错误或警告。
- 分支 / 提交：`develop`；实现提交 `75210a9b`，验证文档提交 `2db05cde`，压缩回退修复提交 `6bda7361`。
- Cloudflare 部署证据：`6bda7361` 的 dev Web Build `80c9ff9d-e445-445d-8e6e-dbea4b387f64` 与队列 Build `4c6f8e19-52e0-429d-8e5b-ffb7bcf2a13b` 均为 `completed/success`；dev 页面已出现最新输出保护文案并通过功能回归。
- 生产验证：已随 `64f74b5c` 进入 `master`；合并/压缩英文、中文四个 URL 的 200、canonical、robots、单 H1、结构化数据、sitemap 与真实功能验证通过，详见 EXEC-025。
- GSC 验证：合并/压缩英文、中文四个 URL 均为 `URL is unknown to Google`、无 `lastCrawlTime`；sitemap 已重提交，等待控制台实时测试和首次抓取。
- 验收结论：代码、内容、dev、生产技术输出和功能闭环均通过；Google 层仍等待首次抓取，不宣称已收录。
- 回滚方式：回滚本批独立提交；新 URL 将退出 sitemap，既有 OCR/翻译功能代码不受影响。
- 下一动作：站点所有者在 GSC 对四个 URL 逐一执行实时测试并各请求一次收录；按 D1/D3/D7/D14 记录 `lastCrawlTime`。

### EXEC-024 — 全局工具注册表、PDF 拆分与页面整理

- 日期：2026-11-30
- 执行人：Codex
- 关联任务：PROD-001、CNT-001、SEO-003、GEO-001、产品 Wave 0 / Wave 1B
- 状态：生产已验证，等待 Google 首次抓取
- 本次范围：英文、中文全局导航与首页入口；全局 PDF 工具注册表；PDF 拆分、PDF 页面整理真实功能；sitemap、`llms.txt`、结构化数据、相关工具内链和自动测试。
- 明确不包含：其他八种语言；`/pdf-tools` 聚合页；JPG↔PDF、水印、页码、保护/解锁；生产分支；GSC 写操作；Cloudflare 控制台变量变更。
- 修改前证据：英文、中文顶部同时存在只有两个入口的 PDF Tools 与七个入口的 Convert & OCR，中等桌面宽度导航拥挤；首页首屏公告、工具网格和底部 CTA 重复展示合并/压缩；工具路径散落在 locale JSON、SEO 路由、页头实心页列表、`llms.txt` 和测试；拆分与页面整理尚无功能闭环。
- 变更内容：
  - 新建全局工具注册表，集中声明工具状态、路径、语言、处理位置、访问方式、导航顺序、首页/页脚/sitemap/LLM 可见性、限制与输出风险。
  - 英文、中文导航合并为一个 Tools / 工具菜单，并分为“本地 PDF 工具 / 转换与 OCR”；首页移除新品公告与重复底部入口，六个任务入口加入拆分和页面整理。
  - 拆分支持多个页码组、逐页拆分、本地 ZIP 打包、范围/大小/页数/文件签名校验。
  - 页面整理支持 PDF.js 本地缩略图、原生拖动与方向按钮排序、多选旋转、删除、复制、提取和完整保存；提取不会改变完整列表。
  - 四个本地工具均只发布英文、中文；sitemap 和 `hreflang` 从注册表生成；`llms.txt` 与相关工具内链同步真实处理边界。
- 影响 URL：`/`、`/zh`、`/split-pdf`、`/zh/split-pdf`、`/organize-pdf`、`/zh/organize-pdf`，以及英文、中文全局页头。
- 功能与隐私边界：新工具单文件 50 MB、100 页；处理、缩略图和 ZIP 均留在当前浏览器；无需账户或积分；加密/受损文件不支持；输出重建后书签、附件、表单、链接、图层或数字签名可能改变或丢失。
- 本地验证：`pnpm exec tsc --noEmit` 通过；PDF 工具测试 9/9；SEO/内容合同 25/25；生产构建成功并生成 211/211 静态页面，新增四个英文/中文路由均完成 SSG。`unzip -t` 对本地生成的双文件 ZIP 返回 0 error。真实浏览器使用四页 PDF 验证：`1-2, 4` 生成 2 个 PDF 的 2.4 KB ZIP；页面整理生成 4 个缩略图，旋转并复制两页后为 6 页，提取第 1/3 页得到 2 页 PDF，继续编辑、移动并删除所选页后保存为 4 页 PDF；Blob URL 和下载文件名有效。单一 Tools 菜单按两组显示，首页六个任务入口无旧新品公告。构建仍记录仓库既有的 `eslint-plugin-react-hooks` 缺失提示，但编译、类型、静态生成和退出码成功。
- 分支 / 提交：`develop` / `b7699a37`（`feat: add local PDF split and page organizer`），已推送 `origin/develop`；用户未跟踪的根目录 `translatepdfonline.sh` 未修改、未提交。
- Cloudflare 部署证据：dev Web Build `c287c298-e17e-4ca0-bb68-7c3efb177d22` 与 dev Queue Build `5db50339-6de6-42c1-b239-08fd0fa3b9f6` 均为 `completed/success`，完成时间分别为 2026-11-30 09:57:15 UTC 与 09:56:34 UTC。
- dev 现场验证：英文/中文首页和四个新 URL 均为 200；`/fr/split-pdf` 为 404；dev 按预期输出 `noindex, follow`、dev 自引用 canonical 和单 H1；sitemap 只发布英文、中文的拆分/整理 URL。真实浏览器在 Cloudflare dev 上重复 `1-2, 4` 拆分，得到 2 个 PDF 的 2.4 KB ZIP；页面整理完成 4 页预览、旋转/复制至 6 页、提取 2 页、继续编辑、移动/删除后保存 4 页，两个下载文件名均有效；首页单一 Tools 菜单按“Local PDF tools / Convert & OCR”分组显示。
- 生产验证：已随 `64f74b5c` 进入 `master`；拆分/整理英文、中文四个 URL 的 200、canonical、robots、单 H1、结构化数据、sitemap 与真实功能验证通过，详见 EXEC-025。
- GSC 验证：拆分/整理英文、中文四个 URL 均为 `URL is unknown to Google`、无 `lastCrawlTime`；sitemap 已重提交，等待控制台实时测试和首次抓取。
- 验收结论：代码、内容、SEO 合同、dev、生产技术输出和功能闭环均通过；Google 层仍等待首次抓取。
- 回滚方式：独立回滚本批提交；拆分与页面整理会退出导航、首页、sitemap 和 `llms.txt`，既有合并、压缩、OCR 与翻译任务数据不受影响。
- 下一动作：站点所有者在 GSC 对四个拆分/整理 URL 逐一执行实时测试并各请求一次收录；下一产品波次评审 JPG↔PDF。

### EXEC-025 — PDF 工具生产发布、八页验收与 GSC 官方 API 复查

- 日期：2026-12-01
- 执行人：Codex
- 关联任务：PROD-DEP、PROD-001、SEO-001、SEO-003、SEO-005、GEO-001、PERF-001
- 状态：代码/生产已完成；GSC 等待已登录控制台操作和 Google 外部刷新
- 本次范围：核对 `develop` 与生产 `master` 差异；发布已通过 dev 验收的中英文页面重构、合并/压缩/拆分/页面整理、全局工具注册表；Cloudflare 生产构建；八个工具 URL 现场验收；GSC 180 URL 全量只读审计与 sitemap 重提交。
- 明确不包含：其他八种语言工具页；JPG↔PDF、水印、页码、保护/解锁；GSC 页面索引报告 CSV 导出；用 Google Indexing API 提交普通网页；未登录情况下代替站点所有者点击“请求编入索引”。
- 分支证据：`origin/master` 的 `29bafa9f` 是 `origin/develop` 的直接祖先；待发布范围为 `75210a9b`、`2db05cde`、`6bda7361`、`2b27a221`、`b7699a37`、`64f74b5c` 六个连续提交，无其他分支提交。`master` 使用 `--ff-only` 快进到 `64f74b5c` 并推送 `origin/master`；用户未跟踪的根目录 `translatepdfonline.sh` 未修改、未提交。
- Cloudflare 生产部署证据：Web Build `e4005ee3-b907-4778-9822-32fb5cbd2d74` 于 `2026-12-01T01:12:42Z` 完成；队列 Build `4425c6f5-e4d3-46e3-8971-83932647233e` 于 `2026-12-01T01:11:46Z` 完成；两者均为 `success`。
- 八页生产技术验证：`/merge-pdf`、`/zh/merge-pdf`、`/compress-pdf`、`/zh/compress-pdf`、`/split-pdf`、`/zh/split-pdf`、`/organize-pdf`、`/zh/organize-pdf` 全部为 HTTP 200、`index, follow`、单 H1、正确 `lang`、自引用 apex canonical、无 `X-Robots-Tag: noindex`、输出 `SoftwareApplication` 与 `FAQPage`，且精确位于 sitemap。`/fr/split-pdf` 按预期为 404。`http://translatepdfonline.com/split-pdf?probe=1` 单跳 301 到 HTTPS 并保留路径/查询。
- 生产功能验证：合并工具读取两个 PDF、支持重排并生成 3 页 `merged-document.pdf`；压缩工具对 1.7 KB 已优化四页 PDF 返回同尺寸结果，明确不交付更大候选文件；拆分工具用 `1-2, 4` 生成 2 个 PDF 的 2.4 KB ZIP；整理工具生成 4 个缩略图，旋转/复制两页后为 6 页，提取第 1/3 页生成 2 页 PDF，继续编辑、移动、删除后保存为 4 页 PDF。所有结果均有当前生产域的 Blob URL 和明确下载文件名。
- GSC 官方 API 结果：报告生成时间 `2026-12-01T01:23:32.543Z`；属性 `sc-domain:translatepdfonline.com`；权限 `siteFullUser`；180 URL / 180 Inspection；137 PASS；43 非 PASS；0 API 错误。43 个问题由 35 个 `Crawled - currently not indexed` 和 8 个 `URL is unknown to Google` 组成。在相同 172 旧 URL 口径下，11 个恢复为 PASS，2 个回退，净改善 9 个；新回退为 `/it/contract-comparison` 和 `/ru/docs/contract-comparison`。
- GSC 与现场关联：43/43 当前非 PASS URL 实时返回 200、`index, follow`、单 H1、正确语言/hreflang、自引用 canonical 并位于 sitemap；所以八个新页选择“恢复/争取索引并等待首次抓取”，35 个旧问题选择“不再做技术代码修改，按内容和集群整改或等待重抓”。
- sitemap 写操作：已通过官方 Search Console API 对现有 `https://translatepdfonline.com/sitemap.xml` 执行重提交，返回 HTTP 204；`lastSubmitted` 更新为 `2026-12-01T01:27:29.416Z`。`lastDownloaded` 仍为 `2026-11-26T06:48:06.978Z`，因此接口暂时仍显示旧的 `submitted=172`，记为等待 Google 重新下载，不是提交失败。
- 审计产物：`/tmp/translatepdfonline-gsc-2026-12-01-after-prod-64f74b5c`；`raw.json`、`urls.json`、`issues.csv`、`PLAN_ZH.md` 均为 0600；验证为 180 URL = 180 Inspection，无敏感值。报告位于仓库外，不提交 Git。
- 控制台限制：官方 API 不支持普通网页“请求编入索引”。内置浏览器未登录 Google；Chrome 可控配置受桌面应用网络策略/扩展配置限制，无法安全接管已登录 GSC。本次没有绕过登录；八个 URL 已逐项写入 `gsc-console-operation-guide.md`，状态为“需站点所有者操作”。
- 验收结论：产品、代码、Cloudflare 生产部署、八页 SEO 输出和四类功能闭环已完成；GSC 的站点地图重提交已完成；八个 URL 尚未首次抓取，不宣称已收录或 GSC 已完全解决。
- 回滚方式：如生产功能出现回归，使用新的 revert 提交撤销对应功能批次，不重写历史；新 URL 同步退出导航、sitemap 和 `llms.txt`。sitemap 重提交无需回滚，不应删除成功记录。
- 下一动作：（1）站点所有者按操作手册对八个新 URL 逐一实时测试并各请求一次收录；（2）D1/D3/D7/D14 复跑官方 API，只在 `lastCrawlTime` 推进后判断结果；（3）优先评审两个新回退合同对比页；（4）生产首页重复 3 次移动 PSI；（5）下一产品波次评审 JPG↔PDF。

## 待执行队列

| 顺序 | 任务 ID  | 下一步                                      | 状态             | 负责人     | 目标时间   |
| ---: | -------- | ------------------------------------------- | ---------------- | ---------- | ---------- |
|    1 | SEC-001  | 文件所有者改为 0600 并撤销旧 GCP 密钥       | 需站点所有者操作 | 待指定     | 立即       |
|    2 | PROD-DEP | 将已通过 dev 的当前功能批次合入生产         | 已完成           | Codex      | 2026-12-01 |
|    3 | PERF-001 | 生产首页 3 次移动 PSI并继续拆分未使用 JS    | 待执行           | Codex      | D0–D1      |
|    4 | SEO-001  | 对八个新工具 URL 逐一实时测试、请求一次收录 | 需站点所有者操作 | 站点所有者 | 立即       |
|    5 | SEO-001  | 导出 GSC 页面索引 CSV 并补充 API 审计       | 需站点所有者操作 | 待指定     | D0–D1      |
|    6 | EDGE-001 | 将 HTTP+www 两跳收敛为 Cloudflare 单跳      | 待执行           | 待指定     | 第 1 周    |
|    7 | I18N-001 | 完成德/西/俄 pricing 现行 schema 本地化     | 执行中           | 待指定     | 第 1 周    |
|    8 | GEO-003  | 以真实证据建设方法、安全、样例内容          | 计划中           | 待指定     | 第 2–3 周  |
|    9 | ENG-003  | 分批清理 309 个 warning 并接入 CI           | 执行中           | 待指定     | 第 1–2 周  |
|   10 | PROD-001 | Wave 1 生产已完成；下一轮评审并启动 JPG↔PDF | 下一轮           | Codex      | 下一轮     |

## 新记录模板

复制本节，为每个独立任务建立记录：

```text
### EXEC-NNN — 标题

- 日期：YYYY-MM-DD
- 执行人：
- 关联任务：
- 状态：计划中 / 执行中 / 等待部署 / 等待外部刷新 / 需站点所有者操作 / 已完成 / 已回滚
- 本次范围：
- 明确不包含：
- 修改前证据：
- 变更内容：
- 影响文件 / URL：
- 本地验证：
- 分支 / 提交：
- Cloudflare 部署证据：
- 生产验证：
- GSC 验证（含 lastCrawlTime）：
- 验收结论：
- 回滚方式：
- 下一动作 / 日期：
```

## 每次提交前检查

- [ ] 本次任务边界明确，没有顺带发布未完成页面。
- [ ] 修改前证据已保存且不含密钥、令牌、用户数据。
- [ ] 文案与产品事实表一致。
- [ ] 本地测试、构建、格式检查通过。
- [ ] 新页面在功能和内容验收前保持 noindex，且不进入 sitemap。
- [ ] Cloudflare 目标分支与环境正确。
- [ ] 生产 URL 的状态码、robots、canonical、`hreflang`、语言和功能已检查。
- [ ] GSC 判断记录最近抓取时间，没有把旧抓取结果归因于新代码。
- [ ] 完成/等待/回滚状态与证据一致。
