'use client';

import { useEffect, useState } from 'react';

const noGames = [];

export function useLibrary(user) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();

    async function loadLibrary() {
      try {
        const response = await fetch('/api/library', {
          signal: controller.signal,
        });
        if (response.status === 401) {
          if (!controller.signal.aborted)
            setResult({ user, status: 'signed-out', games: noGames });
          return;
        }
        if (!response.ok) throw new Error('Library request failed');
        const { games } = await response.json();
        if (!controller.signal.aborted)
          setResult({ user, status: 'ready', games });
      } catch {
        if (!controller.signal.aborted)
          setResult({ user, status: 'error', games: noGames });
      }
    }

    loadLibrary();
    return () => controller.abort();
  }, [user]);

  if (result && result.user === user) return result;
  const status = user === null ? 'signed-out' : 'loading';
  return { status, games: noGames };
}
