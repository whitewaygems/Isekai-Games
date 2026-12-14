import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Crown,
  Dna,
  GraduationCap,
  ScrollText,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  FamilyArchiveCategory,
  GameState,
  MentorshipDiscipline,
} from '../types/game';
import {
  ARCHIVE_CATEGORY_LABELS_THAI,
  MENTORSHIP_DISCIPLINE_LABELS_THAI,
  Phase97DKnowledgeEngine,
} from '../engine/Phase97DKnowledgeEngine';
import { TimeEngine } from '../engine/TimeEngine';

export interface Phase97DKnowledgeCallbacks {
  onAuthorArchive?: (params: {
    sourceSkillId?: string;
    category?: FamilyArchiveCategory;
    customTitleThai?: string;
  }) => void;
  onStudyArchive?: (archiveId: string) => void;
  onStartMentorship?: (
    apprenticeNpcId: string,
    discipline: MentorshipDiscipline,
    targetSkillId?: string
  ) => void;
  onEndMentorship?: (mentorshipId: string) => void;
  onConsecrateHeirloom?: (
    itemId: string,
    customTitleThai?: string,
    inscriptionThai?: string
  ) => void;
  onBestowHeirloom?: (heirloomId: string, recipientNpcId: string) => void;
  onDesignateHeirloomRecipient?: (heirloomId: string, recipientNpcId: string | null) => void;
}

interface Phase97DKnowledgePanelProps extends Phase97DKnowledgeCallbacks {
  state: GameState;
  canManage: boolean;
}

type KnowledgeSubTab = 'archive' | 'mentorship' | 'heirlooms' | 'talents';

