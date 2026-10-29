import {describe,it,expect} from 'vitest';
import {validateEditorialFile,mediaLimit,editorialPath,emptyGallery} from '@/lib/editorial-media';
import {contentSchema} from '@/lib/institutional';
describe('mídia editorial',()=>{
 it('aceita limite configurado de 50 MB e rejeita excesso',()=>{expect(()=>validateEditorialFile({type:'video/mp4',size:mediaLimit},'video')).not.toThrow();expect(()=>validateEditorialFile({type:'video/mp4',size:mediaLimit+1},'video')).toThrow();});
 it('rejeita arquivos vazios e formatos indevidos',()=>{expect(()=>validateEditorialFile({type:'image/png',size:0},'image')).toThrow();expect(()=>validateEditorialFile({type:'image/svg+xml',size:100},'image')).toThrow();});
 it('novos uploads nunca começam publicados ou autorizados',()=>{const item=emptyGallery('Galeria',0,true);expect(item.published).toBe(false);expect(item.publication_authorized).toBe(false);expect(item.kind).toBe('galeria');});
 it('limita remoção ao padrão de objetos editoriais',()=>{expect(editorialPath('https://site.test/storage/v1/object/editorial-drafts/00000000-0000-0000-0000-000000000000/00000000-0000-0000-0000-000000000001.jpg')).toContain('.jpg');expect(editorialPath('https://site.test/storage/v1/object/member-avatars/profile.jpg')).toBeNull();});
 it('bloqueia publicação de vídeo sem autorização',()=>{expect(contentSchema.safeParse({...emptyGallery('Vídeo',0,true),published:true,media_url:'https://site.test/video.mp4'}).success).toBe(false);});
 it('bloqueia publicação de vídeo sem arquivo',()=>{expect(contentSchema.safeParse({...emptyGallery('Vídeo',0,true),published:true,publication_authorized:true}).success).toBe(false);});
 it('aceita vídeo autorizado com mídia válida',()=>{expect(contentSchema.safeParse({...emptyGallery('Vídeo',0,true),published:true,publication_authorized:true,media_url:'https://site.test/video.mp4'}).success).toBe(true);});
});