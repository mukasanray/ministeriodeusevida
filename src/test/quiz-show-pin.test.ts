import { describe, expect, it } from 'vitest';
import { quizShowJoinSchema, quizShowMatchSchema, quizShowPinSchema } from '@/lib/quiz-show';

describe('Códigos personalizados do Quiz Show', () => {
  it.each(['123456', 'BIBLIA2026', 'DEUS É VIDA', 'QUIZ-SHOW', 'Samuel@2026', 'ABC123XYZ', 'JESUS'])('aceita e preserva %s na criação e entrada', pin => {
    expect(quizShowMatchSchema.parse({ pin, category: 'todas', difficulty: 'todas' }).pin).toBe(pin);
    expect(quizShowJoinSchema.parse({ pin, nickname: 'Jogador' }).pin).toBe(pin);
  });
  it('não altera espaços, maiúsculas, minúsculas ou símbolos', () => {
    const pin = '  aÁ@ #😀  ';
    expect(quizShowPinSchema.parse(pin)).toBe(pin);
  });
  it('aceita códigos de um caractere', () => {
    expect(quizShowPinSchema.parse('J')).toBe('J');
  });
  it('aceita até 256 caracteres e informa o limite', () => {
    expect(quizShowPinSchema.parse('a'.repeat(256))).toHaveLength(256);
    expect(quizShowPinSchema.safeParse('a'.repeat(257)).success).toBe(false);
  });
  it('mantém obrigatório o código sem aceitar valores que não sejam texto', () => {
    expect(quizShowPinSchema.safeParse('').success).toBe(false);
    expect(quizShowPinSchema.safeParse(123456).success).toBe(false);
  });
});