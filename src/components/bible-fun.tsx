import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Baby, Trophy, RotateCcw, Share2, Gift, CheckCircle2, XCircle, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Palette, Puzzle, Search, Flag } from 'lucide-react';
import { Button } from './ui/button';
import {
  QUIZ_QUESTIONS, LEVEL_LABELS, PRIZE_SCORE,
  questionsByLevel, scoreForAnswer, wonPrize,
  MAZE_GRID, mazeStart, mazeMove, type MazeState,
  SEVEN_DIFFERENCES, differencesProgress,
  shufflePuzzle, puzzleSolved, PAINT_BY_NUMBER,
} from '@/lib/bible-fun';

type Tab = 'quiz' | 'kids';

export function BibleFun() {
  const [tab, setTab] = useState<Tab>('quiz');
  return (
    <section className="bible-fun" aria-label="Entretenimento bíblico">
      <div className="container-site">
        <div className="bible-fun-hero">
          <div className="eyebrow">APRENDER • PARTICIPAR • EVOLUIR</div>
          <h2 className="bible-fun-title">Preencha a sua ficha para participar do Quiz e ganhar um presente!</h2>
          <p className="bible-fun-sign"><strong>MINISTÉRIO DEUS É VIDA</strong><span>Uma plataforma para crescer em conhecimento, fé e propósito.</span></p>
        </div>
        <div className="bible-fun-tabs" role="tablist" aria-label="Atividades">
          <button role="tab" aria-selected={tab === 'quiz'} className="bible-fun-tab" data-active={tab === 'quiz'} onClick={() => setTab('quiz')}><Sparkles />Quiz Bíblico</button>
          <button role="tab" aria-selected={tab === 'kids'} className="bible-fun-tab" data-active={tab === 'kids'} onClick={() => setTab('kids')}><Baby />Espaço Kids</button>
        </div>
        {tab === 'quiz' ? <QuizGame /> : <KidsZone />}
      </div>
    </section>
  );
}

// ---------------- Quiz Bíblico ----------------

type QuizStage = 'form' | 'playing' | 'result';

interface Participant { name: string; ageGroup: string; }

const AGE_GROUPS = ['Criança (com ajuda de um responsável)', 'Adolescente', 'Adulto'];

interface LocalScore { name: string; score: number; when: string; }

function readLocalScores(): LocalScore[] {
  try {
    const raw = localStorage.getItem('bible-quiz-scores');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s => typeof s?.name === 'string' && typeof s?.score === 'number') : [];
  } catch { return []; }
}

