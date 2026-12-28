'use client';

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SvgProps {
  className?: string;
}

/**
 * Sculpted geometric Tree Pose (Vrikshasana) silhouette with smooth anatomical
 * shoulder/hip curves, layered aura glow, and clean joint articulation rings.
 */
export function SvgBalancePose({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const auraId = `balAura-${uid}`;
  const gradId = `balGrad-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="44%" r="50%">
          <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#752D43" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradId} x1="20" y1="8" x2="44" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9C425E" />
          <stop offset="100%" stopColor="#5A1E31" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="29" r="23" fill={`url(#${auraId})`} />
      <ellipse cx="32" cy="55" rx="18" ry="2.5" fill="#752D43" fillOpacity="0.22" />

      {/* Graceful overhead prayer arms curving cleanly from shoulder girdle */}
      <path
        d="M28.5 23.5C22.5 20 21 13.5 31 8.5C31.6 8.2 32.4 8.2 33 8.5C43 13.5 41.5 20 35.5 23.5"
        stroke="#8E3B55"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Contoured standing leg & bent Tree leg */}
      <path
        d="M29 36C29 42 29.8 48.5 30.2 54.5C30.3 55.6 33.7 55.6 33.8 54.5C34.2 48.5 35 42 35 36"
        fill={`url(#${gradId})`}
      />
      <path
        d="M34 36.2C39.2 36.8 43.2 39 42.8 41.2C42.4 43.4 38 44.2 33.5 44.2"
        stroke="#752D43"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sculpted torso silhouette + head & low bun */}
      <path
        d="M27.2 22.8C27 20.5 29.2 19.5 32 19.5C34.8 19.5 37 20.5 36.8 22.8L35.4 36.2C35.2 37.8 28.8 37.8 28.6 36.2L27.2 22.8Z"
        fill={`url(#${gradId})`}
      />
      <circle cx="32" cy="14.2" r="4.1" fill="#51372E" />
      <circle cx="36.2" cy="13.5" r="1.7" fill="#51372E" />

      {/* Joint articulation pins */}
      <circle cx="32" cy="21.5" r="1.9" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.2" />
      <circle cx="42.4" cy="40.8" r="1.9" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Sculpted geometric Seated Lotus (Padmasana) meditator with soft halo rings,
 * tapered draped shoulders, crossed lotus legs, and glowing alignment channel.
 */
export function SvgLotusMeditation({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const haloId = `lotusHalo-${uid}`;
  const robeId = `lotusRobe-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={haloId} cx="50%" cy="36%" r="50%">
          <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.52" />
          <stop offset="68%" stopColor="#E8508A" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#752D43" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={robeId} x1="20" y1="22" x2="44" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9C425E" />
          <stop offset="100%" stopColor="#5A1E31" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="25" r="22" fill={`url(#${haloId})`} />
      <circle cx="32" cy="20" r="13.5" stroke="#FF9EBA" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
      <ellipse cx="32" cy="52.5" rx="20" ry="3.2" fill="#752D43" fillOpacity="0.2" />

      {/* Crossed lotus knees silhouette */}
      <path
        d="M13.5 47.2C16.2 42.2 24.2 40.5 32 40.5C39.8 40.5 47.8 42.2 50.5 47.2C47.8 51.2 40.2 52.4 32 52.4C23.8 52.4 16.2 51.2 13.5 47.2Z"
        fill="#5A1E31"
      />
      <path
        d="M21 46.8C25.2 44.8 29 46.6 32 48C35 46.6 38.8 44.8 43 46.8"
        stroke="#FF9EBA"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Draped upper torso & relaxed arms to knees */}
      <path
        d="M26.5 25.5C28 24.5 36 24.5 37.5 25.5C41.5 28.5 44.2 35.5 45.5 43.2C45.8 44.5 42.5 45.5 41.2 44.2L38.2 36.2L37.4 42.2H26.6L25.8 36.2L22.8 44.2C21.5 45.5 18.2 44.5 18.5 43.2C19.8 35.5 22.5 28.5 26.5 25.5Z"
        fill={`url(#${robeId})`}
      />

      {/* Serene head + top bun */}
      <circle cx="32" cy="18" r="4.8" fill="#51372E" />
      <circle cx="32" cy="12.4" r="2" fill="#51372E" />

      {/* Central breath alignment highlight & knee mudra nodes */}
      <path d="M32 27.5V39" stroke="#FF9EBA" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2.5" />
      <circle cx="32" cy="32.5" r="2" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.3" />
      <circle cx="20.5" cy="44.2" r="1.8" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="1.2" />
      <circle cx="43.5" cy="44.2" r="1.8" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Refined Sun-to-Moon Circadian Rhythm emblem showing Europe & USA live windows.
 */
export function SvgCircadianSchedule({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const sunId = `circSun-${uid}`;
  const arcId = `circArc-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={sunId} x1="14" y1="14" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9EBA" />
          <stop offset="100%" stopColor="#E8508A" />
        </linearGradient>
        <linearGradient id={arcId} x1="10" y1="44" x2="54" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8508A" />
          <stop offset="50%" stopColor="#752D43" />
          <stop offset="100%" stopColor="#3B2314" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="24" fill="#752D43" fillOpacity="0.08" />
      <circle cx="21.5" cy="23.5" r="10.5" fill="#FF9EBA" fillOpacity="0.26" />
      <circle cx="21.5" cy="23.5" r="6.4" fill={`url(#${sunId})`} />

      <path
        d="M44.5 19.5C40.1 19.5 36.5 23.1 36.5 27.5C36.5 31.9 40.1 35.5 44.5 35.5C46.9 35.5 49 34.4 50.5 32.8C47 33.1 43.8 30.3 43.8 26.6C43.8 23.7 45.4 21.1 47.7 20.1C46.7 19.7 45.6 19.5 44.5 19.5Z"
        fill="#51372E"
      />

      <path
        d="M11 45.5C19 36 45 36 53 45.5"
        stroke={`url(#${arcId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <line x1="10" y1="50.5" x2="54" y2="50.5" stroke="#752D43" strokeOpacity="0.25" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="3 4" />
      <circle cx="17" cy="41.5" r="2.5" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.5" />
      <circle cx="32" cy="38.2" r="2.8" fill="#FAF6F3" stroke="#752D43" strokeWidth="1.6" />
      <circle cx="47" cy="41.5" r="2.5" fill="#FAF6F3" stroke="#3B2314" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Layered Sinusoidal Pranayama Breath Wave with soft gradient fill and cadence nodes.
 */
export function SvgBreathWave({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const fillId = `bwFill-${uid}`;
  const strokeId = `bwStroke-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="8" y1="18" x2="8" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#752D43" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={strokeId} x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8508A" />
          <stop offset="55%" stopColor="#752D43" />
          <stop offset="100%" stopColor="#51372E" />
        </linearGradient>
      </defs>

      <path
        d="M8 38C15 20 22 20 29 33C36 46 43 44 50 26C52 21 54.5 19 56 19V50H8V38Z"
        fill={`url(#${fillId})`}
      />
      <path
        d="M8 38C15 20 22 20 29 33C36 46 43 44 50 26C52 21 54.5 19 56 19"
        stroke={`url(#${strokeId})`}
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M8 46.5C16 37 24 38 31 44C38 50 46 49 56 38"
        stroke="#FF9EBA"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      <circle cx="19" cy="24" r="2.8" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.6" />
      <circle cx="40" cy="42.5" r="2.8" fill="#FAF6F3" stroke="#752D43" strokeWidth="1.6" />
      <circle cx="54" cy="20" r="2" fill="#E8508A" />
    </svg>
  );
}

/**
 * Multi-layered Geometric Lotus Emblem (HerWAY, Restorative & India Retreats).
 */
export function SvgLotusLeaves({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const centerId = `llCenter-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={centerId} x1="32" y1="12" x2="32" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8508A" />
          <stop offset="100%" stopColor="#752D43" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="30" r="22" fill="#FF9EBA" fillOpacity="0.14" />

      <path
        d="M32 43.5C22 39.5 14 33.5 11.5 22.5C20.5 23.5 27.5 29.5 32 43.5Z"
        fill="#FF9EBA"
        fillOpacity="0.72"
        stroke="#752D43"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M32 43.5C42 39.5 50 33.5 52.5 22.5C43.5 23.5 36.5 29.5 32 43.5Z"
        fill="#FF9EBA"
        fillOpacity="0.72"
        stroke="#752D43"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      <path
        d="M32 44C25 36 20.5 27.5 22.5 16.5C28 21.5 31 29.5 32 44Z"
        fill="#D48A9E"
        fillOpacity="0.68"
      />
      <path
        d="M32 44C39 36 43.5 27.5 41.5 16.5C36 21.5 33 29.5 32 44Z"
        fill="#D48A9E"
        fillOpacity="0.68"
      />

      <path
        d="M32 12C37.5 21.5 39.5 31.5 32 44C24.5 31.5 26.5 21.5 32 12Z"
        fill={`url(#${centerId})`}
      />
      <circle cx="32" cy="27" r="2.2" fill="#FAF6F3" />

      <path
        d="M15 49.5C22.5 46.8 41.5 46.8 49 49.5"
        stroke="#752D43"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="48" r="2" fill="#E8508A" />
    </svg>
  );
}

/**
 * Animated Kurzgesagt-inspired 4-4-6 Breath Rhythm diagram used in Hero Beat 2.
 */
export function BreathCadenceDiagram({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `vanvitaBreathGrad-${uid}`;
  const areaId = `vanvitaBreathArea-${uid}`;
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      className={`rounded-2xl border border-white/15 bg-[#2A170C]/75 backdrop-blur-md p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="font-display text-[11px] uppercase tracking-[0.18em] text-[#FF9EBA]">
          4 · 4 · 6 Guided Cadence
        </span>
        <span className="tabular-nums-mono text-[11px] text-[#F2EAE5]/80">
          Nervous System Downshift
        </span>
      </div>

      <svg
        viewBox="0 0 360 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="4 second inhale, 4 second hold, and 6 second slow exhale breathing curve"
      >
        <defs>
          <linearGradient id={gradId} x1="16" y1="0" x2="344" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9EBA" />
            <stop offset="50%" stopColor="#E8508A" />
            <stop offset="100%" stopColor="#6BB3A8" />
          </linearGradient>
          <linearGradient id={areaId} x1="180" y1="16" x2="180" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2A170C" stopOpacity="0" />
          </linearGradient>
        </defs>

        <line
          x1="12"
          y1="62"
          x2="348"
          y2="62"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <path
          d="M16 60 C 52 60, 72 18, 114 18 L 198 18 C 242 18, 274 60, 344 60 V 64 H 16 Z"
          fill={`url(#${areaId})`}
        />
        <path
          d="M16 60 C 52 60, 72 18, 114 18 L 198 18 C 242 18, 274 60, 344 60"
          stroke={`url(#${gradId})`}
          strokeWidth="3"
          strokeLinecap="round"
        />

        <circle cx="16" cy="60" r="4.5" fill="#2A170C" stroke="#FF9EBA" strokeWidth="2.2" />
        <circle cx="114" cy="18" r="4.5" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="2.2" />
        <circle cx="198" cy="18" r="4.5" fill="#FAF6F3" stroke="#E8508A" strokeWidth="2.2" />
        <circle cx="344" cy="60" r="4.5" fill="#FAF6F3" stroke="#6BB3A8" strokeWidth="2.2" />

        {!prefersReducedMotion && (
          <motion.circle
            cx="156"
            cy="18"
            r="6"
            fill="#FF9EBA"
            style={{ originX: '156px', originY: '18px' }}
            animate={{ opacity: [0.65, 0.15, 0.65], scale: [0.85, 1.45, 0.85] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        <text x="48" y="76" fill="rgba(250,246,243,0.9)" fontSize="10" fontWeight="600" fontFamily="sans-serif">
          Inhale 4s
        </text>
        <text x="136" y="34" fill="#FF9EBA" fontSize="10" fontWeight="600" fontFamily="sans-serif">
          Hold 4s
        </text>
        <text x="252" y="76" fill="#9EE0D5" fontSize="10" fontWeight="600" fontFamily="sans-serif">
          Exhale 6s
        </text>
      </svg>
    </div>
  );
}

/**
 * Polished Time-Zone & Retreat Bridge diagram used in Hero Beat 4.
 */
export function TimeZoneBridgeDiagram({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bridgeId = `tzBridge-${uid}`;

  return (
    <div
      className={`rounded-2xl border border-white/15 bg-[#2A170C]/75 backdrop-blur-md p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-display text-[11px] uppercase tracking-[0.18em] text-[#FF9EBA]">
          Live Across Time Zones
        </span>
        <span className="tabular-nums-mono text-[11px] text-[#F2EAE5]/80">
          Online + Retreats
        </span>
      </div>

      <svg
        viewBox="0 0 360 78"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Live online classes spanning USA, Europe, and licensed retreats in India"
      >
        <defs>
          <linearGradient id={bridgeId} x1="34" y1="44" x2="326" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9EBA" />
            <stop offset="50%" stopColor="#FAF6F3" />
            <stop offset="100%" stopColor="#6BB3A8" />
          </linearGradient>
        </defs>

        <ellipse cx="180" cy="52" rx="154" ry="12" fill="rgba(255,158,186,0.06)" />
        <path
          d="M34 45 Q 108 10, 180 39 T 326 39"
          stroke={`url(#${bridgeId})`}
          strokeWidth="2.4"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />

        <circle cx="34" cy="45" r="9" fill="#FF9EBA" fillOpacity="0.18" />
        <circle cx="34" cy="45" r="5" fill="#752D43" stroke="#FF9EBA" strokeWidth="2" />

        <circle cx="180" cy="39" r="9" fill="#FAF6F3" fillOpacity="0.16" />
        <circle cx="180" cy="39" r="5" fill="#752D43" stroke="#FAF6F3" strokeWidth="2" />

        <circle cx="326" cy="39" r="9" fill="#6BB3A8" fillOpacity="0.22" />
        <circle cx="326" cy="39" r="5" fill="#E8508A" stroke="#FAF6F3" strokeWidth="2" />

        <text x="12" y="67" fill="#FAF6F3" fontSize="10" fontWeight="500" fontFamily="sans-serif">
          USA · EST/PST
        </text>
        <text x="138" y="67" fill="#FAF6F3" fontSize="10" fontWeight="500" fontFamily="sans-serif">
          Europe · GMT/CET
        </text>
        <text x="278" y="67" fill="#9EE0D5" fontSize="10" fontWeight="500" fontFamily="sans-serif">
          India Retreats
        </text>
      </svg>
    </div>
  );
}

const PILLARS = [
  {
    Icon: SvgBalancePose,
    lead: '13 authentic styles',
    rest: 'tailored by goal',
  },
  {
    Icon: SvgCircadianSchedule,
    lead: '24+ live classes',
    rest: 'for EU & USA hours',
  },
  {
    Icon: SvgLotusMeditation,
    lead: 'Dedicated masters',
    rest: 'in yoga & breath',
  },
  {
    Icon: SvgBreathWave,
    lead: '7, 21 & 30-day',
    rest: 'guided pathways',
  },
  {
    Icon: SvgLotusLeaves,
    lead: 'HerWAY & Retreats',
    rest: 'for life transitions',
  },
];

/** Editorial 5-column visual pillar strip inspired by clean wellness typography */
export function WellbeingSvgPillarsStrip() {
  return (
    <div className="bg-[#FAF6F3] border-y border-[#D8CEC4] py-12 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <p className="text-center font-serif text-[25px] sm:text-[32px] font-normal text-[#752D43] tracking-[-0.015em] mb-8 sm:mb-9">
          A calmer daily rhythm,{' '}
          <span className="font-cursive text-[36px] sm:text-[46px] text-[#3B2314] font-normal leading-none">
            clearly guided.
          </span>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6">
          {PILLARS.map(({ Icon, lead, rest }, idx) => (
            <div
              key={lead}
              className={`flex flex-col items-center text-center gap-3 px-2 ${
                idx === PILLARS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 shadow-xs flex items-center justify-center text-[#752D43]">
                <Icon className="w-12 h-12" />
              </div>
              <p className="text-[13.5px] leading-snug text-[#3B2314]">
                <span className="font-semibold text-[#752D43] block">{lead}</span>
                <span className="text-[#6E5343]">{rest}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
