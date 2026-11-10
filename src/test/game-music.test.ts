import { describe, expect, it } from 'vitest';
import {
  MUSIC_TRACKS, trackForGame, midiToFreq, readMusicPrefs, writeMusicPrefs,
} from '@/lib/game-music';

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
    clear: () => map.clear(),
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  } as Storage;
}

describe('trilhas musicais dos jogos', () => {
  it('oferece pelo menos sete trilhas instrumentais diferentes', () => {
    expect(MUSIC_TRACKS.length).toBeGreaterThanOrEqual(7);
  });

  it('cada jogo tem uma trilha própria', () => {
    const games = ['puzzle', 'encaixe', 'colorir', 'erros', 'labirinto', 'memoria', 'arca', 'armadura', 'paciencia'];
    for (const game of games) {
      expect(trackForGame(game).id).toBe(game);
    }
  });

  it('todas as melodias são realmente distintas', () => {
    const signatures = MUSIC_TRACKS.map(t => t.melody.join(','));
    expect(new Set(signatures).size).toBe(MUSIC_TRACKS.length);
  });

  it('cada trilha é uma música contínua, não um efeito de clique', () => {
    for (const track of MUSIC_TRACKS) {
      expect(track.melody.length).toBeGreaterThanOrEqual(16);
      expect(track.bass.length).toBeGreaterThanOrEqual(4);
      expect(track.bpm).toBeGreaterThanOrEqual(50);
      expect(track.bpm).toBeLessThanOrEqual(130);
    }
  });

  it('todas as trilhas têm nome próprio para exibição', () => {
    const names = MUSIC_TRACKS.map(t => t.name);
    expect(new Set(names).size).toBe(MUSIC_TRACKS.length);
    for (const name of names) expect(name.length).toBeGreaterThan(3);
  });

  it('converte notas MIDI em frequências corretas', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(60)).toBeCloseTo(261.63, 1);
  });
});

describe('preferências de música', () => {
  it('usa música desligada e volume 0.5 por padrão', () => {
    const prefs = readMusicPrefs(fakeStorage());
    expect(prefs.enabled).toBe(false);
    expect(prefs.volume).toBe(0.5);
  });

  it('persiste e recupera as escolhas do usuário', () => {
    const storage = fakeStorage();
    writeMusicPrefs({ enabled: true, volume: 0.3 }, storage);
    expect(readMusicPrefs(storage)).toEqual({ enabled: true, volume: 0.3 });
  });

  it('limita o volume entre 0 e 1 ao salvar', () => {
    const storage = fakeStorage();
    writeMusicPrefs({ enabled: true, volume: 2.5 }, storage);
    expect(readMusicPrefs(storage).volume).toBe(1);
  });

  it('ignora volume inválido salvo e volta ao padrão', () => {
    const storage = fakeStorage({ 'game-music-volume': 'xyz' });
    expect(readMusicPrefs(storage).volume).toBe(0.5);
  });
});
