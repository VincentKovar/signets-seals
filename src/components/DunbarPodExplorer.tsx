import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitFork,
  AlertTriangle,
  Sparkles,
  Users,
} from 'lucide-react';
import { CHARTER_SPLIT_COPY, DUNBAR_TIERS } from '../data/inkboundCatalog';
import type { DunbarRing } from '../types/game';

interface DunbarPodExplorerProps {
  /** View mode toggles producer risk/governance notes vs. friendly player copy */
  viewMode?: 'producer' | 'player';
  /** Optional live member counts per tier when rendering inside an active Guild */
  tierCounts?: Record<DunbarRing, number>;
  /** Optional total member count in the active Guild */
  totalMembers?: number;
}

const PLAYER_TIER_NOTES: Record<DunbarRing, { together: string; perk: string }> = {
  inner: {
    together:
      'Your closest 5-player squad. You know each other’s favorite decks, puzzle habits, and best times to jump in.',
    perk: 'Instant party queue, a shared Quorum chest, and +25% faster Co-op Seal solves.',
  },
  sympathy: {
    together:
      'Three friendly Quorums linked together so you always have backup partners when a teammate is away.',
    perk: 'Quick deck-practice matches and direct 1:1 trade priority across linked squads.',
  },
  affinity: {
    together:
      'Three to four Chapters teaming up on weekly goals—big enough for lively events, small enough to feel familiar.',
    perk: 'Weekly House clue expeditions and shared Relic goals led by Chapter volunteers.',
  },
  clan: {
    together:
      'Three Circles sharing one House banner, story milestones, and a cozy 150-explorer roof.',
    perk: 'Shared House identity and a seamless Sister Archive opening when full.',
  },
};

const TIER_THEME: Record<
  DunbarRing,
  {
    activeBtn: string;
    softBg: string;
    border: string;
    text: string;
    dot: string;
    ring: string;
  }
> = {
  inner: {
    activeBtn: 'bg-amber-600 text-white border-amber-600 shadow-xs',
    softBg: 'bg-amber-50/90',
    border: 'border-amber-300',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
    ring: 'ring-amber-300/70',
  },
  sympathy: {
    activeBtn: 'bg-sky-600 text-white border-sky-600 shadow-xs',
    softBg: 'bg-sky-50/90',
    border: 'border-sky-300',
    text: 'text-sky-800',
    dot: 'bg-sky-500',
    ring: 'ring-sky-300/70',
  },
  affinity: {
    activeBtn: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    softBg: 'bg-emerald-50/90',
    border: 'border-emerald-300',
    text: 'text-emerald-800',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-300/70',
  },
  clan: {
    activeBtn: 'bg-violet-600 text-white border-violet-600 shadow-xs',
    softBg: 'bg-violet-50/90',
    border: 'border-violet-300',
    text: 'text-violet-800',
    dot: 'bg-violet-500',
    ring: 'ring-violet-300/70',
  },
};

function QuorumPod({ size = 'md', muted = false }: { size?: 'xs' | 'sm' | 'md'; muted?: boolean }) {
  const dotClass =
    size === 'md'
      ? 'w-3.5 h-3.5'
      : size === 'sm'
      ? 'w-2.5 h-2.5'
      : 'w-1.5 h-1.5';
  const padClass =
    size === 'md'
      ? 'px-4 py-3.5 gap-2.5 rounded-2xl'
      : size === 'sm'
      ? 'px-2.5 py-2 gap-1.5 rounded-xl'
      : 'p-1.5 gap-1 rounded-md';

  return (
    <div
      className={`inline-flex items-center justify-center border ${
        muted
          ? 'bg-amber-50/40 border-amber-200/70 border-dashed'
          : 'bg-amber-50 border-amber-300 shadow-2xs'
      } ${padClass}`}
      title="Quorum (5 players)"
    >
      {[0, 1, 2, 3, 4].map((dot) => (
        <span
          key={dot}
          className={`${dotClass} rounded-full ${muted ? 'bg-amber-300/80' : 'bg-amber-500'}`}
        />
      ))}
    </div>
  );
}

