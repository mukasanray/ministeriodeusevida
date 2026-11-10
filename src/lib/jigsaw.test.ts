import { describe, it, expect } from 'vitest';
import {
  JIGSAW_LEVELS, pieceCount, buildPieces, piecePath, scatterPieces,
  snapRadius, isSnapped, jigsawProgress, shuffleIds, TAB_MARGIN,
} from './jigsaw';

describe('níveis do quebra-cabeça de encaixe', () => {
  it('tem os cinco níveis progressivos pedidos: 12, 24, 48, 96 e 150 peças', () => {
    expect(JIGSAW_LEVELS.map(pieceCount)).toEqual([12, 24, 48, 96, 150]);
  });
});

describe('buildPieces', () => {
  it('gera uma peça por célula da grade', () => {
    const level = JIGSAW_LEVELS[2]!; // 8x6
    expect(buildPieces(level, 42)).toHaveLength(48);
  });

  it('bordas do quadro são sempre retas', () => {
    const level = JIGSAW_LEVELS[0]!;
    for (const p of buildPieces(level, 7)) {
      if (p.row === 0) expect(p.edges.top).toBe(0);
      if (p.row === level.rows - 1) expect(p.edges.bottom).toBe(0);
      if (p.col === 0) expect(p.edges.left).toBe(0);
      if (p.col === level.cols - 1) expect(p.edges.right).toBe(0);
    }
  });

  it('arestas vizinhas são complementares (saliência encaixa em reentrância)', () => {
    const level = JIGSAW_LEVELS[1]!;
    const pieces = buildPieces(level, 99);
    const at = (r: number, c: number) => pieces.find(p => p.row === r && p.col === c)!;
    for (const p of pieces) {
      if (p.col + 1 < level.cols) expect(p.edges.right).toBe(-at(p.row, p.col + 1).edges.left);
      if (p.row + 1 < level.rows) expect(p.edges.bottom).toBe(-at(p.row + 1, p.col).edges.top);
    }
  });

  it('é determinístico para a mesma semente', () => {
    expect(buildPieces(JIGSAW_LEVELS[0]!, 5)).toEqual(buildPieces(JIGSAW_LEVELS[0]!, 5));
  });
});

describe('piecePath', () => {
  it('desenha curvas de encaixe nas arestas com saliência ou reentrância', () => {
    const d = piecePath({ top: 1, right: -1, bottom: 0, left: 0 }, 100, 100);
    expect(d.startsWith('M 0 0')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/C /g)!.length).toBe(6); // 3 curvas por aresta com encaixe
  });

  it('aresta reta não tem curvas', () => {
    const d = piecePath({ top: 0, right: 0, bottom: 0, left: 0 }, 100, 100);
    expect(d).not.toContain('C ');
  });
});

describe('scatterPieces', () => {
  it('espalha todas as peças dentro da superfície', () => {
    const level = JIGSAW_LEVELS[3]!; // 96 peças
    const spots = scatterPieces(level, 900, 600, 612, 800, 11);
    expect(spots).toHaveLength(96);
    expect(new Set(spots.map(s => s.pieceId)).size).toBe(96);
    for (const s of spots) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeGreaterThanOrEqual(612);
    }
  });
});

describe('encaixe', () => {
  it('valida o encaixe dentro do raio e rejeita fora dele', () => {
    const level = JIGSAW_LEVELS[0]!;
    const r = snapRadius(level, 900, 600);
    expect(isSnapped(105, 95, 100, 100, r)).toBe(true);
    expect(isSnapped(100 + r * 3, 100, 100, 100, r)).toBe(false);
  });

  it('relata o progresso e a conclusão', () => {
    expect(jigsawProgress(3, 12)).toBe('3 de 12 peças encaixadas — faltam 9');
    expect(jigsawProgress(12, 12)).toBe('Quebra-cabeça completo!');
  });
});

describe('shuffleIds', () => {
  it('embaralha sem perder nem repetir peças', () => {
    const ids = shuffleIds(150, 3);
    expect(ids).toHaveLength(150);
    expect(new Set(ids).size).toBe(150);
  });
});
