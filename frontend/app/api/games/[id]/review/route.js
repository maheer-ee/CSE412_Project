import { connection } from 'next/server';
import { getCurrentUser, isSameOrigin } from '@/lib/auth';
import pool from '@/lib/db';
import { findGame, isCatalogId } from '@/lib/games';
import { maxReviewLength, parseReviewInput } from '@/lib/review-input';

function reviewResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET(request, { params }) {
  await connection();
  const { id } = await params;
  if (!isCatalogId(id))
    return reviewResponse({ error: 'Game unavailable.' }, 404);

  try {
    const user = await getCurrentUser(request);
    if (!user)
      return reviewResponse({
        signedIn: false,
        canReview: false,
        review: null,
      });

    const {
      rows: [access],
    } = await pool.query(
      `
      SELECT l.library_id IS NOT NULL AS can_review,
        r.review_id AS id, r.rating, r.review_text AS text
      FROM game g
      LEFT JOIN library l ON l.game_id = g.game_id AND l.user_id = $2
      LEFT JOIN review r ON r.game_id = l.game_id AND r.user_id = l.user_id
      WHERE g.game_id = $1 AND g.is_active
    `,
      [id, user.user_id],
    );
    if (!access) return reviewResponse({ error: 'Game unavailable.' }, 404);

    const { can_review: canReview, id: reviewId, rating, text } = access;
    const review = reviewId === null ? null : { id: reviewId, rating, text };
    return reviewResponse({ signedIn: true, canReview, review });
  } catch (error) {
    console.error(
      'GameHub review access check failed:',
      error.code ?? error.name,
    );
    return reviewResponse(
      { error: 'Could not check review access. Try again.' },
      503,
    );
  }
}

const reviewStatements = {
  POST: `
    INSERT INTO review (game_id, user_id, rating, review_text)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, game_id) DO NOTHING
    RETURNING review_id AS id, rating, review_text AS text
  `,
  PATCH: `
    UPDATE review SET rating = $3, review_text = $4
    WHERE game_id = $1 AND user_id = $2
    RETURNING review_id AS id, rating, review_text AS text
  `,
  DELETE: 'DELETE FROM review WHERE game_id = $1 AND user_id = $2',
};

async function changeReview(client, action, gameId, userId, input) {
  const game = await client.query(
    'SELECT game_id FROM game WHERE game_id = $1 AND is_active FOR NO KEY UPDATE',
    [gameId],
  );
  if (!game.rowCount)
    return reviewResponse({ error: 'Game unavailable.' }, 404);

  const library = await client.query(
    'SELECT library_id FROM library WHERE game_id = $1 AND user_id = $2 FOR KEY SHARE',
    [gameId, userId],
  );
  if (!library.rowCount) {
    return reviewResponse(
      { error: 'You can only review games in your library.' },
      403,
    );
  }

  const values = input
    ? [gameId, userId, input.rating, input.text]
    : [gameId, userId];
  const result = await client.query(reviewStatements[action], values);
  if (!result.rowCount) {
    if (action === 'POST') {
      return reviewResponse(
        {
          error:
            'You already reviewed this game. Refresh the card to edit your review.',
        },
        409,
      );
    }
    return reviewResponse(
      { error: 'Your review could not be found. Refresh the card.' },
      404,
    );
  }

  const { reviews, average_rating } = await findGame(gameId, client);
  return reviewResponse(
    {
      review: result.rows[0] ?? null,
      reviews,
      average_rating,
    },
    action === 'POST' ? 201 : 200,
  );
}

async function mutateReview(request, { params }) {
  if (!isSameOrigin(request))
    return reviewResponse({ error: 'Request not allowed.' }, 403);

  const { id } = await params;
  if (!isCatalogId(id))
    return reviewResponse({ error: 'Game unavailable.' }, 404);

  let client;
  try {
    const user = await getCurrentUser(request);
    if (!user)
      return reviewResponse({ error: 'Sign in to manage your review.' }, 401);

    let input = null;
    if (request.method !== 'DELETE') {
      input = parseReviewInput(await request.json().catch(() => null));
      if (!input) {
        return reviewResponse(
          {
            error: `Select a rating from 1 to 5 and keep your review to ${maxReviewLength} characters or fewer.`,
          },
          400,
        );
      }
    }

    client = await pool.connect();
    await client.query('BEGIN');
    const response = await changeReview(
      client,
      request.method,
      id,
      user.user_id,
      input,
    );
    await client.query(response.ok ? 'COMMIT' : 'ROLLBACK');
    return response;
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('GameHub review change failed:', error.code ?? error.name);
    return reviewResponse(
      { error: 'Could not save the review change. Try again.' },
      503,
    );
  } finally {
    client?.release();
  }
}

export const POST = mutateReview;
export const PATCH = mutateReview;
export const DELETE = mutateReview;
