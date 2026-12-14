import { GameState, MonthlyFocusDefinition, MonthlyFocusType, NPCEntity } from '../../types/game';
import { formatLifeAge } from '../../engine/TimeEngine';

import { AdaptiveLifeEngine } from '../../engine/AdaptiveLifeEngine';

export interface TemplateContext {
  name: string;
  playerName: string;
  characterName: string;
  playerAge: string;
  age: string;
  ageYears: string;
  npcName: string;
  friendName: string;
  mentorName: string;
  rivalName: string;
  parentName: string;
  siblingName: string;
  spouseName: string;
  childName: string;
  teacherName: string;
  merchantName: string;
  employerName: string;
  colleagueName: string;
  healerName: string;
  leaderName: string;
  locationName: string;
  cityName: string;
  kingdomName: string;
  factionName: string;
  hunterRank: string;
  careerName: string;
  blessingName: string;
  race: string;
  raceName: string;
  itemName: string;
  worldEventName: string;
  childRoleThai: string;
  youthRoleThai: string;
  adultRoleThai: string;
  parentRoleThai: string;
  spouseRoleThai: string;
}

export function buildTemplateContext(state: GameState, targetNpc?: NPCEntity): TemplateContext {
  const aliveNpcs = state.npcs.filter((n) => n.alive);
  const chosenNpc = targetNpc || aliveNpcs[0] || state.npcs[0];
  const friendNpc = aliveNpcs.find((n) => n.role === 'friend' || n.role === 'guildmate') || chosenNpc;
  const mentorNpc = aliveNpcs.find((n) => n.role === 'mentor') || chosenNpc;
  const rivalNpc = aliveNpcs.find((n) => n.role === 'rival') || chosenNpc;
  const parentNpc = aliveNpcs.find((n) => n.role === 'parent') || chosenNpc;
  const siblingNpc = aliveNpcs.find((n) => n.role === 'sibling') || chosenNpc;
  const spouseNpc = aliveNpcs.find((n) => n.role === 'spouse' || n.role === 'lover') || chosenNpc;
  const childNpc = aliveNpcs.find((n) => n.role === 'child') || chosenNpc;
  const teacherNpc =
    aliveNpcs.find((n) => n.functionalArchetype === 'TEACHER' || n.functionalArchetype === 'MENTOR') ||
    mentorNpc;
  const merchantNpc =
    aliveNpcs.find((n) => n.functionalArchetype === 'MERCHANT') || friendNpc;
  const employerNpc =
    aliveNpcs.find((n) => n.functionalArchetype === 'EMPLOYER' || n.functionalArchetype === 'GUILD_LEADER') ||
    mentorNpc;
  const colleagueNpc =
    aliveNpcs.find((n) => n.functionalArchetype === 'COLLEAGUE' || n.role === 'guildmate') ||
    friendNpc;
  const healerNpc =
    aliveNpcs.find((n) => n.functionalArchetype === 'HEALER') || mentorNpc;
  const leaderNpc =
    aliveNpcs.find(
      (n) =>
        n.functionalArchetype === 'CITY_LEADER' ||
        n.functionalArchetype === 'GUILD_LEADER' ||
        n.functionalArchetype === 'POLITICAL_ACTOR'
    ) || mentorNpc;

  const topFaction = state.world.factions[0];
  const ageYearsNum = Math.floor(state.character.ageMonths / 12);
  const equippedItem = state.character.equipment.find((e) => e.equipped) || state.character.equipment[0];
  const latestNews = state.world.worldNews[0];
  const genderRace = AdaptiveLifeEngine.getGenderAndRaceContext(state);

  return {
    name: state.character.name,
    playerName: state.character.name,
    characterName: state.character.name,
    playerAge: formatLifeAge(state.character.ageMonths),
    age: `${ageYearsNum}`,
    ageYears: `${ageYearsNum}`,
    npcName: chosenNpc ? chosenNpc.name : 'สหายร่วมทาง',
    friendName: friendNpc ? friendNpc.name : 'เพื่อนสนิท',
    mentorName: mentorNpc ? mentorNpc.name : 'ครูฝึกอาวุโส',
    rivalName: rivalNpc ? rivalNpc.name : 'คู่แข่งตัวฉกาจ',
    parentName: parentNpc ? parentNpc.name : 'บุพการี',
    siblingName: siblingNpc ? siblingNpc.name : 'พี่น้องร่วมบ้าน',
    spouseName: spouseNpc ? spouseNpc.name : 'คู่ชีวิต',
    childName: childNpc ? childNpc.name : 'บุตรหลาน',
    teacherName: teacherNpc ? teacherNpc.name : 'อาจารย์ผู้สอน',
    merchantName: merchantNpc ? merchantNpc.name : 'ผู้แทนการค้า',
    employerName: employerNpc ? employerNpc.name : 'หัวหน้าผู้ว่าจ้าง',
    colleagueName: colleagueNpc ? colleagueNpc.name : 'เพื่อนร่วมสายงาน',
    healerName: healerNpc ? healerNpc.name : 'ผู้เชี่ยวชาญการรักษา',
    leaderName: leaderNpc ? leaderNpc.name : 'ผู้นำองค์กร',
    locationName: state.playerLocation || state.world.primaryCityName,
    cityName: state.playerLocation || state.world.primaryCityName,
    kingdomName: state.world.kingdomOrNationName,
    factionName: topFaction ? topFaction.name : 'สมาคมกลาง',
    hunterRank: state.character.rank === 'NONE' ? 'ยังไม่ได้รับการประเมิน' : `Rank ${state.character.rank}`,
    careerName: state.character.careerName,
    blessingName: state.character.blessingOrPowerName || 'ไร้พลังตื่นรู้',
    race: state.character.race,
    raceName: state.character.race,
    itemName: equippedItem ? equippedItem.name : 'อาวุธฝึกหัดพื้นฐาน',
    worldEventName: latestNews ? latestNews.headline : 'คลื่นความผันผวนของโลก',
    childRoleThai: genderRace.childRoleThai,
    youthRoleThai: genderRace.youthRoleThai,
    adultRoleThai: genderRace.adultRoleThai,
    parentRoleThai: genderRace.parentRoleThai,
    spouseRoleThai: genderRace.spouseRoleThai
  };
}

