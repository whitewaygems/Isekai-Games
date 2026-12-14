import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import {
  CustomSkillBlueprintDraft2,
  EngineCommandType,
  TypedEffectType2,
} from '../engine2/types';
import {
  FUSION_PATTERNS_60,
  POWER_RESEARCH_TEMPLATES_60,
  SKILL_COMPONENTS_100,
  TYPED_EFFECT_HANDLERS_17,
} from '../engine2/packs/PowerContentPack';
import {
  buildPowerExplorerReadModel,
  PowerDeveloperTools2,
} from '../engine2/power/PowerReadModelsAndTools';
import { UltimatePowerEngine2 } from '../engine2/power/UltimatePowerEngine2';

interface PowerAndArcanaPanelProps {
  state: GameState;
  onDispatchPowerCommand?: (
    commandType: EngineCommandType,
    payload: Record<string, unknown>
  ) => { success: boolean; message: string } | void;
}

type PowerSubTab = 'overview' | 'evolution' | 'builder' | 'research' | 'inspector';

const PRACTICE_DOMAINS: Array<{
  id: 'output' | 'control' | 'efficiency' | 'versatility' | 'professional';
  labelTh: string;
}> = [
  { id: 'control', labelTh: 'ควบคุม' },
  { id: 'output', labelTh: 'กำลังขับ' },
  { id: 'efficiency', labelTh: 'ประหยัดพลังงาน' },
  { id: 'versatility', labelTh: 'ประยุกต์' },
  { id: 'professional', labelTh: 'งานวิชาชีพ' },
];

const ATTRIBUTE_LABELS_TH: Array<{ key: keyof NonNullable<ReturnType<typeof buildPowerExplorerReadModel>['derivedAttributes']>; label: string }> = [
  { key: 'output', label: 'กำลังขับ (Output)' },
  { key: 'control', label: 'การควบคุม (Control)' },
  { key: 'efficiency', label: 'ประสิทธิภาพ (Efficiency)' },
  { key: 'capacity', label: 'ความจุ (Capacity)' },
  { key: 'range', label: 'ระยะปฏิบัติการ (Range)' },
  { key: 'duration', label: 'ความต่อเนื่อง (Duration)' },
  { key: 'stability', label: 'เสถียรภาพ (Stability)' },
  { key: 'versatility', label: 'ความยืดหยุ่น (Versatility)' },
  { key: 'mastery', label: 'ความชำนาญรวม (Mastery)' },
];

