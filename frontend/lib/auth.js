import { createHmac, timingSafeEqual } from 'node:crypto';
import pool from '@/lib/db';

export const sessionCookie = 'gamehub_session';
const sessionLifetime = 8 * 60 * 60;
const sessionPattern = /^([1-9]\d{0,9})\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/;

function sign(payload) {
  const secret = process.env.GAMEHUB_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('Run npm run auth:setup to configure the session secret.');
  }
  return createHmac('sha256', secret).update(payload).digest();
}

function currentTime() {
  return Math.floor(Date.now() / 1000);
}

export function createSession(userId) {
  const payload = `${userId}.${currentTime() + sessionLifetime}`;
  return `${payload}.${sign(payload).toString('base64url')}`;
}

export function sessionOptions(request, maxAge = sessionLifetime) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    path: '/',
    maxAge,
  };
}

export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host') ?? request.nextUrl.host;
  return origin === null || origin === `${request.nextUrl.protocol}//${host}`;
}

export async function getCurrentUser(request) {
  const token = request.cookies.get(sessionCookie)?.value;
  const match = sessionPattern.exec(token ?? '');
  if (!match) return null;

  const [, id, expires, signature] = match;
  if (Number(id) > 2147483647 || Number(expires) <= currentTime()) return null;

  const expected = sign(`${id}.${expires}`).toString('base64url');
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected)))
    return null;

  const { rows } = await pool.query(
    'SELECT user_id, username, role FROM users WHERE user_id = $1',
    [id],
  );
  return rows[0] ?? null;
}
