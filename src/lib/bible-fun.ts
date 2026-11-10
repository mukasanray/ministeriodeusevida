// Dados e regras da sessão de entretenimento bíblico.
// A equipe pode adicionar, editar e organizar perguntas e jogos neste arquivo
// e em src/lib/quiz-questions.ts, sem reconstruir a interface.

import { QUIZ_QUESTIONS, type QuizLevel, type QuizQuestion } from './quiz-questions';

export { QUIZ_QUESTIONS };
export type { QuizLevel, QuizQuestion };

export const LEVEL_LABELS: Record<QuizLevel, string> = {
  facil: 'Fácil',
  comum: 'Comum',
  medio: 'Médio',
  dificil: 'Difícil',
};

export const LEVEL_ORDER: QuizLevel[] = ['facil', 'comum', 'medio', 'dificil'];

export const LEVEL_POINTS: Record<QuizLevel, number> = {
  facil: 0.5,
  comum: 1,
  medio: 1.5,
  dificil: 2.5,
};

// Meta do presente e pontuação máxima (25 perguntas por nível: 12,5 + 25 + 37,5 + 62,5).
export const PRIZE_SCORE = 100;
export const MAX_SCORE = 137.5;

// ---------- Medalhas ----------

export interface Medal {
  id: string;
  name: string;
  icon: string;
  minScore: number;
  description: string;
}

export const MEDALS: Medal[] = [
  { id: 'campeao', name: 'Campeão da Fé', icon: '🏆', minScore: 100, description: 'Alcançou a meta de 100 pontos e ganhou o presente!' },
  { id: 'mestre', name: 'Mestre da Palavra', icon: '🥇', minScore: 75, description: 'Conhecimento profundo das Escrituras.' },
  { id: 'conhecedor', name: 'Conhecedor da Bíblia', icon: '🥈', minScore: 50, description: 'Caminha firme no conhecimento bíblico.' },
  { id: 'aprendiz', name: 'Aprendiz da Palavra', icon: '🥉', minScore: 25, description: 'Está crescendo no conhecimento da Palavra.' },
  { id: 'semente', name: 'Semente da Fé', icon: '🌱', minScore: 0, description: 'Todo começo é uma semente: continue aprendendo!' },
];

export function medalForScore(score: number): Medal {
  return MEDALS.find(m => score >= m.minScore) ?? MEDALS[MEDALS.length - 1]!;
}

// ---------- Perguntas ----------

// Embaralha dentro de cada nível, preservando a progressão de dificuldade.
export function questionsByLevel(questions: QuizQuestion[], seed = Date.now()): QuizQuestion[] {
  const active = questions.filter(q => q.active !== false);
  return LEVEL_ORDER.flatMap(level => shuffle(active.filter(q => q.level === level), seed + LEVEL_ORDER.indexOf(level)));
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = Math.abs(Math.floor(seed)) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function scoreForAnswer(question: QuizQuestion, correct: boolean): number {
  return correct ? LEVEL_POINTS[question.level] : 0;
}

export function maxScore(questions: QuizQuestion[]): number {
  return questions.filter(q => q.active !== false).reduce((sum, q) => sum + LEVEL_POINTS[q.level], 0);
}

export function wonPrize(score: number): boolean {
  return score >= PRIZE_SCORE;
}

export function formatScore(score: number): string {
  return score.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

// ---------- Espaço Kids: labirintos ----------

// Grade fixa. # = parede, . = caminho, S = início, E = destino.
export interface MazeDef {
  id: string;
  title: string;
  hero: string; // personagem que a criança guia
  goal: string; // destino
  /** IDs das ilustrações 3D em `GAME_ART` (src/lib/game-art.ts). */
  heroArt?: string | undefined;
  goalArt?: string | undefined;
  /** ID do fundo ilustrado em `GAME_BACKGROUNDS`. */
  bgImage?: string | undefined;
  hint: string;
  grid: string[];
}

export const MAZES: MazeDef[] = [
  {
    id: 'peixinho',
    title: 'Leve o peixinho até o barco',
    hero: '🐟',
    goal: '⛵',
    heroArt: 'peixinho',
    goalArt: 'barco',
    bgImage: 'jonas',
    hint: 'Guie o peixinho 🐟 pelo mar até o barco ⛵ dos discípulos.',
    grid: [
      '#########',
      '#S..#...#',
      '##.#.#.##',
      '#..#.#..#',
      '#.##.##.#',
      '#....#..#',
      '#.##.#.##',
      '#..#...E#',
      '#########',
    ],
  },
  {
    id: 'cordeiro',
    title: 'Leve o cordeirinho até o pasto',
    hero: '🐑',
    goal: '🌾',
    heroArt: 'cordeiro',
    goalArt: 'trigo',
    bgImage: 'pastor',
    hint: 'O bom pastor cuida das ovelhas. Guie o cordeirinho 🐑 até o pasto 🌾.',
    grid: [
      '#########',
      '#S....#.#',
      '#.####..#',
      '#.#.....#',
      '#.#.###.#',
      '#...#...#',
      '###.#.#.#',
      '#....#.E#',
      '#########',
    ],
  },
  {
    id: 'davi',
    title: 'Leve Davi até Golias',
    hero: '🧒',
    goal: '🛡️',
    heroArt: 'cajado',
    goalArt: 'golias',
    bgImage: 'davi',
    hint: 'Davi confiou em Deus. Guie o cajado de Davi 🧒 até o gigante Golias 🛡️ com coragem.',
    grid: [
      '#########',
      '#S..#...#',
      '#.##.#.##',
      '#...#...#',
      '#.#####.#',
      '#.......#',
      '#.#####.#',
      '#...#..E#',
      '#########',
    ],
  },
  {
    id: 'pomba',
    title: 'Leve a pomba até a arca',
    hero: '🕊️',
    goal: '🚪',
    heroArt: 'pomba',
    goalArt: 'arca',
    bgImage: 'arca',
    hint: 'Noé soltou a pomba. Guie a pomba 🕊️ de volta à arca 🚪.',
    grid: [
      '#########',
      '#S......#',
      '#.#.###.#',
      '#.#.#...#',
      '#.#.#...#',
      '#.#...#.#',
      '#.###.#.#',
      '#.....#E#',
      '#########',
    ],
  },
];

export interface MazeState {
  row: number;
  col: number;
  won: boolean;
  facing: 'left' | 'right';
}

export function mazeStart(grid: string[]): MazeState {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r]?.indexOf('S') ?? -1;
    if (c >= 0) return { row: r, col: c, won: false, facing: 'right' };
  }
  return { row: 1, col: 1, won: false, facing: 'right' };
}

