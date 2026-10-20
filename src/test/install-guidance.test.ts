import { describe, expect, it } from 'vitest';
import { installGuidance } from '@/lib/install-guidance';

describe('Orientação de instalação por dispositivo', () => {
  it('orienta o Safari do iPhone sem prometer instalação automática', () => {
    expect(installGuidance('iPhone Version/18.0 Mobile Safari/604.1', 'iPhone', 5)).toBe('No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.');
  });
  it('pede Safari no Chrome do iPhone', () => {
    expect(installGuidance('iPhone CriOS/130 Mobile Safari/604.1', 'iPhone', 5)).toMatch(/^Abra este site no Safari\./);
  });
  it('reconhece iPad com identificação de computador', () => {
    expect(installGuidance('Macintosh Version/18 Safari/605', 'MacIntel', 5)).toMatch(/^No Safari/);
  });
  it('oferece menu de instalação no Android', () => {
    expect(installGuidance('Android Chrome/130', 'Linux', 5)).toMatch(/^No menu do navegador/);
  });
  it('oferece alternativa no computador', () => {
    expect(installGuidance('Windows Firefox/130', 'Win32', 0)).toContain('continuar acessando pelo navegador');
  });
});