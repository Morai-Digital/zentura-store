import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'zentura_admin';
export const MAX_AGE = 60 * 60 * 8;

export const isConfigured = () =>
  Boolean(process.env.ADMIN_PASSWORD) && (process.env.SESSION_SECRET || '').length >= 32;

// The password is part of the key, so changing it signs everyone out.
const sign = (value) =>
  crypto.createHmac('sha256', `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(value).digest('hex');

const same = (a, b) => {
  const h = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

export const checkPassword = (input) => isConfigured() && same(input, process.env.ADMIN_PASSWORD);

export function createToken() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  return `${expires}.${sign(expires)}`;
}

export async function isAdmin() {
  if (!isConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value || '').split('.');
  return Boolean(expires && signature && Number(expires) > Date.now() && same(signature, sign(expires)));
}
