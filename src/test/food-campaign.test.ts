import { expect, it } from 'vitest';
import { secondSundayOfMonth } from '@/lib/departments';

it('programa a Campanha do Alimento no segundo domingo do mês', () => {
  expect(secondSundayOfMonth(2026, 9)).toBe(11);
  expect(secondSundayOfMonth(2026, 10)).toBe(8);
  expect(secondSundayOfMonth(2026, 1)).toBe(8);
});