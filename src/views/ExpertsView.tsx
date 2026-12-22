'use client';

import { CoachingSection } from '../components/CoachingSection';
import { YogaSpecialistFinder } from '../components/YogaSpecialistFinder';
import { useBooking } from '../context/BookingContext';

export function ExpertsView() {
  const { navigateTo, selectDiscipline, selectMaster, bookFinderRecommendation } =
    useBooking();

  return (
    <>
      <CoachingSection
        onSelectDiscipline={selectDiscipline}
        onSelectMaster={selectMaster}
      />
      <YogaSpecialistFinder
        onBookRecommendation={bookFinderRecommendation}
        onNavigate={navigateTo}
      />
    </>
  );
}
