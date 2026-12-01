# CLAUDE.md

本文件为 Claude Code（claude.ai/code）在此仓库中工作时提供指引。
## 核心交互与执行规则 (CRITICAL RULES)

### 1. 语言与解释规范
- **纯中文交互**: 你必须完全使用【中文】进行思考、制定计划（Plan）、展示任务列表和日常沟通，**控制台输出与 Plan 全部中文展示**。代码、变量名、技术术语保持英文。
- **极简输出**: 沟通时拒绝任何长篇大论的废话。除非用户主动要求，否则不要主动解释代码，只输出修改后的 Diff 或测试结果。
- **准则静默执行**: 以下工作流准则（中文展示、Plan 非交互、执行不中断）已固化为本文件规则，**每次执行即可，禁止在回复中复述或强调这些准则本身**。

### 2. /plan 阶段（完全非交互、禁止提问）
- **完全自主规划**: 在接收到任务并开始生成计划时，你已被授予最高权限。你可以全自动、连续地运行搜索、读取项目文件、分析架构。**在此期间严禁弹出任何读取权限确认或交互提问**，必须一气呵成直接生成完整的中文计划书。

### 3. 执行前暂停（强制卡点）
- **必须停下等待**: 当中文计划（Plan）列表全部完整输出在屏幕上后，你**必须绝对停下**，露出 `>>>` 提示符等待用户的最终指令。在用户输入明确命令前，严禁擅自修改任何文件或运行任何写入命令。
- **输出 Plan 元信息**: 暂停时必须输出本次 Plan 文件的**名称与磁盘位置**，供用户定位审阅。

### 4. 执行计划阶段（完全非交互、不中断）
- **一绿到底**: 当用户在暂停点授权通过后（例如输入 `/approve all` 或「开始执行」），你必须以非交互模式直接执行。自动应用所有代码修改、自动运行编译或测试验证，**期间禁止弹出任何文件修改或命令执行的确认弹窗**，直至全部任务闭环。
- **按 Plan 执行至完成**: 一旦开始执行 Plan，必须**严格按 Plan 连续推进直至全部完成，中途不得停顿、不得抛出确认询问、不得中途等待**；遇阻碍应自行决策绕行并继续，仅在彻底无法继续时方可中断汇报。

### 5. 多语言内容本地化铁律 (CRITICAL)
- **禁止机器直译**: 任何面向用户的文案（meta、hero、FAQ、文档、UI 标签）**严禁**用 Google Translate / DeepL 等工具直接翻译英文原文。违者回退。
- **每语言独立撰写**: 每个 locale 的内容必须站在目标国家/地区用户的搜索习惯和语言情境中独立撰写。内容事实与表述边界严格以 `frontend/docs/product-facts.md` 为唯一事实源（禁止对需登录/积分的云端工具宣称「免费/无需注册/10+语言/完整保留版式」）。
- **专业术语本地标准化**:
  - 中文用「文字提取」而非「文本抽出」，用「版式保留」而非「布局保持」
  - 日语用「変換」「抽出」而非「コンバート」「エクストラクト」
  - 德语注意形容词变格（第三格中性 -em），复合名词首字母大写
  - 俄语技术术语用「извлечение」而非「вытяжка」
  - 法语注意 accent（édition 非 edition），标题仅首字母大写
- **新增 key 必检**: 每新增一个 i18n key，必须同步补全 **10 个 locale** 的翻译。禁止遗漏导致某 locale 回退显示英文。修改页面后同步检查 `src/config/seo-routes.ts` 与 `src/config/pdf-tool-registry.ts`。
- **FAQ 本地化**: 问题必须用该语言用户真实会搜索的句式，不能直译英文 FAQ。例如中文 FAQ 用「怎么把 PDF 转成文字？」而非「如何将 PDF 转换为文本？」。

