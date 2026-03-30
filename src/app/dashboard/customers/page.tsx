'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Customer {
  _id: string;
  phone: string;
  name?: string;
  macAddress?: string;
  totalPurchases: number;
  totalSpent: number;
  lastSeenAt?: string;
  createdAt: string;
}

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) { router.replace('/auth/login'); return; }
    api.get<Customer[]>('/customers')
      .then(setCustomers)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <span className="text-sm text-gray-500">{customers.length} total</span>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm">Loading…</p>
        ) : customers.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No customers yet. They appear after their first M-Pesa payment.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Phone</th>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">MAC Address</th>
                <th className="px-6 py-3 font-medium">Purchases</th>
                <th className="px-6 py-3 font-medium">Spent (KES)</th>
                <th className="px-6 py-3 font-medium">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{c.phone}</td>
                  <td className="px-6 py-3 text-gray-600">{c.name ?? '—'}</td>
                  <td className="px-6 py-3 text-gray-500 font-mono text-xs">{c.macAddress ?? '—'}</td>
                  <td className="px-6 py-3 text-gray-800">{c.totalPurchases}</td>
                  <td className="px-6 py-3 text-gray-800">{c.totalSpent.toLocaleString()}</td>
                  <td className="px-6 py-3 text-gray-500">
                    {c.lastSeenAt ? new Date(c.lastSeenAt).toLocaleString() : '—'}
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
