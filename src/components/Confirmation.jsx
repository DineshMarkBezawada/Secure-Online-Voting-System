import React from 'react';
import { AlertTriangle, Send, ArrowLeft } from 'lucide-react';

const Confirmation = ({ club, member, onConfirm, onBack }) => {
  if (!club || !member) return null;

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-2xl mx-auto transform transition-all text-white">
      <div className="bg-amber-600/80 backdrop-blur-md text-white p-6 flex items-center justify-center gap-3 border-b border-amber-400/30 shadow-[0_4px_15px_rgba(245,158,11,0.2)]">
        <AlertTriangle className="w-8 h-8 text-amber-100" />
        <h2 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">Confirm Your Vote</h2>
      </div>

      <div className="p-8 text-center">
        <p className="text-slate-400 mb-6 font-medium uppercase tracking-wide text-sm">You are casting your vote for</p>
        
        <div className="bg-slate-950/50 border border-white/5 rounded-xl p-8 mb-8 mx-auto max-w-md shadow-inner">
          <h3 className="text-3xl font-black text-white mb-2 tracking-wide drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{member.name}</h3>
          <p className="text-blue-400 font-bold mb-4">{member.idNumber}</p>
          
          <div className="mt-4 border-t border-white/10 pt-4 flex flex-col items-center">
            <span className="text-xs uppercase tracking-widest text-slate-500 font-bold block mb-1 text-center">Designated Club</span>
            <p className="text-lg font-bold text-slate-300">{club.name}</p>
          </div>
        </div>

        <div className="bg-red-900/30 text-red-200 border-l-4 border-red-500 p-4 mb-8 text-left text-sm rounded-r-md shadow-[0_0_10px_rgba(239,68,68,0.1)]">
          <strong className="text-red-400">STOP:</strong> Once you click the "Cast Vote" button, your decision is cryptographically sealed and final. You cannot change this vote for this club.
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-4 justify-center">
          <button
             onClick={onBack}
             className="px-6 py-3 border border-white/20 bg-slate-800/50 text-slate-300 font-bold rounded-lg hover:bg-slate-700/80 hover:text-white hover:border-white/40 transition-colors flex items-center justify-center gap-2 focus:ring-4 focus:ring-slate-600/50 w-full sm:w-auto"
          >
            <ArrowLeft className="w-5 h-5" />
            Change Selection
          </button>
          
          <button
             onClick={onConfirm}
             className="px-8 py-3 bg-green-600/90 text-white font-bold border border-green-400/50 rounded-lg hover:bg-green-500 transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(34,197,94,0.4)] focus:ring-4 focus:ring-green-500/50 w-full sm:w-auto text-lg"
          >
            Cast Secure Vote <Send className="w-5 h-5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
