'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';

const AccountContext = createContext(null);

export function AccountProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [sessionError, setSessionError] = useState('');
  const sessionRequest = useRef(null);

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
        if (!controller.signal.aborted) setUser(user);
      } catch {
        if (!controller.signal.aborted) {
          setUser(null);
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
    setUser(account);
  }

  return (
    <AccountContext.Provider value={{ user, updateUser, sessionError }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  return useContext(AccountContext);
}
