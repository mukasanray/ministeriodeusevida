import { createServerFn } from '@tanstack/react-start';
import { getCookie, getRequest, getRequestHeader, setCookie, setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import {
  quizShowActionSchema,
  quizShowAnswerSchema,
  quizShowCredentialSchema,
  quizShowIndividualSchema,
  quizShowJoinSchema,
  quizShowMatchSchema,
  quizShowQuestionSchema,
  quizShowPublicMessage,
} from './quiz-show';

function noStore() { setResponseHeader('Cache-Control', 'no-store'); }
async function assertPastor(supabase: SupabaseClient<Database>) {
  const access = await supabase.rpc('is_pastor');
  if (access.error || !access.data) throw new Error('Acesso pastoral exige autorização e verificação em duas etapas.');
}
function safeError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : '';
  console.error('[quiz-show]', fallback, message);
  return new Error(quizShowPublicMessage(message, fallback));
}
function guestIdentityKey() {
  let guestKey = getCookie('quiz-show-guest');
  if (!guestKey || !/^[A-Za-z0-9_-]{32,128}$/.test(guestKey)) {
    guestKey = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
    setCookie('quiz-show-guest', guestKey, { httpOnly: true, secure: new URL(getRequest().url).protocol === 'https:', sameSite: 'lax', path: '/', maxAge: 31536000 });
  }
  return guestKey;
}

export const startQuizShowIndividual = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowIndividualSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try { const server = await import('./quiz-show.server'); const guestKey = guestIdentityKey(); const userId = await server.verifiedAccount(getRequestHeader('authorization') ?? null); return await server.createIndividual(data, { guestKey, userId }); }
    catch (error) { throw safeError(error, 'Não foi possível iniciar o desafio. Tente novamente.'); }
  });

export const joinQuizShow = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowJoinSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try {
      const server = await import('./quiz-show.server');
      const guestKey = guestIdentityKey();
      const userId = await server.verifiedAccount(getRequestHeader('authorization') ?? null);
      const token = crypto.randomUUID() + crypto.randomUUID();
      return await server.joinMultiplayer(data, { guestKey, userId, token });
    }
    catch (error) { throw safeError(error, 'Não foi possível entrar na sala. Confira o PIN e tente novamente.'); }
  });

export const getQuizShowState = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowCredentialSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try { const server = await import('./quiz-show.server'); return await server.getParticipantState(data); }
    catch (error) { throw safeError(error, 'Não foi possível atualizar a partida.'); }
  });

export const submitQuizShowAnswer = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowAnswerSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try { const server = await import('./quiz-show.server'); return await server.submitAnswer(data); }
    catch (error) { throw safeError(error, 'Não foi possível registrar sua resposta.'); }
  });

export const advanceQuizShowIndividual = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowCredentialSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try { const server = await import('./quiz-show.server'); return await server.advanceIndividual(data); }
    catch (error) { throw safeError(error, 'Não foi possível abrir a próxima pergunta.'); }
  });

export const leaveQuizShow = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => quizShowCredentialSchema.parse(input))
  .handler(async ({ data }) => {
    noStore();
    try { const server = await import('./quiz-show.server'); return await server.leaveParticipant(data); }
    catch (error) { throw safeError(error, 'Não foi possível sair da partida.'); }
  });

export const getQuizShowLeaderboard = createServerFn({ method: 'GET' }).handler(async () => {
  noStore();
  const server = await import('./quiz-show.server');
  return server.getLeaderboard();
});

export const listQuizShowQuestions = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  noStore(); await assertPastor(context.supabase);
  const server = await import('./quiz-show.server'); return server.listQuestions(context.userId);
});
export const saveQuizShowQuestion = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => quizShowQuestionSchema.parse(input)).handler(async ({ context, data }) => {
    noStore(); await assertPastor(context.supabase);
    const server = await import('./quiz-show.server'); return server.saveQuestion(context.userId, data);
  });
export const deleteQuizShowQuestion = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ context, data }) => {
    noStore(); await assertPastor(context.supabase);
    const server = await import('./quiz-show.server'); return server.deleteQuestion(context.userId, data.id);
  });
export const createQuizShowMatch = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => quizShowMatchSchema.parse(input)).handler(async ({ context, data }) => {
    noStore(); await assertPastor(context.supabase);
    const server = await import('./quiz-show.server'); return server.createMultiplayer(context.userId, data, context.supabase);
  });
export const listQuizShowMatches = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  noStore(); await assertPastor(context.supabase);
  const server = await import('./quiz-show.server'); return server.listMultiplayer(context.userId);
});
export const getQuizShowHostState = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ matchId: z.string().uuid() }).parse(input)).handler(async ({ context, data }) => {
    noStore(); await assertPastor(context.supabase);
    const server = await import('./quiz-show.server'); return server.getHostState(context.userId, data.matchId);
  });
export const mutateQuizShowMatch = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ matchId: z.string().uuid(), action: quizShowActionSchema, participantId: z.string().uuid().nullable().default(null) }).parse(input))
  .handler(async ({ context, data }) => {
    noStore(); await assertPastor(context.supabase);
    const server = await import('./quiz-show.server'); return server.mutateMultiplayer(context.userId, data.matchId, data.action, context.supabase, data.participantId);
  });
