import React from 'react';
import { IconCrown } from './Icons.jsx';

export default function RulesModal({ onClose }) {
  return (
    <div className="rk-modal-backdrop" onClick={onClose}>
      <div className="rk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rk-modal-header">
          <h2 className="rk-modal-title">
            <IconCrown size={20} />
            <span>วิธีเล่นไพ่แคง (Royal Kaeng)</span>
          </h2>
          <button className="rk-modal-close" onClick={onClose} aria-label="ปิด">
            ×
          </button>
        </div>

        <div className="rk-modal-body">
          <div className="rk-rule-note">
            เกมนี้จัดทำขึ้นเพื่อความบันเทิงเท่านั้น ใช้เหรียญจำลองในการเล่น ไม่มีการพนันหรือเงินจริง
          </div>

          <section className="rk-rule-section">
            <h3>1. เป้าหมายของเกม</h3>
            <p>
              ผู้เล่นทุกคนได้รับไพ่คนละ <strong>5 ใบ</strong> ใครทำแต้มในมือให้ <strong>น้อยที่สุด</strong>{' '}
              หรือทิ้งไพ่จนหมดมือก่อนจะเป็นผู้ชนะ
            </p>
          </section>

          <section className="rk-rule-section">
            <h3>2. การนับแต้มไพ่</h3>
            <ul>
              <li>
                <strong>A</strong> = 1 แต้ม
              </li>
              <li>
                <strong>2 – 10</strong> = แต้มตามหน้าไพ่
              </li>
              <li>
                <strong>J, Q, K</strong> = 10 แต้ม
              </li>
            </ul>
          </section>

          <section className="rk-rule-section">
            <h3>3. ตาเดินของผู้เล่น (เลือกทำ 1 อย่าง)</h3>
            <ul>
              <li>
                <strong>จั่วไพ่ → ทิ้งไพ่:</strong> จั่วไพ่จากกองกลาง 1 ใบ แล้วเลือกทิ้งไพ่ 1 ใบ
                (หรือเลือกหลายใบที่ <strong>เลขเดียวกัน</strong> เพื่อทิ้งคู่ / ทิ้งตอง ลดแต้มได้เร็วขึ้น)
              </li>
              <li>
                <strong>ไหลตาม:</strong> หากมีไพ่เลขเดียวกับไพ่ใบล่าสุดที่คนก่อนหน้าทิ้ง
                สามารถกด <strong>ไหลตาม</strong> เพื่อทิ้งไพ่เลขนั้นได้ทันทีโดยไม่ต้องจั่ว พร้อมรับโบนัสค่าไหล
              </li>
              <li>
                <strong>แคง:</strong> ก่อนจั่วไพ่ หากมั่นใจว่าแต้มในมือน้อยกว่าทุกคน ให้กด{' '}
                <strong>แคง!</strong> เพื่อเปิดไพ่เทียบทั้งโต๊ะ
                <br />• แต้มน้อยสุดจริง → <strong>แคงสำเร็จ</strong> ชนะรอบโต๊ะ
                <br />• มีคนแต้มเท่ากันหรือน้อยกว่า → <strong>แคงแตก</strong> เสียค่าปรับ x2
              </li>
            </ul>
          </section>
        </div>

        <div className="rk-modal-footer">
          <button className="rk-btn rk-btn--gold" onClick={onClose}>
            เข้าใจแล้ว เริ่มเล่นเลย
          </button>
        </div>
      </div>
    </div>
  );
}
