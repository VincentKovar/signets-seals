/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, LogOut, UserCheck, X, Compass, Lock, Sparkles, Users } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameSessionProvider, useGameSession } from './context/GameSessionContext';
import { VaultAtlas } from './components/VaultAtlas';
import { CardArena } from './components/CardArena';
import { CoopPuzzles } from './components/CoopPuzzles';
import { TradeBazaar } from './components/TradeBazaar';
import { GuildsHub } from './components/GuildsHub';
import { SocialDrawer } from './components/SocialDrawer';
import { InstructionsGuide } from './components/InstructionsGuide';
import { SecurityGuide } from './components/SecurityGuide';
import { StoreMockup } from './components/StoreMockup';
import { ArchitectureGuide } from './components/ArchitectureGuide';
import { HouseSymbol } from './components/HouseSymbol';
import { HouseDiscoveryQuiz, type HouseQuizMode } from './components/HouseDiscoveryQuiz';
import { FirestoreSetupModal } from './components/FirestoreSetupModal';
import { LiveActionTbd } from './components/LiveActionTbd';
import { HOUSE_META } from './data/inkboundCatalog';
import { HOUSE_QUIZ_PROFILES, SYMBOL_ECHO_COPY } from './data/houseQuizData';
import type { HouseId } from './types/game';

type NavSection = 'atlas' | 'arena' | 'puzzles' | 'trade' | 'guilds' | 'security' | 'store' | 'architecture' | 'guide' | 'tbd';
type ViewMode = 'producer' | 'player';

const PRODUCER_ONLY_SECTIONS: ReadonlySet<NavSection> = new Set(['security', 'architecture', 'tbd']);

