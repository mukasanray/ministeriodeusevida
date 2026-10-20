import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const getWeeklySummaries=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');
 if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
 const [summaries,job]=await Promise.all([context.supabase.from('weekly_pastoral_summaries').select('week_start,week_end,status,summary,metrics,generated_at').order('week_start',{ascending:false}).limit(12),context.supabase.from('weekly_pastoral_job').select('paused,reason').eq('id','weekly').maybeSingle()]);
 if(summaries.error||job.error)throw new Error('Não foi possível carregar os resumos.');return {summaries:summaries.data,job:job.data};
});
export const resumeWeeklySummaries=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');const access=await context.supabase.rpc('is_pastor');if(access.error||!access.data)throw new Error('Acesso pastoral com duas etapas necessário.');
 const r=await context.supabase.rpc('resume_weekly_pastoral_job');if(r.error)throw new Error('Não foi possível retomar.');return {success:true};
});
