'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  HeartHandshake,
  Plus,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { computeYogaFinderRecommendation } from '../data/vanvitaData';
import {
  PageRoute,
  YogaFinderAnswers,
  YogaFinderRecommendation,
} from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';
import {
  SvgBalancePose,
  SvgBreathWave,
  SvgCircadianSchedule,
  SvgLotusLeaves,
  SvgLotusMeditation,
} from './WellbeingIllustrations';

interface YogaSpecialistFinderProps {
  collapsible?: boolean;
  onBookRecommendation: (
    recommendation: YogaFinderRecommendation,
    answers: YogaFinderAnswers
  ) => void;
  onNavigate: (page: PageRoute) => void;
}

const INITIAL_ANSWERS: YogaFinderAnswers = {
  physicalNeed: null,
  mentalNeed: null,
  practiceTempo: null,
  lifeRhythm: null,
  regionMode: null,
};

interface FinderOption {
  value: string;
  label: string;
  detail: string;
}

interface FinderStep {
  key: keyof YogaFinderAnswers;
  stepNumber: string;
  shortTitle: string;
  badge: string;
  question: string;
  helper: string;
  options: FinderOption[];
}

const FINDER_STEPS: FinderStep[] = [
  {
    key: 'physicalNeed',
    stepNumber: '01',
    shortTitle: 'Body Need',
    badge: 'Physical Support',
    question: 'What is your body asking for right now?',
    helper: 'Choose your main physical goal so we match the right posture style.',
    options: [
      {
        value: 'desk-posture',
        label: 'Neck, back & desk posture relief',
        detail: 'Counter long seated hours, rounded shoulders, and spinal stiffness.',
      },
      {
        value: 'fatigue-stamina',
        label: 'Better energy, strength & stamina',
        detail: 'Shake off sluggishness and build steady, breathable movement.',
      },
      {
        value: 'tension-flexibility',
        label: 'Deep flexibility & hip/joint release',
        detail: 'Unhurried stretches to melt physical tightness without strain.',
      },
      {
        value: 'postpartum-recovery',
        label: 'Postpartum care & gentle rebuilding',
        detail: 'Supervised, supportive movement tailored around new motherhood.',
      },
      {
        value: 'beginner-foundation',
        label: 'Clean beginner foundation & balance',
        detail: 'Simple, well-guided postures to start a comfortable daily habit.',
      },
    ],
  },
  {
    key: 'mentalNeed',
    stepNumber: '02',
    shortTitle: 'Mental State',
    badge: 'Mental & Emotional Calm',
    question: 'How do you want your mind to feel?',
    helper: 'We pair movement with breath and stillness tailored to your mental state.',
    options: [
      {
        value: 'stress-burnout',
        label: 'Relief from burnout & racing thoughts',
        detail: 'Step out of chronic overload into calm, grounded steadiness.',
      },
      {
        value: 'sleep-rest',
        label: 'Deeper sleep & evening unwinding',
        detail: 'Quiet the nervous system at night for restorative slow-wave rest.',
      },
      {
        value: 'focus-clarity',
        label: 'Clear daytime focus & calm presence',
        detail: 'Lift brain fog and stay composed through demanding workdays.',
      },
      {
        value: 'consistency-balance',
        label: 'Steady personal discipline & balance',
        detail: 'Build an unhurried, reliable daily rhythm you actually enjoy keeping.',
      },
    ],
  },
  {
    key: 'practiceTempo',
    stepNumber: '03',
    shortTitle: 'Session Feel',
    badge: 'Tempo & Energy',
    question: 'Which style of session feels best to you?',
    helper: 'Pick the physical pace that invites consistency rather than exhaustion.',
    options: [
      {
        value: 'restorative-still',
        label: 'Still, prop-supported & gentle',
        detail: 'Soft bolsters, zero pressure, Yin holds, or guided Yoga Nidra.',
      },
      {
        value: 'slow-alignment',
        label: 'Slow, deliberate posture & alignment',
        detail: 'Mindful precision with clear cues—Hatha, Iyengar, or adapted care.',
      },
      {
        value: 'energising-flow',
        label: 'Flowing & breath-linked movement',
        detail: 'Continuous Vinyasa or structured sequences that build healthy warmth.',
      },
      {
        value: 'breath-focused',
        label: 'Breathwork & meditation forward',
        detail: 'Pranayama, 4-4-6 calming cadences, and quiet mindfulness training.',
      },
    ],
  },
  {
    key: 'lifeRhythm',
    stepNumber: '04',
    shortTitle: 'Weekly Rhythm',
    badge: 'Time & Format',
    question: 'How does practice fit into your week?',
    helper: 'Matches your routine to our 7, 21, 30-day pathways, 1:1 coaching, or team plans.',
    options: [
      {
        value: 'quick-morning',
        label: '20-minute daily morning anchor',
        detail: 'Short live or recorded morning sessions before the workday starts.',
      },
      {
        value: 'steady-week',
        label: '2–3 live sessions weekly + replays',
        detail: 'Structured 21 or 30-day guided pathways with community rhythm.',
      },
      {
        value: 'deep-1on1',
        label: 'Personal 1-on-1 coaching or 4–12 wk cohort',
        detail: 'Dedicated specialist attention adapted around your specific needs.',
      },
      {
        value: 'corporate-retreat',
        label: 'Company burnout support or India retreat',
        detail: 'Team workshops, burnout-prevention pilots, or seasonal retreats.',
      },
    ],
  },
  {
    key: 'regionMode',
    stepNumber: '05',
    shortTitle: 'Time Zone',
    badge: 'Location & Start',
    question: 'Where are you joining from & how should we start?',
    helper: 'Final step—we match your time zone to a live VANVITA specialist.',
    options: [
      {
        value: 'europe-online',
        label: 'Europe (GMT / CET) · Live Online',
        detail: 'Morning & evening European slots from London or Zurich teachers.',
      },
      {
        value: 'usa-online',
        label: 'USA (EST / CST / PST) · Live Online',
        detail: 'US morning & midday sessions synchronized seamlessly across states.',
      },
      {
        value: 'india-retreat',
        label: 'India Retreats · Licensed Partner Stay',
        detail: '4–7 night restorative retreats in India alongside online prep.',
      },
      {
        value: 'free-intro-first',
        label: 'Complimentary Free Intro first',
        detail: 'Meet your matched specialist for a relaxed 25-min intro session.',
      },
    ],
  },
];

