import { describe, expect, it } from 'vitest';
import { requestSchema } from './validation';

const base = { kind: 'oracao' as const, name: 'Maria Silva', contact: '', category: '', anonymous: false, consent: true as const, website: '' };

describe('requestSchema — pedido de oração', () => {
  it('aceita pedido apenas com situações marcadas, sem texto', () => {
    const r = requestSchema.safeParse({ ...base, message: '', situations: ['Desemprego', 'Dívidas'] });
    expect(r.success).toBe(true);
  });

  it('aceita pedido apenas com texto livre, sem situações', () => {
    const r = requestSchema.safeParse({ ...base, message: 'Orem pela minha família, por favor.', situations: [] });
    expect(r.success).toBe(true);
  });

  it('rejeita pedido sem situações e sem texto', () => {
    const r = requestSchema.safeParse({ ...base, message: '', situations: [] });
    expect(r.success).toBe(false);
  });

  it('exige descrição quando "Outro" está marcado', () => {
    const r = requestSchema.safeParse({ ...base, message: '', situations: ['Outro'], other_situation: '' });
    expect(r.success).toBe(false);
    const ok = requestSchema.safeParse({ ...base, message: '', situations: ['Outro'], other_situation: 'Situação específica' });
    expect(ok.success).toBe(true);
  });

  it('guarda compartilhamento, destinatários e tipos de pedido', () => {
    const r = requestSchema.safeParse({ ...base, message: '', situations: ['Insônia'], share_with: 'equipe', request_for: ['Família'], request_types: ['Cura', 'Libertação'], prayer_names: 'João e Ana' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.share_with).toBe('equipe');
      expect(r.data.request_for).toEqual(['Família']);
      expect(r.data.request_types).toEqual(['Cura', 'Libertação']);
    }
  });

  it('mantém exigência de texto para outros tipos de solicitação', () => {
    const r = requestSchema.safeParse({ ...base, kind: 'contato', contact: '11999999999', message: 'curta', situations: [] });
    expect(r.success).toBe(false);
  });
});
