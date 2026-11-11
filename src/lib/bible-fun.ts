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

// Paleta da pintura por números (tons próximos: azuis para céu e mar, verdes, pele etc.).
export const PAINT_BY_NUMBER: { n: number; color: string; name: string }[] = [
  { n: 1, color: '#f4c542', name: 'Amarelo dourado' },
  { n: 2, color: '#9fd3f5', name: 'Azul do céu' },
  { n: 3, color: '#2b6cb0', name: 'Azul do mar' },
  { n: 4, color: '#8fd18f', name: 'Verde claro' },
  { n: 5, color: '#e8865a', name: 'Laranja' },
  { n: 6, color: '#8a5a32', name: 'Marrom da madeira' },
  { n: 7, color: '#f2c9a0', name: 'Tom de pele' },
  { n: 8, color: '#2f7a45', name: 'Verde escuro' },
  { n: 9, color: '#f7f3ea', name: 'Branco nuvem' },
  { n: 10, color: '#d9534f', name: 'Vermelho' },
  { n: 11, color: '#1a3d6e', name: 'Azul da noite' },
  { n: 12, color: '#e7d3a8', name: 'Bege da areia' },
];

export interface ColorGroup { name: string; colors: { color: string; name: string }[] }

// Paleta livre organizada por famílias de cor.
export const FREE_COLOR_GROUPS: ColorGroup[] = [
  { name: 'Azuis', colors: [
    { color: '#cfeafb', name: 'Azul bem claro' }, { color: '#9fd3f5', name: 'Azul do céu' },
    { color: '#4a90d9', name: 'Azul médio' }, { color: '#2b6cb0', name: 'Azul do mar' }, { color: '#1a3d6e', name: 'Azul da noite' },
  ] },
  { name: 'Verdes', colors: [
    { color: '#c8ecb0', name: 'Verde bem claro' }, { color: '#8fd18f', name: 'Verde claro' },
    { color: '#4caf63', name: 'Verde folha' }, { color: '#2f7a45', name: 'Verde escuro' },
  ] },
  { name: 'Amarelos e laranjas', colors: [
    { color: '#fbe9a0', name: 'Amarelo claro' }, { color: '#f4c542', name: 'Amarelo dourado' },
    { color: '#f0a030', name: 'Laranja claro' }, { color: '#e8865a', name: 'Laranja' },
  ] },
  { name: 'Vermelhos e rosas', colors: [
    { color: '#f6b8c8', name: 'Rosa claro' }, { color: '#e26d8f', name: 'Rosa' },
    { color: '#d9534f', name: 'Vermelho' }, { color: '#9b2f2f', name: 'Vinho' },
  ] },
  { name: 'Roxos', colors: [ { color: '#c9b3ef', name: 'Lilás' }, { color: '#7b55c4', name: 'Roxo' } ] },
  { name: 'Tons de pele', colors: [
    { color: '#fde0c8', name: 'Pele clara' }, { color: '#f2c9a0', name: 'Pele média clara' },
    { color: '#c98e5e', name: 'Pele morena' }, { color: '#8d5a36', name: 'Pele escura' },
  ] },
  { name: 'Marrons e neutros', colors: [
    { color: '#e7d3a8', name: 'Bege da areia' }, { color: '#8a5a32', name: 'Marrom' }, { color: '#5c3b1e', name: 'Marrom escuro' },
    { color: '#ffffff', name: 'Branco' }, { color: '#b5b5b5', name: 'Cinza' }, { color: '#2a2a2a', name: 'Preto' },
  ] },
];

export const FREE_COLORS: string[] = FREE_COLOR_GROUPS.flatMap(g => g.colors.map(c => c.color));

export function colorName(color: string): string {
  for (const g of FREE_COLOR_GROUPS) for (const c of g.colors) if (c.color === color) return c.name;
  return PAINT_BY_NUMBER.find(p => p.color === color)?.name ?? color;
}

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
  /** Traços decorativos (não pintáveis): rostos, tábuas, ondas. */
  details?: string[];
  /** Olhos e pontinhos escuros (não pintáveis). */
  dots?: { cx: number; cy: number; r: number }[];
}

const p = (d: string): ColoringShape => ({ kind: 'path', d });
const c = (cx: number, cy: number, r: number): ColoringShape => ({ kind: 'circle', cx, cy, r });
const e = (cx: number, cy: number, rx: number, ry: number): ColoringShape => ({ kind: 'ellipse', cx, cy, rx, ry });
const SKY = (h: number) => p(`M0 0 H400 V${h} H0 Z`);
const CLOUD = (x: number, y: number) => p(`M${x} ${y} q0 -16 18 -16 q6 -14 24 -10 q14 -8 26 6 q18 0 16 20 Z`);

