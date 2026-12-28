import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Swords,
  Puzzle,
  ArrowLeftRight,
  Users,
  Sparkles,
  Droplets,
  KeyRound,
  Shield,
  Music,
  ChevronRight,
  IdCard,
  Trophy,
  ScrollText,
  Eye,
  Film,
  ExternalLink,
} from 'lucide-react';
import { HOUSE_META } from '../data/inkboundCatalog';
import { KEYWORD_REMINDERS, LEXICON_REFERENCE_ROWS } from '../data/signetsGlossary';
import type { HouseId } from '../types/game';
import { HouseSymbol } from './HouseSymbol';
import { DunbarPodExplorer } from './DunbarPodExplorer';

interface InstructionsGuideProps {
  viewMode?: 'producer' | 'player';
  onNavigate: (section: 'atlas' | 'arena' | 'puzzles' | 'trade' | 'guilds') => void;
}

type GuideTopic = 'overview' | 'atlas' | 'arena' | 'puzzles' | 'trade' | 'guilds';

const VAULT_PATHS = [
  {
    vaults: '#01',
    title: 'Starter Vault',
    method: 'Open at Launch',
    detail: 'Begins unlocked with lore and starter Wax so you can open packs or duel right away.',
    tone: 'bg-stone-50 border-stone-200 text-stone-900',
  },
  {
    vaults: '#02 – #24 (Even)',
    title: 'Card Arena · Best of 3',
    method: '12 Even Vaults',
    detail: 'Race to 20 Clues per match. Win 2 out of 3 matches in a series to unlock the next even Vault.',
    tone: 'bg-pink-50/70 border-pink-200 text-stone-900',
  },
  {
    vaults: '#05, #13, #19, #21',
    title: 'Physical Puzzle Cards',
    method: '4 Hard-Copy Codes',
    detail: 'Decode secret keys from collectible puzzle cards (or use Printable Sample Cards in the Vault Atlas).',
    tone: 'bg-amber-50/75 border-amber-200 text-stone-900',
  },
  {
    vaults: '#03, #07, #09, #11, #15, #23',
    title: 'Seal Chambers',
    method: '3 Solo + 3 Co-op Seals',
    detail: 'Solve the Seljuk Box, Astrolabe Dial, Conduit Grid, Cryptogram, Rithmomachia, and Brazen Head.',
    tone: 'bg-sky-50/75 border-sky-200 text-stone-900',
  },
  {
    vaults: '#17, #25',
    title: 'Vault Atlas Riddles',
    method: '2 Cipher Vaults',
    detail: 'Read the House chronicle clues in the Vault Inspector and enter the matching passphrase.',
    tone: 'bg-emerald-50/75 border-emerald-200 text-stone-900',
  },
];

