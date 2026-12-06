import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import pool from '@/lib/db';
import { isCatalogId } from '@/lib/games';

export async function GET(request) {
  await connection();

  const params = new URL(request.url).searchParams;
  const query = params.get('q')?.trim() ?? '';
  const genre = params.get('genre') || null;
  const developer = params.get('developer') || null;
  const price = params.get('price') || null;
  const year = params.get('year') || null;
  const ownedOnly = params.get('owned') === '1';
  const headers = ownedOnly ? { 'Cache-Control': 'no-store' } : {};

  if (
    (genre && !isCatalogId(genre)) ||
    (developer && !isCatalogId(developer)) ||
    (price && !['free', 'under-20', '20-plus'].includes(price)) ||
    (year && !/^[1-9]\d{0,8}$/.test(year))
  ) {
    return Response.json({ error: 'Invalid catalog filter' }, { status: 400 });
  }

  const user = ownedOnly ? await getCurrentUser(request) : null;
  if (ownedOnly && !user) {
    return Response.json(
      { error: 'Sign in to view your owned games.' },
      { status: 401, headers },
    );
  }

  const { rows } = await pool.query(
    `
    SELECT g.game_id, g.title, g.description, g.price, g.is_active
    FROM game g
    WHERE (
      ($6::int IS NULL AND g.is_active)
      OR EXISTS (
        SELECT 1 FROM library l WHERE l.game_id = g.game_id AND l.user_id = $6
      )
    )
      AND (
        strpos(lower(g.title), lower($1)) > 0
        OR EXISTS (
          SELECT 1
          FROM game_genre gg JOIN genre ge USING (genre_id)
          WHERE gg.game_id = g.game_id AND strpos(lower(ge.name), lower($1)) > 0
        )
        OR EXISTS (
          SELECT 1
          FROM game_developer gd JOIN developer d USING (developer_id)
          WHERE gd.game_id = g.game_id AND strpos(lower(d.name), lower($1)) > 0
        )
      )
      AND ($2::int IS NULL OR EXISTS (
        SELECT 1 FROM game_genre gg WHERE gg.game_id = g.game_id AND gg.genre_id = $2
      ))
      AND ($3::int IS NULL OR EXISTS (
        SELECT 1 FROM game_developer gd WHERE gd.game_id = g.game_id AND gd.developer_id = $3
      ))
      AND CASE $4::text
        WHEN 'free' THEN g.price = 0
        WHEN 'under-20' THEN g.price < 20
        WHEN '20-plus' THEN g.price >= 20
        ELSE TRUE
      END
      AND ($5::int IS NULL OR EXTRACT(YEAR FROM g.release_date) = $5::int)
    ORDER BY g.title, g.game_id
  `,
    [query, genre, developer, price, year, user?.user_id ?? null],
  );

  return Response.json(rows, { headers });
}
