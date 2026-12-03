import { createHash, randomBytes, randomInt } from 'node:crypto';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import {
  normalizeQuizShowNickname,
  aggregateQuizShowLeaderboard,
  type QuizShowLeaderboardSource,
  type QuizShowAction,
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
    const a=result[index], b=result[other];
    if(a!==undefined && b!==undefined){result[index]=b;result[other]=a;}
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
  const participantRows: Participant[]=[];
  for(let offset=0;;offset+=500){
    const r=await supabaseAdmin.from('quiz_show_participants').select('*').eq('match_id',match.id).is('removed_at',null).is('left_at',null).order('score',{ascending:false}).order('joined_at').order('id').range(offset,offset+499);
    if(r.error)throw new Error('Não foi possível carregar os participantes.');
    participantRows.push(...r.data);if(r.data.length<500)break;
  }
  const currentId=match.question_ids[match.current_question_index];
  const snapshots=Array.isArray(match.question_snapshots)?match.question_snapshots as unknown as Question[]:null;
  const frozen=snapshots?.[match.current_question_index];
  const showQuestion=match.status!=='waiting' && match.status!=='draft';
  const [answerResult, questionResult] = await Promise.all([
    participant && showQuestion && currentId
      ? supabaseAdmin.from('quiz_show_answers').select('selected_index,points').eq('participant_id', participant.id).eq('question_id', currentId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    showQuestion && frozen ? Promise.resolve({data:frozen,error:null}) : showQuestion && currentId
      ? supabaseAdmin.from('quiz_show_questions').select('*').eq('id',currentId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (answerResult.error || questionResult.error) throw new Error('Não foi possível carregar a pergunta.');
  const question = questionResult.data as Question | null;
  const timeLimit=match.response_seconds??question?.time_limit??20;
  const clock=match.status==='paused'&&match.paused_at?Date.parse(match.paused_at):Date.now();
  const answered = Boolean(answerResult.data);
  const expired = Boolean(question && match.question_started_at && clock >= new Date(match.question_started_at).getTime() + timeLimit * 1000);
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
    pausedAt:match.paused_at, responseSeconds:match.response_seconds, allowLateJoin:match.allow_late_join,
    ...(participant?{}:{questionIds:match.question_ids,roundQuestions:(snapshots??[]).map(q=>({id:q.id,prompt:q.prompt,category:q.category}))}),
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
      time_limit: timeLimit,
      correct_index: reveal ? question.correct_index : null,
      explanation: reveal ? question.explanation : null,
      reference: reveal ? question.reference : null,
    } : null,
  };
}
async function participantCredential(credential: QuizShowCredential) {
  const { data, error } = await supabaseAdmin.from('quiz_show_participants').select('*').eq('id', credential.participantId).eq('match_id', credential.matchId).eq('token_hash', tokenHash(credential.token)).maybeSingle();
  if (error || !data) throw new Error('Participação não encontrada. Entre novamente na partida.');
  if(data.removed_at)throw new Error('Participação removida pela liderança nesta partida.');
  if(data.left_at)throw new Error('Participação encerrada. Entre novamente na partida.');
  return data;
}
async function participantResult(credential: QuizShowCredential) {
  const participant = await participantCredential(credential);
  const match = await getMatch(credential.matchId);
  return { credential, state: await buildState(match, participant) };
}

export async function createIndividual(input: QuizShowIndividualInput, identity: { guestKey: string; userId: string | null } = { guestKey: '', userId: null }) {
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
    user_id: identity.userId, guest_key: identity.userId ? null : identity.guestKey || null,
  }).select('*').single();
  if (participantError) {
    await supabaseAdmin.from('quiz_show_matches').delete().eq('id', match.id);
    throw new Error('Não foi possível registrar o apelido.');
  }
  return { credential: { matchId: match.id, participantId: participant.id, token }, state: await buildState(match, participant) };
}

export async function verifiedAccount(authorization: string | null) {
  if(!authorization?.startsWith('Bearer '))return null;
  const {data,error}=await supabaseAdmin.auth.getUser(authorization.slice(7));
  return !error?data.user?.id??null:null;
}
export async function joinMultiplayer(input: { pin: string; nickname: string }, identity: {guestKey:string;userId:string|null;token:string}) {
  const {data:matches,error}=await supabaseAdmin.from('quiz_show_matches').select('*').eq('access_code',input.pin).eq('mode','multiplayer').order('created_at',{ascending:false}).limit(30);
  if(error)throw new Error('Sala temporariamente indisponível. Tente novamente.');
  const match=matches?.find(m=>m.status!=='finished')??matches?.[0];
  if(!match)throw new Error('PIN não localizado. Confira o código da partida.');
  const {data:participantId,error:joinError}=await supabaseAdmin.rpc('quiz_show_join',{
    p_match_id:match.id,p_nickname:input.nickname.trim(),p_nickname_key:normalizeQuizShowNickname(input.nickname),
    p_token_hash:tokenHash(identity.token),p_guest_key:identity.guestKey,p_user_id:identity.userId as string,
  });
  if(joinError){if(joinError.code==='23505')throw new Error('Esse apelido já está sendo usado nesta sala. Escolha outro.');throw new Error(joinError.message);}
  if(!participantId)throw new Error('Sala temporariamente indisponível. Tente novamente.');
  return participantResult({matchId:match.id,participantId,token:identity.token});
}
export async function leaveParticipant(credential:QuizShowCredential){
  const r=await supabaseAdmin.rpc('quiz_show_leave',{p_participant_id:credential.participantId,p_token_hash:tokenHash(credential.token)});
  if(r.error)throw new Error('Não foi possível sair da partida.');return {left:true};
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
  // Read every finished participation (bounded pages) so totals are consolidated per identity, not per row.
  const rows: QuizShowLeaderboardSource[] = [];
  for (let from = 0; from < 10000; from += 1000) {
    const { data, error } = await supabaseAdmin.from('quiz_show_participants')
      .select('id,nickname,score,correct_answers,best_streak,finished_at,user_id,guest_key,quiz_show_matches!inner(mode)')
      .is('removed_at', null).is('left_at', null).not('finished_at', 'is', null).order('id').range(from, from + 999);
    if (error) return [];
    for (const row of data ?? []) rows.push({ id: row.id, nickname: row.nickname, score: row.score, correct_answers: row.correct_answers, best_streak: row.best_streak, finished_at: row.finished_at, user_id: row.user_id, guest_key: row.guest_key, mode: row.quiz_show_matches.mode as 'individual' | 'multiplayer' });
    if ((data ?? []).length < 1000) break;
  }
  return aggregateQuizShowLeaderboard(rows);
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

export async function createMultiplayer(userId: string, input: QuizShowMatchInput, db:SupabaseClient<Database>) {
  const questionIds=input.questionIds.length?input.questionIds:await chooseQuestions(input.category,input.difficulty,input.questionCount);
  const {data,error}=await db.rpc('quiz_show_save_round',{p_id:(input.id??null) as string,p_config:{...input,questionIds}});
  if(error){if(error.code==='23505')throw new Error('Esse PIN já está em uso em uma partida não encerrada. Escolha outro código.');throw new Error(error.message);}
  if(!data)throw new Error('Não foi possível salvar a rodada.');
  return getHostState(userId,data);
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
export async function mutateMultiplayer(userId:string,matchId:string,action:QuizShowAction,db:SupabaseClient<Database>,participantId:string|null=null){
  const {error}=await db.rpc('quiz_show_control',{p_match_id:matchId,p_action:action,p_participant_id:participantId as string});
  if(error)throw new Error(error.message);
  return getHostState(userId,matchId);
}
