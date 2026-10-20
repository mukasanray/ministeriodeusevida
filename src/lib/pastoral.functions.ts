import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { actionPlanSchema } from './cell-scenarios';
import { z } from 'zod';
export const getPastoralAccess=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');
 const {data,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(error)throw new Error('Não foi possível verificar sua autorização. Tente novamente.');
 const identity=await context.supabase.rpc('is_pastoral_identity');
 return {admin:Boolean(data && !identity.error && identity.data)};
});
export const saveActionPlan=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>actionPlanSchema.parse(input)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');
 const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral exige autorização e verificação em duas etapas.');
 const {id,...values}=data;
 const r=id?await context.supabase.from('action_plans').update({...values,updated_at:new Date().toISOString()}).eq('id',id).select('id').single():await context.supabase.from('action_plans').insert(values).select('id').single();
 if(r.error)throw new Error('Não foi possível salvar o plano. Confira os dados e tente novamente.');return {id:r.data.id};
});
export const deleteActionPlan=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid()}).parse(input)).handler(async({context,data})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral exige autorização e verificação em duas etapas.');
 const r=await context.supabase.from('action_plans').delete().eq('id',data.id).select('id').single();if(r.error)throw new Error('Não foi possível excluir o plano.');return {success:true};
});