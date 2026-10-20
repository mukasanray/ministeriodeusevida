export const departments = [
  { slug: 'louvor', area: 'Louvor', name: 'Ministério Vivendo em Adoração', description: 'Música e louvor para conduzir a comunidade em adoração, com instrumentos, vozes e serviço nos cultos.' },
  { slug: 'danca', area: 'Dança', name: 'Anjos que Dançam', description: 'Expressão de fé por meio da dança, com preparação e serviço nas celebrações da igreja.' },
  { slug: 'obreiros', area: 'Obreiros', name: 'Obreiros', description: 'Apoio à organização dos cultos, acolhimento das pessoas e cuidado com as atividades da comunidade.' },
  { slug: 'jovens', area: 'Jovens', name: 'SALT', description: 'Comunhão, estudo da Palavra e serviço entre jovens, fortalecendo amizades e a caminhada cristã.' },
  { slug: 'coral', area: 'Coral', name: 'Coral Celestial', description: 'Vozes reunidas em louvor, com ensaios e participação nas celebrações ministeriais.' },
  { slug: 'teatro', area: 'Teatro', name: 'Arts Christi', description: 'Arte cênica a serviço da mensagem do Evangelho, com encenações e expressão criativa.' },
  { slug: 'infantil', area: 'Infantil', name: 'Departamento Infantil', description: 'Ensino bíblico e acolhimento das crianças, com atividades adequadas à infância.' },
  { slug: 'juniores', area: 'Juniores', name: 'Juniores', description: 'Acompanhamento dos juniores, com ensino da Palavra, convivência e atividades para essa etapa da vida.' },
  { slug: 'sonoplastia', area: 'Sonoplastia', name: 'Sonoplastia', description: 'Cuidado com o som, os microfones e a operação de áudio para que a Palavra e o louvor sejam ouvidos com clareza.' },
  { slug: 'multimidia', area: 'Multimídia', name: 'Ministério Multimídia', description: 'Apoio à comunicação visual, projeções e registros das atividades, respeitando a autorização de uso de imagens.' },
  { slug: 'intercessao', area: 'Intercessores', name: 'Intercessores', description: 'Círculo de oração contínua pela igreja, pelas famílias e pelas necessidades apresentadas, com cuidado e confidencialidade.' },
  { slug: 'evangelismo', area: 'Evangelismo', name: 'Evangelismo', description: 'Trabalho contínuo de compartilhar o Evangelho, acolher pessoas e participar das ações da igreja.' },
  { slug: 'mulheres', area: 'Mulheres', name: 'Varoas Valorosas', description: 'Comunhão, ensino bíblico e cuidado entre mulheres, com encontros, devocionais e serviço à comunidade.' },
];

export function secondSundayOfMonth(year: number, month: number): number {
  return 1 + ((7 - new Date(Date.UTC(year, month, 1)).getUTCDay()) % 7) + 7;
}