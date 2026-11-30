import { z } from 'zod';

const text = z.string().trim().min(3).max(180);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(Date.parse(v)) && new Date(`${v}T12:00:00Z`).toISOString().slice(0,10) === v);
export const serviceSlotSchema = z.object({ id:z.string().min(1).max(80), name:text, theme:text, weekday:z.number().int().min(0).max(6), time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/) });
export const serviceRotationSchema = z.object({
  version:z.literal(2), anchor:day, startWeek:z.number().int().min(1).max(4), inverted:z.boolean(),
  themes:z.array(text).min(1).max(80),
  weeks:z.array(z.object({label:z.string().trim().min(3).max(80), services:z.array(serviceSlotSchema).min(1).max(8)})).length(4),
  overrides:z.array(z.object({key:z.string().min(1),originalAt:z.string().datetime({offset:true}),at:z.string().datetime({offset:true}),name:text,theme:text})).max(300),
}).superRefine((v,c)=>{v.weeks.forEach(w=>{if(new Set(w.services.map(s=>s.id)).size!==w.services.length)c.addIssue({code:'custom',message:'Cultos duplicados na semana.'});w.services.forEach(s=>{if(!v.themes.includes(s.theme))c.addIssue({code:'custom',message:'Selecione um tema cadastrado.'});});});if(new Set(v.overrides.map(o=>o.key)).size!==v.overrides.length)c.addIssue({code:'custom',message:'Ajustes duplicados.'});});
export type ServiceRotationConfig=z.infer<typeof serviceRotationSchema>;
export type RotationRevision={id:string;effective_at:string;config:unknown};
export type ScheduledService={key:string;at:string;originalAt:string;name:string;theme:string;cycle:number;label:string;weekStart:string};
export const initialServiceRotation:ServiceRotationConfig={version:2,anchor:'2026-11-18',startWeek:2,inverted:true,
 themes:['Culto da Prosperidade','Minha Família nas Mãos de Deus','Libertação e Cura Divina','Busca ao Espírito Santo'],
 weeks:[['SEMANA 1 · REINÍCIO DO CICLO',0,1],['SEMANA 2',2,3],['SEMANA 3 · CICLO INVERTIDO',1,0],['SEMANA 4 · CICLO INVERTIDO',3,2]].map(([label,a,b])=>({label:String(label),services:[a,b].map((t,i)=>({id:i===0?'quinta':'domingo',name:'Culto',theme:['Culto da Prosperidade','Minha Família nas Mãos de Deus','Libertação e Cura Divina','Busca ao Espírito Santo'][Number(t)]??'',weekday:i===0?4:0,time:i===0?'19:30':'09:00'}))})),overrides:[]};
const DAY=86400000,WEEK=7*DAY;
export const saoPauloDay=(now:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const noon=(v:string)=>Date.parse(`${v}T12:00:00Z`);
const isoDay=(v:number)=>new Date(v).toISOString().slice(0,10);
export function mondayOf(day:string){const t=noon(day),d=new Date(t).getUTCDay();return isoDay(t-((d+6)%7)*DAY);}
export function readServiceRotation(config:unknown){return serviceRotationSchema.parse(config);}
export function scheduleServices(revisions:RotationRevision[],from:string,to:string):ScheduledService[]{
 const ordered=[...revisions].sort((a,b)=>Date.parse(a.effective_at)-Date.parse(b.effective_at));
 const rows:ScheduledService[]=[];
 ordered.forEach((rev,r)=>{const c=readServiceRotation(rev.config),base=noon(mondayOf(c.anchor));
  // Scan the requested weeks, plus weeks containing individually moved services.
  const starts=new Set<number>();for(let t=noon(mondayOf(from));t<=noon(to);t+=WEEK)starts.add(t);
  c.overrides.forEach(o=>{if(o.at.slice(0,10)>=from&&o.at.slice(0,10)<=to)starts.add(noon(mondayOf(o.originalAt.slice(0,10))));});
  starts.forEach(t=>{if(t<base)return;const cycle=((Math.floor((t-base)/WEEK)+c.startWeek-1)%4+4)%4,index= !c.inverted&&cycle>=2?cycle-2:cycle,w=c.weeks[index];if(!w)return;
   w.services.forEach(s=>{const d=isoDay(t+((s.weekday+6)%7)*DAY);if(d<c.anchor)return;const originalAt=`${d}T${s.time}:00-03:00`,key=`${isoDay(t)}:${cycle+1}:${s.id}`;
    const atTime=Date.parse(originalAt),next=ordered[r+1];if(atTime<Date.parse(rev.effective_at)||(next&&atTime>=Date.parse(next.effective_at)))return;
    const o=c.overrides.find(o=>o.key===key),at=o?.at??originalAt;if(at.slice(0,10)<from||at.slice(0,10)>to)return;
    rows.push({key,originalAt,at,name:o?.name??s.name,theme:o?.theme??s.theme,cycle:cycle+1,label:c.weeks[cycle]?.label??w.label,weekStart:isoDay(t)});
   });
  });
 });return rows.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
}
export function rotationWindow(revisions:RotationRevision[],now:Date,historyWeeks=8){
 const current=mondayOf(saoPauloDay(now)),start=noon(current);
 const rows=scheduleServices(revisions,isoDay(start-historyWeeks*WEEK),isoDay(start+5*WEEK));
 return {current,next:rows.find(s=>Date.parse(s.at)>now.getTime()),upcoming:rows.filter(s=>s.weekStart>=current),history:rows.filter(s=>Date.parse(s.at)<=now.getTime())};
}
export function futureRotation(config:ServiceRotationConfig,now:Date){return {...config,overrides:config.overrides.filter(o=>Date.parse(o.originalAt)>now.getTime()&&Date.parse(o.at)>now.getTime())};}

// The fallback is a preview, not a pastor-published revision.
export function rotationForDisplay(revisions:RotationRevision[]){
 return revisions.length?revisions:[{id:'unpublished-preview',effective_at:`${initialServiceRotation.anchor}T00:00:00-03:00`,config:initialServiceRotation}];
}