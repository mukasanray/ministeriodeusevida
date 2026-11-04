import { z } from 'zod';

export const requestSchema = z.object({
  kind: z.enum(['oracao','batismo','contato','acompanhamento','privacidade','servir']),
  name: z.string().trim().max(120).default(''),
  contact: z.string().trim().max(160).default(''),
  category: z.string().trim().max(80).default(''),
  message: z.string().trim().min(10, 'Escreva ao menos 10 caracteres.').max(4000, 'Use até 4.000 caracteres.'),
  anonymous: z.boolean().default(false),
  consent: z.literal(true, { errorMap: () => ({ message: 'É necessário autorizar o tratamento dos dados para enviar.' }) }),
  website: z.string().max(0, 'Envio não permitido.').default(''),
}).superRefine((data, ctx) => {
  if (!data.anonymous && !data.name) ctx.addIssue({ code: 'custom', path: ['name'], message: 'Informe seu nome ou escolha envio anônimo.' });
  if (data.kind !== 'oracao' && !data.contact) ctx.addIssue({ code: 'custom', path: ['contact'], message: 'Informe um telefone ou e-mail para receber o contato.' });
});
export type MinistryRequest = z.infer<typeof requestSchema>;
export const passwordHint = 'Sua senha deve conter entre 8 e 12 caracteres.';
export const passwordSchema = z.string().min(8, passwordHint).max(12, passwordHint);
export const memberSchema = z.object({ name: z.string().trim().min(3).max(120), phone: z.string().trim().max(40), city: z.string().trim().max(100), birth_date: z.string().optional(), communication_consent: z.boolean() });