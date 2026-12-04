import React, { useState } from 'react';
import { IconCrown, IconChip } from './Icons.jsx';

export default function FriendsRoomModal({
  rooms,
  defaultName,
  onClose,
  onCreateRoom,
  onJoinRoom,
  errorText,
  isConnecting,
}) {
  const [tab, setTab] = useState('create'); // 'create' | 'join'
  const [name, setName] = useState(defaultName || 'คุณ');
  const [stake, setStake] = useState(100);
  const [roomCode, setRoomCode] = useState('');

  return (
    <div className="rk-modal-backdrop" onClick={onClose}>
      <div className="rk-modal rk-friends-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rk-modal-header">
          <h2 className="rk-modal-title">
            <IconCrown size={20} />
            <span>เล่นกับเพื่อน (2 – 8 คน)</span>
          </h2>
          <button className="rk-modal-close" onClick={onClose} aria-label="ปิด">
            ×
          </button>
        </div>

        <div className="rk-modal-body">
          <div className="rk-friends-tabs">
            <button
              className={`rk-ftab ${tab === 'create' ? 'rk-ftab--active' : ''}`}
              onClick={() => setTab('create')}
            >
              สร้างห้องใหม่ (เจ้ามือ)
            </button>
            <button
              className={`rk-ftab ${tab === 'join' ? 'rk-ftab--active' : ''}`}
              onClick={() => setTab('join')}
            >
              เข้าห้องเพื่อน (ใส่รหัส)
            </button>
          </div>

          <div className="rk-field">
            <label className="rk-field-label">ชื่อผู้เล่นของคุณ</label>
            <input
              type="text"
              className="rk-input"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ใส่ชื่อที่ต้องการแสดง..."
            />
          </div>

          {tab === 'create' ? (
            <div className="rk-field">
              <label className="rk-field-label">เลือกระดับเดิมพันของห้อง (เหรียญจำลอง)</label>
              <div className="rk-mini-stake-grid">
                {rooms.map((r) => (
                  <button
                    key={r.stake}
                    type="button"
                    className={`rk-mini-stake ${stake === r.stake ? 'rk-mini-stake--active' : ''}`}
                    onClick={() => setStake(r.stake)}
                  >
                    <IconChip size={14} />
                    <span>{r.badge}</span>
                  </button>
                ))}
              </div>
              <p className="rk-field-hint">
                ผู้สร้างห้องจะได้รหัส 4 หลักไว้ส่งให้เพื่อน (เริ่มเล่นได้เมื่อมี 2–8 คน)
              </p>
            </div>
          ) : (
            <div className="rk-field">
              <label className="rk-field-label">รหัสห้อง 4 หลักจากเพื่อน</label>
              <input
                type="text"
                className="rk-input rk-input--code"
                maxLength={6}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\s/g, '').toUpperCase())}
                placeholder="เช่น 4821"
              />
              <p className="rk-field-hint">
                ผู้ที่เข้ามาทีหลังจะได้รับสถานะไอดีผู้เล่นทั่วไปอัตโนมัติ
              </p>
            </div>
          )}

          {errorText && <div className="rk-lobby-error">{errorText}</div>}
        </div>

        <div className="rk-modal-footer">
          <button className="rk-btn rk-btn--ghost" onClick={onClose}>
            ยกเลิก
          </button>
          {tab === 'create' ? (
            <button
              className="rk-btn rk-btn--gold"
              disabled={isConnecting || !name.trim()}
              onClick={() => onCreateRoom({ playerName: name.trim(), stake })}
            >
              {isConnecting ? 'กำลังสร้างห้อง...' : 'สร้างห้องเลย'}
            </button>
          ) : (
            <button
              className="rk-btn rk-btn--emerald"
              disabled={isConnecting || !name.trim() || roomCode.trim().length < 4}
              onClick={() => onJoinRoom({ playerName: name.trim(), code: roomCode.trim() })}
            >
              {isConnecting ? 'กำลังเข้าห้อง...' : 'เข้าห้องเพื่อน'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

