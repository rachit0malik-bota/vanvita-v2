'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { PageRoute } from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';
import {
  SvgBalancePose,
  SvgBreathWave,
  SvgCircadianSchedule,
  SvgLotusLeaves,
} from './WellbeingIllustrations';

export interface ConsumerOnboardingResult {
  issueLabel: string;
  rhythmLabel: string;
  regionLabel: string;
  recommendedPlanTitle: string;
  recommendedStyle: string;
  summary: string;
  specialistId: string;
  targetPage: PageRoute;
  inquiryContext: string;
}

interface ConsumerOnboardingProps {
  compact?: boolean;
  onBookWithPlan: (result: ConsumerOnboardingResult) => void;
  onNavigate: (page: PageRoute) => void;
}

interface OnboardingAnswers {
  issue: string | null;
  rhythm: string | null;
  region: string | null;
}

const ONBOARDING_QUESTIONS = [
  {
    key: 'issue' as const,
    step: '01',
    shortLabel: 'Your Issue',
    question: 'What brings you to VANVITA right now?',
    helper: 'Pick the concern that feels most pressing today — we build your plan around it.',
    options: [
      {
        value: 'stress-burnout',
        label: 'Stress, anxiety & burnout',
        detail: 'Calming breathwork and nervous-system downshifts for busy days.',
      },
      {
        value: 'desk-pain',
        label: 'Back, neck & desk stiffness',
        detail: 'Spinal decompression, shoulder mobility, and posture support.',
      },
      {
        value: 'sleep-fatigue',
        label: 'Broken sleep & low energy',
        detail: 'Gentle restorative flow and deep evening unwinding practices.',
      },
      {
        value: 'postpartum',
        label: 'Postpartum care & gentle return',
        detail: 'Supervised HerWAY recovery designed around new motherhood.',
      },
    ],
  },
  {
    key: 'rhythm' as const,
    step: '02',
    shortLabel: 'Weekly Pace',
    question: 'How much time fits naturally into your week?',
    helper: 'Choose the format you can sustain without adding schedule pressure.',
    options: [
      {
        value: 'short-resets',
        label: '15–20 min daily resets',
        detail: '7-day & 21-day guided audio + breath sequences before or after work.',
      },
      {
        value: 'live-classes',
        label: '30–45 min live group classes',
        detail: 'Real-time teacher feedback at consistent morning or evening slots.',
      },
      {
        value: 'private-coaching',
        label: 'Personal 1-on-1 teacher coaching',
        detail: 'Dedicated alignment & pacing adapted exclusively to your body.',
      },
      {
        value: 'team-care',
        label: 'Corporate team or leadership pilot',
        detail: 'Structured burnout prevention for 10 to 100+ remote/hybrid staff.',
      },
    ],
  },
  {
    key: 'region' as const,
    step: '03',
    shortLabel: 'Time Zone',
    question: 'Which schedule window suits you best?',
    helper: 'We pair you with live teachers in your exact morning or evening window.',
    options: [
      {
        value: 'europe-live',
        label: 'Europe · GMT / CET',
        detail: 'Live morning energy and early evening unwind sessions across Europe.',
      },
      {
        value: 'usa-live',
        label: 'USA · EST / CST / PST',
        detail: 'Tailored North American morning and midday nervous-system sessions.',
      },
      {
        value: 'india-retreat',
        label: 'India Retreats + Online Prep',
        detail: 'Combine weekly live preparation with licensed Rishikesh/India stays.',
      },
      {
        value: 'free-intro',
        label: 'Free 20-Min Intro first',
        detail: 'Meet your matched teacher one-to-one before choosing a plan.',
      },
    ],
  },
];

