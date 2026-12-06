'use client';

import { useEffect, useState } from 'react';
import { GameCard, GameCardDialog } from '@/components/game-card';

export default function Home() {
  const [games, setGames] = useState(null);
  const [error, setError] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState({ title: '' });
  const [selectedGame, setSelectedGame] = useState(null);

  function loadSearch(title) {
    setGames(null);
    setError(false);
    setSearch({ title });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const params = new URLSearchParams({ q: search.title });
        const response = await fetch(`/api/games?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Catalog request failed');
        const results = await response.json();
        if (!controller.signal.aborted) setGames(results);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, [search]);

  return (
    <main className='mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12 lg:py-16'>
      <header className='grid overflow-hidden rounded-xl border border-line sm:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]'>
        <div className='flex min-w-0 flex-col items-start justify-center bg-surface px-6 py-9 sm:p-10 lg:px-12 lg:py-14'>
          <h1 className='font-display text-[clamp(2.75rem,8vw,6rem)] leading-none font-bold tracking-tight'>
            GameHub
          </h1>
          <div
            aria-hidden='true'
            className='mt-5 h-0.5 w-12 bg-accent'
          />
          <p className='mt-5 max-w-sm text-base leading-relaxed text-muted sm:text-lg'>
            A video game marketplace and personal library.
          </p>
          <a
            href='#catalog'
            className='mt-7 inline-flex min-h-11 items-center rounded-md bg-accent-deep px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-[#922029]'>
            Browse games
          </a>
        </div>
        <p className='bg-gamehub-stripes flex flex-wrap items-center gap-x-3 px-6 py-5 font-display text-2xl leading-tight font-bold tracking-tight text-[#10080a] sm:flex-col sm:items-start sm:justify-center sm:gap-0 sm:p-8 sm:text-[clamp(2rem,4.5vw,3.65rem)] lg:px-10'>
          <span>PLAY.</span>
          <span>OWN.</span>
          <span>REVIEW.</span>
        </p>
      </header>

      <section
        id='catalog'
        aria-labelledby='catalog-heading'
        className='mt-10 scroll-mt-6 sm:mt-14'>
        <h2
          id='catalog-heading'
          className='mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl'>
          Game catalog
        </h2>

        <form
          role='search'
          aria-label='Game catalog'
          className='mb-5 flex flex-wrap items-end gap-2 sm:gap-3'
          onSubmit={(event) => {
            event.preventDefault();
            loadSearch(searchText.trim());
          }}>
          <div className='min-w-[min(100%,13rem)] flex-1 sm:max-w-sm'>
            <label
              htmlFor='game-search'
              className='mb-2 block text-sm font-medium'>
              Search by title
            </label>
            <input
              id='game-search'
              type='search'
              name='q'
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              maxLength={150}
              placeholder='Enter a game title'
              className='min-h-11 w-full rounded-md border border-muted/50 bg-surface px-3 text-foreground placeholder:text-muted'
            />
          </div>
          <button
            type='submit'
            className='min-h-11 rounded-md bg-accent-deep px-4 text-sm font-semibold transition-colors hover:bg-[#922029]'>
            Search
          </button>
          {search.title && (
            <button
              type='button'
              className='min-h-11 rounded-md border border-line px-4 text-sm font-semibold transition-colors hover:bg-surface'
              onClick={() => {
                setSearchText('');
                loadSearch('');
              }}>
              Clear search
            </button>
          )}
        </form>

        {error && (
          <p
            role='alert'
            className='rounded-xl border border-line bg-surface p-5 text-muted'>
            Could not load the catalog. Check that PostgreSQL is running, then
            try again.
          </p>
        )}
        {!error && (
          <p
            role='status'
            className='mb-4 text-sm wrap-break-word text-muted'>
            {games === null
              ? 'Loading games…'
              : search.title
                ? `${games.length} ${games.length === 1 ? 'game' : 'games'} found for “${search.title}”.`
                : `${games.length} ${games.length === 1 ? 'game' : 'games'} available.`}
          </p>
        )}

        {games?.length > 0 && (
          <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {games.map(({ game_id, title }) => (
              <li
                key={game_id}
                className='min-w-0'>
                <GameCard
                  title={title}
                  selected={selectedGame?.id === game_id}
                  onOpen={(trigger) =>
                    setSelectedGame({ id: game_id, title, trigger })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
      {selectedGame && (
        <GameCardDialog
          key={selectedGame.id}
          gameId={selectedGame.id}
          title={selectedGame.title}
          trigger={selectedGame.trigger}
          onClose={() => setSelectedGame(null)}
        />
      )}
    </main>
  );
}
