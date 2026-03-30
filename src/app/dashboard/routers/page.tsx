'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Site { _id: string; name: string; }
interface Router {
  _id: string;
  name: string;
  nasIp: string;
  nasIdentifier: string;
  radiusSecret: string;
  model?: string;
  status: string;
  siteId: Site | string;
  createdAt: string;
}

const empty = { name: '', nasIp: '', nasIdentifier: '', radiusSecret: '', model: '', siteId: '', status: 'unknown' };

function siteName(siteId: Site | string) {
  if (typeof siteId === 'object' && siteId !== null) return siteId.name;
  return '—';
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    online: 'bg-green-100 text-green-700',
    offline: 'bg-red-100 text-red-700',
    unknown: 'bg-gray-100 text-gray-500',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-500'}`}>
      {status}
    </span>
  );
}

export default function RoutersPage() {
  const router = useRouter();
  const [routers, setRouters] = useState<Router[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Router | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) { router.replace('/auth/login'); return; }
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [r, s] = await Promise.all([
        api.get<Router[]>('/routers'),
        api.get<Site[]>('/sites'),
      ]);
      setRouters(r);
      setSites(s);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }

  function openCreate() { setEditing(null); setForm(empty); setFormError(null); setOpen(true); }
  function openEdit(r: Router) {
    setEditing(r);
    const sid = typeof r.siteId === 'object' ? r.siteId._id : r.siteId;
    setForm({
      name: r.name, nasIp: r.nasIp, nasIdentifier: r.nasIdentifier,
      radiusSecret: r.radiusSecret, model: r.model ?? '', siteId: sid, status: r.status,
    });
    setFormError(null); setOpen(true);
  }
  function closeModal() { setOpen(false); setEditing(null); }

  async function handleSave() {
    if (!form.name.trim() || !form.nasIp.trim() || !form.nasIdentifier.trim() || !form.radiusSecret.trim() || !form.siteId) {
      setFormError('Name, NAS IP, NAS Identifier, RADIUS Secret, and Site are required.');
      return;
    }
    setSaving(true); setFormError(null);
    try {
      const body = {
        name: form.name.trim(),
        nasIp: form.nasIp.trim(),
        nasIdentifier: form.nasIdentifier.trim(),
        radiusSecret: form.radiusSecret.trim(),
        siteId: form.siteId,
        ...(form.model.trim() && { model: form.model.trim() }),
        status: form.status,
      };
      if (editing) {
        await api.patch(`/routers/${editing._id}`, body);
      } else {
        await api.post('/routers', body);
      }
      closeModal();
      await load();
    } catch (e) { setFormError((e as Error).message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this router? This will also remove it from RADIUS.')) return;
    setDeletingId(id);
    try { await api.delete(`/routers/${id}`); await load(); }
    catch (e) { alert((e as Error).message); }
    finally { setDeletingId(null); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Routers</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          + New Router
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm">Loading…</p>
        ) : routers.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No routers yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">NAS IP</th>
                <th className="px-6 py-3 font-medium">NAS Identifier</th>
                <th className="px-6 py-3 font-medium">Site</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {routers.map((r) => (
                <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{r.name}</td>
                  <td className="px-6 py-3 text-gray-600 font-mono">{r.nasIp}</td>
                  <td className="px-6 py-3 text-gray-600">{r.nasIdentifier}</td>
                  <td className="px-6 py-3 text-gray-600">{siteName(r.siteId)}</td>
                  <td className="px-6 py-3">{statusBadge(r.status)}</td>
                  <td className="px-6 py-3 text-right space-x-3">
                    <button onClick={() => openEdit(r)} className="text-blue-600 hover:underline text-xs">Edit</button>
                    <button
                      onClick={() => handleDelete(r._id)}
                      disabled={deletingId === r._id}
                      className="text-red-500 hover:underline text-xs disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editing ? 'Edit Router' : 'New Router'}
            </h2>
            <div className="space-y-4">
              <Field label="Name *">
                <input className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="MikroTik hAP ac²" />
              </Field>
              <Field label="NAS IP *">
                <input className={inp} value={form.nasIp} onChange={(e) => setForm({ ...form, nasIp: e.target.value })} placeholder="192.168.1.1" />
              </Field>
              <Field label="NAS Identifier *">
                <input className={inp} value={form.nasIdentifier} onChange={(e) => setForm({ ...form, nasIdentifier: e.target.value })} placeholder="router-01" />
              </Field>
              <Field label="RADIUS Secret *">
                <input className={inp} value={form.radiusSecret} onChange={(e) => setForm({ ...form, radiusSecret: e.target.value })} placeholder="secret" />
              </Field>
              <Field label="Site *">
                <select className={inp} value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                  <option value="">Select a site…</option>
                  {sites.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Model">
                <input className={inp} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="hAP ac²" />
              </Field>
              <Field label="Status">
                <select className={inp} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="unknown">Unknown</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                </select>
              </Field>
            </div>
            {formError && <p className="text-red-500 text-xs mt-3">{formError}</p>}
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeModal} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
