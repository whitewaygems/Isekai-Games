import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import {
  buildCivilizationExplorerReadModel,
  CivilizationContentRegistry2,
  CivilizationDimensionKey2,
  EngineCommandType,
  MEGAPROJECT_TEMPLATES_40,
  TECHNOLOGY_DEFINITIONS_160,
} from '../engine2';

interface WorldAndCivilizationPanelProps {
  state: GameState;
  onDispatchCivCommand?: (commandType: EngineCommandType, payload: Record<string, unknown>) => void;
}

type CivSubTab =
  | 'overview'
  | 'era'
  | 'regions'
  | 'technologies'
  | 'projects'
  | 'institutions'
  | 'infrastructure'
  | 'chronicle'
  | 'legacy';

const SUB_TABS: Array<{ id: CivSubTab; labelTh: string }> = [
  { id: 'overview', labelTh: 'ภาพรวมโลก' },
  { id: 'era', labelTh: 'ยุคสมัยปัจจุบัน' },
  { id: 'regions', labelTh: 'การพัฒนาภูมิภาค' },
  { id: 'technologies', labelTh: 'เทคโนโลยีที่รับรู้' },
  { id: 'projects', labelTh: 'โครงการสำคัญ' },
  { id: 'institutions', labelTh: 'ประเทศและสถาบัน' },
  { id: 'infrastructure', labelTh: 'โครงสร้างพื้นฐาน' },
  { id: 'chronicle', labelTh: 'ประวัติศาสตร์โลก' },
  { id: 'legacy', labelTh: 'มรดกทางประวัติศาสตร์' },
];

const DIMENSION_LABELS_TH: Record<CivilizationDimensionKey2, string> = {
  knowledge: 'องค์ความรู้',
  education: 'การศึกษา',
  science: 'วิทยาศาสตร์',
  magic: 'ศาสตร์เวทและพลัง',
  technology: 'เทคโนโลยี',
  industry: 'อุตสาหกรรม',
  infrastructure: 'โครงสร้างพื้นฐาน',
  healthcare: 'สาธารณสุข',
  economy: 'เศรษฐกิจ',
  institutions: 'สถาบันสังคม',
  communication: 'การสื่อสาร',
  sustainability: 'ความยั่งยืน',
};

const DEPTH_LABELS_TH: Record<string, string> = {
  AWARENESS: 'รับรู้การมีอยู่',
  DOCUMENT_ACCESS: 'เข้าถึงเอกสาร',
  THEORY_UNDERSTOOD: 'เข้าใจหลักการ',
  APPLIED_CAPABILITY: 'ประยุกต์ใช้งานได้',
  REPRODUCTION_CAPABLE: 'ถ่ายทอดและผลิตซ้ำได้',
};

const INFRA_STATUS_TH: Record<string, string> = {
  PLANNED: 'วางแผน',
  APPROVED: 'อนุมัติแล้ว',
  UNDER_CONSTRUCTION: 'กำลังก่อสร้าง',
  OPERATIONAL: 'เปิดใช้งานจริง',
  DEGRADED: 'เสื่อมสภาพ',
  SUSPENDED: 'ระงับบริการ',
  RETIRED: 'ปลดระวาง',
  DESTROYED: 'เสียหาย',
};

