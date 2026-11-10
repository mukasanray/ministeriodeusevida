// Trilhas musicais instrumentais dos jogos bíblicos.
// Cada jogo tem uma melodia própria, contínua e em loop, sintetizada no
// navegador com WebAudio — áudio 100% original, sem arquivos externos e sem
// direitos de terceiros. A música só começa após interação do usuário e as
// preferências ficam salvas no navegador entre sessões.

export type MusicTrackId =
  | 'puzzle' | 'encaixe' | 'colorir' | 'erros'
  | 'labirinto' | 'memoria' | 'arca' | 'armadura' | 'paciencia';

export interface MusicTrack {
  id: MusicTrackId;
  name: string;
  bpm: number;
  leadWave: OscillatorType;
  harmony: number; // intervalo em semitons da voz de harmonia (0 = sem harmonia)
  percussion: boolean;
  melody: number[]; // notas MIDI, uma por colcheia (32 passos = 4 compassos)
  bass: number[]; // 4 notas MIDI, uma por compasso
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Nove trilhas distintas, uma para cada jogo.
export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'puzzle', name: 'Harpa da Criação', bpm: 72, leadWave: 'triangle', harmony: 7, percussion: false,
    melody: [
      72, 74, 76, 79, 76, 74, 72, 69, 72, 76, 79, 81, 79, 76, 74, 72,
      74, 76, 79, 76, 74, 72, 69, 67, 69, 72, 74, 76, 74, 72, 69, 72,
    ],
    bass: [48, 45, 41, 43],
  },
  {
    id: 'encaixe', name: 'Melodia do Encaixe', bpm: 80, leadWave: 'triangle', harmony: 4, percussion: false,
    melody: [
      67, 71, 74, 71, 69, 72, 76, 72, 67, 71, 74, 79, 76, 74, 71, 67,
      69, 72, 76, 72, 71, 74, 71, 69, 67, 69, 71, 74, 71, 69, 67, 67,
    ],
    bass: [43, 50, 45, 43],
  },
  {
    id: 'colorir', name: 'Flautas da Alegria', bpm: 100, leadWave: 'sine', harmony: 4, percussion: true,
    melody: [
      74, 76, 78, 81, 78, 76, 74, 71, 74, 78, 81, 83, 81, 78, 76, 74,
      76, 78, 81, 78, 76, 74, 71, 69, 71, 74, 76, 78, 76, 74, 73, 74,
    ],
    bass: [50, 45, 47, 50],
  },
  {
    id: 'erros', name: 'Descoberta no Templo', bpm: 88, leadWave: 'triangle', harmony: 0, percussion: true,
    melody: [
      69, 72, 71, 69, 67, 69, 72, 74, 76, 74, 72, 71, 69, 71, 72, 69,
      72, 74, 76, 74, 72, 71, 69, 67, 69, 71, 72, 74, 72, 71, 69, 69,
    ],
    bass: [45, 41, 43, 45],
  },
  {
    id: 'labirinto', name: 'Aventura no Deserto', bpm: 112, leadWave: 'square', harmony: 0, percussion: true,
    melody: [
      64, 67, 71, 67, 64, 67, 71, 74, 76, 74, 71, 67, 69, 67, 64, 62,
      64, 67, 71, 74, 71, 67, 64, 67, 69, 71, 69, 67, 66, 67, 64, 64,
    ],
    bass: [40, 40, 45, 43],
  },
  {
    id: 'memoria', name: 'Cordas do Coração', bpm: 66, leadWave: 'sine', harmony: 7, percussion: false,
    melody: [
      65, 69, 72, 69, 67, 65, 64, 65, 69, 72, 77, 76, 72, 69, 67, 65,
      67, 69, 72, 69, 65, 67, 69, 72, 74, 72, 69, 67, 65, 64, 65, 65,
    ],
    bass: [41, 46, 43, 41],
  },
  {
    id: 'arca', name: 'Canção da Arca', bpm: 116, leadWave: 'triangle', harmony: 4, percussion: true,
    melody: [
      60, 64, 67, 64, 65, 69, 65, 64, 62, 65, 67, 65, 64, 67, 72, 67,
      65, 69, 72, 69, 67, 65, 64, 62, 60, 62, 64, 65, 64, 62, 60, 60,
    ],
    bass: [36, 41, 38, 43],
  },
  {
    id: 'armadura', name: 'Trombetas da Coragem', bpm: 92, leadWave: 'sawtooth', harmony: 0, percussion: true,
    melody: [
      62, 65, 69, 65, 62, 65, 69, 72, 74, 72, 69, 65, 67, 65, 62, 60,
      62, 65, 69, 72, 69, 65, 62, 65, 67, 69, 67, 65, 64, 65, 62, 62,
    ],
    bass: [38, 38, 41, 43],
  },
  {
    id: 'paciencia', name: 'Alaúde da Paz', bpm: 60, leadWave: 'triangle', harmony: 7, percussion: false,
    melody: [
      67, 71, 74, 79, 74, 71, 67, 64, 67, 71, 74, 76, 74, 71, 69, 67,
      71, 74, 79, 74, 76, 74, 71, 69, 67, 69, 71, 74, 71, 69, 67, 67,
    ],
    bass: [43, 40, 45, 43],
  },
];

