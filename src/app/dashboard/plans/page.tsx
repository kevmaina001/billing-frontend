'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Plan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  validityMinutes: number;
  downloadSpeedKbps: number;
  uploadSpeedKbps: number;
  sessionTimeoutMinutes: number;
  idleTimeoutMinutes?: number;
  status: string;
  createdAt: string;
}

const empty = {
  name: '', description: '', price: '', validityMinutes: '', downloadSpeedKbps: '', uploadSpeedKbps: '',
  sessionTimeoutMinutes: '', idleTimeoutMinutes: '', status: 'active',
};

function formatValidity(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${minutes / 60} hr`;
  const days = minutes / 1440;
  if (days < 7) return `${days} day${days > 1 ? 's' : ''}`;
  const weeks = Math.round(minutes / 10080);
  return `${weeks} week${weeks > 1 ? 's' : ''}`;
}

export default function PlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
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
    try { setPlans(await api.get<Plan[]>('/plans')); }
    catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }

  function openCreate() { setEditing(null); setForm(empty); setFormError(null); setOpen(true); }
  function openEdit(p: Plan) {
    setEditing(p);
    setForm({
      name: p.name, description: p.description ?? '', price: String(p.price),
      validityMinutes: String(p.validityMinutes), downloadSpeedKbps: String(p.downloadSpeedKbps),
      uploadSpeedKbps: String(p.uploadSpeedKbps), sessionTimeoutMinutes: String(p.sessionTimeoutMinutes),
      idleTimeoutMinutes: String(p.idleTimeoutMinutes ?? ''), status: p.status,
    });
    setFormError(null); setOpen(true);
  }
  function closeModal() { setOpen(false); setEditing(null); }

  async function handleSave() {
    const required = ['name', 'price', 'validityMinutes', 'downloadSpeedKbps', 'uploadSpeedKbps', 'sessionTimeoutMinutes'] as const;
    for (const k of required) {
      if (!form[k].toString().trim()) { setFormError(`${k} is required.`); return; }
    }
    setSaving(true); setFormError(null);
    try {
      const body: Record<string, unknown> = {
        name: form.name.trim(),
        price: Number(form.price),
        validityMinutes: Number(form.validityMinutes),
        downloadSpeedKbps: Number(form.downloadSpeedKbps),
        uploadSpeedKbps: Number(form.uploadSpeedKbps),
        sessionTimeoutMinutes: Number(form.sessionTimeoutMinutes),
        status: form.status,
      };
      if (form.description.trim()) body.description = form.description.trim();
      if (form.idleTimeoutMinutes.trim()) body.idleTimeoutMinutes = Number(form.idleTimeoutMinutes);

      if (editing) { await api.patch(`/plans/${editing._id}`, body); }
      else { await api.post('/plans', body); }
      closeModal(); await load();
    } catch (e) { setFormError((e as Error).message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this plan?')) return;
    setDeletingId(id);
    try { await api.delete(`/plans/${id}`); await load(); }
    catch (e) { alert((e as Error).message); }
    finally { setDeletingId(null); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Plans</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          + New Plan
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm">Loading…</p>
        ) : plans.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No plans yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Price (KES)</th>
                <th className="px-6 py-3 font-medium">Validity</th>
                <th className="px-6 py-3 font-medium">Speed (↓/↑ Kbps)</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{p.name}</td>
                  <td className="px-6 py-3 text-gray-800">{p.price}</td>
                  <td className="px-6 py-3 text-gray-600">{formatValidity(p.validityMinutes)}</td>
                  <td className="px-6 py-3 text-gray-600">{p.downloadSpeedKbps} / {p.uploadSpeedKbps}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right space-x-3">
                    <button onClick={() => openEdit(p)} className="text-blue-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(p._id)} disabled={deletingId === p._id} className="text-red-500 hover:underline text-xs disabled:opacity-50">Delete</button>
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
            <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Plan' : 'New Plan'}</h2>
            <div className="space-y-4">
              <Field label="Name *">
                <input className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="1 Hour Browsing" />
              </Field>
              <Field label="Description">
                <input className={inp} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Fast unlimited access" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Price (KES) *">
                  <input className={inp} type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="50" />
                </Field>
                <Field label="Validity (minutes) *">
                  <input className={inp} type="number" min="1" value={form.validityMinutes} onChange={(e) => setForm({ ...form, validityMinutes: e.target.value })} placeholder="60" />
                </Field>
                <Field label="Download (Kbps) *">
                  <input className={inp} type="number" min="0" value={form.downloadSpeedKbps} onChange={(e) => setForm({ ...form, downloadSpeedKbps: e.target.value })} placeholder="5120" />
                </Field>
                <Field label="Upload (Kbps) *">
                  <input className={inp} type="number" min="0" value={form.uploadSpeedKbps} onChange={(e) => setForm({ ...form, uploadSpeedKbps: e.target.value })} placeholder="2048" />
                </Field>
                <Field label="Session Timeout (min) *">
                  <input className={inp} type="number" min="1" value={form.sessionTimeoutMinutes} onChange={(e) => setForm({ ...form, sessionTimeoutMinutes: e.target.value })} placeholder="60" />
                </Field>
                <Field label="Idle Timeout (min)">
                  <input className={inp} type="number" min="1" value={form.idleTimeoutMinutes} onChange={(e) => setForm({ ...form, idleTimeoutMinutes: e.target.value })} placeholder="10" />
                </Field>
              </div>
              <Field label="Status">
                <select className={inp} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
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
