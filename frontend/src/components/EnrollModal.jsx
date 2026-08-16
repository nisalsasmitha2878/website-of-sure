import { useState } from 'react';
import { X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function EnrollModal({ open, batch, onClose }) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const payload = { name: form.name.value, whatsapp: form.whatsapp.value, batch: batch || 'A/L ICT' };
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Request failed');
      onClose();
      showToast('Enrolled successfully!');
    } catch {
      showToast('Could not submit — please call us instead.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-w-[480px] mx-auto mt-[10vh] bg-white rounded-[24px] p-6 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 flex items-center justify-center">
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-[20px] font-black">Class Enrollment</h3>
        <p className="text-xs opacity-60 mt-1">
          Enrolling for: <span className="font-bold text-ink">{batch || 'A/L ICT'}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <input name="name" required placeholder="Student Name" className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none" />
          <input name="whatsapp" required placeholder="WhatsApp Number" className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none" />
          <button disabled={submitting} className="w-full bg-brand hover:bg-brandDark text-white rounded-full py-3 font-bold text-sm disabled:opacity-60">
            {submitting ? 'Submitting…' : 'Confirm'}
          </button>
        </form>
      </div>
    </div>
  );
}
