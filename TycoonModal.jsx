import React, { useState, useMemo } from 'react';
import { IconCrown, IconChip } from './Icons.jsx';
import {
  LUXURY_ASSETS,
  TITLE_TIERS,
  formatThaiMoney,
  getWealthRank,
  calculateNetWorth,
} from '../game/assetsCatalog.js';

function AssetVectorIcon({ type }) {
  if (type === 'car') {
    return (
      <svg viewBox="0 0 64 40" className="rk-asset-svg" aria-hidden="true">
        <path
          d="M6 26 L12 16 L24 10 L44 10 L54 17 L60 22 L60 29 L4 29 Z"
          fill="url(#av-gold)"
          stroke="#fef9c3"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M22 13 L42 13 L48 18 L18 18 Z" fill="#1e1b4b" opacity="0.85" />
        <circle cx="17" cy="29" r="6" fill="#0f172a" stroke="#fde047" strokeWidth="2" />
        <circle cx="48" cy="29" r="6" fill="#0f172a" stroke="#fde047" strokeWidth="2" />
        <defs>
          <linearGradient id="av-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (type === 'jet') {
    return (
      <svg viewBox="0 0 64 40" className="rk-asset-svg" aria-hidden="true">
        <path
          d="M4 22 L26 19 L40 6 L46 6 L39 18 L58 17 L62 20 L58 23 L39 22 L46 34 L40 34 L26 21 L12 24 L8 29 L4 29 L7 22 Z"
          fill="#fde047"
          stroke="#fef9c3"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'house') {
    return (
      <svg viewBox="0 0 64 44" className="rk-asset-svg" aria-hidden="true">
        <path d="M6 22 L32 4 L58 22 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.4" />
        <rect x="13" y="21" width="38" height="20" rx="2" fill="#451a03" stroke="#fde047" strokeWidth="1.5" />
        <rect x="27" y="27" width="10" height="14" rx="1" fill="#fde047" />
        <rect x="18" y="25" width="6" height="6" rx="1" fill="#fef08a" opacity="0.85" />
        <rect x="40" y="25" width="6" height="6" rx="1" fill="#fef08a" opacity="0.85" />
      </svg>
    );
  }
  if (type === 'island') {
    return (
      <svg viewBox="0 0 64 44" className="rk-asset-svg" aria-hidden="true">
        <path d="M6 34 C16 22, 48 22, 58 34 Z" fill="#eab308" stroke="#fef08a" strokeWidth="1.3" />
        <path d="M32 25 L34 10" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M34 11 C24 8, 18 12, 14 16 C22 14, 28 14, 34 13 Z" fill="#34d399" />
        <path d="M34 11 C44 8, 50 12, 54 16 C46 14, 40 14, 34 13 Z" fill="#10b981" />
        <path d="M4 37 Q18 33 32 37 T60 37" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  // land
  return (
    <svg viewBox="0 0 64 44" className="rk-asset-svg" aria-hidden="true">
      <path d="M6 34 L22 12 L38 26 L48 16 L58 34 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="48" cy="10" r="4.5" fill="#fde047" />
      <path d="M4 36 L60 36" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const TABS = [
  { id: 'all', label: `ทั้งหมด (${LUXURY_ASSETS.length})` },
  { id: 'land', label: 'ที่ดินไทย' },
  { id: 'car', label: 'รถหรู & เจ็ต' },
  { id: 'house', label: 'บ้าน & คฤหาสน์' },
  { id: 'owned', label: 'ที่มีแล้ว' },
];

const TIER_FILTERS = [
  { id: 'all', label: 'ทุกระดับ' },
  { id: 'common', label: 'C ทั่วไป' },
  { id: 'rare', label: 'R หายาก' },
  { id: 'epic', label: 'SR มหากาพย์' },
  { id: 'legendary', label: 'SSR ตำนาน' },
  { id: 'mythic', label: 'UR เทพเจ้า' },
  { id: 'billionaire', label: 'GOD พันล้าน' },
];

export default function TycoonModal({
  playerName,
  coins,
  ownedIds,
  equippedId,
  onBuyAsset,
  onEquipAsset,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');

  const ownedSet = useMemo(() => new Set(ownedIds || []), [ownedIds]);
  const netWorth = calculateNetWorth(coins, ownedIds);
  const wealthRank = getWealthRank(netWorth);
  const equippedItem = LUXURY_ASSETS.find((a) => a.id === equippedId) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LUXURY_ASSETS.filter((item) => {
      if (activeTab === 'owned' && !ownedSet.has(item.id)) return false;
      if (activeTab !== 'all' && activeTab !== 'owned' && item.category !== activeTab) return false;
      if (tierFilter !== 'all' && item.rarity !== tierFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.location} ${item.title} ${item.tierInfo.label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, tierFilter, query, ownedSet]);

  const handleBuy = (item) => {
    if (ownedSet.has(item.id)) return;
    if (coins < item.price) {
      setNotice(
        `เหรียญไม่พอซื้อ "${item.name}" (ขาดอีก ${(item.price - coins).toLocaleString()} เหรียญ)`
      );
      return;
    }
    setNotice(
      `ซื้อ "${item.name}" สำเร็จ! ได้รับฉายา 【${item.tierInfo.short} • ${item.title}】`
    );
    onBuyAsset(item);
  };

  return (
    <div className="rk-modal-backdrop" onClick={onClose}>
      <div className="rk-modal rk-tycoon-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rk-modal-header">
          <h2 className="rk-modal-title">
            <IconCrown size={20} />
            <span>โชว์รูมอวดรวย • อาณาจักรทรัพย์สินไทย</span>
          </h2>
          <button className="rk-modal-close" onClick={onClose} aria-label="ปิด">
            ×
          </button>
        </div>

        <div className="rk-modal-body rk-tycoon-body">
          {/* Top Profile Flex Banner */}
          <div className="rk-tycoon-profile">
            <div className="rk-tycoon-profile-left">
              <div className="rk-tycoon-badge-row">
                <span className="rk-tycoon-player">{playerName}</span>
                <span className={`rk-wealth-pill rk-wealth-pill--${wealthRank.tier}`}>
                  {wealthRank.title}
                </span>
              </div>
              <div className="rk-tycoon-flex-line">
                ฉายาที่กำลังอวด:{' '}
                <strong>
                  {equippedItem
                    ? `【${equippedItem.tierInfo.short} • ${equippedItem.title}】 (${equippedItem.name})`
                    : 'ยังไม่ได้เลือกฉายาอวด (ซื้อทรัพย์สินเพื่อรับฉายา!)'}
                </strong>
              </div>
            </div>

            <div className="rk-tycoon-stats">
              <div className="rk-tycoon-stat">
                <span className="rk-tycoon-stat-lbl">เหรียญพร้อมใช้</span>
                <span className="rk-tycoon-stat-val">
                  <IconChip size={15} />
                  <span>{formatThaiMoney(coins)}</span>
                </span>
              </div>
              <div className="rk-tycoon-stat">
                <span className="rk-tycoon-stat-lbl">มูลค่ารวมทั้งหมด</span>
                <span className="rk-tycoon-stat-val rk-tycoon-stat-val--gold">
                  {formatThaiMoney(netWorth)}
                </span>
              </div>
              <div className="rk-tycoon-stat">
                <span className="rk-tycoon-stat-lbl">ครอบครองแล้ว</span>
                <span className="rk-tycoon-stat-val">
                  {ownedIds.length}/{LUXURY_ASSETS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="rk-tycoon-tabs rk-tycoon-tabs--5">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`rk-ftab ${activeTab === t.id ? 'rk-ftab--active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Search + Title Tier Filters */}
          <div className="rk-tycoon-filter-bar">
            <input
              type="text"
              className="rk-input rk-tycoon-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อทรัพย์สิน จังหวัด หรือฉายา... (เช่น ภูเก็ต, แลมโบ, สยาม)"
            />
            <div className="rk-tier-pills">
              {TIER_FILTERS.map((tf) => (
                <button
                  key={tf.id}
                  className={`rk-tier-pill rk-tier-pill--${tf.id} ${
                    tierFilter === tf.id ? 'rk-tier-pill--active' : ''
                  }`}
                  onClick={() => setTierFilter(tf.id)}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          {notice && <div className="rk-tycoon-notice">{notice}</div>}

          <div className="rk-tycoon-count">
            แสดง {filtered.length} จาก {LUXURY_ASSETS.length} รายการ
          </div>

          {/* Assets Grid */}
          <div className="rk-asset-grid">
            {filtered.map((item) => {
              const isOwned = ownedSet.has(item.id);
              const isEquipped = equippedId === item.id;
              const canAfford = coins >= item.price;

              return (
                <div
                  key={item.id}
                  className={[
                    'rk-asset-card',
                    `rk-asset-card--${item.rarity}`,
                    isOwned ? 'rk-asset-card--owned' : '',
                    isEquipped ? 'rk-asset-card--equipped' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="rk-asset-top-row">
                    <span className={`rk-title-tier rk-title-tier--${item.rarity}`}>
                      {item.tierInfo.short}
                    </span>
                    {isOwned && <span className="rk-owned-tag">ครอบครองแล้ว</span>}
                  </div>

                  <div className="rk-asset-icon-box">
                    <AssetVectorIcon type={item.iconType} />
                  </div>

                  <div className="rk-asset-info">
                    <div className="rk-asset-title-badge">ฉายา: 「{item.title}」</div>
                    <div className="rk-asset-name">{item.name}</div>
                    <div className="rk-asset-loc">{item.location}</div>
                    <div className="rk-asset-price">
                      <IconChip size={14} />
                      <span>{item.price.toLocaleString()}</span>
                      <span className="rk-asset-short">({formatThaiMoney(item.price)})</span>
                    </div>
                  </div>

                  <div className="rk-asset-action">
                    {isOwned ? (
                      <button
                        className={`rk-btn ${
                          isEquipped ? 'rk-btn--emerald' : 'rk-btn--subtle'
                        } rk-asset-btn`}
                        onClick={() => {
                          onEquipAsset(item.id);
                          setNotice(
                            `ตั้งอวดฉายา 【${item.tierInfo.short} • ${item.title}】 บนโปรไฟล์เรียบร้อย!`
                          );
                        }}
                      >
                        {isEquipped ? 'กำลังอวดฉายานี้' : 'ใช้ฉายานี้อวดโปรไฟล์'}
                      </button>
                    ) : (
                      <button
                        className={`rk-btn ${
                          canAfford ? 'rk-btn--gold' : 'rk-btn--subtle'
                        } rk-asset-btn`}
                        onClick={() => handleBuy(item)}
                      >
                        {canAfford ? 'ซื้อรับฉายา!' : 'เหรียญไม่พอ'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