export function interpolateTemplate(template: string, ctx: TemplateContext): string {
  if (!template) return '';
  let out = template
    .replace(/\{name\}/g, ctx.name)
    .replace(/\{playerName\}/g, ctx.playerName)
    .replace(/\{characterName\}/g, ctx.characterName)
    .replace(/\{playerAge\}/g, ctx.playerAge)
    .replace(/\{age\}/g, ctx.age)
    .replace(/\{ageYears\}/g, ctx.ageYears)
    .replace(/\{npcName\}/g, ctx.npcName)
    .replace(/\{friendName\}/g, ctx.friendName)
    .replace(/\{mentorName\}/g, ctx.mentorName)
    .replace(/\{rivalName\}/g, ctx.rivalName)
    .replace(/\{parentName\}/g, ctx.parentName)
    .replace(/\{siblingName\}/g, ctx.siblingName)
    .replace(/\{spouseName\}/g, ctx.spouseName)
    .replace(/\{childName\}/g, ctx.childName)
    .replace(/\{teacherName\}/g, ctx.teacherName)
    .replace(/\{merchantName\}/g, ctx.merchantName)
    .replace(/\{employerName\}/g, ctx.employerName)
    .replace(/\{colleagueName\}/g, ctx.colleagueName)
    .replace(/\{healerName\}/g, ctx.healerName)
    .replace(/\{leaderName\}/g, ctx.leaderName)
    .replace(/\{locationName\}/g, ctx.locationName)
    .replace(/\{cityName\}/g, ctx.cityName)
    .replace(/\{kingdomName\}/g, ctx.kingdomName)
    .replace(/\{factionName\}/g, ctx.factionName)
    .replace(/\{hunterRank\}/g, ctx.hunterRank)
    .replace(/\{careerName\}/g, ctx.careerName)
    .replace(/\{blessingName\}/g, ctx.blessingName)
    .replace(/\{race\}/g, ctx.race)
    .replace(/\{raceName\}/g, ctx.raceName)
    .replace(/\{itemName\}/g, ctx.itemName)
    .replace(/\{worldEventName\}/g, ctx.worldEventName)
    .replace(/\{childRoleThai\}/g, ctx.childRoleThai)
    .replace(/\{youthRoleThai\}/g, ctx.youthRoleThai)
    .replace(/\{adultRoleThai\}/g, ctx.adultRoleThai)
    .replace(/\{parentRoleThai\}/g, ctx.parentRoleThai)
    .replace(/\{spouseRoleThai\}/g, ctx.spouseRoleThai)
    .replace(/<\s*NPC\s*Name\s*>/gi, ctx.npcName)
    .replace(/\[\s*NPC\s*Name\s*\]/gi, ctx.npcName)
    .replace(/<\s*Friend\s*Name\s*>/gi, ctx.friendName)
    .replace(/<\s*Mentor\s*Name\s*>/gi, ctx.mentorName)
    .replace(/<\s*Rival\s*Name\s*>/gi, ctx.rivalName);

  // Guard against any residual {token} or CJK characters
  out = out.replace(/\{[a-zA-Z0-9_]+\}/g, ctx.npcName);
  out = out.replace(/[\u4E00-\u9FFF\u3400-\u4DBF\u3040-\u30FF\uAC00-\uD7AF]+/g, '');
  return out;
}

interface OrdinaryLifeTemplateVariant {
  id: string;
  focus: MonthlyFocusType;
  condition?: (state: GameState) => boolean;
  priority: number;
  buildText: (state: GameState, ctx: TemplateContext, deltaSummary: string) => string;
}

const hasActiveInjury = (s: GameState) =>
  s.character.injuries.length > 0 ||
  (s.character.activeInjuries?.length || 0) > 0 ||
  s.character.stats.hp < 45;

