'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Plan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  validityMinutes: number;
  downloadSpeedKbps: number;
  uploadSpeedKbps: number;
}

function formatValidity(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${minutes / 60} hr`;
  if (minutes < 10080) return `${minutes / 1440} day${minutes / 1440 > 1 ? 's' : ''}`;
  return `${minutes / 10080} week${minutes / 10080 > 1 ? 's' : ''}`;
}

function formatSpeed(kbps: number): string {
  return kbps >= 1024 ? `${kbps / 1024} Mbps` : `${kbps} Kbps`;
}

export default function PackagesPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [routerId, setRouterId] = useState<string | null>(null);

  useEffect(() => {
    const ctx = sessionStorage.getItem('portalContext');
    if (!ctx) {
      router.replace('/portal');
      return;
    }

    const { nasIp } = JSON.parse(ctx);

    // Resolve tenant + router from NAS IP, then load plans
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/captive-portal/context?nasIp=${encodeURIComponent(nasIp)}`)
      .then((r) => r.json())
      .then((data) => {
        setTenantId(data.tenantId);
        setRouterId(data.routerId);
        return fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/captive-portal/plans?tenantId=${data.tenantId}`,
        );
      })
      .then((r) => r.json())
      .then((data) => setPlans(data))
      .catch(() => setError('Failed to load packages. Please try again.'))
      .finally(() => setLoading(false));
  }, [router]);

  function selectPlan(plan: Plan) {
    sessionStorage.setItem('selectedPlan', JSON.stringify(plan));
    sessionStorage.setItem('tenantId', tenantId!);
    sessionStorage.setItem('routerId', routerId!);
    router.push('/portal/pay');
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-sm">Loading packages…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <p className="text-red-500 text-sm">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-1 text-center">Get Connected</h1>
        <p className="text-gray-500 text-sm text-center mb-8">Choose an internet package</p>

        <div className="space-y-4">
          {plans.map((plan) => (
            <button
              key={plan._id}
              onClick={() => selectPlan(plan)}
              className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-5 text-left hover:border-blue-500 hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-semibold text-gray-800">{plan.name}</h2>
                  {plan.description && (
                    <p className="text-gray-500 text-sm mt-1">{plan.description}</p>
                  )}
                  <p className="text-gray-400 text-xs mt-2">
                    {formatValidity(plan.validityMinutes)} &middot;{' '}
                    {formatSpeed(plan.downloadSpeedKbps)} Down /{' '}
                    {formatSpeed(plan.uploadSpeedKbps)} Up
                  </p>
                </div>
                <span className="text-blue-600 font-bold text-lg">
                  KES {plan.price.toFixed(0)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
