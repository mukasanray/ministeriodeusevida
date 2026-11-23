// Editor pastoral dos temas semanais.
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Save, Repeat } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getSermonThemeAdmin, saveSermonTheme, deleteSermonTheme, replaceSermonPollOption, updateSermonPollPeriod } from '@/lib/weekly-participation.functions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';

const toLocal=(iso:string)=>new Date(Date.parse(iso)-3*3600000).toISOString().slice(0,16);
const fromLocal=(v:string)=>new Date(`${v}:00-03:00`).toISOString();

type Poll={id:string;options:unknown;opens_at:string;closes_at:string;status:string;counts?:number[]|null};

export function SermonThemeEditor({poll,open:pollOpen}:{poll?:Poll|undefined;open:boolean}){
 const [signed,setSigned]=useState(false);
 useEffect(()=>{void supabase.auth.getUser().then(r=>setSigned(Boolean(r.data.user)));},[]);
 const admin=useServerFn(getSermonThemeAdmin),save=useServerFn(saveSermonTheme),remove=useServerFn(deleteSermonTheme),replace=useServerFn(replaceSermonPollOption),period=useServerFn(updateSermonPollPeriod),qc=useQueryClient();
 const state=useQuery({queryKey:['sermon-themes'],queryFn:()=>admin(),enabled:signed,retry:false});
 const [draft,setDraft]=useState(''),[editing,setEditing]=useState<Record<string,string>>({}),[swap,setSwap]=useState<Record<number,string>>({}),[dates,setDates]=useState({opens:'',closes:''}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(poll)setDates({opens:toLocal(poll.opens_at),closes:toLocal(poll.closes_at)});},[poll?.id,poll?.opens_at,poll?.closes_at]);
 if(!state.data?.isPastor)return null;
 const themes=state.data.themes,options=poll&&Array.isArray(poll.options)?poll.options.map(String):[];
 const run=async(fn:()=>Promise<unknown>,ok:string)=>{setBusy(true);setMsg('');try{await fn();setMsg(ok);await Promise.all([qc.invalidateQueries({queryKey:['sermon-themes']}),qc.invalidateQueries({queryKey:['sermon-polls']})]);}catch(e){setMsg(e instanceof Error?e.message:'Não foi possível salvar.');}finally{setBusy(false);}};
 const move=async(index:number,direction:-1|1)=>{
  const destination=index+direction;
  if(destination<0||destination>=themes.length)return;
  const ordered=[...themes],item=ordered[index];
  if(!item)return;
  ordered.splice(index,1);ordered.splice(destination,0,item);
  await run(async()=>{for(let position=0;position<ordered.length;position++){const theme=ordered[position];if(theme)await save({data:{id:theme.id,theme:theme.theme,active:theme.active,display_order:position}});}},'Ordem dos temas atualizada. A votação e os votos não foram alterados.');
 };
 return <Dialog><DialogTrigger asChild><Button variant="outline" className="mt-4"><Pencil/>Editar temas</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Editar temas da pregação</DialogTitle><DialogDescription>Os temas ativos participam do sorteio automático semanal de três opções.</DialogDescription></DialogHeader>
 {poll&&pollOpen&&<section className="space-y-3"><h3 className="font-semibold">Votação atual</h3>{options.map((o,i)=><div key={i} className="flex flex-wrap items-center gap-2"><span className="min-w-0 flex-1"><strong>{o}</strong>{poll.counts&&<span className="text-sm text-muted-foreground"> · {poll.counts[i]??0} votos</span>}</span><select aria-label={`Substituir ${o}`} className="h-10 rounded-md border border-input bg-background px-2 text-sm" value={swap[i]??''} onChange={e=>setSwap({...swap,[i]:e.target.value})}><option value="">Trocar por…</option>{themes.filter(t=>!options.some(x=>x.toLocaleLowerCase('pt-BR')===t.theme.toLocaleLowerCase('pt-BR'))).map(t=><option key={t.id} value={t.theme}>{t.theme}</option>)}</select><Button size="sm" variant="outline" disabled={busy||!swap[i]} onClick={()=>{const n=poll.counts?.[i]??0;if(!window.confirm(`A votação está em andamento. Trocar "${o}" por "${swap[i]}"${n?` descartará ${n} voto(s) registrados neste tema`:' pode afetar os votos registrados'}. Confirmar?`))return;void run(()=>replace({data:{poll_id:poll.id,index:i,theme:swap[i]!}}),'Tema da votação substituído.').then(()=>setSwap({...swap,[i]:''}));}}><Repeat/>Trocar</Button></div>)}
 <div className="grid gap-2 sm:grid-cols-2"><label className="text-sm">Início<Input type="datetime-local" value={dates.opens} onChange={e=>setDates({...dates,opens:e.target.value})}/></label><label className="text-sm">Término<Input type="datetime-local" value={dates.closes} onChange={e=>setDates({...dates,closes:e.target.value})}/></label></div><Button size="sm" disabled={busy||!dates.opens||!dates.closes} onClick={()=>{if(dates.closes<=dates.opens){setMsg('O término deve ser posterior ao início.');return;}void run(()=>period({data:{poll_id:poll.id,opens_at:fromLocal(dates.opens),closes_at:fromLocal(dates.closes)}}),'Período atualizado.');}}><Save/>Salvar período</Button><p className="text-xs text-muted-foreground">Horário de Brasília. Votações encerradas ficam preservadas no histórico e não podem ser alteradas.</p></section>}
 <section className="space-y-3"><h3 className="font-semibold">Lista de temas ({themes.filter(t=>t.active).length} ativos)</h3>{themes.filter(t=>t.active).length<3&&<p role="alert" className="text-sm">Mantenha ao menos três temas ativos para o sorteio semanal.</p>}
 <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(draft.trim().length<3)return;void run(()=>save({data:{theme:draft,active:true,display_order:themes.reduce((max,t)=>Math.max(max,t.display_order),-1)+1}}),'Tema adicionado.').then(()=>setDraft(''));}}><Input aria-label="Novo tema" placeholder="Novo tema" value={draft} maxLength={180} onChange={e=>setDraft(e.target.value)}/><Button type="submit" disabled={busy||draft.trim().length<3}><Plus/>Adicionar</Button></form>
 <ul className="space-y-2">{themes.map((t,index)=>{const v=editing[t.id];return <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-md border border-border p-2">{v!==undefined?<Input aria-label="Texto do tema" className="min-w-0 flex-1" value={v} maxLength={180} onChange={e=>setEditing({...editing,[t.id]:e.target.value})}/>:<span className="min-w-0 flex-1">{t.theme}</span>}<label className="flex items-center gap-2 text-sm"><Switch checked={t.active} disabled={busy} onCheckedChange={a=>void run(()=>save({data:{id:t.id,theme:t.theme,active:a}}),a?'Tema ativado.':'Tema desativado.')}/>{t.active?'Ativo':'Inativo'}</label><Button size="sm" variant="outline" aria-label={`Mover ${t.theme} para cima`} disabled={busy||index===0} onClick={()=>void move(index,-1)}><ArrowUp/></Button><Button size="sm" variant="outline" aria-label={`Mover ${t.theme} para baixo`} disabled={busy||index===themes.length-1} onClick={()=>void move(index,1)}><ArrowDown/></Button>{v!==undefined?<Button size="sm" disabled={busy||v.trim().length<3} onClick={()=>void run(()=>save({data:{id:t.id,theme:v,active:t.active}}),'Tema atualizado.').then(()=>{const n={...editing};delete n[t.id];setEditing(n);})}><Save/>Salvar</Button>:<Button size="sm" variant="outline" aria-label={`Editar ${t.theme}`} onClick={()=>setEditing({...editing,[t.id]:t.theme})}><Pencil/></Button>}<Button size="sm" variant="outline" aria-label={`Excluir ${t.theme}`} disabled={busy} onClick={()=>{if(window.confirm(`Excluir o tema "${t.theme}" da lista?`))void run(()=>remove({data:{id:t.id}}),'Tema excluído.');}}><Trash2/></Button></li>;})}</ul></section>
 {msg&&<p role="status" className="form-status">{msg}</p>}</DialogContent></Dialog>;
}
