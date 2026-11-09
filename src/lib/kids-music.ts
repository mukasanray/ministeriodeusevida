// Trilha instrumental leve do Espaço Kids, gerada no navegador (áudio original,
// sintetizado com WebAudio — sem arquivos externos nem direitos de terceiros).
// O áudio começa desativado; a preferência vale apenas durante a sessão.

const STORAGE_KEY = 'kids-music-on';

// Melodia suave em pentatônica de dó maior (frequências em Hz).
const MELODY: number[] = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
  523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
];
const BASS: number[] = [261.63, 196.0, 220.0, 196.0];
const NOTE_SECONDS = 0.55;

export class KidsMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private volume = 0.5;
  playing = false;

  static preferredOn(): boolean {
    try { return sessionStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
  }

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.18;
      this.master.connect(this.ctx.destination);
    }
    return true;
  }

  private note(freq: number, start: number, seconds: number, gainValue: number, type: OscillatorType) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  private scheduleStep() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const m = MELODY[this.step % MELODY.length]!;
    this.note(m, now, NOTE_SECONDS * 0.95, 0.5, 'sine');
    this.note(m * 2, now, NOTE_SECONDS * 0.5, 0.12, 'triangle');
    if (this.step % 4 === 0) {
      this.note(BASS[(this.step / 4) % BASS.length]!, now, NOTE_SECONDS * 3.6, 0.3, 'sine');
    }
    this.step += 1;
  }

  play() {
    if (!this.ensureContext() || this.playing) return;
    void this.ctx!.resume();
    this.playing = true;
    this.scheduleStep();
    this.timer = setInterval(() => this.scheduleStep(), NOTE_SECONDS * 1000);
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* sessão sem armazenamento */ }
  }

  pause() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    try { sessionStorage.setItem(STORAGE_KEY, '0'); } catch { /* sessão sem armazenamento */ }
  }

  setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume * 0.18, this.ctx.currentTime, 0.05);
  }

  getVolume(): number {
    return this.volume;
  }
}
