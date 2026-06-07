import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from "../api/services";
import AuthLayout from '../components/ui/AuthLayout';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email,   setEmail]   = useState('');
  const [busy,    setBusy]    = useState(false);
  const [sent,    setSent]    = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authService.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="A reset link has been sent">
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📧</span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            If <strong>{email}</strong> is registered, you'll receive a reset link shortly.
            Check your spam folder if you don't see it.
          </p>
          <Link to="/login" className="text-blue-600 hover:underline text-sm font-medium">
            ← Back to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email and we'll send a reset link"
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <input type="email" className="input" placeholder="you@example.com" required
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        Remember it?{' '}
        <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
