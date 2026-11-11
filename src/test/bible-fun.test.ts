import { describe, it, expect } from 'vitest';
import {
  QUIZ_QUESTIONS, LEVEL_POINTS, PRIZE_SCORE, MAX_SCORE, MEDALS,
  questionsByLevel, scoreForAnswer, maxScore, wonPrize, medalForScore,
  MAZES, mazeStart, mazeMove,
  DIFFERENCE_SETS, differencesOf, differencesProgress,
  PUZZLE_SCENES, PUZZLE_LEVELS, shufflePuzzle, shufflePuzzleGrid, puzzleSolved,
  COLORING_SHEETS, PAINT_BY_NUMBER,
  MEMORY_SYMBOLS, dealMemory, NOAH_ANIMALS, dealNoah, NOAH_PAIR_OPTIONS,
  ARMOR_PIECES, ARMOR_ZONES,
} from '@/lib/bible-fun';

describe('Quiz Bíblico', () => {
  it('tem 100 perguntas em quatro níveis de 25', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(100);
    for (const level of ['facil', 'comum', 'medio', 'dificil'] as const) {
      expect(QUIZ_QUESTIONS.filter(q => q.level === level)).toHaveLength(25);
    }
  });

  it('ordena perguntas do fácil ao difícil preservando o progresso', () => {
    const ordered = questionsByLevel(QUIZ_QUESTIONS, 42);
    expect(ordered[0]!.level).toBe('facil');
    expect(ordered[24]!.level).toBe('facil');
    expect(ordered[25]!.level).toBe('comum');
    expect(ordered[50]!.level).toBe('medio');
    expect(ordered[75]!.level).toBe('dificil');
    expect(ordered.at(-1)?.level).toBe('dificil');
    expect(ordered).toHaveLength(QUIZ_QUESTIONS.length);
  });

  it('pontua por nível apenas quando a resposta está correta', () => {
    expect(LEVEL_POINTS).toEqual({ facil: 0.5, comum: 1, medio: 1.5, dificil: 2.5 });
    const q = QUIZ_QUESTIONS.find(x => x.level === 'dificil')!;
    expect(scoreForAnswer(q, true)).toBe(2.5);
    expect(scoreForAnswer(q, false)).toBe(0);
  });

  it('pontuação máxima é 137,5 e a meta do presente é 100', () => {
    expect(maxScore(QUIZ_QUESTIONS)).toBe(MAX_SCORE);
    expect(MAX_SCORE).toBe(137.5);
    expect(PRIZE_SCORE).toBe(100);
    expect(wonPrize(100)).toBe(true);
    expect(wonPrize(99.5)).toBe(false);
  });

  it('medalhas cobrem todas as faixas de pontuação', () => {
    expect(medalForScore(0).id).toBe('semente');
    expect(medalForScore(25).id).toBe('aprendiz');
    expect(medalForScore(50).id).toBe('conhecedor');
    expect(medalForScore(75).id).toBe('mestre');
    expect(medalForScore(100).id).toBe('campeao');
    expect(medalForScore(137.5).id).toBe('campeao');
    for (const m of MEDALS) {
      expect(m.name.length).toBeGreaterThan(2);
      expect(m.icon.length).toBeGreaterThan(0);
      expect(m.description.length).toBeGreaterThan(10);
    }
  });

  it('todas as perguntas têm resposta válida e explicação', () => {
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });
});

