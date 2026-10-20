import {createFileRoute} from '@tanstack/react-router';
import {CommunicationsPage} from '@/components/communications';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {pageHead} from '@/lib/ministry';
export const Route=createFileRoute('/recados')({head:()=>pageHead('Recados Importantes','Comunicados oficiais do Ministério Deus é Vida.','/recados'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:()=> <CommunicationsPage kind="aviso"/>});