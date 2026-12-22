'use client';

import { BlogSection } from '../components/BlogSection';
import { useBooking } from '../context/BookingContext';

/** Journal index (no slug) or a single article (slug). */
export function JournalView({ slug }: { slug?: string }) {
  const { bookFromBlog } = useBooking();
  return <BlogSection activeSlug={slug} onBookWithAuthor={bookFromBlog} />;
}
