'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Captive portal entry point.
 * MikroTik redirects unauthenticated clients here with query params:
 *   ?mac=XX:XX:XX:XX:XX:XX&ip=192.168.1.x&username=...&dst=http://...&id=...
 *
 * Uses window.location.search instead of useSearchParams to avoid SSR bailout.
 */
export default function PortalEntryPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mac = params.get('mac') || '';
    const ip = params.get('ip') || '';
    const username = params.get('username') || '';
    const dst = params.get('dst') || '';
    const id = params.get('id') || '';
    const nasIp = params.get('nasip') || '';

    if (!mac && !ip) {
      setError('Missing portal context. Please connect through the hotspot network.');
      return;
    }

    sessionStorage.setItem(
      'portalContext',
      JSON.stringify({ mac, ip, username, dst, id, nasIp }),
    );

    router.replace('/portal/packages');
  }, [router]);

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center max-w-sm">
          <h1 className="text-xl font-semibold text-gray-800 mb-2">Access Denied</h1>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <p className="text-gray-500 text-sm">Loading portal…</p>
    </main>
  );
}
