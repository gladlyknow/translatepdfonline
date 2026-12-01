# GSC Inspector

Google Search Console 抓取错误查询脚本——独立、零外部依赖、可跨项目复用。

## 功能

| 命令 | 用途 |
|------|------|
| `inspect` | 检查指定 URL 的索引/抓取/robots.txt 状态 |
| `search-analytics` | 查询搜索表现数据，发现异常页面 |
| `list-sites` | 列出 Service Account 可访问的所有 GSC 站点属性 |
| `list-sitemap-urls` | 从 GSC 已提交的 sitemap 中提取全部 URL |
| `inspect-from-sitemap` | sitemap URL 提取 → 批量 Inspection |

## 快速开始

### 1. 前置条件

- Node.js >= 18
- `tsx` 全局安装：`npm install -g tsx`
- Google Cloud 项目已启用 **Google Search Console API**
- 已创建 Service Account 并下载 JSON 密钥
- Service Account 已在 GSC 中授权（详见下方配置指南）

### 2. 设置环境变量

```bash
# 将 Service Account JSON 密钥整体设为环境变量
export GOOGLE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...",...}'

# （可选）默认站点 URL，避免每次传 --site
export GSC_SITE_URL='sc-domain:translatepdfonline.com'
```

建议写入 `~/.bashrc` 或 `~/.zshrc` 持久化。

### 3. 运行

```bash
# 检查单个 URL
tsx src/index.ts inspect \
  --site sc-domain:translatepdfonline.com \
  --urls "https://www.translatepdfonline.com/forgot-password"

# 从文件批量检查
tsx src/index.ts inspect \
  --site sc-domain:translatepdfonline.com \
  --file example-urls.txt \
  --output results.json

# 查询最近 30 天搜索分析
tsx src/index.ts search-analytics \
  --site sc-domain:translatepdfonline.com \
  --days 30

# 提取 sitemap 中所有 URL
tsx src/index.ts list-sitemap-urls \
  --site sc-domain:translatepdfonline.com

# sitemap URL → 批量 Inspection（自动发现所有页面问题）
tsx src/index.ts inspect-from-sitemap \
  --site sc-domain:translatepdfonline.com \
  --output full-audit.json
```

## Google Cloud Console 配置（详细步骤）

### 第一步：启用 API

1. 打开 [Google Cloud Console — API 库](https://console.cloud.google.com/apis/library)
2. 搜索 **"Google Search Console API"**
3. 点击 **"启用"**（ENABLE）

**只需启用这一个 API**。无需启用以下 API：
- ~~Webmaster Tools API~~（已合并入 Search Console API）
- ~~Indexing API~~（用于通知 Google 更新 URL，与抓取错误无关）
- ~~PageSpeed Insights API~~（与抓取错误无关）

### 第二步：创建 Service Account

1. 打开 [IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts)
2. 选择你的项目（创建脚本时使用的项目 ID）
3. 点击 **"+ 创建服务账号"**
4. 填写：
   - **服务账号名称**：`gsc-inspector`（任意名称）
   - **服务账号 ID**：自动生成，如 `gsc-inspector@xxx.iam.gserviceaccount.com`
   - **服务账号说明**：`GSC crawl error inspector script`
5. 点击 **"创建并继续"**
6. **无需分配 IAM 角色**（GSC 权限在 GSC 侧授予，不是在 IAM 中），直接点 "继续"
7. 点击 **"完成"**
8. 点击刚创建的 Service Account 进入详情页
9. 切换到 **"密钥"** 标签
10. 点击 **"添加密钥" → "创建新的私钥"**
11. 选择 **JSON** 格式，点击 **"创建"**
12. 自动下载的 JSON 文件，内容示例如下：

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "gsc-inspector@your-project-id.iam.gserviceaccount.com",
  "client_id": "...",
  "token_uri": "https://oauth2.googleapis.com/token",
  ...
}
```

13. 将此文件**全部内容**设置为环境变量 `GOOGLE_SERVICE_ACCOUNT_KEY`：

```bash
export GOOGLE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",...}'
```

> **注意**：环境变量值必须是**单行字符串**。如果 JSON 中包含换行的 `private_key`（有 `\n`），JSON 格式本身要求 `\n` 作为字符串转义符存在。直接将整个 JSON 文件内容粘贴在单引号内即可。

### 第三步：在 GSC 中授权 Service Account

1. 打开 [Google Search Console](https://search.google.com/search-console)
2. 选择你要查询的**站点属性（Property）**——注意区分 Domain 属性（`sc-domain:` 前缀）和 URL Prefix 属性（`https://` 前缀）
3. 左侧菜单 → **⚙️ 设置** → **"用户和权限"**
4. 点击 **"添加用户"**
5. 输入 Service Account 的邮箱地址（第二步第 4 点中自动生成的 `client_email`）
6. 权限选择 **"完全"**（完整权限——需要读取索引状态和抓取错误），或者选择 **"受限"**（仅可读取搜索分析数据，无法查看 URL Inspection 详情）
7. 点击 **"添加"**

