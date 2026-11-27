import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { submitQuizResult } from '@/lib/quiz-submission.functions';
import { Sparkles, Baby, Trophy, RotateCcw, Share2, Gift, CheckCircle2, XCircle, Flag, PartyPopper, Heart, Volume2, VolumeX } from 'lucide-react';
import { newQuizAttempt, quizAttemptReducer } from '@/lib/quiz-attempt';
import { createQuizSounds } from '@/lib/quiz-sounds';
import { INTRO_QUIZ_QUESTIONS } from '@/lib/quiz-intro';
import { Button } from './ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  QUIZ_QUESTIONS, LEVEL_LABELS, PRIZE_SCORE, MAX_SCORE,
  questionsByLevel, scoreForAnswer, wonPrize, formatScore, medalForScore,
} from '@/lib/bible-fun';
import { KidsZone } from './kids-games';
import { Link } from '@tanstack/react-router';
import { Gamepad2 } from 'lucide-react';

type Tab = 'quiz' | 'kids';

export function BibleFun() {
  const [tab, setTab] = useState<Tab>('quiz');
  const [quizSoundEnabled, setQuizSoundEnabled] = useState(true);
  return (
    <section className="bible-fun" aria-label="Entretenimento bíblico">
      <div className="container-site">
        <div className="bible-fun-hero">
          <div className="eyebrow">APRENDER • PARTICIPAR • EVOLUIR</div>
          <h2 className="bible-fun-title">Preencha a sua ficha para participar do Quiz e ganhe um presente!</h2>
          <p className="bible-fun-sign"><strong>MINISTÉRIO DEUS É VIDA</strong><span>Uma plataforma para crescer em conhecimento, fé e propósito.</span></p>
        </div>
        <div className="bible-fun-tabs" role="tablist" aria-label="Atividades">
          <button role="tab" aria-selected={tab === 'quiz'} className="bible-fun-tab" data-active={tab === 'quiz'} onClick={() => setTab('quiz')}><Sparkles />Quiz Bíblico</button>
          <button role="tab" aria-selected={tab === 'kids'} className="bible-fun-tab" data-active={tab === 'kids'} onClick={() => setTab('kids')}><Baby />Espaço Kids</button>
          <Link to="/quiz-show" className="qs-entry"><Gamepad2 />Quiz Show — Desafio Bíblico</Link>
        </div>
        {tab === 'quiz' ? <QuizGame soundEnabled={quizSoundEnabled} setSoundEnabled={setQuizSoundEnabled} /> : <KidsZone />}
      </div>
    </section>
  );
}

// ---------------- Quiz Bíblico ----------------

type QuizStage = 'form' | 'intro' | 'intro-result' | 'playing' | 'result';

const AGE_GROUPS = [
  { id: 'crianca', label: 'Criança (com ajuda de um responsável)' },
  { id: 'adolescente', label: 'Adolescente' },
  { id: 'adulto', label: 'Adulto' },
] as const;

type AgeGroup = (typeof AGE_GROUPS)[number]['id'];

interface Participant {
  name: string;
  ageGroup: AgeGroup;
  showInRanking: boolean;
}

interface RankingRow {
  nickname: string;
  score: number;
  correct_count: number;
  duration_seconds: number;
}

