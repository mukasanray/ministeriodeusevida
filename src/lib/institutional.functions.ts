import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { contentSchema, institutionalSchema, testimonySchema } from './institutional';
import {cleanupEditorialMedia} from './editorial-cleanup.server';

export const saveInstitution=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>institutionalSchema.parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');
  const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
  const r=await context.supabase.from('site_settings').upsert({key:'institution',value:data});if(r.error)throw new Error('Não foi possível salvar as informações.');return {success:true};
});
export const saveInstitutionalContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>contentSchema.parse(v)).handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
  const {id,...values}=data;
  const before=id?await context.supabase.from('content_items').select('image_url,media_url').eq('id',id).single():null;
  if(before?.error)throw new Error('Não foi possível carregar o conteúdo para atualização.');
  const r=id?await context.supabase.from('content_items').update({...values,updated_at:new Date().toISOString()}).eq('id',id).select('id').single():await context.supabase.from('content_items').insert(values).select('id').single();if(r.error)throw new Error('Não foi possível salvar o conteúdo.');
  const cleaned=await cleanupEditorialMedia(context.supabase,[before?.data?.image_url??'',before?.data?.media_url??'']);return {id:r.data.id,cleaned};
});
export const deleteInstitutionalContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');const r=await context.supabase.from('content_items').delete().eq('id',data.id).select('id,image_url,media_url').single();if(r.error)throw new Error('Não foi possível excluir o conteúdo.');const cleaned=await cleanupEditorialMedia(context.supabase,[r.data.image_url,r.data.media_url]);return {success:true,cleaned};
});
export const getTestimoniesForReview=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');const r=await context.supabase.from('testimony_submissions').select('*').order('created_at',{ascending:false}).limit(100);if(r.error)throw new Error('Não foi possível carregar os relatos.');return r.data;
});
export const submitTestimony=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>testimonySchema.parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const r=await context.supabase.from('testimony_submissions').insert({...data,public_name:data.anonymous?'':data.public_name,user_id:context.userId,status:'pendente'}).select('id').single();if(r.error)throw new Error('Não foi possível enviar seu testemunho.');return {id:r.data.id};
});
export const getOwnTestimonies=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');const r=await context.supabase.from('testimony_submissions').select('*').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(100);if(r.error)throw new Error('Não foi possível carregar seus relatos.');return r.data;
});
export const removeOwnTestimony=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const r=await context.supabase.from('testimony_submissions').delete().eq('id',data.id).eq('user_id',context.userId).select('id').single();if(r.error)throw new Error('Não foi possível retirar o relato.');return {success:true};
});
export const reviewTestimony=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),status:z.enum(['aprovado','recusado','retirado']),featured:z.boolean()}).parse(v)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
 const source=await context.supabase.from('testimony_submissions').select('*').eq('id',data.id).single();if(source.error||!source.data.publication_consent)throw new Error('Consentimento de publicação necessário.');
 const change=await context.supabase.from('testimony_submissions').update({status:data.status}).eq('id',data.id);if(change.error)throw new Error('Não foi possível revisar o relato.');
 const s=source.data;const r=data.status==='aprovado'?await context.supabase.from('published_testimonies').upsert({id:s.id,title:s.title,story:s.story,category:s.category,public_name:s.anonymous?'':s.public_name,featured:data.featured}):await context.supabase.from('published_testimonies').delete().eq('id',s.id);if(r.error)throw new Error('Não foi possível atualizar a publicação. Tente novamente.');return {success:true};
});