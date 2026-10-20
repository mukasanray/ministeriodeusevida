import { describe, expect, it } from 'vitest';
import { contributionState } from '@/lib/contribution';

describe('Área de contribuição', () => {
  const oficial = { verified: true, pix: 'contato@ministerio', recipient: 'Ministério Deus é Vida' };
  it('reserva o espaço quando nada foi configurado', () => expect(contributionState().qr).toBe('reservado'));
  it('não apresenta QR Code antes de o código oficial ser enviado', () => expect(contributionState(oficial).qr).toBe('reservado'));
  it('não apresenta QR Code que não venha de endereço https', () => expect(contributionState({ ...oficial, qr_url: 'http://terceiros/qr.png' }).qr).toBe('reservado'));
  it('não apresenta QR Code de endereço estranho', () => expect(contributionState({ ...oficial, qr_url: 'data:image/png;base64,xxx' }).qr).toBe('reservado'));
  it('apresenta o QR Code oficial hospedado no CDN do projeto', () => expect(contributionState({ ...oficial, qr_url: '/__l5e/assets-v1/id/official-pix-qr.png' }).qr).toBe('oficial'));
  it('não apresenta QR Code sem validação da liderança', () => expect(contributionState({ ...oficial, verified: false, qr_url: 'https://oficial/qr.png' }).qr).toBe('reservado'));
  it('apresenta o QR Code oficial quando publicado e validado', () => expect(contributionState({ ...oficial, qr_url: 'https://oficial/qr.png' }).qr).toBe('oficial'));
  it('mostra a chave PIX somente quando validada', () => {
    expect(contributionState({ ...oficial, verified: false }).pix).toBe(false);
    expect(contributionState(oficial).pix).toBe(true);
  });
});
