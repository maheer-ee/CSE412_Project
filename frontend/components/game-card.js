'use client';

import { useEffect, useState } from 'react';
import CardDialog from '@/components/card-dialog';
import GameDetailsContent from '@/components/game-details';
import LibraryBadge from '@/components/library-badge';

function CardFront({ title, owned, delisted }) {
  return (
    <span className='game-card-front'>
      <span className='mb-auto flex w-full flex-wrap items-center justify-between gap-2'>
        <span
          className='game-card-stripe bg-gamehub-stripes'
          aria-hidden='true'
        />
        {(owned || delisted) && (
          <LibraryBadge>
            {delisted ? 'Delisted' : 'In your library'}
          </LibraryBadge>
        )}
      </span>
      <span className='mt-4 font-display text-xl leading-snug font-semibold wrap-break-word'>
        {title}
      </span>
      <span className='mt-2 text-sm text-muted'>View details</span>
    </span>
  );
}

export function GameCard({
  title,
  selected,
  onOpen,
  owned = false,
  delisted = false,
}) {
  return (
    <button
      type='button'
      aria-haspopup='dialog'
      data-selected={selected ? '' : undefined}
      className='game-card-trigger'
      onClick={(event) => onOpen(event.currentTarget)}>
      <CardFront
        title={title}
        owned={owned}
        delisted={delisted}
      />
    </button>
  );
}

export function GameCardDialog({
  gameId,
  title,
  trigger,
  onClose,
  owned = false,
  delisted = false,
  libraryView = false,
}) {
  const [details, setDetails] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      try {
        const endpoint = `/api/games/${gameId}${libraryView ? '?view=library' : ''}`;
        const response = await fetch(endpoint, {
          signal: controller.signal,
        });
        if (response.status === 404 || response.status === 401) {
          if (!controller.signal.aborted) setDetails({ status: 'unavailable' });
          return;
        }
        if (!response.ok) throw new Error('Game details request failed');
        const game = await response.json();
        if (!controller.signal.aborted) setDetails({ status: 'ready', game });
      } catch {
        if (!controller.signal.aborted) setDetails({ status: 'error' });
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [gameId, libraryView]);

  return (
    <CardDialog
      trigger={trigger}
      label={`${title} details`}
      regionLabel='Game information'
      front={
        <CardFront
          title={title}
          owned={owned && !libraryView}
          delisted={delisted}
        />
      }
      onClose={onClose}>
      {details.status === 'loading' && (
        <p
          role='status'
          className='text-muted'>
          Loading game details…
        </p>
      )}
      {details.status === 'unavailable' && (
        <p
          role='status'
          className='text-muted'>
          {libraryView
            ? 'This game is unavailable in your library.'
            : 'This game is unavailable in the catalog.'}
        </p>
      )}
      {details.status === 'error' && (
        <p
          role='alert'
          className='text-muted'>
          Could not load game details. Close the card and try again.
        </p>
      )}
      {details.status === 'ready' && (
        <GameDetailsContent
          gameId={gameId}
          game={details.game}
          owned={owned || libraryView}
          compact
        />
      )}
    </CardDialog>
  );
}
