export const gospelCategories = [
  'Adoração', 'Gratidão', 'Oração', 'Fé', 'Lançamentos gospel',
  'Worship', 'Novidades gospel', 'Mais pedidos',
] as const;

const themes: Record<string, string> = {
  'Adoração': 'louvores gospel adoração',
  'Gratidão': 'louvores gospel gratidão agradecimento a Deus',
  'Oração': 'louvores gospel oração',
  'Fé': 'louvores gospel fé em Deus',
  'Lançamentos gospel': 'lançamentos músicas gospel louvores',
  'Worship': 'christian worship gospel music',
  'Novidades gospel': 'novidades músicas gospel louvores',
  'Mais pedidos': 'louvores gospel mais pedidos',
};

export function gospelQuery(query: string, category?: string) {
  const trimmed = query.trim();
  if (category && themes[category] && trimmed !== category) return `${themes[category]} ${trimmed}`;
  return themes[trimmed] ?? `louvores gospel ${trimmed}`;
}

export function gospelSearchUrl(query: string, key: string, category?: string) {
  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  const parameters = {
    part: 'snippet', type: 'video', videoCategoryId: '10',
    videoEmbeddable: 'true', videoSyndicated: 'true', safeSearch: 'strict',
    maxResults: '9', relevanceLanguage: (category || query) === 'Worship' ? 'en' : 'pt',
    order: ['Lançamentos gospel', 'Novidades gospel'].includes(category || query) ? 'date' : 'relevance',
    q: gospelQuery(query, category), key,
  };
  for (const [name, value] of Object.entries(parameters)) url.searchParams.set(name, value);
  return url;
}

// Only allowlisted diagnostics leave the server; never forward Google's raw payload.
export function gospelApiFailure(status: number, payload: unknown) {
  const body = payload as { error?: { details?: { reason?: string }[]; errors?: { reason?: string }[] } } | null;
  const reasons = [...(body?.error?.details ?? []), ...(body?.error?.errors ?? [])].map(item => item.reason);
  if (reasons.includes('API_KEY_INVALID') || reasons.includes('keyInvalid')) return {
    code: 'invalid_key', message: 'Pesquisa indisponível: o Google recusou a chave do YouTube como inválida. A administração precisa substituir a chave salva por uma chave de API válida da YouTube Data API v3.',
  };
  if (reasons.includes('SERVICE_DISABLED') || reasons.includes('accessNotConfigured')) return {
    code: 'service_disabled', message: 'Pesquisa indisponível: a administração precisa ativar a YouTube Data API v3 no projeto Google Cloud da chave salva.',
  };
  if (reasons.includes('quotaExceeded') || reasons.includes('dailyLimitExceeded')) return {
    code: 'quota_exceeded', message: 'A cota de pesquisas do YouTube foi atingida. Tente novamente quando a cota for renovada.',
  };
  return { code: 'unavailable', message: status === 403
    ? 'O YouTube recusou a pesquisa. A administração precisa conferir as restrições da chave e a ativação da YouTube Data API v3.'
    : 'A pesquisa está indisponível. Tente novamente.' };
}
