import {describe,it,expect} from 'vitest';
import {initialServiceRotation,rotationWindow,scheduleServices,serviceRotationSchema,futureRotation} from '@/lib/service-rotation';
const rev={id:'initial',effective_at:'2026-11-18T00:00:00-03:00',config:initialServiceRotation};
describe('Escala permanente',()=>{
 it('inicia em 18/11 na semana 2 e mantém as oito datas e temas fornecidos',()=>{
  expect(initialServiceRotation.anchor).toBe('2026-11-18');
  expect(scheduleServices([rev],'2026-11-18','2026-12-13').map(s=>[s.cycle,s.at,s.theme])).toEqual([
   [2,'2026-11-19T19:30:00-03:00','Libertação e Cura Divina'],[2,'2026-11-22T09:00:00-03:00','Busca ao Espírito Santo'],
   [3,'2026-11-26T19:30:00-03:00','Minha Família nas Mãos de Deus'],[3,'2026-11-29T09:00:00-03:00','Culto da Prosperidade'],
   [4,'2026-12-03T19:30:00-03:00','Busca ao Espírito Santo'],[4,'2026-12-06T09:00:00-03:00','Libertação e Cura Divina'],
   [1,'2026-12-10T19:30:00-03:00','Culto da Prosperidade'],[1,'2026-12-13T09:00:00-03:00','Minha Família nas Mãos de Deus']]);
 });
 it('continua após 13/12 e em 2027 sem duplicação',()=>{
  const rows=scheduleServices([rev],'2026-12-14','2027-02-01');expect(rows[0]?.cycle).toBe(2);expect(rows[0]?.at).toBe('2026-12-17T19:30:00-03:00');expect(rows[0]?.theme).toBe('Libertação e Cura Divina');expect(rows.some(s=>s.at.startsWith('2027-'))).toBe(true);expect(new Set(rows.map(s=>s.key)).size).toBe(rows.length);
 });
 it('retira o culto do destaque no horário e usa São Paulo',()=>{
  expect(rotationWindow([rev],new Date('2026-11-19T22:29:59Z')).next?.at).toBe('2026-11-19T19:30:00-03:00');
  expect(rotationWindow([rev],new Date('2026-11-19T22:30:00Z')).next?.at).toBe('2026-11-22T09:00:00-03:00');
  expect(rotationWindow([rev],new Date('2026-11-23T02:00:00Z')).current).toBe('2026-11-16');
 });
 it('não modifica cultos passados ao renomear um tema',()=>{
  const config=structuredClone(initialServiceRotation);config.weeks[1]?.services.forEach(s=>s.theme='Novo tema');config.themes.push('Novo tema');
  const rows=scheduleServices([rev,{id:'new',effective_at:'2026-11-20T12:00:00Z',config}],'2026-11-18','2026-11-23');expect(rows.map(s=>s.theme)).toEqual(['Libertação e Cura Divina','Novo tema']);
 });
 it('permite alterar individualmente nome, tema, data e horário sem mudar a outra ocorrência',()=>{
  const config=structuredClone(initialServiceRotation);config.overrides=[{key:'2026-11-16:2:quinta',originalAt:'2026-11-19T19:30:00-03:00',at:'2026-11-20T20:00:00-03:00',name:'Culto especial',theme:'Família'}];
  const rows=scheduleServices([{...rev,config}],'2026-11-18','2026-11-23');expect(rows[0]).toMatchObject({name:'Culto especial',theme:'Família',at:'2026-11-20T20:00:00-03:00'});expect(rows[1]?.theme).toBe('Busca ao Espírito Santo');
 });
 it('preserva um ajuste passado pela versão antiga e limpa o novo rascunho',()=>{
  const config=structuredClone(initialServiceRotation);config.overrides=[{key:'2026-11-16:2:quinta',originalAt:'2026-11-19T19:30:00-03:00',at:'2026-11-19T20:00:00-03:00',name:'Culto especial',theme:'Família'}];
  const future=futureRotation(config,new Date('2026-11-20T12:00:00Z'));expect(future.overrides).toEqual([]);
  expect(scheduleServices([{...rev,config},{id:'new',effective_at:'2026-11-20T12:00:00Z',config:future}],'2026-11-18','2026-11-23')[0]?.name).toBe('Culto especial');
 });
 it('desativa a inversão mantendo a semana 3 com os temas da semana 1',()=>{const config={...initialServiceRotation,inverted:false};expect(scheduleServices([{...rev,config}],'2026-11-26','2026-11-29').map(s=>s.theme)).toEqual(['Culto da Prosperidade','Minha Família nas Mãos de Deus']);});
 it('rejeita horários inválidos, datas inexistentes e temas não cadastrados',()=>{const c=structuredClone(initialServiceRotation);if(c.weeks[0]?.services[0])c.weeks[0].services[0].time='25:00';expect(serviceRotationSchema.safeParse(c).success).toBe(false);expect(serviceRotationSchema.safeParse({...initialServiceRotation,anchor:'2026-02-30'}).success).toBe(false);expect(serviceRotationSchema.safeParse({...initialServiceRotation,themes:['Outro tema']}).success).toBe(false);});
});