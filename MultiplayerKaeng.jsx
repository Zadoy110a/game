import React, { useState, useEffect } from 'react';
import PlayingCard from './PlayingCard.jsx';
import KaengSweepOverlay from './KaengSweepOverlay.jsx';
import {
  IconCrown,
  IconChip,
  IconSound,
  IconHelp,
  IconTrophy,
} from './Icons.jsx';
import { calculateHandPoints, getMatchingRankCards } from '../game/deck.js';
import { pickRandomQuote } from '../game/director.js';
import {
  playCardFlip,
  playCardDiscard,
  playFlow,
  playKaengCall,
  playWin,
  playLose,
  playClick,
  playShuffleRiffle,
} from '../game/sound.js';
import royalTableBg from '../assets/royal-table-bg.jpg';
import dealerPrettyImg from '../assets/dealer-pretty.jpg';

/* Clockwise seat arc positions (%) for 1 to 7 opponents around the table */
const OPPONENT_COORDS = {
  1: [{ x: 50, y: 12 }],
  2: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
  ],
  3: [
    { x: 11, y: 50 },
    { x: 50, y: 10 },
    { x: 89, y: 50 },
  ],
  4: [
    { x: 10, y: 54 },
    { x: 28, y: 12 },
    { x: 72, y: 12 },
    { x: 90, y: 54 },
  ],
  5: [
    { x: 9, y: 56 },
    { x: 21, y: 14 },
    { x: 50, y: 8 },
    { x: 79, y: 14 },
    { x: 91, y: 56 },
  ],
  6: [
    { x: 8, y: 60 },
    { x: 14, y: 20 },
    { x: 36, y: 8 },
    { x: 64, y: 8 },
    { x: 86, y: 20 },
    { x: 92, y: 60 },
  ],
  7: [
    { x: 8, y: 62 },
    { x: 12, y: 23 },
    { x: 30, y: 8 },
    { x: 50, y: 6 },
    { x: 70, y: 8 },
    { x: 88, y: 23 },
    { x: 92, y: 62 },
  ],
};

