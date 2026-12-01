# ARCHITECTURE.md — translatepdfonline 架构文档

## 1. 整体架构

```mermaid
flowchart TB
    subgraph Client["客户端"]
        Browser["浏览器"]
        API_Client["API 客户端\n(Bearer Token / X-API-Key)"]
    end

    subgraph Cloudflare["Cloudflare"]
        Worker["Cloudflare Worker\n(translatepdfonline)"]
        Pages["Cloudflare Pages\n(静态资源)"]
        R2["R2 对象存储"]
        Queue["Cloudflare Queues\n(OCR 流水线)"]
        Consumer["Queue Consumer\n(translatepdfonline-quenues)"]
    end

    subgraph Data["数据层"]
        PG["PostgreSQL\n(Hyperdrive)"]
    end

    Browser --> Worker
    API_Client --> Worker
    Worker --> Pages
    Worker --> PG
    Worker --> R2
    Worker --> Queue
    Queue --> Consumer
    Consumer --> PG
    Consumer --> R2
```

**主线**：Next.js 15 App Router（OpenNext on Cloudflare Workers）+ 浏览器本地 PDF 工具（`pdf-lib` / `pdfjs-dist`）+ 云端 OCR 异步流水线（Cloudflare Queues → 百度 OCR / doc_convert + DeepSeek + Cloudflare Browser Rendering Puppeteer）。

> 历史遗留说明：早期 ECS Python `backend/` 与阿里云 `babeldoc_fc/` 已彻底移除，所有云端翻译统一走 `/ocrtranslator` 与 Cloudflare Queues OCR 流水线；规范生产域名统一为 apex `https://translatepdfonline.com`。

## 2. 翻译流程（OCR 流水线）

```mermaid
sequenceDiagram
    actor U as 用户
    participant FE as Next.js 前端
    participant API as Next.js API Routes
    participant DB as PostgreSQL
    participant R2 as Cloudflare R2
    participant Q as Cloudflare Queues
    participant Consumer as Queue Consumer

    U->>FE: 上传 PDF
    FE->>API: POST /api/upload (presigned PUT)
    API->>R2: 生成预签名上传 URL
    API-->>FE: 返回上传 URL + document_id
    FE->>R2: 直传 PDF

    U->>FE: 点击「翻译」
    FE->>API: POST /api/ocr/tasks
    API->>DB: 创建翻译任务 (status=queued)
    API->>Q: 投递 OCR 翻译消息
    API-->>FE: 返回 task_id

    Q->>Consumer: 消费消息
    Consumer->>R2: GET 源 PDF
    Consumer->>Consumer: 百度 OCR 解析 + DeepSeek AI 翻译 + Puppeteer 导出 PDF
    Consumer->>R2: PUT 译文 PDF
    Consumer->>DB: 更新任务状态 → completed

    loop 轮询
        FE->>API: GET /api/tasks/:id
        API-->>FE: status, progress
    end

    FE->>API: GET /api/tasks/:id/output-preview-url
    API->>R2: 生成预签名 GET URL
    API-->>FE: 返回预览 URL
    FE->>R2: 加载译文 PDF
    FE-->>U: 展示译文预览 + 下载
```

## 3. 前端架构

### 3.1 路由结构（App Router + next-intl）

