import React from 'react';
import chipGold3dImg from '../assets/chip-gold-3d.jpg';

/* Authentic Matte Casino-Ink Suit Pips (Bicycle / Theory11 proportions, zero cartoon gloss) */
export function SuitSvg({ suit, className = '', ornate = false }) {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const inkColor = isRed ? '#b5121b' : '#141414';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {suit === 'spades' && (
        <>
          <path
            d="M32 5 C21 19.5, 7.5 28.5, 7.5 40.5 C7.5 48.8, 14 54, 21.2 54 C25.6 54, 29.1 51.6, 30.8 48.4 C30.4 53.5, 28.2 57.4, 23.2 60 L40.8 60 C35.8 57.4, 33.6 53.5, 33.2 48.4 C34.9 51.6, 38.4 54, 42.8 54 C50 54, 56.5 48.8, 56.5 40.5 C56.5 28.5, 43 19.5, 32 5 Z"
            fill={inkColor}
          />
          {ornate && (
            <g fill="none" stroke="#c89d3c" strokeWidth="1.4" opacity="0.92">
              <path d="M32 13 C25 23, 15 30, 15 39 C15 44.5, 19.2 48, 24 48 C27.4 48, 30.2 46, 32 43.2 C33.8 46, 36.6 48, 40 48 C44.8 48, 49 44.5, 49 39 C49 30, 39 23, 32 13 Z" />
              <circle cx="32" cy="34" r="5" strokeWidth="1.2" />
              <path d="M32 23 L34.5 34 L32 45 L29.5 34 Z" fill="#c89d3c" fillOpacity="0.45" />
            </g>
          )}
        </>
      )}

      {suit === 'hearts' && (
        <path
          d="M32 58.5 C17.5 46, 5.5 34.8, 5.5 22 C5.5 13.2, 12.6 6.8, 21 6.8 C26.2 6.8, 30.2 9.6, 32 13.8 C33.8 9.6, 37.8 6.8, 43 6.8 C51.4 6.8, 58.5 13.2, 58.5 22 C58.5 34.8, 46.5 46, 32 58.5 Z"
          fill={inkColor}
        />
      )}

      {suit === 'diamonds' && (
        <path
          d="M32 4.5 C38 15.5, 46.5 25, 56.5 32 C46.5 39, 38 48.5, 32 59.5 C26 48.5, 17.5 39, 7.5 32 C17.5 25, 26 15.5, 32 4.5 Z"
          fill={inkColor}
        />
      )}

      {suit === 'clubs' && (
        <path
          d="M32 7.5 C24.6 7.5, 19.6 13, 19.6 19.6 C19.6 23.6, 21.6 26.8, 24.4 28.8 C22.4 28, 20.2 27.6, 17.8 27.6 C10.8 27.6, 5.8 32.8, 5.8 39.8 C5.8 46.6, 11.2 51.8, 18 51.8 C23.1 51.8, 27.3 49, 29.6 45 C29.3 50.8, 27.1 56.4, 22.2 60 L41.8 60 C36.9 56.4, 34.7 50.8, 34.4 45 C36.7 49, 40.9 51.8, 46 51.8 C52.8 51.8, 58.2 46.6, 58.2 39.8 C58.2 32.8, 53.2 27.6, 46.2 27.6 C43.8 27.6, 41.6 28, 39.6 28.8 C42.4 26.8, 44.4 23.6, 44.4 19.6 C44.4 13, 39.4 7.5, 32 7.5 Z"
          fill={inkColor}
        />
      )}
    </svg>
  );
}

