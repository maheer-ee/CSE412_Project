import { NextResponse } from 'next/server';
import { isSameOrigin, sessionCookie, sessionOptions } from '@/lib/auth';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Request not allowed.' },
      { status: 403 },
    );
  }

  const response = NextResponse.json({ signedOut: true });
  response.cookies.set(sessionCookie, '', sessionOptions(request, 0));
  return response;
}
