import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../../server/auth/session';
import { getPortalTeacher } from '../../../../server/teachers';
import { db, availabilityRules, availabilityExceptions } from '../../../../db';
import { eq } from 'drizzle-orm';
import { AvailabilityEditor } from '../../../../components/portal/AvailabilityEditor';
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Banner } from '@astryxdesign/core/Banner';

export const metadata: Metadata = { title: 'My Availability' };

export default async function AvailabilityPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/portal/login');

  const teacher = await getPortalTeacher(user);
  if (!teacher) {
    return (
      <Layout height="fill" contentWidth={640}>
        <LayoutContent role="main" padding={6}>
          <EmptyState
            title="Profile not set up yet"
            description="Your teacher profile is being configured by the admin. Once it's ready you'll be able to set your availability here. Contact your admin if this persists."
          />
        </LayoutContent>
      </Layout>
    );
  }

  const isIncomplete = !teacher.roleTitle || !teacher.baseCity;

  const rules = await db
    .select()
    .from(availabilityRules)
    .where(eq(availabilityRules.teacherId, teacher.id));

  const exceptions = await db
    .select()
    .from(availabilityExceptions)
    .where(eq(availabilityExceptions.teacherId, teacher.id));

  return (
    <VStack gap={0} height="100%">
      {isIncomplete ? (
        <Banner
          status="warning"
          title="Profile details incomplete"
          description="Add your role and city on My Profile so clients can book you. You can still set your availability now."
          container="section"
          collapsible={false}
        />
      ) : null}
      <AvailabilityEditor
        teacherId={teacher.id}
        initialRules={rules}
        initialExceptions={exceptions}
      />
    </VStack>
  );
}
