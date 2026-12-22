'use client';

import { BusinessSection } from '../components/BusinessSection';
import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { useBooking } from '../context/BookingContext';

export function BusinessView() {
  const { requestBusinessProposal, selectMaster } = useBooking();

  return (
    <>
      <BusinessSection onRequestProposal={requestBusinessProposal} />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
