// Procedural Web Audio API sound synthesizer for crisp 2D card game feedback

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('ember_duel_muted');
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // Ignore storage errors
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('ember_duel_muted', String(mute));
    } catch {
      // Ignore storage errors
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel: number = 0.08,
    delay: number = 0,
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

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public selectCard() {
    this.playTone(520, 0.06, 'triangle', 0.07, 0, 660);
  }

  public lockIn() {
    this.playTone(220, 0.09, 'square', 0.05, 0, 140);
    this.playTone(440, 0.08, 'triangle', 0.06, 0.04, 520);
  }

  public revealFlip() {
    this.playTone(320, 0.12, 'sine', 0.07, 0, 580);
  }

  public wildcardTransform() {
    this.playTone(440, 0.1, 'triangle', 0.07, 0);
    this.playTone(587, 0.1, 'triangle', 0.07, 0.07);
    this.playTone(784, 0.16, 'sine', 0.08, 0.14);
  }

  public roundWin() {
    this.playTone(523.25, 0.11, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.2, 'sine', 0.09, 0.16);
  }

  public roundLose() {
    this.playTone(310, 0.12, 'sawtooth', 0.04, 0, 240);
    this.playTone(220, 0.22, 'triangle', 0.07, 0.09, 170);
  }

  public roundDraw() {
    this.playTone(392, 0.1, 'sine', 0.06, 0);
    this.playTone(392, 0.14, 'sine', 0.06, 0.11);
  }

  public matchVictory() {
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.1);
    this.playTone(783.99, 0.14, 'triangle', 0.09, 0.2);
    this.playTone(1046.5, 0.35, 'sine', 0.1, 0.3);
  }

  public matchDefeat() {
    this.playTone(349.23, 0.16, 'triangle', 0.07, 0);
    this.playTone(311.13, 0.16, 'triangle', 0.07, 0.14);
    this.playTone(261.63, 0.32, 'sine', 0.08, 0.28);
  }
}

export const sound = new SoundEngine();
