import type { Metadata } from 'next';
import { getBookingByReference } from '../../../../server/bookings';
import { ManageBooking } from '../../../../components/ManageBooking';

export const metadata: Metadata = { title: 'Manage Your Booking' };

interface Props {
  searchParams: Promise<{ ref?: string; token?: string }>;
}

export default async function ManageBookingPage({ searchParams }: Props) {
  const { ref, token } = await searchParams;

  if (!ref || !token) {
    return (
      <main className="min-h-screen bg-[#FAF6F3] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="font-serif text-2xl text-[#3B2314] mb-3">Invalid link</h1>
          <p className="text-sm text-[#6E5343]">
            This manage link appears to be invalid or expired. Please check your confirmation email.
          </p>
        </div>
      </main>
    );
  }

  const booking = await getBookingByReference(ref);

  if (!booking) {
    return (
      <main className="min-h-screen bg-[#FAF6F3] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h1 className="font-serif text-2xl text-[#3B2314] mb-3">Booking not found</h1>
          <p className="text-sm text-[#6E5343]">
            We couldn&apos;t find a booking with reference <strong>{ref}</strong>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF6F3] flex items-center justify-center px-4 py-16">
      <ManageBooking
        booking={{
          referenceCode: booking.referenceCode,
          sessionTypeId: booking.sessionTypeId,
          startsAt: booking.startsAt.toISOString(),
          endsAt: booking.endsAt.toISOString(),
          status: booking.status,
          timezoneCity: booking.timezoneCity,
          timezoneIana: booking.timezoneIana,
          joinUrl: booking.joinUrl ?? null,
        }}
        manageToken={token}
      />
    </main>
  );
}
