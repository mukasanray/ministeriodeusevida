import {createFileRoute} from '@tanstack/react-router';
import {CommunicationsPage} from '@/components/communications';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {pageHead} from '@/lib/ministry';
export const Route=createFileRoute('/galeria-videos')({head:()=>pageHead('Galeria de Vídeos','Vídeos da comunidade compartilhados com autorização.','/galeria-videos'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:()=> <CommunicationsPage kind="galeria-videos"/>});