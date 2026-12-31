import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPostsAdmin } from '../../../../../server/cms';
import { BlogPostsAdmin } from '../../../../../components/portal/BlogPostsAdmin';

export const metadata: Metadata = { title: 'Blog Posts' };

export default async function AdminBlogPage() {
  const posts = await getAllPostsAdmin();

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/portal/admin/cms" className="text-xs text-[#A0856A] hover:text-[#752D43] mb-1 block">
            ← CMS
          </Link>
          <h1 className="font-serif text-2xl text-[#3B2314]">Blog Posts</h1>
        </div>
        <Link
          href="/portal/admin/cms/blog/new"
          className="px-5 py-2.5 rounded-full bg-[#752D43] text-white text-sm font-medium hover:bg-[#5E2435] transition"
        >
          New post
        </Link>
      </div>

      <BlogPostsAdmin posts={posts.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        category: p.category,
        status: p.status,
        featured: p.featured,
        publishedDate: p.publishedDate,
        createdAt: p.createdAt.toISOString(),
      }))} />
    </div>
  );
}
