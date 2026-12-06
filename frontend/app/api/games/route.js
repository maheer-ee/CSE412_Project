import { connection } from 'next/server';
import pool from '@/lib/db';

export async function GET(request) {
  await connection();

  const title = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  const { rows } = await pool.query(
    `
    SELECT game_id, title, description, price
    FROM game
    WHERE is_active = TRUE
      AND strpos(lower(title), lower($1)) > 0
    ORDER BY title, game_id
  `,
    [title],
  );

  return Response.json(rows);
}
