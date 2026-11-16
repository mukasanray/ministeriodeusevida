import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { validatedQuizResult } from './quiz-submission';

// Intentionally public: visitors can play without creating a member account.
// Only a validated result projection reaches the privileged write client.
export const submitQuizResult = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => validatedQuizResult(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('quiz_results').insert(data);
    if (error) throw new Error('Não foi possível registrar o resultado.');
    return { success: true };
  });