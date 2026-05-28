import React, { useState } from 'react';
import { Shield, UserCog, AlertCircle } from 'lucide-react';
import { sanitizeInput } from '../utils/security';

const Login = ({ onVoterLogin, onAdminLogin, onGoToRegister }) => {
  const [activeTab, setActiveTab] = useState('voter'); // 'voter' or 'admin'
  const [voterId, setVoterId] = useState('');
  const [voterPin, setVoterPin] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');

  const handleVoterSubmit = (e) => {
    e.preventDefault();
    setError('');
    const sanitizedId = sanitizeInput(voterId).trim().toLowerCase();
    const sanitizedPin = sanitizeInput(voterPin).trim();
    
    if (!sanitizedId || !sanitizedPin) {
      setError('Please fill in both fields.');
      return;
    }

    const result = onVoterLogin(sanitizedId, sanitizedPin);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!adminPassword) {
      setError('Please enter the admin password.');
      return;
    }

    const result = onAdminLogin(adminPassword);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden max-w-md w-full mx-auto">
      <div className="bg-slate-950/50 text-white p-6 text-center border-b border-white/5 relative overflow-hidden">
        <Shield className="w-12 h-12 mx-auto mb-3 text-blue-400 opacity-90" />
        <h2 className="text-2xl font-bold tracking-tight text-white">Voter Authentication Portal</h2>
        <p className="text-slate-300 text-sm mt-1">Enter your registered voter credentials to continue</p>
      </div>

      <div className="flex border-b border-white/10 bg-slate-900/40">
        <button
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'voter' ? 'text-blue-400 border-b-2 border-blue-400 bg-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          onClick={() => { setActiveTab('voter'); setError(''); }}
        >
          Voter Access
        </button>
        <button
          className={`flex-1 py-3 text-sm font-semibold transition-colors flex justify-center items-center gap-2 ${activeTab === 'admin' ? 'text-blue-400 border-b-2 border-blue-400 bg-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          onClick={() => { setActiveTab('admin'); setError(''); }}
        >
          <UserCog className="w-4 h-4" /> Admin
        </button>
      </div>

      <div className="p-8">
        {error && (
          <div className="mb-6 p-3 bg-red-900/50 text-red-200 rounded-md text-sm border border-red-500/30 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {activeTab === 'voter' ? (
          <form onSubmit={handleVoterSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1" htmlFor="voterId">
                Voter Email
              </label>
              <input
                id="voterId"
                type="email"
                placeholder="yourname@gmail.com"
                className="w-full px-4 py-2 bg-white/90 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-500 font-medium"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1" htmlFor="voterPin">
                Password
              </label>
              <input
                id="voterPin"
                type="password"
                placeholder="Enter your password"
                className="w-full px-4 py-2 bg-white/90 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base"
                value={voterPin}
                onChange={(e) => setVoterPin(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-sm focus:ring-4 focus:ring-blue-100"
            >
              Access Ballot
            </button>
            <div className="pt-3 border-t border-white/10 text-center">
              <p className="text-slate-400 text-xs mb-2">New voter? Register first to get access.</p>
              <button
                type="button"
                onClick={onGoToRegister}
                className="w-full bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 font-semibold py-2.5 px-4 rounded-lg transition-colors border border-blue-500/20 text-sm"
              >
                Register as a Voter
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAdminSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1" htmlFor="adminPassword">
                Dashboard Password
              </label>
              <input
                id="adminPassword"
                type="password"
                placeholder="Enter admin password"
                className="w-full px-4 py-2 bg-white/90 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-500 font-medium tracking-widest text-lg"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-sm focus:ring-4 focus:ring-slate-600"
            >
              Sign In
            </button>
            <p className="text-center text-xs text-slate-400 mt-4 border-t border-white/10 pt-4">
              Authorized personnel only. All access attempts are logged. (Demo pass: admin123)
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
