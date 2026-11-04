import { describe, expect, it } from 'vitest';
import { newPasswordSchema, privateDestination, signupSchema } from '@/lib/auth-flow';

describe('Private access', () => {
  it('preserves each requested private destination', () => {
    for (const path of ['/membro', '/administracao', '/demonstracao']) expect(privateDestination(path)).toBe(path);
  });
  it('rejects external and unprotected return URLs', () => {
    for (const path of ['//example.com', 'https://example.com', '/\\example.com', '/auth', '/oracao']) expect(privateDestination(path)).toBe('/membro');
  });
});
describe('Account registration', () => {
  const valid = { name: 'Samuel Ramos', email: 'test@example.com', password: 'Fe-firme-26', confirmation: 'Fe-firme-26', consent: true };
  it('requires a full name', () => { expect(signupSchema.safeParse({ ...valid, name: '' }).success).toBe(false); expect(signupSchema.safeParse(valid).success).toBe(true); });
  it('requires a valid email', () => { expect(signupSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false); });
  it('requires matching passwords', () => { expect(signupSchema.safeParse({ ...valid, confirmation: 'Outra-26' }).success).toBe(false); });
  it('requires consent', () => { expect(signupSchema.safeParse({ ...valid, consent: false }).success).toBe(false); });
});
describe('Password rules (8 to 12 characters)', () => {
  const base = { name: 'Samuel Ramos', email: 'test@example.com', consent: true };
  const signup = (password: string, confirmation = password) => signupSchema.safeParse({ ...base, password, confirmation }).success;
  it('rejects signup with fewer than 8 characters', () => expect(signup('Abc1234')).toBe(false));
  it('accepts signup with exactly 8 characters', () => expect(signup('Abc12345')).toBe(true));
  it('accepts signup with exactly 12 characters', () => expect(signup('Abc123456789')).toBe(true));
  it('rejects signup with more than 12 characters', () => expect(signup('Abc1234567890')).toBe(false));
  it('rejects a different confirmation', () => expect(signup('Abc12345', 'Abc12346')).toBe(false));
  it('applies the same limits when resetting', () => {
    expect(newPasswordSchema.safeParse({ password: 'Abc1234', confirmation: 'Abc1234' }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: 'Abc12345', confirmation: 'Abc12345' }).success).toBe(true);
    expect(newPasswordSchema.safeParse({ password: 'Abc123456789', confirmation: 'Abc123456789' }).success).toBe(true);
    expect(newPasswordSchema.safeParse({ password: 'Abc1234567890', confirmation: 'Abc1234567890' }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: 'Abc12345', confirmation: 'Abc12399' }).success).toBe(false);
  });
});
