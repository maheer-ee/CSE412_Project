"use client";

import { useEffect, useState } from "react";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function Home() {
  const [games, setGames] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const response = await fetch("/api/games", { signal: controller.signal });
        if (!response.ok) throw new Error("Catalog request failed");
        setGames(await response.json());
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12 lg:py-16">
      <header className="grid overflow-hidden rounded-xl border border-line sm:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col items-start justify-center bg-surface px-6 py-9 sm:p-10 lg:px-12 lg:py-14">
          <h1 className="font-display text-[clamp(2.75rem,8vw,6rem)] leading-none font-bold tracking-tight">
            GameHub
          </h1>
          <div aria-hidden="true" className="mt-5 h-0.5 w-12 bg-accent" />
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted sm:text-lg">
            A video game marketplace and personal library.
          </p>
          <a
            href="#catalog"
            className="mt-7 inline-flex min-h-11 items-center rounded-md bg-accent-deep px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-[#922029]"
          >
            Browse games
          </a>
        </div>
        <p className="bg-gamehub-stripes flex flex-wrap items-center gap-x-3 px-6 py-5 font-display text-2xl leading-tight font-bold tracking-tight text-[#10080a] sm:flex-col sm:items-start sm:justify-center sm:gap-0 sm:p-8 sm:text-[clamp(2rem,4.5vw,3.65rem)] lg:px-10">
          <span>PLAY.</span>
          <span>OWN.</span>
          <span>REVIEW.</span>
        </p>
      </header>

      <section id="catalog" aria-labelledby="catalog-heading" className="mt-10 scroll-mt-6 sm:mt-14">
        <h2 id="catalog-heading" className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Game catalog
        </h2>

        {error && (
          <p role="alert" className="rounded-xl border border-line bg-surface p-5 text-muted">
            Could not load the catalog. Check that PostgreSQL is running, then refresh the page.
          </p>
        )}
        {!error && games === null && <p role="status" className="text-muted">Loading games…</p>}
        {games?.length === 0 && <p className="text-muted">No games are available right now.</p>}

        {games?.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {games.map(({ game_id, title, description, price }) => (
              <li key={game_id} className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5">
                <h3 className="font-display text-lg leading-snug font-semibold wrap-break-word">{title}</h3>
                {description && <p className="mt-2 text-sm leading-relaxed wrap-break-word text-muted">{description}</p>}
                <div className="mt-auto pt-5">
                  <p className="border-t border-line pt-3 text-sm font-semibold tabular-nums">
                    {Number(price) === 0 ? "Free" : currency.format(Number(price))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
