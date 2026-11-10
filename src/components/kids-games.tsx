import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Puzzle, Palette, Search, Flag, Brain, Ship, Shield, Layers, Music, Play, Pause, Volume2, VolumeX,
  RotateCcw, Undo2, Sparkles, Shapes,
  Eraser,
} from 'lucide-react';
import { Button } from './ui/button';
import {
  MAZES, mazeStart, mazeMove, type MazeState,
  DIFFERENCE_SETS, differencesOf, differencesProgress,
  PUZZLE_SCENES, PUZZLE_LEVELS, shufflePuzzleGrid, puzzleSolved,
  COLORING_SHEETS, PAINT_BY_NUMBER, FREE_COLORS, FREE_COLOR_GROUPS, colorName, type ColoringSheet,
  dealMemory, dealNoah, NOAH_PAIR_OPTIONS,
  ARMOR_PIECES, ARMOR_ZONES,
} from '@/lib/bible-fun';
import {
  dealGame, drawFromStock, moveCards, isWin, autoFoundation,
  rankLabel, suitColor, SUIT_SYMBOLS, SUIT_NAMES,
  type SolitaireState, type Card, type PileRef,
} from '@/lib/solitaire';
import { gameMusic, trackForGame, MUSIC_TRACKS, type MusicTrackId } from '@/lib/game-music';
import { gameSounds } from '@/lib/game-sounds';
import { gameArt, gameBackground } from '@/lib/game-art';
import { DifferenceIllustration } from './difference-illustration';
import { JigsawPuzzle } from './jigsaw-puzzle';
import sceneJonas from '@/assets/scene-jonas.jpg';
import sceneArca from '@/assets/scene-arca.jpg';
import sceneNatal from '@/assets/scene-natal.jpg';
import sceneMar from '@/assets/scene-mar-vermelho.jpg';
import scenePaes from '@/assets/scene-paes.jpg';

const PUZZLE_IMAGES: Record<string, string> = {
  jonas: sceneJonas,
  arca: sceneArca,
  natal: sceneNatal,
  mar: sceneMar,
  paes: scenePaes,
};

/** Ilustração 3D de um elemento de jogo; retorna null quando não há arte. */
function ArtImg({ art, className }: { art?: string | undefined; className?: string }) {
  const src = gameArt(art);
  if (!src) return null;
  return <img src={src} alt="" aria-hidden="true" className={className} loading="lazy" draggable={false} />;
}

type KidGame = 'puzzle' | 'encaixe' | 'colorir' | 'erros' | 'labirinto' | 'memoria' | 'arca' | 'armadura' | 'paciencia';

const GAMES: { id: KidGame; label: string; icon: typeof Puzzle }[] = [
  { id: 'puzzle', label: 'Quebra-cabeça', icon: Puzzle },
  { id: 'encaixe', label: 'Encaixe', icon: Shapes },
  { id: 'colorir', label: 'Colorir', icon: Palette },
  { id: 'erros', label: 'Sete erros', icon: Search },
  { id: 'labirinto', label: 'Labirinto', icon: Flag },
  { id: 'memoria', label: 'Memória', icon: Brain },
  { id: 'arca', label: 'Arca de Noé', icon: Ship },
  { id: 'armadura', label: 'Armadura de Deus', icon: Shield },
  { id: 'paciencia', label: 'Paciência', icon: Layers },
];

export function KidsZone() {
  const [game, setGame] = useState<KidGame>('puzzle');
  return (
    <div className="kids-zone">
      <MusicControl game={game} />
      <div className="kids-games" role="tablist" aria-label="Jogos do Espaço Kids">
        {GAMES.map(g => (
          <button key={g.id} role="tab" aria-selected={game === g.id} className="kids-game-tab" data-active={game === g.id} onClick={() => setGame(g.id)}>
            <g.icon />{g.label}
          </button>
        ))}
      </div>
      {game === 'puzzle' && <BiblePuzzle />}
      {game === 'encaixe' && <JigsawPuzzle />}
      {game === 'colorir' && <BibleColoring />}
      {game === 'erros' && <SevenErrors />}
      {game === 'labirinto' && <BibleMaze />}
      {game === 'memoria' && <MemoryGame />}
      {game === 'arca' && <NoahArk />}
      {game === 'armadura' && <ArmorOfGod />}
      {game === 'paciencia' && <BibleSolitaire />}
    </div>
  );
}

// ---------------- Música de fundo (trilhas por jogo) ----------------

