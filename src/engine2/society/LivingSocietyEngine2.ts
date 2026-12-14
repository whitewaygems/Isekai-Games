import { GameState, NPCEntity, NamingCultureId, WorldType } from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  ActorCulturalIdentity2,
  CommunityInstance2,
  CommunityProjectInstance2,
  CulturalPracticePrevalence2,
  Engine2RuntimeState,
  HistoricalCulturalRecord2,
  HouseholdOriginRecord2,
  HousingRecord2,
  HunterSocialTransitionStage2,
  LivingSocietyRuntimeState,
  MigrationRecord2,
  MultidimensionalSocialStatus2,
  PHASE_11_3_SOCIETY_VERSION,
  PopulationAgeBand2,
  PopulationCohortRecord2,
  PopulationConservationLedger2,
  RegionalLifestyleType2,
  RegionalPublicOpinionRecord2,
  RegionalSocietyProfileRuntime2,
  RegionalSocietyProfileTemplate2,
  ScholarshipRecord2,
  ScopedReputationRecord2,
  SettlementDevelopmentTier2,
  SocialInitiativeRecord2,
  SocialInstitutionInstance2,
  SocialNormStance2,
  SocialReputationScope2
} from '../types';
import {
  BELIEF_DEFINITIONS_2,
  COMMUNITY_ARCHETYPES_24,
  COMMUNITY_PROJECT_TEMPLATES_30,
  CULTURAL_PRACTICES_40,
  CULTURE_PROFILES_16,
  FESTIVAL_DEFINITIONS_24,
  LANGUAGE_PROFILES_2,
  REGIONAL_SOCIETY_PROFILES_12,
  SOCIAL_INSTITUTION_TYPES_20,
  SOCIAL_MOBILITY_PATHWAYS_36,
  SOCIAL_NORMS_2,
  SocietyContentRegistry2
} from '../packs/SocietyContentPack';
import { ensurePhase113SocietyNarrativePackRegistered } from '../packs/SocietyNarrativePack';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';
import { DomainEventBus } from '../core/DomainEventBus';
import { EntityRegistry2 } from '../core/EntityRegistry';
import { CulturalNamingEngine } from '../../engine/CulturalNamingEngine';

const AGE_BANDS: PopulationAgeBand2[] = [
  'CHILD_0_11',
  'YOUTH_12_17',
  'YOUNG_ADULT_18_34',
  'ADULT_35_59',
  'ELDER_60_PLUS'
];

const AGE_BAND_SHARES: Record<PopulationAgeBand2, number> = {
  CHILD_0_11: 0.16,
  YOUTH_12_17: 0.10,
  YOUNG_ADULT_18_34: 0.28,
  ADULT_35_59: 0.32,
  ELDER_60_PLUS: 0.14
};

const MAX_ACTIVE_CULTURAL_HISTORY = 160;
const MAX_ARCHIVED_CULTURAL_HISTORY = 320;
const MAX_SOCIETY_DIAGNOSTICS = 120;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function nextSocId(soc: LivingSocietyRuntimeState, prefix: string, worldMonth: number): string {
  soc.nextSequence = (soc.nextSequence || 0) + 1;
  return `${prefix}_${worldMonth}_${soc.nextSequence}`;
}

function appendHistory(
  soc: LivingSocietyRuntimeState,
  entry: Omit<HistoricalCulturalRecord2, 'recordId'>
): HistoricalCulturalRecord2 {
  const rec: HistoricalCulturalRecord2 = {
    recordId: nextSocId(soc, 'sochist', entry.worldMonth),
    ...entry
  };
  soc.historicalCulturalRecords.unshift(rec);
  const reg = soc.regionalProfilesById[entry.regionId];
  if (reg) {
    reg.historicalRecordIds.unshift(rec.recordId);
    if (reg.historicalRecordIds.length > 40) reg.historicalRecordIds.length = 40;
  }
  if (soc.historicalCulturalRecords.length > MAX_ACTIVE_CULTURAL_HISTORY) {
    const overflow = soc.historicalCulturalRecords.splice(MAX_ACTIVE_CULTURAL_HISTORY);
    soc.archivedSocialHistory.unshift(...overflow);
    if (soc.archivedSocialHistory.length > MAX_ARCHIVED_CULTURAL_HISTORY) {
      soc.archivedSocialHistory.length = MAX_ARCHIVED_CULTURAL_HISTORY;
    }
  }
  return rec;
}

function appendDiagnostic(
  soc: LivingSocietyRuntimeState,
  worldMonth: number,
  subsystem: string,
  summaryTh: string,
  entityIds: string[]
): void {
  soc.diagnostics.unshift({
    traceId: nextSocId(soc, 'socdiag', worldMonth),
    worldMonth,
    subsystem,
    summaryTh,
    entityIds
  });
  if (soc.diagnostics.length > MAX_SOCIETY_DIAGNOSTICS) {
    soc.diagnostics.length = MAX_SOCIETY_DIAGNOSTICS;
  }
}

function matchRegionalTemplate(
  worldType: WorldType,
  regionKey: string,
  regionNameTh: string,
  index: number
): RegionalSocietyProfileTemplate2 {
  const candidates = SocietyContentRegistry2.getAllRegionalProfiles().filter(
    (p) => p.worldScope === worldType
  );
  const hay = `${regionKey} ${regionNameTh}`.toLowerCase();
  for (const tpl of candidates) {
    const parts = tpl.regionKeyPattern.toLowerCase().split('|');
    if (parts.some((p) => p && hay.includes(p))) return tpl;
  }
  return candidates[index % candidates.length] || REGIONAL_SOCIETY_PROFILES_12[0];
}

function resolveCultureForNaming(
  worldType: WorldType,
  namingCultureId: NamingCultureId | undefined,
  fallbackRegionCultureId: string
): string {
  if (namingCultureId) {
    const exact = SocietyContentRegistry2.getAllCultures().find(
      (c) => c.worldScope === worldType && c.namingProfileId === namingCultureId
    );
    if (exact) return exact.cultureId;
  }
  return fallbackRegionCultureId;
}

function derivePersonalNormStances(
  actorKey: string,
  normIds: string[],
  traits?: Record<string, number>
): { stances: Record<string, SocialNormStance2>; weights: Record<string, number> } {
  const stances: Record<string, SocialNormStance2> = {};
  const weights: Record<string, number> = {};
  const hashBase = SeededRNG.hashString(`norm_stance::${actorKey}`);
  const rng = new SeededRNG(hashBase);
  const allStances: SocialNormStance2[] = ['EMBRACE', 'ADAPT', 'QUESTION', 'PARTIAL_KEEP', 'ADVOCATE_REFORM'];

  for (const nid of normIds) {
    const normDef = SOCIAL_NORMS_2.find((n) => n.normId === nid);
    const traitVal =
      traits && normDef && typeof traits[normDef.valueTraitAlignment] === 'number'
        ? traits[normDef.valueTraitAlignment]
        : rng.nextInt(20, 85);
    const variance = rng.nextInt(-18, 18);
    const score = clamp(Math.round(traitVal + variance), 5, 95);
    weights[nid] = score;
    if (score >= 74) stances[nid] = 'EMBRACE';
    else if (score >= 56) stances[nid] = 'ADAPT';
    else if (score >= 42) stances[nid] = 'PARTIAL_KEEP';
    else if (score >= 26) stances[nid] = 'QUESTION';
    else stances[nid] = allStances[4];
  }
  // Individual personal value dimensions (derived per actor from traits + seeded variation, NEVER fixed by culture!)
  weights.autonomy = clamp(
    Math.round((typeof traits?.independence === 'number' ? traits.independence : rng.nextInt(18, 90)) + rng.nextInt(-10, 10)),
    5,
    95
  );
  weights.familyLoyalty = clamp(
    Math.round((typeof traits?.loyalty === 'number' ? traits.loyalty : rng.nextInt(18, 90)) + rng.nextInt(-10, 10)),
    5,
    95
  );
  weights.curiosity = clamp(
    Math.round((typeof traits?.curiosity === 'number' ? traits.curiosity : rng.nextInt(18, 90)) + rng.nextInt(-10, 10)),
    5,
    95
  );
  weights.civicDuty = clamp(
    Math.round((typeof traits?.empathy === 'number' ? traits.empathy : rng.nextInt(18, 90)) + rng.nextInt(-10, 10)),
    5,
    95
  );

  return { stances, weights };
}

export class LivingSocietyEngine2 {
  /**
   * Ensures LivingSocietyRuntimeState exists on Engine2RuntimeState.
   * Safe for both brand-new worlds and migrating existing saves (never re-rolls names,
   * never fabricates retroactive history, strictly separates Named NPCs from Population Cohorts).
   */
  public static ensureLivingSocietyState(
    state: GameState,
    e2: Engine2RuntimeState
  ): LivingSocietyRuntimeState {
    ensurePhase113SocietyNarrativePackRegistered();

    if (e2.livingSociety && e2.livingSociety.societyVersion === PHASE_11_3_SOCIETY_VERSION) {
      return e2.livingSociety;
    }

    const worldType: WorldType = state.character.world;
    const isMigrated = state.tick > 0;
    const locations = Object.values(e2.multiScaleWorld.locationsById);
    const orgs = Object.values(e2.multiScaleWorld.organizationsById);
    const defaultOrgId = orgs[0]?.orgId || `org_civic_${worldType}`;

    const soc: LivingSocietyRuntimeState = {
      societyVersion: PHASE_11_3_SOCIETY_VERSION,
      regionalProfilesById: {},
      communitiesById: {},
      institutionsById: {},
      communityProjectsById: {},
      scholarshipsById: {},
      populationCohortsById: {},
      populationLedgerByRegionId: {},
      migrationsById: {},
      housingByOwnerId: {},
      culturalIdentitiesByActorId: {},
      socialStatusByActorId: {},
      householdOriginByCharacterId: {},
      scopedReputationsByKey: {},
      publicOpinionsByRegionId: {},
      culturalDiffusionByPracticeId: {},
      festivalHistoryKeys: [],
      socialInitiativesById: {},
      socialMobilityProgressByKey: {},
      hunterTransitionState:
        worldType === 'hunter'
          ? {
              stage: state.world.firstGateOpened ? 'INITIAL_DISCOVERY' : 'PRE_FIRST_GATE',
              firstGateWorldMonth: state.world.firstGateOpened
                ? state.world.firstGateWorldMonth ?? state.tick
                : null,
              stageEnteredWorldMonth: state.tick,
              gateResearchCompletedCount: 0,
              postGateInstitutionCount: 0,
              historyLogTh: []
            }
          : undefined,
      historicalCulturalRecords: [],
      archivedSocialHistory: [],
      diagnostics: [],
      migrationOriginNote: isMigrated
        ? `Initialized Living Society from existing world state at month ${state.tick} without fabricating retroactive history`
        : undefined,
      nextSequence: 1
    };

    const livingNpcs = state.npcs.filter((n) => n.alive);
    const speciesDefault = worldType === 'isekai' ? 'มนุษย์' : 'มนุษย์ยุคใหม่';

    // 1. Build Regional Society Profiles, Institutions, Communities, Population Cohorts & Opinions
    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i];
      const tpl = matchRegionalTemplate(worldType, loc.regionKey, loc.nameTh, i);
      const regionId = loc.locationId;

      const regInstIds: string[] = [];
      const regCommIds: string[] = [];

      // Create starting operational Institutions (STRICTLY excluding any Post-First-Gate Hunter institutions before First Gate!)
      for (const instTypeId of tpl.startingInstitutionTypeIds) {
        const instDef = SocietyContentRegistry2.getInstitutionTypeById(instTypeId);
        if (!instDef) continue;
        if (instDef.requiresPostFirstGate && !state.world.firstGateOpened) continue;

        const instId = `inst_${regionId}_${instTypeId}`;
        const localNpcs = livingNpcs.filter(
          (n) => n.location === loc.nameTh || i === 0
        );
        const staffIds = localNpcs.slice(0, 2).map((n) => n.id);
        const inst: SocialInstitutionInstance2 = {
          institutionId: instId,
          organizationId: orgs[i % Math.max(1, orgs.length)]?.orgId || defaultOrgId,
          institutionTypeId: instTypeId,
          nameTh: `${instDef.nameTh} แห่ง${loc.nameTh}`,
          locationId: regionId,
          regionNameTh: loc.nameTh,
          admissionRules: {
            minAgeMonths: instDef.minAgeMonths,
            minInt: instDef.category === 'EDUCATION' || instDef.category === 'RESEARCH' ? 20 : undefined,
            tuitionFee: instDef.baseTuitionOrFee,
            requiresPostFirstGate: instDef.requiresPostFirstGate
          },
          capacity: instDef.defaultCapacity,
          enrolledActorIds: [],
          aggregateEnrolledCount: Math.round(instDef.defaultCapacity * 0.45),
          staffIds,
          operatingResources: 400,
          funding: 1200,
          qualityScore: clamp(55 + staffIds.length * 10, 35, 90),
          availableProgramsTh: [instDef.nameTh, ...(instDef.certificationTh ? [instDef.certificationTh] : [])],
          curriculumSkills: [...instDef.curriculumSkills],
          activeProjectIds: [],
          lifecycleStatus: 'OPERATIONAL',
          openedWorldMonth: 0
        };
        soc.institutionsById[instId] = inst;
        regInstIds.push(instId);

        // Seed 1 funded scholarship for education institutions using real org treasury
        if (
          (instTypeId === 'inst_common_basic_school' ||
            instTypeId === 'inst_common_university' ||
            instTypeId === 'inst_isekai_magic_academy' ||
            instTypeId === 'inst_common_vocational') &&
          Object.keys(soc.scholarshipsById).length < 6
        ) {
          const issuerOrg = orgs[i % Math.max(1, orgs.length)];
          const grantPer = Math.max(80, Math.round(instDef.baseTuitionOrFee * 1.2));
          const places = 2;
          const totalBudget = grantPer * places;
          if (!issuerOrg || issuerOrg.treasury >= totalBudget) {
            if (issuerOrg) issuerOrg.treasury -= totalBudget;
            const schId = `sch_${regionId}_${instTypeId}`;
            soc.scholarshipsById[schId] = {
              scholarshipId: schId,
              titleTh: `ทุนการศึกษา${instDef.nameTh} (${loc.nameTh})`,
              issuerId: instId,
              institutionId: instId,
              locationId: regionId,
              fundingSourceOrgId: issuerOrg?.orgId || defaultOrgId,
              reservedBudget: totalBudget,
              grantAmountPerRecipient: grantPer,
              availablePlaces: places,
              awardedRecipientIds: [],
              applicantIds: [],
              eligibility: {
                minAgeMonths: Math.max(72, instDef.minAgeMonths),
                maxAgeMonths: 360,
                minInt: instTypeId === 'inst_common_basic_school' ? 15 : 30
              },
              applicationCloseMonth: state.tick + 12,
              benefitsTh: `สนับสนุนค่าเล่าเรียนและตำรา ${grantPer} หน่วย`,
              commitmentsTh: 'ตั้งใจศึกษาและรายงานความก้าวหน้าตามรอบปีการศึกษา',
              status: 'OPEN',
              createdWorldMonth: state.tick
            };
          }
        }
      }

