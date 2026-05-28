import React, { useState, useEffect } from 'react';
import { ShieldCheck, Fingerprint, Smartphone, CheckCircle2, Loader2, FileCheck2, Key } from 'lucide-react';

const Verification = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [isChecking, setIsChecking] = useState(true);
  const [idName, setIdName] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showOtpPopup, setShowOtpPopup] = useState(false);

  // Auto-complete the registration check (Step 1) after 2.5 seconds
  useEffect(() => {
    if (step === 1) {
      setIsChecking(true);
      const timer = setTimeout(() => {
        setIsChecking(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const advanceStep = () => {
    setError('');
    setStep(prev => prev + 1);
  };

  const verifyIdentity = (e) => {
    e.preventDefault();
    const rawId = idName.replace(/\s/g, '');
    if (rawId.length !== 12) {
      setError('Please provide a valid 12-digit Aadhaar / Voter ID number (e.g., 1234 5678 9012).');
      return;
    }
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setShowOtpPopup(true);
    advanceStep();
  };

  const verifyMFA = (e) => {
    e.preventDefault();
    if (otp !== generatedOtp) {
      setError('Invalid OTP. Please enter the exact 6-digit code shown in the popup.');
      return;
    }
    onComplete(); // All verifications passed, go to ballot
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-2xl mx-auto text-white">
      <div className="bg-slate-950/50 p-6 border-b border-white/5 flex justify-between items-center relative overflow-hidden">
        <div className="flex items-center gap-3 relative z-10">
          <ShieldCheck className="w-8 h-8 text-blue-400" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Security Verification</h2>
            <p className="text-slate-300 text-sm mt-1">Multi-layered pre-ballot clearance</p>
          </div>
        </div>
        <div className="text-right text-sm font-bold text-slate-300 relative z-10">
          Step {step} of 3
        </div>
      </div>

      <div className="p-8">
        {/* Step 1: Electoral Roll Check */}
        {step === 1 && (
          <div className="text-center py-8">
            <h3 className="text-xl font-bold text-white mb-6 focus:outline-none" tabIndex={0}>
              1. Registration & Eligibility Check
            </h3>
            
            {isChecking ? (
              <div className="flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-16 h-16 text-blue-400 animate-spin" />
                <p className="text-slate-300">Cross-referencing national voter roll database...</p>
                <p className="text-xs text-slate-400 italic">Checking duplicate vote prevention flags...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="w-20 h-20 bg-green-900/30 border border-green-500/30 rounded-full flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                  <CheckCircle2 className="w-12 h-12 text-green-400" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-green-400">Verification Successful</h4>
                  <p className="text-slate-300 mt-2 max-w-md mx-auto">
                    You appear on the official National Voter Roll, meet the age requirement (18+) for this election, and have not yet cast a ballot.
                  </p>
                </div>
                <button
                  onClick={advanceStep}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors focus:ring-4 focus:ring-blue-500/50 shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                >
                  Proceed to Identity Check
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Identity Verification */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-900/30 border border-blue-500/30 p-3 rounded-full">
                <Fingerprint className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white">2. Identity Verification</h3>
            </div>
            
            <p className="text-slate-300 mb-6 text-sm">
              Please provide your 12-digit Aadhaar / Voter ID number to verify your identity.
            </p>

            <form onSubmit={verifyIdentity} className="space-y-6 max-w-md mx-auto">
              {error && <p className="text-red-200 text-sm font-bold bg-red-900/50 border border-red-500/30 p-3 rounded">{error}</p>}
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Aadhaar / Voter ID Number (12 digits)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FileCheck2 className="h-5 w-5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={idName}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '').substring(0, 12);
                      if (val.length > 4) val = val.substring(0, 4) + ' ' + val.substring(4);
                      if (val.length > 9) val = val.substring(0, 9) + ' ' + val.substring(9);
                      setIdName(val);
                    }}
                    placeholder="e.g., 1234 5678 9012"
                    maxLength={14}
                    className="pl-10 w-full px-4 py-3 bg-slate-950/70 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all uppercase text-white placeholder-slate-500 font-medium"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors focus:ring-4 focus:ring-blue-500/50 shadow-[0_0_10px_rgba(37,99,235,0.4)]"
              >
                Verify Identity Document
              </button>
            </form>
          </div>
        )}

        {/* Step 3: Multi-Factor Authentication */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-900/30 border border-blue-500/30 p-3 rounded-full">
                <Smartphone className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white">3. Multi-Factor Authentication</h3>
            </div>
            
            <p className="text-slate-300 mb-6 text-sm">
              A secure 6-digit One-Time Password (OTP) has been sent to your registered mobile device.
            </p>

            <form onSubmit={verifyMFA} className="space-y-6 max-w-md mx-auto">
              {error && <p className="text-red-200 text-sm font-bold bg-red-900/50 border border-red-500/30 p-3 rounded">{error}</p>}
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 text-center">
                  Enter 6-digit Security Code
                </label>
                <div className="relative flex justify-center">
                  <Key className="absolute left-1/4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 z-10" />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // only allow numbers
                    placeholder="000000"
                    className="w-1/2 text-center tracking-[0.5em] font-mono font-bold text-2xl px-4 py-3 bg-slate-950/70 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-white placeholder-slate-600"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition-colors focus:ring-4 focus:ring-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.3)]"
              >
                Authenticate & Access Ballot
              </button>
            </form>
          </div>
        )}
      </div>

      {/* OTP Popup Modal */}
      {showOtpPopup && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 p-8 max-w-sm w-full animate-in zoom-in-95 duration-200 text-center text-white">
            <div className="w-16 h-16 bg-blue-900/50 border border-blue-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Verification Code</h3>
            <p className="text-slate-300 mb-6 text-sm">
              Your generated One-Time Password (OTP) is:
            </p>
            <div className="bg-slate-950/70 border border-slate-700 rounded-lg py-4 mb-6 shadow-inner">
              <span className="text-3xl font-mono font-bold tracking-[0.2em] text-blue-400">{generatedOtp}</span>
            </div>
            <button
              onClick={() => setShowOtpPopup(false)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:ring-4 focus:ring-blue-500/50 shadow-[0_0_10px_rgba(37,99,235,0.4)]"
            >
              Close & Enter Code
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Verification;
