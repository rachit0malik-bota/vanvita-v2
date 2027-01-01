/**
 * Teacher service – public and portal reads.
 * All DB calls are server-only.
 */

import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { unstable_cache as nextCache } from 'next/cache';
import { db, teachers, profiles } from '../../db';
import { MASTER_TEACHERS } from '../../data/vanvitaData';
import type { MasterTeacher } from '../../types/vanvita';

export type PublicTeacher = {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  baseCity: string;
  timezone: string;
  lineage: string;
  languages: string[];
  specialties: string[];
  certifications: string[];
  yearsExperience: number;
  availabilityNote: string;
  bio: string;
  imageUrl: string;
  imageAlt: string;
  defaultMeetingUrl: string | null;
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

/** Map a public DB teacher onto the UI `MasterTeacher` shape. Uses slug as `id`. */
export function toMasterTeacher(teacher: PublicTeacher): MasterTeacher {
  const staticMatch = MASTER_TEACHERS.find((m) => m.id === teacher.slug);
  return {
    id: teacher.slug,
    name: teacher.name,
    role: teacher.roleTitle,
    baseCity: teacher.baseCity,
    timezone: teacher.timezone,
    lineage: teacher.lineage,
    languages: asStringArray(teacher.languages),
    specialties: asStringArray(teacher.specialties),
    yearsExperience: teacher.yearsExperience,
    availabilityNote: teacher.availabilityNote,
    bio: teacher.bio,
    fullBio: staticMatch?.fullBio,
    imageUrl: teacher.imageUrl,
    imageAlt: teacher.imageAlt,
    galleryImages: staticMatch?.galleryImages,
  };
}

export async function getPublicMasterTeachers(): Promise<MasterTeacher[]> {
  if (!process.env.DATABASE_URL) {
    return MASTER_TEACHERS;
  }
  try {
    const teachersFromDb = await getPublicTeachers();
    if (teachersFromDb.length === 0) {
      return MASTER_TEACHERS;
    }
    return teachersFromDb.map(toMasterTeacher);
  } catch (err) {
    console.warn(
      'Falling back to static MASTER_TEACHERS:',
      err instanceof Error ? err.message : err
    );
    return MASTER_TEACHERS;
  }
}

// ---------------------------------------------------------------------------
// Public teacher list (cached, tagged so admin edits can revalidate)
// ---------------------------------------------------------------------------
export const getPublicTeachers = nextCache(
  async (): Promise<PublicTeacher[]> => {
    const rows = await db
      .select({
        id: teachers.id,
        slug: teachers.slug,
        name: profiles.fullName,
        roleTitle: teachers.roleTitle,
        baseCity: teachers.baseCity,
        timezone: teachers.timezone,
        lineage: teachers.lineage,
        languages: teachers.languages,
        specialties: teachers.specialties,
        certifications: teachers.certifications,
        yearsExperience: teachers.yearsExperience,
        availabilityNote: teachers.availabilityNote,
        bio: teachers.bio,
        imageUrl: teachers.imageUrl,
        imageAlt: teachers.imageAlt,
        defaultMeetingUrl: teachers.defaultMeetingUrl,
      })
      .from(teachers)
      .innerJoin(profiles, eq(teachers.profileId, profiles.id))
      .where(and(eq(teachers.isPublic, true), eq(profiles.status, 'active'), isNull(profiles.deletedAt)))
      .orderBy(asc(teachers.sortOrder));

    return rows as PublicTeacher[];
  },
  ['public-teachers'],
  { tags: ['teachers'], revalidate: 300 }
);

// ---------------------------------------------------------------------------
// All teachers (admin only – not cached)
// Starts from profiles WHERE role='teacher' so newly-invited users (who have
// a profile row but no teachers row yet) also appear in the list.
// ---------------------------------------------------------------------------
export async function getAllTeachers() {
  return db
    .select({
      // profiles fields (always present)
      profileId:  profiles.id,
      name:       profiles.fullName,
      email:      profiles.email,
      status:     profiles.status,
      invitedAt:  profiles.invitedAt,
      // teachers fields (null until teacher completes setup)
      id:               teachers.id,
      slug:             teachers.slug,
      sortOrder:        teachers.sortOrder,
      isPublic:         teachers.isPublic,
      roleTitle:        teachers.roleTitle,
      baseCity:         teachers.baseCity,
      timezone:         teachers.timezone,
      lineage:          teachers.lineage,
      languages:        teachers.languages,
      specialties:      teachers.specialties,
      certifications:   teachers.certifications,
      yearsExperience:  teachers.yearsExperience,
      availabilityNote: teachers.availabilityNote,
      bio:              teachers.bio,
      imageUrl:         teachers.imageUrl,
      imageAlt:         teachers.imageAlt,
      defaultMeetingUrl: teachers.defaultMeetingUrl,
    })
    .from(profiles)
    .leftJoin(teachers, eq(teachers.profileId, profiles.id))
    .where(and(eq(profiles.role, 'teacher'), isNull(profiles.deletedAt)))
    .orderBy(
      // fully set-up teachers first (by sort_order), then pending invites at bottom
      sql`CASE WHEN ${teachers.sortOrder} IS NULL THEN 1 ELSE 0 END`,
      asc(teachers.sortOrder),
      asc(profiles.createdAt),
    );
}

// ---------------------------------------------------------------------------
// Single teacher by slug (public)
// ---------------------------------------------------------------------------
export const getTeacherBySlug = nextCache(
  async (slug: string): Promise<PublicTeacher | null> => {
    const rows = await db
      .select({
        id: teachers.id,
        slug: teachers.slug,
        name: profiles.fullName,
        roleTitle: teachers.roleTitle,
        baseCity: teachers.baseCity,
        timezone: teachers.timezone,
        lineage: teachers.lineage,
        languages: teachers.languages,
        specialties: teachers.specialties,
        certifications: teachers.certifications,
        yearsExperience: teachers.yearsExperience,
        availabilityNote: teachers.availabilityNote,
        bio: teachers.bio,
        imageUrl: teachers.imageUrl,
        imageAlt: teachers.imageAlt,
        defaultMeetingUrl: teachers.defaultMeetingUrl,
      })
      .from(teachers)
      .innerJoin(profiles, eq(teachers.profileId, profiles.id))
      .where(and(eq(teachers.slug, slug), eq(teachers.isPublic, true), isNull(profiles.deletedAt)))
      .limit(1);

    return (rows[0] as PublicTeacher) ?? null;
  },
  ['teacher-by-slug'],
  { tags: ['teachers'], revalidate: 300 }
);

// ---------------------------------------------------------------------------
// Get teacher by profile ID (portal – not cached)
// ---------------------------------------------------------------------------
export async function getTeacherByProfileId(profileId: string) {
  const rows = await db
    .select()
    .from(teachers)
    .where(eq(teachers.profileId, profileId))
    .limit(1);
  return rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Ensure a teachers row exists for a teacher profile.
// Creates a hidden stub row when missing so availability and sessions work.
// ---------------------------------------------------------------------------
export async function ensureTeacherProfile(profileId: string, fullName: string) {
  const existing = await getTeacherByProfileId(profileId);
  if (existing) return existing;

  const slug = await generateUniqueSlug(fullName);
  await db
    .insert(teachers)
    .values({
      profileId,
      slug,
      roleTitle: '',
      baseCity: '',
      timezone: 'UTC',
      sortOrder: 0,
      isPublic: false,
    })
    .onConflictDoNothing({ target: teachers.profileId });

  const created = await getTeacherByProfileId(profileId);
  if (!created) throw new Error(`Could not create teacher profile for ${profileId}`);
  return created;
}

/** Portal lookup: teacher accounts always get a teachers row; admins only if one exists. */
export async function getPortalTeacher(user: typeof profiles.$inferSelect) {
  if (user.role === 'teacher' && user.status === 'active' && !user.deletedAt) {
    return ensureTeacherProfile(user.id, user.fullName);
  }
  return getTeacherByProfileId(user.id);
}

/** Convert "Jane Doe" → "jane-doe", with numeric suffix if slug is taken. */
async function generateUniqueSlug(fullName: string): Promise<string> {
  const base = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 90)
    .replace(/^-|-$/g, '')
    || 'teacher';

  const existing = await db
    .select({ slug: teachers.slug })
    .from(teachers)
    .then((rows) => new Set(rows.map((r) => r.slug)));

  if (!existing.has(base)) return base;

  for (let i = 2; i < 100; i++) {
    const candidate = `${base}-${i}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${base}-${Math.random().toString(16).slice(2, 8)}`;
}

export type AdminTeacherUpdate = {
  fullName: string;
  roleTitle: string;
  baseCity: string;
  timezone: string;
  lineage: string;
  languages: string[];
  specialties: string[];
  certifications: string[];
  yearsExperience: number;
  availabilityNote: string;
  bio: string;
  imageUrl: string;
  imageAlt: string;
  defaultMeetingUrl: string | null;
  sortOrder: number;
  isPublic: boolean;
};

function uniqueList(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

async function getEditableTeacherProfile(profileId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.id, profileId), eq(profiles.role, 'teacher'), isNull(profiles.deletedAt)))
    .limit(1);
  return profile ?? null;
}

