import { describe, expect, it } from 'vitest';
import { publishedBanners } from '@/lib/published-banners';
const banner = { kind:'banner',image_url:'https://example.org/official.jpg',published:true,archived:false,publication_authorized:true,publish_at:null,end_at:null,display_order:1 };
describe('Banners publicados', () => {
 it('não inventa banners quando nenhum foi publicado', () => expect(publishedBanners([], '2026-10-20T12:02:00Z')).toEqual([]));
 it('exclui avisos despublicados', () => expect(publishedBanners([{...banner,published:false}], '2026-10-20T12:02:00Z')).toEqual([]));
 it('exclui mídia sem autorização', () => expect(publishedBanners([{...banner,publication_authorized:false}], '2026-10-20T12:02:00Z')).toEqual([]));
 it('respeita programação e expiração', () => expect(publishedBanners([{...banner,publish_at:'2026-10-21T00:00:00Z'},{...banner,end_at:'2026-10-19T00:00:00Z'}], '2026-10-20T12:02:00Z')).toEqual([]));
 it('exibe banners e avisos com imagem na ordem cadastrada', () => expect(publishedBanners([{...banner,display_order:2},{...banner,kind:'aviso',display_order:0}], '2026-10-20T12:02:00Z').map(x=>x.display_order)).toEqual([0,2]));
});