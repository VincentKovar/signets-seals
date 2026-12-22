import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  Shuffle,
  KeyRound,
} from 'lucide-react';

export const SELJUK_PRIZE_URL = '/assets/aistudio/Learn_Five_Signets_in_Five_Easy_Steps_b3884f01.pdf';

interface AbjadSymbol {
  char: string;
  val: number;
  name: string;
}

const ABJAD_SYMBOLS: AbjadSymbol[] = [
  { char: 'ا', val: 1, name: 'Alif' },
  { char: 'ب', val: 2, name: 'Ba' },
  { char: 'ج', val: 3, name: 'Jim' },
  { char: 'د', val: 4, name: 'Dal' },
  { char: 'ه', val: 5, name: 'Ha' },
  { char: 'و', val: 6, name: 'Waw' },
  { char: 'ز', val: 7, name: 'Zayn' },
  { char: 'ح', val: 8, name: "Ha'" },
  { char: 'ط', val: 9, name: 'Ta' },
  { char: 'ي', val: 10, name: 'Ya' },
  { char: 'ك', val: 20, name: 'Kaf' },
  { char: 'ل', val: 30, name: 'Lam' },
  { char: 'م', val: 40, name: 'Mim' },
  { char: 'ن', val: 50, name: 'Nun' },
  { char: 'س', val: 60, name: 'Sin' },
  { char: 'ع', val: 70, name: 'Ayn' },
];

const DIAL_NAMES = ['Top-Left', 'Top-Right', 'Bottom-Left', 'Bottom-Right'] as const;

type RingType = 'outer' | 'inner';

interface DialPair {
  outer: number;
  inner: number;
}

const TARGET_COMBO: DialPair[] = [
  { outer: 4, inner: 8 }, // Dial 0: ه (5) / ط (9)
  { outer: 6, inner: 0 }, // Dial 1: ز (7) / ا (1)
  { outer: 12, inner: 7 }, // Dial 2: م (40) / ح (8)
  { outer: 10, inner: 13 }, // Dial 3: ك (20) / ن (50)
];

// Initialized 1 click away on several rings so players can immediately feel alignment & unlock
const INITIAL_STATE: DialPair[] = [
  { outer: 3, inner: 8 },
  { outer: 6, inner: 15 },
  { outer: 12, inner: 6 },
  { outer: 9, inner: 13 },
];

function stateToAngles(state: DialPair[]): DialPair[] {
  return state.map((s) => ({
    outer: -s.outer * 22.5,
    inner: -s.inner * 22.5,
  }));
}

