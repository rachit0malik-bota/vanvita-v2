import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../../server/auth/session';
import { getPortalTeacher } from '../../../../server/teachers';
import { getBookingsForTeacher } from '../../../../server/bookings';
import { SessionsList } from '../../../../components/portal/SessionsList';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { EmptyState } from '@astryxdesign/core/EmptyState';

export const metadata: Metadata = { title: 'My Sessions' };

export default async function SessionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/portal/login');

  const teacher = await getPortalTeacher(user);
  if (!teacher) {
    return (
      <Layout height="fill" contentWidth={640}>
        <LayoutContent role="main" padding={6}>
          <EmptyState
            title="No teacher profile found"
            description="Please contact admin."
          />
        </LayoutContent>
      </Layout>
    );
  }

  const upcoming = await getBookingsForTeacher(teacher.id, true);
  const past = await getBookingsForTeacher(teacher.id, false);

  return <SessionsList upcoming={upcoming} past={past} />;
}
