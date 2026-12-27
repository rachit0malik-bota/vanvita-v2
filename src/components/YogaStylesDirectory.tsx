'use client';

import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { PageRoute, YogaStyleCategory } from '../types/vanvita';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';
import {
  SvgBalancePose,
  SvgBreathWave,
  SvgLotusLeaves,
  SvgLotusMeditation,
} from './WellbeingIllustrations';

interface YogaStylesDirectoryProps {
  onSelectStyle: (styleName: string, masterId: string) => void;
  onNavigate: (page: PageRoute) => void;
}

const STYLE_CATEGORIES: Array<{
  id: YogaStyleCategory;
  subtitle: string;
}> = [
  {
    id: 'Foundation & flow',
    subtitle: 'Posture-based classes for strength, mobility and daily routine',
  },
  {
    id: 'Calm & recovery',
    subtitle: 'Slower practices for rest, sleep and stress relief',
  },
  {
    id: 'Breath practices',
    subtitle: 'Breathwork alongside movement for calm energy',
  },
  {
    id: 'Applied & special focus',
    subtitle: 'Targeted yoga for office teams, motherhood, and personalised care',
  },
];

const PROGRAMME_GROUPS: Array<{
  title: string;
  target: PageRoute;
  tag: string;
  items: Array<{ name: string; detail: string; note: string }>;
}> = [
  {
    title: 'Online Wellness',
    target: 'online-wellness',
    tag: 'Europe & USA Live',
    items: [
      {
        name: 'Live group yoga, meditation & breathwork',
        detail: 'Small-group expert sessions timed for European and North American hours.',
        note: 'Included in membership · Free intro',
      },
      {
        name: 'One-to-one personal wellbeing coaching',
        detail: '1 to 3 private sessions weekly tailored to energy, posture, and schedule.',
        note: 'Flexible monthly plans',
      },
    ],
  },
  {
    title: 'Guided Programmes',
    target: 'online-wellness',
    tag: '7 / 21 / 30 Days & 4–12 Weeks',
    items: [
      {
        name: '7-day reset · 21-day calm · 30-day posture',
        detail: 'Structured daily practices with live check-ins and on-demand replays.',
        note: 'Standalone or membership access',
      },
      {
        name: '4 to 12 week transformation cohorts',
        detail: 'Progressive small-group or 1-on-1 pathways with weekly coaching.',
        note: 'Guided personal accountability',
      },
    ],
  },
  {
    title: 'Corporate & India Retreats',
    target: 'business',
    tag: 'Teams & Leadership',
    items: [
      {
        name: 'Burnout-prevention pilots & workshops',
        detail: '6–8 week paid pilots (from $4,800) and 60–90 min team workshops ($2,200+).',
        note: 'Paid pilot → Quarterly or annual',
      },
      {
        name: 'Licensed retreats in India',
        detail: '4 to 7 night seasonal residencies hosted only through vetted licensed partners.',
        note: 'Custom corporate quotation',
      },
    ],
  },
  {
    title: 'HerWAY Pathway',
    target: 'herway',
    tag: 'Supervised Pilot',
    items: [
      {
        name: 'HerWAY postpartum wellbeing pilot',
        detail: 'Gentle, closely supervised live breathwork and movement built for new mothers.',
        note: 'Small capped cohort',
      },
    ],
  },
];

