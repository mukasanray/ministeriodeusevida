import { describe, expect, it } from 'vitest';
import { aggregateQuizShowLeaderboard, quizShowPublicMessage, type QuizShowLeaderboardSource } from '@/lib/quiz-show';

const row = (id: string, nickname: string, score: number, ident: Partial<QuizShowLeaderboardSource> = {}): QuizShowLeaderboardSource =>
  ({ id, nickname, score, correct_answers: 1, best_streak: 1, finished_at: `2026-12-01T00:00:0${id.length % 9}Z`, user_id: null, guest_key: null, mode: 'individual', ...ident });

describe('Ranking do Quiz Show', () => {
  it('soma as partidas da mesma conta em uma única posição', () => {
    const r = aggregateQuizShowLeaderboard([row('a', 'Marcelo N', 8410, { user_id: 'u1' }), row('b', 'Marcelo N', 6850, { user_id: 'u1' }), row('c', 'Davi', 8280, { user_id: 'u2' })]);
    expect(r).toHaveLength(2);
    expect(r[0]).toMatchObject({ nickname: 'Marcelo N', score: 15260 });
  });
  it('soma as partidas do mesmo convidado identificado pelo aparelho', () => {
    const r = aggregateQuizShowLeaderboard([row('a', 'Samuka', 5223, { guest_key: 'g1' }), row('b', 'Samuka', 1872, { guest_key: 'g1' })]);
    expect(r).toEqual([expect.objectContaining({ score: 7095 })]);
  });
  it('mantém separados apelidos iguais com identidades diferentes ou sem identidade comprovada', () => {
    const r = aggregateQuizShowLeaderboard([row('a', 'Day', 100, { guest_key: 'g1' }), row('b', 'Day', 90, { guest_key: 'g2' }), row('c', 'Day', 80), row('d', 'Day', 70)]);
    expect(r).toHaveLength(4);
  });
});

describe('Mensagens de entrada na sala', () => {
  it('preserva o motivo real em vez de dizer que o PIN está errado', () => {
    expect(quizShowPublicMessage('Partida finalizada. Novas entradas não são permitidas.', 'Confira o PIN')).toBe('Partida finalizada. Novas entradas não são permitidas.');
    expect(quizShowPublicMessage('Partida em andamento sem novas entradas permitidas.', 'Confira o PIN')).toContain('andamento');
    expect(quizShowPublicMessage('connection refused', 'Confira o PIN')).toBe('Confira o PIN');
  });
});
