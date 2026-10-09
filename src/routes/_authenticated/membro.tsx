import { createFileRoute } from '@tanstack/react-router';
import { MemberPage } from '@/components/member-page';
import { pageHead } from '@/lib/ministry';
export const Route = createFileRoute('/_authenticated/membro')({ head: () => pageHead('Minha caminhada', 'Seus dados, pedidos, inscrições e primeiros passos na fé.', '/membro', true), component: MemberPage });