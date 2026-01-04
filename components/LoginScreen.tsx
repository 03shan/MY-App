
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ChecklistIcon } from './icons';

const LoginScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = await login(username, pin);
    if (!user) setError('Authentication failed. Check credentials.');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 px-4">
      <div className="w-full max-w-md p-10 space-y-8 bg-gray-800 rounded-3xl shadow-2xl border border-gray-700">
        <div className="text-center">
            <div className="inline-block p-4 bg-indigo-600 rounded-2xl mb-6 shadow-lg rotate-3">
                <ChecklistIcon className="w-10 h-10 text-white"/>
            </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">Alpha Digitronix</h1>
          <p className="text-indigo-400 font-bold text-sm tracking-widest mt-1 uppercase">Solutions</p>
          <div className="h-1 w-20 bg-indigo-600 mx-auto mt-4 rounded-full"></div>
        </div>
        <form className="mt-10 space-y-4" onSubmit={handleLogin}>
          <div className="space-y-3">
            <input
              type="text"
              required
              className="w-full px-4 py-4 rounded-xl border border-gray-700 bg-gray-900 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="System Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              required
              className="w-full px-4 py-4 rounded-xl border border-gray-700 bg-gray-900 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Secure PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-red-500 text-center font-bold uppercase">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl uppercase tracking-widest transition-all shadow-lg active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Validating...' : 'Secure Login'}
          </button>
        </form>
         <div className="text-center text-[10px] text-gray-600 mt-8 font-bold uppercase tracking-widest opacity-50">
            Internal Use Only - Alpha Digitronix Solutions © 2025
          </div>
      </div>
    </div>
  );
};

export default LoginScreen;