function MusicControl({ game }: { game: KidGame }) {
  const [playing, setPlaying] = useState(() => gameMusic.playing);
  const [volume, setVolume] = useState(() => gameMusic.volume);
  const [trackId, setTrackId] = useState<MusicTrackId>(() => trackForGame(game).id);

  // Ao trocar de jogo, a trilha correspondente assume com transição suave.
  useEffect(() => {
    const next = trackForGame(game).id;
    setTrackId(next);
    gameMusic.setTrack(next);
  }, [game]);

  useEffect(() => () => gameMusic.pause(), []);

  const toggle = () => {
    if (playing) { gameMusic.pause(); setPlaying(false); }
    else { gameMusic.setVolume(volume); gameMusic.play(trackId); setPlaying(true); }
  };

  const chooseTrack = (id: MusicTrackId) => {
    setTrackId(id);
    gameMusic.setTrack(id);
    if (!playing) { gameMusic.play(id); setPlaying(true); }
  };

  const track = MUSIC_TRACKS.find(t => t.id === trackId) ?? MUSIC_TRACKS[0]!;

  return (
    <div className="kids-music" role="group" aria-label="Música de fundo">
      <span className="kids-music-label"><Music />Trilha musical</span>
      <Button variant="outline" size="sm" onClick={toggle} aria-label={playing ? 'Pausar música' : 'Tocar música'}>
        {playing ? <Pause /> : <Play />}{playing ? 'Pausar' : 'Tocar'}
      </Button>
      <label className="kids-music-track">
        <span className="sr-only">Escolher a trilha musical</span>
        <select
          value={trackId}
          aria-label="Trilha musical"
          onChange={e => chooseTrack(e.target.value as MusicTrackId)}
        >
          {MUSIC_TRACKS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>
      <span className="kids-music-now" aria-live="polite">{playing ? `Tocando: ${track.name}` : 'Música parada'}</span>
      <span className="kids-music-vol">
        {playing ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <input
          type="range" min={0} max={100} value={Math.round(volume * 100)}
          aria-label="Volume da música"
          onChange={e => {
            const v = Number(e.target.value) / 100;
            setVolume(v);
            gameMusic.setVolume(v);
          }}
        />
      </span>
      <span className="kids-music-bars" data-on={playing} aria-hidden="true"><i /><i /><i /><i /></span>
      <SoundControl />
    </div>
  );
}

// ---------------- Efeitos sonoros ----------------

function SoundControl() {
  const [enabled, setEnabled] = useState(() => gameSounds.enabled);
  const [volume, setVolume] = useState(() => gameSounds.volume);

  const toggle = () => {
    const next = !enabled;
    gameSounds.setEnabled(next);
    setEnabled(next);
    if (next) gameSounds.play('colorir', 'select'); // confirmação sonora ao religar
  };

  return (
    <span className="kids-sound" role="group" aria-label="Efeitos sonoros dos jogos">
      <span className="kids-music-label"><Sparkles />Sons dos jogos</span>
      <Button variant="outline" size="sm" onClick={toggle} aria-label={enabled ? 'Desligar efeitos sonoros' : 'Ligar efeitos sonoros'}>
        {enabled ? <Volume2 /> : <VolumeX />}{enabled ? 'Ligados' : 'Mudos'}
      </Button>
      <span className="kids-music-vol">
        <input
          type="range" min={0} max={100} value={Math.round(volume * 100)}
          aria-label="Volume dos efeitos sonoros"
          onChange={e => {
            const v = Number(e.target.value) / 100;
            setVolume(v);
            gameSounds.setVolume(v);
          }}
        />
      </span>
    </span>
  );
}

// ---------------- Quebra-cabeça ----------------

function BiblePuzzle() {
  const [sceneId, setSceneId] = useState(PUZZLE_SCENES[0]!.id);
  const [level, setLevel] = useState(PUZZLE_LEVELS[0]!);
  const [tiles, setTiles] = useState<number[]>(() => shufflePuzzleGrid(PUZZLE_LEVELS[0]!.pieces, Date.now() % 100000));
  const [selected, setSelected] = useState<number | null>(null);
  const scene = PUZZLE_SCENES.find(s => s.id === sceneId) ?? PUZZLE_SCENES[0]!;
  const solved = puzzleSolved(tiles);

  const restart = (newScene = sceneId, newLevel = level) => {
    setSceneId(newScene);
    setLevel(newLevel);
    setTiles(shufflePuzzleGrid(newLevel.pieces, Date.now() % 100000));
    setSelected(null);
  };

  const tap = (i: number) => {
    if (solved) return;
    if (selected === null) { setSelected(i); gameSounds.play('puzzle', 'select'); return; }
    if (selected === i) { setSelected(null); return; }
    const next = [...tiles];
    [next[selected], next[i]] = [next[i]!, next[selected]!];
    setTiles(next);
    setSelected(null);
    gameSounds.play('puzzle', puzzleSolved(next) ? 'win' : 'success');
  };

  return (
    <div className="kid-card">
      <h3><Puzzle />Quebra-cabeça bíblico — {scene.title}</h3>
      <p className="quiz-hint">Toque em duas peças para trocá-las de lugar e montar a cena igual à referência.</p>
      <div className="scene-picker" role="group" aria-label="Escolha a cena">
        {PUZZLE_SCENES.map(s => (
          <button key={s.id} className="scene-chip" data-active={sceneId === s.id} onClick={() => restart(s.id)}>{s.title}</button>
        ))}
      </div>
      <div className="puzzle-levels">
        {PUZZLE_LEVELS.map(l => (
          <Button key={l.pieces} variant={level.pieces === l.pieces ? 'ink' : 'outline'} size="sm" onClick={() => restart(sceneId, l)}>{l.label}</Button>
        ))}
      </div>
      <div className="puzzle-area">
        <div className="puzzle-ref">
          <span>Referência</span>
          <img className="puzzle-ref-img" src={PUZZLE_IMAGES[scene.id]} alt={`Cena de referência: ${scene.title}`} width={1536} height={1024} loading="lazy" />
        </div>
        <div className="puzzle-grid" data-cols={level.cols} role="group" aria-label="Peças do quebra-cabeça">
          {tiles.map((t, i) => {
            const col = t % level.cols;
            const row = Math.floor(t / level.cols);
            return (
              <button
                key={i}
                className="puzzle-tile img"
                data-selected={selected === i}
                data-correct={t === i}
                onClick={() => tap(i)}
                aria-label={`Peça ${i + 1}`}
                style={{
                  aspectRatio: `${3 * level.rows} / ${2 * level.cols}`,
                  backgroundImage: `url(${PUZZLE_IMAGES[scene.id]})`,
                  backgroundSize: `${level.cols * 100}% ${level.rows * 100}%`,
                  backgroundPosition: `${(col / (level.cols - 1)) * 100}% ${(row / (level.rows - 1)) * 100}%`,
                }}
              />
            );
          })}
        </div>
      </div>
      {solved
        ? <p className="kid-win">🎉 Parabéns! Você montou o quebra-cabeça! Escolha outra cena para continuar.</p>
        : <p className="quiz-hint">Toque em uma peça e depois em outra para trocar.</p>}
      <Button variant="outline" size="sm" onClick={() => restart()}><RotateCcw />Embaralhar de novo</Button>
    </div>
  );
}

// ---------------- Colorir ----------------

function BibleColoring() {
  const [sheetId, setSheetId] = useState(COLORING_SHEETS[0]?.id ?? 'arca');
  const [zoomed, setZoomed] = useState(false);
  const [mode, setMode] = useState<'livre' | 'numeros'>('livre');
  const [color, setColor] = useState(FREE_COLORS[0] ?? '');
  const [fills, setFills] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Record<string, string>[]>([]);
  const sheet: ColoringSheet | undefined = COLORING_SHEETS.find(s => s.id === sheetId) ?? COLORING_SHEETS[0];

  if (!sheet) return null;

  const paint = (regionId: string, number: number) => {
    if (mode === 'numeros') {
      const expected = PAINT_BY_NUMBER.find(p => p.n === number);
      if (!expected || color !== expected.color) { gameSounds.play('colorir', 'error'); return; }
      const next = { ...fills, [regionId]: expected.color };
      setHistory(h => [...h, fills]);
      setFills(next);
      const finished = sheet.regions.every(r => next[r.id] === PAINT_BY_NUMBER.find(p => p.n === r.number)?.color);
      gameSounds.play('colorir', finished ? 'win' : 'success');
    } else {
      setHistory(h => [...h, fills]);
      setFills(f => ({ ...f, [regionId]: color }));
      gameSounds.play('colorir', 'success');
    }
  };

  const undo = () => {
    setHistory(h => {
      const prev = h[h.length - 1];
      if (prev) setFills(prev);
      return h.slice(0, -1);
    });
  };

  const clear = () => { setHistory(h => [...h, fills]); setFills({}); };
  const pickSheet = (id: string) => { setSheetId(id); setFills({}); setHistory([]); };

  const done = mode === 'numeros' && sheet.regions.every(r => fills[r.id] === PAINT_BY_NUMBER.find(p => p.n === r.number)?.color);

  return (
    <div className="kid-card coloring-card">
      <h3><Palette />Colorir — {sheet.title}</h3>
      <p className="quiz-hint">1. Escolha um desenho. 2. Toque numa cor. 3. Toque numa parte do desenho para pintar.</p>
      <div className="scene-picker" role="group" aria-label="Escolha o desenho">
        {COLORING_SHEETS.map(s => (
          <Button variant="outline" key={s.id} className="scene-chip" data-active={sheetId === s.id} onClick={() => pickSheet(s.id)}>{s.title}</Button>
        ))}
      </div>
      <div className="puzzle-levels">
        <Button variant={mode === 'livre' ? 'ink' : 'outline'} size="sm" onClick={() => setMode('livre')}>Pintura livre</Button>
        <Button variant={mode === 'numeros' ? 'ink' : 'outline'} size="sm" onClick={() => { setMode('numeros'); setColor(PAINT_BY_NUMBER[0]?.color ?? ''); }}>Pintura por números</Button>
      </div>
      <div className="color-current" aria-live="polite">
        <span className="color-current-swatch" style={{ background: color }} />Cor escolhida: <strong>{colorName(color)}</strong>
      </div>
      {mode === 'livre' ? (
        <div className="color-groups">
          {FREE_COLOR_GROUPS.map(g => (
            <div key={g.name} className="color-group" role="group" aria-label={g.name}>
              <span className="color-group-name">{g.name}</span>
              <div className="color-palette">
                {g.colors.map(cc => (
                  <Button variant="outline" size="icon" key={cc.color} className="color-dot" data-active={color === cc.color} aria-pressed={color === cc.color} style={{ background: cc.color }} onClick={() => { setColor(cc.color); gameSounds.play('colorir', 'select'); }} aria-label={cc.name} title={cc.name} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="color-palette" role="group" aria-label="Cores numeradas">
          {PAINT_BY_NUMBER.map(pp => (
            <Button variant="outline" size="icon" key={pp.n} className="color-dot color-dot-num" data-active={color === pp.color} aria-pressed={color === pp.color} style={{ background: pp.color }} onClick={() => { setColor(pp.color); gameSounds.play('colorir', 'select'); }} aria-label={`${pp.n} — ${pp.name}`} title={pp.name}><span>{pp.n}</span></Button>
          ))}
        </div>
      )}
      {mode === 'numeros' && (
        <div className="paint-legend">
          {PAINT_BY_NUMBER.map(p => <span key={p.n}><i style={{ background: p.color }} />{p.n} = {p.name}</span>)}
        </div>
      )}
      <Button variant="outline" className="color-zoom" aria-pressed={zoomed} onClick={() => setZoomed(v => !v)}><Search />{zoomed ? 'Ver desenho inteiro' : 'Ampliar para pintar'}</Button>
      <div className="coloring-frame" data-zoomed={zoomed} tabIndex={zoomed ? 0 : undefined} aria-label="Área do desenho">
      <svg viewBox="-2 -2 404 264" className="coloring-sheet" role="group" aria-label={`Desenho para colorir: ${sheet.title}`}>
        {sheet.regions.map(r => (
          <g key={r.id} className="coloring-region" data-region={r.id} role="button" tabIndex={0} aria-label={`Pintar ${r.label}`} onClick={() => paint(r.id, r.number)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); paint(r.id, r.number); } }}>
            {r.shape.kind === 'rect' && <rect x={r.shape.x} y={r.shape.y} width={r.shape.w} height={r.shape.h} fill={fills[r.id] ?? 'var(--coloring-paper)'} stroke="var(--coloring-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
            {r.shape.kind === 'circle' && <circle cx={r.shape.cx} cy={r.shape.cy} r={r.shape.r} fill={fills[r.id] ?? 'var(--coloring-paper)'} stroke="var(--coloring-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
            {r.shape.kind === 'ellipse' && <ellipse cx={r.shape.cx} cy={r.shape.cy} rx={r.shape.rx} ry={r.shape.ry} fill={fills[r.id] ?? 'var(--coloring-paper)'} stroke="var(--coloring-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
            {r.shape.kind === 'path' && <path d={r.shape.d} fill={fills[r.id] ?? 'var(--coloring-paper)'} stroke="var(--coloring-ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
            <title>{r.label}</title>
          </g>
        ))}
        {sheet.details?.map((d, i) => <path key={`d${i}`} d={d} fill="none" stroke="var(--coloring-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />)}
        {sheet.dots?.map((d, i) => <circle key={`o${i}`} cx={d.cx} cy={d.cy} r={d.r} fill="var(--coloring-ink)" pointerEvents="none" />)}
        {mode === 'numeros' && sheet.regions.map(r => (
          <text key={r.id} x={r.labelX} y={r.labelY} textAnchor="middle" fontSize="20" fontWeight="bold" fill="var(--coloring-ink)" stroke="var(--coloring-paper)" strokeWidth="3" paintOrder="stroke" pointerEvents="none">
            {fills[r.id] ? '' : r.number}
          </text>
        ))}
      </svg>
      </div>
      {done && <p className="kid-win">🎉 Ficou lindo! Você completou a pintura por números!</p>}
      <div className="puzzle-levels coloring-actions">
        <Button variant="outline" size="lg" onClick={undo} disabled={history.length === 0}><Undo2 />Desfazer</Button>
        <Button variant="outline" size="lg" onClick={clear}><Eraser />Limpar desenho</Button>
        <Button variant="outline" size="lg" onClick={() => { setFills({}); setHistory([]); }}><RotateCcw />Recomeçar</Button>
      </div>
    </div>
  );
}

// ---------------- Jogo dos sete erros ----------------

function SevenErrors() {
  const [setId, setSetId] = useState(DIFFERENCE_SETS[0]?.id ?? 'criacao');
  const [found, setFound] = useState<string[]>([]);
  const set = DIFFERENCE_SETS.find(s => s.id === setId) ?? DIFFERENCE_SETS[0];
  if (!set) return null;
  const diffs = differencesOf(set);
  const complete = found.length === diffs.length;
  const mark = (id: string) => {
    if (found.includes(id)) return;
    const next = [...found, id];
    setFound(next);
    gameSounds.play('erros', next.length === diffs.length ? 'win' : 'success');
  };

  const scene = (variant: 'a' | 'b') => (
    <div className="errors-scene" role="group" aria-label={variant === 'a' ? 'Cena original' : 'Cena com diferenças — toque onde encontrar uma diferença'}>
      {gameBackground(set.bgImage) && (
        <img className="errors-bg" src={gameBackground(set.bgImage)} alt="" aria-hidden="true" loading="lazy" draggable={false} />
      )}
      {set.elements.filter(e => variant === 'a' || !e.diff).map(e => (
        <span key={e.id} className="errors-emoji" style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.size / 3}%` }}>
          {gameArt(e.art) ? <ArtImg art={e.art} className="errors-art" /> : <DifferenceIllustration symbol={e.emoji} />}
        </span>
      ))}
      {variant === 'b' && diffs.map(d => {
        const isFound = found.includes(d.id);
        return (
          <Button variant="ghost" key={d.id} className="errors-spot" data-found={isFound} aria-pressed={isFound}
            style={{ left: `clamp(24px, ${d.x}%, calc(100% - 24px))`, top: `clamp(24px, ${d.y}%, calc(100% - 24px))`, width: `${d.size / 3 + 2}%` }}
            onClick={() => mark(d.id)} aria-label={`Diferença: ${d.id}${isFound ? ' (encontrada)' : ''}`} />
        );
      })}
    </div>
  );

  return (
    <div className="kid-card">
      <h3><Search />Jogo dos sete erros — {set.title}</h3>
      <p className="quiz-hint">Compare as duas cenas e toque, na cena com diferenças, nos lugares onde algo sumiu ou mudou.</p>
      <div className="scene-picker" role="group" aria-label="Escolha o cenário">
        {DIFFERENCE_SETS.map(s => (
          <Button variant="outline" key={s.id} className="scene-chip" data-active={setId === s.id} onClick={() => { setSetId(s.id); setFound([]); }}>{s.title}</Button>
        ))}
      </div>
      <p className="errors-progress" aria-live="polite">{differencesProgress(set, found)}</p>
      <div className="errors-pair">{scene('a')}{scene('b')}</div>
      {complete && <p className="kid-win">🎉 Incrível! Você encontrou todas as diferenças! Escolha outro cenário para continuar.</p>}
      <Button variant="outline" size="sm" onClick={() => setFound([])}><RotateCcw />Começar de novo</Button>
    </div>
  );
}

// ---------------- Labirinto ----------------

function BibleMaze() {
  const [mazeId, setMazeId] = useState(MAZES[0]!.id);
  const maze = MAZES.find(m => m.id === mazeId) ?? MAZES[0]!;
  const [state, setState] = useState<MazeState>(() => mazeStart(MAZES[0]!.grid));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { ref.current?.focus(); }, [mazeId]);

  const pick = (id: string) => {
    const m = MAZES.find(x => x.id === id) ?? MAZES[0]!;
    setMazeId(id);
    setState(mazeStart(m.grid));
  };

  const move = (dr: number, dc: number) => setState(s => {
    const next = mazeMove(s, maze.grid, dr, dc);
    if (next.won && !s.won) gameSounds.play('labirinto', 'win');
    else if (next.row !== s.row || next.col !== s.col) gameSounds.play('labirinto', 'select');
    return next;
  });
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const d = map[e.key];
    if (d) { e.preventDefault(); move(d[0], d[1]); }
  };

  return (
    <div className="kid-card">
      <h3><Flag />Labirinto bíblico — {maze.title}</h3>
      <p className="quiz-hint">{maze.hint} Use as setas do teclado ou os botões grandes abaixo.</p>
      <div className="scene-picker" role="group" aria-label="Escolha o labirinto">
        {MAZES.map(m => (
          <button key={m.id} className="scene-chip" data-active={mazeId === m.id} onClick={() => pick(m.id)}>{m.hero} {m.title}</button>
        ))}
      </div>
      <div className="maze" role="application" aria-label={`Labirinto: ${maze.title}`} tabIndex={0} onKeyDown={onKey} ref={ref}>
        {maze.grid.map((row, r) => row.split('').map((cell, c) => {
          const here = state.row === r && state.col === c;
          return (
            <div key={`${r}-${c}`} className="maze-cell" data-wall={cell === '#'} data-exit={cell === 'E'}>
              {here
                ? <span className="maze-hero" data-facing={state.facing}>{gameArt(maze.heroArt) ? <ArtImg art={maze.heroArt} className="maze-art" /> : maze.hero}</span>
                : cell === 'E'
                  ? (gameArt(maze.goalArt) ? <ArtImg art={maze.goalArt} className="maze-art" /> : maze.goal)
                  : cell === 'S' ? <span className="maze-start" aria-hidden="true">•</span> : ''}
            </div>
          );
        }))}
      </div>
      <div className="maze-controls" aria-label="Controles de direção">
        <span />
        <Button variant="outline" size="icon" onClick={() => move(-1, 0)} aria-label="Para cima">⬆️</Button>
        <span />
        <Button variant="outline" size="icon" onClick={() => move(0, -1)} aria-label="Para a esquerda">⬅️</Button>
        <Button variant="outline" size="icon" onClick={() => move(1, 0)} aria-label="Para baixo">⬇️</Button>
        <Button variant="outline" size="icon" onClick={() => move(0, 1)} aria-label="Para a direita">➡️</Button>
      </div>
      {state.won && <p className="kid-win">🎉 Muito bem! Você chegou ao destino!</p>}
      <Button variant="outline" size="sm" onClick={() => setState(mazeStart(maze.grid))}><RotateCcw />Reiniciar labirinto</Button>
    </div>
  );
}

// ---------------- Jogo da memória ----------------

function MemoryGame() {
  const [pairs, setPairs] = useState(6);
  const [cards, setCards] = useState(() => dealMemory(6, Date.now() % 100000));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const won = matched.length === pairs && pairs > 0;

  useEffect(() => {
    if (won && startedAt) setElapsed(Math.round((Date.now() - startedAt) / 1000));
  }, [won, startedAt]);

  const restart = (newPairs = pairs) => {
    setPairs(newPairs);
    setCards(dealMemory(newPairs, Date.now() % 100000));
    setFlipped([]); setMatched([]); setAttempts(0); setStartedAt(null); setElapsed(0);
  };

  const flip = (key: number) => {
    const card = cards.find(c => c.key === key);
    if (!card || flipped.includes(key) || matched.includes(card.symbolId) || flipped.length === 2) return;
    if (startedAt === null) setStartedAt(Date.now());
    gameSounds.play('memoria', 'select');
    const next = [...flipped, key];
    setFlipped(next);
    if (next.length === 2) {
      setAttempts(a => a + 1);
      const first = cards.find(c => c.key === next[0]!);
      const second = cards.find(c => c.key === next[1]!);
      if (first && second && first.symbolId === second.symbolId) {
        const newMatched = [...matched, first.symbolId];
        setMatched(newMatched);
        setFlipped([]);
        gameSounds.play('memoria', newMatched.length === pairs ? 'win' : 'success');
      } else {
        gameSounds.play('memoria', 'error');
        setTimeout(() => setFlipped([]), 900);
      }
    }
  };

  return (
    <div className="kid-card">
      <h3><Brain />Jogo da memória — símbolos da fé</h3>
      <p className="quiz-hint">Encontre os pares iguais. Toque em duas cartas para virá-las.</p>
      <div className="puzzle-levels">
        {[4, 6, 8, 12].map(n => (
          <Button key={n} variant={pairs === n ? 'ink' : 'outline'} size="sm" onClick={() => restart(n)}>{n} pares</Button>
        ))}
      </div>
      <p className="errors-progress" aria-live="polite">Tentativas: {attempts} · Pares encontrados: {matched.length} de {pairs}</p>
      <div className="memory-grid" data-pairs={pairs}>
        {cards.map(c => {
          const isUp = flipped.includes(c.key) || matched.includes(c.symbolId);
          return (
            <button key={c.key} className="memory-card" data-up={isUp} data-matched={matched.includes(c.symbolId)}
              onClick={() => flip(c.key)} aria-label={isUp ? `Carta ${c.name}` : 'Carta virada para baixo'}>
              <span className="memory-face memory-back" aria-hidden="true"><ArtImg art="carta-verso" className="card-back-art" /></span>
              <span className="memory-face memory-front" aria-hidden="true">{gameArt(c.art) ? <ArtImg art={c.art} className="memory-art" /> : c.emoji}</span>
            </button>
          );
        })}
      </div>
      {won && <p className="kid-win">🎉 Parabéns! Você encontrou todos os pares em {attempts} tentativas e {elapsed} segundos!</p>}
      <Button variant="outline" size="sm" onClick={() => restart()}><RotateCcw />Embaralhar e recomeçar</Button>
    </div>
  );
}

// ---------------- Arca de Noé ----------------

function NoahArk() {
  const [pairs, setPairs] = useState(8);
  const [cards, setCards] = useState(() => dealNoah(8, Date.now() % 100000));
  const [selected, setSelected] = useState<number | null>(null);
  const [boarded, setBoarded] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [wrong, setWrong] = useState<number[]>([]);
  const won = boarded.length === pairs && pairs > 0;

  const restart = (newPairs = pairs) => {
    setPairs(newPairs);
    setCards(dealNoah(newPairs, Date.now() % 100000));
    setSelected(null); setBoarded([]); setMessage(''); setWrong([]);
  };

  const tap = (key: number) => {
    const card = cards.find(c => c.key === key);
    if (!card || boarded.includes(card.animalId) || wrong.length > 0) return;
    if (selected === null) { setSelected(key); gameSounds.play('arca', 'select'); return; }
    if (selected === key) { setSelected(null); return; }
    const first = cards.find(c => c.key === selected)!;
    if (first.animalId === card.animalId) {
      const newBoarded = [...boarded, card.animalId];
      setBoarded(newBoarded);
      setMessage(`🎉 O par de ${card.name.toLowerCase()}s entrou na arca!`);
      setSelected(null);
      gameSounds.play('arca', newBoarded.length === pairs ? 'win' : 'success');
    } else {
      setWrong([selected, key]);
      setSelected(null);
      gameSounds.play('arca', 'error');
      setTimeout(() => setWrong([]), 700);
    }
  };

  return (
    <div className="kid-card">
      <h3><Ship />A arca de Noé — conduza os pares</h3>
      <p className="quiz-hint">Os animais entraram na arca de dois em dois. Escolha quantos pares você quer conduzir e toque em dois animais iguais para levá-los até a arca.</p>
      <div className="puzzle-levels" role="group" aria-label="Quantidade de pares de animais">
        {NOAH_PAIR_OPTIONS.map(n => (
          <Button key={n} variant={pairs === n ? 'ink' : 'outline'} size="sm" onClick={() => restart(n)}>{n} pares</Button>
        ))}
      </div>
      <p className="errors-progress" aria-live="polite">Pares na arca: {boarded.length} de {pairs}</p>
      <div className="ark-area" aria-label={`Arca com ${boarded.length} de ${pairs} pares`}>
        <span className="ark-icon" aria-hidden="true"><ArtImg art="arca" className="ark-icon-art" /></span>
        <div className="ark-animals">
          {boarded.map(id => {
            const a = cards.find(c => c.animalId === id)!;
            return (
              <span key={id} className="ark-pair">
                {gameArt(a.art) ? <><ArtImg art={a.art} className="ark-animal-art" /><ArtImg art={a.art} className="ark-animal-art" /></> : <>{a.emoji}{a.emoji}</>}
              </span>
            );
          })}
          {boarded.length === 0 && <span className="ark-empty">A arca está esperando os pares…</span>}
        </div>
      </div>
      <div className="noah-grid" data-pairs={pairs}>
        {cards.map(c => {
          const isBoarded = boarded.includes(c.animalId);
          return (
            <button key={c.key} className="noah-card" data-selected={selected === c.key} data-boarded={isBoarded} data-wrong={wrong.includes(c.key)}
              onClick={() => tap(c.key)} disabled={isBoarded} aria-label={`Animal: ${c.name}`}>
              {gameArt(c.art) ? <ArtImg art={c.art} className="noah-art" /> : c.emoji}
            </button>
          );
        })}
      </div>
      {message && !won && <p className="kid-win" aria-live="polite">{message}</p>}
      {won && <p className="kid-win">🎉 Aleluia! Todos os pares entraram na arca, como Deus mandou (Gênesis 7)!</p>}
      <Button variant="outline" size="sm" onClick={() => restart()}><RotateCcw />Nova rodada</Button>
    </div>
  );
}

// ---------------- Armadura de Deus ----------------

function ArmorOfGod() {
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, string>>({}); // zoneId -> pieceId
  const [lastPlaced, setLastPlaced] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const complete = Object.keys(placed).length === ARMOR_PIECES.length;

  const tapPiece = (id: string) => {
    if (Object.values(placed).includes(id)) return;
    setSelected(s => (s === id ? null : id));
    setHint('');
    gameSounds.play('armadura', 'select');
  };

  const tapZone = (zoneId: string) => {
    if (!selected) { setHint('Primeiro toque em uma peça da armadura.'); return; }
    const piece = ARMOR_PIECES.find(p => p.id === selected)!;
    if (piece.zone === zoneId) {
      const next = { ...placed, [zoneId]: selected };
      setPlaced(next);
      setLastPlaced(selected);
      setSelected(null);
      setHint('');
      gameSounds.play('armadura', Object.keys(next).length === ARMOR_PIECES.length ? 'win' : 'success');
    } else {
      setHint(`Hmm… a peça "${piece.name}" vai em outra parte do corpo. Tente de novo!`);
      gameSounds.play('armadura', 'error');
    }
  };

  const restart = () => { setPlaced({}); setSelected(null); setLastPlaced(null); setHint(''); };
  const lastPiece = ARMOR_PIECES.find(p => p.id === lastPlaced);

  return (
    <div className="kid-card">
      <h3><Shield />A armadura de Deus</h3>
      <p className="quiz-hint">Vista o menino com a armadura completa de Deus (Efésios 6:10–18). Toque em uma peça e depois no lugar certo do corpo.</p>
      <div className="armor-layout">
        <div className="armor-figure" role="img" aria-label="Menino vestido, pronto para receber as peças da armadura">
          <svg viewBox="0 0 200 260" aria-hidden="true">
            {/* cabelo atrás */}
            <path d="M 78 34 Q 76 10 100 8 Q 124 10 122 34 Q 124 20 100 18 Q 76 20 78 34 Z" fill="#4a3520" />
            {/* rosto */}
            <circle cx="100" cy="34" r="21" fill="#f2c9a0" stroke="var(--coloring-ink)" strokeWidth="2" />
            {/* cabelo franja */}
            <path d="M 80 30 Q 82 14 100 13 Q 118 14 120 30 Q 112 20 100 20 Q 88 20 80 30 Z" fill="#4a3520" />
            {/* sobrancelhas, olhos, nariz e sorriso */}
            <path d="M 88 28 Q 93 26 97 28" stroke="#4a3520" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M 103 28 Q 107 26 112 28" stroke="#4a3520" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <circle cx="93" cy="33" r="2.4" fill="var(--coloring-ink)" /><circle cx="107" cy="33" r="2.4" fill="var(--coloring-ink)" />
            <circle cx="94" cy="32" r="0.8" fill="#ffffff" /><circle cx="108" cy="32" r="0.8" fill="#ffffff" />
            <path d="M 99 36 Q 100 38 101 36" stroke="#c98f5f" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M 93 42 Q 100 47 107 42" stroke="var(--coloring-ink)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* bochechas rosadas */}
            <circle cx="86" cy="40" r="3" fill="#f2b8a0" opacity="0.7" />
            <circle cx="114" cy="40" r="3" fill="#f2b8a0" opacity="0.7" />
            {/* pescoço */}
            <rect x="94" y="52" width="12" height="8" rx="3" fill="#f2c9a0" stroke="var(--coloring-ink)" strokeWidth="1.5" />
            {/* túnica (roupa-base opaca) com gola, pregas e barra */}
            <path d="M 78 60 L 122 60 L 133 132 Q 100 140 67 132 Z" fill="#7ec3f0" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 90 60 Q 100 68 110 60" fill="none" stroke="var(--coloring-ink)" strokeWidth="1.6" />
            <path d="M 88 78 L 86 126 M 100 80 L 100 130 M 112 78 L 114 126" stroke="#5aa3d8" strokeWidth="1.6" fill="none" />
            <path d="M 67 132 Q 100 140 133 132" fill="none" stroke="#2b6cb0" strokeWidth="2.4" />
            {/* faixa da cintura da túnica */}
            <path d="M 74 100 Q 100 106 126 100 L 126 108 Q 100 114 74 108 Z" fill="#d9a417" stroke="var(--coloring-ink)" strokeWidth="1.6" />
            {/* braços com mangas */}
            <path d="M 78 62 L 54 98 L 63 105 L 85 72 Z" fill="#7ec3f0" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 122 62 L 146 98 L 137 105 L 115 72 Z" fill="#7ec3f0" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 54 98 L 63 105 M 146 98 L 137 105" stroke="#2b6cb0" strokeWidth="2" />
            {/* mãos */}
            <circle cx="59" cy="104" r="7.5" fill="#f2c9a0" stroke="var(--coloring-ink)" strokeWidth="2" />
            <circle cx="141" cy="104" r="7.5" fill="#f2c9a0" stroke="var(--coloring-ink)" strokeWidth="2" />
            {/* pernas (calça da túnica) */}
            <path d="M 80 134 L 79 198 L 94 198 L 96 136 Z" fill="#e8dfc8" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 104 136 L 106 198 L 121 198 L 120 134 Z" fill="#e8dfc8" stroke="var(--coloring-ink)" strokeWidth="2" />
            {/* sandálias com tiras */}
            <path d="M 76 198 L 97 198 L 97 210 Q 86 214 76 210 Z" fill="#8a6d4b" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 103 198 L 124 198 L 124 210 Q 114 214 103 210 Z" fill="#8a6d4b" stroke="var(--coloring-ink)" strokeWidth="2" />
            <path d="M 79 202 L 94 202 M 106 202 L 121 202" stroke="#5c4326" strokeWidth="1.6" />
          </svg>
          {ARMOR_ZONES.map(z => {
            const pieceId = placed[z.id];
            const piece = ARMOR_PIECES.find(p => p.id === pieceId);
            return (
              <button key={z.id} className="armor-zone" data-filled={!!piece} data-target={selected !== null && !piece}
                style={{ left: `${z.x}%`, top: `${z.y}%` }} onClick={() => tapZone(z.id)}
                aria-label={piece ? `${z.label}: ${piece.name} colocada` : `${z.label}: toque para colocar a peça selecionada`}>
                {piece ? (gameArt(piece.art) ? <ArtImg art={piece.art} className="armor-art" /> : piece.emoji) : <span className="armor-zone-plus">+</span>}
              </button>
            );
          })}
        </div>
        <div className="armor-side">
          <div className="armor-pieces" role="group" aria-label="Peças da armadura">
            {ARMOR_PIECES.map(p => {
              const isPlaced = Object.values(placed).includes(p.id);
              return (
                <button key={p.id} className="armor-piece" data-selected={selected === p.id} data-placed={isPlaced}
                  onClick={() => tapPiece(p.id)} disabled={isPlaced} aria-label={`Peça: ${p.name}`}>
                  <span aria-hidden="true">{gameArt(p.art) ? <ArtImg art={p.art} className="armor-art" /> : p.emoji}</span>{p.name}
                </button>
              );
            })}
          </div>
          {lastPiece && (
            <div className="armor-explain" aria-live="polite">
              <strong>{gameArt(lastPiece.art) ? <ArtImg art={lastPiece.art} className="armor-art armor-art-inline" /> : lastPiece.emoji} {lastPiece.name}</strong>
              <p>{lastPiece.explanation}</p>
              <span className="armor-ref">{lastPiece.reference}</span>
            </div>
          )}
          {hint && <p className="quiz-hint" aria-live="polite">{hint}</p>}
        </div>
      </div>
      {complete && <p className="kid-win">🎉 Você vestiu toda a armadura de Deus! "Fortalecei-vos no Senhor e na força do seu poder." (Efésios 6:10)</p>}
      <Button variant="outline" size="sm" onClick={restart}><RotateCcw />Recomeçar</Button>
    </div>
  );
}

// ---------------- Paciência bíblica ----------------

interface SolSelection { from: PileRef; count: number; }

function BibleSolitaire() {
  const [state, setState] = useState<SolitaireState>(() => dealGame(Date.now() % 100000));
  const [history, setHistory] = useState<SolitaireState[]>([]);
  const [selected, setSelected] = useState<SolSelection | null>(null);
  const [challenge, setChallenge] = useState(false);
  const [moves, setMoves] = useState(0);
  const won = isWin(state);

  const apply = (next: SolitaireState | null) => {
    if (!next) { setSelected(null); gameSounds.play('paciencia', 'error'); return; }
    setHistory(h => [...h, state]);
    setState(next);
    setMoves(m => m + 1);
    setSelected(null);
    gameSounds.play('paciencia', isWin(next) ? 'win' : 'success');
  };

  const restart = (hard = challenge) => {
    setChallenge(hard);
    setState(dealGame(Date.now() % 100000));
    setHistory([]); setSelected(null); setMoves(0);
  };

  const undo = () => {
    setHistory(h => {
      const prev = h[h.length - 1];
      if (prev) { setState(prev); setSelected(null); }
      return h.slice(0, -1);
    });
  };

  const clickPile = (ref: PileRef) => {
    if (selected) {
      apply(moveCards(state, selected.from, ref, selected.count));
      return;
    }
    // Selecionar origem
    if (ref.type === 'waste' && state.waste.length > 0) setSelected({ from: ref, count: 1 });
    else if (ref.type === 'foundation' && state.foundations[ref.index]!.length > 0) setSelected({ from: ref, count: 1 });
  };

  const clickTableauCard = (col: number, cardIndex: number) => {
    const pile = state.tableau[col]!;
    const card = pile[cardIndex]!;
    if (selected) {
      apply(moveCards(state, selected.from, { type: 'tableau', index: col }, selected.count));
      return;
    }
    if (!card.faceUp) return;
    setSelected({ from: { type: 'tableau', index: col }, count: pile.length - cardIndex });
  };

  const clickTableauEmpty = (col: number) => {
    if (selected) apply(moveCards(state, selected.from, { type: 'tableau', index: col }, selected.count));
  };

  const renderCard = (card: Card, opts: { onClick?: () => void; selected?: boolean; small?: boolean } = {}) => (
    <button key={`${card.suit}-${card.rank}`} className="sol-card" data-color={suitColor(card.suit)} data-selected={opts.selected ?? false}
      onClick={opts.onClick} aria-label={`${rankLabel(card.rank)} de ${SUIT_NAMES[card.suit]}`}>
      <span className="sol-rank">{rankLabel(card.rank)}</span>
      <span className="sol-suit">{SUIT_SYMBOLS[card.suit]}</span>
    </button>
  );

  const isSelected = (ref: PileRef, count: number) =>
    selected !== null && selected.from.type === ref.type &&
    (ref.type === 'waste' || (selected.from as { index?: number }).index === (ref as { index?: number }).index) &&
    selected.count === count;

  return (
    <div className="kid-card kid-card-wide">
      <h3><Layers />Paciência bíblica</h3>
      <p className="quiz-hint">Ordene as cartas nas quatro fundações, do Ás ao Rei, com o mesmo símbolo. Nas colunas, coloque em ordem decrescente alternando os símbolos claros e escuros. Toque em uma carta e depois no destino.</p>
      <div className="puzzle-levels">
        <Button variant={!challenge ? 'ink' : 'outline'} size="sm" onClick={() => restart(false)}>Versão simples</Button>
        <Button variant={challenge ? 'ink' : 'outline'} size="sm" onClick={() => restart(true)}>Desafio</Button>
        <Button variant="outline" size="lg" onClick={undo} disabled={history.length === 0}><Undo2 />Desfazer</Button>
        <Button variant="outline" size="sm" onClick={() => restart()}><RotateCcw />Reiniciar</Button>
        <Button variant="outline" size="sm" onClick={() => apply(autoFoundation(state))}><Sparkles />Enviar à fundação</Button>
      </div>
      <p className="errors-progress" aria-live="polite">Movimentos: {moves}{challenge ? ' · Modo desafio: sem reciclar o monte' : ''}</p>
      <div className="sol-table">
        <div className="sol-top">
          <button className="sol-card sol-stock" onClick={() => {
            if (challenge && state.stock.length === 0) return; // desafio: sem reciclagem
            gameSounds.play('paciencia', 'select');
            apply(drawFromStock(state));
          }} aria-label={state.stock.length > 0 ? `Virar carta do monte (${state.stock.length} restantes)` : 'Monte vazio'}>
            {state.stock.length > 0 ? <span className="sol-back" aria-hidden="true"><ArtImg art="carta-verso" className="card-back-art" /></span> : <span className="sol-empty" aria-hidden="true">↺</span>}
          </button>
          <div className="sol-waste">
            {state.waste.length > 0
              ? renderCard(state.waste[state.waste.length - 1]!, { onClick: () => clickPile({ type: 'waste' }), selected: isSelected({ type: 'waste' }, 1) })
              : <div className="sol-slot" aria-label="Descarte vazio" />}
          </div>
          <div className="sol-foundations">
            {state.foundations.map((f, i) => (
              <div key={i} className="sol-foundation">
                {f.length > 0
                  ? renderCard(f[f.length - 1]!, { onClick: () => clickPile({ type: 'foundation', index: i }), selected: isSelected({ type: 'foundation', index: i }, 1) })
                  : <button className="sol-slot" onClick={() => clickPile({ type: 'foundation', index: i })} aria-label={`Fundação ${i + 1} vazia`}>A</button>}
              </div>
            ))}
          </div>
        </div>
        <div className="sol-tableau">
          {state.tableau.map((pile, col) => (
            <div key={col} className="sol-column">
              {pile.length === 0 && <button className="sol-slot" onClick={() => clickTableauEmpty(col)} aria-label={`Coluna ${col + 1} vazia`} />}
              {pile.map((card, ci) => (
                <div key={`${card.suit}-${card.rank}`} className="sol-stacked">
                  {card.faceUp
                    ? renderCard(card, { onClick: () => clickTableauCard(col, ci), selected: selected?.from.type === 'tableau' && (selected.from as { index: number }).index === col && ci >= pile.length - selected.count })
                    : <div className="sol-card sol-facedown" aria-label="Carta virada"><span className="sol-back" aria-hidden="true"><ArtImg art="carta-verso" className="card-back-art" /></span></div>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {won && <p className="kid-win">🎉 Parabéns! Você completou a paciência em {moves} movimentos!</p>}
    </div>
  );
}
