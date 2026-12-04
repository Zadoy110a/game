import React from 'react';
import PlayingCard from './PlayingCard.jsx';
import { IconCrown } from './Icons.jsx';

/* Refined, ultra-slender anatomical anime female hand (palm-down vertical pose, delicate tapered fingers) */
function SlenderAnimeHandSvg() {
  return (
    <svg viewBox="0 0 180 280" className="rk-sweep-hand-svg" aria-hidden="true">
      <defs>
        <linearGradient id="sl-skin" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#fff7f2" />
          <stop offset="35%" stopColor="#fee7db" />
          <stop offset="72%" stopColor="#f6cbb5" />
          <stop offset="100%" stopColor="#e8b095" />
        </linearGradient>
        <radialGradient id="sl-blush" cx="50%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#f9a8a8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f9a8a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sl-shade" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e5a48a" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#c97d65" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="sl-nail" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffe4ec" />
          <stop offset="45%" stopColor="#f9a8c9" />
          <stop offset="100%" stopColor="#e879a5" />
        </linearGradient>
        <linearGradient id="sl-gold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f5c542" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="sl-cuff" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="55%" stopColor="#450a0a" />
          <stop offset="100%" stopColor="#1c0305" />
        </linearGradient>
        <filter id="sl-soft-shadow" x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="-4" dy="10" stdDeviation="7" floodColor="#120205" floodOpacity="0.52" />
        </filter>
      </defs>

      <g filter="url(#sl-soft-shadow)">
        {/* Slender Forearm & Wrist */}
        <path
          d="M 73 216 C 74 196, 73 182, 68 168 L 114 168 C 110 182, 108 196, 109 216 Z"
          fill="url(#sl-skin)"
        />

        {/* Delicate Tapered Thumb (Left Side, Gracefully Tucked) */}
        <path
          d="M 69 170 C 57 158, 44 140, 38 122 C 36 115, 42 111, 47 116 C 54 126, 63 137, 71 146 Z"
          fill="url(#sl-skin)"
          stroke="#c88d7a"
          strokeWidth="0.65"
        />

        {/* Graceful Back of Hand */}
        <path
          d="M 68 170 C 65 150, 65 132, 67 118 C 76 112, 104 112, 117 120 C 120 134, 118 152, 114 170 Z"
          fill="url(#sl-skin)"
        />

        {/* Index Finger (Long & Slender) */}
        <path
          d="M 67 122 C 65 96, 65 68, 67 44 C 68 35, 76 35, 77 44 C 78 68, 78 96, 79 118 Z"
          fill="url(#sl-skin)"
          stroke="#c88d7a"
          strokeWidth="0.65"
        />

        {/* Middle Finger (Longest, Elegantly Tapered) */}
        <path
          d="M 79 118 C 80 86, 81 52, 83 24 C 84 15, 93 15, 94 24 C 95 52, 95 86, 94 118 Z"
          fill="url(#sl-skin)"
          stroke="#c88d7a"
          strokeWidth="0.65"
        />

        {/* Ring Finger (Slender, Graceful Curve) */}
        <path
          d="M 94 118 C 96 90, 99 60, 102 36 C 103 27, 111 28, 111 37 C 110 62, 109 90, 107 120 Z"
          fill="url(#sl-skin)"
          stroke="#c88d7a"
          strokeWidth="0.65"
        />

        {/* Pinky Finger (Delicate & Slightly Poised) */}
        <path
          d="M 107 122 C 112 100, 117 78, 121 60 C 123 52, 130 54, 129 62 C 126 82, 122 104, 117 128 Z"
          fill="url(#sl-skin)"
          stroke="#c88d7a"
          strokeWidth="0.65"
        />

        {/* Subtle Luminous Finger-Root Blush & Tendon Highlights */}
        <ellipse cx="92" cy="126" rx="22" ry="14" fill="url(#sl-blush)" />
        <path d="M 77 116 L 80 144" stroke="url(#sl-shade)" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M 93 116 L 94 146" stroke="url(#sl-shade)" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M 107 119 L 105 146" stroke="url(#sl-shade)" strokeWidth="1.1" strokeLinecap="round" />

        {/* Delicate Almond-Shaped Pearl-Pink Nails */}
        <path d="M 39 119 C 38 113, 43 111, 45 116 C 44 120, 40 122, 39 119 Z" fill="url(#sl-nail)" />
        <path d="M 68.5 44 C 68.5 36, 75 36, 75.5 44 C 74 47, 70 47, 68.5 44 Z" fill="url(#sl-nail)" />
        <path d="M 84.5 24 C 84.5 16, 92 16, 92.5 24 C 91 27, 86 27, 84.5 24 Z" fill="url(#sl-nail)" />
        <path d="M 103 36 C 103.5 28.5, 110 29, 109.5 37 C 108 39.5, 104 39.5, 103 36 Z" fill="url(#sl-nail)" />
        <path d="M 121.5 60 C 122.5 53.5, 128 54.5, 127.5 61.5 C 126 63.5, 122.5 63.5, 121.5 60 Z" fill="url(#sl-nail)" />

        {/* Fine Specular Nail Glints */}
        <circle cx="71" cy="41" r="0.85" fill="#fff" opacity="0.9" />
        <circle cx="87.5" cy="21" r="0.95" fill="#fff" opacity="0.9" />
        <circle cx="105.5" cy="33.5" r="0.85" fill="#fff" opacity="0.9" />
        <circle cx="124" cy="58" r="0.75" fill="#fff" opacity="0.9" />

        {/* Dainty Gold Ring on Ring Finger */}
        <path
          d="M 96.5 92 C 100 94, 104.5 94, 108 92"
          fill="none"
          stroke="url(#sl-gold)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="102.5" cy="93.2" r="1.7" fill="#fffbeb" stroke="#eab308" strokeWidth="0.7" />

        {/* Ultra-Fine Golden Chain Bracelet */}
        <path
          d="M 72 200 C 84 205, 98 205, 110 200"
          fill="none"
          stroke="url(#sl-gold)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="91" cy="204" r="2.8" fill="#ef4444" stroke="#fef08a" strokeWidth="1" />

        {/* Tailored Slim Royal Velvet Cuff */}
        <path
          d="M 68 214 C 82 210, 100 210, 114 214 L 122 276 L 60 276 Z"
          fill="url(#sl-cuff)"
          stroke="url(#sl-gold)"
          strokeWidth="1.8"
        />
        <path
          d="M 69 214 C 74 209, 80 209, 84 213 C 88 209, 94 209, 98 213 C 102 209, 108 209, 113 214"
          fill="none"
          stroke="#fffbeb"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.9"
        />
      </g>
    </svg>
  );
}

export default function KaengSweepOverlay({ showcase }) {
  if (!showcase) return null;
  const { callerName, cards = [], points = 0 } = showcase;

  return (
    <div className="rk-kaeng-overlay" aria-live="polite">
      <div className="rk-kaeng-shockwave" />

      <div className="rk-kaeng-banner">
        <IconCrown size={28} />
        <div className="rk-kaeng-word">แคง!!</div>
        <div className="rk-kaeng-caller">{callerName} ตวัดเปิดไพ่โชว์บนโต๊ะ</div>
      </div>

      {/* Vertical Palm-Down Slender Anime Hand Sweeping Slowly RIGHT -> LEFT */}
      <div className="rk-kaeng-stage">
        <div className="rk-kaeng-table-glow" />
        <div className="rk-kaeng-trail" />

        <div className="rk-kaeng-hand-actor">
          <SlenderAnimeHandSvg />
        </div>

        {/* Cards Reveal Right-to-Left as the Hand Sweeps Past Each Card */}
        <div className="rk-kaeng-spread">
          {cards.map((card, i) => {
            const mid = (cards.length - 1) / 2;
            const angle = (i - mid) * 4.5;
            const drop = Math.abs(i - mid) * 4;
            const rightToLeftOrder = cards.length - 1 - i;
            return (
              <div
                key={card.uid}
                className="rk-kaeng-spread-item"
                style={{
                  '--spread-delay': `${280 + rightToLeftOrder * 170}ms`,
                  '--spread-rot': `${angle}deg`,
                  '--spread-y': `${drop}px`,
                  zIndex: i + 1,
                }}
              >
                <PlayingCard card={card} size="lg" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="rk-kaeng-points-badge">
        ไพ่ที่เปิดโชว์ • รวม <strong>{points}</strong> แต้ม
      </div>
    </div>
  );
}
