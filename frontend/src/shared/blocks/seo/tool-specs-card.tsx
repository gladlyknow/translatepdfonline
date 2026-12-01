import { Link } from '@/core/i18n/navigation';

export type ConverterToolSpec = {
  inputFormats: string;
  outputFormats: string;
  sizeLimit: string;
  processing: 'server' | 'browser-local';
  accountModel: 'account-credits' | 'no-account-free';
  retention: string;
};

const LABELS: Record<
  string,
  {
    heading: string;
    input: string;
    output: string;
    limit: string;
    processing: string;
    account: string;
    retention: string;
    serverValue: string;
    localValue: string;
    accountValue: string;
    freeValue: string;
    securityLink: string;
  }
> = {
  en: {
    heading: 'Workflow Specifications & Boundaries',
    input: 'Input format',
    output: 'Output format',
    limit: 'File limit',
    processing: 'Processing',
    account: 'Access & billing',
    retention: 'Retention policy',
    serverValue: 'Cloud OCR & conversion worker (encrypted in transit)',
    localValue: '100% browser-local (files stay on your device)',
    accountValue: 'Sign-in required; uses current account credit rates',
    freeValue: 'No account or credits required',
    securityLink: 'Review data handling & retention details',
  },
  zh: {
    heading: '工具规格与处理边界',
    input: '支持输入',
    output: '输出格式',
    limit: '文件上限',
    processing: '处理位置',
    account: '账号与计费',
    retention: '文件保留策略',
    serverValue: '云端 OCR 与转换服务（传输加密）',
    localValue: '浏览器本地处理（文件不上传服务器）',
    accountValue: '需登录账号；按当前页面公布的积分规则计费',
    freeValue: '无需登录，不消耗积分',
    securityLink: '查看数据处理与保留说明',
  },
};

export function ToolSpecsCard({
  locale,
  spec,
}: {
  locale: string;
  spec: ConverterToolSpec;
}) {
  const l = LABELS[locale] ?? LABELS.en;
  const rows = [
    { label: l.input, value: spec.inputFormats },
    { label: l.output, value: spec.outputFormats },
    { label: l.limit, value: spec.sizeLimit },
    {
      label: l.processing,
      value: spec.processing === 'browser-local' ? l.localValue : l.serverValue,
    },
    {
      label: l.account,
      value:
        spec.accountModel === 'no-account-free'
          ? l.freeValue
          : l.accountValue,
    },
    { label: l.retention, value: spec.retention },
  ];

  return (
    <section
      aria-label={l.heading}
      className="mx-auto mt-10 w-full max-w-5xl px-4"
    >
      <div className="border-border bg-card rounded-2xl border p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <h2 className="text-foreground text-lg font-semibold">{l.heading}</h2>
          {(locale === 'en' || locale === 'zh') && (
            <Link
              href="/security"
              className="text-primary text-xs font-medium underline-offset-4 hover:underline"
            >
              {l.securityLink}
            </Link>
          )}
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-1">
              <dt className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                {row.label}
              </dt>
              <dd className="text-foreground text-sm leading-relaxed">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
