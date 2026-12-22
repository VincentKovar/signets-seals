import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  ScrollText,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type Side = 'white' | 'black';
type Shape = 'circle' | 'triangle' | 'square' | 'pyramid';
type Difficulty = 'apprentice' | 'scholar';
type Phase = 'select' | 'targeting' | 'captures' | 'post-move-none' | 'ai-thinking' | 'over';

interface Piece {
  id: string;
  side: Side;
  shape: Shape;
  value: number;
  moveDist: number;
  r: number;
  c: number;
  alive: boolean;
}

interface CapturedPiece {
  id: string;
  shape: Shape;
  value: number;
  side: Side;
}

interface GameState {
  board: Array<Array<string | null>>;
  pieces: Record<string, Piece>;
  turn: Side;
  capturedByWhite: CapturedPiece[];
  capturedByBlack: CapturedPiece[];
  winner: Side | 'draw' | null;
  winReason: string | null;
}

interface LegalTarget {
  r: number;
  c: number;
  type: 'move' | 'assault';
}

interface Move {
  pieceId: string;
  toR: number;
  toC: number;
  type: 'move' | 'assault';
}

interface CaptureOpp {
  targetId: string;
  type: 'ambush' | 'siege' | 'sally';
  participants: string[];
  detail: string;
}

interface Tracker {
  counts: Record<string, number>;
  quiet: number;
  capTotal: number;
}

const SIZE = 8;
const FILES = 'abcdefgh';
const DIRS: Array<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const SHAPE_MOVE: Record<Shape, number> = { circle: 1, triangle: 2, square: 3, pyramid: 1 };
const DRAW_REPEAT = 3;
const DRAW_QUIET_PLIES = 80;

function squareName(r: number, c: number): string {
  return `${FILES[c]}${8 - r}`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function describePiece(p: Pick<Piece, 'shape' | 'value'>): string {
  return `${capitalize(p.shape)} ${p.value}`;
}

function withArticle(kind: string): string {
  return `${kind === 'arithmetic' ? 'an ' : 'a '}${kind}`;
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
}

function otherSide(side: Side): Side {
  return side === 'white' ? 'black' : 'white';
}

function initialState(): GameState {
  const state: GameState = {
    board: Array.from({ length: SIZE }, () => Array<string | null>(SIZE).fill(null)),
    pieces: {},
    turn: 'white',
    capturedByWhite: [],
    capturedByBlack: [],
    winner: null,
    winReason: null,
  };
  const whiteRow: Array<[Shape, number]> = [
    ['circle', 2],
    ['triangle', 14],
    ['square', 18],
    ['pyramid', 36],
    ['square', 34],
    ['triangle', 12],
    ['circle', 8],
    ['circle', 10],
  ];
  const blackRow: Array<[Shape, number]> = [
    ['circle', 7],
    ['triangle', 15],
    ['square', 17],
    ['pyramid', 36],
    ['square', 19],
    ['triangle', 12],
    ['circle', 11],
    ['circle', 13],
  ];
  whiteRow.forEach(([shape, value], c) => {
    const id = `w${c + 1}`;
    state.pieces[id] = { id, side: 'white', shape, value, moveDist: SHAPE_MOVE[shape], r: 7, c, alive: true };
    state.board[7][c] = id;
  });
  blackRow.forEach(([shape, value], c) => {
    const id = `b${c + 1}`;
    state.pieces[id] = { id, side: 'black', shape, value, moveDist: SHAPE_MOVE[shape], r: 0, c, alive: true };
    state.board[0][c] = id;
  });
  return state;
}

function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

function pieceAt(state: GameState, r: number, c: number): Piece | null {
  const id = state.board[r][c];
  return id ? state.pieces[id] : null;
}

function livingPieces(state: GameState, side: Side): Piece[] {
  return Object.values(state.pieces).filter((p) => p.alive && p.side === side);
}

function getLegalMoves(state: GameState, pieceId: string): LegalTarget[] {
  const piece = state.pieces[pieceId];
  const moves: LegalTarget[] = [];
  if (!piece || !piece.alive) return moves;
  const d = piece.moveDist;
  for (const [dr, dc] of DIRS) {
    let blocked = false;
    for (let step = 1; step < d; step++) {
      const pr = piece.r + dr * step;
      const pc = piece.c + dc * step;
      if (!inBounds(pr, pc) || state.board[pr][pc] !== null) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    const tr = piece.r + dr * d;
    const tc = piece.c + dc * d;
    if (!inBounds(tr, tc)) continue;
    const occ = pieceAt(state, tr, tc);
    if (!occ) moves.push({ r: tr, c: tc, type: 'move' });
    else if (occ.side !== piece.side && occ.value === piece.value) {
      moves.push({ r: tr, c: tc, type: 'assault' });
    }
  }
  return moves;
}

function getAllLegalMoves(state: GameState, side: Side): Move[] {
  const out: Move[] = [];
  for (const p of livingPieces(state, side)) {
    for (const m of getLegalMoves(state, p.id)) {
      out.push({ pieceId: p.id, toR: m.r, toC: m.c, type: m.type });
    }
  }
  return out;
}

function removePiece(state: GameState, targetId: string, capturingSide: Side): void {
  const target = state.pieces[targetId];
  if (!target || !target.alive) return;
  target.alive = false;
  state.board[target.r][target.c] = null;
  const tray = capturingSide === 'white' ? state.capturedByWhite : state.capturedByBlack;
  tray.push({ id: target.id, shape: target.shape, value: target.value, side: target.side });
}

function applyMove(state: GameState, pieceId: string, toR: number, toC: number): { assaultedId: string | null } {
  const piece = state.pieces[pieceId];
  let assaultedId: string | null = null;
  const occ = pieceAt(state, toR, toC);
  if (occ && occ.side !== piece.side) {
    assaultedId = occ.id;
    removePiece(state, occ.id, piece.side);
  }
  state.board[piece.r][piece.c] = null;
  piece.r = toR;
  piece.c = toC;
  state.board[toR][toC] = piece.id;
  return { assaultedId };
}

function adjacentOwn(state: GameState, r: number, c: number, side: Side): Piece[] {
  const out: Piece[] = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (!inBounds(nr, nc)) continue;
    const p = pieceAt(state, nr, nc);
    if (p && p.side === side) out.push(p);
  }
  return out;
}

function popcount(x: number): number {
  let c = 0;
  while (x) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

function findAmbushes(state: GameState, side: Side): CaptureOpp[] {
  const results: CaptureOpp[] = [];
  for (const e of livingPieces(state, otherSide(side))) {
    const own = adjacentOwn(state, e.r, e.c, side);
    if (own.length < 2) continue;
    const n = own.length;
    let bestSum: Piece[] | null = null;
    let bestProduct: Piece[] | null = null;
    for (let mask = 1; mask < 1 << n; mask++) {
      const bits = popcount(mask);
      if (bits < 2) continue;
      let sum = 0;
      const chosen: Piece[] = [];
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) {
          sum += own[i].value;
          chosen.push(own[i]);
        }
      }
      if (sum === e.value && !bestSum) bestSum = chosen;
      if (bits === 2 && chosen[0] && chosen[1] && chosen[0].value * chosen[1].value === e.value && !bestProduct) {
        bestProduct = chosen;
      }
    }
    const participants = bestSum || bestProduct;
    if (participants) {
      const detail = `${participants.map((p) => p.value).join(bestSum ? ' + ' : ' × ')} = ${e.value}`;
      results.push({ targetId: e.id, type: 'ambush', participants: participants.map((p) => p.id), detail });
    }
  }
  return results;
}

