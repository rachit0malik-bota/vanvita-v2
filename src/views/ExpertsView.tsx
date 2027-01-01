'use client';

import { useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CoachingSection } from '../components/CoachingSection';
import { YogaSpecialistFinder } from '../components/YogaSpecialistFinder';
import { useBooking } from '../context/BookingContext';

export function ExpertsView() {
  const {
    navigateTo,
    bookFreeIntro,
    selectDiscipline,
    selectMaster,
    bookFinderRecommendation,
  } = useBooking();
  const [matcherOpen, setMatcherOpen] = useState(false);
  const matcherRef = useRef<HTMLDivElement>(null);

  const handleOpenMatcher = () => {
    setMatcherOpen(true);
    setTimeout(() => {
      matcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  return (
    <>
      <CoachingSection
        onSelectDiscipline={selectDiscipline}
        onSelectMaster={selectMaster}
        onOpenMatcher={handleOpenMatcher}
        onBookFreeIntro={() => bookFreeIntro('Experts Faculty · Complimentary Intro Match')}
      />

      {/* Collapsible 5-Step Matcher to keep /experts calm until requested */}
      <section ref={matcherRef} id="experts-matcher" className="pb-16 lg:pb-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-display tracking-[0.15em] uppercase font-semibold text-[#752D43] mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
                <span>5-Step Expert Matcher</span>
              </span>
              <h2 className="font-serif text-[22px] sm:text-[26px] font-normal text-[#3B2314] leading-snug mb-1">
                Prefer a guided style &amp; teacher recommendation?
              </h2>
              <p className="text-[14px] text-[#6E5343]">
                Answer five quick questions about your body, energy, and time zone to get a
                matched VANVITA teacher.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMatcherOpen((prev) => !prev)}
              aria-expanded={matcherOpen}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[13.5px] font-medium bg-[#FAF6F3] hover:bg-[#F2EAE5] text-[#3B2314] border border-[#D8CEC4] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>{matcherOpen ? 'Hide Style Matcher' : 'Open 5-Step Style Matcher'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  matcherOpen ? 'rotate-180 text-[#752D43]' : ''
                }`}
              />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {matcherOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <YogaSpecialistFinder
                onBookRecommendation={bookFinderRecommendation}
                onNavigate={navigateTo}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  );
}
