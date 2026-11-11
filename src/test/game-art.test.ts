import { describe, expect, it } from 'vitest';
import {
  ARMOR_PIECES,
  DIFFERENCE_SETS,
  MAZES,
  MEMORY_SYMBOLS,
  NOAH_ANIMALS,
} from '@/lib/bible-fun';
import { GAME_ART, GAME_BACKGROUNDS } from '@/lib/game-art';

describe('artes 3D dos jogos', () => {
  it('toda arte referenciada nos dados existe em GAME_ART', () => {
    const refs: string[] = [];
    for (const set of DIFFERENCE_SETS) {
      for (const el of set.elements) if (el.art) refs.push(el.art);
    }
    for (const s of MEMORY_SYMBOLS) if (s.art) refs.push(s.art);
    for (const a of NOAH_ANIMALS) if (a.art) refs.push(a.art);
    for (const p of ARMOR_PIECES) if (p.art) refs.push(p.art);
    for (const m of MAZES) {
      if (m.heroArt) refs.push(m.heroArt);
      if (m.goalArt) refs.push(m.goalArt);
    }
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(GAME_ART[ref as keyof typeof GAME_ART], `arte ausente: ${ref}`).toBeTruthy();
    }
  });

  it('todo fundo referenciado existe em GAME_BACKGROUNDS', () => {
    const bgs = [
      ...DIFFERENCE_SETS.map(s => s.bgImage),
      ...MAZES.map(m => m.bgImage),
    ].filter((b): b is string => !!b);
    expect(bgs.length).toBeGreaterThan(0);
    for (const bg of bgs) {
      expect(GAME_BACKGROUNDS[bg as keyof typeof GAME_BACKGROUNDS], `fundo ausente: ${bg}`).toBeTruthy();
    }
  });

  it('os 12 símbolos da memória têm ilustração própria', () => {
    expect(MEMORY_SYMBOLS).toHaveLength(12);
    for (const s of MEMORY_SYMBOLS) expect(s.art).toBeTruthy();
  });

  it('as 6 peças da armadura têm ilustração própria', () => {
    expect(ARMOR_PIECES).toHaveLength(8);
    for (const p of ARMOR_PIECES.filter(p => !p.prayer)) expect(p.art).toBeTruthy();
  });

  it('cada cenário dos sete erros mantém 7 diferenças e fundo ilustrado', () => {
    for (const set of DIFFERENCE_SETS) {
      expect(set.elements.filter(e => e.diff)).toHaveLength(7);
      expect(set.bgImage).toBeTruthy();
    }
  });
});