function ChapterPod({
  label,
  size = 'md',
  optional = false,
}: {
  label?: string;
  size?: 'sm' | 'md';
  optional?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-2.5 flex flex-col gap-1.5 ${
        optional
          ? 'bg-sky-50/45 border-dashed border-sky-300/90'
          : 'bg-sky-50/90 border-sky-300'
      }`}
    >
      {label && (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className={`font-mono-nums font-bold ${size === 'md' ? 'text-[11px]' : 'text-[10px]'} text-sky-800`}>
            {label}
          </span>
          <span className="font-mono-nums text-[10px] text-sky-700/80">15</span>
        </div>
      )}
      <div className={`grid ${size === 'md' ? 'grid-cols-1 sm:grid-cols-3 gap-2' : 'grid-cols-3 gap-1'}`}>
        {[0, 1, 2].map((q) => (
          <div key={q} className="flex flex-col items-center gap-0.5">
            <QuorumPod size={size === 'md' ? 'sm' : 'xs'} muted={optional} />
            {size === 'md' && (
              <span className="text-[9px] font-mono-nums text-amber-800/80">Q{q + 1} · 5</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function NestedPodDiagram({ activeTier }: { activeTier: DunbarRing }) {
  return (
    <div className="w-full rounded-xl border border-stone-200 bg-gradient-to-br from-stone-50 via-white to-stone-50 p-4 sm:p-5 flex flex-col items-center justify-center min-h-[210px]">
      <AnimatePresence mode="wait">
        {activeTier === 'inner' && (
          <motion.div
            key="pod-inner"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <div className="text-[11px] font-mono-nums font-bold uppercase tracking-wider text-amber-800">
              1 Quorum · 5 Players (Atomic Core Pod)
            </div>
            <QuorumPod size="md" />
            <p className="text-xs text-stone-600 max-w-sm">
              Every player connects directly to the other four—zero layers of management needed.
            </p>
          </motion.div>
        )}

        {activeTier === 'sympathy' && (
          <motion.div
            key="pod-sympathy"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-lg flex flex-col items-center gap-2.5"
          >
            <div className="text-[11px] font-mono-nums font-bold uppercase tracking-wider text-sky-800 text-center">
              3 Quorums (5) = 1 Chapter (15 Players)
            </div>
            <div className="w-full">
              <ChapterPod label="Chapter (3 Nested Quorums)" size="md" />
            </div>
            <p className="text-xs text-stone-600 text-center max-w-md">
              Each Quorum keeps its 5-player core intact while gaining 10 trusted backup partners inside the Chapter.
            </p>
          </motion.div>
        )}

        {activeTier === 'affinity' && (
          <motion.div
            key="pod-affinity"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-xl flex flex-col items-center gap-2.5"
          >
            <div className="text-[11px] font-mono-nums font-bold uppercase tracking-wider text-emerald-800 text-center">
              3–4 Chapters (15) = 1 Circle (50 Players)
            </div>
            <div className="w-full rounded-2xl border-2 border-emerald-300 bg-emerald-50/75 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono-nums font-bold text-emerald-900 px-1">
                <span>Circle Container</span>
                <span>45–50 Active</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <ChapterPod label="Chapter A (3 Quorums)" size="sm" />
                <ChapterPod label="Chapter B (3 Quorums)" size="sm" />
                <ChapterPod label="Chapter C (3 Quorums)" size="sm" />
                <ChapterPod label="Chapter D (Optional Flex)" size="sm" optional />
              </div>
            </div>
            <p className="text-xs text-stone-600 text-center max-w-md">
              9 to 12 nested Quorums operate together—stewards coordinate across Chapters without flooding chat.
            </p>
          </motion.div>
        )}

        {activeTier === 'clan' && (
          <motion.div
            key="pod-clan"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl flex flex-col items-center gap-2.5"
          >
            <div className="text-[11px] font-mono-nums font-bold uppercase tracking-wider text-violet-800 text-center">
              3 Circles (50) = 1 Archive (150 Cap)
            </div>
            <div className="w-full rounded-2xl border-2 border-violet-300 bg-violet-50/75 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono-nums font-bold text-violet-900 px-1">
                <span>House Archive (Max 150)</span>
                <span>Splits at Cap → Sibling Archive</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {['Circle 1', 'Circle 2', 'Circle 3'].map((circleLabel) => (
                  <div
                    key={circleLabel}
                    className="rounded-xl border border-emerald-300 bg-emerald-50/85 p-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-nums font-bold text-emerald-900">
                      <span>{circleLabel}</span>
                      <span>50</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {[0, 1, 2].map((ch) => (
                        <div
                          key={ch}
                          className="rounded-md border border-sky-300 bg-sky-50 p-1 flex flex-col gap-0.5 items-center"
                          title="Chapter (3 Quorums / 15 players)"
                        >
                          <div className="flex gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          </div>
                          <span className="text-[8px] font-mono-nums text-sky-800">15</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-stone-600 text-center max-w-lg">
              Three Circles unite under a single House charter. Every Quorum (5) and Chapter (15) stays nested and intact inside.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const DunbarPodExplorer: React.FC<DunbarPodExplorerProps> = ({
  viewMode = 'producer',
  tierCounts,
  totalMembers,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isProducerView = viewMode === 'producer';
  const activeTier = DUNBAR_TIERS[selectedIndex];
  const theme = TIER_THEME[activeTier.key];
  const playerNote = PLAYER_TIER_NOTES[activeTier.key];

  return (
    <div className="space-y-4">
      {/* Header + Live Total */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            {isProducerView
              ? 'Nested Pod Architecture (5 → 15 → 50 → 150)'
              : 'How Guilds Grow (5 → 15 → 50 → 150)'}
          </h2>
          <p className="text-xs text-stone-600 mt-1 max-w-2xl">
            {isProducerView
              ? 'Bottom-up Dunbar growth for game producers: instead of dumping players into a flat mega-clan, each tier nests the previous pod intact to protect trust, pacing, and leadership health.'
              : 'Start with a close-knit Quorum of 5 friends, link into Chapters and Circles as you meet more explorers, and keep every squad together inside a 150-player Archive.'}
          </p>
        </div>
        {totalMembers !== undefined && (
          <div className="px-3 py-1.5 rounded-lg border border-violet-200 bg-violet-50 text-xs font-mono-nums font-bold text-violet-900 shrink-0">
            Active Archive: {totalMembers} / 150
          </div>
        )}
      </div>

      {/* Interactive Tier Selector & Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label={isProducerView ? 'Dunbar nested pod tiers' : 'Guild squad tiers'}
        >
          {DUNBAR_TIERS.map((tier, idx) => {
            const isSelected = idx === selectedIndex;
            const tTheme = TIER_THEME[tier.key];
            const count = tierCounts ? tierCounts[tier.key] : undefined;
            return (
              <React.Fragment key={tier.key}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(idx)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? tTheme.activeBtn
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : tTheme.dot}`}
                  />
                  <span>{tier.title}</span>
                  <span className="font-mono-nums opacity-85">
                    ({count !== undefined ? `${count}/${tier.ringNumber}` : tier.ringNumber})
                  </span>
                </button>
                {idx < DUNBAR_TIERS.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-stone-400 hidden sm:inline shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={selectedIndex === 0}
            onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous tier"
            className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono-nums font-semibold text-stone-500 px-1">
            {selectedIndex + 1} / {DUNBAR_TIERS.length}
          </span>
          <button
            type="button"
            disabled={selectedIndex === DUNBAR_TIERS.length - 1}
            onClick={() => setSelectedIndex((i) => Math.min(DUNBAR_TIERS.length - 1, i + 1))}
            aria-label="Next tier"
            className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Nested Pod Diagram */}
      <NestedPodDiagram activeTier={activeTier.key} />

      {/* Active Tier Summary + Producer Breakdown */}
      <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${theme.softBg} ${theme.border}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10">
          <div>
            <div className={`text-xs font-mono-nums font-bold uppercase tracking-wide ${theme.text}`}>
              {activeTier.nestingFormula}
            </div>
            <h3 className="text-lg font-bold text-stone-900 mt-0.5">
              {activeTier.title} ({activeTier.ringNumber} players) — {activeTier.subtitle}
            </h3>
          </div>
          {tierCounts && (
            <span className={`px-2.5 py-1 rounded-md bg-white/85 border text-xs font-mono-nums font-bold ${theme.border} ${theme.text}`}>
              {tierCounts[activeTier.key]} / {activeTier.ringNumber} Assigned
            </span>
          )}
        </div>

        <p className="text-xs text-stone-700 leading-relaxed">{activeTier.nestingDetail}</p>

        {isProducerView ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/95 border border-stone-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-600">
                <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                Social Dynamic
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{activeTier.socialDynamic}</p>
            </div>

            <div className="rounded-xl bg-white/95 border border-stone-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-600">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Key Mechanic Unlocked
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{activeTier.keyMechanic}</p>
            </div>

            <div className="rounded-xl bg-white/95 border border-rose-200/80 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                Design Risk if Ignored
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{activeTier.designRisk}</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/95 border border-stone-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                Playing Together
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{playerNote.together}</p>
            </div>

            <div className="rounded-xl bg-white/95 border border-stone-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Team Perk Unlocked
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{playerNote.perk}</p>
            </div>
          </div>
        )}
      </div>

      {/* Charter Split Callout Box (Producer framing vs. friendly Player framing) */}
      <div className="rounded-2xl border-2 border-violet-300 bg-gradient-to-br from-violet-50 via-white to-amber-50/70 p-5 flex items-start gap-3.5 shadow-sm">
        <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
          <GitFork className="w-4 h-4" />
        </div>
        <div className="space-y-1.5 min-w-0">
          <h3 className="text-base font-bold text-violet-950">
            {isProducerView ? CHARTER_SPLIT_COPY.title : 'Opening a Sister Archive (150 Cap)'}
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            {isProducerView
              ? CHARTER_SPLIT_COPY.body
              : 'When an Archive reaches 150 active explorers, it opens a sister Archive in the same House instead of turning into a noisy crowd. Your Quorum (5) and Chapter (15) move together so you never lose your friends.'}
          </p>
        </div>
      </div>
    </div>
  );
};
