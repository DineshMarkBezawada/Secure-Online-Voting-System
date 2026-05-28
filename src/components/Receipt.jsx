import React from 'react';
import { ShieldCheck, ArrowLeft, Copy, CheckCircle2 } from 'lucide-react';

const Receipt = ({ receiptCode, onFinish }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(receiptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-md mx-auto text-center text-white">
      {/* Success Header */}
      <div className="bg-gradient-to-br from-green-600/80 to-emerald-700/80 backdrop-blur-md text-white p-8 flex flex-col items-center justify-center gap-3 border-b border-green-400/30 shadow-[0_4px_20px_rgba(34,197,94,0.25)]">
        <div className="w-20 h-20 bg-white/20 border-2 border-white/30 rounded-full flex items-center justify-center mb-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] animate-pulse">
          <ShieldCheck className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">Vote Recorded!</h2>
        <p className="text-green-100 text-sm font-medium">Your ballot has been securely submitted.</p>
      </div>

      <div className="p-8">
        <div className="flex items-center justify-center gap-2 text-green-400 mb-3">
          <CheckCircle2 className="w-5 h-5" />
          <p className="text-sm font-semibold">Vote counted for this club</p>
        </div>
        <p className="text-slate-300 mb-6 text-sm leading-relaxed">
          Your vote has been uniquely encrypted and securely stored.
          Save your anonymous confirmation code below for your records.
        </p>

        {/* Receipt Code Box */}
        <div className="bg-slate-950/70 border border-white/10 rounded-xl p-5 mb-6 flex flex-col items-center justify-center relative group shadow-inner">
          <span className="text-xs uppercase font-bold text-blue-400 tracking-wider mb-3">Confirmation Code</span>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-mono font-bold tracking-[0.3em] text-white select-all drop-shadow-[0_0_10px_rgba(59,130,246,0.4)]">
              {receiptCode}
            </span>
            <button
              onClick={handleCopy}
              className={`p-2 rounded-lg transition-all focus:ring-2 focus:ring-blue-500/50 ${
                copied
                  ? 'text-green-400 bg-green-900/30'
                  : 'text-slate-400 hover:text-blue-400 hover:bg-slate-800'
              }`}
              title="Copy Code"
            >
              {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          {copied && (
            <span className="text-xs text-green-400 font-semibold mt-2 animate-in fade-in">Copied to clipboard!</span>
          )}
        </div>

        {/* CTA: go back to dashboard */}
        <button
          onClick={onFinish}
          className="w-full py-4 bg-blue-600/90 text-white font-bold border border-blue-400/50 rounded-xl hover:bg-blue-500 transition-colors flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(59,130,246,0.3)] focus:ring-4 focus:ring-blue-500/50 text-lg"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Club Dashboard
        </button>
        <p className="mt-4 text-xs text-slate-500 font-medium">
          You can continue voting for other clubs or securely log out when done.
        </p>
      </div>
    </div>
  );
};

export default Receipt;
