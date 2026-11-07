// Dados e regras da sessão de entretenimento bíblico.
// A equipe pode adicionar, editar e organizar perguntas neste arquivo.

export type QuizLevel = 'facil' | 'intermediario' | 'desafio';

export interface QuizQuestion {
  level: QuizLevel;
  question: string;
  options: string[];
  answer: number; // índice da alternativa correta
  explanation: string;
}

export const LEVEL_LABELS: Record<QuizLevel, string> = {
  facil: 'Fácil',
  intermediario: 'Intermediário',
  desafio: 'Desafio',
};

export const LEVEL_POINTS: Record<QuizLevel, number> = {
  facil: 10,
  intermediario: 20,
  desafio: 30,
};

// Pontuação necessária para ganhar o presente: acertar tudo.
export const PRIZE_SCORE = 240;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Fácil
  {
    level: 'facil',
    question: 'Quem construiu uma arca para escapar do dilúvio?',
    options: ['Moisés', 'Noé', 'Abraão', 'Davi'],
    answer: 1,
    explanation: 'Noé obedeceu a Deus e construiu a arca, salvando sua família e os animais (Gênesis 6).',
  },
  {
    level: 'facil',
    question: 'Quantos dias Deus usou para criar o mundo, segundo Gênesis?',
    options: ['Três dias', 'Sete dias', 'Seis dias', 'Quarenta dias'],
    answer: 2,
    explanation: 'Deus criou tudo em seis dias e descansou no sétimo (Gênesis 1 e 2).',
  },
  {
    level: 'facil',
    question: 'Quem foi engolido por um grande peixe por desobedecer a Deus?',
    options: ['Jonas', 'Pedro', 'Paulo', 'Elias'],
    answer: 0,
    explanation: 'Jonas fugiu da missão de Deus e passou três dias no ventre do peixe (Jonas 1).',
  },
  {
    level: 'facil',
    question: 'Qual foi o primeiro milagre de Jesus registrado nos Evangelhos?',
    options: ['Andar sobre as águas', 'Multiplicar pães', 'Transformar água em vinho', 'Curar um cego'],
    answer: 2,
    explanation: 'Nas bodas de Caná, Jesus transformou água em vinho (João 2).',
  },
  // Intermediário
  {
    level: 'intermediario',
    question: 'Quem interpretou os sonhos do faraó no Egito?',
    options: ['Daniel', 'José', 'Moisés', 'Ezequiel'],
    answer: 1,
    explanation: 'José interpretou os sonhos e ajudou o Egito a se preparar para a fome (Gênesis 41).',
  },
  {
    level: 'intermediario',
    question: 'Com quantos pães e peixes Jesus alimentou cinco mil homens?',
    options: ['Sete pães e dois peixes', 'Cinco pães e dois peixes', 'Doze pães e cinco peixes', 'Três pães e sete peixes'],
    answer: 1,
    explanation: 'Com cinco pães e dois peixes, Jesus alimentou a multidão e ainda sobraram doze cestos (Mateus 14).',
  },
  {
    level: 'intermediario',
    question: 'Qual discípulo negou Jesus três vezes antes do galo cantar?',
    options: ['João', 'Tiago', 'Tomé', 'Pedro'],
    answer: 3,
    explanation: 'Pedro negou Jesus três vezes, mas depois foi restaurado pelo Mestre (Lucas 22, João 21).',
  },
  {
    level: 'intermediario',
    question: 'Quem derrotou o gigante Golias com uma funda e uma pedra?',
    options: ['Sansão', 'Saul', 'Davi', 'Josué'],
    answer: 2,
    explanation: 'O jovem Davi confiou em Deus e venceu Golias (1 Samuel 17).',
  },
  // Desafio
  {
    level: 'desafio',
    question: 'Qual profeta foi lançado na cova dos leões por orar a Deus?',
    options: ['Daniel', 'Isaías', 'Jeremias', 'Ezequiel'],
    answer: 0,
    explanation: 'Daniel permaneceu fiel e Deus fechou a boca dos leões (Daniel 6).',
  },
  {
    level: 'desafio',
    question: 'Em qual monte Moisés recebeu os Dez Mandamentos?',
    options: ['Monte Carmelo', 'Monte das Oliveiras', 'Monte Sinai', 'Monte Nebo'],
    answer: 2,
    explanation: 'Moisés recebeu as tábuas da lei no Monte Sinai (Êxodo 19 e 20).',
  },
  {
    level: 'desafio',
    question: 'Quantos livros tem o Novo Testamento?',
    options: ['27 livros', '39 livros', '66 livros', '12 livros'],
    answer: 0,
    explanation: 'O Novo Testamento tem 27 livros; a Bíblia inteira, 66.',
  },
  {
    level: 'desafio',
    question: 'Quem sucedeu Moisés na condução do povo de Israel à terra prometida?',
    options: ['Calebe', 'Josué', 'Gideão', 'Samuel'],
    answer: 1,
    explanation: 'Josué conduziu Israel na conquista de Canaã (Josué 1).',
  },
];

