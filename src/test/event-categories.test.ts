import {describe,it,expect} from 'vitest';
import {eventCategoryOptions, contentKinds} from '@/lib/institutional';

describe('Categorias de eventos no painel administrativo',()=>{
 it('oferece exatamente as quatro categorias solicitadas',()=>{
  expect([...eventCategoryOptions]).toEqual(['Apresentação de Natal','Festa do Chocolate','Festa do Milho','Festa Tropical']);
 });
 it('não oferece mais tipos de evento do que os pedidos',()=>{
  expect(eventCategoryOptions).toHaveLength(4);
 });
 it('lista de tipos de conteúdo não traz mais Estudo nem Playlist',()=>{
  expect(contentKinds).not.toContain('estudo');
  expect(contentKinds).not.toContain('playlist');
 });
});
