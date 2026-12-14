import {
  ProceduralEventArchetype,
  ProceduralActorRole,
  EventCategory,
  NarrativeScopeType,
  NarrativeIntensityLevel,
  NarrativePriorityTier,
  WorldType
} from '../types/game';
import {
  PHASE99_CHOICE_BLUEPRINTS,
  PHASE99_CHOICE_BLUEPRINTS_BY_ID,
  PHASE99_FOLLOW_UP_RULES,
  PHASE99_FOLLOW_UP_RULES_BY_ID,
  PHASE99_STORY_ARC_ARCHETYPES,
  PHASE99_STORY_ARC_ARCHETYPES_BY_ID
} from './phase99BlueprintsAndArcsCatalog';

type LegacySubDomain =
  | 'CHILDHOOD_FAMILY'
  | 'EDUCATION_GROWTH'
  | 'FRIENDSHIP_RELATIONSHIPS'
  | 'CAREER_OPPORTUNITY'
  | 'BUSINESS_ECONOMY'
  | 'RECOVERY_RESILIENCE'
  | 'RETIREMENT_LEGACY'
  | 'ISEKAI_MAGIC_BLESSING'
  | 'ISEKAI_ADVENTURE_EXPLORE'
  | 'ISEKAI_MAGIC_SCHOOL'
  | 'ISEKAI_TRADE_INDUSTRY'
  | 'ISEKAI_KINGDOM_POLITICS'
  | 'ISEKAI_DYNASTY_HERITAGE'
  | 'HUNTER_PRE_GATE_LIFE'
  | 'HUNTER_AWAKENING_POWER'
  | 'HUNTER_MISSION_TEAM'
  | 'HUNTER_GUILD_ORG'
  | 'HUNTER_RESEARCH_INDUSTRY'
  | 'HUNTER_CIVILIAN_FAMILY';

type ArchetypeTuple = [
  string, // 0: id
  WorldType | 'COMMON', // 1: world
  LegacySubDomain, // 2: subDomain
  NarrativeScopeType, // 3: scope
  number, // 4: minAgeYears
  number, // 5: maxAgeYears
  boolean | undefined, // 6: requiresPreFirstGate
  boolean | undefined, // 7: requiresPostFirstGate
  boolean | undefined, // 8: requiresAwakened
  boolean | undefined, // 9: requiresNonAwakened
  ProceduralActorRole | undefined, // 10: primaryActorRole
  boolean, // 11: allowNewActorCreation
  string, // 12: titleTemplateTh
  string, // 13: situationTemplateTh
  string, // 14: actorMotivationTemplateTh
  string, // 15: conflictOrOpportunityTemplateTh
  string, // 16: stakesTemplateTh
  string[], // 17: choiceBlueprintIds
  string[], // 18: followUpRuleIds
  NarrativeIntensityLevel, // 19: intensity
  number, // 20: cooldownMonths
  'NONE' | 'ONCE_PER_CHARACTER' | 'ONCE_PER_DYNASTY' | 'ONCE_PER_WORLD', // 21: uniqueScope
  string[] // 22: tags
];

function resolveBlueprintId(rawId: string): string {
  if (PHASE99_CHOICE_BLUEPRINTS_BY_ID[rawId]) return rawId;
  const prefixMatch = rawId.match(/^(cbp_[0-9]{2})_/);
  if (prefixMatch) {
    const found = PHASE99_CHOICE_BLUEPRINTS.find((b) => b.id.startsWith(prefixMatch[1] + '_'));
    if (found) return found.id;
  }
  return PHASE99_CHOICE_BLUEPRINTS[0].id;
}

function resolveFollowUpId(rawId: string): string {
  if (PHASE99_FOLLOW_UP_RULES_BY_ID[rawId]) return rawId;
  const prefixMatch = rawId.match(/^(fup_[0-9]{2})_/);
  if (prefixMatch) {
    const found = PHASE99_FOLLOW_UP_RULES.find((f) => f.id.startsWith(prefixMatch[1] + '_'));
    if (found) return found.id;
  }
  return PHASE99_FOLLOW_UP_RULES[0].id;
}

function mapSubDomainToCategory(sub: LegacySubDomain): {
  category: EventCategory;
  subDomain: ProceduralEventArchetype['subDomain'];
} {
  switch (sub) {
    case 'CHILDHOOD_FAMILY':
      return { category: 'childhood', subDomain: 'CHILDHOOD_FAMILY' };
    case 'EDUCATION_GROWTH':
      return { category: 'training', subDomain: 'EDUCATION_GROWTH' };
    case 'FRIENDSHIP_RELATIONSHIPS':
      return { category: 'relationship', subDomain: 'FRIENDSHIP_RELATIONS' };
    case 'CAREER_OPPORTUNITY':
      return { category: 'career', subDomain: 'CAREER_OPPORTUNITY' };
    case 'BUSINESS_ECONOMY':
      return { category: 'career', subDomain: 'BUSINESS_FINANCE' };
    case 'RECOVERY_RESILIENCE':
      return { category: 'health', subDomain: 'RECOVERY_RESILIENCE' };
    case 'RETIREMENT_LEGACY':
      return { category: 'family', subDomain: 'RETIREMENT_LEGACY' };
    case 'ISEKAI_MAGIC_BLESSING':
      return { category: 'magic', subDomain: 'ISEKAI_MAGIC_BLESSING' };
    case 'ISEKAI_ADVENTURE_EXPLORE':
      return { category: 'dungeon', subDomain: 'ISEKAI_ADVENTURE_EXPLORE' };
    case 'ISEKAI_MAGIC_SCHOOL':
      return { category: 'magic', subDomain: 'ISEKAI_MAGIC_SCHOOL' };
    case 'ISEKAI_TRADE_INDUSTRY':
      return { category: 'career', subDomain: 'ISEKAI_TRADE_INDUSTRY' };
    case 'ISEKAI_KINGDOM_POLITICS':
      return { category: 'faction', subDomain: 'ISEKAI_KINGDOM_POLITICS' };
    case 'ISEKAI_DYNASTY_HERITAGE':
      return { category: 'family', subDomain: 'ISEKAI_DYNASTY_HERITAGE' };
    case 'HUNTER_PRE_GATE_LIFE':
      return { category: 'childhood', subDomain: 'HUNTER_PRE_GATE' };
    case 'HUNTER_AWAKENING_POWER':
      return { category: 'awakening', subDomain: 'HUNTER_AWAKENING_POWER' };
    case 'HUNTER_MISSION_TEAM':
      return { category: 'dungeon', subDomain: 'HUNTER_MISSION_TEAM' };
    case 'HUNTER_GUILD_ORG':
      return { category: 'faction', subDomain: 'HUNTER_GUILD_ORG' };
    case 'HUNTER_RESEARCH_INDUSTRY':
      return { category: 'career', subDomain: 'HUNTER_RESEARCH_INDUSTRY' };
    case 'HUNTER_CIVILIAN_FAMILY':
      return { category: 'family', subDomain: 'HUNTER_CIVILIAN_FAMILY' };
  }
}

function buildArchetype(t: ArchetypeTuple): ProceduralEventArchetype {
  const mapped = mapSubDomainToCategory(t[2]);
  const intensity = t[19];
  const priorityTier: NarrativePriorityTier =
    intensity >= 5 ? 'P1' : intensity === 4 ? 'P2' : intensity === 3 ? 'P3' : intensity === 2 ? 'P4' : 'P5';
  const cooldownScope: 'CHARACTER' | 'DYNASTY' | 'WORLD' =
    t[3] === 'WORLD_SCOPE' ? 'WORLD' : t[3] === 'DYNASTY_SCOPE' ? 'DYNASTY' : 'CHARACTER';
  const uniquenessScope: 'REPEATING_CONTEXTUAL' | 'ONCE_PER_CHARACTER' | 'ONCE_PER_WORLD' =
    t[21] === 'ONCE_PER_WORLD' || (t[3] === 'WORLD_SCOPE' && t[19] >= 5 && t[20] >= 24)
      ? 'ONCE_PER_WORLD'
      : t[21] === 'ONCE_PER_CHARACTER' || t[21] === 'ONCE_PER_DYNASTY' || t[20] >= 120 || t[22].includes('second_awakening')
      ? 'ONCE_PER_CHARACTER'
      : 'REPEATING_CONTEXTUAL';

  return {
    id: t[0],
    world: t[1] === 'COMMON' ? 'both' : t[1],
    category: mapped.category,
    subDomain: mapped.subDomain,
    titleTemplateTh: t[12],
    narrativePurposeTh: t[16],
    situationTemplateTh: t[13],
    motivationTemplateTh: t[14],
    conflictOrOpportunityTemplateTh: t[15],
    stakesTemplateTh: t[16],
    minAgeYears: t[4],
    maxAgeYears: t[5],
    requiresPreFirstGate: t[6],
    requiresPostFirstGate: t[7],
    requiresAwakened: t[8],
    requiresNonAwakened: t[9],
    requiredActorRole: t[10],
    allowFirstMeetingNpcCreation: t[11],
    choiceBlueprintIds: Array.from(new Set(t[17].map(resolveBlueprintId))),
    followUpRuleIds: Array.from(new Set(t[18].map(resolveFollowUpId))),
    semanticSignature: `${t[0]}::${mapped.subDomain}::${t[3]}`,
    noveltyTags: t[22],
    priorityTier,
    intensity,
    cooldownScope,
    cooldownMonths: t[20],
    uniquenessScope
  };
}

