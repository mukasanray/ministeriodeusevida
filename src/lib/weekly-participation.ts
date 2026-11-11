import { z } from 'zod';

export const pollSchema = z.object({
  id: z.string().uuid().optional(), title: z.string().trim().min(3).max(180),
  options: z.array(z.string().trim().min(3).max(180)).length(3),
  opens_at: z.string().datetime(), closes_at: z.string().datetime(),
  status: z.enum(['draft', 'open', 'closed']), results_mode: z.enum(['always', 'after_vote', 'after_close']),
}).refine(v => v.closes_at > v.opens_at, 'O encerramento deve ser posterior à abertura.')
  .refine(v => new Set(v.options.map(s => s.toLocaleLowerCase('pt-BR'))).size === 3, 'Informe três temas diferentes.');
export type PollInput = z.infer<typeof pollSchema>;
export function pollIsOpen(p: {status:string; opens_at:string; closes_at:string}, now: number) {
  return p.status === 'open' && now >= Date.parse(p.opens_at) && now < Date.parse(p.closes_at);
}
export function pollPercentages(counts: number[]) {
  const total = counts.reduce((a,b) => a+b,0);
  return counts.map(n => total ? Math.round(n/total*1000)/10 : 0);
}
export const rotationSchema = z.object({anchor:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),themes:z.array(z.string().trim().min(3).max(180)).length(4)})
  .refine(v => new Date(`${v.anchor}T12:00:00Z`).getUTCDay() === 1, 'A data inicial deve ser uma segunda-feira.');
export const rotationDefault = {anchor:'2026-11-09',themes:['Culto da Prosperidade','Domingo da Família','Libertação e Cura Divina','Busca ao Espírito Santo']};
export function readRotation(v:unknown) { const r=rotationSchema.safeParse(v);return r.success?r.data:rotationDefault; }
export function rotationWeeks(config:typeof rotationDefault, now:Date) {
  const date = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const today=Date.parse(`${date}T12:00:00Z`), anchor=Date.parse(`${config.anchor}T12:00:00Z`);
  const elapsed=Math.floor((today-anchor)/604800000);
  const pairs=[[0,1],[2,3],[1,0],[3,2]];
  return Array.from({length:4},(_,offset)=>{
    const index=((elapsed+offset)%4+4)%4, pair=pairs[index]??[0,1];
    const monday=anchor+(elapsed+offset)*604800000;
    return {cycle:index+1,services:pair.map((theme,i)=>{
      const day=new Date(monday+(i===0?3:6)*86400000).toISOString().slice(0,10);
      const time=i===0?'19:30':'09:00';
      return {theme:config.themes[theme??0]??'',day,time,weekday:i===0?'Quinta-feira':'Domingo',at:`${day}T${time}:00-03:00`};
    })};
  });
}