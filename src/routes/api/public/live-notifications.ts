import { createFileRoute } from '@tanstack/react-router';
import {authenticateCronRequest} from '@/integrations/supabase/cron-auth';
export const Route=createFileRoute('/api/public/live-notifications')({server:{handlers:{POST:async({request})=>{
 const denied=await authenticateCronRequest(request);if(denied)return denied;
 const req=request as Request&{waitUntil?:(work:Promise<unknown>)=>void};if(!req.waitUntil)return new Response('Execução automática indisponível.',{status:503});
 const {sendLiveNotifications}=await import('@/lib/live-notifications.server');req.waitUntil(sendLiveNotifications().catch(()=>console.error('Falha no monitoramento de transmissão.')));return Response.json({accepted:true},{status:202,headers:{'Cache-Control':'no-store'}});
}}}});