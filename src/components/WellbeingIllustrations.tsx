'use client';

import React from 'react';

interface SvgProps {
  className?: string;
}

/** Minimal botanical/standing balance posture silhouette */
export function SvgBalancePose({ className = 'w-11 h-11' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="11" r="4.5" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M32 17.5V35M32 23L20 15M32 23L44 15M32 35L28 53M32 35L42 40L32 43"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 56C24 54.5 40 54.5 45 56"
        stroke="#E8508A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Seated lotus meditator with gentle crown rays */
export function SvgLotusMeditation({ className = 'w-11 h-11' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 6V10M21 9.5L23.5 13M43 9.5L40.5 13M14 17L18 19M50 17L46 19"
        stroke="#E8508A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="20" r="4.5" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M23 39C24.5 31 28 27 32 27C36 27 39.5 31 41 39"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M14 48C18.5 42 25.5 40 32 40C38.5 40 45.5 42 50 48C44 51.5 38 52.5 32 52.5C26 52.5 20 51.5 14 48Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M22 44.5L32 47.5L42 44.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sun and crescent moon rhythm for Europe & USA live windows */
export function SvgCircadianSchedule({ className = 'w-11 h-11' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="23" cy="25" r="7.5" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M23 12V14.5M23 35.5V38M10 25H12.5M33.5 25H36M14 16L16 18M30 32L32 34M32 16L30 18M16 32L14 34"
        stroke="#E8508A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M46 29C42.2 29 39.2 32 39.2 35.8C39.2 39.6 42.2 42.6 46 42.6C48 42.6 49.8 41.7 51 40.3C48 40.5 45.2 38 45.2 34.8C45.2 32.3 46.6 30.1 48.6 29.3C47.8 29.1 46.9 29 46 29Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M11 49H53"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
    </svg>
  );
}

/** Breath wave curve symbolising guided pranayama */
export function SvgBreathWave({ className = 'w-11 h-11' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M9 36C16 20 23 20 29 32C35 44 42 44 48 28C51 20 53.5 18 56 18"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M9 45C17 34 24 34 31 41C38 48 45 48 54 36"
        stroke="#E8508A"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="20" cy="24" r="2.5" fill="currentColor" />
      <circle cx="38" cy="40" r="2.5" fill="#E8508A" />
    </svg>
  );
}

/** Lotus petals / organic leaf sanctuary motif (HerWAY & Retreats) */
export function SvgLotusLeaves({ className = 'w-11 h-11' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 13C37 22 39 30 32 41C25 30 27 22 32 13Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M32 41C24 36 16 32 13 22C21 23 27 28 32 41Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 41C40 36 48 32 51 22C43 23 37 28 32 41Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M17 48C23 45.5 41 45.5 47 48"
        stroke="#E8508A"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Visual 4-4-6 Breath Rhythm diagram used in Hero Beat 2 */
export function BreathCadenceDiagram({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-white/15 bg-[#2A170C]/65 backdrop-blur-md p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="font-display text-[11px] uppercase tracking-[0.18em] text-[#FF9EBA]">
          4 · 4 · 6 Guided Cadence
        </span>
        <span className="tabular-nums-mono text-[11px] text-[#F2EAE5]/75">
          Nervous System Downshift
        </span>
      </div>

      <svg
        viewBox="0 0 360 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="4 second inhale, 4 second hold, and 6 second slow exhale breathing curve"
      >
        <defs>
          <linearGradient id="vanvitaBreathGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9EBA" />
            <stop offset="50%" stopColor="#E8508A" />
            <stop offset="100%" stopColor="#F2EAE5" />
          </linearGradient>
        </defs>
        <line x1="12" y1="60" x2="348" y2="60" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="3 4" />
        <path
          d="M16 58 C 52 58, 72 18, 114 18 L 198 18 C 242 18, 274 58, 344 58"
          stroke="url(#vanvitaBreathGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="58" r="3.5" fill="#FF9EBA" />
        <circle cx="114" cy="18" r="3.5" fill="#FF9EBA" />
        <circle cx="198" cy="18" r="3.5" fill="#E8508A" />
        <circle cx="344" cy="58" r="3.5" fill="#F2EAE5" />
        <text x="58" y="54" fill="rgba(250,246,243,0.88)" fontSize="10" fontFamily="sans-serif">
          Inhale 4s
        </text>
        <text x="136" y="34" fill="#FF9EBA" fontSize="10" fontFamily="sans-serif">
          Hold 4s
        </text>
        <text x="234" y="54" fill="rgba(250,246,243,0.88)" fontSize="10" fontFamily="sans-serif">
          Exhale 6s
        </text>
      </svg>
    </div>
  );
}

/** Visual Time-Zone & Retreat Bridge SVG diagram used in Hero Beat 4 */
export function TimeZoneBridgeDiagram({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-white/15 bg-[#2A170C]/65 backdrop-blur-md p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-display text-[11px] uppercase tracking-[0.18em] text-[#FF9EBA]">
          Live Across Time Zones
        </span>
        <span className="tabular-nums-mono text-[11px] text-[#F2EAE5]/75">
          Online + Retreats
        </span>
      </div>

      <svg
        viewBox="0 0 360 70"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Live online classes spanning USA, Europe, and licensed retreats in India"
      >
        <path
          d="M34 44 Q 108 10, 180 40 T 326 38"
          stroke="#FF9EBA"
          strokeWidth="1.8"
          strokeDasharray="4 4"
        />
        <circle cx="34" cy="44" r="5" fill="#752D43" stroke="#FF9EBA" strokeWidth="1.8" />
        <circle cx="180" cy="40" r="5" fill="#752D43" stroke="#FF9EBA" strokeWidth="1.8" />
        <circle cx="326" cy="38" r="5" fill="#E8508A" stroke="#FAF6F3" strokeWidth="1.8" />
        <text x="16" y="62" fill="#FAF6F3" fontSize="10" fontFamily="sans-serif">
          USA · EST/PST
        </text>
        <text x="142" y="62" fill="#FAF6F3" fontSize="10" fontFamily="sans-serif">
          Europe · GMT/CET
        </text>
        <text x="278" y="62" fill="#FF9EBA" fontSize="10" fontFamily="sans-serif">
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
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-center font-serif text-[26px] sm:text-[32px] font-normal text-[#752D43] tracking-[-0.015em] mb-9">
          A calmer daily rhythm,{' '}
          <span className="font-cursive text-[38px] sm:text-[46px] text-[#3B2314] font-normal leading-none">
            clearly guided.
          </span>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-6">
          {PILLARS.map(({ Icon, lead, rest }, idx) => (
            <div
              key={lead}
              className={`flex flex-col items-center text-center gap-3 px-2 ${
                idx === PILLARS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 flex items-center justify-center text-[#752D43]">
                <Icon className="w-10 h-10" />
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
