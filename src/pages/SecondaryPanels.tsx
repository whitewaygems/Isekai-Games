import React, { useState } from 'react';
import {
  GameState,
  LifestyleTier,
  NPCEntity,
  PartyRoleType,
  SocialFilterCategory,
  SocialInteractionActionType,
  SpeedMultiplier
} from '../types/game';
import { Phase94RelationshipStoryEngine } from '../engine/Phase94RelationshipStoryEngine';
import { NpcProfileModal } from '../components/NpcProfileModal';
import { ActiveTabId, SPEED_MULTIPLIERS } from '../components/BottomControlDock';
import { getTraitById } from '../data/traits';
import { SKILLS_DATA, getSkillById } from '../data/skills';
import { ISEKAI_DUNGEONS, ISEKAI_SHOP_EQUIPMENT } from '../data/isekai';
import { HUNTER_GATES, HUNTER_SHOP_EQUIPMENT } from '../data/hunter';
import { getCareerById } from '../data/careers';
import { RPGProgressionEngine } from '../engine/RPGProgressionEngine';
import { CombatResolutionEngine } from '../engine/CombatResolutionEngine';
import { CareerEngine } from '../engine/CareerEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
import { WorldSimulationEngine } from '../engine/WorldSimulationEngine';
import { DeathEngine } from '../engine/DeathEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { MainStoryDirector } from '../engine/MainStoryDirector';
import { Phase7ContentEngine } from '../engine/Phase7ContentEngine';
import { PHASE7_CONTENT_PACKS } from '../data/events/phase7';
import {
  ALL_12_PARTY_ROLES,
  COMBAT_OUTCOME_LABELS_TH,
  MISSION_STAGE_LABELS_TH,
  MISSION_STAGE_SEQUENCE,
  PARTY_ROLE_LABELS_TH,
  Phase92AdventureEngine,
} from '../engine/Phase92AdventureEngine';
import {
  BOSS_BY_ID,
  ENVIRONMENT_BY_ID,
  MONSTER_BY_ID,
} from '../data/adventure/phase92Catalog';
import {
  HUNTER_SOCIAL_CLASSES,
  ISEKAI_SOCIAL_CLASSES,
  LIFE_STAGE_INFO,
  LIFESTYLE_CONFIG,
  getBusinessTemplatesForWorld,
  getEducationInstitutionsForWorld,
  getPropertyTemplatesForWorld
} from '../data/phase6Catalog';
import {
  getEndingsForWorld,
  getMainStoryNodesForWorld
} from '../data/mainStoryCatalog';
import {
  AutomatedSuiteReport,
  runAutomatedSimulationSuite
} from '../tests/automatedSimulation';
import type { OrganizationManagementCallbacks } from '../components/OrganizationManagementPanel';
import type { EconomyPanelCallbacks } from '../components/EconomyPanel';
import type { WorldPoliticsPanelCallbacks } from '../components/WorldPoliticsPanel';
import type { WillUpdatePayload } from '../components/Phase97CWillAndEstatePanel';
import type { Phase97DKnowledgeCallbacks } from '../components/Phase97DKnowledgePanel';
import type { Phase97EGenerationalCallbacks } from '../components/Phase97EGenerationalChroniclePanel';

const OrganizationManagementPanel = React.lazy(() =>
  import('../components/OrganizationManagementPanel').then((m) => ({
    default: m.OrganizationManagementPanel,
  }))
);
const EconomyPanel = React.lazy(() =>
  import('../components/EconomyPanel').then((m) => ({
    default: m.EconomyPanel,
  }))
);
const GlobalEconomyDashboardPanel = React.lazy(() =>
  import('../components/GlobalEconomyDashboardPanel').then((m) => ({
    default: m.GlobalEconomyDashboardPanel,
  }))
);
const RelationshipHubPanel = React.lazy(() =>
  import('../components/RelationshipHubPanel').then((m) => ({
    default: m.RelationshipHubPanel,
  }))
);
const WorldPoliticsPanel = React.lazy(() =>
  import('../components/WorldPoliticsPanel').then((m) => ({
    default: m.WorldPoliticsPanel,
  }))
);
const DynastyHubPanel = React.lazy(() =>
  import('../components/DynastyHubPanel').then((m) => ({
    default: m.DynastyHubPanel,
  }))
);
const Phase97BDynastyPanel = React.lazy(() =>
  import('../components/Phase97BDynastyPanel').then((m) => ({
    default: m.Phase97BDynastyPanel,
  }))
);
const Phase97CWillAndEstatePanel = React.lazy(() =>
  import('../components/Phase97CWillAndEstatePanel').then((m) => ({
    default: m.Phase97CWillAndEstatePanel,
  }))
);
const Phase97DKnowledgePanel = React.lazy(() =>
  import('../components/Phase97DKnowledgePanel').then((m) => ({
    default: m.Phase97DKnowledgePanel,
  }))
);
const Phase97EGenerationalChroniclePanel = React.lazy(() =>
  import('../components/Phase97EGenerationalChroniclePanel').then((m) => ({
    default: m.Phase97EGenerationalChroniclePanel,
  }))
);
const CareerAndOpportunityPanel = React.lazy(() =>
  import('../components/CareerAndOpportunityPanel').then((m) => ({
    default: m.CareerAndOpportunityPanel,
  }))
);
import { PowerAndArcanaPanel } from '../components/PowerAndArcanaPanel';
import { WorldAndCivilizationPanel } from '../components/WorldAndCivilizationPanel';

interface SecondaryPanelsProps
  extends OrganizationManagementCallbacks,
    EconomyPanelCallbacks,
    WorldPoliticsPanelCallbacks,
    Phase97DKnowledgeCallbacks,
    Phase97EGenerationalCallbacks {
  activeTab: Exclude<ActiveTabId, 'main'>;
  state: GameState;
  onBuyEquipment: (itemId: string) => void;
  onToggleEquip: (itemId: string) => void;
  onInteractNpc: (
    npcId: string,
    action: SocialInteractionActionType
  ) => void;
  onProposeCommitment?: (npcId: string) => void;
  onFulfillCommitment?: (commitmentId: string) => void;
  onRenegotiateCommitment?: (commitmentId: string) => void;
  onBreakCommitment?: (commitmentId: string) => void;
  onSwitchCareer: (careerId: string) => void;
  onTakeRankExam: () => void;
  onRunDungeon: (dungeonId: string) => void;
  onAcceptMission?: (instanceId: string) => void;
  onAdvanceMissionStage?: (
    decision:
      | 'STANDARD_ADVANCE'
      | 'SCOUT_AND_ANALYZE'
      | 'CAUTIOUS_FORMATION'
      | 'AGGRESSIVE_STRIKE'
      | 'USE_COUNTER_GEAR'
      | 'CALL_SUPPORT'
      | 'TACTICAL_WITHDRAW'
  ) => void;
  onScoutMission?: (instanceId: string) => void;
  onAbandonMission?: () => void;
  onRefreshMissions?: () => void;
  onAssignPartyRole?: (npcId: string, role: PartyRoleType) => void;
  onInterveneFaction: (
    factionId: string,
    mode: 'support' | 'oppose' | 'mediate_peace' | 'join_faction'
  ) => void;
  // Phase 6 callbacks
  onEnrollEducation?: (institutionId: string) => void;
  onStartBusiness?: (templateId: string) => void;
  onManageBusiness?: (
    businessId: string,
    action: 'expand' | 'hire' | 'downsize' | 'sell'
  ) => void;
  onBuyAsset?: (templateId: string) => void;
  onSellAsset?: (assetInstanceId: string) => void;
  onTakeLoan?: (
    category: 'education' | 'housing' | 'business' | 'emergency' | 'investment',
    amount: number,
    purposeName?: string
  ) => void;
  onRepayDebt?: (debtId: string, amount: number) => void;
  onChangeLifestyle?: (tier: LifestyleTier) => void;
  onCourtNpc?: (npcId: string) => void;
  onProposeMarriage?: (npcId: string) => void;
  onHaveChild?: (customChildName?: string) => void;
  onRenameDynasty?: (newName: string) => void;
  onAdoptDynastyTradition?: (traditionId: string) => void;
  onUpdateWill?: (payload: WillUpdatePayload) => void;
  onRevokeWill?: () => void;
  onExecutePoliticalAction?: (
    action: 'run_for_office' | 'propose_policy' | 'build_coalition' | 'step_down'
  ) => void;
  onSwitchLifeGoal?: (goalId: string) => void;
  onRetireOrBecomeAdvisor?: (mode: 'retire' | 'advisor') => void;
  onToggleRomanceAndFamilySetting?: (enabled: boolean) => void;
  onManualSave: () => void;
  onLoadManualSave: () => void;
  onExportJson: () => string;
  onImportJson: (jsonStr: string) => void;
  speedMultiplier: SpeedMultiplier;
  onChangeSpeed: (speed: SpeedMultiplier) => void;
}

