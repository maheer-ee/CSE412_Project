import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import {
  createSession,
  isSameOrigin,
  sessionCookie,
  sessionOptions,
} from '@/lib/auth';
import { verifyPassword } from '@/lib/password.mjs';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Request not allowed.' },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const username =
    typeof body?.username === 'string' ? body.username.trim() : '';
  const password = body?.password;
  if (
    !username ||
    username.length > 50 ||
    typeof password !== 'string' ||
    !password ||
    password.length > 128
  ) {
    return NextResponse.json(
      { error: 'Enter your username and password.' },
      { status: 400 },
    );
  }

  try {
    const { rows } = await pool.query(
      'SELECT user_id, username, role, password FROM users WHERE username = $1',
      [username],
    );
    const user = rows[0];
    if (!(await verifyPassword(password, user?.password))) {
      return NextResponse.json(
        { error: 'Incorrect username or password.' },
        { status: 401 },
      );
    }

    const { user_id, role } = user;
    const response = NextResponse.json({
      signedIn: true,
      user: { user_id, username: user.username, role },
    });
    response.cookies.set(
      sessionCookie,
      createSession(user.user_id),
      sessionOptions(request),
    );
    return response;
  } catch (error) {
    console.error('GameHub sign-in failed:', error.code ?? error.name);
    return NextResponse.json(
      { error: 'Sign-in is unavailable. Try again shortly.' },
      { status: 503 },
    );
  }
}
