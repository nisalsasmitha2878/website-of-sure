import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [school, setSchool] = useState('');
  const [address, setAddress] = useState('');
  const [studentImage, setStudentImage] = useState('');
  const [alBatchYear, setAlBatchYear] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await signup(name, email, password, phoneNumber, school, address, studentImage, alBatchYear);
      navigate('/'); // Video section will now show the "awaiting approval" state
    } catch (err) {
      setError(err.code === 'auth/email-already-in-use' ? 'That email is already registered.' : 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FCFCFA] px-4 py-8">
      <div className="w-full max-w-[420px] bg-white rounded-[24px] border border-black/5 shadow-[0_24px_64px_rgba(0,0,0,0.08)] p-8">
        <Link to="/" className="text-xs font-bold opacity-60 hover:opacity-100">← Back to site</Link>
        <h1 className="mt-3 text-[26px] font-black tracking-tighter">Create Student Account</h1>
        <p className="text-sm opacity-60 mt-1">
          After signing up, an admin approves your email before video lessons unlock.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">FULL NAME</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="Your full name"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">EMAIL</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">PASSWORD</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="At least 6 characters"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">PHONE NUMBER</span>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="+94 71 234 5678"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">SCHOOL</span>
            <input
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="Your school name"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">ADDRESS</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="Your address"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">A/L BATCH YEAR</span>
            <input
              value={alBatchYear}
              onChange={(e) => setAlBatchYear(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="e.g., 2024, 2025"
            />
          </div>
          <div>
            <span className="text-[11px] tracking-widest font-bold opacity-60">STUDENT IMAGE URL</span>
            <input
              type="url"
              value={studentImage}
              onChange={(e) => setStudentImage(e.target.value)}
              className="mt-1 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
              placeholder="https://example.com/image.jpg"
            />
          </div>
          {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
          <button
            disabled={submitting}
            className="w-full bg-brand hover:bg-brandDark text-white rounded-full py-3.5 font-black text-sm tracking-wide transition disabled:opacity-60"
          >
            {submitting ? 'CREATING ACCOUNT…' : 'SIGN UP'}
          </button>
        </form>

        <p className="mt-5 text-sm text-center opacity-70">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
