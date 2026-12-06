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
      SELECT g.game_id, g.title, g.is_active, purchase.purchase_id,
        purchase.price_at_purchase
      FROM library l JOIN game g USING (game_id)
      LEFT JOIN LATERAL (
        SELECT p.purchase_id, p.price_at_purchase
        FROM purchase p
        WHERE p.user_id = l.user_id AND p.game_id = l.game_id
          AND p.status = 'Completed'
        ORDER BY p.purchase_id DESC
        LIMIT 1
      ) purchase ON true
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
