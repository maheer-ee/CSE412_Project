import { connection } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  await connection();

  const { rows } = await pool.query(`
    SELECT ARRAY(
      SELECT jsonb_build_object('id', ge.genre_id, 'name', ge.name)
      FROM genre ge
      WHERE EXISTS (
        SELECT 1 FROM game_genre gg JOIN game g USING (game_id)
        WHERE gg.genre_id = ge.genre_id AND g.is_active
      )
      ORDER BY ge.name
    ) AS genres,
    ARRAY(
      SELECT jsonb_build_object('id', d.developer_id, 'name', d.name)
      FROM developer d
      WHERE EXISTS (
        SELECT 1 FROM game_developer gd JOIN game g USING (game_id)
        WHERE gd.developer_id = d.developer_id AND g.is_active
      )
      ORDER BY d.name
    ) AS developers,
    ARRAY(
      SELECT DISTINCT EXTRACT(YEAR FROM release_date)::int
      FROM game
      WHERE is_active AND release_date IS NOT NULL
        AND EXTRACT(YEAR FROM release_date) > 0
      ORDER BY 1 DESC
    ) AS years
  `);

  return Response.json(rows[0]);
}
