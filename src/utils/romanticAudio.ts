/**
 * Sintetizador ambiental suave (piano/caja musical delicada) mediante Web Audio API.
 * Permite que el botón de música funcione con una melodía instrumental romántica
 * aunque todavía no se haya agregado un archivo de audio propio en letterConfig.ts.
 */
class RomanticPianoLoop {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private delay: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;

  // Progresión serena en Fa mayor (Fmaj7 · Dm9 · Bbmaj7 · C6add9)
  private readonly sequence: Array<{ note: number; duration: number; velocity: number }> = [
    // Fmaj7
    { note: 174.61, duration: 3.6, velocity: 0.14 }, // F3
    { note: 261.63, duration: 2.8, velocity: 0.08 }, // C4
    { note: 329.63, duration: 2.8, velocity: 0.09 }, // E4
    { note: 440.0, duration: 2.6, velocity: 0.11 },  // A4
    { note: 523.25, duration: 2.2, velocity: 0.08 }, // C5
    { note: 392.0, duration: 2.4, velocity: 0.07 },  // G4
    // Dm9
    { note: 146.83, duration: 3.6, velocity: 0.14 }, // D3
    { note: 220.0, duration: 2.8, velocity: 0.08 },  // A3
    { note: 329.63, duration: 2.8, velocity: 0.09 }, // E4
    { note: 349.23, duration: 2.6, velocity: 0.1 },  // F4
    { note: 440.0, duration: 2.4, velocity: 0.09 },  // A4
    { note: 523.25, duration: 2.2, velocity: 0.06 }, // C5
    // Bbmaj7
    { note: 116.54, duration: 3.6, velocity: 0.15 }, // Bb2
    { note: 233.08, duration: 2.8, velocity: 0.08 }, // Bb3
    { note: 293.66, duration: 2.8, velocity: 0.09 }, // D4
    { note: 349.23, duration: 2.6, velocity: 0.08 }, // F4
    { note: 440.0, duration: 2.6, velocity: 0.11 },  // A4
    { note: 392.0, duration: 2.4, velocity: 0.07 },  // G4
    // C6 / Cmaj
    { note: 130.81, duration: 3.6, velocity: 0.14 }, // C3
    { note: 261.63, duration: 2.8, velocity: 0.08 }, // C4
    { note: 329.63, duration: 2.8, velocity: 0.09 }, // E4
    { note: 392.0, duration: 2.6, velocity: 0.09 },  // G4
    { note: 440.0, duration: 2.2, velocity: 0.08 },  // A4
    { note: 329.63, duration: 2.8, velocity: 0.07 }, // E4
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 980;
      this.filter.Q.value = 0.7;

      // Eco suave tipo sala íntima
      this.delay = this.ctx.createDelay(1.0);
      this.delay.delayTime.value = 0.42;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.32;

      this.filter.connect(this.masterGain);
      this.filter.connect(this.delay);
      this.delay.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delay);
      this.delay.connect(wetGain);
      wetGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playNote(freq: number, duration: number, velocity: number): void {
    if (!this.ctx || !this.filter) return;
    const now = this.ctx.currentTime;

    const oscFundamental = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq, now);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(velocity, now + 0.06);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, now + 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscFundamental.connect(env);
    oscOver.connect(overGain);
    overGain.connect(env);
    env.connect(this.filter);

    oscFundamental.start(now);
    oscOver.start(now);
    oscFundamental.stop(now + duration + 0.1);
    oscOver.stop(now + duration + 0.1);
  }

  private scheduleNext(): void {
    if (!this.playing) return;
    const entry = this.sequence[this.step % this.sequence.length];
    this.playNote(entry.note, entry.duration, entry.velocity);
    // Cadencia suave tipo respiración: el bajo inicia el compás y luego fluyen las notas
    const isBass = this.step % 6 === 0;
    this.step += 1;
    const intervalMs = isBass ? 640 : 780;
    this.timer = window.setTimeout(() => this.scheduleNext(), intervalMs);
  }

  public start(): void {
    if (this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.55, now + 0.8);

    this.scheduleNext();
  }

  public stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.filter = null;
      this.delay = null;
      this.delayFeedback = null;
    }
  }
}

export const romanticPiano = new RomanticPianoLoop();
