import {PageLoadError,PageNotFound} from '@/components/page-feedback';
import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route = createFileRoute('/rosh-hashana')({
  head: () => { const p = getPageInfo('rosh-hashana'); return pageHead(p.title, p.description, '/rosh-hashana'); },
  errorComponent: PageLoadError,
  notFoundComponent: PageNotFound,
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="rosh-hashana" />,
});
