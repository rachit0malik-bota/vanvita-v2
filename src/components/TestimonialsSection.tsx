'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { CLIENT_TESTIMONIALS } from '../data/vanvitaData';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';
import { SvgLotusLeaves } from './WellbeingIllustrations';

interface TestimonialsSectionProps {
  onSelectMaster?: (masterId: string) => void;
}

export function TestimonialsSection({ onSelectMaster }: TestimonialsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <SectionEntrance id="testimonials" className="relative py-14 lg:py-20 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/4 w-96 h-96 rounded-full bg-[#752D43]/10 blur-[100px] animate-blob-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/5 w-96 h-96 rounded-full bg-[#F5EAE8]/75 blur-[96px] animate-blob-slow-reverse"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="max-w-2xl mx-auto text-center mb-9 sm:mb-12">
            <p className="text-[13px] font-medium text-[#5A1E31] mb-2">
              Member Stories
            </p>
            <h2 className="text-[30px] sm:text-[44px] font-normal leading-[1.08] tracking-[-0.025em] text-[#51372E]">
              Steadier days &amp; calmer{' '}
              <span className="font-cursive text-[44px] sm:text-[62px] text-[#752D43] font-normal leading-none">
                stillness.
              </span>
            </h2>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {CLIENT_TESTIMONIALS.map((item, idx) => {
            const isOpen = expandedId === item.id;

            return (
              <RevealOnScroll key={item.id} delay={idx * 0.05}>
                <motion.article
                  className={`bg-white rounded-[1.75rem] border soft-card-shadow transition-colors ${
                    isOpen ? 'border-[#752D43]/40' : 'border-[#D8CEC4] hover:border-[#752D43]/30'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                    className="w-full p-5 sm:p-7 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-3 py-1 rounded-full bg-[#FBF0F2] text-[#752D43]">
                        <SvgLotusLeaves className="w-3.5 h-3.5" />
                        <span>{item.disciplineTag}</span>
                      </span>

                      <h3 className="text-[19px] sm:text-[22px] font-medium text-[#3B2314] leading-snug">
                        {item.metric}
                      </h3>

                      <p className="text-[13px] text-[#6E5343]">
                        <span className="font-cursive text-[22px] text-[#752D43] mr-2 leading-none">
                          {item.signatureName}
                        </span>
                        · {item.location}
                      </p>
                    </div>

                    <span className="w-9 h-9 rounded-full bg-[#FAF6F3] border border-[#D8CEC4] text-[#752D43] flex items-center justify-center shrink-0 mt-1">
                      <Plus
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 sm:px-7 pb-6 pt-3 border-t border-[#EAE1DA] space-y-4">
                        <blockquote className="text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[#51372E]">
                          “{item.quote}”
                        </blockquote>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-[12px] text-[#6E5343]">
                            {item.role}, {item.organization}
                          </span>
                          {onSelectMaster && (
                            <button
                              type="button"
                              onClick={() => {
                                const masterSlug = item.masterName.toLowerCase().replace(/\s+/g, '-');
                                onSelectMaster(masterSlug);
                              }}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#FBF0F2] hover:bg-[#752D43] text-[12.5px] font-semibold text-[#752D43] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Practice with {item.masterName.split(' ')[0]} →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </SectionEntrance>
  );
}
