import { describe, expect, it } from 'vitest';
import { newQuizAttempt, quizAttemptReducer } from '../lib/quiz-attempt';

const wrong = { type: 'answer', option: 0, correct: false, points: 0.5 } as const;
const right = { type: 'answer', option: 1, correct: true, points: 0.5 } as const;
const next = { type: 'next' } as const;

describe('Quiz com três vidas', () => {
  it('inicia com três vidas e sem pontuação ou progresso', () => {
    expect(newQuizAttempt()).toEqual({ lives: 3, score: 0, current: 0, correctCount: 0, picked: null, exhausted: false });
  });
  it('acertos não consomem vidas e somam os pontos', () => {
    expect(quizAttemptReducer(newQuizAttempt(), right)).toMatchObject({ lives: 3, score: 0.5, correctCount: 1 });
  });
  it('cada erro consome exatamente uma vida sem pontuar', () => {
    let state = newQuizAttempt();
    for (const lives of [2, 1, 0]) {
      state = quizAttemptReducer(state, wrong);
      expect(state.lives).toBe(lives);
      expect(state.score).toBe(0);
      if (lives > 0) state = quizAttemptReducer(state, next);
    }
    expect(state.exhausted).toBe(true);
  });
  it('bloqueia respostas repetidas na mesma pergunta', () => {
    const state = quizAttemptReducer(newQuizAttempt(), wrong);
    expect(quizAttemptReducer(state, wrong)).toBe(state);
  });
  it('bloqueia respostas e progresso após o terceiro erro', () => {
    let state = newQuizAttempt();
    for (let i = 0; i < 3; i++) state = quizAttemptReducer(quizAttemptReducer(state, next), wrong);
    expect(quizAttemptReducer(state, right)).toBe(state);
    expect(quizAttemptReducer(state, next)).toBe(state);
  });
  it('reinicia vidas, pontuação, respostas e progresso de uma nova tentativa', () => {
    let state = quizAttemptReducer(newQuizAttempt(), right);
    state = quizAttemptReducer(state, next);
    state = quizAttemptReducer(state, wrong);
    expect(quizAttemptReducer(state, { type: 'restart' })).toEqual(newQuizAttempt());
  });
});