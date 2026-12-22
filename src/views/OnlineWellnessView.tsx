'use client';

import { YogaServicesOverview } from '../components/HomeExperiences';
import { PracticeLibrary } from '../components/PracticeLibrary';
import { YogaSpecialistFinder } from '../components/YogaSpecialistFinder';
import { useBooking } from '../context/BookingContext';

export function OnlineWellnessView() {
  const {
    navigateTo,
    bookFreeIntro,
    selectDiscipline,
    bookFromLibrary,
    bookFinderRecommendation,
  } = useBooking();

  return (
    <>
      <YogaServicesOverview
        onExploreOnlineWellness={() => navigateTo('online-wellness')}
        onExploreSchedule={() => navigateTo('schedule')}
        onExploreHerWay={() => navigateTo('herway')}
        onExploreBusiness={() => navigateTo('business')}
        onBookFreeIntro={bookFreeIntro}
        onSelectDiscipline={selectDiscipline}
      />
      <PracticeLibrary
        initialGuideId={null}
        onClearInitialGuide={() => {}}
        onBookWithMaster={bookFromLibrary}
      />
      <YogaSpecialistFinder
        onBookRecommendation={bookFinderRecommendation}
        onNavigate={navigateTo}
      />
    </>
  );
}
