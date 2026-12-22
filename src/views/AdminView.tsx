'use client';

import { StudioAdminPanel } from '../components/StudioAdminPanel';
import { useBooking } from '../context/BookingContext';

export function AdminView() {
  const { navigateTo } = useBooking();
  return <StudioAdminPanel onNavigate={navigateTo} />;
}
