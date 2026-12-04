import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import {
  createDeck,
  shuffleDeck,
  calculateHandPoints,
  sortHand,
  getMatchingRankCards,
  evaluateShowdown,
} from '../src/game/deck.js';
import { buildRoundPattern } from '../src/game/director.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = process.env.PORT || 3001;

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 8;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const AVATAR_THEMES = ['gold', 'ruby', 'sapphire', 'emerald', 'ruby', 'sapphire', 'emerald', 'gold'];

// Create HTTP server (also serves built dist/ in production)
const httpServer = http.createServer((req, res) => {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Royal Kaeng Multiplayer Server is running.');
    return;
  }

  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const io = new Server(httpServer, {
  cors: { origin: '*' },
});

// Track first creator IP on this server: anyone connecting from another IP is a standard player
let primaryHostIp = null;
const rooms = new Map();

function getClientIp(socket) {
  const fwd = socket.handshake.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return socket.handshake.address || 'unknown';
}

function generateRoomCode() {
  for (let i = 0; i < 40; i++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-5);
}

function dealMultiplayerHands(shuffledDeck, playerCount, hostIdx, isHouseAdvantage) {
  const deck = [...shuffledDeck];
  const hands = Array.from({ length: playerCount }, () => []);

  if (!isHouseAdvantage || hostIdx < 0 || hostIdx >= playerCount) {
    for (let c = 0; c < 5; c++) {
      for (let p = 0; p < playerCount; p++) {
        hands[p].push(deck.pop());
      }
    }
    return { hands, remainingDeck: deck };
  }

  const takeCard = (predicate) => {
    const idx = deck.findIndex(predicate);
    if (idx !== -1) return deck.splice(idx, 1)[0];
    return deck.pop();
  };

  // Host (เจ้ามือ) gets a tighter low hand (e.g. 2, 4, 6, 8, 3)
  const hostTargets = [
    (c) => c.points <= 2,
    (c) => c.points >= 2 && c.points <= 3,
    (c) => c.points >= 3 && c.points <= 4,
    (c) => c.points >= 5 && c.points <= 6,
    (c) => c.points >= 6 && c.points <= 8,
  ];
  hands[hostIdx] = hostTargets.map((fn) => takeCard(fn));

  // Standard players get tempting mid-high hands
  const guestTargets = [
    (c) => c.points === 3 || c.points === 4,
    (c) => c.points === 5 || c.points === 6,
    (c) => c.points === 7 || c.points === 8,
    (c) => c.points === 9 || c.points === 10,
    (c) => c.points >= 8,
  ];

  for (let p = 0; p < playerCount; p++) {
    if (p === hostIdx) continue;
    hands[p] = guestTargets.map((fn) => takeCard(fn));
  }

  return { hands, remainingDeck: deck };
}

function drawMultiplayerCard(deck, playerIdx, hostIdx, isHouseAdvantage) {
  const nextDeck = [...deck];
  if (!isHouseAdvantage || nextDeck.length <= 1) {
    return { drawnCard: nextDeck.pop(), nextDeck };
  }

  if (playerIdx === hostIdx && Math.random() < 0.82) {
    const lowIdx = nextDeck.findIndex((c) => c.points <= 4);
    if (lowIdx !== -1) {
      const [card] = nextDeck.splice(lowIdx, 1);
      return { drawnCard: card, nextDeck };
    }
  }

  if (playerIdx !== hostIdx && Math.random() < 0.78) {
    const highIdx = nextDeck.findIndex((c) => c.points >= 8);
    if (highIdx !== -1) {
      const [card] = nextDeck.splice(highIdx, 1);
      return { drawnCard: card, nextDeck };
    }
  }

  return { drawnCard: nextDeck.pop(), nextDeck };
}

function broadcastRoomState(room) {
  for (const player of room.players) {
    const sanitizedPlayers = room.players.map((p) => {
      const revealHand = room.phase === 'showdown' || p.id === player.id;
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        avatarTheme: p.avatarTheme,
        coins: p.coins,
        isHost: p.isHost,
        role: p.role,
        flexTag: p.flexTag || '',
        wealthRank: p.wealthRank || '',
        cardCount: p.hand.length,
        hand: revealHand ? sortHand(p.hand, 'rank') : [],
      };
    });

    io.to(player.id).emit('room_state', {
      code: room.code,
      stake: room.stake,
      phase: room.phase, // 'waiting' | 'playing' | 'showdown'
      roundNumber: room.roundNumber,
      minPlayers: MIN_PLAYERS,
      maxPlayers: MAX_PLAYERS,
      players: sanitizedPlayers,
      deckCount: room.deck.length,
      discardPile: room.discardPile.slice(-2),
      lastDiscarderId: room.lastDiscarderId,
      currentTurnId: room.players[room.currentTurnIdx]?.id || null,
      turnStep: room.turnStep,
      showdownResult: room.showdownResult,
      yourId: player.id,
    });
  }
}

