'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageCircle,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useVanvitaCms } from '../context/VanvitaCmsContext';
import { UserTime } from './UserTime';
import {
  getBrowserTimeZone,
  getTimeZoneDisplayName,
  getZonedParts,
  zonedTimeToUtcMs,
} from '../lib/availabilityTimezone';
import { buildBookingIcs, downloadBookingIcs } from '../lib/bookingIcs';
import {
  formatWhatsAppNumber,
  PHONE_COUNTRIES,
  validateWhatsAppNumber,
} from '../lib/phoneCountries';
import { formatUserTime } from '../lib/userTime';
import {
  ConciergeDraft,
  InquiryType,
  SavedInquiry,
} from '../types/vanvita';
import { RevealOnScroll, SectionEntrance } from './RevealOnScroll';
import { VanvitaLogo } from './VanvitaLogo';

interface ConsultationConciergeProps {
  draft: ConciergeDraft;
  onClearDraftContext: () => void;
  savedInquiries: SavedInquiry[];
  onSubmitInquiry: (inquiry: SavedInquiry, replacingId?: string) => void;
  onOpenInquiries: () => void;
}

interface Slot {
  startsAt: string;
  endsAt: string;
}

interface ConfirmationDetails {
  inquiry: SavedInquiry;
  endsAt: string;
  joinUrl: string | null;
}

type BookingStep = 1 | 2 | 3;
type TimeWindow = 'midnight' | 'morning' | 'afternoon' | 'evening';

const SUPPORT_OPTIONS: Array<{
  id: InquiryType;
  label: string;
  duration: string;
  description: string;
}> = [
  {
    id: 'free-intro',
    label: 'Free Intro',
    duration: '25 min',
    description: 'A complimentary first conversation to understand your goals.',
  },
  {
    id: 'consultation',
    label: '1-on-1',
    duration: '50 min',
    description: 'A private wellbeing session with your chosen expert.',
  },
  {
    id: 'herway-pilot',
    label: 'HerWAY',
    duration: '45 min',
    description: 'Gentle postpartum support in the supervised HerWAY pilot.',
  },
];

const TIME_WINDOWS: Array<{ id: TimeWindow; label: string; hint: string }> = [
  { id: 'midnight', label: 'Midnight', hint: '12:00 AM – 4:59 AM' },
  { id: 'morning', label: 'Morning', hint: '5:00 AM – 11:59 AM' },
  { id: 'afternoon', label: 'Afternoon', hint: '12:00 PM – 4:59 PM' },
  { id: 'evening', label: 'Evening', hint: '5:00 PM – 11:59 PM' },
];

