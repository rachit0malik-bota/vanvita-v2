'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarCheck2, ChevronDown } from 'lucide-react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  BUSINESS_SANCTUARY_IMAGE,
  DAWN_SANCTUARY_IMAGE,
  HERO_FLYIN_VIDEO,
  HERWAY_SANCTUARY_IMAGE,
  LIBRARY_SOMATIC_IMAGE,
} from '../data/vanvitaData';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { PageRoute } from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { WELLNESS_EASE } from './RevealOnScroll';

interface SanctuaryScrollStoryProps {
  onBookFreeIntro: () => void;
  onNavigate: (page: PageRoute) => void;
  activeInquiryCount: number;
  onOpenInquiries: () => void;
}

const CALM_PILLARS: Array<{
  title: string;
  detail: string;
  target: PageRoute;
}> = [
  {
    title: 'Online Wellness',
    detail: 'Live yoga, breathwork & 1:1 coaching',
    target: 'online-wellness',
  },
  {
    title: 'Guided Programmes',
    detail: '7, 21 & 30-day structured pathways',
    target: 'online-wellness',
  },
  {
    title: 'Corporate & India Retreats',
    detail: 'Burnout pilots & licensed retreats',
    target: 'business',
  },
  {
    title: 'HerWAY Pathway',
    detail: 'Supervised postpartum wellbeing pilot',
    target: 'herway',
  },
];

