'use client';

import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck2,
  Globe2,
  Languages,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { COACHING_DISCIPLINES } from '../data/vanvitaData';
import { MasterTeacher } from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';

interface CoachingSectionProps {
  onSelectDiscipline: (disciplineId: string, masterId: string) => void;
  onSelectMaster: (masterId: string) => void;
  onOpenMatcher?: () => void;
  onBookFreeIntro?: () => void;
}

type FacultyFilterId =
  | 'all'
  | 'yoga-alignment'
  | 'breath-stillness'
  | 'therapeutic'
  | 'herway-restorative'
  | 'corporate';

const FACULTY_FILTERS: Array<{ id: FacultyFilterId; label: string }> = [
  { id: 'all', label: 'All Faculty' },
  { id: 'yoga-alignment', label: 'Yoga & Alignment' },
  { id: 'breath-stillness', label: 'Breath & Stillness' },
  { id: 'therapeutic', label: 'Therapeutic & Inclusive' },
  { id: 'herway-restorative', label: 'HerWAY & Restorative' },
  { id: 'corporate', label: 'Corporate Pilots' },
];

function getMasterSearchText(master: MasterTeacher): string {
  return [
    master.role,
    master.lineage,
    master.availabilityNote,
    master.bio,
    ...master.specialties,
  ]
    .join(' ')
    .toLowerCase();
}

function matchesFacultyFilter(master: MasterTeacher, filterId: FacultyFilterId): boolean {
  if (filterId === 'all') return true;
  const text = getMasterSearchText(master);

  switch (filterId) {
    case 'yoga-alignment':
      return /hatha|vinyasa|viniyoga|yoga|alignment|retreat/.test(text);
    case 'breath-stillness':
      return /breath|pranayama|meditation|stillness|nidra|unwinding/.test(text);
    case 'therapeutic':
      return /therapeutic|inclusive|adaptive|anatomy|biomechanics|decompression|gentle mobility/.test(
        text
      );
    case 'herway-restorative':
      return /herway|postpartum|prenatal|postnatal|restorative|yin|bolster/.test(text);
    case 'corporate':
      return /corporate|burnout|workplace|workshops|programmes/.test(text);
    default:
      return true;
  }
}

function formatExperienceYears(years: number): string {
  return `${years} yrs`;
}

