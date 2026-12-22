'use client';

import { usePathname } from 'next/navigation';
import { useBooking } from '../context/BookingContext';
import { pageFromPathname } from '../lib/routes';
import { Footer } from './Footer';
import { InquiriesDrawer } from './InquiriesDrawer';
import { Navbar } from './Navbar';
import { ScrollProgressBar } from './ScrollProgressBar';

/** Persistent chrome around every public page: nav, footer, bookings drawer. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    navigateTo,
    bookFreeIntro,
    isDrawerOpen,
    closeInquiries,
    savedInquiries,
    rescheduleInquiry,
    cancelInquiry,
  } = useBooking();

  return (
    <div className="min-h-screen bg-[#F2EAE5] text-[#51372E] flex flex-col relative">
      <ScrollProgressBar />

      <Navbar
        currentPage={pageFromPathname(pathname)}
        onNavigate={navigateTo}
        onBusinessClick={() => navigateTo('business')}
        onBookClick={() => bookFreeIntro()}
      />

      <main className="flex-1">{children}</main>

      <Footer onNavigate={navigateTo} />

      <InquiriesDrawer
        isOpen={isDrawerOpen}
        onClose={closeInquiries}
        inquiries={savedInquiries}
        onReschedule={rescheduleInquiry}
        onCancelInquiry={cancelInquiry}
      />
    </div>
  );
}
