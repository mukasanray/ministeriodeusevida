import { describe, expect, it } from 'vitest';
import { validateOccurredOperation, csvDocument } from '@/lib/pastoral-operations';
const id='11111111-1111-4111-8111-111111111111';
describe('Confirmações pastorais',()=>{
 it('não registra batismo futuro como realizado',()=>expect(()=>validateOccurredOperation({kind:'baptism',member_id:id,performed_on:'2026-10-21',minister:'Celebrante de teste',notes:''},'2026-10-20')).toThrow());
 it('não registra presença futura',()=>expect(()=>validateOccurredOperation({kind:'attendance',member_id:id,event_id:id,attended_on:'2026-10-21'},'2026-10-20')).toThrow());
 it('registro de presença não recebe uma inscrição como comprovação',()=>expect(()=>validateOccurredOperation({kind:'attendance',member_id:id,registration_id:id,attended_on:'2026-10-20'},'2026-10-20')).toThrow());
 it('não aceita departamento inexistente',()=>expect(()=>validateOccurredOperation({kind:'ministry',member_id:id,department:'Inventado',function_name:'Levita',confirmed_at:'2026-10-20',active:true},'2026-10-20')).toThrow());
 it('confirma vínculo sem conceder autoridade de acesso',()=>expect(validateOccurredOperation({kind:'ministry',member_id:id,department:'Louvor',function_name:'Levita',confirmed_at:'2026-10-20',active:true,role:'admin'},'2026-10-20')).not.toHaveProperty('role'));
 it('neutraliza fórmulas na exportação',()=>expect(csvDocument([{nome:' =1+1'}])).toContain('"\' =1+1"'));
});