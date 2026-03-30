'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const POLL_INTERVAL_MS = Number(process.env.NEXT_PUBLIC_PORTAL_POLL_INTERVAL_MS) || 3000;
const POLL_MAX_ATTEMPTS = Number(process.env.NEXT_PUBLIC_PORTAL_POLL_MAX_ATTEMPTS) || 30;

export default function StatusPage() {
  const router = useRouter();
  const attempts = useRef(0);

  useEffect(() => {
    const checkoutRequestId = sessionStorage.getItem('checkoutRequestId');
    if (!checkoutRequestId) {
      router.replace('/portal/packages');
      return;
    }

    const interval = setInterval(async () => {
      attempts.current += 1;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payments/${checkoutRequestId}/status`,
        );
        const data = await res.json();

        if (data.status === 'success') {
          clearInterval(interval);
          router.replace('/portal/success');
          return;
        }

        if (data.status === 'failed' || data.status === 'cancelled') {
          clearInterval(interval);
          sessionStorage.setItem('paymentError', data.message || 'Payment was not completed.');
          router.replace('/portal/failed');
          return;
        }
      } catch {
        // network hiccup — keep polling
      }

      if (attempts.current >= POLL_MAX_ATTEMPTS) {
        clearInterval(interval);
        sessionStorage.setItem('paymentError', 'Payment timed out. Please try again.');
        router.replace('/portal/failed');
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-4">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <h1 className="text-lg font-semibold text-gray-700">Waiting for payment…</h1>
      <p className="text-gray-400 text-sm text-center max-w-xs">
        Check your phone for the M-Pesa STK Push prompt and enter your PIN to complete the payment.
      </p>
    </main>
  );
}
