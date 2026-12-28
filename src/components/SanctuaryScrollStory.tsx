'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarCheck2, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import {
  HERWAY_SANCTUARY_IMAGE,
  INDIA_RETREAT_IMAGE,
  DAWN_SANCTUARY_IMAGE,
  LIBRARY_SOMATIC_IMAGE,
} from '../data/vanvitaData';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { PageRoute } from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { WELLNESS_EASE } from './RevealOnScroll';
import {
  BreathCadenceDiagram,
  SvgBalancePose,
  SvgCircadianSchedule,
  SvgLotusLeaves,
  SvgLotusMeditation,
  TimeZoneBridgeDiagram,
  WellbeingSvgPillarsStrip,
} from './WellbeingIllustrations';

interface SanctuaryScrollStoryProps {
  onBookFreeIntro: () => void;
  onNavigate: (page: PageRoute) => void;
  activeInquiryCount: number;
  onOpenInquiries: () => void;
}

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  beatLabel: string;
  desktopObjectPos: string;
  mobileObjectPos: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'community',
    src: DAWN_SANCTUARY_IMAGE,
    alt: 'VANVITA Wellbeing community and teachers gathered in a warm sunlit studio in Rishikesh',
    beatLabel: '01 · Community',
    desktopObjectPos: 'object-[50%_22%]',
    mobileObjectPos: 'object-center',
  },
  {
    id: 'savasana',
    src: '/images/hero-savasana-themed.jpg',
    alt: 'Guided restorative savasana with teal bolsters on warm wood flooring',
    beatLabel: '02 · Rest & Breath',
    desktopObjectPos: 'object-[50%_34%]',
    mobileObjectPos: 'object-[50%_54%]',
  },
  {
    id: 'breathwork',
    src: '/images/hero-breathwork-themed.jpg',
    alt: 'Teacher guiding mindful breathwork and somatic relaxation in a sunlit studio',
    beatLabel: '03 · Guided Care',
    desktopObjectPos: 'object-[50%_18%]',
    mobileObjectPos: 'object-[50%_22%]',
  },
  {
    id: 'retreats',
    src: '/images/rishikesh-ganga-warrior.jpg',
    alt: 'High crescent lunge overlooking tranquil white sand along the Ganga in Rishikesh',
    beatLabel: '04 · EU/US & India',
    desktopObjectPos: 'object-[52%_26%]',
    mobileObjectPos: 'object-center',
  },
];

const CALM_PILLARS: Array<{
  title: string;
  detail: string;
  target: PageRoute;
  Icon: typeof SvgBalancePose;
}> = [
  {
    title: 'Online Wellness',
    detail: 'Live yoga, breath & 1:1 coaching',
    target: 'online-wellness',
    Icon: SvgBalancePose,
  },
  {
    title: 'Guided Programmes',
    detail: '7, 21 & 30-day pathways',
    target: 'online-wellness',
    Icon: SvgCircadianSchedule,
  },
  {
    title: 'Corporate & Retreats',
    detail: 'Burnout pilots & India stays',
    target: 'business',
    Icon: SvgLotusMeditation,
  },
  {
    title: 'HerWAY Pathway',
    detail: 'Supervised postpartum care',
    target: 'herway',
    Icon: SvgLotusLeaves,
  },
];

const SOLUTION_CARDS: Array<{
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  target: PageRoute;
}> = [
  {
    eyebrow: 'Online Wellness',
    title: 'Live group classes, 1:1 coaching & programmes',
    body: 'Join live yoga, meditation, and breathwork timed for Europe and the USA, or start with a complimentary intro session.',
    image: LIBRARY_SOMATIC_IMAGE,
    alt: 'Crescent lunge posture on quiet white river sand in natural light',
    target: 'online-wellness',
  },
  {
    eyebrow: 'Corporate Burnout & Retreat',
    title: 'Burnout-prevention pilots & retreats in India',
    body: 'Begin with a focused paid burnout-prevention pilot before scaling into quarterly contracts, workshops, and licensed retreats in India.',
    image: INDIA_RETREAT_IMAGE,
    alt: 'Morning Himalayan sunbeams spilling over Rishikesh foothills and calm river waters',
    target: 'business',
  },
  {
    eyebrow: 'HerWAY Pathway',
    title: 'Postpartum wellbeing for new mothers',
    body: 'Launching as an intimate, closely supervised pilot centred on gentle breathwork, mindful rest, and unhurried everyday movement.',
    image: HERWAY_SANCTUARY_IMAGE,
    alt: 'Supervised somatic pelvic breathwork education and gentle guided posture in studio light',
    target: 'herway',
  },
];

