import {PageLoadError,PageNotFound} from '@/components/page-feedback';
import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route = createFileRoute('/apoie-nos')({
  head: () => { const p = getPageInfo('apoie-nos'); return pageHead(p.title, p.description, '/apoie-nos'); },
  errorComponent: PageLoadError,
  notFoundComponent: PageNotFound,
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="apoie-nos" />,
});
