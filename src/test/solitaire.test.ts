import { describe, it, expect } from 'vitest';
import {
  createDeck, shuffleDeck, dealGame, drawFromStock,
  canPlaceOnTableau, canPlaceOnFoundation, isValidSequence,
  moveCards, isWin, autoFoundation, suitColor,
  type Card, type SolitaireState,
} from '@/lib/solitaire';

const card = (suit: Card['suit'], rank: number, faceUp = true): Card => ({ suit, rank, faceUp });

describe('Paciência bíblica', () => {
  it('cria um baralho de 52 cartas com quatro símbolos', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    const suits = new Set(deck.map(c => c.suit));
    expect(suits.size).toBe(4);
  });

  it('distribui 28 cartas no tableau e 24 no monte', () => {
    const game = dealGame(42);
    expect(game.tableau).toHaveLength(7);
    expect(game.tableau.map(p => p.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(game.stock).toHaveLength(24);
    for (const pile of game.tableau) {
      expect(pile[pile.length - 1]!.faceUp).toBe(true);
      for (const c of pile.slice(0, -1)) expect(c.faceUp).toBe(false);
    }
  });

  it('o embaralhamento não perde cartas', () => {
    const deck = shuffleDeck(createDeck(), 7);
    expect(deck).toHaveLength(52);
    const keys = new Set(deck.map(c => `${c.suit}-${c.rank}`));
    expect(keys.size).toBe(52);
  });

  it('vira cartas do monte e recicla o descarte', () => {
    let game = dealGame(42);
    game = drawFromStock(game);
    expect(game.stock).toHaveLength(23);
    expect(game.waste).toHaveLength(1);
    expect(game.waste[0]!.faceUp).toBe(true);
    // Esvazia o monte e recicla.
    for (let i = 0; i < 23; i++) game = drawFromStock(game);
    expect(game.stock).toHaveLength(0);
    game = drawFromStock(game);
    expect(game.stock).toHaveLength(24);
    expect(game.waste).toHaveLength(0);
  });

  it('tableau aceita apenas ordem decrescente alternando cores', () => {
    const rei = card('cruz', 13); // escuro
    expect(canPlaceOnTableau(rei, [])).toBe(true);
    expect(canPlaceOnTableau(card('cruz', 5), [])).toBe(false);
    const coluna = [card('cruz', 13)];
    expect(canPlaceOnTableau(card('coracao', 12), coluna)).toBe(true); // claro sobre escuro
    expect(canPlaceOnTableau(card('estrela', 12), coluna)).toBe(false); // mesma cor
    expect(canPlaceOnTableau(card('coracao', 10), coluna)).toBe(false); // pulou número
  });

  it('fundação aceita apenas mesmo símbolo em ordem crescente', () => {
    expect(canPlaceOnFoundation(card('coracao', 1), [])).toBe(true);
    expect(canPlaceOnFoundation(card('coracao', 5), [])).toBe(false);
    const fundacao = [card('coracao', 1)];
    expect(canPlaceOnFoundation(card('coracao', 2), fundacao)).toBe(true);
    expect(canPlaceOnFoundation(card('peixinho', 2), fundacao)).toBe(false);
  });

  it('valida sequências do tableau', () => {
    expect(isValidSequence([card('cruz', 13), card('coracao', 12), card('estrela', 11)])).toBe(true);
    expect(isValidSequence([card('cruz', 13), card('estrela', 12)])).toBe(false);
    expect(isValidSequence([card('cruz', 13), card('coracao', 11)])).toBe(false);
  });

  it('move cartas e vira a carta exposta da coluna de origem', () => {
    const state: SolitaireState = {
      stock: [], waste: [],
      foundations: [[], [], [], []],
      tableau: [
        [card('cruz', 5, false), card('coracao', 4)],
        [card('estrela', 5)],
        [], [], [], [], [],
      ],
    };
    const moved = moveCards(state, { type: 'tableau', index: 0 }, { type: 'tableau', index: 1 }, 1);
    expect(moved).not.toBeNull();
    expect(moved!.tableau[1]).toHaveLength(2);
    expect(moved!.tableau[0]).toHaveLength(1);
    expect(moved!.tableau[0]![0]!.faceUp).toBe(true); // virou a carta escondida
  });

  it('rejeita movimentos inválidos', () => {
    const state: SolitaireState = {
      stock: [], waste: [card('coracao', 7)],
      foundations: [[], [], [], []],
      tableau: [[card('cruz', 9)], [], [], [], [], [], []],
    };
    expect(moveCards(state, { type: 'waste' }, { type: 'tableau', index: 0 }, 1)).toBeNull();
    expect(moveCards(state, { type: 'waste' }, { type: 'waste' }, 1)).toBeNull();
  });

  it('detecta a vitória quando as quatro fundações estão completas', () => {
    const full = (suit: Card['suit']) => Array.from({ length: 13 }, (_, i) => card(suit, i + 1));
    const state: SolitaireState = {
      stock: [], waste: [],
      foundations: [full('coracao'), full('peixinho'), full('cruz'), full('estrela')],
      tableau: [[], [], [], [], [], [], []],
    };
    expect(isWin(state)).toBe(true);
    expect(isWin(dealGame(42))).toBe(false);
  });

  it('a jogada automática envia um Ás à fundação', () => {
    const state: SolitaireState = {
      stock: [], waste: [card('coracao', 1)],
      foundations: [[], [], [], []],
      tableau: [[], [], [], [], [], [], []],
    };
    const next = autoFoundation(state);
    expect(next).not.toBeNull();
    expect(next!.foundations.some(p => p.length === 1)).toBe(true);
    expect(next!.waste).toHaveLength(0);
  });

  it('cores dos símbolos estão balanceadas para a alternância', () => {
    expect(suitColor('coracao')).toBe('claro');
    expect(suitColor('peixinho')).toBe('claro');
    expect(suitColor('cruz')).toBe('escuro');
    expect(suitColor('estrela')).toBe('escuro');
  });
});
