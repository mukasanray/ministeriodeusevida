import {createFileRoute} from '@tanstack/react-router';
import {CommunicationsPage} from '@/components/communications';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {pageHead} from '@/lib/ministry';
export const Route=createFileRoute('/pao-diario')({head:()=>pageHead('Pão Diário','Mensagens, vídeos e áudios pastorais do Ministério Deus é Vida.','/pao-diario'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:()=> <CommunicationsPage kind="pao-diario"/>});