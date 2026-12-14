import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Flame,
  GitBranch,
  GraduationCap,
  ScrollText,
  Sparkles,
  Users,
  Wand2
} from 'lucide-react';
import {
  CustomSkillCategory,
  CustomSkillCreationDraft,
  CustomSkillEffectType,
  CustomSkillLimitationId,
  GameState,
  PowerSchoolType,
  TechniqueManualStorageScope
} from '../types/game';
import {
  CUSTOM_SKILL_EFFECT_HANDLERS,
  CUSTOM_SKILL_LIMITATIONS,
  MAX_ACTIVE_CUSTOM_SKILLS
} from '../data/customSkillCatalog';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { Phase98CNpcPowerAndTeachingEngine } from '../engine/Phase98CNpcPowerAndTeachingEngine';
import {
  HUNTER_SCHOOL_TYPES,
  ISEKAI_SCHOOL_TYPES,
  POWER_SCHOOL_TYPE_LABELS_THAI,
  Phase98DLegacyAndSchoolEngine
} from '../engine/Phase98DLegacyAndSchoolEngine';
import { TimeEngine } from '../engine/TimeEngine';

export interface Phase98PowerCallbacks {
  onAttemptPowerBreakthrough?: (evolutionId: string) => void;
  onCreateCustomSkill?: (draft: CustomSkillCreationDraft) => void;
  onSetActiveCustomSkills?: (skillIds: string[]) => void;
  onRefineCustomSkill?: (customSkillId: string) => void;
  onTeachCustomSkillToNpc?: (npcId: string, customSkillId: string) => void;
  onLearnCustomSkillFromNpc?: (npcId: string, customSkillId: string) => void;
  onAuthorTechniqueManual?: (params: {
    customSkillId: string;
    customTitleTh?: string;
    storageScope?: TechniqueManualStorageScope;
    schoolId?: string;
  }) => void;
  onStudyTechniqueManual?: (manualId: string) => void;
  onFoundPowerSchool?: (params: {
    nameTh: string;
    mottoTh?: string;
    schoolType: PowerSchoolType;
    signatureSkillId: string;
  }) => void;
  onAddSkillToSchoolCurriculum?: (schoolId: string, customSkillId: string) => void;
  onEnrollInPowerSchool?: (schoolId: string) => void;
  onRecruitNpcToPowerSchool?: (schoolId: string, npcId: string) => void;
  onClaimInheritedSchoolHeadmastership?: (schoolId: string) => void;
}

interface Phase98PowerEvolutionPanelProps extends Phase98PowerCallbacks {
  state: GameState;
}

type PowerPanelSubTab = 'evolution' | 'custom_skills' | 'teaching' | 'manuals' | 'schools';

const CUSTOM_SKILL_CATEGORY_LABELS_THAI: Record<CustomSkillCategory, string> = {
  COMBAT: 'การต่อสู้',
  DEFENSE: 'ป้องกัน',
  HEALING: 'เยียวยา',
  SENSORY: 'ตรวจจับและประสาทสัมผัส',
  CONTROL: 'ควบคุมสนามพลัง',
  UTILITY_CRAFT: 'ประดิษฐ์และสนับสนุน',
  SCHOLARSHIP: 'วิชาการและกลยุทธ์'
};

