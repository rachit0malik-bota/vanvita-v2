'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Search,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { journalPostPath, pagePath } from '../lib/routes';
import { BlogCategory, BlogPost } from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';

interface BlogSectionProps {
  /** When set, render this article (route /journal/[slug]); otherwise the index. */
  activeSlug?: string;
  onBookWithAuthor: (masterId: string, postTitle: string) => void;
}

const BLOG_CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Breathwork',
  'Mind & Nervous System',
  'Posture & Mobility',
  'HerWAY Motherhood',
  'Retreats & Philosophy',
];

export function BlogSection({ activeSlug, onBookWithAuthor }: BlogSectionProps) {
  const router = useRouter();
  const {
    cms: { blogPosts, specialists },
  } = useVanvitaCms();

  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedPosts = blogPosts.filter((p) => p.published);

  const filteredPosts = publishedPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' || post.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const activePost = activeSlug
    ? publishedPosts.find((p) => p.slug === activeSlug) || null
    : null;

  const resolveAuthor = (post: BlogPost) =>
    specialists.find((m) => m.id === post.authorMasterId) || specialists[0];

  if (activeSlug && !activePost) {
    return (
      <SectionEntrance id="blog-missing" className="py-20 lg:py-28">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h1 className="font-serif text-[32px] sm:text-[40px] text-[#3B2314] mb-3">
            We couldn&rsquo;t find that essay.
          </h1>
          <p className="text-[15px] text-[#6E5343] mb-7">
            It may have been unpublished or moved.
          </p>
          <button
            type="button"
            onClick={() => router.push(pagePath('blog'))}
            className="inline-flex items-center gap-2 px-5 py-3 text-[13.5px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to VANVITA Journal</span>
          </button>
        </div>
      </SectionEntrance>
    );
  }

  if (activePost) {
    const author = resolveAuthor(activePost);
    const paragraphs = activePost.content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const relatedPosts = publishedPosts
      .filter((p) => p.id !== activePost.id)
      .slice(0, 2);

    return (
      <SectionEntrance id="blog-reader" className="py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-6">
          <button
            type="button"
            onClick={() => router.push(pagePath('blog'))}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#752D43] hover:text-[#5A1E31] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to VANVITA Journal</span>
          </button>

          <article className="bg-white rounded-[2.5rem] border border-[#D8CEC4] soft-card-shadow overflow-hidden">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EAE1DA]">
              <ResilientImage
                src={activePost.coverImage}
                alt={activePost.coverAlt}
                fallbackTitle={activePost.title}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="p-7 sm:p-11 lg:p-14">
              <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-[#6E5343] mb-4">
                <span className="px-3 py-1 rounded-full bg-[#FBF0F2] border border-[#752D43]/20 text-[#752D43] font-medium">
                  {activePost.category}
                </span>
                <span>{activePost.publishedDate}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activePost.readTime}</span>
                </span>
              </div>

              <h1 className="font-serif text-[32px] sm:text-[42px] font-normal leading-[1.12] tracking-[-0.02em] text-[#3B2314] mb-5">
                {activePost.title}
              </h1>

              <p className="text-[17px] leading-[1.7] text-[#6E5343] pb-7 mb-8 border-b border-[#E8E0D7]">
                {activePost.excerpt}
              </p>

              <div className="space-y-5 text-[16px] leading-[1.82] text-[#3B2314]">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>

              {author && (
                <div className="mt-12 p-6 sm:p-7 rounded-[2rem] bg-[#FAF6F3] border border-[#D8CEC4] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4] shrink-0">
                      <ResilientImage
                        src={author.imageUrl}
                        alt={author.imageAlt}
                        fallbackTitle={author.name}
                        className="w-full h-full object-cover object-[50%_20%]"
                      />
                    </div>
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#752D43]">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Written by VANVITA Specialist</span>
                      </p>
                      <p className="text-[18px] font-medium text-[#3B2314]">
                        {author.name}
                      </p>
                      <p className="text-[13px] text-[#6E5343]">
                        {author.role} · {author.baseCity}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookWithAuthor(author.id, activePost.title)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-[13.5px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Practice with {author.name.split(' ')[0]}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </article>

          {relatedPosts.length > 0 && (
            <div className="mt-14">
              <h2 className="font-serif text-[24px] font-normal text-[#3B2314] mb-6">
                More from the Journal
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedPosts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => router.push(journalPostPath(rel.slug))}
                    className="text-left bg-white rounded-[1.75rem] border border-[#D8CEC4] hover:border-[#752D43]/40 soft-card-shadow overflow-hidden transition-colors cursor-pointer group"
                  >
                    <div className="aspect-[16/9] overflow-hidden bg-[#EAE1DA]">
                      <ResilientImage
                        src={rel.coverImage}
                        alt={rel.coverAlt}
                        fallbackTitle={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5">
                      <span className="text-[11.5px] font-medium text-[#752D43]">
                        {rel.category} · {rel.readTime}
                      </span>
                      <h3 className="text-[18px] font-medium text-[#3B2314] group-hover:text-[#752D43] transition-colors mt-1.5 leading-snug">
                        {rel.title}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionEntrance>
    );
  }

  const featuredPost =
    filteredPosts.find((p) => p.featured) || filteredPosts[0] || null;
  const gridPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : [];

  return (
    <SectionEntrance id="blog" className="py-12 lg:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <RevealOnScroll>
          <div className="max-w-3xl mb-10">
            <span className="inline-flex items-center gap-1.5 font-display tracking-[0.18em] uppercase text-[11.5px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/20 px-4 py-1.5 rounded-full mb-4">
              <BookOpen className="w-3.5 h-3.5 text-[#E8508A]" />
              <span>VANVITA Journal · Mind &amp; Body Essays</span>
            </span>
            <h1 className="font-serif text-[40px] sm:text-[54px] font-normal leading-[1.08] tracking-[-0.02em] text-[#3B2314] mb-4">
              Practical reflections for{' '}
              <span className="font-cursive text-[56px] sm:text-[72px] text-[#E8508A] font-normal leading-none">
                steadier
              </span>{' '}
              days.
            </h1>
            <p className="text-[16px] leading-[1.68] text-[#6E5343]">
              Guidance on breathwork, posture recovery, postpartum care, and sustainable
              daily habits written by our teachers in London, Zurich, Stockholm, and New York.
            </p>
          </div>
        </RevealOnScroll>

        {/* Category Filter + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {BLOG_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#752D43] border-[#752D43] text-[#FAF6F3]'
                      : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#8A7367] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search essays..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#D8CEC4] text-[13.5px] text-[#3B2314] placeholder:text-[#8A7367] focus:outline-2 focus:outline-[#752D43]"
            />
          </div>
        </div>

        {/* Featured Lead Story */}
        {featuredPost ? (
          <motion.article
            whileHover={{ y: -3 }}
            transition={{ duration: 0.25 }}
            onClick={() => router.push(journalPostPath(featuredPost.slug))}
            className="bg-white rounded-[2.5rem] border border-[#D8CEC4] hover:border-[#752D43]/45 soft-card-shadow overflow-hidden mb-10 cursor-pointer group"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#EAE1DA] min-h-[260px]">
                <ResilientImage
                  src={featuredPost.coverImage}
                  alt={featuredPost.coverAlt}
                  fallbackTitle={featuredPost.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#6E5343] mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#752D43] text-[#FAF6F3] font-medium">
                      Featured · {featuredPost.category}
                    </span>
                    <span>{featuredPost.publishedDate}</span>
                    <span>· {featuredPost.readTime}</span>
                  </div>

                  <h2 className="font-serif text-[26px] sm:text-[34px] font-normal leading-[1.14] text-[#3B2314] group-hover:text-[#752D43] transition-colors mb-3">
                    {featuredPost.title}
                  </h2>

                  <p className="text-[15px] leading-[1.7] text-[#6E5343]">
                    {featuredPost.excerpt}
                  </p>
                </div>

                {(() => {
                  const author = resolveAuthor(featuredPost);
                  return (
                    <div className="pt-5 border-t border-[#E8E0D7] flex items-center justify-between gap-4">
                      {author && (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4]">
                            <ResilientImage
                              src={author.imageUrl}
                              alt={author.imageAlt}
                              fallbackTitle={author.name}
                              className="w-full h-full object-cover object-[50%_20%]"
                            />
                          </div>
                          <div>
                            <p className="text-[13.5px] font-medium text-[#3B2314]">
                              {author.name}
                            </p>
                            <p className="text-[12px] text-[#6E5343]">
                              {author.baseCity}
                            </p>
                          </div>
                        </div>
                      )}

                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#752D43]">
                        <span>Read Article</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </motion.article>
        ) : (
          <div className="bg-white rounded-[2rem] border border-[#D8CEC4] p-12 text-center mb-10">
            <p className="font-serif text-[22px] text-[#3B2314] mb-2">
              No essays match your search yet.
            </p>
            <p className="text-[14px] text-[#6E5343]">
              Try clearing the search filter or add a new post in the Studio Admin Panel.
            </p>
          </div>
        )}

        {/* Remaining Published Essays Grid */}
        {gridPosts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => {
              const author = resolveAuthor(post);
              return (
                <motion.article
                  key={post.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => router.push(journalPostPath(post.slug))}
                  className="bg-white rounded-[2rem] border border-[#D8CEC4] hover:border-[#752D43]/45 soft-card-shadow overflow-hidden flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-[#EAE1DA]">
                      <ResilientImage
                        src={post.coverImage}
                        alt={post.coverAlt}
                        fallbackTitle={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#6E5343] mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FBF0F2] text-[#752D43] font-medium">
                          {post.category}
                        </span>
                        <span>{post.readTime}</span>
                      </div>

                      <h3 className="font-serif text-[20px] font-normal leading-snug text-[#3B2314] group-hover:text-[#752D43] transition-colors mb-2.5">
                        {post.title}
                      </h3>

                      <p className="text-[13.5px] leading-[1.65] text-[#6E5343]">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#E8E0D7] flex items-center justify-between gap-3">
                    <span className="text-[12.5px] font-medium text-[#51372E]">
                      {author ? author.name : 'VANVITA Faculty'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#752D43]">
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </SectionEntrance>
  );
}