describe('Labirintos bíblicos', () => {
  it('oferece vários labirintos com personagens diferentes', () => {
    expect(MAZES.length).toBeGreaterThanOrEqual(4);
    const heroes = new Set(MAZES.map(m => m.hero));
    expect(heroes.size).toBe(MAZES.length);
  });

  it('tem o cenário de Davi e Golias com os dois representados', () => {
    const davi = MAZES.find(m => m.id === 'davi');
    expect(davi).toBeTruthy();
    expect(davi!.heroArt).toBe('cajado');
    expect(davi!.goalArt).toBe('golias');
  });

  it('começa no ponto S e não atravessa paredes', () => {
    for (const maze of MAZES) {
      const start = mazeStart(maze.grid);
      expect(maze.grid[start.row]![start.col]).toBe('S');
      const blocked = mazeMove(start, maze.grid, -1, 0); // parede acima
      expect(blocked.row).toBe(start.row);
      expect(blocked.col).toBe(start.col);
    }
  });

  it('o personagem vira na direção do movimento', () => {
    const maze = MAZES[0]!;
    const start = mazeStart(maze.grid);
    const left = mazeMove(start, maze.grid, 0, -1);
    expect(left.facing).toBe('left');
    const right = mazeMove(start, maze.grid, 0, 1);
    expect(right.facing).toBe('right');
  });

  it('declara vitória ao alcançar o destino E', () => {
    const grid = MAZES[0]!.grid;
    let s = mazeStart(grid);
    const moves: [number, number][] = [
      [0, 1], [1, 0], [1, 0], [0, -1], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1],
      [1, 0], [1, 0], [0, 1], [0, 1], [0, 1],
    ];
    for (const [dr, dc] of moves) s = mazeMove(s, grid, dr, dc);
    expect(grid[s.row]![s.col]).toBe('E');
    expect(s.won).toBe(true);
  });
});

describe('Jogo dos sete erros', () => {
  it('tem pelo menos 10 cenários, cada um com exatamente sete diferenças', () => {
    expect(DIFFERENCE_SETS.length).toBeGreaterThanOrEqual(10);
    for (const set of DIFFERENCE_SETS) {
      expect(differencesOf(set)).toHaveLength(7);
    }
  });

  it('mostra o progresso de forma legível', () => {
    expect(differencesProgress(DIFFERENCE_SETS[0]!, ['a', 'b', 'c'])).toBe('3 de 7 diferenças encontradas');
  });
});

