'use client';

import { ConsumerOnboarding } from '../components/ConsumerOnboarding';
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
    bookOnboardingPlan,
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
      <ConsumerOnboarding
        onBookWithPlan={bookOnboardingPlan}
        onNavigate={navigateTo}
      />
      <YogaSpecialistFinder
        collapsible
        onBookRecommendation={bookFinderRecommendation}
        onNavigate={navigateTo}
      />
      <YogaStylesDirectory onSelectStyle={selectYogaStyle} onNavigate={navigateTo} />
      <TestimonialsSection onSelectMaster={selectMaster} />
      <InteractiveFaqAccordion />
    </>
  );
}
