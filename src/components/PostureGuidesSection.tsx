'use client';

import React, { useId, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';

export type PostureProblemId =
  | 'neck-desk'
  | 'lower-back'
  | 'stress-anxiety'
  | 'sleep-rest'
  | 'postpartum-care';

interface PostureGuideSpec {
  id: PostureProblemId;
  tabLabel: string;
  problemTitle: string;
  postureName: string;
  sanskritName: string;
  durationCue: string;
  breathCue: string;
  focusTag: string;
  recommendedTeacherId: string;
  recommendedTeacherName: string;
  whyItHelps: string;
  steps: string[];
  adaptationNote: string;
  callouts: Array<{
    num: string;
    title: string;
    detail: string;
  }>;
}

const POSTURE_GUIDES: PostureGuideSpec[] = [
  {
    id: 'neck-desk',
    tabLabel: 'Neck & Desk',
    problemTitle: 'Neck, Shoulders & Desk Stiffness',
    postureName: 'Cat–Cow Spinal Mobilisation',
    sanskritName: 'Marjaryasana – Bitilasana',
    durationCue: '6–8 slow cycles · 3 min',
    breathCue: 'Inhale soften chest · Exhale round upper back',
    focusTag: 'Cervical Spine & Shoulder Blades',
    recommendedTeacherId: 'ityka',
    recommendedTeacherName: 'Ityka',
    whyItHelps:
      'Gently lubricates thoracic & cervical vertebrae locked by hours of laptop posture while teaching the shoulder blades to glide without shrugging toward the ears.',
    steps: [
      'Stack wrists directly beneath shoulders and knees beneath hips on a supportive mat (or hands on a desk edge for an office variation).',
      'Inhale smoothly for 4 counts: broaden the collarbones, let the belly soften slightly, and keep the back of the neck long rather than crunching upward.',
      'Exhale slowly for 6 counts: press evenly through the palms, dome the space between the shoulder blades toward the ceiling, and let the head hang relaxed.',
    ],
    adaptationNote:
      'Sensitivity in wrists or knees? Place a folded blanket under both knees, or perform seated on a chair with hands resting on thighs.',
    callouts: [
      { num: '01', title: 'Cervical Neck', detail: 'Long & soft — never force the chin up' },
      { num: '02', title: 'Shoulder Blades', detail: 'Press palms gently to widen upper back' },
      { num: '03', title: 'Pelvis & Lumbar', detail: 'Initiate the wave softly from tailbone' },
    ],
  },
  {
    id: 'lower-back',
    tabLabel: 'Lower Back',
    problemTitle: 'Lower-Back Tightness & Long Sitting',
    postureName: 'Supported Bridge Lift',
    sanskritName: 'Setu Bandha Sarvangasana',
    durationCue: '5 slow lifts or 2-min supported hold',
    breathCue: 'Inhale float pelvis · Exhale lengthen down',
    focusTag: 'Hip Flexors, Glutes & Lumbar Ease',
    recommendedTeacherId: 'ityka',
    recommendedTeacherName: 'Ityka',
    whyItHelps:
      'Opens tight front hip flexors created by prolonged sitting while awakening steady posterior support—taking compressive load off the lower lumbar discs.',
    steps: [
      'Lie comfortably on your back with knees bent, feet hip-width apart, and ankles stacked directly beneath your knees.',
      'Inhale to ground evenly through both heels and shoulders, gently floating the hips upward without squeezing or clenching the lower back.',
      'Optional restorative variation: slide a cushion or yoga block beneath the flat sacrum bone and rest effortlessly for 6–10 calm breaths.',
    ],
    adaptationNote:
      'Keep head looking straight up throughout to protect the neck; never turn your head sideways while hips are lifted.',
    callouts: [
      { num: '01', title: 'Shoulder Anchor', detail: 'Upper back & neck stay calm on the mat' },
      { num: '02', title: 'Pelvic Lift', detail: 'Float hips gently · optional sacrum block' },
      { num: '03', title: 'Knee–Ankle 90°', detail: 'Shins vertical so knees stay pressure-free' },
    ],
  },
  {
    id: 'stress-anxiety',
    tabLabel: 'Stress & Calm',
    problemTitle: 'Stress, Anxiety & Mental Fatigue',
    postureName: 'Legs-Up-the-Wall Restoration',
    sanskritName: 'Viparita Karani',
    durationCue: '4–8 minutes · zero effort',
    breathCue: '4s nasal inhale · 6s slow exhale',
    focusTag: 'Venous Ease & Vagal Nervous-System Reset',
    recommendedTeacherId: 'kenji-takahashi',
    recommendedTeacherName: 'Kenji Takahashi',
    whyItHelps:
      'Gentle passive inversion signals baroreceptors in the chest and neck to shift out of high-alert stress mode, letting heart rate and jaw tension settle naturally.',
    steps: [
      'Sit sideways close to a clear wall, then swivel calmly onto your back so your heels rest up against the wall with a folded blanket under your pelvis.',
      'Leave 10–15 cm of space between seat and wall so your knees keep a tiny, relaxed micro-bend without pulling behind the hamstrings.',
      'Place one hand over your belly and one softly on the lower ribs; lengthen every exhale to 6 slow counts.',
    ],
    adaptationNote:
      'Too intense on tight hamstrings? Scoot slightly farther from the wall or rest lower legs over a sofa or chair seat instead.',
    callouts: [
      { num: '01', title: 'Unlocked Knees', detail: 'Tiny soft bend frees hamstring pull' },
      { num: '02', title: 'Sacrum Bolster', detail: 'Low cushion tilts pelvis toward calm' },
      { num: '03', title: 'Diaphragm Wave', detail: 'Belly rises on inhale · softens on exhale' },
    ],
  },
  {
    id: 'sleep-rest',
    tabLabel: 'Better Sleep',
    problemTitle: 'Broken Sleep & Evening Restlessness',
    postureName: 'Bolster-Supported Child’s Pose',
    sanskritName: 'Salamba Balasana',
    durationCue: '3–5 minutes before bed',
    breathCue: 'Breathe softly into back ribs',
    focusTag: 'Posterior Rib Expansion & Quiet Mind',
    recommendedTeacherId: 'kenji-takahashi',
    recommendedTeacherName: 'Kenji Takahashi',
    whyItHelps:
      'Grounded pressure on the forehead quiets visual overstimulation after evening screens while widening the back ribcage to slow evening breathing rate.',
    steps: [
      'Kneel comfortably with big toes touching and knees separated slightly wider than torso width; pull a thick bolster or stacked pillows lengthwise between thighs.',
      'Hinge gently forward from the hip creases so torso, chest, and cheek or forehead rest completely supported by the bolster.',
      'Close the eyes, soften your shoulders away from the ears, and feel the back of your ribs gently expand on each slow breath.',
    ],
    adaptationNote:
      'Tight ankles or knees? Tuck a rolled towel behind knees or place a blanket beneath ankles and hips.',
    callouts: [
      { num: '01', title: 'Forehead Rest', detail: 'Supported brow quiets mental chatter' },
      { num: '02', title: 'Back Ribs Widen', detail: '3D breath expands into upper back' },
      { num: '03', title: 'Hip Crease Soft', detail: 'Weight settles calmly toward heels' },
    ],
  },
  {
    id: 'postpartum-care',
    tabLabel: 'Postpartum',
    problemTitle: 'Postpartum & Pelvic Gentleness (HerWAY)',
    postureName: 'Reclined Supported Cobbler',
    sanskritName: 'Supta Baddha Konasana',
    durationCue: '5–10 min unhurried rest',
    breathCue: '360° rib & pelvic-floor release',
    focusTag: 'Post-Birth Breathing & Chest Comfort',
    recommendedTeacherId: 'clara-lindqvist',
    recommendedTeacherName: 'Clara Lindqvist',
    whyItHelps:
      'Counters feeding and carrying round-shouldered fatigue with an elevated open heart, zero abdominal strain, and gentle prop-supported hip relaxation.',
    steps: [
      'Angle a bolster behind your back using two folded blankets or cushions so your chest sits comfortably higher than your hips (no flat straining).',
      'Bring the soles of the feet loosely together and slide cushions or blocks right beneath each outer thigh so inner hips do zero work holding the legs.',
      'Let arms rest wide at your sides, palms up; feel gentle 360° breath expansion around the lower ribs.',
    ],
    adaptationNote:
      'Always practice as gentle supportive wellbeing alongside your healthcare provider; keep feet slightly further forward for lower-back comfort.',
    callouts: [
      { num: '01', title: 'Angled Bolster', detail: 'Elevates heart & softens feeding posture' },
      { num: '02', title: '360° Breath', detail: 'Soft lateral rib motion, zero belly strain' },
      { num: '03', title: 'Supported Knees', detail: 'Props catch outer thighs completely' },
    ],
  },
];

/** Reusable Kurzgesagt-style glowing joint ring with optional step badge */
function JointRing({
  cx,
  cy,
  num,
  showLabel,
  animated = true,
  accent = '#FF9EBA',
}: {
  cx: number;
  cy: number;
  num?: string;
  showLabel?: boolean;
  animated?: boolean;
  accent?: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={animated ? 12 : 10} fill={accent} fillOpacity="0.22">
        {animated && (
          <animate attributeName="r" values="9;14;9" dur="3.4s" repeatCount="indefinite" />
        )}
      </circle>
      <circle cx={cx} cy={cy} r="5.5" fill="#FAF6F3" stroke={accent} strokeWidth="2.4" />
      <circle cx={cx} cy={cy} r="2.1" fill="#752D43" />
      {num && showLabel && (
        <g transform={`translate(${cx + 9}, ${cy - 17})`}>
          <circle cx="9" cy="9" r="9.5" fill="#752D43" stroke="#FF9EBA" strokeWidth="1.5" />
          <text
            x="9"
            y="12.5"
            textAnchor="middle"
            fill="#FAF6F3"
            fontSize="9"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            {num}
          </text>
        </g>
      )}
    </g>
  );
}

/** Clean Kurzgesagt leader callout badge inside the SVG stage */
function CalloutPill({
  x1,
  y1,
  bx,
  by,
  num,
  title,
  align = 'start',
}: {
  x1: number;
  y1: number;
  bx: number;
  by: number;
  num: string;
  title: string;
  align?: 'start' | 'end';
}) {
  const pillWidth = Math.max(106, title.length * 6.5 + 34);
  const rectX = align === 'start' ? bx : bx - pillWidth;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={bx}
        y2={by}
        stroke="#FF9EBA"
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <rect
        x={rectX}
        y={by - 14}
        width={pillWidth}
        height="24"
        rx="12"
        fill="#2A170C"
        fillOpacity="0.92"
        stroke="rgba(255,158,186,0.45)"
        strokeWidth="1.2"
      />
      <circle
        cx={rectX + 13}
        cy={by - 2}
        r="7.5"
        fill="#752D43"
      />
      <text
        x={rectX + 13}
        y={by + 1.2}
        textAnchor="middle"
        fill="#FAF6F3"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        {num}
      </text>
      <text
        x={rectX + 26}
        y={by + 1.5}
        fill="#FAF6F3"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="sans-serif"
      >
        {title}
      </text>
    </g>
  );
}

