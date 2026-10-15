import {describe,it,expect} from 'vitest';
import {periodKey,percentChange,financeRows,previousPeriod,metricRows,type OverviewData} from '@/lib/pastoral-analytics';
import {cellScenarios,actionPlanSchema} from '@/lib/cell-scenarios';
describe('Indicadores e planejamento',()=>{
 it('agrupa por mês, trimestre e ano',()=>{expect(periodKey('2026-10-14','month')).toBe('2026-10');expect(periodKey('2026-10-14','quarter')).toBe('2026-T4');expect(periodKey('2026-10-14','year')).toBe('2026');});
 it('não inventa variação quando o período anterior é zero',()=>{expect(percentChange(10,0)).toBeNull();expect(percentChange(12,10)).toBe(20);expect(percentChange(8,10)).toBe(-20);});
 it('compara intervalos de mesma duração',()=>{expect(previousPeriod({from:'2026-10-01',to:'2026-10-31',group:'month',department:''})).toMatchObject({from:'2026-08-31',to:'2026-09-30'});});
 it('não inventa registros financeiros ausentes',()=>{expect(financeRows([],{from:'2026-01-01',to:'2026-12-31',group:'month',department:''})).toEqual([]);});
 it('soma receitas e despesas registradas sem confundir saldo e recebimento',()=>{const finances:OverviewData['finances']=[{id:'1',kind:'receita',category:'oferta',amount_cents:10000,description:'',occurred_at:'2026-10-02',verified:false,reference:'',created_at:'2026-10-02'},{id:'2',kind:'despesa',category:'manutencao',amount_cents:3000,description:'',occurred_at:'2026-10-03',verified:false,reference:'',created_at:'2026-10-03'}];expect(financeRows(finances,{from:'2026-10-01',to:'2026-10-31',group:'month',department:''})).toEqual([{name:'2026-10',receitas:10000,despesas:3000,saldo:7000}]);});
 it('não transforma ausência de movimentações em crescimento',()=>{expect(metricRows({members:[],movements:[],finances:[],questionnaires:[]},{from:'2026-10-01',to:'2026-10-31',group:'month',department:''})).toEqual([]);});
 it('separa três cenários e preserva as premissas',()=>{const a={cells:10,participants:8,meetings:4,multiplication:10,months:1};const s=cellScenarios(a);expect(s.map(x=>x.rows[1]?.cells)).toEqual([11,11,12]);expect(s[1]?.rows[1]?.participants).toBe(88);expect(a.cells).toBe(10);});
 it('aceita o status pausado',()=>{expect(actionPlanSchema.safeParse({title:'Cuidado pastoral',strategy:'cuidado',description:'',responsible:'',due_date:null,audience:'',notes:'',result:'',status:'pausado'}).success).toBe(true);});
});