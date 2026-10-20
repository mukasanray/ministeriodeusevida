import {describe,it,expect} from 'vitest';
import {nthSunday,recurringEvents,preparingEvents,eventCalendarUrl,saoPauloDate} from '@/lib/church-calendar';
import {testimonySchema} from '@/lib/institutional';
import {memberSheetSchema} from '@/lib/member-sheet';
describe('Calendário institucional',()=>{
 it('Santa Ceia é no segundo domingo: 11 de outubro de 2026',()=>expect(recurringEvents(2026,9,'Guarulhos')[0]?.date).toBe('2026-10-11'));
 it('Café com Jesus é no terceiro domingo: 18 de outubro de 2026',()=>expect(recurringEvents(2026,9,'Guarulhos')[1]?.date).toBe('2026-10-18'));
 it('calcula domingos quando o mês começa no domingo',()=>{expect(nthSunday(2026,10,2)).toBe('2026-11-08');expect(nthSunday(2026,10,3)).toBe('2026-11-15');});
 it('usa São Paulo quando UTC já mudou de dia',()=>expect(saoPauloDate(new Date('2026-10-17T01:00:00Z'))).toBe('2026-10-16'));
 it('não cria agenda para encontros sem data',()=>{expect(preparingEvents).toHaveLength(4);for(const e of preparingEvents)expect(eventCalendarUrl(e)).toBeNull();});
 it('Google Agenda recebe recorrência do terceiro domingo e o fuso correto',()=>{const e=recurringEvents(2026,9,'Guarulhos')[1];if(!e)throw new Error('Evento ausente');const link=eventCalendarUrl(e);if(!link)throw new Error('Link ausente');const url=new URL(link);expect(url.searchParams.get('recur')).toBe('RRULE:FREQ=MONTHLY;BYDAY=3SU');expect(url.searchParams.get('dates')).toBe('20261018/20261019');expect(url.searchParams.get('ctz')).toBe('America/Sao_Paulo');});
});
describe('Consentimento e declarações',()=>{
 const testimony={title:'Minha gratidão',story:'Sou grato pelo cuidado recebido durante minha caminhada.',category:'Gratidão',public_name:'',anonymous:true,publication_consent:true};
 it('exige autorização expressa para publicar um testemunho',()=>{expect(testimonySchema.safeParse(testimony).success).toBe(true);expect(testimonySchema.safeParse({...testimony,publication_consent:false}).success).toBe(false);});
 it('exige nome autorizado quando a publicação não é anônima',()=>expect(testimonySchema.safeParse({...testimony,anonymous:false}).success).toBe(false));
 it('aceita funções solicitadas sem atribuir autoridade',()=>{const result=memberSheetSchema.safeParse({conversion_months:null,conversion_other:'',baptized:null,serves_now:null,wants_to_serve:true,served_before:null,current_departments:['Mulheres'],previous_departments:[],functions:['Presbítero','Sonoplasta','Corista'],other_function:'',consent:true});expect(result.success).toBe(true);if(result.success)expect('role' in result.data).toBe(false);});
});