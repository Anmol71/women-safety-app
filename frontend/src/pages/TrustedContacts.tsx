import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import type { TrustedContact } from '../types';
import LoadingSkeleton from '../components/LoadingSkeleton';

interface ContactForm {
  name: string;
  phone: string;
  email: string;
  relationship: string;
}

const emptyForm: ContactForm = { name: '', phone: '', email: '', relationship: '' };

export default function TrustedContacts() {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const { data } = await api.get<TrustedContact[]>('/trusted-contacts');
      setContacts(data);
    } catch {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (contact: TrustedContact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      phone: contact.phone,
      email: contact.email ?? '',
      relationship: contact.relationship ?? '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        const { data } = await api.patch<TrustedContact>(`/trusted-contacts/${editingId}`, form);
        setContacts((prev) => prev.map((c) => (c.id === editingId ? data : c)));
        toast.success('Contact updated');
      } else {
        const { data } = await api.post<TrustedContact>('/trusted-contacts', form);
        setContacts((prev) => [...prev, data]);
        toast.success('Contact added');
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Failed to save contact');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/trusted-contacts/${id}`);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      toast.success('Contact removed');
    } catch {
      toast.error('Failed to remove contact');
    } finally {
      setDeletingId(null);
    }
  };

  const canAdd = contacts.length < 5;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Trusted Contacts</h1>
          <p className="text-gray-500 mt-1">
            {contacts.length}/5 contacts — they receive SOS alerts on your behalf
          </p>
        </div>
        {canAdd && !showForm && (
          <button onClick={openAdd} className="btn-primary">
            + Add Contact
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="font-bold text-lg mb-4">
            {editingId ? 'Edit Contact' : 'Add New Contact'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  className="input-field"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  className="input-field"
                  placeholder="+1234567890"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Relationship (optional)
                </label>
                <input
                  className="input-field"
                  placeholder="e.g. Mother, Friend"
                  value={form.relationship}
                  onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : editingId ? 'Save Changes' : 'Add Contact'}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditingId(null); }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contacts List */}
      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : contacts.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">👥</div>
          <h3 className="font-bold text-lg mb-2">No contacts yet</h3>
          <p className="text-gray-500 text-sm mb-4">
            Add trusted contacts who will receive your SOS alerts
          </p>
          <button onClick={openAdd} className="btn-primary">
            Add Your First Contact
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div key={contact.id} className="card flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-lg flex-shrink-0">
                {contact.name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900">{contact.name}</div>
                <div className="text-sm text-gray-500 flex gap-3 flex-wrap">
                  <span>📞 {contact.phone}</span>
                  {contact.email && <span>✉️ {contact.email}</span>}
                  {contact.relationship && <span>🤝 {contact.relationship}</span>}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(contact)}
                  className="text-gray-400 hover:text-blue-600 transition-colors p-1"
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(contact.id)}
                  disabled={deletingId === contact.id}
                  className="text-gray-400 hover:text-red-600 transition-colors p-1 disabled:opacity-50"
                  title="Remove"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!canAdd && !showForm && (
        <p className="text-center text-sm text-gray-400 mt-4">
          Maximum 5 trusted contacts reached
        </p>
      )}
    </div>
  );
}
