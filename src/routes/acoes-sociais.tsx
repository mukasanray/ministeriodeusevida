import { createFileRoute } from '@tanstack/react-router';
import { SocialPage } from '@/components/institutional-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { PageLoadError,PageNotFound } from '@/components/page-feedback';
export const Route=createFileRoute('/acoes-sociais')({head:()=>pageHead('Ações Sociais','Doações de alimentos e roupas para apoiar pessoas e famílias.','/acoes-sociais'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:SocialPage,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