### 验证配置

```bash
# 测试认证是否成功
tsx src/index.ts search-analytics \
  --site sc-domain:translatepdfonline.com \
  --days 1
```

如果输出无报错，说明配置成功。如果报错 `403 Forbidden`，检查：
- Service Account 邮箱是否已在 GSC 中添加
- 权限是否设为「完全」（受限权限无法查看某些数据）
- API 是否已在 Google Cloud Console 中启用

## 输出格式

### 终端表格（默认）

```
🔍 Inspecting 46 URL(s) on site "sc-domain:translatepdfonline.com"...

   URL                                                       │ Index         │ Robots.txt    │ Fetch          │ Issue
  ───────────────────────────────────────────────────────────┼───────────────┼───────────────┼────────────────┼──────────────────────────────
   https://www.translatepdfonline.com/forgot-password        │ INDEXED       │ DISALLOWED    │ SUCCESSFUL     │ INDEXED_DESPITE_ROBOTS_BLOCK
   https://www.translatepdfonline.com/zh/updates             │ NOT_INDEXED   │ ALLOWED       │ NOT_FOUND      │ 404_NOT_FOUND, NOT_INDEXED
   https://www.translatepdfonline.com/src/config/db/schema.ts│ NOT_INDEXED   │ ALLOWED       │ NOT_FOUND      │ 404_NOT_FOUND, NOT_INDEXED

📊 Summary: 46 checked, 46 with issues, 0 API errors
  BLOCKED_BY_ROBOTS: 1
  404_NOT_FOUND, NOT_INDEXED: 42
  FETCH_SERVER_ERROR: 3
```

### JSON 文件（`--output results.json`）

```json
[
  {
    "url": "https://www.translatepdfonline.com/forgot-password",
    "indexStatus": "INDEXED",
    "robotsTxtState": "DISALLOWED",
    "pageFetchState": "SUCCESSFUL",
    "lastCrawlTime": "2026-07-25 12:34:56",
    "issue": "INDEXED_DESPITE_ROBOTS_BLOCK"
  },
  ...
]
```

## 跨项目复用

此脚本目录完全自包含，复制到任意项目即可使用：

```bash
cp -r scripts/gsc-inspector /path/to/other-project/scripts/
cd /path/to/other-project/scripts/gsc-inspector

# 设置环境变量后即可运行
export GOOGLE_SERVICE_ACCOUNT_KEY='...'
tsx src/index.ts inspect --site sc-domain:other-site.com --file urls.txt
```

唯一依赖：Node.js >= 18 内置的 `crypto` 和 `fetch`（均为标准内置模块）。

## API 配额

| 限制项 | 值 |
|--------|-----|
| URL Inspection API | 2000 次/天/站点属性，600 QPM |
| Search Analytics API | 2000 次/天/站点属性 |

脚本内置了 110ms 请求间隔（~545 QPM），确保不触发 QPM 限制。日限额由你在调度时自行控制——建议每天运行不超过 2 次。

## 重要说明：URL Inspection API 的局限性

**URL Inspection API 返回的是实时检查结果，不是 GSC 控制台中看到的历史抓取错误。**

- GSC 控制台的「抓取统计信息」报告来自 Google 日常爬虫的历史数据，部分数据可能已被 Google 弃用或迁移
- URL Inspection API 每次调用都会**实时检查** URL，冷 URL（Google 未主动爬过的）会显示 `NOT_CRAWLED_BY_GOOGLE`
- **已索引页面**（如首页、pricing）调用 Inspection API 会返回完整信息（索引状态、robots.txt 状态、上次抓取时间）
- 如需发现存在问题的页面，推荐流程：
  1. 用 `search-analytics` 找出高曝光低点击的页面（可能是 404 或内容质量差）
  2. 用 `list-sitemap-urls` 提取所有已提交页面
  3. 用 `inspect` 逐一检查可疑 URL
- 如果 GSC 控制台报告了历史抓取错误，说明这些 URL 曾经被抓取过。URL Inspection API 返回 UNKNOWN 可能是因为抓取时间较久

## License

MIT — 可自由用于个人和商业项目。
