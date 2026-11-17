import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { Check, Vote, CalendarDays } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getPublicPolls, getMyPolls, castSermonVote } from '@/lib/weekly-participation.functions';
import { pollIsOpen, pollPercentages, readRotation, rotationWeeks } from '@/lib/weekly-participation';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from './ui/button';
import { SermonThemeEditor } from './sermon-theme-editor';

export function SermonVoting(){
 const get=useServerFn(getPublicPolls),mine=useServerFn(getMyPolls),vote=useServerFn(castSermonVote),qc=useQueryClient();
 const [signed,setSigned]=useState(false),[now,setNow]=useState(0),[selection,setSelection]=useState<{pollId:string;index:number}|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[history,setHistory]=useState(false);
 const submitting=useRef(false);
 const [confirmed,setConfirmed]=useState<{pollId:string;index:number}|null>(null);
 useEffect(()=>{void supabase.auth.getUser().then(r=>setSigned(Boolean(r.data.user)));setNow(Date.now());const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const rows=useQuery({queryKey:['sermon-polls',signed],queryFn:()=>signed?mine():get(),refetchInterval:15000});
 const polls=rows.data?.filter(p=>p.status!=='draft')??[];
 const active=polls.find(p=>pollIsOpen(p,now))??polls[0];
 const demo=!active&&!rows.isPending&&!rows.error;
 const themes=active&&Array.isArray(active.options)?active.options.map(String):['Fé em tempos difíceis','Família nas mãos de Deus','O poder da oração'];
 const saved=active&&'vote' in active&&typeof active.vote==='number'?active.vote:null;
 const own=saved??(confirmed?.pollId===active?.id?confirmed?.index??null:null);
 const choice=selection?.pollId===active?.id?selection?.index??null:null;
 const open=active?pollIsOpen(active,now):false;
 const counts=active?.counts,percent=counts?pollPercentages(counts):[];
 return <section className="weekly-voting" aria-labelledby="sermon-vote-title"><div className="container-site"><div className="eyebrow flex items-center gap-2"><Vote size={18}/>PREGAÇÃO DA SEMANA {demo&&'· MODELO DE EXEMPLO'}</div><h2 id="sermon-vote-title" className="section-title">Qual tema você gostaria de ouvir na próxima pregação?</h2>{rows.isPending?<p>Carregando votação…</p>:rows.error?<p role="alert">Não foi possível carregar a votação. <Button variant="outline" onClick={()=>rows.refetch()}>Tentar novamente</Button></p>:<>{active&&<p className="text-sm text-muted-foreground"><strong>{open?'Votação aberta':now>=Date.parse(active.closes_at)||active.status==='closed'?'Votação encerrada':'Abertura programada'}</strong> · {new Date(active.opens_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})} até {new Date(active.closes_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}</p>}<div className="weekly-theme-grid" role="group" aria-labelledby="sermon-vote-title">{themes.map((theme,i)=><label key={`${active?.id??'demo'}-${i}`} className="weekly-theme"><span className="flex items-center gap-4"><input type="radio" name="sermon-theme" aria-label={theme} checked={(own??choice)===i} disabled={demo||!open||own!==null||busy||!signed} onChange={()=>{if(active&&open&&own===null&&!busy&&signed)setSelection({pollId:active.id,index:i});}}/><strong>{theme}</strong></span>{counts&&<div className="mt-3"><progress max={100} value={percent[i]??0} aria-label={`${theme}: ${percent[i]??0}%`}/><p className="text-sm mt-2 mb-0">{percent[i]}% · {counts[i]} votos</p></div>}</label>)}</div>{demo?<p className="text-sm text-muted-foreground">A liderança ainda não abriu uma votação. Nenhum voto está sendo registrado neste momento.</p>:own!==null?<p role="status" className="form-status"><Check size={18}/> Sua participação está confirmada. Obrigado por votar!</p>:open&&!signed?<Button asChild><Link to="/auth">Entrar para votar</Link></Button>:open&&<Button disabled={choice===null||busy} onClick={async()=>{if(!active||choice===null||!open||own!==null||submitting.current)return;submitting.current=true;setBusy(true);setMessage('');try{await vote({data:{poll_id:active.id,option_index:choice}});setConfirmed({pollId:active.id,index:choice});setMessage('Sua participação está confirmada. Obrigado por votar!');await qc.invalidateQueries({queryKey:['sermon-polls']});}catch(e){setMessage(e instanceof Error?e.message:'Não foi possível votar.');}finally{submitting.current=false;setBusy(false);}}}><Vote/>{busy?'Registrando…':'Confirmar meu voto'}</Button>}{active&&!counts&&<p className="text-sm text-muted-foreground mt-3">{active.results_mode==='after_close'?'Resultados disponíveis no encerramento.':'Resultados disponíveis após sua participação.'}</p>}{message&&<p className="form-status" role="status">{message}</p>}<SermonThemeEditor poll={active} open={open}/>{polls.length>1&&<><Button variant="link" onClick={()=>setHistory(!history)}>Votações anteriores</Button>{history&&polls.filter(p=>p.id!==active?.id).map(p=><article key={p.id} className="content-card mt-4"><h3>{p.title}</h3><p>{new Date(p.closes_at).toLocaleDateString('pt-BR')} · {p.status==='closed'||now>=Date.parse(p.closes_at)?'Encerrada':'Programada'}</p>{Array.isArray(p.options)&&p.options.map((s,i)=><p key={i}>{String(s)} {p.counts&&`— ${p.counts[i]} votos (${pollPercentages(p.counts)[i]}%)`}</p>)}</article>)}</>}</>}</div></section>;
}

export function ServiceRotation(){
 const {data}=useSuspenseQuery(publicMinistryOptions);const value=data.settings.find(s=>s.key==='service_rotation')?.value;
 const config=readRotation(value),[now,setNow]=useState<Date|null>(null);
 useEffect(()=>{setNow(new Date());const t=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(t);},[]);
 const weeks=now?rotationWeeks(config,now):[];const next=weeks.flatMap(w=>w.services).find(s=>now&&Date.parse(s.at)>=now.getTime());
 return <section className="service-rotation" aria-label="Escala de Rotatividade dos Cultos"><div className="eyebrow">{value?'PROGRAMAÇÃO ROTATIVA':'PROGRAMAÇÃO ROTATIVA · MODELO INICIAL'}</div><h2 className="section-title">Escala de Rotatividade dos Cultos</h2>{!value&&<p className="text-sm text-muted-foreground">Ciclo inicial a partir de 09/11/2026, aguardando confirmação da liderança.</p>}{next&&<div className="rotation-next"><CalendarDays/><div><span className="eyebrow">PRÓXIMO CULTO</span><h3>{next.theme}</h3><p className="mb-0">{next.weekday} · {new Date(`${next.day}T12:00:00Z`).toLocaleDateString('pt-BR')} · {next.time.replace(':','h')}</p></div></div>}<div className="rotation-grid">{weeks.map((w,i)=><article className="content-card" key={i}><div className="eyebrow">SEMANA {w.cycle}{w.cycle>2?' · CICLO INVERTIDO':''}{i===0?' · ATUAL':''}</div>{w.services.map(s=><div key={s.day} className="rotation-service"><strong>{s.weekday} · {s.time.replace(':','h')}</strong><span>{new Date(`${s.day}T12:00:00Z`).toLocaleDateString('pt-BR')}</span><h3>{s.theme}</h3></div>)}</article>)}</div></section>;
}