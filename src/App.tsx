/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { BlogSection } from './components/BlogSection';
import { BusinessSection } from './components/BusinessSection';
import { CoachingSection } from './components/CoachingSection';
import { ConsultationConcierge } from './components/ConsultationConcierge';
import { Footer } from './components/Footer';
import { HerWaySection } from './components/HerWaySection';
import {
  InteractiveFaqAccordion,
  YogaServicesOverview,
} from './components/HomeExperiences';
import { InquiriesDrawer } from './components/InquiriesDrawer';
import { KeyMetricsSection } from './components/KeyMetricsSection';
import { Navbar } from './components/Navbar';
import { PracticeLibrary } from './components/PracticeLibrary';
import { SanctuaryScrollStory } from './components/SanctuaryScrollStory';
import { ScheduleSection } from './components/ScheduleSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { StudioAdminPanel } from './components/StudioAdminPanel';
import { TestimonialsSection } from './components/TestimonialsSection';
import { YogaSpecialistFinder } from './components/YogaSpecialistFinder';
import { YogaStylesDirectory } from './components/YogaStylesDirectory';
import { useVanvitaCms } from './context/VanvitaCmsContext';
import {
  BUSINESS_PROGRAMS,
  COACHING_DISCIPLINES,
} from './data/vanvitaData';
import {
  ConciergeDraft,
  LiveScheduleClass,
  PageRoute,
  SavedInquiry,
  YogaFinderAnswers,
  YogaFinderRecommendation,
} from './types/vanvita';

const STORAGE_KEY = 'vanvita_saved_inquiries_v1';
const VALID_PAGES: PageRoute[] = [
  'home',
  'online-wellness',
  'herway',
  'experts',
  'schedule',
  'business',
  'blog',
  'about',
  'concierge',
  'admin',
];

const LEGACY_HASH_MAP: Record<string, PageRoute> = {
  coaching: 'experts',
  library: 'online-wellness',
  retreats: 'business',
  journal: 'blog',
  studio: 'admin',
};

function loadSavedInquiries(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getInitialPageFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_PAGES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  if (LEGACY_HASH_MAP[hash]) {
    return LEGACY_HASH_MAP[hash];
  }
  return 'home';
}

