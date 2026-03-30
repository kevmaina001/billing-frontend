'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Stats {
  sites: number;
  routers: number;
  plans: number;
  customers: number;
  revenue: number;
  payments: number;
}

interface Payment {
  _id: string;
  phoneNumber: string;
  amount: number;
  status: string;
  mpesaReceiptNumber?: string;
  createdAt: string;
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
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

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      router.replace('/auth/login');
      return;
    }
    load();
  }, []);

  async function load() {
    try {
      const [sites, routers, plans, customers, payments] = await Promise.all([
        api.get<unknown[]>('/sites'),
        api.get<unknown[]>('/routers'),
        api.get<unknown[]>('/plans'),
        api.get<unknown[]>('/customers'),
        api.get<Payment[]>('/payments'),
      ]);

      const revenue = payments
        .filter((p) => p.status === 'success')
        .reduce((sum, p) => sum + p.amount, 0);

      setStats({
        sites: sites.length,
        routers: routers.length,
        plans: plans.length,
        customers: customers.length,
        revenue,
        payments: payments.length,
      });
      setRecentPayments(payments.slice(0, 8));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (error) return <p className="text-red-500 text-sm">{error}</p>;
  if (!stats) return <p className="text-gray-400 text-sm">Loading…</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Overview</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Sites" value={stats.sites} />
        <StatCard label="Routers" value={stats.routers} />
        <StatCard label="Plans" value={stats.plans} />
        <StatCard label="Customers" value={stats.customers} />
        <StatCard label="Total Payments" value={stats.payments} />
        <StatCard label="Revenue (KES)" value={stats.revenue.toLocaleString()} />
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Recent Payments</h2>
        </div>
        {recentPayments.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No payments yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Phone</th>
                <th className="px-6 py-3 font-medium">Amount (KES)</th>
                <th className="px-6 py-3 font-medium">Receipt</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-800">{p.phoneNumber}</td>
                  <td className="px-6 py-3 text-gray-800">{p.amount}</td>
                  <td className="px-6 py-3 text-gray-500">{p.mpesaReceiptNumber ?? '—'}</td>
                  <td className="px-6 py-3">{statusBadge(p.status)}</td>
                  <td className="px-6 py-3 text-gray-500">
                    {new Date(p.createdAt).toLocaleDateString()}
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
