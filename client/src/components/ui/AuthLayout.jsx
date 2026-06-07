import { Link } from 'react-router-dom';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <span className="text-2xl">🔐</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
        </div>

        <div className="auth-card">
          {children}
        </div>

        {/* Footer links */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Built by{' '}
          <a href="https://muhammad-faizan-portfolio.vercel.app"
            target="_blank" rel="noreferrer"
            className="text-blue-500 hover:underline">
            Muhammad Faizan
          </a>
        </p>
      </div>
    </div>
  );
}
