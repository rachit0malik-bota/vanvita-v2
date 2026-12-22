'use client';

import { HerWaySection } from '../components/HerWaySection';
import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { useBooking } from '../context/BookingContext';

export function HerWayView() {
  const { joinHerWayPilot, selectMaster } = useBooking();

  return (
    <>
      <HerWaySection onJoinPilot={joinHerWayPilot} />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
