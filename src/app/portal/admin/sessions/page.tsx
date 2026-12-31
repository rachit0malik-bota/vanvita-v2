import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser, requireAdmin } from '../../../../server/auth/session';
import { db, bookings, teachers, profiles, sessionTypes } from '../../../../db';
import { desc, eq } from 'drizzle-orm';
import { AdminSessionsTable } from '../../../../components/portal/AdminSessionsTable';

export const metadata: Metadata = { title: 'All Sessions' };

export default async function AdminSessionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/portal/login');

  try {
    await requireAdmin();
  } catch {
    redirect('/portal/sessions');
  }

  const rows = await db
    .select({
      id: bookings.id,
      referenceCode: bookings.referenceCode,
      status: bookings.status,
      sessionTypeId: bookings.sessionTypeId,
      sessionLabel: sessionTypes.label,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      createdAt: bookings.createdAt,
      clientName: bookings.clientName,
      clientEmail: bookings.clientEmail,
      timezoneCity: bookings.timezoneCity,
      teacherName: profiles.fullName,
      teacherSlug: teachers.slug,
      notes: bookings.notes,
    })
    .from(bookings)
    .leftJoin(teachers, eq(bookings.teacherId, teachers.id))
    .leftJoin(profiles, eq(teachers.profileId, profiles.id))
    .leftJoin(sessionTypes, eq(bookings.sessionTypeId, sessionTypes.id))
    .orderBy(desc(bookings.startsAt))
    .limit(200);

  // KPIs
  const total = rows.length;
  const confirmed = rows.filter((r) => r.status === 'confirmed').length;
  const completed = rows.filter((r) => r.status === 'completed').length;
  const cancelled = rows.filter((r) => r.status === 'cancelled').length;

  return (
    <AdminSessionsTable
      sessions={rows.map((r) => ({
        ...r,
        startsAt: r.startsAt.toISOString(),
        endsAt: r.endsAt.toISOString(),
        createdAt: r.createdAt.toISOString(),
        sessionLabel: r.sessionLabel ?? r.sessionTypeId,
        teacherName: r.teacherName ?? 'Unknown',
      }))}
      kpis={{ total, confirmed, completed, cancelled }}
    />
  );
}
