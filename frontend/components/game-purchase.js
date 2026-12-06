'use client';

import { useState } from 'react';
import { useAccount } from '@/components/account-provider';
import { formatPrice } from '@/lib/format';

export default function GamePurchase({
  gameId,
  price,
  active,
  owned,
  purchase,
  onRefund,
}) {
  const { user, libraryStatus, noteOwnership } = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirming, setConfirming] = useState(false);
  const free = Number(price) === 0;
  const refundPrice = purchase?.price_at_purchase;
  const freePurchase = Number(refundPrice) === 0;
  const refundLabel = freePurchase ? 'Remove from library' : 'Refund purchase';

  async function changePurchase(refund) {
    if (busy || !user || (refund ? !purchase : owned || !active)) return;
    setBusy(true);
    setError('');
    setNotice('');
    const failure = refund
      ? 'Could not complete the refund. Try again.'
      : 'Could not complete the purchase. Try again.';

    try {
      const response = await fetch(`/api/games/${gameId}/purchase`, {
        method: refund ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          refund ? { purchaseId: purchase.purchase_id } : { price },
        ),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (data?.owned) noteOwnership(user, Number(gameId), data);
        setError(data?.error ?? failure);
        return;
      }

      noteOwnership(user, Number(gameId), data);
      if (refund) {
        onRefund(data);
        setConfirming(false);
        setNotice(
          freePurchase
            ? 'Removed from your library.'
            : `Simulated refund of ${formatPrice(data.price_at_purchase)} completed. Game removed from your library.`,
        );
      } else setNotice('Added to your library.');
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  if (user === undefined) return null;
  if (!user) {
    return (
      <p className='mt-5 text-sm text-muted'>
        Sign in to add this game to your library.
      </p>
    );
  }

  return (
    <>
      {active && !owned && libraryStatus !== 'loading' && (
        <div className='mt-5 flex flex-wrap items-center gap-x-4 gap-y-2'>
          <button
            type='button'
            onClick={() => changePurchase(false)}
            disabled={busy}
            className='min-h-11 cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold text-foreground hover:bg-[#922029] disabled:cursor-wait disabled:opacity-70'>
            {busy
              ? 'Adding to library…'
              : free
                ? 'Add to library'
                : `Buy game for ${formatPrice(price)}`}
          </button>
          {!free && (
            <span className='text-sm text-muted'>Simulated purchase</span>
          )}
        </div>
      )}
      {owned && purchase && (
        <div className='mt-5'>
          {confirming ? (
            <>
              <p className='text-sm text-muted'>
                {freePurchase
                  ? 'This removes the game from your library.'
                  : `This simulates a refund of ${formatPrice(refundPrice)} and removes the game from your library.`}{' '}
                Your playtime and any review you posted for this game will be
                deleted.
              </p>
              <div className='mt-3 flex flex-wrap gap-2'>
                <button
                  type='button'
                  onClick={() => changePurchase(true)}
                  disabled={busy}
                  className='min-h-11 cursor-pointer rounded-md bg-accent-deep px-4 text-sm font-semibold text-foreground hover:bg-[#922029] disabled:cursor-wait disabled:opacity-70'>
                  {busy
                    ? 'Processing…'
                    : freePurchase
                      ? 'Confirm removal'
                      : 'Confirm refund'}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setConfirming(false);
                    setError('');
                  }}
                  disabled={busy}
                  className='min-h-11 cursor-pointer rounded-md border border-line px-4 text-sm font-semibold hover:bg-background disabled:opacity-70'>
                  Keep game
                </button>
              </div>
            </>
          ) : (
            <button
              type='button'
              onClick={() => {
                setConfirming(true);
                setNotice('');
              }}
              className='min-h-11 cursor-pointer rounded-md border border-line px-4 text-sm font-semibold hover:bg-background'>
              {refundLabel}
            </button>
          )}
        </div>
      )}
      {error && (
        <p
          role='alert'
          className='mt-2 text-sm text-foreground'>
          {error}
        </p>
      )}
      <p
        role='status'
        className={notice ? 'mt-3 text-sm text-foreground' : 'sr-only'}>
        {notice}
      </p>
    </>
  );
}
