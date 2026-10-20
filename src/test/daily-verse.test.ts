import { describe, it, expect } from 'vitest';
import { verseForDate } from '@/lib/daily-verse';
describe('versículo do dia', () => {
  it('mantém o mesmo versículo durante o dia em São Paulo', () => {
    expect(verseForDate(new Date('2026-10-20T03:30:00Z'))).toEqual(verseForDate(new Date('2026-10-21T02:30:00Z')));
  });
  it('muda no dia seguinte', () => {
    expect(verseForDate(new Date('2026-10-20T12:00:00Z')).ref).not.toBe(verseForDate(new Date('2026-10-21T12:00:00Z')).ref);
  });
});
