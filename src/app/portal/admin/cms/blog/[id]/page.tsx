import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db, blogPosts } from '../../../../../../db';
import { eq } from 'drizzle-orm';
import { BlogPostEditor } from '../../../../../../components/portal/BlogPostEditor';

export const metadata: Metadata = { title: 'Edit Post' };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditBlogPostPage({ params }: Props) {
  const { id } = await params;

  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  if (!post) notFound();

  return (
    <BlogPostEditor
      postId={id}
      initialData={{
        title: post.title,
        slug: post.slug,
        category: post.category,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        coverAlt: post.coverAlt,
        authorTeacherSlug: post.authorTeacherSlug ?? '',
        publishedDate: post.publishedDate,
        readTime: post.readTime,
        featured: post.featured,
        status: post.status,
      }}
    />
  );
}