```
src/app/
├── [locale]/                        # 多语言路由 (zh/en/es/fr/it/el/ja/ko/de/ru)
│   ├── (landing)/                   # 营销落地页
│   ├── (auth)/                      # 登录/注册/找回密码
│   ├── (translate)/                 # 翻译工作台（核心页面）
│   ├── (admin)/                     # 管理后台
│   ├── (docs)/                      # 文档站（MDX）
│   └── (chat)/                      # AI 聊天
├── api/                             # API 路由（不经过 locale）
│   ├── translate/                   # 翻译核心 API
│   │   ├── route.ts                 # POST - 创建翻译任务
│   │   ├── callback/route.ts        # POST - 接收 FC 回调
│   │   ├── dispatch-pending/route.ts# Cron - 重派未完成任务
│   │   ├── invoke-fc.ts             # FC HTTP 客户端
│   │   ├── auth.ts                  # 翻译接口鉴权
│   │   ├── fc-auth.ts               # FC 回调鉴权
│   │   └── billing-config/route.ts  # 计费配置
│   ├── tasks/                       # 任务查询/预览/下载/取消
│   ├── upload/                      # 上传预签名 URL
│   ├── documents/                   # 文档管理/预览/清理
│   ├── auth/                        # 认证（Better Auth）
│   ├── payment/                     # 支付（Creem checkout/webhook）
│   ├── ocr/                         # OCR 任务提交与结果
│   ├── storage/                     # R2 直接操作
│   ├── user/                        # 用户信息/配额
│   └── config/                      # 后台动态配置
├── layout.tsx
├── middleware.ts                     # i18n + 认证 + Cloudflare env 注入
└── not-found.tsx
```

### 3.2 核心目录

| 路径 | 说明 |
|------|------|
| `src/app/api/` | Next.js API 路由（RESTful，全部在 Worker 运行时执行） |
| `src/app/[locale]/` | 多语言页面路由组 |
| `src/shared/components/translate/` | 翻译相关 UI 组件（上传区、语言选择器、PDF 查看器、历史面板、译文对比） |
| `src/shared/components/ui/` | 通用 UI 组件（基于 Radix UI + Tailwind） |
| `src/shared/lib/translate-*.ts` | 翻译业务逻辑（计费、R2 操作、扫描预检、语言处理） |
| `src/shared/lib/ocr-*.ts` | OCR 流水线逻辑 |
| `src/shared/services/` | 业务服务层（支付处理、积分管理、订单） |
| `src/shared/hooks/` | 共享 React Hooks |
| `src/shared/contexts/` | React Context（认证状态等） |
| `src/core/db/` | Drizzle ORM 配置与数据库连接 |
| `src/core/auth/` | Better Auth 配置 |
| `src/core/i18n/` | next-intl 路由与配置 |
| `src/core/rbac/` | 基于角色的权限控制 |
| `src/config/` | 应用配置（DB schema、UI 主题、翻译 UI 样式、locale messages） |
| `src/extensions/` | 扩展集成（支付、邮件、AI、分析、客服、存储） |

### 3.3 关键 API 路由表

| 方法 | 路径 | 用途 | 鉴权 |
|------|------|------|:----:|
| `POST` | `/api/translate` | 创建翻译任务 + 调用 FC | Bearer/临时 |
| `POST` | `/api/translate/callback` | 接收 FC 完成回调 | FC Secret |
| `POST` | `/api/translate/dispatch-pending` | Cron：重派停滞任务 | Cron Secret |
| `GET` | `/api/tasks/:id` | 查询任务详情与状态 | Bearer/临时 |
| `GET` | `/api/tasks/:id/view` | 任务预览数据（含 presigned URL） | Bearer/临时 |
| `GET` | `/api/tasks/:id/output-preview-url` | 译文预览 URL | Bearer/临时 |
| `POST` | `/api/tasks/:id/cancel` | 取消任务 | Bearer |
| `POST` | `/api/upload` | 获取 R2 预签名上传 URL | Bearer/临时 |
| `GET` | `/api/documents/:id/preview-url` | 源文档预览 URL | Bearer/临时 |
| `POST` | `/api/documents/cleanup-expired` | Cron：清理过期文档 | Cron Secret |
| `GET` | `/api/config` | 获取后台动态配置 | Bearer/公开 |
| `POST` | `/api/payment/checkout` | 创建支付订单 | Bearer |
| `POST` | `/api/payment/webhook` | Creem Webhook | Creem 签名 |
| `POST` | `/api/ocr/tasks` | 提交 OCR 任务到队列 | Bearer |
| `GET` | `/api/user/profile` | 用户信息与配额 | Bearer |

