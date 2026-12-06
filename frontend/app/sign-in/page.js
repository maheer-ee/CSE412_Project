'use client';

import Link from 'next/link';
import SignInForm from '@/components/sign-in-form';

export default function SignInPage() {
  return (
    <main className='mx-auto w-full max-w-lg px-5 py-8 sm:px-8 sm:py-14'>
      <Link
        href='/#catalog'
        className='mb-4 inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline underline-offset-4 hover:text-muted'>
        Back to catalog
      </Link>
      <section
        aria-labelledby='sign-in-heading'
        className='overflow-hidden rounded-xl border border-line bg-surface'>
        <div
          aria-hidden='true'
          className='bg-gamehub-stripes h-2'
        />
        <div className='p-6 sm:p-8'>
          <h1
            id='sign-in-heading'
            className='font-display text-3xl font-bold tracking-tight sm:text-4xl'>
            Sign in to GameHub
          </h1>
          <SignInForm onSignedIn={() => window.location.replace('/#catalog')} />
        </div>
      </section>
    </main>
  );
}
