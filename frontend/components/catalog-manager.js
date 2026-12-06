'use client';

import { useEffect, useRef, useState } from 'react';
import { formatPrice } from '@/lib/format';

const endpoint = '/api/admin/catalog';
const secondaryButton =
  'min-h-11 cursor-pointer rounded-md border border-line px-3 text-sm font-semibold hover:bg-background disabled:cursor-wait disabled:opacity-60';
const primaryButton =
  'min-h-11 cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold text-foreground hover:bg-[#922029] disabled:cursor-wait disabled:opacity-60';
const fieldClass =
  'mt-1 w-full rounded-md border border-muted/50 bg-background px-3 py-2 text-foreground';

async function catalogRequest(options = {}) {
  const response = await fetch(endpoint, options);
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error ?? 'The catalog request failed.');
  return data;
}

function CatalogChoices({ label, name, options, selected = [] }) {
  return (
    <fieldset className='min-w-0'>
      <legend className='text-sm font-semibold'>{label}</legend>
      <div className='mt-1 max-h-40 overflow-y-auto rounded-md border border-line px-3 py-1'>
        {options.length ? (
          options.map(({ id, name: option }) => (
            <label
              key={id}
              className='flex min-h-9 cursor-pointer items-center gap-2 text-sm'>
              <input
                type='checkbox'
                name={name}
                value={id}
                defaultChecked={selected.includes(id)}
                className='size-4 shrink-0 accent-accent'
              />
              <span className='wrap-break-word'>{option}</span>
            </label>
          ))
        ) : (
          <p className='py-2 text-sm text-muted'>No options available.</p>
        )}
      </div>
    </fieldset>
  );
}

function GameForm({ game, catalog, busy, error, onSave, onCancel }) {
  const titleInput = useRef(null);
  useEffect(() => {
    titleInput.current?.focus();
  }, []);

  return (
    <form
      aria-labelledby='game-editor-heading'
      className='mt-5 rounded-lg border border-line bg-surface p-4 sm:p-6'
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        onSave(game?.id, {
          title: values.get('title'),
          description: values.get('description'),
          price: values.get('price').trim(),
          releaseDate: values.get('releaseDate'),
          developerIds: values.getAll('developer').map(Number),
          genreIds: values.getAll('genre').map(Number),
        });
      }}>
      <h3
        id='game-editor-heading'
        className='font-display text-xl font-bold'>
        {game ? 'Edit game' : 'Add game'}
      </h3>
      <fieldset
        disabled={busy}
        className='mt-4 grid min-w-0 gap-4 sm:grid-cols-2'>
        <label className='text-sm font-semibold sm:col-span-2'>
          Title
          <input
            ref={titleInput}
            name='title'
            required
            maxLength={150}
            defaultValue={game?.title}
            className={fieldClass}
          />
        </label>
        <label className='text-sm font-semibold sm:col-span-2'>
          Description
          <textarea
            name='description'
            rows={3}
            defaultValue={game?.description ?? ''}
            className={fieldClass}
          />
        </label>
        <label className='text-sm font-semibold'>
          Price in USD
          <input
            name='price'
            inputMode='decimal'
            required
            pattern='[0-9]{1,4}([.][0-9]{1,2})?'
            title='Enter a price from 0 to 9999.99'
            defaultValue={game?.price ?? '0.00'}
            className={fieldClass}
          />
        </label>
        <label className='text-sm font-semibold'>
          Release date
          <input
            type='date'
            name='releaseDate'
            min='0001-01-01'
            max='9999-12-31'
            defaultValue={game?.releaseDate ?? ''}
            className={fieldClass}
          />
        </label>
        <CatalogChoices
          label='Developers'
          name='developer'
          options={catalog.developers}
          selected={game?.developerIds}
        />
        <CatalogChoices
          label='Genres'
          name='genre'
          options={catalog.genres}
          selected={game?.genreIds}
        />
        <div className='flex flex-wrap gap-2 sm:col-span-2'>
          <button
            type='submit'
            className={primaryButton}>
            {busy ? 'Saving…' : game ? 'Save changes' : 'Add to catalog'}
          </button>
          <button
            type='button'
            onClick={onCancel}
            className={secondaryButton}>
            Cancel
          </button>
        </div>
      </fieldset>
      {error && (
        <p
          role='alert'
          className='mt-3 text-sm'>
          {error}
        </p>
      )}
    </form>
  );
}

