'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function FailedPage() {
  const router = useRouter();
  const [message, setMessage] = useState('Payment was not completed.');

  useEffect(() => {
    const err = sessionStorage.getItem('paymentError');
    if (err) setMessage(err);
    sessionStorage.removeItem('paymentError');
    sessionStorage.removeItem('checkoutRequestId');
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 w-full max-w-sm text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h1 className="text-xl font-bold text-gray-800 mb-2">Payment Failed</h1>
        <p className="text-gray-500 text-sm mb-6">{message}</p>

        <button
          onClick={() => router.push('/portal/packages')}
          className="w-full bg-blue-600 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
