'use client';

import { useEffect, useRef, useState } from 'react';
import { maxReviewLength } from '@/lib/review-input';

const submitStyle =
  'min-h-11 cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold hover:bg-[#922029] disabled:cursor-wait disabled:opacity-70';
const secondaryStyle =
  'min-h-11 cursor-pointer rounded-md border border-line px-4 text-sm font-semibold hover:bg-background disabled:cursor-wait disabled:opacity-70';

export default function ReviewEditor({ review, busy, onSave, onCancel }) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const editorRef = useRef(null);
  const isNewReview = !review;

  useEffect(() => {
    if (!isNewReview) return;

    const editor = editorRef.current;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const behavior = reducedMotion ? 'instant' : 'smooth';
    editor.querySelector('input[name=rating]')?.focus({ preventScroll: true });

    const card = editor.closest('.game-card-back-scroll');
    if (card) {
      const toolbarHeight =
        card.querySelector('.game-card-back-toolbar')?.offsetHeight ?? 0;
      const offset =
        editor.getBoundingClientRect().top - card.getBoundingClientRect().top;
      card.scrollTo({
        top: card.scrollTop + offset - toolbarHeight - 8,
        behavior,
      });
    } else {
      editor.scrollIntoView({ block: 'start', behavior });
    }
  }, [isNewReview]);

  return (
    <form
      ref={editorRef}
      className='mt-3 scroll-mt-4 space-y-4'
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        onSave({ rating, text: form.get('text') });
      }}>
      <fieldset
        disabled={busy}
        className='space-y-1'>
        <legend className='text-sm font-semibold'>Rating</legend>
        <div className='flex flex-wrap gap-1'>
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className='cursor-pointer'>
              <input
                type='radio'
                name='rating'
                value={value}
                checked={value === rating}
                onChange={() => setRating(value)}
                required
                className='peer sr-only'
              />
              <span className='grid size-11 place-items-center rounded-md border border-line bg-surface hover:border-muted peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground'>
                <span
                  className='rating-star'
                  style={{ '--rating-fill': value <= rating ? '100%' : '0%' }}
                  aria-hidden='true'
                />
                <span className='sr-only'>
                  {value} {value === 1 ? 'star' : 'stars'}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className='grid gap-2 text-sm font-medium'>
        Review <span className='sr-only'>(optional)</span>
        <textarea
          name='text'
          defaultValue={review?.text ?? ''}
          maxLength={maxReviewLength}
          rows={3}
          disabled={busy}
          placeholder='Share what you liked or disliked (optional)'
          className='w-full resize-y rounded-md border border-muted/50 bg-background p-3 text-foreground placeholder:text-muted'
        />
      </label>
      <div className='flex flex-wrap gap-2'>
        <button
          type='submit'
          className={submitStyle}
          disabled={busy}>
          {busy ? 'Saving…' : review ? 'Save changes' : 'Post review'}
        </button>
        <button
          type='button'
          className={secondaryStyle}
          onClick={onCancel}
          disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
