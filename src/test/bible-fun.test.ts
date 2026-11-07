import { describe, it, expect } from 'vitest';
import {
  QUIZ_QUESTIONS, LEVEL_POINTS, PRIZE_SCORE,
  questionsByLevel, scoreForAnswer, maxScore, wonPrize,
  MAZE_GRID, mazeStart, mazeMove,
  SEVEN_DIFFERENCES, differencesProgress,
  shufflePuzzle, puzzleSolved,
} from '@/lib/bible-fun';

describe('Quiz Bíblico', () => {
  it('ordena perguntas do fácil ao desafio', () => {
    const ordered = questionsByLevel(QUIZ_QUESTIONS);
    expect(ordered[0]!.level).toBe('facil');
    expect(ordered.at(-1)?.level).toBe('desafio');
    expect(ordered).toHaveLength(QUIZ_QUESTIONS.length);
  });

  it('pontua por nível apenas quando a resposta está correta', () => {
    const q = QUIZ_QUESTIONS.find(x => x.level === 'desafio')!;
    expect(scoreForAnswer(q, true)).toBe(LEVEL_POINTS.desafio);
    expect(scoreForAnswer(q, false)).toBe(0);
  });

  it('presente exige acertar todas as perguntas', () => {
    expect(maxScore(QUIZ_QUESTIONS)).toBe(PRIZE_SCORE);
    expect(wonPrize(PRIZE_SCORE)).toBe(true);
    expect(wonPrize(PRIZE_SCORE - 10)).toBe(false);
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

describe('Labirinto bíblico', () => {
  it('começa no ponto S e não atravessa paredes', () => {
    const start = mazeStart(MAZE_GRID);
    expect(MAZE_GRID[start.row]![start.col]).toBe('S');
    const blocked = mazeMove(start, MAZE_GRID, -1, 0); // parede acima
    expect(blocked).toEqual(start);
  });

  it('declara vitória ao alcançar o destino E', () => {
    let s = mazeStart(MAZE_GRID);
    // Caminho válido: desce até a linha 5, cruza, desce e vai até o E.
    const moves: [number, number][] = [
      [0, 1], [1, 0], [1, 0], [0, -1], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1],
      [1, 0], [1, 0], [0, 1], [0, 1], [0, 1],
    ];
    for (const [dr, dc] of moves) s = mazeMove(s, MAZE_GRID, dr, dc);
    expect(MAZE_GRID[s.row]![s.col]).toBe('E');
    expect(s.won).toBe(true);
  });
});

describe('Jogo dos sete erros', () => {
  it('tem exatamente sete diferenças e progresso legível', () => {
    expect(SEVEN_DIFFERENCES).toHaveLength(7);
    expect(differencesProgress(['a', 'b', 'c'])).toBe('3 de 7 diferenças encontradas');
  });
});

describe('Quebra-cabeça', () => {
  it('embaralha sem perder peças e detecta solução', () => {
    const tiles = shufflePuzzle(3, 42);
    expect([...tiles].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(puzzleSolved(tiles)).toBe(false);
    expect(puzzleSolved([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(true);
  });
});
