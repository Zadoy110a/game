export const SUITS = [
  { id: 'spades', symbol: '♠', color: 'black', order: 4 },
  { id: 'hearts', symbol: '♥', color: 'red', order: 3 },
  { id: 'diamonds', symbol: '♦', color: 'red', order: 2 },
  { id: 'clubs', symbol: '♣', color: 'black', order: 1 },
];

export const RANKS = [
  { id: 'A', label: 'A', points: 1, order: 1 },
  { id: '2', label: '2', points: 2, order: 2 },
  { id: '3', label: '3', points: 3, order: 3 },
  { id: '4', label: '4', points: 4, order: 4 },
  { id: '5', label: '5', points: 5, order: 5 },
  { id: '6', label: '6', points: 6, order: 6 },
  { id: '7', label: '7', points: 7, order: 7 },
  { id: '8', label: '8', points: 8, order: 8 },
  { id: '9', label: '9', points: 9, order: 9 },
  { id: '10', label: '10', points: 10, order: 10 },
  { id: 'J', label: 'J', points: 10, order: 11 },
  { id: 'Q', label: 'Q', points: 10, order: 12 },
  { id: 'K', label: 'K', points: 10, order: 13 },
];

export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        uid: `${rank.id}-${suit.id}`,
        rank: rank.id,
        label: rank.label,
        points: rank.points,
        rankOrder: rank.order,
        suit: suit.id,
        suitSymbol: suit.symbol,
        suitOrder: suit.order,
        color: suit.color,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck) {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function calculateHandPoints(hand) {
  return hand.reduce((sum, card) => sum + card.points, 0);
}

export function sortHand(hand, mode = 'rank') {
  const copy = [...hand];
  if (mode === 'suit') {
    return copy.sort((a, b) => b.suitOrder - a.suitOrder || a.rankOrder - b.rankOrder);
  }
  return copy.sort((a, b) => a.rankOrder - b.rankOrder || b.suitOrder - a.suitOrder);
}

export function getMatchingRankCards(hand, rank) {
  if (!rank) return [];
  return hand.filter((c) => c.rank === rank);
}

/**
 * Evaluate Thai Kaeng showdown results.
 * @param {Array} players - [{ id, name, hand, coins, ... }]
 * @param {number|null} callerIndex - Index of player who called "แคง!", or null if deck empty
 * @param {number} baseStake - Fun virtual coin stake per round (not real money)
 * @param {boolean} isEmptyHandWin - True if caller emptied their hand (0 cards left)
 */
export function evaluateShowdown(players, callerIndex, baseStake = 100, isEmptyHandWin = false) {
  const scores = players.map((p, index) => ({
    index,
    id: p.id,
    name: p.name,
    points: calculateHandPoints(p.hand),
    cardCount: p.hand.length,
  }));

  const deltas = new Array(players.length).fill(0);
  let outcomeType = 'deck_empty'; // 'kaeng_success' | 'kaeng_bust' | 'empty_hand' | 'deck_empty'
  let winnerIndices = [];
  let title = '';
  let subtitle = '';

  if (isEmptyHandWin && callerIndex !== null) {
    outcomeType = 'empty_hand';
    winnerIndices = [callerIndex];
    const payout = baseStake * 2;
    players.forEach((_, idx) => {
      if (idx !== callerIndex) {
        deltas[idx] = -payout;
        deltas[callerIndex] += payout;
      }
    });
    title = `${players[callerIndex].name} น็อคหมดมือ!`;
    subtitle = `ทิ้งไพ่หมดมือก่อนใคร รับโบนัส x2`;
  } else if (callerIndex !== null) {
    const callerScore = scores[callerIndex].points;
    const otherScores = scores.filter((s) => s.index !== callerIndex);
    const minOther = Math.min(...otherScores.map((s) => s.points));

    if (callerScore < minOther) {
      // Strictly lowest -> แคงสำเร็จ!
      outcomeType = 'kaeng_success';
      winnerIndices = [callerIndex];
      players.forEach((_, idx) => {
        if (idx !== callerIndex) {
          deltas[idx] = -baseStake;
          deltas[callerIndex] += baseStake;
        }
      });
      title = `${players[callerIndex].name} แคงสำเร็จ!`;
      subtitle = `แต้มต่ำสุด ${callerScore} แต้ม ชนะรอบโต๊ะ`;
    } else {
      // Someone has equal or lower points -> แคงแตก! (แคงไหล)
      outcomeType = 'kaeng_bust';
      const lowestPoints = Math.min(...otherScores.map((s) => s.points));
      winnerIndices = otherScores
        .filter((s) => s.points === lowestPoints)
        .map((s) => s.index);

      const penaltyPerWinner = baseStake * 2;
      winnerIndices.forEach((wIdx) => {
        deltas[wIdx] = penaltyPerWinner;
        deltas[callerIndex] -= penaltyPerWinner;
      });
      const winnerNames = winnerIndices.map((i) => players[i].name).join(', ');
      title = `${players[callerIndex].name} แคงแตก!`;
      subtitle = `${winnerNames} แต้มต่ำกว่า (${lowestPoints} แต้ม) รับค่าปรับ x2`;
    }
  } else {
    // Deck ran out -> lowest points win
    const minPoints = Math.min(...scores.map((s) => s.points));
    winnerIndices = scores.filter((s) => s.points === minPoints).map((s) => s.index);
    const losers = scores.filter((s) => s.points > minPoints).map((s) => s.index);

    if (losers.length > 0) {
      const pot = losers.length * baseStake;
      const share = Math.floor(pot / winnerIndices.length);
      losers.forEach((lIdx) => {
        deltas[lIdx] = -baseStake;
      });
      winnerIndices.forEach((wIdx) => {
        deltas[wIdx] = share;
      });
    }
    const winnerNames = winnerIndices.map((i) => players[i].name).join(', ');
    title = `กองไพ่หมด — ${winnerNames} ชนะ!`;
    subtitle = `เปิดไพ่เทียบแต้ม ต่ำสุด ${minPoints} แต้ม`;
  }

  return {
    outcomeType,
    callerIndex,
    winnerIndices,
    scores,
    deltas,
    title,
    subtitle,
  };
}

