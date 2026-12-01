# CONTRIBUTING.md — 贡献指南

## 分支策略

```
master          ← 生产分支（仅通过 PR 合并，禁止直接 push）
  └── develop   ← 开发/预发布分支（push 触发自动部署到 dev 环境）
        └── feature/xxx  ← 功能分支（从 develop 切出）
        └── fix/xxx      ← 修复分支
        └── docs/xxx     ← 文档分支
```

- **`master`**：生产环境代码。只接受来自 `develop` 的 PR 合并。
- **`develop`**：日常开发集成分支。push 后通过 GitHub Actions + Cloudflare Workers Builds 自动部署到 `translatepdfonline-dev`。
- **功能分支**：从 `develop` 切出，命名 `feature/<描述>` 或 `fix/<描述>`。完成后 PR 回 `develop`。

## 提交流程

1. **从 develop 切分支**

   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/my-feature
   ```

2. **开发和提交**

   ```bash
   # 遵循现有代码风格
   git add <files>
   git commit -m "描述你的改动"
   ```

3. **推送并创建 PR**

   ```bash
   git push origin feature/my-feature
   ```

   在 GitHub 上创建 Pull Request，目标分支为 `develop`。

4. **Code Review 与合并**

   - 至少一人 review 后合并
   - 合并后 develop 自动部署到 dev 环境验证
   - 验证通过后，从 develop 创建 PR 到 master

5. **部署生产**

   master 合并后，通过 Cloudflare Workers Builds 或手动执行部署命令更新生产 Worker。

## 本地开发环境搭建

### 前置依赖

| 工具 | 最低版本 | 说明 |
|------|---------|------|
| Node.js | 18.x 或 20.x (LTS) | JavaScript 运行时 |
| pnpm | 最新稳定版 | 包管理器（`npm install -g pnpm`） |
| PostgreSQL | 14+ | 本地或远程数据库实例 |
| Python | 3.10+（可选） | 仅本地运行 babeldoc_fc 时需要 |
| Git | 最新版 | 版本控制 |

### 1. 克隆仓库

```bash
git clone https://github.com/gladlyknow/translatepdfonline.git
cd translatepdfonline/frontend
```

### 2. 安装依赖

```bash
pnpm install
```

> 若网络不稳定，可配置代理或国内镜像。详见 `frontend/docs/PROJECT_SETUP_AND_FC.md` 第 2.2 节。

### 3. 配置环境变量

在 `frontend/` 下创建 `.env.development`（**此文件不提交**）：

```env
# 数据库（必须为直连串，不要用 Hyperdrive 代理串）
DATABASE_URL=postgres://user:password@host:5432/dbname

# 认证
AUTH_SECRET=<openssl rand -base64 32 生成的随机串>

# 站点
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=translatepdfonline

# R2（开发可选，但翻译功能需要）
R2_BUCKET=your-bucket
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com

# 阿里云 FC（可选，本地不调 FC 则暂不配）
# TRANSLATE_FC_URL=https://xxx.fcapp.run/translate
```

> 完整变量列表见 [frontend/docs/environment-variables.md](frontend/docs/environment-variables.md)

### 4. 初始化数据库

```bash
# 首次：直接推送 schema 到数据库
pnpm run db:push

# 后续 schema 变更时：
pnpm run db:generate    # 生成迁移文件
pnpm run db:migrate     # 执行迁移
```

### 5. 启动开发服务器

```bash
pnpm run dev
```

访问 http://localhost:3000

### （可选）本地运行 babeldoc_fc

如需本地端到端测试翻译流程：

```bash
# 在仓库根目录执行
pip install -e tmp/BabelDOC
pip install -r babeldoc_fc/requirements.txt

# 配置环境变量（DEEPSEEK_API_KEY 必填）
export DEEPSEEK_API_KEY=your-key
export DEEPSEEK_MODEL=deepseek-chat
export R2_BUCKET_NAME=your-bucket
export R2_ENDPOINT_URL=https://<account>.r2.cloudflarestorage.com
export R2_ACCESS_KEY_ID=your-key
export R2_SECRET_ACCESS_KEY=your-secret

# 启动 FC 服务
PYTHONPATH=. uvicorn babeldoc_fc.main:app --host 0.0.0.0 --port 9000
```

注意：翻译流程走 OCR 流水线（Cloudflare Queues），本地开发需配置 Queue 绑定。详见 [ARCHITECTURE.md](./ARCHITECTURE.md) §7。

## 代码规范

项目使用 ESLint + Prettier 进行代码检查和格式化。提交前请运行：

```bash
# 代码检查
pnpm run lint

