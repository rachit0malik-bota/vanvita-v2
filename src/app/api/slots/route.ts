/**
 * GET /api/slots?sessionType=free-intro&start=ISO&end=ISO&teacher=slug
 *
 * Returns available booking start times in the given range.
 * Public endpoint – no auth required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAvailableSlots } from '../../../server/slots';

const querySchema = z.object({
  sessionType: z.string().min(1),
  start: z.string().datetime(),
  end: z.string().datetime(),
  teacher: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const parsed = querySchema.safeParse({
    sessionType: searchParams.get('sessionType'),
    start: searchParams.get('start'),
    end: searchParams.get('end'),
    teacher: searchParams.get('teacher') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid query parameters' }, { status: 400 });
  }

  const { sessionType, start, end, teacher } = parsed.data;

  try {
    const slots = await getAvailableSlots(sessionType, start, end, teacher);
    return NextResponse.json({ slots }, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[/api/slots]', err);
    return NextResponse.json({ message: 'Failed to load slots' }, { status: 500 });
  }
}
