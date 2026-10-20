import { createFileRoute } from '@tanstack/react-router';
import { TestimoniesPage } from '@/components/testimonies';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { PageLoadError,PageNotFound } from '@/components/page-feedback';
export const Route=createFileRoute('/testemunhos')({head:()=>pageHead('Testemunhos de Fé','Relatos pessoais de fé e gratidão publicados com autorização e revisão.','/testemunhos'),loader:({context})=>context.queryClient.ensureQueryData(publicMinistryOptions),component:TestimoniesPage,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
