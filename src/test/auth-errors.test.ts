import { describe, it, expect } from 'vitest';
import { authFailureMessage } from '@/lib/auth-errors';
describe('diagnóstico seguro de acesso', () => {
  it('distingue conta existente de sucesso de cadastro', () => {
    expect(authFailureMessage({code:'user_already_exists'},'signup')).toContain('já possui uma conta');
  });
  it('mantém confirmação de e-mail obrigatória', () => {
    expect(authFailureMessage({code:'email_not_confirmed'},'login')).toContain('Confirme seu e-mail');
  });
  it('não repassa respostas ou dados brutos', () => {
    expect(authFailureMessage({status:500},'signup')).toContain('temporariamente indisponível');
    expect(authFailureMessage({code:'weak_password'},'signup')).toContain('12 caracteres');
  });
});