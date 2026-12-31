/**
 * POST /api/portal/mark-invite-accepted
 *
 * Called by AcceptInviteForm after supabase.auth.updateUser({ password }) succeeds.
 * Receives the access_token in the Authorization header, verifies it with Supabase,
 * then marks the teacher's profile invite_status = 'accepted'.
 *
 * No session cookie is required – this endpoint only needs the OTP-derived token.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { markProfileActive } from '../../../../server/auth/session';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization') ?? '';
  const accessToken = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!accessToken) {
    return NextResponse.json({ message: 'Missing token' }, { status: 401 });
  }

  // Verify the token with Supabase to get the user's ID
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return NextResponse.json({ message: 'Invalid or expired token' }, { status: 401 });
  }

  try {
    await markProfileActive(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[mark-invite-accepted]', err);
    return NextResponse.json({ message: 'Failed to update invite status' }, { status: 500 });
  }
}
