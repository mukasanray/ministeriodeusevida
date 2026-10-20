import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';

export const Route=createFileRoute('/api/public/weekly-pastoral-summary')({
 server:{handlers:{POST:async({request})=>{
  const denied=await authenticateCronRequest(request);if(denied)return denied;
  const req=request as Request&{waitUntil?:(work:Promise<unknown>)=>void};
  if(!req.waitUntil)return new Response('Execução automática indisponível.',{status:503,headers:{'Cache-Control':'no-store'}});
  const {generateWeeklySummary}=await import('@/lib/weekly-summary.server');
  req.waitUntil(generateWeeklySummary().catch(()=>{console.error('Falha na execução do resumo semanal pastoral.');}));
  return Response.json({accepted:true},{status:202,headers:{'Cache-Control':'no-store'}});
 }}}
});