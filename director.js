// 40+ Thai companion cheer & banter lines (never blocking gameplay)
export const COMPANION_QUOTES = {
  idle: [
    'สู้ๆ นะคะ ตานี้ต้องปังแน่นอน!',
    'ใจเย็นๆ ค่อยๆ ดูไพ่ก่อนนะ',
    'เชียร์อยู่ข้างๆ ตลอดเลยค่ะ!',
    'แต้มน้อยๆ กำลังมาแล้ว เชื่อสิ!',
    'ดูทรงแล้วตานี้มีลุ้นอยู่นะ!',
    'อย่าเพิ่งยอมแพ้นะ ลุยต่อเลย!',
    'จับจังหวะดีๆ เดี๋ยวก็พลิกเกมได้!',
    'โห โต๊ะนี้เดือดมากเลยค่ะ!',
    'พักหายใจแป๊บ แล้วลุยต่อเลย!',
    'มือขึ้นเมื่อไหร่ กวาดเรียบแน่!',
  ],
  humanTurn: [
    'ตาเราแล้ว! จะจั่วหรือแคงดีนะ?',
    'ลองดูแต้มดีๆ นะคะ เผื่อแคงได้เลย!',
    'จั่วเลยๆ ขอไพ่เอซสวยๆ สักใบ!',
    'เอ๊ะ ไหลตามได้ไหม ลองเช็กดูน้า!',
    'เชื่อสัญชาตญาณตัวเองเลยค่ะ!',
    'ตานี้แหละ จังหวะทองของเรา!',
    'คิดนิดนึงนะ อย่าเพิ่งรีบทิ้ง!',
    'ขอให้จั่วได้ใบเล็กๆ เพี้ยง!',
    'แต้มสวยเมื่อไหร่ กดแคงโชว์เลย!',
    'สู้เขาค่ะ เราทำได้อยู่แล้ว!',
  ],
  drawHigh: [
    'อ้าว! จั่วได้ไพ่ใหญ่ซะงั้น รีบทิ้งเลย!',
    'โอ๊ย เกือบสวยแล้วเชียว ทิ้งใบใหญ่ก่อนนะ!',
    'ไม่เป็นไรๆ ทิ้งใบนี้แล้วรอรอบหน้า!',
    'ฮึ่ย! ไพ่ใหญ่ตามมาหลอกหลอนอีกแล้ว!',
    'ใจเย็นน้า ทิ้งใบใหญ่ลดแต้มก่อนเลย!',
    'แหม่ นึกว่าจะได้เอซ ซะงั้นอะ!',
  ],
  drawLow: [
    'ว้าว! ได้ไพ่แต้มต่ำ สวยมากค่ะ!',
    'เย้! ไพ่สวยเข้ามือแล้ว มีลุ้นชนะ!',
    'โอ้โห ใบนี้ดีมาก แต้มลดฮวบเลย!',
    'ปังมากค่ะ เตรียมกดแคงได้เลยมั้งเนี่ย!',
    'มือกำลังขึ้นแล้ว ลุยต่อเลย!',
  ],
  flow: [
    'ไหลสวยมาก! กินโบนัสฟรีๆ เลยค่ะ!',
    'เย้! ไหลตามแบบเนียนๆ ลดไพ่ไวสุด!',
    'สุดยอด! จังหวะไหลเป๊ะมาก!',
    'โห ไหลแบบนี้คู่แข่งมีหนาวแน่!',
  ],
  win: [
    'เย้!! ชนะแล้ว สุดยอดไปเลยค่ะ!!',
    'ปังไม่ไหว! กวาดเรียบทั้งโต๊ะเลย!',
    'เก่งมากกก! บอกแล้วว่าเราต้องชนะ!',
    'แชมป์ประจำโต๊ะมาแล้วค่ะ เย้ๆ!',
    'สุดจัดปลัดบอก ชนะสวยๆ เลยตานี้!',
  ],
  lose: [
    'อะไรเนี่ย เจ้ามือแพ้เฉย! ตาหน้าเอาคืน!',
    'แง้ นิดเดียวเอง เกือบกวาดเรียบแล้วเชียว!',
    'ไม่เป็นไรน้า ตาหน้าเจ้ามือต้องกลับมาปัง!',
    'บอทดวงดีเกินไปแล้ว เอาคืนให้ได้นะคะ!',
    'อ้าว โดนเฉือนเฉย! ล้างแค้นตาต่อไปค่ะ!',
    'ฮึบไว้! ยอมให้บอทตานึง ตาหน้าจัดหนัก!',
  ],
};

