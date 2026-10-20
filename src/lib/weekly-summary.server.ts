import { createResponsesCall } from './weekly-ai/responses.server';
import { completedWeek, weeklyMetricsSchema, weeklyFailure } from './weekly-summary';
import type { Json } from '@/integrations/supabase/types';
export async function generateWeeklySummary() {
 const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');
 const week=completedWeek();const claimed=await db.rpc('claim_weekly_pastoral_job',{p_week:week.from});
 if(claimed.error)throw new Error('Não foi possível iniciar o resumo semanal.');
 const token=claimed.data;if(!token)return;
 let metrics:Json={};let upstreamStatus=500;
 try {
  const [current,previous]=await Promise.all([db.rpc('weekly_pastoral_aggregates',{p_week:week.from}),db.rpc('weekly_pastoral_aggregates',{p_week:week.previous})]);
  if(current.error||previous.error)throw new Error('Falha na leitura dos totais.');
  metrics={period:week,current:weeklyMetricsSchema.parse(current.data),previous:weeklyMetricsSchema.parse(previous.data)};
  const key=process.env['LOVABLE_API_KEY'];if(!key){upstreamStatus=401;throw new Error('Configuração ausente.');}
  const call=createResponsesCall(new Request('https://internal.invalid/weekly-summary'),{baseURL:'https://ai.gateway.lovable.dev/v1',apiKey:key,model:'openai/gpt-6-astra'},[{role:'user',content:JSON.stringify(metrics)}],
   'Escreva em português brasileiro um resumo pastoral semanal conciso, até 180 palavras, com 3 a 5 destaques. Use apenas os totais JSON fornecidos. Não invente números, nomes, causas, metas ou resultados espirituais. active_members_now é fotografia atual, não total histórico ao fim de cada semana; não compare esse campo entre semanas. registered_visitors são novos cadastros ainda classificados como visitantes, não presenças nem visitantes únicos de culto. Entradas e saídas são movimentações confirmadas. Valores em centavos devem ser exibidos em reais. Receitas e despesas são registros manuais: nunca afirme que são pagamentos ou saldo bancário confirmados. Compare semanas apenas quando os campos permitirem; base anterior zero não admite crescimento percentual. Destaque ausência de registros sem equipará-la à ausência de atividade. Termine lembrando que a análise deve ser revisada pela liderança. Sem Markdown complexo.');
  let streamError:unknown;for await(const part of call.result.fullStream){if(part.type==='error')streamError=part.error;}
  if(streamError)throw streamError;
  const text=(await call.result.text).trim();const finish=await call.result.finishReason;
  if(finish==='content-filter'){upstreamStatus=403;throw new Error('Resposta recusada.');}
  if(!text||text.length>8000){upstreamStatus=400;throw new Error('Resumo inválido.');}
  const saved=await db.rpc('finish_weekly_pastoral_job',{p_token:token,p_week:week.from,p_metrics:metrics,p_summary:text,p_reason:'',p_pause:false,p_completed:true});
  if(saved.error)throw new Error('Falha ao salvar o resumo.');
 }catch(error){
  if(error&&typeof error==='object'&&'statusCode' in error&&typeof error.statusCode==='number')upstreamStatus=error.statusCode;
  const failure=weeklyFailure(upstreamStatus);const saved=await db.rpc('finish_weekly_pastoral_job',{p_token:token,p_week:week.from,p_metrics:metrics,p_summary:'',p_reason:failure.reason,p_pause:failure.pause,p_completed:false});
  if(saved.error)throw new Error('Não foi possível registrar a falha do resumo.');
 }
}
