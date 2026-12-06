import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import GameDetailsContent from '@/components/game-details';
import { findGame, isCatalogId } from '@/lib/games';

async function GameDetails({ params }) {
  const { id } = await params;
  if (!isCatalogId(id)) notFound();

  let game;
  try {
    game = await findGame(id);
  } catch {
    return (
      <p
        role='alert'
        className='rounded-xl border border-line bg-surface p-5 text-muted'>
        Could not load game details. Check that PostgreSQL is running, then
        refresh the page.
      </p>
    );
  }
  if (!game) notFound();

  return (
    <GameDetailsContent
      gameId={id}
      game={game}
    />
  );
}

export default function GamePage({ params }) {
  return (
    <main className='mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12'>
      <Link
        href='/#catalog'
        className='mb-5 inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 hover:text-muted'>
        Back to catalog
      </Link>
      <Suspense
        fallback={
          <p
            role='status'
            className='text-muted'>
            Loading game details…
          </p>
        }>
        <GameDetails params={params} />
      </Suspense>
    </main>
  );
}