function findSieges(state: GameState, side: Side): CaptureOpp[] {
  const results: CaptureOpp[] = [];
  const orth: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const e of livingPieces(state, otherSide(side))) {
    const neighbors = orth
      .map(([dr, dc]) => [e.r + dr, e.c + dc] as [number, number])
      .filter(([nr, nc]) => inBounds(nr, nc));
    if (neighbors.length === 0) continue;
    const allOwn = neighbors.every(([nr, nc]) => {
      const occ = pieceAt(state, nr, nc);
      return Boolean(occ && occ.side === side);
    });
    if (allOwn) {
      results.push({
        targetId: e.id,
        type: 'siege',
        participants: neighbors.map(([nr, nc]) => pieceAt(state, nr, nc)!.id),
        detail: 'Surrounded on all sides',
      });
    }
  }
  return results;
}

function findSallies(state: GameState, side: Side): CaptureOpp[] {
  const results: CaptureOpp[] = [];
  const own = livingPieces(state, side);
  const enemies = livingPieces(state, otherSide(side));
  for (const p of own) {
    for (const e of enemies) {
      const dr = e.r - p.r;
      const dc = e.c - p.c;
      const sameRow = dr === 0;
      const sameCol = dc === 0;
      const sameDiag = Math.abs(dr) === Math.abs(dc);
      if (!sameRow && !sameCol && !sameDiag) continue;
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      if (steps === 0) continue;
      const stepR = dr === 0 ? 0 : dr / steps;
      const stepC = dc === 0 ? 0 : dc / steps;
      let blocked = false;
      for (let s = 1; s < steps; s++) {
        if (state.board[p.r + stepR * s][p.c + stepC * s] !== null) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      const distance = steps + 1;
      let hit: string | null = null;
      if (p.value * distance === e.value) hit = `${p.value} × ${distance} = ${e.value}`;
      else if (distance > 0 && p.value % distance === 0 && p.value / distance === e.value) {
        hit = `${p.value} ÷ ${distance} = ${e.value}`;
      }
      if (hit) results.push({ targetId: e.id, type: 'sally', participants: [p.id], detail: hit });
    }
  }
  return results;
}

function findCaptureOpportunities(state: GameState, side: Side): CaptureOpp[] {
  const all = [...findAmbushes(state, side), ...findSieges(state, side), ...findSallies(state, side)];
  const seen = new Set<string>();
  return all.filter((opp) => {
    if (seen.has(opp.targetId)) return false;
    seen.add(opp.targetId);
    return true;
  });
}

function checkElimination(state: GameState): Side | null {
  if (livingPieces(state, 'black').length === 0) return 'white';
  if (livingPieces(state, 'white').length === 0) return 'black';
  return null;
}

function opponentHalf(side: Side, r: number): boolean {
  return side === 'white' ? r <= 3 : r >= 4;
}

function orderCollinear(p1: Piece, p2: Piece, p3: Piece): [Piece, Piece, Piece] | null {
  const pts = [p1, p2, p3];
  const perms: Array<[number, number, number]> = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
  ];
  for (const [i, j, k] of perms) {
    const a = pts[i];
    const b = pts[j];
    const c = pts[k];
    const dr1 = b.r - a.r;
    const dc1 = b.c - a.c;
    const dr2 = c.r - b.r;
    const dc2 = c.c - b.c;
    if (dr1 === dr2 && dc1 === dc2 && !(dr1 === 0 && dc1 === 0)) {
      if (dr1 === 0 || dc1 === 0 || Math.abs(dr1) === Math.abs(dc1)) return [a, b, c];
    }
  }
  return null;
}