export function trackForGame(game: string): MusicTrack {
  return MUSIC_TRACKS.find(t => t.id === game) ?? MUSIC_TRACKS[0]!;
}

const ON_KEY = 'game-music-on';
const VOL_KEY = 'game-music-volume';

export interface MusicPrefs { enabled: boolean; volume: number }

export function readMusicPrefs(storage: Storage | null = safeStorage()): MusicPrefs {
  const enabled = storage?.getItem(ON_KEY) === '1'; // desligada por padrão
  const saved = storage?.getItem(VOL_KEY);
  const raw = saved === null || saved === undefined ? NaN : Number(saved);
  const volume = Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : 0.5;
  return { enabled, volume };
}

export function writeMusicPrefs(prefs: MusicPrefs, storage: Storage | null = safeStorage()) {
  try {
    storage?.setItem(ON_KEY, prefs.enabled ? '1' : '0');
    storage?.setItem(VOL_KEY, String(Math.min(1, Math.max(0, prefs.volume))));
  } catch { /* navegador sem armazenamento */ }
}

function safeStorage(): Storage | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

const STEP_COUNT = 32; // 4 compassos de 4/4 em colcheias
const LOOKAHEAD_MS = 120;
const SCHEDULE_AHEAD = 0.3;

class GameMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextStepTime = 0;
  private prefs: MusicPrefs = readMusicPrefs();

  playing = false;
  track: MusicTrack = MUSIC_TRACKS[0]!;

  get enabled() { return this.prefs.enabled; }
  get volume() { return this.prefs.volume; }

  private ensure(): boolean {
    if (typeof window === 'undefined') return false;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.prefs.volume * 0.16;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return true;
  }

  // ---------- Vozes sintetizadas ----------

  private lead(freq: number, start: number, dur: number, gain: number, wave: OscillatorType) {
    const c = this.ctx!;
    const osc = c.createOscillator();
    const env = c.createGain();
    const filter = c.createBiquadFilter();
    osc.type = wave;
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = wave === 'sawtooth' || wave === 'square' ? freq * 4 : 8000;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter).connect(env).connect(this.master!);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private bassNote(freq: number, start: number, dur: number, gain: number) {
    const c = this.ctx!;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + 0.08);
    env.gain.setValueAtTime(gain, start + dur * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(env).connect(this.master!);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private perc(start: number, gain: number) {
    const c = this.ctx!;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, start);
    osc.frequency.exponentialRampToValueAtTime(900, start + 0.05);
    env.gain.setValueAtTime(gain, start);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);
    osc.connect(env).connect(this.master!);
    osc.start(start);
    osc.stop(start + 0.08);
  }

  private scheduleStep(step: number, time: number) {
    const t = this.track;
    const stepDur = 30 / t.bpm; // duração da colcheia em segundos
    const midi = t.melody[step % t.melody.length]!;
    const freq = midiToFreq(midi);
    this.lead(freq, time, stepDur * 0.95, 0.5, t.leadWave);
    if (t.harmony > 0 && step % 2 === 0) {
      this.lead(midiToFreq(midi + t.harmony), time, stepDur * 1.8, 0.18, 'sine');
    }
    if (step % 8 === 0) {
      const bassMidi = t.bass[Math.floor(step / 8) % t.bass.length]!;
      this.bassNote(midiToFreq(bassMidi), time, stepDur * 7.5, 0.4);
    }
    if (t.percussion && step % 4 === 2) this.perc(time, 0.12);
  }

  private tick = () => {
    if (!this.ctx || !this.playing) return;
    const stepDur = 30 / this.track.bpm;
    while (this.nextStepTime < this.ctx.currentTime + SCHEDULE_AHEAD) {
      this.scheduleStep(this.step, this.nextStepTime);
      this.nextStepTime += stepDur;
      this.step = (this.step + 1) % STEP_COUNT;
    }
  };

  play(trackId?: MusicTrackId) {
    if (!this.ensure()) return;
    if (trackId) this.track = trackForGame(trackId);
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.nextStepTime = this.ctx!.currentTime + 0.06;
    this.timer = setInterval(this.tick, LOOKAHEAD_MS);
    this.prefs = { ...this.prefs, enabled: true };
    writeMusicPrefs(this.prefs);
  }

  pause() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.prefs = { ...this.prefs, enabled: false };
    writeMusicPrefs(this.prefs);
  }

  /** Troca de trilha com transição suave, sem reiniciar do silêncio. */
  setTrack(trackId: MusicTrackId) {
    const next = trackForGame(trackId);
    if (next.id === this.track.id) return;
    this.track = next;
    if (this.playing && this.master && this.ctx) {
      const now = this.ctx.currentTime;
      const target = this.prefs.volume * 0.16;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.02, now, 0.15);
      this.master.gain.setTargetAtTime(target, now + 0.5, 0.25);
      this.step = 0;
    }
  }

  setVolume(value: number) {
    this.prefs = { ...this.prefs, volume: Math.min(1, Math.max(0, value)) };
    writeMusicPrefs(this.prefs);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.prefs.volume * 0.16, this.ctx.currentTime, 0.05);
    }
  }
}

export const gameMusic = new GameMusic();