export function mazeMove(state: MazeState, grid: string[], dr: number, dc: number): MazeState {
  const facing = dc < 0 ? 'left' : dc > 0 ? 'right' : state.facing;
  if (state.won) return { ...state, facing };
  const row = state.row + dr;
  const col = state.col + dc;
  const cell = grid[row]?.[col];
  if (!cell || cell === '#') return { ...state, facing };
  return { row, col, won: cell === 'E', facing };
}

// ---------- Espaço Kids: jogo dos sete erros ----------

export interface SceneElement {
  id: string;
  emoji: string;
  /** ID da ilustração 3D em `GAME_ART` (src/lib/game-art.ts); quando presente, substitui o emoji. */
  art?: string | undefined;
  x: number; // 0-100 (% da cena)
  y: number; // 0-100
  size: number; // px aproximados
  diff: boolean; // true = existe só na cena original (é uma diferença)
}

 export interface DifferenceSet {
  id: string;
  title: string;
  background: string; // cor de fundo da cena
  ground: string; // cor da faixa inferior
  /** ID do fundo ilustrado em `GAME_BACKGROUNDS` (src/lib/game-art.ts). */
  bgImage?: string | undefined;
  elements: SceneElement[];
}

export const DIFFERENCE_SETS: DifferenceSet[] = [
  {
    id: 'criacao', title: 'A criação do mundo', background: '#dff0ff', ground: '#bfe3bf', bgImage: 'pastor',
    elements: [
      { id: 'sol', emoji: '☀️', art: 'sol', x: 82, y: 12, size: 34, diff: false },
      { id: 'mar', emoji: '🌊', x: 20, y: 78, size: 30, diff: false },
      { id: 'estrela', emoji: '⭐', art: 'estrela', x: 18, y: 12, size: 24, diff: true },
      { id: 'lua', emoji: '🌙', x: 55, y: 10, size: 24, diff: true },
      { id: 'nuvem', emoji: '☁️', x: 40, y: 22, size: 28, diff: true },
      { id: 'passaro', emoji: '🕊️', art: 'pomba', x: 66, y: 30, size: 24, diff: true },
      { id: 'flor', emoji: '🌸', art: 'flor', x: 12, y: 84, size: 22, diff: true },
      { id: 'peixe', emoji: '🐟', art: 'peixinho', x: 78, y: 82, size: 24, diff: true },
      { id: 'arvore', emoji: '🌳', x: 88, y: 62, size: 30, diff: true },
    ],
  },
  {
    id: 'arca', title: 'A arca de Noé', background: '#dff0ff', ground: '#bfe3ff', bgImage: 'arca',
    elements: [
      { id: 'arca', emoji: '🚢', art: 'arca', x: 50, y: 55, size: 44, diff: false },
      { id: 'arco-iris', emoji: '🌈', art: 'arcoiris', x: 22, y: 16, size: 32, diff: false },
      { id: 'leao', emoji: '🦁', art: 'leao', x: 14, y: 80, size: 26, diff: true },
      { id: 'elefante', emoji: '🐘', art: 'elefante', x: 84, y: 80, size: 28, diff: true },
      { id: 'girafa', emoji: '🦒', art: 'girafa', x: 70, y: 22, size: 28, diff: true },
      { id: 'pomba', emoji: '🕊️', art: 'pomba', x: 42, y: 26, size: 22, diff: true },
      { id: 'nuvem', emoji: '🌧️', x: 86, y: 12, size: 26, diff: true },
      { id: 'tartaruga', emoji: '🐢', art: 'tartaruga', x: 32, y: 84, size: 22, diff: true },
      { id: 'pato', emoji: '🦆', art: 'pato', x: 58, y: 86, size: 22, diff: true },
    ],
  },
  {
    id: 'natal', title: 'O nascimento de Jesus', background: '#1c2a4a', ground: '#e8dfc8', bgImage: 'natal',
    elements: [
      { id: 'estrela', emoji: '🌟', art: 'estrela', x: 50, y: 10, size: 34, diff: false },
      { id: 'manjedoura', emoji: '👶', x: 50, y: 70, size: 30, diff: false },
      { id: 'anjo', emoji: '😇', x: 16, y: 24, size: 26, diff: true },
      { id: 'ovelha', emoji: '🐑', art: 'cordeiro', x: 82, y: 78, size: 24, diff: true },
      { id: 'camelo', emoji: '🐫', x: 14, y: 76, size: 26, diff: true },
      { id: 'lua', emoji: '🌙', x: 84, y: 14, size: 24, diff: true },
      { id: 'estrelinha', emoji: '✨', art: 'estrela', x: 30, y: 18, size: 20, diff: true },
      { id: 'sino', emoji: '🔔', x: 68, y: 30, size: 22, diff: true },
      { id: 'vela', emoji: '🕯️', art: 'vela', x: 66, y: 76, size: 22, diff: true },
    ],
  },
  {
    id: 'pesca', title: 'A pesca maravilhosa', background: '#dff0ff', ground: '#bfe3ff', bgImage: 'jonas',
    elements: [
      { id: 'barco', emoji: '⛵', art: 'barco', x: 50, y: 60, size: 40, diff: false },
      { id: 'sol', emoji: '☀️', art: 'sol', x: 14, y: 12, size: 30, diff: false },
      { id: 'peixe1', emoji: '🐟', art: 'peixinho', x: 20, y: 84, size: 24, diff: true },
      { id: 'peixe2', emoji: '🐠', x: 76, y: 82, size: 24, diff: true },
      { id: 'rede', emoji: '🥅', x: 84, y: 56, size: 26, diff: true },
      { id: 'gaivota', emoji: '🕊️', art: 'pomba', x: 62, y: 18, size: 22, diff: true },
      { id: 'nuvem', emoji: '☁️', x: 36, y: 14, size: 26, diff: true },
      { id: 'onda', emoji: '🌊', x: 34, y: 82, size: 24, diff: true },
      { id: 'cesta', emoji: '🧺', x: 12, y: 56, size: 24, diff: true },
    ],
  },
  {
    id: 'davi-golias', title: 'Davi e Golias', background: '#f3ecd9', ground: '#d9c9a3', bgImage: 'davi',
    elements: [
      { id: 'davi', emoji: '🧒', x: 22, y: 66, size: 32, diff: false },
      { id: 'golias', emoji: '🛡️', art: 'escudo', x: 78, y: 60, size: 38, diff: false },
      { id: 'ovelha', emoji: '🐑', art: 'cordeiro', x: 10, y: 84, size: 22, diff: true },
      { id: 'funda', emoji: '🪨', x: 40, y: 80, size: 22, diff: true },
      { id: 'sol', emoji: '☀️', art: 'sol', x: 50, y: 10, size: 28, diff: true },
      { id: 'tenda', emoji: '⛺', x: 88, y: 26, size: 26, diff: true },
      { id: 'harpa', emoji: '🎵', x: 12, y: 30, size: 22, diff: true },
      { id: 'arvore', emoji: '🌴', x: 62, y: 26, size: 26, diff: true },
      { id: 'passaro', emoji: '🐦', x: 34, y: 16, size: 20, diff: true },
    ],
  },
  {
    id: 'daniel', title: 'Daniel na cova dos leões', background: '#f3ecd9', ground: '#e0d3b0', bgImage: 'davi',
    elements: [
      { id: 'daniel', emoji: '🙏', x: 50, y: 62, size: 34, diff: false },
      { id: 'leao1', emoji: '🦁', art: 'leao', x: 20, y: 70, size: 30, diff: false },
      { id: 'leao2', emoji: '🦁', art: 'leao', x: 80, y: 70, size: 30, diff: true },
      { id: 'anjo', emoji: '😇', x: 50, y: 20, size: 28, diff: true },
      { id: 'lua', emoji: '🌙', x: 14, y: 14, size: 24, diff: true },
      { id: 'estrela', emoji: '⭐', art: 'estrela', x: 84, y: 16, size: 20, diff: true },
      { id: 'pedra', emoji: '🪨', x: 88, y: 40, size: 24, diff: true },
      { id: 'corrente', emoji: '⛓️', x: 12, y: 44, size: 22, diff: true },
      { id: 'luz', emoji: '✨', x: 34, y: 30, size: 20, diff: true },
    ],
  },
  {
    id: 'templo', title: 'O templo de Deus', background: '#fdf3dd', ground: '#e8dfc8', bgImage: 'natal',
    elements: [
      { id: 'templo', emoji: '⛪', x: 50, y: 58, size: 44, diff: false },
      { id: 'sol', emoji: '☀️', art: 'sol', x: 84, y: 12, size: 28, diff: false },
      { id: 'candelabro', emoji: '🕎', x: 16, y: 66, size: 26, diff: true },
      { id: 'biblia', emoji: '📖', art: 'biblia', x: 82, y: 72, size: 24, diff: true },
      { id: 'pomba', emoji: '🕊️', art: 'pomba', x: 30, y: 18, size: 22, diff: true },
      { id: 'nuvem', emoji: '☁️', x: 58, y: 14, size: 26, diff: true },
      { id: 'flor', emoji: '🌷', art: 'flor', x: 12, y: 84, size: 20, diff: true },
      { id: 'sino', emoji: '🔔', x: 66, y: 34, size: 22, diff: true },
      { id: 'estrela', emoji: '✨', art: 'estrela', x: 42, y: 28, size: 18, diff: true },
    ],
  },
  {
    id: 'ceia', title: 'A ceia do Senhor', background: '#f7ead9', ground: '#e3d0b3', bgImage: 'natal',
    elements: [
      { id: 'mesa', emoji: '🍞', art: 'pao', x: 50, y: 64, size: 36, diff: false },
      { id: 'calice', emoji: '🍷', x: 66, y: 64, size: 26, diff: false },
      { id: 'vela', emoji: '🕯️', art: 'vela', x: 18, y: 58, size: 24, diff: true },
      { id: 'uvas', emoji: '🍇', art: 'uvas', x: 84, y: 70, size: 24, diff: true },
      { id: 'peixe', emoji: '🐟', art: 'peixinho', x: 34, y: 74, size: 22, diff: true },
      { id: 'estrela', emoji: '⭐', art: 'estrela', x: 20, y: 16, size: 20, diff: true },
      { id: 'lua', emoji: '🌙', x: 80, y: 14, size: 24, diff: true },
      { id: 'coracao', emoji: '❤️', art: 'coracao', x: 50, y: 22, size: 22, diff: true },
      { id: 'oliveira', emoji: '🌿', x: 88, y: 36, size: 24, diff: true },
    ],
  },
  {
    id: 'pastor', title: 'O bom pastor', background: '#dff0ff', ground: '#bfe3bf', bgImage: 'pastor',
    elements: [
      { id: 'pastor', emoji: '🧑‍🌾', x: 50, y: 60, size: 36, diff: false },
      { id: 'ovelha1', emoji: '🐑', art: 'cordeiro', x: 20, y: 74, size: 26, diff: false },
      { id: 'ovelha2', emoji: '🐑', art: 'cordeiro', x: 78, y: 76, size: 26, diff: true },
      { id: 'ovelha3', emoji: '🐑', art: 'cordeiro', x: 36, y: 82, size: 24, diff: true },
      { id: 'sol', emoji: '☀️', art: 'sol', x: 16, y: 12, size: 28, diff: true },
      { id: 'nuvem', emoji: '☁️', x: 62, y: 14, size: 26, diff: true },
      { id: 'arvore', emoji: '🌳', x: 86, y: 34, size: 28, diff: true },
      { id: 'flor', emoji: '🌼', art: 'flor', x: 62, y: 84, size: 20, diff: true },
      { id: 'passaro', emoji: '🐦', x: 38, y: 20, size: 20, diff: true },
    ],
  },
  {
    id: 'jonas', title: 'Jonas e o grande peixe', background: '#cfe8ff', ground: '#9fd0f5', bgImage: 'jonas',
    elements: [
      { id: 'peixao', emoji: '🐋', art: 'peixinho', x: 50, y: 68, size: 44, diff: false },
      { id: 'barco', emoji: '⛵', art: 'barco', x: 18, y: 40, size: 30, diff: false },
      { id: 'jonas', emoji: '🧔', x: 82, y: 50, size: 26, diff: true },
      { id: 'lua', emoji: '🌙', x: 80, y: 12, size: 24, diff: true },
      { id: 'estrela', emoji: '⭐', art: 'estrela', x: 24, y: 14, size: 20, diff: true },
      { id: 'bolha', emoji: '🫧', x: 34, y: 56, size: 20, diff: true },
      { id: 'peixinho', emoji: '🐠', art: 'peixinho', x: 68, y: 82, size: 22, diff: true },
      { id: 'onda', emoji: '🌊', x: 14, y: 78, size: 24, diff: true },
      { id: 'nuvem', emoji: '🌧️', x: 50, y: 14, size: 26, diff: true },
    ],
  },
];

