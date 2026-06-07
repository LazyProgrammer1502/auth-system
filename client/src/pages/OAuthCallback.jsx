import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { setAccessToken } from '../api/axios';
import { authService } from '../api/services';
import { useAuth } from '../context/AuthContext';

// This page handles the redirect from Google OAuth
// URL looks like: /auth/callback?token=ACCESS_TOKEN
export default function OAuthCallback() {
  const [params]  = useSearchParams();
  const navigate  = useNavigate();
  const { updateUser } = useAuth();

  useEffect(() => {
    const token = params.get('token');
    const error = params.get('error');

    if (error || !token) {
      navigate('/login?error=oauth');
      return;
    }

    // Store token in memory and fetch user
    setAccessToken(token);
    authService.getMe()
      .then(({ data }) => {
        updateUser(data.user);
        // Clean token from URL then redirect
        window.history.replaceState({}, '', '/dashboard');
        navigate('/dashboard', { replace: true });
      })
      .catch(() => navigate('/login?error=oauth'));
  }, []); // eslint-disable-line

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-sm">Completing sign in…</p>
      </div>
    </div>
  );
}
