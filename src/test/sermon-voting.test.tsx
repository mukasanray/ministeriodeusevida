import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SermonVoting } from '@/components/weekly-participation';

const state = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], vote: vi.fn(), invalidate: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: state.rows, isPending: false, error: null }), useQueryClient: () => ({ invalidateQueries: state.invalidate }), useSuspenseQuery: () => ({ data: { settings: [] } }), queryOptions: (options: unknown) => options }));
vi.mock('@tanstack/react-start', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-start')>();
  return { ...actual, useServerFn: (fn: unknown) => fn };
});
vi.mock('@/lib/weekly-participation.functions', () => ({ getPublicPolls: vi.fn(), getMyPolls: vi.fn(), castSermonVote: state.vote }));
vi.mock('@/lib/ministry.queries', () => ({ publicMinistryOptions: {} }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getUser: async () => ({ data: { user: { id: 'member' } } }) } } }));
vi.mock('@tanstack/react-router', () => ({ Link: () => null }));
vi.mock('@/components/sermon-theme-editor', () => ({ SermonThemeEditor: () => null }));

afterEach(() => { cleanup(); vi.clearAllMocks(); state.rows = []; });
const poll = () => ({ id: 'poll-one', title: 'Tema da semana', options: ['Fé em tempos difíceis', 'Família nas mãos de Deus', 'O poder da oração'], status: 'open', opens_at: new Date(Date.now() - 60000).toISOString(), closes_at: new Date(Date.now() + 60000).toISOString(), results_mode: 'after_vote', vote: null });
const expandSection = () => {
  const toggle = screen.getByRole('button', { name: /Pregação da Semana/i });
  if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
};
const expandVoting = () => {
  expandSection();
  fireEvent.click(screen.getByRole('button', { name: 'Ver temas e votação' }));
};

describe('Seleção da votação existente', () => {
  it('expande e recolhe as opções e as informações da votação', async () => {
    state.rows = [poll()];
    await act(async () => { render(<SermonVoting />); });
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver temas e votação' })).toBeNull();

    expandSection();
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
    expandVoting();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByText(/Votação aberta/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Recolher votação' }));
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.queryByText(/Votação aberta/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Pregação da Semana/i }));
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver temas e votação' })).toBeNull();
  });

  it.each(['closed', 'scheduled'])('não registra votos em votação %s', async status => {
    state.rows = [{ ...poll(), status: status === 'closed' ? 'closed' : 'open', opens_at: status === 'scheduled' ? new Date(Date.now() + 30000).toISOString() : poll().opens_at }];
    await act(async () => { render(<SermonVoting />); });
    expandVoting();
    for (const radio of screen.getAllByRole('radio')) expect((radio as HTMLInputElement).disabled).toBe(true);
    expect(state.vote).not.toHaveBeenCalled();
  });

  it('prioriza a votação aberta agora em vez de uma abertura futura', async () => {
    state.rows = [{ ...poll(), id: 'future', opens_at: new Date(Date.now() + 30000).toISOString() }, poll()];
    render(<SermonVoting />);
    expandVoting();
    const radio = screen.getAllByRole('radio')[0] as HTMLInputElement;
    await waitFor(() => expect(radio.disabled).toBe(false));
    fireEvent.click(radio);
    state.vote.mockResolvedValue({ success: true });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar meu voto' }));
    await waitFor(() => expect(state.vote).toHaveBeenCalledWith({ data: { poll_id: 'poll-one', option_index: 0 } }));
  });

  it('mantém o voto confirmado bloqueado mesmo sem resultados atualizados', async () => {
    state.rows = [poll()];
    state.vote.mockResolvedValue({ success: true });
    render(<SermonVoting />);
    expandVoting();
    const radio = screen.getAllByRole('radio')[0] as HTMLInputElement;
    await waitFor(() => expect(radio.disabled).toBe(false));
    fireEvent.click(radio);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar meu voto' }));
    await waitFor(() => expect(radio.disabled).toBe(true));
    expect(radio.checked).toBe(true);
    expect(screen.queryByRole('button', { name: 'Confirmar meu voto' })).toBeNull();
    expect(state.vote).toHaveBeenCalledTimes(1);
  });

  it('bloqueia as três opções e não envia votos sem votação aberta', async () => {
    await act(async () => { render(<SermonVoting />); });
    expandVoting();
    for (const radio of screen.getAllByRole('radio')) expect((radio as HTMLInputElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Confirmar meu voto' })).toBeNull();
    expect(state.vote).not.toHaveBeenCalled();
  });

  it('permite somente um tema e impede envio duplo durante a confirmação', async () => {
    state.rows = [poll()];
    let finish: (() => void) | undefined;
    state.vote.mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
    render(<SermonVoting />);
    expandVoting();
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    await waitFor(() => expect(radios[0]?.disabled).toBe(false));
    const first = radios[0], second = radios[1];
    if (!first || !second) throw new Error('Opções ausentes');
    fireEvent.click(first.closest('label') ?? first);
    expect(first.checked).toBe(true);
    fireEvent.click(second.closest('label') ?? second);
    expect(first.checked).toBe(false);
    expect(second.checked).toBe(true);
    const confirm = screen.getByRole('button', { name: 'Confirmar meu voto' });
    fireEvent.click(confirm); fireEvent.click(confirm);
    expect(state.vote).toHaveBeenCalledTimes(1);
    expect(state.vote).toHaveBeenCalledWith({ data: { poll_id: 'poll-one', option_index: 1 } });
    await act(async () => { finish?.(); });
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['sermon-polls'] });
  });

  it('mostra apenas o voto salvo mesmo se uma seleção anterior ficou na tela', async () => {
    state.rows = [poll()];
    const view = render(<SermonVoting />);
    expandVoting();
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    await waitFor(() => expect(radios[0]?.disabled).toBe(false));
    const first = radios[0];
    if (!first) throw new Error('Opção ausente');
    fireEvent.click(first);
    state.rows = [{ ...poll(), vote: 2 }];
    view.rerender(<SermonVoting />);
    expect(radios.map(r => r.checked)).toEqual([false, false, true]);
    expect(radios.every(r => r.disabled)).toBe(true);
  });

  it('não transfere uma seleção para a votação da semana seguinte', async () => {
    state.rows = [poll()];
    const view = render(<SermonVoting />);
    expandVoting();
    const first = screen.getAllByRole('radio')[0] as HTMLInputElement | undefined;
    if (!first) throw new Error('Opção ausente');
    await waitFor(() => expect(first.disabled).toBe(false));
    fireEvent.click(first);
    state.rows = [{ ...poll(), id: 'poll-two' }];
    view.rerender(<SermonVoting />);
    expect((screen.getAllByRole('radio') as HTMLInputElement[]).some(r => r.checked)).toBe(false);
    expect((screen.getByRole('button', { name: 'Confirmar meu voto' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