export function differencesOf(set: DifferenceSet): SceneElement[] {
  return set.elements.filter(e => e.diff);
}

export function differencesProgress(set: DifferenceSet, found: string[]): string {
  return `${found.length} de ${differencesOf(set).length} diferenças encontradas`;
}

// ---------- Espaço Kids: quebra-cabeças ----------

export interface PuzzleScene {
  id: string;
  title: string;
  tiles9: string[]; // 3x3
  tiles16: string[]; // 4x4
}

export const PUZZLE_SCENES: PuzzleScene[] = [
  {
    id: 'jonas',
    title: 'Jonas e o grande peixe',
    tiles9: ['🌊', '🐟', '⛵', '🌊', '⛵', '🐟', '🐟', '🌊', '⛵'],
    tiles16: ['🌊', '🐟', '⛵', '🌊', '⛵', '🐟', '🐟', '🌊', '⛵', '☀️', '🌊', '⛵', '🐟', '⛵', '🌊', '🕊️'],
  },
  {
    id: 'arca',
    title: 'A arca de Noé',
    tiles9: ['🌈', '🦁', '🐘', '🚢', '🚢', '🦒', '🐢', '🌊', '🕊️'],
    tiles16: ['🌈', '🦁', '🐘', '🦒', '🚢', '🚢', '🐢', '🦆', '🌊', '🌊', '🐷', '🐴', '☀️', '🕊️', '🌊', '🐰'],
  },
  {
    id: 'natal',
    title: 'O nascimento de Jesus',
    tiles9: ['⭐', '✨', '🌙', '🐑', '👶', '🐫', '🕯️', '😇', '🔔'],
    tiles16: ['⭐', '✨', '🌙', '✨', '🐑', '👶', '🐫', '🐑', '🕯️', '😇', '🔔', '🕯️', '✨', '🌟', '✨', '🌙'],
  },
  {
    id: 'mar',
    title: 'Moisés abre o mar Vermelho',
    tiles9: ['🌊', '🙏', '🌊', '🐟', '🚶', '🐟', '🌊', '✨', '🌊'],
    tiles16: ['🌊', '🙏', '🌊', '🐟', '🚶', '🚶‍♀️', '🐟', '🌊', '🌊', '✨', '🌊', '🐠', '🚶', '🐟', '🌊', '✨'],
  },
  {
    id: 'paes',
    title: 'Os cinco pães e dois peixinhos',
    tiles9: ['🍞', '🐟', '🧺', '👦', '🙏', '🍞', '🐟', '🍞', '🧺'],
    tiles16: ['🍞', '🐟', '🧺', '👦', '🙏', '🍞', '🐟', '🍞', '🧺', '👨‍👩‍👧', '🍞', '🐟', '🍞', '🧺', '🙏', '✨'],
  },
];

