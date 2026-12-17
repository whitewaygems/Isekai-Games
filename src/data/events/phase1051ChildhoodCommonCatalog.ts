import { GameEventDefinition, MonthlyFocusType, NPCRole } from '../../types/game';

export interface ChildhoodArchetypeMeta1051 {
  id: string;
  world: 'common' | 'isekai' | 'hunter';
  era?: 'PRE_FIRST_GATE' | 'POST_FIRST_GATE' | 'ANY';
  ageBand: 'INFANT_0_2' | 'EARLY_3_5' | 'MIDDLE_6_8' | 'PRETEEN_9_11';
  minAgeMonths: number;
  maxAgeMonths: number;
  semanticFamily: string;
  narrativePurpose: string;
  actionIntent: string;
  actorRole?: NPCRole;
  focusTags: MonthlyFocusType[];
  memoryCategory:
    | 'interest'
    | 'hobby'
    | 'school'
    | 'friendship'
    | 'family'
    | 'skill'
    | 'achievement'
    | 'failure'
    | 'aspiration'
    | 'mentor';
  memoryKey: string;
  memoryLabelTh: string;
  cooldownMonths: number;
  semanticCooldownMonths: number;
  automaticOnly?: boolean;
  firstMeetingScope?: boolean;
  requiresMemoryKey?: string;
}

type CompactChoiceSpec = [
  idSuffix: string,
  text: string,
  stats: Record<string, number>,
  narrative: string,
  memoryTag?: string
];

type CompactCommonRow = [
  id: string,
  ageBand: ChildhoodArchetypeMeta1051['ageBand'],
  minAgeMonths: number,
  maxAgeMonths: number,
  semanticFamily: string,
  purpose: string,
  intent: string,
  actorRole: NPCRole | undefined,
  focusTags: MonthlyFocusType[],
  memCat: ChildhoodArchetypeMeta1051['memoryCategory'],
  memKey: string,
  memLabelTh: string,
  title: string,
  desc: string,
  c1: CompactChoiceSpec,
  c2: CompactChoiceSpec,
  automaticOnly?: boolean
];