/** Interactive Kurzgesagt-style Animated SVG Figure Renderer per Problem */
function KurzgesagtPostureScene({
  guideId,
  playing,
  showLabels,
}: {
  guideId: PostureProblemId;
  playing: boolean;
  showLabels: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const bgId = `kzBg-${uid}`;
  const auraId = `kzAura-${uid}`;
  const matId = `kzMat-${uid}`;
  const bodyId = `kzBody-${uid}`;
  const activeAnim = playing;

  return (
    <svg
      viewBox="0 0 560 310"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`Animated posture guide illustration for ${guideId}`}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#462519" />
          <stop offset="100%" stopColor="#231209" />
        </radialGradient>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E8508A" stopOpacity="0.28" />
          <stop offset="70%" stopColor="#752D43" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#2A170C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={matId} x1="90" y1="260" x2="470" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5A1E31" />
          <stop offset="50%" stopColor="#752D43" />
          <stop offset="100%" stopColor="#5A1E31" />
        </linearGradient>
        <linearGradient id={bodyId} x1="160" y1="100" x2="400" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9EBA" />
          <stop offset="100%" stopColor="#DC7188" />
        </linearGradient>
      </defs>

      {/* Atmospheric backdrop & cosmic geometric rings */}
      <rect width="560" height="310" rx="24" fill={`url(#${bgId})`} />
      <circle cx="280" cy="155" r="138" fill={`url(#${auraId})`} />
      <circle
        cx="280"
        cy="155"
        r="116"
        stroke="rgba(255,158,186,0.14)"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />
      <circle cx="280" cy="155" r="82" stroke="rgba(107,179,168,0.16)" strokeWidth="1" />

      {/* Grounded horizon floor + yoga mat */}
      <line x1="44" y1="268" x2="516" y2="268" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <rect x="92" y="258" width="376" height="10" rx="5" fill={`url(#${matId})`} />
      <rect x="116" y="258" width="328" height="3" rx="1.5" fill="#FF9EBA" fillOpacity="0.45" />

      {/* 1. NECK & DESK: CAT-COW SPINAL MOBILISATION */}
      {guideId === 'neck-desk' && (
        <g>
          {/* Stationary lower leg shins + knee & hand base */}
          <path
            d="M172 256H226L218 202"
            stroke="#8E3B55"
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Arms supporting under shoulders */}
          <path
            d="M342 152L346 254"
            stroke="#E8508A"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <rect x="336" y="248" width="24" height="9" rx="4.5" fill="#FF9EBA" />

          {/* Animated Spinal Ribcage Curve (Cow <-> Cat cycle) */}
          <motion.g
            animate={
              activeAnim
                ? { y: [0, -16, 0], rotate: [0, -1.5, 0] }
                : { y: 0, rotate: 0 }
            }
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '280px', originY: '165px' }}
          >
            {/* Torso curved capsule */}
            <path
              d="M214 176C245 196 312 190 344 150"
              stroke={`url(#${bodyId})`}
              strokeWidth="28"
              strokeLinecap="round"
            >
              {activeAnim && (
                <animate
                  attributeName="d"
                  values="M214 176C245 196 312 190 344 150;M214 164C248 118 312 118 344 148;M214 176C245 196 312 190 344 150"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
              )}
            </path>

            {/* Spine glow guideline */}
            <path
              d="M216 174C246 190 310 184 342 148"
              stroke="#FAF6F3"
              strokeOpacity="0.55"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
            >
              {activeAnim && (
                <animate
                  attributeName="d"
                  values="M216 174C246 190 310 184 342 148;M216 162C248 122 310 122 342 146;M216 174C246 190 310 184 342 148"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
              )}
            </path>

            {/* Neck & serene head nodding calmly with breath */}
            <motion.g
              animate={activeAnim ? { y: [-2, 18, -2], rotate: [-4, 14, -4] } : { y: 0, rotate: 0 }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '344px', originY: '148px' }}
            >
              <path d="M344 148L372 132" stroke="#FF9EBA" strokeWidth="11" strokeLinecap="round" />
              <circle cx="386" cy="126" r="18" fill="#FAF6F3" />
              <circle cx="380" cy="113" r="8" fill="#51372E" />
              <path
                d="M368 126C368 116 376 108 386 108C393 108 399 112 402 118C392 120 383 118 377 128Z"
                fill="#51372E"
              />
              <circle cx="395" cy="127" r="2" fill="#3B2314" />
            </motion.g>
          </motion.g>

          {/* Articulation Joint Rings */}
          <JointRing cx={344} cy={150} num="2" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={370} cy={134} num="1" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={216} cy={176} num="3" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={218} cy={248} animated={false} accent="#6BB3A8" />
          <JointRing cx={346} cy={250} animated={false} accent="#6BB3A8" />

          {showLabels && (
            <>
              <CalloutPill x1={370} y1={134} bx={412} by={74} num="01" title="Cervical Neck" align="start" />
              <CalloutPill x1={344} y1={150} bx={398} by={186} num="02" title="Shoulder Blades" align="start" />
              <CalloutPill x1={216} y1={176} bx={172} by={114} num="03" title="Pelvis & Lumbar" align="end" />
            </>
          )}
        </g>
      )}

      {/* 2. LOWER BACK: SUPPORTED BRIDGE LIFT */}
      {guideId === 'lower-back' && (
        <g>
          {/* Optional sage bolster block beneath sacrum */}
          <rect
            x="244"
            y="236"
            width="42"
            height="22"
            rx="6"
            fill="#6BB3A8"
            fillOpacity="0.32"
            stroke="#6BB3A8"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />

          {/* Grounded upper shoulders, arms & head resting peacefully */}
          <circle cx="152" cy="240" r="17" fill="#FAF6F3" />
          <circle cx="138" cy="239" r="7.5" fill="#51372E" />
          <path d="M137 227C146 222 158 224 164 232C156 234 146 238 140 247Z" fill="#51372E" />

          {/* Feet & vertical shins anchored cleanly at 90 degrees */}
          <path
            d="M366 154L394 250"
            stroke="#8E3B55"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <rect x="386" y="246" width="28" height="11" rx="5.5" fill="#FF9EBA" />

          {/* Grounded arms on mat */}
          <path d="M196 250H330" stroke="#752D43" strokeWidth="10" strokeLinecap="round" />

          {/* Animated Pelvic Bridge Lift */}
          <motion.g
            animate={activeAnim ? { y: [14, -14, 14] } : { y: 0 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Torso angled upward from grounded shoulders (190,244) to lifted pelvis */}
            <path
              d="M190 242L276 190L366 154"
              stroke={`url(#${bodyId})`}
              strokeWidth="26"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M194 240L276 190L362 156"
              stroke="#FAF6F3"
              strokeOpacity="0.5"
              strokeWidth="2.4"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <JointRing cx={276} cy={190} num="2" showLabel={showLabels} animated={activeAnim} />
          </motion.g>

          <JointRing cx={192} cy={244} num="1" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={366} cy={154} num="3" showLabel={showLabels} animated={activeAnim} accent="#6BB3A8" />
          <JointRing cx={394} cy={248} animated={false} accent="#6BB3A8" />

          {showLabels && (
            <>
              <CalloutPill x1={192} y1={244} bx={172} by={138} num="01" title="Shoulder Anchor" align="end" />
              <CalloutPill x1={276} y1={186} bx={216} by={84} num="02" title="Pelvic Lift" align="end" />
              <CalloutPill x1={366} y1={154} bx={406} by={108} num="03" title="Knee–Ankle 90°" align="start" />
            </>
          )}
        </g>
      )}

      {/* 3. STRESS & ANXIETY: LEGS-UP-THE-WALL (VIPARITA KARANI) */}
      {guideId === 'stress-anxiety' && (
        <g>
          {/* Quiet Vertical Wall Architectural Panel */}
          <rect x="372" y="42" width="16" height="226" rx="6" fill="rgba(255,255,255,0.12)" />
          <line x1="372" y1="44" x2="372" y2="266" stroke="#FF9EBA" strokeOpacity="0.4" strokeWidth="1.8" />

          {/* Calm Teal Bolster Cushion beneath Sacrum */}
          <rect
            x="292"
            y="234"
            width="64"
            height="24"
            rx="12"
            fill="#6BB3A8"
            fillOpacity="0.42"
            stroke="#9EE0D5"
            strokeWidth="1.6"
          />

          {/* Horizontal Torso & Rested Head */}
          <circle cx="164" cy="239" r="17" fill="#FAF6F3" />
          <circle cx="149" cy="240" r="7.5" fill="#51372E" />
          <path d="M148 226C158 221 170 223 176 232C167 234 157 238 151 247Z" fill="#51372E" />

          <path
            d="M192 240C234 240 286 230 332 224"
            stroke={`url(#${bodyId})`}
            strokeWidth="26"
            strokeLinecap="round"
          />

          {/* Animated Diaphragmatic Calm Wave Ring over Torso */}
          <motion.ellipse
            cx="248"
            cy="228"
            rx="28"
            ry="14"
            fill="#6BB3A8"
            style={{ originX: '248px', originY: '228px' }}
            animate={
              activeAnim
                ? { scale: [0.88, 1.28, 0.88], opacity: [0.16, 0.36, 0.16] }
                : { scale: 1, opacity: 0.2 }
            }
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Subtle Upward Resting Legs against Wall with Soft Knee Micro-Bend */}
          <motion.g
            animate={activeAnim ? { rotate: [0, -1.2, 0] } : { rotate: 0 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '334px', originY: '222px' }}
          >
            <path
              d="M334 222L348 148L362 78"
              stroke="#E8508A"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="348" y="68" width="24" height="11" rx="5.5" fill="#FF9EBA" />
          </motion.g>

          {/* Articulated Joints */}
          <JointRing cx={348} cy={148} num="1" showLabel={showLabels} animated={activeAnim} accent="#6BB3A8" />
          <JointRing cx={332} cy={224} num="2" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={248} cy={234} num="3" showLabel={showLabels} animated={activeAnim} accent="#9EE0D5" />

          {showLabels && (
            <>
              <CalloutPill x1={348} y1={148} bx={296} by={84} num="01" title="Unlocked Knees" align="end" />
              <CalloutPill x1={332} y1={224} bx={402} by={192} num="02" title="Sacrum Bolster" align="start" />
              <CalloutPill x1={248} y1={234} bx={208} by={138} num="03" title="Diaphragm Wave" align="end" />
            </>
          )}
        </g>
      )}

      {/* 4. BROKEN SLEEP: SUPPORTED CHILD'S POSE (SALAMBA BALASANA) */}
      {guideId === 'sleep-rest' && (
        <g>
          {/* Long Teal Bolster beneath Chest & Forehead */}
          <rect
            x="236"
            y="222"
            width="138"
            height="34"
            rx="17"
            fill="#6BB3A8"
            fillOpacity="0.42"
            stroke="#9EE0D5"
            strokeWidth="1.6"
          />

          {/* Folded Thighs & Shins tucked softly toward heels */}
          <path
            d="M170 250H236L194 202"
            stroke="#8E3B55"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Gentle Back Ribs Breathing Expansion */}
          <motion.g
            animate={activeAnim ? { scaleY: [1, 1.07, 1], y: [0, -3, 0] } : { scaleY: 1, y: 0 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '250px', originY: '215px' }}
          >
            <path
              d="M196 204C228 174 282 176 322 198"
              stroke={`url(#${bodyId})`}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M210 198C240 176 280 178 312 196"
              stroke="#FAF6F3"
              strokeOpacity="0.55"
              strokeWidth="2.4"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <JointRing cx={260} cy={184} num="2" showLabel={showLabels} animated={activeAnim} accent="#9EE0D5" />
          </motion.g>

          {/* Soft Forehead & Relaxed Wrapped Arms over Bolster */}
          <circle cx="348" cy="208" r="16" fill="#FAF6F3" />
          <path d="M332 206C334 196 344 190 355 193C362 196 364 203 364 210C352 208 342 206 332 206Z" fill="#51372E" />
          <path
            d="M316 204L378 228H402"
            stroke="#E8508A"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <JointRing cx={354} cy={218} num="1" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={196} cy={204} num="3" showLabel={showLabels} animated={activeAnim} />

          {showLabels && (
            <>
              <CalloutPill x1={354} y1={218} bx={396} by={144} num="01" title="Forehead Rest" align="start" />
              <CalloutPill x1={260} y1={184} bx={256} by={98} num="02" title="Back Ribs Widen" align="end" />
              <CalloutPill x1={196} y1={204} bx={166} by={150} num="03" title="Hip Crease Soft" align="end" />
            </>
          )}
        </g>
      )}

      {/* 5. POSTPARTUM (HERWAY): RECLINED SUPPORTED COBBLER */}
      {guideId === 'postpartum-care' && (
        <g>
          {/* Supportive Angled Bolster Ramp */}
          <path
            d="M150 256L266 196L282 222L222 256H150Z"
            fill="#6BB3A8"
            fillOpacity="0.4"
            stroke="#9EE0D5"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Knee Support Cushion Block */}
          <rect
            x="336"
            y="228"
            width="46"
            height="28"
            rx="8"
            fill="#6BB3A8"
            fillOpacity="0.45"
            stroke="#9EE0D5"
            strokeWidth="1.6"
          />

          {/* Reclined Head & Open Chest over Angled Bolster */}
          <circle cx="174" cy="176" r="17" fill="#FAF6F3" />
          <circle cx="158" cy="174" r="7.5" fill="#51372E" />
          <path d="M159 162C169 157 181 160 187 169C177 171 167 175 161 183Z" fill="#51372E" />

          <path
            d="M196 190C226 206 254 224 294 238"
            stroke={`url(#${bodyId})`}
            strokeWidth="27"
            strokeLinecap="round"
          />

          {/* Animated 360 Diaphragm Breath Ring */}
          <motion.circle
            cx="238"
            cy="212"
            r="20"
            fill="#FF9EBA"
            style={{ originX: '238px', originY: '212px' }}
            animate={
              activeAnim
                ? { scale: [0.82, 1.25, 0.82], opacity: [0.16, 0.34, 0.16] }
                : { scale: 1, opacity: 0.2 }
            }
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Relaxed Supported Legs into Diamond/Cobbler Shape */}
          <path
            d="M294 240L358 222L404 248"
            stroke="#E8508A"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="398" y="242" width="22" height="12" rx="6" fill="#FF9EBA" />

          <JointRing cx={210} cy={196} num="1" showLabel={showLabels} animated={activeAnim} />
          <JointRing cx={246} cy={216} num="2" showLabel={showLabels} animated={activeAnim} accent="#9EE0D5" />
          <JointRing cx={358} cy={222} num="3" showLabel={showLabels} animated={activeAnim} accent="#6BB3A8" />

          {showLabels && (
            <>
              <CalloutPill x1={210} y1={196} bx={188} by={108} num="01" title="Angled Bolster" align="end" />
              <CalloutPill x1={246} y1={216} bx={316} by={104} num="02" title="360° Breath" align="start" />
              <CalloutPill x1={358} y1={222} bx={406} by={164} num="03" title="Supported Knees" align="start" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

interface PostureGuidesSectionProps {
  onBookWithMaster: (masterId: string, contextTitle: string) => void;
  onNavigateToSchedule: () => void;
}

export function PostureGuidesSection({
  onBookWithMaster,
  onNavigateToSchedule,
}: PostureGuidesSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedId, setSelectedId] = useState<PostureProblemId>('neck-desk');
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [showLabels, setShowLabels] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);

  const activeGuide =
    POSTURE_GUIDES.find((g) => g.id === selectedId) || POSTURE_GUIDES[0];

  return (
    <SectionEntrance id="posture-guides" className="relative py-12 sm:py-16 lg:py-20 bg-[#F2EAE5] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
            <span className="inline-flex items-center gap-1.5 font-display tracking-[0.16em] uppercase text-[11px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/20 px-3.5 py-1.5 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
              <span>Free Visual Posture Guides</span>
            </span>
            <h2 className="font-serif text-[28px] min-[390px]:text-[32px] sm:text-[42px] font-normal leading-[1.1] tracking-[-0.02em] text-[#3B2314]">
              Learn how each posture relieves tension,{' '}
              <span className="font-cursive text-[40px] min-[390px]:text-[46px] sm:text-[58px] text-[#752D43] font-normal leading-none">
                joint by joint.
              </span>
            </h2>
          </div>
        </RevealOnScroll>

        {/* Problem Selector Pills */}
        <div
          role="tablist"
          aria-label="Select a common tension or concern"
          className="flex flex-wrap items-center justify-center gap-2 mb-6"
        >
          {POSTURE_GUIDES.map((guide) => {
            const isSelected = guide.id === activeGuide.id;
            return (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedId(guide.id);
                }}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-[12.5px] sm:text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#752D43] border-[#752D43] text-[#FAF6F3] shadow-xs'
                    : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/40'
                }`}
              >
                {guide.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Visual Stage + Collapsible Free Guide */}
        <div className="bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow overflow-hidden">
          {/* Interactive Animated Kurzgesagt Canvas */}
          <div className="relative bg-[#231209] p-3 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
              <div>
                <p className="text-[11px] font-display uppercase tracking-[0.14em] text-[#FF9EBA]">
                  {activeGuide.problemTitle}
                </p>
                <p className="text-[15px] sm:text-[17px] font-medium text-[#FAF6F3]">
                  {activeGuide.postureName}{' '}
                  <span className="text-[12px] font-normal text-[#F2EAE5]/65">
                    · {activeGuide.sanskritName}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[12px] font-medium text-[#FAF6F3] transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#FF9EBA]" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#FF9EBA]" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[12px] font-medium text-[#FAF6F3] transition-colors cursor-pointer"
                >
                  {showLabels ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[#9EE0D5]" />
                      <span>Hide Labels</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#9EE0D5]" />
                      <span>Show Labels</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <KurzgesagtPostureScene
              guideId={activeGuide.id}
              playing={isPlaying && !prefersReducedMotion}
              showLabels={showLabels}
            />

            {/* Quick 3-Joint Visual Legend */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {activeGuide.callouts.map((c) => (
                <div
                  key={c.num}
                  className="flex items-start gap-2.5 px-3 py-2 rounded-xl bg-white/6 border border-white/10"
                >
                  <span className="tabular-nums-mono w-6 h-6 rounded-full bg-[#752D43] text-[#FAF6F3] text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {c.num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#FAF6F3] leading-tight">
                      {c.title}
                    </p>
                    <p className="text-[11.5px] text-[#F2EAE5]/75 leading-snug mt-0.5">
                      {c.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Calm Progressive-Disclosure Footer & Free Step-by-Step Guide Toggle */}
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                <span className="px-3 py-1 rounded-full bg-[#FBF0F2] text-[#752D43] font-medium">
                  {activeGuide.durationCue}
                </span>
                <span className="text-[#6E5343]">{activeGuide.breathCue}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  aria-expanded={guideOpen}
                  onClick={() => setGuideOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF6F3] hover:bg-[#EAE1DA] border border-[#D8CEC4] text-[13px] font-medium text-[#3B2314] transition-colors cursor-pointer"
                >
                  <Plus
                    className={`w-4 h-4 text-[#752D43] transition-transform duration-200 ${
                      guideOpen ? 'rotate-45' : ''
                    }`}
                  />
                  <span>
                    {guideOpen ? 'Hide Free Step Guide' : 'Open Free Step-by-Step Guide'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onBookWithMaster(
                      activeGuide.recommendedTeacherId,
                      `Free Guide Follow-up: ${activeGuide.postureName}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13px] font-medium transition-colors cursor-pointer"
                >
                  <span>Practice Live with {activeGuide.recommendedTeacherName.split(' ')[0]}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                guideOpen ? 'grid-rows-[1fr] mt-4' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden">
                <div className="pt-4 border-t border-[#EAE1DA] space-y-4">
                  <p className="text-[14px] leading-relaxed text-[#51372E]">
                    <strong className="font-semibold text-[#752D43]">Why it helps: </strong>
                    {activeGuide.whyItHelps}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activeGuide.steps.map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7]"
                      >
                        <p className="tabular-nums-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#752D43] mb-1">
                          Step 0{sIdx + 1}
                        </p>
                        <p className="text-[13px] leading-relaxed text-[#3B2314]">{step}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 text-[12.5px] text-[#51372E]">
                    <p>
                      <strong className="font-semibold text-[#752D43]">Gentle adaptation: </strong>
                      {activeGuide.adaptationNote}
                    </p>
                    <button
                      type="button"
                      onClick={onNavigateToSchedule}
                      className="text-left sm:text-right font-semibold text-[#752D43] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View Live Classes →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionEntrance>
  );
}