function triggerRoomShowdown(room, callerIdx, isEmptyHandWin = false) {
  const result = evaluateShowdown(room.players, callerIdx, room.stake, isEmptyHandWin);
  room.players.forEach((p, idx) => {
    p.coins = Math.max(0, p.coins + result.deltas[idx]);
  });
  room.showdownResult = result;
  room.phase = 'showdown';
  broadcastRoomState(room);
}

function removePlayerFromRoom(socket) {
  const code = socket.data.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) return;

  const idx = room.players.findIndex((p) => p.id === socket.id);
  if (idx === -1) return;

  const [leaving] = room.players.splice(idx, 1);
  socket.leave(code);
  socket.data.roomCode = null;

  if (room.players.length === 0) {
    rooms.delete(code);
    return;
  }

  // If host left, promote first remaining player to room controller (as standard ID unless matching primaryHostIp)
  if (leaving.isHost) {
    room.players[0].isHost = true;
    room.players[0].role =
      room.players[0].ip === primaryHostIp ? 'เจ้ามือ' : 'หัวหน้าห้อง';
  }

  // If playing and fewer than 2 players remain, return to waiting room
  if (room.phase === 'playing' && room.players.length < MIN_PLAYERS) {
    room.phase = 'waiting';
    room.deck = [];
    room.discardPile = [];
    room.showdownResult = null;
    room.players.forEach((p) => {
      p.hand = [];
    });
  } else if (room.phase === 'playing') {
    if (room.currentTurnIdx >= room.players.length) {
      room.currentTurnIdx = 0;
    }
    room.turnStep = 'pre_draw';
  }

  io.to(code).emit('table_event', {
    kind: 'info',
    actorId: leaving.id,
    text: `${leaving.name} ออกจากห้อง`,
  });
  broadcastRoomState(room);
}

