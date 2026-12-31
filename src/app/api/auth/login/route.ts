import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, profiles } from '../../../../db';
import { eq } from 'drizzle-orm';
import { authLimiter } from '../../../../lib/rateLimit';

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const limit = authLimiter.check(ip);
  if (!limit.ok) {
    return NextResponse.json({ message: 'Too many login attempts. Please wait a minute.' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { email, password } = parsed.data;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.session) {
    return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
  }

  // Check profile is active and has the portal role
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, data.user.id))
    .limit(1)
    .then((r) => r[0]);

  if (!profile) {
    return NextResponse.json({ message: 'Account not found. Please contact your admin.' }, { status: 403 });
  }

  if (profile.status === 'pending') {
    return NextResponse.json(
      { message: 'Your account is pending activation. Please check your email for the invite link.' },
      { status: 403 },
    );
  }

  if (profile.status === 'inactive') {
    return NextResponse.json(
      { message: 'Your account has been deactivated. Please contact your admin.' },
      { status: 403 },
    );
  }

  // Set the access token as an HTTP-only cookie
  const response = NextResponse.json({ ok: true });

  response.cookies.set('sb-access-token', data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  response.cookies.set('sb-refresh-token', data.session.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return response;
}
