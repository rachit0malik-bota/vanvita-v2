import type { MetadataRoute } from 'next';
import { INITIAL_BLOG_POSTS } from '../data/vanvitaData';
import { PAGE_PATHS } from '../lib/routes';
import { SITE_URL } from '../lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.entries(PAGE_PATHS)
    .filter(([key]) => key !== 'admin')
    .map(([key, path]) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'weekly' as const,
      priority: key === 'home' ? 1 : 0.7,
    }));

  const posts = INITIAL_BLOG_POSTS.filter((p) => p.published).map((p) => ({
    url: `${SITE_URL}/journal/${p.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  return [...pages, ...posts];
}
