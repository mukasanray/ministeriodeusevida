import { describe, it, expect } from 'vitest';
import { dailyVerses, verseForDate } from '@/lib/daily-verse';
describe('versículo do dia', () => {
  it('mantém o mesmo versículo durante o dia em São Paulo', () => {
    expect(verseForDate(new Date('2026-10-20T03:30:00Z'))).toEqual(verseForDate(new Date('2026-10-21T02:30:00Z')));
  });
  it('muda no dia seguinte', () => {
    expect(verseForDate(new Date('2026-10-20T12:00:00Z')).ref).not.toBe(verseForDate(new Date('2026-10-21T12:00:00Z')).ref);
  });
  it('muda à meia-noite de São Paulo, não à meia-noite UTC', () => {
    expect(verseForDate(new Date('2026-11-16T02:59:59Z'))).toEqual(verseForDate(new Date('2026-11-15T12:00:00Z')));
    expect(verseForDate(new Date('2026-11-16T03:00:00Z')).ref).not.toBe(verseForDate(new Date('2026-11-16T02:59:59Z')).ref);
  });
  it('não repete nenhum dos sete dias recentes, incluindo viradas de semana e ano', () => {
    const recent: string[] = [];
    for (let day = 0; day < 800; day++) {
      const ref = verseForDate(new Date(Date.UTC(2026, 0, 1 + day, 12))).ref;
      expect(recent).not.toContain(ref);
      recent.push(ref);
      if (recent.length > 7) recent.shift();
    }
  });
  it('usa todas as quatorze passagens em cada ciclo sem omissões', () => {
    const refs = Array.from({length: 14}, (_, day) => verseForDate(new Date((2940 + day) * 86400000 + 43200000)).ref);
    expect(new Set(refs).size).toBe(14);
    expect(new Set(refs)).toEqual(new Set(dailyVerses.map(v => v.ref)));
  });
  it('prioriza NTLH e mantém Filipenses 4:13 fiel à tradução conferida', () => {
    expect(dailyVerses.every(v => v.translation === 'NTLH — Nova Tradução na Linguagem de Hoje')).toBe(true);
    expect(dailyVerses.find(v => v.ref === 'Filipenses 4:13')?.body).toBe('Com a força que Cristo me dá, posso enfrentar qualquer situação.');
  });
  it('rejeita datas inválidas', () => {
    expect(() => verseForDate(new Date('inválida'))).toThrow('Data inválida.');
  });
});
