'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface PostData {
  id?: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt: string;
  authorTeacherSlug: string;
  publishedDate: string;
  readTime: string;
  featured: boolean;
  status: 'draft' | 'published';
}

interface Props {
  initialData?: Partial<PostData>;
  postId?: string;
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function BlogPostEditor({ initialData, postId }: Props) {
  const router = useRouter();
  const isNew = !postId;

  const [form, setForm] = useState<PostData>({
    title: '',
    slug: '',
    category: '',
    excerpt: '',
    content: '',
    coverImage: '',
    coverAlt: '',
    authorTeacherSlug: '',
    publishedDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    readTime: '5 min read',
    featured: false,
    status: 'draft',
    ...initialData,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field: keyof PostData, value: string | boolean) {
    setForm((f) => {
      const updated = { ...f, [field]: value };
      // Auto-slug from title for new posts
      if (field === 'title' && isNew) {
        updated.slug = slugify(value as string);
      }
      return updated;
    });
  }

  async function handleSave(status: 'draft' | 'published') {
    setSaving(true);
    setError('');

    try {
      const id = postId ?? `blog-${Date.now()}`;
      const url = `/api/admin/cms/blog/${id}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, status }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Could not save post.');
        return;
      }

      router.push('/portal/admin/cms/blog');
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] placeholder-[#A0856A] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition';
  const labelClass = 'block text-xs font-medium text-[#3B2314] mb-1.5';

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <button
          onClick={() => router.back()}
          className="text-xs text-[#A0856A] hover:text-[#752D43] mb-4 block"
        >
          ← Back
        </button>
        <h1 className="font-serif text-2xl text-[#3B2314]">
          {isNew ? 'New post' : 'Edit post'}
        </h1>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-5 bg-white rounded-2xl border border-[#E8D9CC] p-6">
        <div>
          <label className={labelClass}>Title *</label>
          <input type="text" className={inputClass} value={form.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="Article title" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Slug *</label>
            <input type="text" className={inputClass} value={form.slug} onChange={(e) => handleChange('slug', e.target.value)} placeholder="url-friendly-slug" />
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <input type="text" className={inputClass} value={form.category} onChange={(e) => handleChange('category', e.target.value)} placeholder="e.g. Breathwork" />
          </div>
        </div>

        <div>
          <label className={labelClass}>Excerpt *</label>
          <textarea rows={3} className={inputClass} value={form.excerpt} onChange={(e) => handleChange('excerpt', e.target.value)} placeholder="Short description shown in the blog listing" />
        </div>

        <div>
          <label className={labelClass}>Content *</label>
          <textarea rows={12} className={inputClass} value={form.content} onChange={(e) => handleChange('content', e.target.value)} placeholder="Full article text (plain text or markdown)" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Cover image URL</label>
            <input type="text" className={inputClass} value={form.coverImage} onChange={(e) => handleChange('coverImage', e.target.value)} placeholder="/images/..." />
          </div>
          <div>
            <label className={labelClass}>Cover alt text</label>
            <input type="text" className={inputClass} value={form.coverAlt} onChange={(e) => handleChange('coverAlt', e.target.value)} placeholder="Descriptive alt text" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Author teacher slug</label>
            <input type="text" className={inputClass} value={form.authorTeacherSlug} onChange={(e) => handleChange('authorTeacherSlug', e.target.value)} placeholder="ananya-deshmukh" />
          </div>
          <div>
            <label className={labelClass}>Published date</label>
            <input type="text" className={inputClass} value={form.publishedDate} onChange={(e) => handleChange('publishedDate', e.target.value)} placeholder="Dec 20, 2026" />
          </div>
          <div>
            <label className={labelClass}>Read time</label>
            <input type="text" className={inputClass} value={form.readTime} onChange={(e) => handleChange('readTime', e.target.value)} placeholder="5 min read" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="featured"
            type="checkbox"
            checked={form.featured}
            onChange={(e) => handleChange('featured', e.target.checked)}
            className="w-4 h-4 rounded accent-[#752D43]"
          />
          <label htmlFor="featured" className="text-sm text-[#3B2314]">Featured article</label>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={() => handleSave('draft')}
          disabled={saving || !form.title || !form.slug}
          className="px-6 py-2.5 rounded-full border border-[#D4BBA8] text-[#6E5343] text-sm font-medium hover:bg-[#F5EDE6] transition disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save draft'}
        </button>
        <button
          onClick={() => handleSave('published')}
          disabled={saving || !form.title || !form.slug || !form.content}
          className="px-6 py-2.5 rounded-full bg-[#752D43] text-white text-sm font-medium hover:bg-[#5E2435] transition disabled:opacity-60"
        >
          {saving ? 'Publishing…' : 'Publish'}
        </button>
      </div>
    </div>
  );
}
