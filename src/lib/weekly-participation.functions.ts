import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { z } from 'zod';
import { pollSchema, rotationSchema } from './weekly-participation';

export const getPublicPolls=createServerFn({method:'GET'}).handler(async()=>{
  const key=process.env['SUPABASE_PUBLISHABLE_KEY'],url=process.env['SUPABASE_URL'];
  if(!key||!url)throw new Error('Votações temporariamente indisponíveis.');
  setResponseHeader('Cache-Control','no-store');
  const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_'))h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
  await client.rpc('ensure_weekly_sermon_poll');
  const r=await client.from('sermon_polls').select('*').order('opens_at',{ascending:false}).limit(30);
  if(r.error)throw new Error('Não foi possível carregar as votações.');
  return Promise.all(r.data.map(async p=>{const c=await client.rpc('sermon_poll_results',{p_id:p.id});if(c.error)throw new Error('Não foi possível consultar resultados.');return {...p,counts:Array.isArray(c.data)?c.data.map(Number):null};}));
});
export const getMyPolls=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  setResponseHeader('Cache-Control','no-store');
  await context.supabase.rpc('ensure_weekly_sermon_poll');
  const r=await context.supabase.from('sermon_polls').select('*').order('opens_at',{ascending:false}).limit(100);
  if(r.error)throw new Error('Não foi possível carregar as votações.');
  return Promise.all(r.data.map(async p=>{
    const [v,c]=await Promise.all([context.supabase.from('sermon_votes').select('option_index').eq('poll_id',p.id).eq('user_id',context.userId).maybeSingle(),context.supabase.rpc('sermon_poll_results',{p_id:p.id})]);
    if(v.error||c.error)throw new Error('Não foi possível consultar sua participação.');
    return {...p,vote:v.data?.option_index??null,counts:Array.isArray(c.data)?c.data.map(Number):null};
  }));
});
export const castSermonVote=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({poll_id:z.string().uuid(),option_index:z.number().int().min(0).max(2)}).parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');
  const r=await context.supabase.from('sermon_votes').insert({...data,user_id:context.userId});
  if(r.error)throw new Error(r.error.code==='23505'?'Você já participou desta votação.':'A votação foi encerrada ou sua conta ainda precisa de confirmação.');
  return {success:true};
});
export const saveSermonPoll=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>pollSchema.parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');const a=await context.supabase.rpc('is_pastor');if(a.error||!a.data)throw new Error('Acesso pastoral com autenticador necessário.');
  const {id,...values}=data;
  const r=id?await context.supabase.from('sermon_polls').update(values).eq('id',id).select('id').single():await context.supabase.from('sermon_polls').insert(values).select('id').single();
  if(r.error)throw new Error('Não foi possível salvar. Temas com votos não podem ser alterados, nem votações encerradas reabertas.');return {id:r.data.id};
});
export const deleteSermonPoll=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');const a=await context.supabase.rpc('is_pastor');if(a.error||!a.data)throw new Error('Acesso pastoral necessário.');
  const r=await context.supabase.from('sermon_polls').delete().eq('id',data.id).select('id').single();if(r.error)throw new Error('Não foi possível excluir a votação.');return {success:true};
});
export const saveServiceRotation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>rotationSchema.parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');const a=await context.supabase.rpc('is_pastor');if(a.error||!a.data)throw new Error('Acesso pastoral necessário.');
  const r=await context.supabase.from('site_settings').upsert({key:'service_rotation',value:data});if(r.error)throw new Error('Não foi possível salvar a escala.');return {success:true};
});
const pastorGuard=async(supabase:{rpc:(n:'is_pastor')=>PromiseLike<{data:unknown;error:unknown}>})=>{const a=await supabase.rpc('is_pastor');if(a.error||!a.data)throw new Error('Acesso pastoral com autenticador necessário.');};
const themeText=z.string().trim().min(3,'O tema precisa de ao menos 3 caracteres.').max(180);
export const getSermonThemeAdmin=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  setResponseHeader('Cache-Control','no-store');
  const a=await context.supabase.rpc('is_pastor');if(a.error||!a.data)return {isPastor:false,themes:[]};
  const r=await context.supabase.from('sermon_themes').select('id,theme,active,last_used_at,display_order').order('display_order').order('theme');
  if(r.error)throw new Error('Não foi possível carregar os temas.');return {isPastor:true,themes:r.data};
});
export const saveSermonTheme=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid().optional(),theme:themeText,active:z.boolean(),display_order:z.number().int().min(0).max(100000).optional()}).parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');await pastorGuard(context.supabase);
  const values={theme:data.theme,active:data.active,...(data.display_order===undefined?{}:{display_order:data.display_order})};
  const r=data.id?await context.supabase.from('sermon_themes').update(values).eq('id',data.id).select('id').single():await context.supabase.from('sermon_themes').insert(values).select('id').single();
  if(r.error)throw new Error(r.error.code==='23505'?'Este tema já está na lista.':'Não foi possível salvar o tema.');return {id:r.data.id};
});
export const deleteSermonTheme=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');await pastorGuard(context.supabase);
  const r=await context.supabase.from('sermon_themes').delete().eq('id',data.id).select('id').single();if(r.error)throw new Error('Não foi possível excluir o tema.');return {success:true};
});
export const replaceSermonPollOption=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({poll_id:z.string().uuid(),index:z.number().int().min(0).max(2),theme:themeText}).parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');await pastorGuard(context.supabase);
  const r=await context.supabase.rpc('replace_sermon_poll_option',{p_poll:data.poll_id,p_index:data.index,p_theme:data.theme});
  if(r.error)throw new Error(/distintos/.test(r.error.message)?'Este tema já está na votação.':'Não foi possível trocar o tema. Votações encerradas não podem ser alteradas.');return {success:true};
});
export const updateSermonPollPeriod=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({poll_id:z.string().uuid(),opens_at:z.string().datetime(),closes_at:z.string().datetime()}).refine(v=>v.closes_at>v.opens_at,'O encerramento deve ser posterior à abertura.').parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');await pastorGuard(context.supabase);
  const r=await context.supabase.from('sermon_polls').update({opens_at:data.opens_at,closes_at:data.closes_at}).eq('id',data.poll_id).select('id').single();
  if(r.error)throw new Error('Não foi possível alterar o período. Votações encerradas não podem ser alteradas.');return {success:true};
});
