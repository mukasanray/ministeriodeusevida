import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { HomeHighlights } from '@/components/home-highlights';

vi.mock('@tanstack/react-query', () => ({ useSuspenseQuery: () => ({ data: { content: [] } }) }));
vi.mock('@/lib/ministry.queries', () => ({ publicMinistryOptions: {} }));
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
}));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it('starts on the Santa Ceia and food-collection art and advances every 3 seconds', () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  render(<HomeHighlights />);
  expect(screen.getByRole('group').getAttribute('aria-label')).toBe('1 de 11');
  const visible = screen.getByAltText(/Santa Ceia e Arrecadação de Alimentos/i);
  expect(visible.getAttribute('alt')).toMatch(/2 Coríntios 9:7/i);
  act(() => vi.advanceTimersByTime(2999));
  expect(screen.getByRole('group').getAttribute('aria-label')).toBe('1 de 11');
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole('group').getAttribute('aria-label')).toBe('2 de 11');
  const second = screen.getByAltText(/Calendário Bíblico/i);
  expect(second.getAttribute('alt')).toMatch(/5787/);
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByRole('group').getAttribute('aria-label')).toBe('3 de 11');
});