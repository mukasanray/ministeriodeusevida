import { z } from 'zod';
export const weeklyMetricsSchema=z.object({active_members_now:z.number().int().nonnegative(),new_registrations:z.number().int().nonnegative(),registered_visitors:z.number().int().nonnegative(),entries:z.number().int().nonnegative(),exits:z.number().int().nonnegative(),recorded_income_cents:z.number().int().nonnegative(),recorded_expense_cents:z.number().int().nonnegative(),recorded_income_count:z.number().int().nonnegative()});
export function completedWeek(now=new Date()) {
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const day=new Date(`${local}T12:00:00Z`);day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7-7);
 const from=day.toISOString().slice(0,10);day.setUTCDate(day.getUTCDate()+6);
 return {from,to:day.toISOString().slice(0,10),previous:new Date(Date.parse(`${from}T12:00:00Z`)-7*864e5).toISOString().slice(0,10)};
}
export function weeklyFailure(status:number) {
 if(status===402)return {pause:true,reason:'Geração pausada: confira os créditos e limites do Lovable AI antes de retomar.'};
 if(status===403)return {pause:true,reason:'Geração pausada por restrição de acesso ao Lovable AI. Restabeleça o acesso antes de retomar.'};
 if(status===401)return {pause:true,reason:'Geração pausada: configuração do AI Gateway precisa ser corrigida.'};
 if(status===429)return {pause:false,reason:'Limite temporário de consultas. Nova tentativa somente na próxima execução semanal.'};
 return {pause:status<500,reason:'Não foi possível gerar o resumo. Confira a configuração antes de retomar.'};
}
