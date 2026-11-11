export interface QuizAttempt {
  current: number;
  score: number;
  correctCount: number;
  picked: number | null;
  lives: number;
  exhausted: boolean;
}

export const newQuizAttempt = (): QuizAttempt => ({
  current: 0, score: 0, correctCount: 0, picked: null, lives: 3, exhausted: false,
});

export type QuizAction =
  | { type: 'answer'; option: number; correct: boolean; points: number }
  | { type: 'next' }
  | { type: 'restart' };

export function quizAttemptReducer(state: QuizAttempt, action: QuizAction): QuizAttempt {
  if (action.type === 'restart') return newQuizAttempt();
  if (state.exhausted) return state;
  if (action.type === 'next') {
    return state.picked === null ? state : { ...state, current: state.current + 1, picked: null };
  }
  if (state.picked !== null) return state;
  const lives = action.correct ? state.lives : Math.max(0, state.lives - 1);
  return {
    ...state, picked: action.option, lives, exhausted: lives === 0,
    score: state.score + (action.correct ? action.points : 0),
    correctCount: state.correctCount + (action.correct ? 1 : 0),
  };
}