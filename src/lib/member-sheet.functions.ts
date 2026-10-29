import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { memberSheetSchema } from './member-sheet';

export const getMemberSheet = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const { data, error } = await context.supabase.from('member_questionnaires').select('*').eq('user_id', context.userId).maybeSingle();
  if (error) throw new Error('Não foi possível carregar sua ficha.');
  return data;
});

export const saveMemberSheet = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => memberSheetSchema.parse(input)).handler(async ({ data, context }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const result = await context.supabase.from('member_questionnaires').upsert({ ...data, user_id: context.userId }).select('user_id').single();
  if (result.error || result.data?.user_id!==context.userId) throw new Error('Não foi possível salvar sua ficha. Tente novamente.');
  return { success: true };
});