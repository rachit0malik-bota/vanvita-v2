'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UserTime, UserTimeRange } from './UserTime';

interface Props {
  booking: {
    referenceCode: string;
    sessionTypeId: string;
    startsAt: string;
    endsAt: string;
    status: string;
    timezoneCity: string;
    timezoneIana: string;
    joinUrl: string | null;
  };
  manageToken: string;
}

export function ManageBooking({ booking, manageToken }: Props) {
  const [cancelled, setCancelled] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCancel, setShowCancel] = useState(false);

  const startsAt = new Date(booking.startsAt);
  const isFuture = startsAt > new Date();
  const isActive = booking.status === 'confirmed' || booking.status === 'pending';

  async function handleCancel() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceCode: booking.referenceCode,
          manageToken,
          reason: reason || 'Cancelled by client',
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Could not cancel booking.');
        return;
      }

      setCancelled(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (cancelled) {
    return (
      <div className="bg-white rounded-3xl border border-[#E8D9CC] p-10 w-full max-w-md text-center">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-serif text-2xl text-[#3B2314] mb-2">Booking cancelled</h2>
        <p className="text-sm text-[#6E5343] mb-6">
          Your booking <strong>{booking.referenceCode}</strong> has been cancelled.
        </p>
        <Link
          href="/book"
          className="inline-block px-6 py-3 rounded-full bg-[#752D43] text-white text-sm font-medium hover:bg-[#5E2435] transition"
        >
          Book a new session
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E8D9CC] p-10 w-full max-w-md">
      <div className="mb-6">
        <p className="text-xs tracking-[0.2em] uppercase text-[#A0856A] font-medium mb-2">
          Your Booking
        </p>
        <h2 className="font-serif text-2xl text-[#3B2314]">
          {booking.sessionTypeId.replace(/-/g, ' ')}
        </h2>
      </div>

      <div className="space-y-3 mb-8">
        <div className="flex items-start gap-3">
          <CalendarIcon className="w-4 h-4 text-[#A0856A] mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-[#3B2314]">
              <UserTime value={booking.startsAt} variant="dateLong" />
            </p>
            <p className="text-xs text-[#6E5343]">
              <UserTimeRange start={booking.startsAt} end={booking.endsAt} showZone />
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <TagIcon className="w-4 h-4 text-[#A0856A] shrink-0" />
          <p className="text-sm font-mono text-[#3B2314]">{booking.referenceCode}</p>
        </div>

        <div className="flex items-center gap-3">
          <StatusIcon className="w-4 h-4 text-[#A0856A] shrink-0" />
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
              booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
              booking.status === 'cancelled' ? 'bg-red-100 text-red-600' :
              'bg-gray-100 text-gray-600'
            }`}
          >
            {booking.status}
          </span>
        </div>

        {booking.joinUrl && (
          <div className="flex items-center gap-3 pt-2">
            <LinkIcon className="w-4 h-4 text-[#A0856A] shrink-0" />
            <a
              href={booking.joinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#752D43] hover:underline truncate"
            >
              Join your session
            </a>
          </div>
        )}
      </div>

      {/* Cancel section */}
      {isActive && isFuture && (
        <>
          {!showCancel ? (
            <button
              onClick={() => setShowCancel(true)}
              className="text-sm text-[#6E5343] hover:text-red-600 hover:underline transition"
            >
              Cancel this booking
            </button>
          ) : (
            <div className="space-y-3 pt-4 border-t border-[#E8D9CC]">
              <p className="text-sm font-medium text-[#3B2314]">Cancel your booking?</p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition resize-none"
                placeholder="Optional: reason for cancellation…"
              />
              {error && (
                <p className="text-xs text-red-600">{error}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition disabled:opacity-60"
                >
                  {loading ? 'Cancelling…' : 'Yes, cancel'}
                </button>
                <button
                  onClick={() => setShowCancel(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#D4BBA8] text-[#6E5343] text-sm font-medium hover:bg-[#F5EDE6] transition"
                >
                  Keep it
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
function TagIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );
}
function StatusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function LinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}
