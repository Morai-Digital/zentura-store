import { NextResponse } from 'next/server';
import { COOKIE, MAX_AGE, checkPassword, createToken, isConfigured } from '@/lib/auth';
import { fail, sameOrigin } from '@/lib/api';
import { countAttempt } from '@/lib/store';

export async function POST(request) {
  if (!sameOrigin(request)) return fail('Request blocked.', 403);
  if (!isConfigured()) return fail('Set ADMIN_PASSWORD and SESSION_SECRET (32+ characters) first.', 503);
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  if ((await countAttempt(ip)) > 10) return fail('Too many attempts. Try again in 15 minutes.', 429);
  const body = await request.json().catch(() => ({}));
  if (!checkPassword(body.password || '')) return fail('Wrong password.', 401);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE, createToken(), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL), path: '/', maxAge: MAX_AGE,
  });
  return response;
}
