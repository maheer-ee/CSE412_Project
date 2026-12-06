'use client';

import { useEffect, useRef, useState } from 'react';
import CardDialog from '@/components/card-dialog';
import SignInForm from '@/components/sign-in-form';

export default function AccountActions() {
  const [user, setUser] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const [trigger, setTrigger] = useState(null);
  const sessionRequest = useRef(null);
  const showSignOut = user && !trigger;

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
        if (!controller.signal.aborted)
          setError('Could not check sign-in status.');
      }
    }

    loadSession();
    return () => controller.abort();
  }, []);

  async function signOut() {
    sessionRequest.current?.abort();
    setError('');
    setSigningOut(true);
    try {
      const response = await fetch('/api/auth/sign-out', { method: 'POST' });
      if (!response.ok) throw new Error('Sign-out failed');
      setUser(null);
    } catch {
      setError('Could not sign out. Try again.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <nav
      aria-label='Account'
      className='flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2'>
      <button
        type='button'
        aria-haspopup={showSignOut ? undefined : 'dialog'}
        aria-expanded={showSignOut ? undefined : Boolean(trigger)}
        onClick={(event) => {
          if (showSignOut) {
            signOut();
          } else {
            setError('');
            setTrigger(event.currentTarget);
          }
        }}
        disabled={signingOut}
        className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-md px-4 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-70 ${showSignOut ? 'border border-line hover:bg-background' : 'bg-white text-black hover:bg-[#ece8e5]'} ${trigger ? 'opacity-0' : ''}`}>
        {showSignOut ? (signingOut ? 'Signing out…' : 'Sign out') : 'Sign in'}
      </button>
      {showSignOut && (
        <p className='min-w-0 text-sm wrap-break-word text-muted'>
          Signed in as{' '}
          <strong className='text-foreground'>{user.username}</strong>
        </p>
      )}
      {error && (
        <p
          role='alert'
          className='text-sm text-muted'>
          {error}
        </p>
      )}
      {trigger && (
        <CardDialog
          trigger={trigger}
          label='Sign in to GameHub'
          regionLabel='Sign-in form'
          className='sign-in-card-dialog'
          closeRequested={Boolean(user)}
          front={
            <span className='flex h-full items-center justify-center rounded-[0.875rem] bg-white font-semibold text-black'>
              Sign in
            </span>
          }
          onClose={() => setTrigger(null)}>
          <h2 className='font-display text-3xl font-bold tracking-tight'>
            Sign in to GameHub
          </h2>
          <SignInForm
            onSignedIn={(account) => {
              sessionRequest.current?.abort();
              setUser(account);
            }}
          />
        </CardDialog>
      )}
    </nav>
  );
}
