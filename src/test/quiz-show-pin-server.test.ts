import { beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ results: [] as { data: unknown; error: unknown }[], inserts: [] as unknown[], filters: [] as unknown[], rpc: [] as unknown[] }));
vi.mock('@/integrations/supabase/client.server', () => ({
  supabaseAdmin: { rpc: async (name: string, args: unknown) => { mock.rpc.push([name, args]); return mock.results.shift(); }, from: () => {
    const query = {
      select: () => query, order: () => query, limit: () => query, is: () => query, range: () => query,
      eq: (key: string, value: unknown) => { mock.filters.push([key, value]); return query; },
      insert: (value: unknown) => { mock.inserts.push(value); return query; },
      single: async () => mock.results.shift(), maybeSingle: async () => mock.results.shift(),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(mock.results.shift()).then(resolve),
    };
    return query;
  } },
}));
import { createMultiplayer, joinMultiplayer } from '@/lib/quiz-show.server';

const room = { id: 'room', access_code: '  DEUS É VIDA@2026  ', pin: '123456', host_id: 'host', mode: 'multiplayer', status: 'waiting', category: 'todas', difficulty: 'todas', question_ids: ['question'], current_question_index: 0, question_started_at: null };
beforeEach(() => { mock.rpc.length = 0; mock.results.length = 0; mock.inserts.length = 0; mock.filters.length = 0; });

const identity = { guestKey: 'g'.repeat(40), userId: null, token: 't'.repeat(64) };
const participant = { id: '6f1d0b8e-1b7a-4a30-9f3c-1c5d2b9a0e11', match_id: 'room', nickname: 'Jogador', score: 1200, correct_answers: 2, streak: 0, best_streak: 2, finished_at: null, removed_at: null, left_at: null };
describe('Código da sala no servidor', () => {
  it('salva a rodada do anfitrião com o código exato', async () => {
    const db = { rpc: vi.fn(async () => ({ data: 'room', error: null })) };
    mock.results.push({ data: room, error: null }, { data: [], error: null });
    const state = await createMultiplayer('host', { pin: room.access_code, category: 'todas', difficulty: 'todas', questionCount: 1, questionIds: ['7f1d0b8e-1b7a-4a30-9f3c-1c5d2b9a0e11'], responseSeconds: 20, allowLateJoin: false }, db as never);
    expect(db.rpc).toHaveBeenCalledWith('quiz_show_save_round', expect.objectContaining({ p_config: expect.objectContaining({ pin: '  DEUS É VIDA@2026  ' }) }));
    expect(state.pin).toBe('  DEUS É VIDA@2026  ');
  });
  it('localiza a sala pelo código exato e reconecta a mesma participação', async () => {
    mock.results.push({ data: [room], error: null }, { data: participant.id, error: null }, { data: participant, error: null }, { data: room, error: null }, { data: [participant], error: null });
    const result = await joinMultiplayer({ pin: room.access_code, nickname: 'Jogador' }, identity);
    expect(mock.filters).toContainEqual(['access_code', '  DEUS É VIDA@2026  ']);
    expect(mock.rpc[0]).toEqual(['quiz_show_join', expect.objectContaining({ p_guest_key: identity.guestKey })]);
    expect(result.state.participantId).toBe(participant.id);
    expect(result.state.participants[0]?.score).toBe(1200);
  });
  it('diferencia PIN inexistente de partida em andamento', async () => {
    mock.results.push({ data: [], error: null });
    await expect(joinMultiplayer({ pin: 'JESUS', nickname: 'Jogador' }, identity)).rejects.toThrow('PIN não localizado');
    mock.results.push({ data: [{ ...room, status: 'active' }], error: null }, { data: null, error: { message: 'Partida em andamento sem novas entradas permitidas.' } });
    await expect(joinMultiplayer({ pin: 'JESUS', nickname: 'Jogador' }, identity)).rejects.toThrow('Partida em andamento');
  });
  it('não substitui silenciosamente um código já em uso', async () => {
    const db = { rpc: vi.fn(async () => ({ data: null, error: { code: '23505', message: 'dup' } })) };
    await expect(createMultiplayer('host', { pin: 'JESUS', category: 'todas', difficulty: 'todas', questionCount: 1, questionIds: ['7f1d0b8e-1b7a-4a30-9f3c-1c5d2b9a0e11'], responseSeconds: 20, allowLateJoin: false }, db as never)).rejects.toThrow('Esse PIN já está em uso');
  });
  it('bloqueia participante removido', async () => {
    mock.results.push({ data: { ...participant, removed_at: '2026-11-30T00:00:00Z' }, error: null });
    const { getParticipantState } = await import('@/lib/quiz-show.server');
    await expect(getParticipantState({ matchId: 'b1d0b8e1-1b7a-4a30-9f3c-1c5d2b9a0e11', participantId: participant.id, token: identity.token })).rejects.toThrow('removida');
  });
});
