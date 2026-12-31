/**
 * Server-side auth helpers built on Supabase Auth.
 *
 * All functions are server-only (no "use client" here).
 */

import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { eq, sql } from 'drizzle-orm';
import { db, profiles } from '../../db';
import { ensureTeacherProfile } from '../teachers';
import type { profiles as profilesType } from '../../db/schema';

type Profile = typeof profiles.$inferSelect;

// ---------------------------------------------------------------------------
// Supabase server client (reads/sets the auth cookie from the request)
// ---------------------------------------------------------------------------
function getSupabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  if (!url || !anonKey) {
    throw new Error('Supabase env vars not set');
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
    },
  });
}

// ---------------------------------------------------------------------------
// Get the current session user (cached per request via React cache)
// ---------------------------------------------------------------------------
export const getCurrentUser = cache(async (): Promise<Profile | null> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('sb-access-token')?.value;
  if (!accessToken) return null;

  const supabase = getSupabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;

  const profile = await db.query.profiles.findFirst({
    where: (p, { eq }) => eq(p.id, user.id),
  });

  return profile ?? null;
});

// ---------------------------------------------------------------------------
// Role guards
// ---------------------------------------------------------------------------
export async function requireAuth(): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError('Not authenticated', 401);
  }
  return user;
}

export async function requireTeacher(): Promise<Profile> {
  const user = await requireAuth();
  if (user.role !== 'teacher' && user.role !== 'admin') {
    throw new AuthError('Insufficient permissions', 403);
  }
  return user;
}

export async function requireAdmin(): Promise<Profile> {
  const user = await requireAuth();
  if (user.role !== 'admin') {
    throw new AuthError('Admin access required', 403);
  }
  return user;
}

// ---------------------------------------------------------------------------
// Custom error class so callers can distinguish auth errors from app errors
// ---------------------------------------------------------------------------
export class AuthError extends Error {
  constructor(message: string, public statusCode: number = 401) {
    super(message);
    this.name = 'AuthError';
  }
}

// ---------------------------------------------------------------------------
// Invite a new teacher (admin only – uses service-role key)
//
// Flow:
//  1. Try inviteUserByEmail  → creates user + sends via Supabase mailer
//  2. If the user already exists, or Supabase hits its 2-emails/hour cap:
//       a. generateLink({ type: 'invite' }) → produces a fresh OTP link
//       b. Send the email ourselves via Resend
//  Any other Supabase error is re-thrown.
// ---------------------------------------------------------------------------
export async function inviteTeacher(rawEmail: string, fullName: string): Promise<void> {
  const email = rawEmail.trim().toLowerCase();

  const [existing] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(sql`lower(${profiles.email}) = ${email}`)
    .limit(1);
  if (existing?.role === 'admin') {
    throw new Error(`${email} belongs to an admin account and cannot be invited as a teacher.`);
  }

  const { sendTeacherInviteEmail } = await import('../email/index');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const siteUrl     = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

  const supabaseAdmin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  // ── Step 1: Try the happy-path invite ─────────────────────────────────────
  const { data: inviteData, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo: `${siteUrl}/portal/accept-invite`,
  });

  if (!error) {
    // Store invite status in profiles (upsert in case trigger already created row)
    const userId = inviteData.user?.id;
    if (userId) {
      await upsertInvitePending(userId, email, fullName);
    }
    return;
  }

  const errorMessage = error.message?.toLowerCase() ?? '';
  const isAlreadyRegistered =
    errorMessage.includes('already been registered') ||
    errorMessage.includes('already registered') ||
    error.status === 422;
  const isRateLimited =
    errorMessage.includes('rate limit') ||
    error.status === 429;

  if (!isAlreadyRegistered && !isRateLimited) {
    throw new Error(`Failed to invite ${email}: ${error.message}`);
  }

  // generateLink produces a fresh OTP without using Supabase's mailer
  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'invite',
    email,
    options: {
      data: { full_name: fullName },
      redirectTo: `${siteUrl}/portal/accept-invite`,
    },
  });

  if (linkError || !linkData?.properties?.action_link) {
    throw new Error(
      `Failed to invite ${email}: ${linkError?.message ?? 'Could not generate invite link'}`,
    );
  }

  const userId = linkData.user?.id;
  if (userId) {
    await upsertInvitePending(userId, email, fullName);
  }

  try {
    await sendTeacherInviteEmail({
      email,
      fullName,
      inviteUrl: linkData.properties.action_link,
    });
  } catch (sendErr) {
    if (isRateLimited) {
      const detail = sendErr instanceof Error ? sendErr.message : 'Resend send failed';
      throw new Error(
        `Supabase invite mail is rate-limited, and the Resend fallback could not deliver to ${email}. ${detail}`,
      );
    }
    throw sendErr;
  }
}

