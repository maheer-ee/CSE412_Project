import { connection } from 'next/server';
import { getCurrentUser, isSameOrigin } from '@/lib/auth';
import pool from '@/lib/db';
import { isCatalogId } from '@/lib/games';

function respond(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

async function authorize(request) {
  const user = await getCurrentUser(request);
  if (!user) return respond({ error: 'Sign in to manage the catalog.' }, 401);
  if (user.role !== 'Admin')
    return respond({ error: 'Administrator access is required.' }, 403);
}

export async function GET(request) {
  await connection();
  try {
    const denied = await authorize(request);
    if (denied) return denied;

    const {
      rows: [catalog],
    } = await pool.query(`
      SELECT ARRAY(
        SELECT jsonb_build_object(
          'id', g.game_id, 'title', g.title, 'description', g.description,
          'price', g.price::text, 'releaseDate', to_char(g.release_date, 'YYYY-MM-DD'),
          'active', g.is_active,
          'canDelete', NOT (
            EXISTS (SELECT 1 FROM purchase p WHERE p.game_id = g.game_id)
            OR EXISTS (SELECT 1 FROM library l WHERE l.game_id = g.game_id)
            OR EXISTS (SELECT 1 FROM review r WHERE r.game_id = g.game_id)
          ),
          'developerIds', ARRAY(
            SELECT gd.developer_id FROM game_developer gd WHERE gd.game_id = g.game_id
          ),
          'genreIds', ARRAY(
            SELECT gg.genre_id FROM game_genre gg WHERE gg.game_id = g.game_id
          )
        )
        FROM game g ORDER BY lower(g.title), g.game_id
      ) AS games,
      ARRAY(
        SELECT jsonb_build_object('id', developer_id, 'name', name)
        FROM developer ORDER BY name
      ) AS developers,
      ARRAY(
        SELECT jsonb_build_object('id', genre_id, 'name', name)
        FROM genre ORDER BY name
      ) AS genres
    `);
    return respond(catalog);
  } catch (error) {
    console.error(
      'GameHub admin catalog query failed:',
      error.code ?? error.name,
    );
    return respond({ error: 'Could not load the catalog. Try again.' }, 503);
  }
}

function validId(value) {
  return Number.isInteger(value) && isCatalogId(value);
}

function validIds(values) {
  return Array.isArray(values) && values.every(validId);
}

function parseGame(input) {
  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (!title || title.length > 150 || typeof input.description !== 'string')
    return null;
  const { price, releaseDate, developerIds, genreIds } = input;
  if (
    typeof price !== 'string' ||
    !/^\d{1,4}(\.\d{1,2})?$/.test(price) ||
    !validIds(developerIds) ||
    !validIds(genreIds)
  )
    return null;
  if (releaseDate !== '') {
    if (
      typeof releaseDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate) ||
      releaseDate.startsWith('0000')
    )
      return null;
    const date = new Date(releaseDate);
    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== releaseDate
    )
      return null;
  }
  return {
    values: [
      title,
      input.description.trim() || null,
      price,
      releaseDate || null,
    ],
    developerIds: [...new Set(developerIds)],
    genreIds: [...new Set(genreIds)],
  };
}

async function saveGame(client, id, game) {
  const {
    rows: [saved],
  } = id
    ? await client.query(
        `UPDATE game SET title = $1, description = $2, price = $3, release_date = $4
        WHERE game_id = $5 RETURNING game_id`,
        [...game.values, id],
      )
    : await client.query(
        `INSERT INTO game (title, description, price, release_date)
        VALUES ($1, $2, $3, $4) RETURNING game_id`,
        game.values,
      );
  if (!saved) return respond({ error: 'Game unavailable.' }, 404);
  const gameId = saved.game_id;

  if (id) {
    await client.query('DELETE FROM game_developer WHERE game_id = $1', [
      gameId,
    ]);
    await client.query('DELETE FROM game_genre WHERE game_id = $1', [gameId]);
  }
  await client.query(
    'INSERT INTO game_developer (game_id, developer_id) SELECT $1, unnest($2::int[])',
    [gameId, game.developerIds],
  );
  await client.query(
    'INSERT INTO game_genre (game_id, genre_id) SELECT $1, unnest($2::int[])',
    [gameId, game.genreIds],
  );
  return respond({ id: gameId }, id ? 200 : 201);
}

async function deleteGame(client, id) {
  // Take the game lock before touching its relationships, as purchases and edits do.
  const game = await client.query(
    'SELECT game_id FROM game WHERE game_id = $1 FOR UPDATE',
    [id],
  );
  if (!game.rowCount) return respond({ error: 'Game unavailable.' }, 404);

  await client.query('DELETE FROM game_developer WHERE game_id = $1', [id]);
  await client.query('DELETE FROM game_genre WHERE game_id = $1', [id]);
  await client.query('DELETE FROM game WHERE game_id = $1', [id]);
  return respond({ id });
}

async function changeCatalog(request) {
  if (!isSameOrigin(request))
    return respond({ error: 'Request not allowed.' }, 403);

  const deleting = request.method === 'DELETE';
  let client;
  try {
    const denied = await authorize(request);
    if (denied) return denied;

    const input = await request.json().catch(() => null);
    const editing = request.method === 'PATCH';
    const id = editing || deleting ? input?.id : null;
    if ((editing || deleting) && !validId(id))
      return respond({ error: 'Select a valid game.' }, 400);

    if (editing && typeof input.active === 'boolean') {
      const result = await pool.query(
        'UPDATE game SET is_active = $2 WHERE game_id = $1 RETURNING game_id',
        [id, input.active],
      );
      return result.rowCount
        ? respond({ id })
        : respond({ error: 'Game unavailable.' }, 404);
    }

    const game = deleting ? null : parseGame(input);
    if (!deleting && !game)
      return respond(
        {
          error:
            'Enter a title, a valid price from $0 to $9,999.99, and a valid release date if listed.',
        },
        400,
      );

    client = await pool.connect();
    await client.query('BEGIN');
    const response = deleting
      ? await deleteGame(client, id)
      : await saveGame(client, id, game);
    await client.query(response.ok ? 'COMMIT' : 'ROLLBACK');
    return response;
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    if (error.code === '23503' && deleting)
      return respond(
        {
          error:
            'This game has player records. Delist it to hide it from the store.',
        },
        409,
      );
    if (error.code === '23503')
      return respond(
        {
          error:
            'A selected developer or genre is unavailable. Reopen the manager and try again.',
        },
        400,
      );
    console.error('GameHub catalog update failed:', error.code ?? error.name);
    return respond(
      { error: 'Could not save the catalog change. Try again.' },
      503,
    );
  } finally {
    client?.release();
  }
}

export const POST = changeCatalog;
export const PATCH = changeCatalog;
export const DELETE = changeCatalog;
