import { z } from 'zod';
import { departments } from './departments';
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => { const d = new Date(`${v}T12:00:00Z`); return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === v; }, 'Data inválida.');
export const pastoralOperationSchema = z.discriminatedUnion('kind', [
 z.object({kind:z.literal('ministry'),member_id:z.string().uuid(),department:z.string().refine(v=>departments.some(d=>d.area===v)),function_name:z.string().trim().min(2).max(120),confirmed_at:date,active:z.boolean()}),
 z.object({kind:z.literal('baptism'),member_id:z.string().uuid(),performed_on:date,minister:z.string().trim().min(2).max(160),notes:z.string().max(2000)}),
 z.object({kind:z.literal('attendance'),member_id:z.string().uuid(),event_id:z.string().uuid(),attended_on:date}),
]);
export function validateOccurredOperation(input: unknown, today: string) {
 const value = pastoralOperationSchema.parse(input);
 const occurred = value.kind === 'baptism' ? value.performed_on : value.kind === 'attendance' ? value.attended_on : value.confirmed_at;
 if (occurred > today) throw new Error('Informe uma data já ocorrida.');
 return value;
}
export const reportSchema = z.object({kind:z.enum(['members','finance','registrations','attendance','baptisms','ministries']),from:date,to:date}).refine(v=>v.to>=v.from);
export function csvDocument(rows: Record<string,string>[]) {
 const keys = Object.keys(rows[0] ?? {});
 const escape = (value: string) => `"${(/^[\s]*[=+@-]/.test(value) ? "'" : '') + value.replaceAll('"','""')}"`;
 return '\ufeff' + [keys.map(escape).join(';'), ...rows.map(row=>keys.map(k=>escape(row[k] ?? '')).join(';'))].join('\n');
}