export const WorldAndCivilizationPanel: React.FC<WorldAndCivilizationPanelProps> = ({
  state,
  onDispatchCivCommand,
}) => {
  const [subTab, setSubTab] = useState<CivSubTab>('overview');
  const [feedbackTh, setFeedbackTh] = useState<string | null>(null);

  const isIsekai = state.character.world === 'isekai';
  const model = useMemo(() => buildCivilizationExplorerReadModel(state), [state]);

  const dispatchAction = (commandType: EngineCommandType, payload: Record<string, unknown>, labelTh: string) => {
    if (!onDispatchCivCommand) return;
    onDispatchCivCommand(commandType, payload);
    setFeedbackTh(`ส่งคำสั่ง: ${labelTh}`);
  };

  // Eligible research candidates (read-only filter — respects First Gate & worldScope)
  const researchCandidates = useMemo(() => {
    const knownIds = new Set(model.knownTechnologies.map((k) => k.definition.technologyId));
    return TECHNOLOGY_DEFINITIONS_160.filter((t) => {
      if (t.worldScope !== 'common' && t.worldScope !== state.character.world) return false;
      if (t.requiresPostFirstGate && !state.world.firstGateOpened) return false;
      if (knownIds.has(t.technologyId)) return false;
      return t.prerequisiteTechnologyIds.every((pre) => knownIds.has(pre));
    }).slice(0, 6);
  }, [model.knownTechnologies, state.character.world, state.world.firstGateOpened]);

  // Eligible megaproject templates
  const megaprojectCandidates = useMemo(() => {
    const knownIds = new Set(model.knownTechnologies.map((k) => k.definition.technologyId));
    return MEGAPROJECT_TEMPLATES_40.filter((m) => {
      if (m.worldScope !== 'common' && m.worldScope !== state.character.world) return false;
      if (m.requiresPostFirstGate && !state.world.firstGateOpened) return false;
      return m.requiredTechnologyIds.every((req) => knownIds.has(req));
    }).slice(0, 5);
  }, [model.knownTechnologies, state.character.world, state.world.firstGateOpened]);

  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const accentBar = isIsekai ? 'bg-[#7549F8]' : 'bg-[#0EA5E9]';
  const primaryBtn = isIsekai
    ? 'bg-[#7549F8] hover:bg-[#6439E8] text-white'
    : 'bg-[#0EA5E9] hover:bg-[#0284C7] text-slate-950';
  const surfaceBg = isIsekai
    ? 'bg-[#17122B]/90 border-[#FFC857]/20'
    : 'bg-[#0B1526]/90 border-[#27E5FF]/20';

  return (
    <div className={`rounded-xl border p-4 space-y-4 ${surfaceBg}`}>
      {/* Header Summary */}
      <div className="border-b border-white/10 pb-3 space-y-1">
        <div className="text-xs text-stone-400 tabular-nums">
          ปีที่ {model.worldYear} · เดือนโลกที่ {model.worldMonth} · ระดับยุค {model.worldEra.order}/6
        </div>
        <h2 className={`text-lg font-bold leading-snug ${accentText}`}>
          {model.worldEra.nameTh}
        </h2>
        <p className="text-xs text-stone-300 leading-relaxed">{model.worldEra.descriptionTh}</p>
      </div>

      {/* Sub-navigation (9 Section 39 categories, mobile horizontal scroll, 44px touch targets) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {SUB_TABS.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[44px] shrink-0 px-3 rounded-lg text-xs font-semibold transition border ${
                active
                  ? isIsekai
                    ? 'bg-[#7549F8] border-[#FFC857]/50 text-white'
                    : 'bg-[#0EA5E9] border-[#27E5FF]/50 text-slate-950'
                  : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
              }`}
            >
              {t.labelTh}
            </button>
          );
        })}
      </div>

      {feedbackTh && (
        <div className="text-xs text-stone-200 bg-white/5 border border-white/15 rounded-lg px-3 py-2">
          {feedbackTh}
        </div>
      )}

      {/* 1. ภาพรวมโลก */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="text-[11px] text-stone-400">ภูมิภาคในโลก</div>
              <div className="text-base font-bold text-white tabular-nums">{model.regions.length} แห่ง</div>
            </div>
            <div>
              <div className="text-[11px] text-stone-400">เทคโนโลยีที่รับรู้</div>
              <div className="text-base font-bold text-white tabular-nums">{model.knownTechnologies.length} รายการ</div>
            </div>
            <div>
              <div className="text-[11px] text-stone-400">โครงสร้างพื้นฐานพร้อมใช้</div>
              <div className="text-base font-bold text-white tabular-nums">
                {model.infrastructureAssets.filter((a) => a.operationalStatus === 'OPERATIONAL').length} แห่ง
              </div>
            </div>
            <div>
              <div className="text-[11px] text-stone-400">สถาบันที่เปิดทำการ</div>
              <div className="text-base font-bold text-white tabular-nums">
                {model.institutions.filter((i) => i.serviceActive).length} แห่ง
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wide">
              ดัชนีพัฒนาการอารยธรรม 12 มิติ (คำนวณจากสถาบันและโครงสร้างจริง)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(DIMENSION_LABELS_TH) as CivilizationDimensionKey2[]).map((dim) => {
                const val = model.worldDevelopmentVector[dim] ?? 0;
                return (
                  <div key={dim} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-300">{DIMENSION_LABELS_TH[dim]}</span>
                      <span className="text-white font-semibold tabular-nums">{val.toFixed(1)}/100</span>
                    </div>
                    <div className="h-1.5 w-full rounded bg-white/10 overflow-hidden">
                      <div className={`h-full ${accentBar}`} style={{ width: `${Math.min(100, val)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {model.hiddenResearchCount > 0 && (
            <div className="text-xs text-stone-400 border-t border-white/10 pt-2">
              มีการวิจัยปิดหรือความลับในภูมิภาคอื่นที่ยังไม่ได้เผยแพร่ต่อสาธารณะจำนวน {model.hiddenResearchCount} โครงการ
            </div>
          )}

          {model.activeCrises.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-bold text-rose-300">วิกฤตการณ์ที่กำลังส่งผลกระทบ</h3>
              {model.activeCrises.map((c) => (
                <div key={c.crisisId} className="border border-rose-500/30 bg-rose-950/20 rounded-lg p-3 space-y-2">
                  <div className="text-sm font-bold text-rose-200">{c.titleTh}</div>
                  <div className="text-xs text-stone-300">{c.causeSummaryTh}</div>
                  <div className="text-xs text-stone-400 tabular-nums">
                    ความรุนแรง {c.severity}/100 · ฟื้นฟูแล้ว {c.recoveryProgressPct}%
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAction(
                        'LaunchCrisisRecoveryProject',
                        { crisisId: c.crisisId, fundingAmount: 600 },
                        `ร่วมสนับสนุนงบฟื้นฟู ${c.titleTh}`
                      )
                    }
                    className={`min-h-[44px] px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                  >
                    สนับสนุนงบฟื้นฟู (600)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. ยุคสมัยปัจจุบัน */}
      {subTab === 'era' && (
        <div className="space-y-4">
          <div className="border border-white/10 rounded-lg p-3 space-y-2">
            <div className="text-xs text-stone-400">ยุคสมัยปัจจุบันของโลก</div>
            <div className={`text-base font-bold ${accentText}`}>{model.worldEra.nameTh}</div>
            <div className="text-xs text-stone-300">{model.worldEra.descriptionTh}</div>
            {model.worldEra.nextEraNameTh && (
              <div className="border-t border-white/10 pt-2 space-y-1.5">
                <div className="text-xs font-semibold text-stone-200">
                  ยุคถัดไปที่เป็นไปได้: {model.worldEra.nextEraNameTh} (ยืนระยะต่อเนื่อง {model.worldEra.sustainMonthsProgress} เดือน)
                </div>
                {model.worldEra.nextEraMissingRequirementsTh.length > 0 ? (
                  <ul className="text-xs text-stone-400 space-y-1 list-disc pl-4">
                    {model.worldEra.nextEraMissingRequirementsTh.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-emerald-300">เงื่อนไขพร้อมแล้ว รอการยืนระยะต่อเนื่องตามหลักเกณฑ์</div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-stone-200">ช่วงเวลาทางประวัติศาสตร์ของโลกนี้</h3>
            {model.historicalPeriods.map((p) => (
              <div key={p.periodId} className="border-l-2 border-white/20 pl-3 py-1 space-y-0.5">
                <div className="text-xs font-bold text-white">{p.nameTh}</div>
                <div className="text-[11px] text-stone-400 tabular-nums">
                  เดือนที่ {p.startWorldMonth} – {p.endWorldMonth ?? 'ปัจจุบัน'} · เหตุการณ์สำคัญ {p.definingEventsCount} รายการ
                </div>
                <div className="text-xs text-stone-300">{p.summaryTh}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. การพัฒนาภูมิภาค */}
      {subTab === 'regions' && (
        <div className="space-y-3">
          {model.regions.map((r) => (
            <div key={r.profile.regionId} className="border border-white/10 rounded-lg p-3 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{r.profile.regionNameTh}</h3>
                <span className={`text-xs font-semibold ${accentText}`}>{r.eraNameTh}</span>
              </div>
              <div className="text-xs text-stone-400 tabular-nums">
                {r.profile.settlementRoleTh} · ประชากร {r.profile.populationVerifiedTotal.toLocaleString()} คน · โครงสร้างพร้อมใช้ {r.operationalInfraCount} · เทคโนโลยีใช้งานจริง {r.adoptedTechCount}
              </div>
              {r.environment && (
                <div className="text-xs text-stone-300 tabular-nums">
                  สภาพแวดล้อม: {r.environment.climateLabelTh} · ฤดู {r.environment.currentSeason} · น้ำ {Math.round(r.environment.waterAvailability)} · ดิน {Math.round(r.environment.soilProductivity)} · นิเวศ {Math.round(r.environment.ecosystemCondition)}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {r.reserves.map((res) => (
                  <div key={res.reserveId} className="bg-white/5 rounded p-2 space-y-1">
                    <div className="text-[11px] font-semibold text-stone-200 truncate">{res.resourceNameTh}</div>
                    <div className="text-[11px] text-stone-400 tabular-nums">
                      คงเหลือ {res.remainingQuantity}/{res.maxCapacity}
                    </div>
                    <div className="flex gap-1 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          dispatchAction(
                            'ExtractOrRecycleResource',
                            { regionId: r.profile.regionId, resourceKey: res.resourceKey, mode: 'RECYCLE', quantity: 10 },
                            `รีไซเคิล ${res.resourceNameTh}`
                          )
                        }
                        className="min-h-[36px] flex-1 rounded bg-white/10 hover:bg-white/20 text-[11px] text-stone-200 font-medium"
                      >
                        ฟื้นฟู/รีไซเคิล
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. เทคโนโลยีที่รับรู้ */}
      {subTab === 'technologies' && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-stone-200">
              องค์ความรู้และเทคโนโลยีที่รับรู้ ({model.knownTechnologies.length})
            </h3>
            {model.knownTechnologies.map((item) => (
              <div key={item.definition.technologyId} className="border border-white/10 rounded-lg p-3 space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <div className="text-sm font-bold text-white">{item.definition.nameTh}</div>
                  <span className="text-xs text-stone-400">
                    ระดับความเข้าใจ: {DEPTH_LABELS_TH[item.actorDepth] ?? item.actorDepth}
                  </span>
                </div>
                <p className="text-xs text-stone-300">{item.definition.descriptionTh}</p>
                <div className="text-xs text-stone-400 tabular-nums">
                  สิทธิ์เข้าถึง: {item.knowledge.accessRights} · สถานะ: {item.knowledge.lifecycleStatus} · ใช้งานจริงในภูมิภาคปัจจุบัน:{' '}
                  {item.regionalAdoption
                    ? `${item.regionalAdoption.activeUsage}/${item.regionalAdoption.eligibleCapacity} หน่วย`
                    : 'ยังไม่ได้ติดตั้ง'}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!item.canAdoptInCurrentRegion}
                    onClick={() =>
                      dispatchAction(
                        'AdoptRegionalTechnology',
                        { technologyId: item.definition.technologyId, regionId: model.currentRegionId, unitsToInstall: 4 },
                        `ผลิตและติดตั้ง ${item.definition.nameTh}`
                      )
                    }
                    className={`min-h-[44px] px-3 rounded-lg text-xs font-bold transition ${
                      item.canAdoptInCurrentRegion
                        ? primaryBtn
                        : 'bg-white/5 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    ผลิตและติดตั้งในภูมิภาค (+4 หน่วย)
                  </button>
                </div>
                {item.adoptionBlockersTh.length > 0 && (
                  <div className="text-[11px] text-amber-300/90">
                    เงื่อนไขที่ยังไม่ครบ: {item.adoptionBlockersTh.join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>

          {researchCandidates.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-bold text-stone-200">หัวข้อวิจัยเทคโนโลยีที่พร้อมเริ่มต้น</h3>
              {researchCandidates.map((tech) => (
                <div key={tech.technologyId} className="border border-white/10 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-white">{tech.nameTh}</div>
                    <div className="text-[11px] text-stone-400">{tech.descriptionTh}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAction(
                        'StartCivilizationResearch',
                        { targetTechnologyId: tech.technologyId, regionId: model.currentRegionId },
                        `เริ่มวิจัย ${tech.nameTh}`
                      )
                    }
                    className={`min-h-[44px] shrink-0 px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                  >
                    เริ่มโครงการวิจัย
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. โครงการสำคัญ */}
      {subTab === 'projects' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-stone-200">
              โครงการวิจัยที่กำลังดำเนินการ ({model.activeResearchProjects.length})
            </h3>
            {model.activeResearchProjects.length === 0 ? (
              <div className="text-xs text-stone-400">ยังไม่มีโครงการวิจัยที่กำลังดำเนินการในภูมิภาคนี้</div>
            ) : (
              model.activeResearchProjects.map((r) => (
                <div key={r.projectId} className="border border-white/10 rounded-lg p-3 space-y-2">
                  <div className="text-sm font-bold text-white">{r.titleTh}</div>
                  <div className="text-xs text-stone-400 tabular-nums">
                    ขั้น {r.stage} · ความคืบหน้า {r.progressPercent}% · ทดลองแล้ว {r.experimentCount} ครั้ง · ใช้งบ {r.budgetSpent.toLocaleString()}/{r.budgetRequired.toLocaleString()}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAction('AdvanceCivilizationResearch', { projectId: r.projectId }, `ดำเนินวิจัย ${r.titleTh}`)
                    }
                    className={`min-h-[44px] px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                  >
                    ลงทุนและทดลองขั้นถัดไป
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <h3 className="text-xs font-bold text-stone-200">
              โครงการโครงสร้างพื้นฐานขนาดใหญ่ ({model.megaprojects.length})
            </h3>
            {model.megaprojects.map((m) => (
              <div key={m.projectId} className="border border-white/10 rounded-lg p-3 space-y-2">
                <div className="flex justify-between gap-2">
                  <div className="text-sm font-bold text-white">{m.nameTh}</div>
                  <span className="text-xs text-stone-400 tabular-nums">{m.progressPercent}% · {m.status}</span>
                </div>
                <div className="text-xs text-stone-400 tabular-nums">
                  งบประมาณ {m.budgetCommitted.toLocaleString()}/{m.budgetRequired.toLocaleString()} · แรงงาน {m.laborInvestedMonths}/{m.laborRequiredMonths} เดือน
                </div>
                {m.status !== 'COMPLETED' && m.status !== 'TERMINATED' && (
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAction(
                        'AdvanceCivilizationMegaproject',
                        { projectId: m.projectId, laborMonths: 1 },
                        `สมทบทุนและแรงงานโครงการ ${m.nameTh}`
                      )
                    }
                    className={`min-h-[44px] px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                  >
                    สมทบทุนและก่อสร้างต่อ
                  </button>
                )}
              </div>
            ))}
          </div>

          {megaprojectCandidates.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-bold text-stone-200">เสนอเริ่มโครงการใหญ่ในภูมิภาคปัจจุบัน</h3>
              {megaprojectCandidates.map((mp) => (
                <div key={mp.templateId} className="border border-white/10 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">{mp.nameTh}</div>
                    <div className="text-[11px] text-stone-400 tabular-nums">
                      งบรวม {mp.requiredBudgetMoney.toLocaleString()} · ระยะเวลาก่อสร้าง {mp.requiredLaborMonths} เดือน
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAction(
                        'StartCivilizationMegaproject',
                        { templateId: mp.templateId, regionId: model.currentRegionId },
                        `เริ่มโครงการ ${mp.nameTh}`
                      )
                    }
                    className={`min-h-[44px] shrink-0 px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                  >
                    อนุมัติเริ่มก่อสร้าง
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. ประเทศและสถาบัน */}
      {subTab === 'institutions' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-stone-200">สถาบันและองค์กรทางประวัติศาสตร์ ({model.institutions.length})</h3>
            {model.institutions.map((inst) => (
              <div key={inst.institutionId} className="border border-white/10 rounded-lg p-3 space-y-1">
                <div className="flex justify-between gap-2">
                  <div className="text-sm font-bold text-white">{inst.nameTh}</div>
                  <span className="text-xs text-stone-400">ระดับ {inst.tier} · {inst.serviceActive ? 'เปิดดำเนินการ' : 'ปิดทำการ'}</span>
                </div>
                <div className="text-xs text-stone-400 tabular-nums">
                  ประเภท {inst.institutionType} · บุคลากร {inst.staffCount} คน · ขีดความสามารถรองรับ {inst.studentOrClientCapacity} · เงินสำรอง {Math.round(inst.fundingReserve).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {model.politicalTransitions.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-bold text-stone-200">การเปลี่ยนผ่านทางการเมือง</h3>
              {model.politicalTransitions.map((pt) => (
                <div key={pt.transitionId} className="border border-white/10 rounded-lg p-3 space-y-1">
                  <div className="text-xs font-bold text-white">{pt.entityNameTh} ({pt.transitionType})</div>
                  <div className="text-xs text-stone-300">{pt.summaryTh}</div>
                  <div className="text-[11px] text-stone-400 tabular-nums">
                    เดือนที่ {pt.worldMonth} · คะแนนสนับสนุน {pt.publicSupportPct}% · รักษาสนธิสัญญาเดิม {pt.preservedTreatyIds.length} ฉบับ
                  </div>
                </div>
              ))}
            </div>
          )}

          {model.cooperations.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-bold text-stone-200">ความร่วมมือและสนธิสัญญา</h3>
              {model.cooperations.map((co) => (
                <div key={co.agreementId} className="border border-white/10 rounded-lg p-3 space-y-1">
                  <div className="text-xs font-bold text-white">{co.titleTh} ({co.status})</div>
                  <div className="text-xs text-stone-300">{co.termsSummaryTh}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. โครงสร้างพื้นฐาน */}
      {subTab === 'infrastructure' && (
        <div className="space-y-2.5">
          {model.infrastructureAssets.map((asset) => (
            <div key={asset.infrastructureId} className="border border-white/10 rounded-lg p-3 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <div className="text-sm font-bold text-white">{asset.nameTh}</div>
                <span className="text-xs text-stone-300">
                  {INFRA_STATUS_TH[asset.operationalStatus] ?? asset.operationalStatus}
                </span>
              </div>
              <div className="text-xs text-stone-400 tabular-nums">
                หมวด {asset.category} · กำลังบริการจริง {asset.operationalCapacity}/{asset.capacity} · สภาพ {Math.round(asset.condition)}% · ค่าซ่อมบำรุง {asset.maintenanceCostMoney.toLocaleString()}
              </div>
              {asset.operationalStatus !== 'UNDER_CONSTRUCTION' && asset.operationalStatus !== 'PLANNED' && asset.condition < 90 && (
                <button
                  type="button"
                  onClick={() =>
                    dispatchAction(
                      'MaintainInfrastructureAsset',
                      { infrastructureId: asset.infrastructureId },
                      `ซ่อมบำรุง ${asset.nameTh}`
                    )
                  }
                  className={`min-h-[44px] px-3 rounded-lg text-xs font-bold ${primaryBtn}`}
                >
                  ซ่อมบำรุงโครงสร้างพื้นฐาน ({asset.maintenanceCostMoney.toLocaleString()})
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 8. ประวัติศาสตร์โลก */}
      {subTab === 'chronicle' && (
        <div className="space-y-2.5">
          {model.worldChronicle.length === 0 ? (
            <div className="text-xs text-stone-400">ยังไม่มีเหตุการณ์ประวัติศาสตร์ระดับอารยธรรมที่ถูกบันทึก</div>
          ) : (
            model.worldChronicle.map((rec) => (
              <div key={rec.recordId} className="border-l-2 border-white/25 pl-3 py-1 space-y-1">
                <div className="text-[11px] text-stone-400 tabular-nums">
                  เดือนโลกที่ {rec.worldMonth} · {rec.eventType} · ขอบเขต {rec.visibilityScope}
                </div>
                <div className="text-sm font-bold text-white">{rec.titleTh}</div>
                <div className="text-xs text-stone-300">{rec.summaryTh}</div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 9. มรดกทางประวัติศาสตร์ */}
      {subTab === 'legacy' && (
        <div className="space-y-4">
          <div className="border border-white/10 rounded-lg p-3 space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>บันทึกผลงานของตัวละครปัจจุบัน</h3>
            {model.playerLegacy ? (
              <div className="space-y-1.5">
                <div className="text-xs text-stone-200 font-semibold">
                  {model.playerLegacy.actorNameTh} · ระดับการจดจำ: {model.playerLegacy.recognitionLevel}
                </div>
                <div className="text-xs text-stone-300">{model.playerLegacy.summaryTh}</div>
                <ul className="text-xs text-stone-400 space-y-1 list-disc pl-4">
                  {model.playerLegacy.verifiedContributions.slice(-6).map((c, i) => (
                    <li key={i}>
                      เดือนที่ {c.worldMonth} ({c.role}): {c.detailTh}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-xs text-stone-400">
                ยังไม่มีผลงานระดับอารยธรรมที่ตัวละครนี้มีส่วนร่วมโดยตรง (ระบบจะไม่มอบเครดิตฟรีจากผลงานของ NPC)
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-stone-200">
              ทำเนียบบุคคลสำคัญทางประวัติศาสตร์ ({model.historicalFigures.length})
            </h3>
            {model.historicalFigures.map((fig) => (
              <div key={fig.actorId} className="border border-white/10 rounded-lg p-3 space-y-1">
                <div className="flex justify-between gap-2">
                  <div className="text-xs font-bold text-white">{fig.actorNameTh}</div>
                  <span className="text-[11px] text-stone-400">
                    {fig.isAlive ? 'ยังมีชีวิต' : 'ล่วงลับแล้ว'} · {fig.recognitionLevel}
                  </span>
                </div>
                <div className="text-xs text-stone-300">{fig.summaryTh}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reference check to prevent unused import warning while keeping registry ready */}
      <span className="hidden">{CivilizationContentRegistry2.version}</span>
    </div>
  );
};
