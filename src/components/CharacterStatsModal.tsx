import React, { useState } from 'react';
import { CoreTrainableStat, GameState, SkillUICategoryFilter } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';
import { CharacterEngine } from '../engine/CharacterEngine';
import { RPGProgressionEngine } from '../engine/RPGProgressionEngine';
import { Phase6LifeEngine } from '../engine/Phase6LifeEngine';
import {
  AdaptiveLifeEngine,
  BEHAVIOR_TENDENCY_LABELS_THAI,
  LIFE_PATH_LABELS_THAI
} from '../engine/AdaptiveLifeEngine';
import { Phase87AwakeningAndSkillEngine } from '../engine/Phase87AwakeningAndSkillEngine';
import { buildSocialProfileReadModel } from '../engine2/society/SocietyReadModelsAndTools';
import { buildCareerProfileReadModel } from '../engine2/career/CareerReadModelsAndTools';
import { NpcProfileModal } from './NpcProfileModal';
import {
  Phase98PowerCallbacks,
  Phase98PowerEvolutionPanel
} from './Phase98PowerEvolutionPanel';
import { MONTHLY_FOCUS_DEFINITIONS } from '../data/common';
import { getCareerById } from '../data/careers';
import {
  LIFE_STAGE_INFO,
  LIFESTYLE_CONFIG
} from '../data/phase6Catalog';
import { getTraitById } from '../data/traits';
import {
  canUnlockOrTrainSkill,
  getSkillById,
  getSkillsForWorld
} from '../data/skills';
import {
  getAwakeningAbilityById,
  getBlessingById,
  getSpellById
} from '../data/rpgCatalog';
import {
  X,
  Shield,
  Sparkles,
  Award,
  Coins,
  Activity,
  Sword,
  Briefcase,
  BookOpen,
  HeartPulse,
  Flame,
  Users,
  GraduationCap,
  Target,
  Zap,
  Compass
} from 'lucide-react';

interface CharacterStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
  onSetSkillPriority?: (skillId: string | null) => void;
  phase98Callbacks?: Phase98PowerCallbacks;
}

type StatsModalTab =
  | 'overview'
  | 'power_abilities'
  | 'life_path'
  | 'previous_life'
  | 'career'
  | 'finance'
  | 'relationships'
  | 'education'
  | 'lifegoal'
  | 'attributes'
  | 'skills'
  | 'progression'
  | 'equipment';