export function questionsByLevel(questions: QuizQuestion[]): QuizQuestion[] {
  const order: QuizLevel[] = ['facil', 'intermediario', 'desafio'];
  return order.flatMap(level => questions.filter(q => q.level === level));
}

export function scoreForAnswer(question: QuizQuestion, correct: boolean): number {
  return correct ? LEVEL_POINTS[question.level] : 0;
}

export function maxScore(questions: QuizQuestion[]): number {
  return questions.reduce((sum, q) => sum + LEVEL_POINTS[q.level], 0);
}

export function wonPrize(score: number): boolean {
  return score >= PRIZE_SCORE;
}

// ---------- Espaço Kids: dados dos jogos ----------

// Labirinto: grade fixa. # = parede, . = caminho, S = início, E = destino.
export const MAZE_GRID: string[] = [
  '#########',
  '#S..#...#',
  '##.#.#.##',
  '#..#.#..#',
  '#.##.##.#',
  '#....#..#',
  '#.##.#.##',
  '#..#...E#',
  '#########',
];

export interface MazeState {
  row: number;
  col: number;
  won: boolean;
}

export function mazeStart(grid: string[]): MazeState {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r]?.indexOf('S') ?? -1;
    if (c >= 0) return { row: r, col: c, won: false };
  }
  return { row: 1, col: 1, won: false };
}

export function mazeMove(state: MazeState, grid: string[], dr: number, dc: number): MazeState {
  if (state.won) return state;
  const row = state.row + dr;
  const col = state.col + dc;
  const cell = grid[row]?.[col];
  if (!cell || cell === '#') return state;
  return { row, col, won: cell === 'E' };
}

// Jogo dos sete erros: posições (em % da imagem) das diferenças.
export interface Difference {
  id: string;
  x: number; // 0-100
  y: number; // 0-100
  label: string;
}

export const SEVEN_DIFFERENCES: Difference[] = [
  { id: 'estrela', x: 18, y: 14, label: 'Estrela no céu' },
  { id: 'peixe', x: 78, y: 76, label: 'Peixe no mar' },
  { id: 'nuvem', x: 62, y: 12, label: 'Nuvem' },
  { id: 'flor', x: 12, y: 82, label: 'Flor no campo' },
  { id: 'passaro', x: 42, y: 22, label: 'Pássaro' },
  { id: 'sol', x: 88, y: 20, label: 'Raio do sol' },
  { id: 'vela', x: 50, y: 62, label: 'Chama da vela' },
];

export function differencesProgress(found: string[]): string {
  return `${found.length} de ${SEVEN_DIFFERENCES.length} diferenças encontradas`;
}

// Quebra-cabeça: embaralhamento determinístico para testes.
export function shufflePuzzle(size: number, seed: number): number[] {
  const tiles = Array.from({ length: size * size }, (_, i) => i);
  let s = seed;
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

// Pintura por números: legenda número → cor.
export const PAINT_BY_NUMBER: { n: number; color: string; name: string }[] = [
  { n: 1, color: '#f4c542', name: 'Dourado' },
  { n: 2, color: '#4a90d9', name: 'Azul do céu' },
  { n: 3, color: '#7bc47f', name: 'Verde do campo' },
  { n: 4, color: '#e8865a', name: 'Laranja do pôr do sol' },
];