io.on('connection', (socket) => {
  const clientIp = getClientIp(socket);

  socket.on('create_room', ({ playerName, stake, initialCoins, flexTag, wealthRank } = {}, cb) => {
    removePlayerFromRoom(socket);

    if (!primaryHostIp) {
      primaryHostIp = clientIp;
    }

    const code = generateRoomCode();
    const cleanName = (playerName || 'เจ้ามือ').trim().slice(0, 16) || 'เจ้ามือ';
    const roomStake = Number(stake) || 100;
    const isCreatorIp = clientIp === primaryHostIp;
    const startCoins = Math.max(Number(initialCoins) || 5000, roomStake * 10);

    const hostPlayer = {
      id: socket.id,
      ip: clientIp,
      name: cleanName,
      avatar: isCreatorIp ? 'VIP' : cleanName.slice(0, 2).toUpperCase(),
      avatarTheme: 'gold',
      coins: startCoins,
      isHost: true,
      isCreatorIp,
      role: isCreatorIp ? 'เจ้ามือ' : 'ผู้เล่นทั่วไป',
      flexTag: flexTag || '',
      wealthRank: wealthRank || '',
      hand: [],
    };

    const room = {
      code,
      stake: roomStake,
      phase: 'waiting',
      roundNumber: 0,
      players: [hostPlayer],
      deck: [],
      discardPile: [],
      lastDiscarderId: null,
      currentTurnIdx: 0,
      turnStep: 'pre_draw',
      showdownResult: null,
      roundPattern: buildRoundPattern(),
      roundPatternIdx: 0,
      isHouseAdvantageRound: true,
    };

    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;

    if (typeof cb === 'function') {
      cb({ ok: true, code });
    }
    broadcastRoomState(room);
  });

  socket.on('join_room', ({ code, playerName, initialCoins, flexTag, wealthRank } = {}, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);

    if (!room) {
      if (typeof cb === 'function') cb({ ok: false, error: `ไม่พบห้องรหัส ${cleanCode}` });
      return;
    }
    if (room.players.length >= MAX_PLAYERS) {
      if (typeof cb === 'function') cb({ ok: false, error: `ห้องเต็มแล้ว (สูงสุด ${MAX_PLAYERS} คน)` });
      return;
    }
    if (room.phase === 'playing') {
      if (typeof cb === 'function') cb({ ok: false, error: 'ห้องกำลังเล่นอยู่ กรุณารอจบตานี้ก่อน' });
      return;
    }

    removePlayerFromRoom(socket);

    const cleanName =
      (playerName || `ผู้เล่น ${room.players.length + 1}`).trim().slice(0, 16) ||
      `ผู้เล่น ${room.players.length + 1}`;
    const startCoins = Math.max(Number(initialCoins) || 5000, room.stake * 10);
    const theme = AVATAR_THEMES[room.players.length % AVATAR_THEMES.length];

    // Anyone joining after the host IP gets a standard player ID ('ผู้เล่นทั่วไป')
    const newPlayer = {
      id: socket.id,
      ip: clientIp,
      name: cleanName,
      avatar: cleanName.slice(0, 2).toUpperCase(),
      avatarTheme: theme,
      coins: startCoins,
      isHost: false,
      isCreatorIp: false,
      role: 'ผู้เล่นทั่วไป',
      flexTag: flexTag || '',
      wealthRank: wealthRank || '',
      hand: [],
    };

    room.players.push(newPlayer);
    socket.join(cleanCode);
    socket.data.roomCode = cleanCode;

    if (typeof cb === 'function') {
      cb({ ok: true, code: cleanCode });
    }
    io.to(cleanCode).emit('table_event', {
      kind: 'info',
      actorId: newPlayer.id,
      text: `${newPlayer.name} เข้าร่วมห้อง (${room.players.length}/${MAX_PLAYERS})`,
    });
    broadcastRoomState(room);
  });

  socket.on('start_game', (_, cb) => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;

    const actor = room.players.find((p) => p.id === socket.id);
    if (!actor || !actor.isHost) {
      if (typeof cb === 'function') cb({ ok: false, error: 'เฉพาะเจ้ามือ/หัวหน้าห้องเท่านั้นที่เริ่มเกมได้' });
      return;
    }
    if (room.players.length < MIN_PLAYERS) {
      if (typeof cb === 'function') {
        cb({ ok: false, error: `ต้องมีผู้เล่นอย่างน้อย ${MIN_PLAYERS} คนขึ้นไปจึงจะเริ่มเกมได้` });
      }
      return;
    }

    if (room.roundPatternIdx >= room.roundPattern.length) {
      room.roundPattern = buildRoundPattern();
      room.roundPatternIdx = 0;
    }
    const creatorIdx = room.players.findIndex((p) => p.isCreatorIp);
    const houseAdvantage =
      creatorIdx !== -1 && room.roundPattern[room.roundPatternIdx++];
    room.isHouseAdvantageRound = houseAdvantage;

    const freshDeck = shuffleDeck(createDeck());
    const { hands, remainingDeck } = dealMultiplayerHands(
      freshDeck,
      room.players.length,
      creatorIdx,
      houseAdvantage
    );

    room.players.forEach((p, idx) => {
      p.hand = sortHand(hands[idx], 'rank');
      if (p.coins < room.stake * 2) {
        p.coins += room.stake * 10;
      }
    });

    room.deck = remainingDeck;
    room.discardPile = [];
    room.lastDiscarderId = null;
    room.roundNumber += 1;
    room.currentTurnIdx = (room.roundNumber - 1) % room.players.length;
    room.turnStep = 'pre_draw';
    room.showdownResult = null;
    room.phase = 'playing';

    io.to(code).emit('table_event', {
      kind: 'shuffle',
      actorId: actor.id,
      text: `เริ่มตาที่ ${room.roundNumber} • แจกไพ่ครบ ${room.players.length} คน`,
    });
    if (typeof cb === 'function') cb({ ok: true });
    broadcastRoomState(room);
  });

  socket.on('player_draw', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room || room.phase !== 'playing' || room.turnStep !== 'pre_draw') return;

    const activeIdx = room.currentTurnIdx;
    const actor = room.players[activeIdx];
    if (!actor || actor.id !== socket.id) return;

    if (room.deck.length === 0) {
      triggerRoomShowdown(room, null, false);
      return;
    }

    const creatorIdx = room.players.findIndex((p) => p.isCreatorIp);
    const { drawnCard, nextDeck } = drawMultiplayerCard(
      room.deck,
      activeIdx,
      creatorIdx,
      room.isHouseAdvantageRound
    );

    room.deck = nextDeck;
    actor.hand = sortHand([...actor.hand, drawnCard], 'rank');
    room.turnStep = 'must_discard';

    io.to(code).emit('table_event', {
      kind: 'draw',
      actorId: actor.id,
      text: `${actor.name} จั่วไพ่`,
    });
    broadcastRoomState(room);
  });

  socket.on('player_discard', ({ uids } = {}) => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room || room.phase !== 'playing' || room.turnStep !== 'must_discard') return;

    const activeIdx = room.currentTurnIdx;
    const actor = room.players[activeIdx];
    if (!actor || actor.id !== socket.id) return;
    if (!Array.isArray(uids) || uids.length === 0) return;

    const uidSet = new Set(uids);
    const chosen = actor.hand.filter((c) => uidSet.has(c.uid));
    if (chosen.length === 0) return;

    // Validate all chosen cards share the same rank
    const firstRank = chosen[0].rank;
    if (!chosen.every((c) => c.rank === firstRank)) return;

    actor.hand = sortHand(
      actor.hand.filter((c) => !uidSet.has(c.uid)),
      'rank'
    );
    room.discardPile.push(...chosen);
    room.lastDiscarderId = actor.id;

    const label = chosen[0].label;
    const countText =
      chosen.length === 1
        ? `ทิ้ง ${label}`
        : chosen.length === 2
        ? `ทิ้งคู่ ${label}`
        : chosen.length === 3
        ? `ทิ้งตอง ${label}`
        : `ทิ้งโฟร์ ${label}`;

    io.to(code).emit('table_event', {
      kind: 'discard',
      actorId: actor.id,
      cards: chosen,
      text: `${actor.name} ${countText}`,
    });

    if (actor.hand.length === 0) {
      triggerRoomShowdown(room, activeIdx, true);
      return;
    }
    if (room.deck.length === 0) {
      triggerRoomShowdown(room, null, false);
      return;
    }

    room.currentTurnIdx = (activeIdx + 1) % room.players.length;
    room.turnStep = 'pre_draw';
    broadcastRoomState(room);
  });

  socket.on('player_flow', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room || room.phase !== 'playing' || room.turnStep !== 'pre_draw') return;

    const activeIdx = room.currentTurnIdx;
    const actor = room.players[activeIdx];
    if (!actor || actor.id !== socket.id) return;

    const topDiscard = room.discardPile[room.discardPile.length - 1];
    if (!topDiscard || room.lastDiscarderId === actor.id) return;

    const matches = getMatchingRankCards(actor.hand, topDiscard.rank);
    if (matches.length === 0) return;

    const flowBonus = Math.max(25, Math.floor(room.stake / 2)) * matches.length;
    const prevPlayer = room.players.find((p) => p.id === room.lastDiscarderId);
    if (prevPlayer) {
      prevPlayer.coins = Math.max(0, prevPlayer.coins - flowBonus);
    }
    actor.coins += flowBonus;

    const matchSet = new Set(matches.map((c) => c.uid));
    actor.hand = sortHand(
      actor.hand.filter((c) => !matchSet.has(c.uid)),
      'rank'
    );
    room.discardPile.push(...matches);
    room.lastDiscarderId = actor.id;

    io.to(code).emit('table_event', {
      kind: 'flow',
      actorId: actor.id,
      cards: matches,
      text: `${actor.name} ไหลตาม ${topDiscard.label} (+${flowBonus.toLocaleString()})`,
    });

    if (actor.hand.length === 0) {
      triggerRoomShowdown(room, activeIdx, true);
      return;
    }

    room.currentTurnIdx = (activeIdx + 1) % room.players.length;
    room.turnStep = 'pre_draw';
    broadcastRoomState(room);
  });

  socket.on('player_kaeng', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room || room.phase !== 'playing' || room.turnStep !== 'pre_draw') return;

    const activeIdx = room.currentTurnIdx;
    const actor = room.players[activeIdx];
    if (!actor || actor.id !== socket.id) return;

    io.to(code).emit('table_event', {
      kind: 'kaeng',
      actorId: actor.id,
      text: `${actor.name} ประกาศ แคง!! เปิดไพ่ทั้งโต๊ะ`,
    });
    triggerRoomShowdown(room, activeIdx, false);
  });

  socket.on('leave_room', () => {
    removePlayerFromRoom(socket);
  });

  socket.on('disconnect', () => {
    removePlayerFromRoom(socket);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Royal Kaeng Multiplayer Server listening on http://localhost:${PORT}`);
});