export const COLORING_SHEETS: ColoringSheet[] = [
  {
    id: 'arca', title: 'A arca de Noé e o arco-íris',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'arco1', label: 'Arco-íris (faixa de fora)', number: 10, shape: p('M40 170 A160 140 0 0 1 360 170 L340 170 A140 120 0 0 0 60 170 Z'), labelX: 52, labelY: 120 },
      { id: 'arco2', label: 'Arco-íris (faixa do meio)', number: 1, shape: p('M60 170 A140 120 0 0 1 340 170 L320 170 A120 100 0 0 0 80 170 Z'), labelX: 76, labelY: 132 },
      { id: 'arco3', label: 'Arco-íris (faixa de dentro)', number: 4, shape: p('M80 170 A120 100 0 0 1 320 170 L300 170 A100 80 0 0 0 100 170 Z'), labelX: 98, labelY: 146 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(355, 40, 24), labelX: 355, labelY: 46 },
      { id: 'nuvem', label: 'Nuvem', number: 9, shape: CLOUD(20, 60), labelX: 55, labelY: 54 },
      { id: 'mar', label: 'Mar', number: 3, shape: p('M0 205 Q25 192 50 205 T100 205 T150 205 T200 205 T250 205 T300 205 T350 205 T400 205 V260 H0 Z'), labelX: 30, labelY: 240 },
      { id: 'cabine', label: 'Casinha da arca', number: 12, shape: p('M150 160 V128 H250 V160 Z'), labelX: 175, labelY: 150 },
      { id: 'telhado', label: 'Telhado', number: 10, shape: p('M140 130 L200 100 L260 130 Z'), labelX: 200, labelY: 124 },
      { id: 'casco', label: 'Casco da arca', number: 6, shape: p('M95 160 H305 Q300 212 255 215 H145 Q100 212 95 160 Z'), labelX: 200, labelY: 200 },
      { id: 'girafa', label: 'Girafa', number: 1, shape: p('M228 160 V112 Q228 100 238 98 L250 96 Q258 100 252 106 L242 110 V160 Z'), labelX: 235, labelY: 140 },
      { id: 'pomba', label: 'Pomba', number: 9, shape: p('M300 80 Q312 68 326 74 Q336 64 344 70 Q336 78 330 84 Q316 92 300 80 Z'), labelX: 322, labelY: 98 },
    ],
    details: ['M110 175 H290', 'M120 190 H280', 'M168 140 h14 v12 h-14 Z', 'M218 140 h-14 v12 h14 Z', 'M233 120 l4 4 M236 132 l4 -3 M232 148 l5 3'],
    dots: [{ cx: 247, cy: 101, r: 1.8 }, { cx: 334, cy: 72, r: 1.4 }],
  },
  {
    id: 'jonas', title: 'Jonas e o grande peixe',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(130), labelX: 30, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(60, 45, 24), labelX: 60, labelY: 51 },
      { id: 'nuvem', label: 'Nuvem', number: 9, shape: CLOUD(250, 55), labelX: 290, labelY: 50 },
      { id: 'mar', label: 'Mar', number: 3, shape: p('M0 130 Q25 118 50 130 T100 130 T150 130 T200 130 T250 130 T300 130 T350 130 T400 130 V260 H0 Z'), labelX: 30, labelY: 240 },
      { id: 'peixe', label: 'Grande peixe', number: 11, shape: p('M90 190 Q100 135 190 140 Q280 145 300 185 Q280 225 190 228 Q105 228 90 190 Z'), labelX: 150, labelY: 165 },
      { id: 'barriga', label: 'Barriga do peixe', number: 9, shape: p('M110 205 Q190 235 285 196 Q280 222 190 228 Q125 228 110 205 Z'), labelX: 200, labelY: 220 },
      { id: 'cauda', label: 'Cauda', number: 11, shape: p('M296 182 L345 150 Q338 185 350 222 Z'), labelX: 330, labelY: 186 },
      { id: 'jato', label: 'Jato de água', number: 2, shape: p('M180 140 Q170 110 150 104 Q172 108 180 120 Q188 100 210 98 Q190 112 186 140 Z'), labelX: 180, labelY: 98 },
      { id: 'jonas', label: 'Jonas', number: 7, shape: c(125, 182, 11), labelX: 125, labelY: 186 },
      { id: 'barco', label: 'Barquinho', number: 6, shape: p('M310 120 H380 L368 138 H322 Z'), labelX: 345, labelY: 133 },
      { id: 'vela', label: 'Vela', number: 9, shape: p('M345 118 V78 L372 114 Z'), labelX: 356, labelY: 108 },
    ],
    details: ['M118 205 Q160 196 200 204', 'M196 160 q8 10 0 20', 'M120 186 q5 4 10 0'],
    dots: [{ cx: 120, cy: 179, r: 1.6 }, { cx: 130, cy: 179, r: 1.6 }, { cx: 255, cy: 170, r: 4 }],
  },
  {
    id: 'davi', title: 'Davi, o pequeno pastor',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(340, 45, 26), labelX: 340, labelY: 51 },
      { id: 'monte1', label: 'Monte do fundo', number: 8, shape: p('M0 170 Q100 100 220 165 Q300 110 400 160 V260 H0 Z'), labelX: 60, labelY: 160 },
      { id: 'campo', label: 'Campo', number: 4, shape: p('M0 200 Q200 170 400 200 V260 H0 Z'), labelX: 30, labelY: 245 },
      { id: 'tunica', label: 'Túnica de Davi', number: 3, shape: p('M95 130 Q110 120 125 130 L140 205 H80 Z'), labelX: 110, labelY: 175 },
      { id: 'rosto', label: 'Rosto de Davi', number: 7, shape: c(110, 112, 17), labelX: 110, labelY: 118 },
      { id: 'cabelo', label: 'Cabelo', number: 6, shape: p('M93 108 Q95 88 112 90 Q130 90 127 108 Q120 98 110 100 Q100 98 93 108 Z'), labelX: 110, labelY: 86 },
      { id: 'cajado', label: 'Cajado', number: 6, shape: p('M150 210 V100 Q150 82 166 84 Q178 88 174 102 L168 100 Q170 92 164 92 Q158 92 158 102 V210 Z'), labelX: 165, labelY: 150 },
      { id: 'ovelha', label: 'Ovelhinha', number: 9, shape: p('M220 200 q-14 -2 -12 -18 q-6 -16 12 -20 q6 -14 22 -8 q14 -10 26 4 q16 2 12 20 q6 16 -10 20 q-8 10 -24 4 q-14 8 -26 -2 Z'), labelX: 245, labelY: 188 },
      { id: 'cabecaovelha', label: 'Cabeça da ovelha', number: 7, shape: e(288, 166, 14, 11), labelX: 290, labelY: 172 },
      { id: 'flor', label: 'Flor', number: 10, shape: c(355, 225, 9), labelX: 355, labelY: 229 },
    ],
    details: ['M104 120 q6 5 12 0', 'M110 130 V205', 'M228 202 v14 M256 204 v14', 'M355 234 v14'],
    dots: [{ cx: 104, cy: 110, r: 1.8 }, { cx: 116, cy: 110, r: 1.8 }, { cx: 292, cy: 163, r: 1.6 }],
  },
  {
    id: 'natal', title: 'O nascimento de Jesus',
    regions: [
      { id: 'ceu', label: 'Céu da noite', number: 11, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'estrela', label: 'Estrela de Belém', number: 1, shape: p('M200 18 L210 46 L240 46 L216 63 L225 92 L200 75 L175 92 L184 63 L160 46 L190 46 Z'), labelX: 200, labelY: 62 },
      { id: 'chao', label: 'Chão', number: 12, shape: p('M0 220 Q200 205 400 220 V260 H0 Z'), labelX: 30, labelY: 248 },
      { id: 'parede', label: 'Estábulo', number: 6, shape: p('M95 140 H305 V225 H95 Z'), labelX: 115, labelY: 165 },
      { id: 'telhado', label: 'Telhado', number: 5, shape: p('M80 145 L200 98 L320 145 Z'), labelX: 200, labelY: 132 },
      { id: 'brilho', label: 'Luz ao redor', number: 1, shape: c(200, 182, 34), labelX: 172, labelY: 162 },
      { id: 'manjedoura', label: 'Manjedoura', number: 12, shape: p('M160 190 H240 L228 222 H172 Z'), labelX: 200, labelY: 214 },
      { id: 'manta', label: 'Mantinha do bebê', number: 2, shape: p('M170 190 Q200 172 230 190 Z'), labelX: 210, labelY: 187 },
      { id: 'bebe', label: 'Rostinho de Jesus', number: 7, shape: c(182, 182, 10), labelX: 182, labelY: 186 },
    ],
    details: ['M120 140 V225 M280 140 V225', 'M178 184 q4 3 8 0', 'M172 222 l-6 6 M228 222 l6 6'],
    dots: [{ cx: 179, cy: 180, r: 1.3 }, { cx: 185, cy: 180, r: 1.3 }, { cx: 60, cy: 40, r: 2 }, { cx: 330, cy: 30, r: 2 }, { cx: 360, cy: 80, r: 2 }, { cx: 40, cy: 100, r: 2 }],
  },
  {
    id: 'pomba', title: 'A pomba da paz',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(70, 60, 28), labelX: 70, labelY: 66 },
      { id: 'nuvem1', label: 'Nuvem', number: 9, shape: CLOUD(270, 60), labelX: 310, labelY: 55 },
      { id: 'nuvem2', label: 'Nuvem', number: 9, shape: CLOUD(30, 220), labelX: 70, labelY: 215 },
      { id: 'asa2', label: 'Asa de trás', number: 2, shape: p('M210 130 Q240 70 290 60 Q270 110 232 140 Z'), labelX: 255, labelY: 95 },
      { id: 'corpo', label: 'Corpo da pomba', number: 9, shape: p('M120 160 Q140 120 200 125 Q240 128 262 110 Q290 105 292 125 Q285 140 268 150 Q230 185 170 180 L120 200 L135 172 Z'), labelX: 200, labelY: 158 },
      { id: 'asa', label: 'Asa da frente', number: 9, shape: p('M180 140 Q160 80 110 70 Q120 120 160 160 Z'), labelX: 145, labelY: 110 },
      { id: 'bico', label: 'Bico', number: 5, shape: p('M291 120 L308 124 L290 130 Z'), labelX: 312, labelY: 140 },
      { id: 'ramo', label: 'Raminho de oliveira', number: 8, shape: p('M296 128 Q320 140 340 150 L336 154 Q316 146 294 134 Z'), labelX: 325, labelY: 168 },
      { id: 'folha1', label: 'Folha', number: 4, shape: e(322, 134, 9, 4), labelX: 322, labelY: 128 },
      { id: 'folha2', label: 'Folha', number: 4, shape: e(334, 162, 9, 4), labelX: 344, labelY: 176 },
    ],
    details: ['M140 100 q20 10 30 30', 'M128 86 q20 10 36 34', 'M200 160 q20 4 40 -6'],
    dots: [{ cx: 278, cy: 117, r: 2.2 }],
  },
  {
    id: 'paes', title: 'Os cinco pães e dois peixinhos',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(150), labelX: 30, labelY: 30 },
      { id: 'monte', label: 'Monte', number: 4, shape: p('M0 150 Q200 100 400 150 V260 H0 Z'), labelX: 360, labelY: 160 },
      { id: 'toalha', label: 'Toalha', number: 9, shape: p('M60 215 L110 165 H290 L340 215 Z'), labelX: 80, labelY: 207 },
      { id: 'cesta', label: 'Cesta', number: 6, shape: p('M130 150 H270 Q268 200 240 205 H160 Q132 200 130 150 Z'), labelX: 200, labelY: 192 },
      { id: 'pao1', label: 'Pão', number: 5, shape: e(155, 145, 26, 15), labelX: 155, labelY: 150 },
      { id: 'pao2', label: 'Pão', number: 1, shape: e(200, 138, 26, 15), labelX: 200, labelY: 143 },
      { id: 'pao3', label: 'Pão', number: 5, shape: e(245, 145, 26, 15), labelX: 245, labelY: 150 },
      { id: 'peixe1', label: 'Peixinho', number: 3, shape: p('M70 230 Q95 212 125 230 Q95 248 70 230 Z M125 230 L142 219 L142 241 Z'), labelX: 98, labelY: 235 },
      { id: 'peixe2', label: 'Peixinho', number: 2, shape: p('M260 232 Q288 214 318 232 Q288 250 260 232 Z M318 232 L336 221 L336 243 Z'), labelX: 290, labelY: 237 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(340, 45, 24), labelX: 340, labelY: 51 },
    ],
    details: ['M140 165 Q200 178 262 165', 'M145 180 Q200 192 255 180', 'M145 140 q10 -6 20 0 M190 133 q10 -6 20 0 M235 140 q10 -6 20 0'],
    dots: [{ cx: 80, cy: 228, r: 2 }, { cx: 270, cy: 230, r: 2 }],
  },
  {
    id: 'mar-vermelho', title: 'Moisés abre o mar',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 200, labelY: 30 },
      { id: 'agua1', label: 'Parede de água (esquerda)', number: 3, shape: p('M0 40 Q40 30 70 50 Q100 70 120 60 Q140 150 150 260 H0 Z'), labelX: 50, labelY: 160 },
      { id: 'agua2', label: 'Parede de água (direita)', number: 3, shape: p('M400 40 Q360 30 330 50 Q300 70 280 60 Q260 150 250 260 H400 Z'), labelX: 350, labelY: 160 },
      { id: 'espuma1', label: 'Espuma', number: 9, shape: p('M0 40 Q40 30 70 50 Q100 70 120 60 Q100 82 70 66 Q40 46 0 58 Z'), labelX: 30, labelY: 72 },
      { id: 'espuma2', label: 'Espuma', number: 9, shape: p('M400 40 Q360 30 330 50 Q300 70 280 60 Q300 82 330 66 Q360 46 400 58 Z'), labelX: 370, labelY: 72 },
      { id: 'caminho', label: 'Caminho de areia', number: 12, shape: p('M120 60 Q200 80 280 60 Q260 150 250 260 H150 Q140 150 120 60 Z'), labelX: 200, labelY: 245 },
      { id: 'manto', label: 'Manto de Moisés', number: 10, shape: p('M185 150 Q200 140 215 150 L225 225 H175 Z'), labelX: 200, labelY: 200 },
      { id: 'rosto', label: 'Rosto de Moisés', number: 7, shape: c(200, 132, 14), labelX: 200, labelY: 137 },
      { id: 'barba', label: 'Barba', number: 9, shape: p('M188 138 Q200 160 212 138 Q206 146 200 146 Q194 146 188 138 Z'), labelX: 228, labelY: 150 },
      { id: 'cajado', label: 'Cajado', number: 6, shape: p('M228 225 L232 96 L238 96 L236 225 Z'), labelX: 246, labelY: 120 },
    ],
    details: ['M30 110 q15 -8 30 0 M40 190 q15 -8 30 0 M330 110 q15 -8 30 0 M330 190 q15 -8 30 0', 'M200 150 V225', 'M215 160 L232 140'],
    dots: [{ cx: 195, cy: 130, r: 1.6 }, { cx: 205, cy: 130, r: 1.6 }],
  },
  {
    id: 'criacao', title: 'O jardim da criação',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(345, 45, 26), labelX: 345, labelY: 51 },
      { id: 'grama', label: 'Grama', number: 4, shape: p('M0 190 Q200 165 400 190 V260 H0 Z'), labelX: 30, labelY: 245 },
      { id: 'rio', label: 'Rio', number: 3, shape: p('M240 260 Q250 230 290 215 Q330 200 400 205 V225 Q340 222 305 236 Q280 248 275 260 Z'), labelX: 330, labelY: 222 },
      { id: 'tronco', label: 'Tronco da árvore', number: 6, shape: p('M95 200 Q105 160 100 120 H130 Q125 160 135 200 Z'), labelX: 116, labelY: 175 },
      { id: 'copa', label: 'Copa da árvore', number: 8, shape: p('M60 120 Q40 80 75 65 Q85 30 120 38 Q155 25 168 62 Q195 80 172 118 Q150 132 115 125 Q80 135 60 120 Z'), labelX: 116, labelY: 90 },
      { id: 'fruta1', label: 'Fruta', number: 10, shape: c(88, 98, 8), labelX: 88, labelY: 102 },
      { id: 'fruta2', label: 'Fruta', number: 10, shape: c(145, 80, 8), labelX: 145, labelY: 84 },
      { id: 'flor1', label: 'Flor', number: 1, shape: c(200, 215, 11), labelX: 200, labelY: 219 },
      { id: 'flor2', label: 'Flor', number: 5, shape: c(170, 232, 9), labelX: 170, labelY: 236 },
      { id: 'borboleta', label: 'Borboleta', number: 5, shape: p('M240 120 Q220 95 230 90 Q242 92 248 118 Q256 92 268 90 Q278 95 256 120 Q270 140 260 145 Q250 140 248 124 Q246 140 236 145 Q226 140 240 120 Z'), labelX: 248, labelY: 160 },
    ],
    details: ['M200 226 v20 M170 241 v14', 'M248 100 v30'],
    dots: [{ cx: 200, cy: 215, r: 3 }, { cx: 170, cy: 232, r: 2.5 }],
  },
  {
    id: 'daniel', title: 'Daniel e o leão manso',
    regions: [
      { id: 'parede', label: 'Parede da cova', number: 12, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'luz', label: 'Luz do céu', number: 1, shape: p('M150 0 H250 L300 200 H100 Z'), labelX: 200, labelY: 40 },
      { id: 'chao', label: 'Chão', number: 6, shape: p('M0 210 Q200 195 400 210 V260 H0 Z'), labelX: 30, labelY: 248 },
      { id: 'juba', label: 'Juba do leão', number: 5, shape: p('M245 110 q-4 -22 16 -28 q10 -18 30 -8 q22 -6 26 16 q18 12 6 30 q6 22 -16 26 q-12 16 -30 6 q-22 4 -26 -18 q-14 -10 -6 -24 Z'), labelX: 240, labelY: 100 },
      { id: 'corpoleao', label: 'Corpo do leão', number: 1, shape: p('M260 150 Q300 145 345 165 Q365 185 350 212 H262 Q250 185 260 150 Z'), labelX: 320, labelY: 190 },
      { id: 'cabecaleao', label: 'Cara do leão', number: 1, shape: c(282, 116, 22), labelX: 282, labelY: 132 },
      { id: 'tunica', label: 'Túnica de Daniel', number: 3, shape: p('M115 130 Q130 120 145 130 L160 212 H100 Z'), labelX: 130, labelY: 180 },
      { id: 'rosto', label: 'Rosto de Daniel', number: 7, shape: c(130, 112, 16), labelX: 130, labelY: 118 },
      { id: 'cabelo', label: 'Cabelo', number: 6, shape: p('M114 108 Q116 90 132 92 Q148 92 146 108 Q140 100 130 101 Q120 100 114 108 Z'), labelX: 108, labelY: 92 },
    ],
    details: ['M275 124 q7 6 14 0', 'M282 118 v6', 'M124 120 q6 5 12 0', 'M40 60 h40 v30 h-40 Z M340 40 h40 v30 h-40 Z', 'M352 212 q24 -10 30 -32'],
    dots: [{ cx: 275, cy: 110, r: 2 }, { cx: 289, cy: 110, r: 2 }, { cx: 124, cy: 110, r: 1.7 }, { cx: 136, cy: 110, r: 1.7 }],
  },
  {
    id: 'biblia', title: 'A Bíblia e a cruz',
    regions: [
      { id: 'fundo', label: 'Fundo', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'raios', label: 'Raios de luz', number: 1, shape: p('M200 110 L140 0 H170 Z M200 110 L230 0 H260 Z M200 110 L60 20 L80 0 Z M200 110 L320 0 L340 20 Z'), labelX: 155, labelY: 22 },
      { id: 'cruz', label: 'Cruz', number: 6, shape: p('M190 30 H210 V60 H236 V80 H210 V140 H190 V80 H164 V60 H190 Z'), labelX: 200, labelY: 76 },
      { id: 'capa', label: 'Capa da Bíblia', number: 11, shape: p('M70 160 Q135 140 200 160 Q265 140 330 160 V235 Q265 215 200 235 Q135 215 70 235 Z'), labelX: 85, labelY: 230 },
      { id: 'pagina1', label: 'Página da esquerda', number: 9, shape: p('M80 150 Q140 132 198 152 V222 Q140 204 80 222 Z'), labelX: 140, labelY: 190 },
      { id: 'pagina2', label: 'Página da direita', number: 9, shape: p('M202 152 Q260 132 320 150 V222 Q260 204 202 222 Z'), labelX: 262, labelY: 190 },
      { id: 'coracao', label: 'Coração', number: 10, shape: p('M200 252 Q180 240 186 232 Q192 226 200 234 Q208 226 214 232 Q220 240 200 252 Z'), labelX: 230, labelY: 252 },
    ],
    details: ['M95 165 q45 -12 90 0 M95 180 q45 -12 90 0 M95 195 q45 -12 90 0', 'M215 165 q45 -12 90 0 M215 180 q45 -12 90 0 M215 195 q45 -12 90 0'],
  },
  {
    id: 'igreja', title: 'A igrejinha na colina',
    regions: [
      { id: 'ceu', label: 'Céu', number: 2, shape: SKY(260), labelX: 30, labelY: 30 },
      { id: 'sol', label: 'Sol', number: 1, shape: c(60, 50, 24), labelX: 60, labelY: 56 },
      { id: 'nuvem', label: 'Nuvem', number: 9, shape: CLOUD(290, 60), labelX: 330, labelY: 55 },
      { id: 'colina', label: 'Colina', number: 4, shape: p('M0 220 Q200 150 400 220 V260 H0 Z'), labelX: 40, labelY: 245 },
      { id: 'torre', label: 'Torre', number: 9, shape: p('M180 110 H220 V200 H180 Z'), labelX: 200, labelY: 140 },
      { id: 'pontatorre', label: 'Telhado da torre', number: 10, shape: p('M174 112 L200 78 L226 112 Z'), labelX: 200, labelY: 106 },
      { id: 'cruz', label: 'Cruz', number: 1, shape: p('M197 52 H203 V60 H211 V66 H203 V80 H197 V66 H189 V60 H197 Z'), labelX: 222, labelY: 62 },
      { id: 'nave', label: 'Paredes da igreja', number: 12, shape: p('M140 160 H260 V210 H140 Z'), labelX: 158, labelY: 195 },
      { id: 'telhado', label: 'Telhado', number: 10, shape: p('M130 162 L160 135 H240 L270 162 Z'), labelX: 250, labelY: 155 },
      { id: 'porta', label: 'Porta', number: 6, shape: p('M188 210 V185 Q200 172 212 185 V210 Z'), labelX: 200, labelY: 202 },
      { id: 'janela', label: 'Janela redonda', number: 2, shape: c(200, 125, 8), labelX: 228, labelY: 128 },
    ],
    details: ['M155 175 h14 v14 h-14 Z M231 175 h14 v14 h-14 Z', 'M200 185 V210'],
  },
];


