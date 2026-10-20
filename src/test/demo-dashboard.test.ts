import {describe,it,expect} from 'vitest';
import {demoMetrics,demoSeries,demoPersonSchema} from '@/lib/demo-dashboard';
describe('isolated synthetic demonstration',()=>{
 it('rejects real member names',()=>{expect(demoPersonSchema.safeParse({name:'Samuel Menon Ramos',category:'membro',department:'',joined_on:'2026-10-20'}).success).toBe(false);});
 it('counts members and visitors separately',()=>{const rows=[{id:'1',name:'Pessoa fictícia 01',category:'membro' as const,department:'Louvor',joined_on:'2026-10-01'},{id:'2',name:'Pessoa fictícia 02',category:'visitante' as const,department:'',joined_on:'2026-10-02'}];expect(demoMetrics(rows)).toEqual({members:1,visitors:1,total:2,departments:1});expect(demoSeries(rows)).toEqual([{month:'2026-10',membros:1,visitantes:1}]);});
});