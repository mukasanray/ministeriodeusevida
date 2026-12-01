import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Crown, Flame, Gamepad2, Medal, Timer, Trophy, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import {
  advanceQuizShowIndividual, getQuizShowLeaderboard, getQuizShowState, joinQuizShow,
  startQuizShowIndividual, submitQuizShowAnswer, leaveQuizShow,
} from '@/lib/quiz-show.functions';
import {
  QUIZ_SHOW_CATEGORIES, QUIZ_SHOW_DIFFICULTY_LABELS, quizShowAchievements, quizShowMedal, quizShowJoinSchema,
  quizShowRemainingSeconds, type QuizShowAnswerResult, type QuizShowCredential, type QuizShowState,
} from '@/lib/quiz-show';

const SHAPES = ['▲', '◆', '●', '■'];

export function useQuizShowRealtime(matchId: string | null, onRefresh: () => void) {
  const ref = useRef(onRefresh); ref.current = onRefresh;
  useEffect(() => {
    if (!matchId) return;
    const channel = supabase.channel(`quiz-show:${matchId}`)
      .on('broadcast', { event: 'refresh' }, () => ref.current())
      .subscribe();
    const poll = window.setInterval(() => ref.current(), 4000);
    return () => { window.clearInterval(poll); void supabase.removeChannel(channel); };
  }, [matchId]);
}

function useCountdown(state: QuizShowState | null) {
  const [now, setNow] = useState(() => Date.now());
  const offset = useRef(0);
  useEffect(() => { if (state) offset.current = new Date(state.serverTime).getTime() - Date.now(); }, [state]);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 250); return () => window.clearInterval(t); }, []);
  if (!state?.question) return 0;
  return quizShowRemainingSeconds(state.questionStartedAt, state.question.time_limit, now + offset.current);
}