// ---------------------------------------------------------------------------
// Upsert a profile row with status = 'pending'.
// Also creates a stub teachers row so the teacher can set availability
// immediately after accepting the invite.
//
// Handles three scenarios:
//   A) Fresh invite      → new profile + teachers row
//   B) Re-invite (same UUID, e.g. pending teacher re-sent invite)
//                        → update status/invitedAt only
//   C) Re-invite after soft-delete
//      → Supabase gives a NEW UUID for the same email.
//        We transfer the old profile + teachers rows to the new UUID so
//        all historical data (bookings, availability) is preserved.
// ---------------------------------------------------------------------------
async function upsertInvitePending(userId: string, email: string, fullName: string) {
  // ── Check if there is already a profile row for this email ───────────────
  const existingByEmail = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(sql`lower(${profiles.email}) = ${email}`)
    .limit(1)
    .then((r) => r[0]);

  if (existingByEmail && existingByEmail.id !== userId) {
    // ── Scenario C: same email, different UUID (deleted + re-invited) ──────
    // Move the profile and its references in ONE statement so the foreign
    // key checks run only after both sides have the new UUID.
    const oldId = existingByEmail.id;

    await db.execute(sql`
      WITH moved_teachers AS (
        UPDATE teachers SET profile_id = ${userId} WHERE profile_id = ${oldId}
      ),
      moved_audit AS (
        UPDATE audit_log SET actor_id = ${userId} WHERE actor_id = ${oldId}
      )
      UPDATE profiles SET
        id         = ${userId},
        email      = ${email},
        full_name  = ${fullName},
        status     = 'pending',
        deleted_at = NULL,
        invited_at = NOW(),
        updated_at = NOW()
      WHERE id = ${oldId}
    `);
  } else {
    // ── Scenarios A + B: insert or update by ID ─────────────────────────────
    await db
      .insert(profiles)
      .values({
        id: userId,
        email,
        fullName,
        role: 'teacher',
        status: 'pending',
        invitedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          status:    'pending',
          deletedAt: null,       // clear any soft-delete flag
          invitedAt: new Date(),
          updatedAt: new Date(),
        },
      });
  }

  // ── Every scenario must end with a teachers row ──────────────────────────
  await ensureTeacherProfile(userId, fullName);
}

// ---------------------------------------------------------------------------
// Mark profile as active (called after teacher sets password on accept-invite)
// ---------------------------------------------------------------------------
export async function markProfileActive(userId: string): Promise<void> {
  const [profile] = await db
    .update(profiles)
    .set({ status: 'active', updatedAt: new Date() })
    .where(eq(profiles.id, userId))
    .returning();

  if (profile?.role === 'teacher' && !profile.deletedAt) {
    await ensureTeacherProfile(profile.id, profile.fullName);
  }
}

// ---------------------------------------------------------------------------
// Set a teacher's status (admin operation: active ↔ inactive)
// ---------------------------------------------------------------------------
export async function setProfileStatus(
  userId: string,
  newStatus: 'active' | 'inactive',
): Promise<void> {
  await db
    .update(profiles)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(eq(profiles.id, userId));
}

// ---------------------------------------------------------------------------
// Soft-delete a teacher (admin operation)
//
// What happens:
//  1. Sets deleted_at timestamp on the profile row (keeps data for audit).
//  2. Sets status = 'inactive' so the login route also rejects them.
//  3. Removes the Supabase Auth user so they can no longer log in.
//
// The profile row is NOT physically removed — it stays in the DB forever.
// ---------------------------------------------------------------------------
export async function softDeleteTeacher(userId: string): Promise<void> {
  // 1. Mark deleted in our DB
  await db
    .update(profiles)
    .set({ deletedAt: new Date(), status: 'inactive', updatedAt: new Date() })
    .where(eq(profiles.id, userId));

  // 2. Hard-delete the Supabase Auth user so they are fully removed from auth.users
  //    (our DB row stays — only the auth login identity is removed)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const supabaseAdmin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

  if (error) {
    // Log but don't throw — the DB is already soft-deleted; Supabase removal is best-effort.
    // Common harmless case: user never accepted invite so auth row never existed.
    console.error(`[softDeleteTeacher] Supabase deleteUser failed for ${userId}:`, error.message);
  }
}
