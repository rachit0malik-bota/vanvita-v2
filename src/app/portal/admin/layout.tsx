import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../server/auth/session';
import { PortalShell } from '../../../components/portal/PortalShell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) redirect('/portal/login');
  if (user.role !== 'admin') redirect('/portal/sessions');

  return (
    <PortalShell user={{ name: user.fullName, email: user.email, role: user.role }}>
      {children}
    </PortalShell>
  );
}
