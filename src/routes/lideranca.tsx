import { createFileRoute } from '@tanstack/react-router';
import { LeadershipPage } from '@/components/institutional-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { PageLoadError,PageNotFound } from '@/components/page-feedback';
export const Route=createFileRoute('/lideranca')({head:()=>pageHead('Nossa Liderança','Conheça os pastores Saulo e Fabíola Ramos e Samuel e Daiane Ramos.','/lideranca'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:LeadershipPage,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
