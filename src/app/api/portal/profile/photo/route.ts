/**
 * POST /api/portal/profile/photo
 * Upload the signed-in teacher's profile photo to Supabase Storage
 * and save the public URL on the teacher row.
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { revalidateTag } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db, profiles, teachers } from '../../../../../db';
import { getPortalTeacher } from '../../../../../server/teachers';
import {
  TEACHER_PHOTO_MAX_BYTES,
  deleteTeacherPhoto,
  detectImageMime,
  storagePathFromPublicUrl,
  uploadTeacherPhoto,
} from '../../../../../server/storage/teacherPhotos';

async function getAuthUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const {
    data: { user },
  } = await supabase.auth.getUser(token);
  return user?.id ?? null;
}

export async function POST(request: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId)).limit(1);
  if (!profile || profile.deletedAt) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const teacher = await getPortalTeacher(profile);
  if (!teacher) return NextResponse.json({ message: 'Teacher profile not found' }, { status: 404 });

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('photo');
  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'Choose a photo to upload.' }, { status: 400 });
  }
  if (file.size <= 0 || file.size > TEACHER_PHOTO_MAX_BYTES) {
    return NextResponse.json({ message: 'Photo must be 5 MB or smaller.' }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectImageMime(bytes);
  if (!mime) {
    return NextResponse.json(
      { message: 'Use a JPEG, PNG, or WebP photo.' },
      { status: 400 },
    );
  }

  let uploadedPath: string | null = null;
  try {
    const uploaded = await uploadTeacherPhoto({
      teacherId: teacher.id,
      bytes,
      mime,
    });
    uploadedPath = uploaded.path;

    const now = new Date();
    await db
      .update(teachers)
      .set({
        imageUrl: uploaded.publicUrl,
        imageAlt: profile.fullName,
        updatedAt: now,
      })
      .where(eq(teachers.id, teacher.id));

    const previousPath = storagePathFromPublicUrl(teacher.imageUrl);
    if (previousPath && previousPath.startsWith(`${teacher.id}/`) && previousPath !== uploaded.path) {
      await deleteTeacherPhoto(previousPath);
    }

    revalidateTag('teachers', { expire: 0 });

    return NextResponse.json({ imageUrl: uploaded.publicUrl });
  } catch (error) {
    if (uploadedPath) await deleteTeacherPhoto(uploadedPath);
    console.error('[profile photo upload]', error);
    return NextResponse.json({ message: 'Could not upload your photo.' }, { status: 500 });
  }
}
