import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InstallApp } from '@/components/install-app';

const state = vi.hoisted(() => ({ getUser: vi.fn(), navigate: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getUser: state.getUser } } }));
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => state.navigate, useRouterState: () => '/' }));
vi.mock('@/components/live-notifications', () => ({ LiveNotificationConsent: () => null }));

beforeEach(() => { state.getUser.mockResolvedValue({ data: { user: { id: 'member' } } }); sessionStorage.clear(); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });
async function ready() {
  render(<InstallApp />);
  const button = screen.getByRole('button', { name: 'Baixar aplicativo' });
  await waitFor(() => expect(button).not.toBeDisabled());
  return button;
}
function offer(prompt: () => Promise<void>, userChoice: Promise<{ outcome: string }>) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt, userChoice });
  act(() => { window.dispatchEvent(event); });
}
describe('Instalação do aplicativo existente', () => {
  it('usa o convite nativo capturado antes de a página ficar interativa', async () => {
    const prompt = vi.fn().mockResolvedValue(undefined);
    (window as unknown as { __dvInstallPrompt: unknown }).__dvInstallPrompt = { prompt, userChoice: Promise.resolve({ outcome: 'dismissed' }) };
    const button = await ready();
    fireEvent.click(button);
    expect(prompt).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Instalação cancelada'));
    expect((window as unknown as { __dvInstallPrompt: unknown }).__dvInstallPrompt).toBeNull();
  });
  it('chama o prompt no clique sem aguardar uma nova consulta de entrada e bloqueia repetições', async () => {
    const button = await ready();
    const prompt = vi.fn().mockResolvedValue(undefined);
    let finish: ((value: { outcome: string }) => void) | undefined;
    offer(prompt, new Promise(resolve => { finish = resolve; }));
    fireEvent.click(button); fireEvent.click(button);
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(state.getUser).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    await act(async () => { finish?.({ outcome: 'accepted' }); });
    expect(screen.queryByRole('heading', { name: 'Aplicativo instalado' })).toBeNull();
    act(() => { window.dispatchEvent(new Event('appinstalled')); });
    expect(screen.getByRole('heading', { name: 'Aplicativo instalado' })).toBeInTheDocument();
  });
  it('exige entrada antes de instalar', async () => {
    state.getUser.mockResolvedValue({ data: { user: null } });
    const button = await ready();
    const prompt = vi.fn().mockResolvedValue(undefined);
    offer(prompt, Promise.resolve({ outcome: 'accepted' }));
    fireEvent.click(button);
    await waitFor(() => expect(state.navigate).toHaveBeenCalledWith({ to: '/auth', search: { redirect: '/membro' } }));
    expect(prompt).not.toHaveBeenCalled();
  });
  it('não confirma instalação quando o navegador rejeita o prompt', async () => {
    const button = await ready();
    offer(vi.fn().mockRejectedValue(new Error('NotAllowedError')), Promise.resolve({ outcome: 'dismissed' }));
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Não foi possível iniciar'));
    expect(button).not.toBeDisabled();
    expect(screen.queryByRole('heading', { name: 'Aplicativo instalado' })).toBeNull();
  });
  it('não anuncia sucesso quando o participante cancela', async () => {
    const button = await ready();
    offer(vi.fn().mockResolvedValue(undefined), Promise.resolve({ outcome: 'dismissed' }));
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Instalação cancelada'));
    expect(screen.queryByRole('heading', { name: 'Aplicativo instalado' })).toBeNull();
  });
});