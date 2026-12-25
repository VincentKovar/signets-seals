import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Lock,
  CheckCircle2,
  Sparkles,
  KeyRound,
  PackageOpen,
  Swords,
  Puzzle,
  Printer,
  IdCard,
  X,
  Eye,
  Headphones,
  ExternalLink,
  HelpCircle,
} from 'lucide-react';
import {
  CARD_CATALOG,
  CLUE_VAULTS_25,
  HERO_BANNER_IMAGE,
  HOUSE_META,
  RELIC_CATALOG,
} from '../data/inkboundCatalog';
import { useGameSession } from '../context/GameSessionContext';
import type { ClueVault, HouseId } from '../types/game';
import { CardVisual } from './CardVisual';
import { HouseSymbol } from './HouseSymbol';

const AUDIO_OVERVIEW_URL = 'https://notebooklm.link.google/aeXZIWJ09N9s';

interface VaultAtlasProps {
  viewMode?: 'producer' | 'player';
  onNavigatePlay: () => void;
  onNavigatePuzzles: () => void;
  onOpenHouseQuiz?: () => void;
  onNavigateGuide?: () => void;
}

const SOLO_SEAL_CHAMBER_VAULTS: ReadonlySet<number> = new Set([3, 7, 11]);

function getUnlockMethodLabel(vault: ClueVault): string {
  if (vault.unlockMethod === 'starter') return 'Starter Vault';
  if (vault.unlockMethod === 'duel') return 'Card Arena · Best of 3';
  if (vault.unlockMethod === 'physical-card') return 'Physical Puzzle Card';
  if (vault.unlockMethod === 'code') return 'Vault Riddle';
  return SOLO_SEAL_CHAMBER_VAULTS.has(vault.number) ? 'Solo Seal Chamber' : 'Co-op Seal Chamber';
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const VaultAtlas: React.FC<VaultAtlasProps> = ({
  viewMode = 'producer',
  onNavigatePlay,
  onNavigatePuzzles,
  onOpenHouseQuiz,
  onNavigateGuide,
}) => {
  const {
    profile,
    privateAccount,
    unlockedClues,
    arenaSeries,
    nextEvenVault,
    unlockClue,
    openCardPack,
    notify,
  } = useGameSession();
  const [selectedHouse, setSelectedHouse] = useState<HouseId>('solis');
  const [vaultFilter, setVaultFilter] = useState<'all' | 'unlocked' | HouseId>('all');
  const [activeClueNum, setActiveClueNum] = useState<number>(1);
  const [cipherInput, setCipherInput] = useState('');
  const [recentPackCards, setRecentPackCards] = useState<string[]>([]);
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [relicImgErrors, setRelicImgErrors] = useState<Record<string, boolean>>({});
  const [showSampleCardsModal, setShowSampleCardsModal] = useState(false);
  const [revealedHintNums, setRevealedHintNums] = useState<Record<number, boolean>>({});

  const isProducerView = viewMode === 'producer';

  useEffect(() => {
    if (!isProducerView && audioPanelOpen) {
      setAudioPanelOpen(false);
    }
  }, [isProducerView, audioPanelOpen]);

  const unlockedSet = new Set(unlockedClues);
  const unlockedCount = unlockedSet.size;
  const physicalCardVaults = CLUE_VAULTS_25.filter((c) => c.unlockMethod === 'physical-card' && c.physicalCard);

  const filteredClues = CLUE_VAULTS_25.filter((c) => {
    if (vaultFilter === 'all') return true;
    if (vaultFilter === 'unlocked') return unlockedSet.has(String(c.number));
    return c.house === vaultFilter;
  });

  const activeClue = CLUE_VAULTS_25.find((c) => c.number === activeClueNum) || CLUE_VAULTS_25[0];

  const handleDecodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawTrimmed = cipherInput.trim().toUpperCase();
    const normalized = rawTrimmed.replace(/[\s-]+/g, '');
    if (!normalized) return;

    let valid = false;
    try {
      const resp = await fetch('/api/clues/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clueNumber: activeClue.number, answer: normalized }),
      });
      if (resp.ok) {
        const json = (await resp.json()) as { valid?: boolean };
        valid = Boolean(json.valid);
      } else {
        valid = (await sha256Hex(normalized)) === activeClue.cipherHash;
      }
    } catch {
      valid = (await sha256Hex(normalized)) === activeClue.cipherHash;
    }

    if (valid) {
      await unlockClue(activeClue.number);
      setCipherInput('');
    } else {
      notify(
        activeClue.unlockMethod === 'physical-card'
          ? `Card code "${rawTrimmed}" did not unlock Seal #${activeClue.number}. Check the puzzle card.`
          : `Cipher "${rawTrimmed}" did not unlock Seal #${activeClue.number}. Check the seal riddle!`
      );
    }
  };

  const handleOpenPack = async () => {
    const drawn = await openCardPack();
    if (drawn.length > 0) {
      setRecentPackCards(drawn);
    }
  };

  const activeHouseMeta = HOUSE_META[selectedHouse];

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/45 to-pink-50/45 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-emerald-800">
              {isProducerView
                ? '25 Seal Vaults · Signet Card Duels · Seal Chambers & Dunbar Guilds'
                : '25 Seal Vaults · Signet Card Duels · Seal Chambers & Guild Archives'}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
              Unseal the 25 Signet Vaults Together
            </h1>
            <p className="text-base text-stone-700 leading-relaxed max-w-xl">
              Journey across five floating Signet Houses, duel with custom Cipher-Shift and Resonance cards, crack
              solo and co-op seals, trade relics, and band into{' '}
              {isProducerView ? '150-member Dunbar Guilds.' : '150-member Guild Archives.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <button
                type="button"
                onClick={onNavigatePlay}
                className="px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
              >
                Enter Card Arena
              </button>
              <button
                type="button"
                onClick={onNavigatePuzzles}
                className="px-5 py-2.5 bg-pink-50 hover:bg-pink-100 text-[#9D1D58] border border-pink-200 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Seal Chambers
              </button>
              {isProducerView && (
                <button
                  type="button"
                  onClick={() => setAudioPanelOpen((v) => !v)}
                  aria-expanded={audioPanelOpen}
                  className="flex-1 min-w-[150px] px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-stone-950 border border-amber-500/70 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Headphones className="w-4 h-4 shrink-0" />
                  <span>Audio Overview</span>
                </button>
              )}
            </div>

            {((onOpenHouseQuiz && (!profile || !privateAccount?.houseQuiz?.completed)) || onNavigateGuide) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {onOpenHouseQuiz && (!profile || !privateAccount?.houseQuiz?.completed) && (
                  <button
                    type="button"
                    onClick={onOpenHouseQuiz}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:text-[#B82867] underline underline-offset-4 decoration-amber-700/40 hover:decoration-[#B82867] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>Find My House · 2-minute visual quiz</span>
                  </button>
                )}
                {onNavigateGuide && (
                  <button
                    type="button"
                    onClick={onNavigateGuide}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:text-[#B82867] underline underline-offset-4 decoration-amber-700/40 hover:decoration-[#B82867] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Instructions · How to play</span>
                  </button>
                )}
              </div>
            )}

            <AnimatePresence initial={false}>
              {isProducerView && audioPanelOpen && (
                <motion.div
                  key="vault-audio-overview"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                        <Headphones className="w-3.5 h-3.5 text-orange-700 shrink-0" />
                        Five Signets Audio Overview
                      </div>
                      <p className="text-[11px] text-stone-700 leading-relaxed">
                        Google NotebookLM blocks inline playback inside third-party pages (sign-in &amp;{' '}
                        <span className="font-mono-nums">X-Frame-Options</span>). Launch it directly to listen:
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAudioPanelOpen(false)}
                      aria-label="Close Audio Overview panel"
                      className="p-1 rounded-md text-stone-500 hover:text-stone-900 hover:bg-amber-200/60 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={AUDIO_OVERVIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      Listen on NotebookLM
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <span className="text-[11px] text-stone-600">
                      To play natively right here, upload the exported MP3/M4A file.
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-amber-950/85 border-t border-amber-200/80 pt-2">
                    Producer note: could be connected to affiliate sites or elsewhere in your brand.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-emerald-900/10">
              <div>
                <div className="text-xs text-stone-600">Seals Broken</div>
                <div className="text-xl font-mono-nums font-bold text-emerald-700">{unlockedCount} / 25</div>
              </div>
              <div>
                <div className="text-xs text-stone-600">Wax</div>
                <div className="text-xl font-mono-nums font-bold text-amber-700">
                  {privateAccount?.inkShards ?? 120}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-600">Explorer Rank</div>
                <div className="text-xl font-mono-nums font-bold text-sky-700">
                  {profile ? `${profile.xp} XP` : 'Preview'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[280px] bg-stone-100">
          {!heroImgError ? (
            <img
              src={HERO_BANNER_IMAGE}
              alt="Floating islands of the five Signet Houses surrounding the golden central vault"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-amber-100 via-sky-100 to-emerald-100 flex items-center justify-center p-8">
              <Compass className="w-16 h-16 text-amber-700" />
            </div>
          )}
        </div>
      </section>

      {/* 25 Clues Vault Tracker + Active Clue Decoder */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-stone-900">The 25 Signet Vaults</h2>
              <p className="text-xs text-stone-600">Select any sealed vault to inspect its clue riddle and rewards.</p>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-emerald-50 border border-emerald-200/70 rounded-lg">
              {(['all', 'unlocked', 'solis', 'lumen', 'verdant', 'crimson', 'umbra'] as const).map((tab) => {
                const label =
                  tab === 'all'
                    ? 'All'
                    : tab === 'unlocked'
                    ? 'Unlocked'
                    : HOUSE_META[tab].name.replace('House ', '');
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setVaultFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                      vaultFilter === tab ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
                    }`}
                  >
                    {tab !== 'all' && tab !== 'unlocked' && (
                      <HouseSymbol
                        house={tab}
                        className="w-3 h-3 shrink-0"
                        color={vaultFilter === tab ? '#FFFFFF' : HOUSE_META[tab].accentHex}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
            {filteredClues.map((clue) => {
              const unlocked = unlockedSet.has(String(clue.number));
              const isSelected = activeClueNum === clue.number;
              const meta = HOUSE_META[clue.house];
              return (
                <button
                  key={clue.number}
                  type="button"
                  onClick={() => setActiveClueNum(clue.number)}
                  className={`h-12 rounded-xl border text-xs font-mono-nums font-bold flex flex-col items-center justify-center transition-transform cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#D1357A] scale-105' : 'hover:-translate-y-0.5'
                  } ${
                    unlocked
                      ? 'bg-gradient-to-br from-amber-100 to-emerald-100 border-emerald-400 text-emerald-950'
                      : `${meta.softBg} ${meta.borderClass} ${meta.badgeText}`
                  }`}
                >
                  <span>#{String(clue.number).padStart(2, '0')}</span>
                  {unlocked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 mt-0.5" />
                  ) : (
                    <HouseSymbol house={clue.house} className="w-3.5 h-3.5 mt-0.5" color={meta.accentHex} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Clue Inspector & Cipher Entry */}
        <div className="lg:col-span-5 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-stone-500">
                {activeClue.continent} · {HOUSE_META[activeClue.house].name} ·{' '}
                <span className="font-semibold text-stone-700">
                  {getUnlockMethodLabel(activeClue)}
                </span>
              </div>
              <h3 className="text-xl font-bold text-stone-900 mt-0.5">{activeClue.title}</h3>
            </div>
            {unlockedSet.has(String(activeClue.number)) ? (
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-4 h-4" /> Unlocked
              </span>
            ) : (
              <span className="text-xs font-semibold text-stone-500 flex items-center gap-1 shrink-0">
                <Lock className="w-4 h-4" /> Sealed
              </span>
            )}
          </div>

          <p className="text-sm text-stone-700 leading-relaxed">{activeClue.loreEntry}</p>

          <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 text-xs text-stone-700 space-y-1">
            <div className="font-semibold text-stone-900">How to Unlock</div>
            <p>{activeClue.cipherPrompt}</p>
            <div className="text-amber-700 font-mono-nums pt-1">
              Reward: +{activeClue.rewardShards} Wax
              {activeClue.rewardCardId ? ` · +1 ${CARD_CATALOG.find((c) => c.id === activeClue.rewardCardId)?.name}` : ''}
              {activeClue.rewardRelicId ? ` · +1 ${RELIC_CATALOG.find((r) => r.id === activeClue.rewardRelicId)?.name}` : ''}
            </div>
            {activeClue.rewardRelicId && (() => {
              const relic = RELIC_CATALOG.find((r) => r.id === activeClue.rewardRelicId);
              if (!relic) return null;
              const relicMeta = HOUSE_META[relic.house];
              return (
                <div className={`mt-2.5 flex items-center gap-3 rounded-lg border p-2 bg-white ${relicMeta.borderClass}`}>
                  <div className="w-12 h-12 rounded-md overflow-hidden border border-stone-200 bg-stone-100 shrink-0">
                    {!relicImgErrors[relic.id] ? (
                      <img
                        src={relic.artImage}
                        alt={relic.name}
                        referrerPolicy="no-referrer"
                        onError={() => setRelicImgErrors((prev) => ({ ...prev, [relic.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <HouseSymbol house={relic.house} className="w-5 h-5" color={relicMeta.accentHex} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold" style={{ color: relicMeta.accentHex }}>
                      Relic Reward · {relic.rarity}
                    </div>
                    <div className="text-xs font-bold text-stone-900 truncate">{relic.name}</div>
                  </div>
                </div>
              );
            })()}
          </div>

          {!unlockedSet.has(String(activeClue.number)) && (
            <>
              {activeClue.unlockMethod === 'duel' && (
                <div className="space-y-3 pt-1">
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs text-stone-700 space-y-1">
                    <div className="font-semibold text-emerald-950 font-mono-nums">
                      Current Best-of-3 Series: {arenaSeries.wins} / 2 Wins · {arenaSeries.losses} / 2 Losses
                    </div>
                    <div>
                      {nextEvenVault !== null
                        ? `Next sequential Arena reward: Vault #${String(nextEvenVault).padStart(2, '0')}`
                        : 'All 12 Arena even vaults unlocked!'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onNavigatePlay}
                    className="w-full px-4 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    Open Card Arena
                  </button>
                </div>
              )}

              {activeClue.unlockMethod === 'puzzle' && (
                <button
                  type="button"
                  onClick={onNavigatePuzzles}
                  className="w-full px-4 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Puzzle className="w-4 h-4" />
                  Open Seal Chambers
                </button>
              )}

              {activeClue.unlockMethod === 'physical-card' && (
                <div className="space-y-2.5">
                  <form onSubmit={handleDecodeSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={cipherInput}
                      onChange={(e) => setCipherInput(e.target.value)}
                      placeholder="Enter Card Code..."
                      className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D1357A] uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4" />
                      Unlock
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => setShowSampleCardsModal(true)}
                    className="w-full px-4 py-2 bg-pink-50 hover:bg-pink-100 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <IdCard className="w-4 h-4" />
                    View Printable Sample Cards (#05, #13, #19, #21)
                  </button>
                </div>
              )}

              {activeClue.unlockMethod === 'code' && (
                <form onSubmit={handleDecodeSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={cipherInput}
                    onChange={(e) => setCipherInput(e.target.value)}
                    placeholder="Enter Cipher Key..."
                    className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D1357A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    Unlock
                  </button>
                </form>
              )}
            </>
          )}

          {unlockedSet.has(String(activeClue.number)) && activeClue.unlockMethod === 'physical-card' && (
            <button
              type="button"
              onClick={() => setShowSampleCardsModal(true)}
              className="w-full px-4 py-2 bg-pink-50 hover:bg-pink-100 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <IdCard className="w-4 h-4" />
              View Printable Sample Cards
            </button>
          )}
        </div>
      </section>

      {/* Rich Lore System: Five Signet Houses */}
      <section className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-5 shadow-md shadow-emerald-950/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Signet Houses &amp; Lore System</h2>
            <p className="text-xs text-stone-600">Explore the five rival Expedition Houses and their signature mechanics.</p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-emerald-50 border border-emerald-200/70 rounded-lg">
            {(Object.keys(HOUSE_META) as HouseId[]).map((hId) => (
              <button
                key={hId}
                type="button"
                onClick={() => setSelectedHouse(hId)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  selectedHouse === hId ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
                }`}
              >
                <HouseSymbol
                  house={hId}
                  className="w-3.5 h-3.5 shrink-0"
                  color={selectedHouse === hId ? '#FFFFFF' : HOUSE_META[hId].accentHex}
                />
                {HOUSE_META[hId].name}
              </button>
            ))}
          </div>
        </div>

        <div className={`rounded-xl border p-5 ${activeHouseMeta.softBg} ${activeHouseMeta.borderClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center shrink-0 shadow-xs"
                style={{ borderColor: activeHouseMeta.accentHex }}
              >
                <HouseSymbol house={selectedHouse} className="w-5 h-5" color={activeHouseMeta.accentHex} />
              </span>
              {activeHouseMeta.name} — {activeHouseMeta.title}
            </h3>
            <span className="text-xs font-medium text-stone-700 italic">“{activeHouseMeta.motto}”</span>
          </div>
          <p className="text-sm text-stone-700 mt-2 leading-relaxed">{activeHouseMeta.loreSummary}</p>
          <div className="text-xs font-semibold text-stone-800 mt-3">
            Signature Playstyle: {activeHouseMeta.playstyle}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
          {CARD_CATALOG.filter((c) => c.house === selectedHouse).map((card) => {
            const count = privateAccount?.cardCounts[card.id] || 0;
            return (
              <div key={card.id} className="flex flex-col h-full gap-1.5">
                <div className="flex-1 flex">
                  <CardVisual card={card} countBadge={count} />
                </div>
                <div className="text-[11px] text-stone-500 px-1 truncate shrink-0" title={card.loreSnippet}>
                  {card.clueTag}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Booster Pack Vault + Relic Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-gradient-to-br from-white to-pink-50/60 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Vault Booster Packs</h3>
              <p className="text-xs text-stone-600">Spend 50 Wax earned from Seals &amp; Seal Chambers.</p>
            </div>
            <span className="font-mono-nums text-sm font-bold text-amber-700">
              {privateAccount?.inkShards ?? 120} Wax
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenPack}
            className="w-full py-3 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <PackageOpen className="w-4 h-4" />
            Open 3-Card Vault Pack (50 Wax)
          </button>

          {recentPackCards.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-3 gap-2.5 pt-2"
            >
              {recentPackCards.map((cid, idx) => {
                const c = CARD_CATALOG.find((item) => item.id === cid) || CARD_CATALOG[0];
                return <CardVisual key={`${cid}_${idx}`} card={c} compact fullWidth />;
              })}
            </motion.div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl overflow-hidden border border-emerald-900/15 bg-stone-100 aspect-square shadow-xs">
              <img
                src="/assets/aistudio/Gemini_Generated_Image_5bae3f0a.jpeg"
                alt="House Verdant oak signet ring resting on sunlit ruins"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden border border-emerald-900/15 bg-stone-100 aspect-square shadow-xs">
              <img
                src="/assets/aistudio/Gemini_Generated_Image__1__ce0f94fe.jpeg"
                alt="House Cairn stone and clockwork signet ring overlooking misty peaks"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
          <div>
            <h3 className="text-lg font-bold text-stone-900">Collectible Vault Relics</h3>
            <p className="text-xs text-stone-600">
              Tradeable artifacts awarded by unlocking their matching Vaults. Click any relic to inspect its Vault.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {RELIC_CATALOG.map((relic) => {
              const owned = privateAccount
                ? privateAccount.relicCounts[relic.id] || 0
                : unlockedSet.has(String(relic.vaultNumber))
                ? 1
                : 0;
              const meta = HOUSE_META[relic.house];
              const isSelectedVault = activeClueNum === relic.vaultNumber;
              return (
                <button
                  key={relic.id}
                  type="button"
                  onClick={() => {
                    setActiveClueNum(relic.vaultNumber);
                    window.scrollTo({ top: 320, behavior: 'smooth' });
                  }}
                  className={`group text-left border rounded-xl overflow-hidden flex flex-col transition-all cursor-pointer ${
                    isSelectedVault
                      ? 'ring-2 ring-[#D1357A] border-[#D1357A] shadow-sm'
                      : `${meta.borderClass} hover:shadow-sm`
                  } ${meta.softBg}`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-stone-200 border-b border-black/10">
                    {!relicImgErrors[relic.id] ? (
                      <img
                        src={relic.artImage}
                        alt={`${relic.name} — ${relic.loreOrigin}`}
                        referrerPolicy="no-referrer"
                        onError={() => setRelicImgErrors((prev) => ({ ...prev, [relic.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-stone-100 to-amber-50 flex items-center justify-center">
                        <HouseSymbol house={relic.house} className="w-10 h-10" color={meta.accentHex} />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2 flex items-center justify-between gap-2 text-white">
                      <span className="text-[11px] font-semibold font-mono-nums">
                        Vault #{String(relic.vaultNumber).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-bold font-mono-nums inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-300" />
                        ×{owned}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold" style={{ color: meta.accentHex }}>
                        {meta.name} · {relic.rarity}
                      </div>
                      <div className="text-sm font-bold text-stone-900 mt-0.5 leading-snug">{relic.name}</div>
                      <p className="text-xs text-stone-700 mt-1 leading-relaxed">{relic.description}</p>
                    </div>
                    <div className="text-[11px] font-medium text-stone-600 pt-2">
                      {owned > 0 ? 'Unlocked in ledger' : `Unseal Vault #${String(relic.vaultNumber).padStart(2, '0')} to claim`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Printable Sample Physical Puzzle Cards Modal */}
      <AnimatePresence>
        {showSampleCardsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSampleCardsModal(false)}
            className="fixed inset-0 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:static print:bg-white print:p-0"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full max-h-[88vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 shadow-2xl text-stone-900 print:max-h-none print:shadow-none print:border-0"
            >
              <div className="sticky top-0 bg-white/95 backdrop-blur-xs border-b border-stone-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3 z-10 print:hidden">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">Hard-Copy Physical Puzzle Cards</h3>
                  <p className="text-xs text-stone-600">
                    Inspect or print these 4 sample physical cards—solve the visual puzzle on each card to decode its Vault key.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2 bg-pink-50 hover:bg-pink-100 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSampleCardsModal(false)}
                    aria-label="Close sample cards modal"
                    className="p-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-3 print:p-2">
                {physicalCardVaults.map((vault) => {
                  const cardMeta = vault.physicalCard!;
                  const houseMeta = HOUSE_META[vault.house];
                  const isUnlocked = unlockedSet.has(String(vault.number));
                  const hintOpen = Boolean(revealedHintNums[vault.number]);
                  return (
                    <div
                      key={vault.number}
                      className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 bg-gradient-to-br from-white to-amber-50/40 ${houseMeta.borderClass}`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-nums font-bold text-stone-600">
                            {cardMeta.serial} · Vault #{String(vault.number).padStart(2, '0')}
                          </span>
                          <span className="flex items-center gap-1 font-semibold" style={{ color: houseMeta.accentHex }}>
                            <HouseSymbol house={vault.house} className="w-3.5 h-3.5" color={houseMeta.accentHex} />
                            {houseMeta.name}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3 bg-stone-900 text-amber-100 rounded-lg px-3.5 py-2.5">
                          <div className="min-w-0">
                            <div className="text-[11px] uppercase tracking-wide text-amber-300/80">Physical Card Plate</div>
                            <div className="text-sm font-bold text-white truncate">{cardMeta.cardTitle}</div>
                          </div>
                          <div className="font-mono-nums text-base font-bold tracking-wider text-amber-300 shrink-0">
                            {cardMeta.visualBadge}
                          </div>
                        </div>

                        <p className="text-xs text-stone-700 leading-relaxed">{cardMeta.puzzlePrompt}</p>

                        {hintOpen && (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-950 leading-relaxed">
                            <strong className="font-semibold">Decoding Hint:</strong> {cardMeta.cipherClue}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2 print:hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedHintNums((prev) => ({ ...prev, [vault.number]: !prev[vault.number] }))
                          }
                          className="text-xs font-semibold text-stone-600 hover:text-stone-900 flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {hintOpen ? 'Hide Hint' : 'Show Decoding Hint'}
                        </button>

                        {isUnlocked ? (
                          <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveClueNum(vault.number);
                              setCipherInput('');
                              setShowSampleCardsModal(false);
                            }}
                            className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Enter Code for #{String(vault.number).padStart(2, '0')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
