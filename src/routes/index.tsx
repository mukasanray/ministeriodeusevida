import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import {PageLoadError,PageNotFound} from '@/components/page-feedback';
export const Route = createFileRoute("/")({
  head: () => pageHead('Fé, esperança e amor em Guarulhos', 'Conheça o Ministério Deus é Vida: cultos, mensagens bíblicas e uma comunidade para caminhar com você.', '/'),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicMinistryOptions),
  component: HomePage,
  errorComponent: PageLoadError,
  notFoundComponent: PageNotFound,
});
