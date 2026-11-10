// Lógica pura do Quebra-Cabeça de Encaixe Bíblico.
// Gera peças com formatos reais de quebra-cabeça (saliências e reentrâncias
// interligadas), embaralha e valida o encaixe. Sem dependência de DOM.

export interface JigsawLevel {
  id: string;
  label: string;
  cols: number;
  rows: number;
}

// Todas as grades têm células quadradas em uma imagem de proporção 3:2.
export const JIGSAW_LEVELS: JigsawLevel[] = [
  { id: 'iniciante', label: 'Iniciante', cols: 4, rows: 3 },   // 12 peças
  { id: 'facil', label: 'Fácil', cols: 6, rows: 4 },           // 24 peças
  { id: 'medio', label: 'Médio', cols: 8, rows: 6 },           // 48 peças
  { id: 'dificil', label: 'Difícil', cols: 12, rows: 8 },      // 96 peças
  { id: 'especialista', label: 'Especialista', cols: 15, rows: 10 }, // 150 peças
];

export function pieceCount(level: JigsawLevel): number {
  return level.cols * level.rows;
}

// Sinal de cada aresta de uma peça: 1 = saliência para fora,
// -1 = reentrância para dentro, 0 = borda reta (limite do quadro).
export interface PieceEdges {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface JigsawPiece {
  id: number;
  row: number;
  col: number;
  edges: PieceEdges;
}

function seededRandom(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) || 1;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// Monta as peças garantindo que arestas vizinhas sejam complementares:
// a saliência de uma peça corresponde à reentrância da peça ao lado.
export function buildPieces(level: JigsawLevel, seed = Date.now()): JigsawPiece[] {
  const { cols, rows } = level;
  const rand = seededRandom(seed);
  // hEdges[r][c]: fronteira horizontal entre as linhas r-1 e r (0..rows).
  // 1 = saliência apontando para baixo; -1 = para cima; 0 = borda do quadro.
  const hEdges: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    hEdges.push(
      Array.from({ length: cols }, () =>
        r === 0 || r === rows ? 0 : rand() < 0.5 ? 1 : -1,
      ),
    );
  }
  // vEdges[r][c]: fronteira vertical entre as colunas c-1 e c (0..cols).
  const vEdges: number[][] = [];
  for (let r = 0; r < rows; r++) {
    vEdges.push(
      Array.from({ length: cols + 1 }, (_, c) =>
        c === 0 || c === cols ? 0 : rand() < 0.5 ? 1 : -1,
      ),
    );
  }

  const neg = (n: number) => (n === 0 ? 0 : -n);
  const pieces: JigsawPiece[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      pieces.push({
        id: r * cols + c,
        row: r,
        col: c,
        edges: {
          top: neg(hEdges[r]![c]!),
          right: vEdges[r]![c + 1]!,
          bottom: hEdges[r + 1]![c]!,
          left: neg(vEdges[r]![c]!),
        },
      });
    }
  }
  return pieces;
}

