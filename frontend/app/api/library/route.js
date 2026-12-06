import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import pool from '@/lib/db';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request) {
  await connection();

  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return Response.json(
        { error: 'Sign in to view your library.' },
        { status: 401, headers },
      );
    }

    const { rows } = await pool.query(
      `
      SELECT g.game_id, g.title, g.is_active
      FROM library l JOIN game g USING (game_id)
      WHERE l.user_id = $1
      ORDER BY lower(g.title), g.game_id
    `,
      [user.user_id],
    );

    return Response.json({ games: rows }, { headers });
  } catch (error) {
    console.error('GameHub library query failed:', error.code ?? error.name);
    return Response.json(
      { error: 'Could not load your library.' },
      { status: 503, headers },
    );
  }
}
