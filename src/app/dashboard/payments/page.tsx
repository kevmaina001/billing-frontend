'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Payment {
  _id: string;
  phoneNumber: string;
  amount: number;
  status: string;
  mpesaReceiptNumber?: string;
  resultDesc: string;
  transactionDate?: string;
  createdAt: string;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    success: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    failed: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-600',
    timeout: 'bg-orange-100 text-orange-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) { router.replace('/auth/login'); return; }
    api.get<Payment[]>('/payments')
      .then(setPayments)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const revenue = payments.filter((p) => p.status === 'success').reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Payments</h1>
        <div className="text-right">
          <p className="text-xs text-gray-500">Total Revenue</p>
          <p className="text-lg font-bold text-green-600">KES {revenue.toLocaleString()}</p>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm">Loading…</p>
        ) : payments.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No payments recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Phone</th>
                <th className="px-6 py-3 font-medium">Amount (KES)</th>
                <th className="px-6 py-3 font-medium">Receipt</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Description</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-800">{p.phoneNumber}</td>
                  <td className="px-6 py-3 font-medium text-gray-800">{p.amount}</td>
                  <td className="px-6 py-3 text-gray-500 font-mono text-xs">{p.mpesaReceiptNumber ?? '—'}</td>
                  <td className="px-6 py-3">{statusBadge(p.status)}</td>
                  <td className="px-6 py-3 text-gray-500 max-w-xs truncate">{p.resultDesc}</td>
                  <td className="px-6 py-3 text-gray-500">
                    {new Date(p.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