function progressionKind(a: number, b: number, c: number): 'arithmetic' | 'geometric' | 'harmonic' | null {
  if (b - a === c - b) return 'arithmetic';
  if (b * b === a * c) return 'geometric';
  if (b * (a + c) === 2 * a * c) return 'harmonic';
  return null;
}

function checkTriumph(
  state: GameState,
  side: Side
): { pieces: string[]; kind: 'arithmetic' | 'geometric' | 'harmonic'; values: number[] } | null {
  const pieces = livingPieces(state, side).filter((p) => opponentHalf(side, p.r));
  const n = pieces.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      for (let k = j + 1; k < n; k++) {
        const triple = orderCollinear(pieces[i], pieces[j], pieces[k]);
        if (!triple) continue;
        const kind = progressionKind(triple[0].value, triple[1].value, triple[2].value);
        if (kind) {
          return {
            pieces: triple.map((p) => p.id),
            kind,
            values: triple.map((p) => p.value),
          };
        }
      }
    }
  }
  return null;
}

function materialValue(state: GameState, side: Side): number {
  return livingPieces(state, side).reduce((s, p) => s + p.value, 0);
}

function evaluate(state: GameState, side: Side): number {
  const opp = otherSide(side);
  let score = materialValue(state, side) - materialValue(state, opp);
  for (const p of livingPieces(state, side)) {
    if (opponentHalf(side, p.r)) score += 1.5;
    score += 0.4 * (side === 'white' ? 7 - p.r : p.r);
  }
  const elim = checkElimination(state);
  if (elim === side) score += 10000;
  if (elim === opp) score -= 10000;
  if (checkTriumph(state, side)) score += 5000;
  return score;
}

function playMoveWithCaptures(state: GameState, move: Move): GameState {
  applyMove(state, move.pieceId, move.toR, move.toC);
  const side = state.pieces[move.pieceId].side;
  let guard = 0;
  while (guard++ < 20) {
    const opps = findCaptureOpportunities(state, side);
    if (opps.length === 0) break;
    removePiece(state, opps[0].targetId, side);
    if (checkElimination(state)) break;
  }
  return state;
}

function findHarmonyThreats(state: GameState, side: Side) {
  const out: Array<{ move: Move; kind: string; pieces: string[]; values: number[] }> = [];
  for (const m of getAllLegalMoves(state, side)) {
    const s2 = cloneState(state);
    playMoveWithCaptures(s2, m);
    const tri = checkTriumph(s2, side);
    if (tri) out.push({ move: m, kind: tri.kind, pieces: tri.pieces, values: tri.values });
  }
  return out;
}

function positionKey(state: GameState, sideToMove: Side): string {
  return `${sideToMove}:${state.board.map((row) => row.map((id) => id || '-').join(',')).join('|')}`;
}

function newTracker(state: GameState): Tracker {
  return { counts: { [positionKey(state, 'white')]: 1 }, quiet: 0, capTotal: 0 };
}

function recordPosition(tracker: Tracker, state: GameState, sideToMove: Side): 'repetition' | 'quiet' | null {
  const total = state.capturedByWhite.length + state.capturedByBlack.length;
  if (total !== tracker.capTotal) {
    tracker.capTotal = total;
    tracker.quiet = 0;
  } else {
    tracker.quiet += 1;
  }
  const key = positionKey(state, sideToMove);
  tracker.counts[key] = (tracker.counts[key] || 0) + 1;
  if (tracker.counts[key] >= DRAW_REPEAT) return 'repetition';
  if (tracker.quiet >= DRAW_QUIET_PLIES) return 'quiet';
  return null;
}

function sampleArray<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function chooseAIMove(
  state: GameState,
  side: Side,
  opts: { depth?: number; randomness?: number; counts?: Record<string, number> } = {}
): Move | null {
  const depth = opts.depth ?? 2;
  const randomness = opts.randomness ?? 0;
  const moves = getAllLegalMoves(state, side);
  if (moves.length === 0) return null;

  const scored = moves.map((m) => {
    const s2 = cloneState(state);
    playMoveWithCaptures(s2, m);
    let score: number;
    if (checkElimination(s2) || checkTriumph(s2, side)) {
      score = evaluate(s2, side);
    } else if (depth > 1) {
      const oppMoves = getAllLegalMoves(s2, otherSide(side));
      const sample = oppMoves.length > 40 ? sampleArray(oppMoves, 40) : oppMoves;
      let worst = sample.length === 0 ? 0 : -Infinity;
      for (const om of sample) {
        const s3 = cloneState(s2);
        playMoveWithCaptures(s3, om);
        const oppScore = evaluate(s3, otherSide(side));
        if (oppScore > worst) worst = oppScore;
      }
      score = evaluate(s2, side) - worst * 0.5;
    } else {
      score = evaluate(s2, side);
    }
    if (opts.counts) {
      const seen = opts.counts[positionKey(s2, otherSide(side))] || 0;
      score -= 30 * seen;
    }
    return { move: m, score };
  });

  scored.sort((a, b) => b.score - a.score);
  if (randomness > 0 && scored.length > 1) {
    const top = scored[0].score;
    const margin = Math.max(2, Math.abs(top) * 0.15);
    const pool = scored.filter((s) => s.score >= top - margin);
    if (Math.random() < randomness && pool.length > 1) {
      return pool[Math.floor(Math.random() * pool.length)].move;
    }
  }
  return scored[0].move;
}

