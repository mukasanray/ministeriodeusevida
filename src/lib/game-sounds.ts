// Sistema de identidade sonora dos jogos bíblicos.
// Todo o áudio é original, sintetizado no navegador com WebAudio — sem
// arquivos externos, sem direitos de terceiros e sem reprodução automática:
// o contexto de áudio só é criado após a primeira interação do usuário.
// As preferências de efeitos sonoros ficam salvas no navegador entre sessões.

export type GameSoundId =
  | 'puzzle' | 'encaixe' | 'colorir' | 'erros'
  | 'labirinto' | 'memoria' | 'arca' | 'armadura' | 'paciencia';

export type SoundEvent = 'start' | 'select' | 'success' | 'error' | 'win';

const ON_KEY = 'game-sfx-on';
const VOL_KEY = 'game-sfx-volume';

export interface SoundPrefs { enabled: boolean; volume: number }

export function readSoundPrefs(storage: Storage | null = safeStorage()): SoundPrefs {
  const enabled = storage?.getItem(ON_KEY) !== '0'; // ligado por padrão
  const saved = storage?.getItem(VOL_KEY);
  const raw = saved === null || saved === undefined ? NaN : Number(saved);
  const volume = Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : 0.6;
  return { enabled, volume };
}

export function writeSoundPrefs(prefs: SoundPrefs, storage: Storage | null = safeStorage()) {
  try {
    storage?.setItem(ON_KEY, prefs.enabled ? '1' : '0');
    storage?.setItem(VOL_KEY, String(Math.min(1, Math.max(0, prefs.volume))));
  } catch { /* navegador sem armazenamento */ }
}

function safeStorage(): Storage | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

class GameSounds {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private prefs: SoundPrefs = readSoundPrefs();
  private fluteStep = 0;

  get enabled() { return this.prefs.enabled; }
  get volume() { return this.prefs.volume; }

  setEnabled(on: boolean) {
    this.prefs = { ...this.prefs, enabled: on };
    writeSoundPrefs(this.prefs);
  }