export const Phase97DKnowledgePanel: React.FC<Phase97DKnowledgePanelProps> = ({
  state,
  canManage,
  onAuthorArchive,
  onStudyArchive,
  onStartMentorship,
  onEndMentorship,
  onConsecrateHeirloom,
  onBestowHeirloom,
  onDesignateHeirloomRecipient,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const overview = useMemo(() => Phase97DKnowledgeEngine.buildKnowledgeOverview(state), [state]);

  const [subTab, setSubTab] = useState<KnowledgeSubTab>('archive');

  // Author archive form state
  const [authorMode, setAuthorMode] = useState<'skill' | 'treatise'>('skill');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<FamilyArchiveCategory>(
    isIsekai ? 'SCHOLAR_TREATISE' : 'HUNTER_INTEL_DOSSIER'
  );
  const [customArchiveTitle, setCustomArchiveTitle] = useState('');

  // Mentorship form state
  const [selectedApprenticeId, setSelectedApprenticeId] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<MentorshipDiscipline>('STUDY');
  const [selectedMentorSkillId, setSelectedMentorSkillId] = useState('');

  // Heirloom consecration form state
  const [selectedItemId, setSelectedItemId] = useState('');
  const [heirloomTitle, setHeirloomTitle] = useState('');
  const [heirloomInscription, setHeirloomInscription] = useState('');
  const [bestowTargetByHeirloom, setBestowTargetByHeirloom] = useState<Record<string, string>>({});

  const livingFamilyTargets = useMemo(
    () =>
      (state.npcs || []).filter(
        (n) =>
          n.alive &&
          TimeEngine.getAgeYears(n.ageMonths) >= 12 &&
          (n.role === 'child' ||
            n.role === 'spouse' ||
            n.role === 'sibling' ||
            Boolean(state.dynastyOverview?.membersById?.[n.id]))
      ),
    [state.npcs, state.dynastyOverview]
  );

  const playerTeachableSkills = useMemo(
    () =>
      (state.character.skills || []).filter(
        (s) => s.level >= 2 || (typeof s.mastery === 'number' && s.mastery >= 35)
      ),
    [state.character.skills]
  );

  const borderAccent = isIsekai ? 'border-[#FFC857]/35' : 'border-[#27E5FF]/35';
  const headerAccent = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const activeTabBtn = isIsekai
    ? 'bg-[#FFC857]/20 text-[#FFC857] border-[#FFC857]/55'
    : 'bg-[#27E5FF]/20 text-[#27E5FF] border-[#27E5FF]/55';

  const treatiseCategories: FamilyArchiveCategory[] = isIsekai
    ? ['SCHOLAR_TREATISE', 'MARTIAL_MANUAL', 'CRAFT_BLUEPRINT', 'BLESSING_CHRONICLE']
    : ['HUNTER_INTEL_DOSSIER', 'SCHOLAR_TREATISE', 'MARTIAL_MANUAL', 'CRAFT_BLUEPRINT'];

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl bg-black/35 border ${borderAccent} space-y-3 text-xs`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className={`w-4 h-4 ${headerAccent}`} />
          <div>
            <h4 className={`font-extrabold text-sm ${headerAccent}`}>
              คลังความรู้ ศิษย์-อาจารย์ สมบัติตระกูล และพรสวรรค์สายเลือด
            </h4>
            <p className="text-[11px] text-stone-400">
              ตำรา {overview.archiveVolumes.length} เล่ม · ศิษย์/อาจารย์ที่ฝึกอยู่{' '}
              {overview.activeMentorshipsAsMentor.length + overview.activeMentorshipsAsApprentice.length}{' '}
              · สมบัติประจำตระกูล {overview.heirlooms.length} ชิ้น
            </p>
          </div>
        </div>
      </div>

      {/* 4 Mobile-Portrait-Safe Sub-tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {(
          [
            { id: 'archive', label: `คลังตำรา (${overview.archiveVolumes.length})`, icon: ScrollText },
            {
              id: 'mentorship',
              label: `ถ่ายทอดวิชา (${overview.activeMentorshipsAsMentor.length + overview.activeMentorshipsAsApprentice.length})`,
              icon: GraduationCap,
            },
            { id: 'heirlooms', label: `สมบัติตระกูล (${overview.heirlooms.length})`, icon: Crown },
            { id: 'talents', label: 'สายเลือด/พรสวรรค์', icon: Dna },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[36px] px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                isActive
                  ? activeTabBtn
                  : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: FAMILY KNOWLEDGE ARCHIVE */}
      {subTab === 'archive' && (
        <div className="space-y-3">
          {canManage && onAuthorArchive && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
              <div className="font-bold text-stone-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>จารึกตำรา / แฟ้มข้อมูลเข้าคลังความรู้ประจำตระกูล</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuthorMode('skill')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    authorMode === 'skill'
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-black/30 border-white/10 text-stone-400'
                  }`}
                >
                  จากทักษะที่เชี่ยวชาญ ({overview.eligibleSkillsToAuthor.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAuthorMode('treatise')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    authorMode === 'treatise'
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-black/30 border-white/10 text-stone-400'
                  }`}
                >
                  {isIsekai ? 'บันทึกวิชาการ / พรศักดิ์สิทธิ์' : 'แฟ้มข้อมูลเกต / คู่มือ'}
                </button>
              </div>

              {authorMode === 'skill' ? (
                <div className="space-y-2">
                  {overview.eligibleSkillsToAuthor.length === 0 ? (
                    <div className="text-[11px] text-stone-400">
                      ต้องมีทักษะระดับ Lv.3 หรือความเชี่ยวชาญ 55% ขึ้นไปจึงจะเขียนตำราถ่ายทอดได้
                    </div>
                  ) : (
                    <>
                      <select
                        value={selectedSkillId}
                        onChange={(e) => setSelectedSkillId(e.target.value)}
                        className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                      >
                        <option value="">-- เลือกทักษะที่จะเขียนตำรา --</option>
                        {overview.eligibleSkillsToAuthor.map((sk) => (
                          <option
                            key={sk.skillId}
                            value={sk.skillId}
                            disabled={sk.alreadyAuthoredByPlayer}
                          >
                            {sk.skillName} (Lv.{sk.level} · {sk.mastery}%)
                            {sk.alreadyAuthoredByPlayer ? ' [บันทึกแล้ว]' : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={customArchiveTitle}
                        onChange={(e) => setCustomArchiveTitle(e.target.value)}
                        placeholder="ตั้งชื่อตำราเอง (ไม่ระบุจะตั้งให้อัตโนมัติ)"
                        className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={!selectedSkillId}
                        onClick={() => {
                          if (!selectedSkillId) return;
                          onAuthorArchive({
                            sourceSkillId: selectedSkillId,
                            customTitleThai: customArchiveTitle || undefined,
                          });
                          setSelectedSkillId('');
                          setCustomArchiveTitle('');
                        }}
                        className="w-full min-h-[36px] rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/50 text-amber-200 font-bold cursor-pointer"
                      >
                        บันทึกตำราทักษะเข้าคลังตระกูล (200–400 เหรียญ)
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as FamilyArchiveCategory)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                  >
                    {treatiseCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {ARCHIVE_CATEGORY_LABELS_THAI[cat]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={customArchiveTitle}
                    onChange={(e) => setCustomArchiveTitle(e.target.value)}
                    placeholder="ตั้งชื่อบันทึก / แฟ้มข้อมูล (ไม่บังคับ)"
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onAuthorArchive({
                        category: selectedCategory,
                        customTitleThai: customArchiveTitle || undefined,
                      });
                      setCustomArchiveTitle('');
                    }}
                    className="w-full min-h-[36px] rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold cursor-pointer"
                  >
                    จารึกองค์ความรู้เข้าคลังตระกูล (200–400 เหรียญ)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* List of Archive Volumes */}
          {overview.archiveVolumes.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีตำราหรือแฟ้มข้อมูลในคลังความรู้ตระกูล — เมื่อฝึกฝนจนชำนาญสามารถบันทึกไว้ให้รุ่นลูกหลานศึกษาได้
            </div>
          ) : (
            <div className="space-y-2">
              {overview.archiveVolumes.map((vol) => (
                <div
                  key={vol.archiveId}
                  className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="font-bold text-white">{vol.titleThai}</div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-400/30 font-semibold">
                      {vol.qualityLabelThai}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">
                    หมวด: <strong className="text-cyan-200">{vol.categoryLabelThai}</strong> · ผู้เขียน:{' '}
                    <strong>{vol.authorName}</strong> (รุ่นที่ {vol.authorGeneration})
                  </div>
                  <div className="text-[11px] text-stone-400">{vol.summaryThai}</div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] text-emerald-300">
                      {vol.sourceSkillName
                        ? `โบนัสฝึกฝนอัตโนมัติ +${vol.passiveMonthlyMasteryBonus}/ด. · ศึกษาครั้งละ +${vol.masteryGainPerStudy}%`
                        : `เพิ่มพลังสาย ${vol.statFocus.toUpperCase()} เมื่อศึกษา`}{' '}
                      · ศึกษาแล้ว {vol.totalStudyCount} ครั้ง
                    </span>
                    {canManage && onStudyArchive && (
                      <button
                        type="button"
                        disabled={!overview.canStudyThisMonth}
                        onClick={() => onStudyArchive(vol.archiveId)}
                        className="min-h-[32px] px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-400/50 text-emerald-200 font-bold text-[11px] cursor-pointer"
                      >
                        {overview.canStudyThisMonth ? 'ศึกษาตำรา (เดือนนี้)' : 'ศึกษาแล้วเดือนนี้'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: FAMILY MENTORSHIP & APPRENTICESHIP */}
      {subTab === 'mentorship' && (
        <div className="space-y-3">
          {canManage && onStartMentorship && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="font-bold text-stone-100">รับสมาชิกครอบครัวเป็นศิษย์ถ่ายทอดวิชา (สูงสุด 2 คน)</div>
              {overview.eligibleApprentices.length === 0 ? (
                <div className="text-[11px] text-stone-400">
                  ต้องมีสมาชิกครอบครัวหรือลูกหลานที่มีอายุน้อยกว่าคุณและอายุตั้งแต่ 6 ปีขึ้นไป
                </div>
              ) : (
                <>
                  <select
                    value={selectedApprenticeId}
                    onChange={(e) => setSelectedApprenticeId(e.target.value)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="">-- เลือกลูกหลาน / น้องที่จะฝึกสอน --</option>
                    {overview.eligibleApprentices.map((a) => (
                      <option
                        key={a.npcId}
                        value={a.npcId}
                        disabled={a.alreadyMentoredByPlayer}
                      >
                        {a.name} ({a.relationLabelThai} · อายุ {a.ageYears} ปี)
                        {a.alreadyMentoredByPlayer ? ' [กำลังฝึกสอน]' : ''}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedDiscipline}
                    onChange={(e) => setSelectedDiscipline(e.target.value as MentorshipDiscipline)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                  >
                    {(Object.keys(MENTORSHIP_DISCIPLINE_LABELS_THAI) as MentorshipDiscipline[]).map(
                      (disc) => (
                        <option key={disc} value={disc}>
                          {MENTORSHIP_DISCIPLINE_LABELS_THAI[disc]}
                        </option>
                      )
                    )}
                  </select>
                  {selectedDiscipline === 'SKILL_FOCUS' && (
                    <select
                      value={selectedMentorSkillId}
                      onChange={(e) => setSelectedMentorSkillId(e.target.value)}
                      className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                    >
                      <option value="">-- เลือกทักษะที่เชี่ยวชาญ (Lv.2+) --</option>
                      {playerTeachableSkills.map((sk) => (
                        <option key={sk.id} value={sk.id}>
                          {sk.id} (Lv.{sk.level} · {sk.mastery ?? sk.level * 18}%)
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={
                      !selectedApprenticeId ||
                      (selectedDiscipline === 'SKILL_FOCUS' && !selectedMentorSkillId)
                    }
                    onClick={() => {
                      if (!selectedApprenticeId) return;
                      onStartMentorship(
                        selectedApprenticeId,
                        selectedDiscipline,
                        selectedDiscipline === 'SKILL_FOCUS' ? selectedMentorSkillId : undefined
                      );
                      setSelectedApprenticeId('');
                    }}
                    className="w-full min-h-[36px] rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 disabled:opacity-40 border border-indigo-400/50 text-indigo-100 font-bold cursor-pointer"
                  >
                    เริ่มการถ่ายทอดวิชาประจำเดือน
                  </button>
                </>
              )}
            </div>
          )}

          {/* Active Mentorships */}
          {(overview.activeMentorshipsAsMentor.length > 0 ||
            overview.activeMentorshipsAsApprentice.length > 0) && (
            <div className="space-y-2">
              <div className="font-bold text-emerald-300">การฝึกสอนที่กำลังดำเนินอยู่</div>
              {[...overview.activeMentorshipsAsMentor, ...overview.activeMentorshipsAsApprentice].map(
                (m) => (
                  <div
                    key={m.mentorshipId}
                    className="p-3 rounded-xl bg-black/40 border border-emerald-400/25 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">
                        อาจารย์ {m.mentorName} → ศิษย์ {m.apprenticeName}
                      </span>
                      <span className="font-mono-num text-[11px] text-emerald-300">
                        {m.monthsTrained}/36 เดือน
                      </span>
                    </div>
                    <div className="text-[11px] text-cyan-200">{m.disciplineLabelThai}</div>
                    {canManage && onEndMentorship && (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onEndMentorship(m.mentorshipId)}
                          className="px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-[10px] font-bold cursor-pointer"
                        >
                          ยุติการสอน
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {/* Completed / Legacy Mentorships */}
          {overview.completedMentorships.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-stone-300">ประวัติการถ่ายทอดวิชารุ่นก่อน</div>
              {overview.completedMentorships.slice(0, 8).map((m) => (
                <div
                  key={m.mentorshipId}
                  className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-[11px] text-stone-300"
                >
                  <strong className="text-white">
                    {m.mentorName} → {m.apprenticeName}
                  </strong>{' '}
                  ({m.disciplineLabelThai}) · {m.legacyNoteThai}
                </div>
              ))}
            </div>
          )}

          {overview.activeMentorshipsAsMentor.length === 0 &&
            overview.activeMentorshipsAsApprentice.length === 0 &&
            overview.completedMentorships.length === 0 && (
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
                ยังไม่มีประวัติการถ่ายทอดวิชาในตระกูล
              </div>
            )}
        </div>
      )}

      {/* SUBTAB 3: DYNASTY HEIRLOOMS */}
      {subTab === 'heirlooms' && (
        <div className="space-y-3">
          {canManage && onConsecrateHeirloom && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="font-bold text-stone-100 flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-amber-300" />
                <span>สถาปนาอุปกรณ์เป็นสมบัติประจำตระกูล (200 เหรียญ)</span>
              </div>
              {overview.eligibleItemsToConsecrate.length === 0 ? (
                <div className="text-[11px] text-stone-400">
                  ไม่มีอาวุธ/ชุดเกราะ/เครื่องประดับระดับ Rank E+ หรือมูลค่า 250+ ที่พร้อมขึ้นทะเบียน
                </div>
              ) : (
                <>
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="">-- เลือกอุปกรณ์จากคลังของคุณ --</option>
                    {overview.eligibleItemsToConsecrate.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name} (Rank {it.rank} · พลัง +{it.powerBonus} · มูลค่า {it.value})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={heirloomTitle}
                    onChange={(e) => setHeirloomTitle(e.target.value)}
                    placeholder="ตั้งชื่อสมบัติประจำตระกูล (ไม่บังคับ)"
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={heirloomInscription}
                    onChange={(e) => setHeirloomInscription(e.target.value)}
                    placeholder="คำจารึกประจำสายเลือด (ไม่บังคับ)"
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={!selectedItemId}
                    onClick={() => {
                      if (!selectedItemId) return;
                      onConsecrateHeirloom(
                        selectedItemId,
                        heirloomTitle || undefined,
                        heirloomInscription || undefined
                      );
                      setSelectedItemId('');
                      setHeirloomTitle('');
                      setHeirloomInscription('');
                    }}
                    className="w-full min-h-[36px] rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/50 text-amber-200 font-bold cursor-pointer"
                  >
                    ขึ้นทะเบียนสมบัติประจำตระกูล
                  </button>
                </>
              )}
            </div>
          )}

          {overview.heirlooms.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ตระกูลยังไม่มีสมบัติประจำตระกูล — อุปกรณ์ที่สถาปนาจะเก็บประวัติการสืบทอดข้ามรุ่นและส่งต่อให้ทายาทเพียงผู้เดียวโดยไม่ซ้ำซ้อน
            </div>
          ) : (
            <div className="space-y-2.5">
              {overview.heirlooms.map((h) => (
                <div
                  key={h.heirloomId}
                  className="p-3 rounded-xl bg-black/40 border border-amber-400/30 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-amber-200">{h.customTitleThai}</div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/35">
                      ผ่านการสืบทอด {h.generationsPassed} รุ่น · โบนัสสายเลือด +{h.lineagePowerBonus}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300 italic">"{h.inscriptionThai}"</div>
                  <div className="text-[11px] text-stone-300">
                    ผู้ถือครองปัจจุบัน:{' '}
                    <strong className="text-white">
                      {h.currentHolderId === 'player' ? `${state.character.name} (คุณ)` : h.currentHolderName}
                    </strong>{' '}
                    · พลังอุปกรณ์รวม: <strong className="text-cyan-300">+{h.itemSnapshot.powerBonus}</strong>
                  </div>

                  {canManage && h.currentHolderId === 'player' && livingFamilyTargets.length > 0 && (
                    <div className="pt-1 border-t border-white/10 flex flex-col sm:flex-row gap-1.5">
                      <select
                        value={bestowTargetByHeirloom[h.heirloomId] || ''}
                        onChange={(e) =>
                          setBestowTargetByHeirloom((prev) => ({
                            ...prev,
                            [h.heirloomId]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-lg bg-black/50 border border-white/15 px-2 py-1.5 text-[11px] text-white"
                      >
                        <option value="">-- เลือกสมาชิกครอบครัว (อายุ 12+) --</option>
                        {livingFamilyTargets.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.name} (อายุ {TimeEngine.getAgeYears(n.ageMonths)} ปี)
                          </option>
                        ))}
                      </select>
                      {onDesignateHeirloomRecipient && (
                        <button
                          type="button"
                          disabled={!bestowTargetByHeirloom[h.heirloomId]}
                          onClick={() =>
                            onDesignateHeirloomRecipient(
                              h.heirloomId,
                              bestowTargetByHeirloom[h.heirloomId] || null
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold cursor-pointer"
                        >
                          ระบุผู้รับมรดก
                        </button>
                      )}
                      {onBestowHeirloom && (
                        <button
                          type="button"
                          disabled={!bestowTargetByHeirloom[h.heirloomId]}
                          onClick={() => {
                            const tid = bestowTargetByHeirloom[h.heirloomId];
                            if (!tid) return;
                            onBestowHeirloom(h.heirloomId, tid);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
                        >
                          มอบให้ทันที
                        </button>
                      )}
                    </div>
                  )}

                  {/* Provenance History */}
                  <div className="pt-1 border-t border-white/10 space-y-1">
                    <div className="text-[10px] font-bold text-stone-400">ประวัติการสืบทอดสมบัติ:</div>
                    {h.provenanceLog.slice(-4).map((p, idx) => (
                      <div key={idx} className="text-[10px] text-stone-300">
                        • ปีโลกที่ {Math.floor(p.worldMonth / 12) + 1} (รุ่นที่ {p.generationNumber}):{' '}
                        {p.detailThai}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: TALENT & LINEAGE APTITUDES */}
      {subTab === 'talents' && (
        <div className="space-y-2.5">
          {overview.currentTalentProfile && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-1">
              <div className="font-bold text-emerald-200">
                บันทึกพรสวรรค์ของคุณ: {overview.currentTalentProfile.characterName}
              </div>
              <div className="text-[11px] text-stone-200">
                {overview.currentTalentProfile.summaryThai}
              </div>
              <div className="text-[10px] text-cyan-200">
                {overview.currentTalentProfile.awakeningAffinityHintThai}
              </div>
            </div>
          )}

          {overview.childTalentProfiles.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีบันทึกแนวโน้มพรสวรรค์ของรุ่นลูกหลาน (ระบบจะบันทึกอัตโนมัติเมื่อมีบุตรถือกำเนิดในตระกูล โดยแต่ละคนมีแนวโน้มเฉพาะตัวไม่ซ้ำกัน)
            </div>
          ) : (
            overview.childTalentProfiles.map((tp) => (
              <div
                key={tp.characterId}
                className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold text-white">
                    {tp.characterName} {tp.isAdopted ? '(บุตรบุญธรรม)' : ''}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/35">
                    ศักยภาพแฝง {tp.computedPotential}
                  </span>
                </div>
                <div className="text-[11px] text-stone-200">{tp.summaryThai}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px] font-mono-num">
                  <div className="px-2 py-1 rounded bg-white/5 text-rose-200">
                    กายภาพ: {tp.aptitudeBias.physical}
                  </div>
                  <div className="px-2 py-1 rounded bg-white/5 text-cyan-200">
                    {isIsekai ? 'มานา' : 'ประสาท/พลังงาน'}: {tp.aptitudeBias.arcaneOrEther}
                  </div>
                  <div className="px-2 py-1 rounded bg-white/5 text-amber-200">
                    สติปัญญา: {tp.aptitudeBias.intellect}
                  </div>
                  <div className="px-2 py-1 rounded bg-white/5 text-emerald-200">
                    สังคม: {tp.aptitudeBias.social}
                  </div>
                </div>
                <div className="text-[10px] text-stone-400">{tp.awakeningAffinityHintThai}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
