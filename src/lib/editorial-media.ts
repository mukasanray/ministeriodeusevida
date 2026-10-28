export const editorialBucket = 'editorial-drafts';
export const mediaLimit = 50 * 1024 * 1024;
export function validateEditorialFile(file: {type:string;size:number}, kind:'image'|'video') {
  const types = kind === 'image' ? ['image/jpeg','image/png','image/webp'] : ['video/mp4','video/webm','video/quicktime'];
  if (!types.includes(file.type)) throw new Error(kind === 'image' ? 'Escolha uma imagem JPG, PNG ou WebP.' : 'Escolha um vídeo MP4, WebM ou MOV.');
  if (file.size <= 0 || file.size > mediaLimit) throw new Error('O arquivo deve ter conteúdo e no máximo 50 MB.');
}
export function editorialPath(url:string) {
  try {
    const pathname = new URL(url).pathname;
    const prefix = `/storage/v1/object/${editorialBucket}/`;
    const path = pathname.startsWith(prefix) ? decodeURIComponent(pathname.slice(prefix.length)) : '';
    return /^[a-f0-9-]{36}\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm|mov)$/.test(path) ? path : null;
  } catch { return null; }
}
export function emptyGallery(title:string, order:number, video=false) {
  return {kind:'galeria' as const,title,description:'',body:'',category:'',author:'',url:'',image_url:'',media_url:'',media_type:video?'video' as const:'' as const,bible_reference:'',bible_translation:'',publication_authorized:false,event_at:null,end_at:null,publish_at:null,capacity:null,display_order:order,department:'',recurrence:'' as const,published:false,archived:false};
}