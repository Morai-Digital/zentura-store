import 'server-only';
import { NextResponse } from 'next/server';
import { isAdmin } from './auth';
import { SetupError } from './store';
import { ValidationError } from './validate';

export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  try { return new URL(origin).host === host; } catch { return false; }
}

/** Wraps an admin-only route: checks origin and login, and turns known errors into messages. */
export const adminRoute = (handler) => async (request, context) => {
  if (!sameOrigin(request)) return fail('Request blocked.', 403);
  if (!(await isAdmin())) return fail('Please sign in again.', 401);
  try {
    return await handler(request, context);
  } catch (e) {
    if (e instanceof ValidationError) return fail(e.message, 400);
    if (e instanceof SetupError) return fail(e.message, 503);
    console.error(e);
    return fail('Something went wrong. Check the server logs.', 500);
  }
};