// ---------- Colorir: acabamento detalhado ----------
// Acrescenta partes pintáveis e traços finos a cada desenho, mantendo áreas grandes.
const rays = (cx: number, cy: number, r: number): string =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * (r + 5), y1 = cy + Math.sin(a) * (r + 5);
    const x2 = cx + Math.cos(a) * (r + 13), y2 = cy + Math.sin(a) * (r + 13);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }).join(' ');
const tuft = (x: number, y: number) => `M${x} ${y} q-2 -8 -6 -11 M${x} ${y} q0 -9 2 -13 M${x} ${y} q3 -7 8 -9`;
const waves = (y: number, x0 = 10, x1 = 390) => {
  let d = '';
  for (let x = x0; x < x1; x += 46) d += `M${x} ${y} q8 -6 16 0 q8 6 16 0 `;
  return d.trim();
};
const fish = (x: number, y: number) => p(`M${x} ${y} q14 -12 30 0 q-16 12 -30 0 Z M${x + 30} ${y} l10 -7 v14 Z`);
const R = (id: string, label: string, number: number, shape: ColoringShape, labelX: number, labelY: number): ColoringRegion =>
  ({ id, label, number, shape, labelX, labelY });

const SHEET_EXTRAS: Record<string, { back?: ColoringRegion[]; front?: ColoringRegion[]; details?: string[]; dots?: { cx: number; cy: number; r: number }[] }> = {
  arca: {
    front: [
      R('nuvem2', 'Nuvem pequena', 9, CLOUD(110, 48), 145, 42),
      R('janela1', 'Janela', 1, p('M166 138 H184 V154 H166 Z'), 175, 150),
      R('janela2', 'Janela', 1, p('M202 138 H220 V154 H202 Z'), 211, 150),
      R('porta', 'Porta da arca', 12, p('M150 178 H176 V206 H150 Z'), 163, 199),
    ],
    details: [rays(355, 40, 24), waves(232), waves(248, 30), 'M175 138 V154 M211 138 V154', 'M120 168 l6 6 M280 168 l-6 6'],
    dots: [{ cx: 234, cy: 128, r: 2 }, { cx: 238, cy: 142, r: 2 }, { cx: 171, cy: 192, r: 1.8 }],
  },
  jonas: {
    front: [
      R('nuvem2', 'Nuvem pequena', 9, CLOUD(120, 40), 155, 35),
      R('barbatana', 'Barbatana', 11, p('M195 215 Q210 245 238 222 Z'), 215, 236),
      R('alga1', 'Alga', 8, p('M24 260 Q12 232 30 208 Q44 232 40 260 Z'), 31, 248),
      R('alga2', 'Alga', 4, p('M362 260 Q352 236 368 214 Q384 236 378 260 Z'), 370, 250),
      R('bolha1', 'Bolha', 2, c(55, 172, 9), 55, 176),
      R('bolha2', 'Bolha', 2, c(40, 150, 7), 40, 154),
    ],
    details: [rays(60, 45, 24), waves(248, 60, 340), 'M222 160 q8 8 0 16 M240 158 q8 9 0 18 M258 182 q8 8 0 16', 'M92 192 Q105 198 118 194', 'M345 118 V138', 'M32 255 V215 M370 255 V220'],
  },
  davi: {
    back: [
      R('copa', 'Copa da árvore', 8, c(40, 128, 28), 40, 132),
      R('tronco', 'Tronco', 6, p('M33 152 H47 V205 H33 Z'), 40, 185),
    ],
    front: [
      R('nuvem', 'Nuvem', 9, CLOUD(170, 50), 205, 45),
      R('cinto', 'Cinto', 10, p('M89 158 H131 L133 168 H87 Z'), 150, 172),
      R('flor2', 'Flor', 5, c(320, 240, 8), 320, 244),
    ],
    details: [rays(340, 45, 26), tuft(200, 230), tuft(60, 240), tuft(380, 218), 'M296 160 q9 -8 8 4', 'M34 120 q6 -6 12 0 M28 136 q6 -5 12 0', 'M320 248 v10'],
    dots: [{ cx: 320, cy: 240, r: 2.5 }],
  },
  natal: {
    back: [R('lua', 'Lua', 1, c(66, 58, 20), 66, 63)],
    front: [
      R('ovelha', 'Ovelhinha', 9, p('M40 232 q-14 -2 -12 -18 q-6 -16 12 -20 q6 -14 22 -8 q14 -10 26 4 q16 2 12 20 q6 16 -10 20 q-8 10 -24 4 q-14 8 -26 -2 Z'), 65, 220),
      R('cabecaovelha', 'Cabeça da ovelha', 7, e(108, 198, 13, 10), 108, 203),
      R('estrela2', 'Estrelinha', 1, p('M340 50 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 Z'), 345, 92),
      R('palha', 'Palha', 5, p('M166 200 L160 192 L172 194 Z M234 200 L240 192 L228 194 Z'), 250, 200),
    ],
    details: ['M200 8 V0 M248 50 h10 M152 50 h-10 M232 22 l8 -8 M168 22 l-8 -8', 'M95 160 H118 M282 160 H305 M95 190 H118 M282 190 H305', 'M48 234 v12 M76 236 v12', 'M190 186 q10 6 22 0'],
    dots: [{ cx: 112, cy: 195, r: 1.5 }, { cx: 300, cy: 110, r: 2 }, { cx: 380, cy: 130, r: 2 }],
  },
  pomba: {
    front: [
      R('nuvem3', 'Nuvem', 9, CLOUD(290, 210), 330, 205),
      R('estrela', 'Brilho', 1, p('M60 150 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z'), 60, 196),
    ],
    details: [rays(70, 60, 28), 'M150 92 q14 12 20 30 M232 120 q14 -20 40 -40', 'M120 196 l-8 10 M128 190 l-10 4', 'M262 120 q6 -2 10 2'],
  },
  paes: {
    back: [R('nuvem', 'Nuvem', 9, CLOUD(40, 60), 75, 55)],
    front: [R('alca', 'Alça da cesta', 6, p('M150 150 Q200 92 250 150 L242 150 Q200 104 158 150 Z'), 200, 112)],
    details: [rays(340, 45, 24), 'M160 160 V200 M180 162 V204 M200 164 V205 M220 162 V204 M240 160 V200', 'M90 200 H310 M75 210 H325', tuft(30, 200), tuft(370, 195), 'M100 226 q4 4 0 8 M290 228 q4 4 0 8'],
  },
  'mar-vermelho': {
    front: [
      R('nuvem', 'Nuvem', 9, CLOUD(160, 30), 195, 25),
      R('peixe1', 'Peixinho', 1, fish(30, 140), 48, 160),
      R('peixe2', 'Peixinho', 10, fish(330, 215), 348, 235),
      R('pedra1', 'Pedra', 6, e(165, 240, 13, 8), 165, 244),
      R('pedra2', 'Pedra', 6, e(242, 236, 10, 6), 242, 240),
      R('faixa', 'Faixa do manto', 5, p('M186 172 H214 L215 180 H185 Z'), 166, 178),
    ],
    details: ['M20 230 q15 -8 30 0 M340 140 q15 -8 30 0 M60 80 q12 -6 24 0 M320 80 q12 -6 24 0', 'M196 142 q4 3 8 0'],
    dots: [{ cx: 36, cy: 139, r: 1.5 }, { cx: 336, cy: 214, r: 1.5 }],
  },
  criacao: {
    front: [
      R('nuvem', 'Nuvem', 9, CLOUD(190, 45), 225, 40),
      R('fruta3', 'Fruta', 1, c(118, 60, 8), 118, 64),
      R('fruta4', 'Fruta', 10, c(155, 108, 7), 155, 112),
      R('flor3', 'Flor', 10, c(55, 228, 10), 55, 232),
      R('peixinho', 'Peixinho do rio', 5, fish(330, 212), 360, 248),
      R('passaro', 'Passarinho', 3, p('M290 70 q10 -12 22 -2 q10 -10 20 2 q-10 -2 -20 6 q-12 -8 -22 -6 Z'), 312, 92),
    ],
    details: [rays(345, 45, 26), 'M246 92 q-4 -10 -10 -12 M250 92 q4 -10 10 -12', 'M108 150 q6 8 2 18 M122 140 q-4 10 0 20', tuft(20, 210), tuft(300, 196), tuft(140, 236), 'M55 238 v16'],
    dots: [{ cx: 55, cy: 228, r: 3 }],
  },
  daniel: {
    front: [
      R('pedra1', 'Pedra', 12, e(55, 225, 18, 10), 55, 229),
      R('pedra2', 'Pedra', 12, e(372, 226, 15, 9), 372, 230),
      R('cauda', 'Pontinha da cauda', 5, c(384, 176, 8), 384, 180),
      R('cinto', 'Cinto de Daniel', 10, p('M107 160 H153 L155 168 H105 Z'), 175, 166),
      R('nariz', 'Focinho do leão', 6, e(282, 120, 6, 4), 260, 148),
    ],
    details: ['M0 100 H90 M0 150 H80 M310 100 H400 M30 100 V150 M60 150 V200 M350 100 V150 M380 150 V200', 'M290 212 v-18 M335 212 v-18', 'M262 108 q-6 -2 -10 2 M302 108 q6 -2 10 2'],
  },
  biblia: {
    front: [
      R('fita', 'Marcador de fita', 10, p('M290 222 V252 L297 245 L304 252 V220 Z'), 316, 248),
      R('flor1', 'Flor', 5, c(40, 222, 13), 40, 226),
      R('flor2', 'Flor', 1, c(360, 222, 13), 360, 226),
      R('folha1', 'Folha', 4, e(62, 240, 10, 5), 62, 255),
      R('folha2', 'Folha', 4, e(338, 240, 10, 5), 338, 255),
    ],
    details: ['M215 210 q45 -12 90 0 M95 210 q45 -12 90 0', 'M196 36 V52 M200 150 V232', 'M40 235 V260 M360 235 V260'],
    dots: [{ cx: 40, cy: 222, r: 3 }, { cx: 360, cy: 222, r: 3 }],
  },
  igreja: {
    back: [
      R('copa', 'Copa da árvore', 8, c(330, 158, 24), 330, 162),
      R('tronco', 'Tronco', 6, p('M324 178 H336 V212 H324 Z'), 316, 200),
    ],
    front: [
      R('caminho', 'Caminho', 12, p('M190 210 Q182 236 162 260 H238 Q218 236 210 210 Z'), 200, 248),
      R('sino', 'Sino', 1, p('M193 156 Q193 144 200 143 Q207 144 207 156 L210 160 H190 Z'), 228, 160),
      R('flor1', 'Flor', 5, c(110, 222, 8), 110, 226),
      R('flor2', 'Flor', 10, c(280, 222, 8), 280, 226),
    ],
    details: [rays(60, 50, 24), 'M162 175 V189 M155 182 H169 M238 175 V189 M231 182 H245', 'M150 148 H250', tuft(60, 236), tuft(350, 236), 'M110 230 v12 M280 230 v12'],
    dots: [{ cx: 110, cy: 222, r: 2.2 }, { cx: 280, cy: 222, r: 2.2 }],
  },
};

