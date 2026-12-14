import { GameState } from '../../types/game';
import {
  Engine2RuntimeState,
  LivingSocietyRuntimeState,
  PopulationCohortRecord2,
  RegionalPublicOpinionRecord2,
  RegionalSocietyProfileRuntime2,
  SocialProfileReadModel2,
  WorldAndSocietyReadModel2
} from '../types';
import {
  FESTIVAL_DEFINITIONS_24,
  LANGUAGE_PROFILES_2,
  SOCIAL_MOBILITY_PATHWAYS_36,
  SocietyContentRegistry2
} from '../packs/SocietyContentPack';
import {
  SOCIAL_STORY_ARCS_24,
  SOCIAL_STORYLET_ARCHETYPES_180
} from '../packs/SocietyNarrativePack';
import { LivingSocietyEngine2 } from './LivingSocietyEngine2';
import { CulturalNamingEngine } from '../../engine/CulturalNamingEngine';
import { compileAndValidateNarrativeContent } from '../packs/InfiniteNarrativeContentPack';

/**
 * Strictly Read-Only World & Society Read Model (Section 41):
 * - ZERO state mutation, ZERO RNG mutation, ZERO hidden NPC info leaks.
 * - Exposes all 9 categories for the "โลกและสังคม" secondary menu.
 */