  setVolume(value: number) {
    this.prefs = { ...this.prefs, volume: Math.min(1, Math.max(0, value)) };
    writeSoundPrefs(this.prefs);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.prefs.volume, this.ctx.currentTime, 0.03);
    }
  }

  private ensure(): boolean {
    if (typeof window === 'undefined') return false;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.prefs.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return true;
  }

  // ---------- Instrumentos sintetizados ----------

  /** Harpa/alaúde: ataque rápido e decaimento suave, com oitava discreta. */
  private pluck(freq: number, delay = 0, dur = 0.5, gain = 0.16) {
    const c = this.ctx!, t = c.currentTime + delay;
    for (const [mult, g] of [[1, gain], [2, gain * 0.25]] as const) {
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq * mult;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(g, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(env).connect(this.master!);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }
  }

  /** Sino/címbalo suave: fundamental + parcial metálico, decaimento longo. */
  private bell(freq: number, delay = 0, dur = 0.9, gain = 0.1) {
    const c = this.ctx!, t = c.currentTime + delay;
    for (const [mult, g] of [[1, gain], [2.76, gain * 0.3]] as const) {
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(g, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(env).connect(this.master!);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }
  }

  /** Flauta antiga: senoidal com ataque suave e leve vibrato. */
  private flute(freq: number, delay = 0, dur = 0.45, gain = 0.12) {
    const c = this.ctx!, t = c.currentTime + delay;
    const osc = c.createOscillator();
    const env = c.createGain();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    lfo.frequency.value = 5.5;
    lfoGain.gain.value = freq * 0.006;
    lfo.connect(lfoGain).connect(osc.frequency);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.08);
    env.gain.setValueAtTime(gain, t + dur * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env).connect(this.master!);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
  }

  /** Trombeta/shofar: dente de serra filtrado com swell solene. Reservado a vitórias. */
  private brass(freq: number, delay = 0, dur = 0.6, gain = 0.1) {
    const c = this.ctx!, t = c.currentTime + delay;
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 2, t);
    filter.frequency.linearRampToValueAtTime(freq * 6, t + dur * 0.4);
    filter.frequency.linearRampToValueAtTime(freq * 2, t + dur);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.1);
    env.gain.setValueAtTime(gain, t + dur * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filter).connect(env).connect(this.master!);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  /** Brilho angelical: sinos altos em cascata, usado com moderação. */
  private shimmer(delay = 0) {
    [1568, 1976, 2349, 3136].forEach((f, i) => this.bell(f, delay + i * 0.09, 1.1, 0.05));
  }

  /** Estalo eletrônico curto (encaixe perfeito, virar carta). */
  private tick(freq = 1400, delay = 0, gain = 0.08) {
    const c = this.ctx!, t = c.currentTime + delay;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.07);
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(env).connect(this.master!);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  /** Erro discreto e não constrangedor: dois tons graves descendentes. */
  private softError() {
    this.pluck(220, 0, 0.25, 0.07);
    this.pluck(174, 0.12, 0.3, 0.06);
  }

  // ---------- Assinaturas por jogo ----------

  play(game: GameSoundId, event: SoundEvent) {
    if (!this.prefs.enabled || !this.ensure()) return;
    switch (game) {
      case 'puzzle':
      case 'encaixe':
        // Harpa delicada + estalo eletrônico de encaixe perfeito.
        if (event === 'select') this.pluck(523, 0, 0.3, 0.1);
        if (event === 'success') { this.pluck(659, 0, 0.35, 0.12); this.tick(1600, 0, 0.05); }
        if (event === 'error') this.softError();
        if (event === 'win') {
          [523, 659, 784, 1047].forEach((f, i) => this.pluck(f, i * 0.13, 0.6, 0.14));
          this.shimmer(0.55);
        }
        break;
      case 'colorir':
        // Flauta, harpa e sinos pequenos, alegres e delicados.
        if (event === 'select') this.bell(1175, 0, 0.4, 0.07);
        if (event === 'success') {
          const scale = [523, 587, 659, 784, 880];
          this.flute(scale[this.fluteStep++ % scale.length]!, 0, 0.35, 0.1);
        }
        if (event === 'win') {
          [784, 880, 1047, 1319].forEach((f, i) => this.bell(f, i * 0.12, 0.8, 0.08));
          this.shimmer(0.5);
        }
        break;
      case 'erros':
        // Toques de descoberta com címbalos suaves e sinos.
        if (event === 'select') this.tick(1800, 0, 0.04);
        if (event === 'success') { this.bell(1319, 0, 0.6, 0.09); this.tick(2000, 0.02, 0.04); }
        if (event === 'error') this.softError();
        if (event === 'win') {
          [659, 784, 988, 1319, 1568].forEach((f, i) => this.bell(f, i * 0.11, 0.7, 0.09));
          this.shimmer(0.6);
        }
        break;
      case 'labirinto':
        // Flautas e percussão leve no movimento; trombeta suave na chegada.
        if (event === 'select') this.flute(740, 0, 0.12, 0.05);
        if (event === 'win') {
          this.brass(392, 0, 0.5, 0.09);
          this.brass(523, 0.18, 0.7, 0.09);
          this.bell(1047, 0.4, 0.9, 0.07);
        }
        break;
      case 'memoria':
        // Carta virando + nota de harpa; toque de recompensa ao achar o par.
        if (event === 'select') { this.tick(900, 0, 0.05); this.pluck(440, 0.02, 0.25, 0.08); }
        if (event === 'success') { this.bell(988, 0, 0.5, 0.09); this.bell(1319, 0.1, 0.6, 0.08); }
        if (event === 'error') this.softError();
        if (event === 'win') {
          [523, 659, 784, 988, 1175].forEach((f, i) => this.pluck(f, i * 0.1, 0.5, 0.12));
          this.shimmer(0.5);
        }
        break;
      case 'arca':
        // Flautas e percussão divertida; fanfarra festiva ao completar os pares.
        if (event === 'select') this.tick(700, 0, 0.06);
        if (event === 'success') { this.flute(659, 0, 0.3, 0.1); this.flute(880, 0.1, 0.35, 0.09); this.tick(500, 0, 0.05); }
        if (event === 'error') this.softError();
        if (event === 'win') {
          this.brass(523, 0, 0.4, 0.08);
          this.brass(659, 0.15, 0.4, 0.08);
          this.brass(784, 0.3, 0.6, 0.09);
          this.shimmer(0.55);
        }
        break;
      case 'armadura':
        // Toque metálico nobre; shofar solene reservado à conquista final.
        if (event === 'select') this.tick(1100, 0, 0.05);
        if (event === 'success') { this.bell(880, 0, 0.6, 0.09); this.pluck(440, 0.05, 0.4, 0.08); }
        if (event === 'error') this.softError();
        if (event === 'win') {
          this.brass(294, 0, 1.1, 0.1); // shofar: swell grave e solene
          this.bell(1175, 0.5, 1.0, 0.07);
          this.shimmer(0.8);
        }
        break;
      case 'paciencia':
        // Harpa, alaúde e flauta discretos; celebração especial na conclusão.
        if (event === 'select') this.pluck(330, 0, 0.3, 0.08);
        if (event === 'success') this.pluck(494, 0, 0.35, 0.09);
        if (event === 'error') this.softError();
        if (event === 'win') {
          [392, 494, 587, 784].forEach((f, i) => this.pluck(f, i * 0.14, 0.6, 0.12));
          this.flute(1047, 0.6, 0.7, 0.09);
          this.brass(523, 0.8, 0.8, 0.08);
          this.shimmer(1.0);
        }
        break;
    }
  }
}

export const gameSounds = new GameSounds();
