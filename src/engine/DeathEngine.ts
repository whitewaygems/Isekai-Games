import { GameState, LifeSummaryRecord } from '../types/game';
import { SeededRNG } from '../utils/rng';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { Phase7ContentEngine } from './Phase7ContentEngine';
import { Phase9ReleaseEngine } from './Phase9ReleaseEngine';

const LEGACY_ARCHIVE_STORAGE_KEY = 'oltw_legacy_archive_v1';

export class DeathEngine {
  public static checkMortality(state: GameState, rng: SeededRNG): boolean {
    const { character } = state;
    if (!character.alive) {
      state.status = 'DEAD';
      state.pendingEvent = null;
      return true;
    }

    const ageYears = Math.floor(character.ageMonths / 12);

    // 1. HP depleted to 0 (illness, injury, combat, burnout)
    if (character.stats.hp <= 0) {
      character.alive = false;
      character.deathTick = state.tick;
      if (!character.deathCause) {
        character.deathCause =
          character.stats.stress >= 85
            ? 'หัวใจล้มเหลวเฉียบพลันจากความเครียดและการตรากตรำเกินขีดจำกัด'
            : 'เสียชีวิตจากอาการบาดเจ็บและสุขภาพทรุดโทรมถึงขีดสุด';
      }
      state.status = 'DEAD';
      state.pendingEvent = null;
      return true;
    }

    // 2. Natural Lifespan reached
    if (character.ageMonths >= character.maxLifespanMonths) {
      character.alive = false;
      character.deathTick = state.tick;
      character.deathCause = `สิ้นอายุขัยตามธรรมชาติอย่างสงบด้วยวัย ${ageYears} ปี`;
      state.status = 'DEAD';
      state.pendingEvent = null;
      return true;
    }

    // 3. Severe frailty in advanced old age
    if (ageYears >= 72 && character.stats.hp < 22 && rng.chance(0.08)) {
      character.alive = false;
      character.deathTick = state.tick;
      character.deathCause = `จากไปอย่างสงบด้วยโรคชราในวัย ${ageYears} ปี`;
      state.status = 'DEAD';
      state.pendingEvent = null;
      return true;
    }

    return false;
  }