export function buildWorldAndSocietyReadModel(state: GameState): WorldAndSocietyReadModel2 {
  const e2 = state.engine2 as Engine2RuntimeState | undefined;
  const soc = e2?.livingSociety;
  const worldMonth = state.tick;
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';

  if (!e2 || !soc) {
    return {
      worldMonth,
      currentRegionId: 'loc_unknown',
      currentRegionNameTh: state.world.primaryCityName || 'ยังไม่ทราบข้อมูล',
      currentRegionProfile: null,
      allKnownRegions: [],
      lifestyleSummaryTh: 'ยังไม่ทราบข้อมูลรูปแบบการใช้ชีวิต',
      communities: [],
      educationInstitutions: [],
      otherInstitutions: [],
      activeProjects: [],
      openScholarships: [],
      upcomingFestivals: [],
      accessibleMobilityPathways: [],
      knownCultures: [],
      publicOpinions: [],
      localHistory: []
    };
  }

  const currentRegionId = LivingSocietyEngine2.resolveRegionIdForCityName(e2, state.world.primaryCityName);
  const currentProfile = soc.regionalProfilesById[currentRegionId] || Object.values(soc.regionalProfilesById)[0] || null;
  const resolvedRegId = currentProfile?.regionId || currentRegionId;
  const currentLoc = e2.multiScaleWorld.locationsById[resolvedRegId];

  const allKnownRegions = Object.values(soc.regionalProfilesById).map((rp) => {
    const cohortPop = Object.values(soc.populationCohortsById)
      .filter((c) => c.regionId === rp.regionId)
      .reduce((sum, c) => sum + c.populationCount, 0);
    const namedHere = state.npcs.filter((n) => n.alive && n.location === rp.regionNameTh).length;
    const travel = currentLoc?.travelCostByTarget[rp.regionId];
    return {
      regionId: rp.regionId,
      regionNameTh: rp.regionNameTh,
      lifestyleType: rp.lifestyleType,
      developmentTier: rp.developmentTier,
      educationAccess: rp.educationAccess,
      healthcareAccess: rp.healthcareAccess,
      infrastructureAccess: rp.infrastructureAccess,
      populationTotal: cohortPop + namedHere,
      travelCostMoney: travel?.money ?? (rp.regionId === resolvedRegId ? 0 : 60),
      travelMonths: travel?.months ?? (rp.regionId === resolvedRegId ? 0 : 1),
      isCurrent: rp.regionId === resolvedRegId
    };
  });

  const communities = Object.values(soc.communitiesById).filter((c) => c.locationId === resolvedRegId);
  const regionInstitutions = Object.values(soc.institutionsById).filter(
    (i) => i.locationId === resolvedRegId && i.lifecycleStatus === 'OPERATIONAL'
  );
  const educationInstitutions = regionInstitutions.filter((i) => {
    const def = SocietyContentRegistry2.getInstitutionTypeById(i.institutionTypeId);
    return def?.category === 'EDUCATION' || def?.category === 'MAGIC_ACADEMY';
  });
  const otherInstitutions = regionInstitutions.filter((i) => !educationInstitutions.includes(i));
  const activeProjects = Object.values(soc.communityProjectsById).filter(
    (p) => p.locationId === resolvedRegId && p.status !== 'CLOSED'
  );
  const openScholarships = Object.values(soc.scholarshipsById).filter(
    (s) => s.status === 'OPEN' && s.availablePlaces > 0
  );

  const monthOfYear = ((worldMonth % 12) + 12) % 12 + 1;
  const yearIdx = Math.floor(worldMonth / 12);
  const upcomingFestivals = FESTIVAL_DEFINITIONS_24.filter(
    (f) =>
      (f.worldScope === 'common' || f.worldScope === state.character.world) &&
      (!f.requiresPostFirstGate || state.world.firstGateOpened)
  )
    .slice(0, 8)
    .map((f) => {
      const claimKey = `fest_claim::${f.festivalId}::${playerId}::y${yearIdx}`;
      return {
        festivalId: f.festivalId,
        nameTh: f.nameTh,
        monthOfYear: f.monthOfYear,
        socialPurposeTh: f.socialPurposeTh,
        canParticipateThisMonth: f.monthOfYear === monthOfYear && state.character.ageMonths >= f.minAgeMonths,
        alreadyParticipatedThisYear: soc.festivalHistoryKeys.includes(claimKey)
      };
    });

  const accessibleMobilityPathways = SOCIAL_MOBILITY_PATHWAYS_36.filter(
    (p) =>
      (p.worldScope === 'common' || p.worldScope === state.character.world) &&
      (!p.requirements.requiresPostFirstGate || state.world.firstGateOpened)
  )
    .slice(0, 10)
    .map((p) => {
      const prog = soc.socialMobilityProgressByKey[`${playerId}::${p.pathwayId}`]?.progress || 0;
      let eligibleNow = true;
      let reasonTh = 'พร้อมดำเนินการ';
      if (state.character.ageMonths < p.requirements.minAgeMonths) {
        eligibleNow = false;
        reasonTh = `ต้องอายุอย่างน้อย ${Math.floor(p.requirements.minAgeMonths / 12)} ปี`;
      } else if (p.requirements.minInt && state.character.stats.int < p.requirements.minInt) {
        eligibleNow = false;
        reasonTh = `ต้องมีสติปัญญาอย่างน้อย ${p.requirements.minInt}`;
      } else if (p.requirements.minMoney && state.character.stats.money < p.requirements.minMoney) {
        eligibleNow = false;
        reasonTh = `ต้องมีทุนอย่างน้อย ${p.requirements.minMoney} หน่วย`;
      } else if (p.requirements.requiresPower && !state.character.awakened) {
        eligibleNow = false;
        reasonTh = 'ต้องมีคุณสมบัติพลังพิเศษตามกฎโลก';
      }
      return {
        pathwayId: p.pathwayId,
        nameTh: p.nameTh,
        channel: p.channel,
        descriptionTh: p.descriptionTh,
        progress: prog,
        eligibleNow,
        reasonTh
      };
    });

  const pIdentity = soc.culturalIdentitiesByActorId[playerId];
  const knownCultureIds = new Set<string>([
    ...(currentProfile?.dominantCultureIds || []),
    ...(currentProfile?.minorityCultureIds || []),
    ...(pIdentity?.culturalAffiliations.map((a) => a.cultureId) || [])
  ]);
  const knownCultures = Array.from(knownCultureIds)
    .map((cid) => {
      const def = SocietyContentRegistry2.getCultureById(cid);
      if (!def) return null;
      const aff = pIdentity?.culturalAffiliations.find((a) => a.cultureId === cid);
      return {
        cultureId: def.cultureId,
        nameTh: def.nameTh,
        historicalOriginsTh: def.historicalOriginsTh,
        familiarity: aff?.familiarity ?? 25,
        familyCustomsTh: def.familyCustomsTh
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const publicOpinions = soc.publicOpinionsByRegionId[resolvedRegId] || [];
  const localHistory = [
    ...soc.historicalCulturalRecords.filter((h) => h.regionId === resolvedRegId),
    ...soc.archivedSocialHistory.filter((h) => h.regionId === resolvedRegId)
  ].slice(0, 20);

  return {
    worldMonth,
    currentRegionId: resolvedRegId,
    currentRegionNameTh: currentProfile?.regionNameTh || state.world.primaryCityName,
    currentRegionProfile: currentProfile,
    allKnownRegions,
    lifestyleSummaryTh: currentProfile
      ? `${LivingSocietyEngine2.describeLifestyleTh(currentProfile.lifestyleType)} — ค่าครองชีพ ${currentProfile.costOfLivingIndex}x`
      : 'ยังไม่ทราบข้อมูล',
    communities,
    educationInstitutions,
    otherInstitutions,
    activeProjects,
    openScholarships,
    upcomingFestivals,
    accessibleMobilityPathways,
    knownCultures,
    publicOpinions,
    localHistory,
    hunterTransitionStageTh: soc.hunterTransitionState
      ? LivingSocietyEngine2.describeHunterStageTh(soc.hunterTransitionState.stage)
      : undefined
  };
}

/**
 * Strictly Read-Only Character Social Profile View (Section 42):
 * - Exposes background, culture, education, languages, communities, legal status, scoped reputation, org roles, migration history.
 * - NEVER exposes a single "social value score", private NPC beliefs, or hidden goals!
 */
export function buildSocialProfileReadModel(state: GameState): SocialProfileReadModel2 {
  const e2 = state.engine2 as Engine2RuntimeState | undefined;
  const soc = e2?.livingSociety;
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const origin = soc?.householdOriginByCharacterId[playerId];
  const identity = soc?.culturalIdentitiesByActorId[playerId];
  const status = soc?.socialStatusByActorId[playerId];

  const birthCul = identity ? SocietyContentRegistry2.getCultureById(identity.birthCultureId) : undefined;
  const localCul = identity ? SocietyContentRegistry2.getCultureById(identity.localCultureId) : undefined;

  const languages = (identity?.knownLanguageIds || []).map((lid) => {
    const def = LANGUAGE_PROFILES_2.find((l) => l.languageId === lid);
    return def ? def.nameTh : lid;
  });

  const communities = soc
    ? Object.values(soc.communitiesById)
        .filter((c) => c.memberIds.includes(playerId))
        .map((c) => c.nameTh)
    : [];

  const knownReps = soc
    ? Object.values(soc.scopedReputationsByKey)
        .filter((r) => r.subjectId === playerId)
        .map((r) => ({
          scopeLabelTh: r.scopeLabelTh,
          highlightTh:
            r.knownAchievementsTh[0] ||
            `ความน่าเชื่อถือในระดับท้องถิ่น (${r.dimensions.trustworthiness >= 50 ? 'เป็นที่ไว้วางใจ' : 'กำลังสร้างชื่อเสียง'})`
        }))
    : [];

  const orgRoles = e2
    ? Object.values(e2.multiScaleWorld.organizationsById)
        .filter((o) => o.leaderId === playerId || o.officerIds.includes(playerId) || o.memberIds.includes(playerId))
        .map((o) => `${o.nameTh} (${o.leaderId === playerId ? 'ผู้นำองค์กร' : o.officerIds.includes(playerId) ? 'กรรมการ' : 'สมาชิก'})`)
    : [];

  const migrations = soc
    ? Object.values(soc.migrationsById)
        .filter((m) => m.actorOrCohortId === playerId)
        .map((m) => {
          const fromName = soc.regionalProfilesById[m.originRegionId]?.regionNameTh || m.originRegionId;
          const toName = soc.regionalProfilesById[m.destinationRegionId]?.regionNameTh || m.destinationRegionId;
          return `${fromName} → ${toName} (${m.status === 'COMPLETED' ? 'ย้ายสำเร็จ' : 'ระหว่างเดินทาง'})`;
        })
    : [];

  const livingFamily = state.npcs.filter(
    (n) => n.alive && (n.role === 'parent' || n.role === 'sibling' || n.role === 'spouse' || n.role === 'child')
  );

  return {
    characterId: playerId,
    homeRegionNameTh: origin?.homeRegionNameTh || state.world.primaryCityName,
    currentRegionNameTh: state.world.primaryCityName,
    familySummaryTh:
      livingFamily.length > 0
        ? `สมาชิกครอบครัวที่ยังมีชีวิต ${livingFamily.length} คน (${origin?.familyEducationHistoryTh || 'ครอบครัวท้องถิ่น'})`
        : origin?.familyEducationHistoryTh || 'ใช้ชีวิตอย่างอิสระ',
    culturalBackgroundTh: birthCul
      ? `${birthCul.nameTh}${localCul && localCul.cultureId !== birthCul.cultureId ? ` • อาศัยใน${localCul.nameTh}` : ''}${identity?.isMulticulturalHousehold ? ' (ครอบครัวพหุวัฒนธรรม)' : ''}`
      : 'ยังไม่ระบุภูมิหลังทางวัฒนธรรม',
    educationSummaryTh:
      state.educationHistory && state.educationHistory.length > 0
        ? `ประวัติการศึกษา: ${state.educationHistory[state.educationHistory.length - 1].institutionName || state.educationHistory[state.educationHistory.length - 1].educationType} (${state.educationHistory.length} หลักสูตร)`
        : `ระดับความรู้พื้นฐาน (สถานะการศึกษา ${status?.educationalStatus || 0}/100)`,
    careerSummaryTh: state.character.careerName || 'ยังไม่ได้สังกัดอาชีพประจำ',
    languagesAndKnowledgeTh: languages.length > 0 ? languages : ['ภาษากลางท้องถิ่น'],
    communityMembershipsTh: communities,
    legalStatusTh: status?.legalStatus || (state.character.world === 'isekai' ? 'สามัญชนอิสระ' : 'พลเมือง'),
    knownReputationsTh: knownReps,
    organizationRolesTh: orgRoles,
    migrationHistoryTh: migrations
  };
}

/**
 * Section 47: All 11 Society Debugger & Authoring Tools (Development Mode — Strictly Read-Only / Snapshot-Isolated!)
 */
export class SocietyDebuggerTools2 {
  /** 1. Regional Society Inspector */
  public static inspectRegionalSociety(state: GameState): RegionalSocietyProfileRuntime2[] {
    const soc = state.engine2?.livingSociety;
    return soc ? Object.values(soc.regionalProfilesById) : [];
  }

  /** 2. Population Cohort Inspector (with Conservation verification) */
  public static inspectPopulationCohorts(state: GameState): {
    cohorts: PopulationCohortRecord2[];
    totalCohortPopulation: number;
    livingNamedCharacters: number;
    conservationErrors: string[];
  } {
    const e2 = state.engine2;
    const soc = e2?.livingSociety;
    if (!e2 || !soc) {
      return { cohorts: [], totalCohortPopulation: 0, livingNamedCharacters: 0, conservationErrors: [] };
    }
    const cohorts = Object.values(soc.populationCohortsById);
    const totalCohortPopulation = cohorts.reduce((s, c) => s + c.populationCount, 0);
    const livingNamedCharacters = state.npcs.filter((n) => n.alive).length + (state.character.alive ? 1 : 0);
    const inv = LivingSocietyEngine2.validateSocietyInvariants(state, e2);
    return {
      cohorts,
      totalCohortPopulation,
      livingNamedCharacters,
      conservationErrors: inv.errors.filter((e) => e.startsWith('POPULATION_') || e.startsWith('NEGATIVE_POPULATION'))
    };
  }

  /** 3. Culture Registry Browser */
  public static browseCultureRegistry() {
    return {
      cultures: SocietyContentRegistry2.getAllCultures(),
      practicesCount: SocietyContentRegistry2.getAllPractices().length,
      festivalsCount: SocietyContentRegistry2.getAllFestivals().length,
      validation: SocietyContentRegistry2.validateSocietyContent()
    };
  }

  /** 4. Naming Profile Validator (checks all living NPCs against CulturalNamingEngine!) */
  public static validateNamingProfiles(state: GameState): {
    checkedCount: number;
    cjkViolations: number;
    catalogValid: boolean;
    mismatches: string[];
  } {
    const audit = CulturalNamingEngine.auditCatalogIntegrity();
    const mismatches: string[] = [];
    let cjkViolations = 0;
    for (const npc of state.npcs) {
      if (CulturalNamingEngine.containsCjkCharacters(npc.name)) {
        cjkViolations += 1;
        mismatches.push(`CJK_NAME:${npc.id}:${npc.name}`);
      }
      if (!npc.id || !npc.name) mismatches.push(`MISSING_IDENTITY:${npc.id}`);
    }
    return {
      checkedCount: state.npcs.length,
      cjkViolations,
      catalogValid: audit.valid,
      mismatches
    };
  }

  /** 5. Community Inspector */
  public static inspectCommunities(state: GameState) {
    const soc = state.engine2?.livingSociety;
    return soc ? Object.values(soc.communitiesById) : [];
  }

  /** 6. Institution Capacity Viewer */
  public static viewInstitutionCapacities(state: GameState) {
    const soc = state.engine2?.livingSociety;
    if (!soc) return [];
    return Object.values(soc.institutionsById).map((i) => ({
      institutionId: i.institutionId,
      nameTh: i.nameTh,
      status: i.lifecycleStatus,
      usedSeats: i.enrolledActorIds.length + i.aggregateEnrolledCount,
      capacity: i.capacity,
      staffCount: i.staffIds.length,
      funding: i.funding
    }));
  }

  /** 7. Education Access Inspector */
  public static inspectEducationAccess(state: GameState) {
    const soc = state.engine2?.livingSociety;
    if (!soc) return [];
    return Object.values(soc.regionalProfilesById).map((r) => ({
      regionId: r.regionId,
      regionNameTh: r.regionNameTh,
      educationAccess: r.educationAccess,
      operationalSchools: Object.values(soc.institutionsById).filter(
        (i) => i.locationId === r.regionId && i.lifecycleStatus === 'OPERATIONAL'
      ).length,
      openScholarships: Object.values(soc.scholarshipsById).filter(
        (s) => s.locationId === r.regionId && s.status === 'OPEN'
      ).length
    }));
  }

  /** 8. Migration Trace */
  public static traceMigrations(state: GameState) {
    const soc = state.engine2?.livingSociety;
    return soc ? Object.values(soc.migrationsById) : [];
  }

  /** 9. Social Mobility Trace (reads real causal & mobility records — never fabricates!) */
  public static traceSocialMobility(state: GameState, actorId?: string) {
    const soc = state.engine2?.livingSociety;
    const targetId = actorId || state.character.characterId || state.activeCharacterId || 'player_gen_1';
    if (!soc) return { status: null, pathways: [], causalRecords: [] };
    return {
      status: soc.socialStatusByActorId[targetId] || null,
      pathways: Object.values(soc.socialMobilityProgressByKey).filter((p) => p.actorId === targetId),
      causalRecords: (state.engine2?.causalHistory || []).filter(
        (r) => r.actorIds.includes(targetId) && (r.effectType.includes('SCHOLARSHIP') || r.effectType.includes('MOBILITY') || r.effectType.includes('MIGRATION') || r.effectType.includes('INSTITUTION'))
      )
    };
  }

  /** 10. Public Opinion Viewer */
  public static viewPublicOpinions(state: GameState): Record<string, RegionalPublicOpinionRecord2[]> {
    const soc = state.engine2?.livingSociety;
    return soc ? soc.publicOpinionsByRegionId : {};
  }

  /** 11. Social Storylet Validator (runs on read-only registry + 14-Rule Compiler) */
  public static validateSocialStorylets() {
    const compiler = compileAndValidateNarrativeContent();
    return {
      socialStoryletCount: SOCIAL_STORYLET_ARCHETYPES_180.length,
      socialArcCount: SOCIAL_STORY_ARCS_24.length,
      compilerValid: compiler.valid,
      compilerErrors: compiler.errors.length
    };
  }
}

export function getLivingSocietyStateReadOnly(state: GameState): LivingSocietyRuntimeState | null {
  return state.engine2?.livingSociety || null;
}
