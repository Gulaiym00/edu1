import BlogPostPageContent from '@/components/BlogPostPageContent';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function BlogPostPage({ params }: Props) {
  const { id } = await params;
  return <BlogPostPageContent postId={id} />;
}
