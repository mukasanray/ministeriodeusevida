// Paciência bíblica: motor puro do jogo (estilo Klondike simplificado).
// Naipes com identidade bíblica: coração, peixinho, cruz e estrela.
// Regras: tableau em ordem decrescente alternando cores; fundações por naipe,
// do 1 (Ás) ao 13 (Rei). Tudo é função pura para facilitar testes.

export type Suit = 'coracao' | 'peixinho' | 'cruz' | 'estrela';

export const SUITS: Suit[] = ['coracao', 'peixinho', 'cruz', 'estrela'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  coracao: '❤️',
  peixinho: '🐟',
  cruz: '✝️',
  estrela: '⭐',
};

export const SUIT_NAMES: Record<Suit, string> = {
  coracao: 'Coração',
  peixinho: 'Peixinho',
  cruz: 'Cruz',
  estrela: 'Estrela',
};

// Dois naipes "claros" e dois "escuros", para a alternância de cores.
export function suitColor(suit: Suit): 'claro' | 'escuro' {
  return suit === 'coracao' || suit === 'peixinho' ? 'claro' : 'escuro';
}

export interface Card {
  suit: Suit;
  rank: number; // 1 (Ás) a 13 (Rei)
  faceUp: boolean;
}

export const RANK_LABELS: Record<number, string> = {
  1: 'A', 11: 'J', 12: 'Q', 13: 'K',
};

export function rankLabel(rank: number): string {
  return RANK_LABELS[rank] ?? String(rank);
}

export interface SolitaireState {
  stock: Card[];
  waste: Card[];
  foundations: Card[][]; // 4 pilhas, uma por naipe
  tableau: Card[][]; // 7 colunas
}

export function createDeck(): Card[] {
  return SUITS.flatMap(suit =>
    Array.from({ length: 13 }, (_, i) => ({ suit, rank: i + 1, faceUp: false })),
  );
}

export function shuffleDeck(deck: Card[], seed: number): Card[] {
  const arr = [...deck];
  let s = Math.abs(Math.floor(seed)) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function dealGame(seed: number): SolitaireState {
  const deck = shuffleDeck(createDeck(), seed);
  const tableau: Card[][] = [];
  let cursor = 0;
  for (let col = 0; col < 7; col++) {
    const pile = deck.slice(cursor, cursor + col + 1).map((c, i, all) => ({ ...c, faceUp: i === all.length - 1 }));
    tableau.push(pile);
    cursor += col + 1;
  }
  return { stock: deck.slice(cursor), waste: [], foundations: [[], [], [], []], tableau };
}

// Vira uma carta do monte para o descarte; se o monte acabar, recicla o descarte.
export function drawFromStock(state: SolitaireState): SolitaireState {
  if (state.stock.length === 0) {
    if (state.waste.length === 0) return state;
    return {
      ...state,
      stock: [...state.waste].reverse().map(c => ({ ...c, faceUp: false })),
      waste: [],
    };
  }
  const [top, ...rest] = state.stock;
  return { ...state, stock: rest, waste: [...state.waste, { ...top!, faceUp: true }] };
}

export type PileRef =
  | { type: 'waste' }
  | { type: 'foundation'; index: number }
  | { type: 'tableau'; index: number };

function samePile(a: PileRef, b: PileRef): boolean {
  return a.type === b.type && (a.type === 'waste' || (a as { index?: number }).index === (b as { index?: number }).index);
}

export function canPlaceOnTableau(card: Card, column: Card[]): boolean {
  const top = column[column.length - 1];
  if (!top) return card.rank === 13; // coluna vazia só aceita o Rei
  return top.faceUp && top.rank === card.rank + 1 && suitColor(top.suit) !== suitColor(card.suit);
}

export function canPlaceOnFoundation(card: Card, foundation: Card[]): boolean {
  const top = foundation[foundation.length - 1];
  if (!top) return card.rank === 1;
  return top.suit === card.suit && card.rank === top.rank + 1;
}

// Sequência virada para cima válida dentro de uma coluna do tableau.
export function isValidSequence(cards: Card[]): boolean {
  for (let i = 0; i < cards.length - 1; i++) {
    const a = cards[i]!;
    const b = cards[i + 1]!;
    if (!a.faceUp || !b.faceUp) return false;
    if (a.rank !== b.rank + 1) return false;
    if (suitColor(a.suit) === suitColor(b.suit)) return false;
  }
  return true;
}

// Move `count` cartas do topo da origem para o destino. Retorna null se inválido.
export function moveCards(state: SolitaireState, from: PileRef, to: PileRef, count = 1): SolitaireState | null {
  if (samePile(from, to) || count < 1) return null;

  let moving: Card[] = [];
  const next: SolitaireState = {
    stock: [...state.stock],
    waste: [...state.waste],
    foundations: state.foundations.map(p => [...p]),
    tableau: state.tableau.map(p => [...p]),
  };

  if (from.type === 'waste') {
    if (count !== 1 || next.waste.length === 0) return null;
    moving = [next.waste.pop()!];
  } else if (from.type === 'foundation') {
    if (count !== 1) return null;
    const pile = next.foundations[from.index]!;
    if (pile.length === 0) return null;
    moving = [pile.pop()!];
  } else {
    const pile = next.tableau[from.index]!;
    if (pile.length < count) return null;
    moving = pile.slice(-count);
    if (!isValidSequence(moving)) return null;
    pile.splice(pile.length - count, count);
  }

  if (to.type === 'foundation') {
    if (moving.length !== 1) return null;
    const pile = next.foundations[to.index]!;
    if (!canPlaceOnFoundation(moving[0]!, pile)) return null;
    pile.push(moving[0]!);
  } else if (to.type === 'tableau') {
    const pile = next.tableau[to.index]!;
    if (!canPlaceOnTableau(moving[0]!, pile)) return null;
    pile.push(...moving);
  } else {
    return null; // não se devolve cartas ao descarte
  }

  // Vira a carta exposta do tableau de origem.
  if (from.type === 'tableau') {
    const pile = next.tableau[from.index]!;
    const top = pile[pile.length - 1];
    if (top && !top.faceUp) pile[pile.length - 1] = { ...top, faceUp: true };
  }
  return next;
}

export function isWin(state: SolitaireState): boolean {
  return state.foundations.every(p => p.length === 13);
}

// Dica de jogada automática: tenta mandar a carta do topo para uma fundação.
export function autoFoundation(state: SolitaireState): SolitaireState | null {
  const sources: PileRef[] = [
    ...(state.waste.length ? [{ type: 'waste' } as PileRef] : []),
    ...state.tableau.map((p, i) => ({ type: 'tableau', index: i }) as PileRef).filter(r => state.tableau[(r as { index: number }).index]!.length > 0),
  ];
  for (const from of sources) {
    for (let f = 0; f < 4; f++) {
      const moved = moveCards(state, from, { type: 'foundation', index: f }, 1);
      if (moved) return moved;
    }
  }
  return null;
}