export function YogaStylesDirectory({
  onSelectStyle,
  onNavigate,
}: YogaStylesDirectoryProps) {
  const {
    cms: { yogaStyles, specialists, siteContent },
  } = useVanvitaCms();
  const [activeTab, setActiveTab] = useState<'styles' | 'programmes'>('styles');
  const [selectedCategory, setSelectedCategory] =
    useState<YogaStyleCategory>('Foundation & flow');
  const [expandedStyleId, setExpandedStyleId] = useState<string | null>(null);
  const [expandedProgrammeTitle, setExpandedProgrammeTitle] = useState<string | null>(null);

  const visibleStyles = yogaStyles.filter(
    (s) => s.category === selectedCategory
  );
  const categoryMeta = STYLE_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <SectionEntrance id="explore-offerings" className="relative py-12 lg:py-18">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#752D43] mb-2">
                {siteContent.directoryEyebrow}
              </p>
              <h2 className="font-serif text-[32px] sm:text-[42px] font-normal leading-[1.1] tracking-[-0.02em] text-[#3B2314]">
                {siteContent.directoryTitlePrefix}{' '}
                <span className="font-cursive text-[46px] sm:text-[58px] text-[#752D43] font-normal leading-none">
                  {siteContent.directoryTitleAccent}
                </span>{' '}
                {siteContent.directoryTitleSuffix}
              </h2>
            </div>

            {/* Minimal 2-Tab Toggle */}
            <div
              role="tablist"
              aria-label="Explore yoga styles or programmes"
              className="inline-flex p-1.5 rounded-full bg-[#EAE1DA] border border-[#D8CEC4] self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'styles'}
                onClick={() => setActiveTab('styles')}
                className={`px-5 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  activeTab === 'styles'
                    ? 'bg-[#752D43] text-[#FAF6F3] shadow-xs'
                    : 'text-[#51372E] hover:text-[#752D43]'
                }`}
              >
                13 Yoga Styles
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'programmes'}
                onClick={() => setActiveTab('programmes')}
                className={`px-5 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  activeTab === 'programmes'
                    ? 'bg-[#752D43] text-[#FAF6F3] shadow-xs'
                    : 'text-[#51372E] hover:text-[#752D43]'
                }`}
              >
                Programme Tree
              </button>
            </div>
          </div>
        </RevealOnScroll>

        <AnimatePresence mode="wait">
          {activeTab === 'styles' ? (
            <motion.div
              key="tab-styles"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {/* 4 Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2.5 mb-6">
                {STYLE_CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#51372E] border-[#51372E] text-[#FAF6F3]'
                          : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/45'
                      }`}
                    >
                      {cat.id}
                    </button>
                  );
                })}
              </div>

              {categoryMeta && (
                <p className="text-[14px] text-[#6E5343] mb-5">
                  {categoryMeta.subtitle}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {visibleStyles.map((style) => {
                  const master = specialists.find(
                    (m) => m.id === style.recommendedMasterId
                  );
                  const isOpen = expandedStyleId === style.id;
                  const CategorySvg =
                    style.category === 'Foundation & flow'
                      ? SvgBalancePose
                      : style.category === 'Calm & recovery'
                        ? SvgLotusMeditation
                        : style.category === 'Breath practices'
                          ? SvgBreathWave
                          : SvgLotusLeaves;
                  return (
                    <div
                      key={style.id}
                      className={`bg-white rounded-[1.5rem] sm:rounded-[1.75rem] border soft-card-shadow transition-colors ${
                        isOpen ? 'border-[#752D43]/45' : 'border-[#D8CEC4] hover:border-[#752D43]/35'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedStyleId((prev) => (prev === style.id ? null : style.id))
                        }
                        className="w-full p-4 sm:p-5 text-left flex flex-col gap-3 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="w-10 h-10 rounded-xl bg-[#FBF0F2] border border-[#752D43]/15 text-[#752D43] flex items-center justify-center shrink-0">
                            <CategorySvg className="w-6 h-6" />
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-medium text-[#752D43] bg-[#FAF6F3] border border-[#D8CEC4] px-2.5 py-0.5 rounded-full">
                              {style.bestFor}
                            </span>
                            <Plus
                              className={`w-4 h-4 text-[#752D43] transition-transform duration-300 shrink-0 ${
                                isOpen ? 'rotate-45' : ''
                              }`}
                            />
                          </div>
                        </div>
                        <h3 className="text-[17px] sm:text-[18px] font-medium text-[#3B2314]">
                          {style.name}
                        </h3>
                      </button>

                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[#EAE1DA] space-y-3">
                            <p className="text-[13.5px] leading-relaxed text-[#6E5343]">
                              {style.description}
                            </p>
                            <p className="text-[12px] text-[#6E5343]">
                              <span className="font-medium text-[#3B2314]">Fits:</span>{' '}
                              {style.fitsProgrammes}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                onSelectStyle(style.name, style.recommendedMasterId)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FBF0F2] hover:bg-[#752D43] text-[13px] font-semibold text-[#752D43] hover:text-white transition-colors cursor-pointer"
                            >
                              <span>
                                Try with {master ? master.name.split(' ')[0] : 'Specialist'}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tab-programmes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >
              {PROGRAMME_GROUPS.map((group) => {
                const isGroupOpen = expandedProgrammeTitle === group.title;
                return (
                  <div
                    key={group.title}
                    className={`bg-white rounded-[1.75rem] border soft-card-shadow transition-colors ${
                      isGroupOpen ? 'border-[#752D43]/40' : 'border-[#D8CEC4]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isGroupOpen}
                      onClick={() =>
                        setExpandedProgrammeTitle((prev) =>
                          prev === group.title ? null : group.title
                        )
                      }
                      className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div>
                        <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FBF0F2] text-[#752D43] mb-1.5">
                          {group.tag}
                        </span>
                        <h3 className="font-serif text-[21px] sm:text-[22px] font-normal text-[#3B2314]">
                          {group.title}
                        </h3>
                      </div>
                      <Plus
                        className={`w-5 h-5 text-[#752D43] transition-transform duration-300 shrink-0 ${
                          isGroupOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isGroupOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-6 space-y-3 border-t border-[#EAE1DA] pt-4">
                          {group.items.map((item) => (
                            <div
                              key={item.name}
                              className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7]"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                                <p className="text-[14px] font-medium text-[#3B2314]">
                                  {item.name}
                                </p>
                                <span className="text-[11px] font-medium text-[#752D43]">
                                  {item.note}
                                </span>
                              </div>
                              <p className="text-[12.5px] leading-relaxed text-[#6E5343]">
                                {item.detail}
                              </p>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => onNavigate(group.target)}
                            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#752D43] hover:text-[#3B2314] cursor-pointer pt-1"
                          >
                            <span>Open {group.title}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionEntrance>
  );
}
