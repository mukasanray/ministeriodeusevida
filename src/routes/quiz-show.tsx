import { createFileRoute } from '@tanstack/react-router';
import { QuizShow } from '@/components/quiz-show';
import { pageHead } from '@/lib/ministry';

export const Route = createFileRoute('/quiz-show')({
  head: () => pageHead('Quiz Show — Desafio Bíblico', 'Aprenda, divirta-se e desafie seus conhecimentos bíblicos em partidas individuais ou multiplayer por PIN.', '/quiz-show'),
  component: QuizShow,
});