### 3.4 多语言（i18n）

- **框架**：`next-intl` v4
- **支持语言**：`zh`（中文）、`en`（English）、`es`（Español）、`fr`（Français）、`it`（Italiano）、`el`（Ελληνικά）、`ja`（日本語）、`ko`（한국어）、`de`（Deutsch）、`ru`（Русский）
- **翻译 UI 语言对**（上传/翻译选择）：`en, zh, es, fr, it, el, ja, ko, de, ru`
- **消息文件**：`src/config/locale/messages/{locale}/`，按命名空间分目录（`translate/`、`pages/`、`common/` 等）
- **MDX 内容**：`frontend/content/` 下多语言文档（条款、日志、文档首页）

## 4. babeldoc_fc 服务

### 4.1 概述

部署在阿里云函数计算（FC）上的 Python FastAPI 服务，是整个翻译流程的执行引擎。

- **入口**：`babeldoc_fc/main.py` — FastAPI app，暴露 `POST /translate` 和 `GET /health`
- **编排**：`babeldoc_fc/run_translate.py` — BabelDOC + DeepSeek 调用封装，含重试与语言门闸
- **配置**：`babeldoc_fc/config.py` — 从环境变量读取 DeepSeek / R2 / FC Secret

### 4.2 请求契约（`POST /translate`）

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `task_id` | string | 否 | 任务 ID，用于日志和回调 |
| `source_pdf_url` | string | 是 | 源 PDF 的 R2 预签名 GET URL |
| `output_object_key` | string | 是 | 译文 PDF 写入 R2 的键（如 `translations/{task_id}/output.pdf`） |
| `source_lang` | string | 是 | 源语言代码（归一化前，如 `zh`） |
| `target_lang` | string | 是 | 目标语言代码 |
| `page_range` | string | 否 | 页码范围（如 `"1-10"`），不传则全文 |
| `callback_url` | string | 否 | 完成后回调的 Next.js URL |

鉴权：请求头 `X-Babeldoc-Secret`（与 `TRANSLATE_FC_SECRET` 一致）

### 4.3 回调契约（`POST callback_url`）

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `task_id` | string | 是 | 任务 ID |
| `status` | string | 是 | `completed` 或 `failed` |
| `output_object_key` | string | 否 | 成功时译文 R2 key |
| `error_code` | string | 否 | 失败时的错误码（`scan_detected_use_ocr`、`no_paragraphs` 等） |
| `error_message` | string | 否 | 失败时的错误描述 |
| `translated_page_count` | int | 否 | 成功时建议必填，用于按页扣分 |
| `suggest_try_ocr` | bool | 否 | 译后门闸命中时提示 OCR |

### 4.4 语言归一化

| UI 语言码 | FC 归一化 |
|-----------|-----------|
| `zh` | `zh_cn` |
| `en` | `en` |
| `es` | `es` |
| `fr` | `fr` |
| `it` | `it` |
| `el` | `el` |
| `ja` | `ja` |
| `ko` | `ko` |
| `de` | `de` |
| `ru` | `ru` |

### 4.5 FC 调用模式

| 模式 | 请求头 | Next.js 行为 | 适用场景 |
|------|--------|-------------|----------|
| **异步（默认）** | `X-Fc-Invocation-Type: Async` | 等待 FC 网关 ACK（默认 25s 超时）即返回 | 生产环境 |
| **同步（调试）** | 无 | 等待完整翻译完成（长超时） | 本地排错 |

通过环境变量 `TRANSLATE_FC_INVOCATION_TYPE=sync` 切换同步模式。

### 4.6 译后语言层门闸

FC 翻译完成后会检查输出 PDF 的文字层质量：

- **正常**：回调 `status=completed`，不带额外提示
- **文字层过少**：仍回调 `completed`（译文已上传 R2），但附带 `suggest_try_ocr: true`，前端展示 OCR 建议提示
- **硬错误**（无输出 PDF、下载失败等）：回调 `failed`