const PieceSvg: React.FC<{ side: Side; shape: Shape; value: number; mini?: boolean }> = ({
  side,
  shape,
  value,
  mini = false,
}) => {
  const fill = side === 'white' ? 'url(#rithmoGold)' : 'url(#rithmoOx)';
  const rim = side === 'white' ? '#2b2118' : '#140708';
  const ln = side === 'white' ? '#5a3d0e' : '#f2dfa5';

  const plaqueClass =
    shape === 'triangle'
      ? mini
        ? 'w-[54%] h-[54%] top-[36%] left-[23%]'
        : 'w-[46%] h-[46%] top-[40%] left-[27%]'
      : shape === 'pyramid'
      ? mini
        ? 'w-[54%] h-[54%] top-[30%] left-[23%]'
        : 'w-[48%] h-[48%] top-[33%] left-[26%]'
      : 'w-[58%] h-[58%]';

  return (
    <div className={`relative flex items-center justify-center ${mini ? 'w-7 h-7' : 'w-[84%] h-[84%]'}`}>
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full overflow-visible drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
      >
        {shape === 'circle' && (
          <>
            <circle cx="50" cy="50" r="46" fill={fill} stroke={rim} strokeWidth="3" />
            <circle cx="50" cy="50" r="39" fill="none" stroke={ln} strokeWidth="1.5" opacity="0.85" />
            {Array.from({ length: 16 }).map((_, i) => {
              const ang = (i * Math.PI) / 8;
              return (
                <circle
                  key={i}
                  cx={(50 + 42.6 * Math.cos(ang)).toFixed(1)}
                  cy={(50 + 42.6 * Math.sin(ang)).toFixed(1)}
                  r="1.5"
                  fill={ln}
                  opacity="0.9"
                />
              );
            })}
            <ellipse cx="36" cy="26" rx="22" ry="8" fill="#fff" opacity="0.17" transform="rotate(-22 36 26)" />
          </>
        )}
        {shape === 'triangle' && (
          <>
            <polygon points="50,8 4,92 96,92" fill={fill} stroke={rim} strokeWidth="3" strokeLinejoin="round" />
            <polygon
              points="50,17 11.4,87.5 88.6,87.5"
              fill="none"
              stroke={ln}
              strokeWidth="1.5"
              strokeLinejoin="round"
              opacity="0.85"
            />
            <circle cx="50" cy="23" r="2" fill={ln} />
            <circle cx="17" cy="83" r="2" fill={ln} />
            <circle cx="83" cy="83" r="2" fill={ln} />
            <polygon points="50,12 38,33 50,28" fill="#fff" opacity="0.15" />
          </>
        )}
        {shape === 'square' && (
          <>
            <rect x="5" y="5" width="90" height="90" rx="8" fill={fill} stroke={rim} strokeWidth="3" />
            <rect x="13" y="13" width="74" height="74" rx="4" fill="none" stroke={ln} strokeWidth="1.5" opacity="0.85" />
            <circle cx="9" cy="9" r="2.2" fill={ln} />
            <circle cx="91" cy="9" r="2.2" fill={ln} />
            <circle cx="9" cy="91" r="2.2" fill={ln} />
            <circle cx="91" cy="91" r="2.2" fill={ln} />
            <ellipse cx="36" cy="26" rx="22" ry="8" fill="#fff" opacity="0.17" transform="rotate(-22 36 26)" />
          </>
        )}
        {shape === 'pyramid' && (
          <>
            <polygon points="32,10 68,10 95,92 5,92" fill={fill} stroke={rim} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="23.4,36 76.6,36 85.1,62 14.9,62" fill="#000" opacity="0.14" />
            <line x1="23.4" y1="36" x2="76.6" y2="36" stroke={ln} strokeWidth="1.5" opacity="0.9" />
            <line x1="14.9" y1="62" x2="85.1" y2="62" stroke={ln} strokeWidth="1.5" opacity="0.9" />
            <circle cx="50" cy="6.5" r="3.6" fill={fill} stroke={rim} strokeWidth="1.6" />
            <polygon points="32,10 44,10 30,60 10,92 5,92" fill="#fff" opacity="0.10" />
          </>
        )}
      </svg>
      <div
        className={`absolute rounded-full border border-stone-900/55 flex items-center justify-center shadow-xs ${plaqueClass}`}
        style={{ background: 'radial-gradient(circle at 35% 30%, #fbf3dc, #e7d6a8 70%, #cdb583)' }}
      >
        <span
          className={`font-bold text-stone-900 leading-none select-none ${
            mini ? 'text-[9px]' : shape === 'circle' || shape === 'square' ? 'text-[11px] sm:text-xs' : 'text-[9px] sm:text-[10px]'
          }`}
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          {value}
        </span>
      </div>
    </div>
  );
};

interface RithmomachiaChamberProps {
  vaultUnlocked: boolean;
  onSolved: () => void;
  resetSignal?: number;
}

