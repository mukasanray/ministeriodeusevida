import { z } from 'zod';

export const QUIZ_SHOW_CATEGORIES = [
  'Antigo Testamento',
  'Novo Testamento',
  'Personagens bíblicos',
  'Parábolas de Jesus',
  'Milagres de Jesus',
  'Mulheres da Bíblia',
  'Reis e profetas',
  'Conhecimentos gerais da Bíblia',
  'Versículos bíblicos',
] as const;

export const QUIZ_SHOW_DIFFICULTIES = ['facil', 'medio', 'dificil'] as const;
export const quizShowCategorySchema = z.enum([...QUIZ_SHOW_CATEGORIES, 'todas']);
export const quizShowDifficultySchema = z.enum(['todas', ...QUIZ_SHOW_DIFFICULTIES]);
export const quizShowNicknameSchema = z.string().trim().min(2, 'Use pelo menos 2 caracteres.').max(24, 'Use até 24 caracteres.').regex(/^[\p{L}\p{N} ._'-]+$/u, 'Use somente letras, números, espaços e sinais simples.');
export const quizShowPinSchema = z.string().refine(value => value.length > 0, 'Informe o PIN da partida.');
export const quizShowTokenSchema = z.string().min(32).max(128);
export const quizShowCredentialSchema = z.object({
  matchId: z.string().uuid(),
  participantId: z.string().uuid(),
  token: quizShowTokenSchema,
});

export const quizShowIndividualSchema = z.object({
  nickname: quizShowNicknameSchema,
  category: quizShowCategorySchema,
  difficulty: quizShowDifficultySchema,
});
export const quizShowJoinSchema = z.object({ pin: quizShowPinSchema, nickname: quizShowNicknameSchema });
export const quizShowAnswerSchema = quizShowCredentialSchema.extend({ selectedIndex: z.number().int().min(0).max(3) });
export const quizShowMatchSchema = z.object({
  pin: quizShowPinSchema,
  category: quizShowCategorySchema,
  difficulty: quizShowDifficultySchema,
  questionCount: z.number().int().min(1).max(20).default(8),
});
export const quizShowQuestionSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.enum(QUIZ_SHOW_CATEGORIES),
  difficulty: z.enum(QUIZ_SHOW_DIFFICULTIES),
  prompt: z.string().trim().min(5).max(500),
  options: z.tuple([z.string().trim().min(1).max(240), z.string().trim().min(1).max(240), z.string().trim().min(1).max(240), z.string().trim().min(1).max(240)]),
  correct_index: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(3).max(1000),
  reference: z.string().trim().min(2).max(160),
  image_url: z.string().trim().max(500).refine(value => !value || /^https:\/\/\S+$/i.test(value), 'Use um endereço https válido ou deixe em branco.'),
  time_limit: z.number().int().min(5).max(120),
  active: z.boolean(),
});

export type QuizShowCategory = z.infer<typeof quizShowCategorySchema>;
export type QuizShowDifficulty = z.infer<typeof quizShowDifficultySchema>;
export type QuizShowCredential = z.infer<typeof quizShowCredentialSchema>;
export type QuizShowIndividualInput = z.infer<typeof quizShowIndividualSchema>;
export type QuizShowMatchInput = z.infer<typeof quizShowMatchSchema>;
export type QuizShowQuestionInput = z.infer<typeof quizShowQuestionSchema>;

export interface QuizShowPublicQuestion {
  id: string;
  category: string;
  difficulty: 'facil' | 'medio' | 'dificil';
  prompt: string;
  options: string[];
  image_url: string | null;
  time_limit: number;
  correct_index: number | null;
  explanation: string | null;
  reference: string | null;
}

export interface QuizShowPublicParticipant {
  id: string;
  nickname: string;
  score: number;
  correct_answers: number;
  streak: number;
  best_streak: number;
  finished_at: string | null;
}

export interface QuizShowState {
  matchId: string;
  participantId: string | null;
  mode: 'individual' | 'multiplayer';
  pin: string | null;
  status: 'waiting' | 'active' | 'finished';
  category: string;
  difficulty: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionStartedAt: string | null;
  serverTime: string;
  question: QuizShowPublicQuestion | null;
  answered: boolean;
  selectedIndex: number | null;
  answerPoints: number;
  participants: QuizShowPublicParticipant[];
}

export interface QuizShowAnswerResult {
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
  points: number;
  score: number;
  streak: number;
  explanation: string;
  reference: string;
  response_ms: number;
}

export interface QuizShowLeaderboardRow {
  id: string;
  nickname: string;
  score: number;
  correct_answers: number;
  best_streak: number;
  finished_at: string;
  mode: 'individual' | 'multiplayer';
}

export const QUIZ_SHOW_DIFFICULTY_LABELS: Record<string, string> = {
  todas: 'Todos os níveis', facil: 'Fácil', medio: 'Médio', dificil: 'Difícil',
};

export function normalizeQuizShowNickname(value: string) {
  return value.trim().normalize('NFKC').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}

export function quizShowRemainingSeconds(startedAt: string | null, timeLimit: number, now: number) {
  if (!startedAt) return timeLimit;
  const started = new Date(startedAt).getTime();
  if (!Number.isFinite(started)) return 0;
  return Math.max(0, Math.ceil(timeLimit - (now - started) / 1000));
}

export function quizShowAchievements(score: number, correctAnswers: number, totalQuestions: number, bestStreak: number) {
  const achievements: string[] = [];
  if (correctAnswers > 0) achievements.push('Primeiro acerto');
  if (totalQuestions > 0 && correctAnswers === totalQuestions) achievements.push('Gabarito completo');
  if (bestStreak >= 3) achievements.push('Sequência de fé');
  if (score >= 5000) achievements.push('Conhecedor da Palavra');
  if (!achievements.length) achievements.push('Coragem para começar');
  return achievements;
}

export function quizShowMedal(score: number) {
  if (score >= 8000) return { name: 'Ouro', description: 'Excelente conhecimento bíblico!' };
  if (score >= 4000) return { name: 'Prata', description: 'Uma partida muito boa!' };
  return { name: 'Bronze', description: 'Cada resposta é um novo aprendizado.' };
}
