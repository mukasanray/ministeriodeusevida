import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Shapes, RotateCcw, Lightbulb, ZoomIn, Volume2, VolumeX, PartyPopper } from 'lucide-react';
import { Button } from './ui/button';
import { Confetti } from './bible-fun';
import {
  JIGSAW_LEVELS, buildPieces, piecePath, pieceCount, scatterPieces,
  snapRadius, isSnapped, jigsawProgress, trayRows, TAB_MARGIN,
  type JigsawLevel, type JigsawPiece,
} from '@/lib/jigsaw';
import sceneJonas from '@/assets/scene-jonas.jpg';
import sceneArca from '@/assets/scene-arca.jpg';
import sceneNatal from '@/assets/scene-natal.jpg';
import sceneDavi from '@/assets/scene-davi.jpg';
import sceneMar from '@/assets/scene-mar-vermelho.jpg';

interface JigsawScene {
  id: string;
  title: string;
  src: string;
}

const SCENES: JigsawScene[] = [
  { id: 'jonas', title: 'Jonas e o grande peixe', src: sceneJonas },
  { id: 'arca', title: 'A arca de Noé', src: sceneArca },
  { id: 'natal', title: 'O nascimento de Jesus', src: sceneNatal },
  { id: 'davi', title: 'Davi e Golias', src: sceneDavi },
  { id: 'mar', title: 'A travessia do Mar Vermelho', src: sceneMar },
];

// Sistema de coordenadas lógico: o quadro tem sempre 900x600 e a
// superfície inteira é escalada por CSS para caber na largura disponível.
const BOARD_W = 900;
const BOARD_H = 600;

interface PiecePos { x: number; y: number }

function trayHeight(level: JigsawLevel): number {
  const cellH = BOARD_H / level.rows;
  return trayRows(level, BOARD_W) * (cellH * 1.15 + 4) + 16;
}

// Efeitos sonoros suaves e opcionais via WebAudio.
function useJigsawSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(true);
  const ctx = () => {
    if (!ctxRef.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) ctxRef.current = new AC();
    }
    return ctxRef.current;
  };
  const tone = (freq: number, start: number, dur: number, gain = 0.08) => {
    const c = ctx();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + dur);
    osc.connect(g).connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + dur);
  };
  const click = useCallback(() => { if (enabled) tone(660, 0, 0.12); }, [enabled]);
  const fanfare = useCallback(() => {
    if (!enabled) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.3, 0.1));
  }, [enabled]);
  return { enabled, setEnabled, click, fanfare };
}

