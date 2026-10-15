import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import {PageLoadError,PageNotFound} from '@/components/page-feedback';
export const Route = createFileRoute('/ministerios')({
  head: () => { const p = getPageInfo('ministerios'); return pageHead(p.title, p.description, '/ministerios'); },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="ministerios" />,
  errorComponent: PageLoadError,
  notFoundComponent: PageNotFound,
});