const SOLUTION_STATS = [
  { target: 2, suffix: '', label: 'Live Regions · Europe & USA' },
  { target: 30, suffix: 'd', label: 'Guided Programmes & Challenges' },
  { target: 24, suffix: '+', label: 'Weekly Live Online Sessions' },
  { target: 100, suffix: '%', label: 'Expert-Led Wellbeing Support' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function CalmPillarCard({
  card,
  isExpanded,
  onToggleExpand,
  onNavigateTarget,
}: {
  card: (typeof SOLUTION_CARDS)[number];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onNavigateTarget: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative h-[350px] sm:h-[420px] w-full rounded-[2rem] overflow-hidden bg-[#51372E] text-left text-[#F2EAE5] border border-[#D8CEC4] soft-card-shadow flex flex-col justify-between p-5 sm:p-7"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <ResilientImage
          src={card.image}
          alt={card.alt}
          fallbackTitle={card.title}
          className="w-full h-full object-cover object-[50%_22%] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: isExpanded
              ? 'linear-gradient(180deg, rgba(42,23,12,0.5) 0%, rgba(42,23,12,0.72) 45%, rgba(40,24,19,0.96) 100%)'
              : 'linear-gradient(180deg, rgba(42,23,12,0.38) 0%, rgba(42,23,12,0.12) 42%, rgba(42,23,12,0.78) 78%, rgba(40,24,19,0.94) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="text-[12px] font-medium text-[#F2EAE5] bg-[#2A170C]/65 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
          {card.eyebrow}
        </span>
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `Collapse ${card.eyebrow}` : `Expand ${card.eyebrow}`}
          className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#752D43] text-[#F2EAE5] flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer backdrop-blur-md border border-white/20"
        >
          <Plus className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-45' : ''}`} />
        </button>
      </div>

      <div className="relative z-10">
        <button
          type="button"
          onClick={onToggleExpand}
          className="text-left w-full cursor-pointer"
        >
          <h3 className="text-[21px] sm:text-[24px] font-medium leading-[1.18] tracking-[-0.02em] text-[#F2EAE5]">
            {card.title}
          </h3>
        </button>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            isExpanded ? 'grid-rows-[1fr] mt-3' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <p className="text-[13.5px] leading-[1.6] text-[#F2EAE5]/90 mb-3.5">{card.body}</p>
            <button
              type="button"
              onClick={onNavigateTarget}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF6F3] hover:bg-white text-[#752D43] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <span>Explore {card.eyebrow}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CountUpStat({
  target,
  suffix,
  label,
  trigger,
}: {
  target: number;
  suffix: string;
  label: string;
  trigger: boolean;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let raf = 0;
    const duration = 1350;
    const start = performance.now();
    const tick = (now: number) => {
      const t = clamp01((now - start) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trigger, target]);

  return (
    <div className="pt-5">
      <p className="tabular-nums-mono text-[38px] sm:text-[44px] font-medium tracking-[-0.03em] text-[#51372E] leading-none mb-2">
        {val}
        <span className="text-[#752D43]">{suffix}</span>
      </p>
      <p className="text-[13.5px] font-medium text-[#634B41]">{label}</p>
    </div>
  );
}

export function SanctuaryScrollStory({
  onBookFreeIntro,
  onNavigate,
  activeInquiryCount,
  onOpenInquiries,
}: SanctuaryScrollStoryProps) {
  const {
    cms: { siteContent },
  } = useVanvitaCms();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const desktopStoryRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.35 });

  const [manualSlide, setManualSlide] = useState(0);
  const [scrollBeatIndex, setScrollBeatIndex] = useState(0);
  const [mobileChapter, setMobileChapter] = useState<number>(0);
  const [mobileManualPhoto, setMobileManualPhoto] = useState(false);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  // Gentle slideshow cycling while viewing Beat 1 at the top of the page
  useEffect(() => {
    if (prefersReducedMotion || isSlideshowPaused || scrollBeatIndex > 0 || mobileChapter > 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setManualSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isSlideshowPaused, scrollBeatIndex, mobileChapter]);

  const stepDesktopSlide = (delta: number) => {
    setManualSlide((prev) => (prev + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const stepMobileSlide = (delta: number) => {
    setMobileManualPhoto(true);
    setManualSlide((prev) => (prev + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const { scrollYProgress } = useScroll({
    target: desktopStoryRef,
    offset: ['start start', 'end end'],
  });

  // Discrete, non-overlapping desktop scroll beat (no spring lag or ghost overlap on slow devices)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const nextBeat = v < 0.22 ? 0 : v < 0.48 ? 1 : v < 0.74 ? 2 : 3;
    setScrollBeatIndex((prev) => (prev === nextBeat ? prev : nextBeat));
  });

  const activeDesktopBeat = scrollBeatIndex;
  const displayedDesktopSlide = activeDesktopBeat > 0 ? activeDesktopBeat : manualSlide;
  const displayedMobileSlide =
    mobileChapter > 0 && !mobileManualPhoto ? mobileChapter : manualSlide;

  const beatTransitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-[opacity,transform,visibility] duration-300 ease-out';

  const getDesktopBeatClasses = (beatIdx: number) =>
    activeDesktopBeat === beatIdx
      ? 'opacity-100 translate-y-0 visible pointer-events-auto z-20'
      : 'opacity-0 translate-y-2 invisible pointer-events-none z-10';

  const MOBILE_CHAPTER_TABS = ['Intro', 'Breath', 'Paths', 'Rhythm'];

  return (
    <div className="relative bg-[#F2EAE5]">
      {/* ================================================================
          MOBILE HERO (< lg): Zero-gap, non-pinned crisp visual stage
         ================================================================ */}
      <section
        aria-label="VANVITA Wellbeing Hero"
        className="lg:hidden relative bg-[#2A170C] text-[#FAF6F3] overflow-hidden"
      >
        {/* Full-bleed photo stage tucked cleanly beneath the floating pill navbar */}
        <div className="relative pt-[68px]">
          <div className="relative w-full aspect-[4/3] min-h-[250px] max-h-[380px] overflow-hidden bg-[#2A170C]">
            {HERO_SLIDES.map((slide, idx) => (
              <img
                key={slide.id}
                src={slide.src}
                alt={slide.alt}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                decoding="sync"
                aria-hidden={idx !== displayedMobileSlide}
                className={`absolute inset-0 w-full h-full object-cover object-[50%_18%] ${
                  prefersReducedMotion ? '' : 'transition-opacity duration-500 ease-out'
                } ${idx === displayedMobileSlide ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, #2A170C 0%, rgba(42,23,12,0.35) 14%, transparent 32%, transparent 62%, rgba(42,23,12,0.88) 90%, #2A170C 100%)',
              }}
            />
          </div>
        </div>

        {/* Compact controls & hero copy sitting directly below photo (zero dead void) */}
        <div className="relative z-10 -mt-3 px-4 min-[390px]:px-5 pb-7 max-w-xl mx-auto">
          {/* Slideshow arrows + dots + interactive chapter pills */}
          <div className="flex flex-col items-center gap-2.5 mb-3.5">
            <div
              className="flex items-center justify-center gap-2"
              role="group"
              aria-label="Hero studio photo slideshow"
            >
              <button
                type="button"
                onClick={() => stepMobileSlide(-1)}
                aria-label="Previous hero photo"
                className="w-7 h-7 rounded-full border border-white/20 bg-white/8 text-[#FAF6F3]/85 hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setMobileManualPhoto(true);
                      setManualSlide(idx);
                    }}
                    aria-label={`View slide ${idx + 1}: ${slide.beatLabel}`}
                    aria-pressed={idx === displayedMobileSlide}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === displayedMobileSlide
                        ? 'w-7 bg-[#FF9EBA]'
                        : 'w-2.5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => stepMobileSlide(1)}
                aria-label="Next hero photo"
                className="w-7 h-7 rounded-full border border-white/20 bg-white/8 text-[#FAF6F3]/85 hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Intro chapters"
              className="flex flex-wrap items-center justify-center gap-1"
            >
              {MOBILE_CHAPTER_TABS.map((label, idx) => {
                const isSelected = mobileChapter === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setMobileManualPhoto(false);
                      setMobileChapter(idx);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#752D43] text-[#FAF6F3] border border-[#FF9EBA]/40'
                        : 'bg-white/8 text-[#F2EAE5]/75 border border-white/10 hover:text-white'
                    }`}
                  >
                    0{idx + 1} · {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Active Chapter (mutually exclusive — never overlaps) */}
          {mobileChapter === 0 && (
            <div className="text-center">
              <p className="text-[11.5px] min-[390px]:text-xs font-medium tracking-[0.06em] text-[#FF9EBA] mb-1.5">
                {siteContent.heroBadge}
              </p>
              <h1 className="font-serif text-[32px] min-[390px]:text-[36px] sm:text-[46px] font-normal text-[#FAF6F3] leading-[1.04] tracking-[-0.015em] mb-2.5">
                {siteContent.heroHeadlineStart}{' '}
                <span className="font-cursive text-[46px] min-[390px]:text-[52px] sm:text-[66px] text-[#FF9EBA] font-normal leading-none inline-block -mb-2">
                  {siteContent.heroHeadlineAccent}
                </span>{' '}
                {siteContent.heroHeadlineEnd}
              </h1>
              <p className="font-sans-clean text-[13.5px] min-[390px]:text-sm leading-[1.55] text-[#FAF6F3]/85 max-w-md mx-auto mb-4">
                {siteContent.heroSubtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onBookFreeIntro}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[13.5px] font-semibold text-[#752D43] bg-[#FAF6F3] hover:bg-white rounded-full shadow-[0_10px_24px_rgba(0,0,0,0.3)] transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(new Event('vanvita:open-finder'));
                    const el = document.querySelector('#yoga-finder');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      onNavigate('online-wellness');
                    }
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-[13.5px] font-medium text-[#FAF6F3] bg-white/10 hover:bg-white/20 border border-[#FAF6F3]/35 rounded-full transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
                >
                  <span>{siteContent.heroSecondaryCta}</span>
                </button>
              </div>
              {activeInquiryCount > 0 && (
                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={onOpenInquiries}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-medium text-[#FAF6F3] hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    <CalendarCheck2 className="w-4 h-4 text-[#FF9EBA]" />
                    <span>
                      Saved inquiries (<span className="tabular-nums-mono">{activeInquiryCount}</span>)
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {mobileChapter === 1 && (
            <div className="text-center">
              <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5">
                02 · Restorative Balance
              </p>
              <h2 className="font-serif text-[28px] min-[390px]:text-[32px] font-normal leading-[1.08] tracking-[-0.015em] text-[#FAF6F3] mb-2">
                Your wellness, guided. Live{' '}
                <span className="font-cursive text-[40px] min-[390px]:text-[46px] text-[#FF9EBA] font-normal leading-none inline-block">
                  fully.
                </span>
              </h2>
              <p className="text-[13.5px] leading-[1.55] text-[#FAF6F3]/85 max-w-md mx-auto mb-3.5">
                Restorative postures and calm breathwork ease chronic tension across Europe and USA hours.
              </p>
              <BreathCadenceDiagram className="max-w-md mx-auto text-left" />
            </div>
          )}

          {mobileChapter === 2 && (
            <div className="text-center">
              <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5">
                03 · Personalised Guidance
              </p>
              <h2 className="font-serif text-[26px] min-[390px]:text-[28px] font-normal leading-[1.1] tracking-[-0.015em] text-[#FAF6F3] mb-3.5">
                Four ways into steadier everyday balance.
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-left">
                {CALM_PILLARS.map(({ title, detail, target, Icon }) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => onNavigate(target)}
                    className="group p-3.5 rounded-2xl bg-[#FAF6F3]/95 hover:bg-white border border-[#D8CEC4] transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-8 h-8 rounded-xl bg-[#FBF0F2] text-[#752D43] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#752D43] opacity-70" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#3B2314] leading-snug">{title}</p>
                      <p className="text-[11.5px] leading-snug text-[#6E5343] mt-0.5">{detail}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {mobileChapter === 3 && (
            <div className="text-center">
              <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5">
                04 · Global Rhythm &amp; Retreats
              </p>
              <h2 className="font-serif text-[26px] min-[390px]:text-[30px] font-normal leading-[1.08] tracking-[-0.015em] text-[#FAF6F3] mb-2">
                Rooted in authentic practice, built for real schedules.
              </h2>
              <p className="text-[13.5px] leading-[1.55] text-[#FAF6F3]/85 max-w-md mx-auto mb-3.5">
                Book a free 20-minute intro, join live EU &amp; USA sessions, or plan licensed India retreats.
              </p>
              <TimeZoneBridgeDiagram className="max-w-md mx-auto mb-3.5 text-left" />
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onBookFreeIntro}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#FAF6F3] hover:bg-white text-[#752D43] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>Book Free Intro</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-[#FAF6F3] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Weekly Schedule</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          DESKTOP PINNED SCROLL STORY (lg+): Non-overlapping discrete beats
         ================================================================ */}
      <div
        ref={desktopStoryRef}
        onMouseEnter={() => setIsSlideshowPaused(true)}
        onMouseLeave={() => setIsSlideshowPaused(false)}
        className="hidden lg:block relative w-full h-[290vh]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#2A170C]">
          {/* 1. VISUAL STAGE: Right-Anchored Melted Crossfade Stage */}
          <div className="absolute inset-0 bg-[#2A170C] pointer-events-none">
            <div className="absolute inset-y-0 right-0 w-[68%] overflow-hidden">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.id}
                  src={slide.src}
                  alt={slide.alt}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="sync"
                  aria-hidden={idx !== displayedDesktopSlide}
                  className={`absolute inset-0 w-full h-full object-cover ${slide.desktopObjectPos} ${
                    prefersReducedMotion ? '' : 'transition-opacity duration-500 ease-out'
                  } ${idx === displayedDesktopSlide ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, #2A170C 0%, rgba(42,23,12,0.92) 12%, rgba(42,23,12,0.42) 30%, transparent 52%), linear-gradient(180deg, rgba(42,23,12,0.52) 0%, transparent 22%, transparent 78%, rgba(42,23,12,0.72) 100%)',
                }}
              />
            </div>
          </div>

          {/* 2. BEAT 1 — HERO OPENING & MANUAL SLIDESHOW */}
          <div
            aria-hidden={activeDesktopBeat !== 0}
            className={`absolute inset-0 flex flex-col justify-between pt-32 pb-9 px-10 max-w-6xl mx-auto ${beatTransitionClass} ${getDesktopBeatClasses(0)}`}
          >
            <div className="my-auto max-w-lg text-left">
              <p className="text-sm font-medium tracking-[0.06em] text-[#FF9EBA] mb-3">
                {siteContent.heroBadge}
              </p>

              <h1 className="font-serif text-[68px] font-normal text-[#FAF6F3] leading-[1.03] tracking-[-0.015em] mb-5">
                {siteContent.heroHeadlineStart}{' '}
                <span className="font-cursive text-[94px] text-[#FF9EBA] font-normal leading-none inline-block -mb-2">
                  {siteContent.heroHeadlineAccent}
                </span>{' '}
                {siteContent.heroHeadlineEnd}
              </h1>

              <p className="font-sans-clean text-base leading-[1.6] text-[#FAF6F3]/85 max-w-md mb-7">
                {siteContent.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBookFreeIntro}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#752D43] bg-[#FAF6F3] hover:bg-white rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(new Event('vanvita:open-finder'));
                    const el = document.querySelector('#yoga-finder');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      onNavigate('online-wellness');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-[#FAF6F3] bg-white/10 hover:bg-white/20 border border-[#FAF6F3]/35 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
                >
                  <span>{siteContent.heroSecondaryCta}</span>
                </button>
              </div>

              {activeInquiryCount > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onOpenInquiries}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-medium text-[#FAF6F3] hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    <CalendarCheck2 className="w-4 h-4 text-[#FF9EBA]" />
                    <span>
                      Saved inquiries (<span className="tabular-nums-mono">{activeInquiryCount}</span>)
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-end justify-between gap-6 w-full pt-2">
              <div className="flex items-center gap-6">
                <div className="pl-4 border-l-2 border-[#DC7188] max-w-xs">
                  <p className="text-xs leading-[1.6] text-[#FAF6F3]/80">
                    Live well. Live fully. Authentic yoga &amp; nervous-system care built around real daily schedules.
                  </p>
                </div>

                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 backdrop-blur-md"
                  role="group"
                  aria-label="Hero studio photo slideshow"
                >
                  <button
                    type="button"
                    onClick={() => stepDesktopSlide(-1)}
                    aria-label="Previous hero photo"
                    className="w-6 h-6 rounded-full text-[#FAF6F3]/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {HERO_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setManualSlide(idx)}
                        aria-label={`View slide ${idx + 1}: ${slide.beatLabel}`}
                        aria-pressed={idx === displayedDesktopSlide}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === displayedDesktopSlide
                            ? 'w-7 bg-[#FF9EBA]'
                            : 'w-2 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => stepDesktopSlide(1)}
                    aria-label="Next hero photo"
                    className="w-6 h-6 rounded-full text-[#FAF6F3]/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2A170C]/75 backdrop-blur-md border border-white/20 text-[#FAF6F3]">
                <span className="text-xs font-medium">Scroll for guided story</span>
                <ChevronDown className="w-4 h-4 text-[#FF9EBA]" />
              </div>
            </div>
          </div>

          {/* 3. BEAT 2 — PURPOSE & 4-4-6 BREATH CADENCE */}
          <div
            aria-hidden={activeDesktopBeat !== 1}
            className={`absolute inset-0 flex flex-col justify-center pt-20 px-10 max-w-6xl mx-auto ${beatTransitionClass} ${getDesktopBeatClasses(1)}`}
          >
            <div className="max-w-lg text-left">
              <p className="text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-2">
                02 · Restorative Balance
              </p>
              <h2 className="font-serif text-[54px] font-normal leading-[1.06] tracking-[-0.015em] text-[#FAF6F3] mb-4">
                Your wellness, guided.
                <br />
                Live{' '}
                <span className="font-cursive text-[78px] text-[#FF9EBA] font-normal leading-none inline-block">
                  fully.
                </span>
              </h2>
              <p className="font-sans-clean text-base leading-[1.62] text-[#FAF6F3]/85 max-w-md mb-5">
                Restorative postures and calm breathwork ease chronic tension—whether you practice
                from London, Zurich, New York, or San Francisco.
              </p>

              <BreathCadenceDiagram className="max-w-md text-left" />
            </div>
          </div>

          {/* 4. BEAT 3 — MISSION & FOUR PATHWAYS */}
          <div
            aria-hidden={activeDesktopBeat !== 2}
            className={`absolute inset-0 flex flex-col justify-center pt-20 px-10 max-w-6xl mx-auto ${beatTransitionClass} ${getDesktopBeatClasses(2)}`}
          >
            <div className="max-w-xl text-left">
              <p className="text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-2">
                03 · Personalised Guidance
              </p>
              <h2 className="font-serif text-[46px] font-normal leading-[1.1] tracking-[-0.015em] text-[#FAF6F3] mb-5">
                Four ways into steadier everyday balance.
              </h2>

              <div className="grid grid-cols-2 gap-3.5 text-left">
                {CALM_PILLARS.map(({ title, detail, target, Icon }) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => onNavigate(target)}
                    className="group p-4 rounded-2xl bg-[#FAF6F3]/95 hover:bg-white border border-[#D8CEC4] transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-9 h-9 rounded-xl bg-[#FBF0F2] text-[#752D43] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#752D43] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <p className="text-[14.5px] font-semibold text-[#3B2314] leading-snug">
                        {title}
                      </p>
                      <p className="text-[12.5px] leading-snug text-[#6E5343] mt-0.5">
                        {detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. BEAT 4 — LIVE TIME ZONES & INDIA RETREATS */}
          <div
            aria-hidden={activeDesktopBeat !== 3}
            className={`absolute inset-0 flex flex-col justify-center pt-20 px-10 max-w-6xl mx-auto ${beatTransitionClass} ${getDesktopBeatClasses(3)}`}
          >
            <div className="max-w-lg text-left">
              <p className="text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-2">
                04 · Global Rhythm &amp; Retreats
              </p>
              <h2 className="font-serif text-[48px] font-normal leading-[1.08] tracking-[-0.015em] text-[#FAF6F3] mb-3">
                Rooted in authentic practice, built for real schedules.
              </h2>
              <p className="text-base leading-[1.6] text-[#FAF6F3]/85 max-w-md mb-4">
                Start with a complimentary 20-minute intro session, join live Europe and USA
                classes, or host licensed corporate retreats in Rishikesh &amp; India.
              </p>

              <TimeZoneBridgeDiagram className="max-w-md mb-5 text-left" />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBookFreeIntro}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#FAF6F3] hover:bg-white text-[#752D43] text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>Book Free Intro</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-[#FAF6F3] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Weekly Schedule</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scroll Chapter Pill & Subtle Bottom Scroll Line */}
          <div className="flex items-center gap-2.5 absolute bottom-5 right-10 z-30 pointer-events-none">
            <span className="text-[11px] font-display uppercase tracking-[0.14em] text-[#FAF6F3]/75 bg-[#2A170C]/75 px-3 py-1 rounded-full border border-white/15 backdrop-blur-md">
              {HERO_SLIDES[displayedDesktopSlide]?.beatLabel}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 w-28 h-[3px] rounded-full bg-white/30 overflow-hidden"
          >
            <motion.div
              style={{ scaleX: scrollYProgress }}
              className="h-full w-full origin-left bg-[#DC7188]"
            />
          </div>
        </div>
      </div>

      {/* EDITORIAL SVG PILLARS STRIP (Visual summary inspired by modern yoga editorial design) */}
      <WellbeingSvgPillarsStrip />

      {/* BEAT 5 — RISING #F2EAE5 SOLUTIONS PANEL */}
      <section className="relative z-20 bg-[#F2EAE5] pt-12 sm:pt-16 pb-14 lg:pb-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 w-[440px] h-[440px] rounded-full bg-[#752D43]/7 blur-[110px] animate-blob-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-[#F5EAE8]/65 blur-[105px] animate-blob-slow-reverse"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#5A1E31] mb-2">Three Core Pathways</p>
              <h2 className="text-[30px] sm:text-[44px] lg:text-[50px] font-normal leading-[1.08] tracking-[-0.025em] text-[#51372E]">
                Supporting every chapter with calm{' '}
                <span className="font-cursive text-[44px] sm:text-[62px] lg:text-[70px] text-[#752D43] font-normal leading-none">
                  care.
                </span>
              </h2>
            </div>

            <p className="text-[12.5px] font-medium text-[#752D43]">
              Tap + on any card to read more
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            {SOLUTION_CARDS.map((card) => (
              <CalmPillarCard
                key={card.eyebrow}
                card={card}
                isExpanded={expandedCard === card.eyebrow}
                onToggleExpand={() =>
                  setExpandedCard((prev) => (prev === card.eyebrow ? null : card.eyebrow))
                }
                onNavigateTarget={() => onNavigate(card.target)}
              />
            ))}
          </div>

          <div
            ref={statsRef}
            className="mt-14 pt-6 border-t border-[#D8CEC4] grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {SOLUTION_STATS.map((stat) => (
              <CountUpStat
                key={stat.label}
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
                trigger={statsInView}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