# 代码格式化
pnpm run format

# 仅检查格式（不修改文件）
pnpm run format:check
```

### 关键约定

- **语言**：注释和文档统一使用中文；代码标识符使用英文
- **类型**：使用 TypeScript 严格模式，不滥用 `any`
- **组件**：React 组件使用函数组件 + Hooks，避免 class component
- **样式**：使用 Tailwind CSS 4 工具类，避免内联样式和 CSS Module
- **导入**：使用 `@/` 路径别名（对应 `src/`），按 `@ianvs/prettier-plugin-sort-imports` 排序
- **环境变量**：
  - `.env.*` 文件绝不提交 git
  - 前端运行时需要的变量以 `NEXT_PUBLIC_` 开头
  - 敏感信息（密钥、Secret）只存 Cloudflare Dashboard Secrets
- **文档**：修改功能时同步更新以下位置的文档：
  - `doc/` — 技术存档（架构、需求、设计长文）
  - `frontend/docs/` — 运维文档（环境变量、FC 契约、部署）
  - 本仓库根目录的 README / ARCHITECTURE / DEPLOYMENT / CONTRIBUTING / CLAUDE.md

## 数据库迁移

项目使用 Drizzle ORM。Schema 定义在 `frontend/src/config/db/schema.ts`。

```bash
# 修改 schema 后生成迁移
pnpm run db:generate

# 检查生成的 SQL 文件（在 frontend/drizzle/ 下）

# 应用迁移
pnpm run db:migrate

# 或开发阶段直接推送（覆盖式）
pnpm run db:push
```

迁移 SQL 文件需提交到仓库（`frontend/drizzle/`）。生产环境部署前确保迁移已执行。

## 测试

### 前端

```bash
# 翻译扫描预检单元测试
pnpm run test:scan-precheck
```

### babeldoc_fc（Python）

```bash
# 译后语言层门闸测试
python -m unittest babeldoc_fc.test_text_layer_gate -v

# 成功回调 suggest_try_ocr 测试
python -m unittest babeldoc_fc.test_notify_callback -v
```

手动验收流程见 `babeldoc_fc/README.md`。

## 项目结构速查

```
translatepdfonline/
├── frontend/                   # Next.js 应用（主要开发目录）
│   ├── src/app/api/            # API 路由
│   ├── src/app/[locale]/       # 多语言页面
│   ├── src/shared/             # 共享代码（组件、lib、hooks、services）
│   ├── src/core/               # 核心配置（db、auth、i18n、rbac）
│   ├── src/config/             # 应用配置（schema、UI、locale）
│   ├── src/extensions/         # 扩展集成
│   ├── workers/                # Cloudflare Workers（OCR 消费者）
│   ├── content/                # MDX 文档内容
│   ├── docs/                   # 运维与开发文档
│   ├── scripts/                # 构建与部署脚本
│   ├── wrangler.toml           # 生产 Worker 配置
│   └── wrangler.consumer.jsonc # 队列 Consumer 配置
├── babeldoc_fc/                # Python FC 服务
├── backend/                    # 遗留 FastAPI 后端
├── docker/                     # Docker 构建文件
├── doc/                        # 技术文档存档
├── tmp/                        # 内嵌依赖
└── scripts/                    # 部署脚本
```

## 常见问题

### 本地 dev 启动报错 "no local hyperdrive connection string"

`pnpm dev` 使用 OpenNext 本地模拟时，需要本地 PostgreSQL 连接串。在 `.env.development` 中设置 `DATABASE_URL`（直连串）即可，`next.config.mjs` 会自动回退使用它。

### 构建日志出现 "DATABASE_URL is a Hyperdrive proxy..."

CI 构建阶段 Node 无法解析 `*.hyperdrive.cloudflare.com`，这是正常的。构建时 `envConfigs.database_url` 会被置空，避免静态生成去连库报错。线上 Worker 会通过 Hyperdrive 绑定正常连库。

### 翻译功能在本地不工作

翻译功能依赖 R2 预签名 URL 和 FC 调用。本地开发如果不配置 `TRANSLATE_FC_URL` 和 R2 系列变量，`POST /api/translate` 仍会创建任务（状态 queued），但不会调用 FC。要完整测试请配置相关变量并使用内网穿透。

---

> 更多资料见 [README.md](./README.md) 的文档导航。
