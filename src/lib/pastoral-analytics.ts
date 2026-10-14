import type { Database } from '@/integrations/supabase/types';
export type OverviewData = {
  members: Database['public']['Tables']['member_records']['Row'][];
  movements: Database['public']['Tables']['membership_movements']['Row'][];
  finances: Database['public']['Tables']['financial_records']['Row'][];
  questionnaires: Database['public']['Tables']['member_questionnaires']['Row'][];
};
export type PeriodFilter = { from: string; to: string; group: 'month' | 'quarter' | 'year'; department: string };
export function periodKey(date: string, group: PeriodFilter['group']) {
  if (group === 'year') return date.slice(0,4);
  if (group === 'quarter') return `${date.slice(0,4)}-T${Math.ceil(Number(date.slice(5,7))/3)}`;
  return date.slice(0,7);
}
export function inPeriod(date: string, f: Pick<PeriodFilter,'from'|'to'>) { return date.slice(0,10) >= f.from && date.slice(0,10) <= f.to; }
export function previousPeriod(f: PeriodFilter) {
  const start = Date.parse(`${f.from}T00:00:00Z`), end = Date.parse(`${f.to}T00:00:00Z`);
  const span = end-start+86400000;
  return { ...f, from:new Date(start-span).toISOString().slice(0,10), to:new Date(start-86400000).toISOString().slice(0,10) };
}
export function percentChange(current: number, previous: number) { return previous === 0 ? null : (current-previous)/Math.abs(previous)*100; }
export function metricRows(data: OverviewData, f: PeriodFilter) {
  const userIds = new Set(data.questionnaires.filter(q=>q.current_departments.includes(f.department)).map(q=>q.user_id));
  const members = data.members.filter(m=>!f.department || userIds.has(m.user_id));
  const memberIds = new Set(members.map(m=>m.id));
  const rows = new Map<string,{name:string;ingressos:number;saidas:number;cadastros:number;visitantes:number;saldo:number}>();
  const row = (date:string) => {const name=periodKey(date,f.group);let r=rows.get(name);if(!r){r={name,ingressos:0,saidas:0,cadastros:0,visitantes:0,saldo:0};rows.set(name,r);}return r;};
  for(const m of members.filter(m=>inPeriod(m.created_at,f))){const r=row(m.created_at);r.cadastros++;if(m.category==='visitante')r.visitantes++;}
  for(const m of data.movements.filter(m=>memberIds.has(m.member_id)&&inPeriod(m.occurred_at,f))){const r=row(m.occurred_at);if(m.kind==='ingresso'){r.ingressos++;r.saldo++;}if(m.kind==='saida'){r.saidas++;r.saldo--;}}
  return [...rows.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function financeRows(data: OverviewData['finances'], f: PeriodFilter) {
  const rows=new Map<string,{name:string;receitas:number;despesas:number;saldo:number}>();
  for(const x of data.filter(x=>inPeriod(x.occurred_at,f))){const name=periodKey(x.occurred_at,f.group);const r=rows.get(name)??{name,receitas:0,despesas:0,saldo:0};if(x.kind==='receita')r.receitas+=x.amount_cents;if(x.kind==='despesa')r.despesas+=x.amount_cents;r.saldo=r.receitas-r.despesas;rows.set(name,r);}
  return [...rows.values()].sort((a,b)=>a.name.localeCompare(b.name));
}