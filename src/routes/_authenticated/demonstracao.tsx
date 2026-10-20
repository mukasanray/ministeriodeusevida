import { createFileRoute } from '@tanstack/react-router';
import { DemoDashboard,demoOptions } from '@/components/demo-dashboard';
import { pageHead } from '@/lib/ministry';
export const Route=createFileRoute('/_authenticated/demonstracao')({head:()=>pageHead('Demonstração da gestão','Painel de teste com dados exclusivamente fictícios, separado dos cadastros oficiais.','/demonstracao',true),loader:({context})=>context.queryClient.ensureQueryData(demoOptions),component:DemoDashboard});