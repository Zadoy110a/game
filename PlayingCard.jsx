import React from 'react';
import { SuitSvg } from './Icons.jsx';
import cardBackImg from '../assets/card-back-royal.jpg';
import courtJImg from '../assets/card-court-j.jpg';
import courtQImg from '../assets/card-court-q.jpg';
import courtKImg from '../assets/card-court-k.jpg';

const COURT_IMAGES = {
  J: courtJImg,
  Q: courtQImg,
  K: courtKImg,
};

/**
 * Authentic traditional poker pip coordinates (percentage x, y, inverted?)
 */
const PIP_LAYOUTS = {
  '2': [
    { x: 50, y: 17 },
    { x: 50, y: 83, flip: true },
  ],
  '3': [
    { x: 50, y: 17 },
    { x: 50, y: 50 },
    { x: 50, y: 83, flip: true },
  ],
  '4': [
    { x: 29, y: 17 },
    { x: 71, y: 17 },
    { x: 29, y: 83, flip: true },
    { x: 71, y: 83, flip: true },
  ],
  '5': [
    { x: 29, y: 17 },
    { x: 71, y: 17 },
    { x: 50, y: 50 },
    { x: 29, y: 83, flip: true },
    { x: 71, y: 83, flip: true },
  ],
  '6': [
    { x: 29, y: 17 },
    { x: 71, y: 17 },
    { x: 29, y: 50 },
    { x: 71, y: 50 },
    { x: 29, y: 83, flip: true },
    { x: 71, y: 83, flip: true },
  ],
  '7': [
    { x: 29, y: 17 },
    { x: 71, y: 17 },
    { x: 50, y: 33.5 },
    { x: 29, y: 50 },
    { x: 71, y: 50 },
    { x: 29, y: 83, flip: true },
    { x: 71, y: 83, flip: true },
  ],
  '8': [
    { x: 29, y: 17 },
    { x: 71, y: 17 },
    { x: 50, y: 33.5 },
    { x: 29, y: 50 },
    { x: 71, y: 50 },
    { x: 50, y: 66.5, flip: true },
    { x: 29, y: 83, flip: true },
    { x: 71, y: 83, flip: true },
  ],
  '9': [
    { x: 29, y: 15 },
    { x: 71, y: 15 },
    { x: 29, y: 38 },
    { x: 71, y: 38 },
    { x: 50, y: 50 },
    { x: 29, y: 62, flip: true },
    { x: 71, y: 62, flip: true },
    { x: 29, y: 85, flip: true },
    { x: 71, y: 85, flip: true },
  ],
  '10': [
    { x: 29, y: 15 },
    { x: 71, y: 15 },
    { x: 50, y: 26.5 },
    { x: 29, y: 38 },
    { x: 71, y: 38 },
    { x: 29, y: 62, flip: true },
    { x: 71, y: 62, flip: true },
    { x: 50, y: 73.5, flip: true },
    { x: 29, y: 85, flip: true },
    { x: 71, y: 85, flip: true },
  ],
};

export default function PlayingCard({
  card,
  faceDown = false,
  selected = false,
  highlightFlow = false,
  isNew = false,
  size = 'md', // 'xs' | 'sm' | 'md' | 'lg'
  interactive = false,
  onClick,
  onDoubleClick,
  style,
}) {
  if (faceDown || !card) {
    return (
      <div
        className={`rk-card rk-card--back rk-card--${size} ${interactive ? 'rk-card--interactive' : ''}`}
        onClick={onClick}
        style={style}
      >
        <div className="rk-card-face rk-card-face--back">
          <img
            src={cardBackImg}
            alt=""
            className="rk-back-img"
            draggable={false}
          />
          <div className="rk-card-linen" />
          <div className="rk-card-gloss" />
        </div>
      </div>
    );
  }

  const isRed = card.color === 'red';
  const courtSrc = COURT_IMAGES[card.rank];
  const isAce = card.rank === 'A';
  const isAceOfSpades = isAce && card.suit === 'spades';
  const pips = PIP_LAYOUTS[card.rank];
  const showFullPipGrid = (size === 'lg' || size === 'md') && Boolean(pips);

  return (
    <div
      className={[
        'rk-card',
        `rk-card--${size}`,
        isRed ? 'rk-card--red' : 'rk-card--black',
        selected ? 'rk-card--selected' : '',
        highlightFlow ? 'rk-card--flow' : '',
        isNew ? 'rk-card--new' : '',
        interactive ? 'rk-card--interactive' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      style={style}
      title={`${card.label} (${card.points} แต้ม)`}
    >
      <div className="rk-card-face">
        {/* Top-Left Poker Index */}
        <div className="rk-card-corner rk-card-corner--top">
          <span className={`rk-card-rank ${card.label === '10' ? 'rk-card-rank--ten' : ''}`}>
            {card.label}
          </span>
          <SuitSvg suit={card.suit} className="rk-card-corner-suit" />
        </div>

        {/* Center Authentic Card Print */}
        <div className={`rk-card-art ${courtSrc ? 'rk-card-art--court' : ''}`}>
          {courtSrc ? (
            <div className="rk-court-frame">
              <img
                src={courtSrc}
                alt={`${card.label}`}
                className="rk-court-img"
                draggable={false}
              />
              <SuitSvg suit={card.suit} className="rk-court-pip rk-court-pip--tl" />
              <SuitSvg suit={card.suit} className="rk-court-pip rk-court-pip--br" />
            </div>
          ) : isAce ? (
            <div className={`rk-card-ace-wrap ${isAceOfSpades ? 'rk-card-ace-wrap--spades' : ''}`}>
              <SuitSvg suit={card.suit} className="rk-card-ace-suit" ornate={isAceOfSpades} />
            </div>
          ) : showFullPipGrid ? (
            <div className="rk-pip-grid">
              {pips.map((pip, idx) => (
                <span
                  key={idx}
                  className={`rk-pip ${pip.flip ? 'rk-pip--flip' : ''}`}
                  style={{ left: `${pip.x}%`, top: `${pip.y}%` }}
                >
                  <SuitSvg suit={card.suit} className="rk-pip-svg" />
                </span>
              ))}
            </div>
          ) : (
            <div className="rk-card-mini-center">
              <SuitSvg suit={card.suit} className="rk-card-mini-suit" />
            </div>
          )}
        </div>

        {/* Bottom-Right Mirrored Poker Index */}
        <div className="rk-card-corner rk-card-corner--bottom">
          <span className={`rk-card-rank ${card.label === '10' ? 'rk-card-rank--ten' : ''}`}>
            {card.label}
          </span>
          <SuitSvg suit={card.suit} className="rk-card-corner-suit" />
        </div>

        {/* Authentic Air-Cushion Linen Paper Grain & Subtle Satin Sheen */}
        <div className="rk-card-linen" />
        <div className="rk-card-gloss" />
      </div>

      {highlightFlow && <span className="rk-card-flow-tag">ไหลได้</span>}
      {isNew && !highlightFlow && <span className="rk-card-new-tag">ไพ่ใหม่</span>}
    </div>
  );
}
