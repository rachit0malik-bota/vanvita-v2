import type { Metadata } from 'next';
import { BlogPostEditor } from '../../../../../../components/portal/BlogPostEditor';

export const metadata: Metadata = { title: 'New Post' };

export default function NewBlogPostPage() {
  return <BlogPostEditor />;
}
