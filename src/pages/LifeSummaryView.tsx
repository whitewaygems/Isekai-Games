import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  Crown,
  Download,
  Globe,
  Home,
  RotateCcw,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import { GameState } from '../types/game';
import { DeathEngine } from '../engine/DeathEngine';
import { Phase9ReleaseEngine } from '../engine/Phase9ReleaseEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase99ProceduralNarrativeEngine } from '../engine/Phase99ProceduralNarrativeEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
import { TimeEngine } from '../engine/TimeEngine';
import {
  DynastyHistoryModal,
  SuccessorSelectionModal
} from '../components/SuccessorSelectionModal';
import { Phase104LifeChronicleModal } from '../components/Phase104Modals';

interface LifeSummaryViewProps {
  state: GameState;
  onStartNewLife: () => void;
  onReturnToMainMenu?: () => void;
  onTransferToSuccessor?: (successorNpcId: string) => void;
  onExportWorldSave?: () => void;
}

export const LifeSummaryView: React.FC<LifeSummaryViewProps> = ({
  state,
  onStartNewLife,
  onReturnToMainMenu,
  onTransferToSuccessor,
  onExportWorldSave
}) => {
  const summary = useMemo(
    () => state.lastDeathSummaryRecord || DeathEngine.buildLifeSummary(state),
    [state]
  );
  const eligibleSuccessors = useMemo(
    () => Phase97GenerationalEngine.getEligibleSuccessors(state),
    [state]
  );
  const allAchievements = useMemo(
    () => Phase9ReleaseEngine.evaluateAchievements(state),
    [state]
  );
  const unlockedAchievements = useMemo(
    () => summary.unlockedAchievements || allAchievements.filter((a) => a.unlocked),
    [summary, allAchievements]
  );
  const timelineStages = useMemo(
    () =>
      summary.lifeTimelineStages || Phase9ReleaseEngine.buildSixStageLifeTimeline(state),
    [summary, state]
  );
  const lifeTitle = useMemo(
    () => summary.lifeTitle || Phase9ReleaseEngine.deriveLifeTitle(state, allAchievements),
    [summary, state, allAchievements]
  );
  const storyJournalVM = useMemo(
    () => Phase99ProceduralNarrativeEngine.buildStoryJournalViewModel(state),
    [state]
  );

  const [showFullStoryModal, setShowFullStoryModal] = useState(false);
  const [showLifeChronicleModal, setShowLifeChronicleModal] = useState(false);
  const [showWorldImpactModal, setShowWorldImpactModal] = useState(false);
  const [showSuccessorModal, setShowSuccessorModal] = useState(false);
  const [showDynastyModal, setShowDynastyModal] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const isIsekai = summary.world === 'isekai';
  const generationNum = state.generationNumber || 1;
  const worldYear = TimeEngine.getWorldYear(state.worldMonth ?? state.tick);

  const cardSurface = isIsekai
    ? 'bg-[#1F153C]/95 border-[#7549F8]/45 text-stone-100 shadow-2xl shadow-[#7549F8]/20'
    : 'bg-[#101D43]/95 border-[#27E5FF]/45 text-slate-100 shadow-2xl shadow-[#060C1F]/80';

  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';

  const handleExportLifeRecord = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        lifeTitle,
        summary,
        timelineStages,
        unlockedAchievements,
        lifeLogCount: state.lifeLog.length,
        lifeLog: state.lifeLog.slice(0, 300)
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `one-life-record-${summary.world}-${summary.seed}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportFeedback('ส่งออกไฟล์บันทึกชีวิต (.json) สำเร็จแล้ว');
      setTimeout(() => setExportFeedback(null), 4000);
    } catch {
      setExportFeedback('ไม่สามารถส่งออกไฟล์บันทึกชีวิตได้');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <section className={`rounded-2xl border p-5 md:p-8 shadow-xl ${cardSurface}`}>
        {/* Header & Life Title Badge */}
        <div className="text-center border-b border-white/10 pb-6 mb-6">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1">
            บทสรุปของชีวิต · LIFE SUMMARY
          </div>
          <div className="text-xs text-stone-400 mb-1.5">
            จารึกบทสรุปแห่งชีวิต • รุ่นที่ {generationNum} • ปีโลกที่ {worldYear} • SEED #{summary.seed} • ระดับชะตา {summary.rarity}
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ฉายาแห่งชีวิต: {lifeTitle}</span>
          </div>
          <h2 className={`text-2xl md:text-4xl font-bold font-display mb-2 ${accentText}`}>
            {summary.name}
          </h2>
          <p className="text-sm md:text-base text-stone-200 font-medium mb-2">
            อายุขัยรวม {TimeEngine.formatLifeAgeFromParts(summary.finalAgeYears, summary.finalAgeMonths)} ·{' '}
            {summary.race} · แรงก์สูงสุด{' '}
            {summary.highestRank === 'NONE' ? 'ไร้แรงก์' : `Rank ${summary.highestRank}`}
          </p>
          <p className="text-xs md:text-sm text-rose-300 max-w-2xl mx-auto font-semibold">
            สาเหตุการเสียชีวิต: {summary.deathCause}
          </p>
          <p className="text-xs text-stone-400 italic mt-3">&ldquo;{summary.epitaph}&rdquo;</p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowLifeChronicleModal(true)}
              className="px-4 py-2 rounded-xl font-extrabold text-xs bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-200 flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>เปิดอ่านเรื่องราวชีวิตของฉันฉบับสมบูรณ์ (Life Chronicle)</span>
            </button>
          </div>
        </div>
        {showLifeChronicleModal && (
          <Phase104LifeChronicleModal
            state={state}
            onClose={() => setShowLifeChronicleModal(false)}
          />
        )}

        {/* Phase 9 Section 16: 6-Stage Chronological Life Timeline Summary */}
        <div className="mb-6 p-4 md:p-5 rounded-xl bg-black/35 border border-white/15 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 className={`text-sm md:text-base font-bold flex items-center gap-2 ${accentText}`}>
              <Clock className="w-4 h-4" />
              <span>ลำดับช่วงวัยตลอดชีวิต (6-Stage Life Timeline)</span>
            </h3>
            <span className="text-xs text-stone-400">
              บันทึกจากเหตุการณ์ที่เกิดขึ้นจริงในชีวิตนี้
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {timelineStages.map((stage) => (
              <div
                key={stage.stageKey}
                className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  stage.reached
                    ? 'bg-black/40 border-white/15 text-stone-200'
                    : 'bg-black/20 border-white/5 text-stone-500 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">{stage.stageLabelThai}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-stone-300">
                    {stage.ageRangeText}
                  </span>
                </div>
                <p className="text-stone-200 font-medium">{stage.headlineSummary}</p>
                {stage.reached && (
                  <>
                    <div className="text-[11px] text-cyan-300">
                      เส้นทาง/บทบาท: {stage.careerOrEducationNote}
                    </div>
                    {stage.keyEvents.length > 0 && (
                      <ul className="list-disc list-inside text-[11px] text-stone-300 space-y-0.5 pt-1">
                        {stage.keyEvents.slice(0, 2).map((ev, i) => (
                          <li key={i} className="truncate">
                            {ev}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Phase 9.9: Dynamic Life Chapters & Personal Main Story Journey */}
        <div className="mb-6 p-4 md:p-5 rounded-xl bg-black/35 border border-white/15 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <h3 className={`text-sm md:text-base font-bold flex items-center gap-2 ${accentText}`}>
              <BookOpen className="w-4 h-4" />
              <span>บทชีวิตเชิงพลวัตและแก่นเรื่องชีวิต (Dynamic Life Chapters)</span>
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-semibold">
              {storyJournalVM.myLifeStory.themeTh}
            </span>
          </div>
          <p className="text-xs md:text-sm text-stone-200 leading-relaxed">
            ปณิธานหลัก: {storyJournalVM.myLifeStory.ambitionTh}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {storyJournalVM.lifeChapters.map((ch) => (
              <div
                key={ch.id}
                className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">
                    {ch.titleTh}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-stone-300">
                    อายุ {ch.startAgeYears}–{ch.endAgeYears ?? summary.finalAgeYears} ปี
                  </span>
                </div>
                <p className="text-stone-300">{ch.themeTh}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Phase 9 Section 17: Condition-Verified Achievements & Life Milestones */}
        <div className="mb-6 p-4 md:p-5 rounded-xl bg-black/35 border border-white/15 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 className={`text-sm md:text-base font-bold flex items-center gap-2 ${accentText}`}>
              <Award className="w-4 h-4" />
              <span>
                ความสำเร็จที่ปลดล็อกในชีวิตนี้ ({unlockedAchievements.length}/{allAchievements.length})
              </span>
            </h3>
            <span className="text-xs text-emerald-300 font-semibold">
              ตรวจสอบจากเงื่อนไขชีวิตจริง 100%
            </span>
          </div>

          {unlockedAchievements.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/35 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-300">{ach.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                      {ach.categoryLabelThai}
                    </span>
                  </div>
                  <p className="text-stone-300 text-[11px]">{ach.description}</p>
                  {ach.unlockEvidence && (
                    <div className="text-[11px] text-amber-300 font-medium">
                      หลักฐาน: {ach.unlockEvidence}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-400">
              ชีวิตนี้สิ้นสุดลงก่อนบรรลุเงื่อนไขความสำเร็จพิเศษ
            </p>
          )}
        </div>

        {/* Core Biography Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2 text-xs md:text-sm">
            <h3 className={`font-bold ${accentText}`}>ชาติกำเนิดและเส้นทางอาชีพ</h3>
            <div>
              <span className="text-stone-400">ชาติกำเนิด: </span>
              <span className="text-stone-100">{summary.familyBackground}</span>
            </div>
            <div>
              <span className="text-stone-400">ชนชั้นทางสังคม: </span>
              <span className="text-stone-100">{summary.socialClass}</span>
            </div>
            <div>
              <span className="text-stone-400">พรสวรรค์ / พลังตื่นรู้: </span>
              <span className="text-stone-100">{summary.blessingOrPowerName}</span>
            </div>
            <div>
              <span className="text-stone-400">อาชีพสุดท้าย: </span>
              <span className="text-stone-100 font-semibold">{summary.finalCareerName}</span>
            </div>
            <div>
              <span className="text-stone-400">เส้นทางอาชีพตลอดชีวิต: </span>
              <span className="text-stone-300">{summary.careerHistory.join(' → ')}</span>
            </div>
            {isIsekai && state.previousLife && (
              <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
                <div>
                  <span className="text-stone-400">อดีตชาติก่อนเกิดใหม่: </span>
                  <span className="text-[#FFC857] font-semibold">
                    {state.previousLife.name} ({state.previousLife.occupation} · เสียชีวิตเมื่ออายุ{' '}
                    {state.previousLife.ageAtDeathYears} ปี)
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">สาเหตุการกลับชาติมาเกิด: </span>
                  <span className="text-stone-300">{state.previousLife.deathCause}</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2 text-xs md:text-sm">
            <h3 className={`font-bold ${accentText}`}>ความสัมพันธ์สำคัญในชีวิต</h3>
            <div className="space-y-1.5">
              {summary.notableRelationships.map((rel, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-1 border-b border-white/5 last:border-0"
                >
                  <div>
                    <span className="font-medium text-stone-100">{rel.name}</span>
                    <span className="text-stone-400 text-xs ml-2">
                      ({RelationshipEngine.getRoleThaiLabel(rel.role)})
                    </span>
                  </div>
                  <div className="text-xs font-mono-num">
                    <span className="text-amber-300">ความผูกพัน {rel.affection}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={rel.alive ? 'text-emerald-400' : 'text-stone-500'}>
                      {rel.alive ? 'ยังมีชีวิต' : 'ล่วงลับ'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Achievements, Turning Points, Failures, and World Impacts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 text-xs md:text-sm">
          <div className="p-4 rounded-xl bg-black/30 border border-white/10">
            <h3 className="font-bold text-emerald-400 mb-2">ความสำเร็จและเกียรติยศ</h3>
            <ul className="space-y-1 text-stone-200 list-disc list-inside">
              {summary.achievements.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-black/30 border border-white/10">
            <h3 className="font-bold text-amber-300 mb-2">เหตุการณ์พลิกชีวิต (Turning Points)</h3>
            <ul className="space-y-1 text-stone-200 list-disc list-inside">
              {summary.turningPoints.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-black/30 border border-white/10">
            <h3 className="font-bold text-rose-400 mb-2">ความล้มเหลวและบาดแผล</h3>
            <ul className="space-y-1 text-stone-300 list-disc list-inside">
              {summary.failures.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-black/30 border border-white/10">
            <h3 className="font-bold text-sky-300 mb-2">ผลกระทบต่อโลก (Butterfly Impact)</h3>
            <ul className="space-y-1 text-stone-200 list-disc list-inside">
              {summary.worldImpacts.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Phase 5: Main Story & World Situation at Death */}
        {summary.mainStorySummary && (
          <div className="p-4 md:p-5 rounded-xl bg-black/35 border border-white/15 mb-6 space-y-2 text-xs md:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <h3 className={`font-bold ${accentText}`}>
                บันทึกมหากาพย์โลก ณ วินาทีสุดท้าย: {summary.mainStorySummary.mainArcTitle}
              </h3>
              <span className="font-mono-num text-xs px-2.5 py-0.5 rounded bg-white/10 text-stone-200">
                ACT {summary.mainStorySummary.actAtDeath}/5 · {summary.mainStorySummary.statusAtDeath}
              </span>
            </div>
            {summary.mainStorySummary.endingReachedTitle ? (
              <div className="text-emerald-300 font-semibold">
                บทสรุปของโลกที่บรรลุก่อนสิ้นอายุขัย: {summary.mainStorySummary.endingReachedTitle}
              </div>
            ) : (
              <div className="text-amber-300 font-semibold">
                สถานะเนื้อเรื่องหลักเมื่อเสียชีวิต: เนื้อเรื่องของโลกยังคงดำเนินต่อไปโดยตัวละครอื่นหลังจากคุณจากไป
              </div>
            )}
            <div className="text-stone-200">
              <span className="text-stone-400">บทบาทของคุณต่อชะตาโลก: </span>
              {summary.mainStorySummary.playerParticipationText}
            </div>
            <div className="text-stone-300">
              <span className="text-stone-400">สภาพการณ์ของโลกเมื่อสิ้นสุดชีวิต: </span>
              {summary.mainStorySummary.worldSituationAtDeath}
            </div>
          </div>
        )}

        {/* Phase 6: Advanced Life, Career, Family, Wealth & Inheritance Summary */}
        {summary.phase6Summary && (
          <div className="p-4 md:p-5 rounded-xl bg-black/35 border border-white/15 mb-6 space-y-3 text-xs md:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <h3 className={`font-bold ${accentText}`}>
                บทสรุปวิถีชีวิต สังคม ทรัพย์สิน และมรดกตระกูล (Life Biography)
              </h3>
              <span className="font-mono-num text-xs px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                มูลค่าทรัพย์สินสุทธิ (Net Worth): {summary.phase6Summary.netWorthAtDeath.toLocaleString()}{' '}
                {summary.phase6Summary.currencyName}
              </span>
            </div>

            <p className="text-stone-200 italic leading-relaxed">
              &ldquo;{summary.phase6Summary.narrativeBiography}&rdquo;
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 space-y-1">
                <div>
                  <span className="text-stone-400">ระดับการศึกษาสูงสุด: </span>
                  <span className="text-stone-100 font-semibold">
                    {summary.phase6Summary.educationSummary}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">ตำแหน่งสูงสุดในสายอาชีพ: </span>
                  <span className="text-stone-100 font-semibold">
                    {summary.phase6Summary.careerLevelSummary}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">ชนชั้นทางสังคมสุดท้าย: </span>
                  <span className="text-stone-100 font-semibold">
                    {summary.phase6Summary.socialClassAtDeath}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-black/30 border border-white/10 space-y-1">
                <div>
                  <span className="text-stone-400">คู่สมรสและครอบครัว: </span>
                  <span className="text-stone-100 font-semibold">
                    {summary.phase6Summary.spouseName || 'ครองโสด'} · บุตร{' '}
                    {summary.phase6Summary.childrenNames.length} คน
                    {summary.phase6Summary.childrenNames.length > 0
                      ? ` (${summary.phase6Summary.childrenNames.join(', ')})`
                      : ''}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">กิจการที่ก่อตั้ง: </span>
                  <span className="text-stone-100">
                    {summary.phase6Summary.businessesOwned.length > 0
                      ? summary.phase6Summary.businessesOwned.join(', ')
                      : 'ไม่มีกิจการส่วนตัว'}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">เป้าหมายชีวิตที่บรรลุ (Life Goals): </span>
                  <span className="text-emerald-300 font-semibold">
                    {summary.phase6Summary.completedLifeGoals.length > 0
                      ? summary.phase6Summary.completedLifeGoals.join(' · ')
                      : 'ใช้ชีวิตตามวิถีธรรมชาติ'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
              <strong>การจัดการมรดกและหนี้สินเมื่อสิ้นอายุขัย: </strong>
              {summary.phase6Summary.inheritanceSummary}
            </div>
          </div>
        )}

        {/* Final Stats Summary */}
        <div className="grid grid-cols-3 sm:grid-cols-8 gap-2 p-3 rounded-xl bg-black/40 border border-white/10 text-center text-xs mb-6">
          <div>
            <div className="text-stone-400">STR</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.str.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">AGI</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.agi.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">VIT</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.vit.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">INT</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.int.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">SENSE</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.sense.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">{isIsekai ? 'MANA' : 'ETHER'}</div>
            <div className="font-mono-num font-bold text-stone-100">
              {summary.finalStats.mana.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">ชื่อเสียง</div>
            <div className="font-mono-num font-bold text-stone-100">
              {Math.round(summary.finalStats.fame)}
            </div>
          </div>
          <div>
            <div className="text-stone-400">ทรัพย์สิน</div>
            <div className="font-mono-num font-bold text-amber-300">
              {summary.finalStats.money.toLocaleString()}
            </div>
          </div>
        </div>

        {exportFeedback && (
          <div className="mb-4 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs text-center font-semibold">
            {exportFeedback}
          </div>
        )}

        {/* Phase 9.7A Section 3: Primary Generational Continuation Card */}
        <div
          className={`mb-4 p-4 rounded-2xl border ${
            eligibleSuccessors.length > 0
              ? isIsekai
                ? 'bg-[#2A195C]/70 border-[#FFC857]/55'
                : 'bg-[#10295A]/75 border-[#27E5FF]/55'
              : 'bg-black/30 border-white/15'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-white flex items-center gap-2">
                <Users className={`w-4 h-4 ${accentText}`} />
                <span>
                  1. เล่นต่อเป็นลูกหลานในโลกเดิม ({eligibleSuccessors.length} ผู้สืบทอดที่ยังมีชีวิต)
                </span>
              </div>
              {eligibleSuccessors.length > 0 ? (
                <p className="text-xs text-stone-300">
                  พบลูกหลานสายตรงที่ยังมีชีวิตอยู่ในโลกนี้ สามารถส่งต่อการควบคุมไปยังรุ่นที่{' '}
                  {generationNum + 1} โดยรักษาโลก ประวัติศาสตร์ NPC องค์กร เศรษฐกิจ และการเมืองไว้ทั้งหมด
                </p>
              ) : (
                <p className="text-xs text-stone-400">
                  ไม่มีลูกหลานสายตรงที่ยังมีชีวิตอยู่ในโลกนี้ ระบบจะไม่สร้างผู้สืบทอดปลอม คุณสามารถจบชีวิตและกลับหน้าแรกได้ตามปกติ
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={eligibleSuccessors.length === 0 || !onTransferToSuccessor}
              onClick={() => setShowSuccessorModal(true)}
              className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shrink-0 transition-all ${
                eligibleSuccessors.length > 0 && onTransferToSuccessor
                  ? isIsekai
                    ? 'bg-gradient-to-r from-[#FFC857] to-[#FFAE34] text-[#221404] hover:brightness-105 cursor-pointer shadow-lg'
                    : 'bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] hover:brightness-105 cursor-pointer shadow-lg'
                  : 'bg-white/10 text-stone-400 border border-white/10 cursor-not-allowed'
              }`}
            >
              {eligibleSuccessors.length > 0
                ? 'เลือกผู้สืบทอดเพื่อเล่นต่อ'
                : 'ไม่มีผู้สืบทอดสายตรง'}
            </button>
          </div>
        </div>

        {/* Phase 9.7A Section 3: Required Death Summary Options (2-5) + World Impact & New Life */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 mb-3">
          <button
            type="button"
            onClick={() => setShowFullStoryModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-white/15 text-stone-100 text-xs font-semibold transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
            <span>ดูประวัติชีวิต</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDynastyModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-white/15 text-stone-100 text-xs font-semibold transition cursor-pointer"
          >
            <Crown className="w-4 h-4 text-amber-300 shrink-0" />
            <span>ดูประวัติตระกูล</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWorldImpactModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-white/15 text-stone-100 text-xs font-semibold transition cursor-pointer"
          >
            <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>ดูผลกระทบต่อโลก</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onExportWorldSave) {
                onExportWorldSave();
              } else {
                handleExportLifeRecord();
              }
            }}
            className="flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-white/15 text-stone-100 text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>ส่งออกไฟล์เซฟ</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {onReturnToMainMenu && (
            <button
              type="button"
              onClick={onReturnToMainMenu}
              className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-sm font-bold transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>จบชีวิตและกลับหน้าแรก</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNewLife}
            className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm md:text-base font-bold transition-colors cursor-pointer ${
              !onReturnToMainMenu ? 'sm:col-span-2' : ''
            } ${
              isIsekai
                ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>เริ่มชีวิตใหม่</span>
          </button>
        </div>
      </section>

      {/* Phase 9.7A Modal: เลือกผู้สืบทอด (Successor Selection) */}
      <SuccessorSelectionModal
        isOpen={showSuccessorModal}
        state={state}
        candidates={eligibleSuccessors}
        onClose={() => setShowSuccessorModal(false)}
        onConfirmTransfer={(successorNpcId) => {
          setShowSuccessorModal(false);
          onTransferToSuccessor?.(successorNpcId);
        }}
      />

      {/* Phase 9.7A Modal: ดูประวัติตระกูล (Dynasty History) */}
      <DynastyHistoryModal
        isOpen={showDynastyModal}
        state={state}
        livingDescendants={eligibleSuccessors}
        onClose={() => setShowDynastyModal(false)}
      />

      {/* Modal 1: อ่านเรื่องราวชีวิตทั้งหมด (Full Life Log Reader) */}
      {showFullStoryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowFullStoryModal(false)}
        >
          <div
            className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-2xl w-full p-5 max-h-[85vh] flex flex-col shadow-2xl text-stone-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
              <div>
                <h3 className="text-base font-bold text-amber-300">
                  บันทึกเรื่องราวชีวิตทั้งหมดของ {summary.name}
                </h3>
                <p className="text-xs text-stone-400">
                  รวมบันทึกเหตุการณ์ตลอดชีวิต {state.lifeLog.length} รายการ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFullStoryModal(false)}
                className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {state.lifeLog.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-xl bg-stone-950/85 border border-stone-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-stone-400">
                    <span className="font-bold text-amber-300">
                      อายุ {entry.ageYears} ปี เดือนที่{' '}
                      {TimeEngine.getDisplayMonth(entry.ageYears * 12 + entry.ageMonths)}
                    </span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-stone-800">
                      {entry.category}
                    </span>
                  </div>
                  <div className="font-semibold text-stone-100">{entry.title}</div>
                  <div className="text-stone-300 leading-relaxed">{entry.detail}</div>
                  {entry.decisionText && (
                    <div className="text-cyan-300 text-[11px]">
                      การตัดสินใจ: {entry.decisionText}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: ดูผลกระทบที่มีต่อโลก (World & Causal Impact Reader) */}
      {showWorldImpactModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowWorldImpactModal(false)}
        >
          <div
            className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-2xl w-full p-5 max-h-[85vh] flex flex-col shadow-2xl text-stone-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
              <div>
                <h3 className="text-base font-bold text-cyan-300">
                  ผลกระทบที่มีต่อโลกและประวัติศาสตร์ (Butterfly & Causal Impact)
                </h3>
                <p className="text-xs text-stone-400">
                  สถานะโลกสุดท้าย: เสถียรภาพ {state.world.stability}% • เศรษฐกิจ {state.world.economy}% • ภัยคุกคาม{' '}
                  {state.world.threatLevel}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWorldImpactModal(false)}
                className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1 text-xs">
              <div className="p-3.5 rounded-xl bg-stone-950/90 border border-stone-800 space-y-1.5">
                <div className="font-bold text-amber-300">ผลกระทบหลักต่อโลก (World Impacts)</div>
                <ul className="list-disc list-inside space-y-1 text-stone-200">
                  {summary.worldImpacts.map((imp, idx) => (
                    <li key={idx}>{imp}</li>
                  ))}
                </ul>
              </div>

              {(state.causalConsequenceLedger || []).length > 0 && (
                <div className="p-3.5 rounded-xl bg-stone-950/90 border border-stone-800 space-y-2">
                  <div className="font-bold text-cyan-300">
                    บันทึกสายโซ่ผลลัพธ์จากการตัดสินใจ (Causal Consequence Ledger)
                  </div>
                  {(state.causalConsequenceLedger || []).map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-lg bg-stone-900 border border-stone-800 space-y-0.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-stone-400">
                        <span>ต้นเหตุ: {c.sourceEventTitle}</span>
                        <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300">
                          {c.status}
                        </span>
                      </div>
                      <div className="text-stone-100 font-medium">{c.summary}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
