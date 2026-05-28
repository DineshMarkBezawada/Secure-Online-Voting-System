import React, { useState } from 'react';
import { UserPlus, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { sanitizeInput } from '../utils/security';

const BLANK = {
  fullName: '', age: '', aadhaar: '', email: '', password: '',
  phone1: '', phone2: '', address1: '', address2: '',
  fatherName: '', motherName: '', maritalStatus: 'Single',
};

const Register = ({ onRegister, onBack }) => {
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const formatAadhaar = (val) => {
    const digits = val.replace(/\D/g, '').substring(0, 12);
    let out = digits;
    if (out.length > 4) out = out.slice(0, 4) + ' ' + out.slice(4);
    if (out.length > 9) out = out.slice(0, 9) + ' ' + out.slice(9);
    return out;
  };

  const handleClear = () => {
    setForm(BLANK);
    setError('');
    setSuccess(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setError('');

    const name = sanitizeInput(form.fullName).trim();
    const age = parseInt(form.age, 10);
    const aadhaar = form.aadhaar.replace(/\s/g, '');
    const email = sanitizeInput(form.email).trim().toLowerCase();
    const password = form.password.trim();
    const phone1 = sanitizeInput(form.phone1).trim();
    const address1 = sanitizeInput(form.address1).trim();
    const fatherName = sanitizeInput(form.fatherName).trim();
    const motherName = sanitizeInput(form.motherName).trim();

    if (!name) return setError('Full name is required.');
    if (!form.age || isNaN(age)) return setError('Age is required.');
    if (age < 18) return setError('You must be 18 or older to register as a voter.');
    if (aadhaar.length !== 12) return setError('Aadhaar number must be exactly 12 digits.');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (!phone1) return setError('Primary phone number is required.');
    if (!address1) return setError('Address Line 1 is required.');
    if (!fatherName) return setError("Father's name is required.");
    if (!motherName) return setError("Mother's name is required.");

    const result = onRegister({
      id: email,
      pin: password,
      role: 'voter',
      hasVoted: false,
      votesCast: {},
      fullName: name,
      age,
      aadhaar,
      email,
      phone1: form.phone1.trim(),
      phone2: form.phone2.trim(),
      address1: form.address1.trim(),
      address2: form.address2.trim(),
      fatherName: fatherName,
      motherName: motherName,
      maritalStatus: form.maritalStatus,
      registeredAt: new Date().toLocaleString(),
    });

    if (!result.success) return setError(result.message);

    setSuccess(true);
    setForm(BLANK);
    setTimeout(() => setSuccess(false), 4000);
  };

  const inputClass = "w-full px-4 py-2.5 bg-slate-950/60 border border-slate-700/60 rounded-lg focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all text-white placeholder-slate-500 text-sm";
  const labelClass = "block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5";

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-3xl mx-auto text-white">
      {/* Header */}
      <div className="bg-slate-950/60 p-5 border-b border-white/5 flex items-center gap-4">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white flex items-center gap-1.5 text-sm font-bold uppercase transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </button>
        <div className="flex items-center gap-3 ml-2">
          <div className="bg-blue-900/40 border border-blue-500/30 p-2.5 rounded-full">
            <UserPlus className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Voter Registration</h2>
            <p className="text-slate-400 text-xs">Fill all details to register as a voter</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto" style={{ maxHeight: '76vh' }}>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-2 bg-red-900/40 border border-red-500/30 text-red-200 px-4 py-3 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 bg-green-900/40 border border-green-500/30 text-green-300 px-4 py-3 rounded-lg text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Registration successful! You can now log in with your email and password.
          </div>
        )}

        {/* Row 1 — Name + Age */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>Full Name *</label>
            <input className={inputClass} placeholder="e.g. Arjun Kumar Sharma" value={form.fullName} onChange={e => set('fullName', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Age * <span className="normal-case text-slate-500">(must be ≥ 18)</span></label>
            <input className={inputClass} type="number" min="1" max="120" placeholder="e.g. 24" value={form.age} onChange={e => set('age', e.target.value)} />
          </div>
        </div>

        {/* Row 2 — Aadhaar */}
        <div>
          <label className={labelClass}>Aadhaar Number * <span className="normal-case text-slate-500">(12 digits)</span></label>
          <input
            className={inputClass + ' tracking-widest font-mono text-base'}
            placeholder="XXXX XXXX XXXX"
            value={form.aadhaar}
            maxLength={14}
            onChange={e => set('aadhaar', formatAadhaar(e.target.value))}
          />
        </div>

        {/* Row 3 — Email + Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Email Address * <span className="normal-case text-slate-500">(used to login)</span></label>
            <input className={inputClass} type="email" placeholder="yourname@gmail.com" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Password * <span className="normal-case text-slate-500">(min 6 chars)</span></label>
            <input className={inputClass} type="password" placeholder="Create a password" value={form.password} onChange={e => set('password', e.target.value)} />
          </div>
        </div>

        {/* Row 4 — Phone 1 + Phone 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Phone Number 1 *</label>
            <input className={inputClass} type="tel" placeholder="e.g. 9876543210" value={form.phone1} onChange={e => set('phone1', e.target.value.replace(/\D/g, '').slice(0, 10))} />
          </div>
          <div>
            <label className={labelClass}>Phone Number 2 <span className="normal-case text-slate-500">(optional)</span></label>
            <input className={inputClass} type="tel" placeholder="e.g. 9876543211" value={form.phone2} onChange={e => set('phone2', e.target.value.replace(/\D/g, '').slice(0, 10))} />
          </div>
        </div>

        {/* Row 5 — Address 1 + 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Address Line 1 *</label>
            <input className={inputClass} placeholder="House / Flat No., Street" value={form.address1} onChange={e => set('address1', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Address Line 2 <span className="normal-case text-slate-500">(optional)</span></label>
            <input className={inputClass} placeholder="City, State, PIN" value={form.address2} onChange={e => set('address2', e.target.value)} />
          </div>
        </div>

        {/* Row 6 — Father + Mother */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Father's Name *</label>
            <input className={inputClass} placeholder="e.g. Ramesh Kumar" value={form.fatherName} onChange={e => set('fatherName', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Mother's Name *</label>
            <input className={inputClass} placeholder="e.g. Sunita Devi" value={form.motherName} onChange={e => set('motherName', e.target.value)} />
          </div>
        </div>

        {/* Row 7 — Marital Status */}
        <div>
          <label className={labelClass}>Marital Status *</label>
          <select
            className={inputClass}
            value={form.maritalStatus}
            onChange={e => set('maritalStatus', e.target.value)}
          >
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10" />

        {/* Action Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-all shadow-[0_0_15px_rgba(37,99,235,0.35)] border border-blue-400/30 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" /> Save Registration
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-6 py-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-bold rounded-lg transition-all border border-slate-600/40"
          >
            Clear
          </button>
        </div>

      </form>
    </div>
  );
};

export default Register;
