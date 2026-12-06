'use client';

import { useEffect, useRef, useState } from 'react';
import AccountActions from '@/components/account-actions';
import { useAccount } from '@/components/account-provider';
import CatalogManager from '@/components/catalog-manager';
import { GameCard, GameCardDialog } from '@/components/game-card';

const priceOptions = [
  { id: 'free', name: 'Free' },
  { id: 'under-20', name: 'Under $20' },
  { id: '20-plus', name: '$20 and up' },
];

function CatalogFilter({ name, label, placeholder, options, disabled }) {
  return (
    <label className='grid min-w-0 gap-2 text-sm font-medium'>
      {label}
      <span className='relative block'>
        <select
          name={name}
          disabled={disabled}
          className='min-h-11 w-full cursor-pointer appearance-none rounded-md border border-muted/50 bg-surface pr-10 pl-3 text-sm text-foreground disabled:cursor-default disabled:text-muted'>
          <option value=''>{placeholder}</option>
          {options.map(({ id, name }) => (
            <option
              key={id}
              value={id}>
              {name}
            </option>
          ))}
        </select>
        <span
          aria-hidden='true'
          className='pointer-events-none absolute top-1/2 right-4 -mt-1.5 size-2 rotate-45 border-r-2 border-b-2 border-muted'
        />
      </span>
    </label>
  );
}