function RingSvg({ dialIdx, ringType }: { dialIdx: number; ringType: RingType }) {
  const isOuter = ringType === 'outer';
  const cx = 120;
  const cy = 120;
  const outerR = isOuter ? 116 : 114;
  const innerR = isOuter ? 72 : 46;
  const textR = isOuter ? 94 : 81;
  const gradId = `seljuk-ring-${dialIdx}-${ringType}`;

  return (
    <svg viewBox="0 0 240 240" className="w-full h-full block select-none">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={isOuter ? '#b58338' : '#d6a44e'} />
          <stop offset="55%" stopColor={isOuter ? '#6e491c' : '#855822'} />
          <stop offset="100%" stopColor={isOuter ? '#36210a' : '#452b0e'} />
        </radialGradient>
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={outerR}
        fill={`url(#${gradId})`}
        stroke={isOuter ? '#e2e8f0' : '#f59e0b'}
        strokeWidth={isOuter ? 2.5 : 2}
      />
      <circle
        cx={cx}
        cy={cy}
        r={isOuter ? 74 : 52}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={1.4}
        strokeDasharray="4 3"
      />
      {ABJAD_SYMBOLS.map((sym, i) => {
        const angleDeg = i * 22.5;
        const dividerDeg = angleDeg - 11.25;
        const radDiv = ((dividerDeg - 90) * Math.PI) / 180;
        const x1 = cx + innerR * Math.cos(radDiv);
        const y1 = cy + innerR * Math.sin(radDiv);
        const x2 = cx + outerR * Math.cos(radDiv);
        const y2 = cy + outerR * Math.sin(radDiv);

        const radText = ((angleDeg - 90) * Math.PI) / 180;
        const tx = cx + textR * Math.cos(radText);
        const ty = cy + textR * Math.sin(radText);

        return (
          <g key={sym.char}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isOuter ? 'rgba(226,232,240,0.45)' : 'rgba(253,230,138,0.5)'}
              strokeWidth={1.2}
            />
            <text
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(${angleDeg}, ${tx}, ${ty})`}
              fill={isOuter ? '#f8fafc' : '#fef08a'}
              fontFamily="Amiri, Georgia, serif"
              fontWeight={700}
              fontSize={isOuter ? 22 : 24}
            >
              {sym.char}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

interface SeljukBoxChamberProps {
  vaultUnlocked: boolean;
  onSolved: () => void;
  resetSignal?: number;
}

export const SeljukBoxChamber: React.FC<SeljukBoxChamberProps> = ({
  vaultUnlocked,
  onSolved,
  resetSignal = 0,
}) => {
  const [dialState, setDialState] = useState<DialPair[]>(() => INITIAL_STATE.map((d) => ({ ...d })));
  const [angles, setAngles] = useState<DialPair[]>(() => stateToAngles(INITIAL_STATE));
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoSolving, setAutoSolving] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const autoSolveTimerRef = useRef<number | null>(null);
  const onSolvedFiredRef = useRef(false);
  const dialStateRef = useRef<DialPair[]>(dialState);

  useEffect(() => {
    dialStateRef.current = dialState;
  }, [dialState]);

  const stopAutoSolve = useCallback(() => {
    if (autoSolveTimerRef.current !== null) {
      window.clearInterval(autoSolveTimerRef.current);
      autoSolveTimerRef.current = null;
    }
    setAutoSolving(false);
  }, []);

  useEffect(() => {
    return () => stopAutoSolve();
  }, [stopAutoSolve]);

  const getAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) audioCtxRef.current = new Ctor();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playBrassClick = useCallback(
    (alignedTick: boolean) => {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = alignedTick ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(alignedTick ? 920 : 540, now);
        osc.frequency.exponentialRampToValueAtTime(alignedTick ? 1380 : 140, now + (alignedTick ? 0.14 : 0.045));
        gain.gain.setValueAtTime(alignedTick ? 0.16 : 0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (alignedTick ? 0.16 : 0.05));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + (alignedTick ? 0.17 : 0.055));
      } catch {
        // Ignore audio blocks
      }
    },
    [soundEnabled, getAudioCtx]
  );

  const playUnlockChord = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [220, 277.18, 329.63, 440, 554.37, 659.25];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.07);
        gain.gain.setValueAtTime(0.001, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.07 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.07 + 1.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 1.45);
      });
    } catch {
      // Ignore audio blocks
    }
  }, [soundEnabled, getAudioCtx]);

  const checkSolved = useCallback(
    (nextState: DialPair[]) => {
      const allMatched = nextState.every(
        (d, idx) => d.outer === TARGET_COMBO[idx].outer && d.inner === TARGET_COMBO[idx].inner
      );
      if (allMatched && !onSolvedFiredRef.current) {
        onSolvedFiredRef.current = true;
        stopAutoSolve();
        setIsUnlocked(true);
        playUnlockChord();
        onSolved();
      }
    },
    [onSolved, playUnlockChord, stopAutoSolve]
  );

  const rotateRing = useCallback(
    (dialIdx: number, ringType: RingType, step: number) => {
      if (onSolvedFiredRef.current) return;
      const prev = dialStateRef.current;
      const nextVal = (prev[dialIdx][ringType] + step + 16) % 16;
      const nextState = prev.map((d, idx) =>
        idx === dialIdx ? { ...d, [ringType]: nextVal } : d
      );
      dialStateRef.current = nextState;
      setDialState(nextState);
      setAngles((prevAngles) =>
        prevAngles.map((a, idx) =>
          idx === dialIdx ? { ...a, [ringType]: a[ringType] - step * 22.5 } : a
        )
      );
      playBrassClick(nextVal === TARGET_COMBO[dialIdx][ringType]);
      checkSolved(nextState);
    },
    [checkSolved, playBrassClick]
  );

  const scrambleBox = useCallback(() => {
    stopAutoSolve();
    onSolvedFiredRef.current = false;
    setIsUnlocked(false);
    const nextState: DialPair[] = [0, 1, 2, 3].map(() => ({
      outer: Math.floor(Math.random() * 16),
      inner: Math.floor(Math.random() * 16),
    }));
    // Ensure not accidentally solved on scramble
    if (
      nextState.every(
        (d, idx) => d.outer === TARGET_COMBO[idx].outer && d.inner === TARGET_COMBO[idx].inner
      )
    ) {
      nextState[0].outer = (nextState[0].outer + 1) % 16;
    }
    dialStateRef.current = nextState;
    setDialState(nextState);
    setAngles(stateToAngles(nextState));
    playBrassClick(false);
  }, [playBrassClick, stopAutoSolve]);

  const startAutoSolve = useCallback(() => {
    if (isUnlocked || autoSolving) return;
    setAutoSolving(true);
    autoSolveTimerRef.current = window.setInterval(() => {
      if (onSolvedFiredRef.current) {
        stopAutoSolve();
        return;
      }
      const curState = dialStateRef.current;
      for (let d = 0; d < 4; d++) {
        for (const ring of ['outer', 'inner'] as const) {
          const cur = curState[d][ring];
          const tgt = TARGET_COMBO[d][ring];
          if (cur !== tgt) {
            const diff = (tgt - cur + 16) % 16;
            const step = diff <= 8 ? 1 : -1;
            rotateRing(d, ring, step);
            return;
          }
        }
      }
      stopAutoSolve();
    }, 145);
  }, [autoSolving, isUnlocked, rotateRing, stopAutoSolve]);

  // Allow parent Reset button to reset the casket
  const lastResetSignalRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal !== lastResetSignalRef.current) {
      lastResetSignalRef.current = resetSignal;
      scrambleBox();
    }
  }, [resetSignal, scrambleBox]);

  const alignedCount = useMemo(() => {
    let count = 0;
    dialState.forEach((d, idx) => {
      if (d.outer === TARGET_COMBO[idx].outer) count += 1;
      if (d.inner === TARGET_COMBO[idx].inner) count += 1;
    });
    return count;
  }, [dialState]);

  const comboHex = useMemo(
    () =>
      dialState
        .map((s) => `${s.outer.toString(16).toUpperCase()}${s.inner.toString(16).toUpperCase()}`)
        .join('-'),
    [dialState]
  );

  return (
    <div className="space-y-4">
      {/* Compact Seljuk Casket Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-stone-950 border border-amber-700/50 px-4 py-2.5 text-amber-100">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isUnlocked ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
            }`}
          />
          <span className="font-mono-nums font-bold text-amber-300">
            {alignedCount} / 8 Aligned
          </span>
          <span className="text-stone-500">·</span>
          <span className="font-mono-nums text-[11px] text-amber-200/75 tracking-wider">
            {comboHex}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-amber-700/50 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            Astrolabe Key
          </button>
          <button
            type="button"
            disabled={isUnlocked || autoSolving}
            onClick={startAutoSolve}
            className="px-2.5 py-1 rounded-lg bg-amber-900/50 hover:bg-amber-800/70 disabled:opacity-40 border border-amber-500/40 text-amber-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {autoSolving ? 'Aligning...' : 'Auto-Solve'}
          </button>
          <button
            type="button"
            onClick={scrambleBox}
            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-400" />
            Scramble
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Secret Abjad Key Drawer */}
      {showKey && (
        <div className="rounded-xl bg-stone-950/95 border border-amber-600/50 p-3.5 space-y-2.5 text-xs text-amber-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold tracking-wide text-amber-300 inline-flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              Secret Abjad Key (Align Under 12 o’clock Brass Pointer)
            </span>
            <span className="text-[11px] text-stone-400">
              Left-click to advance · Right-click to reverse
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {TARGET_COMBO.map((target, d) => {
              const cur = dialState[d];
              const oOk = cur.outer === target.outer;
              const iOk = cur.inner === target.inner;
              return (
                <div
                  key={DIAL_NAMES[d]}
                  className={`rounded-lg border p-2 space-y-1 ${
                    oOk && iOk
                      ? 'bg-emerald-950/60 border-emerald-500/60'
                      : 'bg-stone-900/90 border-amber-800/50'
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    {DIAL_NAMES[d]}
                  </div>
                  <div className="flex items-center justify-center gap-3 text-base font-bold">
                    <span className={oOk ? 'text-emerald-400' : 'text-slate-200'}>
                      {ABJAD_SYMBOLS[target.outer].char}
                      <span className="block text-[9px] font-mono-nums font-normal text-stone-400">
                        Out · {ABJAD_SYMBOLS[target.outer].name}
                      </span>
                    </span>
                    <span className={iOk ? 'text-emerald-400' : 'text-amber-300'}>
                      {ABJAD_SYMBOLS[target.inner].char}
                      <span className="block text-[9px] font-mono-nums font-normal text-stone-400">
                        In · {ABJAD_SYMBOLS[target.inner].name}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Playable Brass Casket Stage */}
      <div
        className="rounded-2xl border border-amber-900/60 p-4 sm:p-6 flex flex-col items-center justify-center gap-4 shadow-inner"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(168,114,42,0.22) 0%, rgba(18,14,10,0.96) 68%, #070504 100%)',
        }}
      >
        <div
          className="relative w-full max-w-[540px] aspect-square select-none"
          style={{
            filter: 'drop-shadow(0 22px 35px rgba(0,0,0,0.85)) drop-shadow(0 0 22px rgba(200,150,62,0.16))',
          }}
        >
          {/* 1. INTERIOR CHAMBER (Revealed when Lid Slides Back) */}
          <div
            className="absolute rounded-[24px] overflow-hidden flex flex-col items-center justify-center"
            style={{
              inset: '3.5%',
              background: 'radial-gradient(circle at 50% 50%, #2a1808 0%, #120904 75%, #070301 100%)',
              border: '6px solid #593b18',
              boxShadow: 'inset 0 0 60px rgba(0,0,0,0.95), inset 0 0 25px rgba(240,203,117,0.25)',
            }}
          >
            {/* Geometric Tile Floor */}
            <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 400 400">
              <defs>
                <pattern id="seljuk-interior-star" width="80" height="80" patternUnits="userSpaceOnUse">
                  <polygon
                    points="40,4 50,30 76,40 50,50 40,76 30,50 4,40 30,30"
                    fill="none"
                    stroke="#e0aa45"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="20"
                    y="20"
                    width="40"
                    height="40"
                    fill="none"
                    stroke="#c76838"
                    strokeWidth="0.9"
                    transform="rotate(45 40 40)"
                  />
                  <circle cx="40" cy="40" r="6" fill="none" stroke="#d8dee6" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="400" fill="url(#seljuk-interior-star)" />
            </svg>

            {/* Retracting Brass Locking Bolts */}
            {[
              { pos: 'top-4 left-1/4', shift: '-100%' },
              { pos: 'top-4 right-1/4', shift: '100%' },
              { pos: 'bottom-4 left-1/4', shift: '-100%' },
              { pos: 'bottom-4 right-1/4', shift: '100%' },
            ].map((bolt, idx) => (
              <div
                key={idx}
                className={`absolute ${bolt.pos} w-3.5 h-10 rounded-sm transition-transform duration-700`}
                style={{
                  background: 'linear-gradient(90deg, #6e4e26, #e5be6a, #5c3d18)',
                  transform: isUnlocked ? `translateX(${bolt.shift})` : 'translateX(0)',
                }}
              />
            ))}

            {/* Glowing Golden Prize Reveal Inside the Opened Box */}
            <div
              className="relative z-10 w-[82%] h-[82%] rounded-full flex flex-col items-center justify-center text-center px-5 gap-2.5 transition-all duration-700"
              style={{
                background:
                  'radial-gradient(circle, #fff8e6 0%, #f5c35b 32%, #b56c1b 62%, rgba(20,10,2,0) 80%)',
                opacity: isUnlocked ? 1 : 0,
                transform: isUnlocked ? 'scale(1)' : 'scale(0.55)',
              }}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-amber-900/50 bg-amber-100/80 flex items-center justify-center shadow-md">
                <svg
                  className="w-10 h-10 sm:w-12 sm:h-12 text-amber-950"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <circle cx="50" cy="50" r="44" />
                  <circle cx="50" cy="50" r="32" />
                  <polygon
                    points="50,6 62,38 94,50 62,62 50,94 38,62 6,50 38,38"
                    fill="rgba(245,158,11,0.35)"
                  />
                  <circle cx="50" cy="50" r="10" fill="#451a03" />
                </svg>
              </div>
              <div className="space-y-0.5">
                <div
                  className="text-sm sm:text-lg font-black tracking-widest uppercase text-amber-950"
                  style={{ fontFamily: 'Cinzel, Fraunces, serif' }}
                >
                  Casket Unlocked
                </div>
                <p className="text-[11px] sm:text-xs font-semibold text-amber-950/90">
                  Seal #07 has been unsealed! Read the hidden comic inside:
                </p>
              </div>
              <a
                href={SELJUK_PRIZE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-stone-950 hover:bg-stone-900 text-amber-200 border border-amber-400/70 text-xs font-bold inline-flex items-center gap-1.5 shadow-lg transition-transform hover:scale-[1.03]"
              >
                Open Comic
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              </a>
              <button
                type="button"
                onClick={scrambleBox}
                className="text-[11px] font-bold text-amber-950/80 hover:text-amber-950 inline-flex items-center gap-1 underline underline-offset-2 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Close &amp; Scramble Again
              </button>
            </div>
          </div>

          {/* 2. SLIDING BRASS LID (Contains the 4 Double-Ring Abjad Dials) */}
          <div
            className="absolute inset-0 rounded-[28px] overflow-hidden z-10 transition-all duration-[1300ms]"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, rgba(245,206,122,0.32) 0%, transparent 52%), radial-gradient(circle at 75% 80%, rgba(184,93,56,0.25) 0%, transparent 50%), linear-gradient(135deg, #6e491d 0%, #3d260d 35%, #5b3b15 68%, #2a1907 100%)',
              border: '5px solid #9c7132',
              boxShadow:
                'inset 0 2px 3px rgba(255,232,175,0.55), inset 0 -4px 10px rgba(0,0,0,0.8), 0 18px 36px rgba(0,0,0,0.85)',
              transform: isUnlocked ? 'translateY(-94%) scale(0.95)' : 'translateY(0) scale(1)',
              opacity: isUnlocked ? 0 : 1,
              pointerEvents: isUnlocked ? 'none' : 'auto',
              transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.25, 1)',
            }}
          >
            {/* Hammered Patina Overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                mixBlendMode: 'overlay',
                backgroundImage:
                  'radial-gradient(rgba(255,240,200,0.35) 1px, transparent 0), radial-gradient(rgba(30,15,0,0.55) 1px, transparent 0)',
                backgroundSize: '14px 14px',
                backgroundPosition: '0 0, 7px 7px',
              }}
            />

            {/* Engraved Silver & Copper Islamic Geometric Frame */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 600">
              <defs>
                <linearGradient id="lidSilver" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f1f5f9" />
                  <stop offset="50%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>
                <linearGradient id="lidCopper" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9a3412" />
                  <stop offset="50%" stopColor="#ea580c" />
                  <stop offset="100%" stopColor="#fdba74" />
                </linearGradient>
              </defs>
              <rect
                x="16"
                y="16"
                width="568"
                height="568"
                rx="22"
                fill="none"
                stroke="url(#lidSilver)"
                strokeWidth="3"
                opacity="0.85"
              />
              <rect
                x="25"
                y="25"
                width="550"
                height="550"
                rx="18"
                fill="none"
                stroke="url(#lidCopper)"
                strokeWidth="2"
                strokeDasharray="10 5"
                opacity="0.8"
              />
              <g transform="translate(300,300)">
                <line x1="-155" y1="-155" x2="155" y2="155" stroke="url(#lidSilver)" strokeWidth="2.5" opacity="0.45" />
                <line x1="155" y1="-155" x2="-155" y2="155" stroke="url(#lidSilver)" strokeWidth="2.5" opacity="0.45" />
                <line x1="0" y1="-265" x2="0" y2="265" stroke="url(#lidCopper)" strokeWidth="2" opacity="0.5" />
                <line x1="-265" y1="0" x2="265" y2="0" stroke="url(#lidCopper)" strokeWidth="2" opacity="0.5" />
                <circle r="52" fill="#2a1808" stroke="url(#lidSilver)" strokeWidth="3" />
                <circle r="43" fill="none" stroke="url(#lidCopper)" strokeWidth="2" strokeDasharray="4 3" />
                <polygon
                  points="0,-40 10,-10 40,0 10,10 0,40 -10,10 -40,0 -10,-10"
                  fill="rgba(245,195,90,0.2)"
                  stroke="#fde68a"
                  strokeWidth="1.5"
                />
                <circle r="10" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
              </g>
            </svg>

            {/* 4 Corner Brass Rivets */}
            {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((pos) => (
              <div
                key={pos}
                className={`absolute ${pos} w-5 h-5 rounded-full pointer-events-none z-20`}
                style={{
                  background: 'radial-gradient(circle at 32% 32%, #f5d384, #8f6324 65%, #301d09 100%)',
                  border: '1.5px solid #241405',
                  boxShadow: '0 3px 6px rgba(0,0,0,0.75)',
                }}
              />
            ))}

            {/* 4 Double-Ring Interactive Dial Pods */}
            <div className="relative z-10 w-full h-full grid grid-cols-2 grid-rows-2 p-[9%] gap-[10%] place-items-center">
              {[0, 1, 2, 3].map((dialIdx) => {
                const oMatched = dialState[dialIdx].outer === TARGET_COMBO[dialIdx].outer;
                const iMatched = dialState[dialIdx].inner === TARGET_COMBO[dialIdx].inner;
                const bothMatched = oMatched && iMatched;

                return (
                  <div
                    key={dialIdx}
                    className="relative w-full aspect-square rounded-full flex items-center justify-center transition-shadow duration-300"
                    style={{
                      background: 'radial-gradient(circle, #181108 62%, #4a3214 100%)',
                      boxShadow: bothMatched
                        ? '0 0 28px rgba(245,200,92,0.8), inset 0 2px 6px rgba(255,245,210,0.85), 0 0 0 3px #42290c, 0 0 0 5px #f5cb6c'
                        : '0 10px 24px rgba(0,0,0,0.85), inset 0 2px 6px rgba(255,220,145,0.45), 0 0 0 3px #3b240b, 0 0 0 5px #8e6728',
                    }}
                  >
                    {/* Fixed 12 o'clock Brass Pointer */}
                    <div
                      className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: '7px solid transparent',
                        borderRight: '7px solid transparent',
                        borderTop: bothMatched ? '13px solid #34d399' : '13px solid #f7d683',
                        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.9))',
                      }}
                    />

                    {/* Outer Ring Rotor */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateRing(dialIdx, 'outer', 1);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        rotateRing(dialIdx, 'outer', -1);
                      }}
                      title={`${DIAL_NAMES[dialIdx]} Outer Ring — Click +1, Right-click -1`}
                      aria-label={`${DIAL_NAMES[dialIdx]} outer ring (${ABJAD_SYMBOLS[dialState[dialIdx].outer].name})`}
                      className="absolute rounded-full cursor-pointer transition-transform duration-300 hover:brightness-110 active:brightness-125 focus:outline-none"
                      style={{
                        inset: '2%',
                        zIndex: 2,
                        transform: `rotate(${angles[dialIdx].outer}deg)`,
                        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <RingSvg dialIdx={dialIdx} ringType="outer" />
                    </button>

                    {/* Inner Ring Rotor */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateRing(dialIdx, 'inner', 1);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        rotateRing(dialIdx, 'inner', -1);
                      }}
                      title={`${DIAL_NAMES[dialIdx]} Inner Ring — Click +1, Right-click -1`}
                      aria-label={`${DIAL_NAMES[dialIdx]} inner ring (${ABJAD_SYMBOLS[dialState[dialIdx].inner].name})`}
                      className="absolute rounded-full cursor-pointer transition-transform duration-300 hover:brightness-110 active:brightness-125 focus:outline-none"
                      style={{
                        inset: '23.5%',
                        zIndex: 3,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.85)',
                        transform: `rotate(${angles[dialIdx].inner}deg)`,
                        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <RingSvg dialIdx={dialIdx} ringType="inner" />
                    </button>

                    {/* Center Boss Pin */}
                    <div
                      className="relative w-[24%] h-[24%] rounded-full z-10 pointer-events-none flex items-center justify-center"
                      style={{
                        background: 'radial-gradient(circle at 35% 30%, #f7d98c 0%, #b58234 55%, #472e0f 100%)',
                        border: '2px solid #291807',
                        boxShadow: '0 3px 8px rgba(0,0,0,0.8), inset 0 1px 2px rgba(255,255,255,0.7)',
                      }}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          bothMatched ? 'bg-emerald-300 shadow-sm shadow-emerald-400' : 'bg-amber-950/70'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-amber-200/80 text-center max-w-md">
          Rotate the 8 concentric Abjad rings under each brass 12 o’clock pointer (click/tap to advance, right-click
          to reverse). When all four dials glow gold, the lid slides open to reveal Seal #07’s comic.
        </p>
      </div>

      {/* Persistent Prize Banner Once Seal #07 Is Unlocked */}
      {(isUnlocked || vaultUnlocked) && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Seal #07 Broken!</strong> The Seljuk Casket comic is ready to open.
            </span>
          </div>
          <a
            href={SELJUK_PRIZE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs shrink-0"
          >
            Open Comic (New Tab)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
};
