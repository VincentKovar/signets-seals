import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCw, RotateCcw, CheckCircle2, Users, Sparkles, RefreshCw, Lock, Globe, ExternalLink } from 'lucide-react';
import { useGameSession } from '../context/GameSessionContext';
import { HOUSE_META } from '../data/inkboundCatalog';
import { soundFx } from '../lib/soundFx';
import { SeljukBoxChamber, SELJUK_PRIZE_URL } from './SeljukBoxChamber';
import { RithmomachiaChamber } from './RithmomachiaChamber';
import { BrazenHeadChamber } from './BrazenHeadChamber';

const ALCHEMY_SHAPES: Array<'S' | 'C'> = [
  'S', 'S', 'C', 'C',
  'C', 'S', 'S', 'C',
  'C', 'S', 'C', 'C',
  'S', 'C', 'S', 'C',
];

type Dir = 'N' | 'E' | 'S' | 'W';
const OPPOSITE: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'W', W: 'E' };

function getOpenPorts(shape: 'S' | 'C', angle: number): Dir[] {
  const norm = ((angle % 360) + 360) % 360;
  if (shape === 'S') {
    return norm === 0 || norm === 180 ? ['W', 'E'] : ['N', 'S'];
  }
  if (norm === 0) return ['N', 'E'];
  if (norm === 90) return ['E', 'S'];
  if (norm === 180) return ['S', 'W'];
  return ['W', 'N'];
}

function computeConnectedTiles(angles: number[]): Set<number> {
  if (!getOpenPorts(ALCHEMY_SHAPES[0], angles[0]).includes('W')) return new Set();
  const visited = new Set<number>([0]);
  const queue = [0];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    const ports = getOpenPorts(ALCHEMY_SHAPES[curr], angles[curr]);
    const r = Math.floor(curr / 4);
    const c = curr % 4;
    for (const dir of ports) {
      let nr = r;
      let nc = c;
      if (dir === 'N') nr -= 1;
      if (dir === 'S') nr += 1;
      if (dir === 'W') nc -= 1;
      if (dir === 'E') nc += 1;
      if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4) continue;
      const nextIdx = nr * 4 + nc;
      if (visited.has(nextIdx)) continue;
      if (getOpenPorts(ALCHEMY_SHAPES[nextIdx], angles[nextIdx]).includes(OPPOSITE[dir])) {
        visited.add(nextIdx);
        queue.push(nextIdx);
      }
    }
  }
  return visited;
}

const CIPHER_SYMBOLS = ['☉', '☽', '✦', '❖', '⚑', '◈', '⚷', '✧'];
const CIPHER_TARGET = [0, 4, 2, 6];
const RING_NAMES = ['Outer Solar Ring', 'Astrolabe Track', 'Meridian Band', 'Core Dial'];

const CRYPTOGRAM_KEYS = [
  { symbol: '☉', hint: 'First letter of the Sun-Glyph House' },
  { symbol: '☽', hint: 'Second letter of Solis' },
  { symbol: '✦', hint: 'Shared letter of Lantern and Light' },
  { symbol: '❖', hint: 'Vowel between L and S' },
  { symbol: '⚑', hint: 'Final letter matching the first glyph' },
];
const CRYPTOGRAM_TARGET: Record<string, string> = {
  '☉': 'S',
  '☽': 'O',
  '✦': 'L',
  '❖': 'I',
  '⚑': 'S',
};
const INITIAL_LOCAL_RINGS = [2, 5, 1, 6];
const INITIAL_LOCAL_ALCHEMY_ANGLES = [
  90, 180, 90, 0,
  0, 90, 180, 90,
  90, 0, 270, 90,
  180, 90, 0, 90,
];
const INITIAL_LOCAL_CRYPTOGRAM: Record<string, string> = {
  '☉': 'S',
  '☽': '?',
  '✦': '?',
  '❖': '?',
  '⚑': '?',
};

