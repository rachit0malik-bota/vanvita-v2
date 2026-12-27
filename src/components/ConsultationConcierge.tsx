'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import {
  BUSINESS_PROGRAMS,
  COACHING_DISCIPLINES,
  CONSULTATION_UTC_HOURS,
  GLOBAL_TIMEZONES,
  RETREAT_RESIDENCIES,
} from '../data/vanvitaData';
import {
  ConciergeDraft,
  InquiryType,
  SavedInquiry,
  TimezoneOption,
} from '../types/vanvita';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';

interface ConsultationConciergeProps {
  draft: ConciergeDraft;
  onClearDraftContext: () => void;
  savedInquiries: SavedInquiry[];
  onSubmitInquiry: (inquiry: SavedInquiry, replacingId?: string) => void;
  onOpenInquiries: () => void;
}

function getDeviceTimezone(): TimezoneOption {
  try {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const cityLabel = detected.split('/').pop()?.replace(/_/g, ' ') || 'Device Time';
    return {
      id: 'device',
      city: cityLabel,
      regionLabel: 'Synced to device',
      iana: detected,
    };
  } catch {
    return GLOBAL_TIMEZONES[0];
  }
}

function buildUpcomingDates(daysCount = 7): Date[] {
  const dates: Date[] = [];
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  for (let i = 1; i <= daysCount; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    dates.push(d);
  }
  return dates;
}

function formatInTimezone(
  date: Date,
  iana: string,
  options: Intl.DateTimeFormatOptions
): string {
  try {
    return new Intl.DateTimeFormat('en-US', { ...options, timeZone: iana }).format(date);
  } catch {
    return date.toUTCString();
  }
}

