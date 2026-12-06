'use client';

import { useEffect, useId, useState } from 'react';
import ReviewEditor from '@/components/review-editor';
import { formatDate } from '@/lib/format';

const secondaryButton =
  'min-h-11 cursor-pointer rounded-md border border-line px-4 text-sm font-semibold hover:bg-background disabled:cursor-wait disabled:opacity-70';
const primaryButton =
  'min-h-11 cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold hover:bg-[#922029] disabled:cursor-wait disabled:opacity-70';

function RatingStars({ rating }) {
  return (
    <span
      aria-hidden='true'
      className='inline-flex shrink-0 gap-0.5'>
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.max(0, Math.min(1, Number(rating) - index));
        return (
          <span
            key={index}
            className='rating-star'
            style={{ '--rating-fill': `${fill * 100}%` }}
          />
        );
      })}
    </span>
  );
}

function ReviewList({ summary, compact }) {
  const ReviewerHeading = compact ? 'h4' : 'h3';
  const { reviews, average_rating: average } = summary;

  if (!reviews.length)
    return <p className='mt-3 text-muted'>No player reviews yet.</p>;

  return (
    <>
      <p className='mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted'>
        <RatingStars rating={average} />
        <span className='font-semibold tabular-nums text-foreground'>
          {average} out of 5
        </span>
        <span>
          · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
        </span>
      </p>
      <ul
        className={
          compact
            ? 'mt-4 divide-y divide-line border-y border-line'
            : 'mt-4 divide-y divide-line rounded-xl border border-line bg-surface'
        }>
        {reviews.map((review) => (
          <li
            key={review.id}
            className={compact ? 'py-3' : 'p-5 sm:px-6'}>
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
              <ReviewerHeading className='font-semibold wrap-break-word'>
                {review.username}
              </ReviewerHeading>
              <p className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular-nums text-muted'>
                <RatingStars rating={review.rating} />
                <span className='sr-only'>{review.rating} out of 5</span>
                <time dateTime={review.date}>{formatDate(review.date)}</time>
              </p>
            </div>
            {review.text && (
              <p className='mt-2 max-w-[65ch] leading-relaxed wrap-break-word whitespace-pre-wrap text-muted'>
                {review.text}
              </p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function GameReviews({ gameId, game, compact }) {
  const [access, setAccess] = useState(null);
  const [summary, setSummary] = useState(null);
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const headingId = useId();
  const ReviewHeading = compact ? 'h3' : 'h2';
  const endpoint = `/api/games/${gameId}/review`;
  const editable = game.is_active;

  useEffect(() => {
    if (!editable) return;
    const controller = new AbortController();

    async function loadAccess() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error('Review access request failed');
        const data = await response.json();
        if (!controller.signal.aborted) setAccess(data);
      } catch {
        if (!controller.signal.aborted)
          setError(
            'Could not check review access. Reopen the game and try again.',
          );
      }
    }

    loadAccess();
    return () => controller.abort();
  }, [editable, endpoint]);

  function openEditor(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
  }

  async function submitReview(method, input) {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch(endpoint, {
        method,
        ...(input && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(
          result?.error ?? 'Could not save the review change. Try again.',
        );
        return;
      }

      setSummary(result);
      setAccess({ signedIn: true, canReview: true, review: result.review });
      setMode(null);
      setNotice(
        {
          POST: 'Review posted.',
          PATCH: 'Review updated.',
          DELETE: 'Review deleted.',
        }[method],
      );
    } catch {
      setError('Could not save the review change. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className={compact ? 'mt-6' : 'mt-10'}>
      <ReviewHeading
        id={headingId}
        className='font-display text-2xl font-bold tracking-tight sm:text-3xl'>
        Player Reviews
      </ReviewHeading>

      {editable && access && !access.canReview && (
        <p className='mt-2 text-sm text-muted'>
          {access.signedIn
            ? 'You can review this game once it’s in your library.'
            : 'Sign in to review games in your library.'}
        </p>
      )}

      {editable && access?.canReview && (
        <div className='mt-3'>
          {mode === 'edit' ? (
            <ReviewEditor
              review={access.review}
              busy={busy}
              onSave={(input) =>
                submitReview(access.review ? 'PATCH' : 'POST', input)
              }
              onCancel={() => openEditor(null)}
            />
          ) : mode === 'delete' ? (
            <div className='space-y-2'>
              <p className='text-sm text-muted'>
                Delete your review for this game?
              </p>
              <div className='flex flex-wrap gap-2'>
                <button
                  type='button'
                  className={primaryButton}
                  disabled={busy}
                  onClick={() => submitReview('DELETE')}>
                  {busy ? 'Deleting…' : 'Confirm delete'}
                </button>
                <button
                  type='button'
                  className={secondaryButton}
                  disabled={busy}
                  onClick={() => openEditor(null)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                className={primaryButton}
                onClick={() => openEditor('edit')}>
                {access.review ? 'Edit review' : 'Write a review'}
              </button>
              {access.review && (
                <button
                  type='button'
                  className={secondaryButton}
                  onClick={() => openEditor('delete')}>
                  Delete review
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <p
          role='alert'
          className='mt-3 text-sm text-foreground'>
          {error}
        </p>
      )}
      {notice && (
        <p
          role='status'
          className='mt-3 text-sm text-foreground'>
          {notice}
        </p>
      )}
      <ReviewList
        summary={summary ?? game}
        compact={compact}
      />
    </section>
  );
}
