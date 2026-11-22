import { describe, expect, it } from 'vitest';
import {
  COLORING_IMAGES,
  applyMask,
  fitSize,
  floodFillHint,
  floodFillMask,
  hexToRgb,
  normalizePaper,
} from '@/lib/coloring-image';

const W = 7;
const H = 5;

/** Papel branco atravessado por uma linha escura vertical em x = 3. */
function synthetic(): Uint8ClampedArray {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const p = (y * W + x) * 4;
      const ink = x === 3 ? 20 : 250;
      data[p] = ink; data[p + 1] = ink; data[p + 2] = ink; data[p + 3] = 255;
    }
  }
  return data;
}

function greyRow(values: number[]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(values.length * 4);
  values.forEach((v, i) => {
    data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255;
  });
  return data;
}

describe('Fichas de colorir em imagem', () => {
  it('traz as quatro artes enviadas, com endereço publicado e referência bíblica', () => {
    const ids = COLORING_IMAGES.map(i => i.id);
    expect(ids).toContain('jesus-criancas');
    expect(ids).toContain('daniel-leoes');
    expect(ids).toContain('davi-golias');
    expect(COLORING_IMAGES.find(i => i.id === 'davi-golias')?.title).toBe('Davi enfrenta Golias');
    expect(ids).toContain('milagre-paes-peixes');
    expect(COLORING_IMAGES.find(i => i.id === 'milagre-paes-peixes')?.title).toBe('Milagre dos cinco pães e dois peixes');
    expect(COLORING_IMAGES.find(i => i.id === 'milagre-paes-peixes')?.reference).toBe('João 6:9');
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(COLORING_IMAGES.map(i => i.title)).size).toBe(ids.length);
    for (const image of COLORING_IMAGES) {
      expect(image.url.startsWith('/__l5e/assets-v1/')).toBe(true);
      expect(image.reference).toMatch(/:\d/);
      expect(image.alt.length).toBeGreaterThan(30);
    }
  });
});

describe('Preenchimento por toque', () => {
  it('pinta a área clara e para na linha escura', () => {
    const result = floodFillMask(synthetic(), W, H, 0, 0);
    expect(result.blocked).toBeUndefined();
    expect(result.count).toBe(3 * H); // as três colunas à esquerda da linha
    expect(result.mask[0]).toBe(1);
    expect(result.mask[3]).toBe(0); // a própria linha
    expect(result.mask[6]).toBe(0); // do outro lado da linha não vaza
  });

  it('recusa tocar em cima do traço escuro', () => {
    const result = floodFillMask(synthetic(), W, H, 3, 2);
    expect(result.blocked).toBe('line');
    expect(result.count).toBe(0);
  });

  it('recusa toque fora do desenho', () => {
    expect(floodFillMask(synthetic(), W, H, -1, 0).blocked).toBe('outside');
    expect(floodFillMask(synthetic(), W, H, 0, H).blocked).toBe('outside');
  });

  it('não pinta quando a área vazaria para a imagem inteira', () => {
    const result = floodFillMask(synthetic(), W, H, 0, 0, { maxRatio: 0.1 });
    expect(result.blocked).toBe('too-large');
    expect(result.count).toBe(0);
    expect(result.mask.some(v => v === 1)).toBe(false);
  });

  it('para onde o tom muda mais do que a tolerância', () => {
    const data = greyRow([250, 250, 200, 250, 250]);
    const result = floodFillMask(data, 5, 1, 0, 0);
    expect(result.count).toBe(2);
    expect(result.mask[2]).toBe(0);
  });

  it('explica em português cada recusa', () => {
    expect(floodFillHint('line')).toMatch(/clara/);
    expect(floodFillHint('too-large')).toMatch(/pincel/);
    expect(floodFillHint(undefined)).toBeNull();
  });
});

describe('Preparo da arte', () => {
  it('clareia o papel sem apagar a tinta', () => {
    const data = greyRow([240, 20]);
    normalizePaper(data, 232);
    expect(data[0]).toBe(255);
    expect(data[4]).toBe(20);
  });

  it('reduz a arte mantendo a proporção e nunca ampliando', () => {
    expect(fitSize(1312, 1199, 900)).toEqual({ width: 900, height: 822 });
    expect(fitSize(400, 300, 900)).toEqual({ width: 400, height: 300 });
    expect(fitSize(0, 0)).toEqual({ width: 1, height: 1 });
  });

  it('converte a cor da paleta em rgb', () => {
    expect(hexToRgb('#f4c542')).toEqual([244, 197, 66]);
    expect(hexToRgb('azul')).toEqual([128, 128, 128]);
  });
});

describe('Camada de cor', () => {
  it('pinta somente os pixels marcados', () => {
    const data = new Uint8ClampedArray(4 * 4); // 4 pixels transparentes
    const mask = new Uint8Array([1, 0, 1, 0]);
    const painted = applyMask(data, mask, [244, 197, 66]);
    expect(painted).toBe(2);
    expect([data[0], data[1], data[2], data[3]]).toEqual([244, 197, 66, 232]);
    expect([data[4], data[5], data[6], data[7]]).toEqual([0, 0, 0, 0]);
  });
});
