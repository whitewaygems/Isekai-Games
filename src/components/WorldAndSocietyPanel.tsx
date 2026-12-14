import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import { EngineCommandType } from '../engine2/types';
import { buildWorldAndSocietyReadModel } from '../engine2/society/SocietyReadModelsAndTools';

export interface WorldAndSocietyCallbacks {
  onDispatchSocietyCommand?: (
    commandType: EngineCommandType,
    payload: Record<string, unknown>
  ) => void;
}

interface WorldAndSocietyPanelProps extends WorldAndSocietyCallbacks {
  state: GameState;
}

type SocietyCategoryKey =
  | 'currentRegion'
  | 'lifestyle'
  | 'communities'
  | 'educationInstitutions'
  | 'institutionsAndServices'
  | 'activitiesAndFestivals'
  | 'accessibleOpportunities'
  | 'knownCultures'
  | 'localHistory';

const CATEGORY_TABS: Array<{ id: SocietyCategoryKey; label: string }> = [
  { id: 'currentRegion', label: 'ภูมิภาคปัจจุบัน' },
  { id: 'lifestyle', label: 'วิถีชีวิต' },
  { id: 'communities', label: 'ชุมชน' },
  { id: 'educationInstitutions', label: 'สถานศึกษา' },
  { id: 'institutionsAndServices', label: 'สถาบันและบริการ' },
  { id: 'activitiesAndFestivals', label: 'กิจกรรม' },
  { id: 'accessibleOpportunities', label: 'โอกาสที่เข้าถึงได้' },
  { id: 'knownCultures', label: 'วัฒนธรรมที่รู้จัก' },
  { id: 'localHistory', label: 'ประวัติศาสตร์ท้องถิ่น' }
];

/**
 * Phase 11.3 Section 41 — Read-only "โลกและสังคม" Secondary Panel.
 * Strictly reads from buildWorldAndSocietyReadModel(state) with ZERO state/NPC/event creation on render.
 * All player actions route through SimulationKernel2 commands via onDispatchSocietyCommand.
 */
