import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import {
  createQuizShowMatch, deleteQuizShowQuestion, getQuizShowHostState, listQuizShowMatches,
  listQuizShowQuestions, mutateQuizShowMatch, saveQuizShowQuestion,
} from '@/lib/quiz-show.functions';
import { QUIZ_SHOW_CATEGORIES, QUIZ_SHOW_DIFFICULTIES, QUIZ_SHOW_DIFFICULTY_LABELS, quizShowMatchSchema, QUIZ_SHOW_STATUS_LABELS, type QuizShowAction, type QuizShowState } from '@/lib/quiz-show';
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
  const create = useServerFn(createQuizShowMatch); const host = useServerFn(getQuizShowHostState); const mutate = useServerFn(mutateQuizShowMatch); const listMatches = useServerFn(listQuizShowMatches); const listQ = useServerFn(listQuizShowQuestions);
  const [state, setState] = useState<QuizShowState | null>(null); const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string[]>([]); const [preview, setPreview] = useState(false);
  const history = useQuery({ queryKey: ['quiz-show-matches'], queryFn: () => listMatches() });
  const bank = useQuery({ queryKey: ['quiz-show-questions'], queryFn: () => listQ() });
  const active = (bank.data ?? []).filter(q => q.active);
  const reload = async () => { if (state) { try { setState(await host({ data: { matchId: state.matchId } })); } catch { /* keep */ } } };
  useQuizShowRealtime(state && state.status !== 'finished' ? state.matchId : null, () => { void reload(); });
  async function run(fn: () => Promise<QuizShowState>) { if (busy) return; setBusy(true); try { const s = await fn(); setState(s); setPicked(s.questionIds ?? []); void history.refetch(); } catch (err) { report(err instanceof Error ? err.message : 'Falha na partida.'); } finally { setBusy(false); } }
  const act = (action: QuizShowAction, participantId: string | null = null) => state && run(() => mutate({ data: { matchId: state.matchId, action, participantId } }));
  const move = (i: number, d: number) => setPicked(l => { const n = [...l]; const a = n[i], b = n[i + d]; if (a && b) { n[i] = b; n[i + d] = a; } return n; });
  const editable = !state || state.status === 'draft';
  return <section className="form-panel max-w-2xl"><h2>Partidas ao vivo com PIN</h2>
    {state && <><p className="text-3xl font-bold break-all whitespace-pre-wrap">PIN: {state.pin}</p><p>Situação: {QUIZ_SHOW_STATUS_LABELS[state.status]}{state.status === 'active' || state.status === 'paused' ? ` · Pergunta ${state.currentQuestionIndex + 1} de ${state.totalQuestions}` : ''}</p></>}
    {editable && <form key={state?.matchId ?? 'new'} onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const parsed = quizShowMatchSchema.safeParse({ ...(state ? { id: state.matchId } : {}), pin: String(f.get('pin') ?? ''), category: String(f.get('category')), difficulty: String(f.get('difficulty')), questionCount: Number(f.get('count')), questionIds: picked, responseSeconds: Number(f.get('seconds')), allowLateJoin: f.get('late') === 'on' }); if (!parsed.success) { report(parsed.error.issues[0]?.message ?? 'Confira os dados da partida.'); return; } void run(() => create({ data: parsed.data })).then(() => report('Rodada salva como rascunho.')); }}>
      <div className="form-field"><label htmlFor="quiz-show-host-pin">PIN da partida</label><input id="quiz-show-host-pin" name="pin" type="text" className="field-input" required maxLength={256} defaultValue={state?.pin ?? ''} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></div>
      <div className="form-field"><label htmlFor="qs-seconds">Tempo de resposta (segundos)</label><input id="qs-seconds" name="seconds" type="number" min={5} max={120} defaultValue={state?.responseSeconds ?? 20} className="field-input" /></div>
      <label className="flex gap-3 items-center mt-3"><input type="checkbox" name="late" defaultChecked={state?.allowLateJoin ?? false} />Permitir entrada durante a partida</label>
      <fieldset className="mt-4"><legend className="font-semibold">Perguntas da rodada ({picked.length}/20)</legend>
        <p className="text-sm text-muted-foreground">Selecione perguntas do banco ou crie novas no formulário abaixo. Sem seleção, o sistema sorteia pela categoria e nível.</p>
        <ol className="space-y-2 my-3">{picked.map((id, i) => { const q = active.find(x => x.id === id) ?? state?.roundQuestions?.find(x => x.id === id); return <li key={id} className="flex gap-2 items-center"><span className="min-w-0 flex-1">{i + 1}. {q?.prompt ?? 'Pergunta indisponível'}</span><Button type="button" size="sm" variant="outline" aria-label="Subir pergunta" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button><Button type="button" size="sm" variant="outline" aria-label="Descer pergunta" disabled={i === picked.length - 1} onClick={() => move(i, 1)}>↓</Button><Button type="button" size="sm" variant="ghost" onClick={() => setPicked(l => l.filter(x => x !== id))}>Remover</Button></li>; })}</ol>
        <select aria-label="Adicionar pergunta" className="field-input" value="" onChange={e => { const v = e.target.value; if (v && picked.length < 20) setPicked(l => l.includes(v) ? l : [...l, v]); }}><option value="">Adicionar pergunta…</option>{active.filter(q => !picked.includes(q.id)).map(q => <option key={q.id} value={q.id}>{q.category} — {q.prompt}</option>)}</select>
      </fieldset>
      {!picked.length && <><div className="form-field"><label>Categoria</label><select name="category" className="field-input"><option value="todas">Todas</option>{QUIZ_SHOW_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="form-field"><label>Dificuldade</label><select name="difficulty" className="field-input">{Object.entries(QUIZ_SHOW_DIFFICULTY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="form-field"><label>Número de perguntas</label><input name="count" type="number" min={1} max={20} defaultValue={8} className="field-input" /></div></>}
      {picked.length > 0 && <><input type="hidden" name="category" value="todas" /><input type="hidden" name="difficulty" value="todas" /><input type="hidden" name="count" value={picked.length} /></>}
      <div className="flex flex-wrap gap-3 mt-5"><Button type="button" variant="outline" onClick={() => setPreview(v => !v)}>Visualizar prévia</Button><Button type="submit" disabled={busy}>Salvar configuração</Button></div>
      {preview && <ol className="mt-3 list-decimal pl-5">{picked.map(id => <li key={id}>{active.find(x => x.id === id)?.prompt}</li>)}{!picked.length && <li>Perguntas sorteadas ao salvar.</li>}</ol>}
    </form>}
    {state && <div>
      {state.question && (state.status === 'active' || state.status === 'paused') && <p className="mt-2"><strong>{state.question.prompt}</strong></p>}
      <div className="flex flex-wrap gap-3 my-4">
        {state.status === 'draft' && <Button disabled={busy} onClick={() => act('open')}>Abrir sala</Button>}
        {state.status === 'waiting' && <Button disabled={busy || !state.participants.length} onClick={() => act('start')}>Iniciar partida</Button>}
        {state.status === 'active' && <><Button disabled={busy} onClick={() => act('advance')}>{state.currentQuestionIndex + 1 >= state.totalQuestions ? 'Finalizar e ver pódio' : 'Próxima pergunta'}</Button><Button variant="outline" disabled={busy} onClick={() => act('pause')}>Pausar</Button></>}
        {state.status === 'paused' && <Button disabled={busy} onClick={() => act('resume')}>Retomar</Button>}
        {state.status !== 'finished' && <Button variant="outline" disabled={busy} onClick={() => { if (window.confirm('Encerrar a partida agora?')) void act('finish'); }}>Finalizar</Button>}
        <Button variant="ghost" onClick={() => { setState(null); setPicked([]); }}>Nova partida</Button>
      </div>
      {state.status === 'finished' && <Podium state={state} />}
      <Players state={state} />
      {state.status !== 'finished' && !!state.participants.length && <ul className="mt-3 space-y-1">{state.participants.map(p => <li key={p.id} className="flex gap-2 items-center"><span className="min-w-0 flex-1">{p.nickname}</span><Button size="sm" variant="ghost" disabled={busy} onClick={() => { if (window.confirm(`Remover ${p.nickname} desta partida?`)) void act('remove', p.id); }}>Remover da partida</Button></li>)}</ul>}
    </div>}
    {!!history.data?.length && <details className="mt-6"><summary className="cursor-pointer text-gold-deep">Histórico de partidas</summary><ul className="mt-3 space-y-2">{history.data.map(m => <li key={m.id}><button className="underline" onClick={() => void run(() => host({ data: { matchId: m.id } }))}>PIN {m.pin} · {new Date(m.created_at).toLocaleString('pt-BR')} · {QUIZ_SHOW_STATUS_LABELS[m.status as QuizShowState['status']] ?? m.status}</button></li>)}</ul></details>}
  </section>;
}