export const Phase98PowerEvolutionPanel: React.FC<Phase98PowerEvolutionPanelProps> = ({
  state,
  onAttemptPowerBreakthrough,
  onCreateCustomSkill,
  onSetActiveCustomSkills,
  onRefineCustomSkill,
  onTeachCustomSkillToNpc,
  onLearnCustomSkillFromNpc,
  onAuthorTechniqueManual,
  onStudyTechniqueManual,
  onFoundPowerSchool,
  onAddSkillToSchoolCurriculum,
  onEnrollInPowerSchool,
  onRecruitNpcToPowerSchool,
  onClaimInheritedSchoolHeadmastership
}) => {
  const isIsekai = state.character.world === 'isekai';
  const canAct = Boolean(state.character.alive);

  const [subTab, setSubTab] = useState<PowerPanelSubTab>('evolution');

  // Custom skill creator state
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftCategory, setDraftCategory] = useState<CustomSkillCategory>('COMBAT');
  const [draftEffectType, setDraftEffectType] = useState<CustomSkillEffectType>('BURST_STRIKE');
  const [draftEffectRank, setDraftEffectRank] = useState<number>(2);
  const [draftLimitations, setDraftLimitations] = useState<CustomSkillLimitationId[]>([
    'lim_charge_windup'
  ]);

  // Teaching form state
  const [teachNpcId, setTeachNpcId] = useState('');
  const [teachSkillId, setTeachSkillId] = useState('');

  // Manual authoring form state
  const [manualSkillId, setManualSkillId] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualScope, setManualScope] = useState<TechniqueManualStorageScope>('FAMILY_ARCHIVE');
  const [manualSchoolId, setManualSchoolId] = useState('');

  // School founding & management state
  const worldSchoolTypes = useMemo<PowerSchoolType[]>(
    () => Array.from(isIsekai ? ISEKAI_SCHOOL_TYPES : HUNTER_SCHOOL_TYPES),
    [isIsekai]
  );
  const [schoolName, setSchoolName] = useState('');
  const [schoolMotto, setSchoolMotto] = useState('');
  const [schoolType, setSchoolType] = useState<PowerSchoolType>(worldSchoolTypes[0]!);
  const [schoolSigSkillId, setSchoolSigSkillId] = useState('');
  const [recruitNpcBySchool, setRecruitNpcBySchool] = useState<Record<string, string>>({});
  const [addSkillBySchool, setAddSkillBySchool] = useState<Record<string, string>>({});

  // Live deterministic snapshots from engines
  const separatedProfile = useMemo(
    () => Phase98APowerEvolutionEngine.buildSeparatedPowerProfile(state),
    [state]
  );
  const evolutionBranches = useMemo(
    () => Phase98APowerEvolutionEngine.getAvailablePowerEvolutions(state),
    [state]
  );
  const customOverview = useMemo(
    () => Phase98BCustomSkillEngine.buildCustomSkillOverview(state),
    [state]
  );
  const worldPowerOverview = useMemo(
    () => Phase98CNpcPowerAndTeachingEngine.buildWorldPowerEvolutionOverview(state),
    [state]
  );
  const legacyOverview = useMemo(
    () => Phase98DLegacyAndSchoolEngine.buildLegacyOverview(state),
    [state]
  );

  // Eligible effects for selected category
  const allowedEffectHandlers = useMemo(
    () =>
      Object.values(CUSTOM_SKILL_EFFECT_HANDLERS).filter((h) =>
        h.allowedCategories.includes(draftCategory)
      ),
    [draftCategory]
  );

  const effectiveEffectType: CustomSkillEffectType = useMemo(() => {
    if (allowedEffectHandlers.some((h) => h.effectType === draftEffectType)) {
      return draftEffectType;
    }
    return allowedEffectHandlers[0]?.effectType || 'BURST_STRIKE';
  }, [allowedEffectHandlers, draftEffectType]);

  const currentDraft: CustomSkillCreationDraft = useMemo(
    () => ({
      nameTh: draftName,
      descriptionTh: draftDesc || undefined,
      origin: 'ORIGINAL_CREATION',
      category: draftCategory,
      sourceSkillIds: (state.character.skills || []).slice(0, 2).map((s) => s.id),
      effectSelections: [{ effectType: effectiveEffectType, rank: draftEffectRank }],
      limitationIds: draftLimitations
    }),
    [
      draftName,
      draftDesc,
      draftCategory,
      effectiveEffectType,
      draftEffectRank,
      draftLimitations,
      state.character.skills
    ]
  );

  const draftValidation = useMemo(
    () => Phase98BCustomSkillEngine.validateCustomSkillDraft(state, currentDraft),
    [state, currentDraft]
  );

  const eligibleNpcStudents = useMemo(
    () =>
      (state.npcs || []).filter(
        (n) => n.alive && n.awakened && TimeEngine.getAgeYears(n.ageMonths) >= 15
      ),
    [state.npcs]
  );

  const teachEvaluation = useMemo(() => {
    if (!teachNpcId || !teachSkillId) return null;
    return Phase98CNpcPowerAndTeachingEngine.evaluateTeachCustomSkillToNpc(
      state,
      teachNpcId,
      teachSkillId
    );
  }, [state, teachNpcId, teachSkillId]);

  // Theme tokens matching CharacterStatsModal (Isekai light parchment vs Hunter deep slate)
  const surfaceClass = isIsekai
    ? 'bg-white border border-[#7549F8]/20 text-[#211447]'
    : 'bg-[#0C1636]/90 border border-[#3578FF]/30 text-[#F0F7FF]';
  const subtleSurfaceClass = isIsekai
    ? 'bg-[#F8F3FF] border border-[#7549F8]/15'
    : 'bg-[#101E4A]/80 border border-[#3578FF]/25';
  const mutedTextClass = isIsekai ? 'text-[#5A478A]' : 'text-[#9AB8F5]';
  const dividerClass = isIsekai ? 'border-[#7549F8]/15' : 'border-[#3578FF]/20';
  const inputClass = isIsekai
    ? 'w-full min-h-[40px] px-3 py-2 rounded-lg bg-white border border-[#7549F8]/30 text-[#211447] text-xs focus:outline-none focus:ring-2 focus:ring-[#7549F8]'
    : 'w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#09122B] border border-[#3578FF]/40 text-[#F0F7FF] text-xs focus:outline-none focus:ring-2 focus:ring-[#27E5FF]';
  const primaryBtnClass = isIsekai
    ? 'min-h-[44px] px-4 py-2 rounded-lg bg-[#7549F8] hover:bg-[#6134E8] disabled:opacity-45 text-white font-semibold text-xs transition-colors whitespace-nowrap shrink-0'
    : 'min-h-[44px] px-4 py-2 rounded-lg bg-[#1F9BFF] hover:bg-[#1086E8] disabled:opacity-45 text-[#06112B] font-semibold text-xs transition-colors whitespace-nowrap shrink-0';
  const secondaryBtnClass = isIsekai
    ? 'min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#F1E9FF] hover:bg-[#E4D5FF] disabled:opacity-45 text-[#3B1E8C] font-semibold text-xs transition-colors whitespace-nowrap shrink-0'
    : 'min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#172B60] hover:bg-[#20387A] disabled:opacity-45 text-[#D8E7FF] font-semibold text-xs transition-colors whitespace-nowrap shrink-0';

  const navItems: Array<{ id: PowerPanelSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'evolution', label: 'วิวัฒนาการ', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'custom_skills', label: 'วิชาเฉพาะตัว', icon: <Wand2 className="w-3.5 h-3.5" /> },
    { id: 'teaching', label: 'ถ่ายทอดวิชา', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'manuals', label: 'ตำรา & สายวิชา', icon: <ScrollText className="w-3.5 h-3.5" /> },
    { id: 'schools', label: 'สำนักวิชา', icon: <Building2 className="w-3.5 h-3.5" /> }
  ];

  const handleToggleActiveCustomSkill = (skillId: string) => {
    if (!onSetActiveCustomSkills) return;
    const current = customOverview.activeCustomSkillIds;
    if (current.includes(skillId)) {
      onSetActiveCustomSkills(current.filter((id) => id !== skillId));
    } else if (current.length < MAX_ACTIVE_CUSTOM_SKILLS) {
      onSetActiveCustomSkills([...current, skillId]);
    }
  };

  const handleToggleDraftLimitation = (limId: CustomSkillLimitationId) => {
    setDraftLimitations((prev) =>
      prev.includes(limId) ? prev.filter((id) => id !== limId) : [...prev, limId]
    );
  };

  return (
    <section className={`p-4 rounded-xl space-y-4 ${surfaceClass}`}>
      {/* Header & Clean Unboxed Power Summary */}
      <div className={`pb-3 border-b ${dividerClass} space-y-2`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            ระบบพัฒนาพลังเฉพาะตัว วิชาคิดค้น และสำนักวิชา
          </h3>
          <div className={`text-xs tabular-nums ${mutedTextClass}`}>
            <span>ความชำนาญพลัง {Math.round(separatedProfile.powerMastery.score)}/100</span>
            <span aria-hidden="true"> · </span>
            <span>{separatedProfile.powerMastery.tier.labelThai}</span>
            <span aria-hidden="true"> · </span>
            <span>แรงก์รับรอง {separatedProfile.certifiedRank.rank}</span>
          </div>
        </div>

        {/* Separated Architecture Strip (Zero-pill clean tabular readouts) */}
        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs`}>
          <div>
            <div className={`text-[11px] ${mutedTextClass}`}>ศักยภาพแฝง</div>
            <div className="font-semibold tabular-nums mt-0.5">
              {separatedProfile.innatePotential.score} / 100
            </div>
          </div>
          <div>
            <div className={`text-[11px] ${mutedTextClass}`}>การควบคุมพลัง</div>
            <div className="font-semibold tabular-nums mt-0.5">
              {Math.round(separatedProfile.powerMastery.powerControl)} / 100
            </div>
          </div>
          <div>
            <div className={`text-[11px] ${mutedTextClass}`}>ความเข้ากันได้</div>
            <div className="font-semibold tabular-nums mt-0.5">
              {Math.round(separatedProfile.powerAffinity.compatibilityScore)}%
            </div>
          </div>
          <div>
            <div className={`text-[11px] ${mutedTextClass}`}>คะแนนวิจัยวิชา</div>
            <div className="font-semibold tabular-nums mt-0.5">
              {customOverview.researchInsightPoints} แต้ม
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Interactive Sub-Tab Control */}
      <div
        className={`flex items-center gap-1 p-1 rounded-lg overflow-x-auto ${
          isIsekai ? 'bg-[#F3ECFF]' : 'bg-[#081028]'
        }`}
        role="tablist"
      >
        {navItems.map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(item.id)}
              className={`min-h-[44px] px-3 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? isIsekai
                    ? 'bg-white text-[#4A20C8] shadow-sm'
                    : 'bg-[#19306A] text-[#5CEBFF] shadow-sm'
                  : `${mutedTextClass} hover:opacity-90`
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================
          SUB-TAB 1: POWER EVOLUTIONS & BREAKTHROUGHS (PHASE 9.8A)
         ================================================================ */}
      {subTab === 'evolution' && (
        <div className="space-y-3">
          <div className={`text-xs ${mutedTextClass}`}>
            <span>พลังต้นกำเนิด: {separatedProfile.awakenedPower.nameThai || 'ยังไม่ตื่นรู้'}</span>
            <span aria-hidden="true"> · </span>
            <span>ระดับความหายาก: {separatedProfile.powerRarity.rarity}</span>
            <span aria-hidden="true"> · </span>
            <span>สายที่ปลดล็อกแล้ว: {separatedProfile.unlockedEvolutionIds.length} สาย</span>
          </div>

          {evolutionBranches.length === 0 ? (
            <div className={`p-4 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
              ยังไม่พบสายวิวัฒนาการสำหรับสถานะพลังปัจจุบัน (ต้องตื่นรู้พลังหรือได้รับพรศักดิ์สิทธิ์ก่อนจึงจะพัฒนาสายวิวัฒนาการได้)
            </div>
          ) : (
            <div className="space-y-2.5">
              {evolutionBranches.map(({ definition, eligibility }) => (
                <div
                  key={definition.id}
                  className={`p-3.5 rounded-xl space-y-2 ${subtleSurfaceClass}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-bold text-sm">{definition.nameTh}</div>
                      <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                        <span>ขั้นที่ {definition.tier}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {eligibility.alreadyUnlocked
                            ? 'ปลดล็อกแล้ว'
                            : eligibility.blockedByExclusiveBranch
                            ? 'ถูกปิดทางโดยสายคู่ขนาน'
                            : eligibility.eligible
                            ? `พร้อมทะลวง (โอกาสสำเร็จ ~${eligibility.estimatedSuccessChancePct}%)`
                            : 'ยังไม่ครบเงื่อนไข'}
                        </span>
                        {!eligibility.alreadyUnlocked && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>ค่าวิจัย {definition.evolutionCost.currencyCost.toLocaleString()}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {!eligibility.alreadyUnlocked && (
                      <button
                        type="button"
                        disabled={!canAct || !eligibility.eligible || !onAttemptPowerBreakthrough}
                        onClick={() => onAttemptPowerBreakthrough?.(definition.id)}
                        className={primaryBtnClass}
                      >
                        ทะลวงสายพลัง
                      </button>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed opacity-90">{definition.descriptionTh}</p>

                  {definition.limitations.length > 0 && (
                    <div className={`text-[11px] ${mutedTextClass}`}>
                      ข้อจำกัด: {definition.limitations.join(' · ')}
                    </div>
                  )}

                  {!eligibility.alreadyUnlocked && eligibility.missingReasonsThai.length > 0 && (
                    <div className="text-[11px] text-amber-500">
                      เงื่อนไขที่ยังขาด: {eligibility.missingReasonsThai.join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          SUB-TAB 2: CUSTOM SKILLS, ACTIVE SLOTS & SKILL FUSION (PHASE 9.8B)
         ================================================================ */}
      {subTab === 'custom_skills' && (
        <div className="space-y-5">
          {/* Active Slots & Owned Techniques */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-bold text-xs">
                วิชาเฉพาะตัวที่ครอบครอง ({customOverview.ownedCustomSkills.length})
              </h4>
              <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                <span>
                  ติดตั้งใช้งาน {customOverview.activeCustomSkillIds.length}/{customOverview.maxActiveSlots} ช่อง
                </span>
                <span aria-hidden="true"> · </span>
                <span>โบนัสรบ +{customOverview.activeEffectsSummary.combatBonus}</span>
                <span aria-hidden="true"> · </span>
                <span>ป้องกัน +{customOverview.activeEffectsSummary.defenseBonus}</span>
              </div>
            </div>

            {customOverview.ownedCustomSkills.length === 0 ? (
              <div className={`p-3.5 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                ยังไม่มีวิชาเฉพาะตัว สามารถผสมผสานสกิลที่มีอยู่ หรือคิดค้นวิชาใหม่ด้านล่างได้
              </div>
            ) : (
              <div className="space-y-2">
                {customOverview.ownedCustomSkills.map((sk) => {
                  const isActive = customOverview.activeCustomSkillIds.includes(sk.id);
                  return (
                    <div key={sk.id} className={`p-3 rounded-xl space-y-2 ${subtleSurfaceClass}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{sk.nameTh}</div>
                          <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                            <span>{CUSTOM_SKILL_CATEGORY_LABELS_THAI[sk.category]}</span>
                            <span aria-hidden="true"> · </span>
                            <span>ขัดเกลา Lv.{sk.refinementLevel}/3</span>
                            <span aria-hidden="true"> · </span>
                            <span>มานา {sk.manaCost}</span>
                            <span aria-hidden="true"> · </span>
                            <span>ผู้คิดค้น: {sk.creatorName}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              !canAct ||
                              (!isActive &&
                                customOverview.activeCustomSkillIds.length >=
                                  MAX_ACTIVE_CUSTOM_SKILLS)
                            }
                            onClick={() => handleToggleActiveCustomSkill(sk.id)}
                            className={secondaryBtnClass}
                          >
                            {isActive ? 'ถอดออก' : 'ติดตั้งใช้งาน'}
                          </button>
                          {sk.refinementLevel < 3 && (
                            <button
                              type="button"
                              disabled={!canAct || !onRefineCustomSkill}
                              onClick={() => onRefineCustomSkill?.(sk.id)}
                              className={secondaryBtnClass}
                            >
                              ขัดเกลาวิชา
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs opacity-90">{sk.descriptionTh}</p>
                      {sk.limitationsTh.length > 0 && (
                        <div className={`text-[11px] ${mutedTextClass}`}>
                          ข้อจำกัด: {sk.limitationsTh.join(' · ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Curated Skill Fusion Recipes */}
          <div className={`pt-4 border-t ${dividerClass} space-y-2.5`}>
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              การผสมผสานสกิล ({customOverview.availableFusions.length} สูตรในโลกนี้)
            </h4>
            <div className="space-y-2">
              {customOverview.availableFusions.slice(0, 6).map((item) => (
                <div
                  key={item.recipe.id}
                  className={`p-3 rounded-xl space-y-1.5 ${subtleSurfaceClass}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs">{item.recipe.defaultNameTh}</div>
                      <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                        <span>ต้องการชำนาญพลัง {item.recipe.requiredPowerMastery}+</span>
                        <span aria-hidden="true"> · </span>
                        <span>ค่าวิจัย {item.recipe.creationCurrencyCost.toLocaleString()}</span>
                        {item.alreadyCreatedByCharacter && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>คิดค้นแล้ว</span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={
                        !canAct ||
                        !item.eligible ||
                        item.alreadyCreatedByCharacter ||
                        !onCreateCustomSkill
                      }
                      onClick={() =>
                        onCreateCustomSkill?.({
                          nameTh: item.recipe.defaultNameTh,
                          descriptionTh: item.recipe.descriptionTh,
                          origin: 'SKILL_FUSION',
                          category: item.recipe.category,
                          sourceSkillIds: item.recipe.requiredSkillIds,
                          effectSelections: item.recipe.synergyEffects,
                          limitationIds: item.recipe.mandatoryLimitations,
                          fusionRecipeId: item.recipe.id
                        })
                      }
                      className={primaryBtnClass}
                    >
                      ผสมผสานวิชา
                    </button>
                  </div>
                  <p className="text-[11px] opacity-90">{item.recipe.synergyBonusNoteTh}</p>
                  {!item.eligible && !item.alreadyCreatedByCharacter && item.missingReasonsThai.length > 0 && (
                    <div className="text-[11px] text-amber-500">
                      เงื่อนไขที่ยังขาด: {item.missingReasonsThai.join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Original Custom Skill Creator */}
          <div className={`pt-4 border-t ${dividerClass} space-y-3`}>
            <h4 className="font-bold text-xs">คิดค้นวิชาเฉพาะตัวใหม่</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                  ตั้งชื่อวิชา (ภาษาไทย/อังกฤษที่สะอาด)
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="เช่น ดาบคลื่นดาราผ่ามิติ"
                  maxLength={40}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>หมวดหมู่วิชา</label>
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value as CustomSkillCategory)}
                  className={inputClass}
                >
                  {(Object.keys(CUSTOM_SKILL_CATEGORY_LABELS_THAI) as CustomSkillCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {CUSTOM_SKILL_CATEGORY_LABELS_THAI[cat]}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>แกนผลลัพธ์หลัก</label>
                <select
                  value={effectiveEffectType}
                  onChange={(e) => setDraftEffectType(e.target.value as CustomSkillEffectType)}
                  className={inputClass}
                >
                  {allowedEffectHandlers.map((h) => (
                    <option key={h.effectType} value={h.effectType}>
                      {h.nameTh} (ใช้ {h.budgetCostPerRank} แต้ม/ขั้น)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                  ระดับอานุภาพ (Rank {draftEffectRank}/4)
                </label>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={draftEffectRank}
                  onChange={(e) => setDraftEffectRank(Number(e.target.value))}
                  className="w-full h-10 accent-violet-500"
                />
              </div>
            </div>

            <div>
              <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                คำอธิบายวิชา (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                placeholder="อธิบายแนวคิดและรูปแบบการปลดปล่อยวิชา"
                maxLength={120}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <div className={`text-[11px] ${mutedTextClass}`}>
                ข้อจำกัดแลกเปลี่ยนสมดุล (ช่วยเพิ่มงบแต้มสมดุลและทำให้วิชาระดับสูงเสถียรขึ้น)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {Object.values(CUSTOM_SKILL_LIMITATIONS).map((lim) => {
                  const checked = draftLimitations.includes(lim.id);
                  return (
                    <label
                      key={lim.id}
                      className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer text-[11px] ${subtleSurfaceClass}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleDraftLimitation(lim.id)}
                        className="mt-0.5"
                      />
                      <span>
                        <strong className="block">{lim.nameTh} (+{lim.budgetRebatePoints} แต้ม)</strong>
                        <span className={mutedTextClass}>{lim.descriptionTh}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Live Budget & Validation Feedback */}
            <div className={`p-3 rounded-lg space-y-1 text-xs ${subtleSurfaceClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span>
                  งบสมดุลที่ใช้: <strong>{draftValidation.balanceBudget.spentPoints}</strong> /{' '}
                  {draftValidation.balanceBudget.totalAvailablePoints} แต้ม
                </span>
                <span>
                  โอกาสสำเร็จ ~<strong>{draftValidation.estimatedSuccessChancePct}%</strong> · ค่าวิจัย{' '}
                  {draftValidation.currencyCost.toLocaleString()}
                </span>
              </div>
              {draftValidation.errorsThai.length > 0 && (
                <div className="text-[11px] text-amber-500">
                  {draftValidation.errorsThai.join(' · ')}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!canAct || !draftValidation.valid || !onCreateCustomSkill}
              onClick={() => {
                onCreateCustomSkill?.(currentDraft);
                setDraftName('');
                setDraftDesc('');
              }}
              className={primaryBtnClass}
            >
              คิดค้นวิชาใหม่
            </button>
          </div>
        </div>
      )}

      {/* ================================================================
          SUB-TAB 3: BIDIRECTIONAL TEACHING & NPC MASTERS (PHASE 9.8C)
         ================================================================ */}
      {subTab === 'teaching' && (
        <div className="space-y-5">
          {/* Teach Player's Custom Skill to Living Awakened NPC */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              ถ่ายทอดวิชาเฉพาะตัวให้ NPC ที่มีชีวิต
            </h4>

            {customOverview.ownedCustomSkills.length === 0 ? (
              <div className={`p-3 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                คุณยังไม่มีวิชาเฉพาะตัวสำหรับถ่ายทอดให้ผู้อื่น
              </div>
            ) : (
              <div className={`p-3.5 rounded-xl space-y-2.5 ${subtleSurfaceClass}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                      เลือกวิชาที่จะถ่ายทอด
                    </label>
                    <select
                      value={teachSkillId}
                      onChange={(e) => setTeachSkillId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">-- เลือกวิชาเฉพาะตัว --</option>
                      {customOverview.ownedCustomSkills.map((sk) => (
                        <option key={sk.id} value={sk.id}>
                          {sk.nameTh}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                      เลือกผู้รับการถ่ายทอด (NPC ตื่นพลัง อายุ 15+)
                    </label>
                    <select
                      value={teachNpcId}
                      onChange={(e) => setTeachNpcId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">-- เลือก NPC --</option>
                      {eligibleNpcStudents.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} ({n.role} · เชื่อใจ {Math.round(n.trust)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {teachEvaluation && (
                  <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                    {teachEvaluation.eligible ? (
                      <span>
                        พร้อมถ่ายทอด · โอกาสสำเร็จ ~{teachEvaluation.estimatedSuccessChancePct}% · ความเข้ากันได้ {teachEvaluation.compatibilityScore}%
                      </span>
                    ) : (
                      <span className="text-amber-500">
                        ยังไม่พร้อม: {teachEvaluation.missingReasonsThai.join(' · ')}
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={
                    !canAct ||
                    !teachNpcId ||
                    !teachSkillId ||
                    !teachEvaluation?.eligible ||
                    !onTeachCustomSkillToNpc
                  }
                  onClick={() => onTeachCustomSkillToNpc?.(teachNpcId, teachSkillId)}
                  className={primaryBtnClass}
                >
                  ถ่ายทอดวิชาให้ศิษย์
                </button>
              </div>
            )}
          </div>

          {/* Notable Evolved NPCs & Request to Learn From Them */}
          <div className={`pt-4 border-t ${dividerClass} space-y-2.5`}>
            <h4 className="font-bold text-xs">
              ยอดฝีมือในโลกที่วิวัฒนาการพลังและคิดค้นวิชาเอง ({worldPowerOverview.notableEvolvedNpcs.length})
            </h4>

            {worldPowerOverview.notableEvolvedNpcs.length === 0 ? (
              <div className={`p-3 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                ยังไม่มี NPC ที่วิวัฒนาการสายพลังหรือคิดค้นวิชาเฉพาะตัวในขณะนี้ เมื่อเวลาผ่านไปยอดฝีมือในโลกจะค่อยๆ ถือกำเนิดขึ้นเอง
              </div>
            ) : (
              <div className="space-y-2">
                {worldPowerOverview.notableEvolvedNpcs.slice(0, 8).map((npc) => (
                  <div
                    key={npc.npcId}
                    className={`p-3 rounded-xl space-y-2 ${subtleSurfaceClass}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="font-bold text-xs">{npc.npcName}</div>
                      <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                        <span>อายุ {npc.ageYears} ปี</span>
                        <span aria-hidden="true"> · </span>
                        <span>ชำนาญพลัง {Math.round(npc.powerMastery)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>วิวัฒนาการ {npc.unlockedEvolutionIds.length} สาย</span>
                        <span aria-hidden="true"> · </span>
                        <span>เชื่อใจ {Math.round(npc.trust)}</span>
                      </div>
                    </div>

                    {npc.customSkills.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {npc.customSkills.map((sk) => {
                          const learnEval =
                            Phase98CNpcPowerAndTeachingEngine.evaluateLearnCustomSkillFromNpc(
                              state,
                              npc.npcId,
                              sk.id
                            );
                          return (
                            <div
                              key={sk.id}
                              className={`flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t ${dividerClass}`}
                            >
                              <div className="text-[11px]">
                                <span className="font-semibold">{sk.nameTh}</span>
                                <span className={`block ${mutedTextClass}`}>
                                  {learnEval.alreadyKnown
                                    ? 'คุณสำเร็จวิชานี้แล้ว'
                                    : learnEval.eligible
                                    ? `โอกาสเรียนสำเร็จ ~${learnEval.estimatedSuccessChancePct}% · ค่าตอบแทน ${learnEval.currencyFee.toLocaleString()}`
                                    : learnEval.missingReasonsThai.join(' · ')}
                                </span>
                              </div>
                              {!learnEval.alreadyKnown && (
                                <button
                                  type="button"
                                  disabled={!canAct || !learnEval.eligible || !onLearnCustomSkillFromNpc}
                                  onClick={() => onLearnCustomSkillFromNpc?.(npc.npcId, sk.id)}
                                  className={secondaryBtnClass}
                                >
                                  ขอเรียนวิชา
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Teaching History */}
          {worldPowerOverview.recentTeachingHistory.length > 0 && (
            <div className={`pt-4 border-t ${dividerClass} space-y-1.5`}>
              <h4 className="font-bold text-xs">บันทึกการถ่ายทอดวิชาล่าสุด</h4>
              <div className="space-y-1">
                {worldPowerOverview.recentTeachingHistory.slice(0, 6).map((rec) => (
                  <div
                    key={rec.id}
                    className={`text-[11px] py-1.5 border-b ${dividerClass} last:border-b-0`}
                  >
                    <span>{rec.summaryThai}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          SUB-TAB 4: TECHNIQUE MANUALS & LINEAGE AUDIT (PHASE 9.8D)
         ================================================================ */}
      {subTab === 'manuals' && (
        <div className="space-y-5">
          {/* Author a Technique Manual */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              จารึกตำราวิชาเฉพาะตัวเพื่อส่งต่อข้ามรุ่น
            </h4>
            {customOverview.ownedCustomSkills.length === 0 ? (
              <div className={`p-3 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                ต้องครอบครองวิชาเฉพาะตัวอย่างน้อย 1 วิชาก่อนจึงจะจารึกตำราได้
              </div>
            ) : (
              <div className={`p-3.5 rounded-xl space-y-2.5 ${subtleSurfaceClass}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                      เลือกวิชาที่ต้องการบันทึก
                    </label>
                    <select
                      value={manualSkillId}
                      onChange={(e) => setManualSkillId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">-- เลือกวิชาเฉพาะตัว --</option>
                      {customOverview.ownedCustomSkills.map((sk) => (
                        <option key={sk.id} value={sk.id}>
                          {sk.nameTh}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                      คลังจัดเก็บตำรา
                    </label>
                    <select
                      value={manualScope}
                      onChange={(e) =>
                        setManualScope(e.target.value as TechniqueManualStorageScope)
                      }
                      className={inputClass}
                    >
                      <option value="FAMILY_ARCHIVE">คลังประจำตระกูล (สืบทอดให้ลูกหลาน)</option>
                      <option value="SCHOOL_LIBRARY">หอสมุดสำนักวิชา</option>
                      <option value="WORLD_PUBLIC">เผยแพร่สู่สาธารณะในโลก</option>
                    </select>
                  </div>
                </div>

                {manualScope === 'SCHOOL_LIBRARY' && (
                  <div>
                    <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                      เลือกสำนักสำหรับเก็บรักษาตำรา
                    </label>
                    <select
                      value={manualSchoolId}
                      onChange={(e) => setManualSchoolId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">-- เลือกสำนักวิชา --</option>
                      {[
                        ...legacyOverview.playerHeadmasterSchools,
                        ...legacyOverview.playerEnrolledSchools
                      ].map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nameTh}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                    ชื่อตำรา (เว้นว่างเพื่อใช้ชื่อมาตรฐาน)
                  </label>
                  <input
                    type="text"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="เช่น มหาคัมภีร์ประจำตระกูลฉบับแรก"
                    maxLength={48}
                    className={inputClass}
                  />
                </div>

                <button
                  type="button"
                  disabled={
                    !canAct ||
                    !manualSkillId ||
                    (manualScope === 'SCHOOL_LIBRARY' && !manualSchoolId) ||
                    !onAuthorTechniqueManual
                  }
                  onClick={() => {
                    onAuthorTechniqueManual?.({
                      customSkillId: manualSkillId,
                      customTitleTh: manualTitle.trim() || undefined,
                      storageScope: manualScope,
                      schoolId: manualScope === 'SCHOOL_LIBRARY' ? manualSchoolId : undefined
                    });
                    setManualTitle('');
                  }}
                  className={primaryBtnClass}
                >
                  จารึกตำราวิชา
                </button>
              </div>
            )}
          </div>

          {/* Accessible Manuals to Study */}
          <div className={`pt-4 border-t ${dividerClass} space-y-2.5`}>
            <h4 className="font-bold text-xs">
              ตำราวิชาที่เข้าถึงและศึกษาได้ ({legacyOverview.accessibleManuals.length})
            </h4>
            {legacyOverview.accessibleManuals.length === 0 ? (
              <div className={`p-3 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                ยังไม่มีตำราวิชาเฉพาะตัวในคลังตระกูลหรือสำนักที่สังกัด
              </div>
            ) : (
              <div className="space-y-2">
                {legacyOverview.accessibleManuals.map((man) => {
                  const progress = legacyOverview.studyProgressByManualId[man.id] || 0;
                  const alreadyOwned = customOverview.ownedCustomSkills.some(
                    (sk) => sk.id === man.customSkillId
                  );
                  return (
                    <div key={man.id} className={`p-3 rounded-xl space-y-2 ${subtleSurfaceClass}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs">{man.titleTh}</div>
                          <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                            <span>วิชา: {man.customSkillNameTh}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{man.qualityLabelTh}</span>
                            <span aria-hidden="true"> · </span>
                            <span>
                              ผู้เขียน: {man.authorName} (รุ่นที่ {man.authorGenerationNumber})
                            </span>
                          </div>
                        </div>

                        {alreadyOwned ? (
                          <span className={`text-[11px] font-semibold ${mutedTextClass}`}>
                            สำเร็จวิชานี้แล้ว
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAct || !onStudyTechniqueManual}
                            onClick={() => onStudyTechniqueManual?.(man.id)}
                            className={primaryBtnClass}
                          >
                            ศึกษาตำรา ({progress}%)
                          </button>
                        )}
                      </div>

                      {!alreadyOwned && (
                        <div className="w-full h-1.5 rounded-full bg-black/20 overflow-hidden">
                          <div
                            className={isIsekai ? 'h-full bg-[#7549F8]' : 'h-full bg-[#27E5FF]'}
                            style={{ width: `${Math.min(100, progress)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Multi-Generation Technique Lineage Audit */}
          {legacyOverview.techniqueLineages.length > 0 && (
            <div className={`pt-4 border-t ${dividerClass} space-y-2`}>
              <h4 className="font-bold text-xs">
                สถานะการสืบทอดวิชาในประวัติศาสตร์โลก ({legacyOverview.techniqueLineages.length})
              </h4>
              <div className="space-y-1.5">
                {legacyOverview.techniqueLineages.slice(0, 10).map((rep) => (
                  <div
                    key={rep.customSkillId}
                    className={`flex flex-wrap items-baseline justify-between gap-2 py-1.5 border-b ${dividerClass} last:border-b-0 text-xs`}
                  >
                    <div>
                      <span className="font-semibold">{rep.customSkillNameTh}</span>
                      <span className={`ml-2 text-[11px] ${mutedTextClass}`}>
                        โดย {rep.creatorName} (รุ่นที่ {rep.createdGenerationNumber})
                      </span>
                    </div>
                    <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                      <span>{rep.statusLabelTh}</span>
                      <span aria-hidden="true"> · </span>
                      <span>ผู้สืบทอด {rep.livingPractitionersCount}</span>
                      <span aria-hidden="true"> · </span>
                      <span>ตำรา {rep.manualCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          SUB-TAB 5: MAGIC / COMBAT SCHOOLS & TRADITIONS (PHASE 9.8D)
         ================================================================ */}
      {subTab === 'schools' && (
        <div className="space-y-5">
          {/* Found a New Power School */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              ก่อตั้งสำนักวิชา / ศาสตร์เวทของตนเอง (อายุ 22+ · ชำนาญพลัง 55+ · ทุน 1,500)
            </h4>

            <div className={`p-3.5 rounded-xl space-y-2.5 ${subtleSurfaceClass}`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>ชื่อสำนักวิชา</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder={isIsekai ? 'เช่น สำนักดาราเวทเอลโดรา' : 'เช่น สำนักยุทธ์อีเธอร์แนวหน้า'}
                    maxLength={40}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>ประเภทสำนัก</label>
                  <select
                    value={schoolType}
                    onChange={(e) => setSchoolType(e.target.value as PowerSchoolType)}
                    className={inputClass}
                  >
                    {worldSchoolTypes.map((st) => (
                      <option key={st} value={st}>
                        {POWER_SCHOOL_TYPE_LABELS_THAI[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                    วิชาเอกประจำสำนัก (ต้องครอบครองอยู่จริง)
                  </label>
                  <select
                    value={schoolSigSkillId}
                    onChange={(e) => setSchoolSigSkillId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">-- เลือกวิชาเอก --</option>
                    {customOverview.ownedCustomSkills.map((sk) => (
                      <option key={sk.id} value={sk.id}>
                        {sk.nameTh}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedTextClass}`}>
                    ปณิธานสำนัก (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={schoolMotto}
                    onChange={(e) => setSchoolMotto(e.target.value)}
                    placeholder="คำขวัญหรือแนวทางของสำนัก"
                    maxLength={80}
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={
                  !canAct ||
                  schoolName.trim().length < 2 ||
                  !schoolSigSkillId ||
                  !onFoundPowerSchool
                }
                onClick={() => {
                  onFoundPowerSchool?.({
                    nameTh: schoolName.trim(),
                    mottoTh: schoolMotto.trim() || undefined,
                    schoolType,
                    signatureSkillId: schoolSigSkillId
                  });
                  setSchoolName('');
                  setSchoolMotto('');
                }}
                className={primaryBtnClass}
              >
                ก่อตั้งสำนักวิชา
              </button>
            </div>
          </div>

          {/* All World & Dynasty Schools */}
          <div className={`pt-4 border-t ${dividerClass} space-y-2.5`}>
            <h4 className="font-bold text-xs">
              ทำเนียบสำนักวิชาในโลกนี้ ({legacyOverview.worldSchools.length})
            </h4>

            {legacyOverview.worldSchools.length === 0 ? (
              <div className={`p-3 rounded-xl text-xs ${subtleSurfaceClass} ${mutedTextClass}`}>
                ยังไม่มีสำนักวิชาเฉพาะทางถือกำเนิดในโลกนี้ คุณหรือปรมาจารย์ NPC สามารถเป็นผู้บุกเบิกคนแรกได้
              </div>
            ) : (
              <div className="space-y-2.5">
                {legacyOverview.worldSchools.map((sch) => {
                  const isHeadmaster = legacyOverview.playerHeadmasterSchools.some(
                    (s) => s.id === sch.id
                  );
                  const isEnrolled = legacyOverview.playerEnrolledSchools.some(
                    (s) => s.id === sch.id
                  );
                  const canClaimInheritance = legacyOverview.inheritableHeadmasterSchools.some(
                    (s) => s.id === sch.id
                  );
                  const recruitId = recruitNpcBySchool[sch.id] || '';
                  const addSkId = addSkillBySchool[sch.id] || '';

                  return (
                    <div key={sch.id} className={`p-3.5 rounded-xl space-y-2.5 ${subtleSurfaceClass}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{sch.nameTh}</div>
                          <div className={`text-[11px] tabular-nums ${mutedTextClass}`}>
                            <span>{sch.schoolTypeLabelTh}</span>
                            <span aria-hidden="true"> · </span>
                            <span>สถานะ: {sch.status}</span>
                            <span aria-hidden="true"> · </span>
                            <span>เจ้าสำนัก: {sch.headmasterName}</span>
                            <span aria-hidden="true"> · </span>
                            <span>ชื่อเสียง {sch.reputation}</span>
                            <span aria-hidden="true"> · </span>
                            <span>ศิษย์ {sch.discipleIds.length}</span>
                            <span aria-hidden="true"> · </span>
                            <span>สืบทอด {sch.generationsSurvived} รุ่น</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {canClaimInheritance && (
                            <button
                              type="button"
                              disabled={!canAct || !onClaimInheritedSchoolHeadmastership}
                              onClick={() => onClaimInheritedSchoolHeadmastership?.(sch.id)}
                              className={primaryBtnClass}
                            >
                              รับตำแหน่งเจ้าสำนัก
                            </button>
                          )}
                          {!isHeadmaster &&
                            !isEnrolled &&
                            sch.status !== 'DORMANT' &&
                            sch.status !== 'DISSOLVED' && (
                              <button
                                type="button"
                                disabled={!canAct || !onEnrollInPowerSchool}
                                onClick={() => onEnrollInPowerSchool?.(sch.id)}
                                className={secondaryBtnClass}
                              >
                                สมัครเข้าสำนัก
                              </button>
                            )}
                        </div>
                      </div>

                      <p className="text-xs italic opacity-85">"{sch.mottoTh}"</p>

                      {/* Headmaster Controls: Expand Curriculum & Recruit NPC */}
                      {isHeadmaster && sch.status !== 'DISSOLVED' && (
                        <div className={`pt-2.5 border-t ${dividerClass} grid grid-cols-1 sm:grid-cols-2 gap-2`}>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={addSkId}
                              onChange={(e) =>
                                setAddSkillBySchool((prev) => ({
                                  ...prev,
                                  [sch.id]: e.target.value
                                }))
                              }
                              className={inputClass}
                            >
                              <option value="">+ เพิ่มวิชาในหลักสูตร</option>
                              {customOverview.ownedCustomSkills
                                .filter((sk) => !sch.curriculumSkillIds.includes(sk.id))
                                .map((sk) => (
                                  <option key={sk.id} value={sk.id}>
                                    {sk.nameTh}
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              disabled={!canAct || !addSkId || !onAddSkillToSchoolCurriculum}
                              onClick={() => {
                                onAddSkillToSchoolCurriculum?.(sch.id, addSkId);
                                setAddSkillBySchool((prev) => ({ ...prev, [sch.id]: '' }));
                              }}
                              className={secondaryBtnClass}
                            >
                              บรรจุ
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={recruitId}
                              onChange={(e) =>
                                setRecruitNpcBySchool((prev) => ({
                                  ...prev,
                                  [sch.id]: e.target.value
                                }))
                              }
                              className={inputClass}
                            >
                              <option value="">+ รับศิษย์ NPC เข้าสำนัก</option>
                              {eligibleNpcStudents
                                .filter((n) => !sch.discipleIds.includes(n.id))
                                .map((n) => (
                                  <option key={n.id} value={n.id}>
                                    {n.name} (เชื่อใจ {Math.round(n.trust)})
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              disabled={!canAct || !recruitId || !onRecruitNpcToPowerSchool}
                              onClick={() => {
                                onRecruitNpcToPowerSchool?.(sch.id, recruitId);
                                setRecruitNpcBySchool((prev) => ({ ...prev, [sch.id]: '' }));
                              }}
                              className={secondaryBtnClass}
                            >
                              รับศิษย์
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