for (const sheet of COLORING_SHEETS) {
  const x = SHEET_EXTRAS[sheet.id];
  if (!x) continue;
  // Landscape must precede background props, otherwise hills hide tree trunks.
  const backgroundEnd = sheet.id === 'davi' ? 4 : sheet.id === 'igreja' ? 4 : 1;
  sheet.regions = [...sheet.regions.slice(0, backgroundEnd), ...(x.back ?? []), ...sheet.regions.slice(backgroundEnd), ...(x.front ?? [])];
  sheet.details = [...(sheet.details ?? []), ...(x.details ?? [])];
  sheet.dots = [...(sheet.dots ?? []), ...(x.dots ?? [])];
}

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
  /** Orientação espiritual, não uma peça física da armadura. */
  prayer?: boolean;
}

export const ARMOR_PIECES: ArmorPiece[] = [
  { id: 'cinto', name: 'Cinto da verdade', emoji: '🎗️', art: 'cinto', zone: 'cintura', explanation: 'A verdade de Deus nos mantém firmes, como um cinto que segura a roupa no lugar.', reference: 'Efésios 6:14a' },
  { id: 'couraca', name: 'Couraça da justiça', emoji: '🦺', art: 'couraca', zone: 'peito', explanation: 'A justiça protege o nosso coração, como uma couraça protege o peito do soldado.', reference: 'Efésios 6:14b' },
  { id: 'bota-esquerda', name: 'Calçado do evangelho da paz — pé esquerdo', emoji: '🥾', art: 'calcados', zone: 'pé esquerdo', explanation: 'Com os pés preparados, levamos a paz de Jesus aonde formos.', reference: 'Efésios 6:15' },
  { id: 'bota-direita', name: 'Calçado do evangelho da paz — pé direito', emoji: '🥾', art: 'calcados', zone: 'pé direito', explanation: 'Os dois pés firmes no evangelho: andamos levando a paz de Deus.', reference: 'Efésios 6:15' },
  { id: 'escudo', name: 'Escudo da fé', emoji: '🛡️', art: 'escudo', zone: 'braço', explanation: 'A fé em Deus nos protege como um escudo, apagando as setas do inimigo.', reference: 'Efésios 6:16' },
  { id: 'capacete', name: 'Capacete da salvação', emoji: '🪖', art: 'capacete', zone: 'cabeça', explanation: 'A salvação protege a nossa mente, como um capacete protege a cabeça.', reference: 'Efésios 6:17a' },
  { id: 'espada', name: 'Espada do Espírito', emoji: '🗡️', art: 'espada', zone: 'mão', explanation: 'A espada do Espírito é a Palavra de Deus, a Bíblia.', reference: 'Efésios 6:17b' },
  { id: 'oracao', name: 'Orando em todo o tempo', emoji: '🙏', zone: 'joelhos', prayer: true, explanation: 'A oração não é uma peça da armadura: é conversar com Deus o tempo todo, de joelhos ou em pé, para ficar firme.', reference: 'Efésios 6:18' },
];

// Touch anchors match the master equipped illustration's 1024 × 1536 canvas.
export const ARMOR_ZONES: { id: string; label: string; x: number; y: number; width: number; height: number }[] = [
  { id: 'cabeça', label: 'Cabeça', x: 51, y: 10, width: 25, height: 27 },
  { id: 'peito', label: 'Peito', x: 51, y: 27, width: 51, height: 36 },
  { id: 'cintura', label: 'Cintura', x: 51, y: 38, width: 37, height: 16 },
  { id: 'braço', label: 'Braço', x: 74, y: 48, width: 30, height: 22 },
  { id: 'mão', label: 'Mão', x: 23, y: 50, width: 14, height: 30 },
  { id: 'pé direito', label: 'Pé direito', x: 35, y: 91, width: 18, height: 21 },
  { id: 'pé esquerdo', label: 'Pé esquerdo', x: 65, y: 91, width: 18, height: 21 },
  { id: 'joelhos', label: 'Joelhos (oração)', x: 50, y: 66, width: 20, height: 10 },
];