export function ConsultationConcierge({
  draft,
  onClearDraftContext,
  savedInquiries,
  onSubmitInquiry,
  onOpenInquiries,
}: ConsultationConciergeProps) {
  const {
    cms: { specialists },
  } = useVanvitaCms();
  const deviceTz = useMemo(() => getDeviceTimezone(), []);
  const timezoneOptions = useMemo(() => {
    const hasDevice = GLOBAL_TIMEZONES.some((tz) => tz.iana === deviceTz.iana);
    return hasDevice ? [deviceTz, ...GLOBAL_TIMEZONES.filter((tz) => tz.iana !== deviceTz.iana)] : [deviceTz, ...GLOBAL_TIMEZONES];
  }, [deviceTz]);

  const upcomingDates = useMemo(() => buildUpcomingDates(7), []);

  const [selectedTz, setSelectedTz] = useState<TimezoneOption>(deviceTz);
  const [showTzSwitcher, setShowTzSwitcher] = useState(false);
  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  const [inquiryType, setInquiryType] = useState<InquiryType>(draft.inquiryType);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>(
    draft.disciplineId || COACHING_DISCIPLINES[0].id
  );
  const [selectedMasterId, setSelectedMasterId] = useState<string>(
    draft.masterId || specialists[0]?.id || 'ananya-deshmukh'
  );
  const [selectedRetreatId, setSelectedRetreatId] = useState<string>(
    draft.retreatId || RETREAT_RESIDENCIES[0].id
  );
  const [selectedSuiteId, setSelectedSuiteId] = useState<string>(
    draft.suiteId || RETREAT_RESIDENCIES[0].suites[0].id
  );
  const [selectedBusinessProgramId, setSelectedBusinessProgramId] = useState<string>(
    draft.businessProgramId || BUSINESS_PROGRAMS[0].id
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    upcomingDates[0].toISOString().slice(0, 10)
  );
  const [selectedSlotUtcIso, setSelectedSlotUtcIso] = useState<string>('');
  const [selectedProgramFocus, setSelectedProgramFocus] = useState<string>(
    'Live Group Sessions (Yoga, Meditation & Breathwork)'
  );
  const [herWayStage, setHerWayStage] = useState<string>(
    '0–3 Months Postpartum (Gentle Breath & Rest)'
  );

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [recentConfirmation, setRecentConfirmation] = useState<SavedInquiry | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNowClock(new Date()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setInquiryType(draft.inquiryType);
    if (draft.disciplineId) setSelectedDisciplineId(draft.disciplineId);
    if (draft.masterId) setSelectedMasterId(draft.masterId);
    if (draft.retreatId) {
      setSelectedRetreatId(draft.retreatId);
      const ret = RETREAT_RESIDENCIES.find((r) => r.id === draft.retreatId);
      if (draft.suiteId) {
        setSelectedSuiteId(draft.suiteId);
      } else if (ret) {
        setSelectedSuiteId(ret.suites[0].id);
      }
    }
    if (draft.businessProgramId) {
      setSelectedBusinessProgramId(draft.businessProgramId);
    }
    if (draft.prefilledNotes !== undefined) {
      setNotes(draft.prefilledNotes);
    }
    if (draft.contextLabel || draft.reschedulingInquiryId) {
      setRecentConfirmation(null);
    }
  }, [draft]);

  const activeRetreat =
    RETREAT_RESIDENCIES.find((r) => r.id === selectedRetreatId) || RETREAT_RESIDENCIES[0];

  const bookedSlotsSet = useMemo(() => {
    return new Set(
      savedInquiries
        .filter(
          (inq) =>
            inq.status === 'confirmed' && inq.id !== draft.reschedulingInquiryId
        )
        .map((inq) => inq.slotUtcIso)
    );
  }, [savedInquiries, draft.reschedulingInquiryId]);

  const timeSlotsForDay = useMemo(() => {
    const [year, month, day] = selectedDateIso.split('-').map(Number);
    return CONSULTATION_UTC_HOURS.map((utcHour) => {
      const slotDate = new Date(Date.UTC(year, month - 1, day, utcHour, 0, 0));
      const utcIso = slotDate.toISOString();
      const localLabel = formatInTimezone(slotDate, selectedTz.iana, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      return {
        utcIso,
        localLabel,
        isBooked: bookedSlotsSet.has(utcIso),
      };
    });
  }, [selectedDateIso, selectedTz.iana, bookedSlotsSet]);

  useEffect(() => {
    const stillValid = timeSlotsForDay.some(
      (s) => s.utcIso === selectedSlotUtcIso && !s.isBooked
    );
    if (!stillValid) {
      const firstOpen = timeSlotsForDay.find((s) => !s.isBooked);
      setSelectedSlotUtcIso(firstOpen ? firstOpen.utcIso : '');
    }
  }, [timeSlotsForDay, selectedSlotUtcIso]);

  const liveLocalClock = formatInTimezone(nowClock, selectedTz.iana, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  });

  const activeInquiryCount = savedInquiries.filter((i) => i.status === 'confirmed').length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!clientName.trim() || clientName.trim().length < 2) {
      nextErrors.clientName = 'Please enter your name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clientEmail.trim())) {
      nextErrors.clientEmail = 'Please enter a valid email address.';
    }
    if (!selectedSlotUtcIso) {
      nextErrors.slot = 'Please pick an open time slot.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const slotDate = new Date(selectedSlotUtcIso);
    const formattedLocalDate = formatInTimezone(slotDate, selectedTz.iana, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedLocalTime = formatInTimezone(slotDate, selectedTz.iana, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    });

    const discipline = COACHING_DISCIPLINES.find((d) => d.id === selectedDisciplineId);
    const master = specialists.find((m) => m.id === selectedMasterId);
    const suite = activeRetreat.suites.find((s) => s.id === selectedSuiteId);
    const businessProgram = BUSINESS_PROGRAMS.find((b) => b.id === selectedBusinessProgramId);

    const subjectTitle =
      inquiryType === 'free-intro'
        ? `Free Intro Session — ${selectedProgramFocus}`
        : inquiryType === 'herway-pilot'
          ? `HerWAY Supervised Pilot (${herWayStage})`
          : inquiryType === 'retreat-hold'
            ? activeRetreat.title
            : inquiryType === 'business-program'
              ? businessProgram?.title || 'Corporate Burnout & Retreat Briefing'
              : discipline?.title || 'One-to-One Wellbeing Coaching';

    const referenceCode = `VV-${Math.floor(1000 + Math.random() * 9000)}`;
    const newInquiry: SavedInquiry = {
      id: draft.reschedulingInquiryId || `inq-${Date.now()}`,
      referenceCode,
      inquiryType,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      timezoneIana: selectedTz.iana,
      timezoneCity: selectedTz.city,
      dateIso: selectedDateIso,
      slotUtcIso: selectedSlotUtcIso,
      formattedLocalDate,
      formattedLocalTime,
      subjectTitle,
      preferredMasterName: master?.name || 'Any Available VANVITA Teacher',
      suiteName: inquiryType === 'retreat-hold' ? suite?.name : undefined,
      notes: notes.trim(),
      status: 'confirmed',
      createdAtIso: new Date().toISOString(),
    };

    onSubmitInquiry(newInquiry, draft.reschedulingInquiryId);
    setRecentConfirmation(newInquiry);
    setClientName('');
    setClientEmail('');
    setNotes('');
  };

  const getSubmitLabel = () => {
    if (draft.reschedulingInquiryId) return 'Confirm New Time';
    switch (inquiryType) {
      case 'free-intro':
        return 'Confirm Free Intro';
      case 'herway-pilot':
        return 'Request HerWAY Intro';
      case 'business-program':
        return 'Request Team Briefing';
      case 'retreat-hold':
        return 'Request Retreat Info';
      default:
        return 'Book 1-on-1 Session';
    }
  };

  return (
    <SectionEntrance id="concierge" className="relative pt-24 pb-16 lg:py-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/4 w-[420px] h-[420px] rounded-full bg-[#752D43]/10 blur-[110px] animate-blob-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-[#F5EAE8]/75 blur-[105px] animate-blob-slow-reverse"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
        <RevealOnScroll>
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-[12.5px] font-medium text-[#752D43] mb-2">
              Quick Session Booking
            </p>
            <h2 className="font-serif text-[32px] sm:text-[46px] font-normal leading-[1.08] tracking-[-0.02em] text-[#3B2314] mb-3">
              Book on{' '}
              <span className="font-cursive text-[46px] sm:text-[62px] text-[#752D43] font-normal leading-none">
                your
              </span>{' '}
              device clock.
            </h2>
            <p className="text-[14.5px] leading-[1.6] text-[#6E5343]">
              All open times adjust automatically to your current device time—just pick a day, tap a time, and confirm.
            </p>

            {/* Clean Device Time Pill + Optional Switch */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-[12px] sm:text-[12.5px]">
              <span className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-white px-3.5 py-2 rounded-full border border-[#D8CEC4] text-[#3B2314]">
                <Clock className="w-3.5 h-3.5 text-[#752D43] shrink-0" />
                <span className="whitespace-nowrap">Device time:</span>
                <strong className="tabular-nums-mono font-medium whitespace-nowrap">{liveLocalClock}</strong>
                <button
                  type="button"
                  onClick={() => setShowTzSwitcher((prev) => !prev)}
                  className="ml-1 inline-flex items-center gap-1 text-[#752D43] hover:underline font-medium cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{showTzSwitcher ? 'Hide' : 'Change'}</span>
                </button>
              </span>

              {activeInquiryCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenInquiries}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-[#752D43] bg-[#FBF0F2] border border-[#752D43]/25 hover:border-[#752D43] rounded-full transition-colors cursor-pointer"
                >
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  <span>
                    My Bookings (<span className="tabular-nums-mono">{activeInquiryCount}</span>)
                  </span>
                </button>
              )}
            </div>

            {showTzSwitcher && (
              <div className="mt-3 max-w-xs mx-auto">
                <select
                  aria-label="Select custom timezone"
                  value={selectedTz.iana}
                  onChange={(e) => {
                    const next = timezoneOptions.find((tz) => tz.iana === e.target.value);
                    if (next) setSelectedTz(next);
                  }}
                  className="w-full px-4 py-2 text-[13px] text-[#3B2314] bg-white border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                >
                  {timezoneOptions.map((tz) => (
                    <option key={tz.iana} value={tz.iana}>
                      {tz.city} ({tz.iana})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={0.08}>
          <div className="bg-white/95 backdrop-blur-md border border-[#D8CEC4] rounded-[2rem] sm:rounded-[2.5rem] soft-card-shadow p-5 sm:p-8 lg:p-10">
            {draft.contextLabel && (
              <div className="mb-6 px-4 py-2.5 bg-[#FBF0F2] border border-[#752D43]/20 rounded-full flex items-center justify-between gap-3 text-[12.5px]">
                <div className="truncate">
                  <span className="text-[#5A1E31] mr-1.5 font-medium">Selected plan:</span>
                  <span className="font-semibold text-[#3B2314]">{draft.contextLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={onClearDraftContext}
                  aria-label="Clear pre-filled selection"
                  className="inline-flex items-center gap-1 text-[#752D43] hover:text-[#3B2314] cursor-pointer shrink-0 font-medium"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            )}

            {recentConfirmation && (
              <div
                role="status"
                className="mb-7 p-5 sm:p-6 bg-[#2A170C] text-[#FAF6F3] rounded-2xl border border-[#752D43]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[12.5px] text-[#FF9EBA]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Session Confirmed</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-mono">{recentConfirmation.referenceCode}</span>
                  </div>
                  <p className="text-[18px] sm:text-[20px] font-medium leading-snug">
                    {recentConfirmation.subjectTitle}
                  </p>
                  <p className="text-[13px] text-[#F2EAE5]/85">
                    {recentConfirmation.formattedLocalDate} at{' '}
                    <span className="tabular-nums-mono font-medium">
                      {recentConfirmation.formattedLocalTime}
                    </span>{' '}
                    · Sent to {recentConfirmation.clientEmail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenInquiries}
                  className="px-5 py-2.5 text-[13px] font-medium bg-[#752D43] text-white hover:bg-[#5A1E31] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  Manage Bookings
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6 sm:space-y-7">
              {/* Step 1: Compact Session Type + Guide */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-[#3B2314]">
                    1. Session &amp; Teacher
                  </span>
                  <div className="grid grid-cols-2 sm:inline-flex gap-1 p-1 bg-[#EAE1DA] rounded-2xl sm:rounded-full">
                    {(
                      [
                        { id: 'free-intro', label: 'Free Intro' },
                        { id: 'consultation', label: '1-on-1' },
                        { id: 'herway-pilot', label: 'HerWAY' },
                        { id: 'business-program', label: 'For Business' },
                      ] as Array<{ id: InquiryType; label: string }>
                    ).map((tabOption) => {
                      const isSelected =
                        inquiryType === tabOption.id ||
                        (inquiryType === 'retreat-hold' && tabOption.id === 'business-program');
                      return (
                        <button
                          key={tabOption.id}
                          type="button"
                          onClick={() => setInquiryType(tabOption.id)}
                          className={`relative py-2 px-3.5 text-[12px] sm:text-[12.5px] font-medium rounded-xl sm:rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'text-[#FAF6F3]'
                              : 'text-[#6E5343] hover:text-[#3B2314]'
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="conciergePurposePill"
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute inset-0 bg-[#51372E] rounded-xl sm:rounded-full"
                            />
                          )}
                          <span className="relative z-10">{tabOption.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="session-detail-select"
                      className="block text-[12.5px] font-medium text-[#6E5343] mb-1.5"
                    >
                      {inquiryType === 'free-intro'
                        ? 'Focus'
                        : inquiryType === 'herway-pilot'
                          ? 'Postpartum Stage'
                          : inquiryType === 'consultation'
                            ? 'Coaching Focus'
                            : inquiryType === 'business-program'
                              ? 'Team Option'
                              : 'Retreat Option'}
                    </label>
                    {inquiryType === 'free-intro' ? (
                      <select
                        id="session-detail-select"
                        value={selectedProgramFocus}
                        onChange={(e) => setSelectedProgramFocus(e.target.value)}
                        className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        <option value="Live Group Sessions (Yoga, Meditation & Breathwork)">
                          Live Group Yoga &amp; Breathwork
                        </option>
                        <option value="7 / 21 / 30-Day Guided Challenges">
                          7 / 21 / 30-Day Challenges
                        </option>
                        <option value="One-to-One Personal Coaching">
                          One-to-One Coaching
                        </option>
                      </select>
                    ) : inquiryType === 'herway-pilot' ? (
                      <select
                        id="session-detail-select"
                        value={herWayStage}
                        onChange={(e) => setHerWayStage(e.target.value)}
                        className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        <option value="0–3 Months Postpartum (Gentle Breath & Rest)">
                          0–3 Months Postpartum
                        </option>
                        <option value="3–9 Months Postpartum (Mindful Mobility)">
                          3–9 Months Postpartum
                        </option>
                        <option value="9+ Months (Daily Energy & Rhythm)">
                          9+ Months Postpartum
                        </option>
                        <option value="Expecting Mother (Joining Next Cohort)">
                          Expecting · Next Cohort
                        </option>
                      </select>
                    ) : inquiryType === 'consultation' ? (
                      <select
                        id="session-detail-select"
                        value={selectedDisciplineId}
                        onChange={(e) => setSelectedDisciplineId(e.target.value)}
                        className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        {COACHING_DISCIPLINES.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.shortTitle}
                          </option>
                        ))}
                      </select>
                    ) : inquiryType === 'business-program' ? (
                      <select
                        id="session-detail-select"
                        value={selectedBusinessProgramId}
                        onChange={(e) => setSelectedBusinessProgramId(e.target.value)}
                        className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        {BUSINESS_PROGRAMS.map((bp) => (
                          <option key={bp.id} value={bp.id}>
                            {bp.title}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        id="session-detail-select"
                        value={selectedRetreatId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedRetreatId(nextId);
                          const ret = RETREAT_RESIDENCIES.find((r) => r.id === nextId);
                          if (ret) setSelectedSuiteId(ret.suites[0].id);
                        }}
                        className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        {RETREAT_RESIDENCIES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="intro-master-select"
                      className="block text-[12.5px] font-medium text-[#6E5343] mb-1.5"
                    >
                      Teacher
                    </label>
                    <select
                      id="intro-master-select"
                      value={selectedMasterId}
                      onChange={(e) => setSelectedMasterId(e.target.value)}
                      className="w-full px-4 py-2.5 text-[13.5px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                    >
                      {specialists.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} — {m.role.split('·')[0].trim()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 2: Clean Date Strip + Device-Synced Times */}
              <div className="pt-5 border-t border-[#E8E0D7] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#3B2314]">
                    2. Pick a Day &amp; Time
                  </span>
                  <span className="text-[12px] text-[#752D43] font-medium">
                    Shown in your local time
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {upcomingDates.map((dateObj) => {
                    const iso = dateObj.toISOString().slice(0, 10);
                    const isSelected = iso === selectedDateIso;
                    const weekday = formatInTimezone(dateObj, 'UTC', { weekday: 'short' });
                    const dayNum = formatInTimezone(dateObj, 'UTC', { day: '2-digit' });
                    const monthShort = formatInTimezone(dateObj, 'UTC', { month: 'short' });

                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => setSelectedDateIso(iso)}
                        className={`py-2 px-1 rounded-2xl border text-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#752D43] bg-[#752D43] text-white'
                            : 'border-[#D8CEC4] bg-[#FAF6F3] text-[#3B2314] hover:bg-[#FBF0F2]'
                        }`}
                      >
                        <span
                          className={`block text-[10.5px] ${
                            isSelected ? 'text-white/80' : 'text-[#6E5343]'
                          }`}
                        >
                          {weekday}
                        </span>
                        <span className="tabular-nums-mono block text-[15px] font-semibold my-0.5">
                          {dayNum}
                        </span>
                        <span
                          className={`block text-[10.5px] ${
                            isSelected ? 'text-[#FF9EBA]' : 'text-[#8A7367]'
                          }`}
                        >
                          {monthShort}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {timeSlotsForDay.map((slot) => {
                    const isSelected = slot.utcIso === selectedSlotUtcIso;
                    return (
                      <button
                        key={slot.utcIso}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlotUtcIso(slot.utcIso)}
                        className={`py-2.5 px-3 rounded-xl border text-center transition-colors ${
                          slot.isBooked
                            ? 'border-[#D8CEC4] bg-[#EAE1DA]/50 text-[#8A7367] line-through cursor-not-allowed'
                            : isSelected
                              ? 'border-[#752D43] bg-[#FBF0F2] text-[#752D43] font-semibold cursor-pointer shadow-xs'
                              : 'border-[#D8CEC4] bg-[#FAF6F3] text-[#3B2314] hover:border-[#752D43]/50 cursor-pointer'
                        }`}
                      >
                        <span className="tabular-nums-mono text-[13px] whitespace-nowrap">
                          {slot.isBooked ? 'Booked' : slot.localLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.slot && (
                  <p className="flex items-center gap-1.5 text-[12px] text-[#752D43]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.slot}</span>
                  </p>
                )}
              </div>

              {/* Step 3: Name, Email & Confirm */}
              <div className="pt-5 border-t border-[#E8E0D7] space-y-4">
                <span className="block text-[13px] font-semibold text-[#3B2314]">
                  3. Where should we send your link?
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-[12.5px] font-medium text-[#6E5343] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        if (errors.clientName) {
                          setErrors((prev) => ({ ...prev, clientName: '' }));
                        }
                      }}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.clientName)}
                      className={`w-full px-4 py-2.5 text-[14px] text-[#3B2314] bg-[#FAF6F3] border rounded-full focus:outline-none ${
                        errors.clientName
                          ? 'border-[#752D43]'
                          : 'border-[#D8CEC4] focus:border-[#752D43]'
                      }`}
                    />
                    {errors.clientName && (
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#752D43]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.clientName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block text-[12.5px] font-medium text-[#6E5343] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => {
                        setClientEmail(e.target.value);
                        if (errors.clientEmail) {
                          setErrors((prev) => ({ ...prev, clientEmail: '' }));
                        }
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.clientEmail)}
                      className={`w-full px-4 py-2.5 text-[14px] text-[#3B2314] bg-[#FAF6F3] border rounded-full focus:outline-none ${
                        errors.clientEmail
                          ? 'border-[#752D43]'
                          : 'border-[#D8CEC4] focus:border-[#752D43]'
                      }`}
                    />
                    {errors.clientEmail && (
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#752D43]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.clientEmail}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="client-notes"
                    className="block text-[12.5px] font-medium text-[#6E5343] mb-1.5"
                  >
                    Goals or Injuries (Optional)
                  </label>
                  <textarea
                    id="client-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share anything helpful — posture pain, sleep goals, or experience level."
                    className="w-full px-4 py-2.5 text-[14px] text-[#3B2314] bg-[#FAF6F3] border border-[#D8CEC4] rounded-2xl focus:border-[#752D43] focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[12px] text-[#6E5343]">
                    No obligation or card required on intro sessions.
                  </p>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-[14px] font-semibold text-white bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[48px]"
                  >
                    {getSubmitLabel()}
                  </motion.button>
                </div>
              </div>
            </form>
          </div>
        </RevealOnScroll>
      </div>
    </SectionEntrance>
  );
}
