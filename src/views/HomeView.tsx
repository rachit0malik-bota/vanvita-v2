'use client';

import { SanctuaryScrollStory } from '../components/SanctuaryScrollStory';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { YogaSpecialistFinder } from '../components/YogaSpecialistFinder';
import { YogaStylesDirectory } from '../components/YogaStylesDirectory';
import { InteractiveFaqAccordion } from '../components/HomeExperiences';
import { useBooking } from '../context/BookingContext';

export function HomeView() {
  const {
    navigateTo,
    bookFreeIntro,
    activeInquiryCount,
    openInquiries,
    bookFinderRecommendation,
    selectYogaStyle,
    selectMaster,
  } = useBooking();

  return (
    <>
      <SanctuaryScrollStory
        onBookFreeIntro={() => bookFreeIntro()}
        onNavigate={navigateTo}
        activeInquiryCount={activeInquiryCount}
        onOpenInquiries={openInquiries}
      />
      <YogaSpecialistFinder
        onBookRecommendation={bookFinderRecommendation}
        onNavigate={navigateTo}
      />
      <YogaStylesDirectory onSelectStyle={selectYogaStyle} onNavigate={navigateTo} />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
