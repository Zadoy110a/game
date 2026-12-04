import React from 'react';
import PlayingCard from './PlayingCard.jsx';
import { IconChip, IconCrown } from './Icons.jsx';
import { calculateHandPoints, sortHand } from '../game/deck.js';

function formatCompact(val) {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const n = abs / 1_000_000;
    return `${sign}${Number.isInteger(n) ? n : n.toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    const n = abs / 1_000;
    return `${sign}${Number.isInteger(n) ? n : n.toFixed(1)}K`;
  }
  return val.toLocaleString();
}

export default function PlayerSeat({
  player,
  position, // 'left' | 'top' | 'right'
  isActive,
  showCards,
  actionToast,
  coinDelta,
  isWinner,
  isCaller,
}) {
  const points = calculateHandPoints(player.hand);
  const displayedHand = showCards ? sortHand(player.hand, 'rank') : player.hand;

  return (
    <div
      className={[
        'rk-seat',
        `rk-seat--${position}`,
        isActive ? 'rk-seat--active' : '',
        isWinner ? 'rk-seat--winner' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="rk-seat-profile">
        <div className={`rk-avatar-wrap ${isActive ? 'rk-avatar-wrap--active' : ''}`}>
          <div className={`rk-avatar rk-avatar--${player.avatarTheme || 'gold'}`}>
            {player.avatarImg ? (
              <img
                src={player.avatarImg}
                alt={player.name}
                className="rk-avatar-img"
                draggable={false}
              />
            ) : (
              <span className="rk-avatar-monogram">{player.avatar}</span>
            )}
          </div>
          {isCaller && (
            <span className="rk-caller-crown">
              <IconCrown size={16} />
            </span>
          )}
          {isWinner && <span className="rk-winner-badge">WIN</span>}
        </div>

        <div className="rk-seat-info">
          <div className="rk-seat-name">{player.name}</div>
          <div className="rk-seat-coins">
            <IconChip size={13} />
            <span>{formatCompact(player.coins)}</span>
          </div>
        </div>

        {actionToast && (
          <div className={`rk-toast rk-toast--${actionToast.type || 'info'}`}>
            {actionToast.text}
          </div>
        )}

        {coinDelta !== 0 && coinDelta !== undefined && (
          <div className={`rk-delta ${coinDelta > 0 ? 'rk-delta--pos' : 'rk-delta--neg'}`}>
            {coinDelta > 0 ? `+${formatCompact(coinDelta)}` : formatCompact(coinDelta)}
          </div>
        )}
      </div>

      <div className={`rk-seat-hand ${showCards ? 'rk-seat-hand--revealed' : ''}`}>
        {displayedHand.map((card, i) => (
          <PlayingCard
            key={card.uid}
            card={card}
            faceDown={!showCards}
            size={showCards ? 'sm' : 'xs'}
            style={{
              zIndex: i + 1,
            }}
          />
        ))}
        {!showCards && (
          <div className="rk-card-count-pill">{player.hand.length} ใบ</div>
        )}
        {showCards && (
          <div className={`rk-points-pill ${isWinner ? 'rk-points-pill--win' : ''}`}>
            {points} แต้ม
          </div>
        )}
      </div>
    </div>
  );
}