const COMMON_TUPLES: ArchetypeTuple[] = [
  // Childhood & Family (8)
  ['arch_com_01_early_curiosity_spark', 'COMMON', 'CHILDHOOD_FAMILY', 'CHARACTER_SCOPE', 5, 11, undefined, undefined, undefined, undefined, 'PARENT', false,
    'คำถามแรกและประกายความอยากรู้อยากเห็น',
    'ระหว่างใช้เวลาในบ้านที่ {locationName} คุณสังเกตเห็นหนังสือและเครื่องมือของ {actorName}',
    '{actorName} อยากเห็นว่าคุณสนใจเรื่องใดเป็นพิเศษเพื่อส่งเสริมให้ถูกทาง',
    'คุณมีโอกาสเลือกฝึกสังเกต ทดลองเรียนรู้ หรือช่วยงานในบ้านตามความถนัด',
    'แนวทางที่คุณเลือกในวัยเด็กจะวางรากฐานความถนัดและความสัมพันธ์ในครอบครัว',
    ['cbp_01_curious_observation', 'cbp_02_disciplined_practice', 'cbp_03_family_heartfelt_support', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_01_childhood_curiosity_sparks_mentor', 'fup_03_family_bond_support_return'], 1, 24, 'ONCE_PER_CHARACTER', ['childhood', 'family', 'curiosity']],
  ['arch_com_02_childhood_talent_discovery', 'COMMON', 'CHILDHOOD_FAMILY', 'CHARACTER_SCOPE', 6, 13, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'แววความถนัดที่ผู้ใหญ่สังเกตเห็น',
    '{actorName} สังเกตเห็นวิธีที่คุณแก้ปัญหาเฉพาะหน้าได้อย่างเป็นระบบเกินวัย',
    '{actorName} ต้องการทดสอบว่าคุณมีความตั้งใจจริงที่จะฝึกฝนต่อหรือไม่',
    'เขาเสนอโจทย์ฝึกหัดพื้นฐานที่ต้องใช้ทั้งสมาธิและความอดทน',
    'หากผ่านการทดสอบ คุณจะได้ผู้ชี้แนะคนแรกที่คอยส่งเสริมศักยภาพในระยะยาว',
    ['cbp_02_disciplined_practice', 'cbp_01_curious_observation', 'cbp_04_seek_mentor_guidance', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_02_consistent_practice_unlocks_breakthrough', 'fup_04_mentor_special_assignment'], 2, 24, 'ONCE_PER_CHARACTER', ['childhood', 'talent', 'mentor']],
  ['arch_com_03_family_craft_observation', 'COMMON', 'CHILDHOOD_FAMILY', 'HOUSEHOLD_SCOPE', 7, 15, undefined, undefined, undefined, undefined, 'PARENT', false,
    'ศึกษางานฝีมือและวิชาชีพของครอบครัว',
    '{actorName} เปิดโอกาสให้คุณเข้ามาดูขั้นตอนการทำงานและการดูแลบัญชีในครอบครัวอย่างใกล้ชิด',
    '{actorName} หวังให้คุณเข้าใจคุณค่าของหยาดเหงื่อและความละเอียดรอบคอบ',
    'คุณสามารถลงมือช่วยฝึกงานจริง สังเกตการณ์จดบันทึก หรือขอแยกไปทบทวนบทเรียนของตน',
    'ความเข้าใจในงานของครอบครัวจะส่งผลต่อทักษะพื้นฐานและความไว้วางใจในบ้าน',
    ['cbp_03_family_heartfelt_support', 'cbp_01_curious_observation', 'cbp_02_disciplined_practice', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_03_family_bond_support_return'], 1, 18, 'NONE', ['childhood', 'family', 'craft']],
  ['arch_com_04_family_household_support', 'COMMON', 'CHILDHOOD_FAMILY', 'HOUSEHOLD_SCOPE', 8, 22, undefined, undefined, undefined, undefined, 'PARENT', false,
    'แบ่งเบาภาระของครอบครัวในยามงานล้นมือ',
    'ช่วงเดือนนี้ภาระงานและค่าใช้จ่ายในบ้านที่ {locationName} เพิ่มสูงขึ้นจน {actorName} แทบไม่ได้พัก',
    '{actorName} พยายามแบกรับทุกอย่างไว้เองเพื่อไม่ให้คนในบ้านกังวล',
    'คุณสามารถเข้าไปช่วยแบ่งเบาภาระงาน ช่วยวางแผนรายจ่าย หรือเร่งฝึกฝนตัวเองให้พึ่งพาตนเองได้เร็วที่สุด',
    'การตัดสินใจของคุณส่งผลโดยตรงต่อความอบอุ่นในครอบครัวและระดับความเครียดของบ้าน',
    ['cbp_03_family_heartfelt_support', 'cbp_14_restructure_debt_and_recover', 'cbp_02_disciplined_practice', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_03_family_bond_support_return', 'fup_41_household_financial_stability'], 2, 18, 'NONE', ['family', 'support', 'household']],
  ['arch_com_05_sibling_rivalry_or_bond', 'COMMON', 'CHILDHOOD_FAMILY', 'HOUSEHOLD_SCOPE', 7, 25, undefined, undefined, undefined, undefined, 'SIBLING', true,
    'การแข่งขันและความผูกพันระหว่างพี่น้อง',
    '{actorName} กำลังเร่งฝึกฝนและต้องการพิสูจน์ตัวเองให้คนในครอบครัวยอมรับ',
    '{actorName} มองคุณเป็นทั้งคนสำคัญในบ้านและคู่แข่งที่อยากก้าวตามให้ทัน',
    'เขาชวนคุณประลองความสามารถและแลกเปลี่ยนแนวทางการฝึกฝน',
    'ท่าทีของคุณจะกำหนดว่าความสัมพันธ์พี่น้องจะกลายเป็นแรงผลักดันที่ดีหรือความห่างเหิน',
    ['cbp_05_peer_collaborative_project', 'cbp_03_family_heartfelt_support', 'cbp_02_disciplined_practice', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_05_peer_project_recognition'], 2, 18, 'NONE', ['family', 'sibling', 'growth']],
  ['arch_com_06_family_relocation_adaptation', 'COMMON', 'CHILDHOOD_FAMILY', 'HOUSEHOLD_SCOPE', 6, 18, undefined, undefined, undefined, undefined, 'PARENT', false,
    'การปรับตัวของครอบครัวในสภาพแวดล้อมใหม่',
    'ครอบครัวของคุณต้องจัดระเบียบวิถีชีวิตใหม่ใน {locationName} เพื่อให้สอดคล้องกับโอกาสงานและความปลอดภัย',
    '{actorName} ต้องการให้สมาชิกทุกคนปรับตัวและสร้างความคุ้นเคยกับผู้คนในละแวกบ้าน',
    'คุณมีโอกาสออกสำรวจพื้นที่ ช่วยจัดระบบในบ้าน หรือทำความรู้จักเพื่อนบ้านใหม่',
    'การปรับตัวที่ดีช่วยให้ครอบครัวตั้งหลักได้ไวและเปิดโอกาสพบผู้คนใหม่ๆ',
    ['cbp_01_curious_observation', 'cbp_03_family_heartfelt_support', 'cbp_05_peer_collaborative_project', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_03_family_bond_support_return'], 2, 24, 'ONCE_PER_CHARACTER', ['family', 'adaptation', 'environment']],
  ['arch_com_07_childhood_promise_pact', 'COMMON', 'CHILDHOOD_FAMILY', 'CHARACTER_SCOPE', 8, 15, undefined, undefined, undefined, undefined, 'CHILDHOOD_FRIEND', true,
    'คำสัญญาวัยเยาว์กับเพื่อนสนิท',
    'คุณและ {actorName} นั่งพูดคุยถึงความฝันและเส้นทางที่อยากไปให้ถึงเมื่อเติบโตเป็นผู้ใหญ่',
    '{actorName} อยากรู้ว่าเมื่อเวลาผ่านไปทั้งคู่จะยังคอยช่วยเหลือและเดินตามความฝันร่วมกันหรือไม่',
    'คุณสามารถให้คำมั่นสัญญาที่จะเกื้อกูลกัน ร่วมกันฝึกฝนตั้งแต่วันนี้ หรือให้กำลังใจกันตามความจริง',
    'คำสัญญาในวัยเยาว์จะถูกบันทึกไว้ในความทรงจำและส่งผลเมื่อทั้งคู่เติบโตขึ้นในอนาคต',
    ['cbp_05_peer_collaborative_project', 'cbp_02_disciplined_practice', 'cbp_03_family_heartfelt_support', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_05_peer_project_recognition', 'fup_42_childhood_friend_adult_reunion'], 2, 36, 'ONCE_PER_CHARACTER', ['childhood', 'friendship', 'promise']],
  ['arch_com_08_neighborhood_elder_lesson', 'COMMON', 'CHILDHOOD_FAMILY', 'CHARACTER_SCOPE', 7, 16, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'บทเรียนชีวิตจากผู้อาวุโสในชุมชน',
    '{actorName} ผู้ผ่านร้อนผ่านหนาวใน {locationName} มานาน กำลังซ่อมแซมอุปกรณ์และเล่าเรื่องราวในอดีตให้ฟัง',
    '{actorName} ต้องการถ่ายทอดข้อคิดเรื่องความไม่ประมาทและการสังเกตคนให้เด็กรุ่นใหม่',
    'คุณสามารถเข้าไปช่วยงานพร้อมซักถามเชิงลึก จดจำหลักคิดสำคัญ หรือขอตัวไปทำภารกิจอื่น',
    'เกร็ดความรู้จากผู้มีประสบการณ์จริงช่วยให้คุณอ่านสถานการณ์ในอนาคตได้เฉียบคมขึ้น',
    ['cbp_04_seek_mentor_guidance', 'cbp_01_curious_observation', 'cbp_03_family_heartfelt_support', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_04_mentor_special_assignment'], 1, 24, 'NONE', ['childhood', 'elder', 'wisdom']],

  // Education & Growth (6)
  ['arch_com_09_mentor_special_project', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 11, 25, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'โจทย์ทดสอบพิเศษจากอาจารย์ที่ปรึกษา',
    '{actorName} มอบหมายโจทย์วิเคราะห์และปฏิบัติจริงที่มีความซับซ้อนกว่าบทเรียนทั่วไปให้คุณ',
    '{actorName} ต้องการประเมินว่าคุณพร้อมสำหรับการเรียนรู้ขั้นสูงและการรับผิดชอบงานจริงหรือยัง',
    'คุณต้องเลือกระหว่างทุ่มเทค้นคว้าด้วยตนเอง ขอคำปรึกษาเชิงลึก หรือทำงานร่วมกับเพื่อนร่วมชั้น',
    'ผลลัพธ์ของโจทย์นี้เป็นใบเบิกทางสู่ทุนการศึกษา การฝึกงาน และความไว้วางใจจากอาจารย์',
    ['cbp_04_seek_mentor_guidance', 'cbp_02_disciplined_practice', 'cbp_05_peer_collaborative_project', 'cbp_07_cautious_background_research'],
    ['fup_04_mentor_special_assignment', 'fup_02_consistent_practice_unlocks_breakthrough'], 2, 18, 'NONE', ['education', 'mentor', 'project']],
  ['arch_com_10_vocational_apprenticeship', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 14, 26, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'การฝึกงานภาคปฏิบัติในสถานประกอบการจริง',
    '{actorName} เปิดโอกาสให้คุณเข้าเรียนรู้ระบบงานจริงในสายงานที่ต้องอาศัยความแม่นยำและความรับผิดชอบ',
    '{actorName} ต้องการคัดเลือกคนรุ่นใหม่ที่ลงมือทำงานได้จริง ไม่ใช่รู้เพียงทฤษฎี',
    'คุณต้องรับมือกับงานที่มีกำหนดเวลาชัดเจนและมาตรฐานการตรวจสอบที่เข้มงวด',
    'หากทำได้ดี คุณจะได้ทั้งประสบการณ์วิชาชีพ ค่าตอบแทน และโอกาสบรรจุงานในอนาคต',
    ['cbp_09_career_practical_application', 'cbp_04_seek_mentor_guidance', 'cbp_02_disciplined_practice', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_08_career_promotion_or_headhunt', 'fup_04_mentor_special_assignment'], 2, 18, 'NONE', ['education', 'apprenticeship', 'career']],
  ['arch_com_11_self_taught_breakthrough', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 12, 45, undefined, undefined, undefined, undefined, 'FRIEND', true,
    'จุดเปลี่ยนจากการค้นคว้าและฝึกฝนด้วยตนเอง',
    'หลังจากทบทวนบันทึกและฝึกซ้ำมาหลายเดือน คุณเริ่มมองเห็นความเชื่อมโยงของหลักการที่เคยติดขัด',
    '{actorName} สังเกตเห็นความก้าวหน้าของคุณและเข้ามาแลกเปลี่ยนมุมมอง',
    'คุณสามารถทดลองสรุปเป็นแนวทางเฉพาะตัว ทดสอบภาคปฏิบัติทันที หรือลงทุนค้นคว้าเชิงลึกต่อ',
    'การตกผลึกความเข้าใจด้วยตนเองจะยกระดับความชำนาญและปูทางสู่การคิดค้นเทคนิคเฉพาะตัว',
    ['cbp_02_disciplined_practice', 'cbp_19_technical_research_experiment', 'cbp_05_peer_collaborative_project', 'cbp_07_cautious_background_research'],
    ['fup_02_consistent_practice_unlocks_breakthrough', 'fup_18_research_publication_or_patent'], 2, 18, 'NONE', ['education', 'breakthrough', 'self_taught']],
  ['arch_com_12_scholarship_and_mentor_trial', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 13, 24, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'การคัดเลือกผู้รับทุนและศิษย์สายตรง',
    '{actorName} จัดการประเมินรอบสำคัญเพื่อเฟ้นหาผู้ที่มีความมุ่งมั่นและพื้นฐานแน่นที่สุด',
    '{actorName} ต้องการมอบทรัพยากรและเวลาสอนพิเศษให้คนที่พร้อมนำความรู้ไปใช้ให้เกิดประโยชน์จริง',
    'การคัดเลือกวัดทั้งความเข้าใจเชิงลึก การแก้ปัญหาเฉพาะหน้า และทัศนคติต่อเพื่อนร่วมงาน',
    'ผู้ที่ผ่านการคัดเลือกจะได้รับการสนับสนุนทรัพยากรและเครือข่ายวิชาการระยะยาว',
    ['cbp_04_seek_mentor_guidance', 'cbp_02_disciplined_practice', 'cbp_07_cautious_background_research', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_04_mentor_special_assignment', 'fup_43_scholarship_laureate_network'], 3, 24, 'ONCE_PER_CHARACTER', ['education', 'scholarship', 'mentor']],
  ['arch_com_13_research_hypothesis_test', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 15, 65, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การทดสอบสมมติฐานและบันทึกผลเชิงประจักษ์',
    'คุณและ {actorName} พบจุดที่น่าสนใจในการทดลองซึ่งอาจนำไปสู่การปรับปรุงวิธีการทำงานแบบเดิม',
    '{actorName} ต้องการพิสูจน์สมมติฐานด้วยข้อมูลที่ตรวจสอบซ้ำได้จริง',
    'การเดินหน้าทดลองต้องใช้งบประมาณ เวลา และความละเอียดในการควบคุมตัวแปร',
    'หากพิสูจน์สำเร็จ ผลงานนี้จะสร้างชื่อเสียงทางวิชาการและเพิ่มแต้มวิจัยสำหรับพัฒนาวิชาใหม่',
    ['cbp_19_technical_research_experiment', 'cbp_07_cautious_background_research', 'cbp_05_peer_collaborative_project', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_18_research_publication_or_patent', 'fup_07_due_diligence_reveals_opportunity'], 2, 15, 'NONE', ['education', 'research', 'experiment']],
  ['arch_com_14_graduation_path_choice', 'COMMON', 'EDUCATION_GROWTH', 'CHARACTER_SCOPE', 17, 23, undefined, undefined, undefined, undefined, 'MENTOR', false,
    'ก้าวสำคัญหลังจบการศึกษาระดับพื้นฐาน',
    'เมื่อสิ้นสุดช่วงการเรียนรู้พื้นฐาน {actorName} ได้เรียกคุณมาพูดคุยถึงแผนการดำเนินชีวิตในก้าวต่อไป',
    '{actorName} อยากให้คุณเลือกเส้นทางที่สอดคล้องกับความถนัดและเป้าหมายชีวิตจริงของตนเอง',
    'คุณต้องตัดสินใจว่าจะมุ่งเน้นการทำงานสร้างฐานะ การค้นคว้าวิจัยขั้นสูง หรือการฝึกฝนความเชี่ยวชาญเฉพาะทาง',
    'การตัดสินใจในช่วงเปลี่ยนผ่านสู่วัยผู้ใหญ่จะกำหนดบทชีวิตใหม่และโอกาสอาชีพที่เปิดกว้างขึ้น',
    ['cbp_09_career_practical_application', 'cbp_04_seek_mentor_guidance', 'cbp_10_career_pivot_retraining', 'cbp_07_cautious_background_research'],
    ['fup_08_career_promotion_or_headhunt', 'fup_09_cross_domain_career_breakthrough'], 3, 36, 'ONCE_PER_CHARACTER', ['education', 'graduation', 'turning_point']],

  // Friendship & Relationships (6)
  ['arch_com_15_shared_passion_new_friend', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'CHARACTER_SCOPE', 10, 60, undefined, undefined, undefined, undefined, 'FRIEND', true,
    'มิตรภาพใหม่จากความสนใจร่วมกัน',
    'ในขณะที่ทำกิจกรรมใน {locationName} คุณได้พบกับ {actorName} ที่กำลังศึกษาและฝึกฝนในแนวทางใกล้เคียงกัน',
    '{actorName} ประทับใจในความตั้งใจของคุณและอยากแลกเปลี่ยนประสบการณ์ด้วย',
    'คุณสามารถชวนทำโปรเจกต์ร่วมกัน แลกเปลี่ยนเทคนิคการฝึก หรือพูดคุยทำความรู้จักตามปกติ',
    'เพื่อนที่มีเป้าหมายสอดคล้องกันอาจกลายเป็นพันธมิตรสำคัญในสายอาชีพหรือการผจญภัยในอนาคต',
    ['cbp_05_peer_collaborative_project', 'cbp_01_curious_observation', 'cbp_02_disciplined_practice', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_05_peer_project_recognition'], 1, 15, 'NONE', ['friendship', 'social', 'network']],
  ['arch_com_16_friendly_rivalry_challenge', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'CHARACTER_SCOPE', 12, 50, undefined, undefined, undefined, undefined, 'RIVAL', true,
    'คำท้าพิสูจน์ฝีมือจากคู่แข่งที่ยอมรับในตัวคุณ',
    '{actorName} ซึ่งติดตามผลงานของคุณมาตลอด ได้เข้ามาขอวัดผลความก้าวหน้าอย่างตรงไปตรงมา',
    '{actorName} ต้องการพิสูจน์ว่าแนวทางการฝึกของใครมีประสิทธิภาพมากกว่ากันในสถานการณ์จริง',
    'คุณสามารถตอบรับการประลองฝีมือ เสนอโจทย์ทำงานร่วมกันเพื่อเทียบผลลัพธ์ หรือปฏิเสธอย่างสุภาพ',
    'การแข่งขันที่สร้างสรรค์ช่วยกระตุ้นให้ทั้งสองฝ่ายก้าวข้ามขีดจำกัดและสร้างความเคารพซึ่งกันและกัน',
    ['cbp_02_disciplined_practice', 'cbp_09_career_practical_application', 'cbp_05_peer_collaborative_project', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_02_consistent_practice_unlocks_breakthrough', 'fup_44_rival_mutual_respect_alliance'], 2, 18, 'NONE', ['rivalry', 'competition', 'growth']],
  ['arch_com_17_crisis_of_trust_between_friends', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'CHARACTER_SCOPE', 14, 65, undefined, undefined, undefined, undefined, 'FRIEND', false,
    'บททดสอบความเชื่อใจเมื่อเกิดความเข้าใจคลาดเคลื่อน',
    'ข่าวลือและความคลาดเคลื่อนในการประสานงานทำให้ {actorName} เริ่มไม่แน่ใจในจุดยืนของคุณ',
    '{actorName} กังวลว่าผลประโยชน์หรือแรงกดดันภายนอกจะทำให้มิตรภาพเปลี่ยนไป',
    'คุณต้องเลือกระหว่างนำหลักฐานและข้อเท็จจริงมาเปิดใจคุยกันตรงๆ ใช้คนกลางช่วยไกล่เกลี่ย หรือปล่อยให้เวลาพิสูจน์',
    'การรับมือกับวิกฤตความเชื่อใจจะชี้ชะตาว่ามิตรภาพนี้จะแน่นแฟ้นยิ่งกว่าเดิมหรือค่อยๆ ห่างเหิน',
    ['cbp_18_civic_mediation_compromise', 'cbp_07_cautious_background_research', 'cbp_03_family_heartfelt_support', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_17_mediator_invited_to_council', 'fup_45_restored_trust_deep_loyalty'], 2, 18, 'NONE', ['friendship', 'trust', 'conflict']],
  ['arch_com_18_old_friend_reunion_venture', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'CHARACTER_SCOPE', 18, 65, undefined, undefined, undefined, undefined, 'FRIEND', false,
    'การกลับมาพบเพื่อนเก่าพร้อมข้อเสนอความร่วมมือ',
    '{actorName} ที่เคยร่วมทางกันมาก่อนได้สั่งสมประสบการณ์ในสายงานของตน และกลับมาพบคุณอีกครั้ง',
    '{actorName} เชื่อว่าหากนำความถนัดของคุณและเขามารวมกัน จะสร้างผลงานหรือกิจการที่โดดเด่นได้',
    'เขาเสนอแผนงานร่วมที่ต้องตัดสินใจว่าจะร่วมลงทุน ร่วมวางแผนเป็นที่ปรึกษา หรือร่วมมือเฉพาะกิจ',
    'การต่อยอดมิตรภาพสู่ความร่วมมือจริงอาจเปิดเส้นทางรายได้และโครงการระยะยาว',
    ['cbp_05_peer_collaborative_project', 'cbp_11_invest_cash_for_equity', 'cbp_12_advise_business_without_capital', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_05_peer_project_recognition', 'fup_10_venture_dividend_or_expansion'], 2, 20, 'NONE', ['friendship', 'reunion', 'venture']],
  ['arch_com_19_sponsored_friend_academic_return', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'CHARACTER_SCOPE', 14, 55, undefined, undefined, undefined, undefined, 'FRIEND', false,
    'เพื่อนที่ขาดแคลนทุนศึกษาและโอกาสการช่วยเหลือ',
    '{actorName} มีความสามารถและความขยันสูง แต่กำลังเผชิญปัญหาขาดแคลนทุนทรัพย์สำหรับศึกษาต่อและวิจัย',
    '{actorName} ไม่กล้าเอ่ยปากขอความช่วยเหลือโดยตรง แต่กำลังพยายามหางานพิเศษทำเพิ่มอย่างหนัก',
    'คุณสามารถมอบทุนสนับสนุนการศึกษา ชวนทำงานวิจัยร่วมกันเพื่อแบ่งรายได้ หรือช่วยวางแผนลดค่าใช้จ่าย',
    'น้ำใจที่คุณมอบให้ในยามยากจะช่วยให้เพื่อนเติบโตในสายวิชาการและพร้อมกลับมาเกื้อกูลคุณในอนาคต',
    ['cbp_06_sponsor_friend_education', 'cbp_05_peer_collaborative_project', 'cbp_12_advise_business_without_capital', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_06_sponsored_friend_becomes_researcher'], 2, 24, 'NONE', ['friendship', 'sponsorship', 'butterfly']],
  ['arch_com_20_family_milestone_commitment', 'COMMON', 'FRIENDSHIP_RELATIONSHIPS', 'HOUSEHOLD_SCOPE', 20, 65, undefined, undefined, undefined, undefined, 'PARTNER', true,
    'ก้าวสำคัญของความสัมพันธ์และการวางแผนอนาคตร่วมกัน',
    'คุณและ {actorName} ได้พูดคุยกันอย่างจริงจังเกี่ยวกับการสร้างความมั่นคงของครอบครัวและเป้าหมายระยะยาว',
    '{actorName} ต้องการความชัดเจนในการจัดสรรเวลา ทรัพยากร และความรับผิดชอบร่วมกัน',
    'คุณสามารถวางแผนสร้างรากฐานครอบครัวร่วมกัน ทุ่มเทสร้างความมั่นคงทางการเงิน หรือจัดสมดุลงานกับชีวิตคู่',
    'ความมั่นคงของชีวิตคู่เป็นรากฐานสำคัญของการสร้างครอบครัวและการสืบทอดมรดกสู่รุ่นลูกหลาน',
    ['cbp_03_family_heartfelt_support', 'cbp_14_restructure_debt_and_recover', 'cbp_09_career_practical_application', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_03_family_bond_support_return', 'fup_41_household_financial_stability'], 3, 24, 'NONE', ['relationship', 'partner', 'household']],

  // Career & Opportunities (6)
  ['arch_com_21_career_promotion_responsibility', 'COMMON', 'CAREER_OPPORTUNITY', 'CHARACTER_SCOPE', 18, 65, undefined, undefined, undefined, undefined, 'MANAGER', true,
    'โอกาสรับผิดชอบงานสำคัญเพื่อประเมินเลื่อนระดับ',
    '{actorName} กำลังพิจารณาผู้ที่จะมารับผิดชอบโครงการหลักของหน่วยงานใน {locationName}',
    '{actorName} ต้องการคนที่สามารถแก้ปัญหาหน้างานและประสานงานทีมได้อย่างไม่บกพร่อง',
    'คุณได้รับข้อเสนอให้เป็นหัวหน้างานชิ้นนี้ ซึ่งมาพร้อมกับผลตอบแทนที่สูงขึ้นและภาระความรับผิดชอบที่มากขึ้น',
    'ความสำเร็จในงานนี้จะยกระดับตำแหน่ง รายได้ และอำนาจการตัดสินใจในสายอาชีพของคุณ',
    ['cbp_09_career_practical_application', 'cbp_16_organization_authority_directive', 'cbp_07_cautious_background_research', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_08_career_promotion_or_headhunt', 'fup_15_organization_prestige_growth'], 3, 18, 'NONE', ['career', 'promotion', 'leadership']],
  ['arch_com_22_career_crossroads_pivot', 'COMMON', 'CAREER_OPPORTUNITY', 'CHARACTER_SCOPE', 18, 60, undefined, undefined, undefined, undefined, 'COLLEAGUE', true,
    'ทางแยกสายอาชีพและข้อเสนอจากสายงานใหม่',
    'การเปลี่ยนแปลงของความต้องการในเมืองทำให้ {actorName} นำข้อมูลโอกาสในสายงานใหม่มาปรึกษาคุณ',
    '{actorName} เห็นว่าทักษะเดิมของคุณสามารถนำไปต่อยอดในสายงานที่กำลังเติบโตได้',
    'คุณต้องชั่งน้ำหนักระหว่างการยึดมั่นสร้างความเชี่ยวชาญในสายเดิม หรือการเรียนรู้ปรับตัวสู่บทบาทใหม่',
    'การเลือกทิศทางอาชีพในช่วงหัวเลี้ยวหัวต่อจะเปลี่ยนโครงสร้างรายได้และเครือข่ายสังคมของคุณ',
    ['cbp_10_career_pivot_retraining', 'cbp_09_career_practical_application', 'cbp_07_cautious_background_research', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_09_cross_domain_career_breakthrough', 'fup_08_career_promotion_or_headhunt'], 3, 24, 'NONE', ['career', 'pivot', 'opportunity']],
  ['arch_com_23_contract_terms_negotiation', 'COMMON', 'CAREER_OPPORTUNITY', 'CHARACTER_SCOPE', 17, 68, undefined, undefined, undefined, undefined, 'CUSTOMER', true,
    'การเจรจาเงื่อนไขสัญญาจ้างและขอบเขตงาน',
    '{actorName} ต้องการว่าจ้างคุณในงานที่มีมูลค่าสูง แต่มีข้อกำหนดเรื่องระยะเวลาและการรับประกันที่เข้มงวด',
    '{actorName} ต้องการความคุ้มค่าสูงสุดภายใต้กรอบงบประมาณที่เขามี',
    'คุณสามารถตรวจสอบรายละเอียดเพื่อเจรจาปรับเงื่อนไขให้เป็นธรรม ลงมือทำให้เห็นคุณภาพก่อน หรือปฏิเสธหากเงื่อนไขไม่คุ้ม',
    'ข้อตกลงที่ได้จากการเจรจาจะส่งผลต่อทั้งผลตอบแทนตัวเงินและภาระความเครียดระหว่างดำเนินงาน',
    ['cbp_07_cautious_background_research', 'cbp_18_civic_mediation_compromise', 'cbp_09_career_practical_application', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_07_due_diligence_reveals_opportunity', 'fup_08_career_promotion_or_headhunt'], 2, 15, 'NONE', ['career', 'contract', 'negotiation']],
  ['arch_com_24_specialist_consulting_request', 'COMMON', 'CAREER_OPPORTUNITY', 'CHARACTER_SCOPE', 20, 70, undefined, undefined, undefined, undefined, 'CUSTOMER', true,
    'คำเชิญให้เป็นที่ปรึกษาเฉพาะทางแก้ปัญหาซับซ้อน',
    'ชื่อเสียงและประวัติการทำงานของคุณทำให้ {actorName} เดินทางมาขอคำปรึกษาในการแก้ปัญหาคอขวดของงาน',
    '{actorName} ต้องการผู้เชี่ยวชาญที่มองเห็นต้นตอของปัญหาและวางแนวทางแก้ไขที่นำไปใช้ได้ทันที',
    'คุณสามารถเข้าไปวางระบบให้โดยตรง ลงมือสาธิตการแก้ปัญหา หรือใช้หลักสูตรวิชาที่คุณเชี่ยวชาญเข้าจัดการ',
    'การแก้ปัญหาสำเร็จจะเพิ่มค่าตอบแทนพิเศษและขยายเครือข่ายลูกค้าที่บอกต่อชื่อเสียงของคุณ',
    ['cbp_12_advise_business_without_capital', 'cbp_09_career_practical_application', 'cbp_20_power_school_curriculum_application', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_11_advisory_referral_network', 'fup_08_career_promotion_or_headhunt'], 2, 15, 'NONE', ['career', 'consulting', 'specialist']],
  ['arch_com_25_workplace_conflict_mediation', 'COMMON', 'CAREER_OPPORTUNITY', 'ORGANIZATION_SCOPE', 18, 65, undefined, undefined, undefined, undefined, 'COLLEAGUE', true,
    'ความขัดแย้งในการประสานงานระหว่างฝ่าย',
    'ความเห็นที่ไม่ตรงกันเรื่องการจัดสรรทรัพยากรและลำดับความสำคัญของงานทำให้ทีมของ {actorName} ชะงักงัน',
    '{actorName} ต้องการให้ฝ่ายของตนได้รับการจัดสรรทรัพยากรก่อนเพื่อให้ทันกำหนดส่งมอบ',
    'คุณสามารถเปิดโต๊ะไกล่เกลี่ยด้วยข้อมูลจริง ใช้อำนาจบริหารจัดระเบียบใหม่ หรือลงมือช่วยงานส่วนที่ติดขัด',
    'การคลี่คลายปัญหาในที่ทำงานช่วยรักษาประสิทธิภาพขององค์กรและสร้างบารมีในฐานะผู้นำ',
    ['cbp_18_civic_mediation_compromise', 'cbp_16_organization_authority_directive', 'cbp_09_career_practical_application', 'cbp_07_cautious_background_research'],
    ['fup_17_mediator_invited_to_council', 'fup_15_organization_prestige_growth'], 2, 15, 'NONE', ['career', 'mediation', 'organization']],
  ['arch_com_26_ethical_professional_dilemma', 'COMMON', 'CAREER_OPPORTUNITY', 'CHARACTER_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'MANAGER', true,
    'บททดสอบจรรยาบรรณและมาตรฐานวิชาชีพ',
    '{actorName} เสนอทางลัดในการส่งมอบงานที่ช่วยประหยัดต้นทุนระยะสั้น แต่อาจลดทอนความคงทนและมาตรฐานความปลอดภัย',
    '{actorName} กำลังถูกกดดันจากกำหนดเวลาและต้องการปิดงานให้เร็วที่สุด',
    'คุณต้องเลือกระหว่างยืนยันรักษามาตรฐานวิชาชีพพร้อมเสนอแผนแก้ไขที่ถูกต้อง ตรวจสอบข้อมูลความเสี่ยงให้เห็นชัด หรือถอนตัวจากส่วนงานที่ไม่โปร่งใส',
    'จุดยืนทางจรรยาบรรณของคุณจะส่งผลต่อความน่าเชื่อถือระยะยาวและชื่อเสียงในวงการ',
    ['cbp_07_cautious_background_research', 'cbp_09_career_practical_application', 'cbp_18_civic_mediation_compromise', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_07_due_diligence_reveals_opportunity', 'fup_46_integrity_reputation_reward'], 3, 24, 'NONE', ['career', 'ethics', 'reputation']],

  // Business & Finance (4)
  ['arch_com_27_joint_venture_investment', 'COMMON', 'BUSINESS_ECONOMY', 'HOUSEHOLD_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'PARTNER', true,
    'ข้อเสนอร่วมทุนขยายกิจการการค้าและบริการ',
    '{actorName} นำแผนการขยายกิจการใน {locationName} ที่มีความต้องการของตลาดชัดเจนมานำเสนอ',
    '{actorName} มีความเชี่ยวชาญหน้างานแต่ต้องการหุ้นส่วนที่มีทุนทรัพย์หรือระบบบริหารจัดการที่แข็งแกร่ง',
    'คุณสามารถเลือกลงทุนด้วยเงินสดแลกสัดส่วนหุ้น ร่วมเป็นที่ปรึกษาวางระบบโดยไม่ลงเงิน หรือเชื่อมโยงกับกิจการที่คุณมีอยู่',
    'การตัดสินใจทางธุรกิจที่รอบคอบจะสร้างแหล่งรายได้ต่อเนื่องให้ตัวคุณและตระกูล',
    ['cbp_11_invest_cash_for_equity', 'cbp_12_advise_business_without_capital', 'cbp_13_leverage_existing_business_supply', 'cbp_07_cautious_background_research'],
    ['fup_10_venture_dividend_or_expansion', 'fup_11_advisory_referral_network', 'fup_12_supply_chain_expansion_contract'], 3, 18, 'NONE', ['business', 'investment', 'economy']],
  ['arch_com_28_supply_chain_bottleneck', 'COMMON', 'BUSINESS_ECONOMY', 'HOUSEHOLD_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'CUSTOMER', true,
    'ภาวะคอขวดของวัตถุดิบและต้นทุนขนส่งที่พุ่งสูง',
    'การขนส่งสินค้าในภูมิภาคเกิดความล่าช้า ทำให้ {actorName} และผู้ประกอบการในพื้นที่ประสบปัญหาขาดแคลนวัตถุดิบ',
    '{actorName} ต้องการหาพันธมิตรที่สามารถจัดหาเส้นทางสำรองหรือปรับโครงสร้างการส่งมอบได้',
    'คุณสามารถใช้เครือข่ายกิจการของตนเข้าเชื่อมโยง เจรจาปรับสัญญาการส่งมอบ หรือวิเคราะห์หาแหล่งวัตถุดิบทดแทน',
    'ผู้ที่แก้ปัญหาห่วงโซ่อุปทานได้ในยามวิกฤตจะก้าวขึ้นมาเป็นผู้เล่นหลักในตลาดท้องถิ่น',
    ['cbp_13_leverage_existing_business_supply', 'cbp_12_advise_business_without_capital', 'cbp_07_cautious_background_research', 'cbp_18_civic_mediation_compromise'],
    ['fup_12_supply_chain_expansion_contract', 'fup_07_due_diligence_reveals_opportunity'], 3, 18, 'NONE', ['business', 'supply_chain', 'economy']],
  ['arch_com_29_market_shift_adaptation', 'COMMON', 'BUSINESS_ECONOMY', 'HOUSEHOLD_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'COLLEAGUE', true,
    'การปรับตัวรับความเปลี่ยนแปลงของตลาดและค่าครองชีพ',
    'ราคาสินค้าและพฤติกรรมผู้ซื้อใน {locationName} เปลี่ยนแปลงไปตามสถานการณ์โลก โดย {actorName} ได้นำข้อมูลตลาดล่าสุดมาแลกเปลี่ยน',
    '{actorName} ต้องการปรับรูปแบบสินค้าและบริการให้ตอบโจทย์ความต้องการใหม่ก่อนคู่แข่ง',
    'คุณสามารถร่วมลงทุนปรับปรุงสายการผลิต ปรับทักษะเข้าสู่ตลาดใหม่ หรือจัดระเบียบโครงสร้างต้นทุนเพื่อลดความเสี่ยง',
    'การอ่านทิศทางตลาดและปรับตัวทันท่วงทีช่วยปกป้องทรัพย์สินและสร้างโอกาสเติบโตใหม่',
    ['cbp_12_advise_business_without_capital', 'cbp_10_career_pivot_retraining', 'cbp_11_invest_cash_for_equity', 'cbp_14_restructure_debt_and_recover'],
    ['fup_11_advisory_referral_network', 'fup_09_cross_domain_career_breakthrough'], 2, 18, 'NONE', ['business', 'market', 'adaptation']],
  ['arch_com_30_financial_debt_restructuring', 'COMMON', 'BUSINESS_ECONOMY', 'HOUSEHOLD_SCOPE', 18, 72, undefined, undefined, undefined, undefined, 'PARENT', false,
    'การจัดระเบียบงบดุลและสร้างภูมิคุ้มกันทางการเงิน',
    'เมื่อตรวจสอบบัญชีรายรับรายจ่ายและภาระผูกพันระยะยาว คุณพบจุดที่ควรปรับโครงสร้างเพื่อความมั่นคงของครัวเรือน',
    '{actorName} เห็นด้วยว่าควรวางแผนสำรองสภาพคล่องไว้รับมือเหตุไม่คาดฝัน',
    'คุณสามารถดำเนินการปรับโครงสร้างรายจ่าย ตรวจสอบสัญญาทางการเงินทั้งหมด หรือสร้างรายได้เสริมจากความเชี่ยวชาญ',
    'วินัยทางการเงินที่รัดกุมช่วยให้ครอบครัวผ่านพ้นช่วงเศรษฐกิจผันผวนได้โดยไม่สะดุด',
    ['cbp_14_restructure_debt_and_recover', 'cbp_07_cautious_background_research', 'cbp_09_career_practical_application', 'cbp_12_advise_business_without_capital'],
    ['fup_13_comeback_after_recovery', 'fup_41_household_financial_stability'], 2, 18, 'NONE', ['business', 'finance', 'household']],

  // Recovery & Problem Solving (4)
  ['arch_com_31_health_burnout_warning', 'COMMON', 'RECOVERY_RESILIENCE', 'CHARACTER_SCOPE', 15, 75, undefined, undefined, undefined, undefined, 'PARTNER', false,
    'สัญญาณเตือนจากร่างกายและความเหนื่อยล้าสะสม',
    'การโหมงานและฝึกฝนอย่างต่อเนื่องทำให้ร่างกายของคุณเริ่มส่งสัญญาณเตือนเรื่องความอ่อนล้า โดย {actorName} สังเกตเห็นและแสดงความห่วงใย',
    '{actorName} ไม่อยากให้คุณฝืนตัวเองจนล้มป่วยหนักและเสียโอกาสระยะยาว',
    'คุณต้องเลือกระหว่างการจัดตารางพักฟื้นและปรับสมดุลชีวิต ใช้วิชาการแพทย์/ฟื้นฟูดูแลร่างกาย หรือขอให้คนในครอบครัวช่วยแบ่งเบาภาระ',
    'การดูแลรักษาสุขภาพและสภาพจิตใจให้กลับมาแข็งแรงเป็นพื้นฐานสำคัญของการก้าวเดินต่อไปอย่างยั่งยืน',
    ['cbp_14_restructure_debt_and_recover', 'cbp_17_medical_first_aid_intervention', 'cbp_03_family_heartfelt_support', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_13_comeback_after_recovery', 'fup_16_patient_gratitude_return'], 2, 15, 'NONE', ['recovery', 'health', 'balance']],
  ['arch_com_32_family_emergency_aid', 'COMMON', 'RECOVERY_RESILIENCE', 'HOUSEHOLD_SCOPE', 14, 75, undefined, undefined, undefined, undefined, 'PARENT', false,
    'เหตุฉุกเฉินในครอบครัวที่ต้องรวมพลังแก้ไข',
    'เกิดเหตุขัดข้องกะทันหันในบ้านที่ต้องใช้ทั้งการตัดสินใจที่รวดเร็วและการดูแลสภาพจิตใจของ {actorName}',
    '{actorName} พยายามตั้งสติแก้ไขสถานการณ์แต่ต้องการกำลังหลักเข้ามาช่วยประคอง',
    'คุณสามารถเข้าไปดูแลปฐมพยาบาลและช่วยเหลือทันที จัดสรรทรัพยากรแก้ปัญหาอย่างเป็นระบบ หรือเจรจาผ่อนปรนภาระที่เกี่ยวข้อง',
    'การยืนหยัดเคียงข้างครอบครัวในยามวิกฤตจะสร้างความผูกพันและความเข้มแข็งให้ตระกูล',
    ['cbp_03_family_heartfelt_support', 'cbp_17_medical_first_aid_intervention', 'cbp_14_restructure_debt_and_recover', 'cbp_18_civic_mediation_compromise'],
    ['fup_03_family_bond_support_return', 'fup_13_comeback_after_recovery'], 3, 18, 'NONE', ['recovery', 'family', 'emergency']],
  ['arch_com_33_reputation_clearing_effort', 'COMMON', 'RECOVERY_RESILIENCE', 'CHARACTER_SCOPE', 16, 70, undefined, undefined, undefined, undefined, 'COLLEAGUE', true,
    'การพิสูจน์ความจริงเพื่อกู้คืนความเชื่อมั่น',
    'เกิดความเข้าใจผิดในวงสังคมเกี่ยวกับผลงานและการตัดสินใจที่ผ่านมาของคุณ โดย {actorName} นำข่าวสารมาแจ้งให้ทราบ',
    '{actorName} แนะนำให้คุณชี้แจงข้อเท็จจริงก่อนที่ความเข้าใจผิดจะขยายวงกว้าง',
    'คุณสามารถรวบรวมหลักฐานและข้อมูลจริงมาเปิดเผย ลงมือสร้างผลงานที่พิสูจน์คุณภาพให้เห็นประจักษ์ หรือเปิดเวทีเจรจาทำความเข้าใจ',
    'การกู้คืนชื่อเสียงด้วยความจริงและผลงานจะเปลี่ยนวิกฤตศรัทธาให้กลายเป็นการยอมรับที่มั่นคงกว่าเดิม',
    ['cbp_07_cautious_background_research', 'cbp_09_career_practical_application', 'cbp_18_civic_mediation_compromise', 'cbp_14_restructure_debt_and_recover'],
    ['fup_07_due_diligence_reveals_opportunity', 'fup_46_integrity_reputation_reward'], 3, 18, 'NONE', ['recovery', 'reputation', 'truth']],
  ['arch_com_34_rebuilding_after_setback', 'COMMON', 'RECOVERY_RESILIENCE', 'CHARACTER_SCOPE', 16, 72, undefined, undefined, undefined, undefined, 'MENTOR', false,
    'การตั้งหลักและสร้างโอกาสใหม่หลังผ่านความผิดพลาด',
    'หลังผ่านเหตุการณ์ที่ไม่เป็นไปตามแผน คุณได้นั่งทบทวนบทเรียนร่วมกับ {actorName} เพื่อวางก้าวต่อไป',
    '{actorName} ย้ำว่าความล้มเหลวเป็นเพียงข้อมูลสำคัญที่จะช่วยให้การลงมือครั้งต่อไปแม่นยำขึ้น',
    'คุณสามารถจัดระเบียบแผนชีวิตใหม่ทั้งหมด นำบทเรียนมาฝึกฝนแก้ไขจุดอ่อน หรือปรับทิศทางสายงานให้เหมาะกับสถานการณ์จริง',
    'คนที่สามารถเรียนรู้จากความผิดพลาดและลุกขึ้นตั้งหลักใหม่ได้ จะมีความแข็งแกร่งและภูมิคุ้มกันที่เหนือกว่าเดิม',
    ['cbp_14_restructure_debt_and_recover', 'cbp_02_disciplined_practice', 'cbp_10_career_pivot_retraining', 'cbp_04_seek_mentor_guidance'],
    ['fup_13_comeback_after_recovery', 'fup_02_consistent_practice_unlocks_breakthrough'], 2, 18, 'NONE', ['recovery', 'comeback', 'resilience']],

  // Retirement & Legacy (6)
  ['arch_com_35_retirement_role_transition', 'COMMON', 'RETIREMENT_LEGACY', 'CHARACTER_SCOPE', 50, 85, undefined, undefined, undefined, undefined, 'PARTNER', false,
    'การส่งต่อภาระงานหนักและปรับบทบาทสู่ผู้ให้คำปรึกษา',
    'เมื่อก้าวเข้าสู่วัยผู้ใหญ่อาวุโส คุณและ {actorName} ได้พูดคุยถึงการลดภาระงานใช้แรงและเปลี่ยนบทบาทสู่การเป็นที่ปรึกษาและผู้ถ่ายทอดความรู้',
    '{actorName} อยากเห็นคุณใช้ประสบการณ์ที่สั่งสมมาทั้งชีวิตอย่างมีคุณค่าโดยไม่หักโหมเกินกำลังกาย',
    'คุณสามารถจัดวางระบบส่งมอบงานให้คนรุ่นหลัง เรียบเรียงบันทึกประสบการณ์ชีวิต หรือรับเป็นที่ปรึกษาอาวุโสให้องค์กร',
    'การเปลี่ยนผ่านบทบาทอย่างเหมาะสมช่วยให้คุณรักษาสุขภาพและสร้างอิทธิพลทางปัญญาในระยะยาว',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_12_advise_business_without_capital', 'cbp_14_restructure_debt_and_recover', 'cbp_16_organization_authority_directive'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_11_advisory_referral_network'], 2, 24, 'ONCE_PER_CHARACTER', ['retirement', 'legacy', 'elder']],
  ['arch_com_36_mentoring_next_generation', 'COMMON', 'RETIREMENT_LEGACY', 'DYNASTY_SCOPE', 35, 85, undefined, undefined, undefined, undefined, 'CHILD', true,
    'การเคี่ยวกรำและถ่ายทอดวิชาให้ทายาทและศิษย์รุ่นใหม่',
    '{actorName} กำลังเติบโตและเริ่มเผชิญโจทย์ชีวิตที่คล้ายกับสิ่งที่คุณเคยผ่านมาในวัยหนุ่มสาว',
    '{actorName} มองคุณเป็นแบบอย่างและต้องการคำชี้แนะในการวางรากฐานชีวิตของตนเอง',
    'คุณสามารถถ่ายทอดบทเรียนและวิชาสำคัญให้โดยตรง มอบหมายโจทย์ฝึกฝนภาคปฏิบัติ หรือพาเข้าเรียนรู้ในสำนักวิชาของตระกูล',
    'ความรู้และหลักคิดที่คุณปลูกฝังให้คนรุ่นใหม่จะกลายเป็นต้นทุนสำคัญเมื่อถึงเวลาส่งต่อรุ่น',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_20_power_school_curriculum_application', 'cbp_03_family_heartfelt_support', 'cbp_02_disciplined_practice'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_19_school_reputation_attracts_disciples'], 2, 18, 'NONE', ['legacy', 'mentoring', 'heir']],
  ['arch_com_37_family_estate_stewardship', 'COMMON', 'RETIREMENT_LEGACY', 'DYNASTY_SCOPE', 40, 85, undefined, undefined, undefined, undefined, 'CHILD', false,
    'การจัดวางระบบบริหารทรัพย์สินและกิจการของตระกูล',
    'ทรัพย์สิน กิจการ และตำราความรู้ที่คุณสั่งสมมาถึงเวลาต้องจัดทำบัญชีและโครงสร้างการดูแลร่วมกับ {actorName}',
    '{actorName} ต้องการเข้าใจระบบการบริหารจัดการทั้งหมดเพื่อให้สืบทอดได้อย่างไม่สะดุด',
    'คุณสามารถจัดตั้งระบบบริหารสินทรัพย์ตระกูล เชื่อมโยงเครือข่ายธุรกิจให้ทายาทดูแลต่อ หรือบันทึกหลักเกณฑ์การสืบทอดอย่างเป็นธรรม',
    'การจัดระบบมรดกที่ชัดเจนตั้งแต่วันนี้จะป้องกันความขัดแย้งและรักษาความมั่งคั่งของตระกูลข้ามรุ่น',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_13_leverage_existing_business_supply', 'cbp_12_advise_business_without_capital', 'cbp_14_restructure_debt_and_recover'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_47_dynasty_estate_prosperity'], 3, 24, 'NONE', ['legacy', 'estate', 'dynasty']],
  ['arch_com_38_community_stewardship_project', 'COMMON', 'RETIREMENT_LEGACY', 'WORLD_SCOPE', 40, 85, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'โครงการสาธารณประโยชน์และการวางรากฐานให้เมือง',
    '{actorName} เชิญคุณเข้าร่วมวางแผนพัฒนาโครงสร้างพื้นฐานและศูนย์การเรียนรู้ของชุมชนใน {locationName}',
    '{actorName} ต้องการอาศัยประสบการณ์และความน่าเชื่อถือของคุณในการระดมความร่วมมือจากทุกภาคส่วน',
    'คุณสามารถสนับสนุนทุนทรัพย์และแผนงาน ใช้บารมีในองค์กรช่วยขับเคลื่อน หรือช่วยไกล่เกลี่ยประสานประโยชน์ของชุมชน',
    'ผลงานสาธารณประโยชน์จะจารึกชื่อของคุณและตระกูลไว้ในประวัติศาสตร์ของเมืองอย่างยั่งยืน',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_16_organization_authority_directive', 'cbp_18_civic_mediation_compromise', 'cbp_11_invest_cash_for_equity'],
    ['fup_15_organization_prestige_growth', 'fup_17_mediator_invited_to_council'], 3, 24, 'NONE', ['legacy', 'community', 'world']],
  ['arch_com_39_school_or_craft_succession', 'COMMON', 'RETIREMENT_LEGACY', 'DYNASTY_SCOPE', 42, 85, undefined, undefined, undefined, undefined, 'STUDENT', true,
    'การวางตัวผู้สืบทอดสายวิชาและมาตรฐานสำนัก',
    '{actorName} ซึ่งฝึกฝนตามแนวทางของคุณมาอย่างยาวนาน พร้อมที่จะรับการประเมินเพื่อเป็นผู้สืบทอดหลักของสายวิชา',
    '{actorName} ตั้งใจจะรักษามาตรฐานและพัฒนาวิชาที่คุณริเริ่มไว้ให้ก้าวหน้ายิ่งขึ้น',
    'คุณสามารถจัดพิธีทดสอบและมอบตำราหลักสูตร ปรับปรุงหลักสูตรสำนักให้สมบูรณ์ หรือร่วมวิจัยต่อยอดวิชาขั้นสูงด้วยกัน',
    'การมีผู้สืบทอดที่คู่ควรทำให้วิชาและสำนักของคุณไม่สูญหายไปพร้อมกับกาลเวลา',
    ['cbp_20_power_school_curriculum_application', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_19_technical_research_experiment', 'cbp_02_disciplined_practice'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_14_heir_applies_ancestor_lesson'], 3, 24, 'NONE', ['legacy', 'school', 'succession']],
  ['arch_com_40_dynasty_archive_compilation', 'COMMON', 'RETIREMENT_LEGACY', 'DYNASTY_SCOPE', 45, 85, undefined, undefined, undefined, undefined, 'DESCENDANT', true,
    'การรวบรวมบันทึกประวัติศาสตร์ตระกูลและคัมภีร์ประจำบ้าน',
    'คุณใช้เวลาทบทวนเรื่องราวตลอดชีวิตที่ผ่านมา โดยมี {actorName} คอยช่วยจัดเรียงบันทึก เหตุการณ์สำคัญ และตำราวิชา',
    '{actorName} อยากเข้าใจที่มาของการตัดสินใจสำคัญแต่ละครั้งของบรรพบุรุษ',
    'คุณสามารถเรียบเรียงบันทึกบทเรียนชีวิตและวิชาประจำตระกูล สรุปผลการวิจัยที่ค้นพบ หรือมอบแนวทางการใช้ชีวิตให้ลูกหลาน',
    'บันทึกตระกูลที่สมบูรณ์จะส่งต่อทั้งภูมิปัญญา ชื่อเสียง และแรงบันดาลใจให้ทายาททุกรุ่นถัดไป',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_20_power_school_curriculum_application', 'cbp_03_family_heartfelt_support', 'cbp_19_technical_research_experiment'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_48_dynasty_chronicle_completed'], 3, 36, 'ONCE_PER_CHARACTER', ['legacy', 'chronicle', 'dynasty']]
];

const ISEKAI_TUPLES: ArchetypeTuple[] = [
  // Magic & Blessing (8)
  ['arch_isk_01_blessing_resonance_awakening', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 10, 45, undefined, undefined, true, undefined, 'MENTOR', true,
    'การสั่นพ้องของพรศักดิ์สิทธิ์และกระแสมานาในร่าง',
    'ระหว่างฝึกสมาธิใน {locationName} พรศักดิ์สิทธิ์และวงจรมานาในร่างของคุณเกิดการสั่นพ้องอย่างชัดเจน โดยมี {actorName} คอยสังเกตการณ์',
    '{actorName} ต้องการช่วยให้คุณจัดระเบียบกระแสมานาให้เข้ากับคุณลักษณะของพรอย่างปลอดภัย',
    'คุณสามารถปรับจังหวะการไหลเวียนวงจรมานา ขอคำชี้แนะจากผู้เชี่ยวชาญ หรือบันทึกข้อมูลการสั่นพ้องเพื่อวิจัยต่อ',
    'การควบคุมการสั่นพ้องได้ตั้งแต่ต้นจะเพิ่มความเสถียรของพลังและลดความเสี่ยงมานาตีกลับ',
    ['cbp_21_isekai_mana_circuit_calibration', 'cbp_04_seek_mentor_guidance', 'cbp_19_technical_research_experiment', 'cbp_02_disciplined_practice'],
    ['fup_20_isekai_arcane_insight_followup', 'fup_04_mentor_special_assignment'], 3, 18, 'NONE', ['isekai', 'blessing', 'mana']],
  ['arch_isk_02_mana_circuit_anomaly', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 12, 60, undefined, undefined, true, undefined, 'RESEARCHER', true,
    'ความผันผวนของวงจรมานาเมื่อฝึกวิชาขั้นสูง',
    'เมื่อคุณพยายามรีดเร้นพลังเวทในรูปแบบใหม่ วงจรมานาเกิดการติดขัดเล็กน้อยในจุดตัดสำคัญ โดย {actorName} เข้ามาช่วยตรวจวัดค่าพลัง',
    '{actorName} สนใจโครงสร้างมานาเฉพาะตัวของคุณและต้องการช่วยหาจุดสมดุลที่ปลอดภัย',
    'คุณต้องเลือกระหว่างการปรับจังหวะวงจรมานาอย่างประณีต การทดลองวิจัยหาสาเหตุ หรือการพักฟื้นจัดสมดุลร่างกาย',
    'การแก้ไขจุดติดขัดของวงจรมานาจะปลดล็อกขีดความสามารถในการควบคุมเวทระดับสูง',
    ['cbp_21_isekai_mana_circuit_calibration', 'cbp_19_technical_research_experiment', 'cbp_14_restructure_debt_and_recover', 'cbp_07_cautious_background_research'],
    ['fup_20_isekai_arcane_insight_followup', 'fup_18_research_publication_or_patent'], 3, 18, 'NONE', ['isekai', 'mana_circuit', 'breakthrough']],
  ['arch_isk_03_unorthodox_mana_mentor', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 12, 50, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'จอมเวทผู้มีแนวทางนอกกรอบและการถ่ายทอดเคล็ดลับ',
    'คุณได้พบกับ {actorName} ผู้เชี่ยวชาญศาสตร์เวทประยุกต์ที่เน้นการใช้ความเข้าใจธรรมชาติมากกว่าการท่องคาถาแบบตายตัว',
    '{actorName} เห็นว่าคุณมีพื้นฐานความคิดที่ยืดหยุ่นและพร้อมรับแนวคิดใหม่',
    'เขาเสนอให้คุณลองปรับวิธีควบคุมมานา ทดสอบสลักอักขระประยุกต์ หรือแลกเปลี่ยนทฤษฎีเวท',
    'การเปิดรับมุมมองใหม่ช่วยให้คุณค้นพบแนวทางการใช้พลังที่ไม่เหมือนใคร',
    ['cbp_04_seek_mentor_guidance', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_22_isekai_rune_craft_application', 'cbp_02_disciplined_practice'],
    ['fup_04_mentor_special_assignment', 'fup_20_isekai_arcane_insight_followup'], 2, 20, 'NONE', ['isekai', 'mentor', 'magic']],
  ['arch_isk_04_elemental_control_trial', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 13, 60, undefined, undefined, true, undefined, 'RIVAL', true,
    'บททดสอบการควบคุมธาตุและความแม่นยำภายใต้แรงกดดัน',
    '{actorName} ชวนคุณเข้าทดสอบการควบคุมความเข้มข้นและรูปลักษณ์ของพลังเวทในสนามฝึกของ {locationName}',
    '{actorName} ต้องการวัดผลว่าการควบคุมแบบละเอียดหรือการปลดปล่อยพลังแบบเข้มข้นจะได้ผลดีกว่ากัน',
    'คุณสามารถใช้การปรับสมดุลวงจรมานา ใช้หลักสูตรของสำนักวิชา หรือฝึกซ้ำอย่างมีวินัยเพื่อพิสูจน์ผลลัพธ์',
    'ความสำเร็จในการควบคุมธาตุอย่างแม่นยำช่วยเพิ่มแต้มประสบการณ์สำหรับการวิวัฒนาการสายพลัง',
    ['cbp_21_isekai_mana_circuit_calibration', 'cbp_20_power_school_curriculum_application', 'cbp_02_disciplined_practice', 'cbp_23_isekai_expedition_vanguard_strike'],
    ['fup_20_isekai_arcane_insight_followup', 'fup_19_school_reputation_attracts_disciples'], 2, 15, 'NONE', ['isekai', 'elemental', 'control']],
  ['arch_isk_05_custom_spell_experiment', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 14, 70, undefined, undefined, true, undefined, 'RESEARCHER', true,
    'การทดลองผสมผสานโครงสร้างเวทเพื่อคิดค้นวิชาเฉพาะตัว',
    'คุณและ {actorName} กำลังทดสอบการรวมคุณลักษณะของสกิลพื้นฐานเข้ากับรูปแบบการหมุนเวียนมานาแบบใหม่',
    '{actorName} ต้องการช่วยคุณบันทึกสูตรการใช้มานาและลดผลข้างเคียงของวิชาใหม่',
    'คุณสามารถดำเนินการทดลองวิจัยเชิงลึก ปรับจังหวะวงจรมานาให้เสถียร หรือทดสอบสลักอักขระรองรับวิชา',
    'ข้อมูลจากการทดลองนี้เป็นรากฐานโดยตรงในการสร้างและพัฒนา Custom Skill ของคุณ',
    ['cbp_19_technical_research_experiment', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_22_isekai_rune_craft_application', 'cbp_25_isekai_grimoire_decipher'],
    ['fup_18_research_publication_or_patent', 'fup_20_isekai_arcane_insight_followup', 'fup_24_isekai_grimoire_unlocks_custom_formula'], 3, 15, 'NONE', ['isekai', 'custom_skill', 'research']],
  ['arch_isk_06_technique_limitation_solution', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 15, 70, undefined, undefined, true, undefined, 'MENTOR', false,
    'การค้นหาวิธีลดภาระและข้อจำกัดของวิชาเฉพาะตัว',
    'การใช้งานวิชาขั้นสูงที่ผ่านมาทำให้คุณเห็นข้อจำกัดด้านอัตราการใช้มานาและระยะเวลาฟื้นฟู โดยมี {actorName} ร่วมวิเคราะห์',
    '{actorName} แนะนำให้ปรับโครงสร้างการจ่ายพลังแทนการฝืนใช้กำลังกายรับภาระ',
    'คุณสามารถถอดรหัสบันทึกโบราณเพื่อเทียบเคียง ปรับสมดุลวงจรมานา หรือทดลองปรับสูตรในห้องวิจัย',
    'การลดข้อจำกัดของวิชาได้สำเร็จจะทำให้คุณใช้งานวิชาเฉพาะตัวในสถานการณ์จริงได้อย่างต่อเนื่อง',
    ['cbp_21_isekai_mana_circuit_calibration', 'cbp_25_isekai_grimoire_decipher', 'cbp_19_technical_research_experiment', 'cbp_04_seek_mentor_guidance'],
    ['fup_20_isekai_arcane_insight_followup', 'fup_24_isekai_grimoire_unlocks_custom_formula'], 3, 18, 'NONE', ['isekai', 'mastery', 'optimization']],
  ['arch_isk_07_second_awakening_convergence', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'CHARACTER_SCOPE', 20, 75, undefined, undefined, true, undefined, 'MENTOR', false,
    'สัญญาณแห่งการตื่นรู้ขั้นที่สองและการหลอมรวมแก่นเวท',
    'ประสบการณ์จากการฝึกฝน การใช้งานจริง และความเข้าใจในพรศักดิ์สิทธิ์เริ่มหลอมรวมเข้าด้วยกันจนเกิดคลื่นพลังบริสุทธิ์รอบตัวคุณ',
    '{actorName} รับรู้ได้ถึงการเปลี่ยนแปลงระดับลึกและเข้ามาช่วยคุ้มกันพื้นที่ให้คุณตั้งสมาธิ',
    'คุณต้องเลือกระหว่างการปรับวงจรมานาเพื่อก้าวข้ามขีดจำกัด การใช้หลักวิชาสำนักเป็นแกนนำ หรือการบันทึกปรากฏการณ์อย่างละเอียด',
    'หากหลอมรวมสำเร็จ คุณจะก้าวสู่ความเข้าใจแก่นแท้ของพลังและเปิดเส้นทางวิวัฒนาการระดับตำนาน',
    ['cbp_21_isekai_mana_circuit_calibration', 'cbp_20_power_school_curriculum_application', 'cbp_25_isekai_grimoire_decipher', 'cbp_02_disciplined_practice'],
    ['fup_20_isekai_arcane_insight_followup', 'fup_49_second_awakening_resonance'], 4, 30, 'ONCE_PER_CHARACTER', ['isekai', 'second_awakening', 'breakthrough']],
  ['arch_isk_08_blessing_practical_craft_use', 'isekai', 'ISEKAI_MAGIC_BLESSING', 'HOUSEHOLD_SCOPE', 14, 70, undefined, undefined, undefined, undefined, 'CUSTOMER', true,
    'การประยุกต์ใช้พรและศาสตร์เวทในงานช่างและชีวิตประจำวัน',
    '{actorName} มาขอความช่วยเหลือในการปรับปรุงคุณภาพเครื่องมือและระบบเก็บรักษาวัตถุดิบใน {locationName}',
    '{actorName} ยินดีจ่ายค่าตอบแทนงามหากสามารถใช้อักขระหรือพลังเวทช่วยยืดอายุการใช้งานได้จริง',
    'คุณสามารถสลักอักขระเวทประยุกต์ สกัดสารแปรธาตุเคลือบอุปกรณ์ หรือให้คำปรึกษาโครงสร้างการผลิต',
    'การนำพลังเวทมาสร้างคุณค่าในภาคการผลิตช่วยสร้างทั้งรายได้มั่นคงและประสบการณ์สายควบคุมประณีต',
    ['cbp_22_isekai_rune_craft_application', 'cbp_24_isekai_alchemy_refinement', 'cbp_12_advise_business_without_capital', 'cbp_09_career_practical_application'],
    ['fup_21_isekai_guild_commission_order', 'fup_23_isekai_alchemy_market_demand'], 2, 15, 'NONE', ['isekai', 'craft', 'utility']],

  // Adventure & Exploration (8)
  ['arch_isk_09_guild_commission_dispatch', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'CHARACTER_SCOPE', 15, 65, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', true,
    'คำขอภารกิจด่วนจากกิลด์นักผจญภัยแห่ง {locationName}',
    '{actorName} นำประกาศภารกิจสำรวจและคุ้มกันเส้นทางรอบนอกที่มีรายงานการเคลื่อนไหวของมอนสเตอร์มาแจ้งคุณ',
    '{actorName} ต้องการผู้ร่วมทีมที่ไว้ใจได้และมีความสามารถในการตัดสินใจหน้างาน',
    'คุณสามารถเข้าร่วมเป็นแนวหน้าคุ้มกันขบวน ตรวจสอบข้อมูลพื้นที่ก่อนออกเดินทาง หรือสนับสนุนเวทอุปกรณ์ให้ทีม',
    'ความสำเร็จของภารกิจกิลด์จะเพิ่มทั้งค่าตอบแทน ชื่อเสียงในกิลด์ และประสบการณ์ภาคสนามจริง',
    ['cbp_23_isekai_expedition_vanguard_strike', 'cbp_07_cautious_background_research', 'cbp_22_isekai_rune_craft_application', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_22_isekai_expedition_discovery', 'fup_07_due_diligence_reveals_opportunity'], 3, 12, 'NONE', ['isekai', 'guild', 'adventure']],
  ['arch_isk_10_monster_ecology_tracking', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'CHARACTER_SCOPE', 15, 65, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การแกะรอยนิเวศวิทยามอนสเตอร์และการย้ายถิ่นฐาน',
    'ฝูงมอนสเตอร์ในป่ารอบ {locationName} เปลี่ยนเส้นทางหากินผิดปกติ โดย {actorName} ชวนคุณเข้าสำรวจร่องรอย',
    '{actorName} ต้องการทราบสาเหตุที่แท้จริงก่อนที่ฝูงมอนสเตอร์จะเคลื่อนเข้าใกล้เขตเพาะปลูกของชาวบ้าน',
    'คุณสามารถเข้าลาดตระเวนและสกัดกั้นแนวหน้า เก็บข้อมูลวิจัยเชิงนิเวศ หรือสกัดตัวอย่างวัตถุดิบเวทในพื้นที่',
    'ข้อมูลที่ค้นพบจะช่วยป้องกันความเสียหายให้หมู่บ้านและนำไปใช้พัฒนาอุปกรณ์หรือยาแปรธาตุได้',
    ['cbp_23_isekai_expedition_vanguard_strike', 'cbp_19_technical_research_experiment', 'cbp_24_isekai_alchemy_refinement', 'cbp_07_cautious_background_research'],
    ['fup_22_isekai_expedition_discovery', 'fup_23_isekai_alchemy_market_demand'], 3, 15, 'NONE', ['isekai', 'monster', 'exploration']],
  ['arch_isk_11_ancient_ruins_expedition', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'CHARACTER_SCOPE', 16, 68, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', true,
    'การสำรวจซากโบราณสถานและห้องจารึกอักขระยุคเก่า',
    'ทีมสำรวจของ {actorName} ค้นพบทางเข้าโบราณสถานใต้ดินที่ยังมีวงจรเวทโบราณทำงานอยู่บางส่วน',
    '{actorName} ต้องการผู้ที่มีทั้งความระมัดระวังและความเข้าใจเรื่องโครงสร้างเวทเข้าร่วมสำรวจ',
    'คุณสามารถถอดรหัสจารึกโบราณเพื่อปลดกลไก นำทีมคุ้มกันแนวหน้า หรือปรับวงจรมานาเชื่อมต่อกับแท่นศิลา',
    'โบราณสถานเก็บซ่อนทั้งตำราเวทที่สาบสูญ วัตถุดิบหายาก และร่องรอยประวัติศาสตร์ของโลกนี้',
    ['cbp_25_isekai_grimoire_decipher', 'cbp_23_isekai_expedition_vanguard_strike', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_07_cautious_background_research'],
    ['fup_24_isekai_grimoire_unlocks_custom_formula', 'fup_22_isekai_expedition_discovery'], 4, 18, 'NONE', ['isekai', 'ruins', 'grimoire']],
  ['arch_isk_12_frontier_mapping_contract', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'WORLD_SCOPE', 16, 65, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', true,
    'การทำแผนที่เขตชายแดนและบุกเบิกเส้นทางใหม่',
    '{actorName} ได้รับมอบหมายให้สำรวจภูมิประเทศและจุดพักขบวนสินค้าในเขตพรมแดนที่ยังไม่มีแผนที่สมบูรณ์',
    '{actorName} ต้องการสร้างเส้นทางที่ปลอดภัยสำหรับการเดินทางและการค้าระหว่างเมือง',
    'คุณสามารถร่วมเดินทางบุกเบิกแนวหน้า วางสัญญาคุ้มกันเส้นทางคาราวาน หรือตรวจสอบจุดเสี่ยงทางภูมิศาสตร์',
    'เส้นทางใหม่ที่บุกเบิกสำเร็จจะเปิดโอกาสทางการค้าและเพิ่มอิทธิพลของคุณในระดับภูมิภาค',
    ['cbp_23_isekai_expedition_vanguard_strike', 'cbp_26_isekai_caravan_trade_pact', 'cbp_07_cautious_background_research', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_22_isekai_expedition_discovery', 'fup_25_isekai_intercity_trade_route'], 3, 18, 'NONE', ['isekai', 'frontier', 'mapping']],
  ['arch_isk_13_party_goal_divergence', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'CHARACTER_SCOPE', 16, 60, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', false,
    'จุดเปลี่ยนเป้าหมายของสมาชิกในปาร์ตี้และการจัดสรรบทบาท',
    'หลังร่วมภารกิจกันมาระยะหนึ่ง {actorName} ได้เปิดใจคุยเรื่องเป้าหมายในอนาคตและแนวทางการรับงานที่เริ่มแตกต่างกัน',
    '{actorName} ต้องการหาข้อตกลงที่ทำให้ทุกคนเติบโตตามเส้นทางของตนได้โดยไม่เสียมิตรภาพ',
    'คุณสามารถไกล่เกลี่ยปรับโครงสร้างการรับงานของทีม ชวนทำโครงการเฉพาะกิจร่วมกัน หรือปรับบทบาทไปสู่สายงานที่ถนัด',
    'การจัดการความเห็นต่างในปาร์ตี้อย่างมืออาชีพช่วยรักษาพันธมิตรที่พร้อมกลับมาช่วยกันในยามคับขัน',
    ['cbp_18_civic_mediation_compromise', 'cbp_05_peer_collaborative_project', 'cbp_10_career_pivot_retraining', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_17_mediator_invited_to_council', 'fup_05_peer_project_recognition'], 2, 18, 'NONE', ['isekai', 'party', 'relationship']],
  ['arch_isk_14_mana_storm_shelter_crisis', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'WORLD_SCOPE', 15, 70, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', true,
    'พายุมานาแปรปรวนและการปกป้องจุดพักพิงนอกเมือง',
    'กระแสมานาในบรรยากาศรอบ {locationName} เกิดการรวมตัวเป็นพายุมานากะทันหัน ขณะที่คุณและ {actorName} อยู่ในจุดพักริมทาง',
    '{actorName} กำลังเร่งอพยพผู้เดินทางเข้าสู่แนวกั้นและต้องการคนช่วยเสริมความแข็งแกร่งของม่านป้องกัน',
    'คุณสามารถสลักอักขระเสริมม่านป้องกัน ใช้พลังเข้าสกัดแนวปะทะ หรือเข้าปฐมพยาบาลผู้ได้รับผลกระทบจากแรงดันมานา',
    'การปกป้องผู้คนท่ามกลางภัยธรรมชาติเวทมนตร์จะสร้างเกียรติภูมิและประสบการณ์ควบคุมพลังในสภาพแวดล้อมสุดขั้ว',
    ['cbp_22_isekai_rune_craft_application', 'cbp_23_isekai_expedition_vanguard_strike', 'cbp_17_medical_first_aid_intervention', 'cbp_21_isekai_mana_circuit_calibration'],
    ['fup_21_isekai_guild_commission_order', 'fup_16_patient_gratitude_return'], 4, 18, 'NONE', ['isekai', 'mana_storm', 'crisis']],
  ['arch_isk_15_dungeon_core_stabilization', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'WORLD_SCOPE', 18, 70, undefined, undefined, true, undefined, 'RESEARCHER', true,
    'การควบคุมเสถียรภาพแกนกลางดันเจี้ยนโบราณ',
    'แกนกลางมานาของดันเจี้ยนใกล้ {locationName} เกิดการสั่นสะเทือนผิดจังหวะ โดย {actorName} ขอให้คุณร่วมทีมเข้าตรวจสอบชั้นใน',
    '{actorName} เชื่อว่าหากปรับสมดุลวงจรแกนกลางได้ทัน จะป้องกันไม่ให้มอนสเตอร์ทะลักออกมาและยังเก็บเกี่ยวพลังงานเวทได้',
    'คุณสามารถบุกเคลียร์พื้นที่หน้าแกนกลาง ปรับจังหวะวงจรมานาให้สอดคล้องกับแกน หรือถอดรหัสโครงสร้างอักขระควบคุม',
    'การทำให้แกนกลางดันเจี้ยนเสถียรเป็นผลงานระดับภูมิภาคที่ทั้งกิลด์และสภาเมืองให้ความสำคัญอย่างยิ่ง',
    ['cbp_23_isekai_expedition_vanguard_strike', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_25_isekai_grimoire_decipher', 'cbp_20_power_school_curriculum_application'],
    ['fup_22_isekai_expedition_discovery', 'fup_20_isekai_arcane_insight_followup'], 4, 24, 'NONE', ['isekai', 'dungeon', 'high_stakes']],
  ['arch_isk_16_expedition_supply_shortage', 'isekai', 'ISEKAI_ADVENTURE_EXPLORE', 'CHARACTER_SCOPE', 15, 65, undefined, undefined, undefined, undefined, 'GUILD_MEMBER', false,
    'การจัดสรรเสบียงและยารักษาระหว่างการเดินทางไกล',
    'การเดินทางสำรวจที่ยาวนานกว่ากำหนดทำให้เสบียงและโพชั่นของขบวนที่ {actorName} ดูแลเริ่มร่อยหรอ',
    '{actorName} ต้องการบริหารทรัพยากรที่เหลือให้เพียงพอจนกว่าจะกลับถึงเมืองอย่างปลอดภัย',
    'คุณสามารถใช้วิชาแปรธาตุสกัดสมุนไพรในพื้นที่สร้างโพชั่นเสริม ช่วยวางแผนปรับโครงสร้างการใช้เสบียง หรือดูแลรักษาอาการอ่อนล้าของทีม',
    'ทักษะการเอาตัวรอดและการบริหารทรัพยากรในภาคสนามคือสิ่งที่แยกนักผจญภัยมืออาชีพออกจากมือใหม่',
    ['cbp_24_isekai_alchemy_refinement', 'cbp_14_restructure_debt_and_recover', 'cbp_17_medical_first_aid_intervention', 'cbp_07_cautious_background_research'],
    ['fup_23_isekai_alchemy_market_demand', 'fup_16_patient_gratitude_return'], 3, 15, 'NONE', ['isekai', 'expedition', 'logistics']],

  // Magic Schools & Learning (6)
  ['arch_isk_17_magic_school_disciple_trial', 'isekai', 'ISEKAI_MAGIC_SCHOOL', 'ORGANIZATION_SCOPE', 12, 55, undefined, undefined, undefined, undefined, 'MENTOR', true,
    'การประเมินความเข้าใจหลักวิชาของสำนักเวท',
    '{actorName} จัดการทดสอบประจำภาคของสำนักเพื่อวัดความเข้าใจทั้งด้านทฤษฎีอักขระและการควบคุมพลังจริง',
    '{actorName} ต้องการยกระดับมาตรฐานของศิษย์และผู้ฝึกสอนในสำนักให้เป็นที่ยอมรับทั่วอาณาจักร',
    'คุณสามารถสาธิตการใช้หลักสูตรสำนักวิชา ปรับสมดุลวงจรมานาให้สมบูรณ์ หรือฝึกซ้ำอย่างมีวินัยตามเกณฑ์',
    'ผลงานในสำนักเวทจะเพิ่มเกียรติภูมิของสายวิชาและเปิดสิทธิ์เข้าถึงหอคัมภีร์ชั้นใน',
    ['cbp_20_power_school_curriculum_application', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_02_disciplined_practice', 'cbp_04_seek_mentor_guidance'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_04_mentor_special_assignment'], 2, 18, 'NONE', ['isekai', 'magic_school', 'trial']],
  ['arch_isk_18_lost_grimoire_reconstruction', 'isekai', 'ISEKAI_MAGIC_SCHOOL', 'DYNASTY_SCOPE', 15, 75, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การบูรณะและถอดรหัสคัมภีร์เวทโบราณที่ชำรุด',
    '{actorName} นำชิ้นส่วนคัมภีร์เวทยุคเก่าที่อักขระเลือนรางบางส่วนมาปรึกษาคุณเพื่อหาทางเชื่อมโยงโครงสร้างคาถาที่ขาดหายไป',
    '{actorName} เชื่อว่าคัมภีร์เล่มนี้บรรจุหลักการหมุนเวียนมานาที่ประหยัดพลังงานกว่าวิธีในปัจจุบัน',
    'คุณสามารถลงมือถอดรหัสและเทียบเคียงอักขระ ดำเนินการทดลองพิสูจน์สมมติฐาน หรือใช้หลักวิชาสำนักช่วยเติมเต็มส่วนที่ขาด',
    'คัมภีร์ที่บูรณะสำเร็จจะกลายเป็นมรดกทางปัญญาที่ทั้งตัวคุณและทายาทสามารถใช้ศึกษาต่อยอดได้',
    ['cbp_25_isekai_grimoire_decipher', 'cbp_19_technical_research_experiment', 'cbp_20_power_school_curriculum_application', 'cbp_07_cautious_background_research'],
    ['fup_24_isekai_grimoire_unlocks_custom_formula', 'fup_18_research_publication_or_patent'], 3, 20, 'NONE', ['isekai', 'grimoire', 'research']],
  ['arch_isk_19_arcane_research_symposium', 'isekai', 'ISEKAI_MAGIC_SCHOOL', 'WORLD_SCOPE', 16, 75, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การประชุมแลกเปลี่ยนทฤษฎีเวทและสิ่งประดิษฐ์แห่งปี',
    'เหล่านักวิจัยและจอมเวทใน {locationName} จัดงานชุมนุมแลกเปลี่ยนผลงาน โดยมี {actorName} เชิญคุณเข้าร่วมนำเสนอแนวคิด',
    '{actorName} ต้องการเห็นการประยุกต์ใช้ศาสตร์เวทที่แก้ปัญหาได้จริงในภาคสนามและภาคการผลิต',
    'คุณสามารถนำเสนอผลการวิจัยเชิงประจักษ์ สาธิตหลักสูตรสำนักวิชา หรือแสดงผลงานการสลักอักขระประยุกต์',
    'การได้รับการยอมรับในที่ประชุมวิชาการเวทจะยกระดับชื่อเสียงของคุณในฐานะผู้บุกเบิกศาสตร์ใหม่',
    ['cbp_19_technical_research_experiment', 'cbp_20_power_school_curriculum_application', 'cbp_22_isekai_rune_craft_application', 'cbp_25_isekai_grimoire_decipher'],
    ['fup_18_research_publication_or_patent', 'fup_19_school_reputation_attracts_disciples'], 3, 24, 'NONE', ['isekai', 'symposium', 'scholarship']],
  ['arch_isk_20_school_curriculum_reform', 'isekai', 'ISEKAI_MAGIC_SCHOOL', 'ORGANIZATION_SCOPE', 20, 75, undefined, undefined, undefined, undefined, 'STUDENT', true,
    'การปรับปรุงหลักสูตรสำนักวิชาเพื่อลดความเสี่ยงของศิษย์รุ่นใหม่',
    '{actorName} และศิษย์รุ่นใหม่บางคนประสบปัญหาในการทำความเข้าใจขั้นตอนการรวมมานาแบบดั้งเดิมที่ซับซ้อนเกินไป',
    '{actorName} หวังว่าคุณจะช่วยปรับโครงสร้างการฝึกให้เป็นลำดับขั้นที่ปลอดภัยและเข้าใจง่ายขึ้น',
    'คุณสามารถปรับปรุงหลักสูตรสำนักวิชา ถ่ายทอดบทเรียนจากประสบการณ์จริง หรือออกแบบอุปกรณ์อักขระช่วยฝึก',
    'หลักสูตรที่ได้รับการปรับปรุงจะเพิ่มอัตราความสำเร็จของศิษย์ในสำนักและสืบทอดได้ยาวนานหลายชั่วอายุคน',
    ['cbp_20_power_school_curriculum_application', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_22_isekai_rune_craft_application', 'cbp_19_technical_research_experiment'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_14_heir_applies_ancestor_lesson'], 3, 24, 'NONE', ['isekai', 'school', 'curriculum']],
  ['arch_isk_21_magic_artisan_workshop', 'isekai', 'ISEKAI_MAGIC_SCHOOL', 'HOUSEHOLD_SCOPE', 16, 70, undefined, undefined, undefined, undefined, 'COLLEAGUE', true,
    'การบูรณาการศาสตร์อักขระเข้ากับโรงงานช่างฝีมือเวท',
    '{actorName} กำลังพัฒนาอุปกรณ์เวทมนตร์สำหรับใช้ในครัวเรือนและการเกษตร แต่ยังติดปัญหาเรื่องความคงทนของวงจร',
    '{actorName} ต้องการผู้ที่เข้าใจทั้งทฤษฎีอักขระและการใช้งานจริงมาร่วมออกแบบแม่พิมพ์มาตรฐาน',
    'คุณสามารถสลักวงจรอักขระเวทต้นแบบ ร่วมสกัดวัสดุแปรธาตุเคลือบวงจร หรือร่วมลงทุนในสายการผลิตอุปกรณ์เวท',
    'สิ่งประดิษฐ์เวทที่ใช้งานได้จริงจะเปลี่ยนความรู้ทางวิชาการให้กลายเป็นรากฐานเศรษฐกิจของตระกูล',
    ['cbp_22_isekai_rune_craft_application', 'cbp_24_isekai_alchemy_refinement', 'cbp_11_invest_cash_for_equity', 'cbp_13_leverage_existing_business_supply'],
    ['fup_21_isekai_guild_commission_order', 'fup_10_venture_dividend_or_expansion'], 2, 18, 'NONE', ['isekai', 'artisan', 'rune']],
  ['arch_isk_22_interkingdom_caravan_route', 'isekai', 'ISEKAI_TRADE_INDUSTRY', 'WORLD_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'CUSTOMER', true,
    'ขบวนคาราวานการค้าข้ามเมืองและสัญญาแลกเปลี่ยนวัตถุดิบเวท',
    '{actorName} กำลังรวบรวมพันธมิตรเพื่อเปิดเส้นทางขนส่งผลึกมานาและสมุนไพรแปรธาตุระหว่าง {locationName} กับเมืองข้างเคียง',
    '{actorName} ต้องการทั้งทุนหมุนเวียน ระบบคุ้มกันขบวน และสินค้าที่มีคุณภาพสม่ำเสมอ',
    'คุณสามารถร่วมลงทุนทำสัญญาคาราวาน เชื่อมโยงห่วงโซ่อุปทานจากกิจการของตน หรือรับหน้าที่คุ้มกันแนวหน้า',
    'เส้นทางการค้าข้ามเมืองที่มั่นคงจะสร้างผลกำไรระยะยาวและลดปัญหาการขาดแคลนทรัพยากรวิจัย',
    ['cbp_26_isekai_caravan_trade_pact', 'cbp_13_leverage_existing_business_supply', 'cbp_23_isekai_expedition_vanguard_strike', 'cbp_12_advise_business_without_capital'],
    ['fup_25_isekai_intercity_trade_route', 'fup_12_supply_chain_expansion_contract'], 3, 18, 'NONE', ['isekai', 'caravan', 'trade']],

  // Trade, Guilds & Magic Industry (6: 23–26 + 2 more = let's keep exact IDs 23..28 & 29..34 & 35..40)
  ['arch_isk_23_alchemy_resource_refining', 'isekai', 'ISEKAI_TRADE_INDUSTRY', 'HOUSEHOLD_SCOPE', 14, 70, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การสกัดและยกระดับความบริสุทธิ์ของวัตถุดิบแปรธาตุ',
    'วัตถุดิบสมุนไพรและแร่เวทที่ส่งเข้ามาใน {locationName} ล็อตนี้มีความเข้มข้นสูง โดย {actorName} ชวนคุณร่วมคัดแยกและสกัดสาร',
    '{actorName} ต้องการยกระดับความบริสุทธิ์ของโพชั่นและสารตั้งต้นเพื่อส่งขายให้สมาคมการค้า',
    'คุณสามารถลงมือสกัดด้วยศาสตร์แปรธาตุ ควบคุมอุณหภูมิด้วยอักขระเวท หรือบันทึกสูตรการสกัดเพื่อจดสิทธิบัตร',
    'ความเชี่ยวชาญในการแปรธาตุสร้างผลตอบแทนสูงและเป็นทรัพยากรสำคัญในการทะลวงขีดจำกัดพลัง',
    ['cbp_24_isekai_alchemy_refinement', 'cbp_22_isekai_rune_craft_application', 'cbp_19_technical_research_experiment', 'cbp_12_advise_business_without_capital'],
    ['fup_23_isekai_alchemy_market_demand', 'fup_18_research_publication_or_patent'], 2, 15, 'NONE', ['isekai', 'alchemy', 'industry']],
  ['arch_isk_24_guild_trade_dispute', 'isekai', 'ISEKAI_TRADE_INDUSTRY', 'ORGANIZATION_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'MANAGER', true,
    'ข้อพิพาทเรื่องโควตาวัตถุดิบระหว่างสมาคมการค้าและกิลด์ช่างเวท',
    'ความต้องการผลึกมานาที่พุ่งสูงขึ้นทำให้เกิดข้อพิพาทเรื่องสัดส่วนการจัดสรร โดย {actorName} ขอให้คุณช่วยหาทางออก',
    '{actorName} ต้องการให้การผลิตและการค้าดำเนินต่อไปได้โดยไม่เกิดการบอยคอตระหว่างสององค์กร',
    'คุณสามารถเปิดโต๊ะเจรจาไกล่เกลี่ยด้วยข้อมูลจริง ใช้อำนาจในองค์กรจัดสรรโควตาใหม่ หรือใช้กิจการของตนช่วยเสริมอุปทาน',
    'การยุติข้อพิพาททางการค้าช่วยรักษาเสถียรภาพราคาในเมืองและเพิ่มบารมีของคุณในทั้งสองสมาคม',
    ['cbp_18_civic_mediation_compromise', 'cbp_16_organization_authority_directive', 'cbp_13_leverage_existing_business_supply', 'cbp_07_cautious_background_research'],
    ['fup_17_mediator_invited_to_council', 'fup_15_organization_prestige_growth'], 3, 18, 'NONE', ['isekai', 'guild', 'trade_dispute']],
  ['arch_isk_25_customs_tariff_negotiation', 'isekai', 'ISEKAI_TRADE_INDUSTRY', 'WORLD_SCOPE', 18, 70, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การเจรจาอัตราภาษีผ่านด่านและข้อตกลงการค้าเสรีระดับเมือง',
    'ทางการของ {locationName} กำลังทบทวนระเบียบการเก็บค่าธรรมเนียมสินค้าเวทมนตร์ โดยมี {actorName} เปิดรับฟังข้อเสนอจากผู้แทนวิชาชีพ',
    '{actorName} ต้องการรักษาสมดุลระหว่างรายได้ท้องคลังกับการกระตุ้นเศรษฐกิจในเมือง',
    'คุณสามารถนำเสนอแผนพัฒนาที่เชื่อมโยงกับงานสาธารณูปโภค เจรจาปรับโครงสร้างข้อตกลงอย่างเป็นธรรม หรือทำสัญญาคาราวานอย่างเป็นทางการ',
    'ข้อตกลงภาษีที่เป็นธรรมจะช่วยลดต้นทุนการค้าของตระกูลและส่งเสริมให้เมืองเติบโตอย่างคึกคัก',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_18_civic_mediation_compromise', 'cbp_26_isekai_caravan_trade_pact', 'cbp_12_advise_business_without_capital'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_25_isekai_intercity_trade_route'], 3, 20, 'NONE', ['isekai', 'tariff', 'politics']],
  ['arch_isk_26_arcane_industrial_automation', 'isekai', 'ISEKAI_TRADE_INDUSTRY', 'WORLD_SCOPE', 18, 72, undefined, undefined, undefined, undefined, 'RESEARCHER', true,
    'การยกระดับสายการผลิตด้วยวงจรอักขระควบคุมอัตโนมัติ',
    '{actorName} เสนอโครงการติดตั้งวงจรอักขระควบคุมความร้อนและแรงดันในโรงหล่อและโรงสกัดของ {locationName}',
    '{actorName} เชื่อว่าระบบนี้จะช่วยลดอุบัติเหตุและเพิ่มผลผลิตได้มากกว่าสองเท่า',
    'คุณสามารถลงมือออกแบบและสลักวงจรอักขระ ร่วมลงทุนในโครงการอุตสาหกรรมเวท หรือดำเนินการทดสอบความปลอดภัยเชิงลึก',
    'การปฏิวัติการผลิตด้วยศาสตร์เวทจะสร้างความมั่งคั่งระยะยาวและเปลี่ยนโฉมหน้าเศรษฐกิจของเมือง',
    ['cbp_22_isekai_rune_craft_application', 'cbp_11_invest_cash_for_equity', 'cbp_19_technical_research_experiment', 'cbp_13_leverage_existing_business_supply'],
    ['fup_21_isekai_guild_commission_order', 'fup_10_venture_dividend_or_expansion'], 3, 20, 'NONE', ['isekai', 'industry', 'automation']],

  // Kingdom, Politics & World Events (6: 27..32)
  ['arch_isk_27_kingdom_infrastructure_commission', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 20, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'โครงการวางระบบป้องกันและสาธารณูปโภคเวทของอาณาจักร',
    '{actorName} ตัวแทนจากสภาบริหารแห่ง {locationName} กำลังเปิดรับผู้เชี่ยวชาญเข้าร่วมโครงการเสริมความมั่นคงของกำแพงเมืองและระบบส่งน้ำเวท',
    '{actorName} ต้องการผู้ที่มีผลงานเป็นที่ประจักษ์เพื่อให้งานโครงสร้างหลักของเมืองมีความปลอดภัยสูงสุด',
    'คุณสามารถเสนอแผนผ่านสภาขุนนางและสมาคม ลงมือสลักวงจรอักขระโครงสร้าง หรือใช้อำนาจองค์กรระดมทีมช่างเข้าร่วม',
    'การมีส่วนร่วมในโครงสร้างพื้นฐานของอาณาจักรจะยกระดับสถานะของตระกูลสู่ชนชั้นผู้มีเกียรติภูมิสูง',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_22_isekai_rune_craft_application', 'cbp_16_organization_authority_directive', 'cbp_09_career_practical_application'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_15_organization_prestige_growth'], 4, 24, 'NONE', ['isekai', 'kingdom', 'infrastructure']],
  ['arch_isk_28_border_trade_diplomacy', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 20, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'คณะทูตการค้าชายแดนและการเจรจาแลกเปลี่ยนทรัพยากร',
    'ความตึงเครียดบริเวณพรมแดนทำให้การแลกเปลี่ยนแร่เวทและเสบียงชะลอตัวลง โดย {actorName} เชิญคุณเข้าร่วมคณะเจรจาฝ่ายพลเรือน',
    '{actorName} เห็นว่าการเชื่อมโยงผลประโยชน์ทางการค้าและวิชาการจะช่วยลดความตึงเครียดได้ดีกว่าการใช้กำลัง',
    'คุณสามารถเจรจาผ่านสภาด้วยผลประโยชน์ร่วม เปิดสัญญาคาราวานเชื่อมสองดินแดน หรือทำหน้าที่คนกลางไกล่เกลี่ยข้อพิพาท',
    'ความสำเร็จทางการทูตการค้าช่วยป้องกันความขัดแย้งระดับแคว้นและเปิดตลาดใหม่ให้กิจการของคุณ',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_26_isekai_caravan_trade_pact', 'cbp_18_civic_mediation_compromise', 'cbp_07_cautious_background_research'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_25_isekai_intercity_trade_route'], 4, 24, 'NONE', ['isekai', 'diplomacy', 'border']],
  ['arch_isk_29_noble_council_petition', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 20, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การยื่นญัตติรับรองสิทธิบัตรวิชาเวทและมาตรฐานสำนักในสภาเมือง',
    '{actorName} แจ้งว่าสภาเมืองกำลังพิจารณาจัดตั้งทะเบียนรับรองสำนักวิชาเวทและสิ่งประดิษฐ์อักขระอย่างเป็นทางการ',
    '{actorName} แนะนำให้คุณนำผลงานและหลักสูตรของตนเข้ายื่นรับรองเพื่อรับสิทธิ์คุ้มครองและทุนสนับสนุน',
    'คุณสามารถเจรจานำเสนอในสภาขุนนาง สาธิตหลักสูตรสำนักวิชาให้คณะกรรมการชม หรือส่งบันทึกการวิจัยเข้าตรวจสอบ',
    'การได้รับการรับรองจากสภาเมืองจะเปลี่ยนวิชาของคุณให้เป็นมาตรฐานหลักที่ได้รับการคุ้มครองตามกฎหมายอาณาจักร',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_20_power_school_curriculum_application', 'cbp_19_technical_research_experiment', 'cbp_28_isekai_dynasty_heirloom_ritual'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_19_school_reputation_attracts_disciples'], 3, 24, 'NONE', ['isekai', 'council', 'recognition']],
  ['arch_isk_30_regional_crisis_relief_logistics', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 18, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การบริหารขบวนเสบียงและยารักษาช่วยเหลือเขตประสบภัยข้างเคียง',
    'เขตเมืองข้างเคียงประสบปัญหาพืชผลเสียหายจากความแปรปรวนของมานา โดย {actorName} กำลังระดมความช่วยเหลือเร่งด่วน',
    '{actorName} ต้องการทั้งเวชภัณฑ์แปรธาตุ ขบวนขนส่งที่ปลอดภัย และการจัดการกระจายสิ่งของอย่างเป็นระบบ',
    'คุณสามารถสกัดเวชภัณฑ์และสารบำรุงดินช่วย ส่งขบวนคาราวานและเครือข่ายธุรกิจเข้าสมทบ หรือลงพื้นที่ดูแลปฐมพยาบาลโดยตรง',
    'การช่วยเหลือภูมิภาคในยามยากจะสร้างพันธมิตรระดับเมืองและเกียรติคุณที่ผู้คนจดจำไปอีกนาน',
    ['cbp_24_isekai_alchemy_refinement', 'cbp_26_isekai_caravan_trade_pact', 'cbp_17_medical_first_aid_intervention', 'cbp_16_organization_authority_directive'],
    ['fup_23_isekai_alchemy_market_demand', 'fup_25_isekai_intercity_trade_route'], 4, 24, 'NONE', ['isekai', 'relief', 'kingdom']],
  ['arch_isk_31_peace_treaty_commercial_clause', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 22, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การจัดทำหมวดความร่วมมือทางเศรษฐกิจและวิชาการในสนธิสัญญาเมือง',
    'หลังการเจรจาสันติภาพระหว่างหัวเมือง {actorName} ได้เชิญตัวแทนสายอาชีพและจอมเวทมาร่วมร่างข้อตกลงความร่วมมือระยะยาว',
    '{actorName} ต้องการให้สนธิสัญญามีผลผูกพันทางเศรษฐกิจและการแลกเปลี่ยนความรู้เพื่อความมั่นคงที่ยั่งยืน',
    'คุณสามารถเสนอแผนความร่วมมือในสภา ไกล่เกลี่ยผลประโยชน์ให้สมดุลทุกฝ่าย หรือเชื่อมโยงเครือข่ายการค้าของตระกูลเข้ากับข้อตกลง',
    'ผู้ที่มีบทบาทในการวางรากฐานสนธิสัญญาจะได้รับความไว้วางใจสูงสุดจากทั้งสภาเมืองและสมาคมการค้า',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_18_civic_mediation_compromise', 'cbp_13_leverage_existing_business_supply', 'cbp_20_power_school_curriculum_application'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_17_mediator_invited_to_council'], 4, 30, 'NONE', ['isekai', 'treaty', 'world']],
  ['arch_isk_32_wartime_supply_stewardship', 'isekai', 'ISEKAI_KINGDOM_POLITICS', 'WORLD_SCOPE', 18, 72, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การจัดการคลังยุทธปัจจัยและการคุ้มกันแนวหลังในยามตึงเครียด',
    'รายงานการเคลื่อนไหวของมอนสเตอร์ขนาดใหญ่บริเวณชายแดนทำให้ {locationName} ต้องเตรียมความพร้อมด้านเสบียงและอุปกรณ์ป้องกัน',
    '{actorName} ต้องการผู้ที่มีความซื่อสัตย์และความสามารถมาช่วยดูแลการจัดสรรยุทธปัจจัยและอุปกรณ์เวท',
    'คุณสามารถสลักอักขระเสริมอุปกรณ์ป้องกัน ออกนำทีมลาดตระเวนคุ้มกันแนวหน้า หรือจัดระบบการกระจายเสบียงขององค์กร',
    'ความพร้อมของแนวหลังและแนวหน้าคือหัวใจสำคัญที่ช่วยให้เมืองผ่านพ้นช่วงเฝ้าระวังได้อย่างปลอดภัย',
    ['cbp_22_isekai_rune_craft_application', 'cbp_23_isekai_expedition_vanguard_strike', 'cbp_16_organization_authority_directive', 'cbp_27_isekai_noble_council_diplomacy'],
    ['fup_21_isekai_guild_commission_order', 'fup_26_isekai_royal_patronage_offer'], 4, 24, 'NONE', ['isekai', 'defense', 'logistics']],

  // Dynasty, Heritage & Noble Legacy (8: 33..40)
  ['arch_isk_33_family_workshop_expansion', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 22, 75, undefined, undefined, undefined, undefined, 'PARTNER', true,
    'การขยายหอวิจัยและโรงงานอักขระประจำตระกูล',
    'ชื่อเสียงด้านศาสตร์เวทและการค้าของคุณทำให้มีงานสั่งทำเข้ามาอย่างต่อเนื่อง โดย {actorName} เสนอให้ขยายสถานที่ทำงานของตระกูล',
    '{actorName} ต้องการให้ตระกูลมีฐานการผลิตและห้องวิจัยของตนเองเพื่อส่งต่อให้ลูกหลานในระยะยาว',
    'คุณสามารถลงทุนขยายกิจการและหอวิจัย เชื่อมโยงระบบห่วงโซ่อุปทานของตระกูล หรือจัดตั้งเป็นส่วนหนึ่งของสำนักวิชา',
    'หอวิจัยและโรงงานประจำตระกูลจะเป็นทรัพย์สินถาวรที่สร้างทั้งรายได้และสภาพแวดล้อมการฝึกฝนให้ทายาทรุ่นต่อไป',
    ['cbp_11_invest_cash_for_equity', 'cbp_13_leverage_existing_business_supply', 'cbp_20_power_school_curriculum_application', 'cbp_22_isekai_rune_craft_application'],
    ['fup_10_venture_dividend_or_expansion', 'fup_47_dynasty_estate_prosperity'], 3, 24, 'NONE', ['isekai', 'dynasty', 'workshop']],
  ['arch_isk_34_blessing_lineage_resonance', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 25, 80, undefined, undefined, true, undefined, 'CHILD', true,
    'การถ่ายทอดความเข้าใจในพรศักดิ์สิทธิ์และสายเลือดสู่ทายาท',
    'คุณสังเกตเห็นว่า {actorName} เริ่มแสดงความเข้ากันได้กับกระแสมานาในทิศทางที่สอดคล้องกับสายพลังของคุณ',
    '{actorName} กระตือรือร้นที่จะเรียนรู้วิธีควบคุมพลังพื้นฐานโดยไม่ให้เกิดการฝืนร่างกาย',
    'คุณสามารถถ่ายทอดบทเรียนและปรับพื้นฐานวงจรมานาให้ทายาท บันทึกเคล็ดวิชาลงในตำราประจำตระกูล หรือฝึกตามหลักสูตรสำนัก',
    'การปูพื้นฐานความเข้ากันได้ของพลังตั้งแต่วัยเยาว์จะช่วยให้ทายาทพัฒนาความชำนาญได้รวดเร็วยิ่งขึ้นเมื่อถึงรุ่นของเขา',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_21_isekai_mana_circuit_calibration', 'cbp_28_isekai_dynasty_heirloom_ritual', 'cbp_20_power_school_curriculum_application'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_27_isekai_dynasty_grimoire_inherited'], 3, 24, 'NONE', ['isekai', 'lineage', 'heir']],
  ['arch_isk_35_ancestral_grimoire_inheritance', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 16, 75, undefined, undefined, undefined, undefined, 'PARENT', false,
    'การศึกษาและต่อยอดคัมภีร์เวทประจำตระกูล',
    'ในหอเก็บตำราของบ้าน คุณได้เปิดศึกษาบันทึกเวทและประสบการณ์ที่บันทึกไว้ในคัมภีร์ของครอบครัวร่วมกับ {actorName}',
    '{actorName} หวังให้คุณไม่เพียงแต่รักษาคัมภีร์ไว้ แต่ช่วยเติมเต็มบทใหม่จากสิ่งที่คุณค้นพบในยุคสมัยของคุณเอง',
    'คุณสามารถถอดรหัสและศึกษาแก่นวิชาในคัมภีร์ จารึกเคล็ดวิชาใหม่เพิ่มเติมลงไป หรือนำไปทดลองต่อยอดในห้องวิจัย',
    'คัมภีร์ประจำตระกูลที่ได้รับการพัฒนาต่อยอดในทุกชั่วอายุคนจะกลายเป็นสมบัติล้ำค่าระดับตำนาน',
    ['cbp_25_isekai_grimoire_decipher', 'cbp_28_isekai_dynasty_heirloom_ritual', 'cbp_19_technical_research_experiment', 'cbp_15_compile_family_chronicle_and_mentor_heir'],
    ['fup_24_isekai_grimoire_unlocks_custom_formula', 'fup_27_isekai_dynasty_grimoire_inherited'], 3, 24, 'NONE', ['isekai', 'grimoire', 'inheritance']],
  ['arch_isk_36_dynasty_heirloom_consecration', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 30, 85, undefined, undefined, undefined, undefined, 'CHILD', true,
    'พิธีจารึกคัมภีร์และปลุกเสกศาสตราวุธมรดกประจำตระกูล',
    'คุณและ {actorName} เตรียมจัดพิธีรวบรวมแก่นวิชาเวทและสลักอักขระคุ้มครองลงในสิ่งของมรดกประจำตระกูล',
    '{actorName} ร่วมเป็นสักขีพยานและเรียนรู้ความหมายของอักขระแต่ละบทที่คุณบรรจงจารึกลงไป',
    'คุณสามารถประกอบพิธีจารึกมรดกตระกูลเต็มรูปแบบ สลักวงจรอักขระเสริมประสิทธิภาพ หรือบันทึกประวัติศาสตร์การสร้างไว้ในจดหมายเหตุ',
    'มรดกที่ผ่านการจารึกอย่างสมบูรณ์จะส่งต่อโบนัสความรู้และเกียรติภูมิให้ทายาทในรุ่นถัดไปอย่างแท้จริง',
    ['cbp_28_isekai_dynasty_heirloom_ritual', 'cbp_22_isekai_rune_craft_application', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_20_power_school_curriculum_application'],
    ['fup_27_isekai_dynasty_grimoire_inherited', 'fup_14_heir_applies_ancestor_lesson'], 4, 30, 'ONCE_PER_CHARACTER', ['isekai', 'heirloom', 'dynasty']],
  ['arch_isk_37_fallen_branch_restoration', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 20, 75, undefined, undefined, undefined, undefined, 'SIBLING', true,
    'การฟื้นฟูเกียรติยศและกิจการสายรองของตระกูล',
    '{actorName} นำเรื่องราวของกิจการและที่ดินสายรองที่เคยซบเซาลงในช่วงก่อนหน้ามาปรึกษาเพื่อหาทางฟื้นฟู',
    '{actorName} ต้องการรวบรวมคนในตระกูลกลับมาช่วยกันสร้างความมั่นคงให้ครบทุกสาย',
    'คุณสามารถใช้เครือข่ายธุรกิจเข้าช่วยฟื้นฟู ปรับโครงสร้างภาระหนี้และระบบบริหาร หรือลงทุนปรับปรุงด้วยศาสตร์อักขระ',
    'การฟื้นฟูสายตระกูลให้กลับมามั่นคงจะเพิ่มความเป็นปึกแผ่นและขยายฐานอำนาจของตระกูลในเมือง',
    ['cbp_13_leverage_existing_business_supply', 'cbp_14_restructure_debt_and_recover', 'cbp_11_invest_cash_for_equity', 'cbp_03_family_heartfelt_support'],
    ['fup_12_supply_chain_expansion_contract', 'fup_47_dynasty_estate_prosperity'], 3, 24, 'NONE', ['isekai', 'dynasty', 'restoration']],
  ['arch_isk_38_generational_school_succession', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 35, 85, undefined, undefined, undefined, undefined, 'STUDENT', true,
    'การสืบทอดตำแหน่งเจ้าสำนักเวทและผู้ดูแลหอคัมภีร์',
    'สำนักวิชาที่คุณร่วมก่อตั้งและพัฒนามาอย่างยาวนานถึงเวลาจัดวางโครงสร้างผู้สืบทอดรุ่นถัดไป โดยมี {actorName} เป็นตัวแทนศิษย์เอก',
    '{actorName} พร้อมรับการทดสอบทั้งด้านฝีมือและคุณธรรมในการดูแลสำนักต่อจากคุณ',
    'คุณสามารถจัดพิธีสืบทอดหลักสูตรสำนัก จารึกคัมภีร์หลักประจำสำนัก หรือตั้งสภาที่ปรึกษาอาวุโสคอยประคอง',
    'โครงสร้างการสืบทอดที่มั่นคงทำให้สำนักเวทของคุณคงอยู่คู่กับโลกนี้ข้ามผ่านหลายชั่วอายุคน',
    ['cbp_20_power_school_curriculum_application', 'cbp_28_isekai_dynasty_heirloom_ritual', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_16_organization_authority_directive'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_27_isekai_dynasty_grimoire_inherited'], 4, 30, 'NONE', ['isekai', 'school', 'dynasty']],
  ['arch_isk_39_noble_house_alliance', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 22, 75, undefined, undefined, undefined, undefined, 'POLITICAL_LEADER', true,
    'การผูกพันธมิตรระดับตระกูลและข้อตกลงเกื้อกูลระยะยาว',
    '{actorName} ผู้นำตระกูลที่มีชื่อเสียงใน {locationName} เสนอการทำข้อตกลงพันธมิตรด้านการค้า การศึกษาเวท และการคุ้มกันร่วมกัน',
    '{actorName} เล็งเห็นถึงศักยภาพที่เติบโตอย่างต่อเนื่องของตระกูลคุณและต้องการสร้างเครือข่ายพันธมิตรที่มั่นคง',
    'คุณสามารถเจรจาข้อตกลงพันธมิตรอย่างเป็นทางการ ทำสัญญาร่วมมือทางการค้าคาราวาน หรือแลกเปลี่ยนศิษย์เข้าศึกษาในสำนักวิชา',
    'พันธมิตรระดับตระกูลจะช่วยเกื้อหนุนทายาทรุ่นถัดไปทั้งในด้านการเมือง เศรษฐกิจ และความปลอดภัย',
    ['cbp_27_isekai_noble_council_diplomacy', 'cbp_26_isekai_caravan_trade_pact', 'cbp_20_power_school_curriculum_application', 'cbp_18_civic_mediation_compromise'],
    ['fup_26_isekai_royal_patronage_offer', 'fup_25_isekai_intercity_trade_route'], 3, 24, 'NONE', ['isekai', 'alliance', 'dynasty']],
  ['arch_isk_40_dynasty_chronicle_legacy', 'isekai', 'ISEKAI_DYNASTY_HERITAGE', 'DYNASTY_SCOPE', 40, 85, undefined, undefined, undefined, undefined, 'DESCENDANT', true,
    'บันทึกมหาพงศาวดารตระกูลและมรดกแห่งสองยุคสมัย',
    'คุณและ {actorName} ร่วมกันจัดทำหอจดหมายเหตุประจำตระกูลที่รวบรวมทั้งประวัติการเดินทาง วิชาเวทที่คิดค้น และพันธสัญญาสำคัญทั้งหมด',
    '{actorName} ภาคภูมิใจในรากฐานที่คุณสร้างไว้และตั้งใจจะสืบสานเจตนารมณ์ของตระกูลต่อไป',
    'คุณสามารถเรียบเรียงพงศาวดารและถ่ายทอดบทเรียนชีวิต จารึกคัมภีร์มรดกฉบับสมบูรณ์ หรือจัดตั้งกองทุนสนับสนุนการศึกษาให้ทายาท',
    'มหาพงศาวดารตระกูลจะกลายเป็นเข็มทิศนำทางให้ลูกหลานรุ่นต่อๆ ไปก้าวเดินอย่างมีเกียรติและมีเป้าหมาย',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_28_isekai_dynasty_heirloom_ritual', 'cbp_20_power_school_curriculum_application', 'cbp_06_sponsor_friend_education'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_27_isekai_dynasty_grimoire_inherited', 'fup_48_dynasty_chronicle_completed'], 4, 36, 'ONCE_PER_CHARACTER', ['isekai', 'chronicle', 'dynasty']]
];

const HUNTER_TUPLES: ArchetypeTuple[] = [
  // Pre-First Gate Life (6: requiresPreFirstGate = true)
  ['arch_hnt_01_pre_gate_school_science', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'CHARACTER_SCOPE', 6, 17, true, undefined, undefined, undefined, 'MENTOR', true,
    'ชั้นเรียนวิทยาศาสตร์และการฝึกสังเกตในโลกยุคปกติ',
    'ในห้องเรียนของ {locationName} ก่อนที่โลกจะรู้จักปรากฏการณ์เกต {actorName} ได้ตั้งโจทย์ให้วิเคราะห์โครงสร้างพลังงานและฟิสิกส์พื้นฐาน',
    '{actorName} อยากปลูกฝังทักษะการคิดวิเคราะห์และการสังเกตความผิดปกติของสภาพแวดล้อมให้นักเรียน',
    'คุณสามารถตั้งใจสังเกตและจดบันทึก ขอคำชี้แนะเพิ่มเติมจากครู หรือทำโครงงานกลุ่มร่วมกับเพื่อนในชั้นเรียน',
    'พื้นฐานการคิดวิเคราะห์ในวัยเรียนจะกลายเป็นต้นทุนสำคัญเมื่อโลกก้าวเข้าสู่ยุคแห่งการเปลี่ยนแปลง',
    ['cbp_01_curious_observation', 'cbp_04_seek_mentor_guidance', 'cbp_05_peer_collaborative_project', 'cbp_02_disciplined_practice'],
    ['fup_01_childhood_curiosity_sparks_mentor', 'fup_04_mentor_special_assignment'], 1, 18, 'ONCE_PER_CHARACTER', ['hunter', 'pre_gate', 'school']],
  ['arch_hnt_02_pre_gate_sports_and_discipline', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'CHARACTER_SCOPE', 7, 17, true, undefined, undefined, undefined, 'FRIEND', true,
    'การฝึกซ้อมกีฬาและสร้างสมรรถภาพร่างกายในวัยเรียน',
    'หลังเลิกเรียน คุณและ {actorName} ใช้เวลาฝึกซ้อมร่างกายและทักษะการเคลื่อนไหวในสนามกีฬาของ {locationName}',
    '{actorName} ต้องการมีคู่ซ้อมที่ช่วยผลักดันให้รักษาวินัยการออกกำลังกายอย่างสม่ำเสมอ',
    'คุณสามารถฝึกซ้ำตามตารางอย่างเคร่งครัด ร่วมวางแผนการซ้อมเป็นทีม หรือจัดสมดุลเวลาพักผ่อนให้เหมาะสม',
    'ร่างกายที่แข็งแรงและปฏิกิริยาตอบสนองที่ฉับไวจะช่วยให้คุณเอาตัวรอดได้เมื่อเกิดเหตุฉุกเฉินในอนาคต',
    ['cbp_02_disciplined_practice', 'cbp_05_peer_collaborative_project', 'cbp_01_curious_observation', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_02_consistent_practice_unlocks_breakthrough', 'fup_05_peer_project_recognition'], 1, 18, 'NONE', ['hunter', 'pre_gate', 'training']],
  ['arch_hnt_03_pre_gate_urban_routine_and_dreams', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'HOUSEHOLD_SCOPE', 8, 17, true, undefined, undefined, undefined, 'PARENT', false,
    'วิถีชีวิตเมืองที่สงบสุขและความฝันก่อนวันโลกเปลี่ยน',
    'ในค่ำคืนที่เงียบสงบของ {locationName} คุณนั่งพูดคุยกับ {actorName} เกี่ยวกับแผนการเรียนและอาชีพในโลกยุคปัจจุบัน',
    '{actorName} อยากเห็นคุณเติบโตอย่างมั่นคงและมีความรู้ติดตัวไม่ว่าอนาคตของสังคมจะเปลี่ยนไปอย่างไร',
    'คุณสามารถช่วยแบ่งเบาภาระในบ้าน ตั้งใจทบทวนบทเรียน หรือฝึกสังเกตข่าวสารความเปลี่ยนแปลงของโลก',
    'ความผูกพันในครอบครัวและวินัยในชีวิตประจำวันคือหลักยึดทางใจเมื่อโลกต้องเผชิญวิกฤตใหญ่',
    ['cbp_03_family_heartfelt_support', 'cbp_02_disciplined_practice', 'cbp_01_curious_observation', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_03_family_bond_support_return'], 1, 18, 'NONE', ['hunter', 'pre_gate', 'family']],
  ['arch_hnt_04_pre_gate_subtle_atmospheric_anomaly', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'WORLD_SCOPE', 10, 17, true, undefined, undefined, undefined, 'RESEARCHER', true,
    'คลื่นสัญญาณรบกวนและอนุภาคปริศนาที่ยังไม่มีชื่อเรียก',
    'เครื่องมือวัดคลื่นแม่เหล็กไฟฟ้าในห้องทดลองของ {actorName} ตรวจพบความผันผวนระดับจุลภาคในอากาศที่นักวิทยาศาสตร์ยังไม่สามารถอธิบายได้',
    '{actorName} กำลังรวบรวมข้อมูลความผิดปกติของชั้นบรรยากาศด้วยความสงสัยเชิงวิชาการ',
    'คุณสามารถช่วยสังเกตและบันทึกค่าความคลาดเคลื่อน ร่วมทำการทดลองตรวจวัด หรือตรวจสอบข้อมูลอ้างอิงเพิ่มเติม',
    'การได้เห็นสัญญาณเตือนล่วงหน้าก่อนใครทำให้คุณเข้าใจธรรมชาติของพลังงานยุคใหม่ได้เร็วกว่าคนทั่วไป',
    ['cbp_01_curious_observation', 'cbp_19_technical_research_experiment', 'cbp_07_cautious_background_research', 'cbp_04_seek_mentor_guidance'],
    ['fup_18_research_publication_or_patent', 'fup_07_due_diligence_reveals_opportunity'], 2, 24, 'ONCE_PER_WORLD', ['hunter', 'pre_gate', 'anomaly']],
  ['arch_hnt_05_pre_gate_career_foundation', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'CHARACTER_SCOPE', 14, 17, true, undefined, undefined, undefined, 'MENTOR', true,
    'การวางรากฐานทักษะวิชาชีพในสังคมยุคก่อนเกต',
    '{actorName} เปิดโอกาสให้คุณเรียนรู้ทักษะการจัดการ การปฐมพยาบาลเบื้องต้น และการทำงานร่วมกับผู้อื่นในเมือง',
    '{actorName} เชื่อว่าทักษะการแก้ปัญหาหน้างานและการประสานงานเป็นสิ่งที่ใช้ได้ในทุกสถานการณ์',
    'คุณสามารถฝึกปฏิบัติงานตามมาตรฐาน ฝึกทักษะปฐมพยาบาลเบื้องต้น หรือขอคำปรึกษาเรื่องการวางแผนอนาคต',
    'ทักษะวิชาชีพพื้นฐานจะช่วยให้คุณปรับตัวเข้ากับโครงสร้างองค์กรยุคหลัง First Gate ได้อย่างรวดเร็ว',
    ['cbp_09_career_practical_application', 'cbp_17_medical_first_aid_intervention', 'cbp_04_seek_mentor_guidance', 'cbp_02_disciplined_practice'],
    ['fup_08_career_promotion_or_headhunt', 'fup_16_patient_gratitude_return'], 2, 18, 'NONE', ['hunter', 'pre_gate', 'foundation']],
  ['arch_hnt_06_pre_gate_family_preparedness', 'hunter', 'HUNTER_PRE_GATE_LIFE', 'HOUSEHOLD_SCOPE', 10, 17, true, undefined, undefined, undefined, 'PARENT', false,
    'การซ้อมแผนรับมือเหตุฉุกเฉินและการเตรียมพร้อมของบ้าน',
    'ข่าวแผ่นดินไหวขนาดเล็กและไฟตกในบางเขตของ {locationName} ทำให้ {actorName} ชวนคนในบ้านจัดกระเป๋ายังชีพและกำหนดจุดนัดพบฉุกเฉิน',
    '{actorName} ต้องการให้ทุกคนในบ้านรู้ขั้นตอนการติดต่อและการช่วยเหลือกันหากเกิดเหตุไม่คาดฝันขึ้นในเมือง',
    'คุณสามารถร่วมจัดระบบความปลอดภัยและเสบียงในบ้าน ฝึกทักษะปฐมพยาบาลเบื้องต้น หรือตรวจสอบเส้นทางปลอดภัยรอบบ้าน',
    'การเตรียมความพร้อมของครอบครัวก่อนเกิด First Gate จะช่วยลดความตื่นตระหนกเมื่อวันโลกเปลี่ยนมาถึง',
    ['cbp_03_family_heartfelt_support', 'cbp_17_medical_first_aid_intervention', 'cbp_01_curious_observation', 'cbp_14_restructure_debt_and_recover'],
    ['fup_03_family_bond_support_return', 'fup_50_pre_gate_preparedness_payoff'], 2, 24, 'ONCE_PER_WORLD', ['hunter', 'pre_gate', 'preparedness']],

  // Awakening & Power (8: requiresPostFirstGate = true)
  ['arch_hnt_07_post_gate_world_adaptation', 'hunter', 'HUNTER_AWAKENING_POWER', 'WORLD_SCOPE', 12, 75, undefined, true, undefined, undefined, 'PARENT', false,
    'การจัดระเบียบชีวิตท่ามกลางโลกยุคหลังการเปิดของเกต',
    'หลังจากเกตและพลังงานอีเธอร์กลายเป็นส่วนหนึ่งของโลก วิถีชีวิตใน {locationName} เปลี่ยนไปอย่างสิ้นเชิง โดย {actorName} ปรึกษาคุณเรื่องการปรับตัวของครอบครัว',
    '{actorName} ต้องการให้ครอบครัวมีทั้งความปลอดภัยและทิศทางอาชีพที่สอดคล้องกับโลกยุคใหม่',
    'คุณสามารถวางแผนรักษาความปลอดภัยให้ครอบครัว ปรับทักษะเข้าสู่สายงานยุคเกต หรือตรวจสอบข้อมูลมาตรการของสมาคมฮันเตอร์',
    'การตั้งหลักได้อย่างมั่นคงในยุคหลัง First Gate คือก้าวแรกของการอยู่รอดและการเติบโตในระยะยาว',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_10_career_pivot_retraining', 'cbp_07_cautious_background_research', 'cbp_03_family_heartfelt_support'],
    ['fup_32_hunter_city_safety_recognition', 'fup_09_cross_domain_career_breakthrough'], 3, 24, 'ONCE_PER_CHARACTER', ['hunter', 'post_gate', 'adaptation']],
  ['arch_hnt_08_divergent_awakening_friends', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 14, 50, undefined, true, undefined, undefined, 'FRIEND', false,
    'ผลการตรวจวัดคลื่นพลังและเส้นทางที่ต่างกันของเพื่อนสนิท',
    'ศูนย์ประเมินศักยภาพฮันเตอร์ประกาศผลการตรวจวัดคลื่นอีเธอร์ ทำให้คุณและ {actorName} ต้องพูดคุยถึงบทบาทของแต่ละคนในโลกยุคใหม่',
    '{actorName} อยากรักษาความสัมพันธ์และหาทางร่วมมือกันแม้ระดับการตื่นรู้หรือสายพลังของแต่ละคนจะแตกต่างกัน',
    'คุณสามารถวางแผนร่วมมือข้ามสายงาน (ฮันเตอร์-ฝ่ายสนับสนุน/วิจัย) ร่วมฝึกฝนพัฒนาทักษะ หรือให้กำลังใจและเกื้อกูลกัน',
    'ความร่วมมือระหว่างผู้ตื่นรู้และผู้เชี่ยวชาญเฉพาะทางจะสร้างเครือข่ายที่แข็งแกร่งเกินกว่าการลุยเดี่ยว',
    ['cbp_05_peer_collaborative_project', 'cbp_10_career_pivot_retraining', 'cbp_02_disciplined_practice', 'cbp_03_family_heartfelt_support'],
    ['fup_05_peer_project_recognition', 'fup_51_hunter_support_specialist_bond'], 2, 24, 'NONE', ['hunter', 'awakening', 'friendship']],
  ['arch_hnt_09_ether_control_calibration', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 14, 70, undefined, true, true, undefined, 'MENTOR', true,
    'การฝึกควบคุมความเสถียรของคลื่นอีเธอร์และพลังตื่นรู้',
    'ในห้องฝึกควบคุมพลังของสมาคม {actorName} แนะนำให้คุณปรับจังหวะการปล่อยคลื่นพลังตื่นรู้ให้แม่นยำและสูญเสียพลังงานน้อยที่สุด',
    '{actorName} ย้ำว่าฮันเตอร์ที่อยู่รอดได้นานคือผู้ที่ควบคุมพลังได้ละเอียด ไม่ใช่ผู้ที่ใช้พลังอย่างสิ้นเปลือง',
    'คุณสามารถฝึกควบคุมพลังตามหลักสูตรสำนัก/ศูนย์ฝึก ทดสอบการใช้พลังทางยุทธวิธี หรือทำการทดลองวัดค่าอีเธอร์',
    'ค่าการควบคุมพลังที่เพิ่มขึ้นจะปลดล็อกเส้นทางวิวัฒนาการสายพลังและลดภาระร่างกายเมื่อใช้สกิลขั้นสูง',
    ['cbp_20_power_school_curriculum_application', 'cbp_29_hunter_tactical_gate_recon', 'cbp_02_disciplined_practice', 'cbp_19_technical_research_experiment'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_28_hunter_recon_intel_advantage'], 2, 15, 'NONE', ['hunter', 'ether_control', 'awakened']],
  ['arch_hnt_10_non_awakened_specialist_path', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 15, 70, undefined, true, undefined, true, 'RESEARCHER', true,
    'เส้นทางผู้เชี่ยวชาญเทคโนโลยีอีเธอร์และการบริหารจัดการยุคเกต',
    '{actorName} ชี้ให้เห็นว่าในยุคที่เกตปรากฏขึ้นทั่วเมือง โลกไม่ได้ต้องการเพียงผู้ปะทะแนวหน้า แต่ต้องการผู้เชี่ยวชาญด้านวิเคราะห์แกนพลังงาน ยุทธโธปกรณ์ และการบริหารจัดการอย่างยิ่ง',
    '{actorName} ชวนคุณเข้าพัฒนาความเชี่ยวชาญสายสนับสนุนและเทคโนโลยีฮันเตอร์ที่มีผลตอบแทนและอิทธิพลสูง',
    'คุณสามารถร่วมวิจัยพลังงานแกนมานา พัฒนาทักษะบริหารจัดการและวางแผน หรือสร้างเครือข่ายธุรกิจสนับสนุนฮันเตอร์',
    'ผู้ที่ไม่ตื่นรู้แต่กุมเทคโนโลยีและห่วงโซ่อุปทานฮันเตอร์สามารถก้าวขึ้นเป็นบุคคลสำคัญระดับประเทศได้เช่นกัน',
    ['cbp_32_hunter_ether_core_research', 'cbp_10_career_pivot_retraining', 'cbp_12_advise_business_without_capital', 'cbp_09_career_practical_application'],
    ['fup_31_hunter_ether_tech_patent', 'fup_09_cross_domain_career_breakthrough'], 3, 18, 'NONE', ['hunter', 'non_awakened', 'specialist']],
  ['arch_hnt_11_unique_technique_development', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 16, 70, undefined, true, true, undefined, 'RESEARCHER', true,
    'การคิดค้นและปรับแต่งท่าไม้ตายเฉพาะตัวสำหรับภารกิจเกต',
    'ประสบการณ์จากการเผชิญหน้ากับสภาพแวดล้อมในเกตทำให้คุณและ {actorName} เริ่มออกแบบรูปแบบการใช้พลังเฉพาะตัวที่เหมาะกับสไตล์ของคุณที่สุด',
    '{actorName} ช่วยวิเคราะห์จุดแข็งและอัตราการใช้พลังงานเพื่อให้วิชาใหม่ใช้งานจริงได้ในสนามรบ',
    'คุณสามารถดำเนินการทดลองวิจัยและบันทึกสูตรวิชา ทดสอบใช้งานในห้องจำลองยุทธวิธี หรือใช้หลักสูตรสำนักช่วยขัดเกลา',
    'การพัฒนาวิชาเฉพาะตัวสำเร็จจะยกระดับความสามารถในการรับมือเกตระดับสูงและสามารถบันทึกเป็นตำราสืบทอดได้',
    ['cbp_19_technical_research_experiment', 'cbp_29_hunter_tactical_gate_recon', 'cbp_20_power_school_curriculum_application', 'cbp_02_disciplined_practice'],
    ['fup_18_research_publication_or_patent', 'fup_28_hunter_recon_intel_advantage'], 3, 18, 'NONE', ['hunter', 'custom_skill', 'technique']],
  ['arch_hnt_12_power_overstrain_recovery', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 15, 72, undefined, true, true, undefined, 'PARTNER', false,
    'ภาวะโอเวอร์โหลดของช่องพลังและการปรับสมดุลร่างกาย',
    'การฝืนรีดเร้นพลังตื่นรู้ติดต่อกันทำให้เกิดอาการล้าของเส้นประสาทอีเธอร์ โดย {actorName} เตือนให้คุณเร่งดูแลรักษาก่อนจะเกิดแผลเรื้อรัง',
    '{actorName} เป็นห่วงความปลอดภัยระยะยาวของคุณมากกว่าผลตอบแทนจากภารกิจระยะสั้น',
    'คุณสามารถเข้ารับการปฐมพยาบาลและบำบัดฟื้นฟู จัดตารางพักฟื้นและปรับโครงสร้างการฝึก หรือวิจัยหาวิธีลดภาระของวิชา',
    'การฟื้นฟูและปรับสมดุลช่องพลังอย่างถูกวิธีจะช่วยให้คุณกลับมาแข็งแกร่งโดยไม่ทิ้งผลข้างเคียงถาวร',
    ['cbp_17_medical_first_aid_intervention', 'cbp_14_restructure_debt_and_recover', 'cbp_19_technical_research_experiment', 'cbp_03_family_heartfelt_support'],
    ['fup_16_patient_gratitude_return', 'fup_13_comeback_after_recovery'], 3, 18, 'NONE', ['hunter', 'overstrain', 'recovery']],
  ['arch_hnt_13_second_awakening_breakthrough', 'hunter', 'HUNTER_AWAKENING_POWER', 'CHARACTER_SCOPE', 20, 75, undefined, true, true, undefined, 'MENTOR', false,
    'การทะลวงขีดจำกัดสู่การตื่นรู้ครั้งที่สอง (Second Awakening)',
    'ท่ามกลางการฝึกฝนและประสบการณ์จริงที่สั่งสมมาจนถึงขีดสุด แก่นพลังตื่นรู้ในร่างของคุณเกิดการวิวัฒนาการและขยายขีดความสามารถขึ้นอีกระดับ',
    '{actorName} เข้ามาช่วยควบคุมสภาพแวดล้อมในห้องทดสอบเพื่อให้คุณก้าวข้ามขีดจำกัดได้อย่างสมบูรณ์',
    'คุณสามารถใช้สมาธิและเซนส์ประสานคลื่นพลังใหม่ นำหลักวิชาสำนักมาจัดระเบียบพลัง หรือเข้าทดสอบประจัญบานเพื่อวัดขีดความสามารถใหม่',
    'การตื่นรู้ครั้งที่สองจะยกระดับความเข้าใจแก่นแท้ของพลังและเปลี่ยนสถานะของคุณในวงการฮันเตอร์อย่างถาวร',
    ['cbp_29_hunter_tactical_gate_recon', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_20_power_school_curriculum_application', 'cbp_02_disciplined_practice'],
    ['fup_49_second_awakening_resonance', 'fup_29_hunter_raid_commendation'], 5, 30, 'ONCE_PER_CHARACTER', ['hunter', 'second_awakening', 'breakthrough']],
  ['arch_hnt_14_combat_instructor_mentorship', 'hunter', 'HUNTER_AWAKENING_POWER', 'ORGANIZATION_SCOPE', 22, 75, undefined, true, undefined, undefined, 'STUDENT', true,
    'การถ่ายทอดประสบการณ์ภาคสนามและหลักวิชาให้ฮันเตอร์รุ่นใหม่',
    '{actorName} ฮันเตอร์รุ่นใหม่เข้ามาขอคำชี้แนะจากคุณเกี่ยวกับการควบคุมสติและการใช้พลังอย่างมีประสิทธิภาพในสถานการณ์จริง',
    '{actorName} ศรัทธาในประวัติการทำงานของคุณและอยากเรียนรู้หลักคิดที่ช่วยให้รอดชีวิตและทำภารกิจสำเร็จ',
    'คุณสามารถถ่ายทอดบทเรียนและหลักสูตรสำนักวิชา พาฝึกจำลองการอ่านคลื่นเกต หรือมอบบันทึกแนวทางปฏิบัติให้ศึกษา',
    'การสร้างลูกศิษย์ที่มีคุณภาพจะขยายอิทธิพลของสำนักฝึกของคุณและสร้างพันธมิตรที่พึ่งพาได้ในระยะยาว',
    ['cbp_20_power_school_curriculum_application', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_29_hunter_tactical_gate_recon', 'cbp_04_seek_mentor_guidance'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_14_heir_applies_ancestor_lesson'], 2, 18, 'NONE', ['hunter', 'mentorship', 'school']],

  // Hunter Missions & Team Operations (8: requiresPostFirstGate = true)
  ['arch_hnt_15_gate_recon_and_breach', 'hunter', 'HUNTER_MISSION_TEAM', 'CHARACTER_SCOPE', 16, 68, undefined, true, undefined, undefined, 'GUILD_MEMBER', true,
    'ภารกิจสแกนความถี่และบุกเบิกทางเข้าเกตที่เพิ่งเปิด',
    'เกตแห่งใหม่ปรากฏขึ้นในเขตของ {locationName} โดย {actorName} ประสานงานให้คุณเข้าร่วมทีมประเมินและเข้าเคลียร์พื้นที่ระยะแรก',
    '{actorName} ต้องการข้อมูลความหนาแน่นอีเธอร์ที่แม่นยำและการเข้าควบคุมพื้นที่อย่างรัดกุม',
    'คุณสามารถดำเนินการสแกนคลื่นความถี่เกตและวางแผนยุทธวิธี นำทีมเข้าปะทะเคลียร์แนวหน้า หรือเตรียมจุดปฐมพยาบาลและส่งกำลังบำรุง',
    'การประเมินและเข้าเคลียร์เกตอย่างเป็นระบบช่วยลดการสูญเสียและสร้างผลงานเด่นในทะเบียนสมาคม',
    ['cbp_29_hunter_tactical_gate_recon', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_17_medical_first_aid_intervention', 'cbp_07_cautious_background_research'],
    ['fup_28_hunter_recon_intel_advantage', 'fup_29_hunter_raid_commendation'], 3, 12, 'NONE', ['hunter', 'gate', 'recon']],
  ['arch_hnt_16_raid_team_role_coordination', 'hunter', 'HUNTER_MISSION_TEAM', 'ORGANIZATION_SCOPE', 17, 68, undefined, true, undefined, undefined, 'GUILD_MEMBER', true,
    'การจัดวางตำแหน่งและการประสานงานของทีมเรด (Raid Team)',
    'ก่อนเริ่มปฏิบัติการในเกตที่มีโครงสร้างซับซ้อน {actorName} ได้เรียกประชุมสมาชิกเพื่อจัดสรรบทบาทแนวหน้า แนวรับ และฝ่ายสนับสนุน',
    '{actorName} ต้องการให้ทุกคนทำงานสอดประสานกันเป็นหนึ่งเดียวเพื่อลดความเสี่ยงจากกับดักและฝูงมอนสเตอร์',
    'คุณสามารถช่วยวางแผนยุทธวิธีและจุดสกัด รับหน้าที่แนวหน้าเข้าปะทะ หรือใช้อำนาจในทีมจัดระเบียบการสั่งการ',
    'ทีมที่มีการประสานงานยอดเยี่ยมจะสามารถพิชิตเกตได้รวดเร็วและได้รับโบนัสค่าตอบแทนเต็มจำนวน',
    ['cbp_29_hunter_tactical_gate_recon', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_16_organization_authority_directive', 'cbp_05_peer_collaborative_project'],
    ['fup_28_hunter_recon_intel_advantage', 'fup_29_hunter_raid_commendation'], 3, 15, 'NONE', ['hunter', 'raid', 'teamwork']],
  ['arch_hnt_17_ether_anomaly_investigation', 'hunter', 'HUNTER_MISSION_TEAM', 'WORLD_SCOPE', 16, 70, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การตรวจสอบจุดรั่วไหลของคลื่นอีเธอร์และการกลายพันธุ์ของพื้นที่',
    '{actorName} ตรวจพบว่าพื้นที่รอบเกตแห่งหนึ่งมีค่าความเข้มข้นอีเธอร์สูงผิดปกติแม้จะยังไม่ถึงเวลาเกตแตก',
    '{actorName} ต้องการเก็บตัวอย่างและวิเคราะห์โครงสร้างคลื่นก่อนที่มันจะขยายวงกระทบเขตที่อยู่อาศัย',
    'คุณสามารถใช้เซนส์และเครื่องมือสแกนคลื่นความถี่ ดำเนินการวิจัยแกนพลังงานในพื้นที่ หรือวางแนวป้องกันคุ้มครองเขตพลเรือน',
    'การค้นพบสาเหตุของความผิดปกติทางอีเธอร์จะช่วยป้องกันภัยพิบัติและสร้างองค์ความรู้ใหม่ให้ศูนย์วิจัย',
    ['cbp_29_hunter_tactical_gate_recon', 'cbp_32_hunter_ether_core_research', 'cbp_33_hunter_civilian_shelter_support', 'cbp_07_cautious_background_research'],
    ['fup_28_hunter_recon_intel_advantage', 'fup_31_hunter_ether_tech_patent'], 3, 15, 'NONE', ['hunter', 'anomaly', 'research']],
  ['arch_hnt_18_monster_specimen_collection', 'hunter', 'HUNTER_MISSION_TEAM', 'CHARACTER_SCOPE', 16, 68, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'ภารกิจเก็บกู้แกนมานาและตัวอย่างชิ้นส่วนมอนสเตอร์หายาก',
    'ศูนย์วิจัยและโรงงานยุทธโธปกรณ์ที่ {actorName} สังกัดอยู่ ต้องการแกนมานาที่สมบูรณ์จากมอนสเตอร์ในเกตเพื่อใช้พัฒนาอุปกรณ์รุ่นใหม่',
    '{actorName} ยินดีจ่ายค่าตอบแทนพิเศษหากสามารถเก็บกู้แกนมานาโดยไม่ทำให้โครงสร้างผลึกแตกร้าว',
    'คุณสามารถเข้าปะทะและเก็บกู้ด้วยความแม่นยำ ร่วมวิเคราะห์และสกัดแกนพลังงาน หรือเจรจาทำสัญญาส่งมอบระยะยาว',
    'แกนมานาคุณภาพสูงสร้างทั้งรายได้ก้อนใหญ่และเป็นวัตถุดิบสำคัญในการวิจัยพัฒนาสายพลัง',
    ['cbp_30_hunter_raid_vanguard_execution', 'cbp_32_hunter_ether_core_research', 'cbp_31_hunter_guild_contract_negotiation', 'cbp_13_leverage_existing_business_supply'],
    ['fup_29_hunter_raid_commendation', 'fup_31_hunter_ether_tech_patent'], 3, 15, 'NONE', ['hunter', 'specimen', 'mana_core']],
  ['arch_hnt_19_tactical_skill_application', 'hunter', 'HUNTER_MISSION_TEAM', 'CHARACTER_SCOPE', 16, 70, undefined, true, true, undefined, 'GUILD_MEMBER', false,
    'จังหวะชี้ขาดในการใช้วิชาเฉพาะตัวพลิกสถานการณ์ในเกต',
    'ระหว่างการสำรวจชั้นในของเกต ทีมของ {actorName} ต้องเผชิญกับรูปแบบการโจมตีที่ไม่คาดคิดของบอสประจำพื้นที่',
    '{actorName} ส่งสัญญาณขอให้คุณใช้ความสามารถเฉพาะตัวเข้าเปิดช่องว่างหรือสกัดกั้นการโจมตีหลัก',
    'คุณสามารถตัดสินใจเข้าปะทะแนวหน้าอย่างเด็ดขาด ใช้เซนส์อ่านจังหวะช่องโหว่ หรือใช้หลักวิชาสำนักเข้าควบคุมพื้นที่',
    'การตัดสินใจใช้ทักษะที่เหมาะสมกับจังหวะวิกฤตจะเปลี่ยนสถานการณ์คับขันให้กลายเป็นชัยชนะที่งดงาม',
    ['cbp_30_hunter_raid_vanguard_execution', 'cbp_29_hunter_tactical_gate_recon', 'cbp_20_power_school_curriculum_application', 'cbp_17_medical_first_aid_intervention'],
    ['fup_29_hunter_raid_commendation', 'fup_28_hunter_recon_intel_advantage'], 4, 15, 'NONE', ['hunter', 'tactical', 'combat']],
  ['arch_hnt_20_injured_comrade_extraction', 'hunter', 'HUNTER_MISSION_TEAM', 'CHARACTER_SCOPE', 16, 70, undefined, true, undefined, undefined, 'GUILD_MEMBER', false,
    'ปฏิบัติการคุ้มกันและนำตัวเพื่อนร่วมทีมที่บาดเจ็บออกจากพื้นที่เสี่ยง',
    'ในระหว่างการปะทะ {actorName} ได้รับบาดเจ็บจากแรงอัดของมอนสเตอร์และต้องการการปฐมพยาบาลพร้อมการคุ้มกันออกจากโซนปะทะ',
    '{actorName} พยายามฝืนสู้ต่อเพื่อไม่ให้เป็นภาระของทีม แต่สภาพร่างกายกำลังถึงขีดจำกัด',
    'คุณสามารถเข้าปฐมพยาบาลและประคองอาการทันที บุกสกัดมอนสเตอร์เพื่อเปิดทางถอย หรือสั่งการปรับรูปขบวนคุ้มกัน',
    'การไม่ทอดทิ้งเพื่อนร่วมทีมในยามคับขันจะสร้างความผูกพันระดับชีวิตและความเคารพจากฮันเตอร์ทุกคน',
    ['cbp_17_medical_first_aid_intervention', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_29_hunter_tactical_gate_recon', 'cbp_16_organization_authority_directive'],
    ['fup_16_patient_gratitude_return', 'fup_52_rescued_comrade_lifelong_loyalty'], 4, 18, 'NONE', ['hunter', 'rescue', 'comrade']],
  ['arch_hnt_21_civilian_evacuation_escort', 'hunter', 'HUNTER_MISSION_TEAM', 'WORLD_SCOPE', 16, 72, undefined, true, undefined, undefined, 'POLITICAL_LEADER', true,
    'การเปิดเส้นทางอพยพและคุ้มครองพลเรือนใกล้แนวเกต',
    'สัญญาณเตือนภัยระดับสูงดังขึ้นในเขตชุมชนของ {locationName} โดย {actorName} ขอความร่วมมือในการเร่งอพยพประชาชนเข้าสู่ศูนย์หลบภัยใต้ดิน',
    '{actorName} ต้องการให้การอพยพเสร็จสิ้นก่อนที่คลื่นมอนสเตอร์ระลอกแรกจะหลุดออกมาจากแนวกันชน',
    'คุณสามารถเข้าวางแนวป้องกันและอพยพพลเรือน บุกสกัดแนวหน้าเพื่อซื้อเวลา หรือเข้าดูแลปฐมพยาบาลผู้บาดเจ็บระหว่างทาง',
    'ทุกชีวิตที่ได้รับการปกป้องจะเปลี่ยนเป็นความศรัทธาของประชาชนและเกียรติภูมิสูงสุดในฐานะผู้พิทักษ์เมือง',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_17_medical_first_aid_intervention', 'cbp_29_hunter_tactical_gate_recon'],
    ['fup_32_hunter_city_safety_recognition', 'fup_29_hunter_raid_commendation'], 4, 18, 'NONE', ['hunter', 'evacuation', 'civilian']],
  ['arch_hnt_22_high_risk_gate_containment', 'hunter', 'HUNTER_MISSION_TEAM', 'WORLD_SCOPE', 18, 72, undefined, true, undefined, undefined, 'GUILD_MEMBER', true,
    'ศึกสกัดกั้นเกตระดับวิกฤตและการปิดผนึกรอยแยกหลัก',
    'เกตความเสี่ยงสูงใกล้ {locationName} เข้าสู่สภาวะวิกฤตที่ต้องระดมทีมระดับแนวหน้าเข้าควบคุม โดย {actorName} ร่วมยืนหยัดอยู่ในแนวป้องกันหลัก',
    '{actorName} รู้ดีว่าหากแนวกั้นนี้แตก เมืองจะต้องเผชิญความเสียหายทางเศรษฐกิจและชีวิตอย่างหนัก',
    'คุณสามารถนำทีมบุกทำลายแกนกลางรอยแยก สแกนหาจุดอ่อนของโครงสร้างเกต หรือประสานงานวางระบบป้องกันเขตเมืองและศูนย์หลบภัย',
    'การหยุดยั้งวิกฤตเกตระดับสูงคือหมุดหมายสำคัญที่จะถูกจารึกไว้ในประวัติศาสตร์ของเมืองและตระกูล',
    ['cbp_30_hunter_raid_vanguard_execution', 'cbp_29_hunter_tactical_gate_recon', 'cbp_33_hunter_civilian_shelter_support', 'cbp_16_organization_authority_directive'],
    ['fup_29_hunter_raid_commendation', 'fup_32_hunter_city_safety_recognition'], 5, 24, 'NONE', ['hunter', 'crisis', 'containment']],

  // Guilds, Organizations & Politics (6: requiresPostFirstGate = true)
  ['arch_hnt_23_guild_contract_renegotiation', 'hunter', 'HUNTER_GUILD_ORG', 'ORGANIZATION_SCOPE', 18, 70, undefined, true, undefined, undefined, 'MANAGER', true,
    'การเจรจาสัญญาสังกัดและสัดส่วนการจัดสรรแกนมานา',
    '{actorName} ผู้จัดการฝ่ายสัญญาของกิลด์นำร่างสัญญาฉบับใหม่มาเสนอให้คุณพิจารณาตามผลงานที่ผ่านมา',
    '{actorName} ต้องการรักษากำลังคนที่มีความสามารถไว้กับองค์กรภายใต้เงื่อนไขที่กิลด์ยังได้เปรียบ',
    'คุณสามารถเจรจาต่อรองสัดส่วนแกนมานาและสิทธิ์อิสระ ตรวจสอบรายละเอียดข้อผูกมัดอย่างรอบคอบ หรือปฏิเสธหากเงื่อนไขไม่เป็นธรรม',
    'สัญญาที่เป็นธรรมจะเพิ่มรายได้สุทธิและให้อิสระในการเลือกรับภารกิจที่สอดคล้องกับเป้าหมายชีวิตของคุณ',
    ['cbp_31_hunter_guild_contract_negotiation', 'cbp_07_cautious_background_research', 'cbp_18_civic_mediation_compromise', 'cbp_08_polite_decline_preserve_resources'],
    ['fup_30_hunter_guild_status_elevation', 'fup_07_due_diligence_reveals_opportunity'], 2, 18, 'NONE', ['hunter', 'guild', 'contract']],
  ['arch_hnt_24_independent_squad_founding', 'hunter', 'HUNTER_GUILD_ORG', 'ORGANIZATION_SCOPE', 20, 70, undefined, true, undefined, undefined, 'GUILD_MEMBER', true,
    'การจัดตั้งทีมปฏิบัติการอิสระและวางระเบียบทีม',
    '{actorName} และเพื่อนร่วมงานที่เชื่อมั่นในแนวทางของคุณ เสนอให้รวมกลุ่มจัดตั้งทีมปฏิบัติการที่มีอิสระในการบริหารจัดการตนเอง',
    '{actorName} อยากสร้างทีมที่เน้นความปลอดภัยของสมาชิกและการแบ่งปันผลตอบแทนอย่างโปร่งใส',
    'คุณสามารถลงทุนจัดตั้งโครงสร้างทีมและอุปกรณ์ ใช้อำนาจบริหารวางระเบียบปฏิบัติการ หรือเจรจาขอรับใบอนุญาตจากสมาคม',
    'การมีทีมปฏิบัติการของตนเองคือก้าวสำคัญสู่การสร้างกิลด์หรือองค์กรที่สืบทอดต่อให้คนรุ่นหลังได้',
    ['cbp_11_invest_cash_for_equity', 'cbp_16_organization_authority_directive', 'cbp_31_hunter_guild_contract_negotiation', 'cbp_05_peer_collaborative_project'],
    ['fup_15_organization_prestige_growth', 'fup_30_hunter_guild_status_elevation'], 3, 24, 'NONE', ['hunter', 'squad', 'leadership']],
  ['arch_hnt_25_guild_resource_allocation', 'hunter', 'HUNTER_GUILD_ORG', 'ORGANIZATION_SCOPE', 18, 70, undefined, true, undefined, undefined, 'MANAGER', false,
    'การจัดสรรยุทโธปกรณ์และงบประมาณสนับสนุนระหว่างทีมในกิลด์',
    'ทรัพยากรอุปกรณ์อีเธอร์และเวชภัณฑ์ในคลังของกิลด์มีจำกัดในเดือนนี้ โดย {actorName} เปิดประชุมเพื่อพิจารณาการจัดสรรให้แต่ละหน่วย',
    '{actorName} ต้องการจัดสรรทรัพยากรให้หน่วยที่สร้างผลลัพธ์และมีความจำเป็นสูงสุดก่อน',
    'คุณสามารถเจรจาด้วยข้อมูลภารกิจจริง ใช้อำนาจบริหารจัดลำดับความสำคัญ หรือใช้เครือข่ายธุรกิจส่วนตัวช่วยเสริมอุปทาน',
    'การจัดสรรทรัพยากรอย่างมีประสิทธิภาพช่วยรักษาความพร้อมรบขององค์กรและความเชื่อมั่นของสมาชิก',
    ['cbp_31_hunter_guild_contract_negotiation', 'cbp_16_organization_authority_directive', 'cbp_13_leverage_existing_business_supply', 'cbp_18_civic_mediation_compromise'],
    ['fup_30_hunter_guild_status_elevation', 'fup_15_organization_prestige_growth'], 2, 18, 'NONE', ['hunter', 'guild', 'resources']],
  ['arch_hnt_26_gate_clearance_bidding', 'hunter', 'HUNTER_GUILD_ORG', 'ORGANIZATION_SCOPE', 20, 72, undefined, true, undefined, undefined, 'MANAGER', true,
    'การประมูลสิทธิ์เคลียร์เกตเศรษฐกิจและสัมปทานแกนมานา',
    'สมาคมฮันเตอร์เปิดประมูลสิทธิ์การเข้าเคลียร์เกตที่มีทรัพยากรแร่อีเธอร์มูลค่าสูง โดยมี {actorName} เป็นตัวแทนเจรจา',
    '{actorName} ต้องการมอบสิทธิ์ให้ทีมที่มีทั้งความพร้อมด้านกำลังพลและแผนความปลอดภัยที่รัดกุม',
    'คุณสามารถยื่นข้อเสนอสัญญาและแผนการเคลียร์เกต วางเงินทุนค้ำประกันสัมปทาน หรือเสนอข้อมูลการสแกนความถี่เกตที่แม่นยำ',
    'การชนะสิทธิ์สัมปทานเกตเศรษฐกิจจะสร้างผลตอบแทนมหาศาลให้ทั้งองค์กรและกิจการของตระกูล',
    ['cbp_31_hunter_guild_contract_negotiation', 'cbp_11_invest_cash_for_equity', 'cbp_29_hunter_tactical_gate_recon', 'cbp_16_organization_authority_directive'],
    ['fup_30_hunter_guild_status_elevation', 'fup_10_venture_dividend_or_expansion'], 3, 20, 'NONE', ['hunter', 'bidding', 'economy']],
  ['arch_hnt_27_inter_guild_joint_operation', 'hunter', 'HUNTER_GUILD_ORG', 'WORLD_SCOPE', 18, 72, undefined, true, undefined, undefined, 'RIVAL', true,
    'ปฏิบัติการร่วมระหว่างกิลด์และการแบ่งเขตความรับผิดชอบ',
    'เกตขนาดกลางถึงใหญ่ที่ปรากฏใกล้รอยต่อเขตดูแลทำให้ทีมของคุณต้องทำงานร่วมกับกิลด์ของ {actorName}',
    '{actorName} ต้องการพิสูจน์ศักยภาพของกิลด์ตนเองแต่ก็ตระหนักว่าความประมาทอาจทำให้ทั้งสองฝ่ายเสียหาย',
    'คุณสามารถเจรจาแบ่งพื้นที่และหน้าที่อย่างเป็นธรรม นำทีมเข้าปะทะในจุดสำคัญ หรือประสานแผนการสแกนและชี้เป้าให้ทั้งสองฝ่าย',
    'ความสำเร็จในปฏิบัติการร่วมจะเปลี่ยนคู่แข่งต่างกิลด์ให้กลายเป็นพันธมิตรที่เคารพในฝีมือของคุณ',
    ['cbp_18_civic_mediation_compromise', 'cbp_30_hunter_raid_vanguard_execution', 'cbp_29_hunter_tactical_gate_recon', 'cbp_31_hunter_guild_contract_negotiation'],
    ['fup_44_rival_mutual_respect_alliance', 'fup_29_hunter_raid_commendation'], 3, 18, 'NONE', ['hunter', 'joint_op', 'rivalry']],
  ['arch_hnt_28_hunter_ethics_and_public_trust', 'hunter', 'HUNTER_GUILD_ORG', 'WORLD_SCOPE', 18, 75, undefined, true, undefined, undefined, 'POLITICAL_LEADER', true,
    'การตรวจสอบความโปร่งใสและความรับผิดชอบของฮันเตอร์ต่อสังคม',
    'เกิดกระแสวิพากษ์วิจารณ์ในสังคมเกี่ยวกับความเสียหายข้างเคียงจากการปะทะใกล้เขตเมือง โดย {actorName} เชิญผู้แทนฮันเตอร์มาร่วมวางมาตรการแก้ไข',
    '{actorName} ต้องการฟื้นฟูความเชื่อมั่นของประชาชนที่มีต่อสมาคมและกิลด์ฮันเตอร์',
    'คุณสามารถร่วมวางมาตรการคุ้มครองพลเรือนและศูนย์หลบภัย เปิดเผยข้อมูลปฏิบัติการที่โปร่งใส หรือช่วยไกล่เกลี่ยชดเชยผู้ได้รับผลกระทบ',
    'การยึดมั่นในความรับผิดชอบต่อสังคมจะทำให้คุณและองค์กรได้รับการสนับสนุนจากภาคประชาชนอย่างมั่นคง',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_18_civic_mediation_compromise', 'cbp_07_cautious_background_research', 'cbp_16_organization_authority_directive'],
    ['fup_32_hunter_city_safety_recognition', 'fup_46_integrity_reputation_reward'], 3, 24, 'NONE', ['hunter', 'ethics', 'public_trust']],

  // Research, Technology & Mana Industry (6: requiresPostFirstGate = true)
  ['arch_hnt_29_mana_core_energy_research', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'WORLD_SCOPE', 16, 75, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การวิจัยแปรรูปพลังงานจากแกนมานาสู่ระบบไฟฟ้าและอุตสาหกรรมสะอาด',
    '{actorName} กำลังพัฒนาหัวแปลงพลังงานที่สามารถดึงกระแสอีเธอร์จากแกนมานามาใช้ในภาคพลเรือนได้อย่างปลอดภัย',
    '{actorName} ต้องการผู้ร่วมวิจัยที่เข้าใจทั้งธรรมชาติของคลื่นอีเธอร์และโครงสร้างทางวิศวกรรม',
    'คุณสามารถเข้าร่วมวิจัยวิเคราะห์แกนพลังงานโดยตรง ดำเนินการทดลองควบคุมตัวแปร หรือร่วมลงทุนสนับสนุนห้องปฏิบัติการ',
    'เทคโนโลยีพลังงานแกนมานาจะสร้างสิทธิบัตรที่มีมูลค่าสูงและช่วยลดต้นทุนพลังงานให้ทั้งเมือง',
    ['cbp_32_hunter_ether_core_research', 'cbp_19_technical_research_experiment', 'cbp_11_invest_cash_for_equity', 'cbp_12_advise_business_without_capital'],
    ['fup_31_hunter_ether_tech_patent', 'fup_18_research_publication_or_patent'], 3, 18, 'NONE', ['hunter', 'mana_core', 'energy']],
  ['arch_hnt_30_hunter_equipment_prototype', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'HOUSEHOLD_SCOPE', 16, 72, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การพัฒนาและทดสอบยุทโธปกรณ์เสริมคลื่นอีเธอร์รุ่นต้นแบบ',
    'โรงงานวิจัยของ {actorName} สร้างชุดเกราะและอุปกรณ์นำเหนี่ยวคลื่นอีเธอร์รุ่นต้นแบบเสร็จสมบูรณ์และต้องการข้อมูลการทดสอบใช้งานจริง',
    '{actorName} ต้องการปรับจูนค่าการนำพลังงานของอุปกรณ์ให้ทนต่อแรงปะทะในเกตระดับสูง',
    'คุณสามารถร่วมวิจัยและปรับแต่งโครงสร้างแกนพลังงาน นำอุปกรณ์เข้าทดสอบในการฝึกภาคสนาม หรือเชื่อมโยงสายการผลิตเข้ากับธุรกิจของคุณ',
    'ยุทโธปกรณ์ที่พัฒนาสำเร็จจะช่วยเพิ่มประสิทธิภาพในการทำภารกิจและสร้างรายได้จากยอดสั่งซื้อของกิลด์ต่างๆ',
    ['cbp_32_hunter_ether_core_research', 'cbp_29_hunter_tactical_gate_recon', 'cbp_13_leverage_existing_business_supply', 'cbp_09_career_practical_application'],
    ['fup_31_hunter_ether_tech_patent', 'fup_12_supply_chain_expansion_contract'], 3, 18, 'NONE', ['hunter', 'equipment', 'prototype']],
  ['arch_hnt_31_ether_medical_therapy', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'WORLD_SCOPE', 16, 75, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การพัฒนานวัตกรรมการแพทย์บำบัดอาการบาดเจ็บจากคลื่นอีเธอร์',
    'ผู้ป่วยและฮันเตอร์จำนวนหนึ่งมีอาการตกค้างจากพิษอีเธอร์หลังออกจากเกต โดย {actorName} กำลังคิดค้นวิธีบำบัดฟื้นฟูแบบใหม่',
    '{actorName} ต้องการผสมผสานความรู้ทางการแพทย์สมัยใหม่เข้ากับศาสตร์การควบคุมพลังงานฟื้นฟู',
    'คุณสามารถเข้าช่วยดูแลและใช้วิชาการแพทย์ฟื้นฟู ร่วมวิจัยสกัดสารต้านพิษอีเธอร์ หรือสนับสนุนทุนแก่ศูนย์การแพทย์',
    'ความก้าวหน้าทางการแพทย์ยุคเกตจะช่วยชีวิตผู้คนได้มากมายและสร้างเกียรติคุณด้านมนุษยธรรม',
    ['cbp_17_medical_first_aid_intervention', 'cbp_32_hunter_ether_core_research', 'cbp_19_technical_research_experiment', 'cbp_33_hunter_civilian_shelter_support'],
    ['fup_16_patient_gratitude_return', 'fup_31_hunter_ether_tech_patent'], 3, 20, 'NONE', ['hunter', 'medical', 'therapy']],
  ['arch_hnt_32_gate_early_warning_system', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'WORLD_SCOPE', 18, 75, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การวางโครงข่ายเซ็นเซอร์ตรวจจับการเปิดของเกตล่วงหน้า',
    '{actorName} นำเสนอโครงการติดตั้งเซ็นเซอร์วัดความสั่นสะเทือนของมิติในจุดเสี่ยงทั่ว {locationName}',
    '{actorName} ต้องการข้อมูลภาคสนามจากผู้ที่คุ้นเคยกับคลื่นความถี่เกตเพื่อปรับตั้งค่าความไวของเซ็นเซอร์ให้แม่นยำ',
    'คุณสามารถใช้ทักษะสแกนคลื่นความถี่เกตช่วยสอบเทียบระบบ ร่วมวิจัยพัฒนาอัลกอริทึมตรวจจับ หรือประสานงานกับทางการเพื่อติดตั้งทั่วเมือง',
    'ระบบเตือนภัยล่วงหน้าที่แม่นยำจะเพิ่มเวลาอพยพให้ประชาชนและลดความสูญเสียของเมืองได้อย่างมหาศาล',
    ['cbp_29_hunter_tactical_gate_recon', 'cbp_32_hunter_ether_core_research', 'cbp_33_hunter_civilian_shelter_support', 'cbp_16_organization_authority_directive'],
    ['fup_28_hunter_recon_intel_advantage', 'fup_32_hunter_city_safety_recognition'], 4, 24, 'NONE', ['hunter', 'early_warning', 'sensor']],
  ['arch_hnt_33_synthetic_mana_material_patent', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'DYNASTY_SCOPE', 18, 75, undefined, true, undefined, undefined, 'RESEARCHER', true,
    'การจดสิทธิบัตรวัสดุสังเคราะห์ทนคลื่นอีเธอร์สำหรับก่อสร้างและอุตสาหกรรม',
    'ผลการวิจัยโลหะผสมและวัสดุสังเคราะห์ที่คุณและ {actorName} ร่วมกันพัฒนามีความทนทานต่อการกัดกร่อนของคลื่นเกตสูงมาก',
    '{actorName} แนะนำให้ยื่นจดสิทธิบัตรและวางโครงสร้างการอนุญาตให้ใช้สิทธิ์เชิงพาณิชย์อย่างเป็นระบบ',
    'คุณสามารถดำเนินการจดสิทธิบัตรและต่อยอดงานวิจัย เจรจาสัญญาอนุญาตใช้สิทธิ์กับสมาคม หรือใช้กิจการของตระกูลเป็นผู้ผลิตหลัก',
    'สิทธิบัตรวัสดุยุคเกตจะกลายเป็นทรัพย์สินทางปัญญาที่สร้างค่าลิขสิทธิ์ต่อเนื่องให้ตระกูลข้ามรุ่น',
    ['cbp_32_hunter_ether_core_research', 'cbp_31_hunter_guild_contract_negotiation', 'cbp_13_leverage_existing_business_supply', 'cbp_11_invest_cash_for_equity'],
    ['fup_31_hunter_ether_tech_patent', 'fup_47_dynasty_estate_prosperity'], 3, 24, 'NONE', ['hunter', 'patent', 'material']],
  ['arch_hnt_34_ether_industry_supply_chain', 'hunter', 'HUNTER_RESEARCH_INDUSTRY', 'HOUSEHOLD_SCOPE', 18, 75, undefined, true, undefined, undefined, 'CUSTOMER', true,
    'การเชื่อมโยงห่วงโซ่อุปทานตั้งแต่การเก็บกู้แกนมานาสู่โรงงานแปรรูป',
    '{actorName} ผู้ประกอบการอุตสาหกรรมใน {locationName} ต้องการทำสัญญาจัดซื้อวัตถุดิบจากเกตที่มีความสม่ำเสมอและตรวจสอบแหล่งที่มาได้',
    '{actorName} พร้อมทำสัญญาระยะยาวกับพันธมิตรที่สามารถควบคุมคุณภาพตั้งแต่ต้นน้ำถึงปลายน้ำ',
    'คุณสามารถเชื่อมโยงเครือข่ายธุรกิจและโรงงานของตน เจรจาสัญญาจัดส่งมาตรฐานสมาคม หรือวางระบบตรวจสอบคุณภาพแกนพลังงาน',
    'การกุมห่วงโซ่อุปทานอุตสาหกรรมอีเธอร์จะสร้างเสถียรภาพทางการเงินสูงสุดให้ครอบครัวและองค์กรของคุณ',
    ['cbp_13_leverage_existing_business_supply', 'cbp_31_hunter_guild_contract_negotiation', 'cbp_32_hunter_ether_core_research', 'cbp_12_advise_business_without_capital'],
    ['fup_12_supply_chain_expansion_contract', 'fup_31_hunter_ether_tech_patent'], 3, 20, 'NONE', ['hunter', 'supply_chain', 'industry']],

  // Civilian, Family & Generational Impact (6: requiresPostFirstGate = true)
  ['arch_hnt_35_civilian_reconstruction_agency', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'WORLD_SCOPE', 18, 75, undefined, true, undefined, undefined, 'POLITICAL_LEADER', true,
    'โครงการฟื้นฟูเขตเมืองและสร้างศูนย์หลบภัยมาตรฐานใหม่',
    'ทางการของ {locationName} ร่วมกับภาคเอกชนโดยมี {actorName} เป็นผู้ประสานงาน กำลังดำเนินโครงการบูรณะพื้นที่ที่เคยได้รับผลกระทบจากเกต',
    '{actorName} ต้องการทั้งทุนสนับสนุน ความรู้ทางวิศวกรรมป้องกัน และการมีส่วนร่วมของชุมชน',
    'คุณสามารถเข้าร่วมวางระบบศูนย์หลบภัยและฟื้นฟูเขตพลเรือน ลงทุนสนับสนุนโครงสร้างพื้นฐาน หรือใช้อำนาจองค์กรส่งทีมงานเข้าช่วย',
    'เมืองที่ได้รับการฟื้นฟูอย่างแข็งแกร่งจะมีเศรษฐกิจที่เติบโตและมีความปลอดภัยสูงสำหรับคนรุ่นต่อไป',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_11_invest_cash_for_equity', 'cbp_16_organization_authority_directive', 'cbp_13_leverage_existing_business_supply'],
    ['fup_32_hunter_city_safety_recognition', 'fup_15_organization_prestige_growth'], 3, 24, 'NONE', ['hunter', 'reconstruction', 'city']],
  ['arch_hnt_36_family_safety_in_gate_era', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'HOUSEHOLD_SCOPE', 16, 75, undefined, true, undefined, undefined, 'PARTNER', false,
    'การยกระดับระบบความปลอดภัยของบ้านและแผนคุ้มครองครอบครัวในยุคเกต',
    'คุณและ {actorName} ร่วมกันตรวจสอบระบบเตือนภัยและโครงสร้างป้องกันของที่พักอาศัยเพื่อให้มั่นใจว่าคนในครอบครัวจะปลอดภัยเสมอแม้ในวันที่คุณออกไปปฏิบัติภารกิจไกลบ้าน',
    '{actorName} อยากให้บ้านเป็นสถานที่ที่ทุกคนรู้สึกอุ่นใจและพร้อมรับมือทุกสถานการณ์',
    'คุณสามารถติดตั้งระบบป้องกันและเชื่อมโยงกับศูนย์หลบภัย ดูแลความอบอุ่นและสภาพจิตใจของคนในบ้าน หรือจัดวางกองทุนสำรองฉุกเฉินของครอบครัว',
    'ครอบครัวที่มีความมั่นคงและปลอดภัยคือกำลังใจสำคัญที่สุดในการเผชิญโลกที่เต็มไปด้วยความท้าทาย',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_03_family_heartfelt_support', 'cbp_14_restructure_debt_and_recover', 'cbp_32_hunter_ether_core_research'],
    ['fup_32_hunter_city_safety_recognition', 'fup_03_family_bond_support_return'], 2, 18, 'NONE', ['hunter', 'family', 'safety']],
  ['arch_hnt_37_hunter_civilian_cooperation', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'WORLD_SCOPE', 16, 75, undefined, true, undefined, undefined, 'COLLEAGUE', true,
    'เครือข่ายความร่วมมือระหว่างฮันเตอร์และหน่วยกู้ภัยพลเรือน',
    '{actorName} จากหน่วยประสานงานพลเรือนเสนอให้จัดการฝึกซ้อมร่วมระหว่างทีมฮันเตอร์ หน่วยแพทย์ฉุกเฉิน และอาสาสมัครชุมชนใน {locationName}',
    '{actorName} เห็นว่าการแบ่งบทบาทที่ชัดเจนระหว่างผู้ปะทะแนวหน้าและผู้ดูแลแนวหลังจะช่วยลดความโกลาหลยามเกิดเหตุจริง',
    'คุณสามารถร่วมวางระบบอพยพและประสานงานศูนย์หลบภัย นำทีมฝึกซ้อมการปฐมพยาบาลภาคสนาม หรือช่วยวางแผนการสื่อสารยุทธวิธี',
    'ความร่วมมือที่ไร้รอยต่อระหว่างฮันเตอร์และพลเรือนจะยกระดับดัชนีความปลอดภัยของเมืองอย่างยั่งยืน',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_17_medical_first_aid_intervention', 'cbp_29_hunter_tactical_gate_recon', 'cbp_18_civic_mediation_compromise'],
    ['fup_32_hunter_city_safety_recognition', 'fup_16_patient_gratitude_return'], 3, 20, 'NONE', ['hunter', 'cooperation', 'civilian']],
  ['arch_hnt_38_post_crisis_city_recovery', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'WORLD_SCOPE', 18, 75, undefined, true, undefined, undefined, 'POLITICAL_LEADER', false,
    'การเยียวยาและฟื้นฟูขวัญกำลังใจของเมืองหลังผ่านพ้นวิกฤตเกต',
    'หลังจากเหตุการณ์ตึงเครียดในเขตเมืองคลี่คลายลง {actorName} ได้เชิญผู้มีบทบาทสำคัญมาร่วมขับเคลื่อนแผนฟื้นฟูเศรษฐกิจและเยียวยาผู้ได้รับผลกระทบ',
    '{actorName} ต้องการให้เมืองกลับมาเดินหน้าต่อได้โดยเร็วและไม่ทิ้งใครไว้ข้างหลัง',
    'คุณสามารถเข้าสนับสนุนศูนย์หลบภัยและการฟื้นฟูชุมชน ลงพื้นที่ดูแลรักษาผู้บาดเจ็บ หรือใช้ธุรกิจของตนช่วยพยุงการจ้างงานและกระจายเสบียง',
    'การร่วมฟื้นฟูเมืองหลังวิกฤตจะเปลี่ยนความบอบช้ำให้กลายเป็นความสามัคคีและสร้างบารมีที่ยั่งยืนให้ตระกูล',
    ['cbp_33_hunter_civilian_shelter_support', 'cbp_17_medical_first_aid_intervention', 'cbp_13_leverage_existing_business_supply', 'cbp_14_restructure_debt_and_recover'],
    ['fup_32_hunter_city_safety_recognition', 'fup_13_comeback_after_recovery'], 3, 20, 'NONE', ['hunter', 'recovery', 'city']],
  ['arch_hnt_39_combat_dojo_succession', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'DYNASTY_SCOPE', 32, 85, undefined, true, undefined, undefined, 'STUDENT', true,
    'การสืบทอดศูนย์ฝึกยุทธวิธีฮันเตอร์และตำราวิชาเฉพาะทางสู่คนรุ่นใหม่',
    'ศูนย์ฝึกและหลักสูตรการใช้พลังที่คุณพัฒนาขึ้นได้รับความเชื่อถืออย่างสูง โดยมี {actorName} และทายาทพร้อมรับการถ่ายทอดเพื่อดูแลมาตรฐานของสำนักฝึกต่อไป',
    '{actorName} ตั้งใจจะรักษาวินัยการฝึกและพัฒนาเทคนิคการรับมือเกตให้ก้าวหน้าทันต่อยุคสมัย',
    'คุณสามารถจัดพิธีส่งมอบหลักสูตรสำนักฝึก ถ่ายทอดบทเรียนและบันทึกประสบการณ์จริง หรือร่วมวิจัยปรับปรุงคู่มือยุทธวิธีฉบับสมบูรณ์',
    'ศูนย์ฝึกและตำราวิชาที่สืบทอดอย่างเป็นระบบจะช่วยให้ทายาทและศิษย์รุ่นต่อไปเริ่มต้นด้วยรากฐานที่แข็งแกร่ง',
    ['cbp_20_power_school_curriculum_application', 'cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_29_hunter_tactical_gate_recon', 'cbp_32_hunter_ether_core_research'],
    ['fup_19_school_reputation_attracts_disciples', 'fup_14_heir_applies_ancestor_lesson'], 3, 24, 'NONE', ['hunter', 'dojo', 'succession']],
  ['arch_hnt_40_generational_gate_research_legacy', 'hunter', 'HUNTER_CIVILIAN_FAMILY', 'DYNASTY_SCOPE', 35, 85, undefined, true, undefined, undefined, 'DESCENDANT', true,
    'มรดกฐานข้อมูลการวิจัยเกตและเครือข่ายคุ้มครองตระกูลข้ามรุ่น',
    'ตลอดชีวิตในยุคแห่งเกต คุณได้สั่งสมทั้งบันทึกข้อมูลคลื่นความถี่ สิทธิบัตรเทคโนโลยีอีเธอร์ และเครือข่ายพันธมิตร โดยมี {actorName} ร่วมจัดทำคลังข้อมูลมรดกของตระกูล',
    '{actorName} ต้องการนำฐานข้อมูลและรากฐานที่คุณสร้างไว้ไปต่อยอดในการปกป้องเมืองและพัฒนาตระกูลในรุ่นถัดไป',
    'คุณสามารถเรียบเรียงฐานข้อมูลและถ่ายทอดบทเรียนให้ทายาท ส่งมอบสิทธิบัตรและงานวิจัยแกนพลังงาน หรือเชื่อมโยงเครือข่ายพันธมิตรสมาคมให้ทายาทรับช่วงต่อ',
    'มรดกความรู้และเครือข่ายที่คุณวางไว้จะทำให้รุ่นลูกหลานก้าวเดินในโลกยุคฮันเตอร์ได้อย่างสง่างามและมั่นคง',
    ['cbp_15_compile_family_chronicle_and_mentor_heir', 'cbp_32_hunter_ether_core_research', 'cbp_31_hunter_guild_contract_negotiation', 'cbp_20_power_school_curriculum_application'],
    ['fup_14_heir_applies_ancestor_lesson', 'fup_31_hunter_ether_tech_patent', 'fup_48_dynasty_chronicle_completed'], 4, 36, 'ONCE_PER_CHARACTER', ['hunter', 'legacy', 'dynasty']]
];

export const PHASE99_COMMON_EVENT_ARCHETYPES: ProceduralEventArchetype[] = COMMON_TUPLES.map(buildArchetype);
export const PHASE99_ISEKAI_EVENT_ARCHETYPES: ProceduralEventArchetype[] = ISEKAI_TUPLES.map(buildArchetype);
export const PHASE99_HUNTER_EVENT_ARCHETYPES: ProceduralEventArchetype[] = HUNTER_TUPLES.map(buildArchetype);

export const PHASE99_EVENT_ARCHETYPES: ProceduralEventArchetype[] = [
  ...PHASE99_COMMON_EVENT_ARCHETYPES,
  ...PHASE99_ISEKAI_EVENT_ARCHETYPES,
  ...PHASE99_HUNTER_EVENT_ARCHETYPES
];

export const PHASE99_EVENT_ARCHETYPES_BY_ID: Record<string, ProceduralEventArchetype> = Object.fromEntries(
  PHASE99_EVENT_ARCHETYPES.map((a) => [a.id, a])
);

export interface Phase99CatalogValidationReport {
  valid: boolean;
  totalArchetypes: number;
  commonArchetypes: number;
  isekaiArchetypes: number;
  hunterArchetypes: number;
  totalStoryArcs: number;
  commonStoryArcs: number;
  isekaiStoryArcs: number;
  hunterStoryArcs: number;
  totalFollowUpRules: number;
  totalChoiceBlueprints: number;
  errors: string[];
}

export function validatePhase99CatalogIntegrity(): Phase99CatalogValidationReport {
  const errors: string[] = [];
  const chineseRegex = /[\u4e00-\u9fff]/;

  if (PHASE99_COMMON_EVENT_ARCHETYPES.length !== 40) {
    errors.push(`Expected 40 Common archetypes, found ${PHASE99_COMMON_EVENT_ARCHETYPES.length}`);
  }
  if (PHASE99_ISEKAI_EVENT_ARCHETYPES.length !== 40) {
    errors.push(`Expected 40 Isekai archetypes, found ${PHASE99_ISEKAI_EVENT_ARCHETYPES.length}`);
  }
  if (PHASE99_HUNTER_EVENT_ARCHETYPES.length !== 40) {
    errors.push(`Expected 40 Hunter archetypes, found ${PHASE99_HUNTER_EVENT_ARCHETYPES.length}`);
  }
  if (PHASE99_EVENT_ARCHETYPES.length !== 120) {
    errors.push(`Expected 120 total archetypes, found ${PHASE99_EVENT_ARCHETYPES.length}`);
  }
  if (PHASE99_STORY_ARC_ARCHETYPES.length !== 24) {
    errors.push(`Expected 24 story arcs, found ${PHASE99_STORY_ARC_ARCHETYPES.length}`);
  }
  if (PHASE99_FOLLOW_UP_RULES.length !== 60) {
    errors.push(`Expected 60 follow-up rules, found ${PHASE99_FOLLOW_UP_RULES.length}`);
  }
  if (PHASE99_CHOICE_BLUEPRINTS.length !== 40) {
    errors.push(`Expected 40 choice blueprints, found ${PHASE99_CHOICE_BLUEPRINTS.length}`);
  }

  for (const arch of PHASE99_EVENT_ARCHETYPES) {
    if (arch.minAgeYears > arch.maxAgeYears) {
      errors.push(`Archetype ${arch.id} has minAgeYears > maxAgeYears`);
    }
    if (chineseRegex.test(arch.titleTemplateTh) || chineseRegex.test(arch.situationTemplateTh)) {
      errors.push(`Archetype ${arch.id} contains Chinese characters`);
    }
    for (const cbpId of arch.choiceBlueprintIds) {
      if (!PHASE99_CHOICE_BLUEPRINTS_BY_ID[cbpId]) {
        errors.push(`Archetype ${arch.id} references missing choice blueprint ${cbpId}`);
      }
    }
    for (const fupId of arch.followUpRuleIds) {
      if (!PHASE99_FOLLOW_UP_RULES_BY_ID[fupId]) {
        errors.push(`Archetype ${arch.id} references missing follow-up rule ${fupId}`);
      }
    }
  }

  for (const fup of PHASE99_FOLLOW_UP_RULES) {
    if (fup.targetArchetypeId && !PHASE99_EVENT_ARCHETYPES_BY_ID[fup.targetArchetypeId]) {
      errors.push(`Follow-up rule ${fup.id} references missing archetype ${fup.targetArchetypeId}`);
    }
    if (chineseRegex.test(fup.nameTh) || chineseRegex.test(fup.effectSummaryTh)) {
      errors.push(`Follow-up rule ${fup.id} contains Chinese characters`);
    }
  }

  for (const arc of PHASE99_STORY_ARC_ARCHETYPES) {
    if (arc.stages.length < 5) {
      errors.push(`Story arc ${arc.id} has fewer than 5 stages`);
    }
    if (arc.distinctBranchPathsTh.length < 3) {
      errors.push(`Story arc ${arc.id} has fewer than 3 branch paths`);
    }
    if (arc.endingOutcomes.length < 2) {
      errors.push(`Story arc ${arc.id} has fewer than 2 endings`);
    }
    for (const st of arc.stages) {
      for (const stageArchId of st.linkedArchetypeIds) {
        if (!PHASE99_EVENT_ARCHETYPES_BY_ID[stageArchId]) {
          errors.push(`Story arc ${arc.id} references missing stage archetype ${stageArchId}`);
        }
      }
    }
  }

  const commonArcs = PHASE99_STORY_ARC_ARCHETYPES.filter((a) => a.world === 'both').length;
  const isekaiArcs = PHASE99_STORY_ARC_ARCHETYPES.filter((a) => a.world === 'isekai').length;
  const hunterArcs = PHASE99_STORY_ARC_ARCHETYPES.filter((a) => a.world === 'hunter').length;

  return {
    valid: errors.length === 0,
    totalArchetypes: PHASE99_EVENT_ARCHETYPES.length,
    commonArchetypes: PHASE99_COMMON_EVENT_ARCHETYPES.length,
    isekaiArchetypes: PHASE99_ISEKAI_EVENT_ARCHETYPES.length,
    hunterArchetypes: PHASE99_HUNTER_EVENT_ARCHETYPES.length,
    totalStoryArcs: PHASE99_STORY_ARC_ARCHETYPES.length,
    commonStoryArcs: commonArcs,
    isekaiStoryArcs: isekaiArcs,
    hunterStoryArcs: hunterArcs,
    totalFollowUpRules: PHASE99_FOLLOW_UP_RULES.length,
    totalChoiceBlueprints: PHASE99_CHOICE_BLUEPRINTS.length,
    errors
  };
}

export {
  PHASE99_CHOICE_BLUEPRINTS,
  PHASE99_CHOICE_BLUEPRINTS_BY_ID,
  PHASE99_FOLLOW_UP_RULES,
  PHASE99_FOLLOW_UP_RULES_BY_ID,
  PHASE99_STORY_ARC_ARCHETYPES,
  PHASE99_STORY_ARC_ARCHETYPES_BY_ID
};
