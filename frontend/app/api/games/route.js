import { connection } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  await connection();

  const { rows } = await pool.query(`
    SELECT game_id, title, description, price
    FROM game
    WHERE is_active = TRUE
    ORDER BY title, game_id
  `);

  return Response.json(rows);
}
