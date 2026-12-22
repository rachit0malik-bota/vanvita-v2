import type { Metadata } from 'next';
import { INITIAL_BLOG_POSTS } from '../../../../data/vanvitaData';
import { JournalView } from '../../../../views/JournalView';

type Params = Promise<{ slug: string }>;

// Pre-render the seeded posts. Posts added later in the admin panel are
// resolved on the client (`dynamicParams` stays on).
export function generateStaticParams() {
  return INITIAL_BLOG_POSTS.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = INITIAL_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: 'Journal' };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.coverImage, alt: post.coverAlt }],
    },
  };
}

export default async function JournalPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  return <JournalView slug={slug} />;
}