export function QuizShow() {
  const [mode, setMode] = useState<'menu' | 'individual' | 'pin'>('menu');
  const [credential, setCredential] = useState<QuizShowCredential | null>(null);
  const [state, setState] = useState<QuizShowState | null>(null);
  const [result, setResult] = useState<QuizShowAnswerResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const start = useServerFn(startQuizShowIndividual);
  const join = useServerFn(joinQuizShow);
  const refresh = useServerFn(getQuizShowState);
  const answer = useServerFn(submitQuizShowAnswer);
  const advance = useServerFn(advanceQuizShowIndividual);
  const leaveFn = useServerFn(leaveQuizShow);
  const qc = useQueryClient();
  const remaining = useCountdown(state);
  const lastIndex = useRef(-1);

  const reload = async () => {
    if (!credential) return;
    try {
      const next = await refresh({ data: credential });
      if (next.currentQuestionIndex !== lastIndex.current) { lastIndex.current = next.currentQuestionIndex; setResult(null); }
      setState(next);
      if (next.status === 'finished') void qc.invalidateQueries({ queryKey: ['quiz-show-leaderboard'] });
    } catch (err) { if (err instanceof Error && /removida|encerrada/.test(err.message)) { setError(err.message); setCredential(null); setState(null); setMode('menu'); } }
  };
  useQuizShowRealtime(state?.mode === 'multiplayer' && state.status !== 'finished' && !!credential ? state.matchId : null, () => { void reload(); });

  async function begin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    const f = new FormData(e.currentTarget); setBusy(true); setError('');
    try {
      const r = mode === 'pin'
        ? await join({ data: quizShowJoinSchema.parse({ pin: String(f.get('pin') ?? ''), nickname: String(f.get('nickname') ?? '') }) })
        : await start({ data: { nickname: String(f.get('nickname') ?? ''), category: String(f.get('category')) as never, difficulty: String(f.get('difficulty')) as never } });
      lastIndex.current = r.state.currentQuestionIndex; setCredential(r.credential); setState(r.state); setResult(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível começar.'); }
    finally { setBusy(false); }
  }
  async function pick(i: number) {
    if (!credential || busy || state?.answered || remaining <= 0) return;
    setBusy(true); setError('');
    try { const r = await answer({ data: { ...credential, selectedIndex: i } }); setResult(r.result); setState(r.state); }
    catch (err) { setError(err instanceof Error ? err.message : 'Resposta não registrada.'); void reload(); }
    finally { setBusy(false); }
  }
  async function next() {
    if (!credential || busy) return; setBusy(true);
    try { const s = await advance({ data: credential }); lastIndex.current = s.currentQuestionIndex; setResult(null); setState(s); if (s.status === 'finished') void qc.invalidateQueries({ queryKey: ['quiz-show-leaderboard'] }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível avançar.'); }
    finally { setBusy(false); }
  }
  const leave = () => { if (credential && state?.mode === 'multiplayer' && state.status !== 'finished') void leaveFn({ data: credential }).catch(() => undefined); setCredential(null); setState(null); setResult(null); setMode('menu'); setError(''); };

  return (
    <section className="qs-root" aria-labelledby="qs-title">
      <div className="qs-container">
        <Link to="/" className="qs-back"><ArrowLeft />Voltar ao Quiz Bíblico e Espaço Kids</Link>
        <header className="qs-hero">
          <Gamepad2 className="qs-hero-icon" aria-hidden="true" />
          <h1 id="qs-title">QUIZ SHOW — DESAFIO BÍBLICO</h1>
          <p>Aprenda, divirta-se e desafie seus conhecimentos bíblicos!</p>
        </header>
        {error && <p className="qs-error" role="alert">{error}</p>}
        {!state ? (
          mode === 'menu' ? (
            <div className="qs-menu">
              <button className="qs-mode" data-color="blue" onClick={() => setMode('individual')}><Trophy /><strong>Modo individual</strong><span>Escolha categoria e nível e jogue contra o relógio.</span></button>
              <button className="qs-mode" data-color="purple" onClick={() => setMode('pin')}><Users /><strong>Entrar com PIN</strong><span>Participe de uma partida ao vivo com outras pessoas.</span></button>
            </div>
          ) : (
            <form className="qs-card" onSubmit={begin}>
              <h2>{mode === 'pin' ? 'Entrar em uma partida' : 'Desafio individual'}</h2>
              {mode === 'pin' && <><p className="qs-hint">Para recuperar sua pontuação após atualizar a página, entre novamente com o mesmo PIN neste aparelho ou conta.</p><label className="qs-field">PIN da partida<input name="pin" type="text" required maxLength={256} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="Código da partida" /></label></>}
              <label className="qs-field">Apelido<input name="nickname" required minLength={2} maxLength={24} placeholder="Como quer aparecer?" /></label>
              <p className="qs-hint">Use apenas um apelido. Não informe nome completo, telefone ou outros dados pessoais.</p>
              {mode === 'individual' && <>
                <label className="qs-field">Categoria<select name="category" defaultValue="todas"><option value="todas">Todas as categorias</option>{QUIZ_SHOW_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
                <label className="qs-field">Dificuldade<select name="difficulty" defaultValue="todas">{Object.entries(QUIZ_SHOW_DIFFICULTY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              </>}
              <div className="qs-actions"><button type="button" className="qs-btn ghost" onClick={() => setMode('menu')}>Voltar</button><button className="qs-btn" disabled={busy}>{busy ? 'Aguarde...' : mode === 'pin' ? 'Entrar' : 'Começar'}</button></div>
            </form>
          )
        ) : state.status === 'waiting' ? (
          <div className="qs-card qs-center"><h2>Você está na sala {state.pin}</h2><p>Aguardando a liderança iniciar a partida…</p><Players state={state} /><button className="qs-btn ghost" onClick={leave}>Sair da sala</button></div>
        ) : state.status === 'paused' ? (
          <div className="qs-card qs-center" role="status"><h2>Partida pausada</h2><p>Aguarde a liderança retomar. Sua pontuação está preservada.</p><Players state={state} /><button className="qs-btn ghost" onClick={leave}>Sair da sala</button></div>
        ) : state.status === 'finished' ? (
          <Finished state={state} onLeave={leave} />
        ) : state.question ? (
          <div className="qs-card">
            <div className="qs-status">
              <span>Pergunta {state.currentQuestionIndex + 1} de {state.totalQuestions}</span>
              <span className="qs-timer" data-low={remaining <= 5}><Timer />{remaining}s</span>
              <span><Trophy />{state.participants.find(p => p.id === state.participantId)?.score ?? 0} pts</span>
            </div>
            <div className="qs-bar"><div style={{ width: `${(remaining / state.question.time_limit) * 100}%` }} /></div>
            <p className="qs-cat">{state.question.category} · {QUIZ_SHOW_DIFFICULTY_LABELS[state.question.difficulty]}</p>
            <h2 className="qs-question">{state.question.prompt}</h2>
            {state.question.image_url && <img className="qs-image" src={state.question.image_url} alt="" loading="lazy" />}
            <div className="qs-options">
              {state.question.options.map((o, i) => {
                const reveal = state.question!.correct_index;
                const st = reveal === null ? (state.selectedIndex === i ? 'picked' : 'idle') : i === reveal ? 'correct' : state.selectedIndex === i ? 'wrong' : 'dim';
                return <button key={i} className="qs-option" data-color={i} data-state={st} disabled={state.answered || remaining <= 0 || busy} onClick={() => pick(i)}><span aria-hidden="true">{SHAPES[i]}</span>{o}</button>;
              })}
            </div>
            {(state.answered || remaining <= 0) && (
              <div className="qs-feedback" role="status">
                {state.answered ? <strong>{(result?.is_correct ?? state.selectedIndex === state.question.correct_index) ? `Resposta certa! +${result?.points ?? state.answerPoints} pontos` : 'Não foi dessa vez.'}</strong> : <strong>Tempo esgotado!</strong>}
                {result && result.streak >= 2 && <p><Flame /> Sequência de {result.streak} acertos!</p>}
                {state.question.explanation && <p>{state.question.explanation} <em>({state.question.reference})</em></p>}
                {state.mode === 'individual'
                  ? <button className="qs-btn" onClick={next} disabled={busy}>{state.currentQuestionIndex + 1 >= state.totalQuestions ? 'Ver resultado' : 'Próxima pergunta'}</button>
                  : <p className="qs-hint">Aguarde a próxima pergunta da liderança.</p>}
              </div>
            )}
            {state.mode === 'multiplayer' && <Players state={state} />}
          </div>
        ) : null}
        {!state && <Leaderboard />}
      </div>
    </section>
  );
}

export function Players({ state }: { state: QuizShowState }) {
  return <div className="qs-players"><h3><Users />Participantes ({state.participants.length})</h3><ol>{state.participants.map((p, i) => <li key={p.id} data-me={p.id === state.participantId}><span>{i + 1}º {p.nickname}</span><strong>{p.score}</strong></li>)}</ol></div>;
}

export function Podium({ state }: { state: QuizShowState }) {
  const top = state.participants.slice(0, 3);
  const order = [top[1], top[0], top[2]];
  return <div className="qs-podium">{order.map((p, i) => p ? <div key={p.id} className="qs-step" data-place={[2, 1, 3][i]}><Crown aria-hidden="true" /><strong>{p.nickname}</strong><span>{p.score} pts</span><div>{[2, 1, 3][i]}º</div></div> : <div key={i} />)}</div>;
}

function Finished({ state, onLeave }: { state: QuizShowState; onLeave: () => void }) {
  const me = state.participants.find(p => p.id === state.participantId);
  const medal = quizShowMedal(me?.score ?? 0);
  return <div className="qs-card qs-center"><h2>Partida concluída!</h2>{state.mode === 'multiplayer' && <Podium state={state} />}{me && <><p className="qs-big">{me.score} pontos</p><p><Medal /> Medalha {medal.name} — {medal.description}</p><p>Acertos: {me.correct_answers} de {state.totalQuestions} · Melhor sequência: {me.best_streak}</p><ul className="qs-badges">{quizShowAchievements(me.score, me.correct_answers, state.totalQuestions, me.best_streak).map(a => <li key={a}>{a}</li>)}</ul></>}<button className="qs-btn" onClick={onLeave}>Jogar novamente</button></div>;
}

function Leaderboard() {
  const get = useServerFn(getQuizShowLeaderboard);
  const q = useQuery({ queryKey: ['quiz-show-leaderboard'], queryFn: () => get(), staleTime: 30_000 });
  return <div className="qs-card"><h2><Trophy />Ranking do Quiz Show</h2>{q.isPending ? <p>Carregando…</p> : !q.data?.length ? <p className="qs-hint">Nenhuma partida concluída ainda. Seja o primeiro!</p> : <ol className="qs-rank">{q.data.map((r, i) => <li key={r.id}><span>{i + 1}º {r.nickname}</span><strong>{r.score} pts</strong></li>)}</ol>}</div>;
}
