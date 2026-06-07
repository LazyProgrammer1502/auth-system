import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authService } from "../api/services";
import AuthLayout from '../components/ui/AuthLayout';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const { token }  = useParams();
  const navigate   = useNavigate();
  const [form, setForm]   = useState({ password: '', confirm: '' });
  const [busy, setBusy]   = useState(false);
  const [done, setDone]   = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be 6+ characters');

    setBusy(true);
    try {
      await authService.resetPassword(token, { password: form.password });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed — link may have expired');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Password reset!" subtitle="You can now sign in">
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <p className="text-gray-600 text-sm mb-4">
            Your password has been reset. Redirecting to login…
          </p>
          <Link to="/login" className="text-blue-600 hover:underline text-sm font-medium">
            Go to login now
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your account">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">New password</label>
          <input type="password" className="input" placeholder="Min. 6 characters" required
            value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
        </div>
        <div>
          <label className="label">Confirm password</label>
          <input type="password" className="input" placeholder="Same as above" required
            value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} />
        </div>

        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Resetting…' : 'Reset password'}
        </button>
      </form>
    </AuthLayout>
  );
}
