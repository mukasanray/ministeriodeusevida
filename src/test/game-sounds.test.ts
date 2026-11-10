import { describe, expect, it } from 'vitest';
import { readSoundPrefs, writeSoundPrefs } from '@/lib/game-sounds';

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

describe('preferências de efeitos sonoros', () => {
  it('usa som ligado e volume 0.6 por padrão', () => {
    const prefs = readSoundPrefs(fakeStorage());
    expect(prefs.enabled).toBe(true);
    expect(prefs.volume).toBe(0.6);
  });

  it('lê preferências salvas entre sessões', () => {
    const storage = fakeStorage({ 'game-sfx-on': '0', 'game-sfx-volume': '0.25' });
    const prefs = readSoundPrefs(storage);
    expect(prefs.enabled).toBe(false);
    expect(prefs.volume).toBe(0.25);
  });

  it('persiste e recupera as escolhas do usuário', () => {
    const storage = fakeStorage();
    writeSoundPrefs({ enabled: false, volume: 0.4 }, storage);
    expect(readSoundPrefs(storage)).toEqual({ enabled: false, volume: 0.4 });
  });

  it('limita o volume entre 0 e 1 ao salvar', () => {
    const storage = fakeStorage();
    writeSoundPrefs({ enabled: true, volume: 1.8 }, storage);
    expect(readSoundPrefs(storage).volume).toBe(1);
  });

  it('ignora volume inválido salvo e volta ao padrão', () => {
    const storage = fakeStorage({ 'game-sfx-volume': 'abc' });
    expect(readSoundPrefs(storage).volume).toBe(0.6);
  });
});
