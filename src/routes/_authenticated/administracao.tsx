import { createFileRoute } from '@tanstack/react-router';
import { PastorPage } from '@/components/pastor-page';
import { pageHead } from '@/lib/ministry';
export const Route = createFileRoute('/_authenticated/administracao')({ head: () => pageHead('Gestão pastoral', 'Administração restrita do Ministério Deus é Vida.', '/administracao', true), component: PastorPage });