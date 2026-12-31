'use client';

import { useState, useEffect, useCallback } from 'react';
import { formatUserTime } from '../lib/userTime';
import { getZonedParts } from '../lib/availabilityTimezone';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Slot {
  startsAt: string;
  endsAt: string;
}

interface BookingCalendarProps {
  sessionTypeId: string;
  timezoneIana: string;
  timezoneCity: string;
  preferredTeacherSlug?: string;
  onSlotConfirmed: (slot: Slot) => void;
}

interface BookingFormData {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatSlotLocal(isoUtc: string, tzIana: string) {
  return {
    date: formatUserTime(isoUtc, { variant: 'date', timeZone: tzIana }),
    time: formatUserTime(isoUtc, { variant: 'time', timeZone: tzIana }),
    dayKey: getZonedParts(new Date(isoUtc), tzIana).date,
  };
}

function getDayRange(dayKey: string) {
  // Returns ISO start/end of a UTC day that fully covers the local day in any ±12h timezone
  const start = new Date(`${dayKey}T00:00:00Z`);
  start.setUTCHours(-12); // extend backwards
  const end = new Date(`${dayKey}T23:59:59Z`);
  end.setUTCHours(end.getUTCHours() + 12); // extend forwards
  return { start: start.toISOString(), end: end.toISOString() };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function BookingCalendar({
  sessionTypeId,
  timezoneIana,
  timezoneCity,
  preferredTeacherSlug,
  onSlotConfirmed,
}: BookingCalendarProps) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return d;
  });

  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState<'calendar' | 'form' | 'confirm'>('calendar');
  const [formData, setFormData] = useState<BookingFormData>({
    clientName: '', clientEmail: '', clientPhone: '', notes: '',
  });
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmed, setConfirmed] = useState<{ referenceCode: string; startsAt: string } | null>(null);

  // ---------------------------------------------------------------------------
  // Load slots for the visible week
  // ---------------------------------------------------------------------------
  const loadSlots = useCallback(async () => {
    setLoadingSlots(true);
    try {
      const start = viewDate.toISOString();
      const endDate = new Date(viewDate);
      endDate.setUTCDate(endDate.getUTCDate() + 7);
      const end = endDate.toISOString();

      const params = new URLSearchParams({
        sessionType: sessionTypeId,
        start,
        end,
        ...(preferredTeacherSlug ? { teacher: preferredTeacherSlug } : {}),
      });

      const res = await fetch(`/api/slots?${params}`);
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots ?? []);
      }
    } finally {
      setLoadingSlots(false);
    }
  }, [viewDate, sessionTypeId, preferredTeacherSlug]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  // ---------------------------------------------------------------------------
  // Build week days
  // ---------------------------------------------------------------------------
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(viewDate);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toLocaleDateString('sv-SE', { timeZone: timezoneIana });
  });

  // Group slots by local day
  const slotsByDay = new Map<string, Slot[]>();
  for (const slot of slots) {
    const { dayKey } = formatSlotLocal(slot.startsAt, timezoneIana);
    const list = slotsByDay.get(dayKey) ?? [];
    list.push(slot);
    slotsByDay.set(dayKey, list);
  }

  // ---------------------------------------------------------------------------
  // Booking form submit
  // ---------------------------------------------------------------------------
  async function handleBooking() {
    if (!selectedSlot) return;
    setBooking(true);
    setBookingError('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionTypeId,
          startsAt: selectedSlot.startsAt,
          clientName: formData.clientName,
          clientEmail: formData.clientEmail,
          clientPhone: formData.clientPhone || undefined,
          timezoneIana,
          timezoneCity,
          notes: formData.notes || undefined,
          preferredTeacherSlug,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setBookingError(data.message ?? 'Booking failed. Please try again.');

        // If slot was taken, go back to calendar and reload
        if (res.status === 409) {
          setStep('calendar');
          setSelectedSlot(null);
          loadSlots();
        }
        return;
      }

      const data = await res.json();
      setConfirmed({ referenceCode: data.referenceCode, startsAt: selectedSlot.startsAt });
      setStep('confirm');
    } finally {
      setBooking(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Render: Confirmed
  // ---------------------------------------------------------------------------
  if (step === 'confirm' && confirmed) {
    const formatted = formatSlotLocal(confirmed.startsAt, timezoneIana);
    return (
      <div className="text-center space-y-5 py-8 max-w-sm mx-auto">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className="font-serif text-2xl text-[#3B2314]">Session confirmed!</h3>
          <p className="text-sm text-[#6E5343] mt-2">
            {formatted.date} at {formatted.time} · {timezoneCity}
          </p>
          <p className="text-xs text-[#A0856A] mt-1">Ref: {confirmed.referenceCode}</p>
        </div>
        <p className="text-sm text-[#6E5343]">
          A confirmation email with your calendar invite is on its way.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: Booking form
  // ---------------------------------------------------------------------------
  if (step === 'form' && selectedSlot) {
    const formatted = formatSlotLocal(selectedSlot.startsAt, timezoneIana);

    return (
      <div className="max-w-sm mx-auto space-y-5">
        <div>
          <button
            onClick={() => setStep('calendar')}
            className="text-xs text-[#A0856A] hover:text-[#752D43] flex items-center gap-1 mb-4"
          >
            ← Back to calendar
          </button>
          <div className="bg-[#F5EDE6] rounded-xl px-4 py-3 flex items-center gap-3 mb-5">
            <div className="text-center min-w-10">
              <p className="text-xs text-[#A0856A] font-medium">{formatted.date.split(' ')[0]}</p>
              <p className="font-serif text-lg text-[#3B2314] leading-none">{formatted.date.split(' ')[1]}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-[#3B2314]">{formatted.time}</p>
              <p className="text-xs text-[#6E5343]">{timezoneCity}</p>
            </div>
          </div>
        </div>

        {bookingError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {bookingError}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#3B2314] mb-1.5">Your name *</label>
          <input
            type="text"
            required
            value={formData.clientName}
            onChange={(e) => setFormData((f) => ({ ...f, clientName: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
            placeholder="Full name"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3B2314] mb-1.5">Email address *</label>
          <input
            type="email"
            required
            value={formData.clientEmail}
            onChange={(e) => setFormData((f) => ({ ...f, clientEmail: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3B2314] mb-1.5">Phone (optional)</label>
          <input
            type="tel"
            value={formData.clientPhone}
            onChange={(e) => setFormData((f) => ({ ...f, clientPhone: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
            placeholder="+44 7700 000000"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3B2314] mb-1.5">Notes (optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData((f) => ({ ...f, notes: e.target.value }))}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition resize-none"
            placeholder="Anything we should know beforehand…"
          />
        </div>

        <button
          onClick={handleBooking}
          disabled={booking || !formData.clientName || !formData.clientEmail}
          className="w-full py-3.5 rounded-full bg-[#752D43] text-white font-medium text-sm tracking-wide hover:bg-[#5E2435] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {booking ? 'Confirming…' : 'Confirm booking'}
        </button>

        <p className="text-center text-xs text-[#A0856A]">
          A calendar invite will be sent to your email.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: Calendar view
  // ---------------------------------------------------------------------------
  const prevWeek = new Date(viewDate);
  prevWeek.setUTCDate(prevWeek.getUTCDate() - 7);
  const isAtMinDate = viewDate <= new Date();

  return (
    <div className="max-w-2xl mx-auto">
      {/* Week nav */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => setViewDate(prevWeek)}
          disabled={isAtMinDate}
          className="p-2 rounded-full hover:bg-[#F5EDE6] transition disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous week"
        >
          <svg className="w-4 h-4 text-[#6E5343]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <p className="text-sm font-medium text-[#3B2314]">
          {formatUserTime(`${weekDays[0]}T12:00:00.000Z`, { variant: 'dateShort', timeZone: timezoneIana })}
          {' – '}
          {formatUserTime(`${weekDays[6]}T12:00:00.000Z`, { variant: 'date', timeZone: timezoneIana })}
          <span className="text-[#A0856A] font-normal ml-1">· {timezoneCity}</span>
        </p>
        <button
          onClick={() => {
            const next = new Date(viewDate);
            next.setUTCDate(next.getUTCDate() + 7);
            setViewDate(next);
          }}
          className="p-2 rounded-full hover:bg-[#F5EDE6] transition"
          aria-label="Next week"
        >
          <svg className="w-4 h-4 text-[#6E5343]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Loading state */}
      {loadingSlots ? (
        <div className="text-center py-12 text-sm text-[#A0856A]">
          <div className="inline-block w-5 h-5 border-2 border-[#D4BBA8] border-t-[#752D43] rounded-full animate-spin mb-2" />
          <p>Loading available times…</p>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((dayKey) => {
            const daySlots = slotsByDay.get(dayKey) ?? [];
            const dayDate = new Date(dayKey + 'T12:00:00Z');
            const dayLabel = formatUserTime(dayDate, { variant: 'dateShort', timeZone: timezoneIana });

            return (
              <div key={dayKey} className="flex flex-col gap-1">
                <p className="text-center text-xs text-[#A0856A] font-medium pb-1">{dayLabel}</p>
                {daySlots.length === 0 ? (
                  <p className="text-center text-xs text-[#D4BBA8] py-2">—</p>
                ) : (
                  daySlots.map((slot) => {
                    const { time } = formatSlotLocal(slot.startsAt, timezoneIana);
                    const isSelected = selectedSlot?.startsAt === slot.startsAt;
                    return (
                      <button
                        key={slot.startsAt}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setStep('form');
                        }}
                        className={`w-full text-xs py-1.5 rounded-lg transition font-medium ${
                          isSelected
                            ? 'bg-[#752D43] text-white'
                            : 'bg-[#F5EDE6] text-[#3B2314] hover:bg-[#EAD5C6]'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loadingSlots && slots.length === 0 && (
        <p className="text-center text-sm text-[#A0856A] mt-4">
          No availability this week. Try the next week →
        </p>
      )}
    </div>
  );
}
