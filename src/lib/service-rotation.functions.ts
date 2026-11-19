import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { serviceRotationSchema } from './service-rotation';

export const getRotationEditorAccess=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');
 const a=await context.supabase.rpc('is_pastor');return {allowed:!a.error&&a.data===true};
});
export const savePermanentRotation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator((v:unknown)=>z.object({expected:z.string().uuid().nullable(),config:serviceRotationSchema}).parse(v))
 .handler(async({context,data})=>{
  setResponseHeader('Cache-Control','no-store');
  const a=await context.supabase.rpc('is_pastor');if(a.error||!a.data)throw new Error('Acesso pastoral com autenticador necessário.');
  const r=await context.supabase.rpc('save_rotation_revision',{p_config:data.config,p_expected:data.expected??undefined});
  if(r.error)throw new Error(r.error.message.includes('Atualize')?'A programação mudou. Atualize a página antes de salvar.':'Não foi possível salvar. Ajustes individuais precisam ser futuros.');
  return {id:r.data};
 });