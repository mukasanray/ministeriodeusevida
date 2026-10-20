import { z } from 'zod';
import { departments } from './departments';

export const ministryFunctions = ['Louvor / Levita', 'Coreografia / Dança', 'Cooperador', 'Obreiro', 'Intercessor', 'Discipulador', 'Diácono', 'Evangelista', 'Pastor', 'Presbítero', 'Sonoplasta', 'Corista', 'Teatro', 'Infantil', 'Juniores', 'Jovens — SALT', 'Multimídia', 'Missionário', 'Professor', 'Outros'];
const departmentNames = departments.map(d => d.area);
const selectedDepartments = z.array(z.string().refine(v => departmentNames.includes(v))).max(departmentNames.length);
export const memberSheetSchema = z.object({
  conversion_months: z.number().int().min(0).max(600).nullable(),
  conversion_other: z.string().trim().max(120),
  baptized: z.boolean().nullable(),
  serves_now: z.boolean().nullable(),
  wants_to_serve: z.boolean().nullable(),
  served_before: z.boolean().nullable(),
  current_departments: selectedDepartments,
  previous_departments: selectedDepartments,
  functions: z.array(z.string().refine(v => ministryFunctions.includes(v))).max(ministryFunctions.length),
  other_function: z.string().trim().max(120),
  consent: z.literal(true),
});
export type MemberSheet = z.infer<typeof memberSheetSchema>;

export function birthdaysInMonth<T extends { birth_date: string | null }>(members: T[], month: number): T[] {
  return members.filter(m => m.birth_date && Number(m.birth_date.slice(5, 7)) === month).sort((a,b) => Number(a.birth_date?.slice(8,10)) - Number(b.birth_date?.slice(8,10)));
}

export function birthdayReminderUrl(now = new Date()): string {
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1));
  const stamp = date.toISOString().slice(0,10).replaceAll('-', '');
  const end = new Date(date); end.setUTCDate(2);
  const params = new URLSearchParams({ action: 'TEMPLATE', text: 'Consultar aniversariantes do mês — Ministério Deus é Vida', dates: `${stamp}/${end.toISOString().slice(0,10).replaceAll('-', '')}`, recur: 'RRULE:FREQ=MONTHLY', details: 'Consultar a lista na Gestão pastoral. Não incluir dados pessoais neste lembrete.' });
  return `https://calendar.google.com/calendar/render?${params}`;
}