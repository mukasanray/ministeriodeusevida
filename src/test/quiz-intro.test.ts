import { describe, expect, it } from 'vitest';
import { INTRO_QUIZ_QUESTIONS, INTRO_QUIZ_TOTAL } from '../lib/quiz-intro';
import { QUIZ_QUESTIONS } from '../lib/quiz-questions';

describe('quiz introdutório', () => {
  it('tem exatamente 12 perguntas', () => {
    expect(INTRO_QUIZ_QUESTIONS).toHaveLength(12);
    expect(INTRO_QUIZ_TOTAL).toBe(12);
  });

  it('todas as perguntas são fáceis e ativas', () => {
    for (const q of INTRO_QUIZ_QUESTIONS) {
      expect(q.level).toBe('facil');
      expect(q.active).not.toBe(false);
    }
  });

  it('cada pergunta tem alternativas únicas e exatamente uma resposta correta válida', () => {
    for (const q of INTRO_QUIZ_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
    }
  });

  it('é independente do banco de 100 perguntas (sem textos nem objetos compartilhados)', () => {
    const fullTexts = new Set(QUIZ_QUESTIONS.map(q => q.question));
    for (const q of INTRO_QUIZ_QUESTIONS) {
      expect(fullTexts.has(q.question)).toBe(false);
      expect(QUIZ_QUESTIONS).not.toContain(q);
    }
  });
});
