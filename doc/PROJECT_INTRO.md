# TranslatePDFOnline — 项目介绍

## 一句话概述

**TranslatePDFOnline** 是一个在线 PDF 工作区与多语言翻译平台，支持 10 种语言的 OCR 翻译、格式转换与文档对比，并提供浏览器本地运行的合并、压缩、拆分和页面整理工具，同时面向开发者提供 REST API v1。

🌐 **网址**：[https://translatepdfonline.com](https://translatepdfonline.com)

---

## 核心功能

### 1. OCR PDF 翻译（核心）
上传 PDF → OCR 文字识别 → DeepSeek AI 翻译 → 导出保留版式的译文 PDF。处理扫描件、传真件、图片型 PDF 等无文字层的文档。

### 2. 文档工具套件
- **PDF 转文本** — 提取 PDF 中全部文字
- **图片转文本** — JPG/PNG/WebP OCR 识别
- **JPG 转 Word** / **照片转 Word** — 手机拍照直接生成可编辑 .docx
- **PDF 转 Word** — PDF 完整转换为 Word 文档
- **合同对比** — AI 驱动的文档差异对比工具

### 3. 开发者 API
REST API v1，支持 API Key 认证（Bearer token / X-API-Key），60 RPM 限流，usage tracking。面向自动化流水线、AI Agent、CI/CD 集成。

### 4. 10 语言全向互译
zh / en / es / fr / it / el / ja / ko / de / ru — 任意语言对之间双向翻译。UI 同步切换语言。

---

## 技术架构

```
浏览器 / API Client
    ↓
Cloudflare Workers (Next.js 15)
    ↓
PostgreSQL (Supabase + Drizzle ORM)
    ↓
Cloudflare Queues → Queue Consumer
    ↓
百度 OCR + DeepSeek AI + Puppeteer → 译文 PDF → Cloudflare R2
```

| 层 | 技术选型 |
|----|----------|
| 前端 | Next.js 15 App Router + React 19 + Tailwind CSS 4 |
| 部署 | Cloudflare Pages/Workers (OpenNext) |
| 数据库 | PostgreSQL (Supabase) + Drizzle ORM |
| 认证 | Better Auth (邮箱 + Google OAuth) |
| 翻译引擎 | 百度 OCR + DeepSeek + Puppeteer |
| 存储 | Cloudflare R2 (S3 兼容) |
| 支付 | Creem / Stripe / PayPal |
| i18n | next-intl (10 语言) |

---

## 商业模式

- **积分制**：每页翻译消耗 10 积分
- **新用户赠送**：50 免费试用积分
- **订阅套餐**：月付 / 季付 / 半年付 / 年付
- **支付方式**：信用卡、PayPal、微信支付、支付宝

---

## 关键数据

- 10 种 UI 语言 + 翻译语言全覆盖
- ~25 项已实现功能
- REST API v1 已发布
- llms.txt + OpenAPI 规范 + ChatGPT Plugin manifest 完备

---

## 项目资源

| 资源 | 链接 |
|------|------|
| 官网 | https://www.translatepdfonline.com |
| API 文档 | https://www.translatepdfonline.com/docs/api |
| OpenAPI 规范 | https://www.translatepdfonline.com/.well-known/openapi.json |
| LLM 发现文件 | https://www.translatepdfonline.com/llms.txt |
| X (Twitter) | https://x.com/translatep73025 |
| GitHub | https://github.com/translatepdfonline |
| 联系邮箱 | support@translatepdfonline.com |

---

## 技术亮点

1. **版式保留翻译** — 翻译后 PDF 尽量保持原文的栏、表、图、字体布局
2. **扫描件全自动处理** — 无需用户判断 PDF 类型，OCR 流水线自动触发
3. **Cloudflare 全栈** — Workers + R2 + Queues 统一技术栈，全球边缘节点低延迟
4. **AI 友好** — llms.txt + .well-known 发现端点，AI Agent 可直接发现和调用

---

*最后更新：2026-07-27*
