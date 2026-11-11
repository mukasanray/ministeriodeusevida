import { createFileRoute } from '@tanstack/react-router';
import { WomenTips } from '@/components/women-tips';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route=createFileRoute('/dicas-gospel-mulheres')({
 head:()=>pageHead('Dicas Gospel para Mulheres','Reflexões bíblicas, cuidado e sabedoria para mulheres, com dicas semanais e histórico.','/dicas-gospel-mulheres'),
 loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),
 component:()=> <WomenTips history/>,
});