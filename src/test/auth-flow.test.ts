import { describe, expect, it } from 'vitest';
import { privateDestination, signupSchema } from '@/lib/auth-flow';

describe('Private access', () => {
  it('preserves each requested private destination', () => {
    for (const path of ['/membro', '/administracao', '/demonstracao']) expect(privateDestination(path)).toBe(path);
  });
  it('rejects external and unprotected return URLs', () => {
    for (const path of ['//example.com', 'https://example.com', '/\\example.com', '/auth', '/oracao']) expect(privateDestination(path)).toBe('/membro');
  });
});
describe('Account registration', () => {
  const valid = { name: 'Samuel Ramos', email: 'test@example.com', password: 'secure-pass-1234', confirmation: 'secure-pass-1234', consent: true };
  it('requires a full name', () => { expect(signupSchema.safeParse({ ...valid, name: '' }).success).toBe(false); expect(signupSchema.safeParse(valid).success).toBe(true); });
  it('requires a valid email', () => { expect(signupSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false); });
  it('requires matching passwords', () => { expect(signupSchema.safeParse({ ...valid, confirmation: 'different-password' }).success).toBe(false); });
  it('requires consent', () => { expect(signupSchema.safeParse({ ...valid, consent: false }).success).toBe(false); });
});