/** Admin: show or hide a teacher on the public site. Creates a stub row if needed. */
export async function setTeacherPublic(profileId: string, isPublic: boolean) {
  const profile = await getEditableTeacherProfile(profileId);
  if (!profile) return null;

  const teacher = await ensureTeacherProfile(profile.id, profile.fullName);
  const now = new Date();
  await db
    .update(teachers)
    .set({ isPublic, updatedAt: now })
    .where(eq(teachers.id, teacher.id));

  return { ...teacher, isPublic };
}

/** Admin: update a teacher's public profile and listing fields. */
export async function updateTeacherByAdmin(profileId: string, data: AdminTeacherUpdate) {
  const profile = await getEditableTeacherProfile(profileId);
  if (!profile) return null;

  const teacher = await ensureTeacherProfile(profile.id, profile.fullName);
  const now = new Date();

  await db
    .update(profiles)
    .set({ fullName: data.fullName, updatedAt: now })
    .where(eq(profiles.id, profile.id));

  await db
    .update(teachers)
    .set({
      roleTitle: data.roleTitle,
      baseCity: data.baseCity,
      timezone: data.timezone,
      lineage: data.lineage,
      languages: uniqueList(data.languages),
      specialties: uniqueList(data.specialties),
      certifications: uniqueList(data.certifications),
      yearsExperience: data.yearsExperience,
      availabilityNote: data.availabilityNote,
      bio: data.bio,
      imageUrl: data.imageUrl,
      imageAlt: data.imageAlt,
      defaultMeetingUrl: data.defaultMeetingUrl,
      sortOrder: data.sortOrder,
      isPublic: data.isPublic,
      updatedAt: now,
    })
    .where(eq(teachers.id, teacher.id));

  return { profileId: profile.id, teacherId: teacher.id };
}