export const CoopPuzzles: React.FC = () => {
  const { puzzleRooms, activePuzzleScope, sendWsMessage, profile, currentGuild, unlockClue, unlockedClues, wsConnected } = useGameSession();
  const [activeChamber, setActiveChamber] = useState<
    'seljuk-box' | 'cipher-dial' | 'alchemy-grid' | 'chronicle-cryptogram' | 'rithmomachia' | 'brazen-head'
  >('seljuk-box');
  const [desiredScope, setDesiredScope] = useState<string>('public');
  const [customCodeInput, setCustomCodeInput] = useState<string>('');
  const [rewardedMap, setRewardedMap] = useState<Record<string, boolean>>({});
  const [seljukResetSignal, setSeljukResetSignal] = useState(0);
  const [rithmoResetSignal, setRithmoResetSignal] = useState(0);
  const [brazenResetSignal, setBrazenResetSignal] = useState(0);
  const [localCipherRings, setLocalCipherRings] = useState<number[]>(() => [...INITIAL_LOCAL_RINGS]);
  const [localCipherSolved, setLocalCipherSolved] = useState(false);
  const [localAlchemyAngles, setLocalAlchemyAngles] = useState<number[]>(() => [...INITIAL_LOCAL_ALCHEMY_ANGLES]);
  const [localAlchemySolved, setLocalAlchemySolved] = useState(false);
  const [localCryptogram, setLocalCryptogram] = useState<Record<string, string>>(() => ({ ...INITIAL_LOCAL_CRYPTOGRAM }));
  const [localCryptoSolved, setLocalCryptoSolved] = useState(false);
  const eligibleUnlockRef = useRef<Record<string, boolean>>({});

  const seal3Unlocked = unlockedClues.includes('3');
  const seal7Unlocked = unlockedClues.includes('7');
  const seal11Unlocked = unlockedClues.includes('11');
  const isSoloChamber =
    activeChamber === 'seljuk-box' || activeChamber === 'rithmomachia' || activeChamber === 'brazen-head';
  const room = isSoloChamber ? undefined : puzzleRooms[activeChamber];
  const actorName = profile?.displayName || 'Guest Explorer';
  const scopeRoomKey = `${activePuzzleScope}::${activeChamber}`;

  useEffect(() => {
    if (desiredScope.startsWith('guild:') && !currentGuild) {
      setDesiredScope('public');
    }
  }, [currentGuild, desiredScope]);

  useEffect(() => {
    if (wsConnected && !isSoloChamber) {
      sendWsMessage({ type: 'puzzle:join', roomId: activeChamber, scope: desiredScope, actorName });
    }
  }, [activeChamber, isSoloChamber, desiredScope, wsConnected, actorName, sendWsMessage]);

  useEffect(() => {
    if (!room) return;
    if (!room.solved) {
      eligibleUnlockRef.current[scopeRoomKey] = true;
      return;
    }
    if (eligibleUnlockRef.current[scopeRoomKey] && !rewardedMap[scopeRoomKey]) {
      setRewardedMap((prev) => ({ ...prev, [scopeRoomKey]: true }));
      soundFx.playVaultUnlock();
      if (room.roomId === 'cipher-dial') unlockClue(9);
      if (room.roomId === 'alchemy-grid') unlockClue(15);
      if (room.roomId === 'chronicle-cryptogram') unlockClue(23);
    }
  }, [room, scopeRoomKey, rewardedMap, unlockClue]);

  const rotateRing = (ringIndex: number, delta: number) => {
    soundFx.playGearClick();
    eligibleUnlockRef.current[scopeRoomKey] = true;
    if (!wsConnected) {
      setLocalCipherRings((prev) => {
        const next = [...prev];
        next[ringIndex] = (next[ringIndex] + delta + 8) % 8;
        const solvedNow = next.every((val, i) => val === CIPHER_TARGET[i]);
        if (solvedNow && !localCipherSolved) {
          setLocalCipherSolved(true);
          soundFx.playVaultUnlock();
          unlockClue(9);
        }
        return next;
      });
      return;
    }
    sendWsMessage({
      type: 'puzzle:action',
      roomId: 'cipher-dial',
      scope: activePuzzleScope,
      ringIndex,
      delta,
      actorName,
    });
  };

  const rotatePipeTile = (tileIndex: number) => {
    soundFx.playGearClick();
    eligibleUnlockRef.current[scopeRoomKey] = true;
    if (!wsConnected) {
      setLocalAlchemyAngles((prev) => {
        const next = [...prev];
        next[tileIndex] = (next[tileIndex] + 90) % 360;
        const connected = computeConnectedTiles(next);
        const solvedNow = connected.has(15) && getOpenPorts(ALCHEMY_SHAPES[15], next[15]).includes('E');
        if (solvedNow && !localAlchemySolved) {
          setLocalAlchemySolved(true);
          soundFx.playVaultUnlock();
          unlockClue(15);
        }
        return next;
      });
      return;
    }
    sendWsMessage({
      type: 'puzzle:action',
      roomId: 'alchemy-grid',
      scope: activePuzzleScope,
      tileIndex,
      actorName,
    });
  };

  const updateCryptogram = (symbol: string, letter: string) => {
    soundFx.playGearClick();
    eligibleUnlockRef.current[scopeRoomKey] = true;
    if (!wsConnected) {
      const cleaned = letter.trim().toUpperCase().slice(0, 1) || '?';
      setLocalCryptogram((prev) => {
        const next = { ...prev, [symbol]: cleaned };
        const solvedNow = Object.entries(CRYPTOGRAM_TARGET).every(
          ([k, target]) => (next[k] || '').toUpperCase() === target
        );
        if (solvedNow && !localCryptoSolved) {
          setLocalCryptoSolved(true);
          soundFx.playVaultUnlock();
          unlockClue(23);
        }
        return next;
      });
      return;
    }
    sendWsMessage({
      type: 'puzzle:action',
      roomId: 'chronicle-cryptogram',
      scope: activePuzzleScope,
      symbol,
      letter,
      actorName,
    });
  };

  const handleSeljukSolved = () => {
    soundFx.playVaultUnlock();
    unlockClue(7);
  };

  const handleRithmoSolved = () => {
    soundFx.playVaultUnlock();
    unlockClue(3);
  };

  const handleBrazenSolved = () => {
    soundFx.playVaultUnlock();
    unlockClue(11);
  };

  const resetChamber = () => {
    if (activeChamber === 'seljuk-box') {
      setSeljukResetSignal((n) => n + 1);
      return;
    }
    if (activeChamber === 'rithmomachia') {
      setRithmoResetSignal((n) => n + 1);
      return;
    }
    if (activeChamber === 'brazen-head') {
      setBrazenResetSignal((n) => n + 1);
      return;
    }
    if (activeChamber === 'cipher-dial' && !wsConnected) {
      setLocalCipherRings([...INITIAL_LOCAL_RINGS]);
      setLocalCipherSolved(false);
      return;
    }
    if (activeChamber === 'alchemy-grid' && !wsConnected) {
      setLocalAlchemyAngles([...INITIAL_LOCAL_ALCHEMY_ANGLES]);
      setLocalAlchemySolved(false);
      return;
    }
    if (activeChamber === 'chronicle-cryptogram' && !wsConnected) {
      setLocalCryptogram({ ...INITIAL_LOCAL_CRYPTOGRAM });
      setLocalCryptoSolved(false);
      return;
    }
    eligibleUnlockRef.current[scopeRoomKey] = true;
    setRewardedMap((prev) => ({ ...prev, [scopeRoomKey]: false }));
    sendWsMessage({
      type: 'puzzle:action',
      roomId: activeChamber,
      scope: activePuzzleScope,
      reset: true,
      actorName,
    });
  };

  const handleJoinCustomRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customCodeInput
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 16);
    if (!cleaned) return;
    setDesiredScope(`room:${cleaned}`);
  };

  const activeCipherRings = wsConnected
    ? puzzleRooms['cipher-dial']?.rings || INITIAL_LOCAL_RINGS
    : localCipherRings;
  const activeAlchemyAngles = wsConnected
    ? puzzleRooms['alchemy-grid']?.gridAngles || INITIAL_LOCAL_ALCHEMY_ANGLES
    : localAlchemyAngles;
  const activeCryptogramSlots = wsConnected
    ? puzzleRooms['chronicle-cryptogram']?.cryptogramSlots || INITIAL_LOCAL_CRYPTOGRAM
    : localCryptogram;
  const connectedPipeTiles = computeConnectedTiles(activeAlchemyAngles);
  const alreadySolvedBeforeEntry = Boolean(wsConnected && room?.solved && !eligibleUnlockRef.current[scopeRoomKey]);

  return (
    <section className="space-y-6">
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl px-6 py-4 shadow-md shadow-emerald-950/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Real-Time Co-op Seal Chambers</h2>
            <p className="text-xs text-stone-600">
              Unseal solo chambers (Seljuk Box #07, Rithmomachia #03, Brazen Head #11) or solve live co-op rooms (#09, #15, #23).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-emerald-50 border border-emerald-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveChamber('seljuk-box')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'seljuk-box' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              01. Seljuk Box (Seal #07)
            </button>
            <button
              type="button"
              onClick={() => setActiveChamber('cipher-dial')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'cipher-dial' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              02. Astrolabe Dial (Seal #09)
            </button>
            <button
              type="button"
              onClick={() => setActiveChamber('alchemy-grid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'alchemy-grid' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              03. Conduit Grid (Seal #15)
            </button>
            <button
              type="button"
              onClick={() => setActiveChamber('chronicle-cryptogram')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'chronicle-cryptogram' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              04. Starlight Cryptogram (Seal #23)
            </button>
            <button
              type="button"
              onClick={() => setActiveChamber('rithmomachia')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'rithmomachia' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              05. Rithmomachia (Seal #03)
            </button>
            <button
              type="button"
              onClick={() => setActiveChamber('brazen-head')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChamber === 'brazen-head' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              06. Brazen Head (Seal #11)
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-emerald-900/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-stone-700 mr-1">Chamber Instance:</span>
            <button
              type="button"
              onClick={() => setDesiredScope('public')}
              className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 cursor-pointer ${
                activePuzzleScope === 'public'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Public Hall
            </button>
            {currentGuild && (
              <button
                type="button"
                onClick={() => setDesiredScope(`guild:${currentGuild.id}`)}
                className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 cursor-pointer ${
                  activePuzzleScope === `guild:${currentGuild.id}`
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> {currentGuild.name}
              </button>
            )}
            {activePuzzleScope.startsWith('room:') && (
              <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-900 font-mono-nums font-semibold">
                Private Room: {activePuzzleScope.slice(5)}
              </span>
            )}
          </div>

          <form onSubmit={handleJoinCustomRoom} className="flex items-center gap-1.5">
            <input
              type="text"
              maxLength={16}
              value={customCodeInput}
              onChange={(e) => setCustomCodeInput(e.target.value)}
              placeholder="Party code (e.g. VAULT7)"
              className="px-2.5 py-1 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#D1357A]"
            />
            <button
              type="submit"
              className="px-3 py-1 text-xs font-semibold bg-[#D1357A] hover:bg-[#B82867] text-white rounded-md cursor-pointer"
            >
              Join Code
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Chamber */}
        <div className="lg:col-span-8 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-5 shadow-md shadow-emerald-950/10">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-900/10">
            <div>
              <h3 className="text-lg font-bold text-stone-900">
                {activeChamber === 'seljuk-box' && 'The Seljuk Combination Casket (1200 AD · Isfahan)'}
                {activeChamber === 'cipher-dial' && 'The Astrolabe Cipher Dial'}
                {activeChamber === 'alchemy-grid' && 'The Alchemical Wax Conduit'}
                {activeChamber === 'chronicle-cryptogram' && 'The 25th Chronicle Cryptogram'}
                {activeChamber === 'rithmomachia' && 'Rithmomachia — The Philosophers’ Game'}
                {activeChamber === 'brazen-head' && 'The Brazen Head Automaton Oracle'}
              </h3>
              <p className="text-xs text-stone-600">
                {activeChamber === 'seljuk-box' &&
                  'Align all 8 concentric Abjad brass rings beneath their 12 o’clock pointers to slide open the lid, unlock Seal #07, and reveal the comic inside.'}
                {activeChamber === 'cipher-dial' &&
                  'Align all 4 concentric brass rings to their target constellation symbols: ☉ · ⚑ · ✦ · ⚷.'}
                {activeChamber === 'alchemy-grid' &&
                  'Click any stone pipe tile to rotate it 90°. Channel liquid wax from Top-Left Source to Bottom-Right Vault.'}
                {activeChamber === 'chronicle-cryptogram' &&
                  'Work with teammates to assign the 5 House letters that decode the Sun-Glyph Vault.'}
                {activeChamber === 'rithmomachia' &&
                  'Outwit the oxblood army in this medieval battle of numbers via Elimination or a 3-piece Harmony across the gold midline.'}
                {activeChamber === 'brazen-head' &&
                  'Knock thrice upon the brass to wake the 3D automaton, then pull the lever—Seal #11 breaks the moment the Head speaks.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {((activeChamber === 'seljuk-box' && seal7Unlocked) ||
                (activeChamber === 'rithmomachia' && seal3Unlocked) ||
                (activeChamber === 'brazen-head' && seal11Unlocked) ||
                (activeChamber === 'cipher-dial' && !wsConnected && localCipherSolved) ||
                (activeChamber === 'alchemy-grid' && !wsConnected && localAlchemySolved) ||
                (activeChamber === 'chronicle-cryptogram' && !wsConnected && localCryptoSolved) ||
                (wsConnected && room?.solved)) && (
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Seal Broken!
                </span>
              )}
              <button
                type="button"
                onClick={resetChamber}
                className="px-3 py-1.5 text-xs font-semibold bg-pink-50 border border-pink-200 text-[#9D1D58] rounded-lg hover:bg-pink-100 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {alreadySolvedBeforeEntry && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs text-emerald-900">
              This room was already solved before you arrived. Click <strong>Reset</strong> to attempt the chamber yourself and earn your Seal!
            </div>
          )}

          {/* Chamber 01: Seljuk Combination Casket (Seal #07) */}
          {activeChamber === 'seljuk-box' && (
            <SeljukBoxChamber
              vaultUnlocked={seal7Unlocked}
              onSolved={handleSeljukSolved}
              resetSignal={seljukResetSignal}
            />
          )}

          {/* Chamber 05: Rithmomachia (Seal #03) */}
          {activeChamber === 'rithmomachia' && (
            <RithmomachiaChamber
              vaultUnlocked={seal3Unlocked}
              onSolved={handleRithmoSolved}
              resetSignal={rithmoResetSignal}
            />
          )}

          {/* Chamber 06: Brazen Head Oracle (Seal #11) */}
          {activeChamber === 'brazen-head' && (
            <BrazenHeadChamber
              vaultUnlocked={seal11Unlocked}
              onSolved={handleBrazenSolved}
              resetSignal={brazenResetSignal}
            />
          )}

          {/* Chamber 02: Classic Astrolabe Concentric Rings (Seal #09) */}
          {activeChamber === 'cipher-dial' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex items-center justify-center py-4">
                <svg viewBox="0 0 260 260" className="w-64 h-64">
                  {[0, 1, 2, 3].map((ringIdx) => {
                    const radius = 112 - ringIdx * 24;
                    const ringVal = activeCipherRings[ringIdx] ?? 0;
                    const angle = ringVal * 45;
                    const matched = ringVal === CIPHER_TARGET[ringIdx];
                    const ringFills = ['#FEF3C7', '#E0F2FE', '#D1FAE5', '#FCE7F3'];
                    const ringStrokes = ['#D97706', '#0284C7', '#059669', '#D1357A'];
                    return (
                      <g key={ringIdx} transform={`rotate(${angle} 130 130)`} className="transition-transform duration-200">
                        <circle
                          cx="130"
                          cy="130"
                          r={radius}
                          fill={matched ? '#FDE68A' : ringFills[ringIdx]}
                          fillOpacity="0.8"
                          stroke={matched ? '#D97706' : ringStrokes[ringIdx]}
                          strokeWidth="3"
                        />
                        <circle cx="130" cy={130 - radius} r="10" fill={matched ? '#D97706' : ringStrokes[ringIdx]} />
                        <text
                          x="130"
                          y={134 - radius}
                          textAnchor="middle"
                          fontSize="11"
                          fill="#FFFFFF"
                          fontWeight="bold"
                        >
                          {CIPHER_SYMBOLS[ringVal]}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="130" cy="130" r="18" fill="#D1357A" />
                  <text x="130" y="135" textAnchor="middle" fontSize="13" fill="#FFFFFF" fontWeight="bold">
                    25
                  </text>
                </svg>
              </div>

              <div className="space-y-3">
                {[0, 1, 2, 3].map((ringIdx) => {
                  const val = activeCipherRings[ringIdx] ?? 0;
                  const target = CIPHER_TARGET[ringIdx];
                  const matched = val === target;
                  return (
                    <div
                      key={ringIdx}
                      className={`border rounded-xl p-3 flex items-center justify-between gap-3 ${
                        matched ? 'bg-amber-50 border-amber-300' : 'bg-emerald-50/50 border-emerald-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-stone-900">{RING_NAMES[ringIdx]}</div>
                        <div className="text-xs font-mono-nums text-stone-600 mt-0.5">
                          Current: {CIPHER_SYMBOLS[val]} ({val}) · Target: {CIPHER_SYMBOLS[target]} ({target})
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => rotateRing(ringIdx, -1)}
                          className="p-2 bg-[#D1357A] hover:bg-[#B82867] text-white rounded-lg cursor-pointer"
                          aria-label={`Rotate ${RING_NAMES[ringIdx]} counter-clockwise`}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => rotateRing(ringIdx, 1)}
                          className="p-2 bg-[#D1357A] hover:bg-[#B82867] text-white rounded-lg cursor-pointer"
                          aria-label={`Rotate ${RING_NAMES[ringIdx]} clockwise`}
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chamber 03: 4x4 Alchemical Conduit Grid (Seal #15) */}
          {activeChamber === 'alchemy-grid' && (
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="flex items-center justify-between w-full max-w-md text-xs font-semibold text-stone-600">
                <span className="text-emerald-700">Enter Left Edge of Row 1, Col 1 →</span>
                <span>→ Exit Right Edge of Row 4, Col 4</span>
              </div>

              <div className="relative flex items-center">
                {/* Left (West) Entry Indicator aligned to Row 1 */}
                <div className="grid grid-rows-4 gap-2.5 mr-2 shrink-0">
                  <div className="h-16 sm:h-20 flex items-center justify-end text-[11px] font-mono-nums font-bold text-emerald-700 whitespace-nowrap">
                    IN →
                  </div>
                  <div className="h-16 sm:h-20" />
                  <div className="h-16 sm:h-20" />
                  <div className="h-16 sm:h-20" />
                </div>

                <div className="grid grid-cols-4 gap-2.5 bg-stone-100 p-4 rounded-2xl border border-stone-200">
                  {ALCHEMY_SHAPES.map((shape, idx) => {
                    const angle = activeAlchemyAngles[idx] ?? 0;
                    const powered = connectedPipeTiles.has(idx);
                    const isEntry = idx === 0;
                    const isExit = idx === 15;
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => rotatePipeTile(idx)}
                        aria-label={`Rotate conduit tile row ${Math.floor(idx / 4) + 1} col ${(idx % 4) + 1}`}
                        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 flex items-center justify-center transition-colors cursor-pointer ${
                          powered
                            ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                            : isEntry || isExit
                            ? 'bg-amber-50/60 border-amber-400 hover:border-amber-500'
                            : 'bg-white border-stone-300 hover:border-stone-400'
                        }`}
                      >
                        <svg
                          viewBox="0 0 64 64"
                          className="w-14 h-14 transition-transform duration-150"
                          style={{ transform: `rotate(${angle}deg)` }}
                        >
                          {shape === 'S' ? (
                            <path
                              d="M 0 32 L 64 32"
                              stroke={powered ? '#059669' : '#64748B'}
                              strokeWidth="12"
                              strokeLinecap="round"
                              fill="none"
                            />
                          ) : (
                            <path
                              d="M 32 0 L 32 32 L 64 32"
                              stroke={powered ? '#059669' : '#64748B'}
                              strokeWidth="12"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              fill="none"
                            />
                          )}
                          <circle cx="32" cy="32" r="5" fill={powered ? '#D97706' : '#CBD5E1'} />
                        </svg>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Right (East) Exit Indicator aligned to Row 4 */}
                <div className="grid grid-rows-4 gap-2.5 ml-2 shrink-0">
                  <div className="h-16 sm:h-20" />
                  <div className="h-16 sm:h-20" />
                  <div className="h-16 sm:h-20" />
                  <div className="h-16 sm:h-20 flex items-center justify-start text-[11px] font-mono-nums font-bold text-amber-700 whitespace-nowrap">
                    → OUT
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Chamber 3: Starlight Cryptogram */}
          {activeChamber === 'chronicle-cryptogram' && (
            <div className="space-y-5">
              <div className="grid grid-cols-5 gap-3">
                {CRYPTOGRAM_KEYS.map((item, idx) => {
                  const currentVal = activeCryptogramSlots[item.symbol] || '?';
                  const slotTints = [
                    'bg-amber-50 border-amber-200',
                    'bg-sky-50 border-sky-200',
                    'bg-emerald-50 border-emerald-200',
                    'bg-rose-50 border-rose-200',
                    'bg-violet-50 border-violet-200',
                  ];
                  return (
                    <div key={item.symbol} className={`border rounded-xl p-3 text-center ${slotTints[idx % slotTints.length]}`}>
                      <div className="text-2xl mb-2">{item.symbol}</div>
                      <input
                        type="text"
                        maxLength={1}
                        value={currentVal === '?' ? '' : currentVal}
                        onChange={(e) => updateCryptogram(item.symbol, e.target.value || '?')}
                        placeholder="?"
                        className="w-12 h-11 text-center text-lg font-mono-nums font-bold uppercase border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D1357A]"
                      />
                      <p className="text-[11px] text-stone-600 mt-2 leading-snug">{item.hint}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Vault #07 Seljuk Card or Live Teammates & Sync Panel */}
        <div className="lg:col-span-4 space-y-6">
          {activeChamber === 'seljuk-box' && (
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-6 space-y-3 shadow-md shadow-emerald-950/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">Seal #07 · Seljuk Casket</h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    seal7Unlocked
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {seal7Unlocked ? 'Unsealed' : 'Sealed'}
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Inspired by the 1200 AD Isfahan combination lockbox by Muhammad ibn Hamid al-Asturlabi. Solving all 8
                Abjad rings breaks <strong>Seal #07</strong> in your Vault Atlas and reveals the hidden comic inside the
                box.
              </p>
              {seal7Unlocked ? (
                <a
                  href={SELJUK_PRIZE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs"
                >
                  Open Comic
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <div className="text-[11px] text-stone-500 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
                  Tip: Toggle <strong>Astrolabe Key</strong> above the casket to inspect the target 12 o’clock Abjad
                  characters, or hit <strong>Auto-Solve</strong> to preview the unlocking sequence.
                </div>
              )}
            </div>
          )}

          {activeChamber === 'rithmomachia' && (
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-6 space-y-3 shadow-md shadow-emerald-950/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">Seal #03 · Rithmomachia</h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    seal3Unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {seal3Unlocked ? 'Unsealed' : 'Sealed'}
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Also called the <em>Battle of Numbers</em>, this 11th-century board game pits Boethian ratios against
                each other. Defeat the oxblood army by eliminating its pieces or lining up 3 of yours in an Arithmetic,
                Geometric, or Harmonic progression beyond the gold midline to break <strong>Seal #03</strong>.
              </p>
              <div className="text-[11px] text-stone-500 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
                Tip: Use <strong>Hint</strong> anytime to ask the Court Mathematician for the strongest move on the board.
              </div>
            </div>
          )}

          {activeChamber === 'brazen-head' && (
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-6 space-y-3 shadow-md shadow-emerald-950/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">Seal #11 · Brazen Head</h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    seal11Unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {seal11Unlocked ? 'Unsealed' : 'Sealed'}
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Inspired by medieval legends of speaking bronze automatons attributed to Roger Bacon and Gerbert of
                Aurillac. Knock thrice to wake the Head and pull the brass lever—<strong>Seal #11</strong> unlocks the
                moment the oracle speaks.
              </p>
              <div className="text-[11px] text-stone-500 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
                Features 12 recorded fortunes processed live through a WebAudio <strong>Brass Voice</strong> chamber
                effect (toggleable above the stage).
              </div>
            </div>
          )}

          <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-600" />
                Chamber Teammates
              </h3>
              <span className="text-xs font-mono-nums text-stone-500">
                {wsConnected ? 'Live Sync' : 'Offline'}
              </span>
            </div>

            {room?.lastActor && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-amber-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Last mechanism moved by <strong>{room.lastActor}</strong>
                </span>
              </div>
            )}

            <div className="space-y-2">
              {room && room.participants.length > 0 ? (
                room.participants.map((p) => (
                  <div
                    key={p.uid}
                    className="flex items-center justify-between border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-stone-900">{p.displayName}</span>
                    <span
                      className="text-xs font-medium capitalize"
                      style={{ color: HOUSE_META[p.house]?.accentHex || '#475569' }}
                    >
                      {HOUSE_META[p.house]?.name || p.house}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-stone-500">
                  Sign in and invite guildmates or friends into this chamber to solve mechanisms together in real time.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-emerald-900/15 bg-stone-100 shadow-md shadow-emerald-950/10 aspect-square">
            <img
              src="/assets/aistudio/Gemini_Generated_Image__1__ce0f94fe.jpeg"
              alt="House Cairn stone and clockwork signet ring overlooking misty peaks"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