export const WorldAndSocietyPanel: React.FC<WorldAndSocietyPanelProps> = ({
  state,
  onDispatchSocietyCommand
}) => {
  const [activeCategory, setActiveCategory] = useState<SocietyCategoryKey>('currentRegion');
  const isIsekai = state.character.world === 'isekai';
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';

  // Strictly read-only projection — NEVER mutates state or RNG!
  const model = useMemo(() => buildWorldAndSocietyReadModel(state), [state]);

  const accentText = isIsekai ? 'text-amber-300' : 'text-cyan-300';
  const activeBtn = isIsekai
    ? 'bg-amber-600 text-white border border-amber-400'
    : 'bg-cyan-600 text-white border border-cyan-400';

  const curReg = model.currentRegionProfile;
  const currentRegionSummary = model.allKnownRegions.find((r) => r.isCurrent);
  const relocationTargets = model.allKnownRegions.filter((r) => !r.isCurrent);

  return (
    <div className="space-y-4">
      {/* Header Summary */}
      <div className="p-3.5 rounded-xl bg-black/35 border border-white/15 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-stone-400">
              โลกและสังคม · เดือนโลกที่ {model.worldMonth}
            </div>
            <h3 className={`text-sm font-bold ${accentText}`}>
              {model.currentRegionNameTh}
            </h3>
          </div>
          {model.hunterTransitionStageTh && (
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">
              {model.hunterTransitionStageTh}
            </span>
          )}
        </div>
        <p className="text-xs text-stone-300">{model.lifestyleSummaryTh}</p>

        {/* 9 Section 41 Category Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                activeCategory === tab.id
                  ? activeBtn
                  : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. ภูมิภาคปัจจุบัน */}
      {activeCategory === 'currentRegion' && (
        <div className="space-y-3 text-xs">
          {curReg && (
            <div className="p-3.5 rounded-xl bg-black/30 border border-white/15 space-y-2.5">
              <div className="font-bold text-stone-100">
                ข้อมูลภูมิภาคปัจจุบัน (คำนวณจากสถาบัน โครงการ และตลาดจริง)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">การเข้าถึงการศึกษา</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.educationAccess}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">ความปลอดภัย</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.safetyAccess}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">ดัชนีค่าครองชีพ</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.costOfLivingIndex.toFixed(2)}x</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">ความเคลื่อนไหวสังคม</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.socialMobilityIndex}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">สาธารณสุข</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.healthcareAccess}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">โครงสร้างพื้นฐาน</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.infrastructureAccess}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">การคมนาคม</div>
                  <div className="font-mono-num font-bold text-stone-100">{curReg.transportAccess}/100</div>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[10px] text-stone-400">ประชากรท้องถิ่น</div>
                  <div className="font-mono-num font-bold text-stone-100">
                    {(currentRegionSummary?.populationTotal || 0).toLocaleString()} คน
                  </div>
                </div>
              </div>
            </div>
          )}

          {relocationTargets.length > 0 && (
            <div className="p-3.5 rounded-xl bg-black/30 border border-white/15 space-y-2">
              <div className="font-bold text-stone-100">เส้นทางย้ายถิ่นฐานสู่ภูมิภาคอื่น</div>
              <div className="space-y-2">
                {relocationTargets.map((opt) => (
                  <div
                    key={opt.regionId}
                    className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-stone-100">{opt.regionNameTh}</div>
                      <div className="text-[11px] text-stone-400">
                        การศึกษา {opt.educationAccess} · สาธารณสุข {opt.healthcareAccess} · เดินทาง {opt.travelMonths} เดือน ({opt.travelCostMoney} หน่วย)
                      </div>
                    </div>
                    {onDispatchSocietyCommand && (
                      <button
                        type="button"
                        onClick={() =>
                          onDispatchSocietyCommand('RelocateToRegion', {
                            destinationRegionId: opt.regionId,
                            reason: 'CAREER_OPPORTUNITY'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold"
                      >
                        ย้ายถิ่นฐาน
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. วิถีชีวิต */}
      {activeCategory === 'lifestyle' && (
        <div className="p-3.5 rounded-xl bg-black/30 border border-white/15 space-y-3 text-xs">
          <div className="font-bold text-stone-100">{model.lifestyleSummaryTh}</div>
          {curReg && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-stone-400">ความไว้วางใจในชุมชน / การมีส่วนร่วม</div>
                <div className="font-semibold text-stone-100 mt-0.5">
                  ความไว้วางใจ {curReg.derivedIndicators.communityTrust}/100 · การมีส่วนร่วม {curReg.derivedIndicators.socialParticipation}/100
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[10px] text-stone-400">ที่อยู่อาศัยและแรงกดดันเศรษฐกิจ</div>
                <div className="font-semibold text-stone-100 mt-0.5">
                  ความหนาแน่น {curReg.housingOccupancy}/{curReg.housingCapacity} · แรงกดดัน {curReg.derivedIndicators.economicPressure}/100
                </div>
              </div>
            </div>
          )}
          {model.publicOpinions.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-stone-300">แนวโน้มความคิดเห็นสาธารณะในพื้นที่</div>
              {model.publicOpinions.map((op) => (
                <div key={op.opinionId} className="p-2 rounded-lg bg-white/5 border border-white/10 text-[11px]">
                  <div className="flex justify-between font-semibold text-stone-100">
                    <span>{op.topicLabelTh}</span>
                    <span className="font-mono-num">
                      สนับสนุน {op.supportPct}% · กลาง {op.neutralPct}% · คัดค้าน {op.opposePct}%
                    </span>
                  </div>
                  <div className="text-stone-400 mt-0.5">{op.lastCauseSummaryTh}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. ชุมชน */}
      {activeCategory === 'communities' && (
        <div className="space-y-2.5 text-xs">
          {model.communities.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีข้อมูลชุมชนที่เปิดเผยในภูมิภาคนี้
            </div>
          ) : (
            model.communities.map((c) => {
              const isMember = c.memberIds.includes(playerId);
              return (
                <div
                  key={c.communityId}
                  className="p-3 rounded-xl bg-black/30 border border-white/15 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-stone-100">{c.nameTh}</div>
                    <div className="text-[11px] text-stone-400">
                      สมาชิก {c.memberIds.length + c.aggregateMemberCount} คน · ความไว้วางใจ {c.communityTrust}/100 · โครงการเปิดอยู่ {c.activeProjectIds.length}
                    </div>
                  </div>
                  {onDispatchSocietyCommand && (
                    <button
                      type="button"
                      disabled={isMember}
                      onClick={() =>
                        onDispatchSocietyCommand('JoinCommunity', { communityId: c.communityId })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        isMember
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {isMember ? 'เป็นสมาชิกแล้ว' : 'เข้าร่วมชุมชน'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 4. สถานศึกษา */}
      {activeCategory === 'educationInstitutions' && (
        <div className="space-y-2.5 text-xs">
          {model.educationInstitutions.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ภูมิภาคนี้ยังไม่มีสถานศึกษาที่เปิดทำการอย่างเป็นทางการ คุณสามารถสนับสนุนโครงการก่อสร้างหรือย้ายถิ่นเพื่อศึกษาได้
            </div>
          ) : (
            model.educationInstitutions.map((inst) => {
              const seatsAvailable = Math.max(0, inst.capacity - (inst.enrolledActorIds.length + inst.aggregateEnrolledCount));
              const isEnrolled = inst.enrolledActorIds.includes(playerId);
              return (
                <div
                  key={inst.institutionId}
                  className="p-3 rounded-xl bg-black/30 border border-white/15 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-stone-100">{inst.nameTh}</div>
                    <div className="text-[11px] text-stone-400">
                      ที่นั่งว่าง {seatsAvailable}/{inst.capacity} · ค่าธรรมเนียม {inst.admissionRules.tuitionFee} หน่วย · คุณภาพ {inst.qualityScore}/100
                    </div>
                  </div>
                  {onDispatchSocietyCommand && (
                    <button
                      type="button"
                      disabled={isEnrolled || seatsAvailable <= 0}
                      onClick={() =>
                        onDispatchSocietyCommand('EnrollInInstitution', {
                          institutionId: inst.institutionId
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        isEnrolled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                          : seatsAvailable <= 0
                          ? 'bg-stone-700 text-stone-400 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {isEnrolled ? 'ลงทะเบียนแล้ว' : seatsAvailable <= 0 ? 'ที่นั่งเต็ม' : 'สมัครเข้าศึกษา'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 5. สถาบันและบริการ */}
      {activeCategory === 'institutionsAndServices' && (
        <div className="space-y-2.5 text-xs">
          {model.otherInstitutions.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีสถาบันบริการสาธารณะอื่นที่เปิดดำเนินการในพื้นที่นี้
            </div>
          ) : (
            model.otherInstitutions.map((inst) => (
              <div
                key={inst.institutionId}
                className="p-3 rounded-xl bg-black/30 border border-white/15 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-stone-100">{inst.nameTh}</div>
                  <div className="text-[11px] text-stone-400">
                    สถานะ: {inst.lifecycleStatus} · ความจุ {inst.capacity} · คุณภาพบริการ {inst.qualityScore}/100
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 6. กิจกรรม */}
      {activeCategory === 'activitiesAndFestivals' && (
        <div className="space-y-2.5 text-xs">
          {model.upcomingFestivals.map((fest) => (
            <div
              key={fest.festivalId}
              className="p-3 rounded-xl bg-black/30 border border-white/15 flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <div className="font-bold text-stone-100">{fest.nameTh}</div>
                <div className="text-[11px] text-stone-400">
                  จัดประจำเดือนที่ {fest.monthOfYear} ของปี · {fest.socialPurposeTh}
                </div>
              </div>
              {onDispatchSocietyCommand && fest.canParticipateThisMonth && (
                <button
                  type="button"
                  disabled={fest.alreadyParticipatedThisYear}
                  onClick={() =>
                    onDispatchSocietyCommand('ParticipateFestival', {
                      festivalId: fest.festivalId
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    fest.alreadyParticipatedThisYear
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : 'bg-amber-600 hover:bg-amber-500 text-white'
                  }`}
                >
                  {fest.alreadyParticipatedThisYear ? 'เข้าร่วมแล้วปีนี้' : 'เข้าร่วมเทศกาล'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 7. โอกาสที่เข้าถึงได้ */}
      {activeCategory === 'accessibleOpportunities' && (
        <div className="space-y-3 text-xs">
          {/* Scholarships */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/15 space-y-2">
            <div className="font-bold text-stone-100">ทุนการศึกษาที่เปิดรับสมัคร</div>
            {model.openScholarships.length === 0 ? (
              <div className="text-stone-400">ขณะนี้ยังไม่มีทุนการศึกษาที่เปิดรับในรอบนี้</div>
            ) : (
              model.openScholarships.map((s) => {
                const applied = s.applicantIds.includes(playerId) || s.awardedRecipientIds.includes(playerId);
                return (
                  <div
                    key={s.scholarshipId}
                    className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-stone-100">{s.titleTh}</div>
                      <div className="text-[11px] text-stone-400">
                        ว่าง {s.availablePlaces} ทุน · ปิดรับเดือนที่ {s.applicationCloseMonth} · {s.benefitsTh}
                      </div>
                    </div>
                    {onDispatchSocietyCommand && (
                      <button
                        type="button"
                        disabled={applied}
                        onClick={() =>
                          onDispatchSocietyCommand('ApplyForScholarship', {
                            scholarshipId: s.scholarshipId
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                          applied
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                            : 'bg-sky-600 hover:bg-sky-500 text-white'
                        }`}
                      >
                        {applied ? 'ส่งใบสมัครแล้ว' : 'สมัครรับทุน'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Community Projects */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/15 space-y-2">
            <div className="font-bold text-stone-100">โครงการพัฒนาชุมชนที่ร่วมสนับสนุนได้</div>
            {model.activeProjects.length === 0 ? (
              <div className="text-stone-400">ยังไม่มีโครงการชุมชนที่กำลังระดมทุนในขณะนี้</div>
            ) : (
              model.activeProjects.map((p) => (
                <div
                  key={p.projectId}
                  className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-stone-100">{p.nameTh}</div>
                    <div className="text-[11px] text-stone-400">
                      สถานะ: {p.status} · งบ {p.fundedBudget.toLocaleString()}/{p.requiredBudget.toLocaleString()} · คืบหน้า {p.progress}%
                    </div>
                  </div>
                  {onDispatchSocietyCommand && (
                    <button
                      type="button"
                      onClick={() =>
                        onDispatchSocietyCommand('SupportCommunityProject', {
                          projectId: p.projectId,
                          amount: 100
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold"
                    >
                      สนับสนุน 100 หน่วย
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Social Mobility Pathways */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/15 space-y-2">
            <div className="font-bold text-stone-100">เส้นทางพัฒนาบทบาทและสถานะทางสังคม</div>
            {model.accessibleMobilityPathways.map((path) => (
              <div
                key={path.pathwayId}
                className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-stone-100">
                    {path.nameTh} ({path.progress}%)
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {path.descriptionTh} · {path.reasonTh}
                  </div>
                </div>
                {onDispatchSocietyCommand && (
                  <button
                    type="button"
                    disabled={!path.eligibleNow}
                    onClick={() =>
                      onDispatchSocietyCommand('PursueSocialMobilityStep', {
                        pathwayId: path.pathwayId
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      path.eligibleNow
                        ? 'bg-violet-600 hover:bg-violet-500 text-white'
                        : 'bg-stone-700 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    ดำเนินการขั้นต่อไป
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. วัฒนธรรมที่รู้จัก */}
      {activeCategory === 'knownCultures' && (
        <div className="space-y-2.5 text-xs">
          {model.knownCultures.map((c) => (
            <div
              key={c.cultureId}
              className="p-3 rounded-xl bg-black/30 border border-white/15 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-stone-100">{c.nameTh}</span>
                <span className="font-mono-num text-[11px] text-stone-300">
                  ความคุ้นเคย {c.familiarity}%
                </span>
              </div>
              <div className="text-[11px] text-stone-400">{c.historicalOriginsTh}</div>
              <div className="text-[11px] text-stone-300">ธรรมเนียมครอบครัว: {c.familyCustomsTh}</div>
            </div>
          ))}
        </div>
      )}

      {/* 9. ประวัติศาสตร์ท้องถิ่น */}
      {activeCategory === 'localHistory' && (
        <div className="space-y-2 text-xs">
          {model.localHistory.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีบันทึกประวัติศาสตร์ท้องถิ่นใหม่ในภูมิภาคนี้
            </div>
          ) : (
            model.localHistory.map((h) => (
              <div
                key={h.recordId}
                className="p-3 rounded-xl bg-black/30 border border-white/15 space-y-1"
              >
                <div className="text-[10px] text-stone-400">
                  เดือนโลกที่ {h.worldMonth} · {h.category}
                </div>
                <div className="text-stone-100">{h.summaryTh}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
