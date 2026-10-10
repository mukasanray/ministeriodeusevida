export const departments = [
  { area: 'Louvor', name: 'Ministério Vivendo em Adoração', description: 'Música e louvor para conduzir a comunidade em adoração, com instrumentos, vozes e serviço nos cultos.' },
  { area: 'Dança', name: 'Anjos que Dançam', description: 'Expressão de fé por meio da dança, com preparação e serviço nas celebrações da igreja.' },
  { area: 'Obreiros', name: 'Obreiros', description: 'Apoio à organização dos cultos, acolhimento das pessoas e cuidado com as atividades da comunidade.' },
  { area: 'Jovens', name: 'Salt', description: 'Comunhão, estudo da Palavra e serviço entre jovens, fortalecendo amizades e a caminhada cristã.' },
  { area: 'Coral', name: 'Coral Celestial', description: 'Vozes reunidas em louvor, com ensaios e participação nas celebrações ministeriais.' },
  { area: 'Teatro', name: 'Arts Christi', description: 'Arte cênica a serviço da mensagem do Evangelho, com encenações e expressão criativa.' },
  { area: 'Infantil', name: 'Departamento Infantil', description: 'Ensino bíblico e acolhimento das crianças, com atividades adequadas à infância.' },
  { area: 'Juniores', name: 'Juniores', description: 'Acompanhamento dos juniores, com ensino da Palavra, convivência e atividades para essa etapa da vida.' },
  { area: 'Sonoplastia', name: 'Sonoplastia', description: 'Cuidado com o som, os microfones e a operação de áudio para que a Palavra e o louvor sejam ouvidos com clareza.' },
  { area: 'Multimídia', name: 'Ministério Multimídia', description: 'Apoio à comunicação visual, projeções e registros das atividades, respeitando a autorização de uso de imagens.' },
  { area: 'Intercessores', name: 'Intercessores', description: 'Círculo de oração contínua pela igreja, pelas famílias e pelas necessidades apresentadas, com cuidado e confidencialidade.' },
  { area: 'Evangelismo', name: 'Evangelismo', description: 'Trabalho contínuo de compartilhar o Evangelho, acolher pessoas e participar das ações da igreja.' },
];

export function secondSundayOfMonth(year: number, month: number): number {
  return 1 + ((7 - new Date(Date.UTC(year, month, 1)).getUTCDay()) % 7) + 7;
}