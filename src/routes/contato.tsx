import { createFileRoute } from '@tanstack/react-router';
import { PublicPage, getPageInfo } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
export const Route = createFileRoute('/contato')({
  head: () => { const p = getPageInfo('contato'); return pageHead(p.title, p.description, '/contato'); },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: () => <PublicPage slug="contato" />,
});