export default function Home() {
  const { user, ownership, ownershipChanges } = useAccount();
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState({});
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [filters, setFilters] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterError, setFilterError] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [managerViewer, setManagerViewer] = useState(null);
  const [managerSavingViewer, setManagerSavingViewer] = useState(null);
  const admin = user?.role === 'Admin';
  const managerOpen = admin && managerViewer === user;
  const managerSaving = managerSavingViewer === user;
  const ownedViewer = ownedOnly ? user : null;
  const catalogRevision = ownedOnly ? ownershipChanges : null;
  const currentResult =
    result?.search === search &&
    result.ownedOnly === ownedOnly &&
    result.viewer === ownedViewer
      ? result
      : null;
  const games = ownedOnly
    ? (currentResult?.games?.filter(
        ({ game_id }) => ownership.get(game_id)?.owned !== false,
      ) ?? null)
    : (currentResult?.games ?? null);
  const error = currentResult?.status === 'error';
  const requiresSignIn =
    ownedOnly && (user === null || currentResult?.status === 'signed-out');
  const catalogRef = useRef(null);
  const hasSearch = Object.values(search).some(Boolean);
  const activeFilterCount = ['genre', 'developer', 'price', 'year'].filter(
    (name) => search[name],
  ).length;

  function browseGames(event) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;

    const catalog = catalogRef.current;
    if (!catalog) return;

    event.preventDefault();
    if (window.location.hash !== '#catalog') {
      window.history.pushState(null, '', '#catalog');
    }
    catalog.focus({ preventScroll: true });
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    catalog.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadFilters() {
      try {
        const response = await fetch('/api/games/filters', {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Catalog filters request failed');
        const options = await response.json();
        if (!controller.signal.aborted) setFilters(options);
      } catch {
        if (!controller.signal.aborted) setFilterError(true);
      }
    }

    loadFilters();
    return () => controller.abort();
  }, [catalogVersion]);

  useEffect(() => {
    if (ownedOnly && !ownedViewer) return;
    const controller = new AbortController();
    const request = { search, ownedOnly, viewer: ownedViewer };

    async function loadCatalog() {
      try {
        const params = new URLSearchParams(search);
        if (ownedOnly) params.set('owned', '1');
        const response = await fetch(`/api/games?${params}`, {
          signal: controller.signal,
        });
        if (ownedOnly && response.status === 401) {
          if (!controller.signal.aborted)
            setResult({ ...request, status: 'signed-out' });
          return;
        }
        if (!response.ok) throw new Error('Catalog request failed');
        const games = await response.json();
        if (!controller.signal.aborted) setResult({ ...request, games });
      } catch {
        if (!controller.signal.aborted)
          setResult({ ...request, status: 'error' });
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, [search, ownedOnly, ownedViewer, catalogRevision, catalogVersion]);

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
          <div className='mt-7 flex flex-wrap items-center gap-3'>
            <a
              href='#catalog'
              onClick={browseGames}
              className='inline-flex min-h-11 shrink-0 items-center rounded-md bg-accent-deep px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-[#922029]'>
              Browse Games
            </a>
            <AccountActions />
          </div>
        </div>
        <p className='bg-gamehub-stripes flex flex-wrap items-center gap-x-3 px-6 py-5 font-display text-2xl leading-tight font-bold tracking-tight text-[#10080a] sm:flex-col sm:items-start sm:justify-center sm:gap-0 sm:p-8 sm:text-[clamp(2rem,4.5vw,3.65rem)] lg:px-10'>
          <span>PLAY.</span>
          <span>OWN.</span>
          <span>REVIEW.</span>
        </p>
      </header>

      <section
        id='catalog'
        ref={catalogRef}
        tabIndex={-1}
        aria-labelledby='catalog-heading'
        className='mt-10 scroll-mt-6 sm:mt-14'>
        <h2
          id='catalog-heading'
          className='mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl'>
          Game Catalog
        </h2>

        <form
          role='search'
          aria-label='Game catalog'
          className='mb-5'
          onReset={() => setSearch({})}
          onSubmit={(event) => {
            event.preventDefault();
            const values = Object.fromEntries(
              new FormData(event.currentTarget),
            );
            setSearch({ ...values, q: values.q.trim() });
          }}>
          <div>
            <label
              htmlFor='game-search'
              className='mb-2 block text-sm font-medium'>
              Search by title, genre, or developer
            </label>
            <div className='flex flex-wrap items-center gap-2'>
              <div className='flex min-w-0 flex-[1_1_10rem] items-center gap-2 sm:max-w-132'>
                <input
                  id='game-search'
                  type='search'
                  name='q'
                  maxLength={150}
                  placeholder='Try Orbit, Puzzle, or Northstar Games'
                  className='min-h-11 min-w-0 flex-1 rounded-md border border-muted/50 bg-surface px-3 text-foreground placeholder:text-muted'
                />
                <button
                  type='submit'
                  className='min-h-11 shrink-0 cursor-pointer rounded-md bg-accent-deep px-3 text-sm font-semibold transition-colors hover:bg-[#922029] sm:px-4'>
                  Search
                </button>
              </div>
              <div className='ml-auto flex max-w-full flex-wrap items-center justify-end gap-2'>
                <button
                  type='button'
                  aria-expanded={filtersOpen}
                  aria-controls='catalog-filters'
                  className='inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-sm font-semibold transition-colors hover:bg-surface sm:gap-2.5 sm:px-4'
                  onClick={() => setFiltersOpen((open) => !open)}>
                  Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
                  <span
                    aria-hidden='true'
                    className={`size-2 border-r-2 border-b-2 border-muted transition-[rotate,margin] duration-300 motion-reduce:transition-none ${filtersOpen ? 'mt-1 rotate-[-135deg]' : '-mt-1 rotate-45'}`}
                  />
                </button>
                {admin && (
                  <button
                    type='button'
                    aria-expanded={managerOpen}
                    aria-controls='catalog-admin-panel'
                    disabled={managerSaving}
                    className='min-h-11 cursor-pointer rounded-md border border-transparent bg-white px-3 text-sm font-semibold text-black transition-colors hover:bg-[#ece8e5] aria-expanded:border-accent disabled:cursor-wait disabled:opacity-60 sm:px-4'
                    onClick={() => setManagerViewer(managerOpen ? null : user)}>
                    Manage Catalog
                  </button>
                )}
                <button
                  type='button'
                  aria-pressed={ownedOnly}
                  className='min-h-11 cursor-pointer rounded-md border border-line px-3 text-sm font-semibold transition-colors hover:bg-surface aria-pressed:border-accent aria-pressed:bg-accent-deep aria-pressed:hover:bg-[#922029] sm:px-4'
                  onClick={() => setOwnedOnly((enabled) => !enabled)}>
                  Owned
                </button>
              </div>
            </div>
          </div>
          {hasSearch && (
            <button
              type='reset'
              className='mt-4 min-h-11 cursor-pointer rounded-md border border-line px-4 text-sm font-semibold transition-colors hover:bg-surface'>
              Clear search
            </button>
          )}
          <div
            id='catalog-filters'
            className='catalog-filter-panel'
            data-open={filtersOpen}
            inert={!filtersOpen}>
            <div className='min-h-0 overflow-hidden'>
              <div className='px-1.5 pt-4 pb-1.5'>
                <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
                  <CatalogFilter
                    name='genre'
                    label='Genre'
                    placeholder='All genres'
                    options={filters?.genres ?? []}
                    disabled={!filters}
                  />
                  <CatalogFilter
                    name='developer'
                    label='Developer'
                    placeholder='All developers'
                    options={filters?.developers ?? []}
                    disabled={!filters}
                  />
                  <CatalogFilter
                    name='price'
                    label='Price'
                    placeholder='Any price'
                    options={priceOptions}
                  />
                  <CatalogFilter
                    name='year'
                    label='Release year'
                    placeholder='Any year'
                    options={
                      filters?.years.map((year) => ({
                        id: year,
                        name: year,
                      })) ?? []
                    }
                    disabled={!filters}
                  />
                </div>
                {filterError && (
                  <p
                    role='status'
                    className='mt-3 text-sm text-muted'>
                    Could not load genre, developer, or release-year options.
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>

        {admin && (
          <div
            id='catalog-admin-panel'
            hidden={!managerOpen}>
            {managerOpen && (
              <CatalogManager
                busy={managerSaving}
                onChange={() => setCatalogVersion((previous) => previous + 1)}
                onSaving={(saving) =>
                  setManagerSavingViewer((viewer) =>
                    saving ? user : viewer === user ? null : viewer,
                  )
                }
              />
            )}
          </div>
        )}

        {error && (
          <p
            role='alert'
            className='rounded-xl border border-line bg-surface p-5 text-muted'>
            Could not load the catalog. Check that PostgreSQL is running, then
            try again.
          </p>
        )}
        {requiresSignIn && (
          <p
            role='status'
            className='text-sm text-muted'>
            Sign in to view your owned games.
          </p>
        )}
        {!error && !requiresSignIn && (
          <p
            role='status'
            className='mb-4 text-sm wrap-break-word text-muted'>
            {games === null
              ? 'Loading games…'
              : `${games.length} ${ownedOnly ? 'owned ' : ''}${games.length === 1 ? 'game' : 'games'} ${hasSearch || ownedOnly ? 'found' : 'available'}.`}
          </p>
        )}

        {games?.length > 0 && (
          <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {games.map(({ game_id, title, is_active }) => (
              <li
                key={game_id}
                className='min-w-0'>
                <GameCard
                  title={title}
                  owned={ownedOnly || ownership.get(game_id)?.owned}
                  delisted={!is_active}
                  selected={selectedGame?.id === game_id}
                  onOpen={(trigger) =>
                    setSelectedGame({
                      id: game_id,
                      title,
                      trigger,
                      delisted: !is_active,
                    })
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
          owned={ownership.get(selectedGame.id)?.owned ?? ownedOnly}
          delisted={selectedGame.delisted}
          libraryView={ownedOnly}
          trigger={selectedGame.trigger}
          onClose={() => {
            if (!selectedGame.trigger.isConnected)
              catalogRef.current?.focus({ preventScroll: true });
            setSelectedGame(null);
          }}
        />
      )}
    </main>
  );
}
