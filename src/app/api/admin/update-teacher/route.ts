/**
 * PUT /api/admin/update-teacher
 * Admin-only: edit a teacher's public profile and listing fields.
 */

import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminRequestUser } from '../../../../server/auth/adminRequest';
import { updateTeacherByAdmin } from '../../../../server/teachers';

const stringList = z.array(z.string().trim().min(1).max(120)).max(20);

const bodySchema = z.object({
  profileId: z.string().trim().min(1).max(36),
  fullName: z.string().trim().min(1).max(200),
  roleTitle: z.string().trim().max(200),
  baseCity: z.string().trim().max(100),
  timezone: z.string().trim().min(1).max(100),
  lineage: z.string().trim().max(300),
  languages: stringList,
  specialties: stringList,
  certifications: stringList,
  yearsExperience: z.number().int().min(0).max(80),
  availabilityNote: z.string().trim().max(300),
  bio: z.string().trim().max(4000),
  imageUrl: z.string().trim().max(500),
  imageAlt: z.string().trim().max(300),
  defaultMeetingUrl: z.string().trim().max(500).nullable(),
  sortOrder: z.number().int().min(0).max(9999),
  isPublic: z.boolean(),
});

export async function PUT(request: NextRequest) {
  const admin = await getAdminRequestUser();
  if (!admin.id || admin.status) {
    return NextResponse.json({ message: admin.message ?? 'Unauthorized' }, { status: admin.status ?? 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { profileId, defaultMeetingUrl, ...rest } = parsed.data;

  try {
    const updated = await updateTeacherByAdmin(profileId, {
      fullName: rest.fullName,
      roleTitle: rest.roleTitle,
      baseCity: rest.baseCity,
      timezone: rest.timezone,
      lineage: rest.lineage,
      languages: rest.languages,
      specialties: rest.specialties,
      certifications: rest.certifications,
      yearsExperience: rest.yearsExperience,
      availabilityNote: rest.availabilityNote,
      bio: rest.bio,
      imageUrl: rest.imageUrl,
      imageAlt: rest.imageAlt,
      defaultMeetingUrl: defaultMeetingUrl || null,
      sortOrder: rest.sortOrder,
      isPublic: rest.isPublic,
    });
    if (!updated) {
      return NextResponse.json({ message: 'Teacher not found' }, { status: 404 });
    }
    revalidateTag('teachers', { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[update-teacher]', err);
    return NextResponse.json({ message: 'Failed to update teacher.' }, { status: 500 });
  }
}