  public static buildLifeSummary(state: GameState): LifeSummaryRecord {
    Phase6LifeEngine.ensurePhase6State(state);
    Phase7ContentEngine.ensurePhase7State(state);
    Phase7ContentEngine.recordCompletedLifeToLegacyArchive(state);
    const inheritanceResult = Phase6LifeEngine.executeInheritanceOnDeath(state);

    const { character, world, npcs, butterflyLedger, storyFlags } = state;
    const finalAgeYears = Math.floor(character.ageMonths / 12);
    const finalAgeMonths = character.ageMonths % 12;

    const notableRelationships = [...npcs]
      .sort((a, b) => Math.abs(b.affection) - Math.abs(a.affection))
      .slice(0, 6)
      .map((n) => ({
        name: n.name,
        role: n.role,
        affection: n.affection,
        alive: n.alive
      }));

    const achievements = [...character.achievements];
    if (state.highestRankAchieved !== 'NONE') {
      achievements.unshift(`ก้าวขึ้นสู่ระดับสูงสุด Rank ${state.highestRankAchieved}`);
    }
    const pf = state.personalFinances!;
    if (pf.netWorth >= 2000) {
      achievements.push(
        `สั่งสมความมั่งคั่งสุทธิ (Net Worth) ${pf.netWorth.toLocaleString()} ${pf.currencyName}`
      );
    }
    if (character.stats.fame >= 70) {
      achievements.push('มีชื่อเสียงเกียรติยศเป็นที่รู้จักทั่วทั้งแผ่นดิน');
    }
    const spouse = npcs.find((n) => n.role === 'spouse');
    const children = npcs.filter((n) => n.role === 'child');
    if (spouse || storyFlags['is_married']) {
      achievements.push(
        `สร้างครอบครัวร่วมกับ ${spouse?.name || 'คู่ชีวิต'}${
          children.length > 0 ? ` และมีบุตรหลาน ${children.length} คน` : ''
        }`
      );
    }

    const worldImpacts: string[] = [];
    for (const bf of butterflyLedger) {
      for (const trig of bf.triggeredConsequences) {
        worldImpacts.push(`อายุ ${trig.ageYears} ปี: ${trig.outcomeText}`);
      }
    }
    if (storyFlags['hero_who_sealed_abyss']) {
      worldImpacts.unshift('กอบกู้ทวีปเอลโดราด้วยการปิดผนึกประตูหุบเหวมาร');
    }
    if (storyFlags['savior_of_metropolis']) {
      worldImpacts.unshift('หยุดยั้งแผนเปิดเกตถล่มมหานครขององค์กรอีคลิปส์');
    }
    if (storyFlags['ether_energy_magnate']) {
      worldImpacts.unshift('ปฏิวัติโครงข่ายพลังงานสะอาดจากหินเวทระดับประเทศ');
    }
    if (worldImpacts.length === 0) {
      worldImpacts.push(
        `ใช้ชีวิตในฐานะพลเมืองแห่ง ${world.primaryCityName} (เสถียรภาพโลก ${world.stability}%, เศรษฐกิจ ${world.economy}%)`
      );
    }

    // Phase 5 Section 20: Main Story Participation & At-Death World Situation Summary
    const ws = state.worldStory;
    const mainArcTitle =
      ws?.mainArcTitle ||
      (character.world === 'isekai' ? 'สงครามแห่งมงกุฎผลึก' : 'ยุคแห่งรอยแยก');
    const actAtDeath = ws?.currentAct || 1;
    const storyCompleted = ws?.status === 'COMPLETED' || ws?.status === 'RESOLVED_EARLY';

    const statusAtDeath = storyCompleted
      ? `มหาศึกสิ้นสุดลงแล้วในยุคของคุณ: ${ws?.endingTitle || 'เข้าสู่ศักราชใหม่'}`
      : `เสียชีวิตระหว่าง ${ws?.actTitle || `ACT ${actAtDeath}`} (มหาศึกของโลกยังดำเนินต่อไปหลังวาระสุดท้ายของคุณ)`;

    const playerCauses = (ws?.causalGraph || []).filter((c) => c.causeActorId === 'player');
    let playerParticipationText = '';
    if ((ws?.playerParticipationCount || 0) >= 3) {
      playerParticipationText = `คุณเป็นผู้มีบทบาทสำคัญใน "${mainArcTitle}" โดยเข้าร่วมตัดสินใจเหตุการณ์ระดับโลก ${ws?.playerParticipationCount} ครั้ง และทิ้งผลกระทบเชิงสาเหตุไว้ ${playerCauses.length} เหตุการณ์`;
    } else if ((ws?.playerParticipationCount || 0) > 0 || playerCauses.length > 0) {
      playerParticipationText = `แม้คุณไม่ได้เป็นผู้นำสูงสุดในมหาศึก แต่การตัดสินใจและสายอาชีพ "${character.careerName}" ของคุณมีส่วนหนุนหลังเหตุการณ์ใน "${mainArcTitle}" (${playerCauses.length} ผลกระทบ)`;
    } else {
      playerParticipationText = `แม้คุณไม่เคยเข้าร่วมสมรภูมิเนื้อเรื่องหลักโดยตรง แต่ชีวิตและการทำงานในฐานะ "${character.careerName}" ของคุณคือหนึ่งในพยานแห่งยุคสมัย "${mainArcTitle}"`;
    }

    const activeCrisis = (world.activeCrises || []).find((c) => !c.resolved);
    const worldSituationAtDeath = storyCompleted
      ? `${ws?.endingSummary || 'โลกก้าวเข้าสู่ศักราชใหม่'} (เสถียรภาพ ${world.stability}%, เศรษฐกิจ ${world.economy}%, ภัยคุกคาม ${world.threatLevel}%)`
      : activeCrisis
      ? `ณ เวลาที่คุณจากไป โลกกำลังเผชิญ "${activeCrisis.title}" [สถานะ: ${activeCrisis.state || 'ESCALATING'} · ความคืบหน้าการรับมือ ${activeCrisis.responseProgress || 0}%] (เสถียรภาพ ${world.stability}%, เศรษฐกิจ ${world.economy}%, ภัยคุกคาม ${world.threatLevel}%)`
      : `ณ เวลาที่คุณจากไป ${world.kingdomOrNationName} อยู่ใน ${ws?.actTitle || `ACT ${actAtDeath}`} (เสถียรภาพ ${world.stability}%, เศรษฐกิจ ${world.economy}%, ภัยคุกคาม ${world.threatLevel}%)`;

    // Phase 6 Section 30: Authentic Data-Driven Life Biography (Zero AI API, Zero Fabricated Achievements)
    const eduRecords = state.educationHistory || [];
    const educationSummary =
      eduRecords.length > 0
        ? `สำเร็จการศึกษา ${eduRecords.length} หลักสูตร (${eduRecords
            .map((e) => `${e.institutionName}${e.honors ? ' [เกียรตินิยม]' : ''}`)
            .join(', ')})`
        : 'เรียนรู้จากประสบการณ์ชีวิตและการทำงานจริง';

    const cp = state.careerProgress!;
    const careerLevelSummary = `${character.careerName} — ตำแหน่ง: ${cp.currentLevelTitle} (ประสบการณ์สะสม ${cp.careerExperience} · ผลงาน ${cp.performanceScore}%)`;

    const businessesOwned = (state.businessRegistry || [])
      .filter((b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD')
      .map((b) => `${b.name} (Lv.${b.businessLevel})`);

    const completedLifeGoals = (state.lifeGoals || [])
      .filter((g) => g.currentTier >= 1)
      .map((g) => `${g.title} [Tier ${g.currentTier}/3]`);

    const birthClause = `คุณถือกำเนิดในฐานะ${character.familyBackground}`;
    const careerClause =
      businessesOwned.length > 0
        ? `ด้วยความวิริยะอุตสาหะตลอดชีวิต คุณได้ประกอบอาชีพ "${character.careerName}" และก่อตั้งกิจการของตนเอง (${businessesOwned.join(
            ', '
          )})`
        : `คุณได้ก้าวเดินบนเส้นทางสายอาชีพ "${character.careerName}" (${cp.currentLevelTitle})`;
    const familyClause =
      spouse && children.length > 0
        ? `สร้างครอบครัวร่วมกับ ${spouse.name} พร้อมดูแลบุตรหลาน ${children.length} คน (${children
            .map((c) => c.name)
            .join(', ')}) ให้เติบโตในเส้นทางของตนเอง`
        : spouse
        ? `ใช้ชีวิตคู่เคียงข้าง ${spouse.name} อย่างอบอุ่น`
        : `มุ่งมั่นใช้ชีวิตตามอุดมการณ์และสายสัมพันธ์มิตรสหายใน ${world.primaryCityName}`;
    const legacyClause =
      inheritanceResult?.summaryText ||
      `ทิ้งร่องรอยแห่งชีวิตไว้ใน ${world.kingdomOrNationName}`;

    const narrativeBiography = `${birthClause} ${careerClause} และ${familyClause} ก่อนสิ้นสุดการเดินทางด้วยวัย ${finalAgeYears} ปี (${legacyClause})`;

    const epitaph =
      (ws?.playerParticipationCount || 0) >= 3 && character.stats.fame >= 65
        ? `ผู้จารึกนามไว้ในมหากาพย์ "${mainArcTitle}" แห่ง ${world.kingdomOrNationName}`
        : businessesOwned.length > 0 && pf.netWorth >= 2500
        ? `ผู้สร้างอาณาจักรธุรกิจและส่งต่อมรดกอันรุ่งเรืองให้คนรุ่นหลัง`
        : character.stats.fame >= 75
        ? `ตำนานแห่ง ${world.kingdomOrNationName} ผู้ทิ้งร่องรอยอันยิ่งใหญ่ไว้ในหน้าประวัติศาสตร์`
        : pf.netWorth >= 1500
        ? `ผู้สร้างความมั่งคั่งและเกียรติยศด้วยสองมือของตนเองในฐานะ ${character.careerName}`
        : `หนึ่งชีวิตที่ก้าวเดินผ่านสายลมแห่งโชคชะตาอย่างเต็มภาคภูมิ`;

    const evaluatedAchievements = Phase9ReleaseEngine.evaluateAchievements(state);
    const unlockedAchievements = evaluatedAchievements.filter((a) => a.unlocked);
    const lifeTitle = Phase9ReleaseEngine.deriveLifeTitle(state, evaluatedAchievements);
    const lifeTimelineStages = Phase9ReleaseEngine.buildSixStageLifeTimeline(state);

    for (const ach of unlockedAchievements) {
      const badgeText = `[${ach.categoryLabelThai}] ${ach.title}`;
      if (!achievements.includes(badgeText)) {
        achievements.push(badgeText);
      }
    }

    return {
      id: `legacy_${state.seed}_${state.tick}`,
      seed: state.seed,
      completedAt: new Date().toISOString(),
      name: character.name,
      world: character.world,
      race: character.race,
      rarity: character.rarity,
      finalAgeYears,
      finalAgeMonths,
      familyBackground: character.familyBackground,
      socialClass: state.socialClass?.labelThai || character.socialClass,
      blessingOrPowerName: character.blessingOrPowerName,
      finalCareerName: character.careerName,
      careerHistory: character.careerHistory,
      highestRank: state.highestRankAchieved,
      notableRelationships,
      achievements: achievements.length > 0 ? achievements : ['ใช้ชีวิตอย่างเรียบง่ายตามวิถีของตน'],
      failures:
        character.failures.length > 0
          ? character.failures
          : ['ไม่เคยยอมแพ้ต่ออุปสรรคร้ายแรงในชีวิต'],
      turningPoints:
        character.turningPoints.length > 0
          ? character.turningPoints
          : [`เติบโตใน ${world.primaryCityName}`],
      worldImpacts,
      deathCause: character.deathCause || 'สิ้นสุดการเดินทางของชีวิต',
      finalStats: { ...character.stats },
      epitaph,
      mainStorySummary: {
        mainArcTitle,
        actAtDeath,
        statusAtDeath,
        playerParticipationText,
        worldSituationAtDeath,
        endingReachedTitle: storyCompleted ? ws?.endingTitle : undefined
      },
      phase6Summary: {
        educationSummary,
        careerLevelSummary,
        netWorthAtDeath: pf.netWorth,
        currencyName: pf.currencyName,
        lifestyleAtDeath: pf.lifestyle,
        socialClassAtDeath: state.socialClass?.labelThai || character.socialClass,
        spouseName: spouse?.name,
        childrenCount: children.length,
        childrenNames: children.map((c) => `${c.name} (${c.careerName})`),
        businessesOwned,
        completedLifeGoals,
        inheritanceSummary: legacyClause,
        narrativeBiography
      },
      lifeTitle,
      lifeTimelineStages,
      unlockedAchievements
    };
  }

  public static saveToLegacyArchive(record: LifeSummaryRecord, state?: GameState): void {
    if (state) {
      Phase7ContentEngine.recordCompletedLifeToLegacyArchive(state);
    }
    try {
      const existing = this.getLegacyArchive();
      if (existing.some((r) => r.id === record.id)) return;
      existing.unshift(record);
      localStorage.setItem(LEGACY_ARCHIVE_STORAGE_KEY, JSON.stringify(existing.slice(0, 50)));
    } catch {
      // Ignore storage quota issues in headless environments
    }
  }

  public static getLegacyArchive(): LifeSummaryRecord[] {
    try {
      const raw = localStorage.getItem(LEGACY_ARCHIVE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