const COMMON_ROWS: CompactCommonRow[] = [
  // === AGE 0-2 (0-35 months): 12 Archetypes (Automatic / Parent-Guided) ===
  ['c1051_com_01_first_words', 'INFANT_0_2', 10, 24, 'infant_speech_milestone', 'development', 'voice_mimic', 'parent', ['rest', 'social'], 'family', 'first_words', 'คำศัพท์แรกในวัยทารก', 'เปล่งเสียงคำศัพท์แรกในบ้าน', 'ในวัยทารก {playerName} เริ่มเลียนเสียงพูดคุยของคนในบ้านและเปล่งคำแรกออกมาได้อย่างชัดเจน', ['a', 'ฝึกออกเสียงตามผู้ปกครอง', { int: 2, sense: 1, mood: 2 }, 'ผู้ปกครองจดจำช่วงเวลาอันอบอุ่นนี้ไว้ในความทรงจำครอบครัว'], ['b', 'ส่งเสียงโต้ตอบพร้อมรอยยิ้ม', { mood: 5, cha: 2, luck: 1 }, 'บรรยากาศในบ้านเต็มไปด้วยเสียงหัวเราะและความเอ็นดู'], true],
  ['c1051_com_02_first_steps', 'INFANT_0_2', 11, 22, 'infant_motor_milestone', 'development', 'walking_balance', 'parent', ['rest', 'physical'], 'skill', 'first_steps', 'ก้าวเดินแรกของชีวิต', 'เริ่มทรงตัวและก้าวเดินก้าวแรก', '{playerName} เกาะขอบโต๊ะพยุงตัวขึ้นและลองก้าวเดินด้วยตนเองท่ามกลางการดูแลของผู้ปกครอง', ['a', 'ก้าวเดินไปยังอ้อมแขนผู้ปกครอง', { agi: 1, vit: 1, mood: 3 }, 'ก้าวแรกที่มั่นคงช่วยให้ร่างกายพัฒนาตามวัยอย่างแข็งแรง'], ['b', 'ลองเดินสำรวจมุมห้องใกล้ๆ', { agi: 2, sense: 1 }, 'ความอยากรู้อยากเห็นเริ่มฉายแววตั้งแต่ก้าวแรก'], true],
  ['c1051_com_03_meet_relatives', 'INFANT_0_2', 4, 30, 'infant_family_gathering', 'family_bond', 'family_visit', 'parent', ['social', 'rest'], 'family', 'family_relatives', 'พบหน้าสมาชิกครอบครัวและญาติ', 'ต้อนรับสมาชิกครอบครัวที่มาเยี่ยม', 'สมาชิกในครอบครัวและญาติแวะมาเยี่ยมเยียน {playerName} พร้อมของฝากเล็กๆ น้อยๆ', ['a', 'มองดูใบหน้าผู้มาเยือนอย่างตั้งใจ', { sense: 2, int: 1, mood: 2 }, 'การพบปะผู้คนในครอบครัวช่วยสร้างความคุ้นเคยและความอบอุ่น'], ['b', 'ซุกตัวรับความอบอุ่นจากครอบครัว', { vit: 2, mood: 5, stress: -2 }, 'ความผูกพันในครัวเรือนแน่นแฟ้นขึ้น'], true],
  ['c1051_com_04_household_shift', 'INFANT_0_2', 6, 35, 'infant_home_change', 'household', 'home_rearrange', 'parent', ['rest', 'work'], 'family', 'home_routine', 'การจัดระเบียบบ้านใหม่เพื่อลูกน้อย', 'มุมพักผ่อนใหม่ของครอบครัว', 'ผู้ปกครองปรับมุมพักผ่อนในบ้านให้ปลอดภัยและเหมาะกับการเติบโตของ {playerName}', ['a', 'ปรับตัวเข้ากับมุมเล่นใหม่ในบ้าน', { vit: 1, mood: 3 }, 'พื้นที่ปลอดภัยช่วยให้พัฒนาการรายเดือนเป็นไปอย่างราบรื่น'], ['b', 'สำรวจเสียงและแสงรอบบ้าน', { sense: 2, mood: 2 }, 'ประสาทสัมผัสรับรู้สภาพแวดล้อมได้ดีขึ้น'], true],
  ['c1051_com_05_first_toy', 'INFANT_0_2', 8, 34, 'infant_toy_discovery', 'play', 'tactile_play', 'parent', ['rest', 'study'], 'interest', 'wooden_blocks', 'ของเล่นเสริมทักษะชิ้นแรก', 'ได้รับของเล่นไม้และชิ้นส่วนรูปทรงชิ้นแรก', 'ผู้ปกครองมอบของเล่นเสริมพัฒนาการชิ้นแรกให้ {playerName} ฝึกจับและเรียงรูปทรง', ['a', 'ลองเรียงต่อชิ้นส่วนไม้ซ้ำๆ', { int: 2, agi: 1, mood: 2 }, 'การเล่นช่วยฝึกการทำงานประสานกันของมือและสายตา'], ['b', 'เขย่าฟังจังหวะเสียงของเล่น', { sense: 2, mood: 5, cha: 1 }, 'เริ่มตอบสนองต่อจังหวะและเสียงอย่างมีชีวิตชีวา'], true],
  ['c1051_com_06_early_curiosity', 'INFANT_0_2', 16, 35, 'infant_sensory_curiosity', 'curiosity', 'observe_objects', 'parent', ['study', 'rest'], 'interest', 'early_curiosity', 'ความอยากรู้อยากเห็นต่อสิ่งรอบตัว', 'เริ่มชี้ถามชื่อสิ่งของและสังเกตรายละเอียดรอบบ้าน', '{playerName} เริ่มสนใจภาพในหนังสือนิทานและชี้ถามผู้ปกครองถึงสิ่งต่างๆ รอบตัว', ['a', 'ฟังผู้ปกครองเล่าชื่อสิ่งของทีละชิ้น', { int: 2, mood: 2 }, 'คลังคำศัพท์และความเข้าใจพื้นฐานเติบโตอย่างรวดเร็ว'], ['b', 'จ้องมองภาพสีสันในนิทาน', { sense: 2, mood: 3 }, 'เริ่มจดจำรูปทรงและสีสันได้แม่นยำขึ้น'], true],
  ['c1051_com_07_family_outing', 'INFANT_0_2', 12, 35, 'infant_short_trip', 'family_bond', 'outing_trip', 'parent', ['social', 'adventure'], 'family', 'first_outing', 'การออกนอกบ้านครั้งแรกกับครอบครัว', 'รับลมในสวนสาธารณะกับครอบครัว', 'ผู้ปกครองพา {playerName} ออกไปรับลมและเดินเล่นในสวนสาธารณะของเมือง {cityName}', ['a', 'มองดูผู้คนและต้นไม้รอบสวน', { sense: 1, mood: 4 }, 'อากาศบริสุทธิ์ช่วยเสริมสุขภาพและอารมณ์ให้สดใส'], ['b', 'นอนพักผ่อนอย่างสงบระหว่างทาง', { vit: 2, stress: -3 }, 'ร่างกายแข็งแรงขึ้นจากการพักผ่อนที่เพียงพอ'], true],
  ['c1051_com_08_infant_health_care', 'INFANT_0_2', 6, 34, 'infant_health_growth', 'health', 'seasonal_care', 'parent', ['rest'], 'family', 'health_care', 'การดูแลสุขภาพตามฤดูกาลในวัยทารก', 'ดูแลสุขภาพตามฤดูกาลในบ้าน', 'เมื่ออากาศในเมือง {cityName} เปลี่ยนแปลง ผู้ปกครองดูแลอาหารและการพักผ่อนของ {playerName} อย่างใกล้ชิด', ['a', 'รับประทานอาหารครบมื้อและนอนหลับเต็มที่', { vit: 2, hp: 5, mood: 2 }, 'ภูมิคุ้มกันและสุขภาพร่างกายแข็งแรงตามวัย'], ['b', 'ยืดเหยียดเคลื่อนไหวร่างกายเบาๆ', { agi: 1, vit: 1, hp: 4 }, 'ร่างกายฟื้นตัวและเติบโตอย่างสมดุล'], true],
  ['c1051_com_09_bedtime_lullaby', 'INFANT_0_2', 3, 32, 'infant_lullaby_bond', 'family_bond', 'bedtime_story', 'parent', ['rest', 'social'], 'family', 'bedtime_lullaby', 'นิทานและเพลงกล่อมก่อนนอน', 'ค่ำคืนแห่งนิทานก่อนนอน', 'ทุกค่ำคืนผู้ปกครองอ่านนิทานและฮัมเพลงเบาๆ ให้ {playerName} ฟังก่อนหลับ', ['a', 'จดจำท่วงทำนองอันอ่อนโยน', { sense: 1, stress: -3, mood: 3 }, 'จิตใจสงบและพัฒนาความรู้สึกปลอดภัยในครอบครัว'], ['b', 'ฟังเรื่องราวอย่างเพลิดเพลิน', { int: 1, mood: 3 }, 'จินตนาการในวัยเยาว์เริ่มก่อตัวขึ้นทีละน้อย'], true],
  ['c1051_com_10_sibling_or_pet_watch', 'INFANT_0_2', 14, 35, 'infant_household_watch', 'social_awareness', 'observe_household', 'parent', ['social'], 'family', 'household_watch', 'สังเกตกิจวัตรของคนในบ้าน', 'เรียนรู้กิจวัตรของสมาชิกในบ้าน', '{playerName} นั่งมองผู้ปกครองและคนในบ้านทำกิจวัตรประจำวันด้วยแววตาใคร่รู้', ['a', 'พยายามช่วยหยิบจับของชิ้นเล็ก', { agi: 1, mood: 3 }, 'เริ่มเข้าใจการมีส่วนร่วมกับคนรอบข้าง'], ['b', 'เลียนแบบท่าทางของคนในบ้าน', { int: 1, sense: 1 }, 'ทักษะการสังเกตและการเรียนรู้พัฒนาได้ดี'], true],
  ['c1051_com_11_meal_tasting', 'INFANT_0_2', 9, 30, 'infant_nutrition_milestone', 'health', 'new_food', 'parent', ['rest'], 'family', 'healthy_meals', 'ลองรับประทานอาหารใหม่ตามวัย', 'มื้ออาหารเสริมพัฒนาการ', 'ผู้ปกครองจัดเตรียมอาหารที่มีประโยชน์หลากชนิดให้ {playerName} ลองรับประทานตามพัฒนาการ', ['a', 'รับประทานอาหารใหม่ได้อย่างดี', { vit: 3, str: 2, mood: 2 }, 'โภชนาการที่ดีช่วยเสริมสร้างกล้ามเนื้อและกระดูก'], ['b', 'ค่อยๆ ชิมทีละคำอย่างระมัดระวัง', { sense: 3, int: 1, mood: 4 }, 'เรียนรู้รสชาติและนิสัยการกินที่เหมาะสม'], true],
  ['c1051_com_12_toddler_transition', 'INFANT_0_2', 28, 35, 'infant_to_toddler_ready', 'development', 'autonomy_begin', 'parent', ['rest', 'study'], 'skill', 'toddler_ready', 'ก้าวพ้นวัยทารกสู่เด็กเล็ก', 'ก้าวแรกสู่วัยเด็กเล็ก', '{playerName} เริ่มสื่อสารความต้องการของตนเองได้ชัดขึ้นและพร้อมออกสำรวจโลกวัยเด็กเล็ก', ['a', 'แสดงความพร้อมในการเรียนรู้สิ่งใหม่', { int: 2, sense: 2, mood: 3 }, 'ผู้ปกครองภูมิใจที่เห็นพัฒนาการอันสมบูรณ์ของลูกน้อย'], ['b', 'วิ่งเล่นรอบลานบ้านอย่างร่าเริง', { agi: 2, vit: 2, mood: 5 }, 'พลังชีวิตและความร่าเริงเปี่ยมล้น'], true],

  // === AGE 3-5 (36-71 months): 12 Archetypes ===
  ['c1051_com_13_discover_drawing', 'EARLY_3_5', 36, 70, 'early_art_drawing', 'hobby_discovery', 'creative_drawing', 'parent', ['study', 'rest'], 'hobby', 'drawing_art', 'การวาดภาพและสีสัน', 'สมุดวาดภาพและสีไม้ชุดแรก', 'บ่ายวันหนึ่ง {playerName} หยิบสีไม้ขึ้นมาลองวาดภาพบ้านและท้องฟ้าของเมือง {cityName} ด้วยความเพลิดเพลิน', ['a', 'ตั้งใจวาดภาพครอบครัวและสิ่งรอบตัวให้ละเอียด', { int: 2, sense: 2, mood: 5 }, 'ภาพวาดแรกถูกติดไว้บนผนังบ้านอย่างภาคภูมิใจ จุดประกายความชอบด้านศิลปะ', 'hobby:drawing'], ['b', 'ลองผสมสีและวาดรูปทรงแปลกใหม่ตามจินตนาการ', { cha: 2, sense: 2, mood: 6 }, 'จินตนาการอิสระช่วยให้ความคิดสร้างสรรค์เปิดกว้างขึ้น', 'interest:creativity']],
  ['c1051_com_14_music_rhythm', 'EARLY_3_5', 38, 71, 'early_music_rhythm', 'hobby_discovery', 'rhythm_music', undefined, ['social', 'rest'], 'hobby', 'music_rhythm', 'จังหวะและดนตรี', 'เสียงดนตรีที่สะดุดหูในย่านบ้านพัก', 'ขณะเดินผ่านลานชุมชนใน {cityName} {playerName} ได้ยินเสียงเครื่องดนตรีบรรเลงเป็นจังหวะชวนหลงใหล', ['a', 'ลองเคาะจังหวะและฮัมทำนองตามอย่างตั้งใจ', { cha: 2, sense: 2, mood: 5 }, 'ประสาทสัมผัสทางเสียงตอบสนองได้ดีจนคนรอบข้างเอ่ยชม', 'hobby:music'], ['b', 'นั่งฟังอย่างเงียบๆ เพื่อซึมซับบรรยากาศ', { int: 1, stress: -6, mood: 4 }, 'ท่วงทำนองช่วยฝึกสมาธิและความสงบตั้งแต่วัยเยาว์']],
  ['c1051_com_15_playground_friends', 'EARLY_3_5', 36, 71, 'early_peer_play', 'friendship', 'cooperative_play', 'friend', ['social', 'adventure'], 'friendship', 'playground_play', 'มิตรภาพในสนามเด็กเล่น', 'เกมวิ่งไล่จับและกองทรายในสวน', '{npcName} ชวน {playerName} มาร่วมสร้างปราสาททรายและเล่นสนุกด้วยกันที่ลานเด็กเล่นใกล้บ้าน', ['a', 'ช่วยกันออกแบบและแบ่งหน้าที่สร้างปราสาททราย', { cha: 2, int: 1, mood: 6 }, 'การร่วมมือกับเพื่อนวัยเดียวกันทำให้สนิทสนมกันอย่างรวดเร็ว', 'friend:coop'], ['b', 'ชวนวิ่งเล่นแข่งขันรอบลานกว้างอย่างคึกคัก', { agi: 2, vit: 1, mood: 5 }, 'ร่างกายแข็งแรงขึ้นพร้อมเสียงหัวเราะของวัยเด็ก']],
  ['c1051_com_16_learn_sharing', 'EARLY_3_5', 38, 69, 'early_empathy_sharing', 'character_growth', 'sharing_conflict', 'friend', ['social'], 'friendship', 'sharing_kindness', 'การแบ่งปันและน้ำใจ', 'บทเรียนเรื่องการแบ่งปันของเล่น', 'เมื่อมีของเล่นชิ้นโปรดเหลืออยู่เพียงชิ้นเดียว {npcName} มองดูด้วยสายตาอยากลองเล่นบ้าง', ['a', 'แบ่งปันและผลัดกันเล่นอย่างมีน้ำใจ', { cha: 4, mood: 6, stress: -2 }, 'การแบ่งปันทำให้ทั้งสองคนกลายเป็นเพื่อนที่ไว้ใจกันมากขึ้น'], ['b', 'คิดกติกาเกมใหม่ที่เล่นด้วยกันสองคนได้', { int: 3, sense: 2, mood: 4 }, 'วิธีแก้ปัญหาแบบสร้างสรรค์ช่วยให้ทุกคนมีความสุขร่วมกัน']],
  ['c1051_com_17_nature_bugs_leaves', 'EARLY_3_5', 40, 71, 'early_nature_explore', 'curiosity', 'nature_observation', undefined, ['adventure', 'study'], 'interest', 'nature_study', 'การสังเกตธรรมชาติและพืชสัตว์', 'สวนหลังบ้านกับแมลงตัวจิ๋ว', '{playerName} สังเกตเห็นผีเสื้อและแนวทางเดินของมดในสวนหลังบ้าน จึงหยุดดูอย่างหลงใหล', ['a', 'ค่อยๆ สังเกตและจำแนกใบไม้กับแมลงแต่ละชนิด', { sense: 3, int: 2, mood: 4 }, 'นิสัยช่างสังเกตธรรมชาติเริ่มหยั่งรากลงในตัวคุณ', 'interest:nature'], ['b', 'จดจำภาพไว้แล้ววิ่งกลับไปเล่าให้ผู้ปกครองฟัง', { cha: 2, int: 1, mood: 5 }, 'การเล่าเรื่องสิ่งที่พบช่วยฝึกทักษะการสื่อสารได้อย่างดี']],
  ['c1051_com_18_first_picture_books', 'EARLY_3_5', 42, 71, 'early_reading_books', 'learning', 'picture_reading', 'parent', ['study'], 'interest', 'reading_books', 'การอ่านหนังสือและนิทาน', 'หัดอ่านคำแรกจากหนังสือนิทาน', '{playerName} หยิบหนังสือภาพเล่มหนาบนชั้นมาให้ผู้ปกครองช่วยสอนสะกดคำทีละบรรทัด', ['a', 'พยายามสะกดและอ่านคำง่ายๆ ด้วยตนเอง', { int: 3, sense: 1, mood: 4 }, 'ความภูมิใจที่อ่านออกด้วยตัวเองทำให้คุณเริ่มรักการอ่าน', 'interest:books'], ['b', 'ซักถามความหมายของเรื่องราวและตัวละครในเล่ม', { int: 2, cha: 2, mood: 5 }, 'การตั้งคำถามช่วยพัฒนาทักษะการคิดวิเคราะห์ตั้งแต่เด็ก']],
  ['c1051_com_19_family_craft_hobby', 'EARLY_3_5', 40, 71, 'early_family_skill_watch', 'family_bond', 'family_activity', 'parent', ['work', 'social'], 'family', 'family_craft', 'เรียนรู้จากงานอดิเรกของครอบครัว', 'ช่วยผู้ปกครองทำกิจกรรมยามว่างในบ้าน', 'วันหยุดสุดสัปดาห์ ผู้ปกครองชวน {playerName} มาลองช่วยทำอาหารง่ายๆ และจัดสวนหน้าบ้าน', ['a', 'ตั้งใจช่วยหยิบจับตามขั้นตอนอย่างเรียบร้อย', { int: 1, vit: 1, cha: 2, mood: 5 }, 'คุณเริ่มเข้าใจคุณค่าของการช่วยเหลือครอบครัว'], ['b', 'ลองจัดวางตกแต่งด้วยความคิดของตนเอง', { sense: 2, cha: 1, mood: 6 }, 'ผู้ปกครองชื่นชมความตั้งใจและความคิดริเริ่มของคุณ']],
  ['c1051_com_20_puzzle_blocks', 'EARLY_3_5', 44, 71, 'early_logic_puzzles', 'learning', 'pattern_puzzle', undefined, ['study', 'physical'], 'skill', 'logic_puzzles', 'เกมต่อภาพและตรรกะพื้นฐาน', 'กล่องตัวต่อปริศนาที่ท้าทาย', '{playerName} พบกล่องตัวต่อไม้รูปทรงเรขาคณิตที่ต้องจัดเรียงให้ลงล็อกพอดี', ['a', 'ทดลองจัดเรียงทีละแบบจนหาคำตอบเจอ', { int: 3, sense: 1, mood: 4 }, 'การไม่ยอมแพ้ต่อปริศนาช่วยฝึกสมาธิและตรรกะอย่างชัดเจน'], ['b', 'ชวนคนในบ้านมาช่วยกันต่อเป็นทีม', { cha: 2, int: 1, mood: 5 }, 'ได้ทั้งความสนุกและเรียนรู้วิธีรับฟังมุมมองผู้อื่น']],
  ['c1051_com_21_overcome_dark_fear', 'EARLY_3_5', 38, 68, 'early_emotional_courage', 'character_growth', 'courage_night', 'parent', ['rest', 'physical'], 'family', 'night_courage', 'ความกล้าหาญในวัยเด็กเล็ก', 'คืนฝนตกและเสียงฟ้าร้อง', 'คืนหนึ่งพายุฝนพัดผ่านเมือง {cityName} เสียงฟ้าร้องดังลั่นจน {playerName} สะดุ้งตื่น', ['a', 'สูดหายใจลึกและลองนอนฟังเสียงฝนอย่างสงบ', { vit: 2, stress: -5, mood: 4 }, 'ความกลัวค่อยๆ จางลง แทนที่ด้วยความมั่นคงทางอารมณ์'], ['b', 'เดินไปกอดผู้ปกครองและฟังนิทานปลอบใจ', { cha: 1, mood: 6, stress: -7 }, 'ความอบอุ่นของครอบครัวทำให้ค่ำคืนนั้นผ่านไปอย่างปลอดภัย']],
  ['c1051_com_22_mini_garden_seed', 'EARLY_3_5', 45, 71, 'early_care_patience', 'responsibility', 'plant_seed', undefined, ['rest', 'work'], 'hobby', 'gardening_care', 'การปลูกต้นไม้และดูแลสิ่งมีชีวิต', 'เมล็ดพันธุ์ต้นแรกในกระถางดิน', '{playerName} ได้รับเมล็ดดอกไม้เล็กๆ มาลองปลูกในกระถางริมหน้าต่างบ้าน', ['a', 'หมั่นรดน้ำและเฝ้าดูยอดอ่อนทุกเช้า', { sense: 2, vit: 1, mood: 5 }, 'เมื่อยอดสีเขียวโผล่พ้นดิน คุณเรียนรู้ความหมายของความอดทน'], ['b', 'วาดบันทึกการเปลี่ยนแปลงของต้นไม้แต่ละสัปดาห์', { int: 2, sense: 2, mood: 4 }, 'การจดบันทึกช่วยสร้างนิสัยรักการสังเกตตั้งแต่เด็ก']],
  ['c1051_com_23_storytelling_play', 'EARLY_3_5', 46, 71, 'early_imagination_roleplay', 'creativity', 'pretend_play', 'friend', ['social', 'adventure'], 'hobby', 'story_roleplay', 'การเล่านิทานและบทบาทสมมติ', 'ละครสมมติกับเพื่อนตัวน้อย', '{playerName} และ {npcName} นำผ้าคลุมและกิ่งไม้มาสมมติเรื่องราวการเดินทางผจญภัยรอบบ้าน', ['a', 'รับหน้าที่เป็นผู้เล่าเรื่องและวางโครงเหตุการณ์', { int: 2, cha: 2, mood: 6 }, 'จินตนาการอันโลดแล่นทำให้เพื่อนๆ ต่างติดใจเรื่องเล่าของคุณ'], ['b', 'รับบทผู้กล้าออกสำรวจและวิ่งหลบอุปสรรค', { agi: 2, str: 1, mood: 6 }, 'ร่างกายคล่องแคล่วและกล้าแสดงออกมากขึ้น']],
  ['c1051_com_24_preschool_ready', 'EARLY_3_5', 60, 71, 'early_school_readiness', 'milestone_prep', 'prepare_school', 'parent', ['study', 'social'], 'school', 'preschool_ready', 'เตรียมความพร้อมก่อนเข้าโรงเรียน', 'เตรียมกระเป๋าใบแรกก่อนเข้าสู่รั้วโรงเรียน', 'อีกไม่นาน {playerName} จะถึงวัยเข้าเรียนชั้นประถม ผู้ปกครองจึงช่วยจัดเตรียมสมุดและอุปกรณ์การเรียนให้', ['a', 'ฝึกเขียนชื่อตัวเองและจัดกระเป๋าอย่างตื่นเต้น', { int: 2, sense: 1, mood: 5 }, 'ความพร้อมและความมั่นใจก่อนวันเปิดเทอมเพิ่มขึ้นอย่างเห็นได้ชัด'], ['b', 'ซักถามเรื่องเพื่อนใหม่และห้องเรียนที่จะได้พบ', { cha: 2, mood: 5 }, 'คุณตั้งตารอโลกกว้างใบใหม่ในโรงเรียนอย่างเปิดใจ']],

  // === AGE 6-8 (72-107 months): 12 Archetypes ===
  ['c1051_com_25_first_day_school', 'MIDDLE_6_8', 72, 84, 'middle_school_entry', 'school_milestone', 'first_day_class', 'friend', ['study', 'social'], 'school', 'first_school_day', 'วันแรกในรั้วโรงเรียน', 'ก้าวแรกในห้องเรียนชั้นประถม', 'เสียงระฆังโรงเรียนในเมือง {cityName} ดังขึ้นเป็นครั้งแรกสำหรับ {playerName} เพื่อนร่วมชั้นหลายคนต่างมองมาด้วยความตื่นเต้น', ['a', 'แนะนำตัวด้วยความมั่นใจและทักทายเพื่อนโต๊ะข้างๆ', { cha: 3, mood: 6 }, 'คุณได้เพื่อนใหม่ตั้งแต่วันแรกและปรับตัวเข้ากับห้องเรียนได้รวดเร็ว', 'school:first_day'], ['b', 'ตั้งใจฟังคำแนะนำของอาจารย์และสำรวจตำราเรียน', { int: 3, sense: 1, mood: 4 }, 'ความตั้งใจเรียนตั้งแต่วันแรกทำให้คุณเข้าใจระบบห้องเรียนได้อย่างดี']],
  ['c1051_com_26_inspiring_teacher', 'MIDDLE_6_8', 74, 105, 'middle_mentor_spark', 'mentorship', 'teacher_guidance', 'mentor', ['study'], 'mentor', 'first_inspiring_teacher', 'อาจารย์ผู้จุดประกายการเรียนรู้', 'คำแนะนำจากอาจารย์ที่สร้างแรงบันดาลใจ', 'หลังเลิกเรียน อาจารย์ {npcName} สังเกตเห็นความตั้งใจของ {playerName} จึงชวนคุยถึงวิธีการเรียนรู้ที่เหมาะกับตัวคุณ', ['a', 'ขอคำแนะนำหนังสือและแนวทางฝึกฝนเพิ่มเติม', { int: 3, sense: 2, mood: 5 }, 'คำชี้แนะจากอาจารย์เปิดมุมมองใหม่และสร้างแรงบันดาลใจระยะยาว', 'mentor:inspired'], ['b', 'เล่าความสนใจส่วนตัวให้อาจารย์ช่วยแนะนำแนวทาง', { cha: 2, int: 2, mood: 6 }, 'สายสัมพันธ์ศิษย์อาจารย์เริ่มต้นขึ้นอย่างอบอุ่น']],
  ['c1051_com_27_classroom_group_work', 'MIDDLE_6_8', 76, 107, 'middle_group_project', 'teamwork', 'group_assignment', 'friend', ['study', 'social'], 'school', 'group_project_1', 'งานกลุ่มและทักษะการทำงานร่วมกัน', 'โครงงานกลุ่มแรกในห้องเรียน', 'อาจารย์มอบหมายงานกลุ่มให้ {playerName} และ {npcName} ร่วมกันจัดทำบอร์ดความรู้หน้าห้องเรียน', ['a', 'อาสาแบ่งงานและช่วยเพื่อนเรียบเรียงข้อมูล', { int: 2, cha: 3, mood: 4 }, 'งานกลุ่มเสร็จสมบูรณ์และคุณเริ่มฉายแววความเป็นผู้นำ'], ['b', 'รับผิดชอบส่วนออกแบบภาพประกอบและตกแต่งอย่างประณีต', { sense: 3, int: 1, mood: 5 }, 'ผลงานสวยงามโดดเด่นจนเพื่อนทั้งห้องต่างชื่นชม']],
  ['c1051_com_28_school_library_club', 'MIDDLE_6_8', 75, 107, 'middle_library_habit', 'learning', 'library_exploration', undefined, ['study'], 'interest', 'library_member', 'กิจกรรมห้องสมุดและการค้นคว้า', 'บ่ายอันเงียบสงบในห้องสมุดโรงเรียน', '{playerName} ใช้เวลาว่างหลังเลิกเรียนเดินสำรวจชั้นหนังสือประวัติศาสตร์ นิทาน และวิทยาศาสตร์ในห้องสมุด', ['a', 'ยืมหนังสือความรู้ที่ตรงกับความสนใจกลับไปอ่านต่อ', { int: 3, sense: 1, mood: 4 }, 'การค้นคว้าด้วยตนเองช่วยต่อยอดความรู้เกินกว่าในตำราเรียน', 'interest:library'], ['b', 'ช่วยบรรณารักษ์จัดเรียงหนังสือและจดบันทึกเรื่องน่าสนใจ', { cha: 2, int: 2, mood: 5 }, 'คุณได้รับความไว้วางใจและเข้าถึงหนังสือดีๆ ได้ก่อนใคร']],
  ['c1051_com_29_school_sports_day', 'MIDDLE_6_8', 76, 107, 'middle_athletic_day', 'physical_growth', 'sports_competition', 'friend', ['physical', 'social'], 'achievement', 'school_sports_day', 'งานกีฬาสีและการออกกำลังกาย', 'เสียงเชียร์ในวันกีฬาสีโรงเรียน', 'สนามหญ้าโรงเรียนเต็มไปด้วยสีสันของงานกีฬาสีประจำปี {playerName} ได้รับเชิญให้ลงแข่งร่วมกับเพื่อนร่วมห้อง', ['a', 'ลงแข่งวิ่งผลัดและทุ่มเทสุดแรงร่วมกับทีม', { agi: 3, vit: 2, mood: 6 }, 'น้ำใจนักกีฬาและความมุ่งมั่นทำให้เพื่อนร่วมทีมต่างประทับใจ'], ['b', 'ช่วยวางแผนลำดับผู้ลงแข่งและคอยให้กำลังใจข้างสนาม', { int: 2, cha: 3, mood: 5 }, 'การจัดการที่ดีช่วยให้ทีมของคุณทำผลงานได้ยอดเยี่ยม']],
  ['c1051_com_30_learn_from_mistake', 'MIDDLE_6_8', 78, 107, 'middle_resilience_mistake', 'character_growth', 'mistake_recovery', 'mentor', ['study', 'physical'], 'failure', 'first_test_mistake', 'บทเรียนจากการทำพลาดและลุกขึ้นใหม่', 'บทเรียนสำคัญจากความผิดพลาดครั้งแรก', 'การทดสอบย่อยในห้องเรียนครั้งนี้ {playerName} ทำพลาดในข้อที่คิดว่าง่ายจนได้คะแนนต่ำกว่าที่คาดไว้', ['a', 'นำข้อผิดพลาดมาทบทวนทีละจุดจนเข้าใจถ่องแท้', { int: 3, sense: 2, stress: -3 }, 'ความผิดพลาดกลายเป็นครูที่ดีที่สุดและสร้างวินัยให้คุณ'], ['b', 'ขอคำปรึกษาจากเพื่อนและอาจารย์โดยไม่อาย', { cha: 2, int: 2, mood: 4 }, 'การเปิดใจรับฟังช่วยให้คุณแก้ไขจุดอ่อนได้เร็วกว่าเดิม']],
  ['c1051_com_31_discover_general_aptitude', 'MIDDLE_6_8', 80, 107, 'middle_aptitude_spark', 'self_discovery', 'talent_exploration', undefined, ['study', 'physical', 'work'], 'skill', 'general_aptitude', 'การค้นพบความถนัดทั่วไป', 'ชั่วโมงกิจกรรมเลือกเสรีของโรงเรียน', 'โรงเรียนเปิดกิจกรรมเลือกเสรีทั้งงานประดิษฐ์ คณิตคิดเร็ว ดนตรี และกีฬา ให้เด็กๆ ทดลองตามความสนใจ', ['a', 'เลือกฝึกทักษะคิดวิเคราะห์และแก้โจทย์ประยุกต์', { int: 3, sense: 2, mood: 4 }, 'คุณค้นพบว่าตนเองสนุกกับการแก้ปัญหาที่เป็นระบบ'], ['b', 'เลือกฝึกงานฝีมือและทักษะปฏิบัติที่ต้องใช้ความคล่องแคล่ว', { agi: 2, sense: 2, str: 1, mood: 5 }, 'มือที่นิ่งและความละเอียดอ่อนช่วยให้ชิ้นงานออกมาเกินคาด']],
  ['c1051_com_32_best_friend_secret_base', 'MIDDLE_6_8', 78, 106, 'middle_friendship_bond', 'friendship', 'secret_hangout', 'friend', ['social', 'adventure'], 'friendship', 'childhood_hangout', 'ฐานลับหลังเลิกเรียนกับเพื่อนสนิท', 'มุมโปรดหลังเลิกเรียนกับเพื่อนคู่ใจ', '{npcName} พา {playerName} มานั่งชมวิวที่ใต้ต้นไม้ใหญ่ท้ายชุมชน พร้อมแบ่งขนมและคุยเรื่องความฝันวัยเด็ก', ['a', 'แลกเปลี่ยนความฝันและสัญญาว่าจะคอยช่วยกันเสมอ', { cha: 3, mood: 7 }, 'มิตรภาพวัยเยาว์กลายเป็นความทรงจำล้ำค่าที่จะติดตัวไปอีกนาน'], ['b', 'ชวนกันวาดแผนที่ชุมชนและสำรวจตรอกซอกซอยใกล้บ้าน', { sense: 2, agi: 2, mood: 6 }, 'ความทรงจำร่วมกันทำให้ทั้งคู่เข้าใจกันมากขึ้นโดยไม่ต้องพูด']],
  ['c1051_com_33_pocket_money_lesson', 'MIDDLE_6_8', 82, 107, 'middle_financial_basics', 'life_skill', 'saving_allowance', 'parent', ['work', 'study'], 'skill', 'saving_basics', 'การออมเงินและคุณค่าของทรัพยากร', 'กระปุกออมสินใบแรกกับค่าขนม', 'ผู้ปกครองเริ่มให้ค่าขนมรายสัปดาห์แก่ {playerName} เพื่อฝึกการจัดสรรและออมเงินด้วยตนเอง', ['a', 'แบ่งส่วนหนึ่งเก็บออมไว้สำหรับของที่ตั้งใจซื้อจริง', { int: 2, money: 25, mood: 4 }, 'นิสัยการออมตั้งแต่เด็กช่วยสร้างความมั่นคงทางความคิด'], ['b', 'ออมครึ่งหนึ่งและอีกครึ่งซื้อของขวัญเล็กๆ ให้คนในบ้าน', { cha: 3, money: 10, mood: 6 }, 'ครอบครัวซาบซึ้งใจกับความใส่ใจของคุณ']],
  ['c1051_com_34_school_festival_stage', 'MIDDLE_6_8', 84, 107, 'middle_public_confidence', 'confidence', 'stage_performance', undefined, ['social'], 'achievement', 'school_stage', 'ความกล้าแสดงออกบนเวทีโรงเรียน', 'การแสดงประจำปีของระดับชั้น', 'ห้องเรียนเตรียมการแสดงสั้นในงานประจำปีของโรงเรียน และเปิดรับอาสาสมัครขึ้นเวที', ['a', 'อาสาขึ้นแสดงบทนำและซ้อมอย่างขยันขันแข็ง', { cha: 3, sense: 1, fame: 2, mood: 6 }, 'เสียงปรบมือจากผู้ปกครองและเพื่อนๆ สร้างความมั่นใจมหาศาล'], ['b', 'ช่วยดูแลฉากและลำดับคิวหลังเวทีให้ราบรื่น', { int: 2, agi: 2, mood: 5 }, 'การแสดงผ่านไปอย่างไร้ที่ติเพราะความรอบคอบของคุณ']],
  ['c1051_com_35_help_lost_traveler_or_pet', 'MIDDLE_6_8', 80, 107, 'middle_civic_kindness', 'empathy', 'help_community', undefined, ['social', 'adventure'], 'achievement', 'civic_kindness', 'น้ำใจและการช่วยเหลือชุมชน', 'ลูกแมวหลงทางระหว่างทางกลับบ้าน', 'เย็นวันหนึ่งขณะเดินกลับบ้าน {playerName} พบลูกแมวตัวเล็กติดอยู่ข้างรั้วพร้อมป้ายชื่อเจ้าของ', ['a', 'ค่อยๆ อุ้มออกมาอย่างอ่อนโยนและพาไปส่งคืนเจ้าของ', { cha: 3, sense: 1, fame: 1, mood: 7 }, 'เจ้าของซาบซึ้งใจและเรื่องความมีน้ำใจของคุณถูกเล่าต่อในละแวกบ้าน'], ['b', 'ตามเพื่อนและผู้ใหญ่ใกล้เคียงมาช่วยกันอย่างปลอดภัย', { int: 2, cha: 2, mood: 6 }, 'คุณรู้จักประเมินสถานการณ์และขอความช่วยเหลืออย่างเหมาะสม']],
  ['c1051_com_36_class_pet_or_duty', 'MIDDLE_6_8', 86, 107, 'middle_responsibility_duty', 'responsibility', 'class_monitor', undefined, ['work', 'social'], 'school', 'class_duty', 'ความรับผิดชอบในฐานะเวรประจำห้อง', 'หน้าที่เวรประจำห้องและดูแลแปลงเกษตร', 'สัปดาห์นี้ {playerName} ได้รับมอบหมายให้ดูแลความเรียบร้อยของห้องเรียนและแปลงผักของชั้น', ['a', 'ทำงานทุกขั้นตอนจนเสร็จเรียบร้อยก่อนกลับบ้าน', { vit: 2, int: 1, cha: 2, mood: 4 }, 'ความสม่ำเสมอทำให้ทั้งครูและเพื่อนต่างยอมรับในความรับผิดชอบของคุณ'], ['b', 'จัดตารางสลับหน้าที่กับเพื่อนให้ทำงานเร็วและสนุกขึ้น', { int: 2, cha: 2, mood: 5 }, 'งานเสร็จไวขึ้นและบรรยากาศในห้องเต็มไปด้วยความร่วมมือ']],

  // === AGE 9-11 (108-143 months): 12 Archetypes ===
  ['c1051_com_37_academic_contest', 'PRETEEN_9_11', 108, 143, 'preteen_academic_contest', 'competition', 'quiz_tournament', 'mentor', ['study'], 'achievement', 'academic_contest', 'การแข่งขันทางวิชาการระดับโรงเรียน', 'ตัวแทนห้องในการแข่งขันตอบปัญหาวิชาการ', 'โรงเรียนจัดแข่งขันตอบปัญหาความรู้รอบตัวระดับประถมปลาย และชื่อของ {playerName} ถูกเสนอให้เข้าร่วม', ['a', 'เตรียมตัวทบทวนความรู้จากห้องสมุดและลงแข่งขันเต็มที่', { int: 4, sense: 2, fame: 3, mood: 5 }, 'ประสบการณ์บนเวทีแข่งขันทำให้คุณเห็นขอบเขตความรู้ที่กว้างไกลกว่าเดิม'], ['b', 'จับคู่ฝึกซ้อมร่วมกับเพื่อนเพื่อเสริมจุดอ่อนซึ่งกันและกัน', { int: 3, cha: 3, fame: 2, mood: 6 }, 'การทำงานเป็นทีมช่วยให้ทีมของคุณทำผลงานได้อย่างน่าประทับใจ']],
  ['c1051_com_38_join_youth_club', 'PRETEEN_9_11', 108, 142, 'preteen_club_membership', 'community', 'club_selection', 'friend', ['social', 'study', 'physical'], 'hobby', 'youth_club', 'การเข้าร่วมชมรมตามความสนใจ', 'เปิดรับสมัครสมาชิกชมรมประถมปลาย', 'ชมรมต่างๆ ในโรงเรียนเปิดรับสมาชิกใหม่ ทั้งชมรมวิทยาศาสตร์ ชมรมกีฬา ชมรมดนตรี และชมรมหนังสือ', ['a', 'เลือกชมรมที่ต่อยอดจากความสนใจเดิมที่สั่งสมมา', { int: 3, sense: 2, mood: 5 }, 'ทักษะเฉพาะทางของคุณเริ่มเป็นรูปเป็นร่างอย่างชัดเจน'], ['b', 'ลองสมัครชมรมใหม่ที่ท้าทายเพื่อเปิดประสบการณ์ต่างมุม', { cha: 2, agi: 2, int: 1, mood: 6 }, 'โลกทัศน์ของคุณขยายกว้างขึ้นพร้อมมิตรภาพกลุ่มใหม่']],
  ['c1051_com_39_personal_creation', 'PRETEEN_9_11', 110, 143, 'preteen_personal_project', 'creativity', 'build_artifact', undefined, ['study', 'work'], 'achievement', 'first_creation', 'การสร้างผลงานชิ้นแรกด้วยตนเอง', 'ผลงานชิ้นเอกที่ลงมือทำด้วยตนเอง', '{playerName} ใช้เวลาว่างหลายสัปดาห์ออกแบบและสร้างผลงานส่วนตัว ทั้งสมุดบันทึก แบบจำลอง หรือชิ้นงานประดิษฐ์', ['a', 'ขัดเกลาทุกรายละเอียดจนเสร็จสมบูรณ์แล้วนำไปจัดแสดง', { int: 3, sense: 3, fame: 2, mood: 6 }, 'ความภาคภูมิใจในผลงานที่ทำเองตั้งแต่ต้นจนจบสร้างความเชื่อมั่นอย่างแรงกล้า'], ['b', 'บันทึกวิธีทำและข้อผิดพลาดไว้เป็นคู่มือพัฒนาครั้งต่อไป', { int: 4, sense: 1, mood: 5 }, 'แนวคิดแบบนักพัฒนาค่อยๆ หล่อหลอมขึ้นในตัวคุณ']],
  ['c1051_com_40_mini_science_or_craft_project', 'PRETEEN_9_11', 112, 143, 'preteen_experiment_project', 'inquiry', 'hands_on_project', 'mentor', ['study'], 'interest', 'mini_project', 'การทดลองและโครงงานขนาดเล็ก', 'โครงงานทดลองประยุกต์ประจำภาคเรียน', 'อาจารย์เปิดโอกาสให้นักเรียนตั้งสมมติฐานและทำโครงงานขนาดเล็กตามสิ่งที่สงสัยจริง', ['a', 'ออกแบบการทดลองอย่างเป็นขั้นตอนและเก็บผลละเอียด', { int: 4, sense: 2, mood: 4 }, 'ผลลัพธ์ที่ได้ทำให้คุณตื่นเต้นกับการค้นพบความจริงด้วยตนเอง'], ['b', 'ชวนเพื่อนมาร่วมระดมสมองและทดสอบแนวคิดหลายแบบ', { int: 2, cha: 3, mood: 5 }, 'โครงงานมีมิติหลากหลายและได้รับคำชมจากกรรมการ']],
  ['c1051_com_41_friend_changes_school', 'PRETEEN_9_11', 114, 143, 'preteen_friendship_change', 'emotional_growth', 'friend_farewell', 'friend', ['social'], 'friendship', 'friend_moving', 'การเปลี่ยนแปลงของมิตรภาพวัยเยาว์', 'ข่าวการย้ายโรงเรียนของเพื่อนสนิท', '{npcName} มาบอกข่าวว่าครอบครัวต้องย้ายไปอยู่อีกย่านหนึ่งและอาจไม่ได้เรียนห้องเดียวกันอีกต่อไป', ['a', 'มอบของที่ระลึกเล็กๆ และสัญญาว่าจะเขียนจดหมายติดต่อกัน', { cha: 3, sense: 1, mood: 3 }, 'แม้ระยะทางจะห่างกัน แต่สายใยความทรงจำวัยเด็กยังคงอยู่'], ['b', 'ใช้เวลาวันสุดท้ายร่วมกันทำกิจกรรมที่ทั้งคู่ชอบให้เต็มที่', { cha: 2, mood: 5, stress: -4 }, 'คุณเรียนรู้ที่จะเติบโตและยอมรับการเปลี่ยนแปลงอย่างอ่อนโยน']],
  ['c1051_com_42_early_dream_search', 'PRETEEN_9_11', 116, 143, 'preteen_aspiration_search', 'identity', 'dream_reflection', undefined, ['study', 'work', 'adventure'], 'aspiration', 'early_dream', 'การค้นหาความฝันและเป้าหมายแรก', 'คำถามเรื่องความฝันในอนาคต', 'เมื่อก้าวเข้าสู่วัยประถมปลาย {playerName} เริ่มตั้งคำถามกับตนเองว่าอยากเติบโตเป็นผู้ใหญ่แบบใดในโลกใบนี้', ['a', 'ตั้งเป้าหมายอยากเรียนรู้ศาสตร์ความรู้และสร้างสิ่งมีคุณค่า', { int: 3, sense: 2, mood: 5 }, 'เป้าหมายแรกที่ชัดเจนช่วยให้การเรียนและการใช้ชีวิตมีทิศทางขึ้น', 'aspiration:scholar'], ['b', 'ตั้งเป้าหมายอยากออกเดินทางและปกป้องคนที่รัก', { str: 2, vit: 2, cha: 2, mood: 5 }, 'ไฟแห่งความมุ่งมั่นในใจเริ่มลุกโชนอย่างเงียบๆ', 'aspiration:protector']],
  ['c1051_com_43_mentor_deep_advice', 'PRETEEN_9_11', 114, 143, 'preteen_mentor_counsel', 'mentorship', 'deep_advice', 'mentor', ['study', 'physical'], 'mentor', 'preteen_mentor', 'คำชี้แนะจากผู้ใหญ่ก่อนก้าวสู่วัยรุ่น', 'บทสนทนาที่จริงจังกับอาจารย์ผู้ดูแล', 'อาจารย์ {npcName} เห็นพัฒนาการของ {playerName} ตลอดหลายปี จึงมอบคำแนะนำเรื่องการรู้จักจุดแข็งและวินัยของตนเอง', ['a', 'จดจำคำสอนและนำมาปรับตารางฝึกฝนประจำวัน', { int: 3, vit: 2, mood: 4 }, 'ระเบียบวินัยที่วางไว้ตั้งแต่ก่อนวัยรุ่นสร้างพื้นฐานอันแข็งแกร่ง'], ['b', 'กล้าถามคำถามลึกซึ้งเกี่ยวกับโลกของผู้ใหญ่', { int: 2, sense: 3, cha: 1, mood: 5 }, 'มุมมองของคุณเติบโตเป็นผู้ใหญ่ขึ้นอีกขั้น']],
  ['c1051_com_44_age_responsibility_event', 'PRETEEN_9_11', 112, 143, 'preteen_youth_leadership', 'responsibility', 'organize_event', undefined, ['social', 'work'], 'achievement', 'youth_organizer', 'รับผิดชอบจัดกิจกรรมตามวัย', 'หัวหน้าทีมจัดกิจกรรมวันเด็กและงานโรงเรียน', 'โรงเรียนมอบหมายให้นักเรียนรุ่นพี่ประถมปลายช่วยดูแลน้องๆ และจัดซุ้มกิจกรรมประจำปี', ['a', 'วางแผนงานและดูแลน้องๆ อย่างทั่วถึงจนจบงาน', { cha: 3, int: 2, fame: 2, mood: 6 }, 'คุณได้รับความเคารพในฐานะรุ่นพี่ที่พึ่งพาได้'], ['b', 'ช่วยแก้ปัญหาเฉพาะหน้าเมื่ออุปกรณ์ซุ้มเกิดขัดข้อง', { sense: 3, agi: 2, int: 1, mood: 5 }, 'ไหวพริบในการแก้ปัญหาเฉพาะหน้าทำให้ทุกอย่างราบรื่น']],
  ['c1051_com_45_friendly_rivalry', 'PRETEEN_9_11', 116, 143, 'preteen_healthy_rivalry', 'competition', 'friendly_rival', 'friend', ['physical', 'study'], 'friendship', 'healthy_rivalry', 'การแข่งขันสร้างสรรค์กับเพื่อนรุ่นเดียวกัน', 'คู่แข่งคนแรกที่ผลักดันให้พัฒนาขึ้น', 'เพื่อนร่วมชั้นที่มีฝีมือใกล้เคียงกันท้าประลองคะแนนสอบและการฝึกวิ่งกับ {playerName} อย่างเป็นมิตร', ['a', 'รับคำท้าและทุ่มเทฝึกซ้อมเพื่อพัฒนาขีดจำกัดตนเอง', { str: 2, agi: 2, int: 2, mood: 5 }, 'การมีคู่แข่งที่ดีทำให้ทั้งสองฝ่ายเก่งขึ้นพร้อมกัน'], ['b', 'ชวนแลกเปลี่ยนเทคนิคการฝึกหลังจบการประลอง', { cha: 3, int: 2, mood: 6 }, 'คู่แข่งกลับกลายเป็นสหายที่เคารพฝีมือซึ่งกันและกัน']],
  ['c1051_com_46_family_talk_future', 'PRETEEN_9_11', 120, 143, 'preteen_family_council', 'family_bond', 'future_talk', 'parent', ['social', 'work'], 'family', 'family_future_talk', 'วงสนทนาครอบครัวเรื่องก้าวต่อไปของชีวิต', 'มื้อค่ำและบทสนทนาเรื่องอนาคตกับครอบครัว', 'ผู้ปกครองเปิดโอกาสให้ {playerName} แสดงความคิดเห็นเกี่ยวกับสิ่งที่อยากเรียนและอยากลองทำเมื่อโตขึ้น', ['a', 'เล่าความตั้งใจอย่างจริงใจและรับฟังประสบการณ์ของครอบครัว', { cha: 2, int: 2, mood: 6 }, 'ความเข้าใจระหว่างรุ่นทำให้ครอบครัวพร้อมสนับสนุนเส้นทางของคุณ'], ['b', 'อาสาช่วยงานบ้านและวางแผนความรับผิดชอบส่วนตัวมากขึ้น', { vit: 2, cha: 2, mood: 5 }, 'ผู้ปกครองมองเห็นว่าคุณเริ่มเติบโตเป็นผู้ใหญ่แล้ว']],
  ['c1051_com_47_independent_errand', 'PRETEEN_9_11', 114, 142, 'preteen_autonomy_errand', 'life_skill', 'solo_errand', 'parent', ['work', 'adventure'], 'skill', 'solo_errand', 'การทำธุระและตัดสินใจด้วยตนเอง', 'ได้รับความไว้วางใจไปทำธุระในย่านการค้า', 'ผู้ปกครองฝากให้ {playerName} นำรายการของใช้ไปซื้อที่ตลาดในเมือง {cityName} และตรวจนับเงินทอนด้วยตนเอง', ['a', 'เปรียบเทียบคุณภาพสินค้าและต่อรองราคาอย่างสุภาพ', { int: 2, cha: 2, money: 20, mood: 5 }, 'คุณทำภารกิจสำเร็จเรียบร้อยและเรียนรู้ทักษะชีวิตจริง'], ['b', 'จดบันทึกรายการและสังเกตวิธีค้าขายของร้านค้าต่างๆ', { sense: 3, int: 2, mood: 4 }, 'ความเข้าใจเรื่องการค้าและสังคมเมืองเพิ่มขึ้นอย่างมาก']],
  ['c1051_com_48_eve_of_adolescence', 'PRETEEN_9_11', 132, 143, 'preteen_age12_threshold', 'milestone_prep', 'pre_age12_reflection', undefined, ['rest', 'study', 'physical'], 'aspiration', 'age12_threshold', 'เตรียมใจก้าวสู่จุดเปลี่ยนวัย 12 ปี', 'ค่ำคืนก่อนก้าวพ้นวัยเด็กสู่วัย 12 ปี', 'เมื่อวันเกิดครบรอบ 12 ปีใกล้เข้ามา {playerName} นั่งมองท้องฟ้ายามเย็นและทบทวนเรื่องราวตั้งแต่วัยเยาว์', ['a', 'รวบรวมสมาธิและเตรียมพร้อมรับความเปลี่ยนแปลงครั้งใหญ่', { int: 2, sense: 2, vit: 2, mood: 5 }, 'จิตใจที่สงบและมั่นคงพร้อมรับทุกเส้นทางที่จะเปิดออกในวัย 12 ปี'], ['b', 'เขียนบันทึกความทรงจำวัยเด็กเก็บไว้เตือนใจตนเอง', { cha: 2, int: 2, stress: -6, mood: 6 }, 'คุณก้าวเข้าสู่บทใหม่ของชีวิตโดยไม่ลืมรากเหง้าและผู้คนรอบข้าง']]
];

