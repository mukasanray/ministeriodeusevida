import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { pastoralOperationSchema, validateOccurredOperation, reportSchema, csvDocument } from './pastoral-operations';
import { saoPauloDate } from './church-calendar';
import { readAllRows } from './pagination';
import { portugueseLabel } from './portuguese-labels';

export const savePastoralOperation = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>pastoralOperationSchema.parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');
 const access=await context.supabase.rpc('is_pastor'); if(access.error||!access.data)throw new Error('Autorização pastoral com duas etapas necessária.');
 const input=validateOccurredOperation(data,saoPauloDate(new Date()));
 const result=input.kind==='ministry' ? await context.supabase.from('confirmed_ministries').upsert({member_id:input.member_id,department:input.department,function_name:input.function_name,confirmed_at:input.confirmed_at,active:input.active},{onConflict:'member_id,department'}).select('id').single() : input.kind==='baptism' ? await context.supabase.from('performed_baptisms').upsert({member_id:input.member_id,performed_on:input.performed_on,minister:input.minister,notes:input.notes},{onConflict:'member_id'}).select('id').single() : await context.supabase.from('event_attendance').upsert({member_id:input.member_id,event_id:input.event_id,attended_on:input.attended_on},{onConflict:'member_id,event_id,attended_on'}).select('id').single();
 if(result.error)throw new Error('Não foi possível registrar. Confira o cadastro, a data e o evento.');return {id:result.data.id};
});
export const deletePastoralOperation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({kind:z.enum(['ministry','baptism','attendance']),id:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral necessário.');
 const table=data.kind==='ministry'?'confirmed_ministries':data.kind==='baptism'?'performed_baptisms':'event_attendance';
 const r=await context.supabase.from(table).delete().eq('id',data.id).select('id').single();if(r.error)throw new Error('Não foi possível excluir.');return {success:true};
});
export const exportPastoralReport=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>reportSchema.parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
 const table=data.kind==='members'?'member_records':data.kind==='finance'?'financial_records':data.kind==='registrations'?'event_registrations':data.kind==='attendance'?'event_attendance':data.kind==='baptisms'?'performed_baptisms':'confirmed_ministries';
 const result=await readAllRows((from,to)=>context.supabase.from(table).select('*').order('id').range(from,to));if(result.error)throw new Error('Não foi possível gerar o relatório.');
 const rows:Record<string,string>[]=(result.data??[]).flatMap<Record<string,string>>(row=>{
  const r=row as unknown as Record<string,unknown>;const date=String(r['occurred_at']??r['attended_on']??r['performed_on']??r['confirmed_at']??r['created_at']).slice(0,10);
  if(date<data.from||date>data.to)return [];
  if(table==='member_records')return [{nome:String(r['name']),cidade:String(r['city']),categoria:portugueseLabel(String(r['category'])),situacao:portugueseLabel(String(r['membership_status']))}];
  if(table==='financial_records')return [{data:date,tipo:portugueseLabel(String(r['kind'])),categoria:String(r['category']),valor_reais:(Number(r['amount_cents'])/100).toFixed(2),descricao:String(r['description']),origem:'Registro manual, não comprova recebimento bancário'}];
  return [{data:date,registro:String(r['id']),cadastro:String(r['member_id']??r['user_id']??''),evento:String(r['event_id']??''),departamento:String(r['department']??''),funcao:String(r['function_name']??''),celebrante:String(r['minister']??'')}];
 });
 const audit=await context.supabase.rpc('audit_report_export',{report_kind:data.kind,range_from:data.from,range_to:data.to,row_count:rows.length});if(audit.error)throw new Error('Não foi possível registrar a auditoria do relatório.');
 return {csv:csvDocument(rows),rows,count:rows.length};
});