import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Clock,
  Flame,
  Globe,
  Handshake,
  Shield,
} from 'lucide-react';
import { GameState } from '../types/game';
import {
  HOUSE_RELATION_STATUS_LABELS_THAI,
  Phase97EGenerationalStoryEngine,
} from '../engine/Phase97EGenerationalStoryEngine';

export interface Phase97EGenerationalCallbacks {
  onDynastyDiplomacy?: (
    factionId: string,
    action: 'FORGE_ALLIANCE' | 'SEEK_RECONCILIATION' | 'DECLARE_RIVALRY'
  ) => void;
}

interface Phase97EGenerationalChroniclePanelProps extends Phase97EGenerationalCallbacks {
  state: GameState;
  canManage: boolean;
}

type ChronicleSubTab = 'ancestors' | 'relations' | 'chains' | 'eras';

export const Phase97EGenerationalChroniclePanel: React.FC<
  Phase97EGenerationalChroniclePanelProps
> = ({ state, canManage, onDynastyDiplomacy }) => {
  const isIsekai = state.character.world === 'isekai';
  const overview = useMemo(
    () => Phase97EGenerationalStoryEngine.buildGenerationalOverview(state),
    [state]
  );

  const [subTab, setSubTab] = useState<ChronicleSubTab>('ancestors');
  const [selectedFactionId, setSelectedFactionId] = useState<string>('');

  const borderAccent = isIsekai ? 'border-[#FFC857]/35' : 'border-[#27E5FF]/35';
  const headerAccent = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const activeTabBtn = isIsekai
    ? 'bg-[#FFC857]/20 text-[#FFC857] border-[#FFC857]/55'
    : 'bg-[#27E5FF]/20 text-[#27E5FF] border-[#27E5FF]/55';

  const statusBadgeColor = (status: string) => {
    if (status === 'BLOOD_ALLIANCE') return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40';
    if (status === 'FRIENDLY_PACT') return 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40';
    if (status === 'BLOOD_FEUD') return 'bg-rose-500/20 text-rose-200 border-rose-400/40';
    if (status === 'STRAINED_RIVALRY') return 'bg-amber-500/20 text-amber-200 border-amber-400/40';
    return 'bg-white/10 text-stone-300 border-white/15';
  };

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl bg-black/35 border ${borderAccent} space-y-3 text-xs`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className={`w-4 h-4 ${headerAccent}`} />
          <div>
            <h4 className={`font-extrabold text-sm ${headerAccent}`}>
              ผลพวงข้ามรุ่น ชื่อเสียงบรรพบุรุษ พันธมิตร/รอยแค้น และยุคสมัยโลก
            </h4>
            <p className="text-[11px] text-stone-400">
              ยุคปัจจุบัน: <strong className="text-stone-200">{overview.worldEraChronicle.currentEraNameThai}</strong>{' '}
              · เรื่องราวข้ามรุ่น {overview.storyChains.length} สาย · ความทรงจำผลพวง{' '}
              {overview.generationalMemory.length} รายการ
            </p>
          </div>
        </div>
      </div>

      {/* 4 Compact Mobile-Safe Sub-tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {(
          [
            { id: 'ancestors', label: 'ชื่อเสียงบรรพบุรุษ', icon: Shield },
            {
              id: 'relations',
              label: `พันธมิตร/แค้น (${overview.houseRelations.length})`,
              icon: Handshake,
            },
            {
              id: 'chains',
              label: `เนื้อเรื่องข้ามรุ่น (${overview.storyChains.length})`,
              icon: BookMarked,
            },
            {
              id: 'eras',
              label: `ยุคสมัย (${overview.worldEraChronicle.eraHistory.length})`,
              icon: Clock,
            },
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

      {/* SUBTAB 1: ANCESTOR REPUTATION & CONSEQUENCE MEMORY */}
      {subTab === 'ancestors' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-amber-200">
                {overview.ancestorReputation.dominantLegacyLabelThai}
              </span>
              <span className="font-mono-num text-[11px] px-2 py-0.5 rounded bg-black/40 border border-white/15 text-cyan-200">
                อิทธิพลบรรพบุรุษ:{' '}
                {overview.ancestorReputation.aggregateAncestorBonus >= 0
                  ? `+${overview.ancestorReputation.aggregateAncestorBonus}`
                  : overview.ancestorReputation.aggregateAncestorBonus}
              </span>
            </div>
            <p className="text-[11px] text-stone-300">
              {overview.ancestorReputation.activeSocialReactionSummaryThai}
            </p>
          </div>

          {overview.ancestorReputation.ancestorEntries.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-stone-200">บันทึกเกียรติคุณบรรพบุรุษ</div>
              {overview.ancestorReputation.ancestorEntries.map((anc) => (
                <div
                  key={anc.characterId}
                  className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">
                      รุ่นที่ {anc.generationNumber}: {anc.name} ({anc.careerName})
                    </span>
                    <span className="font-mono-num text-[11px] text-amber-300">
                      คะแนนมรดก {anc.reputationScore >= 0 ? `+${anc.reputationScore}` : anc.reputationScore}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">{anc.publicMemoryThai}</div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="font-bold text-stone-200">
              ความทรงจำผลพวงข้ามรุ่น ({overview.generationalMemory.length})
            </div>
            {overview.generationalMemory.length === 0 ? (
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
                ยังไม่มีความทรงจำผลพวงข้ามรุ่น — การผูกพันธมิตร การเปิดศึก วิกฤตโลก และข้อพิพาทจะถูกจารึกไว้ให้รุ่นถัดไปเผชิญผลลัพธ์
              </div>
            ) : (
              overview.generationalMemory.slice(0, 8).map((mem) => (
                <div
                  key={mem.memoryId}
                  className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-0.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-white">{mem.titleThai}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border ${
                        mem.polarity === 'POSITIVE'
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                          : mem.polarity === 'NEGATIVE'
                          ? 'bg-rose-500/15 text-rose-200 border-rose-400/35'
                          : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                      }`}
                    >
                      รุ่นที่ {mem.originGeneration} · {mem.resolved ? 'คลี่คลายแล้ว' : 'ยังมีผลสืบเนื่อง'}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">{mem.detailThai}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: FAMILY FEUDS & ALLIANCES */}
      {subTab === 'relations' && (
        <div className="space-y-3">
          {canManage && onDynastyDiplomacy && overview.availableFactionsForDiplomacy.length > 0 && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="font-bold text-stone-100">
                การทูตระดับตระกูลกับขั้วอำนาจในโลก (อายุ 15+)
              </div>
              <select
                value={selectedFactionId}
                onChange={(e) => setSelectedFactionId(e.target.value)}
                className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
              >
                <option value="">-- เลือกขั้วอำนาจ / ตระกูลในโลก --</option>
                {overview.availableFactionsForDiplomacy.map((f) => (
                  <option key={f.factionId} value={f.factionId}>
                    {f.factionName} ({HOUSE_RELATION_STATUS_LABELS_THAI[f.currentStatus]} · {f.standingScore})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <button
                  type="button"
                  disabled={!selectedFactionId}
                  onClick={() => {
                    if (selectedFactionId) onDynastyDiplomacy(selectedFactionId, 'FORGE_ALLIANCE');
                  }}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-400/45 text-emerald-200 font-bold text-[11px] cursor-pointer"
                >
                  ผูกพันธมิตร (500 🪙)
                </button>
                <button
                  type="button"
                  disabled={!selectedFactionId}
                  onClick={() => {
                    if (selectedFactionId)
                      onDynastyDiplomacy(selectedFactionId, 'SEEK_RECONCILIATION');
                  }}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-400/45 text-cyan-200 font-bold text-[11px] cursor-pointer"
                >
                  เจรจาปรองดอง (450 🪙)
                </button>
                <button
                  type="button"
                  disabled={!selectedFactionId}
                  onClick={() => {
                    if (selectedFactionId) onDynastyDiplomacy(selectedFactionId, 'DECLARE_RIVALRY');
                  }}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 disabled:opacity-40 border border-rose-400/45 text-rose-200 font-bold text-[11px] cursor-pointer"
                >
                  ประกาศเป็นปรปักษ์
                </button>
              </div>
            </div>
          )}

          {overview.houseRelations.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีพันธมิตรหรือรอยแค้นข้ามรุ่นกับขั้วอำนาจใด
            </div>
          ) : (
            <div className="space-y-2">
              {overview.houseRelations.map((rel) => (
                <div
                  key={rel.relationId}
                  className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      {rel.status === 'BLOOD_FEUD' && <Flame className="w-3.5 h-3.5 text-rose-400" />}
                      <span>{rel.targetName}</span>
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-bold ${statusBadgeColor(
                        rel.status
                      )}`}
                    >
                      {rel.statusLabelThai} ({rel.standingScore})
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-400">
                    เริ่มต้นตั้งแต่รุ่นที่ {rel.originGeneration} · ต่อเนื่องมาแล้ว {rel.generationsPersisted} รุ่น
                  </div>
                  <div className="text-[11px] text-stone-300">{rel.originReasonThai}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: MULTI-GENERATION STORY CHAINS */}
      {subTab === 'chains' && (
        <div className="space-y-2">
          {overview.storyChains.length === 0 ? (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
              ยังไม่มีสายเนื้อเรื่องข้ามรุ่นที่เปิดใช้งาน — สร้างพันธมิตร รอยแค้น คลังตำราเวท หรือแฟ้มข้อมูลเกตเพื่อเปิดสายเรื่องข้ามรุ่น
            </div>
          ) : (
            overview.storyChains.map((ch) => (
              <div
                key={ch.chainId}
                className="p-3 rounded-xl bg-black/40 border border-white/12 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-200">{ch.titleThai}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/35 font-bold">
                    {ch.status === 'COMPLETED'
                      ? 'ปิดฉากสมบูรณ์'
                      : `ขั้นที่ ${ch.currentStage}/${ch.totalStages}`}
                  </span>
                </div>
                <div className="text-[11px] text-stone-400">
                  ริเริ่มโดย {ch.startedByCharacterName} (รุ่นที่ {ch.startedGeneration}) · รุ่นที่มีส่วนร่วม:{' '}
                  {ch.participatingGenerations.map((g) => `รุ่นที่ ${g}`).join(', ')}
                </div>
                <div className="space-y-0.5 pt-1 border-t border-white/10">
                  {ch.stageSummariesThai.map((sum, idx) => (
                    <div key={idx} className="text-[11px] text-stone-300">
                      • {sum}
                    </div>
                  ))}
                  {ch.finalOutcomeThai && (
                    <div className="text-[11px] text-emerald-300 font-semibold">
                      ★ {ch.finalOutcomeThai}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUBTAB 4: HISTORICAL WORLD ERAS */}
      {subTab === 'eras' && (
        <div className="space-y-2.5">
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/30 space-y-1">
            <div className="font-extrabold text-indigo-200">
              ยุคสมัยปัจจุบัน: {overview.worldEraChronicle.currentEraNameThai}
            </div>
            <div className="text-[11px] text-stone-200">
              {overview.worldEraChronicle.currentEraSummaryThai}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-stone-200">
              ลำดับยุคสมัยทางประวัติศาสตร์ของโลก ({overview.worldEraChronicle.eraHistory.length} ยุค)
            </div>
            {overview.worldEraChronicle.eraHistory.map((era, idx) => (
              <div
                key={era.eraId}
                className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">
                    {idx + 1}. {era.nameThai}
                  </span>
                  <span className="font-mono-num text-[10px] text-cyan-300">
                    เริ่มปีโลกที่ {era.startedWorldYear}
                  </span>
                </div>
                <div className="text-[11px] text-stone-300">{era.summaryThai}</div>
                <div className="text-[10px] text-emerald-300">{era.worldEffectsSummaryThai}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