相关环境变量（babeldoc_fc 侧）：`BABELDOC_MIN_VALID_CHARS_TOTAL`、`BABELDOC_MIN_VALID_CHARS_PER_PAGE`、`BABELDOC_MIN_EXTRACTABLE_PARAS_PER_PAGE` 等，详见 `babeldoc_fc/README.md`。

## 5. 数据模型

### 5.1 核心表

#### users
| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `email` | VARCHAR(255) | 邮箱（可空，OAuth 可能有） |
| `display_name` | VARCHAR(128) | 显示名 |
| `preferred_locale` | VARCHAR(8) | 偏好语言，默认 `en` |
| `is_temporary` | BOOLEAN | 是否临时用户（访客模式） |
| `quota_pages_total` | BIGINT | 总配额页数，默认 5 |
| `quota_pages_used` | BIGINT | 已用配额 |
| `password_hash` | VARCHAR(255) | bcrypt 密码哈希（邮箱注册） |
| `avatar_url` | VARCHAR(512) | 头像 URL |
| `created_at` | DATETIME | 注册时间 |

#### documents
| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `user_id` | UUID → users | 上传用户 |
| `object_key` | VARCHAR | R2 对象键（如 `documents/{id}/file.pdf`） |
| `filename` | VARCHAR | 用户上传的文件名 |
| `size_bytes` | BIGINT | 文件大小 |
| `page_count` | BIGINT | PDF 总页数 |
| `status` | VARCHAR(32) | `uploaded` / `expired` |
| `expires_at` | DATETIME | 过期时间（上传后 7 天） |
| `created_at` | DATETIME | 上传时间 |

#### translation_tasks
| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `user_id` | UUID → users | 发起用户 |
| `document_id` | UUID → documents | 源文档 |
| `source_lang` | VARCHAR(8) | 源语言 |
| `target_lang` | VARCHAR(8) | 目标语言 |
| `page_range` | VARCHAR | 页码范围（如 `"1-10"`，空=全文） |
| `status` | VARCHAR(32) | `queued` → `processing` → `completed` / `failed` / `cancelled` |
| `error_code` | VARCHAR(64) | 失败错误码 |
| `error_message` | VARCHAR(512) | 失败描述 |
| `output_object_key` | VARCHAR(512) | 译文 R2 键 |
| `output_primary_path` | VARCHAR(1024) | 本地译文路径（非 FC 模式） |
| `source_slice_object_key` | VARCHAR(512) | 源页切片 R2 键 |
| `preprocess_with_ocr` | BOOLEAN | 是否 OCR 预处理 |
| `progress_stage` | VARCHAR | 当前进度阶段 |
| `fc_next_attempt_at` | DATETIME | FC 重试时间 |
| `fc_dispatch_attempt_count` | INT | FC 提交次数 |
| `credit_consume_id` | VARCHAR | 积分消耗记录 ID |
| `credits_estimated` | INT | 预估消耗积分 |
| `credits_charged` | INT | 实际扣除积分 |
| `billing_error` | VARCHAR | 计费异常信息 |
| `post_complete_hint` | VARCHAR | 完成后提示（如 `suggest_try_ocr`） |
| `created_at` / `updated_at` | DATETIME | 时间戳 |

#### wallets（积分钱包）
| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `user_id` | UUID → users | 用户 |
| `balance` | BIGINT | 可用积分 |
| `frozen_balance` | BIGINT | 冻结积分 |

**积分表**（`credit` / `credit_transactions`）：Drizzle schema 管理，记录每次积分增减、来源（充值/订阅/消费）、过期时间。

## 6. 存储架构（Cloudflare R2）

### 6.1 对象键命名规范

| 路径模式 | 内容 |
|----------|------|
| `documents/{document_id}/{filename}` | 用户上传的源 PDF |
| `translations/{task_id}/output.pdf` | FC/Worker 翻译后的译文 PDF |
| `translations/{task_id}/source_pages.pdf` | 翻译时按 page_range 提取的源页切片 |
| `temp/{task_id}/source.pdf` | 临时上传的源文件（OCR 输出等） |
| `ocr/{task_id}/...` | OCR 解析结果 JSON 和图片 |

