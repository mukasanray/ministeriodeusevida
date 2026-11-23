import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SermonThemeEditor } from '@/components/sermon-theme-editor';

const admin = vi.hoisted(() => ({ data: { isPastor: false, themes: [] as { id: string; theme: string; active: boolean; display_order: number }[] } }));
const api = vi.hoisted(() => ({ save: vi.fn(), replace: vi.fn() }));

vi.mock('@tanstack/react-query', () => ({
  useQuery: () => ({ data: admin.data }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock('@tanstack/react-start', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-start')>();
  return { ...actual, useServerFn: (fn: unknown) => fn };
});
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: { getUser: async () => ({ data: { user: { id: 'member' } } }) } },
}));
vi.mock('@/lib/weekly-participation.functions', () => ({
  getSermonThemeAdmin: vi.fn(),
  saveSermonTheme: api.save,
  deleteSermonTheme: vi.fn(),
  replaceSermonPollOption: api.replace,
  updateSermonPollPeriod: vi.fn(),
}));

afterEach(() => {
  cleanup();
  admin.data = { isPastor: false, themes: [] };
  vi.clearAllMocks();
});

describe('Permissão do editor de temas', () => {
  it('não mostra a edição para quem não tem autorização pastoral', async () => {
    await act(async () => { render(<SermonThemeEditor open={false} />); });
    expect(screen.queryByRole('button', { name: 'Editar temas' })).toBeNull();
  });

  it('mantém a edição disponível para a liderança pastoral autorizada', async () => {
    admin.data = {
      isPastor: true,
      themes: [
        { id: 'one', theme: 'Fé em tempos difíceis', active: true, display_order: 0 },
        { id: 'two', theme: 'Família nas mãos de Deus', active: true, display_order: 1 },
        { id: 'three', theme: 'O poder da oração', active: true, display_order: 2 },
      ],
    };
    await act(async () => { render(<SermonThemeEditor open={false} />); });
    fireEvent.click(screen.getByRole('button', { name: 'Editar temas' }));

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Editar Fé em tempos difíceis' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Excluir Fé em tempos difíceis' })).toBeTruthy();
  });

  it('reorganiza a lista pastoral sem substituir temas nem alterar votos da votação', async () => {
    admin.data = {
      isPastor: true,
      themes: [
        { id: 'one', theme: 'Fé em tempos difíceis', active: true, display_order: 0 },
        { id: 'two', theme: 'Família nas mãos de Deus', active: true, display_order: 1 },
        { id: 'three', theme: 'O poder da oração', active: true, display_order: 2 },
      ],
    };
    await act(async () => { render(<SermonThemeEditor open={false} />); });
    fireEvent.click(screen.getByRole('button', { name: 'Editar temas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mover Fé em tempos difíceis para baixo' }));

    await waitFor(() => expect(api.save).toHaveBeenCalledTimes(3));
    expect(api.save).toHaveBeenNthCalledWith(1, { data: { id: 'two', theme: 'Família nas mãos de Deus', active: true, display_order: 0 } });
    expect(api.save).toHaveBeenNthCalledWith(2, { data: { id: 'one', theme: 'Fé em tempos difíceis', active: true, display_order: 1 } });
    expect(api.replace).not.toHaveBeenCalled();
  });
});
