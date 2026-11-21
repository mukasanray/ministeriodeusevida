import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  applyMask, fitSize, floodFillHint, floodFillMask, hexToRgb, normalizePaper,
  MAX_SIDE, PAPER_LIMIT, type ColoringImage,
} from '@/lib/coloring-image';

/** Como o toque pinta uma ficha em imagem. */
export type ImagePaintMode = 'toque' | 'pincel' | 'borracha';

export interface ImageColoringHandle {
  undo: () => void;
  clear: () => void;
  reset: () => void;
}

interface ImageColoringProps {
  image: ColoringImage;
  /** Cor escolhida na paleta (#rrggbb). */
  color: string;
  mode: ImagePaintMode;
  onSound: (kind: 'success' | 'error') => void;
  onHistoryChange: (canUndo: boolean) => void;
}

const HISTORY_LIMIT = 20;
const BRUSH_SIZE = 26;
const CURSOR_STEP = 12;
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Ficha de colorir em imagem: a arte original é preservada e a cor é aplicada
 * numa camada abaixo dela, por isso os contornos nunca somem. O preenchimento
 * por toque para nos traços escuros; o pincel cobre áreas maiores.
 */
export const ImageColoring = forwardRef<ImageColoringHandle, ImageColoringProps>(
  function ImageColoring({ image, color, mode, onSound, onHistoryChange }, ref) {
    const displayRef = useRef<HTMLCanvasElement>(null);
    const baseRef = useRef<HTMLCanvasElement | null>(null);
    const baseDataRef = useRef<Uint8ClampedArray | null>(null);
    const layerRef = useRef<HTMLCanvasElement | null>(null);
    const historyRef = useRef<ImageData[]>([]);
    const drawingRef = useRef(false);
    const lastRef = useRef<{ x: number; y: number } | null>(null);
    const historyCbRef = useRef(onHistoryChange);

    const [size, setSize] = useState<{ width: number; height: number } | null>(null);
    const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
    const [hint, setHint] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    const layerCtx = () => layerRef.current?.getContext('2d', { willReadFrequently: true }) ?? null;

    const redraw = () => {
      const canvas = displayRef.current;
      const base = baseRef.current;
      const layer = layerRef.current;
      if (!canvas || !base || !layer) return;
      if (canvas.width !== base.width || canvas.height !== base.height) {
        canvas.width = base.width;
        canvas.height = base.height;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(layer, 0, 0);
      // A arte por cima, em modo multiplicar: o papel claro deixa a cor passar
      // e a tinta escura continua preta.
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      if (cursor) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#101010';
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, 11, 0, Math.PI * 2);
        ctx.moveTo(cursor.x - 6, cursor.y);
        ctx.lineTo(cursor.x + 6, cursor.y);
        ctx.moveTo(cursor.x, cursor.y - 6);
        ctx.lineTo(cursor.x, cursor.y + 6);
        ctx.stroke();
      }
    };

    useEffect(() => {
      let cancelled = false;
      setFailed(false);
      setSize(null);
      setCursor(null);
      setHint(null);
      historyRef.current = [];
      historyCbRef.current(false);

      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        const { width, height } = fitSize(img.naturalWidth || img.width, img.naturalHeight || img.height, MAX_SIDE);
        const base = document.createElement('canvas');
        base.width = width;
        base.height = height;
        const bctx = base.getContext('2d', { willReadFrequently: true });
        if (!bctx) { setFailed(true); return; }
        bctx.drawImage(img, 0, 0, width, height);
        const data = bctx.getImageData(0, 0, width, height);
        normalizePaper(data.data, PAPER_LIMIT);
        bctx.putImageData(data, 0, 0);
        baseDataRef.current = bctx.getImageData(0, 0, width, height).data;
        baseRef.current = base;

        const layer = document.createElement('canvas');
        layer.width = width;
        layer.height = height;
        layerRef.current = layer;

        setSize({ width, height });
        setCursor({ x: Math.floor(width / 2), y: Math.floor(height / 2) });
      };
      img.onerror = () => { if (!cancelled) setFailed(true); };
      img.src = image.url;

      return () => { cancelled = true; };
    }, [image.url]);

    useEffect(() => { redraw(); });

    const pushHistory = () => {
      const layer = layerRef.current;
      const ctx = layerCtx();
      if (!layer || !ctx) return;
      historyRef.current.push(ctx.getImageData(0, 0, layer.width, layer.height));
      if (historyRef.current.length > HISTORY_LIMIT) historyRef.current.shift();
      historyCbRef.current(true);
    };

    const fillAt = (x: number, y: number) => {
      const base = baseRef.current;
      const layer = layerRef.current;
      const data = baseDataRef.current;
      const ctx = layerCtx();
      if (!base || !layer || !data || !ctx) return;
      const result = floodFillMask(data, base.width, base.height, x, y);
      const message = floodFillHint(result.blocked);
      if (message) { setHint(message); onSound('error'); return; }
      pushHistory();
      const layerData = ctx.getImageData(0, 0, layer.width, layer.height);
      applyMask(layerData.data, result.mask, hexToRgb(color));
      ctx.putImageData(layerData, 0, 0);
      setHint(null);
      onSound('success');
      redraw();
    };

    const paintDot = (x: number, y: number) => {
      const layer = layerRef.current;
      const ctx = layerCtx();
      if (!layer || !ctx) return;
      ctx.globalCompositeOperation = mode === 'borracha' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = BRUSH_SIZE;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const from = lastRef.current ?? { x, y };
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      lastRef.current = { x, y };
      redraw();
    };

    const pointOf = (event: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = displayRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: Math.floor((event.clientX - rect.left) * (canvas.width / rect.width)),
        y: Math.floor((event.clientY - rect.top) * (canvas.height / rect.height)),
      };
    };

    useImperativeHandle(ref, () => ({
      undo: () => {
        const layer = layerRef.current;
        const ctx = layerCtx();
        if (!layer || !ctx) return;
        const previous = historyRef.current.pop();
        if (!previous) return;
        ctx.clearRect(0, 0, layer.width, layer.height);
        ctx.putImageData(previous, 0, 0);
        historyCbRef.current(historyRef.current.length > 0);
        onSound('success');
        redraw();
      },
      clear: () => {
        const layer = layerRef.current;
        const ctx = layerCtx();
        if (!layer || !ctx) return;
        pushHistory();
        ctx.clearRect(0, 0, layer.width, layer.height);
        setHint(null);
        redraw();
      },
      reset: () => {
        const layer = layerRef.current;
        const ctx = layerCtx();
        if (!layer || !ctx) return;
        historyRef.current = [];
        historyCbRef.current(false);
        ctx.clearRect(0, 0, layer.width, layer.height);
        setHint(null);
        redraw();
      },
    }), [color, mode, cursor, onSound]);

    if (failed) {
      return (
        <p className="quiz-hint" role="alert">
          Não foi possível abrir o desenho «{image.title}». Tente novamente em alguns instantes.
        </p>
      );
    }

    return (
      <>
        {!size && <p className="quiz-hint">Preparando o desenho…</p>}
        {hint && <p className="quiz-hint" role="status">{hint}</p>}
        <canvas
          ref={displayRef}
          className="coloring-sheet coloring-canvas"
          width={size?.width ?? 320}
          height={size?.height ?? 240}
          role="application"
          tabIndex={0}
          aria-label={`Desenho para colorir: ${image.title} (${image.reference}). Toque numa área clara para pintá-la, ou use as setas do teclado para mover o marcador e Enter para pintar.`}
          style={{ touchAction: mode === 'toque' ? 'manipulation' : 'none' }}
          onPointerDown={event => {
            const point = pointOf(event);
            if (!point) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            setCursor(point);
            if (mode === 'toque') { fillAt(point.x, point.y); return; }
            drawingRef.current = true;
            lastRef.current = point;
            pushHistory();
            paintDot(point.x, point.y);
          }}
          onPointerMove={event => {
            if (!drawingRef.current) return;
            const point = pointOf(event);
            if (point) paintDot(point.x, point.y);
          }}
          onPointerUp={() => {
            if (!drawingRef.current) return;
            drawingRef.current = false;
            lastRef.current = null;
            onSound('success');
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastRef.current = null;
          }}
          onKeyDown={event => {
            const base = baseRef.current;
            if (!base) return;
            const step = ARROWS[event.key];
            if (step) {
              event.preventDefault();
              const from = cursor ?? { x: Math.floor(base.width / 2), y: Math.floor(base.height / 2) };
              const factor = event.shiftKey ? 6 : 1;
              setCursor({
                x: clamp(from.x + step[0] * CURSOR_STEP * factor, 0, base.width - 1),
                y: clamp(from.y + step[1] * CURSOR_STEP * factor, 0, base.height - 1),
              });
              return;
            }
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              const at = cursor ?? { x: Math.floor(base.width / 2), y: Math.floor(base.height / 2) };
              setCursor(at);
              if (mode === 'toque') { fillAt(at.x, at.y); return; }
              lastRef.current = null;
              pushHistory();
              paintDot(at.x, at.y);
              onSound('success');
            }
          }}
        />
      </>
    );
  },
);
