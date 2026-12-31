/**
 * POST /api/admin/set-teacher-public
 * Admin-only: show or hide a teacher on the public site.
 */

import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getAdminRequestUser } from '../../../../server/auth/adminRequest';
import { setTeacherPublic } from '../../../../server/teachers';

const bodySchema = z.object({
  profileId: z.string().trim().min(1).max(36),
  isPublic: z.boolean(),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminRequestUser();
  if (!admin.id || admin.status) {
    return NextResponse.json({ message: admin.message ?? 'Unauthorized' }, { status: admin.status ?? 401 });
  }


  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  try {
    const updated = await setTeacherPublic(parsed.data.profileId, parsed.data.isPublic);
    if (!updated) {
      return NextResponse.json({ message: 'Teacher not found' }, { status: 404 });
    }
    revalidateTag('teachers', { expire: 0 });
    return NextResponse.json({ ok: true, isPublic: updated.isPublic });
  } catch (err) {
    console.error('[set-teacher-public]', err);
    return NextResponse.json({ message: 'Failed to update visibility.' }, { status: 500 });
  }
}
