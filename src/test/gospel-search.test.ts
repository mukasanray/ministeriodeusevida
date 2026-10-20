import { describe, expect, it } from 'vitest';
import { gospelApiFailure, gospelCategories, gospelQuery, gospelSearchUrl } from '@/lib/gospel-search';

describe('Pesquisa de louvores gospel', () => {
  it('identifica chave inválida pelo diagnóstico estruturado do Google', () => {
    expect(gospelApiFailure(400, {error:{details:[{reason:'API_KEY_INVALID'}]}}).code).toBe('invalid_key');
  });
  it('distingue serviço desativado de cota esgotada', () => {
    expect(gospelApiFailure(403, {error:{details:[{reason:'SERVICE_DISABLED'}]}}).code).toBe('service_disabled');
    expect(gospelApiFailure(403, {error:{errors:[{reason:'quotaExceeded'}]}}).code).toBe('quota_exceeded');
  });
  it('não encaminha dados arbitrários do erro do provedor', () => {
    const result = gospelApiFailure(400, {error:{message:'private-provider-payload',details:[{reason:'unknown-private-detail'}]}});
    expect(result.code).toBe('unavailable');
    expect(JSON.stringify(result)).not.toContain('private-provider');
    expect(JSON.stringify(result)).not.toContain('unknown-private');
    expect(gospelApiFailure(500, null).code).toBe('unavailable');
  });
  it.each([
    ['Adoração', 'louvores gospel adoração'],
    ['Gratidão', 'louvores gospel gratidão agradecimento a Deus'],
    ['Oração', 'louvores gospel oração'],
    ['Fé', 'louvores gospel fé em Deus'],
    ['Lançamentos gospel', 'lançamentos músicas gospel louvores'],
    ['Worship', 'christian worship gospel music'],
    ['Novidades gospel', 'novidades músicas gospel louvores'],
    ['Mais pedidos', 'louvores gospel mais pedidos'],
  ])('direciona %s ao tema cristão correspondente', (category, expected) => {
    expect(gospelCategories).toContain(category);
    expect(gospelQuery(category)).toBe(expected);
  });
  it('mantém a busca digitada no contexto de louvores gospel', () => {
    expect(gospelQuery('  esperança  ')).toBe('louvores gospel esperança');
  });
  it('solicita somente vídeos de música com incorporação permitida', () => {
    const params = gospelSearchUrl('Fé', 'test-key').searchParams;
    expect(params.get('type')).toBe('video');
    expect(params.get('videoCategoryId')).toBe('10');
    expect(params.get('videoEmbeddable')).toBe('true');
    expect(params.get('videoSyndicated')).toBe('true');
    expect(params.get('safeSearch')).toBe('strict');
  });
  it.each(['Lançamentos gospel', 'Novidades gospel'])('ordena %s pelos vídeos recentes', (category) => {
    expect(gospelSearchUrl(category, 'test-key').searchParams.get('order')).toBe('date');
  });
  it('combina o termo digitado com a categoria selecionada', () => {
    expect(gospelSearchUrl('esperança', 'test-key', 'Oração').searchParams.get('q')).toBe('louvores gospel oração esperança');
  });
  it('preserva a ordenação da categoria ao pesquisar um título', () => {
    expect(gospelSearchUrl('esperança', 'test-key', 'Lançamentos gospel').searchParams.get('order')).toBe('date');
  });
});