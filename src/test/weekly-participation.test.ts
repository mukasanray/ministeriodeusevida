import { describe,it,expect } from 'vitest';
import {pollIsOpen,pollPercentages,pollSchema,rotationDefault,rotationWeeks,rotationSchema} from '@/lib/weekly-participation';
describe('Votação semanal',()=>{
 it('encerra a votação oficial sábado às 20h de São Paulo',()=>{
  const official={status:'open',opens_at:'2026-11-13T01:37:46Z',closes_at:'2026-11-14T23:00:00Z'};
  expect(pollIsOpen(official,Date.parse('2026-11-14T22:59:59Z'))).toBe(true);
  expect(pollIsOpen(official,Date.parse('2026-11-14T23:00:00Z'))).toBe(false);
 });
 const p={title:'Tema da semana',options:['Família','Oração','Esperança'],status:'open',results_mode:'after_vote',opens_at:'2026-11-11T00:00:00Z',closes_at:'2026-11-12T00:00:00Z'};
 it('exige exatamente três temas',()=>{expect(pollSchema.safeParse({...p,options:['Família','Oração']}).success).toBe(false);expect(pollSchema.safeParse(p).success).toBe(true);});
 it('bloqueia no instante de encerramento',()=>{expect(pollIsOpen(p,Date.parse(p.closes_at))).toBe(false);expect(pollIsOpen(p,Date.parse(p.opens_at))).toBe(true);});
 it('não abre antes da data nem quando fechada',()=>{expect(pollIsOpen(p,Date.parse(p.opens_at)-1)).toBe(false);expect(pollIsOpen({...p,status:'closed'},Date.parse(p.opens_at))).toBe(false);});
 it('calcula percentuais pelos votos reais',()=>{expect(pollPercentages([2,1,1])).toEqual([50,25,25]);expect(pollPercentages([0,0,0])).toEqual([0,0,0]);});
});
describe('Escala dos cultos',()=>{
 it('repete quatro semanas com inversão',()=>{const weeks=rotationWeeks(rotationDefault,new Date('2026-11-09T15:00:00Z'));expect(weeks.map(w=>w.services.map(s=>s.theme))).toEqual([['Culto da Prosperidade','Domingo da Família'],['Libertação e Cura Divina','Busca ao Espírito Santo'],['Domingo da Família','Culto da Prosperidade'],['Busca ao Espírito Santo','Libertação e Cura Divina']]);expect(rotationWeeks(rotationDefault,new Date('2026-12-07T15:00:00Z'))[0]?.cycle).toBe(1);});
 it('somente quinta às 19h30 e domingo às 09h',()=>{const w=rotationWeeks(rotationDefault,new Date('2026-11-11T04:20:00Z'));expect(w[0]?.services.map(s=>[s.day,s.time])).toEqual([['2026-11-12','19:30'],['2026-11-15','09:00']]);});
 it('data inicial deve ser segunda-feira',()=>{expect(rotationSchema.safeParse({...rotationDefault,anchor:'2026-11-10'}).success).toBe(false);});
});