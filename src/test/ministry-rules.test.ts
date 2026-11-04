import { describe, expect, it } from 'vitest';
import { passwordSchema, requestSchema } from '@/lib/validation';
import { official } from '@/lib/ministry';
describe('Regras do ministério', () => {
  it('mantém apenas a reunião de domingo às 9h, sem a reunião das 15h', () => expect(official.sundayTime).toBe('9h'));
  const prayer = { kind: 'oracao', name: '', contact: '', message: 'Peço oração pela minha família.', anonymous: true, consent: true };
  it('permite oração anônima sem nome e contato', () => expect(requestSchema.safeParse(prayer).success).toBe(true));
  it('exige consentimento para pedidos sensíveis', () => expect(requestSchema.safeParse({ ...prayer, consent: false }).success).toBe(false));
  it('exige nome para pedido identificado', () => expect(requestSchema.safeParse({ ...prayer, anonymous: false }).success).toBe(false));
  it('exige contato para solicitação de batismo', () => expect(requestSchema.safeParse({ ...prayer, kind: 'batismo', name: 'Samuel', anonymous: false }).success).toBe(false));
  it('rejeita senha com 7 caracteres', () => expect(passwordSchema.safeParse('Senha12').success).toBe(false));
  it('aceita senha com exatamente 8 caracteres', () => expect(passwordSchema.safeParse('Senha123').success).toBe(true));
  it('aceita senha com exatamente 12 caracteres', () => expect(passwordSchema.safeParse('SenhaLonga12').success).toBe(true));
  it('rejeita senha com 13 caracteres', () => expect(passwordSchema.safeParse('SenhaLonga123').success).toBe(false));
  it('bloqueia campo de proteção preenchido', () => expect(requestSchema.safeParse({ ...prayer, website: 'spam' }).success).toBe(false));
});