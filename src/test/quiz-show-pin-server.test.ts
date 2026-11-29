import { beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ results: [] as { data: unknown; error: unknown }[], inserts: [] as unknown[], filters: [] as unknown[] }));
vi.mock('@/integrations/supabase/client.server', () => ({
  supabaseAdmin: { from: () => {
    const query = {
      select: () => query, order: () => query, limit: () => query,
      eq: (key: string, value: unknown) => { mock.filters.push([key, value]); return query; },
      insert: (value: unknown) => { mock.inserts.push(value); return query; },
      single: async () => mock.results.shift(), maybeSingle: async () => mock.results.shift(),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(mock.results.shift()).then(resolve),
    };
    return query;
  } },
}));
import { createMultiplayer, joinMultiplayer } from '@/lib/quiz-show.server';

const room = { id: 'room', access_code: '  DEUS É VIDA@2026  ', pin: '123456', mode: 'multiplayer', status: 'waiting', category: 'todas', difficulty: 'todas', question_ids: ['question'], current_question_index: 0, question_started_at: null };
beforeEach(() => { mock.results.length = 0; mock.inserts.length = 0; mock.filters.length = 0; });

describe('Código da sala no servidor', () => {
  it('armazena e devolve o código do anfitrião sem alterações', async () => {
    mock.results.push({ data: [{ id: 'question' }], error: null }, { data: room, error: null }, { data: null, error: null }, { data: [], error: null });
    const state = await createMultiplayer('host', { pin: room.access_code, category: 'todas', difficulty: 'todas', questionCount: 1 });
    expect(mock.inserts[0]).toMatchObject({ access_code: '  DEUS É VIDA@2026  ', host_id: 'host' });
    expect(state.pin).toBe('  DEUS É VIDA@2026  ');
  });
  it('entra usando comparação exata do mesmo código personalizado', async () => {
    const participant = { id: 'participant', match_id: 'room', nickname: 'Jogador', score: 0, correct_answers: 0, streak: 0, best_streak: 0, finished_at: null };
    mock.results.push({ data: room, error: null }, { data: participant, error: null }, { data: [participant], error: null });
    const result = await joinMultiplayer({ pin: room.access_code, nickname: 'Jogador' });
    expect(mock.filters).toContainEqual(['access_code', '  DEUS É VIDA@2026  ']);
    expect(result.state.pin).toBe(room.access_code);
    expect(result.state.participantId).toBe('participant');
  });
  it('informa claramente quando o código não corresponde a uma sala disponível', async () => {
    mock.results.push({ data: null, error: null });
    await expect(joinMultiplayer({ pin: 'JESUS', nickname: 'Jogador' })).rejects.toThrow('PIN não encontrado ou partida já iniciada.');
  });
  it('não substitui silenciosamente um código personalizado já em uso', async () => {
    mock.results.push({ data: [{ id: 'question' }], error: null }, { data: null, error: { code: '23505', message: 'quiz_show_active_access_code_unique' } });
    await expect(createMultiplayer('host', { pin: 'JESUS', category: 'todas', difficulty: 'todas', questionCount: 1 })).rejects.toThrow('Esse PIN já está em uso');
    expect(mock.inserts).toHaveLength(1);
  });
});