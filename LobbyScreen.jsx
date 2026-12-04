import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  IconCrown,
  IconChip,
  IconSound,
  IconHelp,
  IconLock,
} from './Icons.jsx';
import { playEnterPalace } from '../game/sound.js';
import lobbyPalaceBg from '../assets/lobby-palace-bg.jpg';
import dealerPrettyImg from '../assets/dealer-pretty.jpg';
import './LobbyScreen.css';

const ROOM_WATERMARKS = {
  bronze: '♣',
  silver: '♦',
  emerald: '♠',
  sapphire: '♥',
  amethyst: '♛',
  vip: '♔',
};

const ROOM_SUBTITLES = {
  bronze: 'อุ่นเครื่องสบายๆ',
  silver: 'มือใหม่ไต่ระดับ',
  emerald: 'ยอดนิยม เล่นมันส์',
  sapphire: 'สายเซียนวัดใจ',
  amethyst: 'เดิมพันระดับเศรษฐี',
  vip: 'โต๊ะหรูระดับจักรพรรดิ',
};
function SwayingPalm({ side = 'left' }) {
  return (
    <div className={`lb-palm lb-palm--${side}`} aria-hidden="true">
      <svg viewBox="0 0 220 260" className="lb-palm-svg">
        <defs>
          <linearGradient id={`palm-g-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="55%" stopColor="#052e16" />
            <stop offset="100%" stopColor="#02150a" />
          </linearGradient>
        </defs>
        <g fill={`url(#palm-g-${side})`} stroke="#f5c542" strokeOpacity="0.22" strokeWidth="1">
          <path d="M18 250 C40 190, 95 140, 205 125 C150 150, 95 185, 42 250 Z" />
          <path d="M15 245 C30 165, 70 95, 175 55 C120 100, 75 155, 34 245 Z" />
          <path d="M12 240 C15 150, 42 70, 125 14 C85 75, 52 145, 28 240 Z" />
          <path d="M22 252 C65 205, 130 185, 215 192 C155 208, 95 222, 48 255 Z" />
          <path d="M8 235 C4 165, 14 95, 62 28 C44 95, 30 160, 22 235 Z" />
        </g>
      </svg>
    </div>
  );
}

const SPARKLES = [
  { left: '8%', delay: '0s', dur: '5.5s', size: 6, color: 'gold' },
  { left: '16%', delay: '1.2s', dur: '6.8s', size: 8, color: 'cyan' },
  { left: '24%', delay: '2.4s', dur: '5.2s', size: 5, color: 'gold' },
  { left: '34%', delay: '0.6s', dur: '7.1s', size: 7, color: 'violet' },
  { left: '44%', delay: '3.1s', dur: '6.0s', size: 6, color: 'gold' },
  { left: '53%', delay: '1.7s', dur: '5.8s', size: 9, color: 'gold' },
  { left: '62%', delay: '0.9s', dur: '6.5s', size: 6, color: 'cyan' },
  { left: '72%', delay: '2.8s', dur: '5.4s', size: 7, color: 'violet' },
  { left: '82%', delay: '0.4s', dur: '6.9s', size: 8, color: 'gold' },
  { left: '91%', delay: '2.0s', dur: '5.7s', size: 6, color: 'cyan' },
];

export default function LobbyScreen({
  rooms,
  selectedStake,
  humanCoins,
  wealthRank,
  equippedAsset,
  ownedCount,
  soundOn,
  lobbyError,
  formatCompactCoins,
  onSelectRoom,
  onStartGame,
  onOpenFriendsModal,
  onOpenTycoonModal,
  onToggleSound,
  onOpenRules,
  onRefillFreeCoins,
}) {
  // Find highest room the player can currently afford (recommended!)
  const recommendedRoom = useMemo(() => {
    const unlocked = rooms.filter((r) => humanCoins >= r.minCoins);
    return unlocked.length > 0 ? unlocked[unlocked.length - 1] : rooms[0];
  }, [rooms, humanCoins]);

  const nextLockedRoom = useMemo(() => {
    return rooms.find((r) => humanCoins < r.minCoins) || null;
  }, [rooms, humanCoins]);

  // 12+ Thai Hostess Greeting & Smart Room Recommendation Lines
  const hostessLines = useMemo(() => {
    const rec = recommendedRoom;
    const coinsTxt = humanCoins.toLocaleString();
    const lines = [
      `ยินดีต้อนรับสู่ Royal Kaeng ค่ะท่านเจ้ามือ! ตอนนี้มี ${coinsTxt} เหรียญ แนะนำเข้า "${rec.label}" (${rec.badge}) เลยนะคะ!`,
      `สวัสดีค่ะ! พร้อมลุยหรือยังคะ? เหรียญตอนนี้เหมาะกับ "${rec.label}" ที่สุดเลย กดเข้าโต๊ะกันเถอะ!`,
      `ว้าว แสงสีคืนนี้สวยมาก! เข้า "${rec.label}" ไปโชว์ฝีมือเจ้ามือกันเลยไหมคะ?`,
      `บอททั้ง 3 คนรออยู่ที่โต๊ะแล้วค่ะ แนะนำ "${rec.label}" กำลังลุ้นสนุกพอดีเลย!`,
      `อยากไต่ระดับไปให้ถึงห้อง VIP 1,000,000 ไหมคะ? มาปั้นเหรียญต่อที่ "${rec.label}" กันเลย!`,
      `เลือกห้องที่ชอบทางขวาได้เลยนะคะ ถ้าให้หนูเลือกให้ ต้อง "${rec.label}" เท่านั้นค่ะ!`,
      `ถ้าอยากเล่นชิลๆ วอร์มมือก่อน เข้าห้อง 50 หรือ 100 ก็สนุกเหมือนกันนะคะ!`,
      `วันนี้ดวงท่านเจ้ามือกำลังมาแรงสุดๆ ลุย "${rec.label}" กวาดเรียบแน่นอนค่ะ!`,
      `เกมนี้เล่นสนุกผ่อนคลายด้วยเหรียญจำลองนะคะ เลือกห้องแล้วกดเริ่มเล่นได้เลย!`,
      `กดที่ตัวหนูเพื่อฟังคำแนะนำเพิ่มได้ตลอดนะคะ ตอนนี้ "${rec.label}" เปิดต้อนรับแล้วค่ะ!`,
      `โห เหรียญในกระเป๋ามีตั้ง ${coinsTxt} เหรียญ! ไปจัดเต็มที่ "${rec.label}" กันดีกว่าค่ะ!`,
      nextLockedRoom
        ? `สะสมเหรียญให้ครบ ${nextLockedRoom.minCoins.toLocaleString()} เพื่อปลดล็อก "${nextLockedRoom.label}" นะคะ สู้ๆ ค่ะ!`
        : `สุดยอดไปเลยค่ะท่านเจ้ามือ!! ปลดล็อกครบทุกห้องแล้ว ลุย "ห้อง VIP 1,000,000" โชว์ความปังเลย!`,
    ];
    return lines;
  }, [recommendedRoom, nextLockedRoom, humanCoins]);

  const [lineIndex, setLineIndex] = useState(0);
  const [customBubble, setCustomBubble] = useState('');
  const [enteringRoom, setEnteringRoom] = useState(null);
  const enterTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    };
  }, []);

  const handleEnterWithWalk = (room) => {
    if (enteringRoom || humanCoins < room.minCoins) return;
    playEnterPalace();
    setEnteringRoom(room);
    enterTimerRef.current = setTimeout(() => {
      try {
        onStartGame(room.stake);
      } finally {
        setEnteringRoom(null);
      }
    }, 1320);
  };

  // Auto-rotate Thai greeting every 5.2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCustomBubble('');
      setLineIndex((prev) => (prev + 1) % hostessLines.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [hostessLines.length]);

  const activeRoom = rooms.find((r) => r.stake === selectedStake) || recommendedRoom;
  const displayedSpeech = customBubble || hostessLines[lineIndex % hostessLines.length];

  const handleHostessClick = () => {
    setCustomBubble('');
    setLineIndex((prev) => (prev + 1) % hostessLines.length);
  };

  const handleRoomClick = (room) => {
    const isLocked = humanCoins < room.minCoins;
    onSelectRoom(room, isLocked);
    if (isLocked) {
      setCustomBubble(
        `อุ๊ย! "${room.label}" ต้องมีอย่างน้อย ${room.minCoins.toLocaleString()} เหรียญนะคะ ตอนนี้แนะนำเข้า "${recommendedRoom.label}" ก่อนน้า!`
      );
    } else {
      setCustomBubble(
        `เลือก "${room.label}" เดิมพัน ${room.badge} เหรียญแล้วค่ะ! กดปุ่มสีทองด้านล่างเพื่อเข้าโต๊ะได้เลย!`
      );
    }
  };

  return (
    <div className={`lb-root ${enteringRoom ? 'lb-root--entering' : ''}`}>
      {/* Separate Zoomable Camera Backdrop for Cinematic Walk-In */}
      <div
        className="lb-camera-bg"
        style={{ backgroundImage: `url(${lobbyPalaceBg})` }}
        aria-hidden="true"
      />

      {/* Animated Sky Searchlights */}
      <div className="lb-lights" aria-hidden="true">
        <div className="lb-beam lb-beam--1" />
        <div className="lb-beam lb-beam--2" />
        <div className="lb-beam lb-beam--3" />
        <div className="lb-beam lb-beam--4" />
        <div className="lb-neon-pulse" />
      </div>

      {/* Floating Golden & Neon Sparkles */}
      <div className="lb-sparkles" aria-hidden="true">
        {SPARKLES.map((sp, i) => (
          <span
            key={i}
            className={`lb-sparkle lb-sparkle--${sp.color}`}
            style={{
              left: sp.left,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              animationDelay: sp.delay,
              animationDuration: sp.dur,
            }}
          />
        ))}
      </div>

      {/* Swaying Tropical Palm Trees in Foreground Corners */}
      <SwayingPalm side="left" />
      <SwayingPalm side="right" />

      {/* Darkened Luxury Vignette */}
      <div className="lb-vignette" aria-hidden="true" />

      {/* Top Navigation HUD */}
      <header className="lb-topbar">
        <div className="rk-brand">
          <span className="rk-brand-crown">
            <IconCrown size={26} />
          </span>
          <div>
            <div className="rk-brand-title">ROYAL KAENG PALACE</div>
            <div className="rk-brand-sub">ไพ่แคงเพื่อความบันเทิง • โหมดเจ้ามือ</div>
          </div>
        </div>

        <div className="rk-topbar-actions">
          <button
            className="rk-tycoon-trigger"
            onClick={onOpenTycoonModal}
            title="ซื้อที่ดินไทย รถหรู บ้าน อวดรวยบนโปรไฟล์"
          >
            <IconCrown size={15} />
            <span>อวดรวย ({ownedCount})</span>
          </button>
          <div className="rk-coin-wallet lb-wallet">
            <IconChip size={18} />
            <strong>{formatCompactCoins(humanCoins)}</strong>
            {humanCoins < 200 && (
              <button className="rk-refill-btn" onClick={onRefillFreeCoins}>
                +ฟรี
              </button>
            )}
          </div>
          <button
            className="rk-icon-btn"
            onClick={onToggleSound}
            title={soundOn ? 'ปิดเสียง' : 'เปิดเสียง'}
          >
            <IconSound on={soundOn} size={17} />
          </button>
          <button className="rk-icon-btn" onClick={onOpenRules} title="วิธีเล่น">
            <IconHelp size={17} />
          </button>
        </div>
      </header>

      {/* Main Lobby Content: Left Cute Hostess + Right 6-Room Palace Selector */}
      <main className="lb-content">
        {/* Left: Cute Welcome Anime Hostess + Thai Speech Bubble */}
        <section className="lb-hostess-panel">
          <div className="lb-speech-bubble" key={displayedSpeech}>
            <div className="lb-speech-head">
              <span className="lb-speech-name">น้องเรน่า • พนักงานต้อนรับ</span>
              <span className="lb-speech-dot" />
            </div>
            <p className="lb-speech-text">{displayedSpeech}</p>
            <div className="lb-speech-tail" />
          </div>

          <button
            type="button"
            className="lb-hostess-standee"
            onClick={handleHostessClick}
            title="คลิกเพื่อฟังคำแนะนำห้อง"
          >
            <div className="lb-hostess-glow" />
            <div className="lb-hostess-orbit" />
            <div className="lb-hostess-frame">
              <img
                src={dealerPrettyImg}
                alt="พนักงานต้อนรับ Royal Kaeng"
                className="lb-hostess-img"
                draggable={false}
              />
            </div>
            <div className="lb-hostess-ribbon">
              <IconCrown size={14} />
              <span>ROYAL HOSTESS</span>
            </div>
          </button>
        </section>

        {/* Right: Open Floating Jewel 6-Room Showcase */}
        <section className="lb-rooms-panel">
          <div className="lb-panel-head">
            <div>
              <h1 className="lb-panel-title">เลือกโต๊ะไพ่แคง</h1>
              <p className="lb-panel-sub">
                ยศ: <span className="lb-rec-highlight">{wealthRank?.title || 'นักไพ่มือใหม่'}</span>
                {equippedAsset ? ` • อวด: ${equippedAsset.flexTag}` : ''} • เหรียญ:{' '}
                <strong>{humanCoins.toLocaleString()}</strong>
              </p>
            </div>
            <div className="lb-fun-pill">เพื่อความบันเทิงเท่านั้น</div>
          </div>

          <div className="lb-room-grid">
            {rooms.map((room) => {
              const isLocked = humanCoins < room.minCoins;
              const isSelected = selectedStake === room.stake && !isLocked;
              const isRecommended = recommendedRoom.stake === room.stake && !isLocked;

              return (
                <button
                  key={room.stake}
                  className={[
                    'lb-room-card',
                    `lb-room-card--${room.tier}`,
                    isSelected ? 'lb-room-card--selected' : '',
                    isLocked ? 'lb-room-card--locked' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleRoomClick(room)}
                >
                  <span className="lb-room-watermark" aria-hidden="true">
                    {ROOM_WATERMARKS[room.tier] || '♠'}
                  </span>
                  <span className="lb-room-shine" aria-hidden="true" />

                  {isRecommended && (
                    <span className="lb-badge lb-badge--rec">แนะนำ</span>
                  )}
                  {room.isVip && !isLocked && !isRecommended && (
                    <span className="lb-badge lb-badge--vip">
                      <IconCrown size={10} />
                      <span>VIP</span>
                    </span>
                  )}
                  {isLocked && (
                    <span className="lb-badge lb-badge--lock">
                      <IconLock size={10} />
                      <span>ล็อก</span>
                    </span>
                  )}

                  <div className="lb-room-header-row">
                    <span className="lb-room-name">{room.label}</span>
                    <span className="lb-room-tagline">{ROOM_SUBTITLES[room.tier]}</span>
                  </div>

                  <div className="lb-room-stake">
                    <IconChip size={20} />
                    <span>{room.badge}</span>
                  </div>

                  <div className="lb-room-footer-row">
                    <span className="lb-room-min">
                      ขั้นต่ำ {formatCompactCoins(room.minCoins)}
                    </span>
                    <span className="lb-room-status">
                      {isLocked ? 'ยังไม่ปลดล็อก' : isSelected ? 'เลือกอยู่' : 'พร้อมเข้า'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {lobbyError && <div className="rk-lobby-error">{lobbyError}</div>}

          <div className="lb-panel-actions">
            <button
              className="rk-btn rk-btn--gold rk-btn--xl lb-enter-btn"
              disabled={humanCoins < activeRoom.minCoins || Boolean(enteringRoom)}
              onClick={() => handleEnterWithWalk(activeRoom)}
            >
              <IconCrown size={20} />
              <span>เข้าเล่น {activeRoom.label} ({activeRoom.badge})</span>
            </button>

            <button
              className="rk-btn rk-btn--emerald"
              disabled={Boolean(enteringRoom)}
              onClick={onOpenFriendsModal}
            >
              เล่นกับเพื่อน (2–8 คน)
            </button>

            <button
              className="rk-btn rk-btn--ghost"
              disabled={Boolean(enteringRoom)}
              onClick={onOpenRules}
            >
              วิธีเล่น
            </button>
          </div>
        </section>
      </main>

      {/* Cinematic Golden Entrance Flash & Welcome Banner while Walking In */}
      {enteringRoom && (
        <div className="lb-walkin-overlay" aria-hidden="true">
          <div className="lb-walkin-doors">
            <div className="lb-door lb-door--left" />
            <div className="lb-door lb-door--right" />
          </div>
          <div className="lb-walkin-flash" />
          <div className="lb-walkin-title">
            <IconCrown size={28} />
            <div className="lb-walkin-room">{enteringRoom.label}</div>
            <div className="lb-walkin-sub">กำลังเดินเข้าสู่โต๊ะไพ่แคง • เดิมพัน {enteringRoom.badge}</div>
          </div>
        </div>
      )}
    </div>
  );
}

