import { createFileRoute } from '@tanstack/react-router';
import { PastorPage } from '@/components/pastor-page';
import { pageHead } from '@/lib/ministry';
export const Route = createFileRoute('/_authenticated/administracao')({
 validateSearch: (s: {tab?:unknown;from?:unknown;to?:unknown;group?:unknown;department?:unknown}):{tab?:string;from?:string;to?:string;group?:'month'|'quarter'|'year';department?:string}=>({tab:typeof s.tab==='string'?s.tab:'visao',from:typeof s.from==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.from)?s.from:'',to:typeof s.to==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.to)?s.to:'',group:s.group==='quarter'?'quarter':s.group==='year'?'year':'month',department:typeof s.department==='string'?s.department:''}),
 head: () => pageHead('Gestão pastoral', 'Administração restrita do Ministério Deus é Vida.', '/administracao', true), component: PastorPage
});