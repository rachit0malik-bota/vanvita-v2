'use client';

import dynamic from 'next/dynamic';
import { useBooking } from '../context/BookingContext';

// The concierge detects the visitor's time zone, "now" and the next 7 dates at
// render time, so it must not be server-rendered (it would mismatch on hydrate).
const ConsultationConcierge = dynamic(
  () =>
    import('../components/ConsultationConcierge').then((m) => m.ConsultationConcierge),
  {
    ssr: false,
    loading: () => <div aria-hidden="true" className="min-h-[80vh]" />,
  }
);

/** The booking form wired to the shared booking state. */
export function ConciergeBlock() {
  const {
    conciergeDraft,
    clearDraftContext,
    savedInquiries,
    submitInquiry,
    openInquiries,
  } = useBooking();

  return (
    <ConsultationConcierge
      draft={conciergeDraft}
      onClearDraftContext={clearDraftContext}
      savedInquiries={savedInquiries}
      onSubmitInquiry={submitInquiry}
      onOpenInquiries={openInquiries}
    />
  );
}
