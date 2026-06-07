import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/services';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [editName,  setEditName]  = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarRef = useRef();

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return toast.error('Name cannot be empty');
    setSavingName(true);
    try {
      const { data } = await authService.updateMe({ name: editName.trim() });
      updateUser(data.user);
      toast.success('Name updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    setUploadingAvatar(true);
    try {
      const { data } = await authService.uploadAvatar(fd);
      updateUser({ avatar: data.avatar });
      toast.success('Avatar updated');
    } catch {
      toast.error('Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be 6+ characters');
    setSavingPw(true);
    try {
      await authService.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    toast.success('Logged out');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔐</span>
            <span className="font-bold text-gray-900">AuthSystem</span>
          </div>
          <button onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors">
            Logout →
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Welcome header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-4">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name}
                className="w-16 h-16 rounded-full object-cover ring-4 ring-white/30" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-blue-100 text-sm">Welcome back</p>
              <h1 className="text-2xl font-bold">{user?.name}</h1>
              <p className="text-blue-200 text-sm mt-0.5">{user?.email}</p>
            </div>
          </div>

          {/* Auth method badges */}
          <div className="flex gap-2 mt-4">
            <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">
              {user?.googleId ? '🔵 Google OAuth' : '🔑 Email/Password'}
            </span>
            <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-medium capitalize">
              {user?.role} account
            </span>
            {user?.isVerified && (
              <span className="bg-emerald-500/30 text-white text-xs px-3 py-1 rounded-full font-medium">
                ✓ Verified
              </span>
            )}
          </div>
        </div>

        {/* Token info card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-3">🔐 How your auth works</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <InfoItem
              icon="⚡"
              title="Access token"
              desc="Short-lived JWT (15 min). Stored in memory — never in localStorage. Sent in Authorization header."
            />
            <InfoItem
              icon="🍪"
              title="Refresh token"
              desc="Long-lived (7 days). Stored as httpOnly cookie — JS cannot read it. Rotated on every use."
            />
            <InfoItem
              icon="🔄"
              title="Silent refresh"
              desc="When access token expires, Axios interceptor automatically refreshes it using the cookie."
            />
            <InfoItem
              icon="🛡️"
              title="Token rotation"
              desc="Each refresh token can only be used once. If stolen, the attacker's copy gets invalidated."
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Update name */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Update name</h2>
            <form onSubmit={handleSaveName} className="space-y-3">
              <input type="text" className="input" value={editName}
                onChange={e => setEditName(e.target.value)} placeholder="Your name" required />
              <button type="submit" disabled={savingName}
                className="btn-primary py-2 text-sm">
                {savingName ? 'Saving…' : 'Save name'}
              </button>
            </form>
          </div>

          {/* Avatar upload */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Profile photo</h2>
            <div className="flex items-center gap-4">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name}
                  className="w-16 h-16 rounded-full object-cover border border-gray-100" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <input ref={avatarRef} type="file" accept="image/*"
                  onChange={handleAvatarUpload} className="hidden" />
                <button onClick={() => avatarRef.current.click()}
                  disabled={uploadingAvatar}
                  className="btn-secondary py-2 text-sm w-auto px-4">
                  {uploadingAvatar ? 'Uploading…' : 'Change photo'}
                </button>
                <p className="text-xs text-gray-400 mt-1.5">JPG, PNG. Max 2MB.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Change password — only for non-Google users */}
        {!user?.googleId && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Change password</h2>
            <form onSubmit={handleChangePassword} className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="label">Current password</label>
                <input type="password" className="input" placeholder="••••••••" required
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} />
              </div>
              <div>
                <label className="label">New password</label>
                <input type="password" className="input" placeholder="••••••••" required
                  value={pwForm.newPassword}
                  onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} />
              </div>
              <div>
                <label className="label">Confirm</label>
                <input type="password" className="input" placeholder="••••••••" required
                  value={pwForm.confirm}
                  onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} />
              </div>
              <div className="sm:col-span-3">
                <button type="submit" disabled={savingPw}
                  className="btn-primary py-2 text-sm">
                  {savingPw ? 'Saving…' : 'Change password'}
                </button>
              </div>
            </form>
          </div>
        )}

        {user?.googleId && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-sm text-blue-700">
            🔵 You signed in with Google — password management is handled by Google.
          </div>
        )}
      </div>
    </div>
  );
}

const InfoItem = ({ icon, title, desc }) => (
  <div className="flex gap-3">
    <span className="text-xl shrink-0">{icon}</span>
    <div>
      <p className="text-sm font-semibold text-gray-900">{title}</p>
      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{desc}</p>
    </div>
  </div>
);
