'use client';

import { AboutSection } from '../components/AboutSection';
import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { KeyMetricsSection } from '../components/KeyMetricsSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { useBooking } from '../context/BookingContext';

export function AboutView() {
  const { navigateTo, bookFreeIntro, selectMaster } = useBooking();

  return (
    <>
      <AboutSection
        onBookFreeIntro={() => bookFreeIntro()}
        onExploreExperts={() => navigateTo('experts')}
      />
      <KeyMetricsSection
        onExploreSchedule={() => navigateTo('schedule')}
        onBookFreeIntro={() => bookFreeIntro()}
      />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
