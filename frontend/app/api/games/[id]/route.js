import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import pool from '@/lib/db';
import { findGame, isCatalogId } from '@/lib/games';

export async function GET(request, { params }) {
  await connection();

  const { id } = await params;
  if (!isCatalogId(id))
    return Response.json({ error: 'Game unavailable' }, { status: 404 });

  const libraryView = request.nextUrl.searchParams.get('view') === 'library';
  const headers = libraryView ? { 'Cache-Control': 'no-store' } : {};

  try {
    const user = libraryView ? await getCurrentUser(request) : null;
    if (libraryView && !user) {
      return Response.json(
        { error: 'Sign in to view your library.' },
        { status: 401, headers },
      );
    }
    const game = await findGame(id, pool, user?.user_id ?? null);
    if (!game)
      return Response.json(
        { error: 'Game unavailable' },
        { status: 404, headers },
      );
    return Response.json(game, { headers });
  } catch (error) {
    console.error('GameHub detail query failed:', error.code ?? error.name);
    return Response.json(
      { error: 'Could not load game details.' },
      { status: 503, headers },
    );
  }
}
