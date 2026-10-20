import {createFileRoute} from '@tanstack/react-router';
import {CommunicationsPage} from '@/components/communications';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {pageHead} from '@/lib/ministry';
export const Route=createFileRoute('/galeria')({head:()=>pageHead('Galeria de Fotos','Momentos da comunidade compartilhados com autorização.','/galeria'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:()=> <CommunicationsPage kind="galeria"/>});