const ORDINARY_LIFE_TEMPLATES: Record<MonthlyFocusType, OrdinaryLifeTemplateVariant[]> = {
  physical: [
    {
      id: 'phys_01_injured_rehab',
      focus: 'physical',
      priority: 10,
      condition: (s) => hasActiveInjury(s),
      buildText: (_s, ctx, d) =>
        `แม้ร่างกายยังมีอาการบาดเจ็บ คุณก็ค่อยๆ ฝึกกายภาพและยืดเหยียดกล้ามเนื้อใน ${ctx.cityName} อย่างระมัดระวัง (${d})`
    },
    {
      id: 'phys_02_high_stress_exhausted',
      focus: 'physical',
      priority: 9,
      condition: (s) => s.character.stats.stress > 75,
      buildText: (_s, ctx, d) =>
        `คุณระบายความตึงเครียดสะสมด้วยการโหมซ้อมร่างกายจนเหงื่อท่วมตัวในลานฝึกของ ${ctx.cityName} (${d})`
    },
    {
      id: 'phys_03_breakthrough_near',
      focus: 'physical',
      priority: 8,
      condition: (s) => (s.character.trainingProgress?.str || 0) >= 65,
      buildText: (_s, ctx, d) =>
        `ความก้าวหน้าจากการฝึกกายภาพใกล้ถึงจุดทะลวงขีดจำกัด กล้ามเนื้อและปฏิกิริยาของ ${ctx.playerName} ตอบสนองเฉียบคมขึ้นทุกวัน (${d})`
    },
    {
      id: 'phys_04_childhood_play_run',
      focus: 'physical',
      priority: 8,
      condition: (s) => Math.floor(s.character.ageMonths / 12) < 12,
      buildText: (_s, ctx, d) =>
        `ในวัยเด็ก คุณวิ่งเล่น ปีนป่าย และฝึกความแข็งแรงของร่างกายไปตามตรอกซอกซอยของ ${ctx.cityName} อย่างร่าเริง (${d})`
    },
    {
      id: 'phys_05_elder_vitality',
      focus: 'physical',
      priority: 8,
      condition: (s) => Math.floor(s.character.ageMonths / 12) >= 55,
      buildText: (_s, _ctx, d) =>
        `ในวัยอาวุโส คุณรักษาวินัยการเดินลมปราณและบริหารข้อต่อทุกเช้า เพื่อคงความกระฉับกระเฉงของร่างกาย (${d})`
    },
    {
      id: 'phys_06_weapon_drill',
      focus: 'physical',
      priority: 6,
      condition: (s) => s.character.equipment.length > 0,
      buildText: (_s, ctx, d) =>
        `คุณฝึกหวดและควบคุมน้ำหนักของ ${ctx.itemName} นับพันครั้งต่อวันจนเป็นหนึ่งเดียวกับจังหวะก้าวเท้า (${d})`
    },
    {
      id: 'phys_07_isekai_martial_grounds',
      focus: 'physical',
      priority: 5,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณเข้าลานฝึกนักรบแห่ง ${ctx.cityName} ทดสอบกำลังกายและทักษะการหลบหลีกท่ามกลางแสงแดดยามเช้า (${d})`
    },
    {
      id: 'phys_08_hunter_gravity_gym',
      focus: 'physical',
      priority: 5,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณเข้ายิมสมรรถภาพฮันเตอร์ใน ${ctx.cityName} ฝึกเวทเทรนนิ่งและคาร์ดิโอความเข้มข้นสูง (${d})`
    },
    {
      id: 'phys_09_sparring_partner',
      focus: 'physical',
      priority: 4,
      buildText: (_s, ctx, d) =>
        `คุณจับคู่ลงนวมฝึกซ้อมจังหวะการเคลื่อนไหวและฟุตเวิร์กกับ ${ctx.npcName} ตลอดช่วงบ่าย (${d})`
    },
    {
      id: 'phys_10_endurance_run',
      focus: 'physical',
      priority: 3,
      buildText: (_s, ctx, d) =>
        `คุณออกวิ่งระยะไกลรอบเขตกำแพงเมือง ${ctx.cityName} เพื่อเคี่ยวกรำความอึดของปอดและหัวใจ (${d})`
    },
    {
      id: 'phys_11_core_balance',
      focus: 'physical',
      priority: 2,
      buildText: (_s, _ctx, d) =>
        `เดือนนี้คุณเน้นฝึกสมดุลแกนกลางลำตัวและความว่องไวในการเปลี่ยนทิศทางกะทันหัน (${d})`
    },
    {
      id: 'phys_13_mentor_guidance',
      focus: 'physical',
      priority: 7,
      condition: (s) => s.npcs.some((n) => n.alive && n.role === 'mentor'),
      buildText: (_s, ctx, d) =>
        `คุณฝึกฝนท่วงท่าการต่อสู้ภายใต้การชี้แนะอย่างใกล้ชิดของ ${ctx.mentorName} ที่คอยปรับแก้จุดอ่อนให้คุณทีละจังหวะ (${d})`
    },
    {
      id: 'phys_14_long_lived_race_vitality',
      focus: 'physical',
      priority: 9,
      condition: (s) =>
        Math.floor(s.character.ageMonths / 12) >= 55 &&
        AdaptiveLifeEngine.getGenderAndRaceContext(s).isLongLivedRace,
      buildText: (_s, ctx, d) =>
        `ด้วยสายเลือดเผ่าพันธุ์${ctx.race}ที่มีอายุขัยยืนยาว แม้อายุ ${ctx.ageYears} ปี ร่างกายของคุณยังคงเปี่ยมพละกำลังและความคล่องแคล่ว (${d})`
    },
    {
      id: 'phys_12_steady_conditioning',
      focus: 'physical',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณรักษาวินัยการฝึกฝนร่างกายใน ${ctx.cityName} อย่างสม่ำเสมอจนพละกำลังและความทนทานเพิ่มขึ้น (${d})`
    }
  ],
  study: [
    {
      id: 'std_01_breakthrough_near',
      focus: 'study',
      priority: 9,
      condition: (s) => (s.character.trainingProgress?.int || 0) >= 65,
      buildText: (_s, _ctx, d) =>
        `ความรู้ที่คุณศึกษาสะสมมาเริ่มเชื่อมโยงกันเป็นภาพใหญ่ จนคุณเข้าใจกลไกเชิงลึกของศาสตร์ที่กำลังค้นคว้า (${d})`
    },
    {
      id: 'std_02_school_years',
      focus: 'study',
      priority: 8,
      condition: (s) => {
        const y = Math.floor(s.character.ageMonths / 12);
        return y >= 6 && y <= 21;
      },
      buildText: (_s, ctx, d) =>
        `คุณตั้งใจทบทวนบทเรียนและจดสรุปเนื้อหาสำคัญในห้องสมุดของ ${ctx.cityName} เพื่อเตรียมพร้อมสู่อนาคต (${d})`
    },
    {
      id: 'std_03_isekai_grimoire',
      focus: 'study',
      priority: 6,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณเปิดอ่านพงศาวดารอาณาจักร ${ctx.kingdomName} และตำราอักขระเวทโบราณใต้แสงตะเกียง (${d})`
    },
    {
      id: 'std_04_hunter_gate_analytics',
      focus: 'study',
      priority: 6,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, _ctx, d) =>
        `คุณศึกษาฐานข้อมูลนิเวศวิทยาของเกตและวิเคราะห์จุดอ่อนของมอนสเตอร์แต่ละแรงก์อย่างละเอียด (${d})`
    },
    {
      id: 'std_05_economy_finance',
      focus: 'study',
      priority: 5,
      condition: (s) => s.character.stats.money >= 400,
      buildText: (_s, ctx, d) =>
        `คุณศึกษาภาวะเศรษฐกิจของ ${ctx.cityName} และเรียนรู้วิธีบริหารจัดการทรัพย์สินให้เติบโตอย่างมั่นคง (${d})`
    },
    {
      id: 'std_06_mentor_discussion',
      focus: 'study',
      priority: 5,
      buildText: (_s, ctx, d) =>
        `คุณแลกเปลี่ยนมุมมองทางวิชาการและถกปัญหาเชิงกลยุทธ์ร่วมกับ ${ctx.npcName} (${d})`
    },
    {
      id: 'std_07_tactical_maps',
      focus: 'study',
      priority: 4,
      buildText: (_s, ctx, d) =>
        `คุณกางแผนที่ภูมิประเทศรอบ ${ctx.cityName} เพื่อวิเคราะห์เส้นทางยุทธศาสตร์และจุดปลอดภัย (${d})`
    },
    {
      id: 'std_08_high_int_synthesis',
      focus: 'study',
      priority: 4,
      condition: (s) => s.character.stats.int >= 55,
      buildText: (_s, _ctx, d) =>
        `ด้วยสติปัญญาที่เฉียบแหลม คุณสามารถสังเคราะห์ทฤษฎีซับซ้อนให้กลายเป็นแนวทางปฏิบัติที่ใช้งานได้จริง (${d})`
    },
    {
      id: 'std_09_history_lessons',
      focus: 'study',
      priority: 3,
      buildText: (_s, ctx, d) =>
        `คุณค้นคว้าบันทึกเหตุการณ์สำคัญในอดีตของ ${ctx.kingdomName} เพื่อถอดบทเรียนการตัดสินใจของผู้นำยุคก่อน (${d})`
    },
    {
      id: 'std_10_late_night_notes',
      focus: 'study',
      priority: 2,
      buildText: (_s, _ctx, d) =>
        `คุณใช้เวลาช่วงค่ำคืนจัดหมวดหมู่สมุดบันทึกความรู้และประสบการณ์ของตนเองอย่างเป็นระเบียบ (${d})`
    },
    {
      id: 'std_11_general_learning',
      focus: 'study',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณใช้เวลาตลอดเดือนนี้ศึกษาหาความรู้ใหม่และลับคมความคิดใน ${ctx.cityName} (${d})`
    }
  ],
  power: [
    {
      id: 'pwr_01_injured_strained',
      focus: 'power',
      priority: 10,
      condition: (s) => hasActiveInjury(s),
      buildText: (_s, ctx, d) =>
        `คุณประคองกระแสมานาและพลัง ${ctx.blessingName} อย่างระมัดระวังเพื่อไม่ให้กระทบกระเทือนบาดแผล (${d})`
    },
    {
      id: 'pwr_02_breakthrough_surge',
      focus: 'power',
      priority: 9,
      condition: (s) => (s.character.trainingProgress?.mana || 0) >= 65,
      buildText: (_s, ctx, d) =>
        `แกนพลังงานในร่างสั่นพ้องอย่างทรงพลัง! คุณสัมผัสได้ว่าความเข้าใจใน ${ctx.blessingName} กำลังจะก้าวขึ้นสู่ขั้นใหม่ (${d})`
    },
    {
      id: 'pwr_03_isekai_mana_circulation',
      focus: 'power',
      priority: 6,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณนั่งสมาธิซึมซับละอองมานาธรรมชาติใน ${ctx.cityName} และหลอมรวมเข้ากับพร ${ctx.blessingName} (${d})`
    },
    {
      id: 'pwr_04_hunter_aura_control',
      focus: 'power',
      priority: 6,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณฝึกบีบอัดคลื่นออร่าฮันเตอร์ระดับ ${ctx.hunterRank} ให้หนาแน่นและแม่นยำขึ้นโดยไม่สูญเปล่า (${d})`
    },
    {
      id: 'pwr_05_high_mana_mastery',
      focus: 'power',
      priority: 5,
      condition: (s) => s.character.stats.mana >= 60,
      buildText: (_s, _ctx, d) =>
        `กระแสมานาอันเข้มข้นไหลเวียนรอบกายคุณอย่างเชื่องมือ การควบคุมพลังละเอียดอ่อนขึ้นทุกลมหายใจ (${d})`
    },
    {
      id: 'pwr_06_weapon_infusion',
      focus: 'power',
      priority: 5,
      buildText: (_s, ctx, d) =>
        `คุณฝึกถ่ายเทพลัง ${ctx.blessingName} เคลือบลงบน ${ctx.itemName} เพื่อเพิ่มอานุภาพและเสถียรภาพ (${d})`
    },
    {
      id: 'pwr_07_sensory_expansion',
      focus: 'power',
      priority: 4,
      buildText: (_s, _ctx, d) =>
        `คุณหลับตาแผ่ประสาทสัมผัสจับความเคลื่อนไหวของพลังงานรอบตัวในรัศมีหลายสิบเมตร (${d})`
    },
    {
      id: 'pwr_08_calm_meditation',
      focus: 'power',
      priority: 3,
      buildText: (_s, _ctx, d) =>
        `ท่ามกลางความเงียบสงบยามรุ่งสาง คุณจัดระเบียบวงจรพลังในร่างกายให้ไหลลื่นไร้สิ่งติดขัด (${d})`
    },
    {
      id: 'pwr_09_rapid_casting_drill',
      focus: 'power',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `คุณฝึกเรียกใช้พลัง ${ctx.blessingName} แบบฉับพลันเพื่อลดช่องว่างในการต่อสู้จริง (${d})`
    },
    {
      id: 'pwr_10_core_strengthening',
      focus: 'power',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณทุ่มเทเวลาตลอดเดือนนี้ขัดเกลาแกนมานาและการควบคุมพลังใน ${ctx.cityName} (${d})`
    }
  ],
  work: [
    {
      id: 'wrk_01_unemployed_hustle',
      focus: 'work',
      priority: 10,
      condition: (s) => s.character.careerId === 'career_unemployed' || s.character.careerId === 'none',
      buildText: (_s, ctx, d) =>
        `แม้ยังไม่มีงานประจำถาวร คุณก็ออกรับงานจ้างทั่วไปและมองหาลู่ทางสร้างรายได้ใน ${ctx.cityName} อย่างไม่ย่อท้อ (${d})`
    },
    {
      id: 'wrk_02_high_stress_burnout_risk',
      focus: 'work',
      priority: 9,
      condition: (s) => s.character.stats.stress > 75,
      buildText: (_s, ctx, d) =>
        `คุณโหมรับผิดชอบภาระงานในฐานะ ${ctx.careerName} ท่ามกลางความกดดันและตารางงานที่รัดตัว (${d})`
    },
    {
      id: 'wrk_03_promotion_momentum',
      focus: 'work',
      priority: 8,
      condition: (s) => (s.careerProgress?.performanceScore || s.careerPerformance || 0) >= 75,
      buildText: (_s, ctx, d) =>
        `ผลงานในตำแหน่ง ${ctx.careerName} ของคุณโดดเด่นเป็นที่ยอมรับ ทั้งผู้ร่วมงานและผู้บังคับบัญชาต่างให้ความไว้วางใจ (${d})`
    },
    {
      id: 'wrk_04_prosperous_economy',
      focus: 'work',
      priority: 7,
      condition: (s) => s.world.economy >= 70,
      buildText: (_s, ctx, d) =>
        `บรรยากาศเศรษฐกิจที่คึกคักของ ${ctx.cityName} ช่วยให้การทำงานในสาย ${ctx.careerName} ของคุณราบรื่นและสร้างผลตอบแทนดี (${d})`
    },
    {
      id: 'wrk_05_tough_economy',
      focus: 'work',
      priority: 7,
      condition: (s) => s.world.economy <= 35,
      buildText: (_s, ctx, d) =>
        `ท่ามกลางเศรษฐกิจที่ฝืดเคืองของ ${ctx.cityName} คุณบริหารงาน ${ctx.careerName} ด้วยความรอบคอบเพื่อรักษารายได้ (${d})`
    },
    {
      id: 'wrk_06_isekai_trade_guild_work',
      focus: 'work',
      priority: 5,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณจัดการภารกิจและธุรกรรมในสายอาชีพ ${ctx.careerName} ร่วมกับผู้คนใน ${ctx.cityName} อย่างเป็นระบบ (${d})`
    },
    {
      id: 'wrk_07_hunter_modern_operations',
      focus: 'work',
      priority: 5,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณเคลียร์งานเอกสารและภารกิจประจำตำแหน่ง ${ctx.careerName} ในมหานคร ${ctx.cityName} อย่างมีประสิทธิภาพ (${d})`
    },
    {
      id: 'wrk_08_colleague_collaboration',
      focus: 'work',
      priority: 4,
      buildText: (_s, ctx, d) =>
        `คุณประสานงานกับ ${ctx.npcName} และทีมงานเพื่อสะสางโปรเจกต์สำคัญของเดือนนี้จนลุล่วง (${d})`
    },
    {
      id: 'wrk_09_skill_application',
      focus: 'work',
      priority: 3,
      buildText: (_s, ctx, d) =>
        `คุณนำทักษะความเชี่ยวชาญที่มีมาประยุกต์แก้ปัญหาหน้างานในฐานะ ${ctx.careerName} ได้อย่างน่าประทับใจ (${d})`
    },
    {
      id: 'wrk_10_steady_profession',
      focus: 'work',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `คุณปฏิบัติหน้าที่ในสายอาชีพ ${ctx.careerName} ตลอดเดือนนี้อย่างขยันขันแข็งและรับรายได้ตามเป้าหมาย (${d})`
    },
    {
      id: 'wrk_11_client_reputation_gain',
      focus: 'work',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `ความละเอียดรอบคอบในการทำงานของ ${ctx.playerName} สร้างความประทับใจให้ผู้ว่าจ้างและคู่ค้าใน ${ctx.cityName} (${d})`
    },
    {
      id: 'wrk_12_workflow_optimization',
      focus: 'work',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `คุณปรับปรุงขั้นตอนการทำงานในหน้าที่ ${ctx.careerName} ให้รวดเร็วและลดข้อผิดพลาดลงได้อย่างมาก (${d})`
    },
    {
      id: 'wrk_13_market_networking_work',
      focus: 'work',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `ระหว่างปฏิบัติงานใน ${ctx.cityName} คุณได้ขยายฐานผู้ติดต่อและสั่งสมประสบการณ์วิชาชีพที่ล้ำค่า (${d})`
    },
    {
      id: 'wrk_14_monthly_milestone_delivery',
      focus: 'work',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณส่งมอบงานสำคัญของเดือนนี้ได้ทันกำหนดเวลา พร้อมเก็บออมรายได้จากการทำงานอย่างมีวินัย (${d})`
    },
    {
      id: 'wrk_15_family_provider_balance',
      focus: 'work',
      priority: 8,
      condition: (s) => s.npcs.some((n) => n.alive && (n.role === 'spouse' || n.role === 'child')),
      buildText: (_s, ctx, d) =>
        `คุณทุ่มเททำงานในฐานะ ${ctx.careerName} พร้อมจัดสรรเวลาและรายได้กลับมาดูแลครอบครัวในฐานะ${ctx.parentRoleThai}และ${ctx.spouseRoleThai}ที่พึ่งพาได้ (${d})`
    },
    {
      id: 'wrk_16_wartime_business_adaptation',
      focus: 'work',
      priority: 9,
      condition: (s) => (s.businessRegistry?.length || 0) > 0 && s.world.warTension >= 60,
      buildText: (_s, ctx, d) =>
        `ท่ามกลางสถานการณ์ตึงเครียดของบ้านเมือง คุณปรับกลยุทธ์ดูแลกิจการและสายส่งเสบียงใน ${ctx.cityName} ให้ยังคงเดินหน้าได้ (${d})`
    },
    {
      id: 'wrk_17_past_magic_applied_to_work',
      focus: 'work',
      priority: 8,
      condition: (s) => ((s.lifePathMemory?.focusMonths.power || 0) + (s.lifePathMemory?.focusMonths.study || 0)) >= 24,
      buildText: (_s, ctx, d) =>
        `ประสบการณ์ที่คุณเคยทุ่มเทฝึกฝนพลังและศึกษามานับปี ช่วยให้คุณมีมุมมองเฉียบคมในการบริหารงาน ${ctx.careerName} เหนือคู่แข่ง (${d})`
    }
  ],
  social: [
    {
      id: 'soc_01_spouse_family_time',
      focus: 'social',
      priority: 9,
      condition: (s) => s.npcs.some((n) => n.alive && n.role === 'spouse'),
      buildText: (_s, ctx, d) =>
        `คุณใช้เวลาคุณภาพร่วมกับคู่ชีวิตและครอบครัวใน ${ctx.cityName} เติมเต็มความอบอุ่นและความเข้าใจให้แก่กัน (${d})`
    },
    {
      id: 'soc_02_parent_child_bond',
      focus: 'social',
      priority: 8,
      condition: (s) => (s.childrenIds?.length || 0) > 0 || s.npcs.some((n) => n.alive && n.role === 'child'),
      buildText: (_s, _ctx, d) =>
        `คุณแบ่งเวลามาดูแลลูกๆ และพูดคุยไถ่ถามสารทุกข์สุกดิบของคนในบ้านอย่างใกล้ชิด (${d})`
    },
    {
      id: 'soc_03_high_fame_networking',
      focus: 'social',
      priority: 7,
      condition: (s) => s.character.stats.fame >= 55,
      buildText: (_s, ctx, d) =>
        `ด้วยชื่อเสียงที่เป็นที่รู้จักใน ${ctx.cityName} ผู้คนมากมายต่างเข้ามาทักทายและขอสร้างสายสัมพันธ์กับคุณ (${d})`
    },
    {
      id: 'soc_04_rival_meeting',
      focus: 'social',
      priority: 6,
      condition: (s) => s.npcs.some((n) => n.alive && n.role === 'rival'),
      buildText: (_s, _ctx, d) =>
        `คุณได้พบปะแลกเปลี่ยนข่าวสารและหยั่งเชิงความก้าวหน้ากับคู่ปรับและสหายในวงการ (${d})`
    },
    {
      id: 'soc_05_isekai_tavern_gathering',
      focus: 'social',
      priority: 5,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณแวะไปนั่งพูดคุยกับ ${ctx.npcName} ที่ลานจัตุรัสและโรงเตี๊ยมของ ${ctx.cityName} เพื่อรับฟังข่าวสารบ้านเมือง (${d})`
    },
    {
      id: 'soc_06_hunter_cafe_lounge',
      focus: 'social',
      priority: 5,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณนัดพบ ${ctx.npcName} ที่คาเฟ่และคลับฮันเตอร์ใน ${ctx.cityName} เพื่อกระชับมิตรและแลกเปลี่ยนข้อมูลเกต (${d})`
    },
    {
      id: 'soc_07_faction_relations',
      focus: 'social',
      priority: 4,
      buildText: (_s, ctx, d) =>
        `คุณเข้าร่วมกิจกรรมพบปะสังสรรค์กับสมาชิกของ ${ctx.factionName} เพื่อขยายเครือข่ายพันธมิตร (${d})`
    },
    {
      id: 'soc_08_helping_neighbors',
      focus: 'social',
      priority: 3,
      buildText: (_s, ctx, d) =>
        `คุณให้ความช่วยเหลือเพื่อนบ้านและคนรู้จักในชุมชน ${ctx.cityName} สร้างไมตรีจิตที่ดีต่อกัน (${d})`
    },
    {
      id: 'soc_09_old_friends_catchup',
      focus: 'social',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `คุณใช้เวลาวันหยุดนั่งสนทนาปรับทุกข์และแบ่งปันรอยยิ้มกับ ${ctx.npcName} (${d})`
    },
    {
      id: 'soc_10_general_socializing',
      focus: 'social',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณใช้เวลาตลอดเดือนนี้สานสัมพันธ์กับผู้คนและครอบครัวใน ${ctx.cityName} (${d})`
    }
  ],
  adventure: [
    {
      id: 'adv_01_injured_cautious_patrol',
      focus: 'adventure',
      priority: 10,
      condition: (s) => hasActiveInjury(s),
      buildText: (_s, ctx, d) =>
        `เนื่องจากร่างกายยังไม่เต็มร้อย คุณจึงเน้นการลาดตระเวนรอบนอกและเก็บข้อมูลพื้นที่เสี่ยงรอบ ${ctx.cityName} อย่างรัดกุม (${d})`
    },
    {
      id: 'adv_02_high_world_threat',
      focus: 'adventure',
      priority: 9,
      condition: (s) => s.world.threatLevel >= 65,
      buildText: (_s, ctx, d) =>
        `ท่ามกลางระดับภัยคุกคามที่พุ่งสูง คุณนำอาวุธ ${ctx.itemName} ออกกวาดล้างมอนสเตอร์ที่รุกคืบเข้าใกล้เขตเมือง ${ctx.cityName} (${d})`
    },
    {
      id: 'adv_03_isekai_dungeon_expedition',
      focus: 'adventure',
      priority: 6,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณออกสำรวจโบราณสถานและเขาวงกตนอกเมือง ${ctx.cityName} เก็บเกี่ยวประสบการณ์การต่อสู้และวัตถุดิบเวทมนตร์ (${d})`
    },
    {
      id: 'adv_04_hunter_gate_clearing',
      focus: 'adventure',
      priority: 6,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณเข้าร่วมปฏิบัติการเคลียร์เกตในเขต ${ctx.cityName} ในฐานะฮันเตอร์ ${ctx.hunterRank} สั่งสมผลงานและแกนเวท (${d})`
    },
    {
      id: 'adv_05_party_raid_with_npc',
      focus: 'adventure',
      priority: 5,
      buildText: (_s, ctx, d) =>
        `คุณออกลุยพื้นที่อันตรายเคียงบ่าเคียงไหล่กับ ${ctx.npcName} คอยระวังหลังและประสานจังหวะโจมตีร่วมกัน (${d})`
    },
    {
      id: 'adv_06_high_rank_vanguard',
      focus: 'adventure',
      priority: 5,
      condition: (s) => ['B', 'A', 'S', 'SS', 'SSS'].includes(s.character.rank),
      buildText: (_s, ctx, d) =>
        `ด้วยฝีมือระดับ ${ctx.hunterRank} คุณบุกทะลวงพื้นที่ความเสี่ยงสูงที่นักสำรวจทั่วไปไม่กล้าย่างกรายเข้าไป (${d})`
    },
    {
      id: 'adv_07_resource_scouting',
      focus: 'adventure',
      priority: 4,
      buildText: (_s, ctx, d) =>
        `คุณออกสำรวจเส้นทางใหม่เพื่อค้นหาแหล่งแร่มานาและสมุนไพรหายากในเขตชายแดน ${ctx.cityName} (${d})`
    },
    {
      id: 'adv_08_monster_tracking',
      focus: 'adventure',
      priority: 3,
      buildText: (_s, _ctx, d) =>
        `คุณแกะรอยฝูงมอนสเตอร์และศึกษาพฤติกรรมการล่าของพวกมันก่อนเข้าจู่โจมอย่างแม่นยำ (${d})`
    },
    {
      id: 'adv_09_escort_mission',
      focus: 'adventure',
      priority: 2,
      buildText: (_s, ctx, d) =>
        `คุณรับภารกิจคุ้มกันเส้นทางคมนาคมรอบ ${ctx.cityName} ให้ปลอดภัยจากภัยคุกคาม (${d})`
    },
    {
      id: 'adv_10_general_exploration',
      focus: 'adventure',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณออกผจญภัยและฝึกประสบการณ์ภาคสนามในพื้นที่เสี่ยงภัยรอบ ${ctx.cityName} (${d})`
    }
  ],
  rest: [
    {
      id: 'rst_01_injury_convalescence',
      focus: 'rest',
      priority: 10,
      condition: (s) => hasActiveInjury(s) || s.character.stats.hp < 55,
      buildText: (_s, ctx, d) =>
        `คุณให้ความสำคัญกับการพักรักษาตัวและรับประทานอาหารบำรุงกำลังใน ${ctx.cityName} จนบาดแผลและเรี่ยวแรงค่อยๆ ฟื้นตัว (${d})`
    },
    {
      id: 'rst_02_stress_relief_retreat',
      focus: 'rest',
      priority: 9,
      condition: (s) => s.character.stats.stress >= 60,
      buildText: (_s, ctx, d) =>
        `คุณวางภาระอันหนักอึ้งลงชั่วคราว นอนหลับพักผ่อนอย่างเต็มอิ่มและเดินเล่นรับลมใน ${ctx.cityName} เพื่อคลายความเครียด (${d})`
    },
    {
      id: 'rst_03_infancy_growth',
      focus: 'rest',
      priority: 8,
      condition: (s) => Math.floor(s.character.ageMonths / 12) <= 4,
      buildText: (_s, ctx, d) =>
        `ในวัยเยาว์ คุณนอนหลับพักผ่อนและเติบโตอย่างอบอุ่นภายใต้การดูแลของครอบครัวใน ${ctx.cityName} (${d})`
    },
    {
      id: 'rst_04_senior_peaceful_month',
      focus: 'rest',
      priority: 8,
      condition: (s) => Math.floor(s.character.ageMonths / 12) >= 60,
      buildText: (_s, _ctx, d) =>
        `คุณใช้ชีวิตวัยเกษียณในเดือนนี้อย่างเนิบช้า จิบน้ำชาอุ่นๆ และดูแลสุขภาพกายใจให้แจ่มใส (${d})`
    },
    {
      id: 'rst_05_isekai_hot_spring',
      focus: 'rest',
      priority: 5,
      condition: (s) => s.world.worldType === 'isekai',
      buildText: (_s, ctx, d) =>
        `คุณแวะแช่น้ำแร่อุ่นและฟังเสียงดนตรีบรรเลงใน ${ctx.cityName} เพื่อชะล้างความเหนื่อยล้าจากการเดินทาง (${d})`
    },
    {
      id: 'rst_06_hunter_recovery_capsule',
      focus: 'rest',
      priority: 5,
      condition: (s) => s.world.worldType === 'hunter',
      buildText: (_s, ctx, d) =>
        `คุณเข้าใช้บริการศูนย์ฟื้นฟูสุขภาพและพักผ่อนในที่พักอันเงียบสงบของ ${ctx.cityName} (${d})`
    },
    {
      id: 'rst_07_hobby_and_cooking',
      focus: 'rest',
      priority: 4,
      buildText: (_s, _ctx, d) =>
        `คุณใช้เวลาว่างทำอาหารมื้อโปรดและทำงานอดิเรกที่ชอบในบ้านพัก เติมพลังบวกให้จิตใจ (${d})`
    },
    {
      id: 'rst_08_nature_stroll',
      focus: 'rest',
      priority: 3,
      buildText: (_s, ctx, d) =>
        `คุณเดินทอดน่องชมธรรมชาติและสูดอากาศบริสุทธิ์ชานเมือง ${ctx.cityName} ให้จิตใจปลอดโปร่ง (${d})`
    },
    {
      id: 'rst_09_deep_sleep_schedule',
      focus: 'rest',
      priority: 2,
      buildText: (_s, _ctx, d) =>
        `คุณปรับเวลานอนหลับและจัดสมดุลโภชนาการใหม่ตลอดทั้งเดือนจนร่างกายสดชื่นกระปรี้กระเปร่า (${d})`
    },
    {
      id: 'rst_10_general_recovery',
      focus: 'rest',
      priority: 1,
      buildText: (_s, ctx, d) =>
        `คุณใช้เวลาพักผ่อนฟื้นฟูร่างกายและจิตใจใน ${ctx.cityName} อย่างเต็มที่ (${d})`
    }
  ]
};

/**
 * PHASE 7 (Sections 13 & 14): Smart Ordinary Life Log & Text Repetition Tracker
 * Selects a context-aware narrative from 70+ variations and tracks used template IDs
 * in state.templateUsageHistory so consecutive months never repeat identical text.
 */
export function getMonthlyFocusNarrative(
  state: GameState,
  focusDef: MonthlyFocusDefinition,
  deltaSummary: string
): string {
  if (!state.templateUsageHistory) {
    state.templateUsageHistory = [];
  }

  const ctx = buildTemplateContext(state);
  const candidates = ORDINARY_LIFE_TEMPLATES[focusDef.id] || ORDINARY_LIFE_TEMPLATES.rest;
  const matching = candidates
    .filter((t) => !t.condition || t.condition(state))
    .sort((a, b) => b.priority - a.priority);

  const recentSet = new Set(state.templateUsageHistory.slice(-8));
  let chosen = matching.find((t) => !recentSet.has(t.id));

  if (!chosen) {
    // Fallback to the least recently used matching template
    const lastId = state.templateUsageHistory[state.templateUsageHistory.length - 1];
    chosen = matching.find((t) => t.id !== lastId) || matching[0] || candidates[0];
  }

  state.templateUsageHistory.push(chosen.id);
  if (state.templateUsageHistory.length > 30) {
    state.templateUsageHistory = state.templateUsageHistory.slice(-30);
  }

  return chosen.buildText(state, ctx, deltaSummary);
}

export function getOrdinaryLifeTemplateCount(): number {
  return Object.values(ORDINARY_LIFE_TEMPLATES).reduce((acc, arr) => acc + arr.length, 0);
}