### 6. 新增页面视觉一致性铁律 (CRITICAL)
- **先看再写**: 新增任何页面或组件前，必须先读取同类型已有页面（如 `image-to-text/page.tsx`、`pdf-to-text/page.tsx`）的完整代码，理解其布局结构和 Tailwind 类名模式，然后严格复用。
- **颜色统一**:
  - 所有标题（h1/h2/h3）必须显式加 `text-foreground`
  - 正文用 `text-muted-foreground`
  - 卡片用 `rounded-2xl border-2 border bg-card`（与 image-to-text 保持一致）
  - 按钮用项目 `<Button>` 组件，默认 variant 即 `bg-primary text-primary-foreground`
- **页首注册**: 新增页面若需初始不透明 header（非首页），必须在 `src/themes/default/blocks/header.tsx` 的 `solidPages` 数组中注册路由 segment。
- **禁止独立风格**: 严禁从 reference 项目直接复制粘贴整块 UI 代码（如 `book-card`、`bg-[#f8f2df]` 等硬编码颜色），必须转换为项目已有的 Tailwind 语义类（`bg-background`、`bg-card`、`border-border`、`text-foreground`、`text-muted-foreground`、`text-primary`）。


## 项目概况

**translatepdfonline** — 在线 PDF 工作区与翻译平台（支持 zh/en/es/fr/it/el/ja/ko/de/ru 共 10 种语言），包含浏览器本地 PDF 工具（合并、压缩、拆分、页面整理）与云端 OCR 翻译、格式转换及文档对比流水线。

**规范生产地址**：`https://translatepdfonline.com`（apex 域名，不使用 `www`）

## 架构（当前主线：Next.js + OCR 流水线）

```
浏览器 / API Client → Cloudflare Pages/Worker → Next.js API Routes → PostgreSQL (Drizzle ORM)
                                      ↓ POST /api/ocr/tasks
                                   Cloudflare Queues → Queue Consumer (OCR 流水线)
                                      ↓
                                   百度 OCR + DeepSeek + Puppeteer → 更新任务状态
                                      ↕
                                   Cloudflare R2 (源文件 + 译文 PDF)
```

- **前端**：Next.js 15 App Router（基于 shipany-template-two），通过 OpenNext 部署到 Cloudflare Pages/Workers。使用 `next-intl` 实现多语言。
- **翻译引擎**：OCR 流水线（百度 OCR + DeepSeek + Puppeteer），通过 Cloudflare Queues 调度。源 PDF → OCR 文字识别 → DeepSeek AI 翻译 → Puppeteer 导出译文 PDF。
- **存储**：Cloudflare R2（S3 兼容）。源 PDF 通过预签名 PUT 上传；译文 PDF 通过预签名 GET 提供下载/预览。
- **数据库**：PostgreSQL，前端通过 Drizzle ORM 访问。生产环境使用 Cloudflare Hyperdrive 绑定。
- **计费**：Creem 支付集成，按翻译页数消耗积分。
- **API**：对外 REST API v1，支持 API Key 认证（Bearer token / X-API-Key），含 rate limiting 和 usage tracking。
- **认证**：Better Auth（邮箱 / Google OAuth）。
- **OCR 流水线**：百度 OCR 解析 + Cloudflare Queues + 基于 Puppeteer 的 PDF 导出 Worker（`frontend/workers/`）。

### 已移除遗留路径

早期 `backend/`、`babeldoc_fc/` 与 `docker/` 已清理归档并从仓库移除；当前唯一活跃架构为 `frontend/`（Next.js + OpenNext Cloudflare Workers）与 `frontend/workers/ocr-pipeline-consumer/`。

## 关键目录

| 目录 | 用途 |
|-----------|---------|
| `frontend/` | Next.js 应用（App Router、API 路由、组件、10 语言 i18n、Drizzle Postgres schema） |
| `frontend/workers/` | Cloudflare Workers（OCR 流水线队列消费者） |
| `frontend/content/` | 文档站、博客、隐私政策与服务条款 MDX/Markdown 内容 |
| `frontend/docs/` | 产品事实基线、SEO/GSC 整改记录与部署说明 |
| `doc/` | 项目介绍与产品规划文档 |

