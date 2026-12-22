'use client';

import { ScheduleSection } from '../components/ScheduleSection';
import { useBooking } from '../context/BookingContext';
import { ConciergeBlock } from './ConciergeBlock';

export function ScheduleView() {
  const { bookScheduleClass } = useBooking();

  return (
    <>
      <ScheduleSection onBookClass={bookScheduleClass} />
      <ConciergeBlock />
    </>
  );
}
