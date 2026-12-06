import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  await connection();

  try {
    const user = await getCurrentUser(request);
    return Response.json(
      { user },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('GameHub session check failed:', error.code ?? error.name);
    return Response.json(
      { error: 'Could not check sign-in status.' },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }
}