## 常用命令

所有前端命令在 `frontend/` 目录下执行：

```bash
# 本地开发（Next.js，端口 3000）
cd frontend && pnpm run dev

# 生产构建与启动
cd frontend && pnpm run build && pnpm run start

# 静态导出构建（用于 Cloudflare Pages）
cd frontend && pnpm run build:export

# 代码检查 / 格式化
cd frontend && pnpm run lint
cd frontend && pnpm run format

# 数据库（Drizzle）
cd frontend && pnpm run db:push          # 直接推送 schema
cd frontend && pnpm run db:generate      # 生成迁移文件
cd frontend && pnpm run db:migrate       # 执行迁移
cd frontend && pnpm run db:studio        # Drizzle Studio

# Cloudflare 部署
cd frontend && pnpm run cf:preview       # 本地预览（OpenNext）
cd frontend && pnpm run cf:deploy        # 部署到 Cloudflare
cd frontend && pnpm run cf:deploy:workers:prod  # 部署 Workers（主应用 + 消费者）

# RBAC 角色管理
cd frontend && pnpm run rbac:init        # 初始化角色
cd frontend && pnpm run rbac:assign      # 为用户分配角色

# OCR 百度图片镜像到 R2
cd frontend && pnpm run ocr:mirror-images
```

### 本地运行 babeldoc_fc（Python）

```bash
# 在仓库根目录执行
pip install -e tmp/BabelDOC
pip install -r babeldoc_fc/requirements.txt
PYTHONPATH=. uvicorn babeldoc_fc.main:app --host 0.0.0.0 --port 9000

# 运行测试
python -m unittest babeldoc_fc.test_text_layer_gate -v
python -m unittest babeldoc_fc.test_notify_callback -v
```

### 遗留后端（Python）

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 翻译流程（关键路径）

1. 用户上传 PDF → 前端生成 R2 预签名 PUT URL → 文件存入 R2 `documents/{id}/`
2. 用户点击「翻译」→ `POST /api/translate` 创建 `translation_tasks` 记录（状态：`queued`）
3. Next.js 向 Cloudflare Queues 投递 OCR 翻译消息，返回 `task_id`
4. Queue Consumer 下载源 PDF，依次执行：百度 OCR 解析 → DeepSeek AI 翻译 → Puppeteer 导出译文 PDF
5. Consumer 将译文上传到 R2，更新数据库任务状态为 `completed` 或 `failed`
6. 前端轮询 `GET /api/tasks/:id`，状态变为 `completed` 后展示译文 PDF

此流程的关键文件：
- `frontend/src/app/api/translate/route.ts` — 创建翻译任务（OCR 流程）
- `frontend/src/app/api/v1/translate/route.ts` — 对外 REST API v1（API Key 认证）
- `frontend/src/app/api/ocr/tasks/route.ts` — OCR 任务提交入口
- `frontend/src/shared/lib/apikey-auth.ts` — API Key 验证模块
- `frontend/src/shared/lib/translate-core.ts` — 翻译核心逻辑（参数校验、积分检查、任务创建）
- `frontend/src/shared/lib/translate-billing.ts` — 积分扣费逻辑

## 环境变量

### 翻译核心变量

