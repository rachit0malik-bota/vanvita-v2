'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { BUSINESS_PROGRAMS, COACHING_DISCIPLINES } from '../data/vanvitaData';
import { pagePath } from '../lib/routes';
import {
  ConciergeDraft,
  LiveScheduleClass,
  PageRoute,
  SavedInquiry,
  YogaFinderAnswers,
  YogaFinderRecommendation,
} from '../types/vanvita';
import type { ConsumerOnboardingResult } from '../components/ConsumerOnboarding';
import { useVanvitaCms } from './VanvitaCmsContext';

const STORAGE_KEY = 'vanvita_saved_inquiries_v1';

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

interface BookingContextValue {
  /** Navigate to a top-level page. */
  navigateTo: (page: PageRoute) => void;

  // Saved inquiries (bookings) + drawer
  savedInquiries: SavedInquiry[];
  activeInquiryCount: number;
  isDrawerOpen: boolean;
  openInquiries: () => void;
  closeInquiries: () => void;
  submitInquiry: (inquiry: SavedInquiry, replacingId?: string) => void;
  rescheduleInquiry: (inquiry: SavedInquiry) => void;
  cancelInquiry: (id: string) => void;

  // Concierge draft (prefill context for /book)
  conciergeDraft: ConciergeDraft;
  clearDraftContext: () => void;

  // "Book…" entry points used all over the site
  bookFreeIntro: (context?: string) => void;
  joinHerWayPilot: () => void;
  bookScheduleClass: (classItem: LiveScheduleClass, timezoneLabel: string) => void;
  selectDiscipline: (disciplineId: string, masterId: string) => void;
  selectMaster: (masterId: string) => void;
  bookFromLibrary: (masterId: string, guideTitle: string) => void;
  bookFinderRecommendation: (
    recommendation: YogaFinderRecommendation,
    answers: YogaFinderAnswers
  ) => void;
  bookOnboardingPlan: (result: ConsumerOnboardingResult) => void;
  selectYogaStyle: (styleName: string, masterId: string) => void;
  bookFromBlog: (masterId: string, postTitle: string) => void;
  requestBusinessProposal: (programId: string, summaryNotes: string) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const {
    cms: { specialists },
  } = useVanvitaCms();

  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [conciergeDraft, setConciergeDraft] = useState<ConciergeDraft>({
    inquiryType: 'free-intro',
  });

