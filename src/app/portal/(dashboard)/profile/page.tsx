import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../../server/auth/session';
import { getPortalTeacher } from '../../../../server/teachers';
import { ProfileEditor } from '../../../../components/portal/ProfileEditor';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { EmptyState } from '@astryxdesign/core/EmptyState';

export const metadata: Metadata = { title: 'My Profile' };

export default async function ProfilePage() {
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

  return (
    <ProfileEditor
      email={user.email}
      initialProfile={{
        fullName: user.fullName,
        yearsExperience: teacher.yearsExperience,
        roleTitle: teacher.roleTitle,
        baseCity: teacher.baseCity,
        languages: teacher.languages ?? [],
        lineage: teacher.lineage,
        bio: teacher.bio,
        certifications: teacher.certifications ?? [],
        specialties: teacher.specialties ?? [],
        imageUrl: teacher.imageUrl,
      }}
    />
  );
}
