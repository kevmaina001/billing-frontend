'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Site {
  _id: string;
  name: string;
  location?: string;
  address?: string;
  isActive: boolean;
  createdAt: string;
}

const empty = { name: '', location: '', address: '', isActive: true };

export default function SitesPage() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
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
      const data = await api.get<Site[]>('/sites');
      setSites(data);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }

  function openCreate() { setEditing(null); setForm(empty); setFormError(null); setOpen(true); }
  function openEdit(s: Site) {
    setEditing(s);
    setForm({ name: s.name, location: s.location ?? '', address: s.address ?? '', isActive: s.isActive });
    setFormError(null);
    setOpen(true);
  }
  function closeModal() { setOpen(false); setEditing(null); }

  async function handleSave() {
    if (!form.name.trim()) { setFormError('Name is required.'); return; }
    setSaving(true); setFormError(null);
    try {
      const body = {
        name: form.name.trim(),
        ...(form.location.trim() && { location: form.location.trim() }),
        ...(form.address.trim() && { address: form.address.trim() }),
        isActive: form.isActive,
      };
      if (editing) {
        await api.patch(`/sites/${editing._id}`, body);
      } else {
        await api.post('/sites', body);
      }
      closeModal();
      await load();
    } catch (e) { setFormError((e as Error).message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this site?')) return;
    setDeletingId(id);
    try { await api.delete(`/sites/${id}`); await load(); }
    catch (e) { alert((e as Error).message); }
    finally { setDeletingId(null); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Sites</h1>
        <button
          onClick={openCreate}
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Site
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-6 py-8 text-gray-400 text-sm">Loading…</p>
        ) : sites.length === 0 ? (
          <p className="px-6 py-8 text-gray-400 text-sm">No sites yet. Create your first site.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Location</th>
                <th className="px-6 py-3 font-medium">Address</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Created</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {sites.map((s) => (
                <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{s.name}</td>
                  <td className="px-6 py-3 text-gray-600">{s.location ?? '—'}</td>
                  <td className="px-6 py-3 text-gray-600">{s.address ?? '—'}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-3 text-right space-x-3">
                    <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs">Edit</button>
                    <button
                      onClick={() => handleDelete(s._id)}
                      disabled={deletingId === s._id}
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

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editing ? 'Edit Site' : 'New Site'}
            </h2>
            <div className="space-y-4">
              <Field label="Name *">
                <input
                  className={input}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Main Office"
                />
              </Field>
              <Field label="Location">
                <input
                  className={input}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Nairobi CBD"
                />
              </Field>
              <Field label="Address">
                <input
                  className={input}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="123 Moi Avenue"
                />
              </Field>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
              </div>
            </div>
            {formError && <p className="text-red-500 text-xs mt-3">{formError}</p>}
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeModal} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const input = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
