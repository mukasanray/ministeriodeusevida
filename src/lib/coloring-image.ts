/**
 * Fichas de colorir em imagem (artes enviadas pela liderança) e a lógica pura
 * da pintura digital do jogo Colorir.
 *
 * A arte é sempre a original: o preenchimento apenas respeita os traços
 * escuros, então nenhuma região "vaza" por cima do desenho.
 */
import jesusCriancas from "@/assets/colorir-jesus-criancas.png.asset.json";
import danielLeoes from "@/assets/colorir-daniel-leoes.jpg.asset.json";
import daviGolias from "@/assets/colorir-davi-golias.png.asset.json";
import milagrePaesPeixes from "@/assets/colorir-milagre-paes-peixes.png.asset.json";

export interface ColoringImage {
  id: string;
  title: string;
  /** Descrição para leitores de tela. */
  alt: string;
  /** Endereço publicado da arte (CDN de mídia do projeto). */
  url: string;
  /** Referência bíblica da cena. */
  reference: string;
}

export const COLORING_IMAGES: ColoringImage[] = [
  {
    id: 'jesus-criancas',
    title: 'Jesus e as crianças',
    alt: 'Jesus sorrindo cercado de cinco crianças ao ar livre, com árvore, nuvens e uma cruz ao fundo, em desenho de linhas pretas para colorir.',
    url: jesusCriancas.url,
    reference: 'Marcos 10:14',
  },
  {
    id: 'daniel-leoes',
    title: 'Daniel na cova dos leões',
    alt: 'Daniel sentado em paz entre quatro leões dentro da cova, em desenho de linhas pretas para colorir.',
    url: danielLeoes.url,
    reference: 'Daniel 6:22',
  },
  {
    id: 'davi-golias',
    title: 'Davi enfrenta Golias',
    alt: 'Davi jovem com funda e pedra pronta diante do gigante Golias armado com lança e escudo, com ovelhas, pedras, árvores, colinas e soldados ao fundo, em desenho de linhas pretas para colorir.',
    url: daviGolias.url,
    reference: '1 Samuel 17:45',
  },
  {
    id: 'milagre-paes-peixes',
    title: 'Milagre dos cinco pães e dois peixes',
    alt: 'Jesus sorrindo com um pão em uma mão e um peixe na outra, cercado de três crianças sentadas na grama, com duas cestas à frente — uma cheia de pães e outra com dois peixes — e uma multidão ao fundo nas colinas, em desenho de linhas pretas para colorir.',
    url: milagrePaesPeixes.url,
    reference: 'João 6:9',
  },
];

/** Brilho (0–255) abaixo do qual o pixel é tinta, não área pintável. */
export const LINE_LIMIT = 150;
/** Brilho acima do qual o pixel é papel branco (é clareado até o branco puro). */
export const PAPER_LIMIT = 232;
/** Diferença máxima de brilho aceita dentro de uma mesma região pintada. */
export const FILL_TOLERANCE = 46;
/** Fração da imagem que uma região pode ocupar; acima disso considera-se vazamento. */
export const MAX_REGION_RATIO = 0.85;
/** Lado máximo (px) da tela de pintura, para manter o toque rápido. */
export const MAX_SIDE = 900;

export function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/** Converte "#rrggbb" em [r, g, b]; cores inválidas viram cinza neutro. */
export function hexToRgb(hex: string): [number, number, number] {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return [128, 128, 128];
  const value = parseInt(match[1]!, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Redimensiona mantendo a proporção, sem ultrapassar `maxSide` no lado maior. */
export function fitSize(width: number, height: number, maxSide = MAX_SIDE): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 1, height: 1 };
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Clareia o papel (ruído de foto/scanner) até o branco puro, preservando a tinta. */
export function normalizePaper(data: Uint8ClampedArray, paperLimit = PAPER_LIMIT): void {
  for (let i = 0; i < data.length; i += 4) {
    if (luminance(data[i]!, data[i + 1]!, data[i + 2]!) >= paperLimit) {
      data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
    }
  }
}

export type FloodFillBlock = 'outside' | 'line' | 'too-large';

export interface FloodFillOptions {
  tolerance?: number;
  lineLimit?: number;
  maxRatio?: number;
}

export interface FloodFillResult {
  /** 1 nos pixels que devem receber a cor. */
  mask: Uint8Array;
  count: number;
  /** Motivo pelo qual nada foi pintado. */
  blocked?: FloodFillBlock;
}

/**
 * Marca a área contínua que começa em (x, y), parando nos traços escuros.
 * Se a área crescer demais (vazamento por uma linha aberta), nada é pintado.
 */
export function floodFillMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  options: FloodFillOptions = {},
): FloodFillResult {
  const tolerance = options.tolerance ?? FILL_TOLERANCE;
  const lineLimit = options.lineLimit ?? LINE_LIMIT;
  const maxRatio = options.maxRatio ?? MAX_REGION_RATIO;
  const mask = new Uint8Array(width * height);
  const start = { x: Math.floor(x), y: Math.floor(y) };

  if (start.x < 0 || start.y < 0 || start.x >= width || start.y >= height) {
    return { mask, count: 0, blocked: 'outside' };
  }

  const first = (start.y * width + start.x) * 4;
  const startLum = luminance(data[first]!, data[first + 1]!, data[first + 2]!);
  if (startLum < lineLimit) return { mask, count: 0, blocked: 'line' };

  const maxPixels = Math.floor(width * height * maxRatio);
  const stack: number[] = [start.y * width + start.x];
  let count = 0;

  while (stack.length > 0) {
    const idx = stack.pop()!;
    if (mask[idx]) continue;
    const p = idx * 4;
    const lum = luminance(data[p]!, data[p + 1]!, data[p + 2]!);
    if (lum < lineLimit || Math.abs(lum - startLum) > tolerance) continue;

    mask[idx] = 1;
    count += 1;
    if (count > maxPixels) return { mask: new Uint8Array(width * height), count: 0, blocked: 'too-large' };

    const cx = idx % width;
    if (cx > 0) stack.push(idx - 1);
    if (cx < width - 1) stack.push(idx + 1);
    if (idx >= width) stack.push(idx - width);
    if (idx < width * (height - 1)) stack.push(idx + width);
  }

  return { mask, count };
}

/** Aplica a cor escolhida sobre a camada transparente, respeitando a máscara. */
export function applyMask(
  data: Uint8ClampedArray,
  mask: Uint8Array,
  rgb: readonly [number, number, number],
  alpha = 232,
): number {
  let painted = 0;
  for (let i = 0; i < mask.length; i += 1) {
    if (!mask[i]) continue;
    const p = i * 4;
    data[p] = rgb[0]; data[p + 1] = rgb[1]; data[p + 2] = rgb[2]; data[p + 3] = alpha;
    painted += 1;
  }
  return painted;
}

/** Mensagem amigável para cada motivo de recusa; null quando a pintura foi aceita. */
export function floodFillHint(blocked: FloodFillBlock | undefined): string | null {
  if (blocked === 'line') return 'Escolha uma área clara para pintar — os traços escuros são o contorno do desenho.';
  if (blocked === 'too-large') return 'Essa área é grande demais para pintar de uma vez. Use o pincel para cobri-la.';
  if (blocked === 'outside') return 'Toque dentro do desenho para pintar.';
  return null;
}
