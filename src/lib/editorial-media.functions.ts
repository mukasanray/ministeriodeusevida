import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { editorialBucket, editorialPath } from './editorial-media';
export const previewEditorialMedia=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({url:z.string().url()}).parse(v)).handler(async({data,context})=>{
  const allowed=await context.supabase.rpc('is_pastor'); if(allowed.error||!allowed.data)throw new Error('Acesso pastoral com autenticador necessário.');
  const path=editorialPath(data.url); if(!path)return {url:data.url};
  const result=await context.supabase.storage.from(editorialBucket).createSignedUrl(path,600);
  if(result.error)throw new Error('Não foi possível carregar a prévia.');return {url:result.data.signedUrl};
});
export const discardEditorialMedia=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({url:z.string().url()}).parse(v)).handler(async({data,context})=>{
  const allowed=await context.supabase.rpc('is_pastor');if(allowed.error||!allowed.data)throw new Error('Acesso pastoral com autenticador necessário.');
  const path=editorialPath(data.url);if(!path)return {removed:false};
  const references=await context.supabase.from('content_items').select('id').or(`image_url.eq.${data.url},media_url.eq.${data.url}`).limit(1);
  if(references.error)throw new Error('Não foi possível conferir o arquivo.');if(references.data.length)return {removed:false};
  const result=await context.supabase.storage.from(editorialBucket).remove([path]);if(result.error)throw new Error('Não foi possível remover o arquivo.');return {removed:true};
});