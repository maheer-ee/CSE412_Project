'use client';

import { useAccount } from '@/components/account-provider';
import { useState } from 'react';
import GamePurchase from '@/components/game-purchase';
import GameReviews from '@/components/game-reviews';
import LibraryBadge from '@/components/library-badge';
import { formatDate, formatPrice } from '@/lib/format';

export default function GameDetailsContent({
  gameId,
  game,
  compact = false,
  owned: knownOwned = false,
}) {
  const Title = compact ? 'h2' : 'h1';
  const { user, ownership, ownershipChanges } = useAccount();
  const holding = ownership.get(Number(gameId));
  const owned = holding?.owned ?? knownOwned;
  const purchase = holding?.purchase;
  const accountKey = user?.user_id ?? 'guest';
  const change = ownershipChanges.get(Number(gameId));
  const [refundReviews, setRefundReviews] = useState(null);

  return (
    <>
      <article
        className={
          compact
            ? 'game-card-overview'
            : 'grid overflow-hidden rounded-xl border border-line bg-surface sm:grid-cols-[minmax(0,1fr)_minmax(14rem,19rem)]'
        }>
        <div className={compact ? 'min-w-0' : 'px-6 py-8 sm:px-9 sm:py-10'}>
          <Title
            className={
              compact
                ? 'font-display text-[clamp(1.75rem,5vw,3rem)] leading-tight font-bold tracking-tight wrap-break-word'
                : 'font-display text-4xl leading-none font-bold tracking-tight wrap-break-word sm:text-5xl lg:text-6xl'
            }>
            {game.title}
          </Title>
          {(owned || !game.is_active) && (
            <div className='mt-3 flex flex-wrap gap-2'>
              {owned && <LibraryBadge>In your library</LibraryBadge>}
              {!game.is_active && <LibraryBadge>Delisted</LibraryBadge>}
            </div>
          )}
          <div
            aria-hidden='true'
            className='mt-5 h-0.5 w-12 bg-accent'
          />
          {game.description && (
            <p className='mt-5 max-w-[65ch] leading-relaxed wrap-break-word text-muted'>
              {game.description}
            </p>
          )}
        </div>
        <dl
          className={
            compact
              ? 'game-card-facts'
              : 'space-y-4 border-t border-line bg-background/55 p-6 sm:border-t-0 sm:border-l sm:p-8'
          }>
          <div>
            <dt className='text-sm text-muted'>Price</dt>
            <dd className='font-display text-2xl font-bold tabular-nums'>
              {formatPrice(game.price)}
            </dd>
          </div>
          <div>
            <dt className='text-sm text-muted'>Release date</dt>
            <dd className='mt-1'>
              {game.release_date ? (
                <time dateTime={game.release_date}>
                  {formatDate(game.release_date)}
                </time>
              ) : (
                'Unlisted'
              )}
            </dd>
          </div>
          <div>
            <dt className='text-sm text-muted'>Developers</dt>
            <dd className='mt-1 wrap-break-word'>
              {game.developers.join(', ') || 'Unlisted'}
            </dd>
          </div>
          <div>
            <dt className='text-sm text-muted'>Genres</dt>
            <dd className='mt-1 wrap-break-word'>
              {game.genres.join(', ') || 'Unlisted'}
            </dd>
          </div>
        </dl>
      </article>

      {(game.is_active || owned || change?.owned === false) && (
        <GamePurchase
          key={`${gameId}:${accountKey}`}
          gameId={gameId}
          price={game.price}
          active={game.is_active}
          owned={owned}
          purchase={purchase}
          onRefund={({ reviews, average_rating }) =>
            setRefundReviews({ reviews, average_rating })
          }
        />
      )}
      <GameReviews
        key={`${gameId}:${accountKey}:${change?.owned}:${purchase?.purchase_id}`}
        gameId={gameId}
        game={refundReviews ? { ...game, ...refundReviews } : game}
        compact={compact}
      />
    </>
  );
}
