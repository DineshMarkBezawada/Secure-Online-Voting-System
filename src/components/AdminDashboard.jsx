import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, PieChart, AlertTriangle, ShieldAlert, Trophy, LayoutGrid, BarChart2, PlusCircle, Trash2, Vote, CheckCircle, Clock, XCircle, UserCheck, Eye, EyeOff } from 'lucide-react';

// ── Helpers ──────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const BLANK_CANDIDATE = { id: '', name: '', party: '', role: '', bio: '' };
const BLANK_FORM = {
  title: '', description: '',
  startDate: nowLocal(), endDate: nowLocal(),
  type: 'single', status: 'draft',
  candidates: [{ ...BLANK_CANDIDATE, id: uid() }],
};

const STATUS_META = {
  active: { label: 'Active',  icon: <CheckCircle size={11} />, cls: 'text-green-400 bg-green-900/20 border-green-700/40' },
  draft:  { label: 'Draft',   icon: <Clock      size={11} />, cls: 'text-amber-400 bg-amber-900/20 border-amber-700/40' },
  closed: { label: 'Closed',  icon: <XCircle    size={11} />, cls: 'text-red-400   bg-red-900/20   border-red-700/40'   },
};

const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.draft;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${m.cls}`}>
      {m.icon}{m.label}
    </span>
  );
};

const CLUB_COLORS = {
  wildbeats:  '#ef4444',
  trendles:   '#22c55e',
  betalabs:   '#a855f7',
  sportec:    '#f97316',
  mindquest:  '#14b8a6',
  gdsc:       '#3b82f6',
};

const MEMBER_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#ef4444', '#f97316', '#14b8a6'];

const AdminDashboard = ({ clubs, voters, onReset, onCreateClub, onAddMember, onRemoveMember }) => {
  const [selectedClubId, setSelectedClubId] = useState(clubs[0]?.id || '');
  const [activeTab, setActiveTab] = useState('chart'); // 'chart' | 'summary' | 'create' | 'clubs' | 'voters'
  const [showPasswords, setShowPasswords] = useState({});
  const [clubForm, setClubForm] = useState({ name: '', description: '' });
  const [memberForm, setMemberForm] = useState({ name: '', idNumber: '' });
  const [clubMessage, setClubMessage] = useState('');
  const [clubMessageType, setClubMessageType] = useState('success');

  useEffect(() => {
    if (!clubs.length) {
      setSelectedClubId('');
      return;
    }
    const selectedExists = clubs.some(c => c.id === selectedClubId);
    if (!selectedExists) {
      setSelectedClubId(clubs[0].id);
    }
  }, [clubs, selectedClubId]);

  // ── Elections state ────────────────────────────────────────────────
  const [elections, setElections] = useState([]);
  const [form, setForm] = useState({ ...BLANK_FORM, candidates: [{ ...BLANK_CANDIDATE, id: uid() }] });
  const [saved, setSaved] = useState(false);

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const setCandidate = (id, key, val) =>
    setForm(f => ({ ...f, candidates: f.candidates.map(c => c.id === id ? { ...c, [key]: val } : c) }));

  const addCandidate = () =>
    setForm(f => ({ ...f, candidates: [...f.candidates, { ...BLANK_CANDIDATE, id: uid() }] }));

  const removeCandidate = (id) =>
    setForm(f => ({ ...f, candidates: f.candidates.filter(c => c.id !== id) }));

  const handleSaveElection = () => {
    if (!form.title.trim()) return;
    setElections(prev => [...prev, { ...form, id: uid(), createdAt: new Date().toLocaleString() }]);
    setForm({ ...BLANK_FORM, candidates: [{ ...BLANK_CANDIDATE, id: uid() }] });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const deleteElection = (id) => {
    if (window.confirm('Delete this election?')) setElections(prev => prev.filter(e => e.id !== id));
  };

  const cycleStatus = (id) => {
    const next = { draft: 'active', active: 'closed', closed: 'draft' };
    setElections(prev => prev.map(e => e.id === id ? { ...e, status: next[e.status] } : e));
  };

  // ── Stats ──────────────────────────────────────────────────────────
  const votersWhoVoted = voters.filter(v => v.votesCast && Object.keys(v.votesCast).length > 0);
  const totalParticipatingVoters = votersWhoVoted.length;
  const eligibleVoters = voters.filter(v => v.age >= 18).length;
  const turnoutPercentage = eligibleVoters > 0 ? ((totalParticipatingVoters / eligibleVoters) * 100).toFixed(1) : 0;
  const totalVotesCastAll = clubs.reduce((a, c) => a + c.members.reduce((s, m) => s + m.votes, 0), 0);

  const activeClub = clubs.find(c => c.id === selectedClubId) || clubs[0];
  const totalClubVotes = activeClub ? activeClub.members.reduce((sum, m) => sum + m.votes, 0) : 0;

  const chartData = (activeClub?.members || []).map((m, i) => ({
    name: m.name.split(' ')[0], // First name for chart brevity
    fullName: m.name,
    idNumber: m.idNumber,
    votes: m.votes,
    percentage: totalClubVotes > 0 ? ((m.votes / totalClubVotes) * 100).toFixed(1) : 0,
    fill: MEMBER_COLORS[i % MEMBER_COLORS.length],
  })).sort((a, b) => b.votes - a.votes);

  const leadingCandidate = chartData.length > 0 && totalClubVotes > 0 ? chartData[0] : null;

  const showClubMessage = (type, message) => {
    setClubMessageType(type);
    setClubMessage(message);
    setTimeout(() => setClubMessage(''), 3000);
  };

  const handleCreateClubSubmit = () => {
    const result = onCreateClub(clubForm);
    if (!result.success) {
      showClubMessage('error', result.message);
      return;
    }
    setClubForm({ name: '', description: '' });
    showClubMessage('success', 'Club created successfully.');
  };

  const handleAddMemberSubmit = () => {
    if (!activeClub) {
      showClubMessage('error', 'No club selected.');
      return;
    }
    const result = onAddMember(activeClub.id, memberForm);
    if (!result.success) {
      showClubMessage('error', result.message);
      return;
    }
    setMemberForm({ name: '', idNumber: '' });
    showClubMessage('success', 'Member added successfully.');
  };


  // Custom tooltip for the bar chart
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-white/10 rounded-xl p-4 shadow-2xl text-white">
          <p className="font-bold text-base mb-1">{d.fullName}</p>
          <p className="text-slate-400 text-xs mb-2">{d.idNumber}</p>
          <p className="text-2xl font-black" style={{ color: d.fill }}>{d.votes} votes</p>
          <p className="text-slate-400 text-sm">{d.percentage}% of club total</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden w-full max-w-6xl mx-auto flex flex-col text-white" style={{ maxHeight: '92vh' }}>
      {/* ── Header ── */}
      <div className="bg-slate-950/50 p-5 flex justify-between items-center shrink-0 border-b border-white/5">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-blue-400 shrink-0" />
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">Live Operations Dashboard</h2>
            <p className="text-slate-400 text-xs mt-0.5">Real-time Multi-Club Election Analytics</p>
          </div>
        </div>
        <div className="bg-blue-900/30 px-4 py-2 rounded-lg text-sm border border-blue-500/30 flex flex-col items-end shadow-[0_0_10px_rgba(59,130,246,0.2)]">
          <span className="text-blue-300 text-xs uppercase font-bold tracking-wider mb-1">Status</span>
          <span className="text-green-400 font-bold flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            LIVE
          </span>
        </div>
      </div>

      <div className="p-5 overflow-y-auto flex-grow">
        {/* ── Top Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="bg-blue-900/40 border border-blue-500/30 p-3 rounded-full text-blue-400 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Participating</p>
              <h3 className="text-2xl font-black text-white">
                {totalParticipatingVoters}
                <span className="text-sm font-medium text-slate-500 ml-1">/ {eligibleVoters}</span>
              </h3>
            </div>
          </div>

          <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="bg-purple-900/40 border border-purple-500/30 p-3 rounded-full text-purple-400 shrink-0">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Turnout</p>
              <h3 className="text-2xl font-black text-white">{turnoutPercentage}%</h3>
            </div>
          </div>

          <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="bg-amber-900/40 border border-amber-500/30 p-3 rounded-full text-amber-400 shrink-0">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Votes</p>
              <h3 className="text-2xl font-black text-white">{totalVotesCastAll}</h3>
            </div>
          </div>

          <div className="bg-blue-900/20 p-4 rounded-xl border border-blue-500/20 flex items-center gap-3 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
            <div className="bg-blue-900/50 border border-blue-500/30 p-3 rounded-full text-yellow-400 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-blue-400 uppercase tracking-wide">Leading in {activeClub?.name || 'No Club'}</p>
              <h3 className="text-base font-bold text-white leading-tight mt-0.5">
                {leadingCandidate ? leadingCandidate.fullName : '—'}
              </h3>
              {leadingCandidate && (
                <p className="text-xs text-slate-400">{leadingCandidate.votes} votes ({leadingCandidate.percentage}%)</p>
              )}
            </div>
          </div>
        </div>

        {/* ── View Toggle ── */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab('chart')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
              activeTab === 'chart'
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Club Chart
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
              activeTab === 'summary'
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Full Summary
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
              activeTab === 'create'
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Vote className="w-4 h-4" /> Create Election
          </button>
          <button
            onClick={() => setActiveTab('clubs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
              activeTab === 'clubs'
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Manage Clubs
          </button>
          <button
            onClick={() => setActiveTab('voters')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
              activeTab === 'voters'
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.4)]'
                : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4" /> Registered Voters
            {voters.length > 0 && (
              <span className="bg-blue-500 text-white text-xs font-black px-1.5 py-0.5 rounded-full ml-1">{voters.length}</span>
            )}
          </button>
        </div>

        {/* ─────── CHART VIEW ─────── */}
        {activeTab === 'chart' && (
          <>
            {/* Club Selector Tabs */}
            <div className="flex overflow-x-auto gap-2 mb-5 pb-1">
              {clubs.map(club => (
                <button
                  key={club.id}
                  onClick={() => setSelectedClubId(club.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
                    selectedClubId === club.id
                      ? 'text-white border-transparent'
                      : 'bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800 hover:text-slate-200 hover:border-white/20'
                  }`}
                  style={selectedClubId === club.id
                    ? {
                        backgroundColor: (CLUB_COLORS[club.id] || '#3b82f6') + '33',
                        borderColor: (CLUB_COLORS[club.id] || '#3b82f6') + '88',
                        color: CLUB_COLORS[club.id] || '#3b82f6',
                        boxShadow: `0 0 12px ${(CLUB_COLORS[club.id] || '#3b82f6')}44`
                      }
                    : {}
                  }
                >
                  {club.name}
                </button>
              ))}
            </div>

            {/* Charts & Breakdown Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Bar Chart */}
              <div className="lg:col-span-2 bg-slate-950/50 p-5 rounded-xl border border-white/5">
                <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-blue-400" />
                    Live Distribution — {activeClub?.name || 'No Club'}
                  </span>
                  <span className="text-sm font-medium text-slate-400 bg-slate-900 px-3 py-1 rounded border border-white/5">
                    {totalClubVotes} total votes
                  </span>
                </h3>
                <div className="h-64 w-full">
                  {totalClubVotes > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                        <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-500 border-2 border-dashed border-slate-800 rounded-lg">
                      <p>No votes cast for this club yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Breakdown Panel */}
              <div className="bg-slate-950/50 p-5 rounded-xl border border-white/5 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white mb-4">Detailed Breakdown</h3>
                  <div className="space-y-4">
                    {chartData.map((member, i) => (
                      <div key={member.fullName} className="border-b border-white/5 pb-3 last:border-0 last:pb-0">
                        <div className="flex justify-between items-end mb-1">
                          <span className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                            {i === 0 && totalClubVotes > 0 && <Trophy className="w-3 h-3 text-yellow-400" />}
                            {member.fullName}
                          </span>
                          <span className="font-bold text-white text-sm">{member.votes} <span className="text-xs text-slate-500 font-normal">votes</span></span>
                        </div>
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-xs text-slate-500">{member.idNumber}</span>
                          <span className="text-xs font-bold" style={{ color: member.fill }}>{member.percentage}%</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-white/5">
                          <div
                            className="h-1.5 rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${member.percentage}%`, backgroundColor: member.fill, boxShadow: `0 0 8px ${member.fill}` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reset Button */}
                <div className="mt-6 pt-5 border-t border-red-900/30">
                  <button
                    onClick={onReset}
                    className="w-full py-3 bg-red-950/50 text-red-400 font-bold border border-red-900 rounded-lg hover:bg-red-900/80 hover:text-red-200 transition-all flex items-center justify-center gap-2 focus:ring-4 focus:ring-red-900/50"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Flush System Logs
                  </button>
                  <p className="text-xs text-slate-600 text-center mt-2 uppercase tracking-widest font-bold">Classified Protocol</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ─────── SUMMARY TABLE VIEW ─────── */}
        {activeTab === 'summary' && (
          <div className="space-y-5">
            {clubs.map(club => {
              const total = club.members.reduce((s, m) => s + m.votes, 0);
              const sorted = [...club.members].sort((a, b) => b.votes - a.votes);
              const clubColor = CLUB_COLORS[club.id] || '#3b82f6';
              return (
                <div key={club.id} className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/5" style={{ borderLeftColor: clubColor, borderLeftWidth: '4px' }}>
                    <h3 className="font-bold text-base" style={{ color: clubColor }}>{club.name}</h3>
                    <span className="text-xs font-bold text-slate-400 bg-slate-900 px-3 py-1 rounded border border-white/5">
                      {total} vote{total !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-white/5">
                        <th className="text-left px-5 py-2 font-bold">Candidate</th>
                        <th className="text-left px-5 py-2 font-bold">ID Number</th>
                        <th className="text-right px-5 py-2 font-bold">Votes</th>
                        <th className="text-right px-5 py-2 font-bold">Share</th>
                        <th className="px-5 py-2 w-32"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((member, i) => {
                        const pct = total > 0 ? ((member.votes / total) * 100).toFixed(1) : 0;
                        return (
                          <tr key={member.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                            <td className="px-5 py-3 font-semibold text-slate-200 flex items-center gap-2">
                              {i === 0 && total > 0 && <Trophy className="w-3 h-3 text-yellow-400 shrink-0" />}
                              {member.name}
                            </td>
                            <td className="px-5 py-3 text-slate-400 font-mono text-xs">{member.idNumber}</td>
                            <td className="px-5 py-3 text-right font-black text-white">{member.votes}</td>
                            <td className="px-5 py-3 text-right font-bold" style={{ color: clubColor }}>{pct}%</td>
                            <td className="px-5 py-3">
                              <div className="w-full bg-slate-900 rounded-full h-1.5">
                                <div
                                  className="h-1.5 rounded-full transition-all duration-700"
                                  style={{ width: `${pct}%`, backgroundColor: clubColor }}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })}

            {/* Global Reset */}
            <div className="pt-4 border-t border-red-900/30">
              <button
                onClick={onReset}
                className="px-6 py-3 bg-red-950/50 text-red-400 font-bold border border-red-900 rounded-xl hover:bg-red-900/80 hover:text-red-200 transition-all flex items-center gap-2 focus:ring-4 focus:ring-red-900/50"
              >
                <AlertTriangle className="w-4 h-4" />
                Flush All System Logs
              </button>
            </div>
          </div>
        )}

        {/* ─────── CREATE ELECTION TAB ─────── */}
        {activeTab === 'create' && (
          <div className="space-y-6">

            {/* Success toast */}
            {saved && (
              <div className="flex items-center gap-2 bg-green-900/30 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm font-semibold">
                <CheckCircle size={16} /> Election saved successfully!
              </div>
            )}

            {/* ── Form Card ── */}
            <div className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">
                <Vote size={16} className="text-blue-400" />
                <h3 className="font-bold text-white text-sm">New Election Details</h3>
              </div>
              <div className="p-5 space-y-4">

                {/* Title */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Election Title *</label>
                    <input
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      placeholder="e.g. Student Council Elections 2026"
                      value={form.title}
                      onChange={e => setField('title', e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                    <input
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Brief description…"
                      value={form.description}
                      onChange={e => setField('description', e.target.value)}
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Start Date &amp; Time</label>
                    <input type="datetime-local"
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      value={form.startDate}
                      onChange={e => setField('startDate', e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">End Date &amp; Time</label>
                    <input type="datetime-local"
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      value={form.endDate}
                      onChange={e => setField('endDate', e.target.value)}
                    />
                  </div>
                </div>

                {/* Type + Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Election Type</label>
                    <select
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      value={form.type}
                      onChange={e => setField('type', e.target.value)}
                    >
                      <option value="single">Single Choice</option>
                      <option value="multiple">Multiple Choice</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</label>
                    <select
                      className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      value={form.status}
                      onChange={e => setField('status', e.target.value)}
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                {/* ── Candidates ── */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candidates</label>
                    <button
                      onClick={addCandidate}
                      className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 bg-blue-900/20 hover:bg-blue-900/40 border border-blue-500/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <PlusCircle size={13} /> Add Candidate
                    </button>
                  </div>
                  <div className="space-y-3">
                    {form.candidates.map((c, i) => (
                      <div key={c.id} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Candidate #{i + 1}</span>
                          {form.candidates.length > 1 && (
                            <button onClick={() => removeCandidate(c.id)} className="text-red-500 hover:text-red-400 transition-colors">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                            placeholder="Full Name *"
                            value={c.name}
                            onChange={e => setCandidate(c.id, 'name', e.target.value)}
                          />
                          <input
                            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                            placeholder="Party / Group"
                            value={c.party}
                            onChange={e => setCandidate(c.id, 'party', e.target.value)}
                          />
                          <input
                            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                            placeholder="Position / Role"
                            value={c.role}
                            onChange={e => setCandidate(c.id, 'role', e.target.value)}
                          />
                        </div>
                        <textarea
                          className="mt-3 w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50 resize-none"
                          rows={2}
                          placeholder="Bio / Manifesto (optional)"
                          value={c.bio}
                          onChange={e => setCandidate(c.id, 'bio', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save button */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSaveElection}
                    disabled={!form.title.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors shadow-[0_0_12px_rgba(37,99,235,0.35)] text-sm"
                  >
                    <PlusCircle size={15} /> Save Election
                  </button>
                </div>
              </div>
            </div>

            {/* ── Elections List ── */}
            {elections.length > 0 && (
              <div className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm">Created Elections</h3>
                  <span className="text-xs text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-white/5">{elections.length} total</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-white/5">
                        <th className="text-left px-5 py-2.5 font-bold">Title</th>
                        <th className="text-left px-5 py-2.5 font-bold">Type</th>
                        <th className="text-left px-5 py-2.5 font-bold">Start</th>
                        <th className="text-left px-5 py-2.5 font-bold">End</th>
                        <th className="text-left px-5 py-2.5 font-bold">Candidates</th>
                        <th className="text-left px-5 py-2.5 font-bold">Status</th>
                        <th className="px-5 py-2.5"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {elections.map(el => (
                        <tr key={el.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="px-5 py-3">
                            <div className="font-semibold text-slate-200">{el.title}</div>
                            {el.description && <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">{el.description}</div>}
                          </td>
                          <td className="px-5 py-3">
                            <span className="text-xs font-semibold text-blue-300 bg-blue-900/20 border border-blue-700/30 px-2 py-0.5 rounded-full">
                              {el.type === 'single' ? 'Single' : 'Multiple'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-400 text-xs">{el.startDate.replace('T', ' ')}</td>
                          <td className="px-5 py-3 text-slate-400 text-xs">{el.endDate.replace('T', ' ')}</td>
                          <td className="px-5 py-3 text-slate-300 text-center font-bold">{el.candidates.filter(c => c.name.trim()).length}</td>
                          <td className="px-5 py-3">
                            <button onClick={() => cycleStatus(el.id)} title="Click to cycle status">
                              <StatusBadge status={el.status} />
                            </button>
                          </td>
                          <td className="px-5 py-3">
                            <button onClick={() => deleteElection(el.id)} className="text-red-500 hover:text-red-400 transition-colors">
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {elections.length === 0 && (
              <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-xl text-slate-600 text-sm">
                No elections created yet. Fill in the form above and click <span className="text-blue-400 font-bold">Save Election</span>.
              </div>
            )}
          </div>
        )}

        {/* ─────── CLUB MANAGEMENT TAB ─────── */}
        {activeTab === 'clubs' && (
          <div className="space-y-6">
            {clubMessage && (
              <div className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
                clubMessageType === 'error'
                  ? 'bg-red-900/30 border-red-500/30 text-red-300'
                  : 'bg-green-900/30 border-green-500/30 text-green-300'
              }`}>
                {clubMessage}
              </div>
            )}

            <div className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5">
                <h3 className="font-bold text-white text-sm">Create Club</h3>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600"
                  placeholder="Club name"
                  value={clubForm.name}
                  onChange={(e) => setClubForm(f => ({ ...f, name: e.target.value }))}
                />
                <input
                  className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600"
                  placeholder="Description (optional)"
                  value={clubForm.description}
                  onChange={(e) => setClubForm(f => ({ ...f, description: e.target.value }))}
                />
                <button
                  onClick={handleCreateClubSubmit}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg px-4 py-2 text-sm"
                >
                  Create Club
                </button>
              </div>
            </div>

            <div className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between gap-3">
                <h3 className="font-bold text-white text-sm">Add Member to Club</h3>
                <select
                  className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                  value={activeClub?.id || ''}
                  onChange={(e) => setSelectedClubId(e.target.value)}
                >
                  {clubs.map(club => (
                    <option key={club.id} value={club.id}>{club.name}</option>
                  ))}
                </select>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600"
                  placeholder="Member full name"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm(f => ({ ...f, name: e.target.value }))}
                />
                <input
                  className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-600"
                  placeholder="ID number"
                  value={memberForm.idNumber}
                  onChange={(e) => setMemberForm(f => ({ ...f, idNumber: e.target.value }))}
                />
                <button
                  onClick={handleAddMemberSubmit}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg px-4 py-2 text-sm"
                >
                  Add Member
                </button>
              </div>
            </div>

            <div className="bg-slate-950/50 rounded-xl border border-white/5 overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5">
                <h3 className="font-bold text-white text-sm">
                  Members in {activeClub?.name || 'Selected Club'}
                </h3>
              </div>
              <div className="p-5">
                {!activeClub?.members?.length ? (
                  <p className="text-slate-500 text-sm">No members in this club yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activeClub.members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2">
                        <div>
                          <p className="text-white text-sm font-semibold">{member.name}</p>
                          <p className="text-slate-400 text-xs">{member.idNumber}</p>
                        </div>
                        <button
                          onClick={() => onRemoveMember(activeClub.id, member.id)}
                          className="text-red-400 hover:text-red-300 text-xs font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─────── REGISTERED VOTERS TAB ─────── */}
        {activeTab === 'voters' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-bold text-base">All Registered Voters</h3>
                <p className="text-slate-500 text-xs mt-0.5">{voters.length} voter{voters.length !== 1 ? 's' : ''} registered</p>
              </div>
            </div>

            {voters.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-xl text-slate-600">
                <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No voters registered yet.</p>
                <p className="text-xs mt-1">Voters must register from the login page.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {voters.map((voter, idx) => (
                  <div key={voter.id} className="bg-slate-950/60 border border-white/5 rounded-xl overflow-hidden">
                    {/* Voter header */}
                    <div className="flex items-center justify-between px-5 py-3 bg-slate-900/40 border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-900/60 border border-blue-500/30 flex items-center justify-center text-blue-400 font-black text-sm">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{voter.fullName || voter.id}</p>
                          <p className="text-slate-500 text-xs">{voter.email || voter.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {Object.keys(voter.votesCast || {}).length > 0 ? (
                          <span className="text-xs font-bold text-green-400 bg-green-900/30 border border-green-500/30 px-2 py-0.5 rounded-full">✓ Voted</span>
                        ) : (
                          <span className="text-xs font-bold text-amber-400 bg-amber-900/30 border border-amber-500/30 px-2 py-0.5 rounded-full">Pending</span>
                        )}
                      </div>
                    </div>

                    {/* Voter details grid */}
                    <div className="p-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Age</p>
                        <p className="text-white font-semibold">{voter.age || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Aadhaar</p>
                        <p className="text-blue-300 font-mono font-semibold">{voter.aadhaar ? voter.aadhaar.replace(/-/g, ' ') : '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Phone 1</p>
                        <p className="text-white font-semibold">{voter.phone1 || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Phone 2</p>
                        <p className="text-white font-semibold">{voter.phone2 || '—'}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Address</p>
                        <p className="text-white font-semibold">{voter.address1 || '—'}</p>
                        {voter.address2 && <p className="text-slate-400 text-xs mt-0.5">{voter.address2}</p>}
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Father's Name</p>
                        <p className="text-white font-semibold">{voter.fatherName || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Mother's Name</p>
                        <p className="text-white font-semibold">{voter.motherName || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Marital Status</p>
                        <p className="text-white font-semibold">{voter.maritalStatus || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Registered On</p>
                        <p className="text-white font-semibold text-xs">{voter.registeredAt || '—'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-bold mb-0.5">Password</p>
                        <div className="flex items-center gap-2">
                          <p className="text-white font-mono font-semibold text-xs">
                            {showPasswords[voter.id] ? voter.pin : '••••••••'}
                          </p>
                          <button
                            onClick={() => setShowPasswords(p => ({ ...p, [voter.id]: !p[voter.id] }))}
                            className="text-slate-500 hover:text-slate-300 transition-colors"
                          >
                            {showPasswords[voter.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