export function CoachingSection({
  onSelectDiscipline,
  onSelectMaster,
  onOpenMatcher,
  onBookFreeIntro,
}: CoachingSectionProps) {
  const {
    cms: { specialists },
  } = useVanvitaCms();
  const [activeFilter, setActiveFilter] = useState<FacultyFilterId>('all');
  const [selectedMaster, setSelectedMaster] = useState<MasterTeacher | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption: string;
    teacherName: string;
  } | null>(null);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>(
    COACHING_DISCIPLINES[0].id
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (lightboxImage) {
        setLightboxImage(null);
      } else if (selectedMaster) {
        setSelectedMaster(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImage, selectedMaster]);

  const filteredSpecialists = specialists.filter((master) =>
    matchesFacultyFilter(master, activeFilter)
  );

  const activeDiscipline =
    COACHING_DISCIPLINES.find((item) => item.id === selectedDisciplineId) ||
    COACHING_DISCIPLINES[0];

  const getTintBg = (tint: 'sage' | 'lavender' | 'blush') => {
    if (tint === 'sage') return 'bg-[#F2EAE5]';
    if (tint === 'lavender') return 'bg-[#FBF0F2]';
    return 'bg-[#FAF6F3]';
  };

  const showConciergeFillCard =
    filteredSpecialists.length > 0 && filteredSpecialists.length % 3 === 2;

  return (
    <SectionEntrance id="experts" immediate className="relative pt-20 sm:pt-24 pb-16 lg:pb-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {/* Hero Header — Clean Typography & Calming Spacing */}
        <RevealOnScroll>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#D8CEC4]">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-display tracking-[0.16em] uppercase text-[12px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/15 px-3.5 py-1.5 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
                <span>Senior Teaching Faculty</span>
              </span>
              <h1 className="font-serif text-[36px] sm:text-[48px] lg:text-[56px] font-normal leading-[1.06] tracking-[-0.02em] text-[#3B2314] mb-3.5">
                Meet the guides behind{' '}
                <span className="font-cursive text-[48px] sm:text-[64px] text-[#752D43] font-normal leading-none">
                  VANVITA.
                </span>
              </h1>
              <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#6E5343] max-w-xl">
                Experienced yoga, breathwork, therapeutic, and postpartum specialists—teaching live
                across Europe, the USA, and India.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#D8CEC4] text-[12.5px] text-[#3B2314]">
                <Globe2 className="w-3.5 h-3.5 text-[#752D43]" />
                <span>EU · US · India</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#D8CEC4] text-[12.5px] text-[#3B2314]">
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#752D43]" />
                <span>20-min Free Intro</span>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Specialty Filter Pills — Horizontal scroll safe on mobile */}
        <div className="mt-7 mb-9 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FACULTY_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter.id;
            const count =
              filter.id === 'all'
                ? specialists.length
                : specialists.filter((m) => matchesFacultyFilter(m, filter.id)).length;
            if (filter.id !== 'all' && count === 0) return null;

            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setActiveFilter(filter.id);
                  setSelectedMaster(null);
                }}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  isSelected
                    ? 'bg-[#752D43] border-[#752D43] text-[#FAF6F3] ember-card-shadow'
                    : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/40 hover:bg-[#FAF6F3]'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`tabular-nums-mono text-[12px] px-1.5 py-0.5 rounded-full ${
                    isSelected
                      ? 'bg-[#FAF6F3]/18 text-[#FAF6F3]'
                      : 'bg-[#F2EAE5] text-[#6E5343]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Senior Teachers Showcase Grid */}
        <div id="masters">
          {specialists.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-[#D8CEC4] p-8 text-center">
              <p className="text-[15px] leading-[1.7] text-[#6E5343]">
                Teacher profiles will appear here once they are published.
              </p>
            </div>
          ) : filteredSpecialists.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-[#D8CEC4] p-8 text-center">
              <p className="text-[15px] text-[#6E5343] mb-4">
                No teachers matched this focus filter right now.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-[13px] font-medium bg-[#752D43] text-[#FAF6F3] cursor-pointer min-h-[44px]"
              >
                Show all teachers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredSpecialists.map((master) => {
                const firstName = master.name.split(' ')[0];
                const visibleSpecialties = master.specialties.slice(0, 3);
                const hiddenSpecialtyCount = Math.max(
                  0,
                  master.specialties.length - visibleSpecialties.length
                );

                return (
                  <article
                    key={master.id}
                    className="h-full bg-white rounded-[1.75rem] border border-[#D8CEC4] hover:border-[#752D43]/40 soft-card-shadow overflow-hidden flex flex-col justify-between transition-colors"
                  >
                    <div>
                      {/* Portrait Media */}
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE1DA]">
                        <ResilientImage
                          src={master.imageUrl}
                          alt={master.imageAlt}
                          fallbackTitle={master.name}
                          className="w-full h-full object-cover object-[50%_18%] transition-transform duration-500 hover:scale-[1.02]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#2A170C]/55 via-[#2A170C]/15 to-transparent"
                        />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[12px] font-medium text-[#3B2314] shadow-xs">
                            <MapPin className="w-3 h-3 text-[#752D43]" />
                            <span>{master.baseCity}</span>
                          </span>
                          <span className="tabular-nums-mono px-2.5 py-1 rounded-full bg-[#3B2314]/82 backdrop-blur-sm text-[12px] font-medium text-[#FAF6F3]">
                            {formatExperienceYears(master.yearsExperience)}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-6">
                        <h2 className="text-[22px] font-medium leading-tight text-[#3B2314] mb-1">
                          {master.name}
                        </h2>
                        <p className="text-[13px] font-medium text-[#752D43] mb-3.5">
                          {master.role}
                        </p>

                        {/* Scannable Focus Tags */}
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {visibleSpecialties.map((spec) => (
                            <span
                              key={spec}
                              className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FBF0F2] text-[#752D43] border border-[#752D43]/12 text-[12px] font-medium"
                            >
                              {spec}
                            </span>
                          ))}
                          {hiddenSpecialtyCount > 0 && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FAF6F3] text-[#6E5343] border border-[#D8CEC4] text-[12px]">
                              +{hiddenSpecialtyCount} more
                            </span>
                          )}
                        </div>

                        <p className="text-[14px] leading-[1.65] text-[#6E5343] line-clamp-3 mb-4">
                          {master.bio}
                        </p>

                        <button
                          type="button"
                          onClick={() => setSelectedMaster(master)}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#51372E] hover:text-[#752D43] underline underline-offset-4 decoration-[#D8CEC4] hover:decoration-[#752D43] transition-colors cursor-pointer py-1"
                        >
                          <span>
                            {master.galleryImages?.length
                              ? `Credentials, story & ${master.galleryImages.length} photos`
                              : 'Credentials, languages & lineage'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Consistent Footer CTA */}
                    <div className="px-6 py-4 bg-[#FAF6F3] border-t border-[#E8E0D7] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[12px] text-[#6E5343] line-clamp-1 max-w-[55%]">
                        {master.availabilityNote}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectMaster(master.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                      >
                        <span>Meet {firstName}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* Balanced Slot 6 Concierge Card when desktop 3-col grid has 5 items */}
              {showConciergeFillCard && (
                <article className="bg-[#752D43] text-[#FAF6F3] rounded-[1.75rem] border border-[#752D43] ember-card-shadow overflow-hidden flex flex-col justify-between p-6 sm:p-7 min-h-[320px]">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-display tracking-[0.16em] uppercase text-[12px] font-semibold text-[#FF9EBA] mb-4">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Complimentary Match</span>
                    </span>
                    <h2 className="font-serif text-[26px] sm:text-[28px] font-normal leading-[1.15] text-[#FAF6F3] mb-3">
                      Not sure which guide fits your week?
                    </h2>
                    <p className="text-[14px] leading-[1.65] text-[#F2EAE5]/85">
                      Start with a complimentary 20-minute intro session or answer five quick
                      questions—we will pair you with the teacher aligned with your goals and
                      local timezone.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#FAF6F3]/15 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onBookFreeIntro
                          ? onBookFreeIntro()
                          : onSelectMaster(specialists[0]?.id || 'ananya-deshmukh')
                      }
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[13.5px] font-medium bg-white text-[#5A1E31] hover:bg-[#FAF6F3] transition-colors cursor-pointer min-h-[44px]"
                    >
                      <span>Book Free Intro Session</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    {onOpenMatcher && (
                      <button
                        type="button"
                        onClick={onOpenMatcher}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-medium text-[#FAF6F3] border border-[#FAF6F3]/30 hover:bg-[#FAF6F3]/10 transition-colors cursor-pointer min-h-[44px]"
                      >
                        <span>Open 5-Step Style Matcher</span>
                      </button>
                    )}
                  </div>
                </article>
              )}
            </div>
          )}
        </div>

        {/* Streamlined One-to-One & Programme Coaching Formats */}
        <div className="mt-20 pt-14 border-t border-[#D8CEC4]">
          <RevealOnScroll>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div className="max-w-xl">
                <p className="text-[13px] font-medium text-[#752D43] mb-1.5">
                  Personalised Formats
                </p>
                <h2 className="font-serif text-[28px] sm:text-[36px] font-normal leading-[1.12] tracking-[-0.015em] text-[#3B2314]">
                  Ways you can work with our teachers.
                </h2>
              </div>
              <p className="text-[14px] text-[#6E5343] max-w-md">
                Every pathway begins with a brief intro conversation calibrated around your schedule.
              </p>
            </div>
          </RevealOnScroll>

          {/* Compact Format Tabs — scroll horizontally on mobile, wrap cleanly on tablet/desktop */}
          <div
            role="tablist"
            aria-label="Coaching tracks"
            className="flex md:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6"
          >
            {COACHING_DISCIPLINES.map((discipline) => {
              const isActive = discipline.id === activeDiscipline.id;
              return (
                <button
                  key={discipline.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedDisciplineId(discipline.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] ${
                    isActive
                      ? 'bg-[#51372E] border-[#51372E] text-[#FAF6F3] soft-card-shadow'
                      : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/40'
                  }`}
                >
                  <span className="tabular-nums-mono text-[12px] opacity-75">
                    {discipline.index}
                  </span>
                  <span>{discipline.title}</span>
                </button>
              );
            })}
          </div>

          {/* Single Refined Split Card for Active Format */}
          <div className="bg-white rounded-[2rem] border border-[#D8CEC4] ember-card-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] w-full overflow-hidden bg-[#EAE1DA]">
              <ResilientImage
                src={activeDiscipline.imageUrl}
                alt={activeDiscipline.imageAlt}
                fallbackTitle={activeDiscipline.title}
                className="w-full h-full object-cover object-[50%_20%]"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div>
                <p className="text-[13px] text-[#752D43] font-medium mb-2">
                  <span className="tabular-nums-mono">{activeDiscipline.index}</span> ·{' '}
                  {activeDiscipline.cadence} · {activeDiscipline.sessionFormat}
                </p>

                <h3 className="text-[24px] sm:text-[28px] font-medium leading-tight text-[#3B2314] mb-3">
                  {activeDiscipline.title}
                </h3>

                <p className="text-[14.5px] leading-[1.68] text-[#6E5343] mb-6">
                  {activeDiscipline.methodology}
                </p>

                <div
                  className={`p-4 sm:p-5 rounded-2xl border border-[#E8E0D7] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] ${getTintBg(
                    activeDiscipline.tint
                  )}`}
                >
                  <div>
                    <span className="block text-[12px] text-[#8A7367] mb-1">Ideal for</span>
                    <span className="text-[#3B2314] leading-relaxed block">
                      {activeDiscipline.idealFor}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[12px] text-[#8A7367] mb-1">Guideline Fee</span>
                    <span className="tabular-nums-mono text-[#3B2314] font-medium block">
                      {activeDiscipline.retainerRange}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E8E0D7]">
                <span className="text-[13px] text-[#6E5343]">
                  Begins with a complimentary 20-min intro call
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSelectDiscipline(
                      activeDiscipline.id,
                      activeDiscipline.recommendedMasterId
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[14px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>Book Intro for This Track</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Teacher Profile Modal */}
      <AnimatePresence>
        {selectedMaster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedMaster.name} full profile`}
            className="fixed inset-0 z-50 bg-[#2A170C]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedMaster(null)}
          >
            <motion.div
              initial={{ scale: 0.97, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.97, opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full max-h-[88vh] bg-[#FAF6F3] rounded-[2rem] border border-[#D8CEC4] shadow-2xl flex flex-col overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setSelectedMaster(null)}
                aria-label="Close teacher profile"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-[#3B2314] hover:bg-white border border-[#D8CEC4] flex items-center justify-center shadow-sm cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="overflow-y-auto flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-12 bg-white border-b border-[#E8E0D7]">
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[240px] bg-[#EAE1DA] overflow-hidden">
                    <ResilientImage
                      src={selectedMaster.imageUrl}
                      alt={selectedMaster.imageAlt}
                      fallbackTitle={selectedMaster.name}
                      className="w-full h-full object-cover object-[50%_18%]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-2 mb-2.5 pr-8">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F3] border border-[#D8CEC4] text-[12px] font-medium text-[#3B2314]">
                        <MapPin className="w-3 h-3 text-[#752D43]" />
                        <span>{selectedMaster.baseCity}</span>
                      </span>
                      <span className="tabular-nums-mono px-2.5 py-1 rounded-full bg-[#FBF0F2] text-[12px] font-medium text-[#752D43]">
                        {formatExperienceYears(selectedMaster.yearsExperience)}
                      </span>
                    </div>
                    <h2 className="font-serif text-[28px] sm:text-[32px] font-normal text-[#3B2314] leading-tight mb-1">
                      {selectedMaster.name}
                    </h2>
                    <p className="text-[13.5px] font-medium text-[#752D43] mb-3.5">
                      {selectedMaster.role}
                    </p>
                    <p className="text-[13px] text-[#6E5343]">{selectedMaster.availabilityNote}</p>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white rounded-2xl p-4 sm:p-5 border border-[#D8CEC4] text-[13.5px]">
                    <div>
                      <span className="block text-[12px] text-[#8A7367] mb-1">
                        Lineage &amp; Training
                      </span>
                      <span className="text-[#3B2314] leading-relaxed block">
                        {selectedMaster.lineage}
                      </span>
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#8A7367] mb-1">
                        <Languages className="w-3.5 h-3.5" />
                        <span>Spoken Languages</span>
                      </span>
                      <span className="text-[#3B2314] block mb-3">
                        {selectedMaster.languages.join(' · ')}
                      </span>
                      <span className="block text-[12px] text-[#8A7367] mb-1">
                        All Focus Areas
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMaster.specialties.map((spec) => (
                          <span
                            key={spec}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FBF0F2] text-[#752D43] text-[12px] font-medium"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {selectedMaster.fullBio && selectedMaster.fullBio.length > 0 ? (
                    <div className="space-y-3.5 text-[14.5px] leading-[1.72] text-[#51372E]">
                      {selectedMaster.fullBio.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[14.5px] leading-[1.72] text-[#51372E]">
                      {selectedMaster.bio}
                    </p>
                  )}

                  {selectedMaster.galleryImages && selectedMaster.galleryImages.length > 0 && (
                    <div>
                      <p className="text-[12.5px] font-medium text-[#752D43] mb-3">
                        Practice &amp; retreat gallery (tap any photo to enlarge)
                      </p>
                      <div className="flex gap-3 overflow-x-auto snap-x pb-2 no-scrollbar">
                        {selectedMaster.galleryImages.map((photo, gIdx) => (
                          <button
                            key={photo.src + gIdx}
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: photo.src,
                                alt: photo.alt,
                                caption: photo.caption,
                                teacherName: selectedMaster.name,
                              })
                            }
                            className="snap-start shrink-0 w-44 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded-xl"
                          >
                            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4] mb-1.5">
                              <ResilientImage
                                src={photo.src}
                                alt={photo.alt}
                                fallbackTitle={selectedMaster.name}
                                className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <span className="block text-[12px] leading-snug text-[#6E5343] line-clamp-2">
                              {photo.caption}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 bg-white border-t border-[#D8CEC4] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedMaster(null)}
                  className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#51372E] hover:bg-[#FAF6F3] border border-[#D8CEC4] cursor-pointer min-h-[44px]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedMaster.id;
                    setSelectedMaster(null);
                    onSelectMaster(id);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13.5px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>Book Intro with {selectedMaster.name.split(' ')[0]}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightweight Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2A170C]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxImage(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-[#FAF6F3] rounded-3xl overflow-hidden border border-[#D8CEC4] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/95 text-[#3B2314] hover:bg-white flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[72vh] w-full overflow-hidden bg-[#2A170C]">
                <img
                  src={lightboxImage.src}
                  alt={lightboxImage.alt}
                  className="w-full max-h-[72vh] object-contain mx-auto"
                />
              </div>
              <div className="px-5 py-4 flex items-center justify-between gap-4 bg-[#FAF6F3]">
                <div>
                  <p className="text-[14px] font-medium text-[#3B2314]">
                    {lightboxImage.caption}
                  </p>
                  <p className="text-[12.5px] text-[#6E5343]">{lightboxImage.teacherName}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionEntrance>
  );
}
