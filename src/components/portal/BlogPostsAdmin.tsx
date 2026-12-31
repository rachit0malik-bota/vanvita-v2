'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserTime } from '../UserTime';

interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  featured: boolean;
  publishedDate: string;
  createdAt: string;
}

export function BlogPostsAdmin({ posts: initialPosts }: { posts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const router = useRouter();

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/cms/blog/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((p) => p.filter((post) => post.id !== id));
      router.refresh();
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E8D9CC] overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E8D9CC] bg-[#FAF6F3]">
            {['Title', 'Category', 'Status', 'Created', ''].map((h) => (
              <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-[#A0856A] uppercase tracking-wide">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {posts.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center py-10 text-sm text-[#A0856A]">
                No posts yet.{' '}
                <Link href="/portal/admin/cms/blog/new" className="text-[#752D43] hover:underline">
                  Create the first one
                </Link>
              </td>
            </tr>
          ) : (
            posts.map((p, i) => (
              <tr key={p.id} className={`border-b border-[#F0E6DA] hover:bg-[#FAF6F3] transition ${i === posts.length - 1 ? 'border-0' : ''}`}>
                <td className="px-5 py-3">
                  <p className="font-medium text-[#3B2314]">{p.title}</p>
                  <p className="text-xs text-[#A0856A] font-mono">{p.slug}</p>
                </td>
                <td className="px-5 py-3 text-xs text-[#6E5343]">{p.category}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    p.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-[#6E5343]">
                  <UserTime value={p.createdAt} variant="datetime" showZone />
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-3 justify-end">
                    <Link href={`/portal/admin/cms/blog/${p.id}`} className="text-xs text-[#752D43] hover:underline">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id, p.title)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