export default function CatalogManager({ onChange }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(null);
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);
  const opener = useRef(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    catalogRequest({ signal: controller.signal })
      .then((catalog) => {
        if (!controller.signal.aborted) setView({ catalog });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setView({ error: 'Could not load the catalog.' });
      });
    return () => controller.abort();
  }, [open, version]);

  useEffect(() => {
    if (!editor && !busy && opener.current) {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [editor, busy]);

  function openEditor(game, trigger) {
    opener.current = trigger;
    setEditor({ game });
    setError('');
    setNotice('');
  }

  function closeEditor() {
    setEditor(null);
    setError('');
  }

  async function save(input, message) {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await catalogRequest({
        method: input.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (editor) closeEditor();
      setVersion((previous) => previous + 1);
      onChange();
      setNotice(message);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const catalog = view?.catalog;
  return (
    <section
      aria-label='Catalog administration'
      className='mt-6 rounded-xl border border-line bg-surface px-4 py-3 sm:px-6'>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
        <button
          type='button'
          aria-expanded={open}
          aria-controls='catalog-admin-panel'
          disabled={busy}
          className={secondaryButton}
          onClick={() => {
            setOpen(!open);
            if (open) {
              opener.current = null;
              setEditor(null);
              setError('');
              setNotice('');
            }
          }}>
          {open ? 'Close catalog manager' : 'Manage catalog'}
        </button>
        {open && catalog && (
          <button
            type='button'
            disabled={busy || Boolean(editor)}
            className={primaryButton}
            onClick={(event) => openEditor(null, event.currentTarget)}>
            Add game
          </button>
        )}
        {open && (
          <p
            role='status'
            className='text-sm text-muted'>
            {notice}
          </p>
        )}
      </div>
      <div
        id='catalog-admin-panel'
        hidden={!open}>
        {open && !view && (
          <p
            role='status'
            className='py-4 text-sm text-muted'>
            Loading catalog…
          </p>
        )}
        {open && view?.error && (
          <div className='mt-4 flex flex-wrap items-center gap-2'>
            <p
              role='alert'
              className='text-sm'>
              {view.error}
            </p>
            <button
              type='button'
              className={secondaryButton}
              onClick={() => {
                setView(null);
                setVersion((previous) => previous + 1);
              }}>
              Retry
            </button>
          </div>
        )}
        {open && catalog && editor && (
          <GameForm
            key={editor.game?.id ?? 'new'}
            catalog={catalog}
            game={editor.game}
            busy={busy}
            error={error}
            onCancel={closeEditor}
            onSave={(id, game) =>
              save(
                { id, ...game },
                id ? 'Game updated.' : 'Game added to the catalog.',
              )
            }
          />
        )}
        {open && !editor && error && (
          <p
            role='alert'
            className='mt-3 text-sm'>
            {error}
          </p>
        )}
        {open && catalog && !catalog.games.length && (
          <p className='mt-4 text-sm text-muted'>No games in the catalog.</p>
        )}
        {open && catalog?.games.length > 0 && (
          <ul
            aria-label='All catalog games'
            className='mt-4 divide-y divide-line border-t border-line'>
            {catalog.games.map((game) => (
              <li
                key={game.id}
                className='flex flex-wrap items-center justify-between gap-2 py-3'>
                <div className='min-w-0'>
                  <p className='font-semibold wrap-break-word'>{game.title}</p>
                  <p className='mt-1 text-sm text-muted'>
                    {game.active ? 'Listed' : 'Delisted'} ·{' '}
                    {formatPrice(game.price)}
                  </p>
                </div>
                <div className='flex flex-wrap gap-2'>
                  <button
                    type='button'
                    disabled={busy || Boolean(editor)}
                    className={secondaryButton}
                    aria-label={`Edit ${game.title}`}
                    onClick={(event) => openEditor(game, event.currentTarget)}>
                    Edit
                  </button>
                  <button
                    type='button'
                    disabled={busy || Boolean(editor)}
                    className={secondaryButton}
                    aria-label={`${game.active ? 'Delist' : 'Relist'} ${game.title}`}
                    onClick={() =>
                      save(
                        { id: game.id, active: !game.active },
                        game.active ? 'Game delisted.' : 'Game relisted.',
                      )
                    }>
                    {game.active ? 'Delist' : 'Relist'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
