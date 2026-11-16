import { z } from 'zod';
import { QUIZ_QUESTIONS, PRIZE_SCORE, questionsByLevel, scoreForAnswer } from './bible-fun';

export const quizSubmissionSchema = z.object({
  nickname: z.string().trim().min(2).max(40),
  age_group: z.enum(['crianca', 'adolescente', 'adulto']),
  is_public: z.boolean(),
  seed: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  answers: z.array(z.number().int().min(0).max(3)).min(1).max(100),
  duration_seconds: z.number().int().min(1).max(86400),
}).strict();

// The public submission accepts answers, never a claimed score or database fields.
export function validatedQuizResult(input: unknown) {
  const data = quizSubmissionSchema.parse(input);
  const questions = questionsByLevel(QUIZ_QUESTIONS, data.seed);
  if (data.answers.length > questions.length) throw new Error('Partida inválida.');
  let score = 0;
  let correctCount = 0;
  let mistakes = 0;
  data.answers.forEach((answer, index) => {
    const question = questions[index]!;
    if (answer >= question.options.length) throw new Error('Resposta inválida.');
    const correct = answer === question.answer;
    if (correct) correctCount++;
    else mistakes++;
    if (mistakes >= 3) throw new Error('Tentativa interrompida não entra no ranking.');
    score += scoreForAnswer(question, correct);
  });
  if (data.answers.length !== questions.length && score < PRIZE_SCORE) {
    throw new Error('Conclua a partida antes de registrar o resultado.');
  }
  return {
    nickname: data.nickname,
    age_group: data.age_group,
    is_public: data.is_public,
    duration_seconds: data.duration_seconds,
    score,
    correct_count: correctCount,
  };
}