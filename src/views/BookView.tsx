'use client';

import { ConsumerOnboarding } from '../components/ConsumerOnboarding';
import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { useBooking } from '../context/BookingContext';
import { ConciergeBlock } from './ConciergeBlock';

export function BookView() {
  const { conciergeDraft, selectMaster, bookOnboardingPlan, navigateTo } = useBooking();

  // When arriving from a completed onboarding, finder, teacher, or programme flow,
  // show the prefilled Contact & Booking Desk immediately at the top of /book.
  const hasMatchedContext = Boolean(
    conciergeDraft.masterId ||
      conciergeDraft.businessProgramId ||
      conciergeDraft.retreatId ||
      conciergeDraft.reschedulingInquiryId ||
      conciergeDraft.inquiryType !== 'free-intro'
  );

  const onboardingSection = (
    <ConsumerOnboarding
      compact={!hasMatchedContext}
      onBookWithPlan={(result) => {
        bookOnboardingPlan(result);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onNavigate={navigateTo}
    />
  );

  return hasMatchedContext ? (
    <>
      <ConciergeBlock />
      {onboardingSection}
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  ) : (
    <>
      {onboardingSection}
      <ConciergeBlock />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
