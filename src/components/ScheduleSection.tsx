'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { GLOBAL_TIMEZONES, LIVE_SCHEDULE_CLASSES } from '../data/vanvitaData';
import { LiveScheduleClass, TimezoneOption } from '../types/vanvita';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';

interface ScheduleSectionProps {
  onBookClass: (classItem: LiveScheduleClass, timezoneLabel: string) => void;
}

const MODALITIES: Array<'All' | LiveScheduleClass['modality']> = [
  'All',
  'Yoga',
  'Meditation',
  'Breathwork',
  'HerWAY Pilot',
];

function formatClassTime(utcHour: number, utcMinute: number, iana: string): string {
  try {
    const sample = new Date(Date.UTC(2026, 9, 12, utcHour, utcMinute, 0));
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: iana,
      timeZoneName: 'short',
    }).format(sample);
  } catch {
    return `${String(utcHour).padStart(2, '0')}:${String(utcMinute).padStart(2, '0')} UTC`;
  }
}

export function ScheduleSection({ onBookClass }: ScheduleSectionProps) {
  const [selectedTz, setSelectedTz] = useState<TimezoneOption>(GLOBAL_TIMEZONES[0]);
  const [timezoneOptions, setTimezoneOptions] = useState<TimezoneOption[]>(GLOBAL_TIMEZONES);
  const [showTzSwitcher, setShowTzSwitcher] = useState(false);
  const [modalityFilter, setModalityFilter] = useState<'All' | LiveScheduleClass['modality']>('All');

  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const cityLabel = detected.split('/').pop()?.replace(/_/g, ' ') || 'Device Time';
      const deviceTz: TimezoneOption = {
        id: 'device',
        city: cityLabel,
        regionLabel: 'Synced to device',
        iana: detected,
      };
      setSelectedTz(deviceTz);
      setTimezoneOptions([deviceTz, ...GLOBAL_TIMEZONES.filter((tz) => tz.iana !== detected)]);
    } catch {
      // Keep default fallback when Intl timeZone is unavailable
    }
  }, []);

  const filteredClasses = useMemo(() => {
    if (modalityFilter === 'All') return LIVE_SCHEDULE_CLASSES;
    return LIVE_SCHEDULE_CLASSES.filter((c) => c.modality === modalityFilter);
  }, [modalityFilter]);

  return (
    <SectionEntrance
      id="schedule"
      immediate
      className="relative pt-24 pb-16 lg:py-24 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/4 w-[440px] h-[440px] rounded-full bg-[#752D43]/10 blur-[110px] animate-blob-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-[440px] h-[440px] rounded-full bg-[#F5EAE8]/75 blur-[105px] animate-blob-slow-reverse"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FBF0F2] border border-[#752D43]/20 text-[#752D43] tabular-nums-mono text-[10.5px] uppercase tracking-[0.15em] mb-3.5">
                Live Class Schedule
              </span>
              <h1 className="text-[34px] sm:text-[48px] font-normal leading-[1.06] tracking-[-0.025em] text-[#3B2314]">
                Sessions timed cleanly for your{' '}
                <span className="font-cursive text-[48px] sm:text-[64px] text-[#752D43] font-normal leading-none">
                  day.
                </span>
              </h1>
            </div>

            <p className="text-[14.5px] leading-[1.65] text-[#6E5343] max-w-md">
              All class times automatically sync to your device clock—pick a practice below to
              reserve your spot in seconds.
            </p>
          </div>
        </RevealOnScroll>

        {/* Clean Device Sync Pill + Modality Filter */}
        <RevealOnScroll delay={0.08}>
          <div className="bg-white rounded-[1.75rem] border border-[#D8CEC4] soft-card-shadow p-4 sm:p-5 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF6F3] border border-[#D8CEC4] text-[12.5px] text-[#3B2314]">
                <Clock className="w-3.5 h-3.5 text-[#752D43]" />
                <span>
                  Device clock: <strong className="font-medium">{selectedTz.city}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowTzSwitcher((prev) => !prev)}
                  className="ml-1 inline-flex items-center gap-1 text-[#752D43] hover:underline font-medium cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{showTzSwitcher ? 'Hide' : 'Change'}</span>
                </button>
              </span>

              {showTzSwitcher && (
                <select
                  aria-label="Preview schedule in custom timezone"
                  value={selectedTz.iana}
                  onChange={(e) => {
                    const next = timezoneOptions.find((tz) => tz.iana === e.target.value);
                    if (next) setSelectedTz(next);
                  }}
                  className="px-3.5 py-1.5 text-[12.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                >
                  {timezoneOptions.map((tz) => (
                    <option key={tz.iana} value={tz.iana}>
                      {tz.city} ({tz.iana})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-[#EAE1DA] rounded-2xl sm:rounded-full">
              {MODALITIES.map((mod) => {
                const isActive = mod === modalityFilter;
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setModalityFilter(mod)}
                    className={`relative px-3 py-1.5 text-[12px] font-medium rounded-xl sm:rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                      isActive ? 'text-[#FAF6F3]' : 'text-[#6E5343] hover:text-[#3B2314]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="scheduleModalityPill"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 bg-[#752D43] rounded-xl sm:rounded-full"
                      />
                    )}
                    <span className="relative z-10">{mod}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>

        {/* Timetable Cards */}
        <div className="space-y-3.5">
          {filteredClasses.map((cls, idx) => {
            const localTime = formatClassTime(cls.utcHour, cls.utcMinute, selectedTz.iana);
            const isHerWay = cls.modality === 'HerWAY Pilot';
            return (
              <RevealOnScroll key={cls.id} delay={idx * 0.04}>
                <motion.article
                  whileHover={{ scale: 1.01, y: -2 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white rounded-[1.5rem] border border-[#D8CEC4] hover:border-[#752D43]/40 soft-card-shadow p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div
                      className={`px-4 py-2.5 rounded-2xl min-w-[150px] shrink-0 ${
                        isHerWay ? 'bg-[#FBF0F2]' : 'bg-[#FAF6F3] border border-[#E8E0D7]'
                      }`}
                    >
                      <p className="tabular-nums-mono text-[11px] uppercase tracking-[0.1em] text-[#6E5343]">
                        {cls.dayOfWeek} · {cls.durationMinutes} min
                      </p>
                      <p className="tabular-nums-mono text-[15.5px] font-semibold text-[#3B2314] mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#752D43] shrink-0" />
                        <span>{localTime}</span>
                      </p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] mb-1">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-medium ${
                            isHerWay
                              ? 'bg-[#FBF0F2] text-[#752D43]'
                              : 'bg-[#EAE1DA] text-[#752D43]'
                          }`}
                        >
                          {cls.modality}
                        </span>
                        <span className="text-[#6E5343]">{cls.level}</span>
                      </div>

                      <h2 className="text-[18px] sm:text-[19px] font-medium text-[#3B2314] leading-snug">
                        {cls.title}
                      </h2>
                      <p className="text-[13px] text-[#6E5343] mt-0.5">
                        With <span className="text-[#3B2314] font-medium">{cls.expertName}</span>
                      </p>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onBookClass(cls, localTime)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-white bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                  >
                    <span>Book Session</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.button>
                </motion.article>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </SectionEntrance>
  );
}
