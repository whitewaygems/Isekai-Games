import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import { EngineCommandType } from '../engine2/types';
import {
  buildCareerProfileReadModel,
  buildProfessionalOpportunityBoardReadModel,
  CareerDeveloperTools2,
} from '../engine2/career/CareerReadModelsAndTools';
import { CareerEngine } from '../engine/CareerEngine';

export interface CareerAndOpportunityPanelProps {
  state: GameState;
  onSwitchCareer: (careerId: string) => void;
  onDispatchCareerCommand?: (
    commandType: EngineCommandType,
    payload: Record<string, unknown>
  ) => void;
}

type CareerPanelSubTab =
  | 'overview_and_contract'
  | 'vacancy_board'
  | 'qualifications_and_specs'
  | 'projects_and_portfolio'
  | 'practice_and_legacy'
  | 'career_diagnostics';

const SUB_TABS: Array<{ id: CareerPanelSubTab; label: string }> = [
  { id: 'overview_and_contract', label: 'ภาพรวมและสัญญาจ้าง' },
  { id: 'vacancy_board', label: 'กระดานโอกาสและตำแหน่งว่าง' },
  { id: 'qualifications_and_specs', label: 'คุณวุฒิและความเชี่ยวชาญ' },
  { id: 'projects_and_portfolio', label: 'โครงการ นวัตกรรม & พอร์ตโฟลิโอ' },
  { id: 'practice_and_legacy', label: 'กิจการอิสระ & ถ่ายทอดวิชา' },
  { id: 'career_diagnostics', label: 'ตรวจสอบระบบอาชีพ (Diagnostics)' },
];

