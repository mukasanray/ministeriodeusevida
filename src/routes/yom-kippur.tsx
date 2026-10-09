import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route = createFileRoute('/yom-kippur')({
  head: () => { const p = getPageInfo('yom-kippur'); return pageHead(p.title, p.description, '/yom-kippur'); },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="yom-kippur" />,
});
