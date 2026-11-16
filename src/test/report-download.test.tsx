import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ReportDownload } from '@/components/report-download';
const state = vi.hoisted(() => ({ deliver: vi.fn() }));
vi.mock('@/lib/file-download', () => ({ deliverFile: state.deliver }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
it('bloqueia cliques repetidos até a resposta do dispositivo', async () => {
  let finish: ((value: string) => void) | undefined;
  state.deliver.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  render(<ReportDownload csv="nome\nMaria" />);
  const button = screen.getByRole('button', { name: 'Baixar CSV' });
  fireEvent.click(button); fireEvent.click(button);
  expect(state.deliver).toHaveBeenCalledTimes(1); expect(button).toBeDisabled();
  expect(screen.queryByRole('status')).toBeNull();
  await act(async () => { finish?.('requested'); });
  expect(button).not.toBeDisabled();
});
it('permite tentar novamente quando a entrega falha', async () => {
  state.deliver.mockRejectedValue(new Error('Falha'));
  render(<ReportDownload csv="nome\nMaria" />);
  const button = screen.getByRole('button', { name: 'Baixar CSV' });
  await act(async () => { fireEvent.click(button); });
  expect(button).not.toBeDisabled();
  expect(state.deliver).toHaveBeenCalledTimes(1);
});