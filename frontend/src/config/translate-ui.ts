/** 翻译工作台展示的模型名称（只读；后端实际模型由 FC/环境配置决定） */
export const TRANSLATE_MODEL_DISPLAY_NAME = 'DeepSeek V3';

/**
 * 全局主行动按钮：沉稳深海青墨纯色按钮（与品牌图标同源），无霓虹发光阴影。
 */
export const TRANSLATE_PRIMARY_CTA_CLASSNAME =
  'border border-transparent bg-primary text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50';

/** 次级描边行动按钮：干净 1px 石板灰细线边框 */
export const TRANSLATE_SECONDARY_OUTLINE_CTA_CLASSNAME =
  'border border-border bg-background text-foreground shadow-2xs transition-colors hover:bg-muted/70 hover:border-slate-300 dark:hover:border-slate-700';

/** 定价数字与关键数值强调：纯正深墨色 + 等宽数字对齐（去渐变彩字） */
export const TRANSLATE_PRIMARY_PRICE_GRADIENT_CLASSNAME =
  'text-foreground tabular-nums tracking-tight';
