import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import {
  createQuizShowMatch, deleteQuizShowQuestion, getQuizShowHostState, listQuizShowMatches,
  listQuizShowQuestions, mutateQuizShowMatch, saveQuizShowQuestion,
} from '@/lib/quiz-show.functions';
import { QUIZ_SHOW_CATEGORIES, QUIZ_SHOW_DIFFICULTIES, QUIZ_SHOW_DIFFICULTY_LABELS, quizShowMatchSchema, type QuizShowState } from '@/lib/quiz-show';
import { Players, Podium, useQuizShowRealtime } from './quiz-show';
import { Button } from './ui/button';

export function QuizShowAdmin({ report }: { report: (s: string) => void }) {
  const qc = useQueryClient();
  const list = useServerFn(listQuizShowQuestions); const save = useServerFn(saveQuizShowQuestion); const del = useServerFn(deleteQuizShowQuestion);
  const questions = useQuery({ queryKey: ['quiz-show-questions'], queryFn: () => list() });
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const current = questions.data?.find(q => q.id === editing);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return; const form = e.currentTarget; const f = new FormData(form); setBusy(true);
    try {
      await save({ data: {
        ...(editing ? { id: editing } : {}),
        category: String(f.get('category')) as never, difficulty: String(f.get('difficulty')) as never,
        prompt: String(f.get('prompt')), options: [0, 1, 2, 3].map(i => String(f.get(`o${i}`))) as [string, string, string, string],
        correct_index: Number(f.get('correct')), explanation: String(f.get('explanation')), reference: String(f.get('reference')),
        image_url: String(f.get('image_url') ?? ''), time_limit: Number(f.get('time_limit')), active: f.get('active') === 'on',
      } });
      report('Dados salvos com sucesso!'); form.reset(); setEditing(null); await qc.invalidateQueries({ queryKey: ['quiz-show-questions'] });
    } catch (err) { report(err instanceof Error ? err.message : 'Não foi possível salvar.'); } finally { setBusy(false); }
  }

  return <div className="space-y-10">
    <MatchHost report={report} />
    <form key={editing ?? 'new'} className="form-panel max-w-2xl" onSubmit={submit}>
      <h2>{editing ? 'Editar pergunta' : 'Nova pergunta do Quiz Show'}</h2>
      <div className="form-field"><label>Categoria</label><select name="category" className="field-input" defaultValue={current?.category ?? QUIZ_SHOW_CATEGORIES[0]}>{QUIZ_SHOW_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="form-field"><label>Dificuldade</label><select name="difficulty" className="field-input" defaultValue={current?.difficulty ?? 'facil'}>{QUIZ_SHOW_DIFFICULTIES.map(d => <option key={d} value={d}>{QUIZ_SHOW_DIFFICULTY_LABELS[d]}</option>)}</select></div>
      <div className="form-field"><label>Pergunta</label><textarea name="prompt" className="field-input" required minLength={5} maxLength={500} defaultValue={current?.prompt} /></div>
      {[0, 1, 2, 3].map(i => <div className="form-field" key={i}><label>Alternativa {i + 1}</label><input name={`o${i}`} className="field-input" required maxLength={240} defaultValue={current?.options[i]} /></div>)}
      <div className="form-field"><label>Resposta correta</label><select name="correct" className="field-input" defaultValue={current?.correct_index ?? 0}>{[0, 1, 2, 3].map(i => <option key={i} value={i}>Alternativa {i + 1}</option>)}</select></div>
      <div className="form-field"><label>Explicação bíblica</label><textarea name="explanation" className="field-input" required minLength={3} maxLength={1000} defaultValue={current?.explanation} /></div>
      <div className="form-field"><label>Referência bíblica</label><input name="reference" className="field-input" required maxLength={160} defaultValue={current?.reference} /></div>
      <div className="form-field"><label>Imagem (endereço https, opcional)</label><input name="image_url" type="url" className="field-input" defaultValue={current?.image_url ?? ''} /></div>
      <div className="form-field"><label>Tempo de resposta (segundos)</label><input name="time_limit" type="number" min={5} max={120} className="field-input" defaultValue={current?.time_limit ?? 20} /></div>
      <label className="flex gap-3 items-center mt-4"><input type="checkbox" name="active" defaultChecked={current?.active ?? true} />Pergunta ativa</label>
      <div className="flex gap-3 mt-5"><Button type="submit" disabled={busy}>{busy ? 'Salvando...' : 'Salvar pergunta'}</Button>{editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>}</div>
    </form>
    <div className="data-scroll"><table className="data-table"><thead><tr><th>Pergunta</th><th>Categoria</th><th>Nível</th><th>Situação</th><th>Ações</th></tr></thead><tbody>
      {questions.data?.map(q => <tr key={q.id}><td>{q.prompt}</td><td>{q.category}</td><td>{QUIZ_SHOW_DIFFICULTY_LABELS[q.difficulty]}</td><td>{q.active ? 'Ativa' : 'Inativa'}</td><td className="flex gap-2"><Button variant="outline" size="sm" onClick={() => { setEditing(q.id); window.scrollTo({ top: 0 }); }}>Editar</Button><Button variant="ghost" size="sm" onClick={async () => { if (!window.confirm('Excluir esta pergunta? Perguntas já usadas em partidas serão apenas desativadas.')) return; try { const r = await del({ data: { id: q.id } }); report(r.archived ? 'Pergunta desativada para preservar o histórico.' : 'Pergunta excluída.'); await qc.invalidateQueries({ queryKey: ['quiz-show-questions'] }); } catch { report('Não foi possível excluir.'); } }}>Excluir</Button></td></tr>)}
    </tbody></table></div>
  </div>;
}