export default function App() {
  const {
    cms: { specialists },
  } = useVanvitaCms();
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    getInitialPageFromHash()
  );
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() =>
    loadSavedInquiries()
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [pendingGuideId, setPendingGuideId] = useState<string | null>(null);
  const [conciergeDraft, setConciergeDraft] = useState<ConciergeDraft>({
    inquiryType: 'free-intro',
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [savedInquiries]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getInitialPageFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page: PageRoute, scrollSelector?: string) => {
    setCurrentPage(page);
    const nextHash = page === 'home' ? '#home' : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }

    if (scrollSelector) {
      window.setTimeout(() => {
        const el = document.querySelector(scrollSelector);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBookFreeIntro = (context?: string) => {
    setConciergeDraft({
      inquiryType: 'free-intro',
      contextLabel: context ? `Free Intro — ${context}` : 'Complimentary Free Intro Session',
      prefilledNotes: context
        ? `Interested in starting with a Free Intro session focused on ${context}.`
        : 'Would love to explore VANVITA Online Wellness with a Free Intro session.',
    });
    navigateTo('concierge', '#concierge');
  };

  const handleJoinHerWayPilot = () => {
    setConciergeDraft({
      inquiryType: 'herway-pilot',
      contextLabel: 'HerWAY — Supervised Postpartum Wellbeing Pilot',
      prefilledNotes:
        'Interested in joining the small supervised HerWAY postpartum wellbeing pilot cohort.',
    });
    navigateTo('concierge', '#concierge');
  };

  const handleBookScheduleClass = (classItem: LiveScheduleClass, timezoneLabel: string) => {
    setConciergeDraft({
      inquiryType: classItem.modality === 'HerWAY Pilot' ? 'herway-pilot' : 'free-intro',
      masterId: classItem.expertId,
      contextLabel: `Live Class — ${classItem.title} (${classItem.dayOfWeek})`,
      prefilledNotes: `Interested in joining "${classItem.title}" with ${classItem.expertName} (${classItem.dayOfWeek}, ${timezoneLabel}).`,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleSelectDiscipline = (disciplineId: string, masterId: string) => {
    const discipline = COACHING_DISCIPLINES.find((d) => d.id === disciplineId);
    setConciergeDraft({
      inquiryType: 'consultation',
      disciplineId,
      masterId,
      contextLabel: discipline ? `One-to-One Coaching — ${discipline.title}` : undefined,
      prefilledNotes: discipline
        ? `Interested in ${discipline.title} (${discipline.cadence}).`
        : '',
    });
    navigateTo('concierge', '#concierge');
  };

  const handleSelectMaster = (masterId: string) => {
    const master = specialists.find((m) => m.id === masterId);
    const matchedDiscipline = COACHING_DISCIPLINES.find(
      (d) => d.recommendedMasterId === masterId
    );
    setConciergeDraft({
      inquiryType: 'consultation',
      disciplineId: matchedDiscipline?.id || COACHING_DISCIPLINES[0].id,
      masterId: master?.id || specialists[0]?.id,
      contextLabel: master
        ? `Meet Our Expert — ${master.name} (${master.baseCity})`
        : undefined,
      prefilledNotes: master
        ? `Requesting a one-to-one wellbeing intro with ${master.name}.`
        : '',
    });
    navigateTo('concierge', '#concierge');
  };

  const handleBookFromLibrary = (masterId: string, guideTitle: string) => {
    const master = specialists.find((m) => m.id === masterId);
    const matchedDiscipline = COACHING_DISCIPLINES.find(
      (d) => d.recommendedMasterId === masterId
    );
    setConciergeDraft({
      inquiryType: 'free-intro',
      disciplineId: matchedDiscipline?.id || COACHING_DISCIPLINES[0].id,
      masterId,
      contextLabel: `Recorded Library & Live Intro — ${guideTitle}`,
      prefilledNotes: `Inspired by "${guideTitle}" in the VANVITA Recorded Library. Would like to explore live guidance with ${master?.name || 'a VANVITA teacher'}.`,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleBookFinderRecommendation = (
    recommendation: YogaFinderRecommendation,
    answers: YogaFinderAnswers
  ) => {
    const master = specialists.find((m) => m.id === recommendation.specialistId);
    setConciergeDraft({
      inquiryType: recommendation.inquiryType,
      masterId: recommendation.specialistId,
      contextLabel: `Matched Plan — ${recommendation.primaryStyle.name} (${recommendation.programTitle})`,
      prefilledNotes: `5-Step Finder Match: ${recommendation.primaryStyle.name} + ${recommendation.complementaryPractice.name}. Programme: ${recommendation.programTitle}. Body focus: ${answers.physicalNeed || 'general'}. Mental focus: ${answers.mentalNeed || 'calm'}. Matched Specialist: ${master?.name || 'VANVITA Faculty'}.`,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleSelectYogaStyle = (styleName: string, masterId: string) => {
    const master = specialists.find((m) => m.id === masterId);
    setConciergeDraft({
      inquiryType: 'free-intro',
      masterId,
      contextLabel: `Yoga Style Intro — ${styleName}`,
      prefilledNotes: `Interested in trying ${styleName} with ${master?.name || 'a VANVITA specialist'}.`,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleBookFromBlog = (masterId: string, postTitle: string) => {
    const master = specialists.find((m) => m.id === masterId);
    setConciergeDraft({
      inquiryType: 'free-intro',
      masterId,
      contextLabel: `VANVITA Journal — ${postTitle}`,
      prefilledNotes: `Read "${postTitle}" on the VANVITA Journal and would like a Free Intro with ${master?.name || 'a VANVITA specialist'}.`,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleRequestBusinessProposal = (programId: string, summaryNotes: string) => {
    const program = BUSINESS_PROGRAMS.find((p) => p.id === programId);
    setConciergeDraft({
      inquiryType: 'business-program',
      businessProgramId: program?.id || BUSINESS_PROGRAMS[0].id,
      contextLabel: program
        ? `For Business — ${program.title}`
        : 'Corporate Burnout & Retreat Briefing',
      prefilledNotes: summaryNotes,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleSubmitInquiry = (inquiry: SavedInquiry, replacingId?: string) => {
    setSavedInquiries((prev) => {
      if (replacingId) {
        return prev.map((item) => (item.id === replacingId ? inquiry : item));
      }
      return [inquiry, ...prev];
    });
    setConciergeDraft({ inquiryType: inquiry.inquiryType });
  };

  const handleReschedule = (inquiry: SavedInquiry) => {
    setIsDrawerOpen(false);
    setConciergeDraft({
      inquiryType: inquiry.inquiryType,
      contextLabel: `Rescheduling ${inquiry.referenceCode} — ${inquiry.subjectTitle}`,
      prefilledNotes: inquiry.notes,
      reschedulingInquiryId: inquiry.id,
    });
    navigateTo('concierge', '#concierge');
  };

  const handleCancelInquiry = (id: string) => {
    setSavedInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item))
    );
  };

  const activeInquiryCount = savedInquiries.filter((i) => i.status === 'confirmed').length;

  return (
    <div className="min-h-screen bg-[#F2EAE5] text-[#51372E] flex flex-col relative">
      <ScrollProgressBar />

      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => navigateTo(page)}
        onBusinessClick={() => navigateTo('business')}
        onBookClick={() => handleBookFreeIntro()}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <SanctuaryScrollStory
                onBookFreeIntro={() => handleBookFreeIntro()}
                onNavigate={(page) => navigateTo(page)}
                activeInquiryCount={activeInquiryCount}
                onOpenInquiries={() => setIsDrawerOpen(true)}
              />

              <YogaSpecialistFinder
                onBookRecommendation={handleBookFinderRecommendation}
                onNavigate={(page) => navigateTo(page)}
              />

              <YogaStylesDirectory
                onSelectStyle={handleSelectYogaStyle}
                onNavigate={(page) => navigateTo(page)}
              />

              <TestimonialsSection onSelectMaster={handleSelectMaster} />

              <InteractiveFaqAccordion />
            </motion.div>
          )}

          {currentPage === 'online-wellness' && (
            <motion.div
              key="page-online-wellness"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <YogaServicesOverview
                onExploreOnlineWellness={() => navigateTo('online-wellness')}
                onExploreSchedule={() => navigateTo('schedule')}
                onExploreHerWay={() => navigateTo('herway')}
                onExploreBusiness={() => navigateTo('business')}
                onBookFreeIntro={handleBookFreeIntro}
                onSelectDiscipline={handleSelectDiscipline}
              />

              <PracticeLibrary
                initialGuideId={pendingGuideId}
                onClearInitialGuide={() => setPendingGuideId(null)}
                onBookWithMaster={handleBookFromLibrary}
              />

              <YogaSpecialistFinder
                onBookRecommendation={handleBookFinderRecommendation}
                onNavigate={(page) => navigateTo(page)}
              />
            </motion.div>
          )}

          {currentPage === 'herway' && (
            <motion.div
              key="page-herway"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <HerWaySection onJoinPilot={handleJoinHerWayPilot} />

              <TestimonialsSection onSelectMaster={handleSelectMaster} />

              <InteractiveFaqAccordion />
            </motion.div>
          )}

          {currentPage === 'experts' && (
            <motion.div
              key="page-experts"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <CoachingSection
                onSelectDiscipline={handleSelectDiscipline}
                onSelectMaster={handleSelectMaster}
              />

              <YogaSpecialistFinder
                onBookRecommendation={handleBookFinderRecommendation}
                onNavigate={(page) => navigateTo(page)}
              />
            </motion.div>
          )}

          {currentPage === 'schedule' && (
            <motion.div
              key="page-schedule"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <ScheduleSection onBookClass={handleBookScheduleClass} />

              <ConsultationConcierge
                draft={conciergeDraft}
                onClearDraftContext={() =>
                  setConciergeDraft((prev) => ({ inquiryType: prev.inquiryType }))
                }
                savedInquiries={savedInquiries}
                onSubmitInquiry={handleSubmitInquiry}
                onOpenInquiries={() => setIsDrawerOpen(true)}
              />
            </motion.div>
          )}

          {currentPage === 'business' && (
            <motion.div
              key="page-business"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <BusinessSection onRequestProposal={handleRequestBusinessProposal} />

              <TestimonialsSection onSelectMaster={handleSelectMaster} />

              <InteractiveFaqAccordion />
            </motion.div>
          )}

          {currentPage === 'blog' && (
            <motion.div
              key="page-blog"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <BlogSection onBookWithAuthor={handleBookFromBlog} />
            </motion.div>
          )}

          {currentPage === 'admin' && (
            <motion.div
              key="page-admin"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <StudioAdminPanel onNavigate={(page) => navigateTo(page)} />
            </motion.div>
          )}

          {currentPage === 'about' && (
            <motion.div
              key="page-about"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <AboutSection
                onBookFreeIntro={() => handleBookFreeIntro()}
                onExploreExperts={() => navigateTo('experts')}
              />

              <KeyMetricsSection
                onExploreSchedule={() => navigateTo('schedule')}
                onBookFreeIntro={() => handleBookFreeIntro()}
              />

              <TestimonialsSection onSelectMaster={handleSelectMaster} />

              <InteractiveFaqAccordion />
            </motion.div>
          )}

          {currentPage === 'concierge' && (
            <motion.div
              key="page-concierge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pt-20 sm:pt-24"
            >
              <TestimonialsSection onSelectMaster={handleSelectMaster} />

              <ConsultationConcierge
                draft={conciergeDraft}
                onClearDraftContext={() =>
                  setConciergeDraft((prev) => ({ inquiryType: prev.inquiryType }))
                }
                savedInquiries={savedInquiries}
                onSubmitInquiry={handleSubmitInquiry}
                onOpenInquiries={() => setIsDrawerOpen(true)}
              />

              <InteractiveFaqAccordion />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer onNavigate={(page) => navigateTo(page)} />

      <InquiriesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        inquiries={savedInquiries}
        onReschedule={handleReschedule}
        onCancelInquiry={handleCancelInquiry}
      />
    </div>
  );
}
