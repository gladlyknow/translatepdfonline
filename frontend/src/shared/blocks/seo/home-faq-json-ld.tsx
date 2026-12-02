export type FAQItem = {
  question: string;
  answer: string;
};

/** Prevent `</script>`-style breaks inside inline JSON-LD. */
function safeJsonLdStringify(payload: unknown): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

export function HomeFaqJsonLd({
  items,
  inLanguage,
}: {
  items?: FAQItem[] | null;
  inLanguage?: string;
}) {
  const list = (items || []).filter(
    (x): x is FAQItem & { question: string; answer: string } =>
      typeof x?.question === 'string' && typeof x?.answer === 'string'
  );
  if (!list.length) return null;

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
  if (inLanguage) {
    payload.inLanguage = inLanguage;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: safeJsonLdStringify(payload),
      }}
    />
  );
}
