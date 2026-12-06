import { getCurrentUser, isSameOrigin } from '@/lib/auth';
import pool from '@/lib/db';
import { findGame, isCatalogId } from '@/lib/games';

function respond(data, status) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

async function purchaseGame(client, gameId, userId, expectedPrice) {
  // Match the game-first lock order used by review mutations.
  const {
    rows: [game],
  } = await client.query(
    'SELECT price FROM game WHERE game_id = $1 AND is_active FOR NO KEY UPDATE',
    [gameId],
  );
  if (!game) return respond({ error: 'Game unavailable.' }, 404);

  const {
    rows: [ownership],
  } = await client.query(
    `SELECT
      EXISTS (SELECT 1 FROM library WHERE game_id = $1 AND user_id = $2) AS owned,
      (SELECT jsonb_build_object('purchase_id', purchase_id,
        'price_at_purchase', price_at_purchase::text) FROM purchase
        WHERE game_id = $1 AND user_id = $2 AND status = 'Completed'
        ORDER BY purchase_id DESC LIMIT 1) AS purchase`,
    [gameId, userId],
  );
  if (ownership.owned)
    return respond(
      {
        owned: true,
        purchase: ownership.purchase,
        error: 'This game is already in your library.',
      },
      409,
    );
  if (ownership.purchase)
    return respond(
      { error: 'A completed purchase already exists for this game.' },
      409,
    );
  if (game.price !== expectedPrice)
    return respond(
      {
        error:
          'The price changed. Reopen or refresh the game to see the current price.',
      },
      409,
    );

  const library = await client.query(
    `INSERT INTO library (game_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, game_id) DO NOTHING`,
    [gameId, userId],
  );
  if (!library.rowCount)
    return respond(
      { owned: true, error: 'This game is already in your library.' },
      409,
    );

  const {
    rows: [purchase],
  } = await client.query(
    `INSERT INTO purchase (game_id, user_id, price_at_purchase, status)
      VALUES ($1, $2, $3, 'Completed')
      RETURNING purchase_id, price_at_purchase`,
    [gameId, userId, game.price],
  );
  return respond({ owned: true, purchase }, 201);
}

async function refundGame(client, gameId, userId, purchaseId) {
  // Delisted games can still be refunded from the player's library.
  const game = await client.query(
    'SELECT game_id FROM game WHERE game_id = $1 FOR NO KEY UPDATE',
    [gameId],
  );
  if (!game.rowCount) return respond({ error: 'Game unavailable.' }, 404);

  const values = [gameId, userId];
  const purchase = await client.query(
    `UPDATE purchase SET status = 'Cancelled'
      WHERE game_id = $1 AND user_id = $2 AND purchase_id = $3
        AND status = 'Completed'
        AND EXISTS (SELECT 1 FROM library WHERE game_id = $1 AND user_id = $2)
      RETURNING price_at_purchase`,
    [...values, purchaseId],
  );
  if (!purchase.rowCount)
    return respond(
      { error: 'This purchase is no longer available to refund.' },
      409,
    );

  await client.query(
    'DELETE FROM review WHERE game_id = $1 AND user_id = $2',
    values,
  );
  const { reviews, average_rating } = await findGame(gameId, client, userId);
  await client.query(
    'DELETE FROM library WHERE game_id = $1 AND user_id = $2',
    values,
  );

  return respond(
    { owned: false, ...purchase.rows[0], reviews, average_rating },
    200,
  );
}

async function changePurchase(request, { params }) {
  if (!isSameOrigin(request))
    return respond({ error: 'Request not allowed.' }, 403);

  const { id } = await params;
  if (!isCatalogId(id)) return respond({ error: 'Game unavailable.' }, 404);
  const refund = request.method === 'DELETE';

  let client;
  try {
    const user = await getCurrentUser(request);
    if (!user)
      return respond({ error: 'Sign in to manage your purchases.' }, 401);

    const input = await request.json().catch(() => null);
    if (refund) {
      if (
        !Number.isInteger(input?.purchaseId) ||
        !isCatalogId(input.purchaseId)
      )
        return respond({ error: 'Select a purchase to refund.' }, 400);
    } else if (
      typeof input?.price !== 'string' ||
      !/^\d{1,4}\.\d{2}$/.test(input.price)
    )
      return respond(
        { error: 'Reopen or refresh the game to see the current price.' },
        400,
      );

    client = await pool.connect();
    await client.query('BEGIN');
    const response = refund
      ? await refundGame(client, id, user.user_id, input.purchaseId)
      : await purchaseGame(client, id, user.user_id, input.price);
    await client.query(response.ok ? 'COMMIT' : 'ROLLBACK');
    return response;
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('GameHub purchase failed:', error.code ?? error.name);
    return respond(
      {
        error: refund
          ? 'Could not complete the refund. Try again.'
          : 'Could not complete the purchase. Try again.',
      },
      503,
    );
  } finally {
    client?.release();
  }
}

export const POST = changePurchase;
export const DELETE = changePurchase;
