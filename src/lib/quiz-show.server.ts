import { createHash, randomBytes, randomInt } from 'node:crypto';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { Database } from '@/integrations/supabase/types';
import {
  normalizeQuizShowNickname,
  type QuizShowAnswerResult,
  type QuizShowCredential,
  type QuizShowIndividualInput,
  type QuizShowLeaderboardRow,
  type QuizShowMatchInput,
  type QuizShowPublicParticipant,
  type QuizShowQuestionInput,
  type QuizShowState,
} from './quiz-show';

type Match = Database['public']['Tables']['quiz_show_matches']['Row'];
type Participant = Database['public']['Tables']['quiz_show_participants']['Row'];
type Question = Database['public']['Tables']['quiz_show_questions']['Row'];

function tokenHash(token: string) { return createHash('sha256').update(token).digest('hex'); }
function newToken() { return randomBytes(32).toString('base64url'); }
function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = randomInt(index + 1);
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}
function publicParticipant(row: Participant): QuizShowPublicParticipant {
  return { id: row.id, nickname: row.nickname, score: row.score, correct_answers: row.correct_answers, streak: row.streak, best_streak: row.best_streak, finished_at: row.finished_at };
}
async function getMatch(matchId: string) {
  const { data, error } = await supabaseAdmin.from('quiz_show_matches').select('*').eq('id', matchId).maybeSingle();
  if (error || !data) throw new Error('Partida não encontrada.');
  return data;
}
async function chooseQuestions(category: string, difficulty: string, limit = 8) {
  let query = supabaseAdmin.from('quiz_show_questions').select('id').eq('active', true).limit(200);
  if (category !== 'todas') query = query.eq('category', category);
  if (difficulty !== 'todas') query = query.eq('difficulty', difficulty);
  const { data, error } = await query;
  if (error) throw new Error('Não foi possível preparar as perguntas.');
  const ids = shuffle((data ?? []).map(row => row.id)).slice(0, limit);
  if (!ids.length) throw new Error('Não há perguntas ativas para essa categoria e dificuldade.');
  return ids;
}
async function buildState(match: Match, participant: Participant | null): Promise<QuizShowState> {
  const [{ data: participantRows, error: participantsError }, answerResult, questionResult] = await Promise.all([
    supabaseAdmin.from('quiz_show_participants').select('*').eq('match_id', match.id).order('score', { ascending: false }).order('joined_at', { ascending: true }).limit(100),
    participant && match.status !== 'waiting'
      ? supabaseAdmin.from('quiz_show_answers').select('selected_index,points').eq('participant_id', participant.id).eq('question_id', match.question_ids[match.current_question_index] ?? '').maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    match.status !== 'waiting' && match.question_ids[match.current_question_index]
      ? supabaseAdmin.from('quiz_show_questions').select('*').eq('id', match.question_ids[match.current_question_index]!).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (participantsError) throw new Error('Não foi possível carregar os participantes.');
  if (answerResult.error || questionResult.error) throw new Error('Não foi possível carregar a pergunta.');
  const question = questionResult.data as Question | null;
  const answered = Boolean(answerResult.data);
  const expired = Boolean(question && match.question_started_at && Date.now() >= new Date(match.question_started_at).getTime() + question.time_limit * 1000);
  const reveal = Boolean(question && (answered || expired || match.status === 'finished'));
  return {
    matchId: match.id,
    participantId: participant?.id ?? null,
    mode: match.mode as 'individual' | 'multiplayer',
    pin: match.access_code,
    status: match.status as QuizShowState['status'],
    category: match.category,
    difficulty: match.difficulty,
    currentQuestionIndex: match.current_question_index,
    totalQuestions: match.question_ids.length,
    questionStartedAt: match.question_started_at,
    serverTime: new Date().toISOString(),
    answered,
    selectedIndex: answerResult.data?.selected_index ?? null,
    answerPoints: answerResult.data?.points ?? 0,
    participants: (participantRows ?? []).map(publicParticipant),
    question: question ? {
      id: question.id,
      category: question.category,
      difficulty: question.difficulty as 'facil' | 'medio' | 'dificil',
      prompt: question.prompt,
      options: question.options,
      image_url: question.image_url,
      time_limit: question.time_limit,
      correct_index: reveal ? question.correct_index : null,
      explanation: reveal ? question.explanation : null,
      reference: reveal ? question.reference : null,
    } : null,
  };
}
async function participantCredential(credential: QuizShowCredential) {
  const { data, error } = await supabaseAdmin.from('quiz_show_participants').select('*').eq('id', credential.participantId).eq('match_id', credential.matchId).eq('token_hash', tokenHash(credential.token)).maybeSingle();
  if (error || !data) throw new Error('Participação não encontrada. Entre novamente na partida.');
  return data;
}
async function participantResult(credential: QuizShowCredential) {
  const participant = await participantCredential(credential);
  const match = await getMatch(credential.matchId);
  return { credential, state: await buildState(match, participant) };
}

export async function createIndividual(input: QuizShowIndividualInput) {
  const questionIds = await chooseQuestions(input.category, input.difficulty, 8);
  const now = new Date().toISOString();
  const { data: match, error } = await supabaseAdmin.from('quiz_show_matches').insert({
    mode: 'individual', category: input.category, difficulty: input.difficulty,
    question_ids: questionIds, status: 'active', current_question_index: 0, question_started_at: now,
  }).select('*').single();
  if (error) throw new Error('Não foi possível criar a partida individual.');
  const token = newToken();
  const { data: participant, error: participantError } = await supabaseAdmin.from('quiz_show_participants').insert({
    match_id: match.id, nickname: input.nickname.trim(), nickname_key: normalizeQuizShowNickname(input.nickname), token_hash: tokenHash(token),
  }).select('*').single();
  if (participantError) {
    await supabaseAdmin.from('quiz_show_matches').delete().eq('id', match.id);
    throw new Error('Não foi possível registrar o apelido.');
  }
  return { credential: { matchId: match.id, participantId: participant.id, token }, state: await buildState(match, participant) };
}

export async function joinMultiplayer(input: { pin: string; nickname: string }) {
  const { data: match, error } = await supabaseAdmin.from('quiz_show_matches').select('*').eq('access_code', input.pin).eq('mode', 'multiplayer').eq('status', 'waiting').maybeSingle();
  if (error || !match) throw new Error('PIN não encontrado ou partida já iniciada.');
  const token = newToken();
  const { data: participant, error: participantError } = await supabaseAdmin.from('quiz_show_participants').insert({
    match_id: match.id, nickname: input.nickname.trim(), nickname_key: normalizeQuizShowNickname(input.nickname), token_hash: tokenHash(token),
  }).select('*').single();
  if (participantError) {
    if (participantError.code === '23505') throw new Error('Esse apelido já está sendo usado nesta sala. Escolha outro.');
    throw new Error('Não foi possível registrar o apelido.');
  }
  return { credential: { matchId: match.id, participantId: participant.id, token }, state: await buildState(match, participant) };
}

export async function getParticipantState(credential: QuizShowCredential) {
  return (await participantResult(credential)).state;
}

export async function submitAnswer(input: QuizShowCredential & { selectedIndex: number }) {
  await participantCredential(input);
  const { data, error } = await supabaseAdmin.rpc('quiz_show_submit_answer', {
    p_participant_id: input.participantId, p_token_hash: tokenHash(input.token), p_selected_index: input.selectedIndex,
  });
  if (error) throw new Error(error.message);
  const result = data as unknown as QuizShowAnswerResult;
  return { result, state: await getParticipantState(input) };
}

export async function advanceIndividual(credential: QuizShowCredential) {
  const participant = await participantCredential(credential);
  const match = await getMatch(credential.matchId);
  if (match.mode !== 'individual' || participant.match_id !== match.id) throw new Error('Esta partida não permite esse comando.');
  const { error } = await supabaseAdmin.rpc('quiz_show_advance_match', { p_match_id: match.id });
  if (error) throw new Error(error.message);
  return getParticipantState(credential);
}

export async function getLeaderboard(): Promise<QuizShowLeaderboardRow[]> {
  const { data, error } = await supabaseAdmin.from('quiz_show_participants')
    .select('id,nickname,score,correct_answers,best_streak,finished_at,quiz_show_matches!inner(mode)')
    .not('finished_at', 'is', null).order('score', { ascending: false }).order('correct_answers', { ascending: false }).order('finished_at', { ascending: true }).limit(10);
  if (error) return [];
  return (data ?? []).map(row => ({
    id: row.id, nickname: row.nickname, score: row.score, correct_answers: row.correct_answers,
    best_streak: row.best_streak, finished_at: row.finished_at!, mode: row.quiz_show_matches.mode as 'individual' | 'multiplayer',
  }));
}

async function audit(actorId: string, action: string, table: string, recordId: string) {
  await supabaseAdmin.from('audit_logs').insert({ actor_id: actorId, action, table_name: table, record_id: recordId });
}
export async function listQuestions(_userId: string) {
  const { data, error } = await supabaseAdmin.from('quiz_show_questions').select('*').order('category').order('created_at', { ascending: false }).limit(500);
  if (error) throw new Error('Não foi possível carregar as perguntas.');
  return data;
}
export async function saveQuestion(userId: string, input: QuizShowQuestionInput) {
  const values = {
    category: input.category, difficulty: input.difficulty, prompt: input.prompt, options: input.options,
    correct_index: input.correct_index, explanation: input.explanation, reference: input.reference,
    image_url: input.image_url || null, time_limit: input.time_limit, active: input.active, updated_at: new Date().toISOString(),
  };
  const result = input.id
    ? await supabaseAdmin.from('quiz_show_questions').update(values).eq('id', input.id).select('*').single()
    : await supabaseAdmin.from('quiz_show_questions').insert({ ...values, created_by: userId }).select('*').single();
  if (result.error) throw new Error('Não foi possível salvar a pergunta.');
  await audit(userId, input.id ? 'UPDATE' : 'INSERT', 'quiz_show_questions', result.data.id);
  return result.data;
}
export async function deleteQuestion(userId: string, id: string) {
  const { data: used, error: usedError } = await supabaseAdmin.from('quiz_show_matches').select('id').contains('question_ids', [id]).limit(1);
  if (usedError) throw new Error('Não foi possível verificar o histórico da pergunta.');
  if (used?.length) {
    const { error } = await supabaseAdmin.from('quiz_show_questions').update({ active: false, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) throw new Error('Não foi possível retirar a pergunta.');
    await audit(userId, 'UPDATE', 'quiz_show_questions', id);
    return { archived: true };
  }
  const { error } = await supabaseAdmin.from('quiz_show_questions').delete().eq('id', id);
  if (error) throw new Error('Não foi possível excluir a pergunta.');
  await audit(userId, 'DELETE', 'quiz_show_questions', id);
  return { archived: false };
}

export async function createMultiplayer(userId: string, input: QuizShowMatchInput) {
  const questionIds = await chooseQuestions(input.category, input.difficulty, input.questionCount);
  let match: Match | null = null;
  for (let attempt = 0; attempt < 6 && !match; attempt += 1) {
    const pin = String(randomInt(100000, 1000000));
    const { data, error } = await supabaseAdmin.from('quiz_show_matches').insert({
      mode: 'multiplayer', pin, access_code: input.pin, host_id: userId, category: input.category, difficulty: input.difficulty,
      question_ids: questionIds, status: 'waiting', current_question_index: 0,
    }).select('*').single();
    if (!error) match = data;
    else if (error.code === '23505' && error.message.includes('quiz_show_active_access_code_unique')) throw new Error('Esse PIN já está em uso em uma partida não encerrada. Escolha outro código.');
    else if (error.code !== '23505') throw new Error('Não foi possível criar a sala.');
  }
  if (!match) throw new Error('Não foi possível reservar um PIN. Tente novamente.');
  await audit(userId, 'INSERT', 'quiz_show_matches', match.id);
  return buildState(match, null);
}
async function ownedMatch(userId: string, matchId: string) {
  const match = await getMatch(matchId);
  if (match.mode !== 'multiplayer' || match.host_id !== userId) throw new Error('Partida não encontrada para esta liderança.');
  return match;
}
export async function getHostState(userId: string, matchId: string) {
  return buildState(await ownedMatch(userId, matchId), null);
}
export async function listMultiplayer(userId: string) {
  const { data, error } = await supabaseAdmin.from('quiz_show_matches').select('id,access_code,status,category,difficulty,created_at,question_ids').eq('host_id', userId).eq('mode', 'multiplayer').order('created_at', { ascending: false }).limit(30);
  if (error) throw new Error('Não foi possível carregar as partidas.');
  return (data ?? []).map(({ access_code, ...match }) => ({ ...match, pin: access_code }));
}
export async function mutateMultiplayer(userId: string, matchId: string, action: 'start' | 'advance' | 'finish') {
  await ownedMatch(userId, matchId);
  if (action === 'start') {
    const { data, error } = await supabaseAdmin.from('quiz_show_matches').update({ status: 'active', current_question_index: 0, question_started_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', matchId).eq('host_id', userId).eq('status', 'waiting').select('id').maybeSingle();
    if (error || !data) throw new Error('A partida não pôde ser iniciada.');
  } else if (action === 'advance') {
    const { error } = await supabaseAdmin.rpc('quiz_show_advance_match', { p_match_id: matchId });
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabaseAdmin.from('quiz_show_matches').update({ status: 'finished', finished_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', matchId).eq('host_id', userId).neq('status', 'finished');
    if (error) throw new Error('Não foi possível encerrar a partida.');
    await supabaseAdmin.from('quiz_show_participants').update({ finished_at: new Date().toISOString() }).eq('match_id', matchId).is('finished_at', null);
  }
  await audit(userId, action.toUpperCase(), 'quiz_show_matches', matchId);
  return getHostState(userId, matchId);
}
