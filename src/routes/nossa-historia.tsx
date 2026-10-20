import { createFileRoute } from '@tanstack/react-router';
import { HistoryPage } from '@/components/institutional-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { PageLoadError,PageNotFound } from '@/components/page-feedback';
export const Route=createFileRoute('/nossa-historia')({head:()=>pageHead('Nossa História','Desde 2010 em Guarulhos: até aqui nos ajudou o Senhor. Conheça a história do Ministério Deus é Vida.','/nossa-historia'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:HistoryPage,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
