/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { MessageSquare, LogOut, UserCheck, X } from 'lucide-react';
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
import { HOUSE_META } from './data/inkboundCatalog';
import type { HouseId } from './types/game';

type NavSection = 'atlas' | 'arena' | 'puzzles' | 'trade' | 'guilds' | 'security' | 'store' | 'architecture' | 'guide';
type ViewMode = 'producer' | 'player';

const PRODUCER_ONLY_SECTIONS: ReadonlySet<NavSection> = new Set(['security', 'architecture']);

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
    user,
    profile,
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
    ] as const
  ).filter(([key]) => viewMode === 'producer' || !PRODUCER_ONLY_SECTIONS.has(key));

  const openProfileModal = () => {
    if (profile) {
      setEditName(profile.displayName);
      setEditHouse(profile.house);
      setProfileModalOpen(true);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateHouseAndName(editName, editHouse);
    setProfileModalOpen(false);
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
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#D1357A] hover:bg-[#B82867] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
              >
                Sign In
              </button>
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
      {profileModalOpen && profile && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900">Explorer Ledger</h3>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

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
                <label className="block text-xs font-semibold text-stone-700 mb-1">Allegiance House</label>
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
                    onChange={(e) => setEditHouse(e.target.value as HouseId)}
                    className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    {(Object.keys(HOUSE_META) as HouseId[]).map((h) => (
                      <option key={h} value={h}>
                        {HOUSE_META[h].name} — {HOUSE_META[h].title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    signOutUser();
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
