import pool from '@/lib/db';

export function isCatalogId(id) {
  return /^[1-9]\d{0,9}$/.test(id) && Number(id) <= 2147483647;
}

export async function findGame(id, database = pool, libraryUserId = null) {
  const { rows } = await database.query(
    `
    SELECT g.title, g.description, g.price, g.is_active, to_char(g.release_date, 'YYYY-MM-DD') AS release_date,
      ARRAY(
        SELECT d.name
        FROM game_developer gd JOIN developer d USING (developer_id)
        WHERE gd.game_id = g.game_id
        ORDER BY d.name
      ) AS developers,
      ARRAY(
        SELECT ge.name
        FROM game_genre gg JOIN genre ge USING (genre_id)
        WHERE gg.game_id = g.game_id
        ORDER BY ge.name
      ) AS genres,
      ratings.average_rating, ratings.reviews
    FROM game g
    CROSS JOIN LATERAL (
      SELECT round(AVG(r.rating), 1) AS average_rating,
        COALESCE(jsonb_agg(jsonb_build_object(
          'id', r.review_id,
          'username', u.username,
          'rating', r.rating,
          'text', r.review_text,
          'date', to_char(r.review_date, 'YYYY-MM-DD')
        ) ORDER BY r.review_date DESC, r.review_id DESC), '[]'::jsonb) AS reviews
      FROM review r JOIN users u USING (user_id)
      WHERE r.game_id = g.game_id
    ) ratings
    WHERE g.game_id = $1
      AND (($2::int IS NULL AND g.is_active) OR EXISTS (
        SELECT 1 FROM library l WHERE l.game_id = g.game_id AND l.user_id = $2
      ))
  `,
    [id, libraryUserId],
  );

  return rows[0];
}
