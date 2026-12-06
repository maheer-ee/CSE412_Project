'use client';

import { useState } from 'react';
import { useAccount } from '@/components/account-provider';
import CardDialog from '@/components/card-dialog';
import SignInForm from '@/components/sign-in-form';

export default function AccountActions() {
  const { user, updateUser, sessionError } = useAccount();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const [trigger, setTrigger] = useState(null);
  const showSignOut = user && !trigger;

  async function signOut() {
    setError('');
    setSigningOut(true);
    try {
      const response = await fetch('/api/auth/sign-out', { method: 'POST' });
      if (!response.ok) throw new Error('Sign-out failed');
      updateUser(null);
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
          Welcome, <strong className='text-foreground'>{user.username}!</strong>
        </p>
      )}
      {(error || sessionError) && (
        <p
          role='alert'
          className='text-sm text-muted'>
          {error || sessionError}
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
          <SignInForm onSignedIn={updateUser} />
        </CardDialog>
      )}
    </nav>
  );
}
