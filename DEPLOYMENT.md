# DEPLOYMENT.md — 部署指南

## 环境拓扑

```
生产环境 (master)
  ├── Cloudflare Pages/Workers: translatepdfonline (production)
  ├── Cloudflare R2: translatepdfonline-prod
  ├── PostgreSQL (Supabase): schema = translate
  └── 域名: translatepdfonline.com

开发环境 (develop)
  ├── Cloudflare Pages/Workers: translatepdfonline-dev
  ├── Cloudflare R2: translatepdfonline-dev
  ├── PostgreSQL (Supabase): schema = translate_dev
  └── 域名: dev.translatepdfonline.com (如有配置)
```

## 部署方式

### 前端（Next.js → Cloudflare Workers/Pages）

```bash
cd frontend

# 本地开发
pnpm run dev                    # http://localhost:3000

# 生产构建
pnpm run build

# 部署到 Cloudflare
pnpm run cf:deploy              # 主应用
pnpm run cf:deploy:workers:prod # Workers (主应用 + 队列消费者)
```

### 数据库迁移

```bash
# 生成迁移文件（Drizzle）
cd frontend && pnpm run db:generate

# 手动执行迁移 SQL（需 schema 前缀）
source ~/.bashrc

# DEV 环境 (schema: translate_dev)
translatepsql -f frontend/src/config/db/migrations_online/XXXX_dev.sql

# 生产环境 (schema: translate)
translatepsql -f frontend/src/config/db/migrations_online/XXXX_prod.sql
```

### 翻译引擎（Python，可选）

`babeldoc_fc/` 是部署在阿里云函数计算（FC）上的 Python FastAPI 服务。

```bash
docker build -f docker/Dockerfile.cpu -t babeldoc_fc .
# 推送到阿里云容器镜像服务，配置 FC 触发器
```

## 环境变量

### 必需变量

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | PostgreSQL 连接串（build 阶段不用 Hyperdrive 代理） |
| `NEXT_PUBLIC_APP_URL` | 站点根 URL，用于拼接 callback URL |
| `R2_BUCKET` | R2 存储桶名称 |
| `R2_ACCESS_KEY_ID` | R2 Access Key |
| `R2_SECRET_ACCESS_KEY` | R2 Secret Key |
| `R2_ENDPOINT` | R2 端点 URL |
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 |
| `BETTER_AUTH_SECRET` | Better Auth 加密密钥 |
| `BETTER_AUTH_URL` | Auth base URL |

### 可选变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `APIKEY_RATE_LIMIT_RPM` | 60 | API Key 每分钟限流 |
| `TRANSLATE_CREDITS_ENABLED` | — | 启用积分计费 |
| `TRANSLATE_CREDITS_PER_PAGE` | 10 | 每页消耗积分 |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | en | 默认语言 |
| `CRON_SECRET` | — | Cron 端点认证密钥 |

### Cloudflare Workers 变量

Worker 绑定的变量需在 Cloudflare 控制台 → Worker → Settings → Variables and secrets 中配置。本地 `.env` 文件对 Worker 运行时不可见。

**Hyperdrive 绑定**：绑定名必须为 `HYPERDRIVE`（全大写）。Worker 优先使用 `env.HYPERDRIVE.connectionString`。

## 分支隔离

```
master (production) ← PR only ← develop (auto-deploy to dev)
```

- `master`：禁止直接 push，仅通过 PR 合并
- `develop`：push 后自动部署到 `translatepdfonline-dev`
- 功能分支：`feature/xxx`、`fix/xxx`、`docs/xxx`，从 develop 切出

## 重要约束

1. **CI/构建阶段的 DATABASE_URL**：`next build` 时不能用 Hyperdrive 代理主机名（`*.hyperdrive.cloudflare.com`），Node.js 无法解析。应使用直连数据库连接串。
2. **R2 变量命名**：前端代码读取 `R2_BUCKET` 和 `R2_ENDPOINT`，不是 `R2_BUCKET_NAME` / `R2_ENDPOINT_URL`。
3. **生产 DB schema**：所有表在 `translate` schema 下（非默认 `public`），迁移 SQL 必须带 schema 前缀。
4. **Worker bundle 体积**：Cloudflare Workers 免费版有 1MB 代码体积上限，付费版 10MB。需注意依赖体积。

---

*最后更新：2026-07-25*
