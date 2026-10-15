import {PageLoadError,PageNotFound} from '@/components/page-feedback';
import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route = createFileRoute('/programacao')({
  head: () => { const p = getPageInfo('programacao'); return pageHead(p.title, p.description, '/programacao'); },
  errorComponent: PageLoadError,
  notFoundComponent: PageNotFound,
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="programacao" />,
});
