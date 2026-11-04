import { z } from 'zod';
import { passwordSchema } from './validation';

export const privatePaths = ['/membro', '/administracao', '/demonstracao'] as const;
export function privateDestination(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/membro';
  try {
    const url = new URL(value, 'https://local.invalid');
    return url.origin === 'https://local.invalid' && privatePaths.some(path => path === url.pathname) ? `${url.pathname}${url.search}${url.hash}` : '/membro';
  } catch { return '/membro'; }
}
export const emailSchema = z.string().trim().email('Informe um e-mail válido.').max(255);
export const signupSchema = z.object({
  name: z.string().trim().min(3, 'Informe seu nome completo.').max(120),
  email: emailSchema,
  password: passwordSchema,
  confirmation: z.string(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Aceite os termos e a política de privacidade.' }) }),
}).refine(value => value.password === value.confirmation, { path: ['confirmation'], message: 'As senhas devem ser iguais.' });
export const newPasswordSchema = z.object({ password: passwordSchema, confirmation: z.string() })
  .refine(value => value.password === value.confirmation, { path: ['confirmation'], message: 'As senhas devem ser iguais.' });
export const authReturnKey = 'ministry-auth-return';
export const installAfterAuthKey = 'ministry-install-after-auth';
export const recoveryKey = 'ministry-password-recovery';