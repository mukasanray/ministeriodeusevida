import {useState} from 'react';
import {useSuspenseQuery,useQueryClient} from '@tanstack/react-query';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {departments} from '@/lib/departments';
import {symbolOptions,defaultSymbols,readVisuals,type DepartmentVisual} from '@/lib/department-visuals';
import {supabase} from '@/integrations/supabase/client';
import {DepartmentSymbol} from './department-symbol';
import {Button} from './ui/button';
export function DepartmentCustomization(){
 const {data}=useSuspenseQuery(publicMinistryOptions);const qc=useQueryClient();
 const [values,setValues]=useState(()=>readVisuals(data.settings.find(x=>x.key==='department_visuals')?.value));const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const labels:Record<string,string>={music:'Música',users:'Pessoas',book:'Bíblia',mic:'Microfone',camera:'Câmera',hands:'Oração',theater:'Teatro',neutral:'Neutro'};
 function update(area:string,patch:Partial<DepartmentVisual>){setValues({...values,[area]:{symbol:defaultSymbols[area]??'neutral',color:'gold',...values[area],...patch}});}
 return <section className="mt-12"><h2 className="section-title">Símbolos dos departamentos</h2><div className="content-list">{departments.map(d=><article className="content-card" key={d.area}><DepartmentSymbol area={d.area} visual={values[d.area]}/><h3>{d.name}</h3><label>Símbolo<select className="field-input mt-2" aria-label={`Símbolo de ${d.area}`} value={values[d.area]?.symbol??defaultSymbols[d.area]??'neutral'} onChange={e=>update(d.area,{symbol:e.target.value as DepartmentVisual['symbol']})}>{symbolOptions.map(s=><option key={s} value={s}>{labels[s]??s}</option>)}</select></label><label className="block mt-4">Cor<select className="field-input mt-2" aria-label={`Cor de ${d.area}`} value={values[d.area]?.color??'gold'} onChange={e=>update(d.area,{color:e.target.value as DepartmentVisual['color']})}><option value="gold">Dourado</option><option value="blue">Azul</option><option value="green">Verde</option><option value="neutral">Neutro</option></select></label></article>)}</div><Button disabled={busy} className="mt-6" onClick={async()=>{setBusy(true);try{const r=await supabase.from('site_settings').upsert({key:'department_visuals',value:values});if(r.error)throw r.error;await qc.invalidateQueries({queryKey:['public-ministry']});setMessage('Símbolos salvos para todas as páginas.');}catch{setMessage('Não foi possível salvar. Confira sua autorização e verificação em duas etapas.');}finally{setBusy(false);}}}>{busy?'Salvando...':'Salvar símbolos'}</Button>{message&&<p className="form-status" role="status">{message}</p>}</section>;
}