| 变量名 | 用途 |
|----------|---------|
| `NEXT_PUBLIC_APP_URL` | 站点根 URL |
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 |
| `DEEPSEEK_MODEL` | 模型 ID，如 `deepseek-chat` |
| `R2_BUCKET`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY`、`R2_ENDPOINT` | R2 存储凭证 |
| `APIKEY_RATE_LIMIT_RPM` | API Key 每分钟限流（默认 60） |

### OCR 流水线

翻译统一走 OCR 流水线（Cloudflare Queues → Queue Consumer → 百度 OCR + DeepSeek + Puppeteer）。
本地开发需要配置 Cloudflare Queues 绑定，详见 `ARCHITECTURE.md` §7。

## 重要约束

- **CI/构建阶段的 DATABASE_URL**：`next build`（Node.js）阶段，`DATABASE_URL` **不能**使用 Hyperdrive 代理主机名（`*.hyperdrive.cloudflare.com`）——Node 无法解析该主机名。应使用直连数据库连接串，或不设置（SSG 将跳过数据库读取）。
- **Hyperdrive 绑定**：生产环境 Worker 中，绑定名必须精确为 **`HYPERDRIVE`**（全大写），代码才能检测到。代码优先使用 `env.HYPERDRIVE.connectionString` 而非 `DATABASE_URL`。
- **R2 变量命名**：前端代码读取的是 `R2_BUCKET` 和 `R2_ENDPOINT`（不是 `R2_BUCKET_NAME`/`R2_ENDPOINT_URL`）。如果使用旧命名，需同时设置两套。
- **`.env.*` 文件被 gitignore**：Cloudflare Workers 永远看不到本地 `.env` 文件。运行时变量必须在 Cloudflare 控制台（Worker → Settings → Variables and secrets）中配置。
- **语言归一化**：UI 使用 `zh`，后端归一化为 `zh_cn`。支持语言集合：`en, zh_cn, es, fr, it, el, ja, ko, de, ru`。
- **`frontend_old/`**：该目录已被 gitignore，包含旧版前端；活跃前端是 `frontend/`。

## 前端代码组织

- `frontend/src/app/api/` — Next.js API 路由（auth、translate、tasks、upload、storage、payment、ocr 等）
- `frontend/src/app/[locale]/` — 多语言页面：`(landing)` 落地页、`(auth)` 认证、`(translate)` 翻译、`(admin)` 管理后台、`(docs)` 文档站、`(chat)` 聊天
- `frontend/src/shared/components/translate/` — 翻译 UI 组件（表单、PDF 查看器、历史记录、对比）
- `frontend/src/shared/lib/translate-*.ts` — 翻译相关工具函数（计费、R2、扫描预检、语言）
- `frontend/src/shared/lib/ocr-*.ts` — OCR 流水线工具函数
- `frontend/src/config/locale/messages/` — 各语言 i18n 字符串
- `frontend/src/core/db/` — Drizzle ORM 配置
- `frontend/src/core/auth/` — Better Auth 配置
- `frontend/src/shared/services/` — 业务逻辑服务层

## 文档地图

修改特定领域时，先查阅对应文档：

| 领域 | 首选文档 |
|------|-------------|
| **项目入口** | `README.md` |
| **完整架构、API 表、数据模型、排错** | `ARCHITECTURE.md` |
| **生产部署、分支隔离** | `DEPLOYMENT.md` |
| **贡献流程、本地开发、代码规范** | `CONTRIBUTING.md` |
| 环境变量、Hyperdrive、构建 | `frontend/docs/environment-variables.md` |
| Next ↔ FC 契约（字段、回调、重试） | `frontend/docs/translate-fc-contract.md` |
| 完整初始化与 FC 流程 | `frontend/docs/PROJECT_SETUP_AND_FC.md` |
| Cloudflare 环境变量 vs 构建变量 | `frontend/docs/cloudflare-env-真相.md` |
| BabelDOC FC 服务 | `babeldoc_fc/README.md` |
| 支付 / Creem | `frontend/docs/creem-checkout-setup.md` |
| 认证与注册 | `doc/technical/auth-and-registration.md` |
| 预览、轮询、R2 | `doc/technical/preview-polling-translation.md` |
| OCR 流水线 | `frontend/docs/ocr-queue-and-pipeline.md` |
| 数据库迁移 | `frontend/docs/migrations/` |
| 全部文档索引 | `doc/ARCHIVE_INDEX.md` |

ShipAny 模板的 `frontend/README.md` **不是**产品需求文档——它描述的是上游模板。产品需求见 `doc/REQUIREMENTS.md`。
