import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createServerFn } from '@tanstack/react-start';
import { getCookie,getRequest,setCookie,setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { demoPersonSchema } from './demo-dashboard';

export const readDemo=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso exclusivo da liderança autorizada, com verificação em duas etapas.');
 setResponseHeader('Cache-Control','no-store');const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');
 const token=getCookie('ministry-demo');let session:string|null=null;
 if(token){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');const r=await db.from('demo_sessions').select('id').eq('capability_hash',hash).single();session=r.data?.id??null;}
 const r=session?await db.from('demo_people').select('id,name,category,department,joined_on').eq('session_id',session):await db.from('demo_people').select('id,name,category,department,joined_on').is('session_id',null);
 if(r.error)throw new Error('Não foi possível carregar a demonstração.');return {rows:r.data.map(x=>({...x,category:x.category as 'membro'|'visitante'})),personal:Boolean(session)};
});
export const changeDemo=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.discriminatedUnion('action',[z.object({action:z.literal('save'),person:demoPersonSchema}),z.object({action:z.literal('delete'),id:z.string().uuid()}),z.object({action:z.literal('clear')})]).parse(v)).handler(async({data,context})=>{
 const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso exclusivo da liderança autorizada, com verificação em duas etapas.');
 setResponseHeader('Cache-Control','no-store');const request=getRequest();const origin=request.headers.get('origin');if(origin&&new URL(origin).host!==new URL(request.url).host)throw new Error('Solicitação não permitida.');const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');let token=getCookie('ministry-demo');let session:string|undefined;
 if(token){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');const r=await db.from('demo_sessions').select('id').eq('capability_hash',hash).single();session=r.data?.id;}
 if(!session){
  if(data.action!=='save'||data.person.id)throw new Error('Os exemplos iniciais são somente para consulta. Adicione seu primeiro registro de teste.');
  token=crypto.randomUUID()+crypto.randomUUID();const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');const r=await db.from('demo_sessions').insert({capability_hash:hash}).select('id').single();if(r.error)throw new Error('Não foi possível iniciar o teste.');session=r.data.id;setCookie('ministry-demo',token,{httpOnly:true,secure:new URL(request.url).protocol==='https:',sameSite:'strict',path:'/',maxAge:604800});
 }
 if(data.action==='save'&&!data.person.id){const count=await db.from('demo_people').select('id',{count:'exact',head:true}).eq('session_id',session);if(count.error)throw new Error('Não foi possível verificar seus testes.');if((count.count??0)>=100)throw new Error('Limite de registros de teste atingido. Limpe seus testes para continuar.');}
 if(data.action==='save'){const {id,...person}=data.person;const r=id?await db.from('demo_people').update(person).eq('id',id).eq('session_id',session).select('id').single():await db.from('demo_people').insert({...person,session_id:session}).select('id').single();if(r.error)throw new Error('Não foi possível salvar o registro de teste.');}
 else if(data.action==='delete'){const r=await db.from('demo_people').delete().eq('id',data.id).eq('session_id',session).select('id').single();if(r.error)throw new Error('Não foi possível excluir o registro.');}
 else {const r=await db.from('demo_people').delete().eq('session_id',session);if(r.error)throw new Error('Não foi possível limpar seus testes.');}
 return {success:true};
});