### 6.2 预签名 URL 流程

- **上传**：前端请求 `POST /api/upload` → API 生成 R2 `PutObject` 预签名 URL → 前端直传
- **下载/预览**：API 生成 R2 `GetObject` 预签名 URL（有效期 1 小时）→ 前端/FC 使用
- **FC 源文件**：Next.js 为源 PDF 生成 1 小时有效的预签名 GET URL，传给 FC 的 `source_pdf_url`

### 6.3 大文件限制

- Cloudflare Worker 内存限制下，对约 >8MB 的 PDF 避免整本下载后用 `pdf-lib` 切页（返回 413）
- 推荐配置 `R2_PUBLIC_URL`，首帧可走公网直链

## 7. OCR 流水线

面向扫描版/图片型 PDF 的 OCR 处理管道：

```
用户提交 OCR → POST /api/ocr/tasks → Cloudflare Queues (OCR_PIPELINE_QUEUE)
  → Queue Consumer (translatepdfonline-quenues)
    → 百度 OCR API 解析
    → DeepSeek AI 翻译文字
    → Puppeteer PDF 导出
    → 结果上传 R2
    → 更新数据库
```

- **Producer**：Next.js `POST /api/ocr/tasks`
- **Queue**：`translatepdfonline`（生产）/ `translatepdfonline-dev`（开发）
- **Consumer**：`frontend/workers/ocr-pipeline-consumer/src/index.ts`
- **导出**：`frontend/src/shared/lib/ocr-export-*.ts`

## 8. 认证系统

- **框架**：Better Auth v1
- **方式**：
  - 邮箱 + 验证码注册/登录（Resend 发信）
  - Google OAuth
  - 访客临时用户（`is_temporary=true`，有限配额）
- **会话**：Cookie-based session token
- **权限**：RBAC 角色系统（`src/core/rbac/`），`admin.access` 等细粒度权限

## 9. 计费系统

### 9.1 流程

```
用户充值（Creem）→ Webhook 验签 → 发放积分（credit 表）
用户翻译 → 预估积分 → 创建任务时验余额 → FC 回调成功后按实际页数扣分
```

### 9.2 关键变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `TRANSLATE_CREDITS_ENABLED` | false | 是否启用积分模式 |
| `TRANSLATE_CREDITS_PER_PAGE` | 10 | 每页消耗积分 |
| `TRANSLATE_BILLING_REQUIRE_FC_PAGE_COUNT` | false | 是否强制 FC 回调携带页数 |
| `INITIAL_CREDITS_ENABLED` | false | 新用户是否赠送初始积分 |
| `INITIAL_CREDITS_AMOUNT` | - | 初始积分数量 |

### 9.3 定价套餐

| 套餐 | product_id（映射键） | 积分 |
|------|---------------------|------|
| 一次性加购 | `translate-credits-topup` | 500 |
| 月付 | `translate-credits-monthly` | 550/周期 |
| 季付 | `translate-credits-quarterly` | 1600/周期 |
| 半年付 | `translate-credits-semiannual` | 3300/周期 |
| 年付 | `translate-credits-yearly` | 6500/年 |

## 10. 环境变量全集

### 10.1 本地开发（`.env.development`）

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `DATABASE_URL` | PostgreSQL 直连串 | 是 |
| `AUTH_SECRET` | Better Auth 会话密钥 | 是 |
| `R2_BUCKET` | R2 桶名 | 翻译时 |
| `R2_ACCOUNT_ID` | Cloudflare 账户 ID | 翻译时 |
| `R2_ACCESS_KEY_ID` | R2 API 密钥 ID | 翻译时 |
| `R2_SECRET_ACCESS_KEY` | R2 API 密钥 | 翻译时 |
| `R2_ENDPOINT` | R2 endpoint URL | 翻译时 |
| `NEXT_PUBLIC_APP_URL` | 站点根 URL | 翻译时 |
| `DB_SCHEMA` | Postgres schema | 否 |
| `WRANGLER_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` | Wrangler dev 用本地 PG 串 | 否 |

