import { describe,it,expect } from 'vitest';
import { completedWeek,weeklyFailure,weeklyMetricsSchema } from '@/lib/weekly-summary';
describe('Resumo semanal pastoral',()=>{
 it('usa a última semana completa de segunda a domingo em São Paulo',()=>{expect(completedWeek(new Date('2026-10-20T21:43:00Z'))).toEqual({from:'2026-10-12',to:'2026-10-18',previous:'2026-10-05'});});
 it('não muda de semana antes da meia-noite de São Paulo',()=>{expect(completedWeek(new Date('2026-10-19T02:30:00Z')).from).toBe('2026-10-05');});
 it('pausa geração por falta de créditos',()=>{expect(weeklyFailure(402).pause).toBe(true);});
 it('não repete recusa de acesso',()=>{expect(weeklyFailure(403).pause).toBe(true);});
 it('preserva contagens e centavos sem campos pessoais',()=>{const m=weeklyMetricsSchema.parse({active_members_now:5,new_registrations:2,registered_visitors:1,entries:1,exits:0,recorded_income_cents:12345,recorded_expense_cents:0,recorded_income_count:2,name:'Privado'});expect(m.recorded_income_cents).toBe(12345);expect(m).not.toHaveProperty('name');expect(weeklyMetricsSchema.safeParse({...m,entries:-1}).success).toBe(false);});
});
