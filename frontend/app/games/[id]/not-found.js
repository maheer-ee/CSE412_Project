import Link from 'next/link';

export default function GameNotFound() {
  return (
    <main className='mx-auto w-full max-w-5xl px-5 py-12 sm:px-8'>
      <h1 className='font-display text-4xl font-bold tracking-tight'>
        Game unavailable
      </h1>
      <p className='mt-3 text-muted'>
        This game is unavailable in the catalog.
      </p>
      <Link
        href='/#catalog'
        className='mt-5 inline-flex min-h-11 items-center rounded-md bg-accent-deep px-4 text-sm font-semibold hover:bg-[#922029]'>
        Back to catalog
      </Link>
    </main>
  );
}
