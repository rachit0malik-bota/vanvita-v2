'use client';

import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { useBooking } from '../context/BookingContext';
import { ConciergeBlock } from './ConciergeBlock';

export function BookView() {
  const { selectMaster } = useBooking();

  return (
    <>
      <TestimonialsSection onSelectMaster={selectMaster} />
      <ConciergeBlock />
      <InteractiveFaqAccordion />
    </>
  );
}
