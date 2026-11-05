import { SAVE_SUCCESS } from '@/lib/forms';
import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from './ui/button';
import { departments } from '@/lib/departments';
import { memberSheetSchema, ministryFunctions } from '@/lib/member-sheet';
import { getMemberSheet, saveMemberSheet } from '@/lib/member-sheet.functions';
import { Save, Plus, X } from 'lucide-react';

function YesNo({ name, label, value }: { name: string; label: string; value?: boolean | null | undefined }) {
  return <fieldset className="form-field"><legend>{label}</legend><div className="flex flex-wrap gap-6 mt-3">{[['sim','Sim'],['nao','Não'],['','Prefiro responder depois']].map(([key,text]) => <label key={key} className="choice-row text-sm"><input type="radio" name={name} value={key} defaultChecked={value == null ? key === '' : key === (value ? 'sim' : 'nao')} />{text}</label>)}</div></fieldset>;
}
function DepartmentPicker({ name, title, initial }: { name: string; title: string; initial: string[] }) {
  const [values, setValues] = useState(initial);
  const [choice, setChoice] = useState('');
  return <fieldset className="form-field"><legend>{title}</legend><div className="flex items-center gap-2 mt-3"><select className="field-input min-w-0" aria-label={title} value={choice} onChange={e=>setChoice(e.target.value)}><option value="">Selecione um departamento</option>{departments.filter(d=>!values.includes(d.area)).map(d=><option key={d.area} value={d.area}>{d.name} — {d.area}</option>)}</select><Button type="button" variant="outline" size="icon" aria-label={`Adicionar ${title.toLowerCase()}`} disabled={!choice} onClick={()=>{setValues([...values,choice]);setChoice('');}}><Plus /></Button></div><ul className="mt-3 space-y-2">{values.map(v=><li key={v} className="flex items-center justify-between gap-3 text-sm"><input type="hidden" name={name} value={v}/><span>{departments.find(d=>d.area===v)?.name ?? v}</span><Button type="button" variant="ghost" size="icon" aria-label={`Remover ${v}`} onClick={()=>setValues(values.filter(x=>x!==v))}><X /></Button></li>)}</ul></fieldset>;
}
export function MemberSheetForm() {
  const load = useServerFn(getMemberSheet); const save = useServerFn(saveMemberSheet); const qc = useQueryClient();
  const query = useQuery({ queryKey: ['member-sheet'], queryFn: ()=>load() });
  const [busy,setBusy] = useState(false); const [status,setStatus] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(busy)return; setBusy(true); setStatus('');
    const f = new FormData(e.currentTarget);
    const bool = (name: string) => f.get(name) === 'sim' ? true : f.get(name) === 'nao' ? false : null;
    try {
      const value = memberSheetSchema.parse({ conversion_months: f.get('conversion_months') ? Number(f.get('conversion_months')) : null, conversion_other: String(f.get('conversion_other')??''), baptized: bool('baptized'), serves_now: bool('serves_now'), wants_to_serve: bool('wants_to_serve'), served_before: bool('served_before'), current_departments: f.getAll('current_departments'), previous_departments: f.getAll('previous_departments'), functions: f.getAll('functions'), other_function: String(f.get('other_function')??''), consent: f.get('consent')==='on' });
      const result=await save({ data: value }); if(!result.success)throw new Error('Salvamento não confirmado.'); await qc.invalidateQueries({queryKey:['member-sheet']}); setStatus(`${SAVE_SUCCESS} Você pode voltar e completar ou corrigir sua ficha quando quiser.`);
    } catch { setStatus('Não foi possível salvar. Confira os campos e a autorização, e tente novamente.'); } finally { setBusy(false); }
  }
  if (query.isPending) return <p role="status">Carregando sua ficha...</p>;
  if (query.error) return <div role="alert">Não foi possível carregar sua ficha.<Button variant="outline" onClick={()=>query.refetch()}>Tentar novamente</Button></div>;
  const sheet = query.data;
  return <form className="form-panel max-w-2xl" onSubmit={submit} aria-busy={busy} key={sheet?.updated_at??'new'}><h2>Minha ficha cadastral</h2><p className="section-copy">Nome completo e nascimento ficam em Meus dados. As informações abaixo podem ser preenchidas no seu tempo.</p><div className="form-field"><label htmlFor="conversion-months">Há quanto tempo aproximadamente você se converteu?</label><select className="field-input" id="conversion-months" name="conversion_months" defaultValue={sheet?.conversion_months??''}><option value="">Prefiro responder depois / outro</option>{Array.from({length:12},(_,i)=><option key={i} value={i}>{i===0?'Menos de 1 mês':`${i} ${i===1?'mês':'meses'}`}</option>)}{Array.from({length:50},(_,i)=><option key={`year-${i}`} value={(i+1)*12}>{i+1} {i===0?'ano':'anos'}</option>)}</select></div><div className="form-field"><label htmlFor="conversion-other">Outro tempo ou observação (opcional)</label><input className="field-input" id="conversion-other" name="conversion_other" maxLength={120} defaultValue={sheet?.conversion_other??''}/></div><YesNo name="baptized" label="Já é batizado?" value={sheet?.baptized}/><YesNo name="serves_now" label="Já faz a obra atualmente?" value={sheet?.serves_now}/><DepartmentPicker name="current_departments" title="Em quais departamentos atua atualmente?" initial={sheet?.current_departments??[]}/><YesNo name="wants_to_serve" label="Quer fazer a obra?" value={sheet?.wants_to_serve}/><YesNo name="served_before" label="Já fez a obra anteriormente?" value={sheet?.served_before}/><DepartmentPicker name="previous_departments" title="Em quais departamentos já atuou?" initial={sheet?.previous_departments??[]}/><fieldset className="form-field"><legend>Funções que exerce ou já exerceu</legend><div className="grid sm:grid-cols-2 gap-3 mt-3">{ministryFunctions.map(v=><label className="choice-row text-sm" key={v}><input type="checkbox" name="functions" value={v} defaultChecked={sheet?.functions.includes(v)??false}/>{v}</label>)}</div></fieldset><div className="form-field"><label htmlFor="other-function">Professor de quê? Outra função ou informação (opcional)</label><input className="field-input" id="other-function" name="other_function" maxLength={120} defaultValue={sheet?.other_function??''}/></div><p className="section-copy">As respostas são declarações pessoais para acompanhamento. Não concedem cargos, acesso pastoral nem confirmação de batismo ou membresia.</p><label className="form-check"><input name="consent" type="checkbox" required defaultChecked={sheet?.consent??false}/><span>Autorizo o uso destas informações para o cadastro e acompanhamento ministerial, conforme a política de privacidade.</span></label>{status&&<p className="form-status mt-5" role="status">{status}</p>}<Button className="mt-6" type="submit" disabled={busy}><Save/>{busy?'Salvando...':'Salvar minha ficha'}</Button></form>;
}