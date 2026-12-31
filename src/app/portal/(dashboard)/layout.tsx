import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../server/auth/session';
import { TeacherPortalShell } from '../../../components/portal/TeacherPortalShell';
import { PortalProviders } from '../../../components/portal/PortalProviders';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/portal/login');
  }

  return (
    <PortalProviders>
      <TeacherPortalShell user={{ name: user.fullName, email: user.email, role: user.role }}>
        {children}
      </TeacherPortalShell>
    </PortalProviders>
  );
}
