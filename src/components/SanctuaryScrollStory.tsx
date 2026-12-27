'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarCheck2, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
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
  const storyRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.35 });

  const isMobileOrTouch = () => {
    if (typeof window === 'undefined') return false;
    const isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
    const isSmall = window.innerWidth < 1024;
    const hasCoarse = window.matchMedia('(pointer: coarse)').matches;
    const hasNoHover = window.matchMedia('(hover: none)').matches;
    return (isTouch && isSmall) || (hasCoarse && hasNoHover);
  };

  const [isMobileDevice, setIsMobileDevice] = useState(isMobileOrTouch);
  const [manualSlide, setManualSlide] = useState(0);
  const [scrollBeatIndex, setScrollBeatIndex] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileDevice(isMobileOrTouch());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Gentle top-of-page slideshow cycling while Beat 1 is active
  useEffect(() => {
    if (prefersReducedMotion || isSlideshowPaused || scrollBeatIndex > 0) return;
    const timer = window.setInterval(() => {
      setManualSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isSlideshowPaused, scrollBeatIndex]);

  const stepSlide = (delta: number) => {
    setManualSlide((prev) => (prev + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    mass: 0.12,
    restDelta: 0.0001,
  });

  // Sync the background photograph automatically to the active scroll beat
  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const nextBeat = v < 0.18 ? 0 : v < 0.46 ? 1 : v < 0.74 ? 2 : 3;
    setScrollBeatIndex((prev) => (prev === nextBeat ? prev : nextBeat));
  });

  const displayedSlide = scrollBeatIndex > 0 ? scrollBeatIndex : manualSlide;

  // Beat 1: Hero opening (0.00 -> 0.18)
  const heroOpacity = useTransform(smoothProgress, [0, 0.08, 0.18], [1, 1, 0]);
  const heroY = useTransform(smoothProgress, [0.06, 0.18], [0, -32]);
  const heroPointerEvents = useTransform(smoothProgress, (v) => (v > 0.16 ? 'none' : 'auto'));

  // Beat 2: Purpose & Breath Cadence (0.19 -> 0.46)
  const beat2Opacity = useTransform(smoothProgress, [0.18, 0.25, 0.39, 0.46], [0, 1, 1, 0]);
  const beat2Y = useTransform(smoothProgress, [0.18, 0.25, 0.39, 0.46], [24, 0, 0, -24]);
  const beat2PointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.2 && v <= 0.44 ? 'auto' : 'none'
  );

  // Beat 3: Mission & Four Calm Pathways (0.47 -> 0.74)
  const beat3Opacity = useTransform(smoothProgress, [0.47, 0.54, 0.67, 0.74], [0, 1, 1, 0]);
  const beat3Y = useTransform(smoothProgress, [0.47, 0.54, 0.67, 0.74], [24, 0, 0, -24]);
  const beat3PointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.49 && v <= 0.72 ? 'auto' : 'none'
  );

  // Beat 4: Practical Schedule & India Retreats (0.75 -> 1.00)
  const beat4Opacity = useTransform(smoothProgress, [0.75, 0.83, 1], [0, 1, 1]);
  const beat4Y = useTransform(smoothProgress, [0.75, 0.83], [24, 0]);
  const beat4PointerEvents = useTransform(smoothProgress, (v) => (v >= 0.76 ? 'auto' : 'none'));

  // Subtle #F2EAE5 bottom horizon blend as Beat 5 rises
  const bottomBlendOpacity = useTransform(smoothProgress, [0.86, 0.99], [0, 1]);

  return (
    <div className="relative bg-[#F2EAE5]">
      {/* PINNED SCROLL STORY */}
      <div
        ref={storyRef}
        onMouseEnter={() => setIsSlideshowPaused(true)}
        onMouseLeave={() => setIsSlideshowPaused(false)}
        className={`relative w-full ${isMobileDevice ? 'h-[250vh]' : 'h-[320vh]'}`}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#2A170C]">
          {/* 1. VISUAL STAGE: Scroll-Synced 4-Photo Studio & Rishikesh Stage */}
          <div className="absolute inset-0 bg-[#2A170C]">
            <div className="absolute inset-0 pointer-events-none">
              {/* Desktop Right-Anchored Melted Crossfade Stage */}
              <div className="hidden lg:block absolute inset-y-0 right-0 w-[68%] overflow-hidden">
                {HERO_SLIDES.map((slide, idx) => (
                  <img
                    key={slide.id}
                    src={slide.src}
                    alt={slide.alt}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    decoding="sync"
                    aria-hidden={idx !== displayedSlide}
                    className={`absolute inset-0 w-full h-full object-cover ${slide.desktopObjectPos} transition-all duration-700 ease-in-out ${
                      idx === displayedSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.015]'
                    }`}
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

              {/* Mobile Aspect-Preserved Stage Fitting 360px–430px Phones Comfortably Above Fold */}
              <div className="lg:hidden relative w-full pt-[62px]">
                <div className="relative w-full h-[34svh] min-h-[210px] max-h-[290px] overflow-hidden">
                  {HERO_SLIDES.map((slide, idx) => (
                    <img
                      key={slide.id}
                      src={slide.src}
                      alt={slide.alt}
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      decoding="sync"
                      aria-hidden={idx !== displayedSlide}
                      className={`absolute inset-0 w-full h-full object-cover ${slide.mobileObjectPos} transition-opacity duration-700 ease-in-out ${
                        idx === displayedSlide ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ))}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, #2A170C 0%, rgba(42,23,12,0.45) 10%, transparent 26%, transparent 62%, rgba(42,23,12,0.85) 89%, #2A170C 100%), linear-gradient(90deg, rgba(42,23,12,0.45) 0%, transparent 8%, transparent 92%, rgba(42,23,12,0.45) 100%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Subtle warm sand lower blend before Beat 5 rises */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: bottomBlendOpacity,
                background:
                  'linear-gradient(180deg, rgba(242,234,229,0) 68%, rgba(242,234,229,0.48) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />
          </div>

          {/* 2. BEAT 1 — HERO OPENING & MANUAL SLIDESHOW */}
          <motion.div
            style={{
              opacity: prefersReducedMotion ? 1 : heroOpacity,
              y: prefersReducedMotion ? 0 : heroY,
              pointerEvents: prefersReducedMotion ? 'auto' : heroPointerEvents,
            }}
            className="absolute inset-0 z-10 flex flex-col justify-end lg:justify-between pt-20 lg:pt-32 pb-6 min-[390px]:pb-8 lg:pb-9 px-4 min-[390px]:px-5 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="lg:my-auto max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
              <div
                className="flex lg:hidden items-center justify-center gap-2 mb-2"
                role="group"
                aria-label="Hero studio photo slideshow"
              >
                <button
                  type="button"
                  onClick={() => stepSlide(-1)}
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
                      onClick={() => setManualSlide(idx)}
                      aria-label={`View slide ${idx + 1}: ${slide.beatLabel}`}
                      aria-pressed={idx === displayedSlide}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === displayedSlide
                          ? 'w-7 bg-[#FF9EBA]'
                          : 'w-2.5 bg-white/35 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => stepSlide(1)}
                  aria-label="Next hero photo"
                  className="w-7 h-7 rounded-full border border-white/20 bg-white/8 text-[#FAF6F3]/85 hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, ease: WELLNESS_EASE }}
                className="text-[11.5px] min-[390px]:text-xs sm:text-sm font-medium tracking-[0.06em] text-[#FF9EBA] mb-1.5 min-[390px]:mb-2.5 sm:mb-3"
              >
                {siteContent.heroBadge}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: WELLNESS_EASE }}
                className="font-serif text-[31px] min-[390px]:text-[36px] sm:text-[54px] lg:text-[68px] font-normal text-[#FAF6F3] leading-[1.03] tracking-[-0.015em] mb-2 min-[390px]:mb-3.5 sm:mb-5"
              >
                {siteContent.heroHeadlineStart}{' '}
                <span className="font-cursive text-[44px] min-[390px]:text-[52px] sm:text-[78px] lg:text-[94px] text-[#FF9EBA] font-normal leading-none inline-block -mb-2">
                  {siteContent.heroHeadlineAccent}
                </span>{' '}
                {siteContent.heroHeadlineEnd}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.16, ease: WELLNESS_EASE }}
                className="font-sans-clean text-[13px] min-[390px]:text-sm sm:text-base leading-[1.52] sm:leading-[1.6] text-[#FAF6F3]/85 max-w-md mx-auto lg:mx-0 mb-4 min-[390px]:mb-5 sm:mb-7"
              >
                {siteContent.heroSubtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.22, ease: WELLNESS_EASE }}
                className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onBookFreeIntro}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 min-[390px]:py-3.5 text-[13.5px] min-[390px]:text-sm font-semibold text-[#752D43] bg-[#FAF6F3] hover:bg-white rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] min-[390px]:min-h-[46px]"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    window.dispatchEvent(new Event('vanvita:open-finder'));
                    const el = document.querySelector('#yoga-finder');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      onNavigate('online-wellness');
                    }
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 min-[390px]:py-3.5 text-[13.5px] min-[390px]:text-sm font-medium text-[#FAF6F3] bg-white/10 hover:bg-white/20 border border-[#FAF6F3]/35 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] min-[390px]:min-h-[46px]"
                >
                  <span>{siteContent.heroSecondaryCta}</span>
                </motion.button>
              </motion.div>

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

            <div className="hidden lg:flex items-end justify-between gap-6 w-full pt-2">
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
                    onClick={() => stepSlide(-1)}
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
                        aria-pressed={idx === displayedSlide}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === displayedSlide
                            ? 'w-7 bg-[#FF9EBA]'
                            : 'w-2 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next hero photo"
                    className="w-6 h-6 rounded-full text-[#FAF6F3]/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2A170C]/75 backdrop-blur-md border border-white/20 text-[#FAF6F3]">
                <span className="text-xs font-medium">Scroll for guided story</span>
                <motion.span
                  animate={{ y: [0, 3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex"
                >
                  <ChevronDown className="w-4 h-4 text-[#FF9EBA]" />
                </motion.span>
              </div>
            </div>
          </motion.div>

          {/* 3. BEAT 2 — PURPOSE & 4-4-6 BREATH CADENCE (Synced with Restorative Savasana Photo) */}
          <motion.div
            style={{
              opacity: beat2Opacity,
              y: prefersReducedMotion ? 0 : beat2Y,
              pointerEvents: beat2PointerEvents,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-end lg:justify-center pb-7 min-[390px]:pb-10 lg:pb-0 pt-20 lg:pt-20 px-4 min-[390px]:px-5 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
              <p className="text-[11.5px] sm:text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5 sm:mb-2">
                02 · Restorative Balance
              </p>
              <h2 className="font-serif text-[28px] min-[390px]:text-[32px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.06] tracking-[-0.015em] text-[#FAF6F3] mb-2 sm:mb-4">
                Your wellness, guided.
                <br />
                Live{' '}
                <span className="font-cursive text-[40px] min-[390px]:text-[46px] sm:text-[68px] lg:text-[78px] text-[#FF9EBA] font-normal leading-none inline-block">
                  fully.
                </span>
              </h2>
              <p className="font-sans-clean text-[13px] min-[390px]:text-sm sm:text-base leading-[1.52] sm:leading-[1.62] text-[#FAF6F3]/85 max-w-md mx-auto lg:mx-0 mb-3 sm:mb-5">
                Restorative postures and calm breathwork ease chronic tension—whether you practice
                from London, Zurich, New York, or San Francisco.
              </p>

              <BreathCadenceDiagram className="max-w-md mx-auto lg:mx-0 text-left" />
            </div>
          </motion.div>

          {/* 4. BEAT 3 — MISSION & FOUR PATHWAYS (Synced with Somatic Teacher Guidance Photo) */}
          <motion.div
            style={{
              opacity: beat3Opacity,
              y: prefersReducedMotion ? 0 : beat3Y,
              pointerEvents: beat3PointerEvents,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-end lg:justify-center pb-7 min-[390px]:pb-10 lg:pb-0 pt-20 lg:pt-20 px-4 min-[390px]:px-5 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
              <p className="text-[11.5px] sm:text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5 sm:mb-2">
                03 · Personalised Guidance
              </p>
              <h2 className="font-serif text-[25px] min-[390px]:text-[28px] sm:text-[40px] lg:text-[46px] font-normal leading-[1.1] tracking-[-0.015em] text-[#FAF6F3] mb-3 sm:mb-5">
                Four ways into steadier everyday balance.
              </h2>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 text-left">
                {CALM_PILLARS.map(({ title, detail, target, Icon }) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => onNavigate(target)}
                    className="group p-3.5 sm:p-4 rounded-2xl bg-[#FAF6F3]/95 hover:bg-white border border-[#D8CEC4] transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FBF0F2] text-[#752D43] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#752D43] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <p className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#3B2314] leading-snug">
                        {title}
                      </p>
                      <p className="text-[11.5px] sm:text-[12.5px] leading-snug text-[#6E5343] mt-0.5">
                        {detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* 5. BEAT 4 — LIVE TIME ZONES & INDIA RETREATS (Synced with Ganga Warrior Photo) */}
          <motion.div
            style={{
              opacity: beat4Opacity,
              y: prefersReducedMotion ? 0 : beat4Y,
              pointerEvents: beat4PointerEvents,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-end lg:justify-center pb-7 min-[390px]:pb-10 lg:pb-0 pt-20 lg:pt-20 px-4 min-[390px]:px-5 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
              <p className="text-[11.5px] sm:text-sm font-medium tracking-[0.08em] uppercase text-[#FF9EBA] mb-1.5 sm:mb-2">
                04 · Global Rhythm &amp; Retreats
              </p>
              <h2 className="font-serif text-[26px] min-[390px]:text-[30px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.08] tracking-[-0.015em] text-[#FAF6F3] mb-2 sm:mb-3">
                Rooted in authentic practice, built for real schedules.
              </h2>
              <p className="text-[13px] min-[390px]:text-sm sm:text-base leading-[1.52] sm:leading-[1.6] text-[#FAF6F3]/85 max-w-md mx-auto lg:mx-0 mb-3 sm:mb-4">
                Start with a complimentary 20-minute intro session, join live Europe and USA
                classes, or host licensed corporate retreats in Rishikesh &amp; India.
              </p>

              <TimeZoneBridgeDiagram className="max-w-md mx-auto lg:mx-0 mb-3 sm:mb-5 text-left" />

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={onBookFreeIntro}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 min-[390px]:py-3 min-h-[42px] min-[390px]:min-h-[44px] rounded-full bg-[#FAF6F3] hover:bg-white text-[#752D43] text-[13.5px] min-[390px]:text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>Book Free Intro</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-[390px]:py-3 min-h-[42px] min-[390px]:min-h-[44px] rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-[#FAF6F3] text-[13.5px] min-[390px]:text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Weekly Schedule</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Scroll Chapter Pill & Subtle Bottom Scroll Line */}
          <div className="hidden lg:flex items-center gap-2.5 absolute bottom-5 right-10 z-30 pointer-events-none">
            <span className="text-[11px] font-display uppercase tracking-[0.14em] text-[#FAF6F3]/75 bg-[#2A170C]/75 px-3 py-1 rounded-full border border-white/15 backdrop-blur-md">
              {HERO_SLIDES[displayedSlide]?.beatLabel}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 w-28 h-[3px] rounded-full bg-white/30 overflow-hidden"
          >
            <motion.div
              style={{ scaleX: smoothProgress }}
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