      // Create starting Communities
      for (const commArchId of tpl.startingCommunityArchetypeIds) {
        const arch = COMMUNITY_ARCHETYPES_24.find((a) => a.archetypeId === commArchId);
        if (!arch) continue;
        if (arch.requiresPostFirstGate && !state.world.firstGateOpened) continue;
        const commId = `comm_${regionId}_${commArchId}`;
        const localMembers = livingNpcs
          .filter((n) => n.location === loc.nameTh)
          .slice(0, 4)
          .map((n) => n.id);
        soc.communitiesById[commId] = {
          communityId: commId,
          archetypeId: commArchId,
          nameTh: `${arch.nameTh} (${loc.nameTh})`,
          locationId: regionId,
          regionNameTh: loc.nameTh,
          leaderId: localMembers[0] || null,
          memberIds: localMembers,
          aggregateMemberCount: 180 + i * 45,
          sharedInterests: [...arch.sharedInterests],
          availableActivitiesTh: [...arch.availableActivitiesTh],
          communityResources: 450,
          institutionIds: [...regInstIds],
          activeProjectIds: [],
          communityTrust: 62,
          socialParticipation: 54,
          historicalRecordIds: [],
          foundedWorldMonth: 0
        };
        regCommIds.push(commId);
      }

      // Build Population Cohorts strictly from aggregatePopulationBySettlement (ZERO double-counting with Named NPCs!)
      const rawAgg = Math.max(0, Math.round(e2.multiScaleWorld.aggregatePopulationBySettlement[regionId] ?? 50000));
      let allocated = 0;
      for (let b = 0; b < AGE_BANDS.length; b++) {
        const band = AGE_BANDS[b];
        const count =
          b === AGE_BANDS.length - 1
            ? Math.max(0, rawAgg - allocated)
            : Math.round(rawAgg * AGE_BAND_SHARES[band]);
        allocated += count;
        const cohortId = `coh_${regionId}_${band}`;
        const domCulture = tpl.dominantCultureIds[0] || CULTURE_PROFILES_16[0].cultureId;
        const minCulture = tpl.minorityCultureIds[0];
        const cultureShares: Record<string, number> = { [domCulture]: minCulture ? 0.78 : 1.0 };
        if (minCulture) cultureShares[minCulture] = 0.22;

        soc.populationCohortsById[cohortId] = {
          populationCohortId: cohortId,
          regionId,
          ageBand: band,
          speciesId: speciesDefault,
          populationCount: count,
          educationDistribution: {
            basic: Math.round(count * 0.55),
            vocational: Math.round(count * 0.28),
            higher: Math.round(count * 0.17)
          },
          employmentDistribution: {
            primary: Math.round(count * (tpl.defaultLifestyle === 'RURAL' ? 0.48 : 0.14)),
            craft: Math.round(count * (tpl.defaultLifestyle === 'INDUSTRIAL' ? 0.36 : 0.22)),
            service: Math.round(count * 0.30),
            scholarly: Math.round(count * (tpl.defaultLifestyle === 'ACADEMIC' ? 0.24 : 0.10)),
            unassigned: Math.max(0, count - Math.round(count * 0.76))
          },
          householdCount: Math.max(1, Math.round(count / 3.4)),
          culturalAffiliationShares: cultureShares
        };
      }

      soc.populationLedgerByRegionId[regionId] = {
        regionId,
        initialCohortPopulation: allocated,
        totalBirths: 0,
        totalDeaths: 0,
        totalMigratedIn: 0,
        totalMigratedOut: 0,
        totalPromotedToNamed: 0,
        totalDemotedFromNamed: 0,
        lastVerifiedMonth: state.tick
      };

      // Build Regional Society Profile (derived metrics refreshed immediately below!)
      soc.regionalProfilesById[regionId] = {
        regionId,
        regionNameTh: loc.nameTh,
        lifestyleType: tpl.defaultLifestyle,
        developmentTier:
          tpl.defaultLifestyle === 'TRADE_CENTER'
            ? 'REGIONAL_TRADE_CENTER'
            : tpl.defaultLifestyle === 'ACADEMIC'
            ? 'ACADEMIC_CENTER'
            : tpl.defaultLifestyle === 'INDUSTRIAL'
            ? 'INDUSTRIAL_CENTER'
            : 'STABLE_SETTLEMENT',
        dominantCultureIds: [...tpl.dominantCultureIds],
        minorityCultureIds: [...tpl.minorityCultureIds],
        languageProfileIds: [...tpl.languageProfileIds],
        institutionIds: regInstIds,
        communityIds: regCommIds,
        activeSocialNormIds: [...tpl.startingSocialNormIds],
        urbanizationLevel: tpl.initialUrbanization,
        educationAccess: 0,
        healthcareAccess: 0,
        infrastructureAccess: 45,
        transportAccess: 50,
        safetyAccess: loc.safetyRating,
        housingCapacity: tpl.initialHousingSupply,
        housingOccupancy: Math.round(tpl.initialHousingSupply * 0.72),
        costOfLivingIndex: tpl.initialCostOfLivingFactor,
        occupationalDistribution: {
          primary: tpl.defaultLifestyle === 'RURAL' ? 48 : 15,
          craft: tpl.defaultLifestyle === 'INDUSTRIAL' ? 35 : 22,
          service: 32,
          scholarly: tpl.defaultLifestyle === 'ACADEMIC' ? 24 : 11,
          specialized: 10
        },
        socialMobilityIndex: 50,
        derivedIndicators: {
          communityTrust: 62,
          institutionalConfidence: 58,
          serviceSatisfaction: 55,
          socialParticipation: 52,
          economicPressure: 32,
          socialTension: 18
        },
        historicalRecordIds: [],
        activeSocialChangesTh: []
      };

      // Initialize Regional Public Opinion Topics (Section 28)
      soc.publicOpinionsByRegionId[regionId] = [
        {
          opinionId: `op_${regionId}_edu`,
          regionId,
          topicKey: 'EDUCATION_ACCESS',
          topicLabelTh: 'การเข้าถึงการศึกษาและสถานศึกษา',
          supportPct: 58,
          neutralPct: 28,
          opposePct: 14,
          lastCauseSummaryTh: 'สะท้อนจากจำนวนสถานศึกษาและที่นั่งจริงในภูมิภาค',
          lastUpdatedMonth: state.tick
        },
        {
          opinionId: `op_${regionId}_pub`,
          regionId,
          topicKey: 'PUBLIC_SERVICES',
          topicLabelTh: 'คุณภาพบริการสาธารณะและสาธารณสุข',
          supportPct: 54,
          neutralPct: 30,
          opposePct: 16,
          lastCauseSummaryTh: 'ประเมินจากสถานพยาบาลและระบบขนส่งในพื้นที่',
          lastUpdatedMonth: state.tick
        },
        {
          opinionId: `op_${regionId}_econ`,
          regionId,
          topicKey: 'ECONOMIC_POLICY',
          topicLabelTh: 'ภาวะค่าครองชีพและโอกาสทางเศรษฐกิจ',
          supportPct: 48,
          neutralPct: 34,
          opposePct: 18,
          lastCauseSummaryTh: 'อ้างอิงจากดัชนีค่าครองชีพตลาดท้องถิ่น',
          lastUpdatedMonth: state.tick
        },
        {
          opinionId: `op_${regionId}_spec`,
          regionId,
          topicKey: worldType === 'isekai' ? 'MAGIC_USE' : 'HUNTER_ROLE',
          topicLabelTh:
            worldType === 'isekai'
              ? 'การใช้เวทมนตร์ในชีวิตประจำวันและชุมชน'
              : 'บทบาทเทคโนโลยีและสังคมยุคใหม่',
          supportPct: 52,
          neutralPct: 35,
          opposePct: 13,
          lastCauseSummaryTh: 'มุมมองที่หลากหลายของประชาชนในพื้นที่',
          lastUpdatedMonth: state.tick
        }
      ];