export const InstructionsGuide: React.FC<InstructionsGuideProps> = ({
  viewMode = 'producer',
  onNavigate,
}) => {
  const isProducerView = viewMode === 'producer';
  const [topic, setTopic] = useState<GuideTopic>('overview');
  const [trailerPreviewFallback, setTrailerPreviewFallback] = useState(false);

  const topics: Array<{ id: GuideTopic; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview & Play-Flow', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'atlas', label: '01. 25 Vaults & Puzzle Cards', icon: <Compass className="w-4 h-4" /> },
    { id: 'arena', label: '02. Card Arena (Best of 3)', icon: <Swords className="w-4 h-4" /> },
    { id: 'puzzles', label: '03. Seal Chambers', icon: <Puzzle className="w-4 h-4" /> },
    { id: 'trade', label: '04. Trade Bazaar', icon: <ArrowLeftRight className="w-4 h-4" /> },
    {
      id: 'guilds',
      label: isProducerView ? '05. Dunbar Guilds & Chat' : '05. Guilds & Chat',
      icon: <Users className="w-4 h-4" />,
    },
  ];

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/40 to-pink-50/50 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-800">
              Explorer Field Manual · Updated 25-Vault Play-Flow &amp; Card Guide
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
              How to Play Signet &amp; Seal: 25 Vaults
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed">
              Follow the updated 25-Vault path combining Best-of-3 Signet card series, hard-copy physical Puzzle
              Cards, live Co-op Seal Chambers, Vault cipher riddles, escrow trading, and{' '}
              {isProducerView ? '150-member Dunbar Guilds.' : '150-member Guild Archives.'}{' '}
              This playable framework pairs online multiplayer play with real-world collectibles and puzzle hunts.
            </p>
            <p className="text-xs text-stone-600">
              For questions and development, contact me at{' '}
              <a
                href="https://github.com/VincentKovar"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#B82867] hover:text-[#9D1D58] underline underline-offset-2"
              >
                https://github.com/VincentKovar
              </a>
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-emerald-900/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {topics.map((item) => {
                const active = topic === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTopic(item.id)}
                    className={`px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#D1357A] text-white border-[#D1357A] shadow-xs'
                        : 'bg-white/85 text-stone-700 border-emerald-900/10 hover:bg-pink-50 hover:text-[#9D1D58] hover:border-pink-200'
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="px-4 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                Jump Into Card Arena
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('atlas')}
                className="px-4 py-2.5 bg-pink-50 hover:bg-pink-100 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                Explore 25 Vault Atlas
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-stone-100">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_5bae3f0a.jpeg"
            alt="House Verdant oak signet ring resting on sunlit ruins"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Full-Width Play-Flow & Rules Panel */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 space-y-6 shadow-md shadow-emerald-950/10">
        {topic === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-stone-900">The 25-Vault Play-Flow</h2>
              <p className="text-sm text-stone-600 mt-1 leading-relaxed">
                Every even Vault is won in the Card Arena, while odd Vaults blend real-world Puzzle Cards, Co-op Seal
                Chambers, and Atlas riddles. Sign in with Google to save your 25-Vault progress, Codex, Wax, trades,
                and Guild membership across sessions.
              </p>
            </div>

            {/* 5 Unlock Paths */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {VAULT_PATHS.map((path) => (
                <div key={path.vaults} className={`border rounded-xl p-4 space-y-1.5 ${path.tone}`}>
                  <div className="text-xs font-mono-nums font-bold text-[#9D1D58]">{path.vaults}</div>
                  <div className="text-sm font-bold text-stone-900">{path.title}</div>
                  <div className="text-[11px] font-semibold text-stone-600">{path.method}</div>
                  <p className="text-xs text-stone-700 leading-relaxed pt-1">{path.detail}</p>
                </div>
              ))}
            </div>

            {/* 4-Step Core Loop */}
            <div>
              <h3 className="text-base font-bold text-stone-900 mb-3">How Every Expedition Connects</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-amber-50/75 border border-amber-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-mono-nums font-bold text-amber-800">Step 1 · Crack Vaults</div>
                  <h4 className="text-base font-bold text-stone-900">Earn Wax &amp; Clues</h4>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Each unlocked Vault awards Signet Wax and select House cards. Progress seamlessly across solo
                    duels, physical cards, and live co-op chambers.
                  </p>
                </div>

                <div className="bg-sky-50/75 border border-sky-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-mono-nums font-bold text-sky-800">Step 2 · Duel Best of 3</div>
                  <h4 className="text-base font-bold text-stone-900">Race to 20 Clues</h4>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Win individual matches by reaching 20 Clues first. Win 2 of 3 matches in your Arena series to open
                    the next even Vault (#02–#24).
                  </p>
                </div>

                <div className="bg-emerald-50/75 border border-emerald-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-mono-nums font-bold text-emerald-800">Step 3 · Pack &amp; Trade</div>
                  <h4 className="text-base font-bold text-stone-900">Collect Vault Epics</h4>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Spend 50 Wax on 3-card Booster Packs featuring House-coordinated Imprints, Writs, Relics, and gold
                    Vault Epics, then swap extras in the Bazaar.
                  </p>
                </div>

                <div className="bg-violet-50/75 border border-violet-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-mono-nums font-bold text-violet-800">Step 4 · Team Up</div>
                  <h4 className="text-base font-bold text-stone-900">150-Member Guilds</h4>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Organize friends across{' '}
                    {isProducerView ? 'Dunbar’s 5 / 15 / 50 / 150 rings,' : '5 / 15 / 50 / 150 squad tiers,'} chat live
                    in the bottom dock, and tackle Seals #09, #15, and #23 together.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {topic === 'atlas' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-xl font-bold text-stone-900">Vault Atlas, Physical Cards &amp; Card Codex</h2>
                <p className="text-xs text-stone-500">
                  25 Vaults · Printable Physical Puzzle Cards · Booster Packs &amp; Vault Epics
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('atlas')}
                className="px-3.5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Vault Atlas
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-amber-50/75 border border-amber-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <IdCard className="w-4 h-4" />
                  Hard-Copy Physical Puzzle Cards (#05, #13, #19, #21)
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Four odd Vaults bridge tabletop and digital play. Select any of those vaults in the Atlas and click{' '}
                  <strong>View Printable Sample Cards</strong> to inspect or print all four card plates, read optional
                  decoding hints, and enter the solved code into the Vault Inspector.
                </p>
              </div>

              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4 text-[#D1357A]" />
                  Card Archetypes, House Art &amp; Vault Epics
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Every card features artwork color-coordinated to its Signet House across three playable deck
                  archetypes: <strong>Imprints</strong> (characters that Crack Seals &amp; Intercept),{' '}
                  <strong>Resonance Writs</strong> (scroll-crested spells), and <strong>Deck Relic Cards</strong>{' '}
                  (key-crested artifact cards that stay in play). Top <strong>Vault Epic</strong> cards stand out with
                  gold borders, shimmer trim, and bespoke hero art. These are separate from the 6{' '}
                  <strong>Collectible Vault Relics</strong> earned from Vaults #01, #02, #03, #08, #13, and #21.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-stone-700 leading-relaxed">
              <p>
                <strong>Unlocking All 25 Vaults:</strong> Vault <strong>#01</strong> starts open. Winning a{' '}
                <strong>Best-of-3</strong> Card Arena series unlocks the next sealed{' '}
                <strong>even Vault (#02–#24)</strong> in sequence. <strong>Seals #07, #03, and #11</strong> open via solo
                Seal Chambers (Seljuk Box, Rithmomachia, Brazen Head), <strong>Seals #09, #15, and #23</strong> open via
                Co-op Seal Chambers, <strong>#05, #13, #19, #21</strong> via Physical Puzzle Cards, and{' '}
                <strong>#17, #25</strong> via Vault Atlas cipher riddles.
              </p>
              <p>
                <strong>Booster Packs:</strong> Spend <strong>50 Wax</strong> in the Vault Atlas to open a 3-Card Vault
                Pack (guaranteed Common/Uncommon + Rare or Vault Epic slot) to expand your 20–24 card decks.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold text-stone-900">The Five Signet Houses</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(HOUSE_META) as HouseId[]).map((h) => {
                  const meta = HOUSE_META[h];
                  return (
                    <div key={h} className={`border rounded-xl p-3.5 ${meta.softBg} ${meta.borderClass}`}>
                      <div className="text-sm font-bold flex items-center gap-1.5" style={{ color: meta.accentHex }}>
                        <HouseSymbol house={h} className="w-4 h-4 shrink-0" color={meta.accentHex} />
                        <span>
                          {meta.name} · {meta.title}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 mt-1">{meta.playstyle}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {topic === 'arena' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-xl font-bold text-stone-900">Card Arena · Best-of-3 Rules</h2>
                <p className="text-xs text-stone-500">
                  Race to 20 Clues per match · Win 2 of 3 matches to unlock the next even Vault (#02–#24)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="px-3.5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Card Arena
              </button>
            </div>

            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-stone-800 leading-relaxed flex items-start gap-2.5">
              <Trophy className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Best-of-3 Series Progression:</strong> Check the golden{' '}
                <span className="font-mono-nums font-semibold">Series 1/3 · W–L · Target: Vault #XX</span> badge in the
                Arena HUD. Each individual match is a sprint to <strong>20 Clues</strong>. Reaching <strong>2 wins</strong>{' '}
                claims the series, unlocks your next sealed even Vault, awards bonus Wax, and starts a fresh series for
                the next even Vault.
              </span>
            </div>

            <div className="space-y-2 text-sm text-stone-700 leading-relaxed">
              <p>
                <strong>Turn Structure:</strong> At the start of your turn, all your Stamped Imprints lift upright,
                your Signet Wax refills to maximum, and you draw 1 card. Click any card’s{' '}
                <Eye className="w-3.5 h-3.5 inline-block mx-0.5 text-stone-600" /> inspect icon to view full artwork
                and keyword reminders, or click <strong>End Turn</strong> when ready.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="bg-sky-50/75 border border-sky-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-sky-800 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4" />
                  Signet Wax Resource (1 per Turn)
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Cards with a <strong>golden ring</strong> around their cost are <strong>Wax-Ready</strong>. Click{' '}
                  <strong>Melt a Card</strong> and pick one from your hand to permanently raise Max Wax by +1.
                  (<strong>Sealed Shut</strong> is separate: a card locked by an opponent until its owner’s turn ends.)
                </p>
              </div>

              <div className="bg-amber-50/75 border border-amber-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Cracking a Seal vs. Intercepting
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Imprints settle for 1 turn after being played. Once ready, Stamp an Imprint on your board to{' '}
                  <strong>Crack a Seal</strong> for Clue pips toward 20, or <strong>Intercept</strong> an opponent’s{' '}
                  <strong>Stamped</strong> Imprint using <strong>Strike</strong> vs. <strong>Guard</strong>.
                </p>
              </div>

              <div className="bg-violet-50/75 border border-violet-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-violet-800 flex items-center gap-1.5">
                  <Music className="w-4 h-4" />
                  Cipher-Shift &amp; Resonance Writs
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  <strong>Cipher-Shift</strong> Imprints play onto an existing same-House Imprint at reduced cost and are
                  ready immediately. <strong>Writs</strong> can be invoked for 0 Wax by Stamping a ready Imprint of
                  equal or higher cost.
                </p>
              </div>

              <div className="bg-emerald-50/75 border border-emerald-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4" />
                  Seal &amp; Cipher Keywords
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  <strong>Clue-Lock</strong> builds 3 charges for <strong>+2 Bonus Clues &amp; Draw 1</strong>.{' '}
                  <strong>Gatekeeper</strong> intercepts first; <strong>Cipher-Veiled</strong> blocks enemy Writs;{' '}
                  <strong>Cipher-Swift</strong> requires Cipher-Swift interceptors; <strong>Quick-Stamp</strong>{' '}
                  intercepts on turn played; <strong>Co-Sign</strong> lends Strike to an ally when Cracking a Seal.
                </p>
              </div>
            </div>

            <div className="border border-stone-200 rounded-xl p-4 bg-stone-50/70 space-y-2.5">
              <div className="text-xs font-bold text-stone-900">Five Signets Quick Lexicon</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2 text-xs">
                {LEXICON_REFERENCE_ROWS.map((row) => (
                  <div key={row.term} className="leading-snug text-stone-700">
                    <strong className="text-stone-900">{row.term}:</strong> {row.meaning}
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-stone-200/80 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-[11px] text-stone-600">
                {Object.entries(KEYWORD_REMINDERS).map(([kw, desc]) => (
                  <div key={kw} className="leading-snug">
                    <strong className="text-stone-800">{kw}:</strong> {desc}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-pink-50/60 border border-pink-200 rounded-xl p-4 text-xs text-stone-700 leading-relaxed">
              <strong>Rival Houses, Multiplayer &amp; Deck Builder:</strong> Pick any of the 5 Signet Houses as your
              solo Rival AI, switch to <strong>Multiplayer Tables</strong> for live WebSocket duels, or open{' '}
              <strong>Deck Builder</strong> to tailor a 20–24 card deck (up to 3 copies per owned card).
            </div>
          </div>
        )}

        {topic === 'puzzles' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-xl font-bold text-stone-900">Seal Chambers (#03, #07, #09, #11, #15, #23)</h2>
                <p className="text-xs text-stone-500">Solo chambers (#03, #07, #11) &amp; live co-op rooms (#09, #15, #23)</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('puzzles')}
                className="px-3.5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Seal Chambers
              </button>
            </div>

            <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
              <p>
                Chambers 01, 05, and 06 are solo interactive chambers, while every rotation or letter placed in Chambers
                02–04 broadcasts instantly to all connected Explorers in that room. Cracking all six breaks{' '}
                <strong>Seals #03, #07, #09, #11, #15, and #23</strong>!
              </p>
              <div className="space-y-2.5">
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">01. The Seljuk Combination Casket (Seal #07)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Rotate all 8 concentric Abjad brass rings under their 12 o’clock pointers (click to advance,
                    right-click to reverse) to slide open the lid, break Seal #07, and reveal the comic inside.
                  </p>
                </div>
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">02. The Astrolabe Cipher Dial (Seal #09)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Use the clockwise and counter-clockwise controls to align all 4 brass rings to the target
                    constellation indices shown beside each ring.
                  </p>
                </div>
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">03. The Alchemical Wax Conduit (Seal #15)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Click any pipe tile on the 4×4 board to rotate it 90°. Connected tiles glow emerald when liquid wax
                    flows from the Top-Left Source. Reach the Bottom-Right exit to crack the seal!
                  </p>
                </div>
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">04. The 25th Chronicle Cryptogram (Seal #23)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Read the five glyph clues together with teammates and type the matching 5-letter House passphrase
                    into the carved slots.
                  </p>
                </div>
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">05. Rithmomachia — Battle of Numbers (Seal #03)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Play the 11th-century Philosophers’ Game against the oxblood automaton. Win by eliminating all enemy
                    pieces or aligning three of yours in a numeric Harmony across the gold midline.
                  </p>
                </div>
                <div className="border border-stone-200 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-stone-900">06. The Brazen Head Oracle (Seal #11)</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Knock thrice upon the 3D bronze automaton to wake it, then pull the brass lever to hear one of 12
                    recorded fortunes—Seal #11 breaks the moment the Head speaks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {topic === 'trade' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-xl font-bold text-stone-900">Virtual Item &amp; Card Trade Bazaar</h2>
                <p className="text-xs text-stone-500">Escrow-protected public listings &amp; direct player swaps</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('trade')}
                className="px-3.5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Trade Bazaar
              </button>
            </div>

            <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
              <p>
                <strong>Open Bazaar Listings:</strong> Offer either a spare <strong>Playable Deck Card</strong>{' '}
                (Imprint, Writ, or Deck Relic Card) or a <strong>Collectible Vault Relic</strong> (Vault trophy artifact
                not used in Card Arena decks), pick the item you want in return, and post it. Your offered item is held
                safely in escrow while listed.
              </p>
              <p>
                <strong>Fulfilling &amp; Claiming Escrow:</strong> When another Explorer clicks{' '}
                <strong>Accept &amp; Swap Now</strong> on your listing, they immediately receive your offered item, and
                a <strong>Claim Item</strong> banner appears at the top of your Bazaar tab so you can collect your new
                Deck Card or Vault Relic.
              </p>
              <p>
                <strong>Direct Offers &amp; Escrow Reclaim:</strong> Switch to <strong>Direct Offers</strong> to send a
                1-for-1 <strong>Deck Card</strong> proposal with a personal note (use Open Bazaar for Vault Relics).
                Pending offers can be withdrawn anytime via <strong>Cancel Offer</strong>, and declined offers let you
                tap <strong>Reclaim Card</strong> to return your escrowed card immediately.
              </p>
            </div>
          </div>
        )}

          {topic === 'guilds' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    {isProducerView ? 'Dunbar Guilds, Friends & Live Chat' : 'Guilds, Friends & Live Chat'}
                  </h2>
                  <p className="text-xs text-stone-500">Human-scale social circles capped at 150 members</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('guilds')}
                  className="px-3.5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Guilds
                </button>
              </div>

              <p className="text-sm text-stone-700 leading-relaxed">
                {isProducerView ? (
                  <>
                    Instead of anonymous mega-clans, every Five Signets Guild is engineered for game producers around
                    bottom-up nested pods—growing from a <strong>Quorum (5)</strong> to a <strong>Chapter (15)</strong>,
                    a <strong>Circle (50)</strong>, and an <strong>Archive (150 cap)</strong> so player bonds remain
                    intact as communities scale.
                  </>
                ) : (
                  <>
                    Instead of crowded mega-clans, every Five Signets Guild grows naturally from small squads—moving
                    from a <strong>Quorum (5)</strong> to a <strong>Chapter (15)</strong>, a{' '}
                    <strong>Circle (50)</strong>, and an <strong>Archive (150 cap)</strong> so you always play alongside
                    familiar teammates.
                  </>
                )}
              </p>

              <DunbarPodExplorer viewMode={viewMode} />

              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs text-stone-700 leading-relaxed flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Friends &amp; Live Chat:</strong> Add fellow Explorers from the Directory at the bottom of the
                  Guilds tab, then open the <strong>Friends &amp; Chat</strong> button in the bottom-right corner at any
                  time to accept friend requests or chat live in Global Plaza, Trade Bazaar, or your private Guild Hall.
                </span>
              </div>
            </div>
          )}
      </div>

      {/* Gameplay Trailer Showcase */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 space-y-4 shadow-md shadow-emerald-950/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <Film className="w-4 h-4" />
              Official Gameplay Trailer · 1920×1080 (16:9) · 28s with Soundtrack
            </div>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Signet &amp; Seal: 25 Vaults
            </h2>
          </div>

          <a
            href="https://youtu.be/_lkw2r4Yj0s"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Watch on YouTube
          </a>
        </div>

        <a
          href="https://youtu.be/_lkw2r4Yj0s"
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl overflow-hidden border border-stone-200 bg-stone-950 aspect-video shadow-inner hover:opacity-95 transition-opacity"
        >
          <img
            src={trailerPreviewFallback ? '/assets/signet_and_seal_trailer_poster.jpg' : '/assets/signet_and_seal_preview.gif'}
            alt="Signet & Seal: 25 Vaults — Gameplay Preview (Watch full 1080p trailer on YouTube)"
            referrerPolicy="no-referrer"
            onError={() => setTrailerPreviewFallback(true)}
            className="w-full h-full object-cover"
          />
        </a>
      </div>
    </section>
  );
};