// Níveis de dificuldade do quebra-cabeça (grade retangular linhas × colunas).
export interface PuzzleLevel {
  pieces: number;
  rows: number;
  cols: number;
  label: string;
}

export const PUZZLE_LEVELS: PuzzleLevel[] = [
  { pieces: 6, rows: 2, cols: 3, label: '6 peças' },
  { pieces: 12, rows: 3, cols: 4, label: '12 peças' },
  { pieces: 20, rows: 4, cols: 5, label: '20 peças' },
  { pieces: 26, rows: 2, cols: 13, label: '26 peças' },
];

// Embaralhamento determinístico para testes.
export function shufflePuzzle(size: number, seed: number): number[] {
  return shufflePuzzleGrid(size * size, seed);
}

// Embaralha um total qualquer de peças (grades retangulares).
export function shufflePuzzleGrid(total: number, seed: number): number[] {
  const tiles = Array.from({ length: total }, (_, i) => i);
  let s = Math.abs(Math.floor(seed)) || 1;
  for (let i = tiles.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  // Garante que não comece resolvido.
  if (tiles.every((t, i) => t === i)) [tiles[0], tiles[1]] = [tiles[1]!, tiles[0]!];
  return tiles;
}

export function puzzleSolved(tiles: number[]): boolean {
  return tiles.every((t, i) => t === i);
}

// ---------- Espaço Kids: colorir ----------

// Paleta da pintura por números (tons variados: azuis para céu e mar, etc.).
export const PAINT_BY_NUMBER: { n: number; color: string; name: string }[] = [
  { n: 1, color: '#f4c542', name: 'Dourado' },
  { n: 2, color: '#7ec3f0', name: 'Azul do céu' },
  { n: 3, color: '#2b6cb0', name: 'Azul do mar' },
  { n: 4, color: '#7bc47f', name: 'Verde do campo' },
  { n: 5, color: '#e8865a', name: 'Laranja do pôr do sol' },
  { n: 6, color: '#8a6d4b', name: 'Marrom da madeira' },
];

export const FREE_COLORS: string[] = [
  '#f4c542', '#d9a417', '#f7e08a', '#7ec3f0', '#2b6cb0', '#1a3d6e',
  '#7bc47f', '#3d8b4f', '#1f5c33', '#e8865a', '#c2543a', '#f2b8a0',
  '#d96a8b', '#9b7bd9', '#6b4fa8', '#8a6d4b', '#5c4326', '#d9c9a3',
  '#f2c9a0', '#e8e8e8', '#8c8c8c', '#ffffff', '#1a1a1a',
];

export type ColoringShape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'path'; d: string };

