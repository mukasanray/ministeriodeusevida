import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {CalendarDays} from 'lucide-react';
import {serviceRotationOptions} from '@/lib/service-rotation.queries';
import {rotationWindow,rotationForDisplay,readServiceRotation,type ScheduledService} from '@/lib/service-rotation';
import {ServiceRotationEditor} from './service-rotation-editor';
import {Button} from './ui/button';

function Service({service,now}:{service:ScheduledService;now:Date}){
 const date=new Date(service.at),done=date.getTime()<=now.getTime();
 return <div className="rotation-service"><strong>{date.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'long'})} · {date.toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'}).replace(':','h')}</strong><span>{date.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})} · {done?'Realizado':'Programado'}</span><h3>{service.theme}</h3><p className="text-sm text-muted-foreground mb-0">{service.name}</p></div>;
}
export function ServiceRotation(){
 const query=useQuery(serviceRotationOptions),[now,setNow]=useState<Date|null>(null),[historyWeeks,setHistoryWeeks]=useState(8);
 useEffect(()=>{const update=()=>setNow(new Date());update();const t=setInterval(update,1000);globalThis.window.addEventListener('focus',update);return()=>{clearInterval(t);globalThis.window.removeEventListener('focus',update);};},[]);
 const revisions=query.data??[],latest=revisions.at(-1),window=now?rotationWindow(rotationForDisplay(revisions),now,historyWeeks):null;
 const groups=window?Array.from(new Set(window.upcoming.map(s=>s.weekStart))).slice(0,4).map(start=>({start,services:window.upcoming.filter(s=>s.weekStart===start)})):[];
 return <section className="service-rotation" aria-label="Escala de Rotatividade dos Cultos"><div className="eyebrow">PROGRAMAÇÃO ROTATIVA · {latest?'PUBLICADA':'MODELO INICIAL NÃO PUBLICADO'}</div><h2 className="section-title">Escala de Rotatividade dos Cultos</h2>
 {latest&&<p className="text-sm text-muted-foreground">Ciclo iniciado em {new Date(`${readServiceRotation(latest.config).anchor}T12:00:00Z`).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})}</p>}
 {query.isPending?<p>Carregando programação…</p>:query.error?<p role="alert">Não foi possível carregar a escala. <Button variant="outline" onClick={()=>void query.refetch()}>Tentar novamente</Button></p>:window&&now&&<>
 {!latest&&<p>Modelo inicial — aguardando a primeira publicação pastoral.</p>}
 {window.next&&<div className="rotation-next"><CalendarDays/><div className="min-w-0"><span className="eyebrow">PRÓXIMO CULTO</span><h3>{window.next.theme}</h3><p className="mb-0">{new Date(window.next.at).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'long'})} · {new Date(window.next.at).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})} · {new Date(window.next.at).toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'}).replace(':','h')}</p></div></div>}
 <div className="rotation-grid">{groups.map(w=><article className={`content-card min-w-0 ${w.start===window.current?'border-primary':''}`} key={w.start}><div className="eyebrow">{w.services[0]?.label}{w.start===window.current?' · ATUAL':''}</div>{w.services.map(s=><Service key={s.key} service={s} now={now}/>)}</article>)}</div>
 {latest&&<details className="mt-5"><summary className="cursor-pointer font-semibold">Histórico de cultos anteriores ({window.history.length})</summary><div className="rotation-grid mt-4">{[...window.history].reverse().map(s=><article key={s.key} className="content-card min-w-0"><div className="eyebrow">{s.label}</div><Service service={s} now={now}/></article>)}</div>{!window.history.length&&<p className="mt-3 text-sm text-muted-foreground">Nenhum culto anterior neste período.</p>}<Button variant="link" onClick={()=>setHistoryWeeks(n=>n+12)}>Ver períodos anteriores</Button></details>}
 <ServiceRotationEditor revisions={revisions}/></>}
 </section>;
}