function QuizGame() {
  const questions = useMemo(() => questionsByLevel(QUIZ_QUESTIONS), []);
  const [stage, setStage] = useState<QuizStage>('form');
  const [participant, setParticipant] = useState<Participant>({ name: '', ageGroup: AGE_GROUPS[2]! });
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [scores, setScores] = useState<LocalScore[]>([]);

  useEffect(() => { setScores(readLocalScores()); }, [stage]);

  const question = questions[current];
  if (!question) return null;
  const answered = picked !== null;
  const correct = answered && picked === question.answer;

  const start = () => {
    if (!participant.name.trim()) return;
    setCurrent(0); setScore(0); setPicked(null); setStage('playing');
  };

  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    setScore(s => s + scoreForAnswer(question, i === question.answer));
  };

  const next = () => {
    if (current + 1 >= questions.length) {
      const finalScore = score;
      const entry: LocalScore = { name: participant.name.trim(), score: finalScore, when: new Date().toISOString() };
      try {
        const all = [...readLocalScores(), entry].sort((a, b) => b.score - a.score).slice(0, 10);
        localStorage.setItem('bible-quiz-scores', JSON.stringify(all));
      } catch { /* armazenamento local indisponível */ }
      setStage('result');
    } else {
      setCurrent(c => c + 1);
      setPicked(null);
    }
  };

  const share = async () => {
    const text = `Fiz ${score} pontos no Quiz Bíblico do Ministério Deus é Vida! Participe você também.`;
    try {
      if (navigator.share) await navigator.share({ title: 'Quiz Bíblico', text });
      else { await navigator.clipboard.writeText(text); alert('Resultado copiado! Cole onde quiser compartilhar.'); }
    } catch { /* compartilhamento cancelado */ }
  };

  if (stage === 'form') {
    return (
      <div className="quiz-card">
        <h3><Flag />Ficha de participação</h3>
        <p className="quiz-hint">Só precisamos do seu nome e da sua faixa etária. Se você é criança, peça ajuda a um responsável para preencher.</p>
        <label className="quiz-field">Seu nome
          <input value={participant.name} onChange={e => setParticipant(p => ({ ...p, name: e.target.value }))} placeholder="Como você se chama?" maxLength={60} />
        </label>
        <label className="quiz-field">Faixa etária
          <select value={participant.ageGroup} onChange={e => setParticipant(p => ({ ...p, ageGroup: e.target.value }))}>
            {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <Button variant="ink" size="lg" onClick={start} disabled={!participant.name.trim()}><Sparkles />Começar o quiz</Button>
      </div>
    );
  }

  if (stage === 'result') {
    const won = wonPrize(score);
    return (
      <div className="quiz-card quiz-result">
        {won && <Confetti />}
        <div className="quiz-result-icon">{won ? <Gift /> : <Trophy />}</div>
        <h3>{won ? 'Parabéns! Você ganhou!' : 'Muito bem!'}</h3>
        <p className="quiz-final-score">Sua pontuação: <strong>{score} pontos</strong></p>
        {won
          ? <p className="quiz-prize-msg">Retire o seu presente na igreja com o pastor.</p>
          : <p className="quiz-prize-msg">Com {PRIZE_SCORE} pontos você ganha um presente. Tente de novo!</p>}
        <div className="quiz-result-actions">
          <Button variant="ink" size="lg" onClick={() => setStage('form')}><RotateCcw />Jogar novamente</Button>
          <Button variant="outline" size="lg" onClick={share}><Share2 />Compartilhar resultado</Button>
        </div>
        <Ranking scores={scores} />
      </div>
    );
  }

  return (
    <div className="quiz-card">
      <div className="quiz-status">
        <span className="quiz-level" data-level={question.level}>{LEVEL_LABELS[question.level]}</span>
        <span>Pergunta {current + 1} de {questions.length}</span>
        <span className="quiz-score"><Trophy size={16} />{score} pontos</span>
      </div>
      <div className="quiz-progress" aria-hidden="true"><div style={{ width: `${(current / questions.length) * 100}%` }} /></div>
      <h3 className="quiz-question">{question.question}</h3>
      <div className="quiz-options">
        {question.options.map((opt, i) => (
          <button key={i} className="quiz-option" disabled={answered}
            data-state={!answered ? 'idle' : i === question.answer ? 'correct' : i === picked ? 'wrong' : 'idle'}
            onClick={() => pick(i)}>
            {opt}
            {answered && i === question.answer && <CheckCircle2 />}
            {answered && i === picked && i !== question.answer && <XCircle />}
          </button>
        ))}
      </div>
      {answered && (
        <div className="quiz-feedback" data-correct={correct}>
          <strong>{correct ? 'Resposta certa!' : 'Não foi dessa vez.'}</strong>
          <p>{question.explanation}</p>
          <Button variant="ink" onClick={next}>{current + 1 >= questions.length ? 'Ver resultado' : 'Próxima pergunta'}</Button>
        </div>
      )}
    </div>
  );
}

function Ranking({ scores }: { scores: LocalScore[] }) {
  return (
    <div className="quiz-ranking">
      <h4><Trophy />Ranking</h4>
      {scores.length === 0 ? (
        <p className="quiz-ranking-empty">Você pode ser o primeiro no ranking!</p>
      ) : (
        <ol>
          {scores.map((s, i) => <li key={i}><span>{i + 1}º — {s.name}</span><strong>{s.score} pts</strong></li>)}
        </ol>
      )}
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 10) * 0.15,
    color: ['#f4c542', '#1a1a1a', '#ffffff', '#e8865a', '#7bc47f'][i % 5],
  })), []);
  return <div className="confetti" aria-hidden="true">{pieces.map((p, i) => <span key={i} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, background: p.color }} />)}</div>;
}

// ---------------- Espaço Kids ----------------

type KidGame = 'puzzle' | 'colorir' | 'erros' | 'labirinto';

