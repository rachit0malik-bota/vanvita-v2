import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'CMS' };

const sections = [
  { href: '/portal/admin/cms/blog', label: 'Blog Posts', description: 'Create and manage journal articles' },
  { href: '/portal/admin/cms/programmes', label: 'Programmes', description: 'Online wellbeing programmes' },
  { href: '/portal/admin/cms/yoga-styles', label: 'Yoga Styles', description: 'Practice style directory' },
  { href: '/portal/admin/cms/faqs', label: 'FAQs', description: 'Frequently asked questions' },
  { href: '/portal/admin/cms/site-content', label: 'Site Content', description: 'Hero, footer, and copy blocks' },
];

export default function CmsIndexPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-2xl text-[#3B2314]">Content Management</h1>
        <p className="text-sm text-[#A0856A] mt-1">Manage website content and blog posts</p>
      </div>

      <div className="grid gap-4">
        {sections.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="block bg-white rounded-2xl border border-[#E8D9CC] p-5 hover:border-[#D4BBA8] hover:shadow-sm transition group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-[#3B2314] group-hover:text-[#752D43] transition">{s.label}</p>
                <p className="text-sm text-[#A0856A] mt-0.5">{s.description}</p>
              </div>
              <svg className="w-4 h-4 text-[#A0856A] group-hover:text-[#752D43] transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
