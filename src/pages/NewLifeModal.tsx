import React, { useState } from 'react';
import { Gender, WorldType } from '../types/game';

interface NewLifeModalProps {
  isOpen: boolean;
  canClose: boolean;
  onClose: () => void;
  onStartNewLife: (
    world: WorldType,
    customSeed?: string,
    customName?: string,
    gender?: Gender
  ) => void;
}

export const NewLifeModal: React.FC<NewLifeModalProps> = ({
  isOpen,
  canClose,
  onClose,
  onStartNewLife
}) => {
  const [selectedWorld, setSelectedWorld] = useState<WorldType>('isekai');
  const [customName, setCustomName] = useState('');
  const [selectedGender, setSelectedGender] = useState<Gender | 'random'>('random');
  const [customSeed, setCustomSeed] = useState('');

  if (!isOpen) return null;

  const isIsekai = selectedWorld === 'isekai';

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    onStartNewLife(
      selectedWorld,
      customSeed.trim() || undefined,
      customName.trim() || undefined,
      selectedGender === 'random' ? undefined : selectedGender
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D1E]/75 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div
        className={`w-full max-w-4xl rounded-2xl border-2 p-5 md:p-8 shadow-2xl transition-colors my-auto ${
          isIsekai
            ? 'bg-gradient-to-b from-[#F7F2FF] to-[#E9DFFF] border-[#7549F8]/50 text-[#1E1438]'
            : 'bg-gradient-to-b from-[#101D43] to-[#17285C] border-[#27E5FF]/50 text-[#F0F7FF]'
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div
              className={`text-xs font-bold tracking-wider uppercase mb-1 ${
                isIsekai ? 'text-[#7549F8]' : 'text-[#27E5FF]'
              }`}
            >
              ONE LIFE, TWO WORLDS · FANTASY GATE EDITION
            </div>
            <h2
              className={`text-xl sm:text-2xl md:text-3xl font-extrabold font-display ${
                isIsekai ? 'text-[#3D1CA6]' : 'text-[#27E5FF]'
              }`}
            >
              ชีวิตเดียว สองโลก — เลือกชะตาการเกิดใหม่
            </h2>
          </div>

          {canClose && (
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[42px] px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-colors ${
                isIsekai
                  ? 'bg-white border-[#7549F8]/30 text-[#4B23C9] hover:bg-[#F3ECFF]'
                  : 'bg-[#172A5E] border-[#27E5FF]/40 text-[#27E5FF] hover:bg-[#1F3778]'
              }`}
            >
              กลับสู่เกมปัจจุบัน
            </button>
          )}
        </div>

        <form onSubmit={handleStart} className="space-y-5">
          {/* Two World Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* WORLD A: ISEKAI */}
            <button
              type="button"
              onClick={() => setSelectedWorld('isekai')}
              className={`text-left rounded-2xl border-2 p-5 transition-all ${
                selectedWorld === 'isekai'
                  ? 'bg-gradient-to-br from-[#7549F8] via-[#6036DF] to-[#4A22C4] text-white border-[#FFC857] shadow-xl shadow-[#7549F8]/30'
                  : isIsekai
                  ? 'bg-white/80 border-[#7549F8]/25 text-[#1E1438] hover:border-[#7549F8]'
                  : 'bg-[#152452]/80 border-[#7549F8]/30 text-[#E9DFFF] hover:border-[#7549F8]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    selectedWorld === 'isekai' ? 'text-[#FFC857]' : 'text-[#7549F8]'
                  }`}
                >
                  ✦ WORLD A · ISEKAI FANTASY
                </span>
                {selectedWorld === 'isekai' && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FFC857] text-[#2A1905]">
                    เลือกอยู่
                  </span>
                )}
              </div>
              <h3 className="text-lg font-extrabold mb-2">
                ราชอาณาจักรเอลโดรา (ต่างโลกแฟนตาซี)
              </h3>
              <p className="text-xs leading-relaxed mb-3 opacity-90">
                ไปเกิดใหม่ในทวีปเวทมนตร์ที่มีหลากหลายเผ่าพันธุ์ (มนุษย์, เอลฟ์, คนแคระ, สมิง, ครึ่งมังกร)
                รับพรจากทวยเทพเมื่ออายุ 12 ปี และเลือกเส้นทางนักผจญภัย จอมเวท อัศวิน หรือพ่อค้าเมื่ออายุ 15 ปี
              </p>
              <div className="text-[11px] font-semibold opacity-80">
                สมาคมนักผจญภัย · หอคอยศิลาดารา · ศึกขุนนาง · กองทัพจอมมาร
              </div>
            </button>

            {/* WORLD B: HUNTER */}
            <button
              type="button"
              onClick={() => setSelectedWorld('hunter')}
              className={`text-left rounded-2xl border-2 p-5 transition-all ${
                selectedWorld === 'hunter'
                  ? 'bg-gradient-to-br from-[#13265C] via-[#1C3885] to-[#261E69] text-white border-[#27E5FF] shadow-xl shadow-[#27E5FF]/25'
                  : isIsekai
                  ? 'bg-white/80 border-[#3578FF]/25 text-[#1E1438] hover:border-[#3578FF]'
                  : 'bg-[#0C1533]/80 border-[#3578FF]/30 text-[#D6E6FF] hover:border-[#27E5FF]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    selectedWorld === 'hunter' ? 'text-[#27E5FF]' : 'text-[#3578FF]'
                  }`}
                >
                  ◈ WORLD B · MODERN GATE & HUNTER
                </span>
                {selectedWorld === 'hunter' && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#27E5FF] text-[#09122C]">
                    เลือกอยู่
                  </span>
                )}
              </div>
              <h3 className="text-lg font-extrabold mb-2">
                มหานครนีโอ-แบงค็อก (โลกยุคเกตและฮันเตอร์)
              </h3>
              <p className="text-xs leading-relaxed mb-3 opacity-90">
                เกิดในโลกยุคปัจจุบันก่อนที่ "Gate" แห่งแรกจะเปิดออกเมื่ออายุ 12 ปี ลุ้นการตื่นพลังเป็น Hunter
                หรือเลือกเติบโตในสายพอร์ตเตอร์ นักวิจัยเกต เจ้าหน้าที่สมาคม ทหาร และมหาเศรษฐีกลุ่มทุนหินเวท
              </p>
              <div className="text-[11px] font-semibold opacity-80">
                สมาคมฮันเตอร์ · เรดเกต · ดันเจี้ยนเบรก · สงครามกลุ่มทุนอีเธอร์
              </div>
            </button>
          </div>

          {/* Character Customization / Randomization Options */}
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border ${
              isIsekai
                ? 'bg-white/85 border-[#7549F8]/25 text-[#1E1438]'
                : 'bg-[#0C1533]/85 border-[#27E5FF]/25 text-[#F0F7FF]'
            }`}
          >
            <div>
              <label className="block text-xs font-bold mb-1.5">
                ชื่อตัวละคร (เว้นว่างเพื่อสุ่มตามโลก)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={isIsekai ? 'เช่น อาเธอร์ โซลาริส' : 'เช่น คิริน อัศวเดช'}
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none ${
                  isIsekai
                    ? 'bg-[#F7F2FF] border-[#7549F8]/30 text-[#1E1438] focus:border-[#7549F8]'
                    : 'bg-[#081026] border-[#27E5FF]/30 text-[#F0F7FF] focus:border-[#27E5FF]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                เพศตัวละคร
              </label>
              <div
                className={`grid grid-cols-4 gap-1 p-1 rounded-lg border text-xs ${
                  isIsekai
                    ? 'bg-[#F7F2FF] border-[#7549F8]/25'
                    : 'bg-[#081026] border-[#27E5FF]/25'
                }`}
              >
                {(
                  [
                    { id: 'random', label: 'สุ่ม' },
                    { id: 'male', label: 'ชาย' },
                    { id: 'female', label: 'หญิง' },
                    { id: 'nonbinary', label: 'อื่นๆ' }
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGender(g.id)}
                    className={`py-1.5 rounded-md font-bold transition-colors ${
                      selectedGender === g.id
                        ? isIsekai
                          ? 'bg-[#7549F8] text-white'
                          : 'bg-[#27E5FF] text-[#09122C]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                รหัส Seed โชคชะตา (เว้นว่างเพื่อสุ่มใหม่)
              </label>
              <input
                type="text"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value)}
                placeholder="เช่น ELDORA-777"
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-num focus:outline-none ${
                  isIsekai
                    ? 'bg-[#F7F2FF] border-[#7549F8]/30 text-[#1E1438] focus:border-[#7549F8]'
                    : 'bg-[#081026] border-[#27E5FF]/30 text-[#F0F7FF] focus:border-[#27E5FF]'
                }`}
              />
            </div>
          </div>

          {/* Rarity Probability Info */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs px-1">
            <div className="opacity-80 font-medium">
              อัตราการสุ่มระดับชะตาชีวิต (Life Rarity): Common 60% · Uncommon 25% · Rare 10% · Epic 4% · Legendary 1%
            </div>
            <button
              type="submit"
              className={`min-h-[46px] px-6 py-3 rounded-xl text-sm font-extrabold transition-all whitespace-nowrap shrink-0 shadow-lg ${
                isIsekai
                  ? 'bg-gradient-to-r from-[#7549F8] to-[#55C8FF] text-white shadow-[#7549F8]/30 hover:brightness-105'
                  : 'bg-gradient-to-r from-[#27E5FF] to-[#3578FF] text-[#09122C] shadow-[#27E5FF]/30 hover:brightness-110'
              }`}
            >
              จุติเข้าสู่โลก {isIsekai ? 'Isekai' : 'Hunter'} (อายุ 0 ปี เดือนที่ 1)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
