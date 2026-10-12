import { expect, it } from 'vitest';
import { memberSheetSchema, birthdaysInMonth, birthdayReminderUrl } from '@/lib/member-sheet';
const sheet = {conversion_months:600,conversion_other:'',baptized:true,serves_now:true,wants_to_serve:false,served_before:true,current_departments:['Louvor','Multimídia'],previous_departments:['Dança'],functions:['Levita'],other_function:'',consent:true};
it('permite até 50 anos de conversão e rejeita mais de 600 meses',()=>{
  expect(memberSheetSchema.safeParse({...sheet,functions:['Louvor / Levita']}).success).toBe(true);
  expect(memberSheetSchema.safeParse({...sheet,functions:[],conversion_months:601}).success).toBe(false);
});
it('permite vários departamentos oficiais e rejeita departamentos desconhecidos',()=>{
  expect(memberSheetSchema.safeParse({...sheet,functions:[]}).success).toBe(true);
  expect(memberSheetSchema.safeParse({...sheet,functions:[],current_departments:['Inexistente']}).success).toBe(false);
});
it('exige consentimento para a ficha complementar',()=>expect(memberSheetSchema.safeParse({...sheet,functions:[],consent:false}).success).toBe(false));
it('seleciona aniversariantes por mês sem expor nomes no lembrete Google',()=>{
  expect(birthdaysInMonth([{birth_date:'1990-10-12'},{birth_date:'1980-11-10'},{birth_date:null}],10)).toEqual([{birth_date:'1990-10-12'}]);
  const url = new URL(birthdayReminderUrl(new Date('2026-10-12T12:00:00')));
  expect(url.searchParams.get('dates')).toBe('20261101/20261102');
  expect(url.searchParams.get('recur')).toBe('RRULE:FREQ=MONTHLY');
});