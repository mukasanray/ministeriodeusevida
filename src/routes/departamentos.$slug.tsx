import {createFileRoute,notFound} from '@tanstack/react-router';
import {DepartmentPage} from '@/components/institutional-pages';
import {departments} from '@/lib/departments';
import {pageHead} from '@/lib/ministry';
import {publicMinistryOptions} from '@/lib/ministry.queries';
import {PageLoadError,PageNotFound} from '@/components/page-feedback';
export const Route=createFileRoute('/departamentos/$slug')({loader:async({context,params})=>{const d=departments.find(x=>x.slug===params.slug);if(!d)throw notFound();await context.queryClient.ensureQueryData(publicMinistryOptions);return d;},head:({loaderData})=>pageHead(loaderData?.name??'Departamento não encontrado',loaderData?.description??'Conheça os departamentos do Ministério Deus é Vida.',loaderData?`/departamentos/${loaderData.slug}`:'/ministerios'),component:Page,errorComponent:PageLoadError,notFoundComponent:PageNotFound});
function Page(){return <DepartmentPage slug={Route.useParams().slug}/>;}
