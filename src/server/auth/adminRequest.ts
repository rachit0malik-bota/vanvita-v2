/**
 * Shared admin auth for portal API routes.
 */

import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { db, profiles } from '../../db';

export async function getAdminRequestUser(): Promise<{
  id: string | null;
  status: 401 | 403 | null;
  message: string | null;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return { id: null, status: 401, message: 'Unauthorized' };

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) return { id: null, status: 401, message: 'Unauthorized' };

  const [profile] = await db
    .select({ id: profiles.id, role: profiles.role, deletedAt: profiles.deletedAt })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (!profile || profile.deletedAt) {
    return { id: null, status: 401, message: 'Unauthorized' };
  }
  if (profile.role !== 'admin') {
    return { id: null, status: 403, message: 'Admin access required' };
  }
  return { id: profile.id, status: null, message: null };
}
