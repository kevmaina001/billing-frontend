'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';

export default function SuccessPage() {
  const [dst, setDst] = useState<string | null>(null);

  useEffect(() => {
    const ctx = sessionStorage.getItem('portalContext');
    if (ctx) {
      const { dst: originalDst } = JSON.parse(ctx);
      setDst(originalDst || null);
    }
    // Clear payment session data
    sessionStorage.removeItem('checkoutRequestId');
    sessionStorage.removeItem('selectedPlan');
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 w-full max-w-sm text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-xl font-bold text-gray-800 mb-2">You&apos;re Connected!</h1>
        <p className="text-gray-500 text-sm mb-6">
          Payment confirmed. Your internet access is now active.
        </p>

        {dst && (
          <a
            href={dst}
            className="inline-block bg-blue-600 text-white rounded-lg px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue Browsing
          </a>
        )}
      </div>
    </main>
  );
}