function KidsZone() {
  const [game, setGame] = useState<KidGame>('puzzle');
  const games: { id: KidGame; label: string; icon: typeof Puzzle }[] = [
    { id: 'puzzle', label: 'Quebra-cabeça', icon: Puzzle },
    { id: 'colorir', label: 'Colorir', icon: Palette },
    { id: 'erros', label: 'Sete erros', icon: Search },
    { id: 'labirinto', label: 'Labirinto', icon: Flag },
  ];
  return (
    <div className="kids-zone">
      <div className="kids-games" role="tablist" aria-label="Jogos do Espaço Kids">
        {games.map(g => (
          <button key={g.id} role="tab" aria-selected={game === g.id} className="kids-game-tab" data-active={game === g.id} onClick={() => setGame(g.id)}>
            <g.icon />{g.label}
          </button>
        ))}
      </div>
      {game === 'puzzle' && <BiblePuzzle />}
      {game === 'colorir' && <BibleColoring />}
      {game === 'erros' && <SevenErrors />}
      {game === 'labirinto' && <BibleMaze />}
    </div>
  );
}

// Quebra-cabeça: cena bíblica em emojis, troque duas peças de lugar.
const PUZZLE_SCENE = ['🌊', '🐟', '⛵', '🌊', '⛵', '🐟', '🐟', '🌊', '⛵', '☀️', '🌊', '⛵', '🐟', '⛵', '🌊', '🕊️'];

function BiblePuzzle() {
  const [size, setSize] = useState(3);
  const [tiles, setTiles] = useState<number[]>(() => shufflePuzzle(3, Date.now() % 100000));
  const [selected, setSelected] = useState<number | null>(null);
  const solved = puzzleSolved(tiles);
  const scene = PUZZLE_SCENE.slice(0, size * size);

  const restart = (newSize = size) => {
    setSize(newSize);
    setTiles(shufflePuzzle(newSize, Date.now() % 100000));
    setSelected(null);
  };

  const tap = (i: number) => {
    if (solved) return;
    if (selected === null) { setSelected(i); return; }
    if (selected === i) { setSelected(null); return; }
    const next = [...tiles];
    [next[selected], next[i]] = [next[i]!, next[selected]!];
    setTiles(next);
    setSelected(null);
  };

  return (
    <div className="kid-card">
      <h3><Puzzle />Quebra-cabeça bíblico — Jonas e o grande peixe</h3>
      <p className="quiz-hint">Toque em duas peças para trocá-las de lugar e montar a cena igual à referência.</p>
      <div className="puzzle-levels">
        <Button variant={size === 3 ? 'ink' : 'outline'} size="sm" onClick={() => restart(3)}>Fácil (9 peças)</Button>
        <Button variant={size === 4 ? 'ink' : 'outline'} size="sm" onClick={() => restart(4)}>Desafio (16 peças)</Button>
      </div>
      <div className="puzzle-area">
        <div className="puzzle-ref">
          <span>Referência</span>
          <div className="puzzle-grid" data-size={size} aria-hidden="true">
            {scene.map((e, i) => <div key={i} className="puzzle-tile ref">{e}</div>)}
          </div>
        </div>
        <div className="puzzle-grid" data-size={size} role="group" aria-label="Peças do quebra-cabeça">
          {tiles.map((t, i) => (
            <button key={i} className="puzzle-tile" data-selected={selected === i} onClick={() => tap(i)} aria-label={`Peça ${i + 1}`}>
              {scene[t]}
            </button>
          ))}
        </div>
      </div>
      {solved
        ? <p className="kid-win">🎉 Parabéns! Você montou o quebra-cabeça!</p>
        : <p className="quiz-hint">Toque em uma peça e depois em outra para trocar.</p>}
      <Button variant="outline" size="sm" onClick={() => restart()}><RotateCcw />Embaralhar de novo</Button>
    </div>
  );
}

// Colorir: desenho bíblico em SVG com regiões clicáveis + pintura por números.
const COLOR_REGIONS = [
  { id: 'ceu', label: 'Céu', number: 2 },
  { id: 'sol', label: 'Sol', number: 1 },
  { id: 'mar', label: 'Mar', number: 2 },
  { id: 'peixe', label: 'Peixe', number: 4 },
  { id: 'barco', label: 'Barco', number: 3 },
  { id: 'vela', label: 'Vela do barco', number: 1 },
] as const;

