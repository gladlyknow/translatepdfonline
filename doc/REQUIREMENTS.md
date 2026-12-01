# translatepdfonline 项目规划说明书

## 1. 项目愿景与定位

**一句话定位**：在线 PDF 翻译平台，支持 10 种语言的 AI 翻译，保留原始版式。

**目标用户**：
- 需要跨语言文档翻译的个人用户
- 需要批量处理多语 PDF 的企业用户
- 通过 API 集成翻译能力的开发者 / AI Agent

**核心差异化**：
- 10 语言全向互译（zh/en/es/fr/it/el/ja/ko/de/ru）
- OCR 预处理流水线（扫描件 PDF → 文字识别 → 翻译 → 导出）
- 版式保留翻译引擎
- REST API 供 programmatic access

**生产地址**：https://www.translatepdfonline.com

---

## 2. 已完成功能清单

| 功能 | 说明 |
|------|------|
| PDF 上传与存储 | R2 预签名直传，分段上传支持 |
| OCR PDF 翻译 | 百度 OCR 解析 → DeepSeek 翻译 → Puppeteer 导出 PDF |
| 用户认证系统 | Better Auth：邮箱注册/登录 + Google OAuth + 访客临时用户 |
| 积分计费系统 | Creem/Stripe/PayPal 支付，FIFO 积分消耗，按页扣费 |
| 多语言 UI | 10 种语言（zh/en/es/fr/it/el/ja/ko/de/ru） |
| 管理后台 | 用户/角色/权限/分类/文章/支付/订阅/积分/API Keys/AI 任务管理 |
| RBAC 角色权限 | 基于角色的访问控制，通配符权限匹配 |
| PDF 转文本 | 提取 PDF 中的文字内容 |
| 图片转文本 | OCR 识别图片中的文字 |
| JPG/照片转 Word | 图片格式转换为 Word 文档 |
| PDF 转 Word | PDF 转换为可编辑 Word 文档 |
| 合同对比 | AI 驱动的合同文档差异对比 |
| AI 聊天 | 多模型 AI 对话，支持对话历史 |
| API Keys 管理 | 用户端 + 管理端 CRUD（待集成到 API 认证） |
| 文档站（FumaDocs） | MDX 驱动的多语文档站 |
| 博客 | 多语言博客 |
| SEO 基础设施 | robots.txt, sitemap.xml, JSON-LD 结构化数据（FAQPage, SoftwareApplication） |
| 定价页面 | 多套餐多币种展示 |
| 活动中心 | AI 任务记录、聊天记录、反馈记录 |
| 设置中心 | 个人资料、安全、账单、支付、积分、API Keys |

---

## 3. 路线图

### 短期（S1 — 当前迭代）

- [ ] API Key 集成到翻译 API（programmatic access + rate limiting + usage tracking）
- [ ] llms.txt / AI Skill 页面 / `.well-known` 发现端点
- [ ] 项目文档完善（README.md, REQUIREMENTS.md, DEPLOYMENT.md）
- [ ] 移除 FC（BabelDOC）翻译流程，统一到 OCR 翻译路径
- [ ] ARCHITECTURE.md / CONTRIBUTING.md 更新

### 中期（S2）

- [ ] API usage dashboard（用户端查看 API 调用统计、图表）
- [ ] Rate limiting 升级（用户级配额 + 分钟/日级限流）
- [ ] Webhook 通知（翻译完成回调第三方 URL）
- [ ] OpenAPI 规范在线浏览页面（Swagger UI / Scalar）
- [ ] `/api/v1/tasks/:id` 任务状态查询端点
- [ ] API Key 细粒度权限（只读/翻译/管理）

### 长期（S3）

- [ ] 批量翻译 API（一次提交多个文档）
- [ ] SDK / Client Library（Python, Node.js 官方示例）
- [ ] 自定义翻译模型 / 术语库
- [ ] 企业级 SSO / SAML 认证
- [ ] 翻译质量评分与反馈系统
- [ ] 多语翻译记忆库（TM）

---

## 4. 技术债务清单

- [x] ~~FC 翻译流程移除~~（当前迭代完成）
- [x] ~~API Key 集成到 API 路由~~（当前迭代完成）
- [ ] ARCHITECTURE.md 语言列表从 3 种更新为 10 种
- [ ] CONTRIBUTING.md 修复引用缺失文件
- [ ] 无全局 rate limiting 机制（仅针对 API Key 做了限流）
- [ ] 部分环境变量文档与代码实际命名不一致
- [ ] `frontend_old/` 目录已 gitignore，需确认是否可物理删除
- [ ] 生产 DB 索引名与 Drizzle schema 索引名不完全一致（功能等价）

---

## 5. 文档完善计划

- [x] CLAUDE.md（最完善的项目文档）
- [ ] ARCHITECTURE.md（待更新语言列表 + 移除 FC + 新增 API Key/AI 章节）
- [ ] CONTRIBUTING.md（待修复引用）
- [x] README.md（当前迭代新建）
- [x] doc/REQUIREMENTS.md（本文档）
- [x] DEPLOYMENT.md（当前迭代新建）

---

## 6. 技术栈

| 层 | 技术 |
|----|------|
| 前端框架 | Next.js 15 App Router (shipany-template-two) |
| 部署 | Cloudflare Pages/Workers (OpenNext) |
| 数据库 | PostgreSQL (Supabase) + Drizzle ORM |
| 认证 | Better Auth (邮箱 + Google OAuth) |
| 翻译引擎 | OCR 流水线（百度 OCR + DeepSeek + Puppeteer） |
| 存储 | Cloudflare R2 (S3 兼容) |
| 支付 | Creem / Stripe / PayPal |
| i18n | next-intl (10 语言) |
| 样式 | Tailwind CSS 4 + Radix UI |
| 队列 | Cloudflare Queues |
| 邮件 | Resend |

---

*最后更新：2026-07-25*