describe('Quebra-cabeças', () => {
  it('oferece várias cenas com 9 e 16 peças', () => {
    expect(PUZZLE_SCENES.length).toBeGreaterThanOrEqual(3);
    for (const scene of PUZZLE_SCENES) {
      expect(scene.tiles9).toHaveLength(9);
      expect(scene.tiles16).toHaveLength(16);
    }
  });

  it('embaralha sem perder peças e detecta solução', () => {
    const tiles = shufflePuzzle(3, 42);
    expect([...tiles].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(puzzleSolved(tiles)).toBe(false);
    expect(puzzleSolved([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(true);
  });

  it('oferece os níveis de 6, 12, 20 e 26 peças em grades exatas', () => {
    expect(PUZZLE_LEVELS.map(l => l.pieces)).toEqual([6, 12, 20, 26]);
    for (const l of PUZZLE_LEVELS) {
      expect(l.rows * l.cols).toBe(l.pieces);
      const tiles = shufflePuzzleGrid(l.pieces, 7);
      expect(tiles).toHaveLength(l.pieces);
      expect([...tiles].sort((a, b) => a - b)).toEqual(Array.from({ length: l.pieces }, (_, i) => i));
      expect(puzzleSolved(tiles)).toBe(false);
    }
  });

  it('inclui Moisés abrindo o mar e a multiplicação dos pães e peixes', () => {
    const ids = PUZZLE_SCENES.map(s => s.id);
    expect(ids).toContain('mar');
    expect(ids).toContain('paes');
    expect(ids).toContain('natal'); // cena de Jesus preservada
  });
});

describe('Colorir', () => {
  it('tem pelo menos 10 desenhos com regiões numeradas', () => {
    expect(COLORING_SHEETS.length).toBeGreaterThanOrEqual(10);
    for (const sheet of COLORING_SHEETS) {
      expect(sheet.regions.length).toBeGreaterThanOrEqual(4);
      for (const r of sheet.regions) {
        expect(PAINT_BY_NUMBER.some(p => p.n === r.number)).toBe(true);
      }
    }
  });

  it('a paleta por números tem tons diferentes da mesma cor', () => {
    const azuis = PAINT_BY_NUMBER.filter(p => p.name.toLowerCase().includes('azul'));
    expect(azuis.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Jogo da memória', () => {
  it('distribui pares embaralhados sem perder cartas', () => {
    const cards = dealMemory(6, 42);
    expect(cards).toHaveLength(12);
    const bySymbol = new Map<string, number>();
    for (const c of cards) bySymbol.set(c.symbolId, (bySymbol.get(c.symbolId) ?? 0) + 1);
    for (const count of bySymbol.values()) expect(count).toBe(2);
  });

  it('tem símbolos suficientes para o nível maior', () => {
    expect(MEMORY_SYMBOLS.length).toBeGreaterThanOrEqual(12);
  });

  it('aceita a opção de 4 pares', () => {
    const cards = dealMemory(4, 5);
    expect(cards).toHaveLength(8);
    expect(new Set(cards.map(c => c.symbolId)).size).toBe(4);
  });
});

describe('Arca de Noé', () => {
  it('distribui pares de animais diferentes', () => {
    const cards = dealNoah(4, 7);
    expect(cards).toHaveLength(8);
    const ids = new Set(cards.map(c => c.animalId));
    expect(ids.size).toBe(4);
  });

  it('oferece as dificuldades de 8 a 20 pares, com animais suficientes', () => {
    expect(NOAH_PAIR_OPTIONS).toEqual([8, 10, 12, 14, 16, 18, 20]);
    expect(NOAH_ANIMALS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(NOAH_ANIMALS.map(a => a.id)).size).toBe(NOAH_ANIMALS.length);
    for (const n of NOAH_PAIR_OPTIONS) {
      const cards = dealNoah(n, 11);
      expect(cards).toHaveLength(n * 2);
      expect(new Set(cards.map(c => c.animalId)).size).toBe(n);
    }
  });
});

describe('Armadura de Deus', () => {
  it('a couraça protege o tórax, não substitui o cinto de Efésios 6:14', () => {
    expect(ARMOR_PIECES.find(p => p.id === 'couraca')?.zone).toBe('peito');
    expect(ARMOR_PIECES.find(p => p.id === 'cinto')?.zone).toBe('cintura');
    expect(ARMOR_PIECES.filter(p => p.zone === 'peito')).toHaveLength(1);
  });
  it('tem as seis peças de Efésios 6 com referência e explicação', () => {
    expect(ARMOR_PIECES).toHaveLength(8);
    expect(ARMOR_PIECES.find(p => p.id === 'bota-esquerda')?.zone).toBe('pé esquerdo');
    expect(ARMOR_PIECES.find(p => p.id === 'bota-direita')?.zone).toBe('pé direito');
    expect(ARMOR_PIECES.find(p => p.id === 'oracao')?.prayer).toBe(true);
    expect(ARMOR_PIECES.find(p => p.id === 'oracao')?.zone).toBe('joelhos');
    for (const p of ARMOR_PIECES) {
      expect(p.reference.startsWith('Efésios 6')).toBe(true);
      expect(p.explanation.length).toBeGreaterThan(20);
      expect(ARMOR_ZONES.some(z => z.id === p.zone)).toBe(true);
    }
  });
});

describe('Colorir detalhado', () => {
  it('desenha as duas árvores depois do terreno para não esconder seus troncos', () => {
    for (const [id, ground] of [['davi', 'campo'], ['igreja', 'colina']]) {
      const sheet = COLORING_SHEETS.find(s => s.id === id);
      expect(sheet).toBeDefined();
      const ids = sheet?.regions.map(r => r.id) ?? [];
      expect(ids.indexOf('tronco')).toBeGreaterThan(ids.indexOf(ground ?? ''));
      expect(ids.indexOf('copa')).toBeGreaterThan(ids.indexOf(ground ?? ''));
    }
  });

  it('cada desenho tem ao menos 8 partes pintáveis com ids únicos', () => {
    for (const sheet of COLORING_SHEETS) {
      expect(sheet.regions.length).toBeGreaterThanOrEqual(8);
      expect(new Set(sheet.regions.map(r => r.id)).size).toBe(sheet.regions.length);
    }
  });
});