### 10.2 翻译 FC（生产 Worker 运行时）

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `TRANSLATE_FC_URL` | FC HTTP 触发器地址 | 是 |
| `TRANSLATE_FC_SECRET` | FC 鉴权密钥 | 推荐 |
| `NEXT_PUBLIC_APP_URL` | 站点 URL（生成 callback_url） | 是 |
| `TRANSLATE_FC_INVOCATION_TYPE` | `sync` 切换同步模式 | 否 |
| `TRANSLATE_FC_ASYNC_ACK_TIMEOUT_MS` | 异步 ACK 超时（默认 25000） | 否 |
| `TRANSLATE_FC_FETCH_TIMEOUT_MS` | 同步模式 HTTP 超时 | 否 |
| `TRANSLATE_FC_SUBMIT_MAX_ATTEMPTS` | Cron 重派最大次数（默认 5） | 否 |
| `TRANSLATE_FC_AUTH_HEADER` | 鉴权头名（默认 `X-Babeldoc-Secret`） | 否 |
| `TRANSLATE_FC_AUTH_SCHEME` | 鉴权前缀（如 `Bearer `） | 否 |
| `TRANSLATE_STALE_FC_ACCEPTED_MINUTES` | 停滞任务超时清理（默认 45） | 否 |

### 10.3 积分与支付

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `TRANSLATE_CREDITS_ENABLED` | 启用积分模式 | 是（付费） |
| `TRANSLATE_CREDITS_PER_PAGE` | 每页积分（默认 10） | 否 |
| `TRANSLATE_BILLING_REQUIRE_FC_PAGE_COUNT` | 强制 FC 回调含页数 | 否 |
| `INITIAL_CREDITS_ENABLED` | 新用户送积分 | 否 |
| `INITIAL_CREDITS_AMOUNT` | 新用户赠送积分量 | 否 |
| `TRIAL_CREDITS_AMOUNT` | 试用积分量（默认 50） | 否 |
| `TRIAL_CREDITS_DAYS` | 试用天数 | 否 |

### 10.4 Cron / 运维

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `CRON_SECRET` | 清理/派发接口鉴权 | 是（Cron） |
| `TRANSLATE_DISPATCH_SECRET` | 派发专用鉴权（覆盖 CRON_SECRET） | 否 |
| `TRANSLATE_DISPATCH_BATCH_SIZE` | 单次派发最大任务数（默认 8） | 否 |

### 10.5 OCR

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `OCR_DISPATCH_URL` | OCR 消费者调度地址 | 是 |
| `OCR_DISPATCH_SECRET` | OCR 调度鉴权 | 是 |

### 10.6 babeldoc_fc（阿里云 FC 环境变量）

| 变量 | 说明 | 必填 |
|------|------|:----:|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 | 是 |
| `DEEPSEEK_MODEL` | 模型 ID（`deepseek-chat`） | 是 |
| `DEEPSEEK_BASE_URL` | API 地址 | 否 |
| `R2_BUCKET_NAME` | R2 桶名 | 是 |
| `R2_ENDPOINT_URL` | R2 endpoint | 是 |
| `R2_ACCESS_KEY_ID` | R2 密钥 ID | 是 |
| `R2_SECRET_ACCESS_KEY` | R2 密钥 | 是 |
| `BABELDOC_FC_SECRET` / `TRANSLATE_FC_SECRET` | 鉴权密钥 | 推荐 |
| `BABELDOC_PATH` | BabelDOC 根目录路径 | 否 |
| `BABELDOC_SKIP_SCANNED_DETECTION` | 关闭扫描检测 | 否 |

## 11. 部署拓扑

### 11.1 生产环境（master 分支）