export function JigsawPuzzle() {
  const [sceneId, setSceneId] = useState(SCENES[0]!.id);
  const [levelId, setLevelId] = useState(JIGSAW_LEVELS[0]!.id);
  const level = JIGSAW_LEVELS.find(l => l.id === levelId) ?? JIGSAW_LEVELS[0]!;
  const scene = SCENES.find(s => s.id === sceneId) ?? SCENES[0]!;

  const [seed, setSeed] = useState(() => Date.now());
  const pieces = useMemo(() => buildPieces(level, seed), [level, seed]);
  const [positions, setPositions] = useState<Map<number, PiecePos>>(new Map());
  const [placed, setPlaced] = useState<Set<number>>(new Set());
  const [zTop, setZTop] = useState(10);
  const [zMap, setZMap] = useState<Map<number, number>>(new Map());
  const [hintPiece, setHintPiece] = useState<number | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const sound = useJigsawSound();

  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const dragRef = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const cellW = BOARD_W / level.cols;
  const cellH = BOARD_H / level.rows;
  const margin = Math.min(cellW, cellH) * TAB_MARGIN;
  const trayH = trayHeight(level);
  const surfaceH = BOARD_H + trayH + 12;
  const total = pieceCount(level);
  const won = placed.size === total;

  const reset = useCallback((newScene = sceneId, newLevel = levelId) => {
    const lv = JIGSAW_LEVELS.find(l => l.id === newLevel) ?? JIGSAW_LEVELS[0]!;
    const s = Date.now();
    setSeed(s);
    setSceneId(newScene);
    setLevelId(newLevel);
    const spots = scatterPieces(lv, BOARD_W, BOARD_H, BOARD_H + 12, trayHeight(lv), s);
    setPositions(new Map(spots.map(sp => [sp.pieceId, { x: sp.x, y: sp.y }])));
    setPlaced(new Set());
    setZMap(new Map());
    setHintPiece(null);
    setShowModel(false);
  }, [sceneId, levelId]);

  // Monta a partida inicial.
  useEffect(() => { reset(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  // Escala responsiva da superfície lógica.
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / BOARD_W);
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toLogical = (clientX: number, clientY: number) => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
  };

  const onPointerDown = (e: React.PointerEvent, piece: JigsawPiece) => {
    if (placed.has(piece.id) || won) return;
    e.preventDefault();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const pos = positions.get(piece.id);
    if (!pos) return;
    const p = toLogical(e.clientX, e.clientY);
    dragRef.current = { id: piece.id, dx: p.x - pos.x, dy: p.y - pos.y };
    setZTop(z => {
      setZMap(m => new Map(m).set(piece.id, z + 1));
      return z + 1;
    });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = toLogical(e.clientX, e.clientY);
    setPositions(m => new Map(m).set(drag.id, { x: p.x - drag.dx, y: p.y - drag.dy }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const piece = pieces.find(pc => pc.id === drag.id);
    const pos = positions.get(drag.id);
    if (!piece || !pos) return;
    const targetX = piece.col * cellW;
    const targetY = piece.row * cellH;
    if (isSnapped(pos.x, pos.y, targetX, targetY, snapRadius(level, BOARD_W, BOARD_H))) {
      setPositions(m => new Map(m).set(drag.id, { x: targetX, y: targetY }));
      setPlaced(s => {
        const next = new Set(s).add(drag.id);
        if (next.size === total) sound.fanfare();
        else sound.click();
        return next;
      });
      setHintPiece(h => (h === drag.id ? null : h));
    }
  };

  const hint = () => {
    const next = pieces.find(pc => !placed.has(pc.id));
    if (!next) return;
    setHintPiece(next.id);
    window.setTimeout(() => setHintPiece(h => (h === next.id ? null : h)), 3200);
  };

  return (
    <div className="kid-card jigsaw-card">
      <h3><Shapes />Quebra-cabeça de encaixe — {scene.title}</h3>
      <p className="quiz-hint">
        Arraste cada peça solta até o lugar certo no quadro, como um quebra-cabeça de verdade.
        A peça encaixa sozinha quando chega perto da posição correta.
      </p>

      <div className="scene-picker" role="group" aria-label="Escolha a cena">
        {SCENES.map(s => (
          <button key={s.id} className="scene-chip" data-active={sceneId === s.id} onClick={() => reset(s.id)}>{s.title}</button>
        ))}
      </div>

      <div className="puzzle-levels" role="group" aria-label="Escolha o nível">
        {JIGSAW_LEVELS.map(l => (
          <Button key={l.id} variant={levelId === l.id ? 'ink' : 'outline'} size="sm" onClick={() => reset(sceneId, l.id)}>
            {l.label} ({pieceCount(l)})
          </Button>
        ))}
      </div>

      <div className="jigsaw-toolbar">
        <span className="jigsaw-progress" role="status">{jigsawProgress(placed.size, total)}</span>
        <div className="jigsaw-actions">
          <Button variant="outline" size="sm" onClick={() => setShowModel(v => !v)} data-active={showModel}>
            {showModel ? 'Esconder modelo' : 'Ver modelo'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setZoomOpen(true)}><ZoomIn />Ampliar referência</Button>
          <Button variant="outline" size="sm" onClick={hint} disabled={won}><Lightbulb />Dica</Button>
          <Button variant="outline" size="sm" onClick={() => reset()}><RotateCcw />Reiniciar</Button>
          <Button variant="outline" size="sm" onClick={() => sound.setEnabled(!sound.enabled)} aria-label={sound.enabled ? 'Desligar sons' : 'Ligar sons'}>
            {sound.enabled ? <Volume2 /> : <VolumeX />}
          </Button>
        </div>
      </div>

      <div
        ref={surfaceRef}
        className="jigsaw-surface"
        style={{ height: Math.ceil(surfaceH * scale) }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="jigsaw-logical" style={{ width: BOARD_W, height: surfaceH, transform: `scale(${scale})` }}>
          <div className="jigsaw-board" style={{ width: BOARD_W, height: BOARD_H }}>
            {showModel && !won && (
              <img src={scene.src} alt="" className="jigsaw-model" width={1536} height={1024} loading="lazy" />
            )}
            {won && (
              <img src={scene.src} alt={`Cena completa: ${scene.title}`} className="jigsaw-done-img" width={1536} height={1024} loading="lazy" />
            )}
            {hintPiece !== null && (() => {
              const hp = pieces.find(pc => pc.id === hintPiece);
              return hp ? (
                <span
                  className="jigsaw-hint-ring"
                  style={{ left: hp.col * cellW, top: hp.row * cellH, width: cellW, height: cellH }}
                  aria-hidden="true"
                />
              ) : null;
            })()}
          </div>

          {pieces.map(piece => {
            const pos = positions.get(piece.id);
            if (!pos) return null;
            const isPlaced = placed.has(piece.id);
            const w = cellW + margin * 2;
            const h = cellH + margin * 2;
            const d = piecePath(piece.edges, cellW, cellH);
            return (
              <div
                key={piece.id}
                className="jigsaw-piece"
                data-placed={isPlaced}
                role="button"
                aria-label={`Peça ${piece.id + 1} de ${total}${isPlaced ? ' (encaixada)' : ''}`}
                style={{
                  left: pos.x - margin,
                  top: pos.y - margin,
                  width: w,
                  height: h,
                  zIndex: isPlaced ? 1 : (zMap.get(piece.id) ?? 2),
                  touchAction: 'none',
                }}
                onPointerDown={e => onPointerDown(e, piece)}
              >
                <svg viewBox={`${-margin} ${-margin} ${w} ${h}`} width="100%" height="100%" aria-hidden="true">
                  <defs>
                    <clipPath id={`jclip-${piece.id}`}>
                      <path d={d} />
                    </clipPath>
                  </defs>
                  <g clipPath={`url(#jclip-${piece.id})`}>
                    <image
                      href={scene.src}
                      x={-piece.col * cellW}
                      y={-piece.row * cellH}
                      width={BOARD_W}
                      height={BOARD_H}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <path d={d} className="jigsaw-piece-outline" />
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      {won && (
        <div className="jigsaw-win" role="alert">
          <Confetti />
          <PartyPopper className="quiz-celebration-icon" />
          <h3>Parabéns! Você montou a cena completa!</h3>
          <p>{scene.title} — nível {level.label}, {total} peças. Escolha outra cena ou um nível mais difícil para continuar.</p>
        </div>
      )}

      {zoomOpen && (
        <div className="jigsaw-zoom" role="dialog" aria-modal="true" aria-label={`Referência ampliada: ${scene.title}`} onClick={() => setZoomOpen(false)}>
          <img src={scene.src} alt={`Referência ampliada: ${scene.title}`} width={1536} height={1024} />
          <span className="jigsaw-zoom-close">Toque para fechar</span>
        </div>
      )}
    </div>
  );
}