export function YogaSpecialistFinder({
  collapsible = false,
  onBookRecommendation,
  onNavigate,
}: YogaSpecialistFinderProps) {
  const {
    cms: { specialists, yogaStyles, siteContent },
  } = useVanvitaCms();
  const [isExpanded, setIsExpanded] = useState(!collapsible);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<YogaFinderAnswers>(INITIAL_ANSWERS);

  useEffect(() => {
    if (!collapsible) return;
    const handleOpen = () => setIsExpanded(true);
    window.addEventListener('vanvita:open-finder', handleOpen);
    return () => window.removeEventListener('vanvita:open-finder', handleOpen);
  }, [collapsible]);
  const [recommendation, setRecommendation] =
    useState<YogaFinderRecommendation | null>(null);

  const currentStep = FINDER_STEPS[stepIndex];
  const currentAnswer = answers[currentStep.key];

  const handleSelectOption = (value: string) => {
    const updated = {
      ...answers,
      [currentStep.key]: value,
    } as YogaFinderAnswers;
    setAnswers(updated);

    if (stepIndex < FINDER_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setRecommendation(
        computeYogaFinderRecommendation(updated, yogaStyles, specialists)
      );
    }
  };

  const handleReset = () => {
    setAnswers(INITIAL_ANSWERS);
    setRecommendation(null);
    setStepIndex(0);
  };

  const matchedMaster = recommendation
    ? specialists.find((m) => m.id === recommendation.specialistId) ||
      specialists[0]
    : null;

  return (
    <SectionEntrance id="yoga-finder" className="relative py-10 sm:py-14 lg:py-18">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <span className="inline-flex items-center gap-1.5 font-display tracking-[0.18em] uppercase text-[11px] font-semibold text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/20 px-3.5 py-1.5 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#E8508A]" />
              <span>{siteContent.finderEyebrow}</span>
            </span>
            <h2 className="font-serif text-[28px] sm:text-[42px] font-normal leading-[1.08] tracking-[-0.02em] text-[#3B2314]">
              {siteContent.finderTitlePrefix}{' '}
              <span className="font-cursive text-[40px] sm:text-[58px] text-[#E8508A] font-normal leading-none">
                {siteContent.finderTitleAccent}
              </span>{' '}
              {siteContent.finderTitleSuffix}
            </h2>
            {!collapsible && (
              <p className="text-[15px] leading-[1.65] text-[#6E5343] mt-2.5">
                {siteContent.finderSubtitle}
              </p>
            )}
          </div>
        </RevealOnScroll>

        {collapsible && !isExpanded ? (
          <div className="max-w-4xl mx-auto bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4 text-left">
              <div className="w-14 h-14 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 text-[#752D43] flex items-center justify-center shrink-0">
                <SvgLotusMeditation className="w-9 h-9" />
              </div>
              <div>
                <p className="font-serif text-[19px] sm:text-[22px] text-[#3B2314] leading-snug">
                  Need a deeper 5-step match?
                </p>
                <p className="text-[13px] text-[#6E5343]">
                  Optional full matching across all 13 yoga styles &amp; senior specialists.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FAF6F3] hover:bg-[#752D43] text-[#752D43] hover:text-white border border-[#752D43]/25 text-[13.5px] font-semibold transition-colors cursor-pointer shrink-0 min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>Expand 5-Step Matcher</span>
            </button>
          </div>
        ) : (
        <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-[#D8CEC4] soft-card-shadow overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Minimal Step Rail */}
            <div className="lg:col-span-4 bg-[#FAF6F3] border-b lg:border-b-0 lg:border-r border-[#E8E0D7] p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-4 lg:gap-8">
              <div>
                <p className="text-[12px] font-display tracking-[0.16em] uppercase font-semibold text-[#752D43] mb-2">
                  Mind &amp; Body Matching
                </p>
                <p className="hidden lg:block text-[14px] leading-[1.65] text-[#6E5343] mb-6">
                  Whether you need desk posture relief, nervous-system calm, deeper sleep,
                  or postpartum support, each choice refines your personal plan.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2 lg:space-y-0.5">
                  {FINDER_STEPS.map((step, idx) => {
                    const isCompleted = Boolean(answers[step.key]);
                    const isCurrent = !recommendation && idx === stepIndex;
                    return (
                      <button
                        key={step.key}
                        type="button"
                        onClick={() => {
                          if (recommendation) setRecommendation(null);
                          if (idx <= stepIndex || isCompleted) setStepIndex(idx);
                        }}
                        disabled={!isCompleted && idx > stepIndex}
                        className={`w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-left text-[12.5px] sm:text-[13px] transition-colors ${
                          idx === FINDER_STEPS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                        } ${
                          isCurrent
                            ? 'bg-[#752D43] text-[#FAF6F3] font-medium'
                            : isCompleted
                              ? 'bg-white border border-[#D8CEC4] text-[#3B2314] hover:border-[#752D43]/40 cursor-pointer'
                              : 'text-[#8A7367] cursor-not-allowed'
                        }`}
                      >
                        <span>
                          <span className="tabular-nums-mono mr-2 opacity-80">
                            {step.stepNumber}.
                          </span>
                          {step.shortTitle}
                        </span>
                        <span className="text-[11.5px]">
                          {isCompleted ? '✓' : isCurrent ? 'Active' : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8E0D7] text-[12.5px] text-[#6E5343]">
                Covers all <strong className="font-medium text-[#3B2314]">13 VANVITA yoga styles</strong> &amp; live EU / USA / India time zones.
              </div>
            </div>

            {/* Right Interactive Quiz / Matched Result */}
            <div className="lg:col-span-8 p-5 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                {!recommendation ? (
                  <motion.div
                    key={`finder-step-${stepIndex}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E8E0D7]">
                      <div className="flex items-center gap-2.5">
                        <span className="tabular-nums-mono text-[12px] font-medium text-[#752D43]">
                          Step {currentStep.stepNumber} / 05
                        </span>
                        <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-[#FBF0F2] text-[#752D43] font-medium">
                          {currentStep.badge}
                        </span>
                      </div>

                      <div className="w-28 sm:w-36 h-1.5 rounded-full bg-[#EAE1DA] overflow-hidden">
                        <div
                          className="h-full bg-[#752D43] rounded-full transition-all duration-300"
                          style={{
                            width: `${((stepIndex + 1) / FINDER_STEPS.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div>
                        <h3 className="font-serif text-[25px] sm:text-[30px] font-normal text-[#3B2314] leading-snug mb-2">
                          {currentStep.question}
                        </h3>
                        <p className="text-[14px] text-[#6E5343]">
                          {currentStep.helper}
                        </p>
                      </div>
                      <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-[#FBF0F2] border border-[#752D43]/15 text-[#752D43] items-center justify-center shrink-0">
                        {stepIndex === 0 ? (
                          <SvgBalancePose className="w-9 h-9" />
                        ) : stepIndex === 1 ? (
                          <SvgLotusMeditation className="w-9 h-9" />
                        ) : stepIndex === 2 ? (
                          <SvgBreathWave className="w-9 h-9" />
                        ) : stepIndex === 3 ? (
                          <SvgCircadianSchedule className="w-9 h-9" />
                        ) : (
                          <SvgLotusLeaves className="w-9 h-9" />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {currentStep.options.map((opt, idx) => {
                        const isSelected = currentAnswer === opt.value;
                        const spanFull =
                          currentStep.options.length % 2 === 1 &&
                          idx === currentStep.options.length - 1;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectOption(opt.value)}
                            className={`text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-1.5 ${
                              spanFull ? 'sm:col-span-2' : ''
                            } ${
                              isSelected
                                ? 'bg-[#752D43] border-[#752D43] text-[#FAF6F3] shadow-sm'
                                : 'bg-[#FAF6F3] border-[#D8CEC4] hover:border-[#752D43]/45 hover:bg-[#FBF0F2]/55 text-[#3B2314]'
                            }`}
                          >
                            <span className="text-[14.5px] font-medium leading-snug">
                              {opt.label}
                            </span>
                            <span
                              className={`text-[12.5px] leading-relaxed ${
                                isSelected ? 'text-[#F2EAE5]/85' : 'text-[#6E5343]'
                              }`}
                            >
                              {opt.detail}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-7 pt-5 border-t border-[#E8E0D7] flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                        disabled={stepIndex === 0}
                        className="inline-flex items-center gap-2 text-[13px] font-medium text-[#6E5343] hover:text-[#3B2314] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer py-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      {currentAnswer && (
                        <button
                          type="button"
                          onClick={() => {
                            if (stepIndex < FINDER_STEPS.length - 1) {
                              setStepIndex((prev) => prev + 1);
                            } else {
                              setRecommendation(
                                computeYogaFinderRecommendation(
                                  answers,
                                  yogaStyles,
                                  specialists
                                )
                              );
                            }
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors cursor-pointer"
                        >
                          <span>
                            {stepIndex === FINDER_STEPS.length - 1
                              ? 'See My Match'
                              : 'Next Step'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="finder-result"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#E8E0D7]">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#752D43]">
                        <CheckCircle2 className="w-4 h-4 text-[#E8508A]" />
                        <span>Your Tailored Yoga &amp; Specialist Match</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#6E5343] hover:text-[#3B2314] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Quiz</span>
                      </button>
                    </div>

                    {/* Matched Yoga Style + Complementary Mind Practice */}
                    <div className="mb-6">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="px-3 py-1 rounded-full bg-[#752D43] text-[#FAF6F3] text-[12px] font-medium">
                          {recommendation.primaryStyle.name}
                        </span>
                        <span className="text-[12px] text-[#6E5343]">+</span>
                        <span className="px-3 py-1 rounded-full bg-[#FBF0F2] border border-[#752D43]/20 text-[#752D43] text-[12px] font-medium">
                          {recommendation.complementaryPractice.name}
                        </span>
                      </div>

                      <h3 className="font-serif text-[26px] sm:text-[32px] font-normal text-[#3B2314] leading-tight mb-2">
                        {recommendation.programTitle}
                      </h3>
                      <p className="text-[13.5px] text-[#752D43] font-medium">
                        {recommendation.programCategory} · {recommendation.programCadence}
                      </p>
                    </div>

                    {/* Physical & Mental Impact Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7]">
                        <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#752D43] mb-1.5">
                          <HeartHandshake className="w-4 h-4" />
                          <span>For Your Body</span>
                        </p>
                        <p className="text-[13.5px] leading-relaxed text-[#51372E]">
                          {recommendation.physicalBenefit}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FBF0F2]/70 border border-[#752D43]/15">
                        <p className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#752D43] mb-1.5">
                          <Brain className="w-4 h-4" />
                          <span>For Your Mind</span>
                        </p>
                        <p className="text-[13.5px] leading-relaxed text-[#51372E]">
                          {recommendation.mentalBenefit}
                        </p>
                      </div>
                    </div>

                    {/* Matched Specialist Spotlight */}
                    {matchedMaster && (
                      <div className="p-5 rounded-2xl bg-[#FAF6F3] border border-[#D8CEC4] flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAE1DA] shrink-0 border border-[#D8CEC4]">
                          <ResilientImage
                            src={matchedMaster.imageUrl}
                            alt={matchedMaster.imageAlt}
                            fallbackTitle={matchedMaster.name}
                            className="w-full h-full object-cover object-[50%_20%]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#752D43]">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Matched Specialist</span>
                            </span>
                            <span className="text-[12px] text-[#6E5343]">
                              · {matchedMaster.baseCity} · {matchedMaster.yearsExperience} yrs exp
                            </span>
                          </div>
                          <p className="text-[17px] font-medium text-[#3B2314]">
                            {matchedMaster.name}
                          </p>
                          <p className="text-[13px] text-[#6E5343] leading-relaxed mt-1">
                            {recommendation.specialistReason}
                          </p>
                        </div>
                      </div>
                    )}

                    {(recommendation.primaryStyle.id === 'therapeutic' ||
                      recommendation.primaryStyle.id === 'prenatal-postpartum') && (
                      <p className="text-[12px] text-[#6E5343] mb-5 italic">
                        Teacher-led wellbeing support tailored gently to your comfort
                        (non-medical guidance).
                      </p>
                    )}

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onBookRecommendation(recommendation, answers)
                        }
                        className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-[13.5px] font-medium text-[#FAF6F3] bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          Book Free Intro with {matchedMaster?.name.split(' ')[0]}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate(recommendation.suggestedRoute)}
                        className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-[13.5px] font-medium text-[#51372E] bg-[#FAF6F3] hover:bg-[#EAE1DA] border border-[#D8CEC4] rounded-full transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Explore Full Pathway</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        )}
      </div>
    </SectionEntrance>
  );
}