| 组件 | 名称/地址 |
|------|----------|
| 前端 Worker | `translatepdfonline` |
| 队列 Consumer | `translatepdfonline-quenues` |
| 队列 | `translatepdfonline` |
| 自定义域 | `www.translatepdfonline.com` |
| 数据库 | PostgreSQL（Hyperdrive 代理） |
| 翻译 FC | 阿里云 FC（CPU 或 GPU 规格） |

部署命令：
```bash
cd frontend && pnpm run build:opennext:ci
npx wrangler deploy --keep-vars && npx wrangler deploy -c wrangler.consumer.jsonc --keep-vars
```

### 11.2 开发环境（develop 分支）

| 组件 | 名称/地址 |
|------|----------|
| 前端 Worker | `translatepdfonline-dev` |
| 队列 Consumer | `translatepdfonline-quenues-dev` |
| 队列 | `translatepdfonline-dev` |
| 自定义域 | `*.workers.dev` 开发子域 |
| 数据库 | 与生产共享或独立（取决于 Hyperdrive 绑定配置） |

部署命令：
```bash
cd frontend && pnpm run build:opennext:ci
npx wrangler deploy --env develop --keep-vars && npx wrangler deploy -c wrangler.consumer.develop.jsonc --keep-vars
```

### 11.3 隔离规则

- **绝不在 develop 分支执行不带 `--env develop` 的 `wrangler deploy`**——会覆盖生产 Worker
- 四种 Worker 各自在 Cloudflare Dashboard 独立维护 Variables and secrets
- 本地开发用 `.env.development`（被 gitignore，不进 Worker）
- CI 构建时通过 `scripts/generate-wrangler.js` 将白名单变量注入 `wrangler.toml [vars]`

## 12. 排错指南

### 翻译一直 Queued（不变成 processing/completed）

1. 检查 Worker 日志中是否有 `fc_env` → 确认 `TRANSLATE_FC_URL` 已注入
2. 如果 `process_env_keys_matching: []` → 变量只在构建页配置，未进入 Worker 运行时
3. 检查 `sourcePdfUrl` 是否生成成功（日志搜 `presign_source_pdf`）
4. 检查 FC 日志（阿里云控制台）→ 是否收到请求、是否报错
5. 检查 `NEXT_PUBLIC_APP_URL` 是否可被 FC 公网访问
6. 检查 Cron `dispatch-pending` 是否正常运行

### FC 返回 403 Forbidden

1. Next.js 的 `TRANSLATE_FC_SECRET` 与 FC 的 `BABELDOC_FC_SECRET` 是否完全一致
2. 检查自定义鉴权头配置（`TRANSLATE_FC_AUTH_HEADER`）
3. FC HTTP 触发器是否有 IP/来源域名白名单限制

### Worker 内存超限

- 大 PDF（>8MB）预览时避免整本加载 → 配置 `R2_PUBLIC_URL` 走直链
- 上传时确保 `documents.page_count` 已写入，减少不必要的全本解析

### Hyperdrive 未生效

1. 绑定名必须为 `HYPERDRIVE`（全大写）
2. 重新部署一次（绑定变更后需要重新部署才生效）
3. Worker 日志中应有 `[db] using Hyperdrive connection`
4. CI 构建阶段 Node 无法解析 Hyperdrive 主机名 — 这是正常的

### 预览 ETIMEDOUT

- 仅在本地 Node 环境出现（连接 Cloudflare IP 超时）
- 部署到 Workers 后（`fetch`/aws4fetch 内网访问 R2）一般不会出现

### 回调 401（FC 回调被拒）

- `POST /api/translate/callback` 校验 `X-Babeldoc-Secret` 头
- 若未配置 `TRANSLATE_FC_SECRET`，回调不校验（生产务必配置）
- babeldoc_fc 已默认在回调中附带该头

---

> 更多排错细节见各领域文档（`frontend/docs/` 和 `doc/technical/`）。技术设计长文存档在 `.cursor/plans/` 目录。