function BibleColoring() {
  const [mode, setMode] = useState<'livre' | 'numeros'>('livre');
  const [color, setColor] = useState(PAINT_BY_NUMBER[0]!.color);
  const [fills, setFills] = useState<Record<string, string>>({});
  const FREE_COLORS = ['#f4c542', '#4a90d9', '#7bc47f', '#e8865a', '#d96a8b', '#9b7bd9', '#ffffff', '#8a6d4b'];

  const paint = (regionId: string, number: number) => {
    if (mode === 'numeros') {
      const expected = PAINT_BY_NUMBER.find(p => p.n === number);
      if (!expected || color !== expected.color) return;
      setFills(f => ({ ...f, [regionId]: expected.color }));
    } else {
      setFills(f => ({ ...f, [regionId]: color }));
    }
  };

  const done = mode === 'numeros' && COLOR_REGIONS.every(r => fills[r.id] === PAINT_BY_NUMBER.find(p => p.n === r.number)?.color);

  return (
    <div className="kid-card">
      <h3><Palette />Colorir — O barco no mar da Galileia</h3>
      <p className="quiz-hint">Escolha uma cor e toque nas partes do desenho para pintar.</p>
      <div className="puzzle-levels">
        <Button variant={mode === 'livre' ? 'ink' : 'outline'} size="sm" onClick={() => setMode('livre')}>Pintura livre</Button>
        <Button variant={mode === 'numeros' ? 'ink' : 'outline'} size="sm" onClick={() => setMode('numeros')}>Pintura por números</Button>
      </div>
      <div className="color-palette" role="group" aria-label="Cores">
        {(mode === 'livre' ? FREE_COLORS : PAINT_BY_NUMBER.map(p => p.color)).map(c => (
          <button key={c} className="color-dot" data-active={color === c} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Cor ${c}`} />
        ))}
      </div>
      {mode === 'numeros' && (
        <div className="paint-legend">
          {PAINT_BY_NUMBER.map(p => <span key={p.n}><i style={{ background: p.color }} />{p.n} = {p.name}</span>)}
        </div>
      )}
      <svg viewBox="0 0 400 260" className="coloring-sheet" role="img" aria-label="Desenho para colorir: barco no mar com sol e peixe">
        <rect x="0" y="0" width="400" height="150" fill={fills['ceu'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('ceu', 2)} />
        <circle cx="330" cy="50" r="32" fill={fills['sol'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('sol', 1)} />
        <rect x="0" y="150" width="400" height="110" fill={fills['mar'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('mar', 2)} />
        <path d="M 60 200 Q 90 175 120 200 Q 90 225 60 200 Z M 120 200 L 140 188 L 140 212 Z" fill={fills['peixe'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('peixe', 4)} />
        <path d="M 180 150 L 300 150 L 280 195 L 200 195 Z" fill={fills['barco'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('barco', 3)} />
        <path d="M 240 150 L 240 70 L 290 140 Z" fill={fills['vela'] ?? '#fdfaf3'} stroke="#1a1a1a" strokeWidth="2" onClick={() => paint('vela', 1)} />
        {mode === 'numeros' && COLOR_REGIONS.map(r => {
          const pos: Record<string, [number, number]> = { ceu: [60, 40], sol: [330, 50], mar: [350, 210], peixe: [92, 200], barco: [240, 172], vela: [258, 115] };
          const [x, y] = pos[r.id] ?? [0, 0];
          return <text key={r.id} x={x} y={y} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#1a1a1a" pointerEvents="none">{fills[r.id] ? '' : r.number}</text>;
        })}
      </svg>
      {done && <p className="kid-win">🎉 Ficou lindo! Você completou a pintura por números!</p>}
      <Button variant="outline" size="sm" onClick={() => setFills({})}><RotateCcw />Limpar desenho</Button>
    </div>
  );
}

// Jogo dos sete erros: duas cenas SVG; na da direita faltam/mudam 7 elementos.
function SevenErrors() {
  const [found, setFound] = useState<string[]>([]);
  const complete = found.length === SEVEN_DIFFERENCES.length;
  const mark = (id: string) => { if (!found.includes(id)) setFound(f => [...f, id]); };

  const scene = (variant: 'a' | 'b') => (
    <svg viewBox="0 0 200 200" className="errors-scene" role="img" aria-label={variant === 'a' ? 'Cena original' : 'Cena com diferenças — toque onde encontrar uma diferença'}>
      <rect width="200" height="200" fill="#fdfaf3" />
      <circle cx="176" cy="40" r="18" fill="#f4c542" />
      {variant === 'a' && <line x1="176" y1="14" x2="176" y2="4" stroke="#f4c542" strokeWidth="3" />}
      {variant === 'a' && <text x="30" y="26" fontSize="16">⭐</text>}
      {variant === 'a' && <ellipse cx="124" cy="24" rx="20" ry="9" fill="#dfe9f5" />}
      {variant === 'a' && <text x="80" y="46" fontSize="14">🕊️</text>}
      <rect y="130" width="200" height="70" fill="#bfe3ff" />
      {variant === 'a' && <text x="150" y="160" fontSize="16">🐟</text>}
      <rect y="120" width="200" height="14" fill="#7bc47f" />
      {variant === 'a' && <text x="20" y="172" fontSize="14">🌸</text>}
      <path d="M 90 120 L 110 120 L 106 138 L 94 138 Z" fill="#8a6d4b" />
      <path d="M 100 120 L 100 84 L 122 114 Z" fill="#ffffff" stroke="#1a1a1a" strokeWidth="1.5" />
      {variant === 'a' && <circle cx="100" cy="100" r="4" fill="#e8865a" />}
      {variant === 'b' && SEVEN_DIFFERENCES.map(d => {
        const isFound = found.includes(d.id);
        return <circle key={d.id} cx={d.x * 2} cy={d.y * 2} r="14" fill={isFound ? 'rgba(244,197,66,0.45)' : 'transparent'} stroke={isFound ? '#1a1a1a' : 'transparent'} strokeWidth="2" onClick={() => mark(d.id)} style={{ cursor: 'pointer' }}>
          <title>{d.label}</title>
        </circle>;
      })}
    </svg>
  );

  return (
    <div className="kid-card">
      <h3><Search />Jogo dos sete erros</h3>
      <p className="quiz-hint">Compare as duas cenas e toque nas diferenças na imagem da direita.</p>
      <p className="errors-progress" aria-live="polite">{differencesProgress(found)}</p>
      <div className="errors-pair">{scene('a')}{scene('b')}</div>
      {complete && <p className="kid-win">🎉 Incrível! Você encontrou todas as diferenças!</p>}
      <Button variant="outline" size="sm" onClick={() => setFound([])}><RotateCcw />Começar de novo</Button>
    </div>
  );
}

// Labirinto: ajude o peixinho a chegar ao barco.
function BibleMaze() {
  const [state, setState] = useState<MazeState>(() => mazeStart(MAZE_GRID));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { ref.current?.focus(); }, []);

  const move = (dr: number, dc: number) => setState(s => mazeMove(s, MAZE_GRID, dr, dc));
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const d = map[e.key];
    if (d) { e.preventDefault(); move(d[0], d[1]); }
  };

  return (
    <div className="kid-card">
      <h3><Flag />Labirinto bíblico — Leve o peixinho até o barco</h3>
      <p className="quiz-hint">Use as setas do teclado ou os botões abaixo para guiar o peixinho 🐟 até o barco ⛵.</p>
      <div className="maze" role="application" aria-label="Labirinto" tabIndex={0} onKeyDown={onKey} ref={ref}>
        {MAZE_GRID.map((row, r) => row.split('').map((cell, c) => {
          const here = state.row === r && state.col === c;
          return (
            <div key={`${r}-${c}`} className="maze-cell" data-wall={cell === '#'} data-exit={cell === 'E'}>
              {here ? '🐟' : cell === 'E' ? '⛵' : ''}
            </div>
          );
        }))}
      </div>
      <div className="maze-controls" aria-label="Controles de direção">
        <span />
        <Button variant="outline" size="icon" onClick={() => move(-1, 0)} aria-label="Para cima"><ArrowUp /></Button>
        <span />
        <Button variant="outline" size="icon" onClick={() => move(0, -1)} aria-label="Para a esquerda"><ArrowLeft /></Button>
        <Button variant="outline" size="icon" onClick={() => move(1, 0)} aria-label="Para baixo"><ArrowDown /></Button>
        <Button variant="outline" size="icon" onClick={() => move(0, 1)} aria-label="Para a direita"><ArrowRight /></Button>
      </div>
      {state.won && <p className="kid-win">🎉 Muito bem! O peixinho chegou ao barco!</p>}
      <Button variant="outline" size="sm" onClick={() => setState(mazeStart(MAZE_GRID))}><RotateCcw />Reiniciar labirinto</Button>
    </div>
  );
}
