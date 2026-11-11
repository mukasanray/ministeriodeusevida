import { z } from 'zod';
import { official } from './ministry';

export const historyDefault = `O Ministério Deus é Vida nasceu em 2010, em Guarulhos, São Paulo, por meio dos pastores Saulo e Fabíola Ramos, com o propósito de compartilhar a Palavra de Deus, promover a comunhão cristã e levar esperança às pessoas.

Ao longo dessa caminhada, muitas coisas aconteceram. Enfrentamos problemas, dificuldades, obstáculos e momentos desafiadores. Entretanto, em todas as batalhas, experimentamos o cuidado e a fidelidade de Deus, que nos fortaleceu e nos ajudou a superar cada desafio.

Também vivenciamos conquistas, alcançamos muitas vidas, testemunhamos transformações e celebramos batismos nas águas, marcando o início de novas caminhadas de fé.

Por tudo o que vivemos, declaramos com gratidão: “Até aqui nos ajudou o Senhor” (1 Samuel 7:12). Ebenezer!

Seguimos avançando, confiando que Deus continuará conduzindo este ministério e escrevendo novos capítulos dessa história.`;
const publicUrl = z.union([z.literal(''), z.string().url().refine(v => v.startsWith('https://'), 'Use um endereço https://.')]);
export const spotifyPlaylistSchema = z.string().trim().max(500).refine(value => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'open.spotify.com' && !url.port && !url.username && !url.password && /^\/(?:intl-[a-z]{2}\/)?playlist\/[A-Za-z0-9]{22}\/?$/.test(url.pathname);
  } catch { return false; }
}, 'Use o endereço https://open.spotify.com/playlist/ da playlist confirmada.');
export const institutionalSchema = z.object({
  history: z.string().trim().max(16000), history_provisional: z.boolean(),
  address: z.string().trim().min(5).max(250), thursday: z.string().max(30), sunday: z.string().max(30),
  whatsapp: publicUrl, instagram: publicUrl, youtube: publicUrl, facebook: publicUrl, tiktok: publicUrl,
  spotify: spotifyPlaylistSchema.default(''),
  email: z.union([z.literal(''), z.string().email()]),
});
export type Institution = z.infer<typeof institutionalSchema>;
export function readInstitution(value: unknown): Institution {
  const defaults: Institution = { history: historyDefault, history_provisional: true, address: official.address, thursday: '19h30', sunday: official.sundayTime, whatsapp: official.whatsapp, instagram: official.instagram, youtube: official.youtube, facebook: '', tiktok: official.tiktok, spotify: '', email: '' };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const parsed = institutionalSchema.safeParse({ ...defaults, ...value });
  return parsed.success ? parsed.data : defaults;
}
export function mapsFor(address: string) {
  return { maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, embed: `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed` };
}
export const contentKinds = ['devocional','dica-mulheres','ebook','plano','pregacao','evento','ministerio','projeto','banner','historia','lideranca','social','aviso','galeria','pao-diario','versiculo','campanha'] as const;
export const eventCategoryOptions = ['Apresentação de Natal','Festa do Chocolate','Festa do Milho','Festa Tropical'] as const;
export const contentSchema = z.object({
  id: z.string().uuid().optional(), kind: z.enum(contentKinds), title: z.string().trim().min(3).max(180), description: z.string().max(1500), body: z.string().max(30000), category: z.string().max(100), location: z.string().max(200).default(''), author: z.string().max(180),
  url: z.string().max(500).refine(v => !v || v.startsWith('https://') || /^\/[a-z0-9/-]*$/.test(v)), image_url: publicUrl,
  event_at: z.string().datetime().nullable(), end_at: z.string().datetime().nullable(), publish_at: z.string().datetime().nullable(),
  capacity: z.number().int().positive().nullable(), published: z.boolean(), archived: z.boolean(), display_order: z.number().int().min(0).max(999), department: z.string().max(80), recurrence: z.enum(['','second-sunday','third-sunday']),
  media_url:publicUrl.default(''),media_type:z.enum(['','audio','video','youtube']).default(''),bible_reference:z.string().max(100).default(''),bible_translation:z.string().max(100).default(''),publication_authorized:z.boolean().default(false),
}).refine(v => !v.end_at || !v.event_at || v.end_at > v.event_at, {message:'O término precisa ser posterior ao início.',path:['end_at']})
.refine(v=>v.kind!=='dica-mulheres'||!v.published||(v.publication_authorized&&v.body.trim().length>=10&&v.bible_reference.trim().length>=3),{message:'Confirme a revisão da dica, reflexão e referência bíblica antes de publicar.',path:['publication_authorized']})
.refine(v=>v.kind!=='galeria'||!v.published||v.publication_authorized,{message:'Confirme a autorização antes de publicar a galeria.',path:['publication_authorized']})
.refine(v=>v.kind!=='galeria'||!v.published||!['video','youtube'].includes(v.media_type)||Boolean(v.media_url),{message:'Informe o vídeo antes de publicar.',path:['media_url']})
.refine(v=>v.media_type!=='youtube'||!v.media_url||/^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[A-Za-z0-9_-]{11}([?&].*)?$/.test(v.media_url),{message:'Use um endereço válido de vídeo do YouTube.',path:['media_url']});
export const testimonySchema = z.object({title:z.string().trim().min(5).max(180),story:z.string().trim().min(30).max(6000),category:z.string().trim().min(2).max(80),public_name:z.string().trim().max(100),anonymous:z.boolean(),publication_consent:z.literal(true)}).refine(v=>v.anonymous||v.public_name.length>=2,{message:'Informe o nome autorizado ou escolha publicação anônima.',path:['public_name']});