import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';

const send = vi.fn();
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => send }));
vi.mock('@/lib/ministry.functions', () => ({ submitMinistryRequest: {} }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children: ReactNode }) => <a>{children}</a> }));

import { RequestForm } from '@/components/request-form';

beforeEach(() => { send.mockReset(); });
afterEach(cleanup);

function fill() {
  fireEvent.change(screen.getByLabelText('Seu nome completo'), { target: { value: 'Maria Souza' } });
  fireEvent.change(screen.getByLabelText(/Deseja contar um pouco mais/), { target: { value: 'Peço oração pela minha família.' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /Autorizo/ }));
}

it('keeps typed fields when the save fails', async () => {
  send.mockRejectedValue(new Error('Sem conexão.'));
  render(<RequestForm />);
  fill();
  fireEvent.submit(screen.getByRole('button', { name: /Enviar pedido/ }).closest('form')!);
  await screen.findByRole('alert');
  expect((screen.getByLabelText('Seu nome completo') as HTMLInputElement).value).toBe('Maria Souza');
});

it('shows "Dados salvos com sucesso!" and an empty form only after a confirmed save', async () => {
  send.mockResolvedValue({ ok: true });
  render(<RequestForm />);
  fill();
  fireEvent.submit(screen.getByRole('button', { name: /Enviar pedido/ }).closest('form')!);
  await screen.findByText('Dados salvos com sucesso!');
  fireEvent.click(screen.getByRole('button', { name: 'Enviar outro pedido' }));
  expect((screen.getByLabelText('Seu nome completo') as HTMLInputElement).value).toBe('');
});

it('sends only once on repeated clicks', async () => {
  let resolve: (v: unknown) => void = () => {};
  send.mockImplementation(() => new Promise(r => { resolve = r; }));
  render(<RequestForm />);
  fill();
  const form = screen.getByRole('button', { name: /Enviar pedido/ }).closest('form')!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  fireEvent.submit(form);
  resolve({ ok: true });
  await waitFor(() => expect(screen.getByText('Dados salvos com sucesso!')).toBeTruthy());
  expect(send).toHaveBeenCalledTimes(1);
});
