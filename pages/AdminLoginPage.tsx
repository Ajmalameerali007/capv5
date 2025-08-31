
import React, { useState } from 'react';
import { useApp } from '../hooks/useAuth';
import { View } from '../types';
import Button from '../components/Button';
import { Icon } from '../components/Icons';

interface AdminLoginPageProps {
  onNavigate: (view: View) => void;
}

const AdminLoginPage: React.FunctionComponent<AdminLoginPageProps> = ({ onNavigate }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signInAsAdmin } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signInAsAdmin(username, password);
      if (result) {
        onNavigate('admin');
      } else {
        setError("Invalid credentials. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
            <a href="#" onClick={(e) => {e.preventDefault(); onNavigate('home')}} className="flex items-center justify-center gap-2 font-extrabold text-2xl text-slate-900">
              <span className="inline-block h-3 w-3 rounded-full bg-brand-yellow"></span>
              Capital Rental Cars
            </a>
            <h1 className="text-xl font-bold text-slate-700 mt-2">Admin Portal</h1>
        </div>
        
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200/70">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow"
                required
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 text-center bg-red-50 p-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="pt-4">
              <Button type="submit" className="w-full" disabled={loading} size="lg">
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </div>
          </form>
        </div>
        <p className="text-center text-xs text-slate-500 mt-6">
            &copy; {new Date().getFullYear()} Capital Rental Cars. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
