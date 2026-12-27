'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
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

  const visibleStyles = yogaStyles.filter(
    (s) => s.category === selectedCategory
  );
  const categoryMeta = STYLE_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <SectionEntrance id="explore-offerings" className="relative py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <RevealOnScroll>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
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

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {visibleStyles.map((style) => {
                  const master = specialists.find(
                    (m) => m.id === style.recommendedMasterId
                  );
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
                      className="bg-white rounded-[1.75rem] border border-[#D8CEC4] hover:border-[#752D43]/40 soft-card-shadow p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <span className="inline-block text-[12px] font-medium text-[#752D43] bg-[#FBF0F2] px-3 py-1 rounded-full">
                            {style.bestFor}
                          </span>
                          <span className="w-10 h-10 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[#752D43] flex items-center justify-center shrink-0">
                            <CategorySvg className="w-7 h-7" />
                          </span>
                        </div>
                        <h3 className="text-[18px] font-medium text-[#3B2314] mb-1.5">
                          {style.name}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed text-[#6E5343]">
                          {style.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EAE1DA] space-y-3">
                        <p className="text-[12.5px] text-[#6E5343]">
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
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {PROGRAMME_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <h3 className="font-serif text-[22px] font-normal text-[#3B2314]">
                        {group.title}
                      </h3>
                      <span className="text-[11.5px] font-medium px-3 py-1 rounded-full bg-[#FAF6F3] border border-[#D8CEC4] text-[#752D43]">
                        {group.tag}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {group.items.map((item) => (
                        <div
                          key={item.name}
                          className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                            <p className="text-[14.5px] font-medium text-[#3B2314]">
                              {item.name}
                            </p>
                            <span className="text-[11.5px] font-medium text-[#752D43]">
                              {item.note}
                            </span>
                          </div>
                          <p className="text-[13px] leading-relaxed text-[#6E5343]">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(group.target)}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#752D43] hover:text-[#5A1E31] self-start cursor-pointer"
                  >
                    <span>Explore {group.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionEntrance>
  );
}