function MatchHost({ report }: { report: (s: string) => void }) {
  const create = useServerFn(createQuizShowMatch); const host = useServerFn(getQuizShowHostState); const mutate = useServerFn(mutateQuizShowMatch); const listMatches = useServerFn(listQuizShowMatches);
  const [state, setState] = useState<QuizShowState | null>(null); const [busy, setBusy] = useState(false);
  const history = useQuery({ queryKey: ['quiz-show-matches'], queryFn: () => listMatches() });
  const reload = async () => { if (state) { try { setState(await host({ data: { matchId: state.matchId } })); } catch { /* keep */ } } };
  useQuizShowRealtime(state && state.status !== 'finished' ? state.matchId : null, () => { void reload(); });
  async function run(fn: () => Promise<QuizShowState>) { if (busy) return; setBusy(true); try { setState(await fn()); void history.refetch(); } catch (err) { report(err instanceof Error ? err.message : 'Falha na partida.'); } finally { setBusy(false); } }
  return <section className="form-panel max-w-2xl"><h2>Partidas ao vivo com PIN</h2>
    {!state ? <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const parsed = quizShowMatchSchema.safeParse({ pin: String(f.get('pin') ?? ''), category: String(f.get('category')), difficulty: String(f.get('difficulty')), questionCount: Number(f.get('count')) }); if (!parsed.success) { report(parsed.error.issues[0]?.message ?? 'Confira os dados da partida.'); return; } void run(() => create({ data: parsed.data })); }}>
      <div className="form-field"><label htmlFor="quiz-show-host-pin">PIN da partida</label><input id="quiz-show-host-pin" name="pin" type="text" className="field-input" required autoCapitalize="none" autoCorrect="off" spellCheck={false} /></div>
      <div className="form-field"><label>Categoria</label><select name="category" className="field-input"><option value="todas">Todas</option>{QUIZ_SHOW_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="form-field"><label>Dificuldade</label><select name="difficulty" className="field-input">{Object.entries(QUIZ_SHOW_DIFFICULTY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="form-field"><label>Número de perguntas</label><input name="count" type="number" min={1} max={20} defaultValue={8} className="field-input" /></div>
      <Button type="submit" className="mt-5" disabled={busy}>Criar partida</Button>
    </form> : <div>
      <p className="text-3xl font-bold break-all whitespace-pre-wrap">PIN: {state.pin}</p>
      <p>Situação: {state.status === 'waiting' ? 'Aguardando participantes' : state.status === 'active' ? `Pergunta ${state.currentQuestionIndex + 1} de ${state.totalQuestions}` : 'Encerrada'}</p>
      {state.question && state.status === 'active' && <p className="mt-2"><strong>{state.question.prompt}</strong></p>}
      <div className="flex flex-wrap gap-3 my-4">
        {state.status === 'waiting' && <Button disabled={busy || !state.participants.length} onClick={() => run(() => mutate({ data: { matchId: state.matchId, action: 'start' } }))}>Iniciar partida</Button>}
        {state.status === 'active' && <Button disabled={busy} onClick={() => run(() => mutate({ data: { matchId: state.matchId, action: 'advance' } }))}>{state.currentQuestionIndex + 1 >= state.totalQuestions ? 'Finalizar e ver pódio' : 'Próxima pergunta'}</Button>}
        {state.status !== 'finished' && <Button variant="outline" disabled={busy} onClick={() => { if (window.confirm('Encerrar a partida agora?')) void run(() => mutate({ data: { matchId: state.matchId, action: 'finish' } })); }}>Encerrar</Button>}
        <Button variant="ghost" onClick={() => setState(null)}>Nova partida</Button>
      </div>
      {state.status === 'finished' && <Podium state={state} />}
      <Players state={state} />
    </div>}
    {!!history.data?.length && <details className="mt-6"><summary className="cursor-pointer text-gold-deep">Histórico de partidas</summary><ul className="mt-3 space-y-2">{history.data.map(m => <li key={m.id}><button className="underline" onClick={() => void run(() => host({ data: { matchId: m.id } }))}>PIN {m.pin} · {new Date(m.created_at).toLocaleString('pt-BR')} · {m.status === 'finished' ? 'encerrada' : m.status === 'active' ? 'em andamento' : 'aguardando'}</button></li>)}</ul></details>}
  </section>;
}
