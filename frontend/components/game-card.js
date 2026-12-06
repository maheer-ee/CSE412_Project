'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const dialogRef = useRef(null);
  const flightRef = useRef(null);
  const rotorRef = useRef(null);
  const animationsRef = useRef([]);
  const closingRef = useRef(false);
  const [details, setDetails] = useState({ status: 'loading' });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const flight = flightRef.current;
    const rotor = rotorRef.current;
    dialog.showModal();

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const options = { duration: 620, fill: 'both' };
    let animations;

    if (reducedMotion) {
      animations = [
        flight.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 120,
          fill: 'both',
        }),
      ];
    } else {
      const from = trigger.getBoundingClientRect();
      const to = flight.getBoundingClientRect();
      const x = from.left + from.width / 2 - (to.left + to.width / 2);
      const y = from.top + from.height / 2 - (to.top + to.height / 2);
      const origin = `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`;

      animations = [
        flight.animate(
          [{ transform: origin }, { transform: 'translate(0, 0) scale(1)' }],
          { ...options, easing: 'cubic-bezier(.22,.75,.25,1)' },
        ),
        rotor.animate(
          [
            { transform: 'rotateY(0deg) rotateZ(0deg)', offset: 0 },
            { transform: 'rotateY(-82deg) rotateZ(-7deg)', offset: 0.34 },
            { transform: 'rotateY(-180deg) rotateZ(0deg)', offset: 1 },
          ],
          { ...options, easing: 'cubic-bezier(.35,0,.22,1)' },
        ),
      ];
    }

    animationsRef.current = animations;
    return () => {
      for (const animation of animations) animation.cancel();
      if (dialog.open) dialog.close();
    };
  }, [trigger]);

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

  async function closeCard() {
    if (closingRef.current) return;
    closingRef.current = true;
    const dialog = dialogRef.current;
    dialog.dataset.closing = '';

    const animations = animationsRef.current;
    for (const animation of animations) {
      animation.reverse();
      animation.updatePlaybackRate(-1.4);
    }
    await Promise.allSettled(animations.map((animation) => animation.finished));
    if (!dialog.open) return;
    dialog.close();
    onClose();
    trigger.focus({ preventScroll: true });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title} details`}
      className='game-card-dialog'
      onCancel={(event) => {
        event.preventDefault();
        closeCard();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCard();
      }}>
      <div
        ref={flightRef}
        className='game-card-flight'>
        <div
          ref={rotorRef}
          className='game-card-rotor'>
          <div
            aria-hidden='true'
            className='game-card-face'>
            <CardFront title={title} />
          </div>
          <div className='game-card-face game-card-back'>
            <div
              className='game-card-back-scroll'
              tabIndex={0}
              role='region'
              aria-label='Game information'>
              <div className='game-card-back-toolbar'>
                <button
                  type='button'
                  className='min-h-10 cursor-pointer rounded-md border border-muted/40 px-3 text-sm font-semibold transition-colors hover:bg-background'
                  onClick={closeCard}>
                  Close card
                </button>
              </div>
              <div className='game-card-back-content'>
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
