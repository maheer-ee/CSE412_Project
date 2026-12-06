'use client';

import { useEffect, useState } from 'react';
import CardDialog from '@/components/card-dialog';
import GameDetailsContent from '@/components/game-details';

function CardFront({ title }) {
  return (
    <span className='game-card-front'>
      <span
        className='game-card-stripe bg-gamehub-stripes'
        aria-hidden='true'
      />
      <span className='font-display text-xl leading-snug font-semibold wrap-break-word'>
        {title}
      </span>
      <span className='mt-2 text-sm text-muted'>View details</span>
    </span>
  );
}

export function GameCard({ title, selected, onOpen }) {
  return (
    <button
      type='button'
      aria-haspopup='dialog'
      data-selected={selected ? '' : undefined}
      className='game-card-trigger'
      onClick={(event) => onOpen(event.currentTarget)}>
      <CardFront title={title} />
    </button>
  );
}

export function GameCardDialog({ gameId, title, trigger, onClose }) {
  const [details, setDetails] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      try {
        const response = await fetch(`/api/games/${gameId}`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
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
  }, [gameId]);

  return (
    <CardDialog
      trigger={trigger}
      label={`${title} details`}
      regionLabel='Game information'
      front={<CardFront title={title} />}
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
          This game is unavailable in the catalog.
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
          game={details.game}
          compact
        />
      )}
    </CardDialog>
  );
}
