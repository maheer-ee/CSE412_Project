import { useId } from 'react';
import { formatPrice } from '@/lib/format';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

function formatDate(date) {
  return dateFormatter.format(new Date(date));
}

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

export default function GameDetailsContent({ game, compact = false }) {
  const Title = compact ? 'h2' : 'h1';
  const ReviewHeading = compact ? 'h3' : 'h2';
  const ReviewerHeading = compact ? 'h4' : 'h3';
  const reviewsId = useId();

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

      <section
        aria-labelledby={reviewsId}
        className={compact ? 'mt-6' : 'mt-10'}>
        <ReviewHeading
          id={reviewsId}
          className='font-display text-2xl font-bold tracking-tight sm:text-3xl'>
          Player Reviews
        </ReviewHeading>
        {game.reviews.length === 0 ? (
          <p className='mt-3 text-muted'>No player reviews yet.</p>
        ) : (
          <>
            <p className='mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted'>
              <RatingStars rating={game.average_rating} />
              <span className='font-semibold tabular-nums text-foreground'>
                {game.average_rating} out of 5
              </span>
              {' · '}
              {game.reviews.length}{' '}
              {game.reviews.length === 1 ? 'review' : 'reviews'}
            </p>
            <ul
              className={
                compact
                  ? 'mt-3 divide-y divide-line border-y border-line'
                  : 'mt-4 divide-y divide-line rounded-xl border border-line bg-surface'
              }>
              {game.reviews.map((review) => (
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
                      <time dateTime={review.date}>
                        {formatDate(review.date)}
                      </time>
                    </p>
                  </div>
                  {review.text && (
                    <p className='mt-2 max-w-[65ch] leading-relaxed wrap-break-word text-muted'>
                      {review.text}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