/* Royal Court Artwork (J, Q, K) — Vector Gold & Enamel Crest */
export function CourtArtwork({ rank, suit }) {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const primary = isRed ? '#991b1b' : '#0f172a';
  const accent = isRed ? '#dc2626' : '#334155';

  return (
    <svg viewBox="0 0 100 140" className="rk-court-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`gold-foil-${rank}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#eab308" />
          <stop offset="70%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={`velvet-${rank}-${suit}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
          <stop offset="50%" stopColor={primary} stopOpacity="0.06" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Ornate Inner Court Frame */}
      <rect x="4" y="4" width="92" height="132" rx="4" fill={`url(#velvet-${rank}-${suit})`} stroke={`url(#gold-foil-${rank})`} strokeWidth="1.8" />
      <rect x="8" y="8" width="84" height="124" rx="2" fill="none" stroke={primary} strokeOpacity="0.25" strokeWidth="0.8" />

      {/* Corner Diamond Filigree */}
      <path d="M8 20 L20 8 M92 20 L80 8 M8 120 L20 132 M92 120 L80 132" stroke={`url(#gold-foil-${rank})`} strokeWidth="1.2" />

      {/* Central Royal Medallion */}
      <ellipse cx="50" cy="70" rx="30" ry="38" fill={primary} fillOpacity="0.09" stroke={`url(#gold-foil-${rank})`} strokeWidth="1.5" />

      {/* Crown / Crest by Rank */}
      {rank === 'K' && (
        <g transform="translate(50, 70)">
          {/* Imperial King Crown */}
          <path
            d="M-24 10 L-28 -14 L-12 -2 L0 -22 L12 -2 L28 -14 L24 10 Z"
            fill={`url(#gold-foil-${rank})`}
            stroke="#78350f"
            strokeWidth="1.2"
          />
          <rect x="-24" y="10" width="48" height="7" rx="2" fill={primary} stroke={`url(#gold-foil-${rank})`} strokeWidth="1.2" />
          <circle cx="0" cy="-24" r="3" fill="#fef08a" />
          <circle cx="-28" cy="-16" r="2.2" fill="#fef08a" />
          <circle cx="28" cy="-16" r="2.2" fill="#fef08a" />
          <path d="M-12 24 L0 18 L12 24 L0 32 Z" fill={primary} stroke={`url(#gold-foil-${rank})`} strokeWidth="1" />
        </g>
      )}

      {rank === 'Q' && (
        <g transform="translate(50, 70)">
          {/* Royal Queen Tiara */}
          <path
            d="M-22 10 C-22 -4, -14 -14, -8 -2 C-5 -16, 0 -24, 0 -24 C0 -24, 5 -16, 8 -2 C14 -14, 22 -4, 22 10 Z"
            fill={`url(#gold-foil-${rank})`}
            stroke="#78350f"
            strokeWidth="1.2"
          />
          <rect x="-22" y="10" width="44" height="6" rx="2" fill={primary} stroke={`url(#gold-foil-${rank})`} strokeWidth="1.2" />
          <circle cx="0" cy="-10" r="4" fill={primary} stroke="#fef08a" strokeWidth="1" />
          <circle cx="0" cy="-26" r="2.6" fill="#fef08a" />
          <path d="M0 20 C-8 20, -10 29, 0 33 C10 29, 8 20, 0 20 Z" fill={primary} stroke={`url(#gold-foil-${rank})`} strokeWidth="1" />
        </g>
      )}

      {rank === 'J' && (
        <g transform="translate(50, 70)">
          {/* Royal Knight Shield & Crossed Blades */}
          <path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke={`url(#gold-foil-${rank})`} strokeWidth="3" strokeLinecap="round" />
          <path
            d="M0 -20 L20 -12 L18 6 C16 18, 8 24, 0 28 C-8 24, -16 18, -18 6 L-20 -12 Z"
            fill={primary}
            stroke={`url(#gold-foil-${rank})`}
            strokeWidth="2"
          />
          <path d="M0 -11 L9 2 L0 15 L-9 2 Z" fill={`url(#gold-foil-${rank})`} />
        </g>
      )}

      {/* Mirrored Royal Letter Watermark */}
      <text x="16" y="24" fontSize="11" fontWeight="800" fill={primary} fillOpacity="0.45" fontFamily="Georgia, serif">
        {rank}
      </text>
      <text x="84" y="126" fontSize="11" fontWeight="800" fill={primary} fillOpacity="0.45" fontFamily="Georgia, serif" textAnchor="end">
        {rank}
      </text>
    </svg>
  );
}

/* Luxury Gold-Foil Card Back SVG */
export function CardBackArt() {
  return (
    <svg viewBox="0 0 100 140" className="rk-back-svg" aria-hidden="true">
      <defs>
        <linearGradient id="back-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="50%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id="back-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <pattern id="guilloche" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="none" stroke="#f5c542" strokeWidth="0.45" strokeOpacity="0.32" />
          <circle cx="6" cy="6" r="1" fill="#fde047" fillOpacity="0.25" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="100" height="140" rx="6" fill="url(#back-bg)" />
      <rect x="4" y="4" width="92" height="132" rx="4" fill="url(#guilloche)" stroke="url(#back-gold)" strokeWidth="1.8" />
      <rect x="9" y="9" width="82" height="122" rx="2.5" fill="none" stroke="url(#back-gold)" strokeWidth="0.8" strokeOpacity="0.85" />

      {/* Center Royal Filigree Diamond */}
      <path d="M50 28 L76 70 L50 112 L24 70 Z" fill="#0b1120" fillOpacity="0.88" stroke="url(#back-gold)" strokeWidth="1.6" />
      <path d="M50 38 L68 70 L50 102 L32 70 Z" fill="none" stroke="url(#back-gold)" strokeWidth="0.9" strokeOpacity="0.8" />

      {/* Royal Crown Emblem inside Back */}
      <path
        d="M37 77 L35 63 L43 69 L50 58 L57 69 L65 63 L63 77 Z"
        fill="url(#back-gold)"
      />
      <rect x="37" y="79" width="26" height="3.2" rx="1" fill="url(#back-gold)" />

      {/* Corner Accents */}
      <circle cx="15" cy="15" r="2.2" fill="url(#back-gold)" />
      <circle cx="85" cy="15" r="2.2" fill="url(#back-gold)" />
      <circle cx="15" cy="125" r="2.2" fill="url(#back-gold)" />
      <circle cx="85" cy="125" r="2.2" fill="url(#back-gold)" />
    </svg>
  );
}

/* Crisp UI Vector Icons (Replaces all emojis) */
export function IconCrown({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 18L2 8L7.5 12L12 5L16.5 12L22 8L21 18H3Z"
        fill="url(#ui-crown-g)"
        stroke="#78350f"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <rect x="3" y="19" width="18" height="2.2" rx="1" fill="#f5c542" />
      <defs>
        <linearGradient id="ui-crown-g" x1="2" y1="5" x2="22" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fef08a" />
          <stop offset="0.55" stopColor="#eab308" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconChip({ size = 18 }) {
  return (
    <span
      className="rk-chip-3d"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img src={chipGold3dImg} alt="" className="rk-chip-3d-img" draggable={false} />
    </span>
  );
}

export function IconSound({ on = true, size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.25" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a9.5 9.5 0 0 1 0 14" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

export function IconHelp({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.5 9a2.8 2.8 0 0 1 5.3 1c0 1.8-2.8 2.2-2.8 4" />
      <circle cx="12" cy="17.2" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function IconSort({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4v16M7 4l-3 3M7 4l3 3" />
      <path d="M17 20V4M17 20l-3-3M17 20l3-3" />
    </svg>
  );
}

export function IconTrophy({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" fill="#eab308" stroke="#fef08a" strokeWidth="1.4" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" stroke="#f5c542" strokeWidth="1.5" />
      <path d="M12 15v4M8 19h8" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconLock({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

