import { describe, expect, it } from 'vitest';
import { originalVideoRatio } from '@/lib/video-dimensions';

describe('proporções do Pão Diário', () => {
  it('preserva 1080 × 1920 como 9:16', () => expect(originalVideoRatio(1080, 1920)).toBe(9 / 16));
  it('preserva os vídeos enviados de 576 × 1024', () => expect(originalVideoRatio(576, 1024)).toBe(9 / 16));
  it('mantém vídeos horizontais em sua proporção original', () => expect(originalVideoRatio(1920, 1080)).toBe(16 / 9));
  it('prioriza 9:16 enquanto as dimensões não estão disponíveis', () => expect(originalVideoRatio(0, 0)).toBe(9 / 16));
});