function useRanking() {
  return useQuery({
    queryKey: ['quiz-ranking'],
    queryFn: async (): Promise<RankingRow[]> => {
      const { data, error } = await supabase
        .from('quiz_results')
        .select('nickname, score, correct_count, duration_seconds')
        .eq('is_public', true)
        .order('score', { ascending: false })
        .order('correct_count', { ascending: false })
        .order('duration_seconds', { ascending: true })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 30_000,
    retry: 1,
  });
}

function QuizGame({ soundEnabled, setSoundEnabled }: { soundEnabled: boolean; setSoundEnabled: (enabled: boolean) => void }) {
  const submitResult = useServerFn(submitQuizResult);
  const submittedAnswers = useRef<number[]>([]);
  const [stage, setStage] = useState<QuizStage>('form');
  const [participant, setParticipant] = useState<Participant>({ name: '', ageGroup: 'adulto', showInRanking: true });
  const [seed, setSeed] = useState(() => Date.now());
  const questions = useMemo(() => questionsByLevel(QUIZ_QUESTIONS, seed), [seed]);
  const [attempt, dispatch] = useReducer(quizAttemptReducer, undefined, newQuizAttempt);
  const { current, score, correctCount, picked, lives, exhausted } = attempt;
  const answerLocked = useRef(false);
  const audio = useMemo(createQuizSounds, []);
  useEffect(() => () => audio.dispose(), [audio]);
  useEffect(() => { if (!soundEnabled) audio.stop(); }, [soundEnabled, audio]);
  const [startedAt, setStartedAt] = useState(0);
  const [celebrated, setCelebrated] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();

  // Quiz introdutório: etapa de aquecimento independente, sem pontos, vidas ou ranking.
  const [introIndex, setIntroIndex] = useState(0);
  const [introPicked, setIntroPicked] = useState<number | null>(null);
  const [introCorrect, setIntroCorrect] = useState(0);

  const startIntro = () => {
    setIntroIndex(0);
    setIntroPicked(null);
    setIntroCorrect(0);
    setStage('intro');
  };

  const pickIntro = (i: number) => {
    if (stage !== 'intro' || introPicked !== null) return;
    const question = INTRO_QUIZ_QUESTIONS[introIndex];
    if (!question) return;
    const isCorrect = i === question.answer;
    setIntroPicked(i);
    if (isCorrect) setIntroCorrect(c => c + 1);
    if (soundEnabled) audio.play(isCorrect);
  };

  const nextIntro = () => {
    if (introPicked === null) return;
    if (introIndex + 1 >= INTRO_QUIZ_QUESTIONS.length) setStage('intro-result');
    else { setIntroIndex(i => i + 1); setIntroPicked(null); }
  };

  const question = questions[current];
  const answered = picked !== null;
  const correct = answered && picked === question?.answer;
  const total = questions.length;

  const start = () => {
    if (!participant.name.trim()) return;
    submittedAnswers.current = [];
    setSeed(Date.now());
    dispatch({ type: 'restart' });
    answerLocked.current = false;
    setCelebrated(false); setShowCelebration(false); setSaved(false);
    setStartedAt(Date.now());
    setStage('playing');
  };

  const pick = (i: number) => {
    if (stage !== 'playing' || answered || exhausted || answerLocked.current || showCelebration || !question) return;
    answerLocked.current = true;
    submittedAnswers.current.push(i);
    const isCorrect = i === question.answer;
    const newScore = score + scoreForAnswer(question, isCorrect);
    dispatch({ type: 'answer', option: i, correct: isCorrect, points: scoreForAnswer(question, isCorrect) });
    if (soundEnabled) audio.play(isCorrect);
    if (!celebrated && newScore >= PRIZE_SCORE) {
      setCelebrated(true);
      setShowCelebration(true);
    }
  };

  const finish = async () => {
    if (exhausted || stage !== 'playing') return;
    setStage('result');
    if (saved) return;
    setSaved(true);
    const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    try {
      await submitResult({ data: {
        nickname: participant.name.trim().slice(0, 40),
        age_group: participant.ageGroup,
        seed,
        answers: submittedAnswers.current,
        duration_seconds: duration,
        is_public: participant.showInRanking,
      } });
      void queryClient.invalidateQueries({ queryKey: ['quiz-ranking'] });
    } catch { /* Local result remains visible; no successful save is claimed. */ }
  };

  const next = () => {
    if (exhausted || !answered || stage !== 'playing') return;
    if (current + 1 >= total) {
      void finish();
    } else {
      dispatch({ type: 'next' });
      answerLocked.current = false;
    }
  };

  const share = async () => {
    const text = `Fiz ${formatScore(score)} pontos no Quiz Bíblico do Ministério Deus é Vida! Participe você também.`;
    try {
      if (navigator.share) await navigator.share({ title: 'Quiz Bíblico', text });
      else { await navigator.clipboard.writeText(text); alert('Resultado copiado! Cole onde quiser compartilhar.'); }
    } catch { /* compartilhamento cancelado */ }
  };

  const soundControl = (
    <Button variant="outline" size="lg" aria-pressed={soundEnabled}
      aria-label="Efeitos sonoros" onClick={() => setSoundEnabled(!soundEnabled)}>
      {soundEnabled ? <Volume2 /> : <VolumeX />}Som {soundEnabled ? 'ligado' : 'desligado'}
    </Button>
  );

  if (stage === 'form') {
    return (
      <div className="quiz-stack">
        <div className="quiz-card">
          <h3><Flag />Ficha de participação</h3>
          <p className="quiz-hint">Só precisamos do seu nome ou apelido e da sua faixa etária. Se você é criança, peça ajuda a um responsável para preencher.</p>
          <label className="quiz-field">Seu nome ou apelido
            <input value={participant.name} onChange={e => setParticipant(p => ({ ...p, name: e.target.value }))} placeholder="Como você se chama?" maxLength={40} />
          </label>
          <label className="quiz-field">Faixa etária
            <select value={participant.ageGroup} onChange={e => setParticipant(p => ({ ...p, ageGroup: e.target.value as AgeGroup }))}>
              {AGE_GROUPS.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </label>
          <label className="quiz-check">
            <input type="checkbox" checked={participant.showInRanking} onChange={e => setParticipant(p => ({ ...p, showInRanking: e.target.checked }))} />
            <span>Quero aparecer no ranking público com este nome ou apelido. Se preferir, desmarque e seu resultado ficará só com você.</span>
          </label>
          <p className="quiz-hint">Preencha a ficha com seus dados para participar do quiz e ganhar um presente após responder às 12 perguntas!</p>
          <p className="quiz-hint">Você começa com um quiz introdutório de {INTRO_QUIZ_QUESTIONS.length} perguntas fáceis. Depois, se quiser, pode jogar o quiz completo de {total} perguntas em quatro níveis — somente essa partida vale pontos, medalhas e ranking.</p>
          <Button variant="ink" size="lg" onClick={startIntro} disabled={!participant.name.trim()}><Sparkles />Começar o quiz introdutório</Button>
          <div className="quiz-sound-setting">{soundControl}</div>
        </div>
        <Ranking />
      </div>
    );
  }

  if (stage === 'result') {
    const won = wonPrize(score);
    const medal = medalForScore(score);
    return (
      <div className="quiz-stack">
        <div className="quiz-card quiz-result">
          {won && <Confetti />}
          <div className="quiz-result-icon">{won ? <Gift /> : <Trophy />}</div>
          <h3>{won ? 'Você ganhou!' : 'Muito bem!'}</h3>
          <p className="quiz-final-score">Sua pontuação: <strong>{formatScore(score)} pontos</strong> de {formatScore(MAX_SCORE)} possíveis</p>
          <p className="quiz-medal" aria-label={`Medalha: ${medal.name}`}><span aria-hidden="true">{medal.icon}</span> <strong>{medal.name}</strong> — {medal.description}</p>
          <p className="quiz-hint">Você acertou {correctCount} de {total} perguntas.</p>
          {won
            ? <p className="quiz-prize-msg"><strong>Retire o seu presente na igreja com o pastor.</strong></p>
            : <p className="quiz-prize-msg">Com {PRIZE_SCORE} pontos você ganha um presente. Tente de novo!</p>}
          <div className="quiz-result-actions">
            <Button variant="ink" size="lg" onClick={() => setStage('form')}><RotateCcw />Jogar novamente</Button>
            <Button variant="outline" size="lg" onClick={share}><Share2 />Compartilhar resultado</Button>
          </div>
        </div>
        <Ranking />
      </div>
    );
  }

  if (stage === 'intro') {
    const introQuestion = INTRO_QUIZ_QUESTIONS[introIndex];
    if (!introQuestion) return null;
    const introAnswered = introPicked !== null;
    const introIsCorrect = introAnswered && introPicked === introQuestion.answer;
    return (
      <div className="quiz-card">
        <div className="quiz-status">
          <span className="quiz-level" data-level="facil">Quiz introdutório</span>
          <span>Pergunta {introIndex + 1} de {INTRO_QUIZ_QUESTIONS.length}</span>
        </div>
        <div className="quiz-life-toolbar">
          <p className="quiz-hint">Uma amostra do quiz: não vale pontos nem ranking.</p>
          {soundControl}
        </div>
        <div className="quiz-progress" aria-hidden="true"><div style={{ width: `${(introIndex / INTRO_QUIZ_QUESTIONS.length) * 100}%` }} /></div>
        <h3 className="quiz-question">{introQuestion.question}</h3>
        <div className="quiz-options">
          {introQuestion.options.map((opt, i) => (
            <Button variant="outline" key={i} className="quiz-option" disabled={introAnswered}
              data-state={!introAnswered ? 'idle' : i === introQuestion.answer ? 'correct' : i === introPicked ? 'wrong' : 'idle'}
              onClick={() => pickIntro(i)}>
              {opt}
              {introAnswered && i === introQuestion.answer && <CheckCircle2 />}
              {introAnswered && i === introPicked && i !== introQuestion.answer && <XCircle />}
            </Button>
          ))}
        </div>
        {introAnswered && (
          <div className="quiz-feedback" data-correct={introIsCorrect}>
            <strong>{introIsCorrect ? 'Resposta certa!' : 'Não foi dessa vez, mas você está aprendendo!'}</strong>
            <p>{introQuestion.explanation}</p>
            <Button variant="ink" onClick={nextIntro}>{introIndex + 1 >= INTRO_QUIZ_QUESTIONS.length ? 'Ver conclusão' : 'Próxima pergunta'}</Button>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'intro-result') {
    return (
      <div className="quiz-stack">
        <div className="quiz-card quiz-result">
          <Confetti />
          <div className="quiz-result-icon"><Gift /></div>
          <h3>Parabéns por concluir o quiz introdutório!</h3>
          <p className="quiz-hint">Você acertou {introCorrect} de {INTRO_QUIZ_QUESTIONS.length} perguntas.</p>
          <p className="quiz-prize-msg"><strong>Você ganhou um presente. Retire o seu presente na igreja com o pastor.</strong></p>
          <div className="quiz-result-actions">
            <Button variant="outline" size="lg" onClick={startIntro}><RotateCcw />Jogar novamente as 12 perguntas</Button>
            <Button variant="ink" size="lg" onClick={start}><Sparkles />Iniciar o Quiz completo de 100 perguntas</Button>
          </div>
          <p className="quiz-hint">O quiz completo é opcional. Somente essa partida participa do ranking, com pontuação, medalhas e três vidas.</p>
        </div>
        <Ranking />
      </div>
    );
  }

  if (!question) return null;
  const medal = medalForScore(score);

  return (
    <div className="quiz-card">
      {showCelebration && (
        <div className="quiz-celebration" role="alert">
          <Confetti />
          <PartyPopper className="quiz-celebration-icon" />
          <h3>Você ganhou!</h3>
          <p>Retire o seu presente na igreja com o pastor.</p>
          <div className="quiz-result-actions">
            <Button variant="ink" onClick={() => setShowCelebration(false)}>Continuar jogando</Button>
            <Button variant="outline" onClick={() => { setShowCelebration(false); void finish(); }}>Concluir partida</Button>
          </div>
        </div>
      )}
      <div className="quiz-status">
        <span className="quiz-level" data-level={question.level}>{LEVEL_LABELS[question.level]}</span>
        <span>Pergunta {current + 1} de {total}</span>
        <span className="quiz-medal-inline" title={medal.description}><span aria-hidden="true">{medal.icon}</span> {medal.name}</span>
        <span className="quiz-score"><Trophy size={16} />{formatScore(score)} pontos</span>
      </div>
      <div className="quiz-life-notice" role="status" aria-live="polite" aria-atomic="true">
        {answered && !correct && (lives > 0
          ? `Atenção: você tem ${lives} ${lives === 1 ? 'vida restante' : 'vidas restantes'}`
          : 'Atenção: você tem 0 vidas restantes')}
      </div>
      <div className="quiz-life-toolbar">
        <div className="quiz-lives" role="img" aria-label={`${lives} de 3 vidas restantes`}>
          {[0, 1, 2].map(index => <Heart key={index} aria-hidden="true" data-filled={index < lives} />)}
        </div>
        {soundControl}
      </div>
      <div className="quiz-progress" aria-hidden="true"><div style={{ width: `${(current / total) * 100}%` }} /></div>
      <h3 className="quiz-question">{question.question}</h3>
      <div className="quiz-options">
        {question.options.map((opt, i) => (
          <Button variant="outline" key={i} className="quiz-option" disabled={answered || exhausted || showCelebration}
            data-state={!answered ? 'idle' : i === question.answer ? 'correct' : i === picked ? 'wrong' : 'idle'}
            onClick={() => pick(i)}>
            {opt}
            {answered && i === question.answer && <CheckCircle2 />}
            {answered && i === picked && i !== question.answer && <XCircle />}
          </Button>
        ))}
      </div>
      {answered && (
        <div className="quiz-feedback" data-correct={correct}>
          <strong>{correct ? 'Resposta certa!' : 'Não foi dessa vez.'}</strong>
          <p>{question.explanation}</p>
          {!exhausted && <Button variant="ink" onClick={next}>{current + 1 >= total ? 'Ver resultado' : 'Próxima pergunta'}</Button>}
        </div>
      )}
      {exhausted && (
        <div className="quiz-exhausted">
          <p role="alert">Suas vidas acabaram. Tente novamente, você está indo muito bem!</p>
          <Button variant="default" size="lg" onClick={start}><RotateCcw />Recomeçar quiz</Button>
        </div>
      )}
    </div>
  );
}

function Ranking() {
  const { data, isLoading, isError } = useRanking();
  return (
    <div className="quiz-card quiz-ranking">
      <h4><Trophy />Ranking dos participantes</h4>
      {isLoading ? (
        <p className="quiz-ranking-empty">Carregando o ranking…</p>
      ) : isError ? (
        <p className="quiz-ranking-empty">O ranking não pôde ser carregado agora. Tente novamente em instantes.</p>
      ) : !data || data.length === 0 ? (
        <p className="quiz-ranking-empty">Você pode ser o primeiro no ranking.</p>
      ) : (
        <ol>
          {data.map((s, i) => (
            <li key={`${s.nickname}-${i}`}>
              <span>{i + 1}º — {s.nickname}</span>
              <strong>{formatScore(s.score)} pts</strong>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 10) * 0.15,
    color: ['#f4c542', '#1a1a1a', '#ffffff', '#e8865a', '#7bc47f'][i % 5],
  })), []);
  return <div className="confetti" aria-hidden="true">{pieces.map((p, i) => <span key={i} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, background: p.color }} />)}</div>;
}