export function pickRandomQuote(category, excludeText = '') {
  const pool = COMPANION_QUOTES[category] || COMPANION_QUOTES.idle;
  const filtered = pool.filter((q) => q !== excludeText);
  const list = filtered.length > 0 ? filtered : pool;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Single-player Challenge Director (for fun pacing — virtual coins only, not gambling).
 * In every 10-round block, 8 rounds are House Challenge rounds (house bot gets a tighter hand
 * and human draws feel dramatically tense) and 2 rounds are Player Lucky rounds.
 */
export function buildRoundPattern() {
  // 8 house-edge rounds (true) and 2 player-lucky rounds (false) shuffled per 10-round block
  const block = [true, true, true, true, true, true, true, true, false, false];
  for (let i = block.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [block[i], block[j]] = [block[j], block[i]];
  }
  return block;
}

/**
 * Deal 5 cards to each of 4 players.
 * The Human Player (index 0) is the เจ้ามือ (House/Creator)!
 * On House Advantage rounds (8 in 10), the Human เจ้ามือ gets a tighter low hand (e.g. 2,4,6,8,3)
 * while the 3 AI bots get tempting mid-high hands (e.g. 3,5,7,9,10) so it's exciting & dramatic.
 */
export function dealDirectedHands(shuffledDeck, isHouseAdvantage) {
  const deck = [...shuffledDeck];

  if (!isHouseAdvantage) {
    const hands = [[], [], [], []];
    for (let c = 0; c < 5; c++) {
      for (let p = 0; p < 4; p++) {
        hands[p].push(deck.pop());
      }
    }
    return { hands, remainingDeck: deck };
  }

  // Helper to pull a card matching a predicate from deck
  const takeCard = (predicate) => {
    const idx = deck.findIndex(predicate);
    if (idx !== -1) {
      return deck.splice(idx, 1)[0];
    }
    return deck.pop();
  };

  // Human เจ้ามือ (index 0): tighter low hand (e.g. A/2, 2/3, 4, 5/6, 7/8) ~17-24 pts
  const houseTargets = [
    (c) => c.points <= 2,
    (c) => c.points >= 2 && c.points <= 3,
    (c) => c.points >= 3 && c.points <= 4,
    (c) => c.points >= 5 && c.points <= 6,
    (c) => c.points >= 6 && c.points <= 8,
  ];
  const humanHouseHand = houseTargets.map((fn) => takeCard(fn));

  // Bots (index 1, 2, 3): tempting mid-high hands (e.g. 3/4, 5/6, 7/8, 9/10, 8+) ~30-38 pts
  const botTargetTemplate = [
    (c) => c.points === 3 || c.points === 4,
    (c) => c.points === 5 || c.points === 6,
    (c) => c.points === 7 || c.points === 8,
    (c) => c.points === 9 || c.points === 10,
    (c) => c.points >= 8,
  ];

  const bot1Hand = botTargetTemplate.map((fn) => takeCard(fn));
  const bot2Hand = botTargetTemplate.map((fn) => takeCard(fn));
  const bot3Hand = [];
  for (let i = 0; i < 5; i++) {
    bot3Hand.push(deck.pop());
  }

  return {
    hands: [humanHouseHand, bot1Hand, bot2Hand, bot3Hand],
    remainingDeck: deck,
  };
}

/**
 * Draw 1 card from deck with House Advantage pacing (Human index 0 = เจ้ามือ).
 * - On House Advantage rounds (8 in 10):
 *   - Human เจ้ามือ (index 0) prefers drawing low cards (A-4).
 *   - Bots (index 1, 2, 3) have a high chance of drawing awkward high cards (8-K).
 */
export function drawDirectedCard(deck, playerIdx, isHouseAdvantage) {
  const nextDeck = [...deck];
  if (!isHouseAdvantage || nextDeck.length <= 1) {
    return { drawnCard: nextDeck.pop(), nextDeck };
  }

  // Human เจ้ามือ draws low cards (~82% chance)
  if (playerIdx === 0 && Math.random() < 0.82) {
    const lowIdx = nextDeck.findIndex((c) => c.points <= 4);
    if (lowIdx !== -1) {
      const [card] = nextDeck.splice(lowIdx, 1);
      return { drawnCard: card, nextDeck };
    }
  }

  // Bots draw higher/awkward cards (~78% chance)
  if (playerIdx !== 0 && Math.random() < 0.78) {
    const highIdx = nextDeck.findIndex((c) => c.points >= 8);
    if (highIdx !== -1) {
      const [card] = nextDeck.splice(highIdx, 1);
      return { drawnCard: card, nextDeck };
    }
  }

  return { drawnCard: nextDeck.pop(), nextDeck };
}

