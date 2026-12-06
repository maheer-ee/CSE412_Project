'use client';

import { useState } from 'react';

const fieldStyle =
  'min-h-11 w-full rounded-md border border-muted/50 bg-background px-3 text-foreground';

export default function SignInForm({ onSignedIn }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function signIn(event) {
    event.preventDefault();
    if (submitting) return;

    const form = new FormData(event.currentTarget);
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/sign-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.get('username'),
          password: form.get('password'),
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? 'Could not sign in. Try again.');
        setSubmitting(false);
        return;
      }
      const { user } = await response.json();
      onSignedIn(user);
    } catch {
      setError('Could not sign in. Try again.');
      setSubmitting(false);
    }
  }

  return (
    <form
      className='mt-6 space-y-4'
      onSubmit={signIn}>
      <label className='grid gap-2 text-sm font-medium'>
        Username
        <input
          name='username'
          type='text'
          autoComplete='username'
          autoCapitalize='none'
          spellCheck={false}
          maxLength={50}
          required
          className={fieldStyle}
        />
      </label>
      <label className='grid gap-2 text-sm font-medium'>
        Password
        <input
          name='password'
          type='password'
          autoComplete='current-password'
          maxLength={128}
          required
          className={fieldStyle}
        />
      </label>
      {error && (
        <p
          role='alert'
          className='text-sm text-foreground'>
          {error}
        </p>
      )}
      <button
        type='submit'
        disabled={submitting}
        className='min-h-11 w-full cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold transition-colors hover:bg-[#922029] disabled:cursor-wait disabled:opacity-70'>
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