const PATHWAY_ROWS: Array<{ index: string; label: string; target: PageRoute }> = [
  { index: '01', label: 'Live group yoga, meditation & breathwork', target: 'schedule' },
  { index: '02', label: 'Personal one-to-one wellbeing coaching', target: 'online-wellness' },
  { index: '03', label: '7, 21 & 30-day structured programmes', target: 'online-wellness' },
  { index: '04', label: 'Corporate burnout pilots & retreats in India', target: 'business' },
  { index: '05', label: 'HerWAY supervised postpartum pilot', target: 'herway' },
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
    alt: 'Teacher seated in white linen guiding upward somatic breathwork inside an open pavilion',
    target: 'online-wellness',
  },
  {
    eyebrow: 'Corporate Burnout & Retreat',
    title: 'Burnout-prevention pilots & retreats in India',
    body: 'Begin with a focused paid burnout-prevention pilot before scaling into quarterly contracts, workshops, and licensed retreats in India.',
    image: BUSINESS_SANCTUARY_IMAGE,
    alt: 'Hands-on personal yoga alignment guidance in a sunlit open timber pavilion',
    target: 'business',
  },
  {
    eyebrow: 'HerWAY Pathway',
    title: 'Postpartum wellbeing for new mothers',
    body: 'Launching as an intimate, closely supervised pilot centred on gentle breathwork, mindful rest, and unhurried everyday movement.',
    image: HERWAY_SANCTUARY_IMAGE,
    alt: 'Calm seated Baddha Konasana posture in white linen surrounded by soft sheer pavilion curtains',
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
  onClick,
}: {
  card: (typeof SOLUTION_CARDS)[number];
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative h-[410px] sm:h-[440px] w-full rounded-[2rem] overflow-hidden bg-[#51372E] text-left text-[#F2EAE5] border border-[#D8CEC4] soft-card-shadow cursor-pointer flex flex-col justify-between p-6 sm:p-7"
    >
      <div className="absolute inset-0 overflow-hidden">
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
            background:
              'linear-gradient(180deg, rgba(50,32,25,0.44) 0%, rgba(50,32,25,0.16) 38%, rgba(50,32,25,0.74) 68%, rgba(40,24,19,0.94) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="text-[12.5px] font-medium text-[#F2EAE5] bg-[#51372E]/62 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
          {card.eyebrow}
        </span>
        <span className="w-9 h-9 rounded-full bg-[#752D43] text-[#F2EAE5] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>

      <div className="relative z-10">
        <h3 className="text-[23px] sm:text-[25px] font-medium leading-[1.16] tracking-[-0.02em] text-[#F2EAE5] mb-2.5">
          {card.title}
        </h3>
        <p className="text-[14px] leading-[1.6] text-[#F2EAE5]/92">{card.body}</p>
      </div>
    </motion.button>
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.35 });

  // Mobile / touch screen detection (SSR-safe, synchronous on SPA client mount)
  const isMobileOrTouch = () => {
    if (typeof window === 'undefined') return false;
    const isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
    const isSmall = window.innerWidth < 1024;
    const hasCoarse = window.matchMedia('(pointer: coarse)').matches;
    const hasNoHover = window.matchMedia('(hover: none)').matches;
    return (isTouch && isSmall) || (hasCoarse && hasNoHover);
  };

  const [isMobileDevice, setIsMobileDevice] = useState(isMobileOrTouch);
  const [videoReady, setVideoReady] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Synchronize layout & playback strategy on viewport / orientation changes
  useEffect(() => {
    const handleResize = () => {
      setIsMobileDevice(isMobileOrTouch());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end'],
  });

  // Responsive spring with low mass for instant, zero-lag scroll tracking
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    mass: 0.12,
    restDelta: 0.0001,
  });

  // Still-to-Video cross-fade: crisp hero still holds at scroll 0, smoothly dissolves into active video
  const videoLayerOpacity = useTransform(smoothProgress, [0, 0.015, 0.055], [0, 0.5, 1]);

  // Beat 1: Hero opening (0.00 -> 0.16)
  const heroOpacity = useTransform(smoothProgress, [0, 0.06, 0.16], [1, 1, 0]);
  const heroY = useTransform(smoothProgress, [0.05, 0.16], [0, -40]);
  const heroPointerEvents = useTransform(smoothProgress, (v) => (v > 0.14 ? 'none' : 'auto'));

  // Soft calm dusk veil for Beats 2–4 readability (0.14 -> 0.24)
  const veilOpacity = useTransform(smoothProgress, [0.13, 0.23], [0, 1]);

  // Beat 2: Purpose & Vision (0.21 -> 0.44)
  const beat2Opacity = useTransform(smoothProgress, [0.2, 0.28, 0.38, 0.45], [0, 1, 1, 0]);
  const beat2Y = useTransform(smoothProgress, [0.2, 0.28, 0.38, 0.45], [24, 0, 0, -24]);

  // Beat 3: Mission & Four Calm Pathways (0.48 -> 0.72)
  const beat3Opacity = useTransform(smoothProgress, [0.48, 0.56, 0.65, 0.72], [0, 1, 1, 0]);
  const beat3Y = useTransform(smoothProgress, [0.48, 0.56, 0.65, 0.72], [24, 0, 0, -20]);
  const beat3PointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.5 && v <= 0.7 ? 'auto' : 'none'
  );

  // Beat 4: Inside the Timber Pavilion (0.75 -> 1.00)
  const beat4Opacity = useTransform(smoothProgress, [0.75, 0.84, 1], [0, 1, 1]);
  const beat4Y = useTransform(smoothProgress, [0.75, 0.84], [26, 0]);
  const beat4PointerEvents = useTransform(smoothProgress, (v) => (v >= 0.77 ? 'auto' : 'none'));

  // Subtle #F2EAE5 bottom horizon blend as the white Beat 5 panel rises up
  const bottomBlendOpacity = useTransform(smoothProgress, [0.85, 0.98], [0, 1]);

  // Video initialization, mobile autoplay, and user gesture unlock handler
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Explicitly enforce muted inline playback for iOS WebKit & Android Chrome
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');

    if (isMobileDevice) {
      video.loop = true;
      const startPlayback = () => {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setVideoPlaying(true);
              setVideoReady(true);
            })
            .catch(() => {
              // Browser policy or iOS Low Power Mode blocked initial autoplay.
              // Attach lightweight gesture listener so the first touch/scroll unlocks video instantly.
              const unlock = () => {
                video
                  .play()
                  .then(() => {
                    setVideoPlaying(true);
                    setVideoReady(true);
                  })
                  .catch(() => {});
                window.removeEventListener('touchstart', unlock);
                window.removeEventListener('pointerdown', unlock);
                window.removeEventListener('scroll', unlock);
              };
              window.addEventListener('touchstart', unlock, { passive: true });
              window.addEventListener('pointerdown', unlock, { passive: true });
              window.addEventListener('scroll', unlock, { passive: true });
            });
        }
      };
      startPlayback();
    } else {
      // Desktop: pause video and prime buffer for precision scroll scrubbing
      video.pause();
      if (video.readyState === 0) {
        video.load();
      }
    }
  }, [isMobileDevice]);

  // Dedicated desktop 60fps seek loop with watchdog timeout & native seeking detection
  useEffect(() => {
    if (isMobileDevice || prefersReducedMotion || videoError) return;

    const video = videoRef.current;
    if (!video) return;

    let rafId = 0;
    let isSeeking = false;
    let pendingTargetTime: number | null = null;
    let seekTimeout: ReturnType<typeof setTimeout> | null = null;

    const performSeek = (targetTime: number) => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

      // If already seeking natively or lock is active, queue the latest scroll target
      if (isSeeking || video.seeking) {
        pendingTargetTime = targetTime;
        return;
      }

      isSeeking = true;
      try {
        video.currentTime = targetTime;
      } catch {
        isSeeking = false;
      }

      // Safety watchdog: clear lock after 80ms if browser dropped or delayed the seeked event
      if (seekTimeout) clearTimeout(seekTimeout);
      seekTimeout = setTimeout(() => {
        isSeeking = false;
        if (pendingTargetTime !== null) {
          const next = pendingTargetTime;
          pendingTargetTime = null;
          performSeek(next);
        }
      }, 80);
    };

    const handleSeeked = () => {
      if (seekTimeout) clearTimeout(seekTimeout);
      isSeeking = false;
      if (pendingTargetTime !== null) {
        const nextTime = pendingTargetTime;
        pendingTargetTime = null;
        performSeek(nextTime);
      }
    };

    video.addEventListener('seeked', handleSeeked);

    const tick = () => {
      if (video && Number.isFinite(video.duration) && video.duration > 0) {
        const progress = clamp01(smoothProgress.get() / 0.94);
        const targetTime = Math.min(
          video.duration - 0.04,
          Math.max(0.01, progress * video.duration)
        );

        if (Math.abs(targetTime - video.currentTime) > 0.025) {
          performSeek(targetTime);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (seekTimeout) clearTimeout(seekTimeout);
      video.removeEventListener('seeked', handleSeeked);
    };
  }, [isMobileDevice, prefersReducedMotion, videoError, smoothProgress]);

  // Unified calm editorial color-grade matching the #F2EAE5 morning-dew sanctuary palette
  const unifiedColorGradeClass =
    'w-full h-full object-cover object-center brightness-[1.03] contrast-[0.96] saturate-[0.90]';

  return (
    <div className="relative bg-[#F2EAE5]">
      {/* PINNED 60FPS SCROLL-SCRUBBED DRONE FLY-IN STORY */}
      <div
        ref={storyRef}
        className={`relative w-full ${isMobileDevice ? 'h-[280vh]' : 'h-[380vh]'}`}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#F2EAE5]">
          {/* 1. VISUAL STAGE: High-Quality Hero Still -> Cross-Fade -> Fast-Seek Scrubbed Video */}
          <div className="absolute inset-0 bg-[#E6ECE5]">
            {/* Layer 0: Exact High-Quality Hero Still Image (instant zero-flash baseline poster) */}
            <div className="absolute inset-0 pointer-events-none">
              <img
                src={DAWN_SANCTUARY_IMAGE}
                alt="Aerial morning view of the VANVITA Wellbeing timber yoga sanctuary nestled in misty pine hills"
                fetchPriority="high"
                decoding="sync"
                className={unifiedColorGradeClass}
              />
            </div>

            {/* Layer 1: Active All-Intra Scrubbed / Ambient Sanctuary Fly-In Video */}
            {!videoError && !prefersReducedMotion && (
              <motion.div
                style={{
                  opacity: isMobileDevice
                    ? videoPlaying || videoReady
                      ? 1
                      : 0
                    : videoLayerOpacity,
                }}
                className="absolute inset-0 will-change-[opacity]"
              >
                <video
                  ref={videoRef}
                  src={HERO_FLYIN_VIDEO}
                  autoPlay={isMobileDevice}
                  loop={isMobileDevice}
                  muted
                  playsInline
                  preload="auto"
                  onLoadedMetadata={() => setVideoReady(true)}
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  onPlay={() => {
                    setVideoPlaying(true);
                    setVideoReady(true);
                  }}
                  onError={() => setVideoError(true)}
                  className={`${unifiedColorGradeClass} transform-gpu`}
                  aria-label="Aerial approach gliding smoothly over misty pines toward the sunlit wooden VANVITA yoga pavilion"
                />
              </motion.div>
            )}

            {/* Subtle #F2EAE5 atmospheric color-harmony wash (zero noise/grain) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#F2EAE5]/10"
            />

            {/* Beat 1 Top-to-Bottom Calm #F2EAE5 Sky Blend for crisp dark-pine headline readability */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: prefersReducedMotion ? 1 : heroOpacity }}
              className="pointer-events-none absolute inset-0"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(242,234,229,0.95) 0%, rgba(242,234,229,0.78) 32%, rgba(242,234,229,0.16) 58%, rgba(50,32,25,0.56) 100%)',
                }}
              />
            </motion.div>

            {/* Beats 2–4 Calm Deep-Pine Scrim — guarantees crisp white typography without harshness */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: veilOpacity,
                background:
                  'linear-gradient(180deg, rgba(30,16,10,0.76) 0%, rgba(30,16,10,0.62) 45%, rgba(30,16,10,0.85) 100%)',
              }}
              className="pointer-events-none absolute inset-0 will-change-[opacity]"
            />

            {/* Seamless #F2EAE5 lower horizon transition as Beat 5 approaches */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: bottomBlendOpacity,
                background:
                  'linear-gradient(180deg, rgba(242,234,229,0) 65%, rgba(242,234,229,0.55) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />
          </div>

          {/* 2. BEAT 1 — SERENE HERO OPENING */}
          <motion.div
            style={{
              opacity: prefersReducedMotion ? 1 : heroOpacity,
              y: prefersReducedMotion ? 0 : heroY,
              pointerEvents: prefersReducedMotion ? 'auto' : heroPointerEvents,
            }}
            className="absolute inset-0 z-10 flex flex-col justify-between pt-24 sm:pt-28 pb-9 px-6 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="max-w-3xl mx-auto text-center">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: WELLNESS_EASE }}
                className="font-display tracking-[0.16em] uppercase text-[12px] font-semibold text-[#752D43] mb-4 bg-white/75 backdrop-blur-md px-4 py-1.5 rounded-full inline-block border border-[#D8CEC4]/60 shadow-xs"
              >
                {siteContent.heroBadge}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, delay: 0.08, ease: WELLNESS_EASE }}
                className="font-serif text-[46px] sm:text-[64px] lg:text-[78px] font-normal text-[#752D43] leading-[1.04] tracking-[-0.015em] mb-5 drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)]"
              >
                {siteContent.heroHeadlineStart}{' '}
                <span className="font-cursive text-[66px] sm:text-[88px] lg:text-[104px] text-[#E8508A] font-normal leading-none inline-block -mb-2">
                  {siteContent.heroHeadlineAccent}
                </span>{' '}
                {siteContent.heroHeadlineEnd}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.18, ease: WELLNESS_EASE }}
                className="font-sans-clean text-[16px] sm:text-[18px] leading-[1.65] text-[#3B2314] max-w-[560px] mx-auto mb-7 font-normal bg-white/50 backdrop-blur-[10px] py-2.5 px-5 rounded-2xl border border-white/60 shadow-xs"
              >
                {siteContent.heroSubtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.26, ease: WELLNESS_EASE }}
                className="flex flex-wrap items-center justify-center gap-3.5"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onBookFreeIntro}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[14.5px] font-medium text-[#F2EAE5] bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const el = document.querySelector('#yoga-finder');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      onNavigate('online-wellness');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[14.5px] font-medium text-[#51372E] bg-white hover:bg-[#F2EAE5] border border-[#D8CEC4] rounded-full soft-card-shadow transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
                >
                  <span>{siteContent.heroSecondaryCta}</span>
                </motion.button>
              </motion.div>

              {activeInquiryCount > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onOpenInquiries}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/92 text-[13px] font-medium text-[#51372E] hover:bg-white transition-colors cursor-pointer soft-card-shadow"
                  >
                    <CalendarCheck2 className="w-4 h-4 text-[#752D43]" />
                    <span>
                      Saved inquiries (<span className="tabular-nums-mono">{activeInquiryCount}</span>)
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-end justify-between gap-6 w-full">
              <div className="hidden sm:block pl-4 border-l-2 border-[#DC7188] max-w-xs">
                <p className="text-[13.5px] leading-[1.6] text-[#F2EAE5] font-normal">
                  Live well. Live fully. Practical, personal wellbeing built around real daily
                  schedules.
                </p>
              </div>

              <div className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#51372E]/68 backdrop-blur-md border border-white/20 text-[#F2EAE5]">
                <span className="text-[12.5px] font-medium">Scroll to step inside</span>
                <motion.span
                  animate={{ y: [0, 3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex"
                >
                  <ChevronDown className="w-4 h-4 text-[#E8899D]" />
                </motion.span>
              </div>
            </div>
          </motion.div>

          {/* 3. BEAT 2 — PURPOSE & VISION */}
          <motion.div
            style={{
              opacity: beat2Opacity,
              y: prefersReducedMotion ? 0 : beat2Y,
            }}
            className="absolute inset-0 z-20 flex items-center justify-center px-6 pointer-events-none will-change-[transform,opacity]"
          >
            <div className="max-w-3xl text-center px-8 py-9 sm:px-12 sm:py-11 rounded-[2.5rem] bg-[#2A170C]/75 backdrop-blur-[18px] border border-white/20 shadow-[0_24px_50px_rgba(0,0,0,0.4)] mx-auto">
              <span className="inline-block font-display tracking-[0.22em] uppercase text-[11.5px] font-semibold text-[#FF9EBA] bg-white/10 px-4 py-1.5 rounded-full border border-white/15 mb-5 backdrop-blur-md">
                Our Purpose
              </span>
              <h2 className="font-serif text-[38px] sm:text-[54px] lg:text-[66px] font-normal leading-[1.08] tracking-[-0.015em] mb-5 text-[#FAF6F3] drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                Your wellness, guided.
                <br />
                Live well. Live{' '}
                <span className="font-cursive text-[60px] sm:text-[84px] lg:text-[98px] text-[#FF85A2] font-normal leading-none drop-shadow-[0_2px_14px_rgba(232,80,138,0.5)]">
                  fully.
                </span>
              </h2>
              <p className="font-sans-clean text-[16px] sm:text-[18px] leading-[1.68] text-[#F2EAE5]/95 max-w-xl mx-auto font-normal drop-shadow-xs">
                Personal, practical wellbeing support made easy to reach—whether you join from
                London, Zurich, New York, or San Francisco.
              </p>
            </div>
          </motion.div>

          {/* 4. BEAT 3 — MISSION & FOUR CALM PATHWAYS */}
          <motion.div
            style={{
              opacity: beat3Opacity,
              y: prefersReducedMotion ? 0 : beat3Y,
              pointerEvents: beat3PointerEvents,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-center px-6 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="max-w-2xl mb-10 p-7 sm:p-8 rounded-[2rem] bg-[#2A170C]/75 backdrop-blur-[18px] border border-white/20 shadow-[0_20px_45px_rgba(0,0,0,0.35)]">
              <p className="font-serif text-[24px] sm:text-[32px] lg:text-[36px] font-normal leading-[1.28] tracking-[-0.015em] text-[#FAF6F3] drop-shadow-sm">
                Expert-led wellbeing for individuals, companies, and new mothers — delivered live
                online at times that suit Europe and the USA, and through licensed retreats in
                India.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CALM_PILLARS.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  className="text-left p-5 rounded-2xl bg-[#F2EAE5]/95 hover:bg-white border border-[#D8CEC4] soft-card-shadow transition-colors cursor-pointer"
                >
                  <p className="text-[15px] font-medium text-[#3B2314] mb-1">{item.title}</p>
                  <p className="text-[13.5px] leading-snug text-[#6E5343] mb-2">{item.detail}</p>
                  <span className="text-[13px] font-medium text-[#752D43]">Explore →</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* 5. BEAT 4 — INSIDE THE TIMBER PAVILION */}
          <motion.div
            style={{
              opacity: beat4Opacity,
              y: prefersReducedMotion ? 0 : beat4Y,
              pointerEvents: beat4PointerEvents,
            }}
            className="absolute inset-0 z-20 flex flex-col justify-center px-6 sm:px-10 max-w-6xl mx-auto will-change-[transform,opacity]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 p-7 sm:p-9 rounded-[2rem] bg-[#2A170C]/85 border border-white/20 backdrop-blur-xl text-[#F2EAE5] shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                <p className="font-display tracking-[0.2em] uppercase text-[12px] font-semibold text-[#FF9EBA] mb-3">
                  Live Online · Europe &amp; USA Time Zones
                </p>
                <h2 className="font-serif text-[30px] sm:text-[38px] font-normal leading-[1.12] tracking-[-0.015em] text-[#FAF6F3] mb-4">
                  Practical wellbeing built for everyday life.
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#F2EAE5]/92 mb-6">
                  Begin with a complimentary 20-minute intro session. Meet your teacher, explore
                  daily live classes across European and US hours, or plan a restorative retreat
                  in India.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onBookFreeIntro}
                    className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#F2EAE5] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Book Free Intro</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('schedule')}
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-white/14 hover:bg-white/24 border border-white/25 text-[#F2EAE5] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>View Weekly Schedule</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-[2rem] bg-[#F2EAE5]/96 backdrop-blur-xl border border-[#D8CEC4] px-6 sm:px-7 py-3 soft-card-shadow">
                {PATHWAY_ROWS.map((row) => (
                  <button
                    key={row.index}
                    type="button"
                    onClick={() => onNavigate(row.target)}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left border-b last:border-b-0 border-[#D8CEC4] text-[#51372E] hover:text-[#752D43] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span className="tabular-nums-mono text-[12px] text-[#5A1E31] font-medium shrink-0">
                        {row.index}
                      </span>
                      <span className="text-[15px] font-medium leading-snug">{row.label}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#752D43] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Subtle Bottom Scroll Progress Line (GPU-driven scaleX) */}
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

      {/* BEAT 5 — RISING #F2EAE5 SOLUTIONS PANEL */}
      <section className="relative z-20 -mt-[10vh] bg-[#F2EAE5] rounded-t-[2.75rem] border-t border-[#D8CEC4] shadow-[0_-20px_50px_rgba(81,55,46,0.10)] pt-16 sm:pt-20 pb-16 lg:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 w-[440px] h-[440px] rounded-full bg-[#752D43]/7 blur-[110px] animate-blob-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-[#F5EAE8]/65 blur-[105px] animate-blob-slow-reverse"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div className="max-w-2xl">
              <p className="text-[13.5px] font-medium text-[#5A1E31] mb-3">Three Core Pathways</p>
              <h2 className="text-[36px] sm:text-[48px] lg:text-[54px] font-normal leading-[1.06] tracking-[-0.025em] text-[#51372E]">
                Supporting every chapter with calm, practical{' '}
                <span className="font-cursive text-[50px] sm:text-[66px] lg:text-[74px] text-[#752D43] font-normal leading-none">
                  care.
                </span>
              </h2>
            </div>

            <p className="text-[15.5px] leading-[1.68] text-[#634B41] max-w-sm">
              From live online sessions and 1-on-1 coaching to corporate burnout pilots, licensed
              India retreats, and our supervised HerWAY postpartum pathway.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SOLUTION_CARDS.map((card) => (
              <CalmPillarCard
                key={card.eyebrow}
                card={card}
                onClick={() => onNavigate(card.target)}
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