export interface ColoringRegion {
  id: string;
  label: string;
  number: number; // número na pintura por números
  shape: ColoringShape;
  labelX: number; // posição do número
  labelY: number;
}

export interface ColoringSheet {
  id: string;
  title: string;
  regions: ColoringRegion[];
}

export const COLORING_SHEETS: ColoringSheet[] = [
  {
    id: 'barco', title: 'O barco no mar da Galileia',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 150 }, labelX: 60, labelY: 40 },
      { id: 'sol', label: 'Sol', number: 1, shape: { kind: 'circle', cx: 330, cy: 50, r: 32 }, labelX: 330, labelY: 55 },
      { id: 'mar', label: 'Mar', number: 3, shape: { kind: 'rect', x: 0, y: 150, w: 400, h: 110 }, labelX: 355, labelY: 215 },
      { id: 'peixe', label: 'Peixe', number: 5, shape: { kind: 'path', d: 'M 60 200 Q 90 175 120 200 Q 90 225 60 200 Z M 120 200 L 140 188 L 140 212 Z' }, labelX: 92, labelY: 205 },
      { id: 'barco', label: 'Barco', number: 6, shape: { kind: 'path', d: 'M 180 150 L 300 150 L 280 195 L 200 195 Z' }, labelX: 240, labelY: 178 },
      { id: 'vela', label: 'Vela do barco', number: 1, shape: { kind: 'path', d: 'M 240 150 L 240 70 L 290 140 Z' }, labelX: 258, labelY: 120 },
    ],
  },
  {
    id: 'arca', title: 'A arca de Noé e o arco-íris',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 160 }, labelX: 340, labelY: 30 },
      { id: 'arco1', label: 'Arco-íris (faixa de fora)', number: 5, shape: { kind: 'path', d: 'M 40 160 A 160 160 0 0 1 360 160 L 330 160 A 130 130 0 0 0 70 160 Z' }, labelX: 60, labelY: 90 },
      { id: 'arco2', label: 'Arco-íris (faixa de dentro)', number: 1, shape: { kind: 'path', d: 'M 70 160 A 130 130 0 0 1 330 160 L 300 160 A 100 100 0 0 0 100 160 Z' }, labelX: 95, labelY: 125 },
      { id: 'mar', label: 'Mar', number: 3, shape: { kind: 'rect', x: 0, y: 160, w: 400, h: 100 }, labelX: 30, labelY: 230 },
      { id: 'casco', label: 'Casco da arca', number: 6, shape: { kind: 'path', d: 'M 110 160 L 290 160 L 265 215 L 135 215 Z' }, labelX: 200, labelY: 195 },
      { id: 'cabine', label: 'Cabine da arca', number: 5, shape: { kind: 'rect', x: 160, y: 120, w: 80, h: 40 }, labelX: 200, labelY: 145 },
    ],
  },
  {
    id: 'cordeiro', title: 'O cordeirinho no campo',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 140 }, labelX: 50, labelY: 35 },
      { id: 'sol', label: 'Sol', number: 1, shape: { kind: 'circle', cx: 60, cy: 45, r: 26 }, labelX: 60, labelY: 50 },
      { id: 'campo', label: 'Campo', number: 4, shape: { kind: 'rect', x: 0, y: 140, w: 400, h: 120 }, labelX: 350, labelY: 230 },
      { id: 'corpo', label: 'Corpo do cordeiro', number: 6, shape: { kind: 'ellipse', cx: 200, cy: 185, rx: 60, ry: 38 }, labelX: 200, labelY: 190 },
      { id: 'cabeca', label: 'Cabeça do cordeiro', number: 5, shape: { kind: 'circle', cx: 265, cy: 160, r: 24 }, labelX: 265, labelY: 165 },
      { id: 'flor', label: 'Flor', number: 1, shape: { kind: 'circle', cx: 110, cy: 215, r: 12 }, labelX: 110, labelY: 220 },
    ],
  },
  {
    id: 'estrela', title: 'A estrela de Belém',
    regions: [
      { id: 'ceu', label: 'Céu da noite', number: 3, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 40, labelY: 30 },
      { id: 'estrela', label: 'Estrela grande', number: 1, shape: { kind: 'path', d: 'M 200 40 L 218 95 L 275 95 L 228 130 L 245 185 L 200 152 L 155 185 L 172 130 L 125 95 L 182 95 Z' }, labelX: 200, labelY: 120 },
      { id: 'casa', label: 'Casa de Belém', number: 6, shape: { kind: 'rect', x: 40, y: 180, w: 70, h: 55 }, labelX: 75, labelY: 212 },
      { id: 'telhado', label: 'Telhado', number: 5, shape: { kind: 'path', d: 'M 30 180 L 75 145 L 120 180 Z' }, labelX: 75, labelY: 172 },
      { id: 'lua', label: 'Lua', number: 2, shape: { kind: 'circle', cx: 335, cy: 55, r: 24 }, labelX: 335, labelY: 60 },
    ],
  },
  {
    id: 'paes', title: 'Os pães e os peixes',
    regions: [
      { id: 'fundo', label: 'Fundo', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 35, labelY: 30 },
      { id: 'cesta', label: 'Cesta', number: 6, shape: { kind: 'path', d: 'M 120 130 L 280 130 L 260 210 L 140 210 Z' }, labelX: 200, labelY: 195 },
      { id: 'pao1', label: 'Pão', number: 5, shape: { kind: 'ellipse', cx: 165, cy: 120, rx: 34, ry: 20 }, labelX: 165, labelY: 125 },
      { id: 'pao2', label: 'Pão', number: 1, shape: { kind: 'ellipse', cx: 235, cy: 118, rx: 34, ry: 20 }, labelX: 235, labelY: 123 },
      { id: 'peixe1', label: 'Peixe', number: 3, shape: { kind: 'path', d: 'M 60 220 Q 85 200 110 220 Q 85 240 60 220 Z M 110 220 L 126 210 L 126 230 Z' }, labelX: 86, labelY: 225 },
      { id: 'peixe2', label: 'Peixe', number: 4, shape: { kind: 'path', d: 'M 290 60 Q 315 42 340 60 Q 315 78 290 60 Z M 340 60 L 356 50 L 356 70 Z' }, labelX: 316, labelY: 65 },
    ],
  },
  {
    id: 'pomba', title: 'A pomba da paz',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 40, labelY: 30 },
      { id: 'corpo', label: 'Corpo da pomba', number: 6, shape: { kind: 'ellipse', cx: 200, cy: 140, rx: 55, ry: 35 }, labelX: 200, labelY: 145 },
      { id: 'asa', label: 'Asa', number: 3, shape: { kind: 'path', d: 'M 190 130 Q 150 60 110 70 Q 150 110 185 145 Z' }, labelX: 150, labelY: 100 },
      { id: 'cabeca', label: 'Cabeça', number: 5, shape: { kind: 'circle', cx: 255, cy: 115, r: 20 }, labelX: 255, labelY: 120 },
      { id: 'ramo', label: 'Raminho de oliveira', number: 4, shape: { kind: 'path', d: 'M 272 125 L 310 105 L 318 112 L 280 132 Z' }, labelX: 295, labelY: 125 },
      { id: 'sol', label: 'Sol', number: 1, shape: { kind: 'circle', cx: 70, cy: 60, r: 26 }, labelX: 70, labelY: 65 },
    ],
  },
  {
    id: 'coracao', title: 'O amor de Deus',
    regions: [
      { id: 'fundo', label: 'Fundo', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 35, labelY: 30 },
      { id: 'coracao', label: 'Coração', number: 5, shape: { kind: 'path', d: 'M 200 220 C 120 160 90 110 110 75 C 130 42 180 48 200 85 C 220 48 270 42 290 75 C 310 110 280 160 200 220 Z' }, labelX: 200, labelY: 130 },
      { id: 'cruz', label: 'Cruz', number: 1, shape: { kind: 'path', d: 'M 192 105 L 208 105 L 208 125 L 228 125 L 228 141 L 208 141 L 208 185 L 192 185 L 192 141 L 172 141 L 172 125 L 192 125 Z' }, labelX: 200, labelY: 150 },
      { id: 'raio1', label: 'Brilho', number: 1, shape: { kind: 'path', d: 'M 90 60 L 120 80 L 112 90 L 82 70 Z' }, labelX: 100, labelY: 80 },
      { id: 'raio2', label: 'Brilho', number: 1, shape: { kind: 'path', d: 'M 310 60 L 280 80 L 288 90 L 318 70 Z' }, labelX: 300, labelY: 80 },
    ],
  },
  {
    id: 'candelabro', title: 'O candelabro do templo',
    regions: [
      { id: 'fundo', label: 'Fundo', number: 3, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 35, labelY: 30 },
      { id: 'base', label: 'Base', number: 6, shape: { kind: 'path', d: 'M 150 235 L 250 235 L 235 215 L 165 215 Z' }, labelX: 200, labelY: 230 },
      { id: 'haste', label: 'Haste central', number: 1, shape: { kind: 'rect', x: 193, y: 120, w: 14, h: 95 }, labelX: 200, labelY: 170 },
      { id: 'braco1', label: 'Braço', number: 1, shape: { kind: 'path', d: 'M 193 200 Q 140 190 140 130 L 152 130 Q 152 180 193 188 Z' }, labelX: 150, labelY: 170 },
      { id: 'braco2', label: 'Braço', number: 1, shape: { kind: 'path', d: 'M 207 200 Q 260 190 260 130 L 248 130 Q 248 180 207 188 Z' }, labelX: 250, labelY: 170 },
      { id: 'chama1', label: 'Chama', number: 5, shape: { kind: 'path', d: 'M 146 128 Q 138 108 146 95 Q 154 108 146 128 Z' }, labelX: 146, labelY: 115 },
      { id: 'chama2', label: 'Chama', number: 5, shape: { kind: 'path', d: 'M 200 118 Q 192 98 200 85 Q 208 98 200 118 Z' }, labelX: 200, labelY: 105 },
      { id: 'chama3', label: 'Chama', number: 5, shape: { kind: 'path', d: 'M 254 128 Q 246 108 254 95 Q 262 108 254 128 Z' }, labelX: 254, labelY: 115 },
    ],
  },
  {
    id: 'harpa', title: 'A harpa de Davi',
    regions: [
      { id: 'fundo', label: 'Fundo', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 260 }, labelX: 35, labelY: 30 },
      { id: 'harpa', label: 'Harpa', number: 1, shape: { kind: 'path', d: 'M 150 220 L 150 60 Q 150 45 165 45 L 250 45 Q 300 45 300 95 Q 300 160 240 220 Z' }, labelX: 200, labelY: 80 },
      { id: 'cordas', label: 'Cordas', number: 6, shape: { kind: 'rect', x: 165, y: 60, w: 55, h: 145 }, labelX: 192, labelY: 140 },
      { id: 'nota1', label: 'Nota musical', number: 5, shape: { kind: 'circle', cx: 320, cy: 80, r: 14 }, labelX: 320, labelY: 85 },
      { id: 'nota2', label: 'Nota musical', number: 4, shape: { kind: 'circle', cx: 80, cy: 120, r: 14 }, labelX: 80, labelY: 125 },
      { id: 'ovelha', label: 'Ovelha', number: 6, shape: { kind: 'ellipse', cx: 90, cy: 210, rx: 34, ry: 22 }, labelX: 90, labelY: 215 },
    ],
  },
  {
    id: 'davi', title: 'Davi, o pequeno pastor',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 150 }, labelX: 40, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: { kind: 'circle', cx: 340, cy: 42, r: 26 }, labelX: 340, labelY: 47 },
      { id: 'campo', label: 'Campo', number: 4, shape: { kind: 'rect', x: 0, y: 150, w: 400, h: 110 }, labelX: 360, labelY: 240 },
      { id: 'tunica', label: 'Túnica de Davi', number: 5, shape: { kind: 'path', d: 'M 175 95 L 225 95 L 238 185 L 162 185 Z' }, labelX: 200, labelY: 145 },
      { id: 'cabeca', label: 'Rosto de Davi', number: 6, shape: { kind: 'circle', cx: 200, cy: 72, r: 24 }, labelX: 200, labelY: 77 },
      { id: 'cajado', label: 'Cajado', number: 6, shape: { kind: 'path', d: 'M 246 60 Q 262 48 262 66 L 256 72 L 252 190 L 244 190 L 248 72 Q 240 68 246 60 Z' }, labelX: 252, labelY: 130 },
      { id: 'ovelha', label: 'Ovelhinha', number: 6, shape: { kind: 'ellipse', cx: 90, cy: 210, rx: 38, ry: 24 }, labelX: 90, labelY: 215 },
      { id: 'ovelha-cabeca', label: 'Cabeça da ovelha', number: 3, shape: { kind: 'circle', cx: 128, cy: 200, r: 14 }, labelX: 128, labelY: 205 },
    ],
  },
  {
    id: 'moises-mar', title: 'Moisés abre o mar',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 120 }, labelX: 40, labelY: 30 },
      { id: 'mar-esq', label: 'Mar (lado esquerdo)', number: 3, shape: { kind: 'path', d: 'M 0 120 L 150 120 Q 130 190 150 260 L 0 260 Z' }, labelX: 60, labelY: 190 },
      { id: 'mar-dir', label: 'Mar (lado direito)', number: 3, shape: { kind: 'path', d: 'M 250 120 L 400 120 L 400 260 L 250 260 Q 270 190 250 120 Z' }, labelX: 340, labelY: 190 },
      { id: 'caminho', label: 'Caminho seco', number: 6, shape: { kind: 'path', d: 'M 150 120 Q 130 190 150 260 L 250 260 Q 270 190 250 120 Z' }, labelX: 200, labelY: 230 },
      { id: 'tunica', label: 'Túnica de Moisés', number: 5, shape: { kind: 'path', d: 'M 182 90 L 218 90 L 230 165 L 170 165 Z' }, labelX: 200, labelY: 130 },
      { id: 'cabeca', label: 'Rosto de Moisés', number: 6, shape: { kind: 'circle', cx: 200, cy: 70, r: 20 }, labelX: 200, labelY: 75 },
      { id: 'vara', label: 'Vara de Moisés', number: 1, shape: { kind: 'path', d: 'M 226 40 L 234 40 L 228 120 L 220 120 Z' }, labelX: 227, labelY: 80 },
      { id: 'peixe', label: 'Peixinho', number: 4, shape: { kind: 'path', d: 'M 60 150 Q 82 134 104 150 Q 82 166 60 150 Z M 104 150 L 118 141 L 118 159 Z' }, labelX: 84, labelY: 155 },
    ],
  },
  {
    id: 'jonas-mar', title: 'Jonas e o grande peixe',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: { kind: 'rect', x: 0, y: 0, w: 400, h: 110 }, labelX: 40, labelY: 30 },
      { id: 'lua', label: 'Lua', number: 1, shape: { kind: 'circle', cx: 335, cy: 42, r: 22 }, labelX: 335, labelY: 47 },
      { id: 'mar', label: 'Mar', number: 3, shape: { kind: 'rect', x: 0, y: 110, w: 400, h: 150 }, labelX: 360, labelY: 240 },
      { id: 'peixao', label: 'Grande peixe', number: 6, shape: { kind: 'path', d: 'M 90 190 Q 190 130 290 190 Q 190 250 90 190 Z M 290 190 L 335 165 L 335 215 Z' }, labelX: 190, labelY: 195 },
      { id: 'barco', label: 'Barco', number: 5, shape: { kind: 'path', d: 'M 40 110 L 110 110 L 98 135 L 52 135 Z' }, labelX: 75, labelY: 128 },
    ],
  },
];