function computeOnboardingRecommendation(
  answers: OnboardingAnswers
): ConsumerOnboardingResult {
  const issue = answers.issue || 'stress-burnout';
  const rhythm = answers.rhythm || 'live-classes';
  const region = answers.region || 'europe-live';

  const issueLabel =
    ONBOARDING_QUESTIONS[0].options.find((o) => o.value === issue)?.label ||
    'Stress & nervous-system balance';
  const rhythmLabel =
    ONBOARDING_QUESTIONS[1].options.find((o) => o.value === rhythm)?.label ||
    'Live guided classes';
  const regionLabel =
    ONBOARDING_QUESTIONS[2].options.find((o) => o.value === region)?.label ||
    'Europe & USA Live';

  if (issue === 'postpartum') {
    return {
      issueLabel,
      rhythmLabel,
      regionLabel,
      recommendedPlanTitle: 'HerWAY Supervised Postpartum Pathway',
      recommendedStyle: 'Postpartum Breath & Gentle Pelvic Reconnection',
      summary:
        'Start inside an intimate, supervised cohort focused on unhurried diaphragmatic breathing, neck/shoulder release, and calm everyday pacing.',
      specialistId: 'clara-lindqvist',
      targetPage: 'herway',
      inquiryContext: `Onboarding: ${issueLabel} · ${rhythmLabel} · ${regionLabel}`,
    };
  }

  if (rhythm === 'team-care') {
    return {
      issueLabel,
      rhythmLabel,
      regionLabel,
      recommendedPlanTitle: '6–8 Week Team Burnout-Prevention Pilot',
      recommendedStyle: 'Executive Breathwork & Desk Mobility',
      summary:
        'Designed for distributed European & US teams—combining weekly live decompression slots with an optional licensed India leadership retreat.',
      specialistId: 'mateo-valdes',
      targetPage: 'business',
      inquiryContext: `Onboarding: ${issueLabel} · ${rhythmLabel} · ${regionLabel}`,
    };
  }

  if (issue === 'desk-pain') {
    return {
      issueLabel,
      rhythmLabel,
      regionLabel,
      recommendedPlanTitle: 'Spinal Mobility & Posture Foundation',
      recommendedStyle: 'Iyengar-Informed Alignment & Slow Hatha',
      summary:
        'Target rounded shoulders, lower-back tension, and stiff hips using safe, alignment-focused sequencing timed cleanly for your workday.',
      specialistId: 'ananya-deshmukh',
      targetPage: rhythm === 'private-coaching' ? 'experts' : 'schedule',
      inquiryContext: `Onboarding: ${issueLabel} · ${rhythmLabel} · ${regionLabel}`,
    };
  }

  if (issue === 'sleep-fatigue') {
    return {
      issueLabel,
      rhythmLabel,
      regionLabel,
      recommendedPlanTitle: '21-Day Nervous System & Deep Rest Reset',
      recommendedStyle: 'Restorative Yoga & Guided Yoga Nidra',
      summary:
        'Pair gentle bolster-supported postures with slow 4-4-6 exhale lengthening to quiet evening mental chatter and wake steadily rested.',
      specialistId: 'kenji-takahashi',
      targetPage: 'online-wellness',
      inquiryContext: `Onboarding: ${issueLabel} · ${rhythmLabel} · ${regionLabel}`,
    };
  }

  return {
    issueLabel,
    rhythmLabel,
    regionLabel,
    recommendedPlanTitle:
      region === 'india-retreat'
        ? 'Rishikesh Retreat Prep + Live Breath Pathway'
        : 'Steady Calm & Burnout Recovery Track',
    recommendedStyle: 'Nadi Shodhana Breathwork & Mindful Vinyasa',
    summary:
      'Regulate daily stress hormones through structured nasal breathing and fluid, grounded movement led live by senior VANVITA teachers.',
    specialistId: rhythm === 'private-coaching' ? 'kenji-takahashi' : 'mateo-valdes',
    targetPage: region === 'india-retreat' ? 'business' : 'online-wellness',
    inquiryContext: `Onboarding: ${issueLabel} · ${rhythmLabel} · ${regionLabel}`,
  };
}

