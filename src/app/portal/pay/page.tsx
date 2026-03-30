'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PayPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<{ name: string; price: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedPlan');
    if (!stored) {
      router.replace('/portal/packages');
      return;
    }
    setPlan(JSON.parse(stored));
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const ctx = JSON.parse(sessionStorage.getItem('portalContext') || '{}');
    const selectedPlan = JSON.parse(sessionStorage.getItem('selectedPlan') || '{}');
    const tenantId = sessionStorage.getItem('tenantId');
    const routerId = sessionStorage.getItem('routerId');

    // Normalize phone: strip leading 0, prepend 254
    const normalized = phone.startsWith('0')
      ? '254' + phone.slice(1)
      : phone.startsWith('+')
        ? phone.slice(1)
        : phone;

    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/captive-portal/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: normalized,
          planId: selectedPlan._id,
          clientMac: ctx.mac,
          clientIp: ctx.ip,
          routerId,
          tenantId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Payment initiation failed. Please try again.');
        return;
      }

      sessionStorage.setItem('checkoutRequestId', data.checkoutRequestId);
      router.push('/portal/status');
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 w-full max-w-sm">
        <h1 className="text-xl font-bold text-gray-800 mb-1">Pay via M-Pesa</h1>

        {plan && (
          <p className="text-gray-500 text-sm mb-6">
            {plan.name} &mdash; <span className="font-semibold text-gray-700">KES {plan.price}</span>
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              M-Pesa Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="07XXXXXXXX"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Sending STK Push…' : 'Pay Now'}
          </button>
        </form>

        <button
          onClick={() => router.back()}
          className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600"
        >
          ← Back to packages
        </button>
      </div>
    </main>
  );
}