  // Load saved inquiries after mount (avoids server/client hydration mismatch).
  useEffect(() => {
    setSavedInquiries(loadSavedInquiries());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return; // never overwrite saved data with the initial []
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [savedInquiries, hydrated]);

  const navigateTo = useCallback(
    (page: PageRoute) => {
      router.push(pagePath(page));
    },
    [router]
  );

  const openConcierge = useCallback(
    (draft: ConciergeDraft) => {
      setConciergeDraft(draft);
      router.push(pagePath('concierge'));
    },
    [router]
  );

  const value = useMemo<BookingContextValue>(() => {
    const bookFreeIntro: BookingContextValue['bookFreeIntro'] = (context) => {
      openConcierge({
        inquiryType: 'free-intro',
        contextLabel: context
          ? `Free Intro — ${context}`
          : 'Complimentary Free Intro Session',
        prefilledNotes: context
          ? `Interested in starting with a Free Intro session focused on ${context}.`
          : 'Would love to explore VANVITA Online Wellness with a Free Intro session.',
      });
    };

    const joinHerWayPilot: BookingContextValue['joinHerWayPilot'] = () => {
      openConcierge({
        inquiryType: 'herway-pilot',
        contextLabel: 'HerWAY — Supervised Postpartum Wellbeing Pilot',
        prefilledNotes:
          'Interested in joining the small supervised HerWAY postpartum wellbeing pilot cohort.',
      });
    };

    const bookScheduleClass: BookingContextValue['bookScheduleClass'] = (
      classItem,
      timezoneLabel
    ) => {
      openConcierge({
        inquiryType: classItem.modality === 'HerWAY Pilot' ? 'herway-pilot' : 'free-intro',
        masterId: classItem.expertId,
        contextLabel: `Live Class — ${classItem.title} (${classItem.dayOfWeek})`,
        prefilledNotes: `Interested in joining "${classItem.title}" with ${classItem.expertName} (${classItem.dayOfWeek}, ${timezoneLabel}).`,
      });
    };

    const selectDiscipline: BookingContextValue['selectDiscipline'] = (
      disciplineId,
      masterId
    ) => {
      const discipline = COACHING_DISCIPLINES.find((d) => d.id === disciplineId);
      openConcierge({
        inquiryType: 'consultation',
        disciplineId,
        masterId,
        contextLabel: discipline
          ? `One-to-One Coaching — ${discipline.title}`
          : undefined,
        prefilledNotes: discipline
          ? `Interested in ${discipline.title} (${discipline.cadence}).`
          : '',
      });
    };

    const selectMaster: BookingContextValue['selectMaster'] = (masterId) => {
      const master = specialists.find((m) => m.id === masterId);
      const matchedDiscipline = COACHING_DISCIPLINES.find(
        (d) => d.recommendedMasterId === masterId
      );
      openConcierge({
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
    };

    const bookFromLibrary: BookingContextValue['bookFromLibrary'] = (
      masterId,
      guideTitle
    ) => {
      const master = specialists.find((m) => m.id === masterId);
      const matchedDiscipline = COACHING_DISCIPLINES.find(
        (d) => d.recommendedMasterId === masterId
      );
      openConcierge({
        inquiryType: 'free-intro',
        disciplineId: matchedDiscipline?.id || COACHING_DISCIPLINES[0].id,
        masterId,
        contextLabel: `Recorded Library & Live Intro — ${guideTitle}`,
        prefilledNotes: `Inspired by "${guideTitle}" in the VANVITA Recorded Library. Would like to explore live guidance with ${master?.name || 'a VANVITA teacher'}.`,
      });
    };

    const bookFinderRecommendation: BookingContextValue['bookFinderRecommendation'] = (
      recommendation,
      answers
    ) => {
      const master = specialists.find((m) => m.id === recommendation.specialistId);
      openConcierge({
        inquiryType: recommendation.inquiryType,
        masterId: recommendation.specialistId,
        contextLabel: `Matched Plan — ${recommendation.primaryStyle.name} (${recommendation.programTitle})`,
        prefilledNotes: `5-Step Finder Match: ${recommendation.primaryStyle.name} + ${recommendation.complementaryPractice.name}. Programme: ${recommendation.programTitle}. Body focus: ${answers.physicalNeed || 'general'}. Mental focus: ${answers.mentalNeed || 'calm'}. Matched Specialist: ${master?.name || 'VANVITA Faculty'}.`,
      });
    };

    const bookOnboardingPlan: BookingContextValue['bookOnboardingPlan'] = (
      result
    ) => {
      const targetInquiryType =
        result.targetPage === 'herway'
          ? 'herway-pilot'
          : result.targetPage === 'business'
            ? 'business-program'
            : 'free-intro';
      openConcierge({
        inquiryType: targetInquiryType,
        masterId: result.specialistId,
        contextLabel: result.recommendedPlanTitle,
        prefilledNotes: `${result.inquiryContext}. Recommended Style: ${result.recommendedStyle}.`,
      });
    };

    const selectYogaStyle: BookingContextValue['selectYogaStyle'] = (
      styleName,
      masterId
    ) => {
      const master = specialists.find((m) => m.id === masterId);
      openConcierge({
        inquiryType: 'free-intro',
        masterId,
        contextLabel: `Yoga Style Intro — ${styleName}`,
        prefilledNotes: `Interested in trying ${styleName} with ${master?.name || 'a VANVITA specialist'}.`,
      });
    };

    const bookFromBlog: BookingContextValue['bookFromBlog'] = (masterId, postTitle) => {
      const master = specialists.find((m) => m.id === masterId);
      openConcierge({
        inquiryType: 'free-intro',
        masterId,
        contextLabel: `VANVITA Journal — ${postTitle}`,
        prefilledNotes: `Read "${postTitle}" on the VANVITA Journal and would like a Free Intro with ${master?.name || 'a VANVITA specialist'}.`,
      });
    };

    const requestBusinessProposal: BookingContextValue['requestBusinessProposal'] = (
      programId,
      summaryNotes
    ) => {
      const program = BUSINESS_PROGRAMS.find((p) => p.id === programId);
      openConcierge({
        inquiryType: 'business-program',
        businessProgramId: program?.id || BUSINESS_PROGRAMS[0].id,
        contextLabel: program
          ? `For Business — ${program.title}`
          : 'Corporate Burnout & Retreat Briefing',
        prefilledNotes: summaryNotes,
      });
    };

    const submitInquiry: BookingContextValue['submitInquiry'] = (
      inquiry,
      replacingId
    ) => {
      setSavedInquiries((prev) => {
        if (replacingId) {
          return prev.map((item) => (item.id === replacingId ? inquiry : item));
        }
        return [inquiry, ...prev];
      });
      setConciergeDraft({ inquiryType: inquiry.inquiryType });
    };

    const rescheduleInquiry: BookingContextValue['rescheduleInquiry'] = (inquiry) => {
      setIsDrawerOpen(false);
      openConcierge({
        inquiryType: inquiry.inquiryType,
        contextLabel: `Rescheduling ${inquiry.referenceCode} — ${inquiry.subjectTitle}`,
        prefilledNotes: inquiry.notes,
        reschedulingInquiryId: inquiry.id,
      });
    };

    const cancelInquiry: BookingContextValue['cancelInquiry'] = (id) => {
      setSavedInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item))
      );
    };

    return {
      navigateTo,
      savedInquiries,
      activeInquiryCount: savedInquiries.filter((i) => i.status === 'confirmed').length,
      isDrawerOpen,
      openInquiries: () => setIsDrawerOpen(true),
      closeInquiries: () => setIsDrawerOpen(false),
      submitInquiry,
      rescheduleInquiry,
      cancelInquiry,
      conciergeDraft,
      clearDraftContext: () =>
        setConciergeDraft((prev) => ({ inquiryType: prev.inquiryType })),
      bookFreeIntro,
      joinHerWayPilot,
      bookScheduleClass,
      selectDiscipline,
      selectMaster,
      bookFromLibrary,
      bookFinderRecommendation,
      bookOnboardingPlan,
      selectYogaStyle,
      bookFromBlog,
      requestBusinessProposal,
    };
  }, [navigateTo, openConcierge, specialists, savedInquiries, isDrawerOpen, conciergeDraft]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used inside a BookingProvider');
  }
  return ctx;
}
