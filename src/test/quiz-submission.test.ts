import { describe, expect, it } from 'vitest';
import { questionsByLevel, QUIZ_QUESTIONS, MAX_SCORE } from '@/lib/bible-fun';
import { validatedQuizResult } from '@/lib/quiz-submission';

const seed = 12345;
const questions = questionsByLevel(QUIZ_QUESTIONS, seed);
const submission = () => ({
  nickname: 'Participante', age_group: 'adulto', is_public: true,
  seed, answers: questions.map(q => q.answer), duration_seconds: 300,
});

describe('validated public quiz submission', () => {
  it('computes a complete score without accepting database fields', () => {
    expect(validatedQuizResult(submission())).toEqual({
      nickname: 'Participante', age_group: 'adulto', is_public: true,
      score: MAX_SCORE, correct_count: 100, duration_seconds: 300,
    });
  });
  it('rejects injected scores, IDs, timestamps and owner fields', () => {
    for (const field of ['score', 'correct_count', 'id', 'created_at', 'user_id']) {
      expect(() => validatedQuizResult({ ...submission(), [field]: 1 })).toThrow();
    }
  });
  it('rejects incomplete and exhausted attempts', () => {
    expect(() => validatedQuizResult({ ...submission(), answers: [questions[0]!.answer] })).toThrow();
    const answers = questions.map((q, i) => i < 3 ? (q.answer + 1) % 4 : q.answer);
    expect(() => validatedQuizResult({ ...submission(), answers })).toThrow();
  });
  it('supports existing prize-threshold completion and private results', () => {
    expect(validatedQuizResult({ ...submission(), answers: submission().answers.slice(0, 85), is_public: false }))
      .toMatchObject({ score: 100, correct_count: 85, is_public: false });
  });
  it('rejects invalid participant details and out-of-range answers', () => {
    for (const invalid of [{ nickname: 'a' }, { age_group: 'other' }, { duration_seconds: -1 }, { answers: [4] }, { seed: Infinity }]) {
      expect(() => validatedQuizResult({ ...submission(), ...invalid })).toThrow();
    }
  });
});