import { createFileRoute } from '@tanstack/react-router';
import { ChurchHub } from '@/components/institutional-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { PageLoadError,PageNotFound } from '@/components/page-feedback';
export const Route=createFileRoute('/igreja')({head:()=>pageHead('Igreja','História, liderança, departamentos, eventos e ações do Ministério Deus é Vida.','/igreja'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:ChurchHub,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
