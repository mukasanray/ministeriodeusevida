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
