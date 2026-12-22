import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  CheckCircle2,
  Moon,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface FortuneItem {
  text: string;
  audio: string;
}

const FORTUNES: FortuneItem[] = [
  {
    text: 'Thou shalt not perish until thou hast sung mass at Jerusalem. Mark well, traveler, which Jerusalem is meant; there are more than one, and the Head is a poor liar.',
    audio: '/audio/brazen-head/fortune-01.m4a',
  },
  {
    text: 'I was schooled among the Saracens, who count the stars better than kings count coin. The stars say yea, but not before the third moon wanes.',
    audio: '/audio/brazen-head/fortune-02.m4a',
  },
  {
    text: 'Time is. Time was. Time is past. Seize thy hour, pilgrim, ere the brass grows cold.',
    audio: '/audio/brazen-head/fortune-03.m4a',
  },
  {
    text: 'Seven years was I forged and seven more I slept. Patience: that which thou seekest keeps its own long hours.',
    audio: '/audio/brazen-head/fortune-04.m4a',
  },
  {
    text: 'A wall of brass shall rise about thy house, yet it must be built of deeds and not of hope. Lay the first stone on the morrow.',
    audio: '/audio/brazen-head/fortune-05.m4a',
  },
  {
    text: 'The Knights of the Temple kept a head such as I, and kept their counsel also. Do likewise; a secret told is a coin spent.',
    audio: '/audio/brazen-head/fortune-06.m4a',
  },
  {
    text: 'The ichor rises in my vessel, the cams turn true, and the answer is yea. Yet beware the one who smiles and holds the key.',
    audio: '/audio/brazen-head/fortune-07.m4a',
  },
  {
    text: 'Mercury hangs low in the house of the Scales. Settle thy debts, forgive a rival, and the road shall open before thee.',
    audio: '/audio/brazen-head/fortune-08.m4a',
  },
  {
    text: 'Trust not the watchman who sleeps at his post. The hour of thy truth passes while he dreams, and brass, once broken, speaks no more.',
    audio: '/audio/brazen-head/fortune-09.m4a',
  },
  {
    text: 'A fountain sings in a garden thou hast not yet seen. Thither wilt thou go before the year is out, and be glad of it.',
    audio: '/audio/brazen-head/fortune-10.m4a',
  },
  {
    text: 'Not all that is spoken by a head of brass is true, nor all that is spoken by a head of flesh. Weigh both upon the balance of thine own heart.',
    audio: '/audio/brazen-head/fortune-11.m4a',
  },
  {
    text: 'The astrolabe turns and the rete aligns: what thou fearest is smaller than its shadow. Go forth.',
    audio: '/audio/brazen-head/fortune-12.m4a',
  },
];

function shuffleIndices(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getSkyLine(): string {
  const d = new Date();
  const v = (d.getMonth() + 1) * 100 + d.getDate();
  const starts: Array<[number, string]> = [
    [120, 'Aquarius'],
    [219, 'Pisces'],
    [321, 'Aries'],
    [420, 'Taurus'],
    [521, 'Gemini'],
    [621, 'Cancer'],
    [723, 'Leo'],
    [823, 'Virgo'],
    [923, 'Libra'],
    [1023, 'Scorpio'],
    [1122, 'Sagittarius'],
    [1222, 'Capricorn'],
  ];
  let sign = 'Capricorn';
  for (const [s, name] of starts) {
    if (v >= s) sign = name;
  }
  const ruler = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][d.getDay()];
  return `Sun in ${sign} · Day of ${ruler}`;
}

function canvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function octagram(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
    const b = (((i + 3) % 8) / 8) * Math.PI * 2 - Math.PI / 8;
    ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r);
  }
  ctx.stroke();
}

function drawFrieze(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#2b2216';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#a98532';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  for (let k = 0; k < 2; k++) {
    const cx = (k + 0.5) * (w / 2);
    const cy = h / 2;
    octagram(ctx, cx, cy, h * 0.4);
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.43, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawChain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#1c1712';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#9a7c3e';
  ctx.lineWidth = 2;
  const s = w / 8;
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 8; x++) {
      ctx.beginPath();
      ctx.arc(x * s + (y % 2 ? s / 2 : 0), y * s * 0.8, s * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawAstrolabe(ctx: CanvasRenderingContext2D, w: number): void {
  const c = w / 2;
  ctx.clearRect(0, 0, w, w);
  ctx.strokeStyle = 'rgba(212,175,55,0.75)';
  ctx.lineWidth = 3;
  [c - 8, c - 40, c - 92, c * 0.6, c * 0.36, c * 0.12].forEach((r) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 360; i += 2) {
    const a = (i * Math.PI) / 180;
    const long = i % 10 === 0;
    const r1 = c - 40;
    const r2 = c - (long ? 14 : 24);
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * c * 0.36, c + Math.sin(a) * c * 0.36);
    ctx.lineTo(c + Math.cos(a) * (c - 92), c + Math.sin(a) * (c - 92));
    ctx.stroke();
  }
  ctx.lineWidth = 2.5;
  octagram(ctx, c, c, c * 0.6);
  ctx.beginPath();
  ctx.arc(c + c * 0.12, c - c * 0.06, c * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(c - c * 0.1, c + c * 0.1, c * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(c - (c - 92), c);
  ctx.lineTo(c + (c - 92), c);
  ctx.stroke();
}

function softSprite(): THREE.CanvasTexture {
  return canvasTex(64, 64, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
}

function makeGear(r: number, teeth: number, thick: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, thick, 32), mat));
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.BoxGeometry(r * 0.28, thick, r * 0.2), mat);
    t.position.set(Math.cos(a) * r * 1.08, 0, Math.sin(a) * r * 1.08);
    t.rotation.y = -a;
    g.add(t);
  }
  return g;
}

function starShape(n: number, ro: number, ri: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return s;
}

function pointedArchPoints(halfW: number, y0: number, yBot: number, c: number, steps: number): THREE.Vector3[] {
  const R = halfW + c;
  const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  const pts: THREE.Vector3[] = [];
  for (let y = yBot; y < y0; y += 0.45) pts.push(V(-halfW, y));
  const thA = Math.acos(-c / R);
  for (let i = 0; i <= steps; i++) {
    const th = Math.PI + (thA - Math.PI) * (i / steps);
    pts.push(V(c + R * Math.cos(th), y0 + R * Math.sin(th)));
  }
  const thB = Math.acos(c / R);
  for (let i = 1; i <= steps; i++) {
    const th = thB * (1 - i / steps);
    pts.push(V(-c + R * Math.cos(th), y0 + R * Math.sin(th)));
  }
  for (let y = y0 - 0.45; y > yBot; y -= 0.45) pts.push(V(halfW, y));
  pts.push(V(halfW, yBot));
  return pts;
}

