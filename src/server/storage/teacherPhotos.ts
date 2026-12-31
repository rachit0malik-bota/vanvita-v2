/**
 * Teacher profile photos in Supabase Storage.
 * Server-only: uploads use the service-role key and never run in the browser.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const TEACHER_PHOTOS_BUCKET = 'teacher-photos';
export const TEACHER_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

type AllowedMime = keyof typeof ALLOWED_TYPES;

function getStorageAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Supabase storage env vars not set');
  }
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

export function detectImageMime(bytes: Uint8Array): AllowedMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

export function storagePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${TEACHER_PHOTOS_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  const path = decodeURIComponent(url.slice(index + marker.length).split('?')[0] ?? '');
  return path || null;
}

async function ensureTeacherPhotosBucket(admin: SupabaseClient) {
  const existing = await admin.storage.getBucket(TEACHER_PHOTOS_BUCKET);
  if (existing.data) return;

  const { error } = await admin.storage.createBucket(TEACHER_PHOTOS_BUCKET, {
    public: true,
    fileSizeLimit: TEACHER_PHOTO_MAX_BYTES,
    allowedMimeTypes: Object.keys(ALLOWED_TYPES),
  });

  if (error && !/already exists/i.test(error.message)) {
    throw new Error(error.message);
  }
}

export async function uploadTeacherPhoto(options: {
  teacherId: string;
  bytes: Uint8Array;
  mime: AllowedMime;
}): Promise<{ path: string; publicUrl: string }> {
  const admin = getStorageAdmin();
  await ensureTeacherPhotosBucket(admin);

  const ext = ALLOWED_TYPES[options.mime];
  const path = `${options.teacherId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await admin.storage.from(TEACHER_PHOTOS_BUCKET).upload(path, options.bytes, {
    contentType: options.mime,
    upsert: false,
    cacheControl: '3600',
  });
  if (error) throw new Error(error.message);

  const { data } = admin.storage.from(TEACHER_PHOTOS_BUCKET).getPublicUrl(path);
  if (!data.publicUrl) throw new Error('Could not build a public photo URL');

  return { path, publicUrl: data.publicUrl };
}

export async function deleteTeacherPhoto(path: string) {
  const admin = getStorageAdmin();
  const { error } = await admin.storage.from(TEACHER_PHOTOS_BUCKET).remove([path]);
  if (error) {
    console.error('[deleteTeacherPhoto]', error.message);
  }
}