const ViewModeSwitch: React.FC<{
  value: ViewMode;
  onChange: (next: ViewMode) => void;
  compact?: boolean;
}> = ({ value, onChange, compact = false }) => {
  const isProducer = value === 'producer';
  return (
    <div
      role="radiogroup"
      aria-label="View mode"
      className={`relative inline-grid grid-cols-2 items-center rounded-full bg-emerald-50 border border-emerald-900/15 p-0.5 shrink-0 ${
        compact ? 'text-[11px]' : 'text-[11px]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-xs border border-emerald-900/10 transition-transform duration-150 ease-out motion-reduce:transition-none ${
          isProducer ? 'translate-x-full' : 'translate-x-0'
        }`}
      />
      <button
        type="button"
        role="radio"
        aria-checked={!isProducer}
        onClick={() => onChange('player')}
        className={`relative z-10 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
          !isProducer ? 'text-emerald-950' : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        Player
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isProducer}
        onClick={() => onChange('producer')}
        className={`relative z-10 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
          isProducer ? 'text-emerald-950' : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        Producer
      </button>
    </div>
  );
};

const InkboundShell: React.FC = () => {
  const {
    authReady,
    firebaseConfigured,
    user,
    profile,
    privateAccount,
    guestQuizResult,
    saveGuestQuizDraft,
    completeHouseQuiz,
    switchHouseOnce,
    signInWithGoogle,
    signOutUser,
    updateHouseAndName,
    toastMessage,
    clearToast,
    setActiveLocation,
    presence,
  } = useGameSession();

  const [section, setSection] = useState<NavSection>('atlas');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window === 'undefined') return 'producer';
    const param = new URLSearchParams(window.location.search).get('view');
    return param?.toLowerCase() === 'player' ? 'player' : 'producer';
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editHouse, setEditHouse] = useState<HouseId>('solis');
  const [confirmingSwitch, setConfirmingSwitch] = useState(false);
  const [switchingHouse, setSwitchingHouse] = useState(false);

  const [signInMenuOpen, setSignInMenuOpen] = useState(false);
  const signInMenuRef = useRef<HTMLDivElement | null>(null);

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizMode, setQuizMode] = useState<HouseQuizMode>('guest');
  const [activationSkipped, setActivationSkipped] = useState(false);
  const [firestoreSetupOpen, setFirestoreSetupOpen] = useState(false);

  const openQuiz = (nextMode: HouseQuizMode) => {
    setSignInMenuOpen(false);
    setQuizMode(nextMode);
    setQuizOpen(true);
  };

  // Close Sign-In popover on outside click or Escape
  useEffect(() => {
    if (!signInMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (signInMenuRef.current && !signInMenuRef.current.contains(e.target as Node)) {
        setSignInMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSignInMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [signInMenuOpen]);

  // Reset activationSkipped when signing out so new accounts get activation
  useEffect(() => {
    if (!user) {
      setActivationSkipped(false);
    } else {
      setSignInMenuOpen(false);
    }
  }, [user]);

  // Auto-open activation quiz / guest draft save confirmation on first sign-in
  useEffect(() => {
    if (
      authReady &&
      user &&
      profile &&
      privateAccount &&
      !privateAccount.houseQuiz?.completed &&
      !activationSkipped &&
      !quizOpen
    ) {
      setQuizMode('activation');
      setQuizOpen(true);
    }
  }, [authReady, user, profile, privateAccount, activationSkipped, quizOpen]);

  const handleViewModeChange = (next: ViewMode) => {
    setViewMode(next);
    if (next === 'player' && PRODUCER_ONLY_SECTIONS.has(section)) {
      setSection('atlas');
    }
  };

  useEffect(() => {
    const labels: Record<NavSection, string> = {
      atlas: 'Vault Atlas',
      arena: 'Card Arena',
      puzzles: 'Seal Chambers',
      trade: 'Trade Bazaar',
      guilds: 'Community',
      security: 'Safety',
      store: 'Merch Store',
      architecture: 'Architecture',
      guide: 'How to Play',
      tbd: 'TBD · Live Action',
    };
    setActiveLocation(labels[section]);
  }, [section, setActiveLocation]);

  const navItems: ReadonlyArray<readonly [NavSection, string]> = (
    [
      ['atlas', 'Vault Atlas'],
      ['arena', 'Card Arena'],
      ['puzzles', 'Seal Chambers'],
      ['trade', 'Trade'],
      ['guilds', 'Community'],
      ['security', 'Safety'],
      ['store', 'Store'],
      ['architecture', 'Architecture'],
      ['guide', 'Instructions'],
      ['tbd', 'TBD'],
    ] as const
  ).filter(([key]) => viewMode === 'producer' || !PRODUCER_ONLY_SECTIONS.has(key));

  const openProfileModal = () => {
    if (profile) {
      setEditName(profile.displayName);
      setEditHouse(profile.house);
      setConfirmingSwitch(false);
      setProfileModalOpen(true);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const quizRecord = privateAccount?.houseQuiz;
    const isQuizDone = Boolean(quizRecord?.completed);
    const wantsSwitch = isQuizDone && profile && editHouse !== profile.house;

    if (wantsSwitch && !quizRecord?.switchUsed) {
      setConfirmingSwitch(true);
      return;
    }

    await updateHouseAndName(editName, editHouse);
    setConfirmingSwitch(false);
    setProfileModalOpen(false);
  };

  const handleConfirmHouseSwitch = async () => {
    if (!profile || switchingHouse) return;
    setSwitchingHouse(true);
    const ok = await switchHouseOnce(editHouse);
    if (ok && editName.trim() && editName.trim() !== profile.displayName) {
      await updateHouseAndName(editName, editHouse);
    }
    setSwitchingHouse(false);
    setConfirmingSwitch(false);
    if (ok) {
      setProfileModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#5DBE5B] via-[#4BA453] to-[#3C8E4B] text-[#1E2430] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-emerald-900/15 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setSection('atlas')}
            className="font-display text-xl font-bold tracking-tight text-emerald-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Five Signets
          </button>

          {/* Single-Line Nav Links */}
          <nav className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-stone-700">
            {navItems.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  section === key
                    ? 'text-stone-950 font-semibold underline underline-offset-8 decoration-[#D1357A] decoration-2'
                    : 'hover:text-stone-950'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* View Switch + Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden xl:flex items-center">
              <ViewModeSwitch value={viewMode} onChange={handleViewModeChange} />
            </div>
            {user && profile ? (
              <button
                type="button"
                onClick={openProfileModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-pink-100" />
                {profile.displayName}
              </button>
            ) : (
              <div className="relative" ref={signInMenuRef}>
                <button
                  type="button"
                  aria-expanded={signInMenuOpen}
                  aria-haspopup="dialog"
                  onClick={() => setSignInMenuOpen((v) => !v)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
                >
                  Sign In
                </button>

                {signInMenuOpen && (
                  <div
                    role="dialog"
                    aria-label="Sign in and House Discovery"
                    className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FFFDF8] border border-amber-900/20 shadow-xl p-4 space-y-3 z-40"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-stone-900">
                        Start Your Five Signets Journey
                      </div>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        {firebaseConfigured
                          ? 'Sign in to sync your Explorer Ledger, cards, and Quorum—or preview the House quiz first!'
                          : 'Demo mode uses no API keys. Preview the quiz now, or view how to connect your own Firestore database.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSignInMenuOpen(false);
                        if (firebaseConfigured) {
                          signInWithGoogle();
                        } else {
                          setFirestoreSetupOpen(true);
                        }
                      }}
                      className="w-full min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-xl transition-colors shadow-xs cursor-pointer"
                    >
                      {firebaseConfigured ? 'Continue with Google' : 'How to Connect Firestore'}
                    </button>

                    <div className="pt-2.5 border-t border-amber-900/12 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => openQuiz('guest')}
                        className="w-full min-h-[42px] px-3.5 py-2 text-xs font-semibold text-amber-950 bg-[#FAF5EA] hover:bg-amber-100/80 border border-amber-900/20 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#8C6D32] shrink-0" />
                        <span>
                          {guestQuizResult
                            ? `View Your ${HOUSE_META[guestQuizResult.primaryHouse].name} Match`
                            : 'Find My House (2-min Quiz)'}
                        </span>
                      </button>
                      <div className="text-[10px] text-stone-500 text-center">
                        {guestQuizResult
                          ? 'Saved as a guest preview · Sign in to keep it'
                          : 'Preview as guest · Save when you sign in'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tablet / Mobile Nav Strip + Compact View Switch */}
        <div className="xl:hidden flex items-center gap-2 overflow-x-auto px-4 pb-2.5 text-xs font-medium text-stone-600">
          <div className="shrink-0 pr-1.5 border-r border-emerald-900/10">
            <ViewModeSwitch value={viewMode} onChange={handleViewModeChange} compact />
          </div>
          {navItems.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSection(key)}
              className={`px-3 py-1 rounded-md whitespace-nowrap shrink-0 ${
                section === key ? 'bg-[#D1357A] text-white' : 'bg-emerald-50 text-emerald-950'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 pb-24">
        {section === 'atlas' && (
          <VaultAtlas
            viewMode={viewMode}
            onNavigatePlay={() => setSection('arena')}
            onNavigatePuzzles={() => setSection('puzzles')}
            onOpenHouseQuiz={() =>
              openQuiz(user && profile && privateAccount ? 'activation' : 'guest')
            }
            onNavigateGuide={() => setSection('guide')}
          />
        )}
        {section === 'arena' && <CardArena />}
        {section === 'puzzles' && <CoopPuzzles />}
        {section === 'trade' && <TradeBazaar />}
        {section === 'guilds' && <GuildsHub viewMode={viewMode} />}
        {section === 'security' && viewMode === 'producer' && (
          <SecurityGuide onNavigate={(target) => setSection(target)} />
        )}
        {section === 'store' && <StoreMockup viewMode={viewMode} />}
        {section === 'architecture' && viewMode === 'producer' && (
          <ArchitectureGuide onNavigate={(target) => setSection(target)} />
        )}
        {section === 'guide' && (
          <InstructionsGuide viewMode={viewMode} onNavigate={(target) => setSection(target)} />
        )}
        {section === 'tbd' && viewMode === 'producer' && (
          <LiveActionTbd onNavigate={(target) => setSection(target)} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-emerald-900/15 bg-white/90 backdrop-blur-xs py-5 px-6 text-xs text-emerald-950/80">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>Signet &amp; Seal: 25 Vaults · Family-Friendly Signet Card Game &amp; Treasure Hunt</span>
          <span>
            {viewMode === 'producer'
              ? 'Dunbar Guild Architecture (5 / 15 / 50 / 150)'
              : 'Five Signet Houses · Team Up Across 25 Vaults'}
          </span>
        </div>
      </footer>

      {/* Floating Social Comms Dock */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="fixed bottom-5 right-5 z-30 min-h-[72px] px-5 py-4 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-2xl shadow-lg flex items-center gap-2.5 transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <MessageSquare className="w-5 h-5 text-pink-100 shrink-0" />
        <span>Friends &amp; Chat ({presence.length})</span>
      </button>

      <SocialDrawer
        open={drawerOpen}
        viewMode={viewMode}
        onClose={() => setDrawerOpen(false)}
        onNavigateSafety={
          viewMode === 'producer'
            ? () => {
                setSection('security');
                setDrawerOpen(false);
              }
            : undefined
        }
      />

      {/* Explorer Profile Modal */}
      {profileModalOpen && profile && (() => {
        const quizRecord = privateAccount?.houseQuiz;
        const quizCompleted = Boolean(quizRecord?.completed);
        const switchLocked = Boolean(quizCompleted && quizRecord?.switchUsed);
        const quizProfile = quizRecord ? HOUSE_QUIZ_PROFILES[quizRecord.primaryHouse] : null;
        const echoMeta = quizRecord ? SYMBOL_ECHO_COPY[quizRecord.symbolEcho] : null;
        const hasPendingHouseChange =
          quizCompleted && !switchLocked && editHouse !== profile.house;

        return (
          <div className="fixed inset-0 z-50 bg-stone-950/50 flex items-center justify-center p-4">
            <div className="max-w-md w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-stone-900">Explorer Ledger</h3>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingSwitch(false);
                    setProfileModalOpen(false);
                  }}
                  aria-label="Close Explorer Ledger"
                  className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* House Discovery Summary Card */}
              {quizCompleted && quizRecord && quizProfile ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      House Discovery Match
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileModalOpen(false);
                        openQuiz('review');
                      }}
                      className="text-[11px] font-semibold text-[#B82867] hover:underline cursor-pointer"
                    >
                      View Full Result
                    </button>
                  </div>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    {quizProfile.headline}
                  </p>
                  {echoMeta && (
                    <div className="text-[11px] text-stone-600">
                      <strong className="text-stone-800">{echoMeta.name}:</strong>{' '}
                      {echoMeta.echoLine}
                    </div>
                  )}
                  <div className="text-[11px] text-emerald-950 flex items-start gap-1.5 pt-1 border-t border-emerald-200/80">
                    <Users className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{quizProfile.quorumHint}</span>
                  </div>
                  {viewMode === 'producer' && (
                    <div className="text-[10px] text-amber-950 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                      <strong>Producer note:</strong> {quizProfile.kolbProducerNote}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-amber-900/20 bg-[#FAF5EA] p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-900">
                      Discover Your Signet House
                    </div>
                    <div className="text-[11px] text-stone-600">
                      Take the 7-curiosity visual quiz to unlock Quorum tips.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileModalOpen(false);
                      openQuiz('activation');
                    }}
                    className="px-3 py-2 text-[11px] font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Take Quiz
                  </button>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Explorer Name</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-stone-700">Allegiance House</label>
                    {switchLocked && (
                      <span className="text-[11px] font-medium text-stone-500 inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                    {quizCompleted && !switchLocked && (
                      <span className="text-[11px] font-medium text-amber-800">
                        1 free switch left
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg border ${HOUSE_META[editHouse].softBg} ${HOUSE_META[editHouse].borderClass}`}>
                      <HouseSymbol
                        house={editHouse}
                        className="w-5 h-5"
                        color={HOUSE_META[editHouse].accentHex}
                      />
                    </div>
                    <select
                      value={editHouse}
                      disabled={switchLocked}
                      onChange={(e) => {
                        setEditHouse(e.target.value as HouseId);
                        setConfirmingSwitch(false);
                      }}
                      className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white disabled:bg-stone-100 disabled:text-stone-600 disabled:cursor-not-allowed"
                    >
                      {(Object.keys(HOUSE_META) as HouseId[]).map((h) => (
                        <option key={h} value={h}>
                          {HOUSE_META[h].name} — {HOUSE_META[h].title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {switchLocked && (
                    <p className="text-[11px] text-stone-600 mt-1.5 leading-relaxed">
                      You have used your one free switch—your {HOUSE_META[profile.house].name} crest is part of your legend! Remember, the best Quorums mix all five Houses.
                    </p>
                  )}

                  {confirmingSwitch && hasPendingHouseChange && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2.5">
                      <p className="text-xs text-amber-950 leading-relaxed">
                        Use your <strong>one free House switch</strong> to move from{' '}
                        <strong>{HOUSE_META[profile.house].name}</strong> to{' '}
                        <strong>{HOUSE_META[editHouse].name}</strong>? After this, your House will lock permanently.
                      </p>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditHouse(profile.house);
                            setConfirmingSwitch(false);
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-amber-100 rounded-lg cursor-pointer"
                        >
                          Keep {HOUSE_META[profile.house].name}
                        </button>
                        <button
                          type="button"
                          disabled={switchingHouse}
                          onClick={handleConfirmHouseSwitch}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-lg disabled:opacity-60 cursor-pointer"
                        >
                          {switchingHouse ? 'Switching...' : 'Confirm Free Switch'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingSwitch(false);
                      setProfileModalOpen(false);
                      signOutUser();
                    }}
                    className="px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {hasPendingHouseChange && !confirmingSwitch ? 'Continue to Switch' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Five Signets House Discovery Quiz Modal */}
      <HouseDiscoveryQuiz
        open={quizOpen}
        mode={quizMode}
        viewMode={viewMode}
        initialResult={
          quizMode === 'review'
            ? privateAccount?.houseQuiz || null
            : quizMode === 'activation'
            ? guestQuizResult
            : null
        }
        onClose={() => setQuizOpen(false)}
        onSaveGuestDraft={saveGuestQuizDraft}
        onCommitResult={completeHouseQuiz}
        onRequestSignIn={() => {
          setQuizOpen(false);
          if (firebaseConfigured) {
            signInWithGoogle();
          } else {
            setFirestoreSetupOpen(true);
          }
        }}
        onSkip={() => {
          setActivationSkipped(true);
          setQuizOpen(false);
        }}
      />

      {/* Firestore Hookup Instructions Modal (Demo Mode) */}
      <FirestoreSetupModal
        open={firestoreSetupOpen}
        onClose={() => setFirestoreSetupOpen(false)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-5 z-50 max-w-sm bg-stone-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3">
          <span>{toastMessage}</span>
          <button type="button" onClick={clearToast} className="text-stone-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <GameSessionProvider>
        <InkboundShell />
      </GameSessionProvider>
    </ErrorBoundary>
  );
}