export const CharacterStatsModal: React.FC<CharacterStatsModalProps> = ({
  isOpen,
  onClose,
  state,
  onSetSkillPriority,
  phase98Callbacks
}) => {
  const [activeTab, setActiveTab] = useState<StatsModalTab>('overview');
  const [inspectNpcId, setInspectNpcId] = useState<string | null>(null);
  const [skillCategoryFilter, setSkillCategoryFilter] =
    useState<SkillUICategoryFilter>('ALL');

  // Choice Event Modal always has higher priority; never stack modals
  if (!isOpen || state.pendingEvent !== null || state.lastOutcomeBanner !== null) {
    return null;
  }

  const inspectedNpc = inspectNpcId
    ? state.npcs.find((n) => n.id === inspectNpcId) || null
    : null;

  const { character, world } = state;
  const isIsekai = character.world === 'isekai';
  const basePower = RPGProgressionEngine.calculateBaseCombatPower(character);
  const equipBonus = RPGProgressionEngine.calculateEquipmentPowerBonus(character);
  const combatPower = RPGProgressionEngine.calculatePlayerCombatPower(character);
  const potentialRank = RPGProgressionEngine.calculatePotentialRank(character);
  const potentialCap = CharacterEngine.getEffectivePotentialCap(character);
  const rankCheck = RPGProgressionEngine.checkRankPromotionEligibility(state);
  const totalSkillLevels = character.skills.reduce((sum, s) => sum + s.level, 0);
  const primaryFaction =
    world.factions[0]?.name ||
    (isIsekai ? 'สมาคมนักผจญภัยเสรี' : 'สมาคมฮันเตอร์กลาง');

  const blessingDef = character.blessingId
    ? getBlessingById(character.blessingId)
    : undefined;
  const awakeningDef = character.awakeningAbilityId
    ? getAwakeningAbilityById(character.awakeningAbilityId)
    : undefined;

  const frameClass = isIsekai
    ? 'bg-gradient-to-b from-[#FFFFFF] via-[#F8F3FF] to-[#EFE5FF] border-2 border-[#7549F8] text-[#211447] shadow-[0_20px_60px_rgba(117,73,248,0.25)]'
    : 'bg-gradient-to-b from-[#132454] via-[#101D43] to-[#161942] border-2 border-[#27E5FF] text-[#F0F7FF] shadow-[0_20px_60px_rgba(39,229,255,0.25)]';

  const cardBoxClass = isIsekai
    ? 'bg-white/90 border border-[#7549F8]/20 text-[#211447]'
    : 'bg-[#0C1636]/85 border border-[#3578FF]/35 text-[#F0F7FF]';

  const labelClass = isIsekai ? 'text-[#534085]' : 'text-[#A5C4FF]';

  const tabs: { id: StatsModalTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'OVERVIEW', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'power_abilities', label: 'POWER & ABILITIES', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'life_path', label: 'LIFE PATH', icon: <Compass className="w-3.5 h-3.5" /> },
    ...(isIsekai
      ? [
          {
            id: 'previous_life' as StatsModalTab,
            label: 'PREVIOUS LIFE',
            icon: <Flame className="w-3.5 h-3.5" />
          }
        ]
      : []),
    { id: 'career', label: 'CAREER', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'finance', label: 'FINANCE', icon: <Coins className="w-3.5 h-3.5" /> },
    { id: 'relationships', label: 'RELATIONSHIPS', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'education', label: 'EDUCATION', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'lifegoal', label: 'LIFE GOAL', icon: <Target className="w-3.5 h-3.5" /> },
    { id: 'attributes', label: 'ATTRIBUTES', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'skills', label: 'SKILLS', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'progression', label: 'PROGRESSION', icon: <Award className="w-3.5 h-3.5" /> },
    { id: 'equipment', label: 'EQUIPMENT', icon: <Sword className="w-3.5 h-3.5" /> }
  ];

  const trainableStats: {
    key: CoreTrainableStat;
    label: string;
    value: number;
    barColor: string;
  }[] = [
    {
      key: 'str',
      label: 'พละกำลัง (STR)',
      value: character.stats.str,
      barColor: 'bg-gradient-to-r from-rose-500 to-orange-500'
    },
    {
      key: 'agi',
      label: 'ความว่องไว (AGI)',
      value: character.stats.agi,
      barColor: 'bg-gradient-to-r from-[#37D9A0] to-teal-500'
    },
    {
      key: 'vit',
      label: 'ความทนทาน (VIT)',
      value: character.stats.vit,
      barColor: 'bg-gradient-to-r from-amber-500 to-orange-500'
    },
    {
      key: 'int',
      label: 'สติปัญญา (INT)',
      value: character.stats.int,
      barColor: 'bg-gradient-to-r from-[#3578FF] to-[#55C8FF]'
    },
    {
      key: 'sense',
      label: 'ประสาทสัมผัส (SENSE)',
      value: character.stats.sense,
      barColor: 'bg-gradient-to-r from-[#8B5CF6] to-[#BC8CFF]'
    },
    {
      key: 'mana',
      label: isIsekai ? 'พลังเวท (MANA)' : 'พลังอีเธอร์ (MANA)',
      value: character.stats.mana,
      barColor: 'bg-gradient-to-r from-[#7549F8] to-[#27E5FF]'
    }
  ];

  const worldSkills = getSkillsForWorld(character.world);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl overflow-hidden animate-modal-pop ${frameClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-4 py-3 border-b shrink-0 ${
            isIsekai
              ? 'bg-[#E9DFFF]/70 border-[#7549F8]/20'
              : 'bg-[#172A5E]/80 border-[#27E5FF]/25'
          }`}
        >
          <div className="flex items-center gap-2">
            <Shield className={`w-5 h-5 ${isIsekai ? 'text-[#7549F8]' : 'text-[#27E5FF]'}`} />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                {character.name} · ข้อมูลสถานะเชิงลึก (Phase 3 RPG)
              </h2>
              <div className={`text-[11px] font-medium ${labelClass}`}>
                {isIsekai
                  ? `Adventurer Rank: ${character.adventurerRank || character.rank} · Class: ${
                      character.isekaiClass || 'Adventurer'
                    }`
                  : `Hunter Rank: ${
                      character.rank === 'NONE' ? 'พลเรือน (ไร้แรงก์)' : character.rank
                    } · สาย: ${character.hunterSpecialization || 'พลเรือน/สนับสนุน'}`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างข้อมูลตัวละคร"
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
              isIsekai
                ? 'bg-white/80 hover:bg-white text-[#211447] border border-[#7549F8]/25'
                : 'bg-[#0C1636] hover:bg-[#1B2E6B] text-[#27E5FF] border border-[#27E5FF]/35'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 6-Tab Navigation Bar */}
        <div
          className={`flex items-center gap-1 px-3 py-2 border-b overflow-x-auto no-scrollbar shrink-0 ${
            isIsekai
              ? 'bg-[#F5EFFF] border-[#7549F8]/15'
              : 'bg-[#0E1A3D] border-[#3578FF]/25'
          }`}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-all ${
                  active
                    ? isIsekai
                      ? 'bg-[#7549F8] text-white shadow-sm'
                      : 'bg-[#27E5FF] text-[#08122E] shadow-sm'
                    : isIsekai
                    ? 'bg-white/75 text-[#534085] hover:bg-white'
                    : 'bg-[#152659]/70 text-[#A5C4FF] hover:bg-[#1C3170]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm">
          {/* ==========================================
              TAB 1: OVERVIEW
             ========================================== */}
          {activeTab === 'overview' && (
            <>
              <section className={`p-3.5 rounded-xl ${cardBoxClass}`}>
                <div className="flex items-center justify-between mb-2.5 pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    IDENTITY & POWER CLASSIFICATION
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-mono-num text-xs font-bold ${
                      isIsekai ? 'bg-[#7549F8] text-white' : 'bg-[#27E5FF] text-[#08122E]'
                    }`}
                  >
                    {isIsekai
                      ? `Adventurer Rank ${character.adventurerRank || character.rank}`
                      : character.rank === 'NONE'
                      ? 'พลเรือน'
                      : `Hunter Rank ${character.rank}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <span className={labelClass}>ชื่อ: </span>
                    <strong className="font-bold">{character.name}</strong>
                  </div>
                  <div>
                    <span className={labelClass}>อายุ: </span>
                    <strong className="font-mono-num font-bold">
                      {TimeEngine.formatAgeThai(character.ageMonths)}
                    </strong>
                  </div>
                  <div>
                    <span className={labelClass}>โลก: </span>
                    <strong>{isIsekai ? 'Isekai (เอลโดรา)' : 'Hunter (นีโอ-แบงค็อก)'}</strong>
                  </div>
                  <div>
                    <span className={labelClass}>เผ่าพันธุ์: </span>
                    <strong>{character.race}</strong>
                  </div>
                  <div className="col-span-2">
                    <span className={labelClass}>ชาติกำเนิด: </span>
                    <strong>
                      {character.familyBackground} ({character.socialClass})
                    </strong>
                  </div>
                  <div>
                    <span className={labelClass}>การจัดจำแนกพลัง: </span>
                    <strong>{character.powerClassification || 'สายสมดุล'}</strong>
                  </div>
                  <div>
                    <span className={labelClass}>สังกัดหลัก: </span>
                    <strong>{primaryFaction}</strong>
                  </div>
                </div>

                {/* Power Breakdown Strip */}
                <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-current/10 text-center">
                  <div
                    className={`p-2 rounded-lg ${
                      isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>Base Power (สอบแรงก์)</div>
                    <div className="font-mono-num font-extrabold text-sm">{basePower}</div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>Mission Power (+อาวุธ)</div>
                    <div className="font-mono-num font-extrabold text-sm">
                      {combatPower}{' '}
                      <span className="text-[10px] opacity-80">(+{equipBonus})</span>
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>Potential Rank</div>
                    <div className="font-mono-num font-extrabold text-sm">
                      {character.ageMonths < 144
                        ? 'รอประเมินอายุ 12 ปี'
                        : `Rank ${potentialRank}`}
                    </div>
                  </div>
                </div>
              </section>

              {/* World-Specific Blessing (Isekai) OR Awakening (Hunter) — Phase 8.7 Separated Innate Talent vs Awakened Power */}
              {(() => {
                const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
                return (
                  <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                    <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                      <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" />
                        {isIsekai
                          ? 'INNATE TALENT & DIVINE BLESSING · พรสวรรค์และพรแห่งทวยเทพ'
                          : 'INNATE TALENT & HUNTER AWAKENING · พรสวรรค์และสถานะการตื่นพลัง'}
                      </span>
                      <span className="font-mono-num text-xs font-bold">
                        {character.ageMonths < 144
                          ? 'สถานะ: รอพิธีอายุ 12 ปี'
                          : `Rarity: ${character.rarity}`}
                      </span>
                    </div>

                    {/* 1. Innate Talent (Non-supernatural aptitude) */}
                    <div
                      className={`p-2.5 rounded-xl text-xs space-y-1 ${
                        isIsekai
                          ? 'bg-white/85 border border-[#7549F8]/20'
                          : 'bg-[#101E4A] border border-[#3578FF]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">
                          พรสวรรค์ติดตัว (Innate Talent): {pvm.innateTalentName}
                        </span>
                        <span className="text-[10px] font-mono-num opacity-80">
                          ศักยภาพพื้นฐาน
                        </span>
                      </div>
                      <p className={`text-[11px] ${labelClass}`}>{pvm.innateTalentDesc}</p>
                    </div>

                    {/* 2. Awakening Status & Power Definition */}
                    <div
                      className={`p-3 rounded-xl text-xs space-y-1.5 ${
                        isIsekai
                          ? 'bg-[#E9DFFF]/70 border border-[#7549F8]/25'
                          : 'bg-[#172A5E]/80 border border-[#27E5FF]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-1">
                        <span className="font-extrabold text-sm">
                          {pvm.powerNameThai}
                        </span>
                        <div className="flex items-center gap-1">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              character.awakened
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {pvm.awakeningStageLabelThai}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pvm.powerUsageStatus === 'ACTIVE'
                                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {pvm.powerUsageStatusLabelThai}
                          </span>
                        </div>
                      </div>
                      <p className={labelClass}>{pvm.powerDescriptionThai}</p>

                      <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-current/10 text-[11px]">
                        <div>
                          <strong>ประเภทพลัง: </strong>
                          <span className={labelClass}>{pvm.powerTypeOrAffinityLabel}</span>
                        </div>
                        <div>
                          <strong>การขึ้นทะเบียน/รับรอง: </strong>
                          <span className={labelClass}>{pvm.hunterRegistrationLabelThai}</span>
                        </div>
                      </div>

                      {character.awakened && isIsekai && blessingDef && (
                        <div className="pt-1 border-t border-current/10 space-y-1 text-[11px]">
                          <div>
                            <strong>ข้อจำกัด (Limitation): </strong>
                            <span className={labelClass}>{blessingDef.limitations}</span>
                          </div>
                          {blessingDef.evolutionPaths[0] && (
                            <div>
                              <strong>เส้นทางวิวัฒนาการ: </strong>
                              <span className={labelClass}>
                                {blessingDef.evolutionPaths[0].targetName} (ต้องการ Skill Lv.
                                {blessingDef.evolutionPaths[0].requiredSkillLevel}+)
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {character.awakened && !isIsekai && awakeningDef && (
                        <div className="pt-1 border-t border-current/10 space-y-1 text-[11px]">
                          <div>
                            <strong>สายพลังตื่นรู้: </strong>
                            <span className={labelClass}>{awakeningDef.type}</span>
                          </div>
                          {awakeningDef.secondAwakeningName && (
                            <div>
                              <strong>Second Awakening: </strong>
                              <span className={labelClass}>
                                {awakeningDef.secondAwakeningName} —{' '}
                                {awakeningDef.secondAwakeningDesc}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </section>
                );
              })()}

              {/* Vitals & Active Injuries */}
              <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5" />
                    VITALS & INJURIES · สุขภาพและบาดแผล
                  </span>
                  <span className="font-mono-num text-xs font-bold text-amber-500">
                    <Coins className="w-3.5 h-3.5 inline mr-1" />
                    {character.stats.money.toLocaleString()} 🪙
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                    <div className="text-[10px] opacity-80">HP (พลังชีวิต)</div>
                    <div className="font-mono-num font-bold text-sm">
                      {character.stats.hp.toFixed(0)} / 100
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/25">
                    <div className="text-[10px] opacity-80">Mood (อารมณ์)</div>
                    <div className="font-mono-num font-bold text-sm">
                      {character.stats.mood.toFixed(0)} / 100
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/25">
                    <div className="text-[10px] opacity-80">Stress (ความเครียด)</div>
                    <div className="font-mono-num font-bold text-sm">
                      {character.stats.stress.toFixed(0)} / 100
                    </div>
                  </div>
                </div>

                {/* Active & Permanent Injuries */}
                {(character.activeInjuries?.length || 0) > 0 || character.injuries.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs font-bold text-rose-400">
                      บาดแผลและอาการบาดเจ็บ:
                    </div>
                    {(character.activeInjuries || []).map((inj) => (
                      <div
                        key={inj.id}
                        className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs flex items-center justify-between"
                      >
                        <div>
                          <strong className="text-rose-400">[{inj.severity}]</strong> {inj.name}
                          <div className="text-[11px] opacity-80">
                            ลดประสิทธิภาพการฝึก -{inj.trainingPenaltyPct}% · ลดพลังรบ -{inj.missionPowerPenalty}
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] font-bold">
                          {inj.severity === 'Permanent Injury' || inj.monthsRemaining < 0
                            ? 'ถาวร'
                            : `พักฟื้น ${inj.monthsRemaining} ด.`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={`text-xs ${labelClass}`}>
                    สภาพร่างกายสมบูรณ์ ไม่มีอาการบาดเจ็บเรื้อรัง
                  </div>
                )}

                {/* Traits */}
                <div className="pt-1">
                  <div className={`text-xs font-bold mb-1.5 ${labelClass}`}>
                    อุปนิสัยและพรสวรรค์ติดตัว (Traits):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {character.traits.map((tId) => {
                      const tDef = getTraitById(tId);
                      return (
                        <span
                          key={tId}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                            isIsekai
                              ? 'bg-[#F7F2FF] text-[#3B237A] border border-[#7549F8]/25'
                              : 'bg-[#16275A] text-[#A5C4FF] border border-[#3578FF]/40'
                          }`}
                        >
                          {tDef ? `${tDef.name} (${tDef.rarity})` : tId}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Phase 11.3 Section 42: Multidimensional Character Social Profile (Read-Only, Zero Single Score) */}
              {(() => {
                const socialProfile = buildSocialProfileReadModel(state);
                return (
                  <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                    <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                      <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        SOCIAL PROFILE · ประวัติทางสังคมและวัฒนธรรม
                      </span>
                      <span className={`text-[10px] font-semibold ${labelClass}`}>
                        {socialProfile.legalStatusTh}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className={labelClass}>บ้านเกิด: </span>
                        <strong>{socialProfile.homeRegionNameTh}</strong>
                      </div>
                      <div>
                        <span className={labelClass}>ถิ่นที่อยู่ปัจจุบัน: </span>
                        <strong>{socialProfile.currentRegionNameTh}</strong>
                      </div>
                      <div>
                        <span className={labelClass}>ภูมิหลังครอบครัว: </span>
                        <strong>{socialProfile.familySummaryTh}</strong>
                      </div>
                      <div>
                        <span className={labelClass}>ภูมิหลังทางวัฒนธรรม: </span>
                        <strong>{socialProfile.culturalBackgroundTh}</strong>
                      </div>
                      <div>
                        <span className={labelClass}>การศึกษา: </span>
                        <strong>{socialProfile.educationSummaryTh}</strong>
                      </div>
                      <div>
                        <span className={labelClass}>อาชีพ: </span>
                        <strong>{socialProfile.careerSummaryTh}</strong>
                      </div>
                    </div>

                    <div className="text-[11px] space-y-1 pt-1 border-t border-current/10">
                      <div>
                        <span className={labelClass}>ภาษาและความรู้: </span>
                        <span>{socialProfile.languagesAndKnowledgeTh.join(', ') || 'ภาษากลางท้องถิ่น'}</span>
                      </div>
                      <div>
                        <span className={labelClass}>ชุมชนที่เป็นสมาชิก: </span>
                        <span>
                          {socialProfile.communityMembershipsTh.length > 0
                            ? socialProfile.communityMembershipsTh.join(', ')
                            : 'ยังไม่สังกัดชุมชนอย่างเป็นทางการ'}
                        </span>
                      </div>
                      <div>
                        <span className={labelClass}>บทบาทต่อองค์กร: </span>
                        <span>{socialProfile.organizationRolesTh.join(', ')}</span>
                      </div>
                      {socialProfile.knownReputationsTh.length > 0 && (
                        <div>
                          <span className={labelClass}>ชื่อเสียงที่ทราบตามขอบเขต: </span>
                          <span>
                            {socialProfile.knownReputationsTh
                              .slice(0, 3)
                              .map((r) => `${r.scopeLabelTh} (${r.highlightTh})`)
                              .join(' · ')}
                          </span>
                        </div>
                      )}
                      {socialProfile.migrationHistoryTh.length > 0 && (
                        <div>
                          <span className={labelClass}>ประสบการณ์การย้ายถิ่น: </span>
                          <span>{socialProfile.migrationHistoryTh.slice(0, 2).join(' · ')}</span>
                        </div>
                      )}
                    </div>
                  </section>
                );
              })()}
            </>
          )}

          {/* ==========================================
              TAB 2: ATTRIBUTES & TRAINING PROGRESS
             ========================================== */}
          {activeTab === 'attributes' && (
            <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  CORE ATTRIBUTES & TRAINING PROGRESS (0–100%)
                </span>
                <span className="font-mono-num text-xs font-bold">
                  Potential Cap: {potentialCap} (ฝึกสะสม {character.trainingHistoryCount || 0} ด.)
                </span>
              </div>

              <div className={`text-[11px] ${labelClass}`}>
                ทุกการฝึกฝนรายเดือนจะสะสมหลอด Training Progress เมื่อครบ 100% ค่าสถานะจะเพิ่มขึ้น +1
                (มี Diminishing Returns เมื่อค่าสถานะสูงขึ้น และจำกัดตาม Potential Cap จนกว่าจะเกิด
                Breakthrough)
              </div>

              <div className="space-y-3">
                {trainableStats.map((st) => {
                  const statPct = Math.max(0, Math.min(100, st.value));
                  const trainProg = character.trainingProgress?.[st.key] ?? 0;
                  const affinity = character.talentAffinity?.[st.key] ?? 1.0;
                  const atCap = st.value >= potentialCap;

                  return (
                    <div
                      key={st.key}
                      className={`p-2.5 rounded-xl border ${
                        isIsekai
                          ? 'bg-[#FAF7FF] border-[#7549F8]/15'
                          : 'bg-[#111F4A] border-[#3578FF]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <div>
                          <span className="font-extrabold">{st.label}</span>
                          <span className={`ml-2 text-[11px] ${labelClass}`}>
                            (Talent Affinity x{affinity.toFixed(2)})
                          </span>
                        </div>
                        <span className="font-mono-num font-extrabold">
                          {st.value.toFixed(1)} / {potentialCap}
                        </span>
                      </div>

                      {/* Stat Bar */}
                      <div
                        className={`h-2 w-full rounded-full overflow-hidden mb-1.5 ${
                          isIsekai ? 'bg-[#E9DFFF]' : 'bg-[#172A5E]'
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-150 ${st.barColor}`}
                          style={{ width: `${statPct}%` }}
                        />
                      </div>

                      {/* Cumulative Training Progress Bar */}
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={labelClass}>
                          หลอดสะสมการฝึก (Training Progress):
                        </span>
                        <span className="font-mono-num font-bold">
                          {atCap ? 'MAX CAP (รอการทะลวงขีดจำกัด)' : `${trainProg.toFixed(1)}% / 100%`}
                        </span>
                      </div>
                      <div
                        className={`h-1.5 w-full rounded-full overflow-hidden mt-0.5 ${
                          isIsekai ? 'bg-[#E2D4FF]' : 'bg-[#0B1430]'
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
                          style={{ width: `${atCap ? 100 : Math.min(100, trainProg)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ==========================================
              TAB 3: SKILLS & MAGIC / SPECIALIZATION TREE (PHASE 8.7 MASSIVE SKILL EXPANSION)
             ========================================== */}
          {activeTab === 'skills' && (() => {
            const filterTabs: { id: SkillUICategoryFilter; label: string }[] = [
              { id: 'ALL', label: 'ทั้งหมด' },
              { id: 'COMBAT', label: 'ต่อสู้' },
              { id: 'DEFENSE', label: 'ป้องกัน' },
              { id: 'HEALING', label: 'รักษา' },
              { id: 'SUPPORT', label: 'สนับสนุน' },
              { id: 'DETECTION', label: 'ตรวจจับ' },
              { id: 'MAGIC', label: 'เวทมนตร์' },
              { id: 'COMMON', label: 'ทักษะทั่วไป' }
            ];

            const filteredCatalog = Phase87AwakeningAndSkillEngine.filterSkillsByUICategory(
              worldSkills,
              skillCategoryFilter
            );

            const statusBadgeStyles: Record<string, string> = {
              LEARNED: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35',
              LEARNING: 'bg-sky-500/20 text-sky-300 border border-sky-500/35',
              AVAILABLE: 'bg-amber-500/20 text-amber-300 border border-amber-500/35',
              DISCOVERED: 'bg-purple-500/20 text-purple-300 border border-purple-500/35',
              RESTRICTED: 'bg-rose-500/20 text-rose-300 border border-rose-500/35',
              LOCKED: 'bg-current/10 opacity-70 border border-current/15'
            };

            const statusLabelThai: Record<string, string> = {
              LEARNED: 'เรียนรู้แล้ว (LEARNED)',
              LEARNING: 'กำลังฝึกหลัก (LEARNING)',
              AVAILABLE: 'พร้อมฝึก (AVAILABLE)',
              DISCOVERED: 'ค้นพบเบาะแส (DISCOVERED)',
              RESTRICTED: 'ถูกจำกัด (RESTRICTED)',
              LOCKED: 'ล็อก (LOCKED)'
            };

            const activeSummons = character.activeSummons || [];
            const prioritySkillDef = character.skillTrainingPriorityId
              ? getSkillById(character.skillTrainingPriorityId)
              : undefined;

            return (
              <>
                {/* Skill Training Priority Banner & Active Summons */}
                <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                  <div className="flex items-center justify-between pb-1.5 border-b border-current/10 flex-wrap gap-1">
                    <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      LEARNED SKILLS · ทักษะที่เรียนรู้แล้ว ({character.skills.length})
                    </span>
                    <span className="font-mono-num text-xs font-bold">
                      Skill Levels รวม: Lv.{totalSkillLevels} · คลังทักษะโลกนี้: {worldSkills.length} ทักษะ
                    </span>
                  </div>

                  {/* Skill Training Priority Bar */}
                  <div
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between flex-wrap gap-2 ${
                      isIsekai
                        ? 'bg-[#F5EFFF] border-[#7549F8]/25'
                        : 'bg-[#142556] border-[#27E5FF]/30'
                    }`}
                  >
                    <div>
                      <span className="font-bold">ทักษะฝึกฝนหลักประจำเดือน (Skill Priority): </span>
                      {prioritySkillDef ? (
                        <strong className="text-emerald-400">{prioritySkillDef.name}</strong>
                      ) : (
                        <span className={labelClass}>อัตโนมัติตาม Monthly Focus</span>
                      )}
                    </div>
                    {character.skillTrainingPriorityId && onSetSkillPriority && (
                      <button
                        type="button"
                        onClick={() => onSetSkillPriority(null)}
                        className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35 hover:bg-rose-500/30"
                      >
                        ยกเลิกการโฟกัส
                      </button>
                    )}
                  </div>

                  {/* Active Summons (if any) */}
                  {activeSummons.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="font-bold text-xs text-amber-400">
                        สิ่งอัญเชิญประจำตัว (Active Summons · {activeSummons.length}):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeSummons.map((sum) => (
                          <div
                            key={sum.summonId}
                            className={`p-2 rounded-xl border text-xs ${
                              isIsekai
                                ? 'bg-[#F6F0FF] border-[#7549F8]/25'
                                : 'bg-[#16285E] border-[#27E5FF]/35'
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold">
                              <span>🐾 {sum.name}</span>
                              <span className="font-mono-num text-[11px] text-emerald-400">
                                +{sum.power} PWR · DEF +{sum.defense}
                              </span>
                            </div>
                            <div className={`text-[11px] ${labelClass}`}>
                              บทบาท: {sum.role} · สถานะ: {sum.status === 'ACTIVE' ? 'พร้อมรบ' : 'พักฟื้น'} (มานา {sum.manaCostPerMonth}/ด.)
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Learned Skills List with Mastery 0-100 */}
                  {character.skills.length === 0 ? (
                    <div className={`text-xs italic ${labelClass}`}>
                      ยังไม่มีทักษะเฉพาะทาง (ฝึกฝนผ่าน Focus หรือเลือกทักษะด้านล่างเพื่อตั้งเป็นทักษะฝึกฝนหลัก)
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {character.skills.map((sk) => {
                        const def = getSkillById(sk.id);
                        const mastery = sk.mastery ?? Math.min(100, sk.level * 12);
                        const masteryLabel =
                          Phase87AwakeningAndSkillEngine.getMasteryTierLabelThai(mastery);
                        const isPriority = character.skillTrainingPriorityId === sk.id;
                        const evoIds = def?.evolutionSkillIds || [];
                        const firstEvo = evoIds[0] ? getSkillById(evoIds[0]) : undefined;

                        return (
                          <div
                            key={sk.id}
                            className={`p-2.5 rounded-xl border text-xs space-y-1.5 ${
                              isPriority
                                ? 'border-emerald-400 bg-emerald-500/10'
                                : isIsekai
                                ? 'bg-white border-[#7549F8]/20'
                                : 'bg-[#122252] border-[#3578FF]/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-extrabold">{def?.name || sk.id}</span>
                              <span className="font-mono-num font-bold text-amber-400 shrink-0">
                                Lv.{sk.level}/{def?.maxLevel || 10} · {mastery}%
                              </span>
                            </div>
                            <div className={`text-[11px] ${labelClass}`}>{def?.description}</div>

                            {/* Mastery 0-100 Progress Bar */}
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className={labelClass}>ความชำนาญ: {masteryLabel}</span>
                                <span className="font-mono-num font-bold">
                                  Mastery {mastery}/100
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-current/10 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-[#7549F8] to-[#27E5FF]"
                                  style={{
                                    width: `${Math.min(100, mastery)}%`
                                  }}
                                />
                              </div>
                            </div>

                            {firstEvo && (
                              <div className="text-[10px] text-amber-400">
                                ↳ วิวัฒนาการสู่: <strong>{firstEvo.name}</strong> (ต้องการ Mastery{' '}
                                {def?.minMasteryToEvolve || 60}%+)
                              </div>
                            )}

                            {def?.limitationsTh && (
                              <div className={`text-[10px] ${labelClass}`}>
                                ข้อจำกัด: {def.limitationsTh}
                              </div>
                            )}

                            {onSetSkillPriority && (
                              <div className="pt-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSetSkillPriority(isPriority ? null : sk.id)
                                  }
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                                    isPriority
                                      ? 'bg-emerald-500 text-stone-950'
                                      : isIsekai
                                      ? 'bg-[#E9DFFF] text-[#3B237A] hover:bg-[#D8C6FF]'
                                      : 'bg-[#1C3375] text-[#A5C4FF] hover:bg-[#254294]'
                                  }`}
                                >
                                  {isPriority ? '★ กำลังฝึกเป็นหลัก' : 'ตั้งเป็นทักษะฝึกหลัก'}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Isekai Magic System */}
                {isIsekai && (
                  <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                    <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                      <span className="font-extrabold uppercase tracking-wider text-xs">
                        ISEKAI MAGIC SYSTEM · ธาตุและคาถาเวทมนตร์
                      </span>
                      <span className="font-mono-num text-xs font-bold">
                        ระดับเวท: {character.magicMasteryRank || 'Novice'}
                      </span>
                    </div>
                    <div className="text-xs">
                      <span className={labelClass}>ความเข้ากันของธาตุ (Elemental Affinity): </span>
                      <strong>{character.elementalAffinity || 'Fire'}</strong>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(character.learnedSpellIds || []).map((spId: string) => {
                        const sp = getSpellById(spId);
                        if (!sp) return null;
                        return (
                          <div
                            key={sp.id}
                            className="p-2 rounded-lg border border-[#7549F8]/25 bg-[#F6F0FF] text-xs"
                          >
                            <div className="flex items-center justify-between font-bold">
                              <span>{sp.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#7549F8] text-white">
                                {sp.affinity} · {sp.masteryRequirement}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#534085] mt-0.5">{sp.effects}</div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Phase 8.7 Skill Library Browser with 8 Category Filters */}
                <section className={`p-3.5 rounded-xl space-y-2.5 ${cardBoxClass}`}>
                  <div className="flex items-center justify-between pb-1 border-b border-current/10 flex-wrap gap-1">
                    <span className="font-extrabold uppercase tracking-wider text-xs">
                      SKILL LIBRARY & EVOLUTION TREE · คลังทักษะและสถานะการปลดล็อก ({filteredCatalog.length})
                    </span>
                  </div>

                  {/* 8 Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {filterTabs.map((ft) => {
                      const active = skillCategoryFilter === ft.id;
                      return (
                        <button
                          key={ft.id}
                          type="button"
                          onClick={() => setSkillCategoryFilter(ft.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 transition-all ${
                            active
                              ? isIsekai
                                ? 'bg-[#7549F8] text-white'
                                : 'bg-[#27E5FF] text-[#08122E]'
                              : isIsekai
                              ? 'bg-[#F3EBFF] text-[#534085] hover:bg-[#E5D5FF]'
                              : 'bg-[#142556] text-[#A5C4FF] hover:bg-[#1D3475]'
                          }`}
                        >
                          {ft.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                    {filteredCatalog.map((skDef) => {
                      const owned = character.skills.find((s) => s.id === skDef.id);
                      const evalStatus =
                        Phase87AwakeningAndSkillEngine.evaluateSkillStatusForPlayer(
                          state,
                          skDef
                        );
                      const isPriority = character.skillTrainingPriorityId === skDef.id;
                      const canFocusTrain =
                        evalStatus.status === 'LEARNED' ||
                        evalStatus.status === 'LEARNING' ||
                        evalStatus.status === 'AVAILABLE';

                      return (
                        <div
                          key={skDef.id}
                          className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                            owned
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : evalStatus.status === 'AVAILABLE'
                              ? 'border-amber-500/35 bg-amber-500/5'
                              : 'border-current/10 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold">{skDef.name}</span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-mono-num font-bold shrink-0 ${
                                statusBadgeStyles[evalStatus.status] || statusBadgeStyles.LOCKED
                              }`}
                            >
                              {owned
                                ? `Lv.${owned.level} (${owned.mastery ?? 15}%)`
                                : statusLabelThai[evalStatus.status] || evalStatus.status}
                            </span>
                          </div>
                          <div className={`text-[11px] ${labelClass}`}>{skDef.description}</div>
                          <div className={`text-[10px] ${labelClass}`}>
                            สถานะ: {evalStatus.reasonThai}
                          </div>
                          {canFocusTrain && onSetSkillPriority && (
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  onSetSkillPriority(isPriority ? null : skDef.id)
                                }
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isPriority
                                    ? 'bg-emerald-500 text-stone-950'
                                    : isIsekai
                                    ? 'bg-[#E9DFFF] text-[#3B237A]'
                                    : 'bg-[#1C3375] text-[#A5C4FF]'
                                }`}
                              >
                                {isPriority ? '★ กำลังฝึกเป็นหลัก' : 'ตั้งเป็นทักษะฝึกหลัก'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </>
            );
          })()}

          {/* ==========================================
              TAB 4: PROGRESSION & RANK ELIGIBILITY
             ========================================== */}
          {activeTab === 'progression' && (
            <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  RANK CERTIFICATION & ELIGIBILITY PROGRESS
                </span>
                <span className="font-mono-num text-xs font-bold">
                  แต้มผลงาน (Merit): {character.rankMerit}
                </span>
              </div>

              {/* Actual Rank vs Qualified Pending Trial */}
              <div
                className={`p-3 rounded-xl border ${
                  rankCheck.eligible
                    ? 'bg-emerald-500/15 border-emerald-500/40'
                    : isIsekai
                    ? 'bg-[#F5EFFF] border-[#7549F8]/20'
                    : 'bg-[#142556] border-[#3578FF]/30'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-xs">
                    แรงก์ที่ได้รับการรับรองปัจจุบัน:{' '}
                    <span className="text-amber-400">
                      {character.rank === 'NONE' ? 'ยังไม่มีแรงก์' : `Rank ${character.rank}`}
                    </span>
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    เป้าหมายถัดไป:{' '}
                    {rankCheck.nextRank ? `Rank ${rankCheck.nextRank}` : 'สูงสุดแล้ว'}
                  </span>
                </div>

                {rankCheck.eligible && rankCheck.nextRank ? (
                  <div className="text-xs font-bold text-emerald-400">
                    ✓ คุณสมบัติเบื้องต้นครบแล้ว รอการสอบรับรอง Rank {rankCheck.nextRank} (สามารถกดสอบได้ที่เมนูทักษะ/แรงก์ หรือรอเหตุการณ์ประเมินแรงก์)
                  </div>
                ) : (
                  <div className={`text-xs space-y-1 ${labelClass}`}>
                    <div>เงื่อนไขที่ยังต้องสะสมเพื่อสอบเลื่อนขั้น:</div>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                      {rankCheck.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rankCheck.requirements && (
                  <div className="mt-2.5 pt-2 border-t border-current/10">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span>
                        ความก้าวหน้า Base Power ({basePower} / {rankCheck.requirements.minPower})
                      </span>
                      <span className="font-mono-num font-bold">
                        {Math.min(
                          100,
                          Math.round(
                            (basePower / Math.max(1, rankCheck.requirements.minPower)) * 100
                          )
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-current/15 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#7549F8] to-[#37D9A0]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (basePower / Math.max(1, rankCheck.requirements.minPower)) * 100
                            )
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Achievements & Turning Points */}
              <div>
                <div className="font-bold text-xs mb-1.5">
                  เกียรติประวัติและจุดเปลี่ยนสำคัญ (
                  {character.achievements.length + character.turningPoints.length}):
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1 text-xs">
                  {[...character.achievements, ...character.turningPoints].map((ach, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg ${
                        isIsekai ? 'bg-[#F8F4FF]' : 'bg-[#122252]'
                      }`}
                    >
                      • {ach}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ==========================================
              TAB 5: EQUIPMENT & LOOT
             ========================================== */}
          {activeTab === 'equipment' && (
            <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Sword className="w-3.5 h-3.5" />
                  EQUIPMENT & INVENTORY ({character.equipment.length})
                </span>
                <span className="font-mono-num text-xs font-bold">
                  โบนัสพลังรบจากอาวุธ: +{equipBonus} / 35
                </span>
              </div>

              <div className={`text-[11px] ${labelClass}`}>
                ยุทธภัณฑ์ช่วยเพิ่มโอกาสชนะในการสำรวจ Gate / Dungeon (จำกัดโบนัสสูงสุด +35
                และไม่สามารถใช้แทน Base Power ในการสอบเลื่อนแรงก์ได้)
              </div>

              {character.equipment.length === 0 ? (
                <div className={`text-xs italic ${labelClass}`}>
                  ยังไม่มีอุปกรณ์หรือยุทธภัณฑ์ในคลัง
                </div>
              ) : (
                <div className="space-y-2">
                  {character.equipment.map((eq) => (
                    <div
                      key={eq.id}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                        eq.equipped
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : isIsekai
                          ? 'bg-white border-[#7549F8]/15'
                          : 'bg-[#122252] border-[#3578FF]/25'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold">
                          {eq.name}{' '}
                          <span className="text-[10px] opacity-80">
                            [{eq.rarity || `Rank ${eq.rank}`} · {eq.slot}]
                          </span>
                        </div>
                        <div className={`text-[11px] ${labelClass}`}>
                          {eq.description || `เพิ่มพลังรบ +${eq.powerBonus}`}
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div className="font-mono-num font-bold text-amber-400">
                          +{eq.powerBonus} PWR
                        </div>
                        <div className="text-[10px] font-bold">
                          {eq.equipped ? 'สวมใส่แล้ว' : 'ในคลัง'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ==========================================
              TAB 6: CAREER & SPECIALIZATION (PHASE 6 MULTI-LEVEL)
             ========================================== */}
          {activeTab === 'career' && (() => {
            const cp = state.careerProgress;
            const curCareerDef = getCareerById(character.careerId);
            const levels = curCareerDef?.careerLevels || [];
            const curLevelStep =
              cp && levels[cp.currentLevelIndex] ? levels[cp.currentLevelIndex] : undefined;
            const nextLevelStep =
              cp && levels[cp.currentLevelIndex + 1] ? levels[cp.currentLevelIndex + 1] : undefined;
            const stageLabel =
              LIFE_STAGE_INFO[state.lifeStage || 'EARLY_CHILDHOOD']?.labelThai ||
              'วัยทารกและปฐมวัย';
            const estSalary = Math.round(
              (curCareerDef?.monthlySalary ?? 0) * (curLevelStep?.salaryMultiplier ?? 1)
            );

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    CAREER, POSITION LEVEL & PERFORMANCE
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    ช่วงวัย: {stageLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[11px] ${labelClass}`}>อาชีพและตำแหน่งปัจจุบัน</div>
                    <div className="font-extrabold text-sm mt-0.5">{character.careerName}</div>
                    {cp && (
                      <div className="text-[11px] font-bold text-amber-400">
                        ระดับ {cp.currentLevelIndex + 1}: {cp.currentLevelTitle}
                      </div>
                    )}
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[11px] ${labelClass}`}>เงินเดือนประจำ / ผลงาน</div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5 text-emerald-400">
                      +{estSalary} 🪙 / เดือน
                    </div>
                    <div className="text-[11px] opacity-85">
                      คะแนนผลงาน: {cp?.performanceScore ?? 55}/100 · ประสบการณ์สะสม:{' '}
                      {cp?.careerExperience ?? 0}
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[11px] ${labelClass}`}>อายุงานสะสม</div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5">
                      {character.careerMonthsServed} เดือน (ในระดับนี้ {cp?.monthsAtCurrentLevel ?? 0} ด.)
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[11px] ${labelClass}`}>สถานะเกษียณ / ที่ปรึกษา</div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {cp?.isRetired
                        ? cp.isAdvisor
                          ? `ที่ปรึกษาอาวุโส (+${cp.pensionPerMonth}/ด.)`
                          : `เกษียณอายุ (+${cp.pensionPerMonth}/ด.)`
                        : 'ปฏิบัติงานปกติ'}
                    </div>
                  </div>
                </div>

                {/* Career Progression Ladder */}
                {levels.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-xs">
                      ลำดับขั้นความก้าวหน้าในสายอาชีพ ({levels.length} ระดับ):
                    </div>
                    <div className="space-y-1">
                      {levels.map((lv, idx) => {
                        const isCurrent = (cp?.currentLevelIndex ?? 0) === idx;
                        const isPassed = (cp?.currentLevelIndex ?? 0) > idx;
                        const stepSalary = Math.round(
                          (curCareerDef?.monthlySalary ?? 0) * lv.salaryMultiplier
                        );
                        return (
                          <div
                            key={lv.level}
                            className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                              isCurrent
                                ? 'border-emerald-500/50 bg-emerald-500/15 font-bold'
                                : isPassed
                                ? 'border-current/20 opacity-80'
                                : 'border-current/10 opacity-60'
                            }`}
                          >
                            <div>
                              <span>
                                Lv.{lv.level} {lv.title}
                              </span>
                              <span className={`ml-2 text-[10px] ${labelClass}`}>
                                (อายุงานระดับเดิม {lv.minMonthsAtPrevLevel} ด. · EXP {lv.minCareerExperience}+ · ผลงาน {lv.minPerformance}+)
                              </span>
                            </div>
                            <span className="font-mono-num text-amber-400">
                              {stepSalary} 🪙/ด.
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {nextLevelStep && curLevelStep && (
                  <div className={`text-[11px] ${labelClass}`}>
                    เป้าหมายเลื่อนขั้นถัดไป: <strong>{nextLevelStep.title}</strong>
                  </div>
                )}

                {/* Phase 11.4 Multidimensional Career Profile & Portfolio Read Model */}
                {(() => {
                  const careerRM = buildCareerProfileReadModel(state);
                  const prof = careerRM.profile;
                  const primaryFam = prof.primaryFamilyId;
                  const masteryVal = primaryFam ? Math.round(prof.masteryByFamily[primaryFam] || 0) : 0;
                  const expMonths = primaryFam ? prof.experienceMonthsByFamily[primaryFam] || 0 : 0;

                  return (
                    <div className="pt-3 border-t border-current/15 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold uppercase tracking-wider text-xs">
                          PHASE 11.4 · MULTIDIMENSIONAL PROFESSIONAL PROFILE
                        </span>
                        <span className="font-mono-num text-[11px] font-bold">
                          ภาระเวลารวม: {prof.totalActivityAllocation}% / 100%
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className={`p-2 rounded-lg ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                          <div className={`text-[10px] ${labelClass}`}>ความชำนาญ (Mastery)</div>
                          <div className="font-mono-num font-bold text-sm">
                            {masteryVal} / 100 ({expMonths} ด.)
                          </div>
                        </div>
                        <div className={`p-2 rounded-lg ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                          <div className={`text-[10px] ${labelClass}`}>ขอบเขตอำนาจหน้าที่</div>
                          <div className="font-bold text-xs">
                            Lv.{prof.authorityLevel} · {prof.authorityScope}
                          </div>
                        </div>
                        <div className={`p-2 rounded-lg ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                          <div className={`text-[10px] ${labelClass}`}>คุณวุฒิ & ความเชี่ยวชาญ</div>
                          <div className="font-mono-num font-bold text-xs">
                            ใบรับรอง {careerRM.activeQualifications.length} · โหนด {careerRM.unlockedSpecializations.length}
                          </div>
                        </div>
                        <div className={`p-2 rounded-lg ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                          <div className={`text-[10px] ${labelClass}`}>พอร์ตโฟลิโอผลงานจริง</div>
                          <div className="font-mono-num font-bold text-xs text-amber-400">
                            {careerRM.portfolioRecords.length} ชิ้น (คะแนน {prof.portfolioScoreTotal})
                          </div>
                        </div>
                      </div>

                      {careerRM.activePrimaryContract && (
                        <div className="p-2.5 rounded-lg border border-current/15 text-[11px] space-y-1">
                          <div className="flex items-center justify-between">
                            <strong>
                              สัญญาจ้างหลัก: {careerRM.activePrimaryContract.positionTitleTh} @{' '}
                              {careerRM.activePrimaryContract.employerNameTh}
                            </strong>
                            <span className="font-mono-num text-emerald-400 font-bold">
                              ฐาน {careerRM.activePrimaryContract.baseMonthlySalary.toLocaleString()} 🪙/ด.
                            </span>
                          </div>
                          <div className={labelClass}>
                            วงจรการทำงาน ({careerRM.currentLoopDescription.loopType}):{' '}
                            <strong>{careerRM.currentLoopDescription.currentStageLabelTh}</strong>
                          </div>
                        </div>
                      )}

                      {careerRM.portfolioRecords.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-bold text-[11px]">ผลงานในพอร์ตโฟลิโอล่าสุด:</div>
                          {careerRM.portfolioRecords.slice(0, 3).map((pr) => (
                            <div
                              key={pr.portfolioId}
                              className="p-1.5 rounded bg-current/5 text-[11px] flex items-center justify-between"
                            >
                              <span>
                                <strong>{pr.titleTh}</strong> ({pr.contributionScope})
                              </span>
                              <span className="font-mono-num text-amber-400">
                                คุณภาพ {pr.qualityScore} · ผลกระทบ {pr.impactScore}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </section>
            );
          })()}

          {/* ==========================================
              TAB 7: FINANCE (PHASE 6 PERSONAL ECONOMY)
             ========================================== */}
          {activeTab === 'finance' && (() => {
            const pf = state.personalFinances;
            const lifestyleCfg = LIFESTYLE_CONFIG[pf?.lifestyle || 'MODEST'];
            const baseMonthlyCost = isIsekai
              ? lifestyleCfg.baseMonthlyCostIsekai
              : lifestyleCfg.baseMonthlyCostHunter;
            const recentTx = (state.transactionLedger || []).slice(0, 8);
            const activeBusinesses = (state.businessRegistry || []).filter(
              (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD'
            );

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5" />
                    PERSONAL FINANCES, NET WORTH & LEDGER
                  </span>
                  <span className="font-mono-num text-xs font-bold text-amber-400">
                    Net Worth: {(pf?.netWorth ?? character.stats.money).toLocaleString()} 🪙
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>เงินสด (Cash)</div>
                    <div className="font-mono-num font-extrabold text-sm">
                      {(pf?.cash ?? character.stats.money).toLocaleString()} 🪙
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>เงินออม (Savings)</div>
                    <div className="font-mono-num font-extrabold text-sm text-sky-400">
                      {(pf?.savings ?? 0).toLocaleString()} 🪙
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>ทรัพย์สิน & ธุรกิจ</div>
                    <div className="font-mono-num font-extrabold text-sm text-emerald-400">
                      {(
                        (pf?.totalAssetValue ?? 0) + (pf?.businessHoldingsValue ?? 0)
                      ).toLocaleString()}{' '}
                      🪙
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>หนี้สินรวม (Debts)</div>
                    <div className="font-mono-num font-extrabold text-sm text-rose-400">
                      {(pf?.totalDebt ?? 0).toLocaleString()} 🪙
                    </div>
                  </div>
                </div>

                <div className={`p-2.5 rounded-xl text-xs ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                  <div className="flex items-center justify-between">
                    <span>
                      ระดับการใช้ชีวิต: <strong>{lifestyleCfg.labelThai}</strong> (ค่าครองชีพพื้นฐาน{' '}
                      {baseMonthlyCost} 🪙/ด.)
                    </span>
                    <span className="font-mono-num">
                      ดัชนีเศรษฐกิจเมือง: {pf?.economicIndex ?? 100}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-[11px]">
                    <span className="text-emerald-400">
                      รายรับเดือนล่าสุด: +{(pf?.monthlyIncome ?? 0).toLocaleString()} 🪙
                    </span>
                    <span className="text-rose-400">
                      รายจ่ายเดือนล่าสุด: -{(pf?.monthlyExpenses ?? 0).toLocaleString()} 🪙
                    </span>
                  </div>
                </div>

                {activeBusinesses.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-bold text-xs">
                      กิจการที่ถือครอง ({activeBusinesses.length} แห่ง):
                    </div>
                    {activeBusinesses.map((biz) => (
                      <div
                        key={biz.id}
                        className="p-2 rounded-lg border border-current/15 text-xs flex items-center justify-between"
                      >
                        <div>
                          <strong>{biz.name}</strong> (พนักงาน {biz.employees} คน · ชื่อเสียง{' '}
                          {biz.reputation})
                        </div>
                        <span className="font-mono-num font-bold text-emerald-400">
                          กำไร {biz.lastOperatingProfit}/ด.
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {recentTx.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-bold text-xs">
                      สมุดบัญชีธุรกรรมล่าสุด (Transaction Ledger):
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                      {recentTx.map((tx) => (
                        <div
                          key={tx.transactionId}
                          className="p-1.5 rounded bg-current/5 text-[11px] flex items-center justify-between"
                        >
                          <span className="truncate mr-2">{tx.description}</span>
                          <span
                            className={`font-mono-num font-bold shrink-0 ${
                              tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} 🪙
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })()}

          {/* ==========================================
              TAB 8: RELATIONSHIPS & HOUSEHOLD (PHASE 6)
             ========================================== */}
          {activeTab === 'relationships' && (() => {
            const hh = state.household;
            const spouse = state.npcs.find((n) => n.role === 'spouse');
            const children = state.npcs.filter((n) => n.role === 'child');
            const maritalStatus = spouse
              ? spouse.alive
                ? 'สมรสแล้ว'
                : 'คู่สมรสล่วงลับ (หม้าย)'
              : 'โสด';

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    FAMILY, HOUSEHOLD & MULTI-DIMENSIONAL BONDS
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    สถานะ: {maritalStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>คู่สมรส / คนรัก</div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {spouse
                        ? `${spouse.name} (${spouse.alive ? spouse.careerName : 'ล่วงลับ'})`
                        : 'ยังไม่มีคู่สมรส'}
                    </div>
                    {spouse && (
                      <div className="text-[11px] opacity-85">
                        ความผูกพันคู่ชีวิต: {spouse.affection}/100 · รายได้คู่สมรส +
                        {state.personalFinances?.monthlySpouseContribution ?? 0}/ด.
                      </div>
                    )}
                  </div>
                  <div className={`p-2.5 rounded-xl ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                    <div className={`text-[10px] ${labelClass}`}>บุตรและทายาท ({children.length} คน)</div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {children.length === 0
                        ? 'ยังไม่มีบุตร'
                        : children.map((c) => c.name).join(', ')}
                    </div>
                    <div className="text-[11px] opacity-85">
                      ความมั่นคงในครัวเรือน: {hh?.familyStability ?? 78}/100
                    </div>
                  </div>
                </div>

                {state.npcs.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-xs">
                      <span>
                        ทะเบียนตัวละครและสายสัมพันธ์ (คลิกเพื่อดูโปรไฟล์ NPC · ทั้งหมด {state.npcs.length} คน):
                      </span>
                      <span className="text-[11px] font-mono-num opacity-80">
                        Tier 1: {state.npcs.filter((n) => n.tier === 1).length} · Tier 2:{' '}
                        {state.npcs.filter((n) => n.tier === 2).length}
                      </span>
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {state.npcs.slice(0, 28).map((npc) => (
                        <button
                          key={npc.id}
                          type="button"
                          onClick={() => setInspectNpcId(npc.id)}
                          className="w-full text-left p-2 rounded-lg border border-current/15 hover:border-current/40 text-xs space-y-0.5 transition-colors"
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span>
                              👤 {npc.name} ({npc.careerName})
                              {!npc.alive ? ' [ล่วงลับ]' : ''}
                            </span>
                            <span className="text-[10px] font-mono-num underline">
                              ดูโปรไฟล์ · {(npc.relationshipTags || []).join(' · ')}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1 text-[11px] font-mono-num">
                            <span>ผูกพัน: {npc.affection}</span>
                            <span>เชื่อใจ: {npc.trust}</span>
                            <span>ฐานะ: {npc.stats.wealth}🪙</span>
                            <span>ถิ่น: {npc.location}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })()}

          {/* ==========================================
              TAB 9: EDUCATION & SOCIAL CLASS (PHASE 6)
             ========================================== */}
          {activeTab === 'education' && (() => {
            const activeEdu = state.activeEducation;
            const eduHistory = state.educationHistory || [];
            const rep = state.reputationBreakdowns;

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    EDUCATION, SOCIAL CLASS & REPUTATION
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    สำเร็จการศึกษา: {eduHistory.length} สถาบัน
                  </span>
                </div>

                {activeEdu ? (
                  <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span>กำลังศึกษา: {activeEdu.institutionName}</span>
                      <span className="font-mono-num">
                        {activeEdu.monthsCompleted} / {activeEdu.durationMonths} เดือน
                      </span>
                    </div>
                    <div className="text-[11px]">
                      ความคืบหน้า: {activeEdu.progressPct}% · ผลการเรียน (GPA Score):{' '}
                      <strong>{activeEdu.gpaScore}/100</strong>
                    </div>
                  </div>
                ) : (
                  <div className={`text-xs ${labelClass}`}>
                    ปัจจุบันไม่ได้กำลังศึกษาในสถาบัน (สามารถสมัครเรียนได้ที่แท็บ "การศึกษา/สังคม")
                  </div>
                )}

                {eduHistory.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-bold text-xs">ประวัติการศึกษา:</div>
                    {eduHistory.map((ed) => (
                      <div
                        key={ed.id}
                        className="p-2 rounded-lg border border-current/15 text-xs flex items-center justify-between"
                      >
                        <div>
                          <strong>{ed.institutionName}</strong>
                        </div>
                        <span className="font-mono-num text-emerald-400 font-bold">
                          คะแนน {ed.finalScore}/100 {ed.honors ? '(เกียรตินิยม)' : ''} · จบเมื่ออายุ {ed.graduatedAgeYears} ปี
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Social Class & 4-Dimensional Reputation */}
                <div className={`p-2.5 rounded-xl text-xs space-y-1.5 ${isIsekai ? 'bg-[#F5EFFF]' : 'bg-[#142556]'}`}>
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      ชนชั้นทางสังคม: {state.socialClass?.labelThai || character.socialClass}
                    </span>
                    <span className="font-mono-num">
                      แต้มสถานะสังคม: {state.socialClass?.score ?? 0}/100
                    </span>
                  </div>
                  {rep && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[11px] font-mono-num">
                      <div>ชื่อเสียงบุคคล: {rep.personal}</div>
                      <div>ชื่อเสียงวิชาชีพ: {rep.professional}</div>
                      <div>ชื่อเสียงองค์กร: {rep.faction}</div>
                      <div>การยอมรับสาธารณะ: {rep.publicRecognition}</div>
                    </div>
                  )}
                </div>
              </section>
            );
          })()}

          {/* ==========================================
              TAB 10: LIFE GOALS (PHASE 6 3-TIER GOALS)
             ========================================== */}
          {activeTab === 'lifegoal' && (() => {
            const goals = state.lifeGoals || [];
            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    LONG-TERM LIFE GOALS (3 TIERS)
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    บรรลุสูงสุด: {goals.filter((g) => g.currentTier === 3).length} / {goals.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {goals.map((gState) => {
                    const isPrimary = gState.status !== 'ABANDONED' && gState.status !== 'FAILED';
                    return (
                      <div
                        key={gState.id}
                        className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                          isPrimary
                            ? 'border-amber-400/60 bg-amber-500/10'
                            : 'border-current/15'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>
                            {gState.title}{' '}
                            {isPrimary && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-stone-950 ml-1">
                                เป้าหมายที่กำลังดำเนินการ
                              </span>
                            )}
                          </span>
                          <span className="font-mono-num text-emerald-400">
                            Tier {gState.currentTier}/3 ({gState.progressPct}%)
                          </span>
                        </div>
                        <div className={`text-[11px] ${labelClass}`}>{gState.description}</div>
                        <div className="h-1.5 w-full rounded-full bg-current/15 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400"
                            style={{ width: `${Math.min(100, gState.progressPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* ==========================================
              TAB 11: PREVIOUS LIFE (PHASE 7.5 ISEKAI PAST LIFE MEMORY)
             ========================================== */}
          {activeTab === 'previous_life' && isIsekai && (() => {
            const prev = state.previousLife;
            if (!prev) {
              return (
                <section className={`p-3.5 rounded-xl space-y-2 ${cardBoxClass}`}>
                  <div className="font-extrabold uppercase tracking-wider text-xs pb-1.5 border-b border-current/10">
                    PREVIOUS LIFE · ความทรงจำจากอดีตชาติ
                  </div>
                  <div className={`text-xs italic ${labelClass}`}>
                    ไม่พบบันทึกความทรงจำจากโลกเดิมในไฟล์บันทึกนี้
                  </div>
                </section>
              );
            }

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#7549F8]" />
                    PREVIOUS LIFE MEMORY · บันทึกความทรงจำจากอดีตชาติ
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#7549F8] text-white font-mono-num text-xs font-bold">
                    เสียชีวิตเมื่ออายุ {prev.ageAtDeathYears} ปี
                  </span>
                </div>

                {/* Core Past Life Identity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#F6F0FF] border border-[#7549F8]/20">
                    <div className={`text-[11px] ${labelClass}`}>ชื่อและช่วงวัยในโลกเดิม</div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {prev.name} (อายุ {prev.ageAtDeathYears} ปี)
                    </div>
                    <div className="text-[11px] text-[#7549F8] font-semibold mt-0.5">
                      {prev.ageBracketLabel}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F6F0FF] border border-[#7549F8]/20">
                    <div className={`text-[11px] ${labelClass}`}>อาชีพก่อนเสียชีวิต</div>
                    <div className="font-extrabold text-sm mt-0.5">{prev.occupation}</div>
                    <div className="text-[11px] font-mono-num text-[#7549F8] mt-0.5">
                      Trait Tag: {prev.occupationTag}
                    </div>
                  </div>

                  <div className="sm:col-span-2 p-2.5 rounded-xl bg-[#F6F0FF] border border-[#7549F8]/20 space-y-1">
                    <div>
                      <span className={labelClass}>ลักษณะการใช้ชีวิต: </span>
                      <strong>{prev.livingSituation}</strong>
                    </div>
                    <div>
                      <span className={labelClass}>ความสัมพันธ์สำคัญ: </span>
                      <span>{prev.importantRelationships}</span>
                    </div>
                    <div>
                      <span className={labelClass}>บุคลิกภาพ: </span>
                      <span>{prev.personality}</span>
                    </div>
                    <div>
                      <span className={labelClass}>ความฝันในโลกเดิม: </span>
                      <strong className="text-[#7549F8]">“{prev.lifeDream}”</strong>
                    </div>
                  </div>
                </div>

                {/* Death Scenario & Final Memory */}
                <div className="p-3 rounded-xl bg-[#EFE5FF]/80 border border-[#7549F8]/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#211447]">
                      {prev.deathTitle}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white text-[#7549F8] border border-[#7549F8]/30 text-[10px] font-bold">
                      {prev.deathCategoryLabelThai} · {prev.emotionalToneLabelThai}
                    </span>
                  </div>
                  <div>
                    <strong className="text-[#534085]">สาเหตุการเสียชีวิต: </strong>
                    <span>{prev.deathCause}</span>
                  </div>
                  <p className="leading-relaxed">{prev.deathCircumstances}</p>
                  <p className="leading-relaxed pt-1 border-t border-[#7549F8]/15">
                    {prev.finalMomentText}
                  </p>
                  <div className="p-2.5 rounded-lg bg-white/85 border border-[#7549F8]/20 italic">
                    <strong>ความทรงจำสุดท้าย: </strong>“{prev.finalMemory}”
                  </div>
                </div>

                {/* Reincarnation Transition & Past-Life Reflections */}
                <div className="p-3 rounded-xl bg-[#F8F4FF] border border-[#7549F8]/25 space-y-2 text-xs">
                  <div className="font-extrabold text-xs uppercase tracking-wider text-[#7549F8]">
                    REINCARNATION & SPIRITUAL AFFINITY · การเกิดใหม่และผลสะท้อนต่อชีวิตปัจจุบัน
                  </div>
                  <p className="leading-relaxed">{prev.betweenWorldsNarrative}</p>
                  <p className="leading-relaxed font-medium">{prev.reincarnationNarrative}</p>

                  <div className="pt-1.5 border-t border-[#7549F8]/15 space-y-1">
                    <div className="font-bold text-[#3B237A]">
                      ความทรงจำที่ส่งผลต่อชีวิตในเอลโดรา:
                    </div>
                    {prev.pastLifeMemoryReflections.map((ref, idx) => (
                      <div key={idx} className="text-[11px] flex items-start gap-1.5">
                        <span className="text-[#7549F8] font-bold">•</span>
                        <span>{ref}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* ==========================================
              TAB 12: POWER & ABILITIES (PHASE 8.5 POWER STATUS SYSTEM)
             ========================================== */}
          {activeTab === 'power_abilities' && (() => {
            AdaptiveLifeEngine.ensurePhase85State(state);
            const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
            const powerHistory = state.lifePathMemory?.powerHistory || [];
            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    POWER & ABILITIES · สถานะพลังและขีดความสามารถ
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-xs ${
                      pvm.statusCode === 'AWAKENED' || pvm.statusCode === 'POWER_AVAILABLE'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35'
                        : pvm.statusCode === 'POWER_SEALED' ||
                          pvm.statusCode === 'POWER_DORMANT' ||
                          pvm.statusCode === 'POWER_LOST'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/35'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/35'
                    }`}
                  >
                    {pvm.statusLabelThai} ({pvm.powerTierLabelThai})
                  </span>
                </div>

                {/* Phase 8.7 Separated Innate Talent vs Awakening Stage & Power Definition */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/20'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className={`text-[11px] ${labelClass}`}>
                      1. พรสวรรค์ติดตัวตั้งแต่กำเนิด (Innate Talent)
                    </div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {character.ageMonths < 144
                        ? pvm.innateTalentName
                        : `${pvm.innateTalentName} (${character.rarity})`}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                      {pvm.innateTalentDesc}
                    </div>
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/20'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className={`text-[11px] ${labelClass}`}>
                      2. สถานะการตื่นพลังและการใช้งาน (Awakening & Usage)
                    </div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {pvm.awakeningStageLabelThai}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                      สถานะพลัง: <strong>{pvm.powerUsageStatusLabelThai}</strong> · การขึ้นทะเบียน:{' '}
                      <strong>{pvm.hunterRegistrationLabelThai}</strong>
                    </div>
                  </div>
                </div>

                {/* Power Status & Source Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-[#F6F0FF] border-[#7549F8]/20'
                        : 'bg-[#122252] border-[#3578FF]/30'
                    }`}
                  >
                    <div className={`text-[11px] ${labelClass}`}>
                      {isIsekai ? '3. สายพลัง / ธาตุประจำตัว' : '3. พลังเหนือธรรมชาติ (Power Definition)'}
                    </div>
                    <div className="font-extrabold text-sm mt-0.5">
                      {pvm.powerNameThai}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                      ประเภท: {pvm.powerTypeOrAffinityLabel}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                      รายละเอียด: {pvm.powerDescriptionThai}
                    </div>
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-[#F6F0FF] border-[#7549F8]/20'
                        : 'bg-[#122252] border-[#3578FF]/30'
                    }`}
                  >
                    <div className={`text-[11px] ${labelClass}`}>
                      {isIsekai ? 'ระดับการรับรองกิลด์นักผจญภัย' : 'แรงก์ฮันเตอร์ที่ได้รับการรับรอง'}
                    </div>
                    <div className="font-extrabold text-sm mt-0.5">{pvm.certifiedRankLabel}</div>
                    <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                      {pvm.masteryOrStabilityLabel}
                    </div>
                    {!isIsekai && pvm.supernaturalPowerValue === 0 && (
                      <div className={`text-[11px] mt-0.5 ${labelClass}`}>
                        พลังเหนือธรรมชาติ: 0 (ประเมินจากสมรรถนะกายภาพ)
                      </div>
                    )}
                  </div>
                </div>

                {/* Numerical Power Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/20'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>
                      {isIsekai ? 'พลังเวท (MANA)' : 'พลังมานา (MANA)'}
                    </div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5">
                      {pvm.manaDisplay}
                    </div>
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/20'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>Base Combat Rating</div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5">
                      {pvm.baseCombatPower}
                    </div>
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/20'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className={`text-[10px] ${labelClass}`}>โบนัสอาวุธ / โทษบาดเจ็บ</div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5">
                      +{pvm.equipmentPowerBonus} / -{pvm.injuryPenaltyPct}%
                    </div>
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-[#E9DFFF] border-[#7549F8]/35'
                        : 'bg-[#172A5E] border-[#27E5FF]/40'
                    }`}
                  >
                    <div className={`text-[10px] font-bold ${labelClass}`}>
                      พลังรบรวมใช้งานจริง
                    </div>
                    <div className="font-mono-num font-extrabold text-sm mt-0.5">
                      {pvm.effectiveCombatPower}
                    </div>
                  </div>
                </div>

                {/* Active Skills & Restrictions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div
                    className={`p-2.5 rounded-xl border space-y-1 ${
                      isIsekai
                        ? 'bg-white/80 border-[#7549F8]/15'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className="font-bold">
                      ทักษะและวิชาที่ใช้งานได้ ({pvm.activeSkills.length}):
                    </div>
                    {pvm.activeSkills.length === 0 ? (
                      <div className={`text-[11px] italic ${labelClass}`}>
                        ยังไม่มีทักษะเฉพาะทางที่ปลดล็อก
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {pvm.activeSkills.map((sk) => {
                          const skDef = getSkillById(sk.id);
                          return (
                            <span
                              key={sk.id}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                isIsekai
                                  ? 'bg-[#F5EFFF] text-[#432889]'
                                  : 'bg-[#172A5E] text-[#A5C4FF]'
                              }`}
                            >
                              {skDef?.name || sk.name || sk.id} Lv.{sk.level}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border space-y-1 ${
                      isIsekai
                        ? 'bg-white/80 border-[#7549F8]/15'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className="font-bold">ข้อจำกัดและผลกระทบต่อพลัง:</div>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-400">
                      {pvm.powerRestrictions.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Phase 9.8: Unique Power Evolution, Custom Skills, Teaching, Manuals & Power Schools */}
                <Phase98PowerEvolutionPanel
                  state={state}
                  {...phase98Callbacks}
                />

                {/* Power History Timeline */}
                <div className="space-y-1.5">
                  <div className="font-bold text-xs">
                    บันทึกการเปลี่ยนแปลงของพลัง (Power History · {powerHistory.length}):
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                    {powerHistory.map((ph) => (
                      <div
                        key={ph.id}
                        className={`p-2 rounded-lg border flex items-start justify-between gap-2 ${
                          isIsekai
                            ? 'bg-[#F8F4FF] border-[#7549F8]/15'
                            : 'bg-[#122252] border-[#3578FF]/25'
                        }`}
                      >
                        <div>
                          <div className="font-bold">{ph.title}</div>
                          <div className={`text-[11px] ${labelClass}`}>{ph.detail}</div>
                        </div>
                        <div className="text-right shrink-0 font-mono-num text-[11px]">
                          <div className="font-bold">อายุ {ph.ageYears} ปี</div>
                          {typeof ph.powerDelta === 'number' && ph.powerDelta !== 0 && (
                            <div className={labelClass}>
                              {ph.powerDelta > 0 ? `+${ph.powerDelta}` : ph.powerDelta} PWR
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* ==========================================
              TAB 13: LIFE PATH & BEHAVIOR MEMORY (PHASE 8.5)
             ========================================== */}
          {activeTab === 'life_path' && (() => {
            AdaptiveLifeEngine.ensurePhase85State(state);
            const mem = state.lifePathMemory!;
            const curFocusDef = MONTHLY_FOCUS_DEFINITIONS.find(
              (f) => f.id === state.currentFocus
            );
            const completedChains = state.storyMemory?.completedChains || [];
            const activeChains = Object.values(state.storyChainProgress || {}).filter(
              (c) => c.status === 'ACTIVE'
            );

            return (
              <section className={`p-3.5 rounded-xl space-y-3 ${cardBoxClass}`}>
                <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                  <span className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    LIFE PATH & ADAPTIVE MEMORY · เส้นทางชีวิตและแนวโน้มพฤติกรรม
                  </span>
                  <span className="font-mono-num text-xs font-bold">
                    Focus ปัจจุบัน: {curFocusDef?.name || state.currentFocus}
                  </span>
                </div>

                {/* Dominant Paths & Lifetime Summary */}
                <div
                  className={`p-3 rounded-xl border space-y-2 text-xs ${
                    isIsekai
                      ? 'bg-[#F5EFFF] border-[#7549F8]/25'
                      : 'bg-[#142556] border-[#27E5FF]/30'
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="font-bold">เส้นทางชีวิตเด่น (Dominant Life Paths):</span>
                    <div className="flex flex-wrap gap-1">
                      {mem.dominantPaths.map((p) => (
                        <span
                          key={p}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isIsekai
                              ? 'bg-[#7549F8] text-white'
                              : 'bg-[#27E5FF] text-[#08122E]'
                          }`}
                        >
                          {LIFE_PATH_LABELS_THAI[p]}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className={`text-[11px] ${labelClass}`}>
                    <strong>สรุปประสบการณ์สะสม: </strong>
                    {mem.lifetimeExperienceSummary.join(' · ')}
                  </div>
                </div>

                {/* Cumulative Monthly Focus Breakdown */}
                <div className="space-y-1.5">
                  <div className="font-bold text-xs">
                    สถิติการทุ่มเทรายเดือนสะสม (Focus Months Breakdown):
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {MONTHLY_FOCUS_DEFINITIONS.map((fDef) => {
                      const months = mem.focusMonths[fDef.id] || 0;
                      const isCurrent = state.currentFocus === fDef.id;
                      return (
                        <div
                          key={fDef.id}
                          className={`p-2 rounded-xl border ${
                            isCurrent
                              ? isIsekai
                                ? 'bg-[#E9DFFF] border-[#7549F8]'
                                : 'bg-[#172A5E] border-[#27E5FF]'
                              : isIsekai
                              ? 'bg-white border-[#7549F8]/15'
                              : 'bg-[#101E4A] border-[#3578FF]/20'
                          }`}
                        >
                          <div className="font-bold truncate">{fDef.name}</div>
                          <div className="font-mono-num text-sm font-extrabold mt-0.5">
                            {months} เดือน
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Behavior Tendencies */}
                <div className="space-y-1.5">
                  <div className="font-bold text-xs">
                    บุคลิกและแนวโน้มการตัดสินใจ (Behavior Tendencies 0–100):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {(Object.keys(mem.behaviorTendencies) as Array<
                      keyof typeof mem.behaviorTendencies
                    >).map((tKey) => {
                      const val = Math.round(mem.behaviorTendencies[tKey]);
                      return (
                        <div
                          key={tKey}
                          className={`p-2 rounded-lg border ${
                            isIsekai
                              ? 'bg-white/90 border-[#7549F8]/15'
                              : 'bg-[#101E4A] border-[#3578FF]/20'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-semibold">
                              {BEHAVIOR_TENDENCY_LABELS_THAI[tKey]}
                            </span>
                            <span className="font-mono-num font-bold">{val}/100</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-current/15 overflow-hidden">
                            <div
                              className={`h-full ${
                                isIsekai ? 'bg-[#7549F8]' : 'bg-[#27E5FF]'
                              }`}
                              style={{ width: `${Math.min(100, val)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active & Completed Story Chains */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div
                    className={`p-2.5 rounded-xl border space-y-1 ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/15'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className="font-bold">
                      สายเนื้อเรื่องต่อเนื่องที่กำลังดำเนินอยู่ ({activeChains.length}):
                    </div>
                    {activeChains.length === 0 ? (
                      <div className={`text-[11px] italic ${labelClass}`}>
                        ยังไม่มีสายเนื้อเรื่องต่อเนื่องที่ค้างอยู่
                      </div>
                    ) : (
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {activeChains.map((ch) => (
                          <div key={ch.chainId} className="text-[11px] flex justify-between">
                            <span className="truncate font-semibold">
                              {ch.chainName || ch.chainId}
                            </span>
                            <span className="font-mono-num shrink-0 ml-2">
                              บทที่ {ch.currentStep}/{ch.totalSteps}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    className={`p-2.5 rounded-xl border space-y-1 ${
                      isIsekai
                        ? 'bg-white border-[#7549F8]/15'
                        : 'bg-[#101E4A] border-[#3578FF]/25'
                    }`}
                  >
                    <div className="font-bold">
                      สายเนื้อเรื่องต่อเนื่องที่บรรลุบทสรุปแล้ว ({completedChains.length}):
                    </div>
                    {completedChains.length === 0 ? (
                      <div className={`text-[11px] italic ${labelClass}`}>
                        ยังไม่มีสายเนื้อเรื่องที่จบสมบูรณ์
                      </div>
                    ) : (
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {completedChains.map((cId) => (
                          <div key={cId} className="text-[11px] text-emerald-400 font-semibold">
                            ✓ {cId}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Phase 8.6: Active Story Journal & World Genesis Metadata (Sections 37 & 42) */}
                <div
                  className={`p-2.5 rounded-xl border space-y-1.5 text-xs ${
                    isIsekai
                      ? 'bg-white border-[#7549F8]/15'
                      : 'bg-[#101E4A] border-[#3578FF]/25'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>
                      สมุดบันทึกเส้นเรื่องที่เปิดอยู่ (Active Story Journal ·{' '}
                      {(state.openStoryThreads || []).length})
                    </span>
                    {state.worldGenesis && (
                      <span className="text-[11px] font-mono-num opacity-80">
                        World Seed #{state.worldGenesis.genesisSeed} · NPCs:{' '}
                        {state.worldGenesis.totalPersistentNpcs}
                      </span>
                    )}
                  </div>
                  {(state.openStoryThreads || []).length === 0 ? (
                    <div className={`text-[11px] italic ${labelClass}`}>
                      ยังไม่มีผลลัพธ์ระยะยาวหรือพันธะสัญญาที่รอเวลาปะทุ
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {(state.openStoryThreads || []).slice(0, 8).map((th) => (
                        <div key={th.id} className="text-[11px] flex items-center justify-between">
                          <span className="truncate font-semibold">
                            • {th.title} ({th.status})
                          </span>
                          <span className="font-mono-num opacity-75 shrink-0 ml-2">
                            {th.category}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })()}
        </div>
      </div>

      <NpcProfileModal
        state={state}
        npc={inspectedNpc}
        onClose={() => setInspectNpcId(null)}
      />
    </div>
  );
};
