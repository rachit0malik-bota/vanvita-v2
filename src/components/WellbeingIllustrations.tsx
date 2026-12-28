'use client';

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SvgProps {
  className?: string;
}

/**
 * Polished Kurzgesagt-inspired Tree Pose (Vrikshasana) geometric vector figure
 * with layered aura halo, grounded mat, and shoulder/hip/knee joint articulation nodes.
 */
export function SvgBalancePose({ className = 'w-11 h-11' }: SvgProps) {
  const uid = useId().replace(/:/g, '');
  const auraId = `balAura-${uid}`;
  const bodyId = `balBody-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#752D43" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bodyId} x1="20" y1="10" x2="44" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E3B55" />
          <stop offset="100%" stopColor="#5A1E31" />
        </linearGradient>
      </defs>

      {/* Soft orbital halo & grounding mat */}
      <circle cx="32" cy="27" r="22" fill={`url(#${auraId})`} />
      <rect x="13" y="53" width="38" height="4.5" rx="2.25" fill="#752D43" fillOpacity="0.22" />
      <rect x="18" y="53.75" width="28" height="3" rx="1.5" fill="#E8508A" />

      {/* Standing & bent legs with rounded joint geometry */}
      <path
        d="M32 34V53.5"
        stroke={`url(#${bodyId})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M32 34.5L43 40.5L32.5 44"
        stroke="#752D43"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Raised overhead arms reaching into calm arch */}
      <path
        d="M32 23.5L21.5 14.5L29 8.5M32 23.5L42.5 14.5L35 8.5"
        stroke="#8E3B55"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Torso capsule & head */}
      <rect x="27.2" y="20" width="9.6" height="16.5" rx="4.8" fill={`url(#${bodyId})`} />
      <circle cx="32" cy="13.5" r="4.6" fill="#51372E" />
      <circle cx="32" cy="8.4" r="2" fill="#51372E" />

      {/* Glowing joint articulation rings */}
      <circle cx="32" cy="22.5" r="2.2" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.4" />
      <circle cx="32" cy="34.5" r="2.2" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.4" />
      <circle cx="43" cy="40.5" r="1.9" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Polished Kurzgesagt-inspired Seated Lotus (Padmasana) meditator
 * with concentric crown aura rings, spine breath line, and mudra hand nodes.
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
        <radialGradient id={haloId} cx="50%" cy="34%" r="48%">
          <stop offset="0%" stopColor="#FF9EBA" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#E8508A" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#752D43" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={robeId} x1="20" y1="24" x2="44" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E3B55" />
          <stop offset="100%" stopColor="#5A1E31" />
        </linearGradient>
      </defs>

      {/* Concentric atmospheric meditation rings */}
      <circle cx="32" cy="24" r="21" fill={`url(#${haloId})`} />
      <circle cx="32" cy="21" r="14" stroke="#FF9EBA" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Grounded cushion */}
      <ellipse cx="32" cy="52" rx="20" ry="4" fill="#752D43" fillOpacity="0.2" />

      {/* Crossed lotus legs capsule */}
      <path
        d="M14.5 47.5C18.5 41.5 25.5 40 32 40C38.5 40 45.5 41.5 49.5 47.5C46 51.5 39 52.5 32 52.5C25 52.5 18 51.5 14.5 47.5Z"
        fill="#5A1E31"
      />
      <path
        d="M20 46.5C24.5 44.5 28.5 46 32 47.5C35.5 46 39.5 44.5 44 46.5"
        stroke="#FF9EBA"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Rounded shoulders & torso */}
      <path
        d="M21 41C21.5 30.5 25.5 25.5 32 25.5C38.5 25.5 42.5 30.5 43 41H21Z"
        fill={`url(#${robeId})`}
      />

      {/* Arms resting gently toward knees */}
      <path
        d="M23.5 29.5L17.5 41.5L22 45.5M40.5 29.5L46.5 41.5L42 45.5"
        stroke="#752D43"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Serene head + gentle crown accent */}
      <circle cx="32" cy="18.5" r="5.2" fill="#51372E" />
      <circle cx="32" cy="12.6" r="2.1" fill="#51372E" />

      {/* Central alignment breath channel & wrist mudra nodes */}
      <line x1="32" y1="27.5" x2="32" y2="39.5" stroke="#FF9EBA" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="32.5" r="2.3" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.4" />
      <circle cx="22" cy="45.5" r="1.9" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="1.3" />
      <circle cx="42" cy="45.5" r="1.9" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Polished Kurzgesagt-inspired Sun-to-Moon Circadian Rhythm emblem
 * showing Europe & USA live session timing arcs.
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

      {/* Atmospheric horizon disk */}
      <circle cx="32" cy="32" r="24" fill="#752D43" fillOpacity="0.08" />

      {/* Warm dawn sun with soft halo */}
      <circle cx="22" cy="24" r="11" fill="#FF9EBA" fillOpacity="0.28" />
      <circle cx="22" cy="24" r="6.8" fill={`url(#${sunId})`} />

      {/* Dusk crescent moon */}
      <circle cx="44" cy="27" r="7.5" fill="#3B2314" fillOpacity="0.1" />
      <path
        d="M45 20.5C40.6 20.5 37 24.1 37 28.5C37 32.9 40.6 36.5 45 36.5C47.4 36.5 49.5 35.4 51 33.8C47.5 34.1 44.3 31.3 44.3 27.6C44.3 24.7 45.9 22.1 48.2 21.1C47.2 20.7 46.1 20.5 45 20.5Z"
        fill="#51372E"
      />

      {/* Orbital time bridge & live zone beacons */}
      <path
        d="M11 45C19 36 45 36 53 45"
        stroke={`url(#${arcId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <line x1="10" y1="50" x2="54" y2="50" stroke="#752D43" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 4" />
      <circle cx="17" cy="41.5" r="2.6" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.6" />
      <circle cx="32" cy="38.2" r="2.9" fill="#FAF6F3" stroke="#752D43" strokeWidth="1.8" />
      <circle cx="47" cy="41.5" r="2.6" fill="#FAF6F3" stroke="#3B2314" strokeWidth="1.6" />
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

      {/* Filled respiratory wave */}
      <path
        d="M8 38C15 20 22 20 29 33C36 46 43 44 50 26C52 21 54.5 19 56 19V50H8V38Z"
        fill={`url(#${fillId})`}
      />
      <path
        d="M8 38C15 20 22 20 29 33C36 46 43 44 50 26C52 21 54.5 19 56 19"
        stroke={`url(#${strokeId})`}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M8 46.5C16 37 24 38 31 44C38 50 46 49 56 38"
        stroke="#FF9EBA"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Inhale Peak & Exhale Valley Articulation Nodes */}
      <circle cx="19" cy="24" r="3" fill="#FAF6F3" stroke="#E8508A" strokeWidth="1.8" />
      <circle cx="40" cy="42.5" r="3" fill="#FAF6F3" stroke="#752D43" strokeWidth="1.8" />
      <circle cx="54" cy="20" r="2.2" fill="#E8508A" />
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

      {/* Outer petals */}
      <path
        d="M32 43.5C22 39.5 14 33.5 11.5 22.5C20.5 23.5 27.5 29.5 32 43.5Z"
        fill="#FF9EBA"
        fillOpacity="0.72"
        stroke="#752D43"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 43.5C42 39.5 50 33.5 52.5 22.5C43.5 23.5 36.5 29.5 32 43.5Z"
        fill="#FF9EBA"
        fillOpacity="0.72"
        stroke="#752D43"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Mid-layer petals */}
      <path
        d="M32 44C25 36 20.5 27.5 22.5 16.5C28 21.5 31 29.5 32 44Z"
        fill="#D48A9E"
        fillOpacity="0.65"
      />
      <path
        d="M32 44C39 36 43.5 27.5 41.5 16.5C36 21.5 33 29.5 32 44Z"
        fill="#D48A9E"
        fillOpacity="0.65"
      />

      {/* Center hero petal + stamen beacon */}
      <path
        d="M32 12C37.5 21.5 39.5 31.5 32 44C24.5 31.5 26.5 21.5 32 12Z"
        fill={`url(#${centerId})`}
      />
      <circle cx="32" cy="27" r="2.2" fill="#FAF6F3" />

      {/* Grounded horizon wave */}
      <path
        d="M15 49.5C22.5 46.8 41.5 46.8 49 49.5"
        stroke="#752D43"
        strokeWidth="2.4"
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

        {/* Phase Articulation Nodes */}
        <circle cx="16" cy="60" r="4.5" fill="#2A170C" stroke="#FF9EBA" strokeWidth="2.2" />
        <circle cx="114" cy="18" r="4.5" fill="#FAF6F3" stroke="#FF9EBA" strokeWidth="2.2" />
        <circle cx="198" cy="18" r="4.5" fill="#FAF6F3" stroke="#E8508A" strokeWidth="2.2" />
        <circle cx="344" cy="60" r="4.5" fill="#FAF6F3" stroke="#6BB3A8" strokeWidth="2.2" />

        {/* Subtle Breathing Pulse Beacon */}
        {!prefersReducedMotion && (
          <motion.circle
            cx="156"
            cy="18"
            r="6"
            fill="#FF9EBA"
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

        {/* Beacon Rings */}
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
