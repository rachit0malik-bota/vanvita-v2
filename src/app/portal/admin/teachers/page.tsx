import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser, requireAdmin } from '../../../../server/auth/session';
import { getAllTeachers } from '../../../../server/teachers';
import { AdminTeachersTable } from '../../../../components/portal/AdminTeachersTable';

export const metadata: Metadata = { title: 'Teachers' };

export default async function AdminTeachersPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/portal/login');

  try {
    await requireAdmin();
  } catch {
    redirect('/portal/sessions');
  }

  const teachers = await getAllTeachers();

  return <AdminTeachersTable teachers={teachers} />;
}
