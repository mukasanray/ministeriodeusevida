export const official = {
  name: 'Ministério Deus é Vida',
  youtube: 'https://www.youtube.com/@ministeriodeusevida',
  instagram: 'https://www.instagram.com/ministeriodeusevida',
  tiktok: 'https://www.tiktok.com/@mdeusevida',
  whatsapp: 'https://wa.me/5511955946220',
  phone: '(11) 95594-6220',
  address: 'Avenida Tiradentes, 1462 — Centro, Guarulhos — SP',
  maps: 'https://www.google.com/maps/search/?api=1&query=Avenida+Tiradentes+1462+Guarulhos',
  mapEmbed: 'https://maps.google.com/maps?q=Avenida%20Tiradentes%201462%20Guarulhos&t=&z=16&ie=UTF8&iwloc=&output=embed',
  founder: 'Saulo e Fabíola Ramos',
  assistant: 'Samuel e Daiane Ramos',
  sundayTime: '9h',
};

export type NavigationItem = { label: string; href?: string; items?: NavigationItem[] };
export const navigation: NavigationItem[] = [
  { label: 'Início', href: '/' },
  { label: 'Igreja', items: [
    { label: 'Igreja', href: '/igreja' }, { label: 'Nossa História', href: '/nossa-historia' }, { label: 'Nossa Liderança', href: '/lideranca' },
    { label: 'Nossos Departamentos', href: '/ministerios' }, { label: 'Ações Sociais', href: '/acoes-sociais' }, { label: 'Redes Sociais', href: '/redes-sociais' },
  ] },
  { label: 'Agenda e Eventos', items: [
    { label: 'Agenda e Eventos', href: '/programacao' }, { label: 'Recados Importantes', href: '/recados' }, { label: 'Batismos', href: '/batismos' },
  ] },
  { label: 'Comunidade', items: [
    { label: 'Testemunhos', href: '/testemunhos' }, { label: 'Novo Convertido', href: '/novo-convertido' },
    { label: 'Pedidos de Oração', href: '/oracao' }, { label: 'Galeria de Fotos', href: '/galeria' }, { label: 'Galeria de Vídeos', href: '/galeria-videos' },
  ] },
  { label: 'Conteúdo', items: [
    {label:'Pão Diário',href:'/pao-diario'}, { label: 'Estudos Bíblicos', href: '/estudos-biblicos' }, { label: 'Devocionais', href: '/devocionais' },
    { label: 'Leituras Cristãs', href: '/ebooks' }, { label: 'Louvores', href: '/playlists' },
    { label: 'Planos YouVersion', href: '/planos-biblicos' }, { label: 'Canal YouTube', href: '/mensagens' },
    { label: 'Israel e as Festas Bíblicas', items: [
      { label: 'Israel e as Festas Bíblicas', href: '/israel-e-festas-biblicas' },
      { label: 'Rosh Hashaná', href: '/rosh-hashana' }, { label: 'Yom Kippur', href: '/yom-kippur' },
    ] },
  ] },
  { label: 'Apoie-nos', items: [
    { label: 'Apoie-nos', href: '/apoie-nos' }, { label: 'Dízimos e Ofertas', href: '/dizimos-e-ofertas' },
    { label: 'Terreno e Construção da Sede', href: '/construcao' },
  ] },
  { label: 'Contato', href: '/contato' },
];

export function pageHead(title: string, description: string, path: string, privatePage = false) {
  const fullTitle = `${title} | Ministério Deus é Vida`;
  return {
    meta: [
      { title: fullTitle }, { name: 'description', content: description },
      { property: 'og:title', content: fullTitle }, { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(privatePage ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    ],
    // A canonical origin is configured only when the official domain is known.
    links: [],
  };
}

export const firstSteps = [
  { key: 'jesus', title: 'Uma nova vida em Jesus', reference: 'João 3:16; 2 Coríntios 5:17', text: 'A fé cristã começa com o amor de Deus revelado em Jesus Cristo. Arrependimento e fé são uma resposta a esse amor: reconhecer a necessidade de Deus e confiar em Cristo. Leia João 3 e converse com a liderança sobre suas dúvidas.', practice: 'Separe alguns minutos para falar com Deus sobre sua decisão de seguir Jesus.' },
  { key: 'oracao', title: 'Aprenda a conversar com Deus', reference: 'Mateus 6:5–13; Filipenses 4:6–7', text: 'Orar é conversar com Deus com sinceridade. Jesus ensina a buscar o Pai, agradecer, pedir o pão de cada dia e praticar o perdão. A oração não depende de palavras complicadas ou de um lugar especial.', practice: 'Leia a oração ensinada por Jesus e escreva um motivo de gratidão.' },
  { key: 'biblia', title: 'Conheça a Palavra', reference: '2 Timóteo 3:16–17; Salmo 119:105', text: 'A Bíblia orienta a fé e a vida cristã. Comece por um dos Evangelhos, leia um trecho por dia e observe o contexto. Pergunte: o que o texto diz, o que ensina sobre Deus e como posso responder?', practice: 'Comece a leitura do Evangelho de Marcos e anote suas perguntas.' },
  { key: 'comunhao', title: 'Caminhe em comunidade', reference: 'Atos 2:42–47; Hebreus 10:24–25', text: 'A vida cristã é uma caminhada em comunhão. A igreja reúne pessoas para aprender, orar, adorar e servir ao próximo. Você é bem-vindo para conhecer nossos cultos e conversar com a equipe ministerial.', practice: 'Participe de um culto e apresente-se à equipe de acolhimento.' },
  { key: 'batismo', title: 'Prepare-se para o batismo', reference: 'Mateus 28:19–20; Romanos 6:3–4', text: 'O batismo expressa publicamente a fé em Cristo e a identificação com sua morte e ressurreição. A preparação é uma oportunidade para compreender a fé, tirar dúvidas e caminhar com a liderança.', practice: 'Leia os textos indicados e manifeste seu interesse no formulário de batismo.' },
  { key: 'servir', title: 'Viva a fé no dia a dia', reference: 'Marcos 12:29–31; 1 Pedro 4:10', text: 'Amar a Deus e ao próximo envolve escolhas cotidianas. Desenvolva uma rotina de oração e leitura, cultive relacionamentos saudáveis e descubra formas de servir. O acompanhamento pastoral depende da disponibilidade da equipe.', practice: 'Escolha uma atitude de cuidado com alguém nesta semana.' },
];