export const CareerAndOpportunityPanel: React.FC<CareerAndOpportunityPanelProps> = ({
  state,
  onSwitchCareer,
  onDispatchCareerCommand,
}) => {
  const [subTab, setSubTab] = useState<CareerPanelSubTab>('overview_and_contract');
  const isIsekai = state.character.world === 'isekai';

  // Strictly read-only projections — ZERO state or RNG mutation on render!
  const profileRM = useMemo(() => buildCareerProfileReadModel(state), [state]);
  const boardRM = useMemo(() => buildProfessionalOpportunityBoardReadModel(state), [state]);
  const diagRM = useMemo(
    () => CareerDeveloperTools2.buildCareerDiagnosticsReport(state),
    [state]
  );
  const legacyAvailableCareers = useMemo(
    () => CareerEngine.getAvailableCareersForWorld(state),
    [state]
  );

  const cardSurface = isIsekai
    ? 'bg-[#1F153C]/95 border-[#7549F8]/40 text-stone-100 shadow-lg shadow-[#7549F8]/10'
    : 'bg-[#101D43]/95 border-[#27E5FF]/40 text-slate-100 shadow-lg shadow-[#060C1F]/60';
  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const primaryBtn = isIsekai
    ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
    : 'bg-sky-500 text-slate-950 hover:bg-sky-400';

  const prof = profileRM.profile;
  const primaryFam = prof.primaryFamilyId;
  const primaryMastery = primaryFam ? Math.round(prof.masteryByFamily[primaryFam] || 0) : 0;
  const primaryExp = primaryFam ? prof.experienceMonthsByFamily[primaryFam] || 0 : 0;

  return (
    <div className="space-y-4">
      {/* Header & Sub-Navigation */}
      <section className={`rounded-xl border p-4 md:p-5 ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3 mb-3">
          <div>
            <div className="text-xs text-stone-400">
              PHASE 11.4 · อาชีพและโอกาสวิชาชีพ ({boardRM.regionNameTh})
            </div>
            <h2 className={`text-xl font-bold ${accentText}`}>
              {prof.currentPositionTitleTh || state.character.careerName || 'กำลังค้นหาเส้นทางวิชาชีพ'}
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              สถานะการทำงาน: <strong>{prof.employmentStatus}</strong> · ภาระเวลาทำงานรวม:{' '}
              <strong className="font-mono-num text-amber-300">
                {prof.totalActivityAllocation}% / 100%
              </strong>{' '}
              · คะแนนพอร์ตโฟลิโอสะสม:{' '}
              <strong className="font-mono-num text-emerald-300">{prof.portfolioScoreTotal}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SUB_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  subTab === t.id
                    ? primaryBtn
                    : 'bg-white/5 border border-white/15 text-stone-300 hover:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* SUB-TAB 1: OVERVIEW, CONTRACTS & SIDE ROLES */}
        {subTab === 'overview_and_contract' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">ความชำนาญสายงานหลัก (Mastery)</div>
                <div className="text-base font-bold font-mono-num text-amber-300 mt-0.5">
                  {primaryMastery} / 100
                </div>
                <div className="text-[11px] text-stone-400">
                  ประสบการณ์สะสม: {primaryExp} เดือน
                </div>
              </div>

              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">ระดับและขอบเขตอำนาจหน้าที่</div>
                <div className="text-base font-bold text-stone-100 mt-0.5">
                  ระดับ {prof.authorityLevel} ({prof.authorityScope})
                </div>
                {state.character.world === 'hunter' && (
                  <div className="text-[11px] text-sky-300">
                    Hunter Rank: {state.character.rank} · ตำแหน่งกิลด์:{' '}
                    {prof.guildPositionRankTitle || prof.currentPositionTitleTh || 'สมาชิก'}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">รายรับวิชาชีพแยกตามแหล่งที่มา</div>
                <div className="text-sm font-bold font-mono-num text-emerald-400 mt-0.5">
                  ฐานเงินเดือน: +{prof.lastMonthBaseSalaryReceived.toLocaleString()} 🪙
                </div>
                <div className="text-[11px] text-stone-300 font-mono-num">
                  โบนัสผลงาน: +{prof.lastMonthPerformanceBonusReceived.toLocaleString()} 🪙 · ปันผลกิจการ: +
                  {prof.lastMonthPracticeNetIncome.toLocaleString()} 🪙
                </div>
              </div>

              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">วงจรการทำงานเฉพาะสายอาชีพ</div>
                <div className="text-xs font-bold text-amber-200 mt-0.5">
                  {profileRM.currentLoopDescription.loopType}
                </div>
                <div className="text-[11px] text-stone-300 mt-0.5">
                  ขั้นตอนปัจจุบัน: {profileRM.currentLoopDescription.currentStageLabelTh}
                </div>
              </div>
            </div>

            {/* Active Primary Employment Contract */}
            {profileRM.activePrimaryContract ? (
              <div className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-stone-400">สัญญาจ้างงานหลักปัจจุบัน: </span>
                    <strong className={`text-sm ${accentText}`}>
                      {profileRM.activePrimaryContract.positionTitleTh}
                    </strong>{' '}
                    @ <strong>{profileRM.activePrimaryContract.employerNameTh}</strong>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono-num font-bold">
                    {profileRM.activePrimaryContract.baseMonthlySalary.toLocaleString()} 🪙 / เดือน
                  </span>
                </div>
                <div className="text-stone-300 flex flex-wrap gap-4 font-mono-num text-[11px]">
                  <span>สัดส่วนเวลา: {profileRM.activePrimaryContract.activityAllocationPercent}%</span>
                  <span>
                    อัตราโบนัสตามผลงาน:{' '}
                    {Math.round(profileRM.activePrimaryContract.performanceBonusRate * 100)}%
                  </span>
                  <span>
                    เริ่มสัญญา: เดือนที่ {profileRM.activePrimaryContract.startWorldMonth}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-black/25 border border-white/10 text-xs text-stone-300">
                ยังไม่มีสัญญาจ้างงานหลักที่กำลังมีผลบังคับใช้ (สามารถเลือกสมัครงานได้จากแท็บ &ldquo;กระดานโอกาสและตำแหน่งว่าง&rdquo; เมื่ออายุ 15 ปีขึ้นไป)
              </div>
            )}

            {/* Secondary Career Roles & Retirement Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
                <div className="font-bold text-stone-100">
                  บทบาทอาชีพรอง / งานที่ปรึกษาเสริม ({prof.secondaryCareerRoles.length})
                </div>
                {prof.secondaryCareerRoles.length === 0 ? (
                  <div className="text-stone-400">
                    ยังไม่มีบทบาทอาชีพรอง (สามารถสมัครงานแบบ Part-Time ในกระดานโอกาสได้โดยภาระเวลารวมไม่เกิน 100%)
                  </div>
                ) : (
                  prof.secondaryCareerRoles.map((sr) => (
                    <div
                      key={sr.careerId}
                      className="p-2 rounded bg-black/40 border border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <strong>{sr.titleTh}</strong> ({sr.activityAllocationPercent}%)
                      </div>
                      {onDispatchCareerCommand && (
                        <button
                          type="button"
                          onClick={() =>
                            onDispatchCareerCommand('AssignSecondaryCareerRole', {
                              action: 'REMOVE_ROLE',
                              careerId: sr.careerId,
                            })
                          }
                          className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-[11px]"
                        >
                          ยกเลิกบทบาทรอง
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
                <div className="font-bold text-stone-100">
                  การเกษียณอายุวิชาชีพและการเป็นที่ปรึกษาอาวุโส
                </div>
                <div className="text-stone-400 text-[11px]">
                  เมื่อสั่งสมอายุงานหรือผลงานในพอร์ตโฟลิโอ สามารถเลือกเกษียณเพื่อรับบำนาญตามอายุงานจริง หรือรับบทบาทที่ปรึกษาอาวุโส
                </div>
                {onDispatchCareerCommand && state.character.ageMonths >= 540 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onDispatchCareerCommand('RetireFromCareer', { asAdvisor: false })
                      }
                      className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-200 font-bold"
                    >
                      เกษียณอายุรับบำนาญ
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onDispatchCareerCommand('ResumePostRetirementAdvisory', {})
                      }
                      className={`px-3 py-1.5 rounded font-bold ${primaryBtn}`}
                    >
                      ดำรงตำแหน่งที่ปรึกษาอาวุโส
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Legacy / Direct Career Transition List */}
            <div className="pt-2 border-t border-white/10">
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                ทางเลือกการเปลี่ยนสายอาชีพพื้นฐาน (Career Transition & Reskilling)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {legacyAvailableCareers.map(({ career, eligible, reasons }) => {
                  const isCurrent = state.character.careerId === career.id;
                  return (
                    <div
                      key={career.id}
                      className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 ${
                        isCurrent
                          ? 'bg-emerald-950/20 border-emerald-500/40'
                          : eligible
                          ? 'bg-black/35 border-white/15'
                          : 'bg-black/20 border-white/5 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-sm text-stone-100">{career.name}</span>
                          <span className="text-xs font-mono-num text-amber-300">
                            {career.monthlySalary} 🪙/เดือน
                          </span>
                        </div>
                        <p className="text-xs text-stone-400 mb-1.5">{career.description}</p>
                        {!isCurrent && reasons.length > 0 && (
                          <div className="text-[11px] text-rose-300 space-y-0.5">
                            {reasons.map((r, i) => (
                              <div key={i}>· {r}</div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <span className="text-xs text-stone-400 font-mono-num">
                          ค่าเปลี่ยนสายงาน: {career.switchCostMoney || 0} 🪙
                        </span>
                        <button
                          disabled={!eligible || isCurrent}
                          onClick={() => onSwitchCareer(career.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold ${
                            isCurrent
                              ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                              : eligible
                              ? primaryBtn
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {isCurrent ? 'อาชีพปัจจุบัน' : 'สมัครเปลี่ยนอาชีพ'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: JOB VACANCY BOARD & REGIONAL LABOR DEMAND */}
        {subTab === 'vacancy_board' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
              {boardRM.regionalLaborDemandSummary.map((dem) => (
                <div
                  key={dem.familyId}
                  className="p-3 rounded-lg bg-black/30 border border-white/10"
                >
                  <div className="font-bold text-stone-100">{dem.familyNameTh}</div>
                  <div className="flex items-center justify-between mt-1 font-mono-num text-[11px]">
                    <span
                      className={
                        dem.demandLevelTh === 'HIGH'
                          ? 'text-emerald-400 font-bold'
                          : 'text-amber-300'
                      }
                    >
                      ความต้องการตลาด: {dem.demandLevelTh}
                    </span>
                    <span className="text-stone-300">
                      เฉลี่ย {dem.averageMonthlySalary.toLocaleString()} 🪙
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <h3 className={`text-sm font-bold ${accentText}`}>
              ประกาศรับสมัครงานและตำแหน่งว่างในภูมิภาค ({boardRM.openVacancies.length} อัตรา)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {boardRM.openVacancies.map(({ vacancy, isEligible, missingRequirementsTh }) => (
                <div
                  key={vacancy.vacancyId}
                  className="p-4 rounded-xl bg-black/35 border border-white/15 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-stone-100">{vacancy.titleTh}</div>
                        <div className="text-stone-400">
                          ผู้ว่าจ้าง: <strong className="text-stone-200">{vacancy.employerNameTh}</strong> ({vacancy.employerType})
                        </div>
                      </div>
                      <span className="font-mono-num font-bold text-amber-300 shrink-0">
                        {vacancy.monthlySalaryOffered.toLocaleString()} 🪙/ด.
                      </span>
                    </div>

                    <div className="text-[11px] text-stone-400">{vacancy.causalReasonTh}</div>

                    <div className="text-[11px] font-mono-num text-stone-300">
                      อัตราว่าง: {vacancy.availablePositions - vacancy.filledCount} /{' '}
                      {vacancy.availablePositions} ตำแหน่ง · ความชำนาญขั้นต่ำ: {vacancy.requiredMastery}
                    </div>

                    {!isEligible && missingRequirementsTh.length > 0 && (
                      <div className="p-2 rounded bg-rose-950/30 border border-rose-500/30 text-[11px] text-rose-300 space-y-0.5">
                        {missingRequirementsTh.map((m, idx) => (
                          <div key={idx}>· {m}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {onDispatchCareerCommand && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        disabled={!isEligible}
                        onClick={() =>
                          onDispatchCareerCommand('ApplyForJobVacancy', {
                            vacancyId: vacancy.vacancyId,
                            asSecondaryRole: false,
                          })
                        }
                        className={`px-3 py-1.5 rounded font-bold ${
                          isEligible
                            ? primaryBtn
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        สมัครเป็นอาชีพหลัก
                      </button>
                      <button
                        type="button"
                        disabled={!isEligible || prof.totalActivityAllocation + 25 > 100}
                        onClick={() =>
                          onDispatchCareerCommand('ApplyForJobVacancy', {
                            vacancyId: vacancy.vacancyId,
                            asSecondaryRole: true,
                          })
                        }
                        className={`px-3 py-1.5 rounded font-bold ${
                          isEligible && prof.totalActivityAllocation + 25 <= 100
                            ? 'bg-white/15 hover:bg-white/25 text-stone-100'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        สมัครเป็นอาชีพรอง (25%)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUB-TAB 3: QUALIFICATIONS & SPECIALIZATION GRAPH */}
        {subTab === 'qualifications_and_specs' && (
          <div className="space-y-5">
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                การสอบคุณวุฒิ ใบอนุญาตวิชาชีพ และการรับรองมาตรฐาน ({boardRM.availableQualifications.length} รายการ)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {boardRM.availableQualifications.slice(0, 14).map((q) => (
                  <div
                    key={q.definition.qualificationId}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${
                      q.alreadyHeld
                        ? 'bg-emerald-950/25 border-emerald-500/40'
                        : 'bg-black/35 border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100">{q.definition.titleTh}</span>
                        <span className="font-mono-num text-amber-300">
                          ค่าสอบ {q.definition.examFee.toLocaleString()} 🪙
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        ประเภท: {q.definition.qualificationType} · วิธีประเมิน:{' '}
                        {q.definition.assessmentMethod}
                      </div>
                      {!q.alreadyHeld && q.blockersTh.length > 0 && (
                        <div className="text-[11px] text-rose-300 mt-1">
                          {q.blockersTh.join(' · ')}
                        </div>
                      )}
                    </div>

                    {onDispatchCareerCommand && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={q.alreadyHeld || !q.isEligible}
                          onClick={() =>
                            onDispatchCareerCommand('TakeQualificationExam', {
                              qualificationId: q.definition.qualificationId,
                            })
                          }
                          className={`px-3 py-1 rounded font-bold ${
                            q.alreadyHeld
                              ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                              : q.isEligible
                              ? primaryBtn
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {q.alreadyHeld ? 'ได้รับใบอนุญาตแล้ว' : 'เข้าสอบรับรองคุณวุฒิ'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10">
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                ผังความเชี่ยวชาญเฉพาะทางในสายอาชีพ (Specialization Graph)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {boardRM.availableSpecializations.map((sp) => (
                  <div
                    key={sp.node.nodeId}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${
                      sp.isUnlocked
                        ? 'bg-emerald-950/25 border-emerald-500/40'
                        : 'bg-black/35 border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100">
                          [Tier {sp.node.tier}] {sp.node.titleTh}
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {(sp.node.resourceCost ?? sp.node.unlockCostMoney ?? 0).toLocaleString()} 🪙
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400 mt-0.5">{sp.node.descriptionTh}</p>
                      {!sp.isUnlocked && sp.blockersTh.length > 0 && (
                        <div className="text-[11px] text-rose-300 mt-1">
                          {sp.blockersTh.join(' · ')}
                        </div>
                      )}
                    </div>

                    {onDispatchCareerCommand && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={sp.isUnlocked || !sp.isEligible}
                          onClick={() =>
                            onDispatchCareerCommand('UnlockSpecialization', {
                              nodeId: sp.node.nodeId,
                            })
                          }
                          className={`px-3 py-1 rounded font-bold ${
                            sp.isUnlocked
                              ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                              : sp.isEligible
                              ? primaryBtn
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {sp.isUnlocked ? 'ปลดล็อกแล้ว' : 'พัฒนาความเชี่ยวชาญ'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: PROJECTS, CROSS-PROFESSION INNOVATION & VERIFIED PORTFOLIO */}
        {subTab === 'projects_and_portfolio' && (
          <div className="space-y-5 text-xs">
            {/* Active Projects */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                โครงการวิชาชีพที่กำลังดำเนินการ ({profileRM.activeProjects.length})
              </h3>
              {profileRM.activeProjects.length === 0 ? (
                <div className="p-3 rounded-lg bg-black/25 border border-white/10 text-stone-400">
                  ยังไม่มีโครงการวิชาชีพที่กำลังดำเนินการ สามารถเลือกเปิดโครงการใหม่จากรายการด้านล่าง
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profileRM.activeProjects.map((prj) => (
                    <div
                      key={prj.projectId}
                      className="p-4 rounded-xl bg-black/40 border border-amber-500/40 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-stone-100">{prj.titleTh}</strong>
                        <span className="font-mono-num font-bold text-amber-300">
                          {prj.progressPercent}% (คุณภาพ {prj.qualityScore}/100)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-black/60 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-400"
                          style={{ width: `${prj.progressPercent}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-stone-300">
                        ผู้ร่วมโครงการ: {prj.contributorIds.length} คน · ใช้เวลาแล้ว{' '}
                        {prj.monthsInvested}/{prj.expectedDurationMonths} เดือน
                      </div>
                      {onDispatchCareerCommand && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              onDispatchCareerCommand('AdvanceProfessionalProject', {
                                projectId: prj.projectId,
                                extraFunding: 0,
                              })
                            }
                            className={`px-3 py-1.5 rounded font-bold ${primaryBtn}`}
                          >
                            ลงมือทำโครงการขั้นถัดไป
                          </button>
                          <button
                            type="button"
                            disabled={state.character.stats.money < 200}
                            onClick={() =>
                              onDispatchCareerCommand('AdvanceProfessionalProject', {
                                projectId: prj.projectId,
                                extraFunding: 200,
                              })
                            }
                            className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-200 font-bold"
                          >
                            ทุ่มงบเสริมคุณภาพ (+200 🪙)
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Start New Project Templates */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                เปิดโครงการวิชาชีพใหม่ (วิจัย / สร้างอุปกรณ์ / บริการวิชาชีพ / ปฏิบัติการ)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {boardRM.availableProjectTemplates.slice(0, 10).map((pt) => (
                  <div
                    key={pt.template.templateId}
                    className="p-3.5 rounded-xl bg-black/35 border border-white/15 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100">{pt.template.titleTh}</span>
                        <span className="font-mono-num text-amber-300">
                          ทุน {pt.template.budgetRequired.toLocaleString()} 🪙
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        วงจร: {pt.template.loopType} · ระยะเวลาประมาณ{' '}
                        {pt.template.expectedDurationMonths} เดือน · ผลงาน:{' '}
                        {pt.template.portfolioArtifactType}
                      </div>
                      {!pt.isEligible && pt.blockersTh.length > 0 && (
                        <div className="text-[11px] text-rose-300 mt-1">
                          {pt.blockersTh.join(' · ')}
                        </div>
                      )}
                    </div>
                    {onDispatchCareerCommand && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={!pt.isEligible}
                          onClick={() =>
                            onDispatchCareerCommand('StartProfessionalProject', {
                              templateId: pt.template.templateId,
                            })
                          }
                          className={`px-3 py-1 rounded font-bold ${
                            pt.isEligible
                              ? primaryBtn
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          เริ่มต้นโครงการ
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Cross-Profession Innovation */}
            <div className="pt-3 border-t border-white/10">
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                นวัตกรรมข้ามสายวิชาชีพ (Cross-Profession Innovation Paths)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {boardRM.availableInnovations.slice(0, 8).map((inv) => (
                  <div
                    key={inv.path.pathId}
                    className="p-3.5 rounded-xl bg-black/35 border border-white/15 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100">{inv.path.titleTh}</span>
                        <span className="font-mono-num text-amber-300">
                          {(inv.path.materialCost ?? inv.path.materialCostMoney ?? 0).toLocaleString()} 🪙
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400 mt-0.5">{inv.path.descriptionTh}</p>
                      {!inv.isEligible && inv.blockersTh.length > 0 && (
                        <div className="text-[11px] text-rose-300 mt-1">
                          ต้องการความชำนาญ: {inv.blockersTh.join(' · ')}
                        </div>
                      )}
                    </div>
                    {onDispatchCareerCommand && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={!inv.isEligible}
                          onClick={() =>
                            onDispatchCareerCommand('ProposeCrossProfessionInnovation', {
                              innovationPathId: inv.path.pathId,
                            })
                          }
                          className={`px-3 py-1 rounded font-bold ${
                            inv.isEligible
                              ? primaryBtn
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          สร้างนวัตกรรมข้ามสายอาชีพ
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Portfolio Archive */}
            <div className="pt-3 border-t border-white/10">
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                แฟ้มพอร์ตโฟลิโอผลงานวิชาชีพที่ตรวจสอบได้ ({profileRM.portfolioRecords.length} ชิ้น)
              </h3>
              {profileRM.portfolioRecords.length === 0 ? (
                <div className="text-stone-400">
                  ยังไม่มีผลงานที่เสร็จสมบูรณ์ในพอร์ตโฟลิโอ เมื่อทำโครงการหรือสร้างนวัตกรรมสำเร็จ ผลงานจริงจะถูกบันทึกที่นี่
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profileRM.portfolioRecords.map((pr) => (
                    <div
                      key={pr.portfolioId}
                      className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/35 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-stone-100">{pr.titleTh}</strong>
                        <span className="font-mono-num text-emerald-300 font-bold">
                          คุณภาพ {pr.qualityScore} · ผลกระทบ {pr.impactScore}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-300">
                        ประเภท: {pr.artifactType} · ขอบเขตการมีส่วนร่วม:{' '}
                        <strong>{pr.contributionScope}</strong> (ผู้ร่วมสร้าง {pr.creatorIds.length} คน)
                      </div>
                      <div className="text-[11px] text-stone-400">{pr.summaryTh}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 5: INDEPENDENT PRACTICE, KNOWLEDGE TRANSFER & WORKPLACE RELATIONSHIPS */}
        {subTab === 'practice_and_legacy' && (
          <div className="space-y-5 text-xs">
            {/* Independent Practice / Business Accounting (Separated from Personal Money) */}
            <div className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-bold ${accentText}`}>
                    สำนักงาน / กิจการวิชาชีพอิสระ (แยกบัญชีธุรกิจออกจากเงินส่วนตัว)
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    รายรับและรายจ่ายของกิจการจะหมุนเวียนในบัญชีกิจการ (Business Cash Balance) และจะเข้ากระเป๋าเงินส่วนตัวเฉพาะเมื่อสั่งเบิกเงินปันผลเจ้าของกิจการเท่านั้น
                  </p>
                </div>
              </div>

              {profileRM.activePractice ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 font-mono-num">
                    <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
                      <div className="text-[10px] text-stone-400">ชื่อกิจการ</div>
                      <div className="font-bold text-stone-100">{profileRM.activePractice.nameTh}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
                      <div className="text-[10px] text-stone-400">เงินสดในบัญชีกิจการ</div>
                      <div className="font-bold text-amber-300">
                        {profileRM.activePractice.cashBalance.toLocaleString()} 🪙
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
                      <div className="text-[10px] text-stone-400">รายรับ / รายจ่ายกิจการต่อเดือน</div>
                      <div className="font-bold text-emerald-400">
                        +{profileRM.activePractice.monthlyRevenue} / -
                        {profileRM.activePractice.monthlyExpenses} 🪙
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-black/40 border border-white/10">
                      <div className="text-[10px] text-stone-400">ฐานลูกค้า & คุณภาพบริการ</div>
                      <div className="font-bold text-sky-300">
                        {profileRM.activePractice.clientBaseCount} ราย (คุณภาพ{' '}
                        {profileRM.activePractice.serviceQualityScore}/100)
                      </div>
                    </div>
                  </div>

                  {onDispatchCareerCommand && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onDispatchCareerCommand('ManageIndependentPractice', {
                            action: 'DRAW_OWNER_DIVIDEND',
                            amount: 200,
                          })
                        }
                        className={`px-3 py-1.5 rounded font-bold ${primaryBtn}`}
                      >
                        เบิกเงินปันผลเข้ากระเป๋าส่วนตัว (200 🪙)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onDispatchCareerCommand('ManageIndependentPractice', {
                            action: 'INVEST_CAPITAL',
                            amount: 300,
                          })
                        }
                        className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-100 font-bold"
                      >
                        โอนเงินส่วนตัวเพิ่มทุนกิจการ (300 🪙)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onDispatchCareerCommand('ManageIndependentPractice', {
                            action: 'UPGRADE_SERVICE',
                            amount: 250,
                          })
                        }
                        className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-100 font-bold"
                      >
                        ยกระดับบริการด้วยงบกิจการ (250 🪙)
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                onDispatchCareerCommand && (
                  <button
                    type="button"
                    disabled={state.character.ageMonths < 180 || state.character.stats.money < 600}
                    onClick={() =>
                      onDispatchCareerCommand('ManageIndependentPractice', {
                        action: 'FOUND_PRACTICE',
                        amount: 600,
                      })
                    }
                    className={`px-4 py-2 rounded-lg font-bold ${
                      state.character.ageMonths >= 180 && state.character.stats.money >= 600
                        ? primaryBtn
                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    เปิดสำนักงาน / กิจการวิชาชีพอิสระ (แยกทุนจดทะเบียน 600 🪙)
                  </button>
                )
              )}
            </div>

            {/* Knowledge Transfer & Mentorship Manuals */}
            <div className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-bold ${accentText}`}>
                    การถ่ายทอดองค์ความรู้ คัมภีร์วิชาชีพ และระบบพี่เลี้ยง
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    ผู้รับสืบทอดต้องใช้เวลาศึกษาและฝึกฝนจริงหลายเดือน โดยเพดานความชำนาญที่ถ่ายทอดได้จะไม่เกิน 65% (ไม่มีการเสกความชำนาญ 100% ฟรีทันที)
                  </p>
                </div>
                {onDispatchCareerCommand && (
                  <button
                    type="button"
                    onClick={() =>
                      onDispatchCareerCommand('TransferProfessionalKnowledge', {
                        mode: 'CREATE_MANUAL',
                      })
                    }
                    className={`px-3 py-1.5 rounded font-bold ${primaryBtn}`}
                  >
                    เรียบเรียงคู่มือวิชาชีพจากความชำนาญปัจจุบัน
                  </button>
                )}
              </div>

              {profileRM.knowledgeTransfers.length === 0 ? (
                <div className="text-stone-400">
                  ยังไม่มีคู่มือวิชาชีพหรือบันทึกการถ่ายทอดความรู้ (ต้องมีความชำนาญในสายอาชีพอย่างน้อย 35 จึงจะเรียบเรียงคู่มือได้)
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profileRM.knowledgeTransfers.map((tr) => (
                    <div
                      key={tr.transferId}
                      className="p-3 rounded-lg bg-black/40 border border-white/10 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-stone-100">{tr.titleTh}</div>
                        <div className="text-[11px] text-stone-400 font-mono-num mt-0.5">
                          ความคืบหน้าการศึกษา: {tr.monthsStudied} / {tr.studyMonthsRequired} เดือน ·
                          ถ่ายทอดความชำนาญแล้ว {tr.masteryTransferred} / {tr.maxTransferableMastery}
                        </div>
                      </div>
                      {onDispatchCareerCommand && tr.status !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() =>
                            onDispatchCareerCommand('TransferProfessionalKnowledge', {
                              mode: 'STUDY_MANUAL',
                              transferId: tr.transferId,
                            })
                          }
                          className="px-3 py-1 rounded bg-white/15 hover:bg-white/25 text-stone-100 font-bold self-end"
                        >
                          ศึกษาและฝึกฝนตามคู่มือ (+1 เดือน)
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Workplace Relationships */}
            <div className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-2">
              <h3 className={`text-sm font-bold ${accentText}`}>
                เครือข่ายความสัมพันธ์ในที่ทำงาน ({profileRM.workplaceRelationships.length} คน)
              </h3>
              {profileRM.workplaceRelationships.length === 0 ? (
                <div className="text-stone-400">
                  เมื่อเข้าทำงานในองค์กรหรือทำโครงการร่วมกัน ความสัมพันธ์กับพี่เลี้ยง เพื่อนร่วมงาน และคู่แข่งในสายอาชีพจะปรากฏที่นี่
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {profileRM.workplaceRelationships.map((w) => (
                    <div
                      key={w.record.relationshipKey}
                      className="p-2.5 rounded-lg bg-black/40 border border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <strong className="text-stone-100">{w.npcNameTh}</strong>{' '}
                        <span className="text-[11px] text-amber-300">({w.npcRoleLabelTh})</span>
                      </div>
                      <span className="font-mono-num text-[11px] text-stone-300">
                        ความเชื่อมั่น {w.record.trustScore} · การยอมรับฝีมือ{' '}
                        {w.record.professionalRespectScore}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 6: DEVELOPER CAREER DIAGNOSTICS */}
        {subTab === 'career_diagnostics' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 font-mono-num">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">นิยามสายอาชีพทั้งหมด</div>
                <div className="text-base font-bold text-emerald-400">
                  {diagRM.careerDefinitionCount} สายอาชีพ
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">โหนดความเชี่ยวชาญ / คุณวุฒิ</div>
                <div className="text-base font-bold text-amber-300">
                  {diagRM.specializationNodeCount} โหนด / {diagRM.qualificationDefinitionCount} คุณวุฒิ
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">แม่แบบโครงการ / นวัตกรรม</div>
                <div className="text-base font-bold text-sky-300">
                  {diagRM.projectTemplateCount} โครงการ / {diagRM.innovationPathCount} นวัตกรรม
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">สถานะ Invariants & Guards</div>
                <div
                  className={`text-sm font-bold ${
                    diagRM.invariantsValid ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {diagRM.invariantsValid ? 'VALID (100% PASS)' : 'ERROR'}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
              <div className="font-bold text-stone-100">บันทึกการทำงานของระบบอาชีพ (Recent Career Diagnostics):</div>
              {diagRM.recentDiagnostics.length === 0 ? (
                <div className="text-stone-400">ระบบทำงานปกติ ไม่มีข้อผิดพลาด</div>
              ) : (
                diagRM.recentDiagnostics.map((d) => (
                  <div
                    key={d.traceId}
                    className="p-2 rounded bg-black/40 border border-white/5 flex items-center justify-between font-mono-num text-[11px]"
                  >
                    <span>
                      [เดือน {d.worldMonth}] <strong>{d.subsystem}</strong>: {d.summaryTh}
                    </span>
                    <span className="text-stone-400">
                      {(d.entityIds || d.sourceRecordIds || []).join(', ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