export function ConsumerOnboarding({
  compact = false,
  onBookWithPlan,
  onNavigate,
}: ConsumerOnboardingProps) {
  const {
    cms: { specialists },
  } = useVanvitaCms();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    issue: null,
    rhythm: null,
    region: null,
  });
  const [result, setResult] = useState<ConsumerOnboardingResult | null>(null);

  const currentQ = ONBOARDING_QUESTIONS[stepIdx];
  const currentVal = answers[currentQ.key];

  const handleSelect = (val: string) => {
    const next = { ...answers, [currentQ.key]: val };
    setAnswers(next);
    if (stepIdx < ONBOARDING_QUESTIONS.length - 1) {
      setStepIdx((prev) => prev + 1);
    } else {
      setResult(computeOnboardingRecommendation(next));
    }
  };

  const handleReset = () => {
    setAnswers({ issue: null, rhythm: null, region: null });
    setResult(null);
    setStepIdx(0);
  };

  const matchedTeacher = result
    ? specialists.find((s) => s.id === result.specialistId) || specialists[0]
    : null;

  const StepIcon =
    stepIdx === 0
      ? SvgLotusLeaves
      : stepIdx === 1
        ? SvgBalancePose
        : SvgCircadianSchedule;

  return (
    <SectionEntrance
      id="onboarding"
      immediate={compact}
      className={compact ? 'relative pt-24 sm:pt-28 pb-8' : 'relative py-12 sm:py-16 lg:py-20'}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
            <span className="inline-flex items-center gap-1.5 font-display tracking-[0.16em] uppercase text-[11px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/20 px-3.5 py-1.5 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
              <span>3-Step Personal Onboarding</span>
            </span>
            <h2 className="font-serif text-[28px] min-[390px]:text-[32px] sm:text-[42px] font-normal leading-[1.1] tracking-[-0.02em] text-[#3B2314] mb-2.5">
              Start with what your body &amp; mind{' '}
              <span className="font-cursive text-[40px] min-[390px]:text-[44px] sm:text-[56px] text-[#752D43] font-normal leading-none">
                need.
              </span>
            </h2>
            <p className="text-[14px] sm:text-[15px] text-[#6E5343] leading-relaxed">
              Answer three quick questions so we tailor your free intro session and daily plan.
            </p>
          </div>
        </RevealOnScroll>

        <div className="bg-white rounded-[1.75rem] sm:rounded-[2.25rem] border border-[#D8CEC4] soft-card-shadow overflow-hidden">
          {/* Top 3-Step Indicator Bar (compact & zero-clipping on 360px+ mobile) */}
          <div className="bg-[#FAF6F3] border-b border-[#E8E0D7] px-3 sm:px-8 py-3 flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-3 w-full sm:w-auto">
              {ONBOARDING_QUESTIONS.map((q, idx) => {
                const isActive = !result && idx === stepIdx;
                const isDone = Boolean(result) || Boolean(answers[q.key]);
                return (
                  <button
                    key={q.key}
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setStepIdx(idx);
                    }}
                    className={`inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                      isActive
                        ? 'bg-[#752D43] text-white'
                        : isDone
                          ? 'bg-[#FBF0F2] text-[#752D43] border border-[#752D43]/25'
                          : 'bg-white text-[#6E5343] border border-[#D8CEC4]'
                    }`}
                  >
                    <span className="tabular-nums-mono">{q.step}</span>
                    <span>{q.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <span className="hidden sm:inline-block tabular-nums-mono text-[12px] font-medium text-[#752D43] shrink-0">
              {result ? 'Ready' : `Question ${stepIdx + 1} of 3`}
            </span>
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div
                  key={`onboard-step-${stepIdx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex items-start justify-between gap-4 mb-5 sm:mb-6">
                    <div>
                      <h3 className="font-serif text-[22px] min-[390px]:text-[25px] sm:text-[29px] font-normal text-[#3B2314] leading-snug mb-1.5">
                        {currentQ.question}
                      </h3>
                      <p className="text-[13.5px] sm:text-[14px] text-[#6E5343]">
                        {currentQ.helper}
                      </p>
                    </div>
                    <div className="hidden sm:flex w-13 h-13 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 text-[#752D43] items-center justify-center shrink-0">
                      <StepIcon className="w-8 h-8" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentQ.options.map((opt) => {
                      const selected = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelect(opt.value)}
                          className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1 min-h-[76px] ${
                            selected
                              ? 'bg-[#752D43] border-[#752D43] text-[#FAF6F3] shadow-sm'
                              : 'bg-[#FAF6F3] border-[#D8CEC4] hover:border-[#752D43]/45 hover:bg-[#FBF0F2]/60 text-[#3B2314]'
                          }`}
                        >
                          <span className="text-[14.5px] sm:text-[15px] font-semibold leading-snug">
                            {opt.label}
                          </span>
                          <span
                            className={`text-[12.5px] sm:text-[13px] leading-relaxed ${
                              selected ? 'text-[#F2EAE5]/90' : 'text-[#6E5343]'
                            }`}
                          >
                            {opt.detail}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8E0D7] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
                      disabled={stepIdx === 0}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E5343] hover:text-[#3B2314] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                    <span className="text-[12px] text-[#6E5343]">
                      Tap an option to continue
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="onboard-result"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E8E0D7]">
                    <div className="inline-flex items-center gap-2 text-[#752D43] font-medium text-[13px]">
                      <CheckCircle2 className="w-4 h-4 text-[#752D43]" />
                      <span>Your Personalised Starting Pathway</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6E5343] hover:text-[#752D43] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Update Answers</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                    <div className="md:col-span-7 bg-[#FAF6F3] rounded-2xl border border-[#D8CEC4] p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[#FBF0F2] text-[#752D43]">
                            {result.issueLabel}
                          </span>
                          <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-white border border-[#D8CEC4] text-[#51372E]">
                            {result.regionLabel}
                          </span>
                        </div>
                        <h3 className="font-serif text-[23px] sm:text-[26px] font-normal text-[#3B2314] leading-tight mb-2">
                          {result.recommendedPlanTitle}
                        </h3>
                        <p className="text-[13px] font-semibold text-[#752D43] mb-2 flex items-center gap-2">
                          <SvgBreathWave className="w-4 h-4 shrink-0" />
                          <span>{result.recommendedStyle}</span>
                        </p>
                        <p className="text-[13.5px] sm:text-[14px] leading-relaxed text-[#6E5343]">
                          {result.summary}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => onBookWithPlan(result)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-white text-[13.5px] font-semibold transition-colors cursor-pointer min-h-[44px]"
                        >
                          <span>
                            Book Free Intro with {matchedTeacher?.name.split(' ')[0] || 'Guide'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(result.targetPage)}
                          className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-full bg-white hover:bg-[#FBF0F2] border border-[#D8CEC4] text-[#3B2314] text-[13.5px] font-medium transition-colors cursor-pointer min-h-[44px]"
                        >
                          Explore Pathway Page
                        </button>
                      </div>
                    </div>

                    {matchedTeacher && (
                      <div className="md:col-span-5 bg-[#2A170C] text-[#FAF6F3] rounded-2xl p-5 flex flex-col justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/15 shrink-0 bg-[#3B2314]">
                            <ResilientImage
                              src={matchedTeacher.imageUrl}
                              alt={matchedTeacher.imageAlt}
                              className="w-full h-full object-cover object-[50%_20%]"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#FF9EBA] font-medium">
                              Matched Guide
                            </p>
                            <p className="text-[17px] font-medium text-[#FAF6F3] truncate">
                              {matchedTeacher.name}
                            </p>
                            <p className="text-[12px] text-[#F2EAE5]/80">
                              {matchedTeacher.baseCity} · {matchedTeacher.yearsExperience} yrs
                            </p>
                          </div>
                        </div>
                        <p className="text-[12.5px] leading-relaxed text-[#F2EAE5]/85">
                          {matchedTeacher.bio}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('experts')}
                          className="text-left text-[12.5px] font-medium text-[#FF9EBA] hover:text-white transition-colors cursor-pointer"
                        >
                          View all VANVITA specialists →
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </SectionEntrance>
  );
}