// Desenha uma aresta com o formato clássico de encaixe.
// d = direção do traçado, n = normal para fora da peça, s = sinal da aresta.
function edgeCommands(
  x: number,
  y: number,
  dx: number,
  dy: number,
  nx: number,
  ny: number,
  len: number,
  s: number,
): string {
  const pt = (t: number, o: number) =>
    `${round(x + dx * t * len + nx * o * len * s)} ${round(y + dy * t * len + ny * o * len * s)}`;
  if (s === 0) return `L ${pt(1, 0)}`;
  return [
    `L ${pt(0.3, 0)}`,
    `C ${pt(0.36, 0.02)} ${pt(0.38, 0.12)} ${pt(0.42, 0.14)}`,
    `C ${pt(0.44, 0.24)} ${pt(0.56, 0.24)} ${pt(0.58, 0.14)}`,
    `C ${pt(0.62, 0.12)} ${pt(0.64, 0.02)} ${pt(0.7, 0)}`,
    `L ${pt(1, 0)}`,
  ].join(' ');
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

// Caminho SVG completo da peça, no sistema local [0,w]x[0,h].
// As saliências ultrapassam esse retângulo em até ~0,24 do lado.
export function piecePath(edges: PieceEdges, w: number, h: number): string {
  const parts = [`M 0 0`];
  parts.push(edgeCommands(0, 0, 1, 0, 0, -1, w, edges.top));       // topo: para fora = para cima
  parts.push(edgeCommands(w, 0, 0, 1, 1, 0, h, edges.right));      // direita: para fora = para a direita
  parts.push(edgeCommands(w, h, -1, 0, 0, 1, w, edges.bottom));    // base: para fora = para baixo
  parts.push(edgeCommands(0, h, 0, -1, -1, 0, h, edges.left));     // esquerda: para fora = para a esquerda
  parts.push('Z');
  return parts.join(' ');
}

// Margem extra ao redor do retângulo da peça para acomodar as saliências.
export const TAB_MARGIN = 0.28;

// Embaralha as posições iniciais das peças na área de peças soltas,
// em grade ordenada porém com ordem aleatória determinística.
export interface ScatterSpot {
  pieceId: number;
  x: number;
  y: number;
}

export function scatterPieces(
  level: JigsawLevel,
  boardW: number,
  boardH: number,
  trayY: number,
  trayH: number,
  seed = Date.now(),
): ScatterSpot[] {
  const count = pieceCount(level);
  const cellW = boardW / level.cols;
  const cellH = boardH / level.rows;
  // Peças levemente sobrepostas e com deslocamento natural, como peças
  // espalhadas sobre a mesa — a ordem de empilhamento resolve a sobreposição.
  const gapX = cellW * 1.15 + 4;
  const gapY = cellH * 1.15 + 4;
  const perRow = Math.max(1, Math.floor(boardW / gapX));
  const order = shuffleIds(count, seed);
  const rand = seededRandom(seed + 1);
  return order.map((pieceId, i) => {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    const rowCount = Math.min(perRow, count - r * perRow);
    const rowW = rowCount * gapX - 4;
    const startX = (boardW - rowW) / 2;
    const jx = (rand() - 0.5) * cellW * 0.16;
    const jy = (rand() - 0.5) * cellH * 0.16;
    return {
      pieceId,
      x: Math.max(0, Math.min(startX + c * gapX + jx, boardW - cellW)),
      y: Math.max(trayY, Math.min(trayY + 8 + r * gapY + jy, trayY + trayH - cellH)),
    };
  });
}

// Altura da área de peças soltas, com o mesmo espaçamento do espalhamento.
export function trayRows(level: JigsawLevel, boardW: number): number {
  const cellW = boardW / level.cols;
  const gapX = cellW * 1.15 + 4;
  const perRow = Math.max(1, Math.floor(boardW / gapX));
  return Math.ceil(pieceCount(level) / perRow);
}

export function shuffleIds(count: number, seed: number): number[] {
  const ids = Array.from({ length: count }, (_, i) => i);
  const rand = seededRandom(seed);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return ids;
}

// Distância máxima (em px lógicos) para considerar o encaixe correto.
export function snapRadius(level: JigsawLevel, boardW: number, boardH: number): number {
  const cell = Math.min(boardW / level.cols, boardH / level.rows);
  return cell * 0.45;
}

export function isSnapped(
  pieceX: number,
  pieceY: number,
  targetX: number,
  targetY: number,
  radius: number,
): boolean {
  const cx = pieceX - targetX;
  const cy = pieceY - targetY;
  return Math.hypot(cx, cy) <= radius;
}

export function jigsawProgress(placed: number, total: number): string {
  const remaining = total - placed;
  return remaining === 0
    ? 'Quebra-cabeça completo!'
    : `${placed} de ${total} peças encaixadas — faltam ${remaining}`;
}
