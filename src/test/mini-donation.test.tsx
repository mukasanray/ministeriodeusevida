import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MiniDonation } from '@/components/mini-donation';

const official = { verified: true, recipient: 'MINISTERIO DEUS E VIDA', pix: '12664732000165' };

afterEach(cleanup);

describe('Mini dízimos e ofertas', () => {
  it('mostra os dados oficiais e copia a chave PIX informada', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<MiniDonation payment={official} />);

    expect(screen.getByText('MINISTERIO DEUS E VIDA')).toBeTruthy();
    expect(screen.getByLabelText('Chave PIX').textContent).toBe('12664732000165');
    fireEvent.click(screen.getByRole('button', { name: 'Copiar chave PIX' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('12664732000165'));
    expect(screen.getByRole('button', { name: 'Chave PIX copiada' })).toBeTruthy();
  });

  it('não apresenta uma chave que ainda não foi validada', () => {
    const { container } = render(<MiniDonation payment={{ ...official, verified: false }} />);
    expect(container.firstChild).toBeNull();
  });
});
