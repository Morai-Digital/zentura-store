import { NextResponse } from 'next/server';
import { COOKIE } from '@/lib/auth';
import { fail, sameOrigin } from '@/lib/api';

export async function POST(request) {
  if (!sameOrigin(request)) return fail('Request blocked.', 403);
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE);
  return response;
}