const STEPS: Array<{ id: BookingStep; label: string }> = [
  { id: 1, label: 'Service & expert' },
  { id: 2, label: 'Date & time' },
  { id: 3, label: 'Details & confirm' },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_CLASS =
  'w-full px-5 py-3 text-[14px] text-[#3B2314] bg-white border rounded-full focus:outline-none placeholder:text-[#5C463C]';
const LABEL_CLASS = 'block text-[13px] font-medium text-[#3B2314] mb-2';

function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function monthLabel(year: number, month: number) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function weekdayMondayIndex(isoDate: string) {
  const utcDay = new Date(`${isoDate}T12:00:00.000Z`).getUTCDay();
  return (utcDay + 6) % 7;
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function toSessionTypeId(inquiryType: InquiryType) {
  if (inquiryType === 'consultation') return 'consultation';
  if (inquiryType === 'herway-pilot') return 'herway-pilot';
  return 'free-intro';
}

function localDayBounds(isoDate: string, timeZone: string) {
  const start = new Date(zonedTimeToUtcMs(isoDate, '00:00', timeZone));
  const end = new Date(zonedTimeToUtcMs(addDays(isoDate, 1), '00:00', timeZone));
  return { start: start.toISOString(), end: end.toISOString() };
}

function slotWindow(startsAt: string, timeZone: string): TimeWindow {
  const hour = Number(getZonedParts(new Date(startsAt), timeZone).time.slice(0, 2));
  if (hour < 5) return 'midnight';
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

function selectedDateSummary(isoDate: string) {
  return new Date(`${isoDate}T12:00:00.000Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#752D43]">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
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

  const timezoneIana = useMemo(() => getBrowserTimeZone(), []);
  const timezoneLabel = useMemo(() => getTimeZoneDisplayName(timezoneIana), [timezoneIana]);

  const todayIso = useMemo(() => getZonedParts(new Date(), timezoneIana).date, [timezoneIana]);
  const firstBookableDate = useMemo(() => addDays(todayIso, 1), [todayIso]);

  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  const [step, setStep] = useState<BookingStep>(draft.reschedulingInquiryId ? 2 : 1);
  const [inquiryType, setInquiryType] = useState<InquiryType>(
    draft.inquiryType === 'consultation' || draft.inquiryType === 'herway-pilot'
      ? draft.inquiryType
      : 'free-intro',
  );
  const [selectedMasterId, setSelectedMasterId] = useState<string>(
    draft.masterId || specialists[0]?.id || '',
  );
  const [viewYear, setViewYear] = useState(() => Number(firstBookableDate.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(firstBookableDate.slice(5, 7)));
  const [selectedDateIso, setSelectedDateIso] = useState(firstBookableDate);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('morning');
  const [selectedSlotUtcIso, setSelectedSlotUtcIso] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('IN');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [recentConfirmation, setRecentConfirmation] = useState<ConfirmationDetails | null>(null);
  const [slotsVersion, setSlotsVersion] = useState(0);

  const sessionTypeId = toSessionTypeId(inquiryType);
  const selectedService = SUPPORT_OPTIONS.find((option) => option.id === inquiryType) ?? SUPPORT_OPTIONS[0];
  const phoneCountry = PHONE_COUNTRIES.find((country) => country.iso === phoneCountryIso) ?? PHONE_COUNTRIES[0];

  useEffect(() => {
    const interval = window.setInterval(() => setNowClock(new Date()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const nextType =
      draft.inquiryType === 'consultation' || draft.inquiryType === 'herway-pilot'
        ? draft.inquiryType
        : 'free-intro';
    setInquiryType(nextType);
    if (draft.masterId) setSelectedMasterId(draft.masterId);
    if (draft.prefilledNotes !== undefined) setNotes(draft.prefilledNotes);
    const isFreshBookingIntent = Boolean(
      draft.reschedulingInquiryId ||
        draft.contextLabel ||
        draft.masterId ||
        draft.prefilledNotes,
    );
    if (isFreshBookingIntent) {
      setRecentConfirmation(null);
      setStep(draft.reschedulingInquiryId ? 2 : 1);
    }
  }, [draft]);

  useEffect(() => {
    if (!selectedMasterId && specialists[0]?.id) {
      setSelectedMasterId(specialists[0].id);
    }
  }, [selectedMasterId, specialists]);

  useEffect(() => {
    let cancelled = false;

    async function loadSlots() {
      if (!selectedMasterId || !selectedDateIso) {
        setSlots([]);
        return;
      }

      setLoadingSlots(true);
      try {
        const { start, end } = localDayBounds(selectedDateIso, timezoneIana);
        const params = new URLSearchParams({
          sessionType: sessionTypeId,
          start,
          end,
          teacher: selectedMasterId,
        });
        const res = await fetch(`/api/slots?${params}`);
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        const nextSlots = ((data.slots ?? []) as Slot[]).filter(
          (slot) => getZonedParts(new Date(slot.startsAt), timezoneIana).date === selectedDateIso,
        );
        setSlots(nextSlots);
        setSelectedSlotUtcIso((current) =>
          nextSlots.some((slot) => slot.startsAt === current) ? current : '',
        );
        const availableWindows = TIME_WINDOWS.filter((windowOption) =>
          nextSlots.some((slot) => slotWindow(slot.startsAt, timezoneIana) === windowOption.id),
        );
        setTimeWindow((current) =>
          availableWindows.some((windowOption) => windowOption.id === current)
            ? current
            : availableWindows[0]?.id ?? 'morning',
        );
      } catch {
        if (!cancelled) {
          setSlots([]);
          setSelectedSlotUtcIso('');
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }

    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedDateIso, selectedMasterId, sessionTypeId, timezoneIana, slotsVersion]);

  const calendarDays = useMemo(() => {
    const firstIso = `${viewYear}-${pad(viewMonth)}-01`;
    const leading = weekdayMondayIndex(firstIso);
    const total = daysInMonth(viewYear, viewMonth);
    const cells: Array<{ iso: string | null }> = [];
    for (let i = 0; i < leading; i += 1) cells.push({ iso: null });
    for (let day = 1; day <= total; day += 1) {
      cells.push({ iso: `${viewYear}-${pad(viewMonth)}-${pad(day)}` });
    }
    while (cells.length % 7 !== 0) cells.push({ iso: null });
    return cells;
  }, [viewYear, viewMonth]);

  const visibleSlots = useMemo(
    () => slots.filter((slot) => slotWindow(slot.startsAt, timezoneIana) === timeWindow),
    [slots, timeWindow, timezoneIana],
  );

  const canGoPrevMonth = `${viewYear}-${pad(viewMonth)}` > todayIso.slice(0, 7);
  const liveLocalClock = formatUserTime(nowClock, {
    variant: 'time',
    timeZone: timezoneIana,
    showZone: true,
  });
  const activeInquiryCount = savedInquiries.filter((i) => i.status === 'confirmed').length;
  const selectedTeacher = specialists.find((teacher) => teacher.id === selectedMasterId);

  function shiftMonth(delta: number) {
    const next = new Date(Date.UTC(viewYear, viewMonth - 1 + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth() + 1);
  }

  function clearError(key: string) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validateStep(target: BookingStep) {
    const nextErrors: Record<string, string> = {};
    if (target >= 1 && !selectedMasterId) nextErrors.teacher = 'Please choose a teacher.';
    if (target >= 2) {
      if (!selectedDateIso || selectedDateIso <= todayIso) {
        nextErrors.slot = 'Please choose a date after today.';
      } else if (!selectedSlotUtcIso) {
        nextErrors.slot = 'Please select an available time slot.';
      }
    }
    if (target >= 3) {
      if (!firstName.trim()) nextErrors.firstName = 'Please enter your first name.';
      if (!lastName.trim()) nextErrors.lastName = 'Please enter your last name.';
      if (!dob) nextErrors.dob = 'Please enter your date of birth.';
      else if (dob >= todayIso) nextErrors.dob = 'Please enter a valid date of birth.';
      if (!EMAIL_REGEX.test(clientEmail.trim())) {
        nextErrors.clientEmail = 'Email format is incorrect.';
      }
      const phoneError = validateWhatsAppNumber(phoneCountry, clientPhone);
      if (phoneError) nextErrors.clientPhone = phoneError;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((current) => (current === 3 ? 3 : ((current + 1) as BookingStep)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      goNext();
      return;
    }
    if (!validateStep(3)) return;

    setSubmitError('');
    setSubmitting(true);

    try {
      const formattedPhone = formatWhatsAppNumber(phoneCountry, clientPhone);
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionTypeId,
          startsAt: selectedSlotUtcIso,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          clientEmail: clientEmail.trim(),
          clientPhone: formattedPhone,
          clientDob: dob,
          timezoneIana,
          timezoneCity: timezoneLabel,
          notes: notes.trim() || undefined,
          contextLabel: draft.contextLabel,
          preferredTeacherSlug: selectedMasterId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError((data as { message?: string }).message ?? 'Booking failed. Please try again.');
        if (res.status === 409) {
          setSelectedSlotUtcIso('');
          setStep(2);
        }
        return;
      }

      const slotDate = new Date(selectedSlotUtcIso);
      const formattedLocalDate = formatUserTime(slotDate, {
        variant: 'dateWeekday',
        timeZone: timezoneIana,
      });
      const formattedLocalTime = formatUserTime(slotDate, {
        variant: 'time',
        timeZone: timezoneIana,
        showZone: true,
      });

      const subjectTitle =
        inquiryType === 'free-intro'
          ? 'Free Intro Session'
          : inquiryType === 'herway-pilot'
            ? 'HerWAY Session'
            : 'One-to-One Wellbeing Coaching';

      const newInquiry: SavedInquiry = {
        id: draft.reschedulingInquiryId || `inq-${Date.now()}`,
        referenceCode: (data as { referenceCode: string }).referenceCode,
        inquiryType,
        clientName: `${firstName.trim()} ${lastName.trim()}`,
        clientEmail: clientEmail.trim(),
        timezoneIana,
        timezoneCity: timezoneLabel,
        dateIso: selectedDateIso,
        slotUtcIso: selectedSlotUtcIso,
        formattedLocalDate,
        formattedLocalTime,
        subjectTitle,
        preferredMasterName: selectedTeacher?.name || 'VANVITA Teacher',
        notes: notes.trim(),
        status: 'confirmed',
        createdAtIso: new Date().toISOString(),
      };

      onSubmitInquiry(newInquiry, draft.reschedulingInquiryId);
      setRecentConfirmation({
        inquiry: newInquiry,
        endsAt: (data as { endsAt?: string }).endsAt || selectedSlotUtcIso,
        joinUrl: (data as { joinUrl?: string | null }).joinUrl ?? null,
      });
      setSlotsVersion((value) => value + 1);
      setFirstName('');
      setLastName('');
      setDob('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
      setSelectedSlotUtcIso('');
      setStep(1);
    } finally {
      setSubmitting(false);
    }
  }

  const getConfirmationHeading = (type: InquiryType) => {
    switch (type) {
      case 'free-intro':
        return 'Free Intro Session Confirmed';
      case 'herway-pilot':
        return 'HerWAY Session Confirmed';
      default:
        return 'One-to-One Session Confirmed';
    }
  };

  const getSubmitLabel = () => {
    if (draft.reschedulingInquiryId) return 'Confirm Updated Time';
    switch (inquiryType) {
      case 'free-intro':
        return 'Book Free Intro Session';
      case 'herway-pilot':
        return 'Request HerWAY Session';
      default:
        return 'Confirm 1-on-1 Intake';
    }
  };

  const reassurance =
    inquiryType === 'free-intro'
      ? `${selectedService.duration} session, no payment, confirmation by email and WhatsApp-ready details.`
      : `${selectedService.duration} session. Confirmation is sent by email, with a calendar invite ready to save.`;

  const primaryCtaLabel =
    step < 3 ? 'Continue' : submitting ? 'Booking…' : getSubmitLabel();

  function downloadInvite() {
    if (!recentConfirmation) return;
    const ics = buildBookingIcs({
      uid: recentConfirmation.inquiry.referenceCode,
      title: `VANVITA – ${recentConfirmation.inquiry.subjectTitle}`,
      description: `Your session with ${recentConfirmation.inquiry.preferredMasterName}. Reference ${recentConfirmation.inquiry.referenceCode}.`,
      startsAt: recentConfirmation.inquiry.slotUtcIso,
      endsAt: recentConfirmation.endsAt,
      location: recentConfirmation.joinUrl ?? 'Online',
    });
    downloadBookingIcs(`${recentConfirmation.inquiry.referenceCode}.ics`, ics);
  }

  const whatsappHref = recentConfirmation
    ? `https://wa.me/?text=${encodeURIComponent(
        `VANVITA booking confirmed\n${recentConfirmation.inquiry.subjectTitle}\n${recentConfirmation.inquiry.formattedLocalDate} at ${recentConfirmation.inquiry.formattedLocalTime}\nReference: ${recentConfirmation.inquiry.referenceCode}\nGuide: ${recentConfirmation.inquiry.preferredMasterName}`,
      )}`
    : '';

  return (
    <SectionEntrance id="concierge" className="relative py-20 lg:py-28 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/4 w-[460px] h-[460px] rounded-full bg-[#752D43]/11 blur-[115px] animate-blob-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full bg-[#F5EAE8]/75 blur-[110px] animate-blob-slow-reverse"
      />

      <div className="relative z-10 max-w-3xl mx-auto px-6 pb-28 lg:pb-0">
        <RevealOnScroll>
          <div className="max-w-2xl mx-auto text-center mb-12">
            <div
              aria-hidden="true"
              className="w-16 h-16 rounded-2xl bg-[#51372E] border border-[#DC7188]/35 flex items-center justify-center mx-auto mb-6 soft-card-shadow"
            >
              <VanvitaLogo size={36} inverted />
            </div>

            <p className="text-[14px] font-medium text-[#752D43] mb-3">
              Contact &amp; Booking Desk
            </p>
            <h2 className="text-[38px] md:text-[54px] font-normal leading-[1.08] tracking-[-0.025em] text-[#3B2314] mb-4">
              Your wellness, guided on{' '}
              <span className="font-cursive text-[52px] md:text-[68px] text-[#752D43] font-normal leading-none">
                your
              </span>{' '}
              time.
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#5C463C] max-w-xl mx-auto">
              Choose a date and time that works for you. Session times are shown in your local clock.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[13px] text-[#5C463C]">
              <span className="inline-flex items-center gap-2 bg-white/90 px-4 py-2 rounded-full border border-[#D8CEC4]">
                <Globe className="w-4 h-4 text-[#752D43]" />
                <span>{timezoneLabel}:</span>
                <span className="tabular-nums-mono text-[#3B2314] font-medium">
                  {liveLocalClock}
                </span>
              </span>

              {activeInquiryCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenInquiries}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[#3B2314] bg-white border border-[#752D43]/30 hover:border-[#752D43] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4 text-[#752D43]" />
                  <span>
                    My Bookings (<span className="tabular-nums-mono">{activeInquiryCount}</span>)
                  </span>
                </button>
              )}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <div className="bg-white/95 backdrop-blur-md border border-[#D8CEC4] rounded-[2.5rem] ember-card-shadow p-6 md:p-10">
            {draft.contextLabel && (
              <div className="mb-8 px-5 py-3.5 bg-[#FBF0F2] border border-[#752D43]/20 rounded-full flex items-center justify-between gap-4 text-[13px]">
                <div className="truncate">
                  <span className="text-[#5A1E31] mr-2 font-medium">Selected pathway:</span>
                  <span className="font-medium text-[#3B2314]">{draft.contextLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={onClearDraftContext}
                  aria-label="Clear pre-filled selection"
                  className="inline-flex items-center gap-1 text-[#5A1E31] hover:text-[#3B2314] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              </div>
            )}

            {recentConfirmation ? (
              <div
                role="status"
                className="p-6 bg-[#51372E] text-[#F2EAE5] rounded-[2rem] border border-[#752D43]/35 space-y-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[13px] text-[#F2EAE5]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{getConfirmationHeading(recentConfirmation.inquiry.inquiryType)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-mono">{recentConfirmation.inquiry.referenceCode}</span>
                  </div>
                  <p className="text-[22px] font-medium leading-snug">
                    {recentConfirmation.inquiry.subjectTitle}
                  </p>
                  <p className="text-[13px] text-[#F2EAE5]">
                    <UserTime value={recentConfirmation.inquiry.slotUtcIso} variant="dateWeekday" /> at{' '}
                    <UserTime
                      className="tabular-nums-mono"
                      value={recentConfirmation.inquiry.slotUtcIso}
                      variant="time"
                      showZone
                    />{' '}
                    · Sent to {recentConfirmation.inquiry.clientEmail}
                  </p>
                  <p className="text-[13px] text-[#F2EAE5]">
                    Save this session to your calendar, or share the confirmation on WhatsApp.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={downloadInvite}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-[13px] font-medium bg-[#752D43] text-[#F2EAE5] hover:bg-[#5A1E31] rounded-full transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    Add to calendar
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-[13px] font-medium bg-white text-[#3B2314] hover:bg-[#F2EAE5] rounded-full transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Share on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={onOpenInquiries}
                    className="inline-flex items-center justify-center px-5 py-3 text-[13px] font-medium border border-[#F2EAE5]/40 text-[#F2EAE5] hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                  >
                    Manage Bookings
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRecentConfirmation(null);
                    setStep(1);
                  }}
                  className="text-[13px] font-medium text-[#F2EAE5] underline underline-offset-4 cursor-pointer"
                >
                  Book another session
                </button>
              </div>
            ) : null}

            {!recentConfirmation ? (
            <>
            <div className="mb-8">
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-[13px] font-medium text-[#3B2314]">
                  Step {step} of 3
                </p>
                <p className="text-[12px] text-[#5C463C]">{STEPS[step - 1].label}</p>
              </div>
              <div className="h-1.5 rounded-full bg-[#EAE1DA] overflow-hidden" aria-hidden="true">
                <div
                  className={`h-full bg-[#752D43] transition-all ${
                    step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full'
                  }`}
                />
              </div>
              <ol className="mt-3 grid grid-cols-3 gap-2">
                {STEPS.map((item) => (
                  <li
                    key={item.id}
                    className={`text-[11px] sm:text-[12px] ${
                      item.id === step ? 'text-[#3B2314] font-medium' : 'text-[#5C463C]'
                    }`}
                  >
                    {item.id}. {item.label}
                  </li>
                ))}
              </ol>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <p className={LABEL_CLASS}>How can we support you? *</p>
                    <div className="grid grid-cols-1 gap-3">
                      {SUPPORT_OPTIONS.map((option) => {
                        const isSelected = inquiryType === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setInquiryType(option.id)}
                            className={`text-left rounded-[1.5rem] border px-5 py-4 transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#752D43] bg-[#752D43] text-[#F2EAE5]'
                                : 'border-[#D8CEC4] bg-white text-[#3B2314] hover:border-[#752D43]/50'
                            }`}
                          >
                            <span className="flex items-center justify-between gap-3">
                              <span className="text-[15px] font-medium">{option.label}</span>
                              <span className={`text-[12px] ${isSelected ? 'text-[#F2EAE5]' : 'text-[#5C463C]'}`}>
                                {option.duration}
                              </span>
                            </span>
                            <span className={`mt-1 block text-[13px] leading-relaxed ${isSelected ? 'text-[#F2EAE5]' : 'text-[#5C463C]'}`}>
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="preferred-teacher" className={LABEL_CLASS}>
                      Preferred Expert *
                    </label>
                    <select
                      id="preferred-teacher"
                      value={selectedMasterId}
                      onChange={(e) => {
                        setSelectedMasterId(e.target.value);
                        clearError('teacher');
                      }}
                      className="w-full px-4 py-3 text-[14px] text-[#3B2314] bg-white border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                    >
                      {specialists.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} ({teacher.baseCity})
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.teacher} />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <p className="text-[13px] font-medium text-[#3B2314]">Choose a date *</p>
                      <span className="text-[12px] text-[#5C463C]">From tomorrow onwards</span>
                    </div>

                    <div className="rounded-[1.5rem] border border-[#D8CEC4] bg-[#F7F1EC] p-4">
                      <div className="flex items-center justify-between mb-3">
                        <button
                          type="button"
                          onClick={() => shiftMonth(-1)}
                          disabled={!canGoPrevMonth}
                          aria-label="Previous month"
                          className="p-2 rounded-full hover:bg-white transition disabled:text-[#5C463C] disabled:cursor-not-allowed"
                        >
                          <ChevronLeft className="w-4 h-4 text-[#3B2314]" />
                        </button>
                        <p className="text-[14px] font-medium text-[#3B2314]">
                          {monthLabel(viewYear, viewMonth)}
                        </p>
                        <button
                          type="button"
                          onClick={() => shiftMonth(1)}
                          aria-label="Next month"
                          className="p-2 rounded-full hover:bg-white transition"
                        >
                          <ChevronRight className="w-4 h-4 text-[#3B2314]" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-1">
                        {WEEKDAYS.map((day) => (
                          <span
                            key={day}
                            className="text-center text-[11px] font-medium text-[#5C463C] py-1"
                          >
                            {day}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((cell, index) => {
                          if (!cell.iso) {
                            return <span key={`empty-${index}`} className="h-10" />;
                          }
                          const disabled = cell.iso <= todayIso;
                          const selected = cell.iso === selectedDateIso;
                          return (
                            <button
                              key={cell.iso}
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                setSelectedDateIso(cell.iso!);
                                setSelectedSlotUtcIso('');
                                clearError('slot');
                              }}
                              className={`h-10 rounded-xl text-[13px] font-medium transition ${
                                disabled
                                  ? 'bg-[#E4D8CE] text-[#5C463C] cursor-not-allowed'
                                  : selected
                                    ? 'bg-[#51372E] text-[#F2EAE5] cursor-pointer'
                                    : 'bg-white text-[#3B2314] border border-[#D8CEC4] hover:border-[#752D43] cursor-pointer'
                              }`}
                            >
                              {Number(cell.iso.slice(8, 10))}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedDateIso ? (
                      <p className="mt-3 text-[13px] font-medium text-[#3B2314]">
                        Selected: {selectedDateSummary(selectedDateIso)}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <p className="text-[13px] font-medium text-[#3B2314] mb-1">
                      Available times *
                    </p>
                    <p className="text-[12px] text-[#5C463C] mb-3">{timezoneLabel}</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                      {TIME_WINDOWS.map((windowOption) => {
                        const count = slots.filter(
                          (slot) => slotWindow(slot.startsAt, timezoneIana) === windowOption.id,
                        ).length;
                        const isSelected = timeWindow === windowOption.id;
                        return (
                          <button
                            key={windowOption.id}
                            type="button"
                            disabled={count === 0}
                            onClick={() => {
                              setTimeWindow(windowOption.id);
                              setSelectedSlotUtcIso('');
                            }}
                            className={`rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                              count === 0
                                ? 'border-[#E4D8CE] bg-[#E4D8CE] text-[#5C463C] cursor-not-allowed'
                                : isSelected
                                  ? 'border-[#752D43] bg-[#752D43] text-[#F2EAE5] cursor-pointer'
                                  : 'border-[#D8CEC4] bg-white text-[#3B2314] hover:border-[#752D43] cursor-pointer'
                            }`}
                          >
                            <span className="block text-[13px] font-medium">{windowOption.label}</span>
                            <span className={`block text-[11px] ${isSelected && count > 0 ? 'text-[#F2EAE5]' : 'text-[#5C463C]'}`}>
                              {count} {count === 1 ? 'slot' : 'slots'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {loadingSlots ? (
                      <p className="text-[13px] text-[#5C463C]">Loading available times…</p>
                    ) : slots.length === 0 ? (
                      <p className="text-[13px] text-[#5C463C]">
                        No open times on this date for {selectedTeacher?.name || 'this teacher'}.
                        Try another day.
                      </p>
                    ) : visibleSlots.length === 0 ? (
                      <p className="text-[13px] text-[#5C463C]">
                        No times in this window. Choose another part of the day.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {visibleSlots.map((slot) => {
                          const isSelected = slot.startsAt === selectedSlotUtcIso;
                          const label = formatUserTime(slot.startsAt, {
                            variant: 'time',
                            timeZone: timezoneIana,
                          });
                          return (
                            <button
                              key={slot.startsAt}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setSelectedSlotUtcIso(slot.startsAt);
                                clearError('slot');
                              }}
                              className={`py-2.5 px-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#752D43] bg-[#752D43] text-[#F2EAE5]'
                                  : 'border-[#D8CEC4] bg-white text-[#3B2314] hover:border-[#752D43]'
                              }`}
                            >
                              <span className="tabular-nums-mono block text-[13px] font-medium whitespace-nowrap">
                                {label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <FieldError message={errors.slot} />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="rounded-[1.5rem] border border-[#D8CEC4] bg-[#F7F1EC] px-5 py-4 text-[13px] text-[#3B2314] space-y-1">
                    <p className="font-medium">
                      {selectedService.label} · {selectedService.duration}
                    </p>
                    <p>{selectedTeacher?.name || 'VANVITA Teacher'}</p>
                    <p>
                      {selectedDateSummary(selectedDateIso)}
                      {selectedSlotUtcIso
                        ? ` · ${formatUserTime(selectedSlotUtcIso, { variant: 'time', timeZone: timezoneIana, showZone: true })}`
                        : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="client-first-name" className={LABEL_CLASS}>
                        First Name *
                      </label>
                      <input
                        id="client-first-name"
                        type="text"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          clearError('firstName');
                        }}
                        onBlur={() => {
                          if (!firstName.trim()) {
                            setErrors((prev) => ({ ...prev, firstName: 'Please enter your first name.' }));
                          }
                        }}
                        placeholder="Enter your first name"
                        aria-invalid={Boolean(errors.firstName)}
                        className={`${FIELD_CLASS} ${
                          errors.firstName ? 'border-[#752D43]' : 'border-[#D8CEC4] focus:border-[#752D43]'
                        }`}
                      />
                      <FieldError message={errors.firstName} />
                    </div>
                    <div>
                      <label htmlFor="client-last-name" className={LABEL_CLASS}>
                        Last Name *
                      </label>
                      <input
                        id="client-last-name"
                        type="text"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          clearError('lastName');
                        }}
                        onBlur={() => {
                          if (!lastName.trim()) {
                            setErrors((prev) => ({ ...prev, lastName: 'Please enter your last name.' }));
                          }
                        }}
                        placeholder="Enter your last name"
                        aria-invalid={Boolean(errors.lastName)}
                        className={`${FIELD_CLASS} ${
                          errors.lastName ? 'border-[#752D43]' : 'border-[#D8CEC4] focus:border-[#752D43]'
                        }`}
                      />
                      <FieldError message={errors.lastName} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="client-dob" className={LABEL_CLASS}>
                        Date of Birth *
                      </label>
                      <input
                        id="client-dob"
                        type="date"
                        value={dob}
                        max={addDays(todayIso, -1)}
                        onChange={(e) => {
                          setDob(e.target.value);
                          clearError('dob');
                        }}
                        aria-invalid={Boolean(errors.dob)}
                        className={`${FIELD_CLASS} ${
                          errors.dob ? 'border-[#752D43]' : 'border-[#D8CEC4] focus:border-[#752D43]'
                        }`}
                      />
                      <FieldError message={errors.dob} />
                    </div>
                    <div>
                      <label htmlFor="client-email" className={LABEL_CLASS}>
                        Email Address *
                      </label>
                      <input
                        id="client-email"
                        type="email"
                        value={clientEmail}
                        onChange={(e) => {
                          setClientEmail(e.target.value);
                          clearError('clientEmail');
                        }}
                        onBlur={() => {
                          if (clientEmail && !EMAIL_REGEX.test(clientEmail.trim())) {
                            setErrors((prev) => ({ ...prev, clientEmail: 'Email format is incorrect.' }));
                          }
                        }}
                        placeholder="Enter your email address"
                        aria-invalid={Boolean(errors.clientEmail)}
                        className={`${FIELD_CLASS} ${
                          errors.clientEmail ? 'border-[#752D43]' : 'border-[#D8CEC4] focus:border-[#752D43]'
                        }`}
                      />
                      <FieldError message={errors.clientEmail} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="client-phone" className={LABEL_CLASS}>
                      Phone No. (WhatsApp) *
                    </label>
                    <div className="grid grid-cols-[140px_1fr] gap-2">
                      <select
                        aria-label="Country code"
                        value={phoneCountryIso}
                        onChange={(e) => {
                          setPhoneCountryIso(e.target.value);
                          clearError('clientPhone');
                        }}
                        className="w-full px-3 py-3 text-[14px] text-[#3B2314] bg-white border border-[#D8CEC4] rounded-full focus:border-[#752D43] focus:outline-none"
                      >
                        {PHONE_COUNTRIES.map((country) => (
                          <option key={country.iso} value={country.iso}>
                            {country.iso} {country.dial}
                          </option>
                        ))}
                      </select>
                      <input
                        id="client-phone"
                        type="tel"
                        inputMode="numeric"
                        value={clientPhone}
                        onChange={(e) => {
                          setClientPhone(e.target.value);
                          clearError('clientPhone');
                        }}
                        onBlur={() => {
                          const phoneError = validateWhatsAppNumber(phoneCountry, clientPhone);
                          if (clientPhone && phoneError) {
                            setErrors((prev) => ({ ...prev, clientPhone: phoneError }));
                          }
                        }}
                        placeholder={phoneCountry.hint}
                        aria-invalid={Boolean(errors.clientPhone)}
                        className={`${FIELD_CLASS} ${
                          errors.clientPhone ? 'border-[#752D43]' : 'border-[#D8CEC4] focus:border-[#752D43]'
                        }`}
                      />
                    </div>
                    <FieldError message={errors.clientPhone} />
                  </div>

                  <div>
                    <label htmlFor="client-notes" className={LABEL_CLASS}>
                      Wellbeing Goals &amp; Schedule Notes (Optional)
                    </label>
                    <textarea
                      id="client-notes"
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your daily rhythm, preferred hours, or any movement preferences."
                      className="w-full px-5 py-3.5 text-[14px] text-[#3B2314] bg-white border border-[#D8CEC4] rounded-[1.5rem] focus:border-[#752D43] focus:outline-none resize-none placeholder:text-[#5C463C]"
                    />
                  </div>

                  {submitError ? <FieldError message={submitError} /> : null}

                  <p className="text-[12px] text-[#5C463C] leading-relaxed">{reassurance}</p>
                </div>
              )}

              <div className="hidden lg:flex items-center justify-between gap-4 pt-8">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((current) => (current - 1) as BookingStep)}
                    className="px-5 py-3 text-[13px] font-medium text-[#3B2314] border border-[#D8CEC4] rounded-full hover:border-[#752D43] cursor-pointer"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center px-8 py-3.5 text-[14px] font-medium text-[#F2EAE5] bg-[#752D43] hover:bg-[#5A1E31] rounded-full ember-card-shadow transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[48px] disabled:opacity-60"
                >
                  {primaryCtaLabel}
                </motion.button>
              </div>
            </form>
            </>
            ) : null}
          </div>
        </RevealOnScroll>
      </div>

      {!recentConfirmation ? (
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D8CEC4] bg-[#F2EAE5]/95 backdrop-blur-md px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((current) => (current - 1) as BookingStep)}
              className="px-4 py-3 text-[13px] font-medium text-[#3B2314] border border-[#D8CEC4] rounded-full bg-white cursor-pointer"
            >
              Back
            </button>
          ) : null}
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              if (step < 3) goNext();
              else {
                const form = document.querySelector<HTMLFormElement>('#concierge form');
                form?.requestSubmit();
              }
            }}
            className="flex-1 inline-flex items-center justify-center px-6 py-3.5 text-[14px] font-medium text-[#F2EAE5] bg-[#752D43] rounded-full min-h-[48px] disabled:opacity-60 cursor-pointer"
          >
            {primaryCtaLabel}
          </button>
        </div>
        {step === 3 ? (
          <p className="max-w-3xl mx-auto mt-2 text-[11px] text-[#5C463C] text-center">{reassurance}</p>
        ) : null}
      </div>
      ) : null}
    </SectionEntrance>
  );
}