export function normalizeChildhoodStatChanges(
  raw: Record<string, number>
): Partial<import('../../types/game').CharacterStats> {
  const out: Partial<import('../../types/game').CharacterStats> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v === 0) continue;
    if (k === 'cha') {
      out.fame = (out.fame ?? 0) + v;
    } else if (
      k === 'str' ||
      k === 'agi' ||
      k === 'int' ||
      k === 'vit' ||
      k === 'sense' ||
      k === 'luck' ||
      k === 'hp' ||
      k === 'mana' ||
      k === 'mood' ||
      k === 'stress' ||
      k === 'money' ||
      k === 'fame'
    ) {
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

function rowToEventAndMeta(row: CompactCommonRow): {
  meta: ChildhoodArchetypeMeta1051;
  event: GameEventDefinition;
} {
  const [
    id,
    ageBand,
    minAgeMonths,
    maxAgeMonths,
    semanticFamily,
    narrativePurpose,
    actionIntent,
    actorRole,
    focusTags,
    memoryCategory,
    memoryKey,
    memoryLabelTh,
    title,
    descriptionTemplate,
    c1,
    c2,
    automaticOnly
  ] = row;

  const meta: ChildhoodArchetypeMeta1051 = {
    id,
    world: 'common',
    era: 'ANY',
    ageBand,
    minAgeMonths,
    maxAgeMonths,
    semanticFamily,
    narrativePurpose,
    actionIntent,
    actorRole,
    focusTags,
    memoryCategory,
    memoryKey,
    memoryLabelTh,
    cooldownMonths: 24,
    semanticCooldownMonths: 18,
    automaticOnly: Boolean(automaticOnly)
  };

  const makeChoice = (spec: CompactChoiceSpec) => ({
    id: `${id}_${spec[0]}`,
    text: spec[1],
    difficulty: 0,
    shortTermPreview: 'พัฒนาทักษะและประสบการณ์ตามวัยอย่างสมจริง',
    longTermPreview: `บันทึกในความทรงจำวัยเด็ก: ${memoryLabelTh}`,
    successOutcome: {
      statChanges: normalizeChildhoodStatChanges(spec[2]),
      setFlags: spec[4] ? [`c1051_mem::${spec[4]}`, `c1051_done::${id}`] : [`c1051_done::${id}`],
      narrativeText: spec[3]
    }
  });

  const event: GameEventDefinition = {
    id,
    title,
    world: 'common',
    category: 'childhood',
    descriptionTemplate,
    requirements: {
      minAgeYears: Math.floor(minAgeMonths / 12),
      maxAgeYears: Math.floor(maxAgeMonths / 12),
      requiresAliveNpcRole: actorRole
    },
    weight: 4,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    choices: [makeChoice(c1), makeChoice(c2)]
  };

  return { meta, event };
}

const BUILT_COMMON = COMMON_ROWS.map(rowToEventAndMeta);

export const PHASE1051_COMMON_CHILDHOOD_EVENTS: GameEventDefinition[] = BUILT_COMMON.map(
  (x) => x.event
);

export const PHASE1051_COMMON_CHILDHOOD_META: ChildhoodArchetypeMeta1051[] = BUILT_COMMON.map(
  (x) => x.meta
);