      // Seed 1 proposed Community Project in non-capital / under-served regions so society is alive
      if (i > 0 || locations.length === 1) {
        const projTemplates = COMMUNITY_PROJECT_TEMPLATES_30.filter(
          (pt) =>
            (pt.worldScope === 'common' || pt.worldScope === worldType) &&
            (!pt.requiresPostFirstGate || state.world.firstGateOpened)
        );
        const picked = projTemplates[i % projTemplates.length];
        if (picked) {
          const pid = `cproj_${regionId}_${picked.templateId}`;
          const orgId = orgs[i % Math.max(1, orgs.length)]?.orgId || defaultOrgId;
          soc.communityProjectsById[pid] = {
            projectId: pid,
            templateId: picked.templateId,
            nameTh: `${picked.nameTh} (${loc.nameTh})`,
            locationId: regionId,
            ownerEntityId: regCommIds[0] || orgId,
            authorityOrgId: orgId,
            requiredBudget: picked.requiredBudget,
            fundedBudget: Math.round(picked.requiredBudget * 0.3),
            participantIds: [],
            progress: 0,
            durationMonths: picked.durationMonths,
            elapsedMonths: 0,
            maintenanceMonthlyCost: picked.maintenanceMonthlyCost,
            status: 'APPROVED',
            targetInstitutionTypeId: picked.targetInstitutionTypeId,
            improvesService: picked.improvesService,
            createdWorldMonth: state.tick,
            originRecordId: `init_soc_${regionId}`
          };
          const comm = regCommIds[0] ? soc.communitiesById[regCommIds[0]] : undefined;
          if (comm) comm.activeProjectIds.push(pid);
        }
      }
    }

    // 2. Initialize Cultural Practice Prevalence across regions (Section 34)
    const regionIds = Object.keys(soc.regionalProfilesById);
    for (const practice of CULTURAL_PRACTICES_40) {
      if (practice.worldScope !== 'common' && practice.worldScope !== worldType) continue;
      const prevByReg: Record<string, number> = {};
      for (const rid of regionIds) {
        const rp = soc.regionalProfilesById[rid];
        const isOriginDom = rp.dominantCultureIds.includes(practice.originCultureId);
        const isOriginMin = rp.minorityCultureIds.includes(practice.originCultureId);
        prevByReg[rid] = isOriginDom ? 72 : isOriginMin ? 28 : practice.worldScope === 'common' ? 35 : 8;
      }
      soc.culturalDiffusionByPracticeId[practice.practiceId] = {
        practiceId: practice.practiceId,
        originCultureId: practice.originCultureId,
        prevalenceByRegionId: prevByReg,
        adoptionHistory: []
      };
    }

    // 3. Recompute derived regional metrics from REAL operational institutions
    for (const rid of regionIds) {
      this.recomputeRegionalProfileMetrics(state, e2, soc, rid);
    }

    // 4. Initialize Player & NPC Cultural Identities, Multidimensional Social Status, Household Origin & Housing
    const primaryRegionId = this.resolveRegionIdForCityName(e2, state.world.primaryCityName);
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    this.ensureActorSocietyProfile(state, e2, soc, playerId, true, primaryRegionId);
    this.ensureHouseholdOrigin(state, e2, soc, playerId, primaryRegionId);

    for (const npc of state.npcs) {
      const npcRegId = this.resolveRegionIdForCityName(e2, npc.location || state.world.primaryCityName);
      this.ensureActorSocietyProfile(state, e2, soc, npc.id, false, npcRegId, npc);
    }

    e2.livingSociety = soc;
    return soc;
  }

  public static resolveRegionIdForCityName(e2: Engine2RuntimeState, cityName?: string): string {
    const locs = Object.values(e2.multiScaleWorld.locationsById);
    if (!locs.length) return 'loc_reg_capital';
    if (!cityName) return locs[0].locationId;
    const found = locs.find(
      (l) => l.nameTh === cityName || l.locationId === cityName || l.regionKey === cityName
    );
    return found ? found.locationId : locs[0].locationId;
  }

  /**
   * Computes Regional Society Profile metrics strictly from REAL Operational Institutions,
   * staff, capacity, completed projects, population cohorts, and local market prices (Section 4).
   */
  public static recomputeRegionalProfileMetrics(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    regionId: string
  ): void {
    const prof = soc.regionalProfilesById[regionId];
    if (!prof) return;
    const loc = e2.multiScaleWorld.locationsById[regionId];
    const market = e2.multiScaleWorld.marketsBySettlementId[regionId];
    const operationalInsts = Object.values(soc.institutionsById).filter(
      (i) => i.locationId === regionId && i.lifecycleStatus === 'OPERATIONAL'
    );

    let eduScore = 0;
    let healthScore = 0;
    let infraScore = 25;
    let safetyBonus = 0;
    let totalEduSeats = 0;
    let totalEduEnrolled = 0;

    for (const inst of operationalInsts) {
      const def = SocietyContentRegistry2.getInstitutionTypeById(inst.institutionTypeId);
      if (!def) continue;
      // Quality factor depends on real staff & funding
      const staffFactor = inst.staffIds.length > 0 ? 1.0 : 0.65;
      const fundingFactor = inst.funding > 0 ? 1.0 : 0.6;
      const mult = staffFactor * fundingFactor;
      eduScore += (def.serviceContribution.education || 0) * mult;
      healthScore += (def.serviceContribution.healthcare || 0) * mult;
      infraScore += (def.serviceContribution.infrastructure || 0) * mult;
      safetyBonus += (def.serviceContribution.safety || 0) * mult;
      if (def.category === 'EDUCATION' || def.category === 'MAGIC_ACADEMY') {
        totalEduSeats += inst.capacity;
        totalEduEnrolled += inst.enrolledActorIds.length + inst.aggregateEnrolledCount;
      }
    }

    // Completed operational projects also contribute real infrastructure/transport upgrades
    const completedProjects = Object.values(soc.communityProjectsById).filter(
      (p) => p.locationId === regionId && p.status === 'OPERATIONAL'
    );
    let transportBonus = 0;
    for (const p of completedProjects) {
      if (p.improvesService === 'transportation') transportBonus += 18;
      if (p.improvesService === 'infrastructure') infraScore += 14;
      if (p.improvesService === 'community') safetyBonus += 6;
    }

    // Capacity crowding adjustment (real seats vs demand)
    const crowdingPenalty =
      totalEduSeats > 0 && totalEduEnrolled > totalEduSeats * 0.92 ? 8 : 0;

    prof.educationAccess = clamp(Math.round(eduScore - crowdingPenalty), 0, 100);
    prof.healthcareAccess = clamp(Math.round(healthScore), 0, 100);
    prof.transportAccess = clamp(Math.round(45 + transportBonus + (prof.urbanizationLevel * 0.25)), 15, 100);
    prof.infrastructureAccess = clamp(Math.round(infraScore + transportBonus * 0.5), 10, 100);
    prof.safetyAccess = clamp(Math.round((loc?.safetyRating ?? 70) + safetyBonus * 0.4), 10, 100);

    // Cost of living derived from market householdCostIndex & housing pressure (never arbitrary name penalty!)
    const housingPressure = prof.housingOccupancy / Math.max(100, prof.housingCapacity);
    const marketCost = market?.householdCostIndex ?? 1.0;
    prof.costOfLivingIndex = Number(clamp(marketCost * (0.85 + housingPressure * 0.28), 0.7, 2.2).toFixed(2));

    // Derived indicators
    const comms = prof.communityIds
      .map((id) => soc.communitiesById[id])
      .filter((c): c is CommunityInstance2 => Boolean(c));
    const avgTrust = comms.length
      ? comms.reduce((s, c) => s + c.communityTrust, 0) / comms.length
      : 55;
    const avgPart = comms.length
      ? comms.reduce((s, c) => s + c.socialParticipation, 0) / comms.length
      : 50;
    const serviceAvg = (prof.educationAccess + prof.healthcareAccess + prof.infrastructureAccess + prof.transportAccess) / 4;
    const econPressure = clamp(Math.round((prof.costOfLivingIndex - 0.85) * 65), 10, 95);
    const socialTension = clamp(Math.round(econPressure * 0.45 + (100 - serviceAvg) * 0.35 - avgTrust * 0.25), 5, 90);

    prof.derivedIndicators = {
      communityTrust: clamp(Math.round(avgTrust), 10, 100),
      institutionalConfidence: clamp(Math.round(35 + operationalInsts.length * 8 + serviceAvg * 0.3), 15, 100),
      serviceSatisfaction: clamp(Math.round(serviceAvg), 10, 100),
      socialParticipation: clamp(Math.round(avgPart), 10, 100),
      economicPressure: econPressure,
      socialTension
    };

    const openScholarshipsHere = Object.values(soc.scholarshipsById).filter(
      (s) => s.locationId === regionId && s.status === 'OPEN' && s.availablePlaces > 0
    ).length;
    prof.socialMobilityIndex = clamp(
      Math.round(prof.educationAccess * 0.45 + prof.infrastructureAccess * 0.25 + openScholarshipsHere * 8 + 15),
      15,
      100
    );

    // Derive Settlement Development Tier from REAL data (population, urbanization, institutions, projects)
    const regCohorts = Object.values(soc.populationCohortsById).filter((c) => c.regionId === regionId);
    const totalPop = regCohorts.reduce((s, c) => s + c.populationCount, 0);
    const ledger = soc.populationLedgerByRegionId[regionId];
    const netGrowth = ledger
      ? ledger.totalBirths - ledger.totalDeaths + ledger.totalMigratedIn - ledger.totalMigratedOut
      : 0;

    if (prof.educationAccess >= 65 && operationalInsts.some((i) => i.institutionTypeId === 'inst_common_research' || i.institutionTypeId === 'inst_isekai_magic_academy')) {
      prof.developmentTier = 'ACADEMIC_CENTER';
    } else if (prof.lifestyleType === 'TRADE_CENTER' && prof.infrastructureAccess >= 55) {
      prof.developmentTier = 'REGIONAL_TRADE_CENTER';
    } else if (prof.lifestyleType === 'INDUSTRIAL' && prof.infrastructureAccess >= 55) {
      prof.developmentTier = 'INDUSTRIAL_CENTER';
    } else if (netGrowth < -Math.max(100, Math.round((ledger?.initialCohortPopulation || 10000) * 0.03))) {
      prof.developmentTier = 'DECLINING_SETTLEMENT';
    } else if (netGrowth > Math.max(100, Math.round((ledger?.initialCohortPopulation || 10000) * 0.02)) || completedProjects.length >= 2) {
      prof.developmentTier = 'GROWING_SETTLEMENT';
    } else {
      prof.developmentTier = 'STABLE_SETTLEMENT';
    }

    prof.urbanizationLevel = clamp(
      Math.round(
        prof.urbanizationLevel * 0.92 +
          clamp(Math.round(totalPop / 12000) + operationalInsts.length * 4 + completedProjects.length * 3, 15, 95) * 0.08
      ),
      15,
      98
    );
  }

  /**
   * Ensures Cultural Identity, Multidimensional Social Status, and Housing for Player or NPC.
   * Uses existing CulturalNamingEngine metadata without ever overwriting or re-rolling names!
   */
  public static ensureActorSocietyProfile(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    actorId: string,
    isPlayer: boolean,
    regionId: string,
    npc?: NPCEntity
  ): { identity: ActorCulturalIdentity2; status: MultidimensionalSocialStatus2 } {
    const worldType: WorldType = state.character.world;
    const regProf = soc.regionalProfilesById[regionId] || Object.values(soc.regionalProfilesById)[0];
    const fallbackCultureId =
      regProf?.dominantCultureIds[0] ||
      (worldType === 'isekai' ? 'cul_isekai_solaris_crown' : 'cul_hunter_neobkk_metropolitan');

    let identity = soc.culturalIdentitiesByActorId[actorId];
    if (!identity) {
      const namingCultureId: NamingCultureId =
        (isPlayer ? state.character.namingCultureId : npc?.namingCultureId) ||
        (worldType === 'isekai' ? 'ISEKAI_HUMAN_KINGDOM' : 'THAI');
      const parentCultures: NamingCultureId[] =
        (isPlayer ? state.character.parentCultureIds : npc?.parentCultureIds) || [namingCultureId];
      const birthCultureId = resolveCultureForNaming(worldType, namingCultureId, fallbackCultureId);
      const familyCultureId = resolveCultureForNaming(worldType, parentCultures[0], birthCultureId);
      const uniqueParents = Array.from(new Set(parentCultures));
      const isMulticultural = uniqueParents.length > 1;
      const culDef = SocietyContentRegistry2.getCultureById(birthCultureId);

      const cogTraits = !isPlayer && e2.npcCognitionById[actorId]?.values;
      const normSource = regProf?.activeSocialNormIds || ['norm_family_duty', 'norm_education_priority', 'norm_merit_output'];
      const { stances, weights } = derivePersonalNormStances(
        actorId,
        normSource,
        cogTraits ? (cogTraits as unknown as Record<string, number>) : undefined
      );

      // Assign belief or secular stance deterministically (NEVER grants free power!)
      const worldBeliefs = BELIEF_DEFINITIONS_2.filter((b) => b.worldScope === worldType);
      const bRoll = SeededRNG.hashString(`belief::${actorId}`) % (worldBeliefs.length + 2);
      const beliefId = bRoll < worldBeliefs.length ? worldBeliefs[bRoll].beliefId : 'SECULAR_NONE';

      identity = {
        actorId,
        birthCultureId,
        familyCultureId,
        localCultureId: fallbackCultureId,
        namingCultureId,
        parentCultureIds: uniqueParents,
        isMulticulturalHousehold: isMulticultural,
        multiculturalProvenanceTh: isMulticultural
          ? `ครอบครัวพหุวัฒนธรรมจากสายวัฒนธรรม ${uniqueParents.join(' + ')}`
          : undefined,
        adoptedPracticeIds: [...(culDef?.traditionalPracticeIds.slice(0, 2) || [])],
        knownLanguageIds: [...(culDef?.languageProfileIds || [worldType === 'isekai' ? 'lang_isekai_common' : 'lang_hunter_thai'])],
        culturalAffiliations: [
          { cultureId: birthCultureId, familiarity: 85 },
          ...(fallbackCultureId !== birthCultureId ? [{ cultureId: fallbackCultureId, familiarity: 45 }] : [])
        ],
        beliefId,
        personalNormStances: stances,
        personalValueWeights: weights
      };
      soc.culturalIdentitiesByActorId[actorId] = identity;
    }

    let status = soc.socialStatusByActorId[actorId];
    if (!status) {
      const money = isPlayer ? state.character.stats.money : (npc?.stats?.wealth ?? 180);
      const intStat = isPlayer ? state.character.stats.int : (npc?.stats.int ?? 25);
      const fame = isPlayer ? state.character.stats.fame : (npc?.stats.fame ?? 10);
      const eduLevelCount = state.educationHistory?.length || 0;
      const eduBase = isPlayer
        ? clamp(Math.round(eduLevelCount * 18 + intStat * 0.35), 5, 95)
        : clamp(Math.round(intStat * 0.7), 10, 90);
      const econBase = clamp(Math.round(Math.log10(Math.max(10, money + 10)) * 22), 5, 95);
      const legalStatus =
        worldType === 'isekai'
          ? state.character.familyBackground === 'noble' && isPlayer
            ? 'ตระกูลขุนนาง (ตามกำเนิด)'
            : 'สามัญชนอิสระ'
          : 'พลเมือง';

      status = {
        economicStatus: econBase,
        legalStatus,
        professionalStatus: clamp(Math.round(15 + (isPlayer && state.character.careerId ? 20 : npc?.careerName ? 22 : 0)), 5, 95),
        educationalStatus: eduBase,
        politicalAuthority: 0, // STRICT INVARIANT: Political Authority starts at 0 unless formally appointed!
        socialPrestige: clamp(Math.round(fame * 0.65), 0, 100),
        networkAccess: clamp(Math.round((isPlayer ? state.npcs.filter((n) => n.alive).length : 4) * 4), 10, 95)
      };
      soc.socialStatusByActorId[actorId] = status;
    }

    if (!soc.housingByOwnerId[actorId]) {
      const ageMonths = isPlayer ? state.character.ageMonths : (npc?.ageMonths ?? 240);
      const costIdx = regProf?.costOfLivingIndex ?? 1.0;
      soc.housingByOwnerId[actorId] = {
        housingId: `house_${actorId}`,
        ownerOrResidentId: actorId,
        locationId: regionId,
        tenureType: ageMonths < 216 ? 'FAMILY_HOME' : 'RENTAL_HOUSING',
        capacity: 4,
        monthlyRentOrMaintenance: ageMonths < 216 ? 0 : Math.round(35 * costIdx),
        establishedWorldMonth: state.tick
      };
    }

    return { identity, status };
  }

  public static ensureHouseholdOrigin(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    characterId: string,
    homeRegionId: string
  ): HouseholdOriginRecord2 {
    if (soc.householdOriginByCharacterId[characterId]) {
      return soc.householdOriginByCharacterId[characterId];
    }
    const reg = soc.regionalProfilesById[homeRegionId] || Object.values(soc.regionalProfilesById)[0];
    const fb = state.character.familyBackground || 'commoner';
    const wealthBand: HouseholdOriginRecord2['householdWealthBand'] =
      fb === 'noble' || fb === 'rich'
        ? 'AFFLUENT'
        : fb === 'merchant' || fb === 'scholar'
        ? 'COMFORTABLE'
        : fb === 'poor'
        ? 'LOW'
        : 'MODEST';
    const parents = state.npcs.filter((n) => n.role === 'parent');
    const familyOccupations = parents.length
      ? parents.map((p) => p.careerName || 'ประกอบอาชีพท้องถิ่น')
      : [state.character.world === 'isekai' ? 'ชาวเมืองและเกษตรกรท้องถิ่น' : 'พนักงานและผู้ประกอบอาชีพทั่วไป'];

    const origin: HouseholdOriginRecord2 = {
      characterId,
      homeRegionId: reg?.regionId || homeRegionId,
      homeRegionNameTh: reg?.regionNameTh || state.world.primaryCityName,
      householdWealthBand: wealthBand,
      householdMonthlyIncome:
        wealthBand === 'AFFLUENT' ? 950 : wealthBand === 'COMFORTABLE' ? 420 : wealthBand === 'MODEST' ? 210 : 110,
      housingTenure: wealthBand === 'LOW' ? 'RENTAL_HOUSING' : 'FAMILY_HOME',
      familyOccupationsTh: familyOccupations,
      familyEducationHistoryTh:
        wealthBand === 'AFFLUENT' || fb === 'scholar'
          ? 'ครอบครัวมีตำราและประวัติการศึกษาต่อเนื่อง'
          : wealthBand === 'LOW'
          ? 'ครอบครัวเน้นการทำงานและส่งเสริมให้ลูกหาโอกาสเรียนรู้ด้วยตนเอง'
          : 'ครอบครัวสนับสนุนการศึกษาพื้นฐานและทักษะอาชีพ',
      culturalBackgroundId:
        soc.culturalIdentitiesByActorId[characterId]?.birthCultureId ||
        reg?.dominantCultureIds[0] ||
        'cul_isekai_solaris_crown',
      socialNetworkContactIds: parents.map((p) => p.id),
      currentObligationsTh:
        wealthBand === 'LOW'
          ? ['ช่วยดูแลงานบ้านตามวัยและประหยัดค่าใช้จ่าย']
          : ['ตั้งใจเรียนรู้และรักษาชื่อเสียงครอบครัว'],
      livingEnvironmentTh: `สภาพแวดล้อมแบบ${this.describeLifestyleTh(reg?.lifestyleType || 'URBAN')} ณ ${reg?.regionNameTh || state.world.primaryCityName}`,
      accessibleInstitutionIdsAtBirth: [...(reg?.institutionIds || [])],
      familyKnowledgeDomains:
        fb === 'scholar'
          ? ['การศึกษาและประวัติศาสตร์']
          : fb === 'merchant'
          ? ['การค้าและบัญชีพื้นฐาน']
          : ['ทักษะชีวิตและชุมชนท้องถิ่น']
    };
    soc.householdOriginByCharacterId[characterId] = origin;
    return origin;
  }

  public static describeLifestyleTh(type: RegionalLifestyleType2): string {
    switch (type) {
      case 'RURAL': return 'ชนบทและเกษตรกรรม';
      case 'URBAN': return 'มหานครและสังคมเมือง';
      case 'ACADEMIC': return 'เมืองวิชาการและวิจัย';
      case 'INDUSTRIAL': return 'เขตอุตสาหกรรมและการผลิต';
      case 'TRADE_CENTER': return 'ศูนย์กลางการค้าและเมืองท่า';
      case 'FRONTIER': return 'พื้นที่ชายแดนและชุมชนบุกเบิก';
    }
  }

  public static describeHunterStageTh(stage: HunterSocialTransitionStage2): string {
    switch (stage) {
      case 'PRE_FIRST_GATE': return 'ยุคสมัยใหม่ (ก่อนอุบัติการณ์ First Gate)';
      case 'INITIAL_DISCOVERY': return 'ระยะแรก: การรับรู้ปรากฏการณ์ First Gate';
      case 'SOCIAL_RESPONSE': return 'ระยะปรับตัวทางสังคมและการเฝ้าระวังพลเรือน';
      case 'INSTITUTIONAL_RESPONSE': return 'ระยะจัดตั้งสถาบัน นโยบาย และศูนย์วิจัยอีเธอร์';
      case 'PROFESSIONAL_DEVELOPMENT': return 'ระยะเกิดมาตรฐานวิชาชีพและใบอนุญาตฮันเตอร์';
      case 'ECONOMIC_ADAPTATION': return 'ระยะพัฒนาอุตสาหกรรมอุปกรณ์และเศรษฐกิจยุคใหม่';
      case 'LONG_TERM_INTEGRATION': return 'ระยะบูรณาการสมบูรณ์ระหว่างพลเรือนและผู้ตื่นพลัง';
      default: return 'ยุคเปลี่ยนผ่านหลังอุบัติการณ์ First Gate';
    }
  }

  // =========================================================================
  // MONTHLY / QUARTERLY / YEARLY SOCIETY TICK (Single Canonical World Clock!)
  // =========================================================================
  public static processMonthlySocietyTick(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG
  ): {
    projectsCompleted: number;
    scholarshipsResolved: number;
    migrationsCompleted: number;
    festivalsObserved: number;
    practicesDiffused: number;
  } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const month = state.tick;
    const worldId = state.worldId || state.world.worldId || 'world_main';
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    let projectsCompleted = 0;
    let scholarshipsResolved = 0;
    let migrationsCompleted = 0;
    let festivalsObserved = 0;
    let practicesDiffused = 0;

    // 1. Complete any IN_TRANSIT Migrations whose arrivalWorldMonth <= month (Section 31)
    for (const mig of Object.values(soc.migrationsById)) {
      if (mig.status !== 'IN_TRANSIT' || month < mig.arrivalWorldMonth) continue;
      mig.status = 'COMPLETED';
      migrationsCompleted += 1;

      const destReg = soc.regionalProfilesById[mig.destinationRegionId];
      if (!mig.isCohortMigration) {
        if (mig.actorOrCohortId === playerId) {
          if (destReg) state.world.primaryCityName = destReg.regionNameTh;
          const house = soc.housingByOwnerId[playerId];
          if (house && destReg) {
            house.locationId = destReg.regionId;
            house.monthlyRentOrMaintenance = Math.round(35 * destReg.costOfLivingIndex);
          }
          const cid = soc.culturalIdentitiesByActorId[playerId];
          if (cid && destReg) {
            // Moving updates LOCAL culture, NEVER erases birthCultureId or familyCultureId!
            cid.localCultureId = destReg.dominantCultureIds[0] || cid.localCultureId;
            if (!cid.culturalAffiliations.some((a) => a.cultureId === cid.localCultureId)) {
              cid.culturalAffiliations.push({ cultureId: cid.localCultureId, familiarity: 18 });
            }
          }
        } else {
          const npc = state.npcs.find((n) => n.id === mig.actorOrCohortId);
          if (npc && destReg) {
            npc.location = destReg.regionNameTh;
            const house = soc.housingByOwnerId[npc.id];
            if (house) house.locationId = destReg.regionId;
            const cid = soc.culturalIdentitiesByActorId[npc.id];
            if (cid) {
              cid.localCultureId = destReg.dominantCultureIds[0] || cid.localCultureId;
              if (!cid.culturalAffiliations.some((a) => a.cultureId === cid.localCultureId)) {
                cid.culturalAffiliations.push({ cultureId: cid.localCultureId, familiarity: 20 });
              }
            }
          }
        }
        const cRec = CausalHistoryEngine.recordConsequence(e2, {
          worldId,
          worldMonth: month,
          actorIds: [mig.actorOrCohortId],
          affectedEntityIds: [mig.actorOrCohortId, mig.originRegionId, mig.destinationRegionId],
          sourceActionId: mig.migrationId,
          effectType: 'ACTOR_MIGRATION_COMPLETED',
          beforeValues: { regionId: mig.originRegionId },
          afterValues: { regionId: mig.destinationRegionId },
          causalRelationship: 'DIRECT_CAUSE',
          summaryTh: `ย้ายถิ่นฐานจาก ${soc.regionalProfilesById[mig.originRegionId]?.regionNameTh || mig.originRegionId} สู่ ${destReg?.regionNameTh || mig.destinationRegionId} สำเร็จ`
        });
        mig.historicalRecordIds.push(cRec.recordId);
        DomainEventBus.publish(e2.eventBus, {
          eventType: 'PopulationMigrated',
          causalOriginId: cRec.recordId,
          worldMonth: month,
          affectedEntityIds: [mig.actorOrCohortId, mig.originRegionId, mig.destinationRegionId],
          payload: { migrationId: mig.migrationId, destinationRegionId: mig.destinationRegionId }
        });
      }
    }

    // 2. Autonomous Community Projects (Organizations & Communities fund and build even without player! Section 16)
    for (const proj of Object.values(soc.communityProjectsById)) {
      if (proj.status === 'OPERATIONAL' || proj.status === 'CLOSED' || proj.status === 'SUSPENDED') continue;
      const org = e2.multiScaleWorld.organizationsById[proj.authorityOrgId];

      if (proj.status === 'PROPOSED') {
        proj.status = 'APPROVED';
      }
      if (proj.status === 'APPROVED') {
        // Autonomous org / community monthly funding contribution
        const shortfall = Math.max(0, proj.requiredBudget - proj.fundedBudget);
        const orgContribution = org && org.treasury > 1500 ? Math.min(shortfall, 240) : 0;
        const comm = Object.values(soc.communitiesById).find((c) => c.locationId === proj.locationId);
        const commContribution = comm && comm.communityResources > 150 ? Math.min(shortfall - orgContribution, 90) : 0;
        if (orgContribution > 0 && org) {
          org.treasury -= orgContribution;
          proj.fundedBudget += orgContribution;
        }
        if (commContribution > 0 && comm) {
          comm.communityResources -= commContribution;
          proj.fundedBudget += commContribution;
        }
        if (proj.fundedBudget >= proj.requiredBudget) {
          proj.status = 'FUNDED';
        }
      }
      if (proj.status === 'FUNDED') {
        proj.status = 'UNDER_CONSTRUCTION';
      }
      if (proj.status === 'UNDER_CONSTRUCTION') {
        proj.elapsedMonths += 1;
        proj.progress = clamp(Math.round((proj.elapsedMonths / Math.max(1, proj.durationMonths)) * 100), 0, 100);
        if (proj.elapsedMonths >= proj.durationMonths) {
          proj.status = 'OPERATIONAL';
          proj.progress = 100;
          proj.completedWorldMonth = month;
          projectsCompleted += 1;

          // If project creates a new Social Institution, instantiate it now as OPERATIONAL!
          if (proj.targetInstitutionTypeId) {
            const instDef = SocietyContentRegistry2.getInstitutionTypeById(proj.targetInstitutionTypeId);
            if (instDef && (!instDef.requiresPostFirstGate || state.world.firstGateOpened)) {
              const newInstId = nextSocId(soc, `inst_${proj.locationId}`, month);
              const regProf = soc.regionalProfilesById[proj.locationId];
              const localLiving = state.npcs.filter(
                (n) => n.alive && (!regProf || n.location === regProf.regionNameTh)
              );
              const staffIds = localLiving.slice(0, 2).map((n) => n.id);
              const newInst: SocialInstitutionInstance2 = {
                institutionId: newInstId,
                organizationId: proj.authorityOrgId,
                institutionTypeId: instDef.institutionTypeId,
                nameTh: `${instDef.nameTh} (${regProf?.regionNameTh || proj.locationId})`,
                locationId: proj.locationId,
                regionNameTh: regProf?.regionNameTh || proj.locationId,
                admissionRules: {
                  minAgeMonths: instDef.minAgeMonths,
                  minInt: instDef.category === 'EDUCATION' ? 15 : undefined,
                  tuitionFee: instDef.baseTuitionOrFee,
                  requiresPostFirstGate: instDef.requiresPostFirstGate
                },
                capacity: instDef.defaultCapacity,
                enrolledActorIds: [],
                aggregateEnrolledCount: Math.round(instDef.defaultCapacity * 0.25),
                staffIds,
                operatingResources: 350,
                funding: 900,
                qualityScore: clamp(55 + staffIds.length * 10, 40, 92),
                availableProgramsTh: [instDef.nameTh],
                curriculumSkills: [...instDef.curriculumSkills],
                activeProjectIds: [],
                lifecycleStatus: 'OPERATIONAL',
                openedWorldMonth: month
              };
              soc.institutionsById[newInstId] = newInst;
              proj.createdInstitutionId = newInstId;
              if (regProf && !regProf.institutionIds.includes(newInstId)) {
                regProf.institutionIds.push(newInstId);
                regProf.activeSocialChangesTh.unshift(`เปิดให้บริการ ${newInst.nameTh}`);
                if (regProf.activeSocialChangesTh.length > 5) regProf.activeSocialChangesTh.length = 5;
              }
              EntityRegistry2.upsertEntity(e2.entityRegistry, {
                id: newInstId,
                namespace: 'institution',
                definitionId: instDef.institutionTypeId,
                status: 'ACTIVE',
                createdWorldMonth: month,
                updatedWorldMonth: month,
                locationId: proj.locationId,
                displayLabel: newInst.nameTh
              });
              DomainEventBus.publish(e2.eventBus, {
                eventType: 'InstitutionOpened',
                causalOriginId: proj.projectId,
                worldMonth: month,
                affectedEntityIds: [newInstId, proj.locationId],
                payload: { institutionId: newInstId, institutionTypeId: instDef.institutionTypeId }
              });
            }
          }

          // Recompute regional access metrics immediately ONLY NOW that project is OPERATIONAL!
          this.recomputeRegionalProfileMetrics(state, e2, soc, proj.locationId);

          const cRec = CausalHistoryEngine.recordConsequence(e2, {
            worldId,
            worldMonth: month,
            actorIds: proj.participantIds.length ? [...proj.participantIds] : [proj.authorityOrgId],
            affectedEntityIds: [proj.projectId, proj.locationId],
            sourceActionId: proj.projectId,
            effectType: 'COMMUNITY_PROJECT_OPERATIONAL',
            beforeValues: { status: 'UNDER_CONSTRUCTION' },
            afterValues: { status: 'OPERATIONAL', createdInstitutionId: proj.createdInstitutionId || null },
            causalRelationship: 'DIRECT_CAUSE',
            summaryTh: `${proj.nameTh} ก่อสร้างเสร็จสิ้นและเปิดใช้งานจริงแล้ว`
          });
          appendHistory(soc, {
            worldMonth: month,
            regionId: proj.locationId,
            category: 'COMMUNITY_PROJECT',
            summaryTh: `${proj.nameTh} เปิดให้บริการจริงในภูมิภาค`,
            actorIds: [...proj.participantIds],
            originRecordId: cRec.recordId
          });
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'CommunityProjectCompleted',
            causalOriginId: cRec.recordId,
            worldMonth: month,
            affectedEntityIds: [proj.projectId, proj.locationId],
            payload: { projectId: proj.projectId, regionId: proj.locationId }
          });
        }
      }
    }

    // 3. Evaluate Due Scholarships (real budget, finite seats, no duplicate payout! Section 19)
    for (const sch of Object.values(soc.scholarshipsById)) {
      if (sch.status !== 'OPEN') continue;
      if (month >= sch.applicationCloseMonth && sch.applicantIds.length > 0) {
        sch.status = 'EVALUATING';
        const candidates = sch.applicantIds
          .map((aid) => {
            if (aid === playerId) {
              return { id: aid, score: state.character.stats.int + (state.character.stats.money < 500 ? 15 : 0) };
            }
            const npc = state.npcs.find((n) => n.id === aid && n.alive);
            return npc ? { id: aid, score: npc.stats.int + ((npc.stats?.wealth || 200) < 400 ? 12 : 0) } : null;
          })
          .filter((x): x is { id: string; score: number } => Boolean(x))
          .sort((a, b) => b.score - a.score);

        for (const cand of candidates) {
          if (sch.availablePlaces <= 0 || sch.reservedBudget < sch.grantAmountPerRecipient) break;
          if (sch.awardedRecipientIds.includes(cand.id)) continue; // Zero duplicate grant!
          sch.awardedRecipientIds.push(cand.id);
          sch.availablePlaces -= 1;
          sch.reservedBudget -= sch.grantAmountPerRecipient;
          if (cand.id === playerId) {
            state.character.stats.money += sch.grantAmountPerRecipient;
            const pStatus = soc.socialStatusByActorId[playerId];
            if (pStatus) pStatus.educationalStatus = clamp(pStatus.educationalStatus + 6, 0, 100);
          } else {
            const npc = state.npcs.find((n) => n.id === cand.id);
            if (npc) npc.stats.wealth = (npc.stats.wealth || 0) + sch.grantAmountPerRecipient;
          }
          const cRec = CausalHistoryEngine.recordConsequence(e2, {
            worldId,
            worldMonth: month,
            actorIds: [cand.id, sch.issuerId],
            affectedEntityIds: [sch.scholarshipId, cand.id],
            sourceActionId: sch.scholarshipId,
            effectType: 'SCHOLARSHIP_AWARDED',
            beforeValues: { awarded: false },
            afterValues: { awarded: true, grant: sch.grantAmountPerRecipient },
            causalRelationship: 'DIRECT_CAUSE',
            summaryTh: `ประกาศผลทุนการศึกษา "${sch.titleTh}" มอบทุนจำนวน ${sch.grantAmountPerRecipient} หน่วย`
          });
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'ScholarshipAwarded',
            causalOriginId: cRec.recordId,
            worldMonth: month,
            affectedEntityIds: [sch.scholarshipId, cand.id],
            payload: { scholarshipId: sch.scholarshipId, recipientId: cand.id }
          });
        }
        sch.status = sch.availablePlaces <= 0 ? 'EXHAUSTED' : 'AWARDED';
        scholarshipsResolved += 1;
      }
    }

    // 4. Hunter First Gate Social Transformation (Section 23 — driven by real world conditions, NOT fixed timeline!)
    if (state.character.world === 'hunter' && soc.hunterTransitionState) {
      this.advanceHunterSocialTransition(state, e2, soc);
    }

    // 5. Cultural Calendar & Festivals (Section 24 — Single World Clock month 1..12, logs to Life Log, ZERO direct popup!)
    const monthOfYear = ((month % 12) + 12) % 12 + 1;
    const yearIdx = Math.floor(month / 12);
    const currentRegId = this.resolveRegionIdForCityName(e2, state.world.primaryCityName);
    const matchingFestivals = FESTIVAL_DEFINITIONS_24.filter(
      (f) =>
        (f.worldScope === 'common' || f.worldScope === state.character.world) &&
        f.monthOfYear === monthOfYear &&
        (!f.requiresPostFirstGate || state.world.firstGateOpened) &&
        (f.occurrenceScope === 'ANNUAL' || yearIdx % 2 === 0)
    );
    if (matchingFestivals.length > 0) {
      const fest = matchingFestivals[yearIdx % matchingFestivals.length];
      const occKey = `${fest.festivalId}::y${yearIdx}::${currentRegId}`;
      if (!soc.festivalHistoryKeys.includes(occKey)) {
        soc.festivalHistoryKeys.push(occKey);
        if (soc.festivalHistoryKeys.length > 240) {
          soc.festivalHistoryKeys.splice(0, soc.festivalHistoryKeys.length - 240);
        }
        festivalsObserved += 1;
        appendHistory(soc, {
          worldMonth: month,
          regionId: currentRegId,
          category: 'FESTIVAL',
          summaryTh: `จัดงาน "${fest.nameTh}" ณ ${soc.regionalProfilesById[currentRegId]?.regionNameTh || state.world.primaryCityName}`,
          actorIds: []
        });
        DomainEventBus.publish(e2.eventBus, {
          eventType: 'FestivalObserved',
          causalOriginId: occKey,
          worldMonth: month,
          affectedEntityIds: [currentRegId],
          payload: { festivalId: fest.festivalId, nameTh: fest.nameTh }
        });
      }
    }

    // 6. QUARTERLY: Cultural Diffusion, Public Opinion Update, Social Initiatives & Autonomous NPC Mobility
    if (month > 0 && month % 3 === 0) {
      practicesDiffused += this.tickCulturalDiffusionQuarterly(state, e2, soc, rng);
      this.tickPublicOpinionsAndInitiativesQuarterly(state, e2, soc);
      for (const rid of Object.keys(soc.regionalProfilesById)) {
        this.recomputeRegionalProfileMetrics(state, e2, soc, rid);
      }
    }

    // 7. YEARLY: Population Cohort Conservation Tick (Exact accounting: start + births - deaths + in - out!)
    if (month > 0 && month % 12 === 0) {
      this.tickPopulationCohortsYearly(state, e2, soc, rng);
    }

    // 8. Sync Player Multidimensional Status smoothly from real progression (preserving appointed Political Authority!)
    this.syncActorDynamicStatus(state, soc, playerId, true);

    return {
      projectsCompleted,
      scholarshipsResolved,
      migrationsCompleted,
      festivalsObserved,
      practicesDiffused
    };
  }

  private static advanceHunterSocialTransition(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState
  ): void {
    const ht = soc.hunterTransitionState;
    if (!ht) return;
    if (!state.world.firstGateOpened) {
      ht.stage = 'PRE_FIRST_GATE';
      return;
    }
    const month = state.tick;
    if (ht.firstGateWorldMonth === null) {
      ht.firstGateWorldMonth = state.world.firstGateWorldMonth ?? month;
    }

    const monthsSinceGate = Math.max(0, month - ht.firstGateWorldMonth);
    const completedTechs = Object.values(e2.multiScaleWorld.technologiesById).filter(
      (t) => t.status === 'DISCOVERED' || t.status === 'ADOPTED_REGIONAL' || t.status === 'ADOPTED_GLOBAL'
    ).length;
    const postGateInsts = Object.values(soc.institutionsById).filter((i) => {
      const def = SocietyContentRegistry2.getInstitutionTypeById(i.institutionTypeId);
      return def?.requiresPostFirstGate && i.lifecycleStatus === 'OPERATIONAL';
    }).length;
    ht.gateResearchCompletedCount = completedTechs;
    ht.postGateInstitutionCount = postGateInsts;

    const prevStage = ht.stage;
    let nextStage: HunterSocialTransitionStage2 = ht.stage;

    if (prevStage === 'PRE_FIRST_GATE') {
      nextStage = 'INITIAL_DISCOVERY';
    } else if (prevStage === 'INITIAL_DISCOVERY' && monthsSinceGate >= 3) {
      nextStage = 'SOCIAL_RESPONSE';
      // Propose civic gate safety board project when society responds
      const primaryRegId = Object.keys(soc.regionalProfilesById)[0];
      if (primaryRegId && !Object.values(soc.communityProjectsById).some((p) => p.templateId === 'proj_hunter_08')) {
        this.proposeCommunityProjectInternal(state, e2, soc, primaryRegId, 'proj_hunter_08', `gate_resp_${month}`);
      }
    } else if (prevStage === 'SOCIAL_RESPONSE' && monthsSinceGate >= 6) {
      nextStage = 'INSTITUTIONAL_RESPONSE';
      const primaryRegId = Object.keys(soc.regionalProfilesById)[0];
      if (primaryRegId && !Object.values(soc.communityProjectsById).some((p) => p.templateId === 'proj_hunter_06')) {
        this.proposeCommunityProjectInternal(state, e2, soc, primaryRegId, 'proj_hunter_06', `gate_inst_${month}`);
      }
    } else if (prevStage === 'INSTITUTIONAL_RESPONSE' && (postGateInsts >= 1 || monthsSinceGate >= 14)) {
      nextStage = 'PROFESSIONAL_DEVELOPMENT';
      const secRegId = Object.keys(soc.regionalProfilesById)[1] || Object.keys(soc.regionalProfilesById)[0];
      if (secRegId && !Object.values(soc.communityProjectsById).some((p) => p.templateId === 'proj_hunter_07')) {
        this.proposeCommunityProjectInternal(state, e2, soc, secRegId, 'proj_hunter_07', `gate_prof_${month}`);
      }
    } else if (prevStage === 'PROFESSIONAL_DEVELOPMENT' && (completedTechs >= 1 || postGateInsts >= 2 || monthsSinceGate >= 24)) {
      nextStage = 'ECONOMIC_ADAPTATION';
    } else if (prevStage === 'ECONOMIC_ADAPTATION' && (completedTechs >= 2 || postGateInsts >= 3 || monthsSinceGate >= 48)) {
      nextStage = 'LONG_TERM_INTEGRATION';
    }

    if (nextStage !== prevStage) {
      ht.stage = nextStage;
      ht.stageEnteredWorldMonth = month;
      const noteTh = `สังคมโลกฮันเตอร์ก้าวสู่${this.describeHunterStageTh(nextStage)}`;
      ht.historyLogTh.push({ worldMonth: month, stage: nextStage, noteTh });
      const firstReg = Object.keys(soc.regionalProfilesById)[0] || 'loc_reg_capital';
      appendHistory(soc, {
        worldMonth: month,
        regionId: firstReg,
        category: 'SOCIAL_TRANSITION',
        summaryTh: noteTh,
        actorIds: []
      });
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'HunterSocialEraProgressed',
        causalOriginId: `hunter_era_${nextStage}_${month}`,
        worldMonth: month,
        affectedEntityIds: [firstReg],
        payload: { fromStage: prevStage, toStage: nextStage }
      });
    }
  }

  private static proposeCommunityProjectInternal(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    regionId: string,
    templateId: string,
    originRecordId: string
  ): CommunityProjectInstance2 | null {
    const tpl = COMMUNITY_PROJECT_TEMPLATES_30.find((t) => t.templateId === templateId);
    const reg = soc.regionalProfilesById[regionId];
    if (!tpl || !reg) return null;
    if (tpl.requiresPostFirstGate && !state.world.firstGateOpened) return null;

    const orgId = Object.keys(e2.multiScaleWorld.organizationsById)[0] || 'org_civic';
    const pid = nextSocId(soc, `cproj_${regionId}`, state.tick);
    const proj: CommunityProjectInstance2 = {
      projectId: pid,
      templateId: tpl.templateId,
      nameTh: `${tpl.nameTh} (${reg.regionNameTh})`,
      locationId: regionId,
      ownerEntityId: reg.communityIds[0] || orgId,
      authorityOrgId: orgId,
      requiredBudget: tpl.requiredBudget,
      fundedBudget: Math.round(tpl.requiredBudget * 0.25),
      participantIds: [],
      progress: 0,
      durationMonths: tpl.durationMonths,
      elapsedMonths: 0,
      maintenanceMonthlyCost: tpl.maintenanceMonthlyCost,
      status: 'APPROVED',
      targetInstitutionTypeId: tpl.targetInstitutionTypeId,
      improvesService: tpl.improvesService,
      createdWorldMonth: state.tick,
      originRecordId
    };
    soc.communityProjectsById[pid] = proj;
    return proj;
  }

  private static tickCulturalDiffusionQuarterly(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    rng: SeededRNG
  ): number {
    let diffusedCount = 0;
    const regions = Object.values(soc.regionalProfilesById);
    if (regions.length < 2) return 0;

    // Sample up to 4 practices per quarter for gradual diffusion across connected settlements
    const practices = Object.values(soc.culturalDiffusionByPracticeId);
    const sampleCount = Math.min(4, practices.length);
    for (let s = 0; s < sampleCount; s++) {
      const idx = (Math.floor(state.tick / 3) * 3 + s) % practices.length;
      const pState = practices[idx];
      const def = CULTURAL_PRACTICES_40.find((p) => p.practiceId === pState.practiceId);
      if (!def || (def.requiresPostFirstGate && !state.world.firstGateOpened)) continue;

      for (const reg of regions) {
        const loc = e2.multiScaleWorld.locationsById[reg.regionId];
        if (!loc) continue;
        const currPrev = pState.prevalenceByRegionId[reg.regionId] ?? 5;
        let maxNeighbor = currPrev;
        for (const nbId of loc.connectedLocationIds) {
          const nbPrev = pState.prevalenceByRegionId[nbId] ?? 0;
          if (nbPrev > maxNeighbor) maxNeighbor = nbPrev;
        }
        // Gradual diffusion (NEVER instant homogenization — bounded by resistance!)
        if (maxNeighbor - currPrev >= 15) {
          const step = Math.max(1, Math.round(((maxNeighbor - currPrev) * (100 - def.diffusionResistance)) / 700));
          const cap = def.diffusionResistance >= 40 ? 68 : 82;
          const nextPrev = clamp(currPrev + step, 0, cap);
          if (nextPrev > currPrev) {
            pState.prevalenceByRegionId[reg.regionId] = nextPrev;
            if (currPrev < 25 && nextPrev >= 25) {
              diffusedCount += 1;
              pState.adoptionHistory.push({
                worldMonth: state.tick,
                regionId: reg.regionId,
                reasonTh: `เผยแพร่ผ่านการค้าและการย้ายถิ่นสู่ ${reg.regionNameTh}`
              });
              if (pState.adoptionHistory.length > 16) pState.adoptionHistory.shift();
              appendHistory(soc, {
                worldMonth: state.tick,
                regionId: reg.regionId,
                category: 'CULTURE_DIFFUSION',
                summaryTh: `ธรรมเนียม "${def.nameTh}" เริ่มได้รับความนิยมใน ${reg.regionNameTh}`,
                actorIds: []
              });
              DomainEventBus.publish(e2.eventBus, {
                eventType: 'CulturalPracticeDiffused',
                causalOriginId: `diff_${def.practiceId}_${reg.regionId}_${state.tick}`,
                worldMonth: state.tick,
                affectedEntityIds: [reg.regionId],
                payload: { practiceId: def.practiceId, regionId: reg.regionId, prevalence: nextPrev }
              });
            }
          }
        }
      }
    }
    // Slight natural local variation so cultures stay distinct (never collapsed into one monoculture)
    if (rng.chance(0.15) && regions.length > 0) {
      const reg = regions[rng.nextInt(0, regions.length - 1)];
      if (!reg.dominantCultureIds.length && CULTURE_PROFILES_16.length > 0) {
        reg.dominantCultureIds.push(CULTURE_PROFILES_16[0].cultureId);
      }
    }
    return diffusedCount;
  }

  private static tickPublicOpinionsAndInitiativesQuarterly(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState
  ): void {
    for (const [regionId, ops] of Object.entries(soc.publicOpinionsByRegionId)) {
      const prof = soc.regionalProfilesById[regionId];
      if (!prof) continue;
      for (const op of ops) {
        let targetSupport = 50;
        if (op.topicKey === 'EDUCATION_ACCESS') {
          targetSupport = clamp(Math.round(30 + prof.educationAccess * 0.55), 18, 82);
          op.lastCauseSummaryTh = `ประเมินจากดัชนีการเข้าถึงการศึกษาจริง (${prof.educationAccess}/100)`;
        } else if (op.topicKey === 'PUBLIC_SERVICES') {
          targetSupport = clamp(Math.round(28 + (prof.healthcareAccess + prof.transportAccess) * 0.3), 18, 82);
          op.lastCauseSummaryTh = `ประเมินจากสาธารณสุข (${prof.healthcareAccess}) และขนส่ง (${prof.transportAccess})`;
        } else if (op.topicKey === 'ECONOMIC_POLICY') {
          targetSupport = clamp(Math.round(72 - prof.derivedIndicators.economicPressure * 0.55), 18, 80);
          op.lastCauseSummaryTh = `ประเมินจากแรงกดดันค่าครองชีพ (${prof.costOfLivingIndex}x)`;
        }
        // Gradual shift keeping diversity (opposePct & neutralPct always >= 10)
        const nextSupport = clamp(Math.round(op.supportPct * 0.7 + targetSupport * 0.3), 15, 78);
        const nextOppose = clamp(Math.round(100 - nextSupport - op.neutralPct), 10, 75);
        const nextNeutral = Math.max(10, 100 - nextSupport - nextOppose);
        op.supportPct = 100 - nextNeutral - nextOppose;
        op.neutralPct = nextNeutral;
        op.opposePct = nextOppose;
        op.lastUpdatedMonth = state.tick;
      }
    }

    // Advance active Social Initiatives (require real public support + resources + authority!)
    for (const init of Object.values(soc.socialInitiativesById)) {
      if (init.status !== 'PROPOSED' && init.status !== 'NEGOTIATING') continue;
      const ageMonths = state.tick - init.createdWorldMonth;
      if (init.status === 'PROPOSED') init.status = 'NEGOTIATING';
      if (ageMonths >= 6) {
        const hasResources = init.committedResources >= init.requiredResources;
        const hasSupport = init.publicSupportPct >= 55;
        if (hasResources && hasSupport) {
          init.status = 'ADOPTED';
          init.resolvedWorldMonth = state.tick;
          init.actualOutcomeTh = `ข้อเสนอ "${init.titleTh}" ได้รับการอนุมัติตามกระบวนการและเริ่มบังคับใช้`;
          const reg = soc.regionalProfilesById[init.regionId];
          if (reg) {
            reg.derivedIndicators.institutionalConfidence = clamp(reg.derivedIndicators.institutionalConfidence + 4, 0, 100);
          }
        } else if (ageMonths >= 12) {
          init.status = 'REJECTED';
          init.resolvedWorldMonth = state.tick;
          init.actualOutcomeTh = `ข้อเสนอ "${init.titleTh}" ไม่ผ่านการพิจารณาเนื่องจากทรัพยากรหรือเสียงสนับสนุนไม่เพียงพอ`;
        }
        if (init.status === 'ADOPTED' || init.status === 'REJECTED') {
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'SocialInitiativeResolved',
            causalOriginId: init.initiativeId,
            worldMonth: state.tick,
            affectedEntityIds: [init.regionId, init.authorityOrgId],
            payload: { initiativeId: init.initiativeId, status: init.status }
          });
        }
      }
    }
  }

  /**
   * Yearly Population Cohort Conservation Simulation (Section 30 — Strict Conservation Law!):
   * end = start + births - deaths + migratedIn - migratedOut - promotedToNamed + demotedFromNamed
   * Named NPCs are NEVER counted inside Population Cohorts!
   */
  public static tickPopulationCohortsYearly(
    state: GameState,
    e2: Engine2RuntimeState,
    soc: LivingSocietyRuntimeState,
    rng: SeededRNG
  ): void {
    const regionIds = Object.keys(soc.regionalProfilesById);
    if (!regionIds.length) return;

    // 1. Births & Deaths per region (bounded by realistic healthcare, safety, and carrying capacity)
    for (const rid of regionIds) {
      const prof = soc.regionalProfilesById[rid];
      const ledger = soc.populationLedgerByRegionId[rid];
      if (!prof || !ledger) continue;

      const childCoh = soc.populationCohortsById[`coh_${rid}_CHILD_0_11`];
      const youthCoh = soc.populationCohortsById[`coh_${rid}_YOUTH_12_17`];
      const youngCoh = soc.populationCohortsById[`coh_${rid}_YOUNG_ADULT_18_34`];
      const adultCoh = soc.populationCohortsById[`coh_${rid}_ADULT_35_59`];
      const elderCoh = soc.populationCohortsById[`coh_${rid}_ELDER_60_PLUS`];
      if (!childCoh || !youthCoh || !youngCoh || !adultCoh || !elderCoh) continue;

      const totalHere =
        childCoh.populationCount +
        youthCoh.populationCount +
        youngCoh.populationCount +
        adultCoh.populationCount +
        elderCoh.populationCount;

      // Logistic carrying capacity prevents runaway infinite city growth and demographic collapse (Section 51!)
      const carryingCap = Math.max(80000, ledger.initialCohortPopulation * 1.9);
      const crowdingFactor = clamp(1.15 - (totalHere / carryingCap) * 0.75, 0.25, 1.1);
      const fertilityOnYoungCohort = (0.068 + (prof.healthcareAccess / 3500)) * crowdingFactor;
      const deathRate = clamp(0.0115 - (prof.healthcareAccess / 22000) + (100 - prof.safetyAccess) / 18000, 0.006, 0.016);

      const births = Math.max(0, Math.round(youngCoh.populationCount * fertilityOnYoungCohort * rng.nextFloat(0.88, 1.12)));
      const elderDeaths = Math.min(elderCoh.populationCount, Math.max(0, Math.round(totalHere * deathRate * 0.72)));
      const adultDeaths = Math.min(adultCoh.populationCount, Math.max(0, Math.round(totalHere * deathRate * 0.28)));
      const totalDeaths = elderDeaths + adultDeaths;

      childCoh.populationCount += births;
      elderCoh.populationCount -= elderDeaths;
      adultCoh.populationCount -= adultDeaths;

      // Cohort aging transitions (strictly zero-sum between bands!)
      const ageUpChild = Math.min(childCoh.populationCount, Math.round(childCoh.populationCount / 12));
      const ageUpYouth = Math.min(youthCoh.populationCount, Math.round(youthCoh.populationCount / 6));
      const ageUpYoung = Math.min(youngCoh.populationCount, Math.round(youngCoh.populationCount / 17));
      const ageUpAdult = Math.min(adultCoh.populationCount, Math.round(adultCoh.populationCount / 25));

      childCoh.populationCount -= ageUpChild;
      youthCoh.populationCount += ageUpChild - ageUpYouth;
      youngCoh.populationCount += ageUpYouth - ageUpYoung;
      adultCoh.populationCount += ageUpYoung - ageUpAdult;
      elderCoh.populationCount += ageUpAdult;

      ledger.totalBirths += births;
      ledger.totalDeaths += totalDeaths;
      ledger.lastVerifiedMonth = state.tick;
    }

    // 2. Inter-regional Cohort Migration (driven by education/job pull & housing push, NEVER emptying all cities into one!)
    if (regionIds.length >= 2) {
      const ranked = [...regionIds].sort((a, b) => {
        const pa = soc.regionalProfilesById[a];
        const pb = soc.regionalProfilesById[b];
        const scoreA = (pa.educationAccess + pa.socialMobilityIndex) - pa.costOfLivingIndex * 35;
        const scoreB = (pb.educationAccess + pb.socialMobilityIndex) - pb.costOfLivingIndex * 35;
        return scoreB - scoreA;
      });
      const destId = ranked[0];
      const originId = ranked[ranked.length - 1];
      if (destId !== originId) {
        const originCoh = soc.populationCohortsById[`coh_${originId}_YOUNG_ADULT_18_34`];
        const destCoh = soc.populationCohortsById[`coh_${destId}_YOUNG_ADULT_18_34`];
        const destProf = soc.regionalProfilesById[destId];
        if (originCoh && destCoh && originCoh.populationCount > 2500 && destProf.housingOccupancy < destProf.housingCapacity * 1.15) {
          const migrants = Math.min(
            Math.max(10, Math.round(originCoh.populationCount * 0.008)),
            originCoh.populationCount - 1000
          );
          if (migrants > 0) {
            originCoh.populationCount -= migrants;
            destCoh.populationCount += migrants;
            soc.populationLedgerByRegionId[originId].totalMigratedOut += migrants;
            soc.populationLedgerByRegionId[destId].totalMigratedIn += migrants;
            destProf.housingOccupancy += Math.max(1, Math.round(migrants / 30));
          }
        }
      }
    }

    // 3. Synchronize MultiScaleWorld aggregatePopulationBySettlement strictly from Cohorts (Zero double-counting!)
    let grandTotalCohorts = 0;
    for (const rid of regionIds) {
      const regTotal = AGE_BANDS.reduce(
        (sum, b) => sum + (soc.populationCohortsById[`coh_${rid}_${b}`]?.populationCount || 0),
        0
      );
      e2.multiScaleWorld.aggregatePopulationBySettlement[rid] = regTotal;
      grandTotalCohorts += regTotal;
    }
    const livingNamedCount = state.npcs.filter((n) => n.alive).length + (state.character.alive ? 1 : 0);
    e2.multiScaleWorld.namedNpcCountSnapshot = livingNamedCount;
    if (state.world.populationStats) {
      state.world.populationStats.totalPopulation = grandTotalCohorts + livingNamedCount;
    }
  }

  /**
   * Promotes 1 individual from a Population Cohort into a Named NPC with a stable Character ID,
   * valid Cultural Naming, and strict population accounting (-1 from cohort, +1 Named NPC, zero fake history!).
   */
  public static promoteFromCohortToNamedNpc(
    state: GameState,
    e2: Engine2RuntimeState,
    regionId: string,
    ageBand: PopulationAgeBand2 = 'YOUNG_ADULT_18_34'
  ): NPCEntity | null {
    const soc = this.ensureLivingSocietyState(state, e2);
    const cohort = soc.populationCohortsById[`coh_${regionId}_${ageBand}`];
    const ledger = soc.populationLedgerByRegionId[regionId];
    const regProf = soc.regionalProfilesById[regionId];
    if (!cohort || !ledger || !regProf || cohort.populationCount < 1) return null;

    const cultureId = regProf.dominantCultureIds[0] || CULTURE_PROFILES_16[0].cultureId;
    const culDef = SocietyContentRegistry2.getCultureById(cultureId);
    const gender = (soc.nextSequence % 2 === 0 ? 'male' : 'female') as 'male' | 'female';
    const newCharId = EntityRegistry2.allocateStableId(e2.entityRegistry, 'character', state.tick);
    const named = CulturalNamingEngine.generateCharacterName({
      worldType: state.character.world,
      gender,
      worldSeed: state.seed || 100001,
      characterId: newCharId,
      namingCultureId: culDef?.namingProfileId,
      birthRegionId: regionId,
      currentResidenceId: regionId
    });

    const ageMonths =
      ageBand === 'CHILD_0_11' ? 96 : ageBand === 'YOUTH_12_17' ? 180 : ageBand === 'YOUNG_ADULT_18_34' ? 276 : 456;

    const template = state.npcs[0];
    const promoted: NPCEntity = {
      ...(template ? structuredClone(template) : ({} as NPCEntity)),
      id: newCharId,
      name: named.displayName,
      givenName: named.givenName,
      familyName: named.familyName,
      namingCultureId: named.namingCultureId,
      parentCultureIds: named.parentCultureIds,
      gender,
      ageMonths,
      role: 'friend',
      location: regProf.regionNameTh,
      alive: true,
      affection: 15,
      trust: 20,
      respect: 20,
      memory: [], // STRICT: Zero fabricated retroactive shared memories!
      stats: {
        ...(template?.stats || { power: 10, int: 22, vit: 18, wealth: 220 }),
        wealth: 220
      }
    };

    cohort.populationCount -= 1;
    ledger.totalPromotedToNamed += 1;
    e2.multiScaleWorld.aggregatePopulationBySettlement[regionId] = Math.max(
      0,
      (e2.multiScaleWorld.aggregatePopulationBySettlement[regionId] || 1) - 1
    );
    state.npcs.push(promoted);
    e2.multiScaleWorld.namedNpcCountSnapshot = state.npcs.filter((n) => n.alive).length + (state.character.alive ? 1 : 0);

    this.ensureActorSocietyProfile(state, e2, soc, newCharId, false, regionId, promoted);
    EntityRegistry2.syncFromGameState(e2.entityRegistry, state);
    return promoted;
  }

  private static syncActorDynamicStatus(
    state: GameState,
    soc: LivingSocietyRuntimeState,
    actorId: string,
    isPlayer: boolean
  ): void {
    const st = soc.socialStatusByActorId[actorId];
    if (!st || !isPlayer) return;
    st.economicStatus = clamp(Math.round(Math.log10(Math.max(10, state.character.stats.money + 10)) * 22), 5, 100);
    st.socialPrestige = clamp(Math.max(st.socialPrestige, Math.round(state.character.stats.fame * 0.7)), 0, 100);
    st.networkAccess = clamp(
      Math.max(st.networkAccess, Math.round(state.npcs.filter((n) => n.alive && (n.affection || 0) >= 40).length * 5)),
      10,
      100
    );
    // NOTE: politicalAuthority is NEVER auto-increased from wealth or Hunter Rank!
  }

  // =========================================================================
  // COMMAND HANDLERS (All State Mutations Go Through SimulationKernel2!)
  // =========================================================================
  public static supportCommunityProject(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    projectId: string,
    amount: number
  ): { success: boolean; message: string; project?: CommunityProjectInstance2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const proj = soc.communityProjectsById[projectId];
    if (!proj) return { success: false, message: 'ไม่พบโครงการชุมชนที่ระบุ' };
    if (proj.status === 'OPERATIONAL' || proj.status === 'CLOSED') {
      return { success: false, message: 'โครงการนี้ดำเนินการเสร็จสิ้นหรือปิดแล้ว' };
    }
    const contribution = Math.max(50, Math.floor(amount || 100));
    if (state.character.stats.money < contribution) {
      return { success: false, message: 'เงินทุนไม่เพียงพอสำหรับสนับสนุนโครงการ' };
    }

    state.character.stats.money -= contribution;
    proj.fundedBudget += contribution;
    if (!proj.participantIds.includes(actorId)) proj.participantIds.push(actorId);
    if (proj.status === 'PROPOSED' || proj.status === 'APPROVED') {
      if (proj.fundedBudget >= proj.requiredBudget) proj.status = 'FUNDED';
    }

    this.addScopedReputation(state, e2, {
      subjectId: actorId,
      scope: 'COMMUNITY',
      scopeEntityId: proj.locationId,
      scopeLabelTh: `ชุมชน${soc.regionalProfilesById[proj.locationId]?.regionNameTh || proj.locationId}`,
      dimension: 'communityContribution',
      delta: 10,
      achievementTh: `ร่วมสนับสนุน ${proj.nameTh}`,
      sourceRecordId: `sup_proj_${proj.projectId}_${state.tick}`
    });

    CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [actorId],
      affectedEntityIds: [proj.projectId, proj.locationId],
      sourceActionId: `cmd_support_proj_${proj.projectId}`,
      effectType: 'COMMUNITY_PROJECT_SUPPORTED',
      beforeValues: { fundedBudget: proj.fundedBudget - contribution },
      afterValues: { fundedBudget: proj.fundedBudget, status: proj.status },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `สนับสนุนงบประมาณ ${contribution} หน่วยแก่ ${proj.nameTh}`
    });

    return { success: true, message: `สนับสนุน ${proj.nameTh} จำนวน ${contribution} หน่วยสำเร็จ`, project: proj };
  }

  public static applyForScholarship(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    scholarshipId: string
  ): { success: boolean; message: string; scholarship?: ScholarshipRecord2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const sch = soc.scholarshipsById[scholarshipId];
    if (!sch) return { success: false, message: 'ไม่พบทุนการศึกษาที่ระบุ' };
    if (sch.status !== 'OPEN' || sch.availablePlaces <= 0) {
      return { success: false, message: 'ทุนการศึกษานี้ปิดรับสมัครหรือเต็มจำนวนแล้ว' };
    }
    if (sch.applicantIds.includes(actorId) || sch.awardedRecipientIds.includes(actorId)) {
      return { success: false, message: 'คุณได้ยื่นสมัครทุนการศึกษานี้ไปแล้ว (ป้องกันการรับซ้ำ)' };
    }

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const isPlayer = actorId === playerId;
    const ageMonths = isPlayer ? state.character.ageMonths : (state.npcs.find((n) => n.id === actorId)?.ageMonths ?? 200);
    const intStat = isPlayer ? state.character.stats.int : (state.npcs.find((n) => n.id === actorId)?.stats.int ?? 30);

    if (ageMonths < sch.eligibility.minAgeMonths || ageMonths > sch.eligibility.maxAgeMonths) {
      return { success: false, message: 'อายุไม่ตรงตามเกณฑ์ของทุนการศึกษา' };
    }
    if (intStat < sch.eligibility.minInt) {
      return { success: false, message: `ต้องการความพร้อมทางสติปัญญาอย่างน้อย ${sch.eligibility.minInt}` };
    }

    sch.applicantIds.push(actorId);
    // Schedule evaluation soon if close month is far
    if (sch.applicationCloseMonth > state.tick + 3) {
      sch.applicationCloseMonth = state.tick + 2;
    }

    CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [actorId, sch.issuerId],
      affectedEntityIds: [sch.scholarshipId, actorId],
      sourceActionId: `apply_sch_${sch.scholarshipId}`,
      effectType: 'SCHOLARSHIP_APPLIED',
      beforeValues: { applied: false },
      afterValues: { applied: true },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `ยื่นใบสมัครทุน "${sch.titleTh}" รอประกาศผลในเดือนที่ ${sch.applicationCloseMonth}`
    });

    return {
      success: true,
      message: `ส่งใบสมัคร "${sch.titleTh}" เรียบร้อย รอผลการพิจารณาตามกำหนด`,
      scholarship: sch
    };
  }

  public static enrollInInstitution(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    institutionId: string
  ): { success: boolean; message: string; institution?: SocialInstitutionInstance2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const inst = soc.institutionsById[institutionId];
    if (!inst) return { success: false, message: 'ไม่พบสถาบันที่ระบุ' };
    if (inst.lifecycleStatus !== 'OPERATIONAL') {
      return { success: false, message: 'สถาบันนี้ยังไม่เปิดให้บริการ' };
    }
    if (inst.admissionRules.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'สถาบันนี้ยังไม่เกิดขึ้นในยุคก่อน First Gate' };
    }
    if (inst.enrolledActorIds.includes(actorId)) {
      return { success: false, message: 'ลงทะเบียนในสถาบันนี้อยู่แล้ว' };
    }
    // Enforce REAL Seat Capacity (TEST 10!)
    if (inst.enrolledActorIds.length + inst.aggregateEnrolledCount >= inst.capacity) {
      return { success: false, message: 'จำนวนที่นั่งของสถาบันเต็มความจุแล้ว' };
    }

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const isPlayer = actorId === playerId;
    const ageMonths = isPlayer ? state.character.ageMonths : (state.npcs.find((n) => n.id === actorId)?.ageMonths ?? 200);
    if (ageMonths < inst.admissionRules.minAgeMonths) {
      return { success: false, message: 'อายุยังไม่ถึงเกณฑ์เข้าศึกษาของสถาบันนี้' };
    }
    if (isPlayer) {
      if (state.character.stats.money < inst.admissionRules.tuitionFee) {
        return { success: false, message: `เงินไม่เพียงพอสำหรับค่าธรรมเนียม (${inst.admissionRules.tuitionFee} หน่วย)` };
      }
      state.character.stats.money -= inst.admissionRules.tuitionFee;
      inst.funding += inst.admissionRules.tuitionFee;
      state.character.stats.int += 2; // Real gain ONLY when actually enrolled!
      const pStatus = soc.socialStatusByActorId[playerId];
      if (pStatus) pStatus.educationalStatus = clamp(pStatus.educationalStatus + 8, 0, 100);
    }

    inst.enrolledActorIds.push(actorId);
    this.recomputeRegionalProfileMetrics(state, e2, soc, inst.locationId);

    CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [actorId],
      affectedEntityIds: [inst.institutionId, actorId],
      sourceActionId: `enroll_${inst.institutionId}`,
      effectType: 'INSTITUTION_ENROLLED',
      beforeValues: { enrolled: false },
      afterValues: { enrolled: true, seatsUsed: inst.enrolledActorIds.length + inst.aggregateEnrolledCount },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `ลงทะเบียนเข้าศึกษาใน ${inst.nameTh} สำเร็จ`
    });

    return { success: true, message: `ลงทะเบียนใน ${inst.nameTh} สำเร็จ`, institution: inst };
  }

  /**
   * Relocates Player or NPC to a connected region with real travel cost & IN_TRANSIT state (Section 31).
   * Preserves Character ID & Birth Culture! Actor is NEVER in two settlements at once!
   */
  public static relocateActorToRegion(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    destinationRegionId: string,
    reason: MigrationRecord2['reason'] = 'CAREER_OPPORTUNITY'
  ): { success: boolean; message: string; migration?: MigrationRecord2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const destReg = soc.regionalProfilesById[destinationRegionId];
    if (!destReg) return { success: false, message: 'ไม่พบภูมิภาคปลายทาง' };

    // Prevent double migration while already IN_TRANSIT (Invariant: never in two places!)
    const activeMig = Object.values(soc.migrationsById).find(
      (m) => m.actorOrCohortId === actorId && m.status === 'IN_TRANSIT'
    );
    if (activeMig) {
      return { success: false, message: 'กำลังอยู่ระหว่างเดินทางย้ายถิ่นฐานอยู่แล้ว' };
    }

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const isPlayer = actorId === playerId;
    const npc = !isPlayer ? state.npcs.find((n) => n.id === actorId && n.alive) : undefined;
    if (!isPlayer && !npc) return { success: false, message: 'ไม่พบตัวละครที่ต้องการย้ายถิ่น' };

    const originRegionId = this.resolveRegionIdForCityName(
      e2,
      isPlayer ? state.world.primaryCityName : npc?.location
    );
    if (originRegionId === destinationRegionId) {
      return { success: false, message: 'อาศัยอยู่ในภูมิภาคนี้อยู่แล้ว' };
    }

    const originLoc = e2.multiScaleWorld.locationsById[originRegionId];
    const travel = originLoc?.travelCostByTarget[destinationRegionId] || { months: 1, money: 60, safety: 75 };
    const actorMoney = isPlayer ? state.character.stats.money : (npc?.stats?.wealth ?? 200);
    if (actorMoney < travel.money) {
      return { success: false, message: `เงินค่าเดินทางไม่เพียงพอ (ต้องการ ${travel.money} หน่วย)` };
    }

    if (isPlayer) {
      state.character.stats.money -= travel.money;
      state.world.primaryCityName = `กำลังเดินทางสู่ ${destReg.regionNameTh}`;
    } else if (npc) {
      npc.stats.wealth = (npc.stats.wealth || 0) - travel.money;
      npc.location = `กำลังเดินทางสู่ ${destReg.regionNameTh}`;
    }

    const migId = nextSocId(soc, 'mig', state.tick);
    const mig: MigrationRecord2 = {
      migrationId: migId,
      actorOrCohortId: actorId,
      isCohortMigration: false,
      migrantCount: 1,
      originRegionId,
      destinationRegionId,
      reason,
      startWorldMonth: state.tick,
      arrivalWorldMonth: state.tick + Math.max(1, travel.months),
      status: 'IN_TRANSIT',
      resourceCostMoney: travel.money,
      historicalRecordIds: []
    };
    soc.migrationsById[migId] = mig;

    appendDiagnostic(
      soc,
      state.tick,
      'MIGRATION',
      `เริ่มย้ายถิ่นจาก ${originRegionId} สู่ ${destinationRegionId} (ถึงเดือนที่ ${mig.arrivalWorldMonth})`,
      [actorId, originRegionId, destinationRegionId]
    );

    return {
      success: true,
      message: `เริ่มเดินทางย้ายถิ่นสู่ ${destReg.regionNameTh} (ใช้เวลา ${Math.max(1, travel.months)} เดือน ค่าใช้จ่าย ${travel.money} หน่วย)`,
      migration: mig
    };
  }

  public static joinCommunity(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    communityId: string
  ): { success: boolean; message: string; community?: CommunityInstance2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const comm = soc.communitiesById[communityId];
    if (!comm) return { success: false, message: 'ไม่พบชุมชนที่ระบุ' };
    if (comm.memberIds.includes(actorId)) {
      return { success: false, message: `เป็นสมาชิกของ ${comm.nameTh} อยู่แล้ว` };
    }
    comm.memberIds.push(actorId);
    comm.socialParticipation = clamp(comm.socialParticipation + 3, 0, 100);
    const st = soc.socialStatusByActorId[actorId];
    if (st) st.networkAccess = clamp(st.networkAccess + 5, 0, 100);
    return { success: true, message: `เข้าร่วม ${comm.nameTh} สำเร็จ`, community: comm };
  }

  public static participateInFestival(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    festivalId: string
  ): { success: boolean; message: string } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const fest = FESTIVAL_DEFINITIONS_24.find((f) => f.festivalId === festivalId);
    if (!fest) return { success: false, message: 'ไม่พบเทศกาลที่ระบุ' };
    if (fest.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'เทศกาลนี้ยังไม่เกิดขึ้นในยุคก่อน First Gate' };
    }
    const monthOfYear = ((state.tick % 12) + 12) % 12 + 1;
    if (fest.monthOfYear !== monthOfYear) {
      return { success: false, message: `เทศกาล "${fest.nameTh}" จัดในเดือนที่ ${fest.monthOfYear} ของปี` };
    }
    const yearIdx = Math.floor(state.tick / 12);
    const claimKey = `fest_claim::${festivalId}::${actorId}::y${yearIdx}`;
    if (soc.festivalHistoryKeys.includes(claimKey)) {
      return { success: false, message: 'คุณได้เข้าร่วมเทศกาลนี้ในปีนี้แล้ว (ป้องกันการรับผลซ้ำ)' };
    }
    soc.festivalHistoryKeys.push(claimKey);

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    if (actorId === playerId) {
      state.character.stats.mood = clamp(state.character.stats.mood + 6, 0, 100);
      const currReg = this.resolveRegionIdForCityName(e2, state.world.primaryCityName);
      this.addScopedReputation(state, e2, {
        subjectId: actorId,
        scope: 'COMMUNITY',
        scopeEntityId: currReg,
        scopeLabelTh: `ชุมชน${soc.regionalProfilesById[currReg]?.regionNameTh || currReg}`,
        dimension: 'communityContribution',
        delta: 4,
        achievementTh: `เข้าร่วม${fest.nameTh}`,
        sourceRecordId: claimKey
      });
    }
    return { success: true, message: `เข้าร่วม "${fest.nameTh}" อย่างอบอุ่นและสร้างความสัมพันธ์ในชุมชน` };
  }

  public static pursueSocialMobilityStep(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    pathwayId: string
  ): { success: boolean; message: string; progress?: number; completed?: boolean } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const def = SOCIAL_MOBILITY_PATHWAYS_36.find((p) => p.pathwayId === pathwayId);
    if (!def) return { success: false, message: 'ไม่พบเส้นทางพัฒนาสถานะที่ระบุ' };
    if (def.requirements.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'เส้นทางนี้เปิดหลังยุค First Gate เท่านั้น' };
    }

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const isPlayer = actorId === playerId;
    const ageMonths = isPlayer ? state.character.ageMonths : (state.npcs.find((n) => n.id === actorId)?.ageMonths ?? 240);
    const intStat = isPlayer ? state.character.stats.int : (state.npcs.find((n) => n.id === actorId)?.stats.int ?? 40);
    const money = isPlayer ? state.character.stats.money : (state.npcs.find((n) => n.id === actorId)?.stats?.wealth ?? 300);
    const awakened = isPlayer ? Boolean(state.character.awakened) : false;

    if (ageMonths < def.requirements.minAgeMonths) {
      return { success: false, message: 'อายุยังไม่ถึงเกณฑ์ของเส้นทางนี้' };
    }
    if (def.requirements.minInt && intStat < def.requirements.minInt) {
      return { success: false, message: `ต้องการสติปัญญาอย่างน้อย ${def.requirements.minInt}` };
    }
    if (def.requirements.minMoney && money < def.requirements.minMoney) {
      return { success: false, message: `ต้องการเงินทุนอย่างน้อย ${def.requirements.minMoney} หน่วย` };
    }
    if (def.requirements.requiresPower && !awakened) {
      return { success: false, message: 'เส้นทางนี้ต้องมีคุณสมบัติพลังพิเศษตามกฎของโลก' };
    }

    const key = `${actorId}::${pathwayId}`;
    let rec = soc.socialMobilityProgressByKey[key];
    if (!rec) {
      rec = {
        key,
        actorId,
        pathwayId,
        progress: 0,
        startedWorldMonth: state.tick,
        status: 'ACTIVE'
      };
      soc.socialMobilityProgressByKey[key] = rec;
    }
    if (rec.status === 'COMPLETED') {
      return { success: false, message: `เส้นทาง "${def.nameTh}" สำเร็จครบถ้วนแล้ว` };
    }

    const stepCost = def.requirements.minMoney ? Math.min(100, Math.round(def.requirements.minMoney * 0.1)) : 0;
    if (isPlayer && stepCost > 0) {
      if (state.character.stats.money < stepCost) {
        return { success: false, message: 'เงินไม่เพียงพอสำหรับขั้นตอนนี้' };
      }
      state.character.stats.money -= stepCost;
    }

    rec.progress = clamp(rec.progress + 34, 0, 100);
    let completed = false;
    if (rec.progress >= 100) {
      rec.status = 'COMPLETED';
      rec.completedWorldMonth = state.tick;
      completed = true;
      const st = soc.socialStatusByActorId[actorId];
      if (st && def.targetDimension !== 'legalStatus' && def.targetDimension !== 'legalTitleAuthorityId') {
        st[def.targetDimension] = clamp((st[def.targetDimension] as number) + def.targetDelta, 0, 100);
      }
      if (def.channel === 'LEGAL_APPOINTMENT' && st) {
        st.legalStatus = 'ผู้ได้รับแต่งตั้งตามกฎหมายจากผลงาน';
        st.legalTitleAuthorityId = `legal_appt_${state.tick}`;
      }
      CausalHistoryEngine.recordConsequence(e2, {
        worldId: state.worldId || state.world.worldId || 'world_main',
        worldMonth: state.tick,
        actorIds: [actorId],
        affectedEntityIds: [actorId],
        sourceActionId: `mob_${pathwayId}_${state.tick}`,
        effectType: 'SOCIAL_MOBILITY_ACHIEVED',
        beforeValues: { pathwayId, completed: false },
        afterValues: { pathwayId, completed: true, dimension: def.targetDimension },
        causalRelationship: 'DIRECT_CAUSE',
        summaryTh: `บรรลุเส้นทาง "${def.nameTh}" ส่งผลต่อสถานะ ${def.targetDimension}`
      });
    }

    return {
      success: true,
      message: completed
        ? `สำเร็จเส้นทาง "${def.nameTh}" เรียบร้อย!`
        : `ความคืบหน้า "${def.nameTh}" เพิ่มเป็น ${rec.progress}%`,
      progress: rec.progress,
      completed
    };
  }

  public static supportSocialInitiative(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    params: {
      initiativeId?: string;
      regionId?: string;
      titleTh?: string;
      objectiveTh?: string;
      contribution?: number;
    }
  ): { success: boolean; message: string; initiative?: SocialInitiativeRecord2 } {
    const soc = this.ensureLivingSocietyState(state, e2);
    const contribution = Math.max(50, Math.floor(params.contribution || 100));
    if (state.character.stats.money < contribution) {
      return { success: false, message: 'ทรัพยากรไม่เพียงพอสำหรับสนับสนุนข้อเสนอทางสังคม' };
    }

    let init = params.initiativeId ? soc.socialInitiativesById[params.initiativeId] : undefined;
    if (!init) {
      const regionId = params.regionId || this.resolveRegionIdForCityName(e2, state.world.primaryCityName);
      const authorityOrgId = Object.keys(e2.multiScaleWorld.organizationsById)[0] || 'org_civic';
      const id = nextSocId(soc, 'socinit', state.tick);
      init = {
        initiativeId: id,
        regionId,
        titleTh: params.titleTh || 'ข้อเสนอขยายโอกาสการศึกษาและสวัสดิการชุมชน',
        objectiveTh: params.objectiveTh || 'ยกระดับการเข้าถึงบริการสาธารณะผ่านการพิจารณาของสภาท้องถิ่น',
        originRecordId: `init_origin_${state.tick}`,
        participantIds: [actorId],
        committedResources: 0,
        requiredResources: 500,
        publicSupportPct: 48,
        authorityOrgId,
        proposedPolicyKey: 'expand_public_access',
        status: 'PROPOSED',
        createdWorldMonth: state.tick
      };
      soc.socialInitiativesById[id] = init;
    }

    // Strict Rule (Section 35): Player NEVER changes law instantly with 1 click without process & authority!
    state.character.stats.money -= contribution;
    init.committedResources += contribution;
    init.publicSupportPct = clamp(init.publicSupportPct + 6, 0, 100);
    if (!init.participantIds.includes(actorId)) init.participantIds.push(actorId);
    init.status = 'NEGOTIATING';

    return {
      success: true,
      message: `ร่วมสนับสนุน "${init.titleTh}" เข้าสู่กระบวนการพิจารณาขององค์กรที่มีอำนาจ`,
      initiative: init
    };
  }

  /**
   * Records Contextual Scoped Reputation (Section 27 — strictly scoped, NEVER globally instant!).
   */
  public static addScopedReputation(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      subjectId: string;
      scope: SocialReputationScope2;
      scopeEntityId: string;
      scopeLabelTh: string;
      dimension: keyof ScopedReputationRecord2['dimensions'];
      delta: number;
      achievementTh?: string;
      incidentTh?: string;
      sourceRecordId: string;
    }
  ): ScopedReputationRecord2 {
    const soc = this.ensureLivingSocietyState(state, e2);
    const key = `${params.subjectId}::${params.scope}::${params.scopeEntityId}`;
    let rec = soc.scopedReputationsByKey[key];
    if (!rec) {
      rec = {
        reputationKey: key,
        subjectId: params.subjectId,
        scope: params.scope,
        scopeEntityId: params.scopeEntityId,
        scopeLabelTh: params.scopeLabelTh,
        dimensions: {
          reliability: 20,
          professionalCompetence: 20,
          communityContribution: 20,
          leadership: 15,
          trustworthiness: 25,
          publicRecognition: 10
        },
        knownAchievementsTh: [],
        knownIncidentsTh: [],
        sourceRecordIds: [],
        lastUpdatedMonth: state.tick
      };
      soc.scopedReputationsByKey[key] = rec;
    }
    rec.dimensions[params.dimension] = clamp(rec.dimensions[params.dimension] + params.delta, 0, 100);
    if (params.achievementTh && !rec.knownAchievementsTh.includes(params.achievementTh)) {
      rec.knownAchievementsTh.unshift(params.achievementTh);
      if (rec.knownAchievementsTh.length > 10) rec.knownAchievementsTh.length = 10;
    }
    if (params.incidentTh && !rec.knownIncidentsTh.includes(params.incidentTh)) {
      rec.knownIncidentsTh.unshift(params.incidentTh);
      if (rec.knownIncidentsTh.length > 10) rec.knownIncidentsTh.length = 10;
    }
    if (!rec.sourceRecordIds.includes(params.sourceRecordId)) {
      rec.sourceRecordIds.unshift(params.sourceRecordId);
      if (rec.sourceRecordIds.length > 15) rec.sourceRecordIds.length = 15;
    }
    rec.lastUpdatedMonth = state.tick;
    return rec;
  }

  /**
   * Handles Multi-Generational Society Transfer (Section 43 — TEST 41):
   * Preserves ALL regions, populations, operational institutions, First Gate state,
   * cultural evolution, and historical records; initializes successor's own origin & cultural profile!
   */
  public static handleGenerationalSocietyTransfer(
    state: GameState,
    e2: Engine2RuntimeState,
    previousCharacterId: string,
    successorCharacterId: string
  ): void {
    const soc = this.ensureLivingSocietyState(state, e2);
    const currentRegId = this.resolveRegionIdForCityName(e2, state.world.primaryCityName);
    const prevIdentity = soc.culturalIdentitiesByActorId[previousCharacterId];

    // Ensure successor has their own profile grounded in family/region evidence (NO resetting society!)
    const { identity } = this.ensureActorSocietyProfile(
      state,
      e2,
      soc,
      successorCharacterId,
      true,
      currentRegId
    );
    if (prevIdentity) {
      identity.familyCultureId = prevIdentity.birthCultureId;
      if (prevIdentity.birthCultureId !== identity.birthCultureId) {
        identity.isMulticulturalHousehold = true;
        identity.multiculturalProvenanceTh = `สืบทอดสายวัฒนธรรมครอบครัวร่วมกับสังคม ${soc.regionalProfilesById[currentRegId]?.regionNameTh || currentRegId}`;
      }
    }
    this.ensureHouseholdOrigin(state, e2, soc, successorCharacterId, currentRegId);

    appendHistory(soc, {
      worldMonth: state.tick,
      regionId: currentRegId,
      category: 'SETTLEMENT_DEVELOPMENT',
      summaryTh: `เข้าสู่รุ่นที่ ${state.generationNumber || 2} โดยสังคม สถาบัน และประวัติศาสตร์โลกยังคงดำเนินต่อเนื่อง`,
      actorIds: [previousCharacterId, successorCharacterId]
    });
  }

  /**
   * Strict Society Invariants Validator (Section 46).
   */
  public static validateSocietyInvariants(
    state: GameState,
    e2: Engine2RuntimeState
  ): { valid: boolean; errors: string[] } {
    const soc = e2.livingSociety;
    if (!soc) return { valid: true, errors: [] };
    const errors: string[] = [];

    // 1. Population Cohorts never negative & strictly satisfy Conservation Law!
    for (const [rid, ledger] of Object.entries(soc.populationLedgerByRegionId)) {
      let actualSum = 0;
      for (const band of AGE_BANDS) {
        const c = soc.populationCohortsById[`coh_${rid}_${band}`];
        if (!c) continue;
        if (c.populationCount < 0) errors.push(`NEGATIVE_POPULATION_COHORT:${c.populationCohortId}`);
        actualSum += c.populationCount;
      }
      const expectedSum =
        ledger.initialCohortPopulation +
        ledger.totalBirths -
        ledger.totalDeaths +
        ledger.totalMigratedIn -
        ledger.totalMigratedOut -
        ledger.totalPromotedToNamed +
        ledger.totalDemotedFromNamed;
      if (actualSum !== expectedSum) {
        errors.push(`POPULATION_CONSERVATION_MISMATCH:${rid}:actual=${actualSum}:expected=${expectedSum}`);
      }
    }

    // 2. Institutions: valid capacity, no Pre-First-Gate Hunter Institutions, no service if not OPERATIONAL
    for (const inst of Object.values(soc.institutionsById)) {
      if (inst.enrolledActorIds.length + inst.aggregateEnrolledCount > inst.capacity) {
        errors.push(`INSTITUTION_CAPACITY_EXCEEDED:${inst.institutionId}`);
      }
      const def = SocietyContentRegistry2.getInstitutionTypeById(inst.institutionTypeId);
      if (def?.requiresPostFirstGate && !state.world.firstGateOpened) {
        errors.push(`PRE_FIRST_GATE_HUNTER_INSTITUTION:${inst.institutionId}`);
      }
    }

    // 3. Scholarships: valid funding source & non-negative budget
    for (const sch of Object.values(soc.scholarshipsById)) {
      if (sch.reservedBudget < 0) errors.push(`NEGATIVE_SCHOLARSHIP_BUDGET:${sch.scholarshipId}`);
      if (!sch.fundingSourceOrgId) errors.push(`SCHOLARSHIP_NO_FUNDING_SOURCE:${sch.scholarshipId}`);
    }

    // 4. Migration: no actor simultaneously IN_TRANSIT in multiple migrations
    const inTransitActors = new Set<string>();
    for (const m of Object.values(soc.migrationsById)) {
      if (m.status === 'IN_TRANSIT' && !m.isCohortMigration) {
        if (inTransitActors.has(m.actorOrCohortId)) {
          errors.push(`CONCURRENT_MIGRATION_CONFLICT:${m.actorOrCohortId}`);
        }
        inTransitActors.add(m.actorOrCohortId);
      }
    }

    // 5. Culture references valid
    const validCultureIds = new Set(SocietyContentRegistry2.getAllCultures().map((c) => c.cultureId));
    for (const idRec of Object.values(soc.culturalIdentitiesByActorId)) {
      if (idRec.birthCultureId !== 'UNKNOWN' && !validCultureIds.has(idRec.birthCultureId)) {
        errors.push(`INVALID_CULTURE_REFERENCE:${idRec.actorId}:${idRec.birthCultureId}`);
      }
    }

    // 6. Pre-age-12 blessing/awakening guard
    if (state.character.ageMonths < 144 && (state.character.awakened || state.character.blessingId)) {
      errors.push('PRE_AGE12_SUPERNATURAL_VIOLATION');
    }

    return { valid: errors.length === 0, errors };
  }
}
