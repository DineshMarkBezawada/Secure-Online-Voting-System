import React, { useState } from 'react';
import { CheckCircle2, Info, ArrowLeft } from 'lucide-react';

const Ballot = ({ club, onSubmit, onBack }) => {
  const [selectedId, setSelectedId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedId) {
      onSubmit(selectedId);
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-3xl mx-auto text-white">
      <div className="bg-slate-950/50 p-6 border-b border-white/5 flex justify-between items-center relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-start">
          <button onClick={onBack} className="text-slate-400 hover:text-white mb-4 flex items-center gap-1 text-sm font-bold uppercase transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Constituencies
          </button>
          <h2 className="text-2xl font-bold tracking-tight uppercase text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">{club.name} Election</h2>
          <p className="text-slate-300 text-sm mt-1 font-medium tracking-wide">Select one candidate to represent this constituency.</p>
        </div>
        <div className="hidden sm:block text-right text-xs text-blue-500 opacity-70 border-l border-white/10 pl-4 relative z-10">
          <p>Constituency ID: {club.id.toUpperCase()}</p>
          <p>Encrypted Session</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8">
        <div className="space-y-4 mb-8">
          {club.members.map((member) => (
            <label 
              key={member.id}
              className={`block relative rounded-xl border transition-all cursor-pointer p-4 sm:p-5 ${selectedId === member.id ? 'bg-blue-900/30 border-blue-500/50 ring-1 ring-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'bg-slate-950/50 border-white/5 hover:bg-slate-800/80 hover:border-white/20 shadow-inner'}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 pt-1">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${selectedId === member.id ? 'border-blue-400 bg-blue-500' : 'border-slate-500 bg-slate-800'}`}>
                    {selectedId === member.id && <div className="w-2.5 h-2.5 rounded-full bg-white"></div>}
                  </div>
                  <input
                    type="radio"
                    name="member"
                    value={member.id}
                    checked={selectedId === member.id}
                    onChange={() => setSelectedId(member.id)}
                    className="sr-only"
                    required
                  />
                </div>
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-white mb-2 tracking-wide flex justify-between">
                    {member.name}
                  </h3>
                  <p className="text-sm font-bold uppercase tracking-widest text-slate-400">
                    Party: <span className="text-blue-300 normal-case">{member.idNumber}</span>
                  </p>
                </div>
              </div>
              
              {selectedId === member.id && (
                <div className="absolute top-4 right-4 text-blue-400 hidden sm:block">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              )}
            </label>
          ))}
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-between border-t border-white/10 pt-6 gap-4 sm:gap-0">
          <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
            <Info className="w-4 h-4 text-blue-400" />
            <span>Review carefully before confirming selection.</span>
          </div>
          <button
            type="submit"
            disabled={!selectedId}
            className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold text-lg transition-all shadow-[0_0_10px_rgba(0,0,0,0.5)] ${selectedId ? 'bg-blue-600 hover:bg-blue-500 text-white focus:ring-4 focus:ring-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,0.4)] border border-blue-400/50' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'}`}
          >
            Review Selection
          </button>
        </div>
      </form>
    </div>
  );
};

export default Ballot;
