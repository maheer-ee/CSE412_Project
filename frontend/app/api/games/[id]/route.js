import { connection } from 'next/server';
import { findGame, isCatalogId } from '@/lib/games';

export async function GET(request, { params }) {
  await connection();

  const { id } = await params;
  const game = isCatalogId(id) ? await findGame(id) : null;

  if (!game) {
    return Response.json({ error: 'Game unavailable' }, { status: 404 });
  }

  return Response.json(game);
}
