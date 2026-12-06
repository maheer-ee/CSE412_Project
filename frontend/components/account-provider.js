'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLibrary } from '@/lib/use-library';

const AccountContext = createContext(null);

export function AccountProvider({ children }) {
  const [{ user, ownershipChanges }, setAccount] = useState({
    user: undefined,
    ownershipChanges: new Map(),
  });
  const [sessionError, setSessionError] = useState('');
  const sessionRequest = useRef(null);
  const { games, status: libraryStatus } = useLibrary(user);
  const ownership = new Map(
    games.map(({ game_id, purchase_id, price_at_purchase }) => [
      game_id,
      {
        owned: true,
        purchase:
          purchase_id === null ? null : { purchase_id, price_at_purchase },
      },
    ]),
  );
  for (const [gameId, change] of ownershipChanges)
    ownership.set(gameId, change);

  useEffect(() => {
    const controller = new AbortController();
    sessionRequest.current = controller;

    async function loadSession() {
      try {
        const response = await fetch('/api/auth/session', {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Session check failed');
        const { user } = await response.json();
        if (!controller.signal.aborted)
          setAccount({ user, ownershipChanges: new Map() });
      } catch {
        if (!controller.signal.aborted) {
          setAccount({ user: null, ownershipChanges: new Map() });
          setSessionError('Could not check sign-in status.');
        }
      }
    }

    loadSession();
    return () => controller.abort();
  }, []);

  function updateUser(account) {
    sessionRequest.current?.abort();
    setSessionError('');
    setAccount({ user: account, ownershipChanges: new Map() });
  }

  function noteOwnership(viewer, gameId, { owned, purchase }) {
    setAccount((current) => {
      if (current.user !== viewer) return current;
      return {
        user: viewer,
        ownershipChanges: new Map(current.ownershipChanges).set(gameId, {
          owned,
          purchase,
        }),
      };
    });
  }

  return (
    <AccountContext.Provider
      value={{
        user,
        updateUser,
        sessionError,
        libraryStatus,
        ownership,
        ownershipChanges,
        noteOwnership,
      }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  return useContext(AccountContext);
}