interface BrazenHeadChamberProps {
  vaultUnlocked: boolean;
  onSolved: () => void;
  resetSignal?: number;
}

export const BrazenHeadChamber: React.FC<BrazenHeadChamberProps> = ({
  vaultUnlocked,
  onSolved,
  resetSignal = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [awake, setAwake] = useState(false);
  const [knockCount, setKnockCount] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [question, setQuestion] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [fortuneText, setFortuneText] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [brassOn, setBrassOn] = useState(true);
  const [leverPulled, setLeverPulled] = useState(false);
  const [hasSpoken, setHasSpoken] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const awakeRef = useRef(false);
  const isThinkingRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const soundOnRef = useRef(true);
  const brassOnRef = useRef(true);
  const wakeTimeRef = useRef(-10);
  const lastKnockRef = useRef(0);
  const knockCountRef = useRef(0);
  const deckRef = useRef<number[]>(shuffleIndices(FORTUNES.length));
  const speechRunRef = useRef(0);
  const onSolvedFiredRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const skullPivotRef = useRef<THREE.Group | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const fxGainRef = useRef<GainNode | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const reverbIRRef = useRef<AudioBuffer | null>(null);
  const activeAnalyserRef = useRef<AnalyserNode | null>(null);
  const analyserDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const jawPulseRef = useRef(0);
  const jawGainRef = useRef(2.0);
  const currentStopRef = useRef<(() => void) | null>(null);
  const clipCacheRef = useRef<Map<string, AudioBuffer>>(new Map());

  useEffect(() => {
    awakeRef.current = awake;
  }, [awake]);
  useEffect(() => {
    isThinkingRef.current = isThinking;
  }, [isThinking]);
  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);
  useEffect(() => {
    soundOnRef.current = soundOn;
    if (fxGainRef.current) fxGainRef.current.gain.value = soundOn ? 1 : 0;
  }, [soundOn]);
  useEffect(() => {
    brassOnRef.current = brassOn;
  }, [brassOn]);

  const showToast = useCallback((msg: string, ms = 3800) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), ms);
  }, []);

  const ensureAudio = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtxRef.current = new Ctor();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!fxGainRef.current) {
      const g = ctx.createGain();
      g.gain.value = soundOnRef.current ? 1 : 0;
      g.connect(ctx.destination);
      fxGainRef.current = g;
      const nb = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noiseBufRef.current = nb;
    }
    return ctx;
  }, []);

  const playNoiseBurst = useCallback(
    (freq: number, q: number, gainVal: number, dur: number, delay = 0) => {
      if (!soundOnRef.current) return;
      const c = ensureAudio();
      if (!c || !noiseBufRef.current || !fxGainRef.current) return;
      const t = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBufRef.current;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(gainVal, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(fxGainRef.current);
      src.start(t);
      src.stop(t + dur + 0.02);
    },
    [ensureAudio]
  );

  const playKnockSound = useCallback(() => {
    if (!soundOnRef.current) return;
    try {
      const c = ensureAudio();
      if (!c || !fxGainRef.current) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      g.gain.setValueAtTime(0.65, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g);
      g.connect(fxGainRef.current);
      o.start(t);
      o.stop(t + 0.22);
      playNoiseBurst(1800, 1.2, 0.35, 0.05);
    } catch {
      // Ignore audio blocks
    }
  }, [ensureAudio, playNoiseBurst]);

  const playChimeSound = useCallback(
    (base = 262) => {
      if (!soundOnRef.current) return;
      try {
        const c = ensureAudio();
        if (!c || !fxGainRef.current) return;
        const t = c.currentTime;
        const partials: Array<[number, number, number]> = [
          [1, 0.4, 2.2],
          [2.01, 0.2, 1.8],
          [2.76, 0.14, 1.3],
          [4.07, 0.08, 1.0],
        ];
        partials.forEach(([r, a, d]) => {
          const o = c.createOscillator();
          const g = c.createGain();
          o.type = 'sine';
          o.frequency.value = base * r;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(a * 0.45, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(g);
          g.connect(fxGainRef.current!);
          o.start(t);
          o.stop(t + d + 0.05);
        });
      } catch {
        // Ignore audio blocks
      }
    },
    [ensureAudio]
  );

  const getChamberIR = useCallback((c: AudioContext): AudioBuffer => {
    if (reverbIRRef.current && reverbIRRef.current.sampleRate === c.sampleRate) return reverbIRRef.current;
    const len = Math.floor(c.sampleRate * 1.4);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const raw = Math.random() * 2 - 1;
        lp = lp * 0.55 + raw * 0.45;
        d[i] = lp * Math.pow(1 - i / len, 2.1) * 2.0;
      }
    }
    reverbIRRef.current = buf;
    return buf;
  }, []);

  const buildVoiceChain = useCallback(
    (c: AudioContext) => {
      const input = c.createGain();
      if (!brassOnRef.current) return { input, output: input };

      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 65;

      const sub = c.createBiquadFilter();
      sub.type = 'peaking';
      sub.frequency.value = 95;
      sub.Q.value = 1.1;
      sub.gain.value = 4.5;

      const low = c.createBiquadFilter();
      low.type = 'lowshelf';
      low.frequency.value = 190;
      low.gain.value = 6.5;

      const chest = c.createBiquadFilter();
      chest.type = 'peaking';
      chest.frequency.value = 380;
      chest.Q.value = 0.9;
      chest.gain.value = 4;

      const p1 = c.createBiquadFilter();
      p1.type = 'peaking';
      p1.frequency.value = 850;
      p1.Q.value = 4;
      p1.gain.value = 4;

      const p2 = c.createBiquadFilter();
      p2.type = 'peaking';
      p2.frequency.value = 2300;
      p2.Q.value = 6;
      p2.gain.value = 2;

      const hi = c.createBiquadFilter();
      hi.type = 'highshelf';
      hi.frequency.value = 5200;
      hi.gain.value = -6;

      const sat = c.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < curve.length; i++) {
        const x = (i / (curve.length - 1)) * 2 - 1;
        curve[i] = Math.tanh(x * 1.9) / Math.tanh(1.9);
      }
      sat.curve = curve;
      sat.oversample = '2x';

      const comb = c.createDelay(0.05);
      comb.delayTime.value = 0.011;
      const fb = c.createGain();
      fb.gain.value = 0.36;
      const combMix = c.createGain();
      combMix.gain.value = 0.22;

      const dbl = c.createDelay(0.1);
      dbl.delayTime.value = 0.03;
      const dblMix = c.createGain();
      dblMix.gain.value = 0.33;

      const conv = c.createConvolver();
      conv.buffer = getChamberIR(c);
      const wet = c.createGain();
      wet.gain.value = 0.19;

      const dry = c.createGain();
      dry.gain.value = 0.85;

      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -20;
      lim.knee.value = 12;
      lim.ratio.value = 6;
      lim.attack.value = 0.004;
      lim.release.value = 0.22;

      const out = c.createGain();
      out.gain.value = 0.85;

      input.connect(hp);
      hp.connect(sub);
      sub.connect(low);
      low.connect(chest);
      chest.connect(p1);
      p1.connect(p2);
      p2.connect(hi);
      hi.connect(sat);

      sat.connect(dry);
      dry.connect(lim);
      sat.connect(comb);
      comb.connect(fb);
      fb.connect(comb);
      comb.connect(combMix);
      combMix.connect(lim);
      sat.connect(dbl);
      dbl.connect(dblMix);
      dblMix.connect(lim);
      sat.connect(conv);
      conv.connect(wet);
      wet.connect(lim);
      lim.connect(out);

      return { input, output: out };
    },
    [getChamberIR]
  );

  const stopSpeech = useCallback(() => {
    speechRunRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (currentStopRef.current) {
      currentStopRef.current();
      currentStopRef.current = null;
    }
    setIsSpeaking(false);
    setIsThinking(false);
    activeAnalyserRef.current = null;
  }, []);

  const markSpokenComplete = useCallback(() => {
    setHasSpoken(true);
    if (!onSolvedFiredRef.current) {
      onSolvedFiredRef.current = true;
      onSolved();
    }
  }, [onSolved]);

  const sleepHead = useCallback(() => {
    stopSpeech();
    setFortuneText(null);
    setSubtitle('');
    setAwake(false);
    awakeRef.current = false;
    knockCountRef.current = 0;
    setKnockCount(0);
    setLeverPulled(false);
  }, [stopSpeech]);

  const lastResetSignalRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal !== lastResetSignalRef.current) {
      lastResetSignalRef.current = resetSignal;
      sleepHead();
    }
  }, [resetSignal, sleepHead]);

  const handleKnock = useCallback(() => {
    playKnockSound();
    if (skullPivotRef.current) skullPivotRef.current.rotation.x += 0.04;
    if (awakeRef.current) return;
    const now = performance.now();
    const nextCount = now - lastKnockRef.current > 2200 ? 1 : knockCountRef.current + 1;
    lastKnockRef.current = now;
    knockCountRef.current = nextCount;
    setKnockCount(nextCount);
    if (nextCount >= 3) {
      awakeRef.current = true;
      setAwake(true);
      setKnockCount(0);
      knockCountRef.current = 0;
      wakeTimeRef.current = clockRef.current?.elapsedTime ?? 0;
      window.setTimeout(() => playChimeSound(262), 200);
      showToast('The brass stirs. The Head is awake — pull the lever to hear its counsel.');
    }
  }, [playChimeSound, playKnockSound, showToast]);

  const playClip = useCallback(
    async (url: string, runId: number): Promise<boolean> => {
      if (!soundOnRef.current) return false;
      const c = ensureAudio();
      if (!c) return false;
      try {
        let buf = clipCacheRef.current.get(url);
        if (!buf) {
          const resp = await fetch(url);
          if (!resp.ok) return false;
          const ab = await resp.arrayBuffer();
          buf = await c.decodeAudioData(ab);
          clipCacheRef.current.set(url, buf);
        }
        if (runId !== speechRunRef.current) return true;

        return await new Promise<boolean>((resolve) => {
          const src = c.createBufferSource();
          src.buffer = buf!;
          const rate = brassOnRef.current ? 0.88 : 1;
          src.playbackRate.value = rate;

          const chain = buildVoiceChain(c);
          const an = c.createAnalyser();
          an.fftSize = 512;
          analyserDataRef.current = new Uint8Array(new ArrayBuffer(an.fftSize));

          src.connect(chain.input);
          chain.output.connect(an);
          an.connect(c.destination);

          const finish = () => {
            setIsSpeaking(false);
            isSpeakingRef.current = false;
            activeAnalyserRef.current = null;
            currentStopRef.current = null;
            resolve(true);
          };

          src.onended = finish;
          currentStopRef.current = () => {
            src.onended = null;
            try {
              src.stop();
            } catch {
              // Already stopped
            }
            finish();
          };

          setIsSpeaking(true);
          isSpeakingRef.current = true;
          activeAnalyserRef.current = an;
          jawGainRef.current = 1.65;
          // Mark Seal #11 complete the moment the Head speaks!
          markSpokenComplete();
          src.start(0);
        });
      } catch {
        return false;
      }
    },
    [buildVoiceChain, ensureAudio, markSpokenComplete]
  );

  const speakWithWebSpeech = useCallback(
    (text: string, runId: number): Promise<void> => {
      return new Promise((resolve) => {
        setIsSpeaking(true);
        isSpeakingRef.current = true;
        activeAnalyserRef.current = null;
        // Mark Seal #11 complete as soon as the Head begins speaking
        markSpokenComplete();

        if (!soundOnRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
          // Animated silent speech fallback
          const dur = Math.min(4800, Math.max(2200, text.length * 38));
          const pulseTimer = window.setInterval(() => {
            jawPulseRef.current = 0.9;
          }, 180);
          const doneTimer = window.setTimeout(() => {
            window.clearInterval(pulseTimer);
            setIsSpeaking(false);
            isSpeakingRef.current = false;
            resolve();
          }, dur);
          currentStopRef.current = () => {
            window.clearInterval(pulseTimer);
            window.clearTimeout(doneTimer);
            setIsSpeaking(false);
            isSpeakingRef.current = false;
            resolve();
          };
          return;
        }

        const ss = window.speechSynthesis;
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.85;
        utter.pitch = 0.65;
        const voices = ss.getVoices().filter((v) => v.lang?.startsWith('en'));
        const picked = voices.find((v) => /Male|David|Daniel|Alex|Fred|Arthur|Oliver/i.test(v.name)) || voices[0];
        if (picked) utter.voice = picked;

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (runId === speechRunRef.current) {
            setIsSpeaking(false);
            isSpeakingRef.current = false;
          }
          currentStopRef.current = null;
          resolve();
        };

        const watchdog = window.setTimeout(finish, Math.min(9000, Math.max(4000, text.length * 65)));
        utter.onboundary = () => {
          jawPulseRef.current = 1;
        };
        utter.onend = () => {
          window.clearTimeout(watchdog);
          finish();
        };
        utter.onerror = () => {
          window.clearTimeout(watchdog);
          finish();
        };
        currentStopRef.current = () => {
          window.clearTimeout(watchdog);
          try {
            ss.cancel();
          } catch {
            // ignore
          }
          finish();
        };
        try {
          ss.resume();
        } catch {
          // ignore
        }
        ss.speak(utter);
      });
    },
    [markSpokenComplete]
  );

  const consultOracle = useCallback(async () => {
    if (!awakeRef.current) {
      playKnockSound();
      showToast('The Head slumbers. Knock thrice upon the brass to wake it first.');
      return;
    }
    if (isThinkingRef.current || isSpeakingRef.current) return;

    stopSpeech();
    const runId = speechRunRef.current;
    setFortuneText(null);
    setSubtitle('');
    setLeverPulled(true);
    setIsThinking(true);
    isThinkingRef.current = true;
    playNoiseBurst(900, 2, 0.25, 0.08);
    window.setTimeout(() => playChimeSound(330), 220);

    // Draw next fortune from shuffled deck
    if (deckRef.current.length === 0) deckRef.current = shuffleIndices(FORTUNES.length);
    const chosen = FORTUNES[deckRef.current.pop()!];

    await new Promise((r) => window.setTimeout(r, 1150));
    if (runId !== speechRunRef.current) return;

    setIsThinking(false);
    isThinkingRef.current = false;
    setLeverPulled(false);
    setSubtitle(`"${chosen.text}"`);

    const playedClip = await playClip(chosen.audio, runId);
    if (runId !== speechRunRef.current) return;
    if (!playedClip) {
      await speakWithWebSpeech(chosen.text, runId);
    }
    if (runId !== speechRunRef.current) return;
    setFortuneText(chosen.text);
  }, [playChimeSound, playClip, playKnockSound, playNoiseBurst, showToast, speakWithWebSpeech, stopSpeech]);

  // Mount Three.js 3D Brazen Head automaton
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const width = container.clientWidth || 500;
      const height = container.clientHeight || 420;
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x16120f, 0.04);
      const clock = new THREE.Clock();
      clockRef.current = clock;

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 8.2);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lightweight warm chamber environment map so metallic bronze/gold reflects golden light instead of black
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x3a2c1a);
      const addEnvPanel = (color: number, intensity: number, pos: [number, number, number], size: [number, number]) => {
        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(size[0], size[1]),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
        );
        panel.position.set(pos[0], pos[1], pos[2]);
        panel.lookAt(0, 0, 0);
        envScene.add(panel);
      };
      addEnvPanel(0xffebc2, 2.2, [4, 5, 6], [10, 10]);
      addEnvPanel(0xe0a458, 1.5, [-5, 1, 5], [9, 8]);
      addEnvPanel(0xffdfa0, 1.8, [0, 6, -4], [12, 6]);
      addEnvPanel(0x8c6334, 1.0, [0, -5, 3], [12, 12]);
      const envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      scene.add(new THREE.HemisphereLight(0xfff1cc, 0x6b4d28, 1.4));
      scene.add(new THREE.AmbientLight(0x9a7b47, 1.2));
      const keyLight = new THREE.DirectionalLight(0xffe6b3, 3.6);
      keyLight.position.set(3.5, 4.5, 6);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xd99b52, 2.1);
      fillLight.position.set(-4.5, 0.5, 4.5);
      scene.add(fillLight);
      const rimLight = new THREE.DirectionalLight(0xffdfa0, 2.6);
      rimLight.position.set(0, 5.5, -4);
      scene.add(rimLight);
      const frontFaceLight = new THREE.PointLight(0xffe2a8, 1.8, 12);
      frontFaceLight.position.set(0, 0.2, 4.8);
      scene.add(frontFaceLight);

      const headGroup = new THREE.Group();
      headGroup.position.y = 0.2;
      scene.add(headGroup);

      const figure = new THREE.Group();
      figure.scale.setScalar(0.85);
      figure.position.y = -0.1;
      headGroup.add(figure);

      const bronze = new THREE.MeshStandardMaterial({ color: 0x6e593d, metalness: 0.78, roughness: 0.44 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xc49a45, metalness: 0.85, roughness: 0.28 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x2b231b, metalness: 0.85, roughness: 0.5 });
      const gemRed = new THREE.MeshStandardMaterial({
        color: 0xcc1111,
        emissive: 0x770000,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      const gemTeal = new THREE.MeshStandardMaterial({
        color: 0x24917e,
        emissive: 0x0d5245,
        emissiveIntensity: 0.95,
        roughness: 0.2,
      });
      const irisMat = new THREE.MeshStandardMaterial({
        color: 0xff6600,
        emissive: 0xff3300,
        emissiveIntensity: 0.1,
        roughness: 0.2,
      });
      const glowTex = softSprite();
      const chainMat = new THREE.MeshStandardMaterial({
        map: canvasTex(128, 128, drawChain, [7, 2]),
        metalness: 0.65,
        roughness: 0.52,
        side: THREE.DoubleSide,
      });
      const friezeMat = new THREE.MeshStandardMaterial({
        map: canvasTex(512, 128, drawFrieze, [8, 1]),
        metalness: 0.7,
        roughness: 0.5,
      });

      const addMesh = (
        geo: THREE.BufferGeometry,
        mat: THREE.Material | THREE.Material[],
        x: number,
        y: number,
        z: number,
        parent?: THREE.Object3D
      ) => {
        const o = new THREE.Mesh(geo, mat);
        o.position.set(x, y, z);
        (parent || figure).add(o);
        return o;
      };
      const rivet = (x: number, y: number, z: number, parent?: THREE.Object3D, r = 0.035) =>
        addMesh(new THREE.SphereGeometry(r, 8, 8), gold, x, y, z, parent);

      // Backdrop astrolabe & pointed arch
      const astrolabe = new THREE.Mesh(
        new THREE.CircleGeometry(2.1, 64),
        new THREE.MeshBasicMaterial({
          map: canvasTex(1024, 1024, (ctx, w) => drawAstrolabe(ctx, w)),
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      astrolabe.position.set(0, 0.5, -2.3);
      figure.add(astrolabe);

      const archPts = pointedArchPoints(2.0, 0.3, -1.9, 0.55, 24);
      addMesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts, false, 'centripetal'), 120, 0.075, 10, false),
        dark,
        0,
        0,
        -1.95
      );
      const innerPts = archPts.map((p) => new THREE.Vector3(p.x * 0.93, p.y * 0.95 + 0.06, 0));
      addMesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPts, false, 'centripetal'), 120, 0.035, 8, false),
        gold,
        0,
        0,
        -1.9
      );
      for (let i = 0; i < archPts.length; i += 4) rivet(archPts[i].x, archPts[i].y, -1.88, figure, 0.05);

      // Neck & pistons
      for (let i = 0; i < 4; i++) {
        addMesh(
          new THREE.CylinderGeometry(0.58 + i * 0.015, 0.6 + i * 0.015, 0.11, 24),
          i % 2 ? dark : gold,
          0,
          -1.3 - i * 0.13,
          0
        );
      }
      const pistons: THREE.Mesh[] = [];
      (
        [
          [-0.62, 0.2],
          [0.62, 0.2],
          [-0.45, -0.45],
          [0.45, -0.45],
        ] as Array<[number, number]>
      ).forEach(([x, z]) => {
        const rod = addMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 8), gold, x, -1.55, z);
        addMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 10), dark, x, -1.85, z);
        pistons.push(rod);
      });

      // Pedestal & cog stack
      const gearGroup = new THREE.Group();
      figure.add(gearGroup);
      const cog1 = makeGear(1.2, 26, 0.07, dark);
      cog1.position.y = -1.88;
      gearGroup.add(cog1);
      const cog2 = makeGear(0.85, 18, 0.07, gold);
      cog2.position.y = -1.78;
      gearGroup.add(cog2);
      addMesh(new THREE.CylinderGeometry(1.45, 1.7, 0.35, 8, 1), [friezeMat, gold, gold], 0, -2.1, 0);
      addMesh(new THREE.CylinderGeometry(1.75, 2.0, 0.4, 8, 1), [friezeMat, gold, gold], 0, -2.45, 0);

      // Rear camshaft
      addMesh(new THREE.BoxGeometry(2.1, 2.7, 0.06), dark, 0, 0.35, -1.62);
      addMesh(new THREE.BoxGeometry(2.2, 0.06, 0.1), gold, 0, 1.72, -1.62);
      addMesh(new THREE.BoxGeometry(2.2, 0.06, 0.1), gold, 0, -1.02, -1.62);
      const camShaft = new THREE.Group();
      camShaft.position.set(0, -0.2, -1.45);
      figure.add(camShaft);
      const shaft = addMesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 12), gold, 0, 0, 0, camShaft);
      shaft.rotation.z = Math.PI / 2;
      const camFollowers: Array<{ rod: THREE.Mesh; phase: number }> = [];
      for (let i = 0; i < 5; i++) {
        const x = -0.8 + i * 0.4;
        const cam = addMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 20), bronze, x, 0.07, 0, camShaft);
        cam.rotation.z = Math.PI / 2;
        const rod = addMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), gold, x, 0.6, -1.45);
        addMesh(new THREE.SphereGeometry(0.06, 10, 10), gemRed, 0, 0.58, 0, rod);
        camFollowers.push({ rod, phase: i * 1.25 });
      }
      [-1.0, 1.0].forEach((x) => addMesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), dark, x, -0.05, -1.45));

      // Skull & onion dome
      const skullPivot = new THREE.Group();
      skullPivot.position.set(0, -1.1, 0);
      figure.add(skullPivot);
      skullPivotRef.current = skullPivot;

      const skull = new THREE.Group();
      skull.position.set(0, 1.1, 0);
      skullPivot.add(skull);

      const headPts = [
        [0, -1.2],
        [0.5, -1.0],
        [0.72, -0.6],
        [0.85, -0.2],
        [0.92, 0.3],
        [0.88, 0.8],
        [0.75, 1.2],
        [0.5, 1.45],
        [0, 1.55],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const faceBronze = new THREE.MeshStandardMaterial({ color: 0x9e7d47, metalness: 0.7, roughness: 0.36 });
      const cranium = addMesh(new THREE.LatheGeometry(headPts, 32), faceBronze, 0, 0, 0, skull);
      cranium.scale.set(1.15, 1.05, 1.25);

      const domePts: Array<[number, number]> = [
        [1.12, 0.45],
        [1.15, 0.7],
        [1.14, 1.0],
        [1.06, 1.3],
        [0.9, 1.55],
        [0.68, 1.78],
        [0.4, 1.98],
        [0.18, 2.14],
        [0.07, 2.26],
        [0.0, 2.36],
      ];
      const domeMat = bronze.clone();
      domeMat.side = THREE.DoubleSide;
      const dome = addMesh(
        new THREE.LatheGeometry(
          domePts.map(([x, y]) => new THREE.Vector2(x, y)),
          36
        ),
        domeMat,
        0,
        0,
        0,
        skull
      );
      dome.scale.z = 1.08;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const pts = domePts
          .slice(0, -1)
          .map(([r, y]) => new THREE.Vector3(Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 1.02 * 1.08));
        addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 6, false), gold, 0, 0, 0, skull);
      }

      // Finial
      addMesh(new THREE.SphereGeometry(0.09, 12, 12), gold, 0, 2.4, 0, skull);
      const crescent = addMesh(new THREE.TorusGeometry(0.13, 0.028, 8, 24, Math.PI * 1.4), gold, 0, 2.6, 0, skull);
      crescent.rotation.z = -1.2 * Math.PI;
      addMesh(new THREE.SphereGeometry(0.045, 8, 8), gemRed, 0, 2.6, 0, skull);

      // Jeweled helmet band
      const band = addMesh(new THREE.TorusGeometry(1.12, 0.06, 10, 48), gold, 0, 0.47, 0, skull);
      band.rotation.x = Math.PI / 2;
      band.scale.y = 1.1;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        addMesh(
          new THREE.SphereGeometry(i % 3 === 0 ? 0.07 : 0.04, 10, 10),
          i % 3 === 0 ? (i % 2 ? gemTeal : gemRed) : gold,
          Math.sin(a) * 1.13,
          0.47,
          Math.cos(a) * 1.13 * 1.1,
          skull
        );
      }

      // Eight-point star plate
      addMesh(
        new THREE.ExtrudeGeometry(starShape(8, 0.2, 0.11), { depth: 0.05, bevelEnabled: false }),
        gold,
        0,
        0.72,
        1.3,
        skull
      );
      addMesh(new THREE.SphereGeometry(0.06, 12, 12), gemTeal, 0, 0.72, 1.38, skull);

      // Brows & Eyes
      const eyeRigs: Array<{
        iris: THREE.Group;
        arm1: THREE.Mesh;
        arm2: THREE.Mesh;
        lidPivot: THREE.Group;
        glow: THREE.Sprite;
      }> = [];
      const eyeLights: THREE.PointLight[] = [];

      [-1, 1].forEach((s) => {
        addMesh(new THREE.TorusGeometry(0.29, 0.05, 8, 20, Math.PI), bronze, s * 0.42, 0.26, 1.15, skull);
        rivet(s * 0.42 + 0.29, 0.26, 1.15, skull);
        rivet(s * 0.42 - 0.29, 0.26, 1.15, skull);

        const rig = new THREE.Group();
        rig.position.set(s * 0.42, 0.08, 1.05);
        skull.add(rig);
        addMesh(new THREE.TorusGeometry(0.22, 0.055, 10, 24), gold, 0, 0, 0.06, rig);
        addMesh(new THREE.SphereGeometry(0.2, 18, 18), dark, 0, 0, 0, rig);

        const iris = new THREE.Group();
        rig.add(iris);
        const irisMesh = addMesh(new THREE.SphereGeometry(0.11, 16, 16), irisMat, 0, 0, 0.1, iris);
        irisMesh.scale.z = 0.6;
        addMesh(new THREE.SphereGeometry(0.04, 10, 10), dark, 0, 0, 0.17, iris);

        const arm1 = addMesh(new THREE.TorusGeometry(0.29, 0.014, 6, 36), gold, 0, 0, 0.05, rig);
        const arm2 = addMesh(new THREE.TorusGeometry(0.33, 0.012, 6, 36), gold, 0, 0, 0.05, rig);
        arm2.rotation.x = Math.PI / 2;

        const lidPivot = new THREE.Group();
        rig.add(lidPivot);
        addMesh(
          new THREE.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          bronze,
          0,
          0,
          0,
          lidPivot
        );

        const light = new THREE.PointLight(0xff3300, 0, 2.0);
        light.position.set(0, 0, 0.3);
        rig.add(light);
        eyeLights.push(light);

        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xff6a1a,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            opacity: 0,
          })
        );
        glow.scale.set(1.15, 1.15, 1);
        glow.position.set(0, 0, 0.32);
        rig.add(glow);

        eyeRigs.push({ iris, arm1, arm2, lidPivot, glow });
      });

      // Nasal guard
      const nasal = addMesh(new THREE.BoxGeometry(0.13, 1.0, 0.09), gold, 0, -0.08, 1.2, skull);
      nasal.rotation.x = 0.26;
      const nasalTip = addMesh(new THREE.ConeGeometry(0.11, 0.22, 4), gold, 0, -0.62, 1.04, skull);
      nasalTip.rotation.x = Math.PI + 0.26;
      nasalTip.rotation.y = Math.PI / 4;
      for (let i = 0; i < 4; i++) rivet(0, 0.25 - i * 0.22, 1.2 - i * 0.06, skull, 0.03);

      // Cheek plates
      [-1, 1].forEach((s) => {
        const cheek = addMesh(new THREE.BoxGeometry(0.46, 0.55, 0.1), bronze, s * 0.79, -0.18, 0.75, skull);
        cheek.rotation.y = s * 0.9;
        const edge = addMesh(new THREE.BoxGeometry(0.5, 0.05, 0.13), gold, s * 0.79, -0.46, 0.75, skull);
        edge.rotation.y = s * 0.9;
      });

      // Mouth & Hinged Jaw
      addMesh(new THREE.BoxGeometry(0.52, 0.34, 0.14), dark, 0, -0.64, 0.92, skull);
      addMesh(new THREE.BoxGeometry(0.6, 0.09, 0.12), gold, 0, -0.47, 0.99, skull);

      const jawPivot = new THREE.Group();
      jawPivot.position.set(0, -0.4, 0.3);
      skull.add(jawPivot);
      addMesh(new THREE.BoxGeometry(0.6, 0.1, 0.12), gold, 0, -0.26, 0.7, jawPivot);
      const chin = addMesh(new THREE.BoxGeometry(0.66, 0.4, 0.16), bronze, 0, -0.5, 0.54, jawPivot);
      chin.rotation.x = 0.3;
      [-1, 1].forEach((s) => {
        const sideJaw = addMesh(new THREE.BoxGeometry(0.2, 0.5, 0.42), bronze, s * 0.6, -0.4, 0.3, jawPivot);
        sideJaw.rotation.y = s * 0.8;
      });
      for (let i = 0; i < 8; i++) {
        addMesh(new THREE.BoxGeometry(0.045, 0.07, 0.05), i % 2 ? gold : dark, -0.2 + i * 0.057, -0.17, 0.68, jawPivot);
      }
      for (let i = 0; i < 5; i++) {
        const lame = addMesh(
          new THREE.BoxGeometry(0.62 - i * 0.1, 0.15, 0.05),
          i % 2 ? gold : bronze,
          0,
          -0.8 - i * 0.14,
          0.46 - i * 0.04,
          jawPivot
        );
        lame.rotation.x = 0.3 + i * 0.05;
      }
      const drop = addMesh(new THREE.OctahedronGeometry(0.09), gemTeal, 0, -1.55, 0.28, jawPivot);
      drop.scale.y = 1.7;

      // Ear gears
      const axle = addMesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), gold, 0, 0.12, 0.05, skull);
      axle.rotation.z = Math.PI / 2;
      const earGears: Array<{ gear: THREE.Group; dir: number }> = [];
      (
        [
          [-1, 0.34, 0.12, 14, 1],
          [1, 0.34, 0.12, 14, -1],
          [-1, 0.2, -0.28, 10, -1],
          [1, 0.2, -0.28, 10, 1],
        ] as Array<[number, number, number, number, number]>
      ).forEach(([s, r, y, t, dir]) => {
        const mount = new THREE.Group();
        mount.position.set(s * 1.24, y, 0.05);
        mount.rotation.z = Math.PI / 2;
        const gear = makeGear(r, t, 0.07, gold);
        mount.add(gear);
        addMesh(new THREE.TorusGeometry(r * 0.45, 0.02, 6, 16), dark, 0, 0.04, 0, gear).rotation.x = Math.PI / 2;
        skull.add(mount);
        earGears.push({ gear, dir });
      });

      // Mail aventail
      const aventail = addMesh(
        new THREE.CylinderGeometry(1.16, 0.78, 1.3, 36, 1, true, Math.PI / 3, (4 * Math.PI) / 3),
        chainMat,
        0,
        -0.25,
        0,
        skull
      );
      aventail.scale.z = 1.12;
      const hem = addMesh(new THREE.TorusGeometry(0.78, 0.03, 6, 36, (4 * Math.PI) / 3), gold, 0, -0.9, 0, skull);
      hem.rotation.x = Math.PI / 2;
      hem.rotation.z = -Math.PI / 3 - Math.PI / 2;
      hem.scale.y = 1.12;

      // Artifact-free ichor steam/fume sprite pool (NormalBlending avoids dark alpha artifacts on transparent WebGL canvas)
      const FUME_COUNT = 36;
      interface FumeParticle {
        sprite: THREE.Sprite;
        mat: THREE.SpriteMaterial;
        life: number;
        maxLife: number;
        vx: number;
        vy: number;
        vz: number;
        baseScale: number;
      }
      const fumePool: FumeParticle[] = [];
      for (let i = 0; i < FUME_COUNT; i++) {
        const mat = new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xf5d79b,
          transparent: true,
          opacity: 0,
          blending: THREE.NormalBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(mat);
        sprite.visible = false;
        figure.add(sprite);
        fumePool.push({ sprite, mat, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, baseScale: 0.4 });
      }

      const emitFume = (x: number, y: number, z: number, spread: number, vx: number, vy: number, vz: number, baseScale = 0.42) => {
        for (const p of fumePool) {
          if (p.life > 0) continue;
          const maxLife = 1.6 + Math.random() * 1.1;
          p.life = maxLife;
          p.maxLife = maxLife;
          p.vx = vx + (Math.random() - 0.5) * 0.14;
          p.vy = vy * (0.85 + Math.random() * 0.4);
          p.vz = vz + (Math.random() - 0.5) * 0.08;
          p.baseScale = baseScale;
          p.sprite.position.set(
            x + (Math.random() - 0.5) * spread,
            y,
            z + (Math.random() - 0.5) * spread * 0.5
          );
          p.sprite.scale.set(baseScale, baseScale, 1);
          p.mat.opacity = 0;
          p.sprite.visible = true;
          return;
        }
      };

      // Pointer drag/orbit + eye tracking
      let isDragging = false;
      let movedDist = 0;
      let lastX = 0;
      let lastY = 0;
      let lastDragEnd = -10;
      let pointerNX = 0;
      let pointerNY = 0;

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        movedDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        pointerNX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        pointerNY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        if (!isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        headGroup.rotation.y += dx * 0.008;
        headGroup.rotation.x = THREE.MathUtils.clamp(headGroup.rotation.x + dy * 0.005, -0.35, 0.35);
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onPointerUp = () => {
        if (isDragging) {
          isDragging = false;
          lastDragEnd = clock.elapsedTime;
          if (movedDist < 8) handleKnock();
        }
      };

      const dom = renderer.domElement;
      dom.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      const resizeObs = new ResizeObserver(() => {
        if (!container) return;
        const w = container.clientWidth || 500;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObs.observe(container);

      let rafId = 0;
      let machineSpeed = 0.2;
      let nextBlink = 2;
      let blinkStart = -10;

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        const isAwakeNow = awakeRef.current;
        const isThinkNow = isThinkingRef.current;
        const isSpeakNow = isSpeakingRef.current;
        const busy = isAwakeNow && (isSpeakNow || isThinkNow);

        machineSpeed = THREE.MathUtils.lerp(machineSpeed, busy ? 3.2 : isAwakeNow ? 0.8 : 0.15, 0.05);
        irisMat.emissiveIntensity = THREE.MathUtils.lerp(irisMat.emissiveIntensity, isAwakeNow ? 1.8 : 0.1, 0.05);

        if (!isDragging && t - lastDragEnd > 3) {
          headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, Math.sin(t * 0.3) * 0.25, 0.02);
          headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0, 0.02);
        }

        gearGroup.children.forEach((g, i) => {
          g.rotation.y += (i % 2 ? -1 : 1) * 0.35 * dt * machineSpeed;
        });
        earGears.forEach(({ gear, dir }) => {
          gear.rotation.y += dir * 0.9 * dt * machineSpeed;
        });
        astrolabe.rotation.z += 0.05 * dt * machineSpeed;
        camShaft.rotation.x += 1.2 * dt * machineSpeed;
        camFollowers.forEach(({ rod, phase }) => {
          rod.position.y = 0.6 + 0.16 * Math.sin(camShaft.rotation.x + phase);
        });
        pistons.forEach((p, i) => {
          p.position.y = -1.55 + Math.sin(t * 1.4 * machineSpeed + i) * 0.04;
        });

        const nod = busy ? Math.sin(t * 5) * 0.025 : Math.sin(t * 0.8) * 0.008;
        skullPivot.rotation.x = THREE.MathUtils.lerp(skullPivot.rotation.x, nod, 0.2);

        if (t > nextBlink) {
          blinkStart = t;
          nextBlink = t + 2.5 + Math.random() * 4;
        }
        const bt = (t - blinkStart) / 0.12;
        const blink = bt >= 0 && bt <= 2 ? 1 - Math.abs(bt - 1) : 0;
        const waking = t - wakeTimeRef.current < 1.6;

        eyeRigs.forEach((e) => {
          e.iris.rotation.y = THREE.MathUtils.lerp(e.iris.rotation.y, isAwakeNow ? pointerNX * 0.45 : 0, 0.08);
          e.iris.rotation.x = THREE.MathUtils.lerp(e.iris.rotation.x, isAwakeNow ? pointerNY * 0.32 : 0, 0.08);
          e.arm1.rotation.y += 0.6 * dt * machineSpeed;
          e.arm2.rotation.y -= 0.9 * dt * machineSpeed;
          const lidTarget = isAwakeNow ? 0.05 + blink * 1.45 : 1.45;
          e.lidPivot.rotation.x = THREE.MathUtils.lerp(e.lidPivot.rotation.x, lidTarget, isAwakeNow ? (waking ? 0.06 : 0.5) : 0.08);
        });

        if (isSpeakNow && isAwakeNow) {
          let open: number;
          const an = activeAnalyserRef.current;
          const data = analyserDataRef.current;
          if (an && data) {
            an.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) {
              const d = (data[i] - 128) / 128;
              sum += d * d;
            }
            open = Math.min(0.42, Math.sqrt(sum / data.length) * jawGainRef.current);
          } else {
            jawPulseRef.current *= 0.9;
            open = jawPulseRef.current * 0.32 + (Math.sin(t * 20) * 0.5 + 0.5) * 0.07;
          }
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, open, 0.5);
          eyeLights.forEach((l) => {
            l.intensity = 1.4 + Math.random() * 1.8;
          });
        } else {
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0, 0.1);
          eyeLights.forEach((l) => {
            const target = !isAwakeNow ? 0 : isThinkNow ? 1.6 + Math.sin(t * 6) * 0.7 : 0.7;
            l.intensity = THREE.MathUtils.lerp(l.intensity, target, 0.08);
          });
        }
        eyeRigs.forEach((e, i) => {
          (e.glow.material as THREE.SpriteMaterial).opacity = Math.min(0.85, eyeLights[i].intensity * 0.28);
        });

        // Update warm golden ichor fumes without dark alpha artifacts
        if (isAwakeNow) {
          const crownRate = isThinkNow ? 0.55 : isSpeakNow ? 0.28 : 0.06;
          if (Math.random() < crownRate) emitFume(0, 2.55, 0, 0.14, 0, 0.55, 0.02, 0.42);
          if (isThinkNow || isSpeakNow) {
            if (Math.random() < 0.14) emitFume(-0.95, 1.55, 0, 0.1, -0.14, 0.38, 0.02, 0.34);
            if (Math.random() < 0.14) emitFume(0.95, 1.55, 0, 0.1, 0.14, 0.38, 0.02, 0.34);
          }
          if (isSpeakNow && Math.random() < 0.28) {
            emitFume(0, -0.62, 1.12, 0.22, 0, 0.22, 0.26, 0.32);
          }
        }
        for (const p of fumePool) {
          if (p.life <= 0) {
            if (p.sprite.visible) {
              p.sprite.visible = false;
              p.mat.opacity = 0;
            }
            continue;
          }
          p.life -= dt;
          if (p.life <= 0) {
            p.sprite.visible = false;
            p.mat.opacity = 0;
            continue;
          }
          const progress = 1 - p.life / p.maxLife;
          p.vx += (Math.random() - 0.5) * 0.25 * dt;
          p.sprite.position.x += p.vx * dt;
          p.sprite.position.y += p.vy * dt;
          p.sprite.position.z += p.vz * dt;
          const s = p.baseScale + progress * 0.72;
          p.sprite.scale.set(s, s, 1);
          const fadeIn = Math.min(1, progress / 0.18);
          const fadeOut = Math.pow(Math.max(0, 1 - progress), 1.4);
          p.mat.opacity = fadeIn * fadeOut * 0.26;
        }

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        resizeObs.disconnect();
        dom.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        stopSpeech();
        envRT.dispose();
        renderer.dispose();
        if (dom.parentElement === container) container.removeChild(dom);
      };
    } catch {
      setWebglError(true);
      return undefined;
    }
  }, [handleKnock, stopSpeech]);

  const statusLabel = !awake
    ? 'Slumbering'
    : isSpeaking
    ? 'Speaking'
    : isThinking
    ? 'Pondering'
    : 'Watchful';

  return (
    <div className="space-y-4">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-stone-950 border border-amber-700/50 px-4 py-2.5 text-amber-100">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              !awake
                ? 'bg-amber-600'
                : isSpeaking
                ? 'bg-emerald-400 animate-pulse'
                : isThinking
                ? 'bg-amber-300 animate-ping'
                : 'bg-emerald-400'
            }`}
          />
          <span className="font-bold text-amber-200">{statusLabel}</span>
          <span className="text-stone-500">·</span>
          <span className="text-[11px] text-amber-300/75">{getSkyLine()}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBrassOn((b) => !b)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
              brassOn
                ? 'bg-amber-900/60 border-amber-500/60 text-amber-200'
                : 'bg-stone-900 border-stone-700 text-stone-400'
            }`}
          >
            Brass Voice: {brassOn ? 'ON' : 'OFF'}
          </button>
          {awake && (
            <button
              type="button"
              onClick={sleepHead}
              className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5 text-amber-400" />
              Sleep
            </button>
          )}
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-[11px] cursor-pointer"
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 3D Oracle Stage */}
      <div
        className="relative rounded-2xl border border-amber-900/60 overflow-hidden shadow-inner"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(202,137,50,0.32) 0%, rgba(36,29,22,0.98) 65%, #16120f 100%)',
        }}
      >
        {toastMsg && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-stone-950/90 border border-amber-500/60 text-amber-200 text-xs px-3.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap max-w-[92%] truncate">
            {toastMsg}
          </div>
        )}

        <div className="relative w-full h-[380px] sm:h-[430px]">
          {webglError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-amber-200 gap-3">
              <Sparkles className="w-10 h-10 text-amber-400" />
              <p className="text-sm font-semibold">3D WebGL view is unavailable in this browser.</p>
              <p className="text-xs text-amber-300/75 max-w-sm">
                You can still knock thrice and pull the brass lever below to hear the Brazen Head speak.
              </p>
            </div>
          ) : (
            <div ref={containerRef} className="w-full h-full cursor-pointer select-none" />
          )}

          {/* Knock-to-Wake Overlay */}
          {!awake && (
            <div className="absolute bottom-4 inset-x-0 z-20 flex flex-col items-center gap-2 pointer-events-none px-4">
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`w-3 h-3 rounded-full border border-amber-500 transition-all ${
                      i < knockCount ? 'bg-amber-400 shadow-[0_0_8px_#d4af37]' : 'bg-transparent'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleKnock}
                className="pointer-events-auto px-4 py-1.5 rounded-lg bg-stone-950/85 hover:bg-stone-900 border border-amber-500/60 text-amber-200 text-xs font-semibold tracking-wide cursor-pointer shadow-lg"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Knock Thrice to Wake ({knockCount} / 3)
              </button>
            </div>
          )}

          {/* Spoken Subtitles Overlay */}
          {subtitle && isSpeaking && (
            <div className="absolute bottom-4 inset-x-4 z-20 bg-stone-950/85 border border-amber-600/50 rounded-xl px-4 py-2.5 text-center text-xs sm:text-sm text-amber-100 italic shadow-lg">
              {subtitle}
            </div>
          )}
        </div>

        {/* Oracle Question & Brass Lever Panel */}
        <div className="border-t border-amber-800/40 bg-stone-950/85 px-4 sm:px-6 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') consultOracle();
              }}
              placeholder="Whisper a question to the Brazen Head (optional)..."
              className="flex-1 bg-stone-900/90 border border-amber-800/60 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-amber-100 placeholder-amber-700/80 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={consultOracle}
              disabled={isThinking || isSpeaking}
              className={`relative px-5 py-2.5 rounded-lg border font-bold text-xs tracking-wider uppercase transition-all shrink-0 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                awake
                  ? 'bg-gradient-to-r from-amber-800 via-amber-600 to-amber-800 hover:from-amber-700 hover:to-amber-700 border-amber-400/70 text-amber-50 shadow-lg'
                  : 'bg-stone-800 border-amber-900/60 text-amber-400/75'
              } ${leverPulled ? 'translate-y-0.5 brightness-90' : ''}`}
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isThinking ? 'Pondering...' : isSpeaking ? 'Speaking...' : 'Pull Lever · Consult'}
            </button>
          </div>

          {fortuneText && (
            <div className="rounded-xl bg-amber-950/60 border border-amber-500/40 px-4 py-3 text-center space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                The Oracle Has Spoken
              </div>
              <p className="text-sm italic text-amber-100 leading-relaxed">“{fortuneText}”</p>
            </div>
          )}

          <p className="text-[11px] text-amber-200/65 text-center">
            Drag to orbit the bronze automaton. Click or tap the Head three times to wake it, then pull the lever—Seal #11
            unlocks the moment the Head speaks.
          </p>
        </div>
      </div>

      {/* Persistent Unlocked Banner */}
      {(hasSpoken || vaultUnlocked) && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Seal #11 Broken!</strong> The Brazen Head has spoken and unsealed your Vault Atlas entry.
            </span>
          </div>
          {awake && !isSpeaking && !isThinking && (
            <button
              type="button"
              onClick={consultOracle}
              className="px-3 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              Consult Again
            </button>
          )}
        </div>
      )}
    </div>
  );
};