// ---------- Espaço Kids: jogo da memória ----------

export interface MemorySymbol {
  id: string;
  emoji: string;
  /** ID da ilustração 3D em `GAME_ART` (src/lib/game-art.ts). */
  art?: string | undefined;
  name: string;
}

export const MEMORY_SYMBOLS: MemorySymbol[] = [
  { id: 'coracao', emoji: '❤️', art: 'coracao', name: 'Coração' },
  { id: 'peixinho', emoji: '🐟', art: 'peixinho', name: 'Peixinho' },
  { id: 'cruz', emoji: '✝️', art: 'cruz', name: 'Cruz' },
  { id: 'biblia', emoji: '📖', art: 'biblia', name: 'Bíblia' },
  { id: 'pomba', emoji: '🕊️', art: 'pomba', name: 'Pomba' },
  { id: 'estrela', emoji: '⭐', art: 'estrela', name: 'Estrela' },
  { id: 'cordeiro', emoji: '🐑', art: 'cordeiro', name: 'Cordeiro' },
  { id: 'pao', emoji: '🍞', art: 'pao', name: 'Pão' },
  { id: 'uvas', emoji: '🍇', art: 'uvas', name: 'Uvas' },
  { id: 'vela', emoji: '🕯️', art: 'vela', name: 'Vela' },
  { id: 'arcoiris', emoji: '🌈', art: 'arcoiris', name: 'Arco-íris' },
  { id: 'coroa', emoji: '👑', art: 'coroa', name: 'Coroa' },
];

