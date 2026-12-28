const MUTE_STORAGE_KEY = 'five_signets_sfx_muted';

class SoundController {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
      } catch {
        this.muted = false;
      }
    }
  }

  setMuted(next: boolean) {
    this.muted = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer || this.noiseBuffer.sampleRate !== ctx.sampleRate) {
      const length = Math.floor(ctx.sampleRate * 0.35);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.noiseBuffer;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.06,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.008, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private playNoise(
    duration: number,
    filterFreq: number,
    q: number,
    gainVal: number,
    delay = 0,
    filterType: BiquadFilterType = 'bandpass',
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + duration);
    }
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  /** Crisp parchment/table card placement snap */
  playCardSnap(delay = 0) {
    this.playNoise(0.055, 2200, 1.4, 0.045, delay, 'bandpass', 1200);
    this.playTone(440, 0.08, 'triangle', 0.06, delay);
    this.playTone(587.33, 0.09, 'triangle', 0.045, delay + 0.035);
  }

  /** Soft brushed parchment slide for drawing a card */
  playCardDraw(delay = 0) {
    this.playNoise(0.095, 1900, 1.8, 0.032, delay, 'bandpass', 3100);
    this.playTone(520, 0.06, 'sine', 0.022, delay + 0.015, 620);
  }

  /** Softer, lower woody tap so opponent/bot card plays sound distinct */
  playBotCardSnap(delay = 0) {
    this.playNoise(0.05, 1100, 1.5, 0.03, delay, 'lowpass');
    this.playTone(295, 0.075, 'triangle', 0.048, delay, 240);
    this.playTone(355, 0.075, 'triangle', 0.036, delay + 0.035);
  }

  /** Warm wax-seal melt drop */
  playInkDrop(delay = 0) {
    this.playTone(250, 0.14, 'sine', 0.075, delay, 430);
    this.playTone(480, 0.12, 'sine', 0.048, delay + 0.05, 560);
    this.playNoise(0.06, 650, 2.0, 0.02, delay, 'lowpass');
  }

  /** Softer, lower wax-seal melt drop for opponent/bot */
  playBotInkDrop(delay = 0) {
    this.playTone(205, 0.12, 'sine', 0.052, delay, 315);
    this.playTone(340, 0.09, 'sine', 0.032, delay + 0.045);
  }

  /** Light brass latch tick when entering or exiting Melt a Card mode */
  playSealToggle(active: boolean) {
    if (active) {
      this.playTone(510, 0.06, 'triangle', 0.045, 0, 740);
      this.playTone(880, 0.07, 'sine', 0.03, 0.035);
    } else {
      this.playTone(620, 0.055, 'triangle', 0.038, 0, 440);
    }
  }

  /** Crisp wooden pick-up or put-down click when selecting/canceling an attacker */
  playSelectAttacker(selected = true) {
    if (selected) {
      this.playNoise(0.03, 1800, 2.2, 0.025, 0, 'bandpass');
      this.playTone(620, 0.055, 'triangle', 0.045, 0, 700);
    } else {
      this.playTone(420, 0.05, 'triangle', 0.032, 0, 340);
    }
  }

  /** Bright C5–E5–G5 arpeggio for cracking seals, gaining Clues, or resolving friendly targets */
  playQuestLore(delay = 0) {
    this.playTone(523.25, 0.14, 'triangle', 0.068, delay);
    this.playTone(659.25, 0.14, 'triangle', 0.068, delay + 0.07);
    this.playTone(783.99, 0.24, 'triangle', 0.075, delay + 0.14);
    this.playTone(1046.5, 0.18, 'sine', 0.022, delay + 0.18);
  }

  /** Muted 2-note chime when the opponent/bot cracks a seal for Clues */
  playBotQuestLore(delay = 0) {
    this.playTone(392.0, 0.12, 'sine', 0.045, delay);
    this.playTone(493.88, 0.15, 'sine', 0.042, delay + 0.065);
  }

  /** Punchy wooden/metallic impact for player Intercept clashes and hostile targeting */
  playChallengeClash(delay = 0) {
    this.playNoise(0.09, 1300, 1.1, 0.055, delay, 'bandpass', 480);
    this.playTone(195, 0.12, 'sawtooth', 0.048, delay, 120);
    this.playTone(140, 0.16, 'triangle', 0.065, delay + 0.045, 92);
  }

  /** Deeper, slightly softer impact when the opponent/bot intercepts your Agent */
  playBotClash(delay = 0) {
    this.playNoise(0.08, 920, 1.2, 0.042, delay, 'lowpass', 360);
    this.playTone(150, 0.13, 'sawtooth', 0.036, delay, 96);
    this.playTone(112, 0.15, 'triangle', 0.05, delay + 0.04, 78);
  }

  /** Hollow descending drop + paper flutter when an Agent is defeated */
  playCardDefeat(delay = 0) {
    this.playNoise(0.14, 1500, 0.9, 0.04, delay, 'bandpass', 420);
    this.playTone(230, 0.18, 'triangle', 0.055, delay, 95);
    this.playTone(165, 0.22, 'sine', 0.038, delay + 0.06, 72);
  }

  /** Gentle, polite low double-buzz for rejected / illegal moves */
  playIllegalMove() {
    const ctx = this.getContext();
    if (!ctx) return;
    const playSoftBuzz = (freq: number, offset: number) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.105);
    };
    playSoftBuzz(165, 0);
    playSoftBuzz(132, 0.085);
  }

  /** Subtle turn-handoff chime distinguishing your turn from passing to the opponent */
  playTurnChime(isOwnTurn: boolean, delay = 0) {
    if (isOwnTurn) {
      this.playTone(392.0, 0.11, 'triangle', 0.042, delay);
      this.playTone(523.25, 0.16, 'triangle', 0.048, delay + 0.075);
    } else {
      this.playNoise(0.05, 1600, 1.4, 0.025, delay, 'bandpass', 950);
      this.playTone(440.0, 0.09, 'triangle', 0.036, delay);
      this.playTone(329.63, 0.13, 'triangle', 0.032, delay + 0.06);
    }
  }

  /** Dry mechanical tick for Co-op Seal Chambers */
  playGearClick(delay = 0) {
    this.playTone(680, 0.05, 'square', 0.03, delay);
  }

  /** Celebratory full-octave fanfare for winning matches, unlocking Vaults & big rewards */
  playVaultUnlock(delay = 0) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.25, 'triangle', 0.078, delay + i * 0.09));
    this.playTone(1318.5, 0.34, 'sine', 0.028, delay + 0.27);
  }

  /** Warm, gentle descending motif when losing a Card Arena match */
  playMatchLoss(delay = 0) {
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((n, i) =>
      this.playTone(n, i === notes.length - 1 ? 0.38 : 0.18, 'triangle', 0.052, delay + i * 0.13)
    );
    this.playTone(196.0, 0.42, 'sine', 0.028, delay + 0.39);
  }
}

export const soundFx = new SoundController();
