export type ChurchEvent = { id: string; title: string; description: string; category: string; date: string | null; location: string; recurrence?: string; end?: string | null };
export function nthSunday(year:number, month:number, nth:number): string {
  const day=1+(7-new Date(Date.UTC(year,month,1)).getUTCDay())%7+(nth-1)*7;
  return `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}
export function saoPauloDate(now=new Date()):string {return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
export function recurringEvents(year:number,month:number,address:string):ChurchEvent[]{return [
  {id:`ceia-${year}-${month}`,title:'Santa Ceia',description:'Todo segundo domingo do mês. Campanha do Alimento na reunião mais importante do mês.',category:'Celebrações',date:nthSunday(year,month,2),location:address,recurrence:'RRULE:FREQ=MONTHLY;BYDAY=2SU'},
  {id:`cafe-${year}-${month}`,title:'Café com Jesus',description:'Todo terceiro domingo do mês.',category:'Comunhão',date:nthSunday(year,month,3),location:address,recurrence:'RRULE:FREQ=MONTHLY;BYDAY=3SU'},
];}
export const preparingEvents:ChurchEvent[]=['Festa dos Jovens','Encontro de Casais','Encontro de Varões','Encontro de Mulheres — Adoradoras Fortes e Vencedoras'].map((title,i)=>({id:`preparing-${i}`,title,description:i===3?'Comunhão, ensino bíblico e cuidado entre mulheres. Data e horário serão divulgados pela liderança.':'Programação em preparação. Data e horário serão divulgados pela liderança.',category:'Encontros',date:null,location:''}));
export function eventCalendarUrl(event:ChurchEvent):string|null{
  if(!event.date)return null;
  const allDay=event.date.length===10;
  let dates:string;
  if(allDay){const start=new Date(`${event.date}T00:00:00Z`);const end=new Date(start);end.setUTCDate(end.getUTCDate()+1);dates=`${event.date.replaceAll('-','')}/${end.toISOString().slice(0,10).replaceAll('-','')}`;}
  else {const start=new Date(event.date);if(Number.isNaN(start.getTime()))return null;const end=event.end?new Date(event.end):new Date(start.getTime()+60*60*1000);const stamp=(d:Date)=>d.toISOString().replaceAll('-','').replaceAll(':','').replace('.000','');dates=`${stamp(start)}/${stamp(end)}`;}
  const p=new URLSearchParams({action:'TEMPLATE',text:event.title,details:event.description,dates,location:event.location,ctz:'America/Sao_Paulo'});
  if(event.recurrence)p.set('recur',event.recurrence);
  return `https://calendar.google.com/calendar/render?${p}`;
}