export interface MemoryCard {
  key: number;
  symbolId: string;
  emoji: string;
  art?: string | undefined;
  name: string;
}

export function dealMemory(pairs: number, seed: number): MemoryCard[] {
  const chosen = MEMORY_SYMBOLS.slice(0, Math.min(pairs, MEMORY_SYMBOLS.length));
  const cards = chosen.flatMap((s, i) => [
    { key: i * 2, symbolId: s.id, emoji: s.emoji, art: s.art, name: s.name },
    { key: i * 2 + 1, symbolId: s.id, emoji: s.emoji, art: s.art, name: s.name },
  ]);
  return shuffle(cards, seed);
}

// ---------- Espaço Kids: arca de Noé ----------

export const NOAH_ANIMALS: { id: string; emoji: string; art?: string; name: string }[] = [
  { id: 'leao', emoji: '🦁', art: 'leao', name: 'Leão' },
  { id: 'elefante', emoji: '🐘', art: 'elefante', name: 'Elefante' },
  { id: 'girafa', emoji: '🦒', art: 'girafa', name: 'Girafa' },
  { id: 'tartaruga', emoji: '🐢', art: 'tartaruga', name: 'Tartaruga' },
  { id: 'pato', emoji: '🦆', art: 'pato', name: 'Pato' },
  { id: 'cavalo', emoji: '🐴', art: 'cavalo', name: 'Cavalo' },
  { id: 'porco', emoji: '🐷', name: 'Porquinho' },
  { id: 'coelho', emoji: '🐰', name: 'Coelho' },
  { id: 'ovelha', emoji: '🐑', art: 'cordeiro', name: 'Ovelha' },
  { id: 'pomba', emoji: '🕊️', art: 'pomba', name: 'Pomba' },
  { id: 'peixe', emoji: '🐟', art: 'peixinho', name: 'Peixinho' },
  { id: 'vaca', emoji: '🐮', name: 'Vaquinha' },
  { id: 'galinha', emoji: '🐔', name: 'Galinha' },
  { id: 'sapo', emoji: '🐸', name: 'Sapo' },
  { id: 'borboleta', emoji: '🦋', name: 'Borboleta' },
  { id: 'abelha', emoji: '🐝', name: 'Abelha' },
  { id: 'carneiro', emoji: '🐏', name: 'Carneiro' },
  { id: 'zebra', emoji: '🦓', name: 'Zebra' },
  { id: 'macaco', emoji: '🐒', name: 'Macaco' },
  { id: 'gato', emoji: '🐱', name: 'Gatinho' },
];

// Opções de dificuldade da Arca de Noé (quantidade de pares).
export const NOAH_PAIR_OPTIONS = [8, 10, 12, 14, 16, 18, 20];

export interface NoahCard {
  key: number;
  animalId: string;
  emoji: string;
  art?: string | undefined;
  name: string;
}

export function dealNoah(pairs: number, seed: number): NoahCard[] {
  const chosen = NOAH_ANIMALS.slice(0, Math.min(pairs, NOAH_ANIMALS.length));
  const cards = chosen.flatMap((a, i) => [
    { key: i * 2, animalId: a.id, emoji: a.emoji, art: a.art, name: a.name },
    { key: i * 2 + 1, animalId: a.id, emoji: a.emoji, art: a.art, name: a.name },
  ]);
  return shuffle(cards, seed);
}

// ---------- Espaço Kids: armadura de Deus (Efésios 6:10–18) ----------

export interface ArmorPiece {
  id: string;
  name: string;
  emoji: string;
  /** ID da ilustração 3D em `GAME_ART` (src/lib/game-art.ts). */
  art?: string | undefined;
  zone: string; // região do corpo
  explanation: string;
  reference: string;
}

export const ARMOR_PIECES: ArmorPiece[] = [
  { id: 'cinto', name: 'Cinto da verdade', emoji: '🎗️', art: 'cinto', zone: 'cintura', explanation: 'A verdade de Deus nos mantém firmes, como um cinto que segura a roupa no lugar.', reference: 'Efésios 6:14' },
  { id: 'couraca', name: 'Couraça da justiça', emoji: '🦺', art: 'couraca', zone: 'peito', explanation: 'A justiça protege o nosso coração, como uma couraça protege o peito do soldado.', reference: 'Efésios 6:14' },
  { id: 'calcados', name: 'Calçados do evangelho da paz', emoji: '👟', art: 'calcados', zone: 'pés', explanation: 'Com os pés preparados, levamos a paz de Jesus aonde formos.', reference: 'Efésios 6:15' },
  { id: 'escudo', name: 'Escudo da fé', emoji: '🛡️', art: 'escudo', zone: 'braço', explanation: 'A fé em Deus nos protege como um escudo, apagando as setas do inimigo.', reference: 'Efésios 6:16' },
  { id: 'capacete', name: 'Capacete da salvação', emoji: '🪖', art: 'capacete', zone: 'cabeça', explanation: 'A salvação protege a nossa mente, como um capacete protege a cabeça.', reference: 'Efésios 6:17' },
  { id: 'espada', name: 'Espada do Espírito', emoji: '🗡️', art: 'espada', zone: 'mão', explanation: 'A espada do Espírito é a Palavra de Deus, a Bíblia.', reference: 'Efésios 6:17' },
];

export const ARMOR_ZONES: { id: string; label: string; x: number; y: number }[] = [
  { id: 'cabeça', label: 'Cabeça', x: 50, y: 12 },
  { id: 'peito', label: 'Peito', x: 50, y: 34 },
  { id: 'cintura', label: 'Cintura', x: 50, y: 48 },
  { id: 'braço', label: 'Braço', x: 26, y: 40 },
  { id: 'mão', label: 'Mão', x: 74, y: 52 },
  { id: 'pés', label: 'Pés', x: 50, y: 88 },
];
