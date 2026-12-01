# TranslatePDFOnline

**在线 PDF 翻译平台** — 支持 10 种语言的 AI 翻译，保留原始版式。

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-orange)](https://workers.cloudflare.com/)
[![Drizzle](https://img.shields.io/badge/Drizzle-ORM-blue)](https://orm.drizzle.team/)
[![DeepSeek](https://img.shields.io/badge/AI-DeepSeek-purple)](https://deepseek.com/)

🌐 **生产地址**：[translatepdfonline.com](https://www.translatepdfonline.com)

---

## 核心功能

- **OCR PDF 翻译** — 扫描件/图片型 PDF 自动 OCR → 翻译 → 导出保留版式的译文 PDF
- **10 语言互译** — 中文、English、Español、Français、Italiano、Ελληνικά、日本語、한국어、Deutsch、Русский
- **积分计费** — 按页扣费，支持 Creem/Stripe/PayPal 支付，新用户赠送免费额度
- **REST API** — 通过 API Key 程序化调用翻译（Bearer token / X-API-Key）
- **工具套件** — PDF 转文本、图片转文本、JPG 转 Word、合同对比、AI 聊天

---

## 快速开始

```bash
# 克隆仓库
git clone <repo-url>
cd translatepdfonline

# 安装依赖
cd frontend && pnpm install

# 启动开发服务器 (http://localhost:3000)
pnpm run dev

# 生产构建
pnpm run build && pnpm run start

# 数据库推送
pnpm run db:push

# Cloudflare 部署
pnpm run cf:deploy
```

### 本地运行翻译引擎（Python）

```bash
pip install -e tmp/BabelDOC
pip install -r babeldoc_fc/requirements.txt
PYTHONPATH=. uvicorn babeldoc_fc.main:app --host 0.0.0.0 --port 9000
```

---

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Next.js 15 (App Router) + React 19 + Tailwind CSS 4 |
| 部署 | Cloudflare Pages/Workers (OpenNext) |
| 数据库 | PostgreSQL (Supabase) + Drizzle ORM |
| 认证 | Better Auth (邮箱 + Google OAuth) |
| 翻译 | OCR 流水线 (百度 OCR + DeepSeek + Puppeteer) |
| 存储 | Cloudflare R2 |
| 支付 | Creem / Stripe / PayPal |
| i18n | next-intl (10 语言) |

---

## 文档

| 文档 | 说明 |
|------|------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 完整架构、数据模型、API 表、部署拓扑 |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | 部署指南、环境变量、分支隔离 |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | 贡献流程、本地开发、代码规范 |
| [doc/REQUIREMENTS.md](./doc/REQUIREMENTS.md) | 项目规划、路线图、技术债务 |
| [CLAUDE.md](./CLAUDE.md) | Claude Code 工作指引 |

---

## 项目结构

```
translatepdfonline/
├── frontend/          # Next.js 应用（主代码库）
│   ├── src/app/       # App Router 页面与 API 路由
│   ├── src/config/    # 数据库 Schema、i18n、locale 配置
│   ├── src/shared/    # 共享组件、工具库、服务层
│   └── src/core/      # 认证、数据库核心
├── babeldoc_fc/       # Python 翻译引擎（阿里云 FC）
├── backend/           # 遗留 Python 后端（FastAPI + Celery）
├── scripts/           # 部署与工具脚本
└── doc/               # 技术文档
```

---

## License

Proprietary. All rights reserved.