export const RithmomachiaChamber: React.FC<RithmomachiaChamberProps> = ({
  vaultUnlocked,
  onSolved,
  resetSignal = 0,
}) => {
  const [game, setGame] = useState<GameState>(() => initialState());
  const [phase, setPhase] = useState<Phase>('select');
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<LegalTarget[]>([]);
  const [captureOpps, setCaptureOpps] = useState<CaptureOpp[]>([]);
  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [threatIds, setThreatIds] = useState<{ pieceIds: string[]; destR: number; destC: number } | null>(null);
  const [harmonyHighlight, setHarmonyHighlight] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>('apprentice');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [statusText, setStatusText] = useState('Your move: select one of your gold pieces.');
  const [logs, setLogs] = useState<string[]>([
    'A new match begins. You lead the gold army (mostly even); the automaton leads oxblood (mostly odd).',
  ]);

  const trackerRef = useRef<Tracker>(newTracker(game));
  const gameRef = useRef<GameState>(game);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const autoEndTimerRef = useRef<number | null>(null);
  const onSolvedFiredRef = useRef(false);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  const clearTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (autoEndTimerRef.current !== null) {
      window.clearTimeout(autoEndTimerRef.current);
      autoEndTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const playTone = useCallback(
    (kind: 'move' | 'capture' | 'assault' | 'hint' | 'warn' | 'win' | 'lose') => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        if (!audioCtxRef.current) {
          const Ctor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (Ctor) audioCtxRef.current = new Ctor();
        }
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const now = ctx.currentTime;
        const notes: Record<string, Array<[number, number, number, OscillatorType]>> = {
          move: [[392, 0, 0.14, 'triangle']],
          capture: [
            [293.66, 0, 0.25, 'sine'],
            [440, 0.06, 0.28, 'triangle'],
          ],
          assault: [
            [146.83, 0, 0.22, 'sawtooth'],
            [220, 0.08, 0.25, 'triangle'],
          ],
          hint: [
            [440, 0, 0.14, 'sine'],
            [587.33, 0.09, 0.18, 'sine'],
          ],
          warn: [
            [293.66, 0, 0.25, 'sine'],
            [207.65, 0.04, 0.3, 'sine'],
          ],
          win: [
            [293.66, 0, 0.35, 'triangle'],
            [349.23, 0.11, 0.35, 'triangle'],
            [440, 0.22, 0.4, 'triangle'],
            [587.33, 0.33, 0.6, 'sine'],
          ],
          lose: [
            [440, 0, 0.25, 'triangle'],
            [349.23, 0.16, 0.25, 'triangle'],
            [293.66, 0.32, 0.5, 'sine'],
          ],
        };
        for (const [freq, offset, dur, type] of notes[kind] || []) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.001, now + offset);
          gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + dur + 0.04);
        }
      } catch {
        // Ignore blocked audio
      }
    },
    [soundEnabled]
  );

  const pushLog = useCallback((msg: string) => {
    setLogs((prev) => [...prev.slice(-24), msg]);
  }, []);

  const finishGame = useCallback(
    (state: GameState, winner: Side | 'draw', reason: string, triPieces: string[] = []) => {
      clearTimers();
      state.winner = winner;
      state.winReason = reason;
      setGame(state);
      setPhase('over');
      setSelectedPieceId(null);
      setLegalMoves([]);
      setCaptureOpps([]);
      setHintMove(null);
      setThreatIds(null);
      setHarmonyHighlight(triPieces);
      setStatusText(
        winner === 'white'
          ? `Victory! ${reason}`
          : winner === 'black'
          ? `Defeat. ${reason}`
          : `Draw: ${reason}`
      );
      pushLog(reason);
      if (winner === 'white') {
        playTone('win');
        if (!onSolvedFiredRef.current) {
          onSolvedFiredRef.current = true;
          onSolved();
        }
      } else {
        playTone('lose');
      }
    },
    [clearTimers, onSolved, playTone, pushLog]
  );

  const checkWinNow = useCallback(
    (state: GameState, side: Side): boolean => {
      const elim = checkElimination(state);
      if (elim) {
        finishGame(
          state,
          elim,
          elim === 'white'
            ? 'Every oxblood piece has been captured. Seal #03 yields!'
            : 'Every gold piece has been captured.'
        );
        return true;
      }
      const tri = checkTriumph(state, side);
      if (tri) {
        const who = side === 'white' ? 'Your gold army' : 'The oxblood army';
        finishGame(
          state,
          side,
          `${who} formed ${withArticle(tri.kind)} Harmony (${tri.values.join(', ')}) beyond the gold line!`,
          tri.pieces
        );
        return true;
      }
      return false;
    },
    [finishGame]
  );

  const runAITurn = useCallback(() => {
    setPhase('ai-thinking');
    setSelectedPieceId(null);
    setLegalMoves([]);
    setCaptureOpps([]);
    setHintMove(null);
    setStatusText('The oxblood automaton ponders its numbers...');

    aiTimerRef.current = window.setTimeout(() => {
      const next = cloneState(gameRef.current);
      const opts =
        difficulty === 'apprentice'
          ? { depth: 1, randomness: 0.45, counts: trackerRef.current.counts }
          : { depth: 2, randomness: 0.08, counts: trackerRef.current.counts };
      const move = chooseAIMove(next, 'black', opts);
      if (!move) {
        finishGame(next, 'white', 'The oxblood army has no legal moves left. Victory!');
        return;
      }
      const mover = next.pieces[move.pieceId];
      const fromSq = squareName(mover.r, mover.c);
      const res = applyMove(next, move.pieceId, move.toR, move.toC);
      if (res.assaultedId) {
        playTone('assault');
        pushLog(`Oxblood ${describePiece(mover)} (${fromSq} → ${squareName(move.toR, move.toC)}) assaulted your piece!`);
      } else {
        playTone('move');
        pushLog(`Oxblood ${describePiece(mover)} moved ${fromSq} → ${squareName(move.toR, move.toC)}.`);
      }

      if (checkWinNow(next, 'black')) return;

      let guard = 0;
      while (guard++ < 10) {
        const opps = findCaptureOpportunities(next, 'black');
        if (opps.length === 0) break;
        const target = next.pieces[opps[0].targetId];
        removePiece(next, opps[0].targetId, 'black');
        playTone('capture');
        pushLog(`Oxblood captured your ${describePiece(target)} via ${opps[0].type} (${opps[0].detail}).`);
        if (checkWinNow(next, 'black')) return;
      }

      const draw = recordPosition(trackerRef.current, next, 'white');
      if (draw) {
        finishGame(
          next,
          'draw',
          draw === 'repetition' ? 'Threefold repetition ended the match in a draw.' : 'Forty quiet moves ended in a draw.'
        );
        return;
      }

      next.turn = 'white';
      setGame(next);

      const threats = findHarmonyThreats(next, 'black');
      if (threats.length > 0) {
        const t = threats[0];
        setThreatIds({ pieceIds: t.pieces, destR: t.move.toR, destC: t.move.toC });
        playTone('warn');
        setStatusText(`Warning: Oxblood threatens a ${t.kind} Harmony (${t.values.join(', ')})!`);
      } else {
        setThreatIds(null);
        setStatusText('Your move: select one of your gold pieces.');
      }

      if (getAllLegalMoves(next, 'white').length === 0) {
        finishGame(next, 'black', 'You have no legal moves left.');
        return;
      }
      setPhase('select');
    }, 520);
  }, [checkWinNow, difficulty, finishGame, playTone, pushLog]);

  const endPlayerTurn = useCallback(() => {
    clearTimers();
    const next = cloneState(gameRef.current);
    const draw = recordPosition(trackerRef.current, next, 'black');
    if (draw) {
      finishGame(
        next,
        'draw',
        draw === 'repetition' ? 'Threefold repetition ended the match in a draw.' : 'Forty quiet moves ended in a draw.'
      );
      return;
    }
    next.turn = 'black';
    setGame(next);
    setCaptureOpps([]);
    runAITurn();
  }, [clearTimers, finishGame, runAITurn]);

  const handleReset = useCallback(() => {
    clearTimers();
    const fresh = initialState();
    trackerRef.current = newTracker(fresh);
    setGame(fresh);
    setPhase('select');
    setSelectedPieceId(null);
    setLegalMoves([]);
    setCaptureOpps([]);
    setHintMove(null);
    setThreatIds(null);
    setHarmonyHighlight([]);
    setStatusText('Your move: select one of your gold pieces.');
    setLogs([
      'A new match begins. You lead the gold army (mostly even); the automaton leads oxblood (mostly odd).',
    ]);
  }, [clearTimers]);

  const lastResetSignalRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal !== lastResetSignalRef.current) {
      lastResetSignalRef.current = resetSignal;
      handleReset();
    }
  }, [resetSignal, handleReset]);

  const handleHint = () => {
    if (phase !== 'select' && phase !== 'targeting') return;
    const best = chooseAIMove(gameRef.current, 'white', { depth: 2, randomness: 0 });
    if (!best) return;
    setHintMove(best);
    setSelectedPieceId(best.pieceId);
    setLegalMoves(getLegalMoves(gameRef.current, best.pieceId));
    setPhase('targeting');
    playTone('hint');
    const p = gameRef.current.pieces[best.pieceId];
    setStatusText(
      `Mathematician suggests ${describePiece(p)} → ${squareName(best.toR, best.toC)}${
        best.type === 'assault' ? ' (Assault!)' : ''
      }.`
    );
  };

  const handleSquareClick = (r: number, c: number) => {
    if (phase === 'ai-thinking' || phase === 'over' || phase === 'post-move-none') return;
    const curr = gameRef.current;
    const occ = pieceAt(curr, r, c);

    if (phase === 'captures') {
      if (occ) {
        const opp = captureOpps.find((o) => o.targetId === occ.id);
        if (opp) {
          const next = cloneState(curr);
          const victim = next.pieces[opp.targetId];
          removePiece(next, opp.targetId, 'white');
          playTone('capture');
          pushLog(`You captured ${describePiece(victim)} via ${opp.type} (${opp.detail})!`);
          if (checkWinNow(next, 'white')) return;
          const remaining = findCaptureOpportunities(next, 'white');
          setGame(next);
          setCaptureOpps(remaining);
          if (remaining.length === 0) {
            setPhase('post-move-none');
            setStatusText('All captures claimed! Passing turn...');
            autoEndTimerRef.current = window.setTimeout(endPlayerTurn, 520);
          } else {
            setStatusText(`Another capture is ready! Tap a glowing piece or End Turn.`);
          }
          return;
        }
      }
      return;
    }

    if (phase === 'targeting' && selectedPieceId) {
      const target = legalMoves.find((m) => m.r === r && m.c === c);
      if (target) {
        const next = cloneState(curr);
        const mover = next.pieces[selectedPieceId];
        const fromSq = squareName(mover.r, mover.c);
        const res = applyMove(next, selectedPieceId, r, c);
        setHintMove(null);
        setSelectedPieceId(null);
        setLegalMoves([]);
        setThreatIds(null);
        if (res.assaultedId) {
          playTone('assault');
          pushLog(`Your ${describePiece(mover)} (${fromSq} → ${squareName(r, c)}) assaulted the enemy!`);
        } else {
          playTone('move');
          pushLog(`Your ${describePiece(mover)} moved ${fromSq} → ${squareName(r, c)}.`);
        }
        if (checkWinNow(next, 'white')) return;
        const opps = findCaptureOpportunities(next, 'white');
        setGame(next);
        if (opps.length > 0) {
          setCaptureOpps(opps);
          setPhase('captures');
          setStatusText(`Capture available! Tap a glowing enemy piece (${opps[0].type.toUpperCase()}).`);
        } else {
          setCaptureOpps([]);
          setPhase('post-move-none');
          autoEndTimerRef.current = window.setTimeout(endPlayerTurn, 380);
        }
        return;
      }
    }

    if (occ && occ.side === 'white') {
      const moves = getLegalMoves(curr, occ.id);
      setSelectedPieceId(occ.id);
      setLegalMoves(moves);
      setHintMove(null);
      setPhase(moves.length > 0 ? 'targeting' : 'select');
      setStatusText(
        moves.length > 0
          ? `${describePiece(occ)} selected — moves exactly ${occ.moveDist} square${occ.moveDist > 1 ? 's' : ''}.`
          : `${describePiece(occ)} is blocked right now. Pick another piece.`
      );
    } else {
      setSelectedPieceId(null);
      setLegalMoves([]);
      setPhase('select');
    }
  };

  const capturableMap = useMemo(() => {
    const map: Record<string, CaptureOpp['type']> = {};
    for (const o of captureOpps) map[o.targetId] = o.type;
    return map;
  }, [captureOpps]);

  const whiteTotal = game.capturedByWhite.reduce((s, p) => s + p.value, 0);
  const blackTotal = game.capturedByBlack.reduce((s, p) => s + p.value, 0);

  return (
    <div className="space-y-4">
      {/* Shared SVG gradients for Rithmomachia pieces */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <radialGradient id="rithmoGold" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#f5de9a" />
            <stop offset="55%" stopColor="#c79535" />
            <stop offset="100%" stopColor="#6e4b14" />
          </radialGradient>
          <radialGradient id="rithmoOx" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#b0353e" />
            <stop offset="55%" stopColor="#6e1d24" />
            <stop offset="100%" stopColor="#2f0b0e" />
          </radialGradient>
        </defs>
      </svg>

      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#2B2118] border border-amber-700/60 px-4 py-2.5 text-amber-100">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              phase === 'ai-thinking' ? 'bg-rose-400 animate-pulse' : 'bg-amber-300'
            }`}
          />
          <span className="font-semibold text-amber-100">{statusText}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-lg overflow-hidden border border-amber-700/50 bg-stone-900">
            {(['apprentice', 'scholar'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                  difficulty === lvl ? 'bg-amber-600 text-stone-950' : 'text-amber-200 hover:bg-stone-800'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleHint}
            disabled={phase === 'ai-thinking' || phase === 'over' || phase === 'captures'}
            className="px-2.5 py-1 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 disabled:opacity-40 border border-emerald-500/40 text-emerald-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <Lightbulb className="w-3.5 h-3.5 text-emerald-300" />
            Hint
          </button>
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-amber-700/50 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            Rules
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            New
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-[11px] cursor-pointer"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Rules Primer */}
      {showRules && (
        <div className="rounded-xl bg-[#FAF3E0] border border-amber-700/40 p-4 text-xs text-stone-800 space-y-2.5 relative">
          <button
            type="button"
            onClick={() => setShowRules(false)}
            className="absolute top-3 right-3 text-stone-500 hover:text-stone-900 cursor-pointer"
            aria-label="Close rules"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="font-bold text-stone-900 text-sm">How to Play Rithmomachia (The Philosophers’ Game)</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 leading-relaxed">
            <div className="bg-white/75 rounded-lg p-2.5 border border-amber-900/15">
              <strong className="text-amber-900 block mb-0.5">1. Movement</strong>
              Every shape moves an <strong>exact</strong> distance in any of 8 directions (no jumping):{' '}
              <strong>Circle / Pyramid = 1</strong>, <strong>Triangle = 2</strong>, <strong>Square = 3</strong>.
            </div>
            <div className="bg-white/75 rounded-lg p-2.5 border border-amber-900/15">
              <strong className="text-rose-900 block mb-0.5">2. Captures</strong>
              <strong>Assault</strong> (land on equal value), <strong>Ambush</strong> (2+ adjacent allies sum/multiply to enemy),{' '}
              <strong>Siege</strong> (surround orthogonally), or <strong>Sally</strong> (value × or ÷ straight-line distance = enemy).
            </div>
            <div className="bg-white/75 rounded-lg p-2.5 border border-amber-900/15">
              <strong className="text-emerald-900 block mb-0.5">3. Victory (Seal #03)</strong>
              Eliminate every oxblood piece, <em>or</em> align 3 of your pieces across the gold midline in an{' '}
              <strong>Arithmetic</strong> (2,4,6), <strong>Geometric</strong> (2,6,18), or <strong>Harmonic</strong> progression.
            </div>
          </div>
        </div>
      )}

      {/* Main Board & Capture Trays */}
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-900/35 bg-[#F2E5C6] p-4 sm:p-5 shadow-inner">
        <div className="w-full max-w-[540px] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 bg-white/70 border border-amber-900/20 rounded-lg px-2.5 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C79535] border border-stone-900/60" />
            <span className="font-bold text-stone-900">Your Captures:</span>
            <span className="font-mono-nums font-bold text-amber-800">{whiteTotal}</span>
            <div className="flex items-center -space-x-1 ml-1">
              {game.capturedByWhite.slice(0, 5).map((p) => (
                <PieceSvg key={p.id} side={p.side} shape={p.shape} value={p.value} mini />
              ))}
            </div>
          </div>

          {phase === 'captures' && (
            <button
              type="button"
              onClick={endPlayerTurn}
              className="px-3 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white font-semibold cursor-pointer"
            >
              End Turn
            </button>
          )}

          <div className="flex items-center gap-2 bg-white/70 border border-amber-900/20 rounded-lg px-2.5 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6E1D24] border border-stone-900/60" />
            <span className="font-bold text-stone-900">Oxblood Captures:</span>
            <span className="font-mono-nums font-bold text-rose-900">{blackTotal}</span>
            <div className="flex items-center -space-x-1 ml-1">
              {game.capturedByBlack.slice(0, 5).map((p) => (
                <PieceSvg key={p.id} side={p.side} shape={p.shape} value={p.value} mini />
              ))}
            </div>
          </div>
        </div>

        {/* 8x8 Parchment Board with Gold Midline */}
        <div className="bg-[#3B2A1A] p-2.5 sm:p-3 rounded-xl border-2 border-[#6E4B14] shadow-xl w-full max-w-[520px]">
          <div className="grid grid-cols-[18px_1fr] gap-1.5 items-stretch">
            <div className="grid grid-rows-8 text-[10px] font-mono-nums text-amber-200/75 items-center justify-items-center select-none">
              {Array.from({ length: 8 }).map((_, r) => (
                <span key={r}>{8 - r}</span>
              ))}
            </div>

            <div className="grid grid-cols-8 aspect-square border border-[#6E4B14] rounded-sm overflow-hidden">
              {Array.from({ length: 64 }).map((_, idx) => {
                const r = Math.floor(idx / 8);
                const c = idx % 8;
                const id = game.board[r][c];
                const piece = id ? game.pieces[id] : null;
                const isLight = (r + c) % 2 === 0;
                const isSelected = Boolean(piece && piece.id === selectedPieceId);
                const target = legalMoves.find((m) => m.r === r && m.c === c);
                const capType = id ? capturableMap[id] : undefined;
                const isHintSrc = hintMove && hintMove.pieceId === id;
                const isHintDest = hintMove && hintMove.toR === r && hintMove.toC === c;
                const isThreatPiece = Boolean(id && threatIds?.pieceIds.includes(id));
                const isHarmony = Boolean(id && harmonyHighlight.includes(id));

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSquareClick(r, c)}
                    aria-label={`${squareName(r, c)}${piece ? ` ${piece.side} ${describePiece(piece)}` : ''}`}
                    className={`relative flex items-center justify-center transition-colors cursor-pointer ${
                      isLight ? 'bg-[#EEDFB8]' : 'bg-[#C9AD79]'
                    } ${r === 3 ? 'border-b-[3px] border-b-[#B8860B]' : ''} ${
                      isSelected ? 'ring-2 ring-inset ring-amber-500 bg-amber-200/90' : ''
                    } ${isHarmony ? 'ring-2 ring-inset ring-emerald-500 bg-emerald-200/80' : ''} ${
                      isThreatPiece ? 'ring-2 ring-inset ring-rose-600' : ''
                    } ${isHintSrc ? 'ring-2 ring-inset ring-emerald-500' : ''} ${
                      capType ? 'ring-[3px] ring-inset ring-[#B0353E]' : ''
                    }`}
                  >
                    {capType && (
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-0.5 z-20 px-1 py-px rounded bg-[#B0353E] text-[8px] font-bold tracking-wide text-amber-50 uppercase leading-none shadow-xs">
                        {capType}
                      </span>
                    )}
                    {target && target.type === 'move' && (
                      <span
                        className={`absolute w-3.5 h-3.5 rounded-full pointer-events-none z-10 ${
                          isHintDest
                            ? 'bg-emerald-500 ring-2 ring-emerald-200'
                            : 'bg-emerald-700/70 ring-2 ring-white/60'
                        }`}
                      />
                    )}
                    {target && target.type === 'assault' && (
                      <span className="absolute inset-1 rounded-sm border-2 border-dashed border-[#B0353E] pointer-events-none z-10" />
                    )}
                    {piece && <PieceSvg side={piece.side} shape={piece.shape} value={piece.value} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-[18px_1fr] gap-1.5 mt-1">
            <span />
            <div className="grid grid-cols-8 text-[10px] font-mono-nums text-amber-200/75 justify-items-center select-none">
              {FILES.split('').map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Chronicle Move Log */}
        <div className="w-full max-w-[540px] rounded-xl bg-amber-50/85 border border-amber-900/20 px-3.5 py-2.5 max-h-24 overflow-y-auto text-[11px] text-stone-700 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-900/75">
            <ScrollText className="w-3 h-3" />
            Match Chronicle
          </div>
          {logs.slice(-4).map((line, i) => (
            <div key={`${i}-${line.slice(0, 12)}`} className={i === logs.slice(-4).length - 1 ? 'font-semibold text-stone-900' : ''}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* Victory / Unlocked Banner */}
      {(phase === 'over' && game.winner === 'white') || vaultUnlocked ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-950">
            {phase === 'over' && game.winner === 'white' ? (
              <Trophy className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span>
              <strong>Seal #03 Broken!</strong>{' '}
              {game.winner === 'white' ? game.winReason : 'You have mastered the Philosophers’ Game in the Vault Atlas.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            Play Again
          </button>
        </div>
      ) : phase === 'over' ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-amber-950">{game.winReason}</span>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            Rematch
          </button>
        </div>
      ) : null}
    </div>
  );
};
