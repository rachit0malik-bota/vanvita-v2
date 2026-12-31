import { SiteShell } from '../../components/SiteShell';
import { BookingProvider } from '../../context/BookingContext';
import { VanvitaCmsProvider } from '../../context/VanvitaCmsContext';
import { getPublicMasterTeachers } from '../../server/teachers';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const specialists = await getPublicMasterTeachers();

  return (
    <VanvitaCmsProvider initialSpecialists={specialists}>
      <BookingProvider>
        <SiteShell>{children}</SiteShell>
      </BookingProvider>
    </VanvitaCmsProvider>
  );
}
