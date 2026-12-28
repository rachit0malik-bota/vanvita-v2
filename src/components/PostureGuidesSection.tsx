'use client';

import React, { useState } from 'react';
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
import { SectionEntrance } from './RevealOnScroll';

export type PostureProblemId =
  | 'neck-desk'
  | 'lower-back'
  | 'stress-anxiety'
  | 'sleep-rest'
  | 'postpartum-care';

interface JointHotspot {
  num: string;
  cx: number;
  cy: number;
  bx: number;
  by: number;
  align: 'start' | 'end';
  accent: string;
  title: string;
  detail: string;
}

interface PostureGuideSpec {
  id: PostureProblemId;
  tabLabel: string;
  problemTitle: string;
  postureName: string;
  sanskritName: string;
  durationCue: string;
  breathCue: string;
  imageUrl: string;
  imageAlt: string;
  breathAnchor: { cx: number; cy: number; rx: number; ry: number; color: string };
  motionStyle: 'spine-wave' | 'pelvic-float' | 'rib-breath';
  recommendedTeacherId: string;
  recommendedTeacherName: string;
  whyItHelps: string;
  steps: string[];
  adaptationNote: string;
  hotspots: JointHotspot[];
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
    imageUrl: '/images/guides/guide-cat-cow.jpg',
    imageAlt:
      'Minimalist Kurzgesagt-style anatomical illustration showing Cat-Cow tabletop alignment with cervical spine, shoulder girdle, and thoracic spine highlights',
    breathAnchor: { cx: 344, cy: 174, rx: 42, ry: 24, color: '#FF9EBA' },
    motionStyle: 'spine-wave',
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
    hotspots: [
      {
        num: '01',
        cx: 406,
        cy: 126,
        bx: 472,
        by: 66,
        align: 'start',
        accent: '#FF9EBA',
        title: 'Cervical Neck',
        detail: 'Long & soft — never crunch the chin up',
      },
      {
        num: '02',
        cx: 394,
        cy: 162,
        bx: 470,
        by: 196,
        align: 'start',
        accent: '#FF9EBA',
        title: 'Shoulder Stack',
        detail: 'Wrists directly under broad shoulders',
      },
      {
        num: '03',
        cx: 292,
        cy: 176,
        bx: 220,
        by: 88,
        align: 'end',
        accent: '#9EE0D5',
        title: 'Spine & Pelvis',
        detail: 'Initiate wave gently from tailbone',
      },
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
    imageUrl: '/images/guides/guide-supported-bridge.jpg',
    imageAlt:
      'Minimalist Kurzgesagt-style illustration of Supported Bridge Pose with sage bolster block beneath the sacrum and glowing shoulder, pelvis, and knee alignment highlights',
    breathAnchor: { cx: 272, cy: 218, rx: 40, ry: 26, color: '#9EE0D5' },
    motionStyle: 'pelvic-float',
    recommendedTeacherId: 'ityka',
    recommendedTeacherName: 'Ityka',
    whyItHelps:
      'Opens tight front hip flexors created by prolonged sitting while awakening steady posterior support—taking compressive load off the lower lumbar discs.',
    steps: [
      'Lie comfortably on your back with knees bent, feet hip-width apart, and ankles stacked directly beneath your knees.',
      'Inhale to ground evenly through both heels and shoulders, gently floating the hips upward without squeezing or clenching the lower back.',
      'Optional restorative variation: slide a bolster block beneath the flat sacrum bone and rest effortlessly for 6–10 calm breaths.',
    ],
    adaptationNote:
      'Keep head looking straight up throughout to protect the neck; never turn your head sideways while hips are lifted.',
    hotspots: [
      {
        num: '01',
        cx: 224,
        cy: 248,
        bx: 188,
        by: 112,
        align: 'end',
        accent: '#FF9EBA',
        title: 'Shoulder Anchor',
        detail: 'Upper shoulders & neck rest flat on mat',
      },
      {
        num: '02',
        cx: 354,
        cy: 206,
        bx: 294,
        by: 64,
        align: 'end',
        accent: '#9EE0D5',
        title: 'Pelvis on Block',
        detail: 'Flat sacrum rests evenly on bolster block',
      },
      {
        num: '03',
        cx: 468,
        cy: 126,
        bx: 492,
        by: 68,
        align: 'start',
        accent: '#FF9EBA',
        title: 'Knee–Ankle 90°',
        detail: 'Shins vertical so knees stay pressure-free',
      },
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
    imageUrl: '/images/guides/guide-legs-up-wall.jpg',
    imageAlt:
      'Minimalist Kurzgesagt-style illustration of Legs-Up-the-Wall pose with bolster support, calm breathing rings over the chest, and unlocked knee joint highlight',
    breathAnchor: { cx: 296, cy: 250, rx: 32, ry: 22, color: '#6BB3A8' },
    motionStyle: 'rib-breath',
    recommendedTeacherId: 'kenji-takahashi',
    recommendedTeacherName: 'Kenji Takahashi',
    whyItHelps:
      'Gentle passive inversion signals baroreceptors in the chest and neck to shift out of high-alert stress mode, letting heart rate and jaw tension settle naturally.',
    steps: [
      'Sit sideways close to a clear wall, then swivel calmly onto your back so your heels rest up against the wall with a folded bolster supporting the pelvis.',
      'Leave enough space so your knees keep a tiny, relaxed micro-bend without pulling behind the hamstrings.',
      'Place one hand over your belly and one arm relaxed by your side; lengthen every exhale to 6 slow counts.',
    ],
    adaptationNote:
      'Too intense on tight hamstrings? Scoot slightly farther from the wall or rest lower legs over a sofa or chair seat instead.',
    hotspots: [
      {
        num: '01',
        cx: 398,
        cy: 156,
        bx: 318,
        by: 82,
        align: 'end',
        accent: '#FF9EBA',
        title: 'Unlocked Knees',
        detail: 'Tiny micro-bend keeps hamstrings soft',
      },
      {
        num: '02',
        cx: 394,
        cy: 266,
        bx: 500,
        by: 220,
        align: 'start',
        accent: '#9EE0D5',
        title: 'Sacrum Bolster',
        detail: 'Cushion eases lower-back tension',
      },
      {
        num: '03',
        cx: 288,
        cy: 254,
        bx: 218,
        by: 132,
        align: 'end',
        accent: '#9EE0D5',
        title: 'Ribcage Breath',
        detail: 'Slow 4s inhale · 6s calming exhale',
      },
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
    imageUrl: '/images/guides/guide-childs-pose.jpg',
    imageAlt:
      'Minimalist Kurzgesagt-style illustration of Bolster-Supported Childs Pose resting calmly over a sage bolster cushion with glowing back-rib and hip highlights',
    breathAnchor: { cx: 300, cy: 162, rx: 40, ry: 18, color: '#FF9EBA' },
    motionStyle: 'rib-breath',
    recommendedTeacherId: 'kenji-takahashi',
    recommendedTeacherName: 'Kenji Takahashi',
    whyItHelps:
      'Grounded pressure on the forehead quiets visual overstimulation after evening screens while widening the back ribcage to slow evening breathing rate.',
    steps: [
      'Kneel comfortably with big toes touching and knees separated slightly wider than torso width; pull a plush bolster lengthwise between thighs.',
      'Hinge gently forward from the hip creases so chest, cheek, and relaxed arms rest completely supported by the bolster.',
      'Close the eyes, soften your shoulders away from the ears, and feel the back of your ribs expand gently on each slow breath.',
    ],
    adaptationNote:
      'Tight ankles or knees? Tuck a rolled towel behind knees or place a blanket beneath ankles and hips.',
    hotspots: [
      {
        num: '01',
        cx: 422,
        cy: 204,
        bx: 470,
        by: 112,
        align: 'start',
        accent: '#FF9EBA',
        title: 'Brow & Jaw Soft',
        detail: 'Supported head quiets visual fatigue',
      },
      {
        num: '02',
        cx: 298,
        cy: 158,
        bx: 254,
        by: 70,
        align: 'end',
        accent: '#9EE0D5',
        title: 'Back Ribs Widen',
        detail: '3D breath expands softly upward',
      },
      {
        num: '03',
        cx: 222,
        cy: 218,
        bx: 162,
        by: 132,
        align: 'end',
        accent: '#FF9EBA',
        title: 'Hip Crease Soft',
        detail: 'Hips settle back toward heels',
      },
    ],
  },
  {
    id: 'postpartum-care',
    tabLabel: 'HerWAY Care',
    problemTitle: 'Prenatal & Postpartum Rest (HerWAY)',
    postureName: 'Supported Inclined Cobbler Rest',
    sanskritName: 'Supta Baddha Konasana',
    durationCue: '5–10 min unhurried rest',
    breathCue: '360° rib & pelvic-floor release',
    imageUrl: '/images/guides/guide-herway-reclined.jpg',
    imageAlt:
      'Minimalist Kurzgesagt-style illustration of inclined bolster-supported cobbler posture with outer thigh support blocks and soft breathing glow',
    breathAnchor: { cx: 318, cy: 192, rx: 32, ry: 22, color: '#9EE0D5' },
    motionStyle: 'rib-breath',
    recommendedTeacherId: 'clara-lindqvist',
    recommendedTeacherName: 'Clara Lindqvist',
    whyItHelps:
      'Counters feeding and carrying round-shouldered fatigue with an elevated open chest, zero abdominal strain, and gentle block-supported hip relaxation.',
    steps: [
      'Angle a bolster behind your back using folded blankets so your chest rests comfortably higher than your hips (no flat lying strain).',
      'Let knees open gently wide while sliding supportive blocks or cushions right beneath each outer thigh so inner hips do zero work.',
      'Rest arms wide with palms facing up; feel calm 360° ribcage expansion without forcing the belly.',
    ],
    adaptationNote:
      'Always practice as gentle supportive wellbeing alongside your healthcare provider; keep feet slightly further forward for lower-back ease.',
    hotspots: [
      {
        num: '01',
        cx: 238,
        cy: 176,
        bx: 172,
        by: 70,
        align: 'end',
        accent: '#9EE0D5',
        title: 'Angled Bolster',
        detail: 'Elevates heart & softens shoulders',
      },
      {
        num: '02',
        cx: 328,
        cy: 190,
        bx: 374,
        by: 72,
        align: 'start',
        accent: '#FF9EBA',
        title: '360° Rib Breath',
        detail: 'Soft diaphragm motion, zero strain',
      },
      {
        num: '03',
        cx: 392,
        cy: 226,
        bx: 472,
        by: 148,
        align: 'start',
        accent: '#9EE0D5',
        title: 'Knee Blocks',
        detail: 'Blocks catch thighs completely',
      },
    ],
  },
];

interface PostureGuidesSectionProps {
  collapsible?: boolean;
  onBookWithMaster: (masterId: string, contextTitle: string) => void;
  onNavigateToSchedule: () => void;
}

export function PostureGuidesSection({
  collapsible = false,
  onBookWithMaster,
  onNavigateToSchedule,
}: PostureGuidesSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [sectionOpen, setSectionOpen] = useState(!collapsible);
  const [selectedId, setSelectedId] = useState<PostureProblemId>('neck-desk');
  const [activeJointNum, setActiveJointNum] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [showLabels, setShowLabels] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);

  const activeGuide =
    POSTURE_GUIDES.find((g) => g.id === selectedId) || POSTURE_GUIDES[0];
  const animActive = isPlaying && !prefersReducedMotion;
  const isSectionExpanded = !collapsible || sectionOpen;

  if (collapsible && !isSectionExpanded) {
    return (
      <section id="posture-guides" className="relative py-6 sm:py-8 bg-[#F2EAE5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-[1.75rem] border border-[#D8CEC4] soft-card-shadow p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-16 h-11 rounded-xl overflow-hidden bg-[#231209] border border-[#D8CEC4] shrink-0">
                <img
                  src={activeGuide.imageUrl}
                  alt={activeGuide.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[10.5px] uppercase tracking-[0.14em] text-[#752D43] font-semibold">
                  Free Visual Guides · 5 Pain Points
                </p>
                <h2 className="font-serif text-[19px] sm:text-[22px] font-normal text-[#3B2314] leading-snug">
                  Learn posture relief, joint by joint
                </h2>
              </div>
            </div>

            <button
              type="button"
              aria-expanded={false}
              onClick={() => setSectionOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FBF0F2] hover:bg-[#752D43] border border-[#752D43]/25 text-[13px] font-semibold text-[#752D43] hover:text-[#FAF6F3] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>Explore Free Posture Guides</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionEntrance
      id="posture-guides"
      immediate={collapsible}
      className="relative py-10 sm:py-14 bg-[#F2EAE5] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-display tracking-[0.16em] uppercase text-[11px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/20 px-3.5 py-1.5 rounded-full mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
              <span>Free Visual Posture Guides</span>
            </span>
            <h2 className="font-serif text-[26px] min-[390px]:text-[30px] sm:text-[38px] font-normal leading-[1.1] tracking-[-0.02em] text-[#3B2314]">
              Learn how each posture relieves tension,{' '}
              <span className="font-cursive text-[38px] sm:text-[50px] text-[#752D43] font-normal leading-none">
                joint by joint.
              </span>
            </h2>
          </div>

          {collapsible && (
            <button
              type="button"
              onClick={() => setSectionOpen(false)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#EAE1DA] border border-[#D8CEC4] text-[12.5px] font-medium text-[#51372E] transition-colors cursor-pointer shrink-0"
            >
              <span>Collapse Guides</span>
            </button>
          )}
        </div>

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
                  setActiveJointNum(null);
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

        {/* Interactive Visual Stage + Collapsible Free Guide */}
        <div className="bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow overflow-hidden">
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

            {/* 16:9 Animated Kurzgesagt Illustration + Live SVG Joint Overlay */}
            <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#231209]">
              <motion.div
                className="w-full h-full"
                animate={
                  animActive
                    ? activeGuide.motionStyle === 'pelvic-float'
                      ? { y: [0, -3, 0], scale: [1, 1.012, 1] }
                      : { scale: [1, 1.014, 1] }
                    : { y: 0, scale: 1 }
                }
                transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <img
                  src={activeGuide.imageUrl}
                  alt={activeGuide.imageAlt}
                  className="w-full h-full object-cover object-center select-none"
                />
              </motion.div>

              {/* Joint Articulation Pins & Leader Labels Overlay (zero drifting coordinates) */}
              <svg
                viewBox="0 0 640 360"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                {activeGuide.hotspots.map((spot) => {
                  const isFocused = activeJointNum === spot.num;
                  const pillW = Math.max(114, spot.title.length * 6.8 + 38);
                  const rectX = spot.align === 'start' ? spot.bx : spot.bx - pillW;

                  return (
                    <g key={spot.num}>
                      <motion.circle
                        cx={spot.cx}
                        cy={spot.cy}
                        r={isFocused ? 16 : 12}
                        fill={spot.accent}
                        animate={
                          animActive
                            ? { opacity: isFocused ? [0.28, 0.55, 0.28] : [0.14, 0.34, 0.14] }
                            : { opacity: isFocused ? 0.45 : 0.2 }
                        }
                        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <circle
                        cx={spot.cx}
                        cy={spot.cy}
                        r="6.2"
                        fill="#FAF6F3"
                        stroke={spot.accent}
                        strokeWidth="2.5"
                      />
                      <circle cx={spot.cx} cy={spot.cy} r="2.2" fill="#752D43" />

                      {showLabels && (
                        <g>
                          <line
                            x1={spot.cx}
                            y1={spot.cy}
                            x2={spot.bx}
                            y2={spot.by}
                            stroke={spot.accent}
                            strokeOpacity={isFocused ? 0.95 : 0.72}
                            strokeWidth={isFocused ? 2 : 1.5}
                            strokeDasharray="3.5 3.5"
                          />
                          <rect
                            x={rectX}
                            y={spot.by - 14}
                            width={pillW}
                            height="26"
                            rx="13"
                            fill="#231209"
                            fillOpacity="0.92"
                            stroke={spot.accent}
                            strokeOpacity={isFocused ? 0.95 : 0.5}
                            strokeWidth={isFocused ? 1.8 : 1.2}
                          />
                          <circle cx={rectX + 14} cy={spot.by - 1} r="8.2" fill="#752D43" />
                          <text
                            x={rectX + 14}
                            y={spot.by + 2.5}
                            textAnchor="middle"
                            fill="#FAF6F3"
                            fontSize="9"
                            fontWeight="700"
                            fontFamily="sans-serif"
                          >
                            {spot.num}
                          </text>
                          <text
                            x={rectX + 28}
                            y={spot.by + 2.8}
                            fill="#FAF6F3"
                            fontSize="11"
                            fontWeight="600"
                            fontFamily="sans-serif"
                          >
                            {spot.title}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Interactive 3-Joint Visual Legend (tap any card to spotlight that joint) */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {activeGuide.hotspots.map((c) => {
                const isSelected = activeJointNum === c.num;
                return (
                  <button
                    key={c.num}
                    type="button"
                    onClick={() =>
                      setActiveJointNum((prev) => (prev === c.num ? null : c.num))
                    }
                    className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#752D43]/40 border-[#FF9EBA]/60'
                        : 'bg-white/6 hover:bg-white/12 border-white/10'
                    }`}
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
                  </button>
                );
              })}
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
                  <span>
                    Practice Live with {activeGuide.recommendedTeacherName.split(' ')[0]}
                  </span>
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