export const SecondaryPanels: React.FC<SecondaryPanelsProps> = ({
  activeTab,
  state,
  onBuyEquipment,
  onToggleEquip,
  onInteractNpc,
  onProposeCommitment,
  onFulfillCommitment,
  onRenegotiateCommitment,
  onBreakCommitment,
  onSwitchCareer,
  onTakeRankExam,
  onRunDungeon,
  onAcceptMission,
  onAdvanceMissionStage,
  onScoutMission,
  onAbandonMission,
  onRefreshMissions,
  onAssignPartyRole,
  onInterveneFaction,
  onEnrollEducation,
  onStartBusiness,
  onManageBusiness,
  onBuyAsset,
  onSellAsset,
  onTakeLoan,
  onRepayDebt,
  onChangeLifestyle,
  onCourtNpc,
  onProposeMarriage,
  onHaveChild,
  onRenameDynasty,
  onAdoptDynastyTradition,
  onUpdateWill,
  onRevokeWill,
  onAuthorArchive,
  onStudyArchive,
  onStartMentorship,
  onEndMentorship,
  onConsecrateHeirloom,
  onBestowHeirloom,
  onDesignateHeirloomRecipient,
  onDynastyDiplomacy,
  onExecutePoliticalAction,
  onSwitchLifeGoal,
  onRetireOrBecomeAdvisor,
  onToggleRomanceAndFamilySetting,
  onManualSave,
  onLoadManualSave,
  onExportJson,
  onImportJson,
  speedMultiplier,
  onChangeSpeed,
  onApplyOrganization,
  onLeaveOrganization,
  onStartFounding,
  onAdvanceFounding,
  onRecruitNpc,
  onPromoteMember,
  onSetBudget,
  onWithdrawDividend,
  onEnactPolicy,
  onAssignDelegation,
  onProposeProject,
  onDispatchMission,
  onEnrollDisciple,
  onDissolveOrg,
  onSetMarketRegion,
  onBuyCommodity,
  onSellCommodity,
  onDispatchShipment,
  onCreateTradeContract,
  onCancelTradeContract,
  onRunProductionRecipe,
  onFoundIndustryBusiness,
  onSetBusinessStrategy,
  onAssignBusinessManager,
  onExpandIndustryBusiness,
  onCreateHoldingGroup,
  onDepositToBank,
  onWithdrawFromBank,
  onApplyForEconomyLoan,
  onRepayEconomyDebt,
  onInvestInVenture,
  onDivestInvestment,
  onStartResearchProject,
  onExecuteDiplomaticAction,
  onSetPoliticalDirection,
  onContributeGlobalCrisis,
  onSupportRecoveryProject,
  onDispatchSocietyCommand
}) => {
  const { character, world, npcs, butterflyLedger, storyFlags, dungeonReports } = state;
  const isIsekai = character.world === 'isekai';

  const [importText, setImportText] = useState('');
  const [exportedText, setExportedText] = useState('');
  const [testReport, setTestReport] = useState<AutomatedSuiteReport | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [customChildName, setCustomChildName] = useState('');

  // Phase 4, 9.2 & 9.4 Sub-navigation states
  const [npcSubTab, setNpcSubTab] = useState<'directory' | 'rivals'>('directory');
  const [socialCategoryFilter, setSocialCategoryFilter] = useState<SocialFilterCategory>('ALL');
  const [npcSearchQuery, setNpcSearchQuery] = useState<string>('');
  const [inspectedNpcId, setInspectedNpcId] = useState<string | null>(null);
  const [adventureSubTab, setAdventureSubTab] = useState<
    'active_and_board' | 'party_roles' | 'gate_intel' | 'history_and_quick'
  >('active_and_board');
  const [missionTypeFilter, setMissionTypeFilter] = useState<string>('ALL');
  const [worldViewMode, setWorldViewMode] = useState<'civilization116' | 'politics96' | 'legacy_world'>('civilization116');
  const [economyViewMode, setEconomyViewMode] = useState<'economy117' | 'economy95'>('economy117');
  const [relationshipViewMode, setRelationshipViewMode] = useState<'rel118' | 'rel94'>('rel118');
  const [dynastyViewMode, setDynastyViewMode] = useState<'dyn119' | 'dyn97'>('dyn119');
  const [worldSubTab, setWorldSubTab] = useState<
    'overview' | 'factions' | 'history' | 'news'
  >('overview');
  const [worldNewsFilter, setWorldNewsFilter] = useState<string>('ALL');
  const [worldStorySubTab, setWorldStorySubTab] = useState<
    'overview' | 'personal_stories' | 'actors' | 'history' | 'causal'
  >('overview');

  const inspectedNpc = inspectedNpcId
    ? npcs.find((n) => n.id === inspectedNpcId) || null
    : null;

  const cardSurface = isIsekai
    ? 'bg-[#1F153C]/95 border-[#7549F8]/40 text-stone-100 shadow-lg shadow-[#7549F8]/10'
    : 'bg-[#101D43]/95 border-[#27E5FF]/40 text-slate-100 shadow-lg shadow-[#060C1F]/60';

  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';

  const panelFallback = (
    <div className="p-6 text-center text-xs text-stone-300 animate-pulse">
      กำลังโหลดข้อมูลแผงควบคุม...
    </div>
  );

  // =====================================
  // 0A. PHASE 11.7 GLOBAL ECONOMY & PHASE 9.5 LEGACY ECONOMY PANEL
  // =====================================
  if (activeTab === 'business') {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEconomyViewMode('economy117')}
            className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
              economyViewMode === 'economy117'
                ? isIsekai
                  ? 'bg-[#7549F8] text-white'
                  : 'bg-[#27E5FF] text-slate-950'
                : 'bg-white/5 text-stone-300 border border-white/10'
            }`}
          >
            เศรษฐกิจโลก 2.0
          </button>
          <button
            type="button"
            onClick={() => setEconomyViewMode('economy95')}
            className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
              economyViewMode === 'economy95'
                ? isIsekai
                  ? 'bg-[#7549F8] text-white'
                  : 'bg-[#27E5FF] text-slate-950'
                : 'bg-white/5 text-stone-300 border border-white/10'
            }`}
          >
            แผงธุรกิจเดิม
          </button>
        </div>

        <React.Suspense fallback={panelFallback}>
          {economyViewMode === 'economy117' ? (
            <GlobalEconomyDashboardPanel
              state={state}
              onDispatchCommand={onDispatchSocietyCommand}
            />
          ) : (
            <EconomyPanel
              state={state}
              onSetMarketRegion={onSetMarketRegion}
              onBuyCommodity={onBuyCommodity}
              onSellCommodity={onSellCommodity}
              onDispatchShipment={onDispatchShipment}
              onCreateTradeContract={onCreateTradeContract}
              onCancelTradeContract={onCancelTradeContract}
              onRunProductionRecipe={onRunProductionRecipe}
              onFoundIndustryBusiness={onFoundIndustryBusiness}
              onSetBusinessStrategy={onSetBusinessStrategy}
              onAssignBusinessManager={onAssignBusinessManager}
              onExpandIndustryBusiness={onExpandIndustryBusiness}
              onCreateHoldingGroup={onCreateHoldingGroup}
              onDepositToBank={onDepositToBank}
              onWithdrawFromBank={onWithdrawFromBank}
              onApplyForEconomyLoan={onApplyForEconomyLoan}
              onRepayEconomyDebt={onRepayEconomyDebt || onRepayDebt}
              onInvestInVenture={onInvestInVenture}
              onDivestInvestment={onDivestInvestment}
              onStartResearchProject={onStartResearchProject}
            />
          )}
        </React.Suspense>
      </div>
    );
  }

  // =====================================
  // 0. PHASE 9.3: ORGANIZATION MANAGEMENT PANEL
  // =====================================
  if (activeTab === 'organization') {
    return (
      <React.Suspense fallback={panelFallback}>
        <OrganizationManagementPanel
          state={state}
          onApplyOrganization={onApplyOrganization}
          onLeaveOrganization={onLeaveOrganization}
          onStartFounding={onStartFounding}
          onAdvanceFounding={onAdvanceFounding}
          onRecruitNpc={onRecruitNpc}
          onPromoteMember={onPromoteMember}
          onSetBudget={onSetBudget}
          onWithdrawDividend={onWithdrawDividend}
          onEnactPolicy={onEnactPolicy}
          onAssignDelegation={onAssignDelegation}
          onProposeProject={onProposeProject}
          onDispatchMission={onDispatchMission}
          onEnrollDisciple={onEnrollDisciple}
          onDissolveOrg={onDissolveOrg}
        />
      </React.Suspense>
    );
  }

  // =====================================
  // 1. CHARACTER PANEL
  // =====================================
  if (activeTab === 'character') {
    const combatPower = RPGProgressionEngine.calculatePlayerCombatPower(character);
    const statList: { label: string; value: number; desc: string }[] = [
      { label: 'พละกำลัง (STR)', value: character.stats.str, desc: 'พลังโจมตีกายภาพและการแบกรับน้ำหนัก' },
      { label: 'ความว่องไว (AGI)', value: character.stats.agi, desc: 'ความเร็ว การหลบหลีก และปฏิกิริยาตอบสนอง' },
      { label: 'ความทนทาน (VIT)', value: character.stats.vit, desc: 'ความอึด ภูมิคุ้มกันโรค และพลังป้องกัน' },
      { label: 'สติปัญญา (INT)', value: character.stats.int, desc: 'การเรียนรู้ การวิจัย กลยุทธ์ และการบริหาร' },
      { label: 'ประสาทสัมผัส (SENSE)', value: character.stats.sense, desc: 'การตรวจจับอันตราย ความแม่นยำ และการอ่านมิติ' },
      {
        label: isIsekai ? 'พลังเวท (MANA)' : 'พลังอีเธอร์ (ETHER)',
        value: character.stats.mana,
        desc: isIsekai ? 'ความจุและอานุภาพของวงจรเวทมนตร์' : 'ความเข้มข้นของคลื่นพลังงานผู้ตื่นพลัง'
      },
      { label: 'โชคชะตา (LUCK)', value: character.stats.luck, desc: 'โอกาสพบเหตุการณ์พิเศษและรอดพ้นวิกฤต' },
      { label: 'ชื่อเสียง (FAME)', value: character.stats.fame, desc: 'การยอมรับในสังคมและอิทธิพลต่อองค์กร' }
    ];

    return (
      <div className="space-y-5">
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
            <div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                ข้อมูลตัวละคร: {character.name}
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                อายุ {TimeEngine.formatLifeAge(character.ageMonths)} · {character.race} ·{' '}
                ชาติกำเนิด: {character.familyBackground} ({character.socialClass})
              </p>
            </div>
            <div className="text-right text-xs">
              <div className="text-stone-400">พลังรบรวม (Combat Power)</div>
              <div className={`text-xl font-mono-num font-bold ${accentText}`}>
                {combatPower}
              </div>
            </div>
          </div>

          {/* Talent & Traits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-black/30 border border-white/10">
              <div className="text-xs text-stone-400 mb-1">
                พรสวรรค์กำเนิด / พลังตื่นรู้ (Rarity: {character.rarity})
              </div>
              <div className={`text-base font-bold mb-1 ${accentText}`}>
                {character.blessingOrPowerName}
              </div>
              <p className="text-xs text-stone-300">{character.innateTalentDesc}</p>
              <div className="mt-2 pt-2 border-t border-white/5 text-xs text-stone-400">
                สถานะการตื่นรู้:{' '}
                <strong className="text-stone-200">
                  {character.awakened ? 'ตื่นรู้พลังสมบูรณ์แล้ว' : 'ยังไม่ตื่นรู้ (รอเหตุการณ์อายุ 12 ปีขึ้นไป)'}
                </strong>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-black/30 border border-white/10">
              <div className="text-xs text-stone-400 mb-2">อุปนิสัยและคุณลักษณะเฉพาะ (Traits)</div>
              <div className="space-y-2">
                {character.traits.map((tId) => {
                  const t = getTraitById(tId);
                  if (!t) return null;
                  return (
                    <div key={tId} className="text-xs">
                      <span className="font-semibold text-stone-100">{t.name}</span>
                      <span className="text-stone-400"> — {t.description}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 8 Core Stats Bars */}
          <h3 className={`text-sm font-bold mb-3 ${accentText}`}>ค่าสถานะหลัก (0 - 100)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {statList.map((st) => (
              <div key={st.label} className="p-3 rounded-lg bg-black/25 border border-white/5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-stone-200">{st.label}</span>
                  <span className="font-mono-num font-bold text-stone-100">
                    {st.value.toFixed(1)} / 100
                  </span>
                </div>
                <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden mb-1">
                  <div
                    className={`h-full ${isIsekai ? 'bg-amber-500' : 'bg-sky-500'}`}
                    style={{ width: `${Math.min(100, st.value)}%` }}
                  />
                </div>
                <div className="text-[11px] text-stone-400">{st.desc}</div>
              </div>
            ))}
          </div>

          {/* Injuries & Turning Points */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-black/25 border border-white/5">
              <h4 className="font-bold text-stone-200 mb-2">บาดแผลถาวรและข้อจำกัด</h4>
              {character.injuries.length === 0 ? (
                <p className="text-stone-400">ร่างกายสมบูรณ์ ไม่มีบาดแผลเรื้อรัง</p>
              ) : (
                <ul className="list-disc list-inside text-rose-300 space-y-1">
                  {character.injuries.map((inj, i) => (
                    <li key={i}>{inj}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-4 rounded-lg bg-black/25 border border-white/5">
              <h4 className="font-bold text-stone-200 mb-2">จุดเปลี่ยนสำคัญในชีวิต</h4>
              {character.turningPoints.length === 0 ? (
                <p className="text-stone-400">ยังอยู่ในช่วงเริ่มต้นของการเดินทาง</p>
              ) : (
                <ul className="list-disc list-inside text-stone-300 space-y-1">
                  {character.turningPoints.map((tp, i) => (
                    <li key={i}>{tp}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =====================================
  // 2. SKILLS PANEL
  // =====================================
  if (activeTab === 'skills') {
    const worldSkillDefs = SKILLS_DATA.filter(
      (s) => s.world === 'common' || s.world === character.world
    );

    return (
      <div className="space-y-4">
        <PowerAndArcanaPanel
          state={state}
          onDispatchPowerCommand={onDispatchSocietyCommand}
        />
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
          <div className="border-b border-white/10 pb-4 mb-5">
            <h2 className={`text-xl font-bold ${accentText}`}>
              ทักษะและความชำนาญ (Skills)
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              ทักษะจะพัฒนาขึ้นตามเป้าหมายรายเดือน (Focus) และเหตุการณ์ที่คุณเลือกตัดสินใจ
            </p>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {worldSkillDefs.map((def) => {
            const learned = character.skills.find((s) => s.id === def.id);
            const level = learned ? learned.level : 0;
            const exp = learned ? learned.exp : 0;
            const nextExp = Math.max(50, level * 50);

            return (
              <div
                key={def.id}
                className={`p-4 rounded-lg border ${
                  level > 0
                    ? 'bg-black/35 border-white/15'
                    : 'bg-black/15 border-white/5 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-sm text-stone-100">{def.name}</span>
                  <span className={`text-xs font-mono-num font-bold ${accentText}`}>
                    {level > 0 ? `Lv.${level} / ${def.maxLevel}` : 'ยังไม่ได้เรียนรู้'}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mb-3">{def.description}</p>

                <div className="flex items-center justify-between text-xs text-stone-300 mb-1">
                  <span>โบนัสพลังรบ: +{level * def.basePowerBonus} (ฐาน +{def.basePowerBonus}/Lv)</span>
                  {level > 0 && level < def.maxLevel && (
                    <span className="font-mono-num">
                      EXP {exp}/{nextExp}
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${isIsekai ? 'bg-amber-400' : 'bg-sky-400'}`}
                    style={{
                      width: `${
                        level >= def.maxLevel
                          ? 100
                          : level === 0
                          ? 0
                          : Math.min(100, (exp / nextExp) * 100)
                      }%`
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </div>
    );
  }

  // =====================================
  // 3. INVENTORY & SHOP PANEL
  // =====================================
  if (activeTab === 'inventory') {
    const shopItems =
      character.world === 'isekai' ? ISEKAI_SHOP_EQUIPMENT : HUNTER_SHOP_EQUIPMENT;

    return (
      <div className="space-y-5">
        {/* Owned Equipment */}
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
            <div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                คลังยุทธภัณฑ์ในครอบครอง
              </h2>
              <p className="text-xs text-stone-400">
                สวมใส่อาวุธ ชุดเกราะ และเครื่องประดับอย่างละ 1 ชิ้นเพื่อเพิ่มพลังรบและโอกาสสำเร็จในเหตุการณ์
              </p>
            </div>
            <div className="text-sm font-mono-num font-bold text-amber-300">
              {character.stats.money.toLocaleString()} 🪙
            </div>
          </div>

          {character.equipment.length === 0 ? (
            <div className="text-center py-6 text-xs text-stone-400">
              ยังไม่มีอุปกรณ์ในคลัง สามารถหาซื้อได้จากร้านค้ายุทธภัณฑ์ด้านล่างหรือดรอปจากเหตุการณ์สำคัญ
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {character.equipment.map((eq) => (
                <div
                  key={eq.id}
                  className="p-4 rounded-lg bg-black/35 border border-white/15 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-400 mb-0.5">
                      <span>ประเภท: {eq.slot.toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span>ระดับ Rank {eq.rank}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-mono-num">
                        พลังรบ +{eq.powerBonus}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-stone-100">{eq.name}</div>
                    <p className="text-xs text-stone-400 mt-0.5">{eq.description}</p>
                  </div>
                  <button
                    onClick={() => onToggleEquip(eq.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 ${
                      eq.equipped
                        ? 'bg-emerald-600/30 border border-emerald-400 text-emerald-200'
                        : 'bg-white/10 text-stone-200 hover:bg-white/20'
                    }`}
                  >
                    {eq.equipped ? 'สวมใส่อยู่' : 'กดสวมใส่'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Equipment Shop */}
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
          <h3 className={`text-lg font-bold mb-1 ${accentText}`}>
            {isIsekai ? 'คลังศัสตราสมาคมและหอการค้า' : 'ศูนย์จัดหายุทธภัณฑ์ฮันเตอร์'}
          </h3>
          <p className="text-xs text-stone-400 mb-4">
            ใช้เหรียญซื้อยุทธภัณฑ์เพื่อเตรียมพร้อมก่อนลุยดันเจี้ยนหรือเกตระดับสูง
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {shopItems.map((item) => {
              const owned = character.equipment.some((e) => e.id === item.id);
              const canAfford = character.stats.money >= item.value;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-black/25 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs text-stone-400 mb-0.5">
                      {item.slot.toUpperCase()} · Rank {item.rank} ·{' '}
                      <span className="text-emerald-400 font-mono-num">
                        พลังรบ +{item.powerBonus}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-stone-100">{item.name}</div>
                    <p className="text-xs text-stone-400 mt-0.5">{item.description}</p>
                  </div>
                  <button
                    disabled={owned || !canAfford}
                    onClick={() => onBuyEquipment(item.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                      owned
                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        : canAfford
                        ? isIsekai
                          ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                          : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        : 'bg-black/40 text-stone-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    {owned ? 'มีแล้ว' : `ซื้อ (${item.value} 🪙)`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =====================================
  // 4. PHASE 11.8 RELATIONSHIP ENGINE 3.0 & PHASE 9.4 LEGACY SOCIAL NETWORK UI
  // =====================================
  if (activeTab === 'relationships') {
    if (relationshipViewMode === 'rel118') {
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRelationshipViewMode('rel118')}
              className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
                isIsekai ? 'bg-[#7549F8] text-white' : 'bg-[#27E5FF] text-slate-950'
              }`}
            >
              เครือข่ายความสัมพันธ์ 3.0
            </button>
            <button
              type="button"
              onClick={() => setRelationshipViewMode('rel94')}
              className="min-h-[44px] rounded-xl text-xs font-semibold transition-colors bg-white/5 text-stone-300 border border-white/10"
            >
              รายชื่อผู้คนเดิม
            </button>
          </div>
          <React.Suspense fallback={panelFallback}>
            <RelationshipHubPanel
              state={state}
              onDispatchCommand={onDispatchSocietyCommand}
            />
          </React.Suspense>
        </div>
      );
    }

    const knownNpcs = npcs.filter((n) => n.knownToPlayer !== false);
    const rivalsList = npcs.filter(
      (n) =>
        n.knownToPlayer !== false &&
        (n.isRival || (state.rivalIds && state.rivalIds.includes(n.id)))
    );

    const searchNormalized = npcSearchQuery.trim().toLowerCase();
    const filteredKnownNpcs = knownNpcs.filter((npc) => {
      if (
        searchNormalized &&
        !npc.name.toLowerCase().includes(searchNormalized) &&
        !npc.careerName.toLowerCase().includes(searchNormalized)
      ) {
        return false;
      }
      if (socialCategoryFilter === 'ALL') return true;
      return Phase94RelationshipStoryEngine.classifyNpcSocialCategories(state, npc).includes(
        socialCategoryFilter
      );
    });

    const budget = state.socialInteractionBudget;
    const budgetUsed = budget && budget.worldMonth === state.tick ? budget.usedMonthlyActions : 0;
    const budgetMax = budget ? budget.maxMonthlyActions : 3;
    const activeCommitments = (state.commitments || []).filter(
      (c) =>
        c.status === 'PROPOSED' ||
        c.status === 'ACCEPTED' ||
        c.status === 'IN_PROGRESS' ||
        c.status === 'RENEGOTIATED'
    );

    const canRevealSecretPotential = character.stats.sense >= 65;

    const categoryOptions: { id: SocialFilterCategory; label: string }[] = [
      { id: 'ALL', label: 'ทั้งหมด' },
      { id: 'FAMILY', label: 'ครอบครัว' },
      { id: 'FRIEND', label: 'เพื่อน' },
      { id: 'PARTNER', label: 'คู่ชีวิต' },
      { id: 'MENTOR', label: 'อาจารย์' },
      { id: 'DISCIPLE', label: 'ลูกศิษย์' },
      { id: 'RIVAL', label: 'คู่แข่ง' },
      { id: 'COWORKER', label: 'เพื่อนร่วมงาน' },
      { id: 'ORG_MEMBER', label: 'สมาชิกองค์กร' },
      { id: 'ACQUAINTANCE', label: 'บุคคลที่รู้จัก' },
      { id: 'DECEASED', label: 'บุคคลที่จากไป' },
    ];

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setRelationshipViewMode('rel118')}
            className="min-h-[44px] rounded-xl text-xs font-semibold transition-colors bg-white/5 text-stone-300 border border-white/10"
          >
            เครือข่ายความสัมพันธ์ 3.0
          </button>
          <button
            type="button"
            onClick={() => setRelationshipViewMode('rel94')}
            className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
              isIsekai ? 'bg-[#7549F8] text-white' : 'bg-[#27E5FF] text-slate-950'
            }`}
          >
            รายชื่อผู้คนเดิม
          </button>
        </div>
        <NpcProfileModal
          state={state}
          npc={inspectedNpc}
          onClose={() => setInspectedNpcId(null)}
        />
        <section className={`rounded-xl border p-4 md:p-6 ${cardSurface}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-4">
            <div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                ผู้คนและความสัมพันธ์
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                แสดงเฉพาะบุคคลที่ตัวละครของคุณรู้จักจริง ({knownNpcs.length} คน) · โควตากิจกรรมสังคมเดือนนี้:{' '}
                <strong className="text-amber-300 font-mono-num">
                  {Math.max(0, budgetMax - budgetUsed)} / {budgetMax}
                </strong>{' '}
                ครั้ง
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setNpcSubTab('directory')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                  npcSubTab === 'directory'
                    ? isIsekai
                      ? 'bg-amber-500 text-stone-950'
                      : 'bg-sky-500 text-slate-950'
                    : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
                }`}
              >
                ผู้คนทั้งหมด ({knownNpcs.length})
              </button>
              <button
                type="button"
                onClick={() => setNpcSubTab('rivals')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                  npcSubTab === 'rivals'
                    ? isIsekai
                      ? 'bg-amber-500 text-stone-950'
                      : 'bg-sky-500 text-slate-950'
                    : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
                }`}
              >
                ตัวละครร่วมรุ่น ({rivalsList.length})
              </button>
            </div>
          </div>

          {npcSubTab === 'directory' ? (
            <>
              {/* Search & 10 Category Filters (Section 38) */}
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="text"
                  value={npcSearchQuery}
                  onChange={(e) => setNpcSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อ NPC หรืออาชีพ..."
                  className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-stone-100 placeholder:text-stone-400"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
                {categoryOptions.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSocialCategoryFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      socialCategoryFilter === f.id
                        ? isIsekai
                          ? 'bg-[#7549F8] text-white'
                          : 'bg-[#27E5FF] text-[#09122C]'
                        : 'bg-black/30 text-stone-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Active Commitments Panel */}
              {activeCommitments.length > 0 && (
                <div className="mb-4 p-3.5 rounded-xl bg-indigo-950/35 border border-indigo-400/30 space-y-2">
                  <div className="text-xs font-bold text-indigo-200">
                    คำสัญญาและข้อตกลงที่ยังดำเนินการอยู่ ({activeCommitments.length} รายการ)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {activeCommitments.map((cm) => {
                      const targetNpc = npcs.find((n) => n.id === cm.counterpartyNpcId);
                      return (
                        <div
                          key={cm.commitmentId}
                          className="p-2.5 rounded-lg bg-black/35 border border-white/10 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-stone-100">{cm.titleThai}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                              {cm.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-stone-300">
                            คู่สัญญา: <strong>{targetNpc?.name || cm.counterpartyName}</strong> · {cm.agreedTerms}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {onFulfillCommitment && (
                              <button
                                type="button"
                                onClick={() => onFulfillCommitment(cm.commitmentId)}
                                className="px-2 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold hover:bg-emerald-500/30"
                              >
                                ทำตามสัญญา
                              </button>
                            )}
                            {onRenegotiateCommitment && (
                              <button
                                type="button"
                                onClick={() => onRenegotiateCommitment(cm.commitmentId)}
                                className="px-2 py-1 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[11px] font-semibold hover:bg-sky-500/30"
                              >
                                เจรจาปรับเงื่อนไข
                              </button>
                            )}
                            {onBreakCommitment && (
                              <button
                                type="button"
                                onClick={() => onBreakCommitment(cm.commitmentId)}
                                className="px-2 py-1 rounded bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-semibold hover:bg-rose-500/30"
                              >
                                แจ้งยกเลิกข้อตกลง
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredKnownNpcs.length === 0 ? (
                <div className="p-6 rounded-xl bg-black/25 border border-white/10 text-center text-xs text-stone-400">
                  ไม่พบบุคคลที่ตรงกับเงื่อนไขการค้นหาในหมวดนี้
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredKnownNpcs.map((npc) => {
                    const lastSeenTick =
                      typeof npc.lastMetTick === 'number'
                        ? npc.lastMetTick
                        : typeof npc.lastContactedTick === 'number'
                        ? npc.lastContactedTick
                        : state.tick;
                    const ticksSinceContact = Math.max(0, state.tick - lastSeenTick);
                    const isOutOfContact = npc.alive && ticksSinceContact >= 18;

                    const displayAge = Math.max(
                      0,
                      Math.floor(
                        (isOutOfContact ? Math.max(0, npc.ageMonths - ticksSinceContact) : npc.ageMonths) / 12
                      )
                    );
                    const displayCareer =
                      isOutOfContact && npc.lastKnownCareerName ? npc.lastKnownCareerName : npc.careerName;
                    const displayLocation =
                      isOutOfContact && npc.lastKnownLocation ? npc.lastKnownLocation : npc.location;
                    const displayRank =
                      isOutOfContact && npc.lastKnownRank ? npc.lastKnownRank : npc.rank;
                    const dynamicLabels = Phase94RelationshipStoryEngine.getDynamicRoleLabelsThai(
                      state,
                      npc
                    );
                    const edgeToPlayer = (state.directionalRelationships || []).find(
                      (e) => e.fromEntityId === npc.id && e.toEntityId === 'player'
                    );
                    const conflictScore = edgeToPlayer?.dimensions.conflict ?? npc.conflict ?? 0;
                    const hasBetrayal = RelationshipEngine.hasUnforgivenBetrayal(npc);
                    const isFamilyRole =
                      npc.role === 'parent' ||
                      npc.role === 'sibling' ||
                      npc.role === 'spouse' ||
                      npc.role === 'child';

                    return (
                      <div
                        key={npc.id}
                        className={`p-4 rounded-xl border ${
                          !npc.alive
                            ? 'bg-black/20 border-white/5 opacity-70'
                            : npc.inParty
                            ? isIsekai
                              ? 'bg-amber-950/25 border-amber-400/50'
                              : 'bg-sky-950/25 border-sky-400/50'
                            : 'bg-black/30 border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectedNpcId(npc.id)}
                                className="font-bold text-base text-stone-100 hover:underline text-left"
                              >
                                {npc.name}
                              </button>
                              <button
                                type="button"
                                onClick={() => setInspectedNpcId(npc.id)}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/35 hover:bg-indigo-500/40 font-semibold"
                              >
                                ดูโปรไฟล์ 5 แท็บ
                              </button>
                            </div>
                            <div className="text-[11px] text-amber-200/90 mt-0.5">
                              บทบาท: {dynamicLabels.join(' · ')}
                            </div>
                          </div>

                          <div className="text-right text-xs font-mono-num shrink-0">
                            <div
                              className={
                                !npc.alive
                                  ? 'text-rose-400'
                                  : isOutOfContact
                                  ? 'text-amber-300'
                                  : 'text-emerald-400 font-semibold'
                              }
                            >
                              {!npc.alive
                                ? `เสียชีวิต (${npc.deathCause || npc.deathReason || 'สิ้นอายุขัย'})`
                                : isOutOfContact
                                ? 'ขาดการติดต่อชั่วคราว'
                                : npc.inParty
                                ? '★ อยู่ในปาร์ตี้'
                                : 'ติดต่อกันอยู่'}
                            </div>
                            <div className="text-stone-300 text-[11px]">
                              ผูกพัน: {npc.affection} · ไว้ใจ: {npc.trust ?? 0}
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-stone-300 space-y-0.5 mb-2.5">
                          <div>
                            {isOutOfContact ? 'อายุล่าสุดที่ทราบ' : 'อายุ'} {displayAge} ปี · อาชีพ:{' '}
                            <strong>{displayCareer}</strong>
                            {displayRank !== 'NONE' && (
                              <span className="ml-1 text-sky-300 font-mono-num">
                                · Rank {displayRank}
                              </span>
                            )}
                          </div>
                          <div className="text-stone-400">
                            สังกัด: {npc.factionName} · ถิ่นพำนัก: {displayLocation || world.primaryCityName}
                          </div>
                          <div className="text-[11px] text-stone-400">
                            สถานะล่าสุดที่ทราบ:{' '}
                            <span className="text-stone-200">
                              {isOutOfContact
                                ? `พบกันครั้งล่าสุดเมื่อราว ${Math.floor(ticksSinceContact / 12)} ปีก่อน`
                                : npc.lastAction || 'ดำเนินชีวิตตามเส้นทางของตน'}
                            </span>
                          </div>
                        </div>

                        {hasBetrayal && (
                          <div className="p-2 rounded bg-rose-950/40 border border-rose-500/40 text-[11px] text-rose-200 mb-2">
                            ⚠️ มีประวัติการหักหลังที่ยังไม่คลี่คลาย — ต้องฟื้นฟูความไว้วางใจก่อน
                          </div>
                        )}

                        {npc.alive && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                            {isOutOfContact ? (
                              <button
                                type="button"
                                onClick={() => onInteractNpc(npc.id, 'contact_old_friend')}
                                className="px-2.5 py-1.5 rounded bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-xs text-amber-200 font-semibold"
                              >
                                ส่งข่าวติดต่อเพื่อนเก่า
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'talk')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-stone-200"
                                >
                                  พูดคุย
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'ask_advice')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-stone-200"
                                >
                                  ขอคำแนะนำ
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'study_together')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-stone-200"
                                >
                                  เรียน/ฝึกด้วยกัน
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'career_help')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-stone-200"
                                >
                                  ช่วยเหลือด้านงาน
                                </button>
                                {isFamilyRole && (
                                  <button
                                    type="button"
                                    onClick={() => onInteractNpc(npc.id, 'family_activity')}
                                    className="px-2.5 py-1 rounded bg-pink-500/20 border border-pink-400/30 hover:bg-pink-500/30 text-xs text-pink-200"
                                  >
                                    กิจกรรมครอบครัว
                                  </button>
                                )}
                                {conflictScore >= 25 && (
                                  <button
                                    type="button"
                                    onClick={() => onInteractNpc(npc.id, 'reconcile')}
                                    className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/35 hover:bg-emerald-500/30 text-xs text-emerald-200"
                                  >
                                    พูดคุยคืนดี
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'gift')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-amber-200"
                                >
                                  มอบของขวัญ (60 🪙)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'spar')}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-stone-200"
                                >
                                  ประลองฝึกฝีมือ
                                </button>
                                {onProposeCommitment && npc.affection >= 35 && (
                                  <button
                                    type="button"
                                    onClick={() => onProposeCommitment(npc.id)}
                                    className="px-2.5 py-1 rounded bg-indigo-500/20 border border-indigo-400/40 hover:bg-indigo-500/30 text-xs text-indigo-200"
                                  >
                                    เสนอคำสัญญา
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onInteractNpc(npc.id, 'toggle_party')}
                                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                                    npc.inParty
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  }`}
                                >
                                  {npc.inParty ? 'นำออกจากปาร์ตี้' : 'ชวนเข้าปาร์ตี้'}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* RIVALS SUB-TAB (4 Same-Generation Peers born in Year 0) */
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs text-stone-300">
                <strong className={accentText}>ระบบรุ่นเดียวกัน (4 Same-Generation Rivals):</strong>{' '}
                ตัวละครทั้ง 4 คนเกิดในปีเดียวกับคุณ (Age 0) และใช้ระบบ Utility Decision Engine ตัดสินใจเติบโต เลือกสายอาชีพ ตื่นพลัง สอบเลื่อนแรงก์ เข้ากิลด์ หรือเสียชีวิตด้วยตนเองโดยไม่รอผู้เล่น
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rivalsList.map((rival) => {
                  const rivalAge = Math.floor(rival.ageMonths / 12);
                  const showPotential =
                    Boolean(rival.potentialRevealedToPlayer) ||
                    canRevealSecretPotential ||
                    rival.affection >= 55;
                  const potScore = rival.hiddenPotential || 75;
                  const potRankLabel =
                    potScore >= 90 ? 'S' : potScore >= 80 ? 'A' : potScore >= 70 ? 'B' : 'C';

                  return (
                    <div
                      key={rival.id}
                      className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-base ${accentText}`}>
                              {rival.name}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                              Rival รุ่นเดียวกัน
                            </span>
                          </div>
                          <div className="text-xs text-stone-300 mt-1">
                            อายุ {rivalAge} ปี · อาชีพ: <strong>{rival.careerName}</strong> ·{' '}
                            {rival.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${rival.rank}`}
                          </div>
                        </div>

                        <div className="text-right text-xs font-mono-num">
                          <div className="text-stone-200 font-bold">
                            พลังรบ: {Math.round(rival.stats.power)}
                          </div>
                          <div className="text-amber-300">
                            ชื่อเสียง: {Math.round(rival.stats.fame || 0)}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs">
                        <div>
                          <span className="text-stone-400">สังกัด: </span>
                          <span className="text-stone-100 font-semibold">{rival.factionName}</span>
                        </div>
                        <div>
                          <span className="text-stone-400">สถานะพลัง: </span>
                          <span className="text-stone-100 font-semibold">
                            {rival.awakened ? 'ตื่นพลังแล้ว' : 'ฝึกฝนพื้นฐาน'}
                          </span>
                        </div>
                        <div>
                          <span className="text-stone-400">ความสัมพันธ์: </span>
                          <span className="text-amber-300 font-mono-num">
                            ผูกพัน {rival.affection} / ไว้ใจ {rival.trust ?? 0}
                          </span>
                        </div>
                        <div>
                          <span className="text-stone-400">ศักยภาพที่ซ่อนอยู่: </span>
                          <span className="text-purple-300 font-mono-num font-bold">
                            {showPotential
                              ? `Rank ${potRankLabel} (${potScore})`
                              : '??? (ต้องฝึกซ้อมร่วมกันหรือ SENSE 65+)'}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-stone-300">
                        <div>
                          <span className="text-stone-400">เป้าหมายปัจจุบัน:</span> {rival.goals}
                        </div>
                        {rival.careerHistory && rival.careerHistory.length > 0 && (
                          <div className="text-[11px] text-stone-400 mt-0.5">
                            พัฒนาการอาชีพ: {rival.careerHistory.join(' → ')}
                          </div>
                        )}
                      </div>

                      {rival.lifeHistory && rival.lifeHistory.length > 0 && (
                        <div className="p-2.5 rounded bg-black/25 border border-white/5 text-[11px] text-stone-300 space-y-1">
                          <div className="font-semibold text-stone-400">
                            บันทึกเหตุการณ์สำคัญของคู่แข่ง:
                          </div>
                          {rival.lifeHistory.slice(0, 3).map((lh, i) => (
                            <div key={i}>· {lh}</div>
                          ))}
                        </div>
                      )}

                      {rival.alive && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            onClick={() => onInteractNpc(rival.id, 'spar')}
                            className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold hover:bg-amber-500/30"
                          >
                            ท้าประลอง / ฝึกซ้อม (เปิดเผยศักยภาพ)
                          </button>
                          <button
                            onClick={() => onInteractNpc(rival.id, 'talk')}
                            className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-200 text-xs"
                          >
                            พูดคุยแลกเปลี่ยน
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =====================================
  // 5. PHASE 11.4: CAREER & PROFESSIONAL OPPORTUNITY PANEL (อาชีพและโอกาส)
  // =====================================
  if (activeTab === 'career') {
    return (
      <React.Suspense fallback={panelFallback}>
        <CareerAndOpportunityPanel
          state={state}
          onSwitchCareer={onSwitchCareer}
          onDispatchCareerCommand={onDispatchSocietyCommand}
        />
      </React.Suspense>
    );
  }

  // =====================================
  // 6. PHASE 9.2: MISSIONS, GATE, PARTY & ADVENTURE PANEL (ภารกิจและการผจญภัย)
  // =====================================
  if (activeTab === 'dungeon') {
    Phase92AdventureEngine.ensurePhase92State(state);
    const rankCheck = RPGProgressionEngine.checkRankPromotionEligibility(state);
    const basePower = RPGProgressionEngine.calculateBaseCombatPower(character);
    const equipBonus = RPGProgressionEngine.calculateEquipmentPowerBonus(character);
    const playerPower = RPGProgressionEngine.calculatePlayerCombatPower(character);
    const potentialRank = RPGProgressionEngine.calculatePotentialRank(character);
    const partyEval = Phase92AdventureEngine.evaluatePartySynergyAndAuthority(
      state,
      state.activeMission || undefined
    );
    const dungeons = isIsekai ? ISEKAI_DUNGEONS : HUNTER_GATES;

    const activeMission = state.activeMission || null;
    const availableMissions = state.availableMissions || [];
    const missionHistory = state.missionHistory || [];
    const activeGates = world.activeGates || [];
    const playerRole = Phase92AdventureEngine.getPlayerPartyRole(character);
    const isChildRestricted = Math.floor(character.ageMonths / 12) < 12;

    const activeMatchup = activeMission
      ? Phase92AdventureEngine.calculateTacticalMatchupModifiers(state, activeMission)
      : null;
    const activeEnv = activeMission
      ? ENVIRONMENT_BY_ID[activeMission.environmentType]
      : undefined;
    const activeBoss =
      activeMission?.bossEncounterId ? BOSS_BY_ID[activeMission.bossEncounterId] : undefined;

    const filteredMissions =
      missionTypeFilter === 'ALL'
        ? availableMissions
        : missionTypeFilter === 'RECOMMENDED'
        ? availableMissions.filter(
            (m) => Phase92AdventureEngine.checkMissionEligibility(state, m).isCareerRecommended
          )
        : availableMissions.filter((m) => m.missionType === missionTypeFilter);

    return (
      <div className="space-y-4">
        {/* Top Rank Certification & Party Authority Header */}
        <section className={`rounded-xl border p-4 md:p-5 ${cardSurface}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3.5 mb-3.5">
            <div>
              <div className="text-xs text-stone-400">
                {isIsekai
                  ? 'ศูนย์บัญชาการภารกิจสมาคมนักผจญภัย (ภารกิจและการผจญภัย)'
                  : 'ศูนย์ปฏิบัติการเกตและสัญญาภารกิจสมาคมฮันเตอร์ (ภารกิจและการผจญภัย)'}
              </div>
              <h2 className={`text-lg md:text-xl font-bold ${accentText}`}>
                ระดับใบอนุญาต: {character.rank === 'NONE' ? 'ไร้แรงก์ (Unranked)' : `Rank ${character.rank}`} · บทบาทคุณ: {PARTY_ROLE_LABELS_TH[playerRole]} · Potential: Rank {potentialRank}
              </h2>
              <p className="text-xs text-stone-300 mt-1">
                Base Power: <strong className="font-mono-num">{basePower}</strong> · ยุทธภัณฑ์:{' '}
                <strong className="font-mono-num">+{equipBonus}</strong> · พลังปาร์ตี้ ({partyEval.activeNpcs.length} คน):{' '}
                <strong className="font-mono-num">+{partyEval.teamPower}</strong> (Synergy x{partyEval.compatibilityBonus}) · ผลงานสมาคม:{' '}
                <strong className="font-mono-num">{character.rankMerit}</strong>
              </p>
              <div className="text-[11px] text-amber-300 mt-1">
                👑 อำนาจสั่งการทีม: {partyEval.authorityReason}
              </div>
              {partyEval.synergyNotes.length > 0 && (
                <div className="text-[11px] text-emerald-300 mt-0.5">
                  ✨ ผลประสานปาร์ตี้: {partyEval.synergyNotes.join(' · ')}
                </div>
              )}
            </div>

            {!isChildRestricted && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {rankCheck.nextRank && (
                  <button
                    disabled={!rankCheck.eligible}
                    onClick={onTakeRankExam}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                      rankCheck.eligible
                        ? isIsekai
                          ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                        : 'bg-stone-800 text-stone-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    {rankCheck.eligible
                      ? `สอบรับรอง Rank ${rankCheck.nextRank} (${rankCheck.requirements?.examFee} 🪙)`
                      : `รอเกณฑ์สอบ Rank ${rankCheck.nextRank}`}
                  </button>
                )}
                {onRefreshMissions && (
                  <button
                    type="button"
                    onClick={onRefreshMissions}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-stone-200 border border-white/15"
                  >
                    🔄 รีเฟรชกระดานภารกิจ
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sub-navigation Tabs for Adventure Center */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'active_and_board',
                  label: `⚔️ ภารกิจปัจจุบัน & กระดานสัญญา (${availableMissions.length})`,
                },
                {
                  id: 'party_roles',
                  label: `🛡️ ปาร์ตี้ & 12 บทบาท (${partyEval.activeNpcs.length} สมาชิก)`,
                },
                {
                  id: 'gate_intel',
                  label: `⛩️ ข่าวกรองเกต/ดันเจี้ยนในโลก (${activeGates.length})`,
                },
                {
                  id: 'history_and_quick',
                  label: `📜 ประวัติภารกิจ (${missionHistory.length}) & สำรวจด่วน`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAdventureSubTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  adventureSubTab === tab.id
                    ? isIsekai
                      ? 'bg-amber-500 text-stone-950'
                      : 'bg-sky-500 text-slate-950'
                    : 'bg-black/35 text-stone-300 border border-white/10 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* SUB-TAB 1: ACTIVE MULTI-STAGE MISSION & AVAILABLE MISSION BOARD */}
        {adventureSubTab === 'active_and_board' && (
          <>
            {/* ACTIVE MISSION TRACKER (9-Stage Multi-Stage Adventure) */}
            {activeMission ? (
              <section className={`rounded-xl border-2 p-5 ${cardSurface} border-amber-400/60`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3 mb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 font-bold">
                        กำลังปฏิบัติภารกิจ · {activeMission.missionType}
                      </span>
                      <span className="font-mono-num text-stone-300">
                        ผู้ว่าจ้าง: {activeMission.issuerName} · พื้นที่: {activeMission.location}
                      </span>
                    </div>
                    <h3 className={`text-lg font-extrabold ${accentText}`}>
                      {activeMission.title}
                    </h3>
                  </div>

                  <div className="text-right text-xs font-mono-num">
                    <div className="text-stone-300">
                      ระดับประเมิน: <strong>Rank {activeMission.estimatedRank}</strong> (Diff {activeMission.estimatedDifficulty})
                    </div>
                    <div className={activeMission.isScouted ? 'text-emerald-300 font-bold' : 'text-stone-400'}>
                      {activeMission.isScouted
                        ? `ความยากจริง: Rank ${activeMission.actualRank} (Diff ${activeMission.actualDifficulty})`
                        : 'ความยากจริง: ??? (ต้องลาดตระเวน/สแกนก่อน)'}
                    </div>
                  </div>
                </div>

                {/* 9-Stage Progress Stepper */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-amber-300">
                      ขั้นตอนปัจจุบัน: {MISSION_STAGE_LABELS_TH[activeMission.currentStage]}
                    </span>
                    <span className="font-mono-num text-stone-300">
                      Stage {activeMission.stageIndex + 1} / {MISSION_STAGE_SEQUENCE.length} (ตัดสินใจเดือนนี้ {activeMission.interactiveChoicesThisMonth}/3)
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-1">
                    {MISSION_STAGE_SEQUENCE.map((stg, idx) => {
                      const done = idx < activeMission.stageIndex;
                      const current = idx === activeMission.stageIndex;
                      return (
                        <div
                          key={stg}
                          className={`px-1.5 py-1 rounded text-[10px] font-bold text-center truncate border ${
                            current
                              ? 'bg-amber-500 text-stone-950 border-amber-300'
                              : done
                              ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40'
                              : 'bg-black/30 text-stone-500 border-white/5'
                          }`}
                        >
                          {idx + 1}. {stg}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Environment, Boss & Tactical Matchup Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 text-xs">
                  <div className="p-3 rounded-lg bg-black/35 border border-white/10 space-y-1">
                    <div className="font-bold text-stone-200">
                      🌍 สภาพแวดล้อม: {activeEnv ? activeEnv.nameThai : activeMission.environmentType}
                    </div>
                    {activeEnv && (
                      <>
                        <div className="text-stone-400">{activeEnv.descriptionThai}</div>
                        <div className="text-amber-300">
                          อันตรายพื้นที่: {activeEnv.environmentalHazards.join(' · ')}
                        </div>
                        <div className="text-emerald-300">
                          บทบาทที่ได้เปรียบ: {activeEnv.favoredPartyRoles.map((r) => PARTY_ROLE_LABELS_TH[r]).join(', ')}
                        </div>
                      </>
                    )}
                    {activeBoss && (
                      <div className="pt-1 border-t border-white/10 text-rose-300">
                        <strong>บอสประจำพื้นที่:</strong>{' '}
                        {activeMission.isScouted
                          ? `${activeBoss.name} (${activeBoss.titleThai}) · จุดอ่อน: ${activeBoss.weaknesses.join(', ')}`
                          : 'ตรวจพบคลื่นมานาบอสขนาดใหญ่ (ลาดตระเวนเพื่อระบุจุดอ่อน)'}
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-black/35 border border-white/10 space-y-1">
                    <div className="font-bold text-stone-200">
                      🎯 การวิเคราะห์ความได้เปรียบเชิงยุทธวิธี (Tactical Matchups)
                    </div>
                    {activeMatchup && (
                      <>
                        <div className="flex flex-wrap gap-2 font-mono-num text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-white/10">
                            สภาพแวดล้อม: {activeMatchup.environmentMod >= 0 ? `+${activeMatchup.environmentMod}` : activeMatchup.environmentMod}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white/10">
                            ชนะทางธาตุ/สกิล: {activeMatchup.elementalMatchupMod >= 0 ? `+${activeMatchup.elementalMatchupMod}` : activeMatchup.elementalMatchupMod}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white/10">
                            ปาร์ตี้: {activeMatchup.partySynergyMod >= 0 ? `+${activeMatchup.partySynergyMod}` : activeMatchup.partySynergyMod}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white/10">
                            ยุทธภัณฑ์แก้ทาง: +{activeMatchup.equipmentCounterMod}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white/10">
                            ข่าวกรอง/Focus: +{activeMatchup.scoutingIntelMod + activeMatchup.focusAdventureMod}
                          </span>
                        </div>
                        {activeMatchup.matchupNotes.map((note, idx) => (
                          <div key={idx} className="text-[11px] text-stone-300">
                            · {note}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>

                {/* Stage Log */}
                {activeMission.stageLog.length > 0 && (
                  <div className="p-3 rounded-lg bg-black/40 border border-white/10 text-xs space-y-1 mb-4 max-h-36 overflow-y-auto">
                    <div className="font-bold text-stone-400">บันทึกปฏิบัติการภาคสนาม:</div>
                    {activeMission.stageLog.map((line, i) => (
                      <div key={i} className="text-stone-200">
                        {line}
                      </div>
                    ))}
                  </div>
                )}

                {/* Tactical Stage Action Buttons (Does not advance month tick!) */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                  {!activeMission.isScouted && onScoutMission && (
                    <button
                      type="button"
                      onClick={() => onScoutMission(activeMission.instanceId)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-500/25 hover:bg-purple-500/40 text-purple-200 border border-purple-400/50"
                    >
                      🔍 สแกนและลาดตระเวนเชิงลึก (เปิดเผยความยากจริง & จุดอ่อนบอส)
                    </button>
                  )}

                  {onAdvanceMissionStage && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAdvanceMissionStage('STANDARD_ADVANCE')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold ${
                          isIsekai
                            ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                            : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                        }`}
                      >
                        ▶️ ดำเนินการขั้นตอนถัดไปตามแผนมาตรฐาน
                      </button>

                      <button
                        type="button"
                        onClick={() => onAdvanceMissionStage('CAUTIOUS_FORMATION')}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40"
                      >
                        🛡️ ตั้งขบวนป้องกันรัดกุม (ลดความเสี่ยงบาดเจ็บ)
                      </button>

                      <button
                        type="button"
                        onClick={() => onAdvanceMissionStage('USE_COUNTER_GEAR')}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40"
                      >
                        🧰 ใช้อุปกรณ์สำรวจ/แก้ทางสภาพแวดล้อม
                      </button>

                      <button
                        type="button"
                        onClick={() => onAdvanceMissionStage('AGGRESSIVE_STRIKE')}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-400/40"
                      >
                        ⚡ บุกทะลวงเป้าหมายด่วน
                      </button>
                    </>
                  )}

                  {onAbandonMission && (
                    <button
                      type="button"
                      onClick={onAbandonMission}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-white/15 ml-auto"
                    >
                      🏳️ ถอนกำลังเชิงยุทธวิธี
                    </button>
                  )}
                </div>
              </section>
            ) : isChildRestricted ? (
              <section className={`rounded-xl border p-4 ${cardSurface} border-amber-400/30`}>
                <div className="text-xs text-amber-200 font-semibold mb-1">
                  ข้อมูลสาธารณะของสมาคม (ยังไม่ถึงเกณฑ์รับภารกิจ)
                </div>
                <div className="text-xs text-stone-300">
                  คุณยังมีอายุต่ำกว่า 12 ปี — สามารถติดตามข่าวสารทั่วไปของสมาคมและสถานการณ์พื้นที่ในโลกได้ โดยระบบรับสัญญาภารกิจและการจัดตั้งปาร์ตี้จะเปิดให้ใช้งานเมื่อคุณอายุครบ 12 ปีขึ้นไป
                </div>
              </section>
            ) : (
              <section className={`rounded-xl border p-4 ${cardSurface}`}>
                <div className="text-xs text-stone-300">
                  ขณะนี้ยังไม่มีสัญญาภารกิจที่กำลังดำเนินการ — เลือกรับสัญญาภารกิจจากกระดานด้านล่าง (หรือตั้งค่า Focus รายเดือนเป็น <strong>"ออกสำรวจ/ดันเจี้ยน"</strong> เพื่อให้ตัวละครออกรับภารกิจตามสายอาชีพโดยอัตโนมัติระหว่างเดินเวลา)
                </div>
              </section>
            )}

            {/* AVAILABLE MISSION CONTRACTS BOARD (16 Mission Types) */}
            <section className={`rounded-xl border p-5 ${cardSurface}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className={`text-base md:text-lg font-bold ${accentText}`}>
                    กระดานสัญญาภารกิจ (16 ประเภทภารกิจ · รองรับทั้งสายต่อสู้และสายพลเรือน/วิจัย/การค้า)
                  </h3>
                  <p className="text-xs text-stone-400">
                    ระดับความยากที่แสดงคือระดับประเมินเบื้องต้น (Estimated Difficulty) — สามารถกด "ลาดตระเวน" เพื่อตรวจสอบความยากจริงก่อนลงมือได้
                  </p>
                </div>

                <select
                  value={missionTypeFilter}
                  onChange={(e) => setMissionTypeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/20 text-xs text-stone-100"
                >
                  <option value="ALL">แสดงทุกประเภทภารกิจ ({availableMissions.length})</option>
                  <option value="RECOMMENDED">แนะนำตามสายอาชีพปัจจุบันของคุณ</option>
                  <option value="MONSTER_ELIMINATION">กวาดล้างมอนสเตอร์ (MONSTER_ELIMINATION)</option>
                  <option value="AREA_SURVEY">สำรวจพื้นที่ (AREA_SURVEY)</option>
                  <option value="SURVIVOR_RESCUE">กู้ภัยผู้รอดชีวิต (SURVIVOR_RESCUE)</option>
                  <option value="CARAVAN_ESCORT">คุ้มกันขบวนสินค้า (CARAVAN_ESCORT)</option>
                  <option value="RESEARCHER_ESCORT">คุ้มกันนักวิจัย (RESEARCHER_ESCORT)</option>
                  <option value="MATERIAL_HARVESTING">เก็บเกี่ยววัตถุดิบ (MATERIAL_HARVESTING)</option>
                  <option value="ANOMALY_INVESTIGATION">สืบสวนความผิดปกติ (ANOMALY_INVESTIGATION)</option>
                  <option value="HAZARD_SEALING">ปิดผนึกจุดอันตราย (HAZARD_SEALING)</option>
                  <option value="CONFLICT_NEGOTIATION">เจรจาความขัดแย้ง (CONFLICT_NEGOTIATION)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMissions.map((mis) => {
                  const elig = Phase92AdventureEngine.checkMissionEligibility(state, mis);
                  const envDef = ENVIRONMENT_BY_ID[mis.environmentType];
                  return (
                    <div
                      key={mis.instanceId}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        elig.allowed
                          ? elig.isCareerRecommended
                            ? 'bg-emerald-950/20 border-emerald-400/40'
                            : 'bg-black/35 border-white/15'
                          : 'bg-black/15 border-white/5 opacity-75'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                          <span className={`font-bold font-mono-num ${accentText}`}>
                            Rank {mis.estimatedRank} (ประเมิน Diff {mis.estimatedDifficulty})
                            {mis.isScouted
                              ? ` -> จริง: Rank ${mis.actualRank} (${mis.actualDifficulty})`
                              : ''}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-stone-200">
                            {mis.missionType}
                          </span>
                        </div>

                        <div className="font-bold text-sm text-stone-100">{mis.title}</div>

                        <div className="text-xs text-stone-300">
                          ผู้ว่าจ้าง: <strong>{mis.issuerName}</strong> · พื้นที่: <strong>{mis.location}</strong>
                        </div>

                        <div className="text-xs text-stone-400">
                          สภาพแวดล้อม: <strong>{envDef ? envDef.nameThai : mis.environmentType}</strong>
                          {envDef ? ` (${envDef.environmentalHazards[0]})` : ''}
                        </div>

                        {mis.isScouted && (
                          <div className="p-2 rounded bg-purple-950/30 border border-purple-400/30 text-[11px] text-purple-200">
                            🔍 ผลสแกน: {mis.difficultyDiscrepancyReason}
                          </div>
                        )}

                        {elig.isCareerRecommended && elig.allowed && (
                          <div className="text-[11px] text-emerald-300 font-semibold">
                            ✓ ตรงกับสายอาชีพ/ความถนัดปัจจุบันของคุณ
                          </div>
                        )}

                        {!elig.allowed && elig.reasons.length > 0 && (
                          <div className="text-[11px] text-rose-300 space-y-0.5">
                            {elig.reasons.map((r, idx) => (
                              <div key={idx}>🔒 {r}</div>
                            ))}
                          </div>
                        )}
                      </div>

                      {!isChildRestricted && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                          {!mis.isScouted && onScoutMission ? (
                            <button
                              type="button"
                              onClick={() => onScoutMission(mis.instanceId)}
                              className="px-2.5 py-1.5 rounded-lg font-bold bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border border-purple-400/40"
                            >
                              🔍 ลาดตระเวนก่อนรับ
                            </button>
                          ) : (
                            <span className="text-emerald-300 text-[11px]">✓ ลาดตระเวนแล้ว</span>
                          )}

                          {elig.allowed && (
                            <button
                              type="button"
                              disabled={Boolean(activeMission)}
                              onClick={() => onAcceptMission && onAcceptMission(mis.instanceId)}
                              className={`px-3.5 py-1.5 rounded-lg font-bold ${
                                Boolean(activeMission)
                                  ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                  : isIsekai
                                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                              }`}
                            >
                              {activeMission ? 'มีภารกิจค้างอยู่' : 'รับสัญญาภารกิจ'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* SUB-TAB 2: PARTY & 12 ROLES MANAGEMENT */}
        {adventureSubTab === 'party_roles' && (
          <section className={`rounded-xl border p-5 ${cardSurface}`}>
            <h3 className={`text-lg font-bold mb-1 ${accentText}`}>
              จัดการปาร์ตี้และบทบาททั้ง 12 ตำแหน่ง (Real Persistent NPC Party System)
            </h3>
            <p className="text-xs text-stone-400 mb-4">
              สมาชิกปาร์ตี้ทุกคนเป็น NPC ที่มีชีวิตจริงในโลก — NPC ที่เสียชีวิต บาดเจ็บสาหัส หรือติดภารกิจอื่นจะไม่สามารถเข้าร่วมได้ และหากมี NPC อาวุโสที่แรงก์สูงกว่าคุณมากในทีม เขาจะทำหน้าที่หัวหน้าปาร์ตี้เพื่อป้องกันคำสั่งเสี่ยงตาย
            </p>

            <div className="p-3.5 rounded-xl bg-black/35 border border-white/15 mb-4 text-xs space-y-1">
              <div className="font-bold text-stone-100">
                ผู้นำปาร์ตี้ปัจจุบัน: <span className={accentText}>{partyEval.partyLeaderName}</span>
              </div>
              <div className="text-stone-300">{partyEval.authorityReason}</div>
              <div className="text-emerald-300">
                บทบาทในทีมปัจจุบัน:{' '}
                {partyEval.rolesCovered.map((r) => PARTY_ROLE_LABELS_TH[r]).join(' · ')}
              </div>
              {partyEval.unavailableMembers.length > 0 && (
                <div className="text-rose-300">
                  สมาชิกที่ไม่พร้อมปฏิบัติการ: {partyEval.unavailableMembers.join(', ')}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {npcs
                .filter((n) => n.alive && Math.floor((n.ageMonths || 180) / 12) >= 12)
                .map((npc) => {
                  const role = Phase92AdventureEngine.assignOrGetNpcPartyRole(npc);
                  const isInjured =
                    npc.injuryStatus === 'Severe Injury' ||
                    (npc.injuryRecoveryMonths && npc.injuryRecoveryMonths > 0);
                  return (
                    <div
                      key={npc.id}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                        npc.inParty
                          ? 'bg-emerald-950/25 border-emerald-400/50'
                          : 'bg-black/30 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-stone-100">
                            {npc.name} (Rank {npc.rank})
                          </span>
                          <span className="text-xs font-mono-num text-amber-300">
                            พลังรบ {Math.round(npc.stats.power)} · ความเชื่อใจ {npc.trust ?? npc.affection}/100
                          </span>
                        </div>
                        <div className="text-xs text-stone-400">
                          อาชีพ: {npc.careerName} · ร่วมภารกิจแล้ว {npc.missionsCompletedCount || npc.sharedRaidsCount || 0} ครั้ง
                        </div>
                        {isInjured && (
                          <div className="text-[11px] text-rose-300 mt-1">
                            ⚕️ พักฟื้นจากอาการบาดเจ็บ ({npc.injuryRecoveryMonths || 1} เดือน)
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-stone-400">บทบาท:</span>
                          <select
                            value={role}
                            onChange={(e) =>
                              onAssignPartyRole &&
                              onAssignPartyRole(npc.id, e.target.value as PartyRoleType)
                            }
                            className="px-2 py-1 rounded bg-black/50 border border-white/20 text-xs text-stone-100"
                          >
                            {ALL_12_PARTY_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {PARTY_ROLE_LABELS_TH[r]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          disabled={Boolean(isInjured)}
                          onClick={() => onInteractNpc(npc.id, 'toggle_party')}
                          className={`px-3 py-1 rounded-lg font-bold ${
                            npc.inParty
                              ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40 hover:bg-rose-500/40'
                              : isInjured
                              ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 hover:bg-emerald-500/40'
                          }`}
                        >
                          {npc.inParty ? 'ถอดจากปาร์ตี้' : 'ชวนเข้าปาร์ตี้'}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        )}

        {/* SUB-TAB 3: DYNAMIC WORLD GATES / DUNGEONS INTEL */}
        {adventureSubTab === 'gate_intel' && (
          <section className={`rounded-xl border p-5 ${cardSurface}`}>
            <h3 className={`text-lg font-bold mb-1 ${accentText}`}>
              {isIsekai
                ? 'รอยแยกดันเจี้ยนและเขาวงกตที่ปะทุในโลก (Dynamic World Dungeons)'
                : 'รอยแยกมิติเกตที่เปิดอยู่ในโลก (Active World Gates & Stability)'}
            </h3>
            <p className="text-xs text-stone-400 mb-4">
              เกตและดันเจี้ยนแต่ละแห่งมีสภาพแวดล้อม ตระกูลมอนสเตอร์ บอสประจำพื้นที่ และค่าความเสถียร — หากความไม่เสถียรแตะ 100% จะเกิดวิกฤต Dungeon Break กระทบเศรษฐกิจและความปลอดภัยของภูมิภาค
            </p>

            {activeGates.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-xs text-stone-400">
                ขณะนี้ยังไม่มีเกตหรือดันเจี้ยนเปิดใหม่ในภูมิภาค
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeGates.map((g) => {
                  const envDef = g.environmentType
                    ? ENVIRONMENT_BY_ID[g.environmentType]
                    : undefined;
                  const bossDef = g.bossEncounterId ? BOSS_BY_ID[g.bossEncounterId] : undefined;
                  const isScouted = Boolean(g.isScoutedByPlayer);

                  return (
                    <div
                      key={g.id}
                      className={`p-4 rounded-xl border space-y-1.5 text-xs ${
                        g.status === 'CLEARED'
                          ? 'bg-emerald-950/15 border-emerald-500/30 opacity-75'
                          : (g.instabilityPct ?? g.instability ?? 0) >= 75
                          ? 'bg-rose-950/25 border-rose-500/50'
                          : 'bg-black/35 border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-bold ${accentText}`}>
                          {g.name} [{g.status}]
                        </span>
                        <span className="font-mono-num font-bold">
                          ประเมิน Rank {g.estimatedRank || g.rank} (Diff {g.estimatedDifficulty ?? g.difficulty})
                        </span>
                      </div>
                      <div className="text-stone-300">
                        พื้นที่: <strong>{g.location || g.regionName}</strong> · ประเภท: <strong>{g.gateType || g.type}</strong>
                      </div>
                      <div className="text-stone-300">
                        สภาพแวดล้อม: <strong>{envDef ? envDef.nameThai : g.environmentType || 'มาตรฐาน'}</strong>
                      </div>
                      <div className="text-stone-300">
                        ความยากจริง:{' '}
                        {isScouted ? (
                          <strong className="text-emerald-300">
                            Rank {g.actualRank || g.rank} (Diff {g.actualDifficulty}) — {g.difficultyDiscrepancyReason}
                          </strong>
                        ) : (
                          <span className="text-stone-400">
                            ??? (ลาดตระเวนภารกิจในพื้นที่นี้เพื่อเปิดเผยข้อมูลจริง)
                          </span>
                        )}
                      </div>
                      {bossDef && (
                        <div className="text-amber-300">
                          บอสประจำเกต: {isScouted ? `${bossDef.name} (${bossDef.titleThai})` : 'ยังไม่ระบุตัวตนบอส'}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-1 text-[11px] font-mono-num text-stone-400">
                        <span>ความไม่เสถียร: {g.instabilityPct ?? g.instability}%</span>
                        <span>เส้นตาย: เดือนโลกที่ {g.deadlineWorldMonth || g.spawnedAtTick + 6}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SUB-TAB 4: MISSION HISTORY (12 OUTCOMES) & QUICK EXPEDITION */}
        {adventureSubTab === 'history_and_quick' && (
          <>
            {/* Persistent Mission History (12 Combat Outcomes) */}
            <section className={`rounded-xl border p-5 ${cardSurface}`}>
              <h3 className={`text-base md:text-lg font-bold mb-3 ${accentText}`}>
                บันทึกประวัติการปฏิบัติภารกิจ (12 รูปแบบผลลัพธ์ · ป้องกันรางวัลซ้ำซ้อนด้วย Resolution ID)
              </h3>
              {missionHistory.length === 0 ? (
                <div className="text-xs text-stone-400">
                  ยังไม่มีประวัติภารกิจที่เสร็จสิ้นในชีวิตนี้
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {missionHistory.map((mh) => (
                    <div
                      key={mh.id}
                      className="p-3.5 rounded-xl bg-black/35 border border-white/10 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                        <span className="text-stone-100">
                          [อายุ {mh.ageYears} ปี เดือนที่ {mh.ageMonths + 1}] {mh.missionTitle} (Rank {mh.rank})
                        </span>
                        <span className="text-amber-300">
                          {COMBAT_OUTCOME_LABELS_TH[mh.outcomeCode]}
                        </span>
                      </div>
                      <div className="text-stone-300">{mh.summaryText}</div>
                      {mh.worldConsequences.length > 0 && (
                        <div className="text-[11px] text-emerald-300">
                          ผลต่อโลก/ภูมิภาค: {mh.worldConsequences.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Classic Quick Dungeon / Gate Raid List */}
            <section className={`rounded-xl border p-5 ${cardSurface}`}>
              <h3 className={`text-base font-bold mb-1 ${accentText}`}>
                {isIsekai
                  ? 'การสำรวจดันเจี้ยนแบบเร่งด่วน (Quick Dungeon Raid)'
                  : 'การบุกเคลียร์เกตแบบเร่งด่วน (Quick Gate Raid)'}
              </h3>
              <p className="text-xs text-stone-400 mb-3">
                สำหรับผู้เล่นที่ต้องการส่งทีมเข้าเคลียร์พื้นที่ในขั้นตอนเดียวโดยไม่ต้องแยกเฟส
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dungeons.map((dng) => {
                  const totalPower = playerPower + partyEval.teamPower;
                  const ratio = totalPower / dng.recommendedPower;
                  const entryCheck = CombatResolutionEngine.checkGateEntryEligibility(state, dng);
                  return (
                    <div
                      key={dng.id}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                        entryCheck.allowed
                          ? 'bg-black/30 border-white/10'
                          : 'bg-black/15 border-white/5 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className={`font-bold font-mono-num ${accentText}`}>
                            Rank {dng.rank} · พลังแนะนำ {dng.recommendedPower}
                          </span>
                          <span
                            className={
                              ratio >= 1.15
                                ? 'text-emerald-400'
                                : ratio >= 0.85
                                ? 'text-amber-300'
                                : 'text-rose-400 font-semibold'
                            }
                          >
                            {ratio >= 1.15 ? 'โอกาสชนะสูง' : ratio >= 0.85 ? 'สูสี' : 'อันตรายสูง'}
                          </span>
                        </div>
                        <div className="font-bold text-sm text-stone-100">{dng.name}</div>
                        <div className="text-xs text-stone-400">บอส: {dng.bossName}</div>
                        {!entryCheck.allowed && entryCheck.reason && (
                          <div className="text-[11px] text-rose-300 mt-1">🔒 {entryCheck.reason}</div>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                        <span className="text-amber-300 font-mono-num">
                          ~{dng.baseRewardMoney} 🪙 · ผลงาน +{dng.baseMerit}
                        </span>
                        <button
                          disabled={!entryCheck.allowed}
                          onClick={() => onRunDungeon(dng.id)}
                          className={`px-3 py-1 rounded-lg font-bold ${
                            !entryCheck.allowed
                              ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              : 'bg-white/15 hover:bg-white/25 text-stone-100'
                          }`}
                        >
                          ส่งทีมบุกด่วน
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    );
  }

  // =====================================
  // 6.5 PHASE 5: WORLD STORY & TRUE BUTTERFLY EFFECT PANEL
  // =====================================
  if (activeTab === 'world_story') {
    const ws = MainStoryDirector.ensureWorldStoryState(state);
    const mainNodes = getMainStoryNodesForWorld(character.world);
    const allEndings = getEndingsForWorld(character.world);
    const resolvedMainCount = mainNodes.filter(
      (n) => ws.nodeStatuses[n.id] === 'RESOLVED' || ws.resolvedNodeIds.includes(n.id)
    ).length;

    // C. Important Actors: only show actors known to player or public faction/kingdom leaders
    const allRoleAssignments = Object.values(ws.actorRoles);
    const knownActors = allRoleAssignments.filter((ar) => {
      if (!ar.npcId || ar.isPlayerHolder) return true;
      const npc = npcs.find((n) => n.id === ar.npcId);
      if (!npc) return true;
      return (
        npc.knownToPlayer !== false ||
        ar.role === 'KINGDOM_RULER' ||
        ar.role === 'GUILD_LEADER'
      );
    });

    // D. Story History: only events known to player / public news
    const knownStoryHistory = ws.storyHistory.filter((h) => h.isKnownToPlayer !== false);
    const latestEntry = knownStoryHistory[0];
    const latestParticipationMode =
      latestEntry?.participationMode ||
      (ws.playerParticipationCount > 0 ? 'DIRECT_PARTICIPANT' : 'OBSERVER');
    const autonomousResolvedCount = Math.max(
      0,
      ws.storyHistory.length - ws.playerParticipationCount
    );

    // E. Player Causal Impact
    const playerCausalNodes = ws.causalGraph.filter((c) => c.isKnownToPlayer !== false);
    const allActiveCrises = world.activeCrises || [];

    const participationLabels: Record<string, string> = {
      DIRECT_PARTICIPANT: 'ผู้เข้าร่วมเหตุการณ์โดยตรง (Direct Participant)',
      SUPPORTER: 'ผู้สนับสนุนเบื้องหลัง / เศรษฐกิจ / ข่าวกรอง (Supporter)',
      OPPOSITION: 'ฝ่ายต่อต้าน / ขั้วตรงข้าม (Opposition)',
      OBSERVER: 'ผู้สังเกตการณ์ผ่านข่าวสารของโลก (Observer)',
      UNAWARE: 'พลเรือนทั่วไปที่ดำเนินชีวิตของตน (Unaware)'
    };

    const crisisStateColors: Record<string, string> = {
      DORMANT: 'bg-stone-500/20 text-stone-300 border-stone-500/40',
      EMERGING: 'bg-sky-500/20 text-sky-200 border-sky-500/40',
      ESCALATING: 'bg-amber-500/25 text-amber-200 border-amber-500/50',
      CRITICAL: 'bg-rose-500/30 text-rose-200 border-rose-500/60',
      RESOLVING: 'bg-purple-500/25 text-purple-200 border-purple-400/50',
      RESOLVED: 'bg-emerald-500/25 text-emerald-200 border-emerald-500/50',
      FAILED: 'bg-red-900/40 text-red-200 border-red-500/60'
    };

    return (
      <div className="space-y-4">
        <section className={`rounded-xl border p-4 md:p-6 ${cardSurface}`}>
          {/* Top Header & Sub-Tab Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-4">
            <div>
              <div className="text-xs text-stone-400">
                มหากาพย์เนื้อเรื่องหลักของโลก · ACT {ws.currentAct} / 5 ({ws.actTitle})
              </div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                {ws.mainArcTitle}
              </h2>
              <p className="text-xs text-stone-300 mt-0.5">
                สถานะของคุณต่อเหตุการณ์ล่าสุด:{' '}
                <strong className="text-amber-300">
                  {participationLabels[latestParticipationMode] || latestParticipationMode}
                </strong>{' '}
                · เข้าร่วมตัดสินใจแล้ว {ws.playerParticipationCount} เหตุการณ์ (โลกดำเนินเอง{' '}
                {autonomousResolvedCount} เหตุการณ์)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {(
                [
                  { id: 'overview', label: 'A & B. สถานะโลก & เนื้อเรื่องหลัก' },
                  {
                    id: 'personal_stories',
                    label: `เรื่องราวของผู้คน (${(state.npcPersonalStories || []).length})`
                  },
                  { id: 'actors', label: `C. ตัวละครสำคัญ (${knownActors.length})` },
                  { id: 'history', label: `D. บันทึกเนื้อเรื่อง (${knownStoryHistory.length})` },
                  { id: 'causal', label: `E. ผลกระทบของคุณ (${playerCausalNodes.length})` }
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWorldStorySubTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    worldStorySubTab === t.id
                      ? isIsekai
                        ? 'bg-amber-500 text-stone-950'
                        : 'bg-sky-500 text-slate-950'
                      : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <NpcProfileModal
            state={state}
            npc={inspectedNpc}
            onClose={() => setInspectedNpcId(null)}
          />

          {/* PHASE 9.4 PERSONAL STORY JOURNAL (Section 41: เรื่องราวของผู้คน — no fake progress bar, no spoilers) */}
          {worldStorySubTab === 'personal_stories' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs text-stone-300">
                <strong className={accentText}>เรื่องราวของผู้คน (Personal Story Journal):</strong>{' '}
                บันทึกเฉพาะสายเรื่องราวและภาระผูกพันที่เกิดขึ้นจริงกับบุคคลในชีวิตของคุณ โดยไม่สร้างแถบความคืบหน้าปลอมและไม่เปิดเผยเหตุการณ์ในอนาคตล่วงหน้า
              </div>

              {(state.npcPersonalStories || []).length === 0 ? (
                <div className="p-6 rounded-xl bg-black/25 border border-white/10 text-center text-xs text-stone-400">
                  ยังไม่มีบันทึกสายเรื่องราวส่วนตัวของผู้คน เรื่องราวจะเกิดขึ้นจริงเมื่อคุณมีปฏิสัมพันธ์และเหตุการณ์สำคัญร่วมกับ NPC
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {(state.npcPersonalStories || []).map((thread) => {
                    const relNpc = npcs.find((n) => n.id === thread.ownerNpcId);
                    const pendingCommitments = (state.commitments || []).filter(
                      (c) =>
                        c.counterpartyNpcId === thread.ownerNpcId &&
                        (c.status === 'PROPOSED' ||
                          c.status === 'ACCEPTED' ||
                          c.status === 'IN_PROGRESS' ||
                          c.status === 'RENEGOTIATED')
                    );

                    return (
                      <div
                        key={thread.threadId}
                        className="p-4 rounded-xl bg-black/35 border border-white/15 text-xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className={`font-bold text-sm ${accentText}`}>{thread.titleThai}</div>
                            <div className="text-[11px] text-stone-300 mt-0.5">
                              บุคคลที่เกี่ยวข้อง:{' '}
                              {relNpc ? (
                                <button
                                  type="button"
                                  onClick={() => setInspectedNpcId(relNpc.id)}
                                  className="underline font-bold text-amber-200 hover:text-amber-100"
                                >
                                  {relNpc.name}
                                </button>
                              ) : (
                                <strong>{thread.ownerNpcName}</strong>
                              )}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              thread.status === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : thread.status === 'COMPLETED' || thread.status === 'AUTONOMOUSLY_RESOLVED'
                                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                                : thread.status === 'CANCELLED'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                            }`}
                          >
                            {thread.status === 'ACTIVE'
                              ? 'กำลังดำเนินเรื่อง'
                              : thread.status === 'COMPLETED'
                              ? 'คลี่คลายแล้ว'
                              : thread.status === 'AUTONOMOUSLY_RESOLVED'
                              ? 'ดำเนินต่อด้วยตนเองแล้ว'
                              : thread.status === 'CANCELLED'
                              ? 'ยุติลงตามเหตุการณ์'
                              : 'รอจังหวะตามธรรมชาติ'}
                          </span>
                        </div>

                        <div className="text-stone-300 space-y-1">
                          <div>
                            <span className="text-stone-400">เหตุการณ์เริ่มต้น:</span>{' '}
                            {thread.originEventId}
                          </div>
                          <div>
                            <span className="text-stone-400">สถานะล่าสุดที่รับรู้:</span>{' '}
                            <strong className="text-stone-100">{thread.latestKnownUpdateThai}</strong>
                          </div>
                          {thread.pastDecisionIds.length > 0 && (
                            <div>
                              <span className="text-stone-400">การตัดสินใจที่เกี่ยวข้อง:</span>{' '}
                              {thread.pastDecisionIds.slice(-2).join(' · ')}
                            </div>
                          )}
                          {thread.outcomeSummaryThai && (
                            <div>
                              <span className="text-stone-400">ผลที่เกิดขึ้นแล้ว:</span>{' '}
                              {thread.outcomeSummaryThai}
                            </div>
                          )}
                          {pendingCommitments.length > 0 && (
                            <div className="text-amber-200">
                              <span className="text-stone-400">ภาระผูกพันที่ค้างอยู่:</span>{' '}
                              {pendingCommitments.map((c) => c.titleThai).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB 1: A. WORLD STATUS & B. MAIN STORY */}
          {worldStorySubTab === 'overview' && (
            <div className="space-y-5">
              {/* B. MAIN STORY PROGRESS CARD */}
              <div className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-stone-400">B. MAIN STORY — เส้นเรื่องหลักของโลก</div>
                    <div className={`text-lg font-bold ${accentText}`}>
                      {ws.mainArcTitle} — {ws.actTitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        ws.status === 'COMPLETED' || ws.status === 'RESOLVED_EARLY'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                      }`}
                    >
                      {ws.status === 'IN_PROGRESS'
                        ? `กำลังดำเนินอยู่ (ACT ${ws.currentAct}/5)`
                        : ws.status === 'RESOLVED_EARLY'
                        ? 'คลี่คลายวิกฤตล่วงหน้าสำเร็จ'
                        : 'บรรลุฉากจบของยุคสมัยแล้ว'}
                    </span>
                    <span className="text-xs font-mono-num text-stone-300">
                      Node {resolvedMainCount}/{mainNodes.length}
                    </span>
                  </div>
                </div>

                {/* Act Progress Bar (Acts 1 to 5) */}
                <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-bold">
                  {[1, 2, 3, 4, 5].map((actNum) => {
                    const reached = ws.currentAct >= actNum;
                    const current = ws.currentAct === actNum;
                    return (
                      <div
                        key={actNum}
                        className={`py-1.5 px-2 rounded-lg border ${
                          current
                            ? isIsekai
                              ? 'bg-amber-500 text-stone-950 border-amber-300'
                              : 'bg-sky-500 text-slate-950 border-sky-300'
                            : reached
                            ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40'
                            : 'bg-black/30 text-stone-500 border-white/5'
                        }`}
                      >
                        ACT {actNum}
                      </div>
                    );
                  })}
                </div>

                {/* Reached Ending Banner (if completed) */}
                {ws.endingTitle && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/50 space-y-1">
                    <div className="text-xs font-bold text-emerald-300">
                      ★ บทสรุปแห่งยุคสมัย (Main Story Ending Reached): {ws.endingTitle}
                    </div>
                    <p className="text-xs text-stone-200">{ws.endingSummary}</p>
                  </div>
                )}

                {/* Latest Event Summary */}
                <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs space-y-1">
                  <div className="flex items-center justify-between text-stone-400">
                    <span>เหตุการณ์เนื้อเรื่องหลักล่าสุด:</span>
                    <span className="font-mono-num text-amber-300">
                      {latestEntry ? latestEntry.title : 'รอยุคสมัยแห่งการเปลี่ยนแปลง'}
                    </span>
                  </div>
                  <p className="text-stone-200">
                    {latestEntry
                      ? latestEntry.summary
                      : 'คลื่นความเปลี่ยนแปลงกำลังก่อตัวขึ้นในโลก เดินเวลาต่อไปเพื่อติดตามเหตุการณ์สำคัญ'}
                  </p>
                </div>
              </div>

              {/* A. WORLD STATUS & STATEFUL CRISES */}
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-stone-400">
                      A. WORLD STATUS — สถานการณ์โลกและวิกฤตการณ์ (Stateful Crisis System)
                    </div>
                    <div className="text-sm font-bold text-stone-100">
                      ระดับภัยคุกคาม {world.threatLevel}% · ความตึงเครียดการเมือง{' '}
                      {world.politicalTension ?? world.warTension}% · ความตึงเครียดสงคราม{' '}
                      {world.warTension}% · เสถียรภาพ {world.stability}%
                    </div>
                  </div>
                </div>

                {allActiveCrises.length === 0 ? (
                  <div className="p-3 rounded-lg bg-black/25 border border-white/5 text-xs text-stone-400">
                    ยังไม่มีวิกฤตการณ์ระดับมหภาคที่ปะทุขึ้นในขณะนี้ (สถานะ DORMANT)
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allActiveCrises.map((cr) => {
                      const cState = cr.state || (cr.resolved ? 'RESOLVED' : 'EMERGING');
                      const cProg = cr.crisisProgress ?? cr.severity;
                      const rProg = cr.responseProgress ?? 0;
                      return (
                        <div
                          key={cr.id}
                          className="p-3.5 rounded-xl bg-black/35 border border-white/10 text-xs space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-sm text-stone-100">{cr.title}</div>
                              <div className="text-[11px] text-stone-400">
                                พื้นที่: {cr.location} · สาเหตุ: {cr.cause}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-mono-num font-bold shrink-0 ${
                                crisisStateColors[cState] || 'bg-white/10 text-stone-200'
                              }`}
                            >
                              {cState}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-rose-300">
                                ความรุนแรงวิกฤต (Crisis Progress)
                              </span>
                              <span className="font-mono-num font-bold text-rose-200">
                                {cProg}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-rose-500"
                                style={{ width: `${Math.min(100, cProg)}%` }}
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-emerald-300">
                                การรับมือของโลกและผู้เล่น (Response Progress)
                              </span>
                              <span className="font-mono-num font-bold text-emerald-200">
                                {rProg}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500"
                                style={{ width: `${Math.min(100, rProg)}%` }}
                              />
                            </div>
                          </div>

                          {cr.resolutionConditionText && (
                            <div className="text-[11px] text-stone-400 pt-1 border-t border-white/5">
                              เงื่อนไขคลี่คลาย: {cr.resolutionConditionText}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Side Story Arcs & Possible Endings Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2.5 text-xs">
                  <h3 className={`font-bold text-sm ${accentText}`}>
                    เนื้อเรื่องรองของโลก (Side Story Arcs — {ws.sideArcs.length} สาย)
                  </h3>
                  {ws.sideArcs.map((arc) => (
                    <div
                      key={arc.arcId}
                      className="p-3 rounded-lg bg-black/30 border border-white/5 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-100">{arc.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-mono-num font-bold ${
                            arc.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : arc.status === 'ACTIVE'
                              ? 'bg-amber-500/20 text-amber-200'
                              : 'bg-white/10 text-stone-400'
                          }`}
                        >
                          {arc.status} ({arc.resolvedNodeIds.length}/3)
                        </span>
                      </div>
                      <p className="text-stone-400 text-[11px]">
                        {arc.outcomeSummary || arc.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2.5 text-xs">
                  <h3 className={`font-bold text-sm ${accentText}`}>
                    เส้นทางฉากจบที่เป็นไปได้ของโลก ({allEndings.length} Endings)
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {allEndings.map((endDef) => {
                      const isReached = ws.endingId === endDef.id;
                      return (
                        <div
                          key={endDef.id}
                          className={`p-2.5 rounded-lg border ${
                            isReached
                              ? 'bg-emerald-950/35 border-emerald-400/50'
                              : 'bg-black/25 border-white/5'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-stone-100">{endDef.title}</span>
                            {isReached && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500 text-stone-950 font-bold">
                                ฉากจบที่บรรลุ
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-400 mt-0.5">{endDef.subtitle}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: C. IMPORTANT ACTORS (8 Story Roles & Dynamic Succession) */}
          {worldStorySubTab === 'actors' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
                <strong className={accentText}>C. IMPORTANT ACTORS (ระบบสืบทอดบทบาทเนื้อเรื่อง):</strong>{' '}
                แสดงเฉพาะตัวละครสำคัญในเส้นเรื่องโลกที่คุณรู้จักหรือเป็นผู้นำสาธารณะ หากผู้ถือบทบาทเสียชีวิต ระบบจะคัดเลือกผู้สืบทอดที่มีชีวิตและผ่านเกณฑ์พลัง/ตำแหน่งขึ้นมาแทนทันทีโดยไม่เสกตัวละครไร้ที่มา
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {knownActors.map((roleSlot) => {
                  const holderNpc =
                    roleSlot.npcId && roleSlot.npcId !== 'player'
                      ? npcs.find((n) => n.id === roleSlot.npcId)
                      : undefined;
                  const isAlive = roleSlot.isPlayerHolder
                    ? character.alive
                    : Boolean(holderNpc && holderNpc.alive);
                  const facName = roleSlot.factionId
                    ? world.factions.find((f) => f.id === roleSlot.factionId)?.name
                    : holderNpc?.factionName;

                  return (
                    <div
                      key={roleSlot.role}
                      className="p-4 rounded-xl bg-black/35 border border-white/15 text-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-stone-400 font-semibold">
                            บทบาท: {roleSlot.labelThai} ({roleSlot.role})
                          </div>
                          <div className={`text-base font-bold ${accentText}`}>
                            {roleSlot.npcName || 'ว่างลงชั่วคราว (ไร้ผู้สืบทอดที่ผ่านเกณฑ์)'}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isAlive && roleSlot.npcId
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          }`}
                        >
                          {isAlive && roleSlot.npcId ? 'ปฏิบัติหน้าที่อยู่' : 'ตำแหน่งว่างลง'}
                        </span>
                      </div>

                      {holderNpc && (
                        <div className="text-stone-300 space-y-0.5">
                          <div>
                            อาชีพ: <strong>{holderNpc.careerName}</strong> ·{' '}
                            {holderNpc.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${holderNpc.rank}`} · พลังรบ{' '}
                            <strong className="font-mono-num">{Math.round(holderNpc.stats.power)}</strong>
                          </div>
                          <div className="text-stone-400">
                            สังกัด: {facName || holderNpc.factionName} · ความสัมพันธ์กับคุณ:{' '}
                            <span className="text-amber-300 font-mono-num">
                              ผูกพัน {holderNpc.affection} / ไว้ใจ {holderNpc.trust ?? 0}
                            </span>
                          </div>
                        </div>
                      )}

                      {roleSlot.replacementHistory.length > 0 && (
                        <div className="p-2 rounded bg-black/30 border border-white/5 text-[11px] text-stone-400 space-y-0.5">
                          <div className="font-semibold text-stone-300">
                            ประวัติการสืบทอดตำแหน่ง ({roleSlot.replacementHistory.length} รุ่น):
                          </div>
                          {roleSlot.replacementHistory.map((ph, idx) => (
                            <div key={idx}>
                              · {ph.oldNpcName} → {ph.newNpcName} ({TimeEngine.formatLifeAge(ph.tick)}: {ph.reason})
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: D. STORY HISTORY */}
          {worldStorySubTab === 'history' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
                <strong className={accentText}>D. STORY HISTORY:</strong> ลำดับเหตุการณ์สำคัญในเส้นเรื่องหลักและเนื้อเรื่องรองของโลกที่เกิดขึ้นจริงตามลำดับเวลา พร้อมระบุผู้ตัดสินใจและผลกระทบต่อโลก
              </div>

              {knownStoryHistory.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-400">
                  ยังไม่มีเหตุการณ์ในเส้นเรื่องหลักของโลกที่เปิดเผยต่อสาธารณะ เดินเวลาต่อไปเพื่อติดตามความเคลื่อนไหวของโลก
                </div>
              ) : (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                  {knownStoryHistory.map((item) => {
                    const isPlayerResolved =
                      item.participationMode === 'DIRECT_PARTICIPANT' ||
                      item.participationMode === 'SUPPORTER' ||
                      item.participationMode === 'OPPOSITION';
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-black/35 border border-white/15 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200 font-mono-num font-bold text-[10px]">
                              ACT {item.act} · อายุ {item.ageYears} ปี
                            </span>
                            <span className={`font-bold text-sm ${accentText}`}>{item.title}</span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                              isPlayerResolved
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                            }`}
                          >
                            {isPlayerResolved
                              ? `คุณมีส่วนร่วม (${item.participationMode})`
                              : `ดำเนินโดยโลก (${item.actors.join(', ') || 'ขั้วอำนาจโลก'})`}
                          </span>
                        </div>

                        <div className="text-amber-200/90 font-semibold">{item.outcomeLabel}</div>
                        <p className="text-stone-200">{item.summary}</p>

                        {item.stateChanges.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.stateChanges.map((ct, idx) => (
                              <span
                                key={idx}
                                className="text-[11px] px-2 py-0.5 rounded bg-black/40 border border-white/10 text-emerald-300 font-mono-num"
                              >
                                {ct}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB 4: E. PLAYER IMPACT (True Butterfly Effect Causal Graph) */}
          {worldStorySubTab === 'causal' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
                <strong className={accentText}>
                  E. PLAYER IMPACT (True Butterfly Effect Causal Graph):
                </strong>{' '}
                กราฟเชื่อมโยงเหตุและผลจากการกระทำของคุณและตัวละครในโลก (ACTION → IMMEDIATE → MID-TERM → WORLD-LEVEL IMPACT)
              </div>

              {playerCausalNodes.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-400">
                  ยังไม่มีบันทึกสายโซ่เหตุและผลในชีวิตนี้ เมื่อคุณตัดสินใจในเหตุการณ์สำคัญ ผลพวงระยะสั้น ระยะกลาง และระยะยาวจะปรากฏที่นี่
                </div>
              ) : (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                  {playerCausalNodes.map((cn) => (
                    <div
                      key={cn.id}
                      className="p-4 rounded-xl bg-black/35 border border-white/15 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <div>
                          <span className="text-stone-400 font-mono-num text-[11px]">
                            [อายุ {TimeEngine.formatLifeAge(cn.createdMonth)}] ผู้กระทำ:{' '}
                            <strong className="text-stone-200">{cn.causeActorName}</strong>
                          </span>
                          <div className={`font-bold text-sm ${accentText}`}>
                            ต้นเหตุ (Action): {cn.actionSummary}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-num font-bold ${
                            cn.status === 'RESOLVED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : cn.status === 'REROUTED'
                              ? 'bg-purple-500/25 text-purple-200 border border-purple-400/50'
                              : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                          }`}
                        >
                          {cn.status === 'RESOLVED'
                            ? `ส่งผลสมบูรณ์แล้ว (${TimeEngine.formatLifeAge(cn.resolvedMonth ?? cn.effectiveMonth)})`
                            : cn.status === 'REROUTED'
                            ? 'เปลี่ยนเส้นทาง (Rerouted เนื่องจากตัวละครเสียชีวิต)'
                            : `รอส่งผลระยะยาว (เป้าหมาย: ${TimeEngine.formatLifeAge(cn.effectiveMonth)})`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/5">
                          <div className="text-[11px] font-bold text-emerald-300 mb-1">
                            1. ผลกระทบทันที (Immediate)
                          </div>
                          <div className="text-[11px] text-stone-200">{cn.effects.immediate}</div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/5">
                          <div className="text-[11px] font-bold text-amber-300 mb-1">
                            2. ผลกระทบระยะกลาง (Mid-Term)
                          </div>
                          <div className="text-[11px] text-stone-200">
                            {cn.effects.midTerm || 'ปรับเปลี่ยนเงื่อนไขเหตุการณ์ถัดไป'}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/5">
                          <div className="text-[11px] font-bold text-sky-300 mb-1">
                            3. ผลกระทบระดับโลก (World / Long-Term)
                          </div>
                          <div className="text-[11px] text-stone-200">
                            {cn.effects.worldLevel || cn.effects.longTerm || 'บันทึกในประวัติศาสตร์โลก'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400 pt-1">
                        <span>ระบบที่ได้รับผลกระทบ: {cn.affectedSystems.join(', ')}</span>
                        {cn.effects.stateDeltaSummary.length > 0 && (
                          <span className="text-emerald-300 font-mono-num">
                            การเปลี่ยนแปลงสถานะ: {cn.effects.stateDeltaSummary.slice(0, 4).join(' · ')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =====================================
  // 7. LIVING WORLD & AUTONOMOUS FACTIONS PANEL (PHASE 4)
  // =====================================
  if (activeTab === 'world') {
    const playerInfluence = WorldSimulationEngine.calculatePlayerWorldInfluence(state);
    const pop = world.populationStats;
    const regions = world.regions || [];
    const activeCrises = (world.activeCrises || []).filter((c) => !c.resolved);
    const activeGates = world.activeGates || [];
    const historyEvents = world.historicalEvents || [];
    const currentYear = Math.floor(character.ageMonths / 12);
    const currentMonth = TimeEngine.getDisplayMonth(character.ageMonths);

    const metrics = [
      { label: 'เศรษฐกิจ (Economy)', val: world.economy },
      { label: 'เสถียรภาพ (Stability)', val: world.stability },
      { label: 'ระดับภัยคุกคาม (Threat Level)', val: world.threatLevel },
      { label: 'ความตึงเครียดการเมือง (Political Tension)', val: world.politicalTension ?? world.warTension },
      { label: 'ความตึงเครียดสงคราม (War Tension)', val: world.warTension },
      { label: 'ความปลอดภัยสาธารณะ (Public Safety)', val: world.publicSafety }
    ];

    const filteredNews = world.worldNews.filter((n) => {
      if (worldNewsFilter === 'ALL') return true;
      if (worldNewsFilter === 'npc') return n.newsFilterCategory === 'NPC' || n.category === 'npc';
      if (worldNewsFilter === 'guild') return n.newsFilterCategory === 'Guild' || n.category === 'guild';
      if (worldNewsFilter === 'kingdom')
        return n.newsFilterCategory === 'Kingdom' || n.category === 'kingdom' || n.category === 'war';
      if (worldNewsFilter === 'gate')
        return n.newsFilterCategory === 'Gate' || n.category === 'gate' || n.category === 'dungeon';
      if (worldNewsFilter === 'world_events')
        return n.newsFilterCategory === 'World Events' || n.category === 'economy' || n.category === 'catastrophe';
      return true;
    });

    return (
      <div className="space-y-4">
        {/* Phase 11.6 Civilization / Phase 9.6 Politics / Legacy Living World Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWorldViewMode('civilization116')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
              worldViewMode === 'civilization116'
                ? isIsekai
                  ? 'bg-[#7549F8] border-[#FFC857]/60 text-white shadow'
                  : 'bg-[#0EA5E9] border-[#27E5FF]/60 text-slate-950 shadow'
                : 'bg-white/5 border-white/15 text-stone-300 hover:bg-white/10'
            }`}
          >
            โลกและอารยธรรม (ยุคสมัยและเทคโนโลยี)
          </button>
          <button
            type="button"
            onClick={() => setWorldViewMode('politics96')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
              worldViewMode === 'politics96'
                ? isIsekai
                  ? 'bg-[#7549F8] border-[#FFC857]/60 text-white shadow'
                  : 'bg-[#0EA5E9] border-[#27E5FF]/60 text-slate-950 shadow'
                : 'bg-white/5 border-white/15 text-stone-300 hover:bg-white/10'
            }`}
          >
            ภูมิรัฐศาสตร์ การทูต และสงครามโลก (6 หมวด)
          </button>
          <button
            type="button"
            onClick={() => setWorldViewMode('legacy_world')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
              worldViewMode === 'legacy_world'
                ? isIsekai
                  ? 'bg-[#7549F8] border-[#FFC857]/60 text-white shadow'
                  : 'bg-[#0EA5E9] border-[#27E5FF]/60 text-slate-950 shadow'
                : 'bg-white/5 border-white/15 text-stone-300 hover:bg-white/10'
            }`}
          >
            ขั้วอำนาจท้องถิ่น เกต และผีเสื้อขยับปีก
          </button>
        </div>

        {worldViewMode === 'civilization116' ? (
          <WorldAndCivilizationPanel
            state={state}
            onDispatchCivCommand={onDispatchSocietyCommand}
          />
        ) : worldViewMode === 'politics96' ? (
          <React.Suspense fallback={panelFallback}>
            <WorldPoliticsPanel
              state={state}
              onExecuteDiplomaticAction={onExecuteDiplomaticAction}
              onSetPoliticalDirection={onSetPoliticalDirection}
              onContributeGlobalCrisis={onContributeGlobalCrisis}
              onSupportRecoveryProject={onSupportRecoveryProject}
              onDispatchSocietyCommand={onDispatchSocietyCommand}
            />
          </React.Suspense>
        ) : (
        <section className={`rounded-xl border p-4 md:p-6 ${cardSurface}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-4">
            <div>
              <div className="text-xs text-stone-400">
                ยุคสมัย: <strong className="text-stone-200">{world.era || 'ยุคปัจจุบัน'}</strong> ·
                ปีที่ {currentYear} เดือนที่ {currentMonth}
              </div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                โลกจำลองที่มีชีวิต: {world.kingdomOrNationName} ({world.primaryCityName})
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                อิทธิพลต่อโลกของคุณ: <strong className="text-amber-300">{playerInfluence.tierLabel}</strong> (คะแนน {playerInfluence.score})
              </p>
            </div>

            {/* Phase 4 Sub-Tabs: WORLD OVERVIEW / FACTIONS / WORLD HISTORY / WORLD NEWS */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {(
                [
                  { id: 'overview', label: 'WORLD OVERVIEW' },
                  { id: 'factions', label: `FACTIONS (${world.factions.length})` },
                  { id: 'history', label: `WORLD HISTORY (${historyEvents.length})` },
                  { id: 'news', label: `WORLD NEWS (${world.worldNews.length})` }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWorldSubTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    worldSubTab === tab.id
                      ? isIsekai
                        ? 'bg-amber-500 text-stone-950'
                        : 'bg-sky-500 text-slate-950'
                      : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* SUB-TAB 1: WORLD OVERVIEW */}
          {worldSubTab === 'overview' && (
            <div className="space-y-5">
              {/* Macro Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {metrics.map((m) => (
                  <div key={m.label} className="p-3 rounded-lg bg-black/30 border border-white/10">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-stone-300">{m.label}</span>
                      <span className="font-mono-num font-bold text-stone-100">{m.val}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${isIsekai ? 'bg-amber-500' : 'bg-sky-500'}`}
                        style={{ width: `${m.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Crises */}
              {activeCrises.length > 0 && (
                <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-500/40 space-y-2">
                  <div className="text-xs font-bold text-rose-300">
                    ⚠️ วิกฤตการณ์ระดับโลกที่กำลังดำเนินอยู่ ({activeCrises.length} เหตุการณ์)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {activeCrises.map((cr) => (
                      <div
                        key={cr.id}
                        className="p-2.5 rounded-lg bg-black/35 border border-rose-500/30 text-xs"
                      >
                        <div className="flex justify-between font-bold text-rose-200">
                          <span>{cr.title}</span>
                          <span className="font-mono-num">รุนแรง {cr.severity}%</span>
                        </div>
                        <p className="text-stone-300 text-[11px] mt-0.5">{cr.cause}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Regions Overview */}
              <div>
                <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                  ภูมิภาคและเขตแดนสำคัญ (Regions — {regions.length} เขต)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {regions.map((reg) => {
                    const controller = world.factions.find(
                      (f) => f.id === reg.controllingFactionId
                    );
                    return (
                      <div
                        key={reg.id}
                        className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-stone-100">{reg.name}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-stone-200">
                            ดูแลโดย: {controller ? controller.name : 'เขตปกครองร่วม'}
                          </span>
                        </div>
                        <p className="text-stone-400 text-[11px]">{reg.description}</p>
                        <div className="grid grid-cols-3 gap-2 pt-1 font-mono-num text-[11px]">
                          <div className="text-emerald-300">เศรษฐกิจ: {reg.economy}%</div>
                          <div className="text-rose-300">ภัยคุกคาม: {reg.threatLevel}%</div>
                          <div className="text-amber-300">เกต/ดันเจี้ยน: {reg.activeGateCount}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active World Gates / Dungeons */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`text-sm font-bold ${accentText}`}>
                    {isIsekai
                      ? 'รอยแยกดันเจี้ยนในโลก (Global Dungeons & Autonomous Clearing)'
                      : 'สถานะเกตทั่วโลก (Global Gates & Autonomous Guild Raids)'}
                  </h3>
                  {!isIsekai && (
                    <span className="text-xs font-mono-num text-sky-300">
                      สถานะ First Gate: {world.firstGateOpened ? 'เปิดแล้ว (ยุคฮันเตอร์)' : 'ยังไม่เปิด (รอผู้เล่นอายุ 12 ปี)'}
                    </span>
                  )}
                </div>

                {activeGates.length === 0 ? (
                  <div className="p-4 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                    {!isIsekai && !world.firstGateOpened
                      ? 'โลกยังอยู่ในยุคปกติก่อนเหตุการณ์ "การเปิดเกตครั้งแรก" (First Gate Opening จะเกิดเมื่อตัวละครอายุครบ 12 ปีบริบูรณ์)'
                      : 'ยังไม่มีรอยแยกมิติหรือดันเจี้ยนเปิดใหม่ในขณะนี้'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {activeGates.slice(0, 6).map((g) => (
                      <div
                        key={g.id}
                        className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-stone-100">
                            [Rank {g.rank}] {g.name} ({g.type})
                          </div>
                          <div className="text-[11px] text-stone-400">
                            ความยาก {g.difficulty} ·{' '}
                            {g.clearedByActorName
                              ? `เคลียร์โดย: ${g.clearedByActorName}`
                              : `เปิดมาแล้ว ${g.monthsActive} เดือน (ความไม่เสถียร ${g.instability}%)`}
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded font-mono-num shrink-0 ${
                            g.status === 'CLEARED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : g.status === 'DUNGEON_BREAK'
                              ? 'bg-rose-500/25 text-rose-200 border border-rose-500/50'
                              : g.status === 'UNSTABLE'
                              ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50'
                              : 'bg-sky-500/20 text-sky-200 border border-sky-500/40'
                          }`}
                        >
                          {g.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tier 3 Abstract Population & Butterfly Effect Ledger */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pop && (
                  <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2">
                    <h4 className={`font-bold text-sm ${accentText}`}>
                      ประชากรจำลองระดับมหภาค (Tier 3 Abstract Population)
                    </h4>
                    <div className="grid grid-cols-2 gap-2 font-mono-num">
                      <div>
                        ประชากรรวม: <strong className="text-stone-100">{pop.totalPopulation.toLocaleString()}</strong>
                      </div>
                      <div>
                        {isIsekai ? 'นักผจญภัยทั้งหมด:' : 'ฮันเตอร์ที่ตื่นพลัง:'}{' '}
                        <strong className="text-amber-300">
                          {pop.activeCombatantsOrHunters.toLocaleString()}
                        </strong>
                      </div>
                      <div>
                        แรงงานพลเรือน: <strong className="text-stone-200">{pop.civilianWorkforce.toLocaleString()}</strong>
                      </div>
                      <div>
                        สมาชิกสังกัดกิลด์: <strong className="text-emerald-300">{pop.guildAffiliatedCount.toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2">
                  <h4 className={`font-bold text-sm ${accentText}`}>
                    ผลกระทบผีเสื้อขยับปีก (Butterfly Effect Ledger — {butterflyLedger.length})
                  </h4>
                  {butterflyLedger.length === 0 ? (
                    <div className="text-stone-400 py-4">
                      ยังไม่มีผลกระทบระยะยาวที่ถูกบันทึกในชีวิตนี้
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-44 overflow-y-auto">
                      {butterflyLedger.map((bf) => (
                        <div
                          key={bf.id}
                          className="p-2.5 rounded bg-black/30 border border-white/5 space-y-1"
                        >
                          <div className="flex justify-between text-stone-400 text-[11px]">
                            <span>อายุ {bf.originAgeYears} ปี</span>
                            <span className="font-mono-num text-amber-300">{bf.flagKey}</span>
                          </div>
                          <div className="font-semibold text-stone-100">{bf.actionSummary}</div>
                          {bf.triggeredConsequences.map((tc, idx) => (
                            <div key={idx} className="text-emerald-300 text-[11px]">
                              ↳ [อายุ {tc.ageYears} ปี] {tc.outcomeText}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: FACTIONS (KINGDOMS & HUNTER GUILDS) */}
          {worldSubTab === 'factions' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
                ขั้วอำนาจทุกแห่งบริหารงานอัตโนมัติ มีผู้นำที่มีชีวิต (หากผู้นำเสียชีวิตจะเกิดการสืบทอดตำแหน่งทันที)
                ทำสงคราม เจรจาสันติภาพ รับสมัครสมาชิก และส่งทีมเคลียร์เกต/ดันเจี้ยนทุกเดือน
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {world.factions.map((fac) => (
                  <div
                    key={fac.id}
                    className="p-4 rounded-xl bg-black/30 border border-white/15 flex flex-col justify-between gap-3 text-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-stone-400">
                            {fac.type.toUpperCase()} · สถานะ: <strong className="text-stone-200">{fac.status}</strong>
                          </div>
                          <div className={`text-base font-bold ${accentText}`}>{fac.name}</div>
                        </div>
                        <div className="text-right font-mono-num">
                          <div className="text-stone-100 font-bold">อิทธิพล {fac.influence}%</div>
                          {fac.guildLevel && (
                            <div className="text-amber-300">Guild Lv.{fac.guildLevel}</div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-black/30 border border-white/5">
                        <div>
                          <span className="text-stone-400">ผู้นำปัจจุบัน: </span>
                          <strong className="text-stone-100">{fac.leaderName || 'สภาบริหาร'}</strong>
                        </div>
                        <div>
                          <span className="text-stone-400">กำลังทหาร/รบ: </span>
                          <strong className="font-mono-num text-stone-100">
                            {fac.militaryStrength ?? fac.influence}
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone-400">คลังสมบัติ: </span>
                          <strong className="font-mono-num text-amber-300">
                            {(fac.treasury ?? 1000).toLocaleString()} 🪙
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone-400">ความภักดีของคุณ: </span>
                          <strong className="font-mono-num text-emerald-300">
                            {fac.playerReputation}
                          </strong>
                        </div>
                      </div>

                      {fac.territory && fac.territory.length > 0 && (
                        <div className="text-stone-300">
                          <span className="text-stone-400">เขตอิทธิพล:</span> {fac.territory.join(', ')}
                        </div>
                      )}

                      <div className="text-stone-300">
                        <span className="text-stone-400">นโยบายปัจจุบัน:</span>{' '}
                        <strong className="text-stone-100">{fac.currentPolicy || 'รักษาสมดุล'}</strong>
                      </div>

                      {fac.atWarWith && fac.atWarWith.length > 0 && (
                        <div className="p-2 rounded bg-rose-950/40 border border-rose-500/40 text-rose-200 font-semibold">
                          ⚔️ กำลังทำสงครามกับ:{' '}
                          {fac.atWarWith
                            .map((id) => world.factions.find((f) => f.id === id)?.name || id)
                            .join(', ')}
                        </div>
                      )}

                      {fac.history && fac.history.length > 0 && (
                        <div className="p-2 rounded bg-black/25 border border-white/5 text-[11px] text-stone-300 space-y-0.5">
                          <div className="text-stone-400 font-semibold">ประวัติความเคลื่อนไหวล่าสุด:</div>
                          {fac.history.slice(0, 2).map((h, i) => (
                            <div key={i}>· {h}</div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => onInterveneFaction(fac.id, 'support')}
                        className="px-2.5 py-1.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30 font-semibold"
                      >
                        สนับสนุน (100 🪙)
                      </button>
                      <button
                        onClick={() => onInterveneFaction(fac.id, 'oppose')}
                        className="px-2.5 py-1.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-200 hover:bg-rose-500/30 font-semibold"
                      >
                        ต่อต้าน (100 🪙)
                      </button>
                      <button
                        onClick={() => onInterveneFaction(fac.id, 'join_faction')}
                        className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-stone-100"
                      >
                        ขอเข้าร่วมสังกัด
                      </button>
                      {fac.atWarWith && fac.atWarWith.length > 0 && (
                        <button
                          onClick={() => onInterveneFaction(fac.id, 'mediate_peace')}
                          className="px-2.5 py-1.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 font-semibold"
                        >
                          ไกล่เกลี่ยสงคราม (200 🪙)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: WORLD HISTORY */}
          {worldSubTab === 'history' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
                บันทึกเหตุการณ์ประวัติศาสตร์สำคัญของโลก (World Historical Timeline) — บันทึกสงคราม การเปลี่ยนผู้นำ การเปิดเกตครั้งแรก การเคลียร์เกตระดับ S และผลกระทบระดับมหภาค
              </div>

              {historyEvents.length === 0 ? (
                <div className="text-center py-8 text-xs text-stone-400">
                  ยังไม่มีเหตุการณ์ระดับประวัติศาสตร์เพิ่มเติม
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                  {historyEvents.map((he) => (
                    <div
                      key={he.id}
                      className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`font-bold text-sm ${accentText}`}>{he.title}</span>
                        <span className="font-mono-num text-stone-400">
                          ปีที่ {he.year} เดือนที่ {TimeEngine.getDisplayMonth(he.worldMonth)} · {he.location}
                        </span>
                      </div>
                      <p className="text-stone-200">{he.summary}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-stone-400">
                        <span>ผู้เกี่ยวข้อง: {he.actors.join(', ')}</span>
                        <span className="text-emerald-300 font-mono-num">
                          {(he.worldEffects || []).join(' · ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB 4: WORLD NEWS */}
          {worldSubTab === 'news' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'ALL', label: 'ข่าวทั้งหมด' },
                  { id: 'npc', label: 'NPC' },
                  { id: 'guild', label: 'Guild (กิลด์)' },
                  { id: 'kingdom', label: 'Kingdom (อาณาจักร)' },
                  { id: 'gate', label: 'Gate / ดันเจี้ยน' },
                  { id: 'world_events', label: 'World Events' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setWorldNewsFilter(f.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                      worldNewsFilter === f.id
                        ? isIsekai
                          ? 'bg-[#7549F8] text-white'
                          : 'bg-[#27E5FF] text-[#09122C]'
                        : 'bg-black/30 text-stone-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredNews.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1"
                  >
                    <div className="flex justify-between text-stone-400 font-mono-num">
                      <span>
                        ปีที่ {n.year} เดือนที่ {(Math.max(0, n.month || 0) % 12) + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200 text-[10px]">
                        {(n.newsFilterCategory || n.category).toUpperCase()}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-stone-100">{n.headline}</div>
                    <div className="text-stone-300">{n.impactSummary}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
        )}
      </div>
    );
  }

  // =====================================
  // PHASE 6 — FAMILY & HOUSEHOLD PANEL
  // =====================================
  if (activeTab === 'family') {
    const famList = state.familyRelationships || [];
    const hh = state.household;
    const spouseRel = famList.find((r) => r.relation === 'spouse');
    const spouse = spouseRel
      ? npcs.find((n) => n.id === spouseRel.npcId)
      : npcs.find((n) => n.role === 'spouse');
    const maritalStatus = spouse ? (spouse.alive ? 'MARRIED' : 'WIDOWED') : 'SINGLE';
    const children = (state.childrenIds || [])
      .map((id) => npcs.find((n) => n.id === id))
      .filter(Boolean);
    const ageYears = Math.floor(character.ageMonths / 12);
    const eligibleRomances = npcs.filter(
      (n) =>
        n.alive &&
        n.role !== 'parent' &&
        n.role !== 'sibling' &&
        n.role !== 'child' &&
        !(state.childrenIds || []).includes(n.id) &&
        Math.floor(n.ageMonths / 12) >= 18
    );

    const familyTree = Phase94RelationshipStoryEngine.buildFamilyTreeViewModel(state);

    return (
      <div className="space-y-5">
        <NpcProfileModal
          state={state}
          npc={inspectedNpc}
          onClose={() => setInspectedNpcId(null)}
        />
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                ครอบครัว แผนผังสายเลือด และครัวเรือน (Family & Tree)
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                สถานะสมรส: <strong>{maritalStatus}</strong> · ความมั่นคงในครอบครัว:{' '}
                <strong>{hh?.familyStability ?? 75}/100</strong>
                {familyTree.hasCircularReference ? ' · ⚠️ พบการอ้างอิงซ้ำซ้อน' : ''}
              </p>
            </div>
            <div className="text-right text-xs font-mono-num">
              <div className="text-emerald-400">
                รายได้คู่สมรสช่วยครัวเรือน: +{state.personalFinances?.monthlySpouseContribution ?? 0} 🪙/ด.
              </div>
              <div className="text-rose-400">
                ค่าใช้จ่ายครัวเรือนรวม: -{hh?.monthlyExpenses ?? 0} 🪙/ด.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDynastyViewMode('dyn119')}
              className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                dynastyViewMode === 'dyn119'
                  ? isIsekai
                    ? 'bg-[#7549F8] text-white'
                    : 'bg-[#27E5FF] text-slate-950'
                  : 'bg-white/5 text-stone-300 border border-white/10'
              }`}
            >
              สายตระกูลและมรดก 3.0
            </button>
            <button
              type="button"
              onClick={() => setDynastyViewMode('dyn97')}
              className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                dynastyViewMode === 'dyn97'
                  ? isIsekai
                    ? 'bg-[#7549F8] text-white'
                    : 'bg-[#27E5FF] text-slate-950'
                  : 'bg-white/5 text-stone-300 border border-white/10'
              }`}
            >
              มุมมองตระกูลคลาสสิก
            </button>
          </div>

          <React.Suspense fallback={panelFallback}>
            {dynastyViewMode === 'dyn119' ? (
              <DynastyHubPanel
                state={state}
                onDispatchCommand={onDispatchSocietyCommand}
                onSelectNpcId={(npcId) => setInspectedNpcId(npcId)}
              />
            ) : (
              <>
                {/* PHASE 9.7B: DYNASTY REGISTRY, EXTENDED FAMILY TREE, BRANCHES, REPUTATION, TRADITIONS & GOALS */}
                <Phase97BDynastyPanel
                  state={state}
                  canManage={character.alive && state.status === 'PLAYING'}
                  onRenameDynasty={onRenameDynasty}
                  onAdoptTradition={onAdoptDynastyTradition}
                  onSelectNpcId={(npcId) => setInspectedNpcId(npcId)}
                />

                {/* PHASE 9.7C: WILL EDITOR, ESTATE TAX, DEBT SETTLEMENT & SUCCESSION LEDGER */}
                <Phase97CWillAndEstatePanel
                  state={state}
                  canManage={character.alive && state.status === 'PLAYING'}
                  onUpdateWill={onUpdateWill}
                  onRevokeWill={onRevokeWill}
                />

                {/* PHASE 9.7D: FAMILY KNOWLEDGE ARCHIVE, MENTORSHIP, HEIRLOOMS & LINEAGE TALENTS */}
                <Phase97DKnowledgePanel
                  state={state}
                  canManage={character.alive && state.status === 'PLAYING'}
                  onAuthorArchive={onAuthorArchive}
                  onStudyArchive={onStudyArchive}
                  onStartMentorship={onStartMentorship}
                  onEndMentorship={onEndMentorship}
                  onConsecrateHeirloom={onConsecrateHeirloom}
                  onBestowHeirloom={onBestowHeirloom}
                  onDesignateHeirloomRecipient={onDesignateHeirloomRecipient}
                />

                {/* PHASE 9.7E: GENERATIONAL CHRONICLE, ANCESTOR REPUTATION, FEUDS/ALLIANCES & WORLD ERAS */}
                <Phase97EGenerationalChroniclePanel
                  state={state}
                  canManage={character.alive && state.status === 'PLAYING'}
                  onDynastyDiplomacy={onDynastyDiplomacy}
                />
              </>
            )}
          </React.Suspense>

          {/* PHASE 9.4 SECTION 40: FAMILY TREE UI (Linked to real NPC IDs, cycle-checked, clickable to open 5-tab NPC Profile) */}
          <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className={`font-bold text-sm ${accentText}`}>
                แผนผังครอบครัว (Family Tree) — กดชื่อเพื่อดูโปรไฟล์
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                {familyTree.hasCircularReference
                  ? 'ตรวจพบความผิดปกติสายเลือด'
                  : 'ตรวจสอบสายเลือดปกติ'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {(
                [
                  { title: 'ปู่ ย่า ตา ยาย', list: familyTree.grandparents },
                  { title: 'พ่อ แม่ และผู้ปกครอง', list: familyTree.parentsAndGuardians },
                  { title: 'พี่น้อง', list: familyTree.siblings },
                  {
                    title: 'คู่ชีวิต (ปัจจุบันและประวัติเดิม)',
                    list: [
                      ...(familyTree.spouse ? [familyTree.spouse] : []),
                      ...familyTree.formerSpouses,
                    ],
                  },
                  { title: 'ลูกและทายาท', list: familyTree.children },
                  { title: 'หลาน', list: familyTree.grandchildren },
                ] as { title: string; list: NPCEntity[] }[]
              ).map((group) => (
                <div
                  key={group.title}
                  className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-1.5"
                >
                  <div className="font-bold text-[11px] text-stone-300">
                    {group.title} ({group.list.length})
                  </div>
                  {group.list.length === 0 ? (
                    <div className="text-[11px] text-stone-500">ไม่มีข้อมูลในสายนี้</div>
                  ) : (
                    <div className="space-y-1">
                      {group.list.map((member) => (
                        <button
                          key={`${group.title}_${member.id}`}
                          type="button"
                          onClick={() => setInspectedNpcId(member.id)}
                          className="w-full text-left p-1.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-stone-100 truncate">
                              {member.name}
                            </span>
                            <span
                              className={`text-[10px] font-semibold shrink-0 ${
                                member.alive ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {member.alive ? 'ยังมีชีวิต' : 'เสียชีวิตแล้ว'}
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-400">
                            {RelationshipEngine.getRoleThaiLabel(member.role)} · อายุ{' '}
                            {Math.max(0, Math.floor(member.ageMonths / 12))} ปี
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Spouse & Parenting Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2 text-xs">
              <div className={`font-bold text-sm ${accentText}`}>คู่สมรส / คนรักปัจจุบัน</div>
              {spouse ? (
                <div className="space-y-1.5">
                  <div className="font-bold text-base text-stone-100">
                    <button
                      type="button"
                      onClick={() => setInspectedNpcId(spouse.id)}
                      className="hover:underline text-left"
                    >
                      {spouse.name}
                    </button>{' '}
                    <span className="text-xs text-stone-400">
                      ({spouse.alive ? `อายุ ${Math.floor(spouse.ageMonths / 12)} ปี · ${spouse.careerName}` : 'ล่วงลับ'})
                    </span>
                  </div>
                  <div>
                    ความผูกพันคู่สมรส: <strong>{spouse.affection}/100</strong>
                  </div>
                  <div>
                    การสนับสนุนรายได้ครัวเรือน:{' '}
                    <strong className="text-emerald-400">
                      +{spouse.alive ? state.personalFinances?.monthlySpouseContribution ?? 0 : 0} 🪙/เดือน
                    </strong>
                  </div>
                  {spouse.alive && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onInteractNpc(spouse.id, 'plan_future')}
                        className="px-2.5 py-1 rounded bg-pink-500/20 border border-pink-400/40 text-pink-200 hover:bg-pink-500/30 font-semibold"
                      >
                        วางแผนอนาคตร่วมกัน
                      </button>
                      <button
                        type="button"
                        onClick={() => onInteractNpc(spouse.id, 'separate_spouse')}
                        className="px-2.5 py-1 rounded bg-stone-500/20 border border-stone-400/40 text-stone-300 hover:bg-stone-500/30 font-semibold"
                      >
                        แยกทางกันด้วยความเข้าใจ
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-stone-400">
                  คุณยังไม่มีคู่สมรส เมื่อทั้งสองฝ่ายอายุ 18 ปีขึ้นไป มีความยินยอมร่วมกัน และมีความผูกพัน/ความเชื่อใจเพียงพอ จึงสามารถขอแต่งงานได้
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2 text-xs">
              <div className={`font-bold text-sm ${accentText}`}>
                การมีบุตรและสืบทอดตระกูล ({children.length} คน)
              </div>
              <p className="text-stone-300">
                บุตรจะเติบโตขึ้นทุกเดือนตามเวลาจริง มีค่าสถานะและเลือกเส้นทางอาชีพเมื่ออายุครบ 18 ปี รวมถึงเป็นผู้รับมรดกเมื่อคุณสิ้นอายุขัย
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={customChildName}
                  onChange={(e) => setCustomChildName(e.target.value)}
                  placeholder="ตั้งชื่อบุตร (เว้นว่างเพื่อสุ่ม)..."
                  className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-stone-100"
                />
                <button
                  type="button"
                  disabled={ageYears < 18 || !onHaveChild}
                  onClick={() => {
                    onHaveChild?.(customChildName.trim() || undefined);
                    setCustomChildName('');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                    isIsekai
                      ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                      : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  } disabled:opacity-40`}
                >
                  ให้กำเนิดบุตร / รับทายาท
                </button>
              </div>
            </div>
          </div>

          {/* Children List */}
          <div className="space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>
              รายชื่อบุตรและทายาท ({children.length} คน)
            </h3>
            {children.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/20 border border-white/5 text-xs text-stone-400">
                ยังไม่มีบุตรหรือทายาทในครอบครัว
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {children.map((child) => {
                  if (!child) return null;
                  const cAge = Math.floor(child.ageMonths / 12);
                  return (
                    <div
                      key={child.id}
                      className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-stone-100">{child.name}</span>
                        <span className="font-mono-num text-amber-300">
                          อายุ {cAge} ปี ({child.alive ? 'มีชีวิต' : 'ล่วงลับ'})
                        </span>
                      </div>
                      <div className="text-stone-300">
                        สถานะ/อาชีพ: <strong>{child.careerName}</strong> · พลังรบ {child.stats.power}
                      </div>
                      <div className="text-stone-400">
                        อุปนิสัย: {(child.personalityTraits || []).join(' · ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Romance Candidates */}
          <div className="space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>
              สานสัมพันธ์ความรักและขอแต่งงาน (จำเป็นต้องอายุ 18 ปีขึ้นไป)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {eligibleRomances.map((npc) => {
                const rel = (state.socialConnections || []).find((r) => r.npcId === npc.id);
                return (
                  <div
                    key={npc.id}
                    className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-stone-100">{npc.name}</span>
                        <span className="text-stone-400 ml-1.5">({npc.careerName})</span>
                      </div>
                      <span className="font-mono-num text-amber-300">
                        ผูกพัน {npc.affection} · เชื่อใจ {rel?.trustLevel ?? npc.trust ?? 50}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={ageYears < 18 || !onCourtNpc}
                        onClick={() => onCourtNpc?.(npc.id)}
                        className="px-3 py-1.5 rounded-lg bg-pink-500/20 border border-pink-400/40 text-pink-200 hover:bg-pink-500/30 font-bold disabled:opacity-40"
                      >
                        ออกเดต / สานสัมพันธ์ผู้ใหญ่ (40 🪙)
                      </button>
                      <button
                        type="button"
                        disabled={
                          ageYears < 18 ||
                          maritalStatus === 'MARRIED' ||
                          !onProposeMarriage
                        }
                        onClick={() => onProposeMarriage?.(npc.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:bg-amber-500/30 font-bold disabled:opacity-40"
                      >
                        ขอแต่งงาน (ต้องการผูกพัน 60+)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // (Phase 9.5 unified EconomyPanel is rendered at the top of SecondaryPanels for activeTab === 'business')

  // =====================================
  // PHASE 6 — ASSETS, INVESTMENTS, LIFESTYLE & LOANS PANEL
  // =====================================
  if (activeTab === 'assets') {
    const pf = state.personalFinances;
    const assetTemplates = getPropertyTemplatesForWorld(character.world);
    const ownedAssets = state.assets || [];
    const activeDebts = state.debts || [];
    const lifestyleTiers = ['POOR', 'MODEST', 'COMFORTABLE', 'WEALTHY', 'LUXURY'] as const;

    return (
      <div className="space-y-5">
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className={`text-xl font-bold ${accentText}`}>
                ทรัพย์สิน การลงทุน หนี้สิน และระดับการใช้ชีวิต (Wealth & Assets)
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                เงินสด: <strong>{(pf?.cash ?? character.stats.money).toLocaleString()} 🪙</strong> · เงินออม:{' '}
                <strong>{(pf?.savings ?? 0).toLocaleString()} 🪙</strong> · หนี้สินรวม:{' '}
                <strong className="text-rose-400">{(pf?.totalDebt ?? 0).toLocaleString()} 🪙</strong>
              </p>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-stone-400">ความมั่งคั่งสุทธิ (Net Worth)</div>
              <div className={`text-lg font-bold ${accentText}`}>
                {(pf?.netWorth ?? character.stats.money).toLocaleString()} 🪙
              </div>
            </div>
          </div>

          {/* Lifestyle Selector */}
          <div className="space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>
              ระดับการใช้ชีวิตและค่าครองชีพรายเดือน (Lifestyle Tier)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {lifestyleTiers.map((tier) => {
                const cfg = LIFESTYLE_CONFIG[tier];
                const active = (pf?.lifestyle || 'MODEST') === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onChangeLifestyle?.(tier)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-stone-100'
                        : 'border-white/10 bg-black/30 text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-bold">{cfg.labelThai}</div>
                    <div className="font-mono-num text-amber-300 mt-0.5">
                      {isIsekai ? cfg.baseMonthlyCostIsekai : cfg.baseMonthlyCostHunter} 🪙/ด.
                    </div>
                    <div className="text-[10px] text-stone-400 mt-1">
                      Mood {cfg.moodBonus >= 0 ? `+${cfg.moodBonus}` : cfg.moodBonus} · ชื่อเสียง +{cfg.reputationMod}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Owned Assets */}
          <div className="space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>
              พอร์ตทรัพย์สินและอสังหาริมทรัพย์ที่ถือครอง ({ownedAssets.length} รายการ)
            </h3>
            {ownedAssets.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-black/25 border border-white/10 text-xs text-stone-400">
                ยังไม่มีทรัพย์สินหรือการลงทุนในครอบครอง
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ownedAssets.map((as) => (
                  <div
                    key={as.id}
                    className="p-3.5 rounded-xl bg-black/35 border border-white/15 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-stone-100">
                        {as.name}{' '}
                        <span className="text-[10px] text-stone-400">[{as.category}]</span>
                      </div>
                      <div className="font-mono-num text-[11px] text-stone-300">
                        มูลค่าปัจจุบัน: {as.currentValue.toLocaleString()} 🪙 · ปันผล +{as.monthlyIncome}/ด. · ค่าดูแล -{as.monthlyMaintenance}/ด.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSellAsset?.(as.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold hover:bg-rose-500/30 shrink-0"
                    >
                      ขายทอดตลาด
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buy Assets Market */}
          <div className="space-y-2">
            <h3 className={`text-sm font-bold ${accentText}`}>
              ตลาดซื้อขายอสังหาริมทรัพย์และการลงทุน
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {assetTemplates.map((tpl) => {
                const estMonthlyIncome = Math.round(tpl.basePrice * tpl.monthlyIncomeRate);
                const estMaintenance = Math.round(tpl.basePrice * tpl.monthlyMaintenanceRate);
                return (
                  <div
                    key={tpl.id}
                    className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-100">{tpl.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/10">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="text-stone-400 text-[11px]">{tpl.description}</p>
                      <div className="font-mono-num text-[11px] text-emerald-300 mt-1">
                        ราคาฐาน {tpl.basePrice.toLocaleString()} 🪙 · ผลตอบแทน ~+{estMonthlyIncome}/ด. · ค่าบำรุง ~-{estMaintenance}/ด.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBuyAsset?.(tpl.id)}
                      className={`w-full py-1.5 rounded-lg font-bold ${
                        isIsekai
                          ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                          : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      }`}
                    >
                      ซื้อทรัพย์สิน (~{tpl.basePrice.toLocaleString()} 🪙)
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Loans & Debt Management */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={`text-sm font-bold ${accentText}`}>
                ระบบสินเชื่อและการชำระหนี้ (Loans & Debt Restructuring)
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onTakeLoan?.('education', 800, 'สินเชื่อเพื่อการศึกษา')}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-100 font-semibold"
                >
                  กู้เพื่อการศึกษา (+800 🪙)
                </button>
                <button
                  type="button"
                  onClick={() => onTakeLoan?.('business', 2500, 'สินเชื่อขยายธุรกิจ')}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-100 font-semibold"
                >
                  กู้ลงทุนธุรกิจ (+2,500 🪙)
                </button>
                <button
                  type="button"
                  onClick={() => onTakeLoan?.('housing', 4000, 'สินเชื่อเคหะและที่ดิน')}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-100 font-semibold"
                >
                  กู้ซื้อที่อยู่อาศัย (+4,000 🪙)
                </button>
              </div>
            </div>

            {activeDebts.length === 0 ? (
              <div className="text-xs text-emerald-400">
                ปลอดภาระหนี้สินทั้งหมด (ไม่มีสินเชื่อคงค้าง)
              </div>
            ) : (
              <div className="space-y-2">
                {activeDebts.map((dbt) => (
                  <div
                    key={dbt.id}
                    className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-stone-100">
                        {dbt.name} [{dbt.category}]
                      </div>
                      <div className="font-mono-num text-[11px] text-rose-300">
                        เงินต้นคงเหลือ: {dbt.remainingBalance.toLocaleString()} 🪙 · ผ่อนเดือนละ{' '}
                        {dbt.monthlyPayment} 🪙 · ค้างชำระ {dbt.missedMonths} เดือน
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onRepayDebt?.(dbt.id, Math.min(500, dbt.remainingBalance))}
                        className="px-3 py-1 rounded-lg bg-emerald-500 text-stone-950 font-bold"
                      >
                        โปะหนี้ 500 🪙
                      </button>
                      <button
                        type="button"
                        onClick={() => onRepayDebt?.(dbt.id, dbt.remainingBalance)}
                        className="px-3 py-1 rounded-lg bg-amber-400 text-stone-950 font-bold"
                      >
                        ปิดยอดทั้งหมด
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // =====================================
  // PHASE 6 — EDUCATION, SOCIAL CLASS, POLITICS & LIFE GOALS PANEL
  // =====================================
  if (activeTab === 'society') {
    const institutions = getEducationInstitutionsForWorld(character.world);
    const socialClasses = isIsekai ? ISEKAI_SOCIAL_CLASSES : HUNTER_SOCIAL_CLASSES;
    const activeEdu = state.activeEducation;
    const pol = state.politicalInfluence;
    const goals = state.lifeGoals || [];
    const ageYears = Math.floor(character.ageMonths / 12);
    const stageKey = state.lifeStage || 'EARLY_CHILDHOOD';
    const stageInfo = LIFE_STAGE_INFO[stageKey] || LIFE_STAGE_INFO.EARLY_CHILDHOOD;

    return (
      <div className="space-y-5">
        <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-6`}>
          <div className="border-b border-white/10 pb-4">
            <h2 className={`text-xl font-bold ${accentText}`}>
              การศึกษา ชนชั้นทางสังคม การเมือง และเป้าหมายชีวิต (Education & Society)
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              ช่วงวัยปัจจุบัน: <strong>{stageInfo.labelThai}</strong> · ชนชั้น:{' '}
              <strong>{state.socialClass?.labelThai || character.socialClass}</strong>
            </p>
          </div>

          {/* 1. Education Enrollment */}
          <div className="space-y-3">
            <h3 className={`text-sm font-bold ${accentText}`}>
              สถาบันการศึกษาและหลักสูตรวิชาชีพ (Education Institutions)
            </h3>
            {activeEdu && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs">
                <div className="font-bold text-emerald-300">
                  กำลังศึกษาใน: {activeEdu.institutionName} ({activeEdu.monthsCompleted}/
                  {activeEdu.durationMonths} เดือน · GPA {activeEdu.gpaScore.toFixed(1)})
                </div>
                <div className="text-stone-300 mt-0.5">
                  เลือก Focus "ศึกษา/วิจัย" เพื่อเร่งผลการเรียนและเกียรตินิยม
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {institutions.map((inst) => {
                const graduated = (state.educationHistory || []).some(
                  (e) => e.institutionId === inst.id
                );
                return (
                  <div
                    key={inst.id}
                    className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-100">{inst.name}</span>
                        <span className="font-mono-num text-[11px] text-amber-300">
                          อายุ {inst.entryRequirements.minAgeYears}–{inst.entryRequirements.maxAgeYears} ปี · {inst.durationMonths} ด.
                        </span>
                      </div>
                      <p className="text-stone-400 text-[11px]">{inst.description}</p>
                      <div className="text-[11px] text-stone-300 font-mono-num">
                        ค่าเล่าเรียน {inst.tuitionPerMonth} 🪙/ด. · INT ขั้นต่ำ {inst.entryRequirements.minInt ?? 0}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={graduated || !!activeEdu}
                      onClick={() => onEnrollEducation?.(inst.id)}
                      className={`w-full py-1.5 rounded-lg font-bold ${
                        graduated
                          ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                          : isIsekai
                          ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                          : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      } disabled:opacity-45`}
                    >
                      {graduated
                        ? '✓ สำเร็จการศึกษาแล้ว'
                        : activeEdu
                        ? 'กำลังศึกษาหลักสูตรอื่นอยู่'
                        : 'สมัครเข้าศึกษา'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Social Class Ladder & Politics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/10">
            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2 text-xs">
              <div className={`font-bold text-sm ${accentText}`}>
                ลำดับชนชั้นทางสังคม (Social Score: {state.socialClass?.score ?? 0})
              </div>
              <div className="space-y-1">
                {socialClasses.map((sc) => {
                  const isCurrent = state.socialClass?.tier === sc.tier;
                  return (
                    <div
                      key={sc.tier}
                      className={`p-2 rounded-lg border flex items-center justify-between ${
                        isCurrent
                          ? 'border-amber-400 bg-amber-500/15 font-bold'
                          : 'border-white/5 opacity-75'
                      }`}
                    >
                      <span>{sc.labelThai}</span>
                      <span className="font-mono-num text-[11px]">
                        เกณฑ์คะแนนสังคม {sc.minScore}+
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2.5 text-xs">
              <div className={`font-bold text-sm ${accentText}`}>
                อิทธิพลทางการเมืองและการบริหาร (Political Influence)
              </div>
              <div>
                ตำแหน่งปัจจุบัน:{' '}
                <strong className="text-amber-300">
                  {pol?.officeTitle || 'พลเมืองทั่วไป'}
                </strong>{' '}
                (คะแนนอิทธิพล {pol?.score ?? 0}/100 · นโยบายที่ผลักดัน {pol?.policyHistory?.length ?? 0})
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onExecutePoliticalAction?.('run_for_office')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold hover:bg-amber-500/30"
                >
                  ลงสมัครตำแหน่งสภา (250 🪙)
                </button>
                <button
                  type="button"
                  onClick={() => onExecutePoliticalAction?.('propose_policy')}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold hover:bg-sky-500/30"
                >
                  ผลักดันนโยบายสาธารณะ
                </button>
                <button
                  type="button"
                  onClick={() => onExecutePoliticalAction?.('build_coalition')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold hover:bg-emerald-500/30"
                >
                  สร้างพันธมิตรองค์กร (150 🪙)
                </button>
              </div>

              {/* Retirement / Senior Advisor (Age 50+) */}
              <div className="pt-3 border-t border-white/10 space-y-1.5">
                <div className="font-bold text-stone-200">
                  การเกษียณอายุและที่ปรึกษาอาวุโส (สำหรับอายุ 50 ปีขึ้นไป)
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={ageYears < 50}
                    onClick={() => onRetireOrBecomeAdvisor?.('advisor')}
                    className="px-3 py-1.5 rounded-lg bg-purple-500/25 border border-purple-400/40 text-purple-200 font-bold disabled:opacity-40"
                  >
                    ขึ้นเป็นที่ปรึกษาอาวุโส (Advisor)
                  </button>
                  <button
                    type="button"
                    disabled={ageYears < 50}
                    onClick={() => onRetireOrBecomeAdvisor?.('retire')}
                    className="px-3 py-1.5 rounded-lg bg-stone-500/25 border border-stone-400/40 text-stone-200 font-bold disabled:opacity-40"
                  >
                    ประกาศเกษียณอายุรับบำนาญ
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Life Goals Selection */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <h3 className={`text-sm font-bold ${accentText}`}>
              เลือกเป้าหมายชีวิตหลัก 3 ระดับ (3-Tier Life Goals)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {goals.map((g) => {
                const isPrimary = g.status !== 'ABANDONED' && g.status !== 'FAILED';
                return (
                  <div
                    key={g.id}
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                      isPrimary
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-white/10 bg-black/30'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-stone-100">
                        {g.title} (Tier {g.currentTier}/3 · {g.progressPct}%)
                      </div>
                      <div className="text-[11px] text-stone-400">{g.description}</div>
                    </div>
                    {!isPrimary && (
                      <button
                        type="button"
                        onClick={() => onSwitchLifeGoal?.(g.id)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-100 font-bold shrink-0"
                      >
                        ตั้งเป็นเป้าหมายหลัก
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =====================================
  // 8. LEGACY ARCHIVE PANEL
  // =====================================
  if (activeTab === 'legacy') {
    const archive = DeathEngine.getLegacyArchive();
    return (
      <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
        <div className="border-b border-white/10 pb-4 mb-4">
          <h2 className={`text-xl font-bold ${accentText}`}>
            หอจดหมายเหตุแห่งอดีตชาติ (Legacy Archive)
          </h2>
          <p className="text-xs text-stone-400">
            บันทึกประวัติศาสตร์ของทุกชีวิตที่เคยเดินทางผ่านสองโลก ({archive.length} ชีวิต)
          </p>
        </div>

        {archive.length === 0 ? (
          <div className="text-center py-10 text-xs text-stone-400">
            ยังไม่มีบันทึกชีวิตที่จบลง เมื่อตัวละครเสียชีวิต ข้อมูลสรุปชีวิตจะถูกจารึกไว้ที่นี่โดยอัตโนมัติ
          </div>
        ) : (
          <div className="space-y-4">
            {archive.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-black/35 border border-white/10 text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-base font-bold text-stone-100">{rec.name}</span>
                    <span className="text-stone-400 ml-2">
                      ({rec.world === 'isekai' ? 'โลก Isekai' : 'โลก Hunter'} · {rec.race} · {rec.rarity})
                    </span>
                  </div>
                  <span className="font-mono-num text-amber-300 font-semibold">
                    อายุขัย {TimeEngine.formatLifeAgeFromParts(rec.finalAgeYears, rec.finalAgeMonths)} · สูงสุด{' '}
                    {rec.highestRank === 'NONE' ? 'ไร้แรงก์' : `Rank ${rec.highestRank}`}
                  </span>
                </div>
                <div className="text-stone-300">
                  อาชีพสุดท้าย: <strong>{rec.finalCareerName}</strong> · พรสวรรค์: {rec.blessingOrPowerName}
                </div>
                {rec.phase6Summary && (
                  <div className="p-2.5 rounded-lg bg-black/25 border border-white/10 text-[11px] text-stone-300 space-y-0.5">
                    <div className="font-bold text-emerald-300">
                      ความมั่งคั่งสุทธิ: {rec.phase6Summary.netWorthAtDeath.toLocaleString()} 🪙 · ชนชั้น:{' '}
                      {rec.phase6Summary.socialClassAtDeath} · ตำแหน่งสูงสุด:{' '}
                      {rec.phase6Summary.careerLevelSummary}
                    </div>
                    <div>{rec.phase6Summary.narrativeBiography}</div>
                    <div className="text-amber-200">{rec.phase6Summary.inheritanceSummary}</div>
                  </div>
                )}
                {rec.mainStorySummary && (
                  <div className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-[11px] text-stone-300 space-y-0.5">
                    <div className="font-bold text-amber-300">
                      มหากาพย์โลก: {rec.mainStorySummary.mainArcTitle} (ACT {rec.mainStorySummary.actAtDeath}/5 — {rec.mainStorySummary.statusAtDeath})
                    </div>
                    <div>{rec.mainStorySummary.playerParticipationText}</div>
                    <div className="text-stone-400">{rec.mainStorySummary.worldSituationAtDeath}</div>
                  </div>
                )}
                <div className="text-rose-300">สาเหตุการเสียชีวิต: {rec.deathCause}</div>
                <div className="text-stone-400 italic">"{rec.epitaph}"</div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  // =====================================
  // 9. SAVE / LOAD / JSON EXPORT PANEL
  // =====================================
  if (activeTab === 'saveload') {
    return (
      <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-6`}>
        <div className="border-b border-white/10 pb-4">
          <h2 className={`text-xl font-bold ${accentText}`}>
            ระบบบันทึกและจัดการข้อมูล (Save / Load / JSON)
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            เกมมีระบบ Auto Save ทุกเดือนโดยอัตโนมัติ และคุณสามารถบันทึกแบบ Manual หรือส่งออกไฟล์ JSON ได้ที่นี่
          </p>
          <div className="mt-2.5 p-3 rounded-lg bg-black/30 border border-white/10 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              ข้อมูลชีวิตปัจจุบัน: <strong className="text-stone-100">{character.name}</strong> ({isIsekai ? 'โลก Isekai' : 'โลก Hunter'})
            </div>
            <div className="font-mono-num text-amber-300 font-semibold">
              อายุ {TimeEngine.formatLifeAge(character.ageMonths)} · {character.careerName}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={onManualSave}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold ${
              isIsekai
                ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
            }`}
          >
            บันทึกเกมทันที (Manual Save)
          </button>

          <button
            onClick={onLoadManualSave}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-stone-100"
          >
            โหลดข้อมูล Manual Save ล่าสุด
          </button>

          <button
            onClick={() => setExportedText(onExportJson())}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-stone-100"
          >
            สร้างโค้ด Export Save JSON
          </button>
        </div>

        {exportedText && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-stone-300">
              ข้อมูล Save JSON ปัจจุบัน (คัดลอกเก็บไว้ได้):
            </label>
            <textarea
              readOnly
              value={exportedText}
              rows={6}
              className="w-full p-3 rounded-lg bg-black/50 border border-white/15 text-xs font-mono-num text-stone-200"
            />
          </div>
        )}

        <div className="space-y-2 pt-4 border-t border-white/10">
          <label className="block text-xs font-semibold text-stone-300">
            นำเข้าข้อมูล Save JSON (Import Save JSON):
          </label>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="วางข้อความ JSON ที่ได้จากการ Export ที่นี่..."
            rows={5}
            className="w-full p-3 rounded-lg bg-black/50 border border-white/15 text-xs font-mono-num text-stone-200"
          />
          <button
            disabled={!importText.trim()}
            onClick={() => {
              onImportJson(importText);
              setImportText('');
            }}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-500 text-stone-950 hover:bg-emerald-400 disabled:opacity-40"
          >
            ตรวจสอบและนำเข้า Save JSON
          </button>
        </div>
      </section>
    );
  }

  // =====================================
  // 10. SETTINGS & AUTOMATED QA SUITE PANEL
  // =====================================
  return (
    <div className="space-y-5">
      <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-4`}>
        <h2 className={`text-xl font-bold mb-2 ${accentText}`}>ตั้งค่าระบบเกม</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-stone-300">ความเร็วการเดินเวลาอัตโนมัติ (Auto Play Speed):</span>
          {SPEED_MULTIPLIERS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => onChangeSpeed(sp)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg border font-mono-num font-bold ${
                speedMultiplier === sp
                  ? isIsekai
                    ? 'bg-[#7549F8] text-white border-[#7549F8]'
                    : 'bg-[#27E5FF] text-[#09122C] border-[#27E5FF]'
                  : 'bg-black/30 border-white/10 text-stone-300 hover:bg-white/10'
              }`}
            >
              x{sp} ({Math.round(1500 / sp)} ms/เดือน)
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
          <div>
            <div className="font-bold text-stone-100">
              เปิดใช้งานเนื้อหาความรัก การแต่งงาน และครอบครัว (Romance & Family Content)
            </div>
            <div className="text-stone-400">
              ผู้เล่นสามารถเลือกเปิดหรือปิดเหตุการณ์สายความรักและชีวิตคู่ได้ตามต้องการ (ไม่บังคับแต่งงาน)
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onToggleRomanceAndFamilySetting?.(
                !(state.enableRomanceAndFamilyContent ?? true)
              )
            }
            className={`px-4 py-2 rounded-lg font-bold ${
              state.enableRomanceAndFamilyContent ?? true
                ? 'bg-emerald-500 text-stone-950'
                : 'bg-white/10 text-stone-300'
            }`}
          >
            {state.enableRomanceAndFamilyContent ?? true ? 'เปิดใช้งาน (ON)' : 'ปิดใช้งาน (OFF)'}
          </button>
        </div>
      </section>

      {/* Automated 200-Life QA Verification Suite */}
      <section className={`rounded-xl border p-5 md:p-6 ${cardSurface}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
          <div>
            <h3 className={`text-lg font-bold ${accentText}`}>
              ระบบทดสอบจำลองชีวิตอัตโนมัติ (Automated Engine Verification Suite)
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              จำลองการเล่นจริง 100 ชีวิตในโลก Isekai และ 100 ชีวิตในโลก Hunter (รวม 200 ชีวิต)
              เพื่อตรวจสอบความถูกต้องของ Time Engine, Rank Rules, NPC Permadeath, Story Flags, Event Chains, Save/Load และ Death Summary
            </p>
          </div>

          <button
            disabled={isRunningTests}
            onClick={() => {
              setIsRunningTests(true);
              setTimeout(() => {
                const rep = runAutomatedSimulationSuite(100);
                setTestReport(rep);
                setIsRunningTests(false);
              }, 20);
            }}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold ${
              isIsekai
                ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            {isRunningTests ? 'กำลังจำลอง 200 ชีวิต...' : 'รันการทดสอบอัตโนมัติ (200 ชีวิต)'}
          </button>
        </div>

        {testReport && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 rounded-lg bg-black/35 border border-white/10 font-mono-num">
              <div>
                <div className="text-stone-400">จำนวนชีวิตที่จำลอง</div>
                <div className="text-base font-bold text-stone-100">
                  {testReport.totalLivesSimulated} ชีวิต
                </div>
              </div>
              <div>
                <div className="text-stone-400">จำนวนเดือน (Ticks) รวม</div>
                <div className="text-base font-bold text-stone-100">
                  {testReport.totalMonthsSimulated.toLocaleString()} เดือน
                </div>
              </div>
              <div>
                <div className="text-stone-400">เวลาที่ใช้ประมวลผล</div>
                <div className="text-base font-bold text-emerald-400">
                  {testReport.durationMs} ms
                </div>
              </div>
              <div>
                <div className="text-stone-400">ผลการตรวจสอบทั้งหมด</div>
                <div
                  className={`text-base font-bold ${
                    testReport.allPassed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {testReport.allPassed ? 'PASSED 100%' : 'FAILED'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-black/25 border border-white/10">
                <div className="font-bold text-amber-300 mb-1">
                  สถิติโลก Isekai (100 ชีวิต)
                </div>
                <div>
                  อายุขัยเฉลี่ย: {testReport.isekaiStats.avgLifespanYears} ปี · แรงก์สูงสุดที่พบ: Rank{' '}
                  {testReport.isekaiStats.maxRankReached} · เหตุการณ์ที่เกิดรวม:{' '}
                  {testReport.isekaiStats.totalEventsTriggered.toLocaleString()} ครั้ง
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/25 border border-white/10">
                <div className="font-bold text-sky-300 mb-1">
                  สถิติโลก Hunter (100 ชีวิต)
                </div>
                <div>
                  อายุขัยเฉลี่ย: {testReport.hunterStats.avgLifespanYears} ปี · ตื่นพลัง Hunter:{' '}
                  {testReport.hunterStats.awakenedCount} ชีวิต / พลเรือนไม่ตื่นพลัง:{' '}
                  {testReport.hunterStats.nonAwakenedCivilianCount} ชีวิต · แรงก์สูงสุด: Rank{' '}
                  {testReport.hunterStats.maxRankReached}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {testReport.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="p-3 rounded-lg bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-stone-100">{chk.name}</div>
                    <div className="text-stone-400">{chk.detail}</div>
                  </div>
                  <span
                    className={`font-mono-num font-bold ${
                      chk.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {chk.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Phase 6.5: True Life Realism, Open Story Threads, Known Facts & Story Diagnostics */}
      <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-4`}>
        <div className="border-b border-white/10 pb-3">
          <h3 className={`text-lg font-bold ${accentText}`}>
            ระบบตรวจสอบความสมจริงเชิงบริบท (Phase 6.5 Realism & Story Diagnostics)
          </h3>
          <p className="text-xs text-stone-400 mt-0.5">
            สถานที่ปัจจุบัน: <strong className="text-stone-100">{state.playerLocation || world.primaryCityName}</strong> · เวอร์ชันตรวจสอบ: <strong className="font-mono-num">{state.eventValidationVersion || '6.5.0'}</strong>
          </p>
        </div>

        {/* Quality Metrics */}
        {state.realismMetrics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs font-mono-num">
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-stone-400">คัดกรองเหตุการณ์ไม่ตรงบริบท</div>
              <div className="text-sm font-bold text-emerald-400">
                {state.realismMetrics.invalidEventsRejected} ครั้ง
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-stone-400">ป้องกันความขัดแย้งเนื้อเรื่อง</div>
              <div className="text-sm font-bold text-emerald-400">
                {state.realismMetrics.contradictionsPrevented} ครั้ง
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-stone-400">ปรับเส้นทางเหตุการณ์ต่อเนื่อง</div>
              <div className="text-sm font-bold text-amber-300">
                {state.realismMetrics.brokenChainsRerouted} ครั้ง
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-stone-400">ป้องกันข้อผิดพลาดไทม์ไลน์</div>
              <div className="text-sm font-bold text-sky-300">
                {state.realismMetrics.timelineErrorsPrevented} ครั้ง
              </div>
            </div>
          </div>
        )}

        {/* Open Story Threads & Known Facts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-black/25 border border-white/10 space-y-1.5">
            <div className="font-bold text-stone-100">
              เส้นเรื่องและภารกิจต่อเนื่อง (Open Story Threads: {(state.openStoryThreads || []).length})
            </div>
            {(state.openStoryThreads || []).length === 0 ? (
              <div className="text-stone-400">ยังไม่มีภารกิจหรือพันธะต่อเนื่องที่รอเวลาคลี่คลาย</div>
            ) : (
              (state.openStoryThreads || []).slice(0, 5).map((th) => (
                <div key={th.id} className="p-2 rounded bg-black/30 border border-white/5 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-stone-200">{th.title}</span>
                    <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-white/10 text-amber-300">
                      {th.status}
                    </span>
                  </div>
                  <div className="text-stone-400 text-[11px]">{th.summary}</div>
                  {th.resolutionNote && (
                    <div className="text-emerald-300 text-[11px]">{th.resolutionNote}</div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-3 rounded-lg bg-black/25 border border-white/10 space-y-1.5">
            <div className="font-bold text-stone-100">
              ข้อเท็จจริงและเบาะแสที่ตัวละครล่วงรู้ (Known Facts: {(state.knownFacts || []).length})
            </div>
            {(state.knownFacts || []).slice(0, 6).map((kf) => (
              <div key={kf.id} className="p-2 rounded bg-black/30 border border-white/5 flex items-center justify-between gap-2">
                <div>
                  <span className="text-stone-200 font-medium">{kf.title}</span>
                  <div className="text-[10px] text-stone-400">ที่มา: {kf.source}</div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-sky-300 font-mono-num">
                  {kf.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Story Diagnostics Traces */}
        {(state.storyDiagnostics || []).length > 0 && (
          <div className="p-3 rounded-lg bg-black/25 border border-white/10 space-y-2 text-xs">
            <div className="font-bold text-stone-100">
              บันทึกการตัดสินใจของเครื่องยนต์เหตุการณ์ล่าสุด (Story Diagnostics Trace)
            </div>
            {(state.storyDiagnostics || []).slice(0, 3).map((tr, i) => (
              <div key={`${tr.eventId}_${tr.tick}_${i}`} className="p-2.5 rounded bg-black/35 border border-white/5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">
                    [{tr.ageDisplay}] {tr.eventTitle} ({tr.eventId})
                  </span>
                  <span className="font-mono-num text-[11px] text-stone-400">
                    Priority Tier {tr.priorityTier} · {tr.locationContext}
                  </span>
                </div>
                <div className="text-stone-300 text-[11px]">สาเหตุ: {tr.triggerReason}</div>
                <div className="text-emerald-400/90 text-[10px] font-mono-num">
                  ผ่านการตรวจสอบ 10 หมวด: {tr.passedConditions.join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Phase 7: Content Expansion, Story Chain Progress & Legacy Replay Archive */}
      {(() => {
        const cov = Phase7ContentEngine.analyzeContentCoverage();
        const chainProgressList = Object.values(state.storyChainProgress || {});
        const archiveList = state.replayArchive || [];
        return (
          <section className={`rounded-xl border p-5 md:p-6 ${cardSurface} space-y-4`}>
            <div className="border-b border-white/10 pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className={`text-lg font-bold ${accentText}`}>
                  คลังเนื้อหาและความทรงจำข้ามชาติภพ (Phase 7 Content Expansion & Infinite Replayability)
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Content Pack v{state.contentPackVersion || '7.0.0'} · 8 ชุดเนื้อหา · เหตุการณ์ทั้งหมด {cov.totalEvents} เหตุการณ์ · สายเนื้อเรื่องต่อเนื่อง {cov.totalChainsCount} สาย
                </p>
              </div>
              {state.lifeContextProfile && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-amber-300 font-mono-num">
                  วิถีชีวิต: {state.lifeContextProfile.talentProfile} · {state.lifeContextProfile.socialBackground}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs font-mono-num">
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">Common Life Events</div>
                <div className="text-sm font-bold text-amber-300">{cov.byWorld.common} เหตุการณ์</div>
              </div>
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">Isekai World Events</div>
                <div className="text-sm font-bold text-emerald-400">{cov.byWorld.isekai} เหตุการณ์</div>
              </div>
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">Hunter World Events</div>
                <div className="text-sm font-bold text-sky-400">{cov.byWorld.hunter} เหตุการณ์</div>
              </div>
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">เหตุการณ์ที่พบในชาตินี้</div>
                <div className="text-sm font-bold text-stone-100">
                  {new Set(state.eventSeenHistory || []).size} เหตุการณ์ไม่ซ้ำ
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-black/25 border border-white/10 space-y-1.5">
                <div className="font-bold text-stone-100">
                  ความคืบหน้าสายเนื้อเรื่อง 4 บท (Story Chains: {chainProgressList.length})
                </div>
                {chainProgressList.length === 0 ? (
                  <div className="text-stone-400">ยังไม่ได้เริ่มสายเนื้อเรื่องต่อเนื่องในชาตินี้</div>
                ) : (
                  chainProgressList.slice(0, 6).map((cp) => (
                    <div key={cp.chainId} className="p-2 rounded bg-black/30 border border-white/5 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-stone-200">{cp.chainName}</div>
                        <div className="text-[10px] text-stone-400 font-mono-num">
                          บทที่ {cp.currentStep}/{cp.totalSteps}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded ${
                          cp.status === 'COMPLETED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {cp.status}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 rounded-lg bg-black/25 border border-white/10 space-y-1.5">
                <div className="font-bold text-stone-100">
                  บันทึกความทรงจำข้ามชาติภพ (Legacy Replay Archive: {archiveList.length} ชาติภพ)
                </div>
                {archiveList.length === 0 ? (
                  <div className="text-stone-400">
                    เมื่อจบชีวิตหนึ่ง ระบบจะบันทึกเส้นทางและลดโอกาสเกิดเหตุการณ์ซ้ำในชาติถัดไปโดยอัตโนมัติ ({PHASE7_CONTENT_PACKS.length} Packs พร้อมใช้งาน)
                  </div>
                ) : (
                  archiveList.slice(-4).reverse().map((ar) => (
                    <div key={ar.lifeId} className="p-2 rounded bg-black/30 border border-white/5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-stone-200">
                          {ar.characterName} ({ar.world === 'isekai' ? 'Isekai' : 'Hunter'})
                        </span>
                        <span className="text-[10px] font-mono-num text-amber-300">
                          อายุ {ar.ageYearsReached} ปี · Rank {ar.highestRank}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {ar.mainCareer} · พบ {ar.seenEventIds.length} เหตุการณ์ · {ar.deathCause}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        );
      })()}
    </div>
  );
};
