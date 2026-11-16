import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DailyVerse } from '@/components/daily-verse';
import { verseForDate } from '@/lib/daily-verse';

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe('atualização diária com a página aberta', () => {
  it('substitui a passagem quando começa um novo dia em São Paulo', () => {
    vi.useFakeTimers();
    const start = new Date('2026-11-16T02:59:59Z');
    vi.setSystemTime(start);
    const view = render(<DailyVerse />);
    expect(view.container.textContent).toContain(verseForDate(start).ref);
    act(() => { vi.advanceTimersByTime(1100); });
    expect(view.container.textContent).toContain(verseForDate(new Date('2026-11-16T03:00:00Z')).ref);
    expect(view.container.textContent).not.toContain(verseForDate(start).ref);
  });
  it('recalcula ao voltar à página depois de o dispositivo suspender', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-15T12:00:00Z'));
    const view = render(<DailyVerse />);
    const next = new Date('2026-11-16T12:00:00Z');
    vi.setSystemTime(next);
    act(() => { window.dispatchEvent(new Event('focus')); });
    expect(view.container.textContent).toContain(verseForDate(next).ref);
  });
});