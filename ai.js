import { calculateHandPoints, getMatchingRankCards } from './deck.js';

/**
 * Decide what an AI player should do at the start of their turn (before drawing):
 * - 'flow' (ไหลตามไพ่ที่คนก่อนทิ้ง)
 * - 'kaeng' (ประกาศแคง)
 * - 'draw' (จั่วไพ่จากกองกลาง)
 */
export function decideAiPreDraw(hand, topDiscard, deckCount, turnCount, houseTargetPoints = null) {
  const points = calculateHandPoints(hand);

  // 1. Check if AI can ไหล (match top discard rank)
  if (topDiscard) {
    const matches = getMatchingRankCards(hand, topDiscard.rank);
    if (matches.length > 0) {
      const matchPoints = calculateHandPoints(matches);
      // Always flow if it empties hand, removes >= 4 points, or removes multiple cards
      if (matches.length === hand.length || matchPoints >= 4 || matches.length >= 2) {
        return { action: 'flow', cards: matches };
      }
      // Even for small cards (A, 2, 3), 75% chance to flow to reduce hand size
      if (Math.random() < 0.75) {
        return { action: 'flow', cards: matches };
      }
    }
  }

  // 2. House Challenge Bot check: if strictly below lowest rival and reasonably low, call แคง!
  if (houseTargetPoints !== null && turnCount >= 3 && points < houseTargetPoints && points <= 18) {
    if (Math.random() < 0.72) {
      return { action: 'kaeng' };
    }
  }

  // 3. Standard AI decision to call แคง!
  // Avoid calling on very first turn unless super low
  if (points <= 6) {
    return { action: 'kaeng' };
  }
  if (turnCount >= 4 && points <= 9 && Math.random() < 0.78) {
    return { action: 'kaeng' };
  }
  if (turnCount >= 8 && points <= 12 && Math.random() < 0.55) {
    return { action: 'kaeng' };
  }
  if (deckCount <= 8 && points <= 15 && Math.random() < 0.5) {
    return { action: 'kaeng' };
  }

  // 3. Otherwise draw from center deck
  return { action: 'draw' };
}

/**
 * Decide which card(s) of the same rank the AI should discard after drawing.
 * Prefers discarding the rank group with the highest total point value (e.g., pair of 10s = 20 pts).
 */
export function decideAiDiscard(hand) {
  const groups = {};
  for (const card of hand) {
    if (!groups[card.rank]) {
      groups[card.rank] = [];
    }
    groups[card.rank].push(card);
  }

  let bestGroup = null;
  let bestScore = -1;

  for (const rank of Object.keys(groups)) {
    const cards = groups[rank];
    const totalPts = calculateHandPoints(cards);
    // Slightly prefer dropping multi-card groups of equal total points
    const score = totalPts + (cards.length - 1) * 0.5;
    if (score > bestScore) {
      bestScore = score;
      bestGroup = cards;
    }
  }

  return bestGroup || [hand[hand.length - 1]];
}