export const PowerAndArcanaPanel: React.FC<PowerAndArcanaPanelProps> = ({
  state,
  onDispatchPowerCommand,
}) => {
  const [subTab, setSubTab] = useState<PowerSubTab>('overview');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Structured Custom Skill Builder state (local form state only — never mutates GameState!)
  const isIsekai = state.character.world === 'isekai';
  const [skillName, setSkillName] = useState('เทคนิคควบคุมพลังงานเฉพาะทาง');
  const [skillObjective, setSkillObjective] = useState('เพิ่มความเสถียรและประหยัดทรัพยากรในการใช้งานจริง');
  const [selectedSource, setSelectedSource] = useState(
    isIsekai ? 'cmp_src_arcane_mana' : 'cmp_src_sensory_focus'
  );
  const [selectedDelivery, setSelectedDelivery] = useState('cmp_del_focused_channel');
  const [selectedTarget, setSelectedTarget] = useState('cmp_tgt_self');
  const [selectedEffectComp, setSelectedEffectComp] = useState('cmp_eff_attribute_tune');
  const [selectedLimitation, setSelectedLimitation] = useState('cmp_lim_windup_prep');
  const [reqMagnitude, setReqMagnitude] = useState(18);
  const [reqDuration, setReqDuration] = useState(2);

  // Skill Fusion selector state
  const [fusionSkillA, setFusionSkillA] = useState('');
  const [fusionSkillB, setFusionSkillB] = useState('');
  const [fusionPatternId, setFusionPatternId] = useState('');
  const [fusionCustomName, setFusionCustomName] = useState('');

  // Strictly read-only read models
  const rm = useMemo(() => buildPowerExplorerReadModel(state, state.engine2), [state]);
  const diagnostics = useMemo(
    () => (subTab === 'inspector' ? PowerDeveloperTools2.buildDiagnosticsReport(state, state.engine2) : null),
    [state, subTab]
  );

  const worldCompsBySlot = useMemo(() => {
    const allowed = SKILL_COMPONENTS_100.filter(
      (c) =>
        (c.worldScope === 'common' || c.worldScope === rm.worldType) &&
        (!c.requiresPostFirstGate || rm.isFirstGateOpened)
    );
    return {
      SOURCE: allowed.filter((c) => c.slot === 'SOURCE'),
      DELIVERY: allowed.filter((c) => c.slot === 'DELIVERY'),
      TARGET: allowed.filter((c) => c.slot === 'TARGET'),
      EFFECT: allowed.filter((c) => c.slot === 'EFFECT'),
      LIMITATION: allowed.filter((c) => c.slot === 'LIMITATION'),
    };
  }, [rm.worldType, rm.isFirstGateOpened]);

  const selectedEffectDef = useMemo(
    () => SKILL_COMPONENTS_100.find((c) => c.componentId === selectedEffectComp),
    [selectedEffectComp]
  );
  const resolvedEffectType: TypedEffectType2 = selectedEffectDef?.effectHandlerId || 'MODIFY_ATTRIBUTE';
  const resolvedHandler = TYPED_EFFECT_HANDLERS_17[resolvedEffectType];

  const liveBlueprintCheck = useMemo(() => {
    const compIds = [selectedSource, selectedDelivery, selectedTarget, selectedEffectComp, selectedLimitation];
    return UltimatePowerEngine2.validateSkillComponentCompatibility({
      componentIds: compIds,
      effectHandlerId: resolvedEffectType,
      requestedMagnitude: reqMagnitude,
      requestedRange: 20,
      requestedDuration: reqDuration,
      targetType: resolvedHandler.validTargetTypes[0],
      worldType: rm.worldType,
      firstGateOpened: rm.isFirstGateOpened,
    });
  }, [
    selectedSource,
    selectedDelivery,
    selectedTarget,
    selectedEffectComp,
    selectedLimitation,
    resolvedEffectType,
    resolvedHandler,
    reqMagnitude,
    reqDuration,
    rm.worldType,
    rm.isFirstGateOpened,
  ]);

  const researchTemplatesForWorld = useMemo(
    () =>
      POWER_RESEARCH_TEMPLATES_60.filter(
        (t) =>
          (t.worldScope === 'common' || t.worldScope === rm.worldType) &&
          (!t.requiresPostFirstGate || rm.isFirstGateOpened)
      ).slice(0, 12),
    [rm.worldType, rm.isFirstGateOpened]
  );

  const fusionPatternsForWorld = useMemo(
    () =>
      FUSION_PATTERNS_60.filter(
        (f) =>
          (f.worldScope === 'common' || f.worldScope === rm.worldType) &&
          (!f.requiresPostFirstGate || rm.isFirstGateOpened)
      ).slice(0, 16),
    [rm.worldType, rm.isFirstGateOpened]
  );

  const runCommand = (commandType: EngineCommandType, payload: Record<string, unknown>) => {
    if (!onDispatchPowerCommand) {
      setFeedback({ ok: false, text: 'ระบบคำสั่งยังไม่พร้อมใช้งาน' });
      return;
    }
    const res = onDispatchPowerCommand(commandType, payload);
    if (res) {
      setFeedback({ ok: res.success, text: res.message });
    }
  };

  const accentText = isIsekai ? 'text-amber-300' : 'text-sky-300';
  const accentBtn = isIsekai
    ? 'bg-amber-500/90 hover:bg-amber-400 text-stone-950'
    : 'bg-sky-400/90 hover:bg-sky-300 text-slate-950';
  const surfaceBox = isIsekai
    ? 'bg-stone-900/75 border-amber-500/20 text-stone-100'
    : 'bg-slate-900/80 border-sky-400/20 text-slate-100';
  const subCard = 'bg-black/30 border border-white/10 rounded-lg p-3.5';

  const tabs: Array<{ id: PowerSubTab; label: string }> = [
    { id: 'overview', label: 'ภาพรวมพลัง' },
    { id: 'evolution', label: 'วิวัฒนาการ' },
    { id: 'builder', label: 'สร้าง/ผสานวิชา' },
    { id: 'research', label: 'วิจัยและอาชีพ' },
    { id: 'inspector', label: 'ตรวจสอบระบบ' },
  ];

  const handleSubmitCustomSkill = () => {
    const draft: CustomSkillBlueprintDraft2 = {
      objectiveTh: skillObjective.trim() || 'พัฒนาทักษะใหม่ตามหลักการ',
      nameTh: skillName.trim() || 'ทักษะเฉพาะตัว',
      descriptionTh: skillObjective.trim() || 'ทักษะที่ออกแบบจากองค์ประกอบมาตรฐาน',
      sourcePowerId: rm.powerDefinition?.id,
      sourceSkillIds: rm.learnedSkills.slice(0, 2).map((s) => ('skillId' in s.skill ? s.skill.skillId : s.skill.customSkillId)),
      componentIds: [selectedSource, selectedDelivery, selectedTarget, selectedEffectComp, selectedLimitation],
      effectHandlerId: resolvedEffectType,
      requestedMagnitude: reqMagnitude,
      requestedRange: 20,
      requestedDuration: reqDuration,
      targetType: resolvedHandler.validTargetTypes[0],
      limitationComponentIds: [selectedLimitation],
    };
    runCommand('CreateCustomSkillBlueprint', { customSkillDraft: draft });
  };

  return (
    <section className={`rounded-xl border p-4 sm:p-5 mb-5 ${surfaceBox}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
        <div>
          <h2 className={`text-lg sm:text-xl font-bold tracking-tight ${accentText}`}>
            พลังและศาสตร์วิชา (Power &amp; Evolution)
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            {rm.powerStatusLabelTh}
            {rm.powerDefinition ? ` · ${rm.originalRarityLabelTh}` : ''}
            {rm.hunterCertificationSummary.isHunterWorld
              ? ` · แรงก์รับรอง ${rm.hunterCertificationSummary.certifiedRank}`
              : ''}
          </p>
        </div>
        {rm.resourceSummary && (
          <div className="text-xs text-stone-300 tabular-nums">
            {rm.resourceSummary.labelTh}: <strong className={accentText}>{rm.resourceSummary.current}</strong> / {rm.resourceSummary.max} (+{rm.resourceSummary.recoveryPerMonth}/เดือน)
          </div>
        )}
      </div>

      {/* Sub-navigation tabs (mobile-first min-h-[44px]) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-3 border-b border-white/10">
        {tabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors border ${
                active
                  ? `${accentBtn} border-transparent`
                  : 'bg-black/25 border-white/10 text-stone-300 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-3 px-3.5 py-2.5 rounded-lg border text-xs ${
            feedback.ok
              ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/30 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {subTab === 'overview' && (
        <div className="mt-4 space-y-4">
          {!rm.isAge12MilestoneReached ? (
            <div className={subCard}>
              <div className="text-sm font-bold text-stone-100">วัยเด็ก: รากฐานชีวิตและการเรียนรู้</div>
              <p className="text-xs text-stone-400 mt-1">
                อายุปัจจุบัน {Math.floor(rm.ageMonths / 12)} ปี {rm.ageMonths % 12} เดือน — พลังเหนือธรรมชาติ พิธีรับพร และการตื่นรู้จะเริ่มต้นได้เมื่ออายุครบ 12 ปีบริบูรณ์ (144 เดือน) เท่านั้น
              </p>
            </div>
          ) : (
            <>
              {/* Power Identity Summary */}
              <div className={subCard}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-stone-100">
                      {rm.powerDefinition ? rm.powerDefinition.nameTh : rm.powerStatusLabelTh}
                    </div>
                    <p className="text-xs text-stone-400 mt-1">
                      {rm.powerDefinition
                        ? rm.powerDefinition.descriptionTh
                        : 'คุณสามารถพัฒนาทักษะทั่วไป ศาสตร์วิชาการ งานช่าง การวิจัย และสร้างทักษะเฉพาะตัวได้อย่างเต็มรูปแบบ'}
                    </p>
                    <div className="text-xs text-stone-300 mt-2">
                      เอกลักษณ์ปัจจุบัน: <span className={accentText}>{rm.individualIdentitySummaryTh}</span>
                    </div>
                    {rm.powerInstance && (
                      <div className="text-xs text-stone-400 mt-1 tabular-nums">
                        ความหายากดั้งเดิม: {rm.originalRarityLabelTh} · ระดับประเมินปัจจุบัน: {rm.currentClassificationLabelTh} · ความชำนาญรวม: {rm.powerInstance.masteryOverall}/100
                      </div>
                    )}
                  </div>

                  {/* Hunter Certification & Milestone Actions */}
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {!rm.powerInstance && (rm.worldType === 'isekai' || rm.isFirstGateOpened) && rm.powerStatus === 'PENDING_DISCOVERY' && (
                      <button
                        type="button"
                        onClick={() => runCommand('ResolvePowerMilestone', {})}
                        className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${accentBtn}`}
                      >
                        เข้ารับการประเมินพลังอายุ 12+
                      </button>
                    )}
                    {rm.hunterCertificationSummary.isHunterWorld && rm.isFirstGateOpened && (
                      <button
                        type="button"
                        onClick={() => runCommand('AssessHunterRankCertification', {})}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap bg-white/10 hover:bg-white/20 text-stone-100 border border-white/15"
                      >
                        ประเมินรับรองแรงก์ ({rm.hunterCertificationSummary.certifiedRank})
                      </button>
                    )}
                  </div>
                </div>

                {/* Limitations */}
                {rm.limitationsTh.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <div className="text-xs font-semibold text-stone-300 mb-1">ข้อจำกัดและเงื่อนไขการใช้งานจริง</div>
                    <ul className="space-y-1 text-xs text-stone-400 list-disc list-inside">
                      {rm.limitationsTh.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* 9D Derived Attributes + Practice Actions */}
              {rm.derivedAttributes && rm.powerInstance && (
                <div className={subCard}>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="text-sm font-bold text-stone-100">
                      มิติคุณสมบัติพลัง 9 ด้าน (คำนวณแบบเรียลไทม์ ไม่ทับค่าพื้นฐาน)
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {ATTRIBUTE_LABELS_TH.map(({ key, label }) => {
                      const val = rm.derivedAttributes![key];
                      return (
                        <div key={key} className="bg-black/25 rounded-md p-2.5 border border-white/5">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-stone-300">{label}</span>
                            <span className={`font-bold tabular-nums ${accentText}`}>{val}</span>
                          </div>
                          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${isIsekai ? 'bg-amber-400' : 'bg-sky-400'}`}
                              style={{ width: `${Math.min(100, val)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Focused Monthly Practice Controls */}
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <div className="text-xs text-stone-400 mb-2">
                      ฝึกฝนเฉพาะด้านประจำเดือน (จำกัด 1 ครั้งต่อเดือน มีผลลดหลั่นตามระดับความชำนาญ)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {PRACTICE_DOMAINS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => runCommand('PracticePowerFocus', { domain: d.id })}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-stone-100 border border-white/10 whitespace-nowrap"
                        >
                          ฝึก{d.labelTh}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Learned Phase 11.5 Functional Skills */}
              <div className={subCard}>
                <div className="text-sm font-bold text-stone-100 mb-2">
                  ทักษะที่เรียนรู้แล้วในระบบพลัง ({rm.learnedSkills.length})
                </div>
                {rm.learnedSkills.length === 0 ? (
                  <p className="text-xs text-stone-400">ยังไม่มีทักษะที่ขึ้นทะเบียน สามารถฝึกฝน วิจัย หรือสร้างทักษะเฉพาะตัวได้</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {rm.learnedSkills.slice(0, 12).map((item) => {
                      const skId = 'skillId' in item.skill ? item.skill.skillId : item.skill.customSkillId;
                      const mag = 'effectMagnitude' in item.skill ? item.skill.effectMagnitude : item.skill.validatedParameters.magnitude;
                      const cost = 'resourceCost' in item.skill ? item.skill.resourceCost : item.skill.validatedParameters.resourceCost;
                      return (
                        <div key={skId} className="bg-black/25 border border-white/10 rounded-lg p-3 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-stone-100">{item.skill.nameTh}</span>
                              <span className="text-[11px] text-stone-400 tabular-nums shrink-0">
                                ชำนาญ {item.mastery}/100
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-400 mt-1">
                              {item.isCustom ? 'ทักษะเฉพาะตัว' : 'ทักษะมาตรฐาน'} · ขนาดผล {mag} · ต้นทุน {cost} · กฎ {item.skill.stackingPolicy}
                            </p>
                            {!item.isUsableNow && item.unavailableReasonsTh.length > 0 && (
                              <p className="text-[11px] text-rose-300 mt-1">{item.unavailableReasonsTh.join(' · ')}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={!item.isUsableNow}
                              onClick={() => runCommand('ExecuteTypedSkillEffect', { skillId: skId, missionContext: 'COMBAT' })}
                              className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                                item.isUsableNow
                                  ? 'bg-white/10 hover:bg-white/20 text-stone-100'
                                  : 'bg-black/20 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              ทดสอบใช้งาน
                            </button>
                            {item.mastery >= 40 && (
                              <button
                                type="button"
                                onClick={() => runCommand('TransferPowerKnowledge2', { mode: 'AUTHOR_MANUAL', skillId: skId })}
                                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/15 text-stone-300 whitespace-nowrap"
                              >
                                บันทึกตำรา
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: EVOLUTION & BREAKTHROUGHS */}
      {subTab === 'evolution' && (
        <div className="mt-4 space-y-4">
          {!rm.powerInstance ? (
            <div className={subCard}>
              <p className="text-xs text-stone-400">
                แผนผังวิวัฒนาการจะปรากฏเมื่อมีพลังหลัก (พรศักดิ์สิทธิ์หรือพลังตื่นรู้) — ผู้ไร้พร/ไม่ตื่นรู้สามารถพัฒนาผ่านการสร้างวิชาและการวิจัยได้เต็มรูปแบบ
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-stone-300">
                  เส้นทางที่ค้นพบแล้ว {rm.discoveredEvolutions.length} โหนด
                  {rm.undiscoveredEvolutionHintCount > 0
                    ? ` · ยังมีเส้นทางที่ยังไม่ถูกค้นพบอีก ${rm.undiscoveredEvolutionHintCount} ขั้น (จะปรากฏเมื่อฝึกฝนและวิจัยถึงเกณฑ์)`
                    : ''}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => runCommand('AttemptPowerBreakthrough', {})}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${accentBtn}`}
                  >
                    ทดสอบทะลวงขีดจำกัด
                  </button>
                  {rm.hunterCertificationSummary.isHunterWorld && !rm.powerInstance.secondAwakeningUnlocked && (
                    <button
                      type="button"
                      onClick={() => runCommand('EvaluateSecondAwakening', {})}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap bg-white/10 hover:bg-white/20 text-stone-100 border border-white/15"
                    >
                      ประเมินการตื่นรู้ครั้งที่สอง
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rm.discoveredEvolutions.map(({ node, isUnlocked, canUnlockNow, missingRequirementsTh }) => (
                  <div key={node.nodeId} className={subCard}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-stone-400 tabular-nums">
                          ขั้นที่ {node.tier} · รูปแบบ {node.pathKind}
                        </div>
                        <div className="text-sm font-bold text-stone-100 mt-0.5">{node.nameTh}</div>
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${isUnlocked ? 'text-emerald-300' : accentText}`}>
                        {isUnlocked ? 'ปลดล็อกแล้ว' : canUnlockNow ? 'พร้อมปลดล็อก' : 'ยังไม่ครบเงื่อนไข'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-2">{node.descriptionTh}</p>
                    <div className="text-[11px] text-stone-300 mt-2">
                      ข้อแลกเปลี่ยน: {node.tradeOffLimitationsTh.join(' · ')}
                    </div>
                    {!isUnlocked && missingRequirementsTh.length > 0 && (
                      <div className="text-[11px] text-amber-300/90 mt-2">
                        เงื่อนไขที่ยังขาด: {missingRequirementsTh.join(' · ')}
                      </div>
                    )}
                    {!isUnlocked && (
                      <button
                        type="button"
                        disabled={!canUnlockNow}
                        onClick={() => runCommand('UnlockPowerEvolution', { nodeId: node.nodeId })}
                        className={`mt-3 min-h-[44px] w-full px-3 py-2 rounded-lg text-xs font-bold ${
                          canUnlockNow
                            ? accentBtn
                            : 'bg-black/25 text-stone-500 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        ปลดล็อกวิวัฒนาการ (งบ {node.requirements.resourceCostMoney})
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: STRUCTURED CUSTOM SKILL BUILDER & FUSION */}
      {subTab === 'builder' && (
        <div className="mt-4 space-y-4">
          <div className={subCard}>
            <div className="text-sm font-bold text-stone-100">
              ออกแบบทักษะเฉพาะตัวแบบโครงสร้าง (ชื่อทักษะไม่เพิ่มความแรง ผลลัพธ์คำนวณจากองค์ประกอบจริง)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                ชื่อทักษะ (ความสวยงามเท่านั้น)
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-stone-100 text-xs"
                />
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                วัตถุประสงค์การใช้งาน
                <input
                  type="text"
                  value={skillObjective}
                  onChange={(e) => setSkillObjective(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-stone-100 text-xs"
                />
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                1. แหล่งพลัง (SOURCE)
                <select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
                >
                  {worldCompsBySlot.SOURCE.map((c) => (
                    <option key={c.componentId} value={c.componentId}>{c.nameTh}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                2. วิธีส่งผล (DELIVERY)
                <select
                  value={selectedDelivery}
                  onChange={(e) => setSelectedDelivery(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
                >
                  {worldCompsBySlot.DELIVERY.map((c) => (
                    <option key={c.componentId} value={c.componentId}>{c.nameTh}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                3. เป้าหมาย (TARGET)
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
                >
                  {worldCompsBySlot.TARGET.map((c) => (
                    <option key={c.componentId} value={c.componentId}>{c.nameTh}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                4. ผลลัพธ์เชิงระบบ (EFFECT)
                <select
                  value={selectedEffectComp}
                  onChange={(e) => setSelectedEffectComp(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
                >
                  {worldCompsBySlot.EFFECT.map((c) => (
                    <option key={c.componentId} value={c.componentId}>{c.nameTh}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-stone-300 flex flex-col gap-1">
                5. ข้อจำกัดบังคับ (LIMITATION)
                <select
                  value={selectedLimitation}
                  onChange={(e) => setSelectedLimitation(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
                >
                  {worldCompsBySlot.LIMITATION.map((c) => (
                    <option key={c.componentId} value={c.componentId}>{c.nameTh}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-stone-300 flex flex-col gap-1">
                  ระดับผลลัพธ์ ({reqMagnitude})
                  <input
                    type="range"
                    min={resolvedHandler.minMagnitude}
                    max={resolvedHandler.maxMagnitude}
                    value={reqMagnitude}
                    onChange={(e) => setReqMagnitude(Number(e.target.value))}
                    className="min-h-[44px]"
                  />
                </label>
                <label className="text-xs text-stone-300 flex flex-col gap-1">
                  ระยะเวลา ({reqDuration} รอบ)
                  <input
                    type="range"
                    min={1}
                    max={resolvedHandler.maxDurationTurns}
                    value={reqDuration}
                    onChange={(e) => setReqDuration(Number(e.target.value))}
                    className="min-h-[44px]"
                  />
                </label>
              </div>
            </div>

            {/* Live Bounded Parameter Preview */}
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-stone-300 tabular-nums">
                ผลตรวจโครงสร้าง: {liveBlueprintCheck.valid ? 'ผ่านเกณฑ์' : `ติดข้อขัดแย้ง (${liveBlueprintCheck.errors.join(', ')})`}
                {' · '}ขนาดผลจริง {liveBlueprintCheck.validatedParameters.magnitude}
                {' · '}ต้นทุน {liveBlueprintCheck.validatedParameters.resourceCost}
                {' · '}เสถียรภาพ {liveBlueprintCheck.validatedParameters.reliabilityPct}%
              </div>
              <button
                type="button"
                disabled={!liveBlueprintCheck.valid}
                onClick={handleSubmitCustomSkill}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                  liveBlueprintCheck.valid
                    ? accentBtn
                    : 'bg-black/25 text-stone-500 cursor-not-allowed'
                }`}
              >
                เปิดโครงการวิจัยทักษะนี้
              </button>
            </div>
          </div>

          {/* Skill Fusion Section */}
          <div className={subCard}>
            <div className="text-sm font-bold text-stone-100">
              ผสานสองทักษะที่เรียนรู้แล้ว (รักษาทักษะเดิมครบ และห้ามผสานซ้ำแบบ Recursive)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
              <select
                value={fusionSkillA}
                onChange={(e) => setFusionSkillA(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
              >
                <option value="">เลือกทักษะที่ 1</option>
                {rm.learnedSkills.map((s) => {
                  const id = 'skillId' in s.skill ? s.skill.skillId : s.skill.customSkillId;
                  return <option key={id} value={id}>{s.skill.nameTh} (ชำนาญ {s.mastery})</option>;
                })}
              </select>
              <select
                value={fusionSkillB}
                onChange={(e) => setFusionSkillB(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
              >
                <option value="">เลือกทักษะที่ 2</option>
                {rm.learnedSkills.map((s) => {
                  const id = 'skillId' in s.skill ? s.skill.skillId : s.skill.customSkillId;
                  return <option key={id} value={id}>{s.skill.nameTh} (ชำนาญ {s.mastery})</option>;
                })}
              </select>
              <select
                value={fusionPatternId}
                onChange={(e) => setFusionPatternId(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-stone-100 text-xs"
              >
                <option value="">เลือกรูปแบบการผสาน</option>
                {fusionPatternsForWorld.map((f) => (
                  <option key={f.patternId} value={f.patternId}>{f.nameTh} (เกณฑ์ชำนาญ {f.minMastery})</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-2.5">
              <input
                type="text"
                placeholder="ตั้งชื่อวิชาผสาน (ไม่บังคับ)"
                value={fusionCustomName}
                onChange={(e) => setFusionCustomName(e.target.value)}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-stone-100 text-xs"
              />
              <button
                type="button"
                disabled={!fusionSkillA || !fusionSkillB || !fusionPatternId}
                onClick={() =>
                  runCommand('FuseSkills2', {
                    skillAId: fusionSkillA,
                    skillBId: fusionSkillB,
                    patternId: fusionPatternId,
                    customNameTh: fusionCustomName,
                  })
                }
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                  fusionSkillA && fusionSkillB && fusionPatternId
                    ? accentBtn
                    : 'bg-black/25 text-stone-500 cursor-not-allowed'
                }`}
              >
                ผสานทักษะ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: POWER RESEARCH & PROFESSIONAL APPLICATION */}
      {subTab === 'research' && (
        <div className="mt-4 space-y-4">
          {/* Active Research Projects */}
          <div className={subCard}>
            <div className="text-sm font-bold text-stone-100 mb-2">
              โครงการวิจัยพลังและทักษะที่กำลังดำเนินการ ({rm.activeResearchProjects.length})
            </div>
            {rm.activeResearchProjects.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีโครงการวิจัยเปิดอยู่ สามารถเลือกหัวข้อวิจัยด้านล่างหรือเริ่มจากหน้าสร้างวิชา</p>
            ) : (
              <div className="space-y-2.5">
                {rm.activeResearchProjects.map((proj) => (
                  <div key={proj.projectId} className="bg-black/25 border border-white/10 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-stone-100">{proj.titleTh}</div>
                      <div className="text-[11px] text-stone-400 tabular-nums mt-0.5">
                        ขั้น {proj.stage} · ความคืบหน้า {proj.progressPercent}% · ทดลองแล้ว {proj.experimentCount} ครั้ง · สถานะ {proj.status}
                      </div>
                      {proj.failureLessonsTh.length > 0 && (
                        <div className="text-[11px] text-amber-300 mt-1">
                          บทเรียนล่าสุด: {proj.failureLessonsTh[proj.failureLessonsTh.length - 1]}
                        </div>
                      )}
                    </div>
                    {proj.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => runCommand('AdvancePowerResearchProject', { projectId: proj.projectId })}
                        className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${accentBtn}`}
                      >
                        ทดลองขั้นถัดไป
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Research Catalog */}
          <div className={subCard}>
            <div className="text-sm font-bold text-stone-100 mb-2">หัวข้อวิจัยศาสตร์พลังที่เปิดรับ</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {researchTemplatesForWorld.map((tpl) => (
                <div key={tpl.templateId} className="bg-black/25 border border-white/10 rounded-lg p-3 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-stone-100">{tpl.nameTh}</div>
                    <p className="text-[11px] text-stone-400 mt-0.5">{tpl.researchQuestionTh}</p>
                    <div className="text-[11px] text-stone-400 mt-1 tabular-nums">
                      งบ {tpl.requiredBudgetMoney} · {tpl.durationMonths} เดือน · INT ขั้นต่ำ {tpl.minInt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runCommand('StartPowerResearchProject', { templateId: tpl.templateId })}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-stone-100"
                  >
                    เริ่มโครงการวิจัย
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Professional Applications */}
          {rm.professionalApplications.length > 0 && (
            <div className={subCard}>
              <div className="text-sm font-bold text-stone-100 mb-2">
                การประยุกต์พลังในงานอาชีพและโครงการจริง (ใช้ต้นทุนและโครงการจริง ไม่สร้างรายได้ฟรี)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {rm.professionalApplications.map(({ application, isEligible, blockersTh }) => (
                  <div key={application.applicationId} className="bg-black/25 border border-white/10 rounded-lg p-3 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-stone-100">{application.actionTitleTh}</div>
                      <p className="text-[11px] text-stone-400 mt-0.5">{application.descriptionTh}</p>
                      <div className="text-[11px] text-stone-400 mt-1 tabular-nums">
                        คืบหน้า +{application.projectProgressBonus}% · คุณภาพ +{application.qualityBonus} · ต้นทุน {application.resourceCostMoney} / พลัง {application.powerResourceCost}
                      </div>
                      {!isEligible && (
                        <div className="text-[11px] text-amber-300 mt-1">{blockersTh.join(' · ')}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!isEligible}
                      onClick={() => runCommand('ApplyPowerToProfession', { applicationId: application.applicationId })}
                      className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold ${
                        isEligible ? accentBtn : 'bg-black/25 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      ประยุกต์เข้าโครงการอาชีพ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DEVELOPER & SYSTEM INSPECTOR (READ-ONLY) */}
      {subTab === 'inspector' && diagnostics && (
        <div className="mt-4 space-y-3">
          <div className={subCard}>
            <div className="text-sm font-bold text-stone-100 mb-2">
              Power Content &amp; Runtime Invariant Inspector (Read-Only · v{diagnostics.version})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
              <div className="bg-black/25 p-2.5 rounded-md">พร Isekai: <strong className={accentText}>{diagnostics.counts.divineBlessings}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">พลัง Hunter: <strong className={accentText}>{diagnostics.counts.hunterPowers}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">ทักษะทั้งหมด: <strong className={accentText}>{diagnostics.counts.totalSkills}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">โหนดวิวัฒนาการ: <strong className={accentText}>{diagnostics.counts.evolutionNodes}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">องค์ประกอบ: <strong className={accentText}>{diagnostics.counts.skillComponents}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">สูตรผสาน: <strong className={accentText}>{diagnostics.counts.fusionPatterns}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">หัวข้อวิจัย: <strong className={accentText}>{diagnostics.counts.researchTemplates}</strong></div>
              <div className="bg-black/25 p-2.5 rounded-md">Effect Handlers: <strong className={accentText}>{diagnostics.counts.typedEffectHandlers}</strong></div>
            </div>
            <div className="text-xs text-stone-300 mt-3 tabular-nums">
              Content Compiler: {diagnostics.contentValidation.valid ? 'PASS (0 errors)' : `FAIL (${diagnostics.contentValidation.errors.length})`}
              {' · '}Runtime Invariants: {diagnostics.runtimeInvariants.valid ? 'PASS (0 errors)' : `FAIL (${diagnostics.runtimeInvariants.errors.length})`}
              {' · '}Power Storylets: {diagnostics.counts.powerStorylets} · Story Arcs: {diagnostics.counts.powerStoryArcs}
            </div>
          </div>

          <div className={subCard}>
            <div className="text-xs font-bold text-stone-200 mb-2">Effect Execution Traces ล่าสุด ({diagnostics.recentTraces.length})</div>
            {diagnostics.recentTraces.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีประวัติการเรียกใช้ Typed Effect Handler ในรอบนี้</p>
            ) : (
              <div className="space-y-1.5 text-[11px] tabular-nums">
                {diagnostics.recentTraces.map((tr) => (
                  <div key={tr.traceId} className="bg-black/25 rounded p-2 text-stone-300">
                    [{tr.succeeded ? 'OK' : 'BLOCKED'}] {tr.skillId} → {tr.effectType} · ผล {tr.finalValue} · จ่าย {tr.resourceSpent} · {tr.stackingPolicyApplied} · x{tr.contextMultiplier} ({tr.steps.length} ขั้นตอน)
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
