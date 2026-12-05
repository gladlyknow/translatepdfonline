import { PageDetail } from '../blocks/page-detail';

export default async function StaticPage({
  locale,
  post,
}: {
  locale?: string;
  post: {
    id: string;
    title: string;
    description?: string;
    created_at?: string;
    body?: React.ReactNode;
    content?: string;
  };
}) {
  return <PageDetail post={post} />;
}
