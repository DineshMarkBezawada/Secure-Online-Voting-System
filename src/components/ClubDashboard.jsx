import React from 'react';
import { CheckCircle2, ChevronRight, LandmarkIcon, MapPin, Building2, Vote, Globe, Gavel } from 'lucide-react';

// Unique identity per constituency
const CLUB_THEMES = {
  "lok-sabha-north": {
    icon: LandmarkIcon,
    color: 'text-orange-400',
    iconBg: 'bg-orange-900/40 border-orange-500/30',
    badge: 'bg-orange-900/40 border-orange-400/30 text-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.3)]',
    glowClass: 'club-glow-sportec',
    accent: 'from-orange-500/10 to-transparent',
    dot: 'bg-orange-400',
  },
  "lok-sabha-south": {
    icon: Globe,
    color: 'text-blue-400',
    iconBg: 'bg-blue-900/40 border-blue-500/30',
    badge: 'bg-blue-900/40 border-blue-400/30 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.3)]',
    glowClass: 'club-glow-gdsc',
    accent: 'from-blue-500/10 to-transparent',
    dot: 'bg-blue-400',
  },
  "vidhan-sabha-bangalore": {
    icon: Building2,
    color: 'text-green-400',
    iconBg: 'bg-green-900/40 border-green-500/30',
    badge: 'bg-green-900/40 border-green-400/30 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.3)]',
    glowClass: 'club-glow-trendles',
    accent: 'from-green-500/10 to-transparent',
    dot: 'bg-green-400',
  },
  "vidhan-sabha-chennai": {
    icon: MapPin,
    color: 'text-red-400',
    iconBg: 'bg-red-900/40 border-red-500/30',
    badge: 'bg-red-900/40 border-red-400/30 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]',
    glowClass: 'club-glow-wildbeats',
    accent: 'from-red-500/10 to-transparent',
    dot: 'bg-red-400',
  },
  "municipal-hyderabad": {
    icon: Vote,
    color: 'text-teal-400',
    iconBg: 'bg-teal-900/40 border-teal-500/30',
    badge: 'bg-teal-900/40 border-teal-400/30 text-teal-400 shadow-[0_0_10px_rgba(20,184,166,0.3)]',
    glowClass: 'club-glow-mindquest',
    accent: 'from-teal-500/10 to-transparent',
    dot: 'bg-teal-400',
  },
  "rajya-sabha-gujarat": {
    icon: Gavel,
    color: 'text-purple-400',
    iconBg: 'bg-purple-900/40 border-purple-500/30',
    badge: 'bg-purple-900/40 border-purple-400/30 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.3)]',
    glowClass: 'club-glow-betalabs',
    accent: 'from-purple-500/10 to-transparent',
    dot: 'bg-purple-400',
  },
};

const DEFAULT_THEME = {
  icon: Vote,
  color: 'text-blue-400',
  iconBg: 'bg-blue-900/40 border-blue-500/30',
  badge: 'bg-blue-900/40 border-blue-400/30 text-blue-400',
  glowClass: 'club-glow-gdsc',
  accent: 'from-blue-500/10 to-transparent',
  dot: 'bg-blue-400',
};

const ClubDashboard = ({ clubs, currentUser, onSelectClub }) => {
  const votedCount = Object.keys(currentUser.votesCast || {}).length;
  const allVoted = votedCount === clubs.length;

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full mx-auto text-white">
      {/* Header */}
      <div className="bg-slate-950/50 p-6 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight uppercase text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
              General Election – Constituency Ballot
            </h2>
            <p className="text-slate-300 text-sm mt-1 font-medium tracking-wide">
              Select a constituency below to cast your vote. You may vote exactly once per constituency.
            </p>
          </div>
          {/* Progress indicator */}
          <div className="flex items-center gap-3 bg-slate-900/60 border border-white/10 rounded-xl px-4 py-3 shrink-0">
            <div className="flex gap-1">
              {clubs.map((club) => {
                const voted = currentUser.votesCast?.[club.id];
                const theme = CLUB_THEMES[club.id] || DEFAULT_THEME;
                return (
                  <span
                    key={club.id}
                    title={club.name}
                    className={`w-2 h-2 rounded-full transition-all duration-500 ${voted ? theme.dot : 'bg-slate-700'}`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">
              {votedCount}/{clubs.length} Voted
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {clubs.map((club) => {
            const hasVoted = currentUser.votesCast && currentUser.votesCast[club.id];
            const theme = CLUB_THEMES[club.id] || DEFAULT_THEME;
            const Icon = theme.icon;

            return (
              <button
                key={club.id}
                onClick={() => !hasVoted && onSelectClub(club.id)}
                disabled={!!hasVoted}
                className={`relative overflow-hidden text-left rounded-xl p-6 transition-all border group
                  ${hasVoted
                    ? 'bg-green-900/10 border-green-500/20 cursor-not-allowed opacity-80'
                    : `bg-slate-950/60 hover:bg-slate-900/80 border-white/5 ${theme.glowClass} cursor-pointer`
                  }`}
              >
                {!hasVoted && (
                  <div className={`absolute inset-0 bg-gradient-to-br ${theme.accent} pointer-events-none`} />
                )}

                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className={`p-3 rounded-full shadow-inner border transition-colors ${
                    hasVoted ? 'bg-green-900/40 text-green-400 border-green-500/30' : `${theme.iconBg} ${theme.color}`
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {hasVoted ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-green-400 uppercase tracking-wider bg-green-900/40 px-2 py-1 rounded border border-green-400/30 shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                      <CheckCircle2 className="w-3 h-3" /> Voted
                    </span>
                  ) : (
                    <ChevronRight className={`w-5 h-5 text-slate-600 transition-all group-hover:translate-x-1 group-hover:${theme.color}`} />
                  )}
                </div>

                <div className="relative z-10">
                  <h3 className="text-lg font-bold text-white mb-1 tracking-wide">{club.name}</h3>
                  <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${theme.color}`}>
                    {club.description || 'Constituency Election'}
                  </p>
                  <p className={`text-sm font-medium ${hasVoted ? 'text-green-400/70' : 'text-slate-400'}`}>
                    {hasVoted ? '✓ Vote securely sealed' : `${club.members.length} candidate${club.members.length > 1 ? 's' : ''} — click to vote`}
                  </p>
                </div>

                {hasVoted && (
                  <div className="absolute inset-0 bg-green-950/20 backdrop-blur-[1px] rounded-xl" />
                )}
              </button>
            );
          })}
        </div>

        {/* All Voted Banner */}
        {allVoted && (
          <div className="mt-8 p-6 bg-green-900/20 border border-green-500/30 rounded-xl text-center shadow-[0_0_30px_rgba(34,197,94,0.1)] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <h3 className="text-green-400 font-bold text-xl mb-2 uppercase tracking-widest drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]">
              All Votes Cast
            </h3>
            <p className="text-slate-300 text-sm font-medium max-w-md mx-auto leading-relaxed">
              You have successfully voted across all {clubs.length} constituencies.
              Thank you for exercising your democratic right! You may now securely log out.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClubDashboard;
