import React, { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import ClubDashboard from './components/ClubDashboard';
import Ballot from './components/Ballot';
import Confirmation from './components/Confirmation';
import AdminDashboard from './components/AdminDashboard';
import Verification from './components/Verification';
import Receipt from './components/Receipt';
import { generateReceiptCode } from './utils/security';
import ConstellationBackground from './components/ConstellationBackground';

// ── Election Data (start empty – create via Admin Dashboard) ────────────────
const initialClubs = [];

// ── Voters start empty – voters self-register ────────────────────────────────
const initialVoters = [];

const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [flash, setFlash] = useState(false);
  const [clubs, setClubs] = useState(initialClubs);
  const [voters, setVoters] = useState(initialVoters);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login'); // login | register | verification | club_dashboard | ballot | confirmation | receipt | admin
  const [selectedClubId, setSelectedClubId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [lastReceiptCode, setLastReceiptCode] = useState('');

  // ── Session Logout ─────────────────────────────────────────────────
  const logout = useCallback(() => {
    setCurrentUser(null);
    setCurrentView('login');
    setSelectedClubId(null);
    setSelectedMemberId(null);
    setLastReceiptCode('');
  }, []);

  // ── Arc Reactor Intro ──────────────────────────────────────────────
  useEffect(() => {
    if (showIntro) {
      const timer1 = setTimeout(() => setFlash(true), 3000);
      const timer2 = setTimeout(() => setShowIntro(false), 3500);
      return () => { clearTimeout(timer1); clearTimeout(timer2); };
    }
  }, [showIntro]);

  // ── Inactivity Timeout ─────────────────────────────────────────────
  useEffect(() => {
    if (!currentUser) return;
    let timeout = setTimeout(() => {
      alert('Session expired due to inactivity. Please log in again.');
      logout();
    }, 15 * 60 * 1000);
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        alert('Session expired due to inactivity. Please log in again.');
        logout();
      }, 15 * 60 * 1000);
    };
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      clearTimeout(timeout);
    };
  }, [currentUser, logout]);

  // ── Auth Handlers ──────────────────────────────────────────────────
  const handleRegister = (voterData) => {
    const exists = voters.find(v => v.id === voterData.id);
    if (exists) return { success: false, message: 'This email is already registered. Please log in.' };
    setVoters(prev => [...prev, voterData]);
    return { success: true };
  };

  const handleVoterLogin = (email, pin) => {
    const voter = voters.find(v => v.id === email && v.pin === pin);
    if (voter) {
      setCurrentUser(voter);
      setCurrentView('verification');
      return { success: true };
    }
    return { success: false, message: 'Invalid Voter Email or Password. Please register first.' };
  };

  const handleAdminLogin = (password) => {
    if (password === 'admin123') {
      setCurrentUser({ id: 'admin', role: 'admin' });
      setCurrentView('admin');
      return { success: true };
    }
    return { success: false, message: 'Invalid admin password.' };
  };

  const handleVerificationComplete = () => setCurrentView('club_dashboard');

  // ── Voting Flow ────────────────────────────────────────────────────
  const handleClubSelect = (clubId) => {
    setSelectedClubId(clubId);
    setCurrentView('ballot');
  };

  const handleBallotSubmit = (memberId) => {
    setSelectedMemberId(memberId);
    setCurrentView('confirmation');
  };

  const confirmVote = () => {
    const receiptCode = generateReceiptCode();
    setLastReceiptCode(receiptCode);
    setClubs(prevClubs =>
      prevClubs.map(club => {
        if (club.id === selectedClubId) {
          return {
            ...club,
            members: club.members.map(member =>
              member.id === selectedMemberId
                ? { ...member, votes: member.votes + 1 }
                : member
            )
          };
        }
        return club;
      })
    );
    setVoters(prev => prev.map(v => {
      if (v.id === currentUser.id) {
        return { ...v, votesCast: { ...v.votesCast, [selectedClubId]: selectedMemberId } };
      }
      return v;
    }));
    setCurrentUser(prev => ({
      ...prev,
      votesCast: { ...prev.votesCast, [selectedClubId]: selectedMemberId }
    }));
    setSelectedClubId(null);
    setSelectedMemberId(null);
    setCurrentView('receipt');
  };

  const cancelVote = () => {
    setSelectedMemberId(null);
    setCurrentView('ballot');
  };

  const handleReceiptDone = () => {
    setLastReceiptCode('');
    setCurrentView('club_dashboard');
  };

  // ── Admin ──────────────────────────────────────────────────────────
  const adminSystemReset = () => {
    if (window.confirm('WARNING: This will permanently erase all election data. Continue?')) {
      setClubs(initialClubs);
      setVoters(initialVoters);
      alert('System logs flushed. All vote data has been reset.');
    }
  };

  const handleCreateClub = ({ name, description }) => {
    const cleanName = name.trim();
    if (!cleanName) return { success: false, message: 'Constituency name is required.' };
    const exists = clubs.some(c => c.name.toLowerCase() === cleanName.toLowerCase());
    if (exists) return { success: false, message: 'A constituency with this name already exists.' };
    const baseId = slugify(cleanName) || 'constituency';
    let clubId = baseId;
    let counter = 1;
    while (clubs.some(c => c.id === clubId)) { counter += 1; clubId = `${baseId}-${counter}`; }
    setClubs(prev => [...prev, { id: clubId, name: cleanName, description: description?.trim() || '', members: [] }]);
    return { success: true };
  };

  const handleAddClubMember = (clubId, { name, idNumber }) => {
    const cleanName = name.trim();
    const cleanRoll = idNumber.trim();
    if (!cleanName || !cleanRoll) return { success: false, message: 'Candidate name and ID number are required.' };
    const club = clubs.find(c => c.id === clubId);
    if (!club) return { success: false, message: 'Constituency not found.' };
    setClubs(prev =>
      prev.map(c => {
        if (c.id !== clubId) return c;
        return {
          ...c,
          members: [...c.members, {
            id: `${clubId}_m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            idNumber: cleanRoll,
            votes: 0,
          }],
        };
      })
    );
    return { success: true };
  };

  const handleRemoveClubMember = (clubId, memberId) => {
    setClubs(prev =>
      prev.map(c => {
        if (c.id !== clubId) return c;
        return { ...c, members: c.members.filter(m => m.id !== memberId) };
      })
    );
  };

  const activeClub = clubs.find(c => c.id === selectedClubId);
  const activeMember = activeClub?.members.find(m => m.id === selectedMemberId);

  return (
    <>
      {/* Arc Reactor Intro Screen */}
      {showIntro && (
        <div
          className={`arc-reactor-container ${flash ? 'fade-out' : ''} flex-col cursor-pointer`}
          onClick={() => { setFlash(true); setTimeout(() => setShowIntro(false), 500); }}
        >
          <div className="arc-reactor mb-8">
            <div className="arc-ring arc-ring-1"></div>
            <div className="arc-ring arc-ring-2"></div>
            <div className="arc-ring arc-ring-3"></div>
            <div className="arc-core">
              <span className="arc-text" style={{ fontSize: '1rem', letterSpacing: '2px' }}>Welcome</span>
            </div>
          </div>
          <div className="text-blue-400 font-bold uppercase tracking-[0.3em] text-sm animate-pulse mt-4">
            Tap anywhere to start
          </div>
        </div>
      )}

      {flash && <div className="flash-overlay"></div>}

      <ConstellationBackground />

      <div className="min-h-screen flex flex-col font-sans relative z-10 text-white">
        {/* ── Header ── */}
        <header className="bg-slate-900/60 backdrop-blur-md text-white py-4 px-6 shadow-md flex justify-between items-center border-b border-white/10 sticky top-0 z-20">
          <div className="flex items-center space-x-4">
            <div className="animate-zoom-bounce bg-slate-800 p-2 rounded-full relative">
              <div className="absolute inset-0 rounded-full animate-pulse-heartbeat bg-blue-500/20 blur-sm"></div>
              <svg className="h-8 w-8 text-blue-400 relative z-10" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zm0 14.5L2.3 11l1.7-.8 8 4 8-4 1.7.8-9.7 5.5z"/>
                <path d="M12 22l-10-5.5 1.7-.8 8.3 4.5 8.3-4.5 1.7.8L12 22z"/>
              </svg>
            </div>
            <div className="flex flex-col animate-slide-in-left">
              <h1 className="text-xl md:text-2xl font-black tracking-tight animate-gold-glow uppercase">
                <span className="typewriter-text text-white">Secure Online Voting System</span>
              </h1>
              <span className="text-[10px] md:text-xs uppercase font-bold tracking-widest shimmer-text text-left">
                Official General Election Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser?.role === 'voter' && (
              <div className="hidden sm:flex items-center gap-2 text-xs bg-slate-800/80 border border-white/10 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span className="text-slate-300 font-medium">Session Active</span>
              </div>
            )}
            {currentUser?.role === 'admin' && (
              <div className="hidden sm:flex items-center gap-2 text-xs bg-blue-900/40 border border-blue-500/30 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                <span className="text-blue-300 font-bold uppercase tracking-wide">Admin Mode</span>
              </div>
            )}
            {currentUser && (
              <button
                onClick={logout}
                className="text-sm bg-blue-600/80 backdrop-blur-md hover:bg-blue-500 border border-blue-400/50 px-4 py-2 rounded-lg transition-colors shadow-[0_0_10px_rgba(37,99,235,0.4)]"
              >
                Secure Logout
              </button>
            )}
          </div>
        </header>

        {/* ── Main Content ── */}
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-5xl">
            {currentView === 'login' && (
              <Login
                onVoterLogin={handleVoterLogin}
                onAdminLogin={handleAdminLogin}
                onGoToRegister={() => setCurrentView('register')}
              />
            )}
            {currentView === 'register' && (
              <Register
                onRegister={handleRegister}
                onBack={() => setCurrentView('login')}
              />
            )}
            {currentView === 'verification' && currentUser?.role === 'voter' && (
              <Verification onComplete={handleVerificationComplete} />
            )}
            {currentView === 'club_dashboard' && currentUser?.role === 'voter' && (
              <ClubDashboard clubs={clubs} currentUser={currentUser} onSelectClub={handleClubSelect} />
            )}
            {currentView === 'ballot' && currentUser?.role === 'voter' && activeClub && (
              <Ballot club={activeClub} currentUser={currentUser} onSubmit={handleBallotSubmit} onBack={() => setCurrentView('club_dashboard')} />
            )}
            {currentView === 'confirmation' && currentUser?.role === 'voter' && activeMember && (
              <Confirmation club={activeClub} member={activeMember} onConfirm={confirmVote} onBack={cancelVote} />
            )}
            {currentView === 'receipt' && currentUser?.role === 'voter' && (
              <Receipt receiptCode={lastReceiptCode} onFinish={handleReceiptDone} />
            )}
            {currentView === 'admin' && currentUser?.role === 'admin' && (
              <AdminDashboard
                clubs={clubs}
                voters={voters}
                onReset={adminSystemReset}
                onCreateClub={handleCreateClub}
                onAddMember={handleAddClubMember}
                onRemoveMember={handleRemoveClubMember}
              />
            )}
          </div>
        </main>

        {/* ── Footer ── */}
        <footer className="bg-slate-900/60 backdrop-blur-md border-t border-white/10 text-slate-300 text-center py-4 text-xs">
          <p>&copy; {new Date().getFullYear()} Secure Online Voting System — Official General Election Portal. All rights reserved.</p>
          <p className="text-slate-500 mt-0.5">Your session is encrypted and monitored for security.</p>
        </footer>
      </div>
    </>
  );
}

export default App;