function formatCompact(val) {
  const abs = Math.abs(val || 0);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const n = abs / 1_000_000;
    return `${sign}${Number.isInteger(n) ? n : n.toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    const n = abs / 1_000;
    return `${sign}${Number.isInteger(n) ? n : n.toFixed(1)}K`;
  }
  return (val || 0).toLocaleString();
}

export default function MultiplayerKaeng({
  socket,
  roomState,
  lastEvent,
  soundOn,
  onToggleSound,
  onOpenRules,
  onLeaveRoom,
}) {
  const [selectedUids, setSelectedUids] = useState([]);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState('');
  const [companionText, setCompanionText] = useState(() => pickRandomQuote('idle'));
  const [kaengShowcase, setKaengShowcase] = useState(null);
  const [entranceBanner, setEntranceBanner] = useState(null);

  // Trigger floating VIP Grand Entrance when entering multiplayer room
  useEffect(() => {
    if (!me) return;
    setEntranceBanner({
      id: Date.now(),
      rankTitle: me.wealthRank || me.role || 'เจ้ามือ',
      name: me.name,
      flexSub: me.flexTag
        ? `เจ้าของ "${me.flexTag}" • เข้าร่วมห้องเพื่อน #${roomState.code}`
        : `สถานะ ${me.role} • เข้าร่วมห้องเพื่อน #${roomState.code}`,
    });
    const t = setTimeout(() => setEntranceBanner(null), 3500);
    return () => clearTimeout(t);
  }, [roomState.code]);

  const players = roomState.players || [];
  const myIdx = players.findIndex((p) => p.id === roomState.yourId);
  const me = players[myIdx] || players[0];

  // Rotate opponents clockwise starting after me
  const orderedOpponents = [];
  if (myIdx !== -1 && players.length > 1) {
    for (let offset = 1; offset < players.length; offset++) {
      orderedOpponents.push(players[(myIdx + offset) % players.length]);
    }
  }

  const coords = OPPONENT_COORDS[orderedOpponents.length] || OPPONENT_COORDS[7];
  const isMyTurn = roomState.phase === 'playing' && roomState.currentTurnId === me?.id;
  const topDiscard =
    roomState.discardPile && roomState.discardPile.length > 0
      ? roomState.discardPile[roomState.discardPile.length - 1]
      : null;
  const underDiscard =
    roomState.discardPile && roomState.discardPile.length > 1
      ? roomState.discardPile[roomState.discardPile.length - 2]
      : null;

  const myHand = me?.hand || [];
  const myPoints = calculateHandPoints(myHand);
  const flowMatches =
    isMyTurn &&
    roomState.turnStep === 'pre_draw' &&
    topDiscard &&
    roomState.lastDiscarderId !== me?.id
      ? getMatchingRankCards(myHand, topDiscard.rank)
      : [];
  const flowSet = new Set(flowMatches.map((c) => c.uid));

  // Clear selection when turn changes
  useEffect(() => {
    setSelectedUids([]);
  }, [roomState.currentTurnId, roomState.turnStep, roomState.roundNumber]);

  // Play sounds & update companion lines on live server events
  useEffect(() => {
    if (!lastEvent) return;
    if (lastEvent.kind === 'shuffle') {
      playShuffleRiffle();
      setCompanionText(pickRandomQuote('idle'));
    } else if (lastEvent.kind === 'draw') {
      playCardFlip();
    } else if (lastEvent.kind === 'discard') {
      playCardDiscard();
    } else if (lastEvent.kind === 'flow') {
      playFlow();
      if (lastEvent.actorId === me?.id) setCompanionText(pickRandomQuote('flow'));
    } else if (lastEvent.kind === 'kaeng') {
      playKaengCall();
    }
  }, [lastEvent, me?.id]);

  useEffect(() => {
    if (roomState.phase === 'showdown' && roomState.showdownResult) {
      const callerIdx = roomState.showdownResult.callerIndex;
      if (callerIdx !== null && callerIdx !== undefined && players[callerIdx]) {
        const caller = players[callerIdx];
        setKaengShowcase({
          callerName: caller.name,
          cards: caller.hand || [],
          points: calculateHandPoints(caller.hand || []),
        });
        const t = setTimeout(() => setKaengShowcase(null), 2550);
        return () => clearTimeout(t);
      }
    } else {
      setKaengShowcase(null);
    }
  }, [roomState.phase, roomState.showdownResult, roomState.roundNumber]);

  useEffect(() => {
    if (roomState.phase === 'showdown' && roomState.showdownResult) {
      const won = roomState.showdownResult.winnerIndices.includes(myIdx);
      if (won) {
        playWin();
        setCompanionText(pickRandomQuote('win'));
      } else {
        playLose();
        setCompanionText(pickRandomQuote('lose'));
      }
    }
  }, [roomState.phase, roomState.showdownResult, myIdx]);

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(roomState.code).catch(() => {});
    }
    playClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleStartGame = () => {
    setActionError('');
    socket.emit('start_game', {}, (res) => {
      if (res && !res.ok && res.error) {
        playLose();
        setActionError(res.error);
      }
    });
  };

  const handleCardClick = (card) => {
    if (!isMyTurn) return;
    playClick();
    if (roomState.turnStep === 'pre_draw' && flowSet.has(card.uid)) {
      socket.emit('player_flow');
      return;
    }
    if (roomState.turnStep !== 'must_discard') return;

    setSelectedUids((prev) => {
      if (prev.includes(card.uid)) return prev.filter((id) => id !== card.uid);
      if (prev.length > 0) {
        const first = myHand.find((c) => c.uid === prev[0]);
        if (first && first.rank === card.rank) return [...prev, card.uid];
      }
      return [card.uid];
    });
  };

  const handleCardDoubleClick = (card) => {
    if (!isMyTurn || roomState.turnStep !== 'must_discard') return;
    socket.emit('player_discard', { uids: [card.uid] });
  };

  const handleDiscard = () => {
    if (!isMyTurn || roomState.turnStep !== 'must_discard' || selectedUids.length === 0) return;
    socket.emit('player_discard', { uids: selectedUids });
  };

  const activePlayerName =
    players.find((p) => p.id === roomState.currentTurnId)?.name || '';

  const statusText = (() => {
    if (roomState.phase === 'waiting') {
      return `ห้องเพื่อน #${roomState.code} • ผู้เล่น ${players.length}/${roomState.maxPlayers} คน (เริ่มได้ตั้งแต่ 2 คน)`;
    }
    if (roomState.phase === 'showdown') {
      return roomState.showdownResult?.title || 'จบตาแล้ว';
    }
    if (!isMyTurn) return `ถึงตาของ ${activePlayerName}...`;
    if (roomState.turnStep === 'pre_draw') {
      return flowMatches.length > 0
        ? `ไหลตาม ${topDiscard.label} ได้ หรือกด จั่วไพ่ / แคง!`
        : 'ตาคุณ — กด "จั่วไพ่" หรือ "แคง!"';
    }
    return 'เลือกไพ่ที่ต้องการทิ้ง (เลือกเลขซ้ำหลายใบเพื่อทิ้งคู่/ตองได้)';
  })();

  return (
    <div
      className="rk-shell"
      style={{ backgroundImage: `url(${royalTableBg})` }}
    >
      <div className="rk-shell-vignette" />

      {/* Top HUD */}
      <header className="rk-topbar">
        <div className="rk-brand">
          <span className="rk-brand-crown">
            <IconCrown size={24} />
          </span>
          <div>
            <div className="rk-brand-title">ห้องเพื่อน #{roomState.code}</div>
            <div className="rk-brand-sub">
              ผู้เล่น {players.length}/{roomState.maxPlayers} คน • เดิมพัน{' '}
              {roomState.stake.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="rk-topbar-center">
          <div className="rk-status-pill">{statusText}</div>
        </div>

        <div className="rk-topbar-actions">
          <div className="rk-coin-wallet">
            <IconChip size={17} />
            <strong>{formatCompact(me?.coins)}</strong>
          </div>
          <button className="rk-room-switch-btn" onClick={onLeaveRoom}>
            ออกจากห้อง
          </button>
          <button className="rk-icon-btn" onClick={onToggleSound} title="เสียง">
            <IconSound on={soundOn} size={17} />
          </button>
          <button className="rk-icon-btn" onClick={onOpenRules} title="วิธีเล่น">
            <IconHelp size={17} />
          </button>
        </div>
      </header>

      {/* Main Table Stage */}
      <main className="rk-stage">
        <div className="rk-table-playfield">
          {/* Dynamic 1..7 Opponent Seats */}
          {orderedOpponents.map((opp, idx) => {
            const pos = coords[idx] || { x: 50, y: 12 };
            const isActive =
              roomState.phase === 'playing' && roomState.currentTurnId === opp.id;
            const oppRealIdx = players.findIndex((p) => p.id === opp.id);
            const isWinner =
              roomState.showdownResult?.winnerIndices?.includes(oppRealIdx);
            const delta = roomState.showdownResult?.deltas?.[oppRealIdx];
            const showCards = roomState.phase === 'showdown';
            const oppPts = showCards ? calculateHandPoints(opp.hand || []) : 0;

            return (
              <div
                key={opp.id}
                className={`rk-mp-seat ${isActive ? 'rk-seat--active' : ''} ${
                  isWinner ? 'rk-seat--winner' : ''
                }`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="rk-seat-profile">
                  <div className={`rk-avatar-wrap ${isActive ? 'rk-avatar-wrap--active' : ''}`}>
                    <div className={`rk-avatar rk-avatar--${opp.avatarTheme || 'ruby'}`}>
                      <span className="rk-avatar-monogram">{opp.avatar}</span>
                    </div>
                    {opp.isHost && (
                      <span className="rk-caller-crown">
                        <IconCrown size={14} />
                      </span>
                    )}
                    {isWinner && <span className="rk-winner-badge">WIN</span>}
                  </div>
                  <div className="rk-seat-info">
                    <div className="rk-seat-name">
                      {opp.name}
                      <span
                        className={`rk-role-mini ${
                          opp.role === 'เจ้ามือ' ? 'rk-role-mini--host' : ''
                        }`}
                      >
                        {opp.role}
                      </span>
                    </div>
                    <div className="rk-seat-coins">
                      <IconChip size={12} />
                      <span>{formatCompact(opp.coins)}</span>
                    </div>
                    {(opp.flexTag || opp.wealthRank) && (
                      <div className="rk-flex-mini-pill">
                        {opp.flexTag || opp.wealthRank}
                      </div>
                    )}
                  </div>
                  {delta !== 0 && delta !== undefined && (
                    <div className={`rk-delta ${delta > 0 ? 'rk-delta--pos' : 'rk-delta--neg'}`}>
                      {delta > 0 ? `+${formatCompact(delta)}` : formatCompact(delta)}
                    </div>
                  )}
                </div>

                <div className={`rk-seat-hand ${showCards ? 'rk-seat-hand--revealed' : ''}`}>
                  {showCards
                    ? (opp.hand || []).map((c, ci) => (
                        <PlayingCard key={c.uid} card={c} size="sm" style={{ zIndex: ci + 1 }} />
                      ))
                    : Array.from({ length: opp.cardCount || 0 }).map((_, ci) => (
                        <PlayingCard key={ci} faceDown size="xs" style={{ zIndex: ci + 1 }} />
                      ))}
                  {!showCards && opp.cardCount > 0 && (
                    <div className="rk-card-count-pill">{opp.cardCount} ใบ</div>
                  )}
                  {showCards && (
                    <div className={`rk-points-pill ${isWinner ? 'rk-points-pill--win' : ''}`}>
                      {oppPts} แต้ม
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Separated Draw Deck & Discard Pile */}
          {roomState.phase !== 'waiting' && (
            <>
              <div
                className={`rk-deck-zone rk-deck-slot ${
                  isMyTurn && roomState.turnStep === 'pre_draw'
                    ? 'rk-deck-slot--clickable'
                    : ''
                }`}
                onClick={() => {
                  if (isMyTurn && roomState.turnStep === 'pre_draw') {
                    socket.emit('player_draw');
                  }
                }}
              >
                {roomState.deckCount > 0 ? (
                  <div className="rk-deck-stack">
                    <div className="rk-deck-layer rk-deck-layer--3" />
                    <div className="rk-deck-layer rk-deck-layer--2" />
                    <div className="rk-deck-layer rk-deck-layer--1" />
                    <PlayingCard
                      faceDown
                      size="md"
                      interactive={isMyTurn && roomState.turnStep === 'pre_draw'}
                    />
                  </div>
                ) : (
                  <div className="rk-empty-slot">หมดกอง</div>
                )}
                <div className="rk-pile-label">กองจั่ว ({roomState.deckCount})</div>
              </div>

              <div className="rk-discard-zone rk-discard-slot">
                {topDiscard ? (
                  <div className="rk-discard-stack">
                    {underDiscard && (
                      <div className="rk-discard-under">
                        <PlayingCard card={underDiscard} size="md" />
                      </div>
                    )}
                    <div className="rk-discard-top">
                      <PlayingCard card={topDiscard} size="md" />
                    </div>
                  </div>
                ) : (
                  <div className="rk-empty-slot">กองทิ้ง</div>
                )}
                <div className="rk-pile-label">
                  {topDiscard ? `กองทิ้ง • ล่าสุด ${topDiscard.label}` : 'กองทิ้ง'}
                </div>
              </div>
            </>
          )}

          {lastEvent?.text && roomState.phase === 'playing' && (
            <div className="rk-event-banner" key={lastEvent.ts || lastEvent.text}>
              {lastEvent.text}
            </div>
          )}

          {entranceBanner && (
            <div
              key={entranceBanner.id}
              className="rk-vip-entrance rk-vip-entrance--legendary"
              aria-live="polite"
            >
              <div className="rk-vip-entrance-wing rk-vip-entrance-wing--l" />
              <div className="rk-vip-entrance-core">
                <div className="rk-vip-entrance-crown">
                  <IconCrown size={22} />
                </div>
                <div className="rk-vip-entrance-text">
                  <div className="rk-vip-entrance-main">
                    <span className="rk-vip-entrance-rank">
                      【{entranceBanner.rankTitle}】
                    </span>{' '}
                    <strong>{entranceBanner.name}</strong> เข้าสู่ห้องแล้ว!
                  </div>
                  <div className="rk-vip-entrance-sub">{entranceBanner.flexSub}</div>
                </div>
                <div className="rk-vip-entrance-sheen" />
              </div>
              <div className="rk-vip-entrance-wing rk-vip-entrance-wing--r" />
            </div>
          )}

          {/* Waiting Room Overlay */}
          {roomState.phase === 'waiting' && (
            <div className="rk-showdown-bar">
              <div className="rk-showdown-card rk-waiting-card">
                <div className="rk-waiting-code-box">
                  <span className="rk-waiting-code-label">รหัสห้องสำหรับชวนเพื่อน</span>
                  <div className="rk-waiting-code-row">
                    <strong className="rk-waiting-code">{roomState.code}</strong>
                    <button className="rk-btn rk-btn--subtle" onClick={handleCopyCode}>
                      {copied ? 'คัดลอกแล้ว!' : 'คัดลอกรหัส'}
                    </button>
                  </div>
                </div>

                <div className="rk-waiting-list-head">
                  ผู้เล่นในห้อง ({players.length}/{roomState.maxPlayers} คน) — ต้อง 2 คนขึ้นไป
                </div>

                <div className="rk-showdown-scores">
                  {players.map((p) => (
                    <div
                      key={p.id}
                      className={`rk-score-row ${p.id === me?.id ? 'rk-score-row--win' : ''}`}
                    >
                      <span className="rk-score-name">
                        <span className={`rk-mini-dot rk-avatar--${p.avatarTheme}`}>
                          {p.avatar}
                        </span>
                        <span>
                          {p.name} {p.id === me?.id ? '(คุณ)' : ''}
                        </span>
                      </span>
                      <span
                        className={`rk-role-mini ${
                          p.role === 'เจ้ามือ' ? 'rk-role-mini--host' : ''
                        }`}
                      >
                        {p.role}
                      </span>
                      <span className="rk-score-pts">{formatCompact(p.coins)}</span>
                    </div>
                  ))}
                </div>

                {actionError && <div className="rk-lobby-error">{actionError}</div>}

                <div className="rk-showdown-actions">
                  {me?.isHost ? (
                    <button
                      className="rk-btn rk-btn--gold rk-btn--lg"
                      disabled={players.length < roomState.minPlayers}
                      onClick={handleStartGame}
                    >
                      {players.length < roomState.minPlayers
                        ? `รอเพื่อนอีก ${roomState.minPlayers - players.length} คน...`
                        : `เริ่มเกมเลย (${players.length} คน)`}
                    </button>
                  ) : (
                    <div className="rk-waiting-pill">รอเจ้ามือกดเริ่มเกม...</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Dramatic Hand-Sweep Kaeng Card Showcase */}
          <KaengSweepOverlay showcase={kaengShowcase} />

          {/* Showdown Overlay */}
          {roomState.phase === 'showdown' && roomState.showdownResult && !kaengShowcase && (
            <div className="rk-showdown-bar">
              <div className="rk-showdown-card">
                <div className="rk-showdown-head">
                  <span className="rk-showdown-trophy">
                    <IconTrophy size={32} />
                  </span>
                  <div>
                    <h2 className="rk-showdown-title">{roomState.showdownResult.title}</h2>
                    <p className="rk-showdown-sub">{roomState.showdownResult.subtitle}</p>
                  </div>
                </div>

                <div className="rk-showdown-scores">
                  {roomState.showdownResult.scores.map((s) => {
                    const delta = roomState.showdownResult.deltas[s.index];
                    const isWin = roomState.showdownResult.winnerIndices.includes(s.index);
                    const pObj = players[s.index];
                    return (
                      <div
                        key={s.id}
                        className={`rk-score-row ${isWin ? 'rk-score-row--win' : ''}`}
                      >
                        <span className="rk-score-name">
                          <span className={`rk-mini-dot rk-avatar--${pObj?.avatarTheme || 'gold'}`}>
                            {pObj?.avatar || 'P'}
                          </span>
                          <span>
                            {s.name}
                            {roomState.showdownResult.callerIndex === s.index ? ' (แคง)' : ''}
                          </span>
                        </span>
                        <span className="rk-score-pts">{s.points} แต้ม</span>
                        <span
                          className={`rk-score-delta ${
                            delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''
                          }`}
                        >
                          {delta > 0 ? `+${formatCompact(delta)}` : formatCompact(delta)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="rk-showdown-actions">
                  {me?.isHost ? (
                    <button
                      className="rk-btn rk-btn--gold rk-btn--lg"
                      onClick={handleStartGame}
                    >
                      เล่นตาต่อไป
                    </button>
                  ) : (
                    <div className="rk-waiting-pill">รอเจ้ามือเริ่มตาต่อไป...</div>
                  )}
                  <button className="rk-btn rk-btn--ghost" onClick={onLeaveRoom}>
                    ออกจากห้อง
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Human Console */}
      <footer className="rk-player-dock">
        <div className="rk-human-cluster">
          <div className="rk-human-profile">
            <div className={`rk-avatar-wrap rk-avatar-wrap--lg ${isMyTurn ? 'rk-avatar-wrap--active' : ''}`}>
              <div className={`rk-avatar rk-avatar--${me?.avatarTheme || 'gold'}`}>
                <span className="rk-avatar-monogram">{me?.avatar || 'VIP'}</span>
              </div>
              {me?.isHost && (
                <span className="rk-caller-crown">
                  <IconCrown size={17} />
                </span>
              )}
            </div>
            <div className="rk-human-meta">
              <div className="rk-human-name">
                {me?.name || 'คุณ'}
                <span
                  className={
                    me?.role === 'เจ้ามือ' ? 'rk-dealer-role-badge' : 'rk-role-mini'
                  }
                >
                  {me?.role || 'ผู้เล่นทั่วไป'}
                </span>
                {isMyTurn && <span className="rk-turn-tag">ตาคุณ</span>}
              </div>
              <div className="rk-human-points">
                แต้ม: <strong>{myPoints}</strong>
              </div>
            </div>
          </div>

          <div className="rk-companion-box">
            <div className="rk-companion-avatar">
              <img src={dealerPrettyImg} alt="" className="rk-companion-img" draggable={false} />
            </div>
            <div className="rk-companion-bubble" key={companionText}>
              {companionText}
            </div>
          </div>
        </div>

        <div className="rk-human-hand">
          {myHand.map((card, i) => {
            const isSelected = selectedUids.includes(card.uid);
            const isFlowable = flowSet.has(card.uid);
            const mid = (myHand.length - 1) / 2;
            const fanAngle = (i - mid) * 2.0;
            const fanDrop = Math.abs(i - mid) * 2.2;
            return (
              <PlayingCard
                key={card.uid}
                card={card}
                size="lg"
                selected={isSelected}
                highlightFlow={isFlowable}
                interactive={isMyTurn}
                onClick={() => handleCardClick(card)}
                onDoubleClick={() => handleCardDoubleClick(card)}
                style={{
                  zIndex: i + 1,
                  '--fan-rot': `${fanAngle}deg`,
                  '--fan-y': `${fanDrop}px`,
                }}
              />
            );
          })}
        </div>

        <div className="rk-controls">
          {flowMatches.length > 0 && (
            <button
              className="rk-orb-btn rk-orb-btn--flow rk-pulse"
              onClick={() => socket.emit('player_flow')}
            >
              <span className="rk-orb-main">ไหล</span>
              <span className="rk-orb-sub">
                {topDiscard.label} ({flowMatches.length})
              </span>
            </button>
          )}

          {isMyTurn && roomState.turnStep === 'pre_draw' && (
            <>
              <button
                className="rk-orb-btn rk-orb-btn--emerald"
                onClick={() => socket.emit('player_draw')}
              >
                <span className="rk-orb-main">จั่ว</span>
                <span className="rk-orb-sub">ไพ่</span>
              </button>
              <button
                className="rk-orb-btn rk-orb-btn--gold rk-orb-btn--lg"
                onClick={() => socket.emit('player_kaeng')}
              >
                <IconCrown size={18} />
                <span className="rk-orb-main">แคง!</span>
                <span className="rk-orb-sub">{myPoints} แต้ม</span>
              </button>
            </>
          )}

          {isMyTurn && roomState.turnStep === 'must_discard' && (
            <button
              className="rk-orb-btn rk-orb-btn--crimson rk-orb-btn--lg"
              disabled={selectedUids.length === 0}
              onClick={handleDiscard}
            >
              <span className="rk-orb-main">ทิ้งไพ่</span>
              <span className="rk-orb-sub">
                {selectedUids.length > 0 ? `${selectedUids.length} ใบ` : 'เลือกไพ่'}
              </span>
            </button>
          )}

          {!isMyTurn && roomState.phase === 'playing' && (
            <div className="rk-waiting-pill">รอ {activePlayerName}...</div>
          )}
        </div>
      </footer>
    </div>
  );
}

