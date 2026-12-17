import { GameEventDefinition, MonthlyFocusType, NPCRole, WorldType } from '../../types/game';
import {
  ChildhoodArchetypeMeta1051,
  normalizeChildhoodStatChanges
} from './phase1051ChildhoodCommonCatalog';

type CompactWorldRow = [
  id: string,
  world: 'isekai' | 'hunter',
  era: 'PRE_FIRST_GATE' | 'POST_FIRST_GATE' | 'ANY',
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
  c1Text: string,
  c1Stats: Record<string, number>,
  c1Narr: string,
  c2Text: string,
  c2Stats: Record<string, number>,
  c2Narr: string
];

// =========================================================================
// 24 ISEKAI CHILDHOOD ARCHETYPES (Strictly Pre-Age-12 Lore Compliant:
// NO early Divine Blessing, NO supernatural skill unlock, NO hidden potential)
// =========================================================================
const ISEKAI_ROWS: CompactWorldRow[] = [
  ['c1051_isk_01_kingdom_legends', 'isekai', 'ANY', 'EARLY_3_5', 40, 84, 'isekai_folklore_story', 'lore', 'listen_legend', 'parent', ['study', 'social'], 'interest', 'kingdom_legends', 'ตำนานของอาณาจักร', 'ฟังตำนานก่อตั้งอาณาจักรยามค่ำคืน', 'หน้าเตาผิงอันอบอุ่น ผู้ปกครองเล่าตำนานยุคก่อตั้งราชอาณาจักรและผู้บุกเบิกดินแดนให้ {playerName} ฟัง', 'ซักถามรายละเอียดสถานที่และประวัติผู้กล้าในอดีต', { int: 2, sense: 1, mood: 5 }, 'เรื่องเล่าโบราณจุดประกายความสนใจต่อประวัติศาสตร์ของโลกใบนี้', 'หลับตาจินตนาการถึงแผนที่อันกว้างใหญ่ของทวีป', { sense: 2, cha: 1, mood: 6 }, 'ความฝันในการออกเดินทางเริ่มก่อตัวเงียบๆ'],
  ['c1051_isk_02_market_visit', 'isekai', 'ANY', 'EARLY_3_5', 42, 95, 'isekai_town_market', 'culture', 'visit_market', 'parent', ['social', 'work'], 'family', 'town_market', 'เที่ยวตลาดเมืองแฟนตาซี', 'เดินเที่ยวตลาดเช้ากับครอบครัว', 'ตลาดของเมือง {cityName} เต็มไปด้วยเครื่องเทศ ผ้าทอ และสินค้าจากกองคาราวานต่างถิ่น', 'ช่วยผู้ปกครองเลือกซื้อวัตถุดิบและจดจำราคาสินค้า', { int: 2, cha: 1, mood: 5 }, 'คุณเริ่มเข้าใจวิถีการค้าขายและชีวิตผู้คนในเมือง', 'สังเกตพ่อค้าต่างแดนและฟังสำเนียงภาษาแปลกใหม่', { sense: 2, cha: 2, mood: 5 }, 'โลกทัศน์เกี่ยวกับดินแดนอื่นเปิดกว้างขึ้น'],
  ['c1051_isk_03_basic_herbs', 'isekai', 'ANY', 'MIDDLE_6_8', 72, 118, 'isekai_herb_basics', 'learning', 'identify_herbs', undefined, ['study', 'adventure'], 'skill', 'basic_herbs', 'สมุนไพรพื้นฐาน', 'เรียนรู้การแยกชนิดสมุนไพรพื้นบ้าน', 'หมอสมุนไพรประจำชุมชนสาธิตวิธีแยกใบสมุนไพรที่ใช้ทำชาสมานแผลกับวัชพืชทั่วไปให้เด็กๆ ดู', 'จดจำกลิ่น ลักษณะใบ และวิธีตากแห้งอย่างละเอียด', { int: 3, sense: 2, mood: 4 }, 'ความรู้สมุนไพรพื้นฐานติดตัวเป็นทักษะที่มีประโยชน์จริง', 'ช่วยบดและจัดชุดสมุนไพรให้เรียบร้อยตามคำแนะนำ', { vit: 1, sense: 2, cha: 1, mood: 5 }, 'มือที่คล่องแคล่วได้รับคำชมจากหมอประจำย่าน'],
  ['c1051_isk_04_local_artisan', 'isekai', 'ANY', 'MIDDLE_6_8', 74, 130, 'isekai_artisan_craft', 'craft', 'watch_artisan', undefined, ['work', 'study'], 'interest', 'artisan_craft', 'งานช่างฝีมือ', 'แวะชมโรงงานช่างฝีมือประจำเมือง', 'เสียงค้อนตีเหล็กและกลิ่นไม้แกะสลักจากโรงช่างใน {cityName} ดึงดูดความสนใจของ {playerName}', 'ยืนสังเกตขั้นตอนการขึ้นรูปและการวัดสัดส่วนอย่างเงียบๆ', { sense: 3, int: 2, mood: 4 }, 'คุณเห็นว่าความประณีตต้องอาศัยความอดทนและการฝึกฝนนับปี', 'ขออนุญาตช่างลองขัดชิ้นไม้เล็กๆ ด้วยตนเอง', { str: 2, agi: 1, mood: 5 }, 'ชิ้นงานเล็กๆ ที่ทำเองช่วยเสริมความภาคภูมิใจ'],
  ['c1051_isk_05_street_magic_show', 'isekai', 'ANY', 'EARLY_3_5', 48, 102, 'isekai_magic_wonder', 'wonder', 'watch_magic_show', undefined, ['social', 'study'], 'interest', 'magic_theory', 'ความหลงใหลในศาสตร์เวท', 'ชมการแสดงแสงเวทมนตร์กลางลานเมือง', 'นักเดินทางผู้ชำนาญศาสตร์เวทจุดประกายแสงหลากสีเป็นรูปผีเสื้อกลางจัตุรัสสร้างความตื่นตาให้เด็กๆ', 'สังเกตจังหวะการร่ายและรูปแบบการเคลื่อนไหวของแสง', { int: 2, sense: 2, mood: 6 }, 'คุณเริ่มสงสัยในหลักการเบื้องหลังเวทมนตร์ (โดยยังไม่มีพลังพิเศษ)', 'ปรบมือชื่นชมและชวนเพื่อนทายรูปทรงต่อไปของแสง', { cha: 2, mood: 7 }, 'บรรยากาศแห่งความมหัศจรรย์สร้างความทรงจำวัยเด็กที่งดงาม'],
  ['c1051_isk_06_kingdom_history', 'isekai', 'ANY', 'MIDDLE_6_8', 78, 136, 'isekai_history_study', 'learning', 'study_history', 'mentor', ['study'], 'school', 'kingdom_history', 'ประวัติศาสตร์ราชอาณาจักร', 'ศึกษาพงศาวดารและภูมิศาสตร์ของทวีป', 'ในห้องเรียนชุมชน อาจารย์นำแผนที่อาณาจักรและลำดับยุคสมัยมาเล่าให้เด็กๆ ฟังอย่างละเอียด', 'จดบันทึกความสัมพันธ์ของแคว้นต่างๆ และเส้นทางค้าขาย', { int: 4, sense: 2, mood: 3 }, 'ความเข้าใจภูมิรัฐศาสตร์เบื้องต้นเติบโตอย่างมั่นคง', 'ตั้งคำถามถึงสาเหตุความรุ่งเรืองและล่มสลายของยุคก่อน', { cha: 3, fame: 2, mood: 6 }, 'อาจารย์ชื่นชมวิธีคิดที่มองไกลเกินวัย'],
  ['c1051_isk_07_meet_visiting_mage', 'isekai', 'ANY', 'PRETEEN_9_11', 108, 143, 'isekai_mage_encounter', 'mentorship', 'talk_to_mage', undefined, ['study'], 'interest', 'magic_theory_adv', 'ทฤษฎีมานาเบื้องต้น', 'สนทนากับนักเวทผู้มาเยือนหอสมุด', 'นักเวทประจำสภาแวะมาค้นเอกสารที่เมือง {cityName} และอธิบายทฤษฎีมานาเบื้องต้นให้เด็กที่สนใจฟัง (เฉพาะภาคทฤษฎี)', 'สอบถามหลักการสมดุลของธาตุและข้อควรระวังในการศึกษา', { int: 4, sense: 2, mood: 5 }, 'คุณเข้าใจทฤษฎีเวทมนตร์พื้นฐานอย่างถูกต้องโดยไม่เร่งรีบเกินวัย', 'จดคำแนะนำเรื่องการฝึกสมาธิเพื่อรอวันที่พร้อมในอนาคต', { int: 3, stress: -4, mood: 5 }, 'ความอดทนและพื้นฐานสมาธิมั่นคงขึ้น'],
  ['c1051_isk_08_animal_care', 'isekai', 'ANY', 'MIDDLE_6_8', 72, 124, 'isekai_animal_husbandry', 'care', 'tend_animals', undefined, ['work', 'rest'], 'hobby', 'animal_care', 'การดูแลสัตว์เลี้ยงและม้า', 'ช่วยดูแลลูกม้าและสัตว์เลี้ยงในคอกชุมชน', 'ผู้ดูแลคอกสัตว์ชวน {playerName} มาลองแปรงขนและให้อาหารลูกม้าที่เพิ่งหัดวิ่ง', 'เข้าหาอย่างใจเย็นและคอยสังเกตภาษากายของสัตว์', { sense: 2, cha: 2, mood: 6 }, 'ลูกม้าไว้วางใจคุณและยอมเดินตามอย่างเชื่องช้า', 'ช่วยขนฟางและจัดน้ำสะอาดให้ครบทุกคอก', { str: 2, vit: 2, mood: 4 }, 'ร่างกายแข็งแรงขึ้นพร้อมเรียนรู้ความรับผิดชอบ'],
  ['c1051_isk_09_town_harvest_festival', 'isekai', 'ANY', 'EARLY_3_5', 45, 130, 'isekai_town_festival', 'culture', 'attend_festival', 'parent', ['social'], 'family', 'town_festival', 'เทศกาลประจำเมือง', 'เที่ยวงานเทศกาลโคมไฟประจำเมือง', 'ถนนทั้งสายของเมือง {cityName} ประดับด้วยโคมไฟสีทอง มีขบวนพาเหรด ขนมพื้นเมือง และการละเล่นมากมาย', 'เดินเที่ยวชมซุ้มการละเล่นและชิมขนมกับครอบครัว', { cha: 2, mood: 7, stress: -5 }, 'ความสุขเรียบง่ายในงานเทศกาลช่วยเติมพลังใจอย่างเต็มเปี่ยม', 'ช่วยแขวนโคมอธิษฐานและขอพรให้ครอบครัวปลอดภัย', { cha: 1, sense: 2, mood: 6 }, 'สายสัมพันธ์ครอบครัวอบอุ่นและน่าจดจำ'],
  ['c1051_isk_10_ancient_script_books', 'isekai', 'ANY', 'PRETEEN_9_11', 108, 143, 'isekai_tome_study', 'learning', 'read_tomes', undefined, ['study'], 'interest', 'ancient_lore', 'ตำราและศาสตร์โบราณ', 'ค้นคว้าตำราประวัติศาสตร์และอักษรโบราณ', 'ในห้องหนังสือชุมชน {playerName} พบตำราอธิบายรากศัพท์และวัฒนธรรมโบราณที่น่าทึ่ง', 'ฝึกคัดลายมือและเทียบความหมายคำโบราณทีละบท', { int: 4, sense: 2, mood: 4 }, 'ทักษะการอ่านและวิเคราะห์เอกสารโบราณพัฒนาอย่างโดดเด่น', 'สรุปเรื่องราวสำคัญไว้แบ่งปันให้เพื่อนที่สนใจฟัง', { int: 2, cha: 3, mood: 5 }, 'การถ่ายทอดความรู้ช่วยให้คุณเข้าใจเนื้อหาลึกซึ้งยิ่งขึ้น'],
  ['c1051_isk_11_watch_sword_drills', 'isekai', 'ANY', 'MIDDLE_6_8', 78, 138, 'isekai_sword_observation', 'physical_growth', 'watch_swordsmen', undefined, ['physical'], 'interest', 'sword_fundamentals', 'พื้นฐานท่วงท่าดาบและกายภาพ', 'ชมการฝึกกระบี่ของทหารยามประจำเมือง', 'ริมลานฝึกประจำเมือง เหล่าอัศวินฝึกหัดกำลังฝึกการทรงตัวและก้าวเท้าอย่างพร้อมเพรียง', 'จดจำจังหวะการก้าวเท้าและลองฝึกการทรงตัวด้วยไม้พลองเบาๆ', { agi: 2, str: 2, vit: 1, mood: 5 }, 'พื้นฐานการทรงตัวและสมรรถภาพร่างกายพัฒนาขึ้นตามวัย', 'สังเกตวิธีรักษาระยะห่างและจังหวะหายใจของผู้ฝึก', { sense: 3, int: 1, mood: 4 }, 'สายตาในการอ่านการเคลื่อนไหวเฉียบคมขึ้น'],
  ['c1051_isk_12_other_race_culture', 'isekai', 'ANY', 'MIDDLE_6_8', 80, 140, 'isekai_multicultural', 'culture', 'learn_other_race', 'friend', ['social', 'study'], 'friendship', 'cross_culture', 'วัฒนธรรมต่างเผ่าพันธุ์', 'เรียนรู้ขนบธรรมเนียมของเผ่าพันธุ์อื่น', 'ครอบครัวช่างฝีมือต่างเผ่าพันธุ์ที่ย้ายมาอยู่ใน {cityName} นำอาหารและนิทานพื้นบ้านของพวกเขามาแบ่งปัน', 'เปิดใจชิมอาหารและหัดพูดคำทักทายในภาษาของพวกเขา', { cha: 3, int: 2, mood: 6 }, 'ความเคารพในความหลากหลายทำให้คุณได้มิตรภาพที่จริงใจ', 'ซักถามถึงประเพณีและงานหัตถกรรมประจำเผ่าพันธุ์', { int: 3, sense: 2, mood: 5 }, 'ความรู้รอบตัวเกี่ยวกับผู้คนในทวีปเพิ่มขึ้นมาก'],
  ['c1051_isk_13_age_chores_family', 'isekai', 'ANY', 'MIDDLE_6_8', 74, 136, 'isekai_household_help', 'responsibility', 'family_chores', 'parent', ['work'], 'family', 'family_chores', 'ช่วยงานครอบครัวตามวัย', 'ช่วยงานบ้านและจัดเตรียมเสบียงตามวัย', 'ช่วงฤดูเก็บเกี่ยวและงานยุ่งของครอบครัว {playerName} เสนอตัวช่วยงานเบาๆ ที่เหมาะกับแรงของตนเอง', 'ช่วยคัดแยกของและจัดระเบียบคลังเก็บของอย่างเป็นระบบ', { vit: 2, int: 2, mood: 4 }, 'ครอบครัวภูมิใจในความขยันและความรอบคอบของคุณ', 'ช่วยส่งข้อความและน้ำดื่มให้คนในบ้านไม่ขาดตกบกพร่อง', { agi: 2, cha: 2, mood: 5 }, 'ความเอาใจใส่ช่วยลดความเหนื่อยล้าของทุกคนในบ้าน'],
  ['c1051_isk_14_adventurer_tales', 'isekai', 'ANY', 'MIDDLE_6_8', 82, 142, 'isekai_adventurer_stories', 'aspiration', 'hear_adventurer', undefined, ['adventure', 'social'], 'aspiration', 'adventurer_stories', 'เรื่องเล่าจากนักผจญภัย', 'ฟังเรื่องราวการเดินทางจากนักผจญภัยวัยเกษียณ', 'ที่ลานน้ำพุ นักผจญภัยวัยชราเล่าเรื่องการเตรียมเสบียง การดูดาวนำทาง และความสำคัญของสหายร่วมทาง', 'ตั้งใจฟังบทเรียนเรื่องความรอบคอบและการเอาตัวรอด', { sense: 3, int: 2, mood: 5 }, 'คุณเข้าใจว่าการผจญภัยที่แท้จริงเริ่มจากปัญญาและความไม่ประมาท', 'ถามถึงดินแดนที่งดงามที่สุดที่เขาเคยไปเยือน', { cha: 2, mood: 6 }, 'แรงบันดาลใจในการมองโลกกว้างถูกจุดขึ้นในใจ'],
  ['c1051_isk_15_community_mentor', 'isekai', 'ANY', 'PRETEEN_9_11', 108, 143, 'isekai_community_teacher', 'mentorship', 'community_lesson', 'mentor', ['study', 'work'], 'mentor', 'community_mentor', 'อาจารย์ในชุมชน', 'เรียนรู้ทักษะชีวิตกับผู้ทรงคุณวุฒิในชุมชน', 'ผู้ใหญ่ที่เคารพในชุมชน {cityName} เปิดวงสอนทักษะการคำนวณ การเขียนจดหมาย และมารยาทสังคมให้เด็กโต', 'ฝึกคำนวณบัญชีและเขียนบันทึกอย่างแม่นยำ', { int: 3, sense: 2, mood: 4 }, 'ทักษะพื้นฐานสำหรับการพึ่งพาตนเองแข็งแกร่งขึ้น', 'ฝึกการเจรจาและการสื่อสารอย่างมีมารยาท', { cha: 4, int: 1, mood: 5 }, 'บุคลิกภาพที่สุภาพและมั่นใจโดดเด่นขึ้นชัดเจน'],
  ['c1051_isk_16_learn_blessing_lore', 'isekai', 'ANY', 'PRETEEN_9_11', 120, 143, 'isekai_blessing_prep', 'milestone_prep', 'blessing_tradition', 'parent', ['study', 'social'], 'aspiration', 'blessing_lore', 'ความเข้าใจเรื่องพิธีรับพรอายุ 12 ปี', 'เรียนรู้ความหมายของพิธีรับพรที่วิหาร', 'เมื่ออายุใกล้ครบ 12 ปี ผู้ปกครองและผู้เฒ่าประจำเมืองเล่าถึงประเพณีพิธีรับพรที่วิหารให้ {playerName} ฟังอย่างสงบ', 'รับฟังด้วยใจเปิดกว้างว่าไม่ว่าผลจะเป็นเช่นไร ความพยายามยังสำคัญที่สุด', { int: 2, sense: 2, vit: 2, mood: 5 }, 'ทัศนคติที่มั่นคงเตรียมใจคุณให้พร้อมสำหรับพิธีรับพรเมื่อถึงวัย 12 ปี', 'ศึกษาประวัติและมารยาทในพิธีการของวิหารให้เรียบร้อย', { int: 3, cha: 2, mood: 4 }, 'คุณเข้าใจคุณค่าและขนบธรรมเนียมของพิธีสำคัญนี้เป็นอย่างดี'],
  ['c1051_isk_17_star_navigation', 'isekai', 'ANY', 'PRETEEN_9_11', 110, 143, 'isekai_astronomy_basics', 'learning', 'observe_stars', undefined, ['study', 'adventure'], 'interest', 'stargazing', 'การดูดาวและทิศทาง', 'คืนฟ้าโปร่งกับการอ่านกลุ่มดาวนำทาง', 'บนเนินหญ้านอกเมือง {cityName} ท้องฟ้ายามค่ำคืนกระจ่างใสจนเห็นกลุ่มดาวประจำฤดูกาลชัดเจน', 'ลองวาดแผนที่ดาวและจำแนกทิศเหนือใต้', { int: 3, sense: 3, mood: 5 }, 'ความรู้เรื่องทิศทางและฤดูกาลช่วยพัฒนาไหวพริบการสังเกต', 'ชวนครอบครัวมานั่งชมดาวและพูดคุยอย่างอบอุ่น', { cha: 2, stress: -6, mood: 6 }, 'ความสงบใต้แสงดาวกลายเป็นความทรงจำที่อบอุ่น'],
  ['c1051_isk_18_wooden_alchemy_set', 'isekai', 'ANY', 'PRETEEN_9_11', 112, 143, 'isekai_craft_mixing', 'inquiry', 'safe_dye_mixing', undefined, ['study', 'work'], 'hobby', 'natural_dyes', 'การผสมสีธรรมชาติและสีย้อม', 'ทดลองสกัดสีธรรมชาติจากกลีบดอกไม้และเปลือกไม้', 'ร้านย้อมผ้าในย่านช่างฝีมือเปิดให้เด็กโตลองเรียนรู้การสกัดสีธรรมชาติจากพืชพื้นเมือง', 'จดอัตราส่วนน้ำและพืชแต่ละชนิดเพื่อควบคุมเฉดสี', { int: 3, sense: 2, mood: 5 }, 'คุณเรียนรู้หลักการทดลองและการควบคุมตัวแปรเบื้องต้น', 'ย้อมผ้าเช็ดหน้าผืนเล็กเป็นของฝากให้คนในบ้าน', { cha: 2, sense: 2, mood: 6 }, 'ของฝากทำมือสร้างรอยยิ้มให้ทั้งครอบครัว'],
  ['c1051_isk_19_village_messenger_game', 'isekai', 'ANY', 'MIDDLE_6_8', 76, 120, 'isekai_agility_game', 'physical_growth', 'courier_relay', 'friend', ['physical', 'adventure'], 'skill', 'footwork_relay', 'ความคล่องตัวและการจำเส้นทาง', 'เกมวิ่งส่งสาส์นจำลองกับเพื่อนในชุมชน', '{npcName} ชวนเด็กๆ ในละแวกบ้านแข่งวิ่งส่งธงไม้ตามจุดนัดหมายรอบลานชุมชนอย่างปลอดภัย', 'วางแผนเส้นทางลัดที่ปลอดภัยและรักษาจังหวะลมหายใจ', { agi: 3, sense: 2, mood: 5 }, 'ความคล่องแคล่วและความจำเส้นทางพัฒนาอย่างรวดเร็ว', 'คอยประสานงานส่งไม้ต่อให้เพื่อนร่วมทีมทุกคน', { agi: 2, cha: 3, mood: 6 }, 'ทีมของคุณเข้าเส้นชัยพร้อมเสียงเชียร์และมิตรภาพแน่นแฟ้น'],
  ['c1051_isk_20_bakery_apprentice_day', 'isekai', 'ANY', 'MIDDLE_6_8', 84, 134, 'isekai_culinary_taste', 'craft', 'bake_bread', undefined, ['work', 'social'], 'hobby', 'baking_craft', 'การทำขนมปังและอาหารพื้นเมือง', 'กลิ่นขนมปังอบใหม่จากร้านเตาฟืน', 'คุณลุงคนทำขนมปังชวนเด็กๆ ในซอยมาช่วยปั้นแป้งขนมปังก้อนเล็กๆ ในเช้าวันหยุด', 'ตั้งใจนวดแป้งและเรียนรู้การกะเวลาอบให้สุกพอดี', { vit: 2, sense: 2, mood: 6 }, 'ขนมปังก้อนแรกที่อบเองหอมกรุ่นและอร่อยกว่าครั้งไหนๆ', 'แบ่งขนมปังอุ่นๆ ให้เพื่อนและครอบครัวชิมร่วมกัน', { cha: 3, mood: 7 }, 'ความเอื้อเฟื้อทำให้ทุกคนในซอยยิ้มได้ตลอดวัน'],
  ['c1051_isk_21_bard_song_memory', 'isekai', 'ANY', 'EARLY_3_5', 50, 108, 'isekai_bard_melody', 'culture', 'listen_bard', undefined, ['social', 'rest'], 'hobby', 'bard_music', 'บทเพลงของกวีพเนจร', 'บทเพลงขับขานของกวีพเนจรหน้าลานน้ำพุ', 'กวีพเนจรดีดพิณเล่าเรื่องราวดินแดนห่างไกลเป็นบทกลอนคล้องจองชวนฟัง', 'ตั้งใจจำท่วงทำนองและคำคล้องจองอย่างเพลิดเพลิน', { cha: 3, int: 1, mood: 6 }, 'สัมผัสทางภาษาและจังหวะดนตรีของคุณเฉียบคมขึ้น', 'ปรบมือให้จังหวะร่วมกับเด็กๆ คนอื่นอย่างร่าเริง', { cha: 2, mood: 6, stress: -4 }, 'เสียงเพลงช่วยสร้างบรรยากาศที่สดใสในวัยเยาว์'],
  ['c1051_isk_22_caravan_map_sketch', 'isekai', 'ANY', 'PRETEEN_9_11', 110, 143, 'isekai_cartography', 'learning', 'sketch_map', undefined, ['adventure', 'study'], 'skill', 'map_sketching', 'การวาดแผนที่และสำรวจเส้นทาง', 'ลองวาดแผนที่เมืองจากหอสังเกตการณ์', 'จากระเบียงจุดชมวิวของเมือง {cityName} มองเห็นประตูเมือง แม่น้ำ และถนนสายหลักชัดเจน', 'ร่างแผนที่จำลองพร้อมระบุทิศและจุดสำคัญอย่างเป็นระเบียบ', { int: 3, sense: 3, mood: 5 }, 'ทักษะการอ่านพื้นที่และการวางแผนเส้นทางพัฒนาอย่างน่าทึ่ง', 'จดบันทึกเส้นทางเข้าออกของกองคาราวานค้าขาย', { int: 2, cha: 2, mood: 5 }, 'คุณเริ่มเข้าใจความเชื่อมโยงระหว่างเมืองต่างๆ ในอาณาจักร'],
  ['c1051_isk_23_woodcarving_charm', 'isekai', 'ANY', 'PRETEEN_9_11', 114, 143, 'isekai_carving_focus', 'craft', 'carve_keepsake', 'parent', ['work', 'rest'], 'hobby', 'woodcarving', 'งานแกะสลักไม้ขนาดเล็ก', 'แกะสลักจี้ไม้ธรรมดาเป็นของที่ระลึก', 'ผู้ปกครองสอนวิธีใช้มีดแกะสลักเด็กอย่างปลอดภัยเพื่อเหลาไม้เป็นรูปสัตว์ตัวเล็ก', 'ค่อยๆ เหลาด้วยความใจเย็นจนรูปทรงเรียบเนียน', { sense: 3, agi: 2, stress: -5 }, 'สมาธิและความนิ่งของมือพัฒนาขึ้นอย่างชัดเจน', 'มอบจี้ไม้ชิ้นแรกให้เพื่อนสนิทหรือคนในครอบครัว', { cha: 3, mood: 6 }, 'ของที่ระลึกธรรมดาแต่เต็มไปด้วยคุณค่าทางใจ'],
  ['c1051_isk_24_winter_hearth_charity', 'isekai', 'ANY', 'PRETEEN_9_11', 118, 143, 'isekai_winter_solidarity', 'empathy', 'community_aid', 'parent', ['social', 'work'], 'family', 'winter_charity', 'การแบ่งปันในฤดูหนาวของชุมชน', 'ร่วมแบ่งปันผ้าห่มและอาหารอุ่นในฤดูหนาว', 'เมื่ออากาศหนาวมาเยือน ชุมชนใน {cityName} ร่วมกันจัดทำซุปร้อนและเสื้อผ้าอุ่นให้ผู้ขัดสน', 'ช่วยแจกจ่ายและพูดคุยให้กำลังใจผู้คนในชุมชน', { cha: 3, fame: 2, mood: 6 }, 'คุณเรียนรู้ความหมายของความเมตตาและสายใยของชุมชน', 'ช่วยลำเลียงฟืนและจัดเตรียมของใช้ให้เป็นระเบียบ', { str: 2, vit: 2, fame: 1, mood: 5 }, 'น้ำใจและความแข็งแรงของคุณได้รับคำชื่นชมจากผู้ใหญ่'],

  // =========================================================================
  // 12 HUNTER PRE-FIRST-GATE ARCHETYPES (Strictly Ordinary Modern World:
  // NO Hunter Guild, NO Gate Mission, NO Gate Crystal, NO Awakening news)
  // =========================================================================
  ['c1051_hnt_pre_01_family_weekend', 'hunter', 'PRE_FIRST_GATE', 'EARLY_3_5', 38, 84, 'hunter_pre_family_park', 'family_bond', 'modern_park_trip', 'parent', ['social', 'rest'], 'family', 'modern_park', 'วันหยุดกับครอบครัวในเมือง', 'วันหยุดสุดสัปดาห์ที่สวนสาธารณะกลางเมือง', 'ผู้ปกครองพา {playerName} นั่งรถไฟฟ้าไปปิกนิกและปั่นจักรยานเล่นในสวนสาธารณะของ {cityName}', 'ฝึกทรงตัวปั่นจักรยานเด็กจนคล่อง', { agi: 2, vit: 2, mood: 6 }, 'ความสนุกกลางแจ้งช่วยเสริมความแข็งแรงและความมั่นใจ', 'นั่งกินขนมและดูเป็ดในสระน้ำกับครอบครัวอย่างสบายใจ', { cha: 2, stress: -5, mood: 6 }, 'ช่วงเวลาสงบสุขกับครอบครัวกลายเป็นความทรงจำที่อบอุ่น'],
  ['c1051_hnt_pre_02_elementary_class', 'hunter', 'PRE_FIRST_GATE', 'MIDDLE_6_8', 72, 102, 'hunter_pre_modern_school', 'school_milestone', 'modern_classroom', 'friend', ['study', 'social'], 'school', 'modern_school', 'การเรียนในโรงเรียนสมัยใหม่', 'ชั่วโมงเรียนและเพื่อนใหม่ในโรงเรียนประถม', 'ห้องเรียนสว่างสดใสใน {cityName} มีทั้งกระดานอัจฉริยะและมุมหนังสือให้เด็กๆ ได้เรียนรู้ร่วมกัน', 'ตั้งใจตอบคำถามในห้องและจดโน้ตอย่างเป็นระเบียบ', { int: 3, sense: 1, mood: 5 }, 'คุณปรับตัวกับการเรียนได้อย่างรวดเร็วและสนุกกับบทเรียน', 'ชวนเพื่อนร่วมโต๊ะไปกินข้าวกลางวันและคุยเรื่องการ์ตูนโปรด', { cha: 3, mood: 6 }, 'มิตรภาพในโรงเรียนเริ่มต้นอย่างเป็นธรรมชาติ'],
  ['c1051_hnt_pre_03_hobby_collection', 'hunter', 'PRE_FIRST_GATE', 'MIDDLE_6_8', 74, 118, 'hunter_pre_hobby_kit', 'hobby_discovery', 'model_building', undefined, ['rest', 'study'], 'hobby', 'model_craft', 'งานอดิเรกและของสะสม', 'ต่อชุดหุ่นยนต์จำลองและสะสมหนังสือการ์ตูน', 'ร้านหนังสือใกล้บ้านมีชุดต่อโมเดลและหนังสือภาพความรู้วางเรียงรายชวนหลงใหล', 'ตั้งใจประกอบชิ้นส่วนทีละชิ้นตามคู่มืออย่างละเอียด', { int: 2, sense: 3, mood: 5 }, 'ทักษะความละเอียดและการวางแผนเป็นลำดับขั้นพัฒนาได้ดี', 'แลกเปลี่ยนของสะสมและพูดคุยกับเพื่อนที่ชอบเรื่องเดียวกัน', { cha: 3, mood: 6 }, 'งานอดิเรกช่วยให้คุณมีกลุ่มเพื่อนที่มีความสนใจร่วมกัน'],
  ['c1051_hnt_pre_04_youth_sports_club', 'hunter', 'PRE_FIRST_GATE', 'MIDDLE_6_8', 76, 130, 'hunter_pre_youth_sports', 'physical_growth', 'youth_athletics', 'friend', ['physical'], 'hobby', 'youth_sports', 'กีฬาและการฝึกซ้อมเยาวชน', 'ชมรมฟุตบอลและกรีฑาเยาวชนหลังเลิกเรียน', 'สนามกีฬาโรงเรียนเปิดซ้อมกีฬาเยาวชนช่วงเย็น เด็กๆ ต่างวิ่งไล่ลูกบอลและฝึกอบอุ่นร่างกายกันอย่างคึกคัก', 'ฝึกซ้อมความอึดและการวิ่งสปรินต์อย่างสม่ำเสมอ', { str: 2, agi: 3, vit: 2, mood: 5 }, 'ร่างกายแข็งแรงและคล่องแคล่วเหนือเด็กวัยเดียวกัน', 'เน้นฝึกการส่งบอลและการเล่นเป็นทีมกับเพื่อน', { agi: 2, cha: 3, mood: 6 }, 'ความเข้าขากับเพื่อนร่วมทีมทำให้การเล่นกีฬาสนุกยิ่งขึ้น'],
  ['c1051_hnt_pre_05_science_fair', 'hunter', 'PRE_FIRST_GATE', 'PRETEEN_9_11', 108, 143, 'hunter_pre_science_exp', 'inquiry', 'science_fair', 'mentor', ['study'], 'interest', 'science_inquiry', 'วิทยาศาสตร์และการทดลอง', 'โครงงานวิทยาศาสตร์ประจำปีของโรงเรียน', 'ห้องปฏิบัติการโรงเรียนเปิดให้นักเรียนประถมปลายทำโครงงานวิทยาศาสตร์เรื่องพลังงานแสงอาทิตย์และวงจรไฟฟ้าอย่างง่าย', 'ออกแบบการทดลองเปรียบเทียบและบันทึกกราฟผลลัพธ์', { int: 5, sense: 3, fame: 2, mood: 4 }, 'โครงงานของคุณได้รับคำชื่นชมด้านความแม่นยำและเหตุผล', 'สร้างแบบจำลองที่ใช้งานได้จริงเพื่อนำเสนอหน้าชั้น', { cha: 4, agi: 2, fame: 3, mood: 6 }, 'เพื่อนๆ ต่างตื่นตาตื่นใจกับการนำเสนอที่เข้าใจง่าย'],
  ['c1051_hnt_pre_06_coding_tablet', 'hunter', 'PRE_FIRST_GATE', 'PRETEEN_9_11', 108, 143, 'hunter_pre_tech_literacy', 'learning', 'basic_coding', undefined, ['study', 'work'], 'skill', 'tech_basics', 'เทคโนโลยีและการเขียนโปรแกรมเบื้องต้น', 'ชั่วโมงคอมพิวเตอร์และตรรกะการเขียนโค้ดเด็ก', 'ในห้องคอมพิวเตอร์ของโรงเรียน {playerName} ได้ลองเขียนบล็อกคำสั่งควบคุมตัวละครเกมและแก้ปัญหาเชิงตรรกะ', 'สร้างมินิเกมง่ายๆ ที่มีเงื่อนไขซับซ้อนขึ้นด้วยตนเอง', { int: 4, sense: 2, mood: 5 }, 'ทักษะการคิดเชิงคำนวณและแก้ปัญหาเป็นระบบเติบโตอย่างก้าวกระโดด', 'ช่วยอธิบายหลักการทำงานให้เพื่อนที่ติดปัญหาในห้อง', { int: 2, cha: 3, mood: 6 }, 'คุณกลายเป็นที่พึ่งด้านเทคโนโลยีของเพื่อนร่วมชั้น'],
  ['c1051_hnt_pre_07_bookstore_reading', 'hunter', 'PRE_FIRST_GATE', 'MIDDLE_6_8', 78, 134, 'hunter_pre_reading_habit', 'learning', 'bookstore_visit', undefined, ['study', 'rest'], 'interest', 'modern_reading', 'การอ่านหนังสือและสารานุกรม', 'มุมหนังสือความรู้ในห้องสมุดเมือง', 'ห้องสมุดประชาชนใน {cityName} มีทั้งสารานุกรมอวกาศ นิยายสืบสวน และชีวประวัติบุคคลสำคัญ', 'เลือกอ่านสารานุกรมวิทยาศาสตร์และเทคโนโลยีสมัยใหม่', { int: 3, sense: 2, mood: 4 }, 'คลังความรู้รอบตัวของคุณขยายกว้างอย่างรวดเร็ว', 'เลือกอ่านนิยายผจญภัยและวิเคราะห์ปมเรื่องราว', { int: 2, cha: 2, stress: -5, mood: 6 }, 'จินตนาการและความเข้าใจจิตใจผู้คนพัฒนาขึ้น'],
  ['c1051_hnt_pre_08_school_olympiad', 'hunter', 'PRE_FIRST_GATE', 'PRETEEN_9_11', 112, 143, 'hunter_pre_math_contest', 'competition', 'math_olympiad', 'mentor', ['study'], 'achievement', 'school_olympiad', 'การแข่งขันทักษะวิชาการ', 'การแข่งขันคณิตศาสตร์และตรรกะระหว่างโรงเรียน', 'โรงเรียนส่งทีมตัวแทนเข้าร่วมแข่งขันแก้โจทย์ปัญหาประจำเขตในเมือง {cityName}', 'ทุ่มเทฝึกทำโจทย์หลากหลายแนวและลงแข่งอย่างใจเย็น', { int: 4, sense: 2, fame: 3, mood: 5 }, 'คุณได้รับเกียรติบัตรและความมั่นใจในศักยภาพทางปัญญา', 'วางกลยุทธ์แบ่งโจทย์ตามความถนัดของสมาชิกในทีม', { int: 3, cha: 3, fame: 2, mood: 6 }, 'ทีมของคุณทำคะแนนได้ดีเยี่ยมจากความสามัคคี'],
  ['c1051_hnt_pre_09_afterschool_club', 'hunter', 'PRE_FIRST_GATE', 'PRETEEN_9_11', 110, 143, 'hunter_pre_club_project', 'community', 'robotics_or_music_club', 'friend', ['social', 'study'], 'hobby', 'modern_club', 'กิจกรรมชมรมหลังเลิกเรียน', 'กิจกรรมชมรมประจำสัปดาห์กับเพื่อนร่วมอุดมการณ์', 'ชมรมหลังเลิกเรียนเตรียมจัดนิทรรศการเล็กๆ ในวันเปิดบ้านผู้ปกครองของโรงเรียน', 'ช่วยเตรียมอุปกรณ์และทดสอบการสาธิตจนไร้ข้อผิดพลาด', { int: 3, agi: 1, sense: 2, mood: 5 }, 'ผลงานชมรมได้รับคำชมจากทั้งครูและผู้ปกครอง', 'รับหน้าที่ต้อนรับและอธิบายผลงานให้ผู้มาเยี่ยมชมฟัง', { cha: 4, int: 1, mood: 6 }, 'ทักษะการสื่อสารต่อหน้าผู้คนเติบโตอย่างเห็นได้ชัด'],
  ['c1051_hnt_pre_10_museum_field_trip', 'hunter', 'PRE_FIRST_GATE', 'MIDDLE_6_8', 80, 138, 'hunter_pre_field_trip', 'exploration', 'science_museum', 'friend', ['adventure', 'study'], 'school', 'museum_trip', 'การทัศนศึกษาพิพิธภัณฑ์', 'วันทัศนศึกษาพิพิธภัณฑ์วิทยาศาสตร์และท้องฟ้าจำลอง', 'รถบัสโรงเรียนพาเด็กๆ ไปชมท้องฟ้าจำลองและนิทรรศการกลศาสตร์ในใจกลาง {cityName}', 'ทดลองเล่นเครื่องมือสาธิตวิทยาศาสตร์ทุกจุดและจดบันทึก', { int: 3, sense: 2, mood: 6 }, 'การเรียนรู้ผ่านประสบการณ์จริงทำให้เรื่องยากกลายเป็นเรื่องสนุก', 'เดินชมและถ่ายภาพความทรงจำร่วมกับเพื่อนสนิท', { cha: 3, mood: 7 }, 'วันทัศนศึกษากลายเป็นหนึ่งในวันที่สนุกที่สุดของปี'],
  ['c1051_hnt_pre_11_neighborhood_friends', 'hunter', 'PRE_FIRST_GATE', 'EARLY_3_5', 46, 108, 'hunter_pre_local_friends', 'friendship', 'neighborhood_play', 'friend', ['social'], 'friendship', 'neighborhood_gang', 'มิตรภาพในละแวกบ้าน', 'ปั่นจักรยานและเล่นเกมกระดานกับเพื่อนข้างบ้าน', 'ช่วงเย็นหลังทำการบ้านเสร็จ {npcName} แวะมาชวน {playerName} เล่นเกมกระดานและขี่จักรยานในซอย', 'วางแผนเดินหมากเกมกระดานอย่างสนุกสนาน', { int: 2, cha: 2, mood: 6 }, 'ได้ทั้งฝึกสมองและเสียงหัวเราะกับเพื่อนข้างบ้าน', 'ออกแรงขี่จักรยานแข่งกันจนเหงื่อซึมก่อนตะวันตกดิน', { agi: 2, vit: 2, mood: 6 }, 'สุขภาพดีและมิตรภาพในละแวกบ้านแน่นแฟ้น'],
  ['c1051_hnt_pre_12_career_day_curiosity', 'hunter', 'PRE_FIRST_GATE', 'PRETEEN_9_11', 116, 143, 'hunter_pre_career_day', 'aspiration', 'career_day', 'parent', ['work', 'study'], 'aspiration', 'modern_career_dream', 'การค้นหาความสนใจด้านอาชีพยุคปกติ', 'วันแนะแนวอาชีพที่โรงเรียนประถม', 'ผู้ปกครองและวิทยากรจากหลากหลายอาชีพ ทั้งแพทย์ วิศวกร นักกีฬา และนักธุรกิจ มาเล่าประสบการณ์การทำงานให้เด็กๆ ฟัง', 'ซักถามสายงานด้านวิทยาศาสตร์ วิศวกรรม และนวัตกรรม', { int: 3, sense: 2, mood: 5 }, 'ภาพอนาคตในสังคมสมัยใหม่เริ่มชัดเจนขึ้นในใจคุณ', 'สนใจสายงานบริหาร การสื่อสาร และการช่วยเหลือผู้คน', { cha: 3, int: 2, mood: 5 }, 'คุณเริ่มค้นพบคุณค่าที่อยากสร้างให้สังคม'],

  // =========================================================================
  // 12 HUNTER POST-FIRST-GATE ARCHETYPES (Strictly Pre-Age-12 Lore Compliant:
  // Post-First-Gate world context, NO pre-age-12 awakening, NO Hunter career)
  // =========================================================================
  ['c1051_hnt_post_01_city_adaptation', 'hunter', 'POST_FIRST_GATE', 'EARLY_3_5', 42, 95, 'hunter_post_society_shift', 'world_context', 'post_gate_city', 'parent', ['social', 'rest'], 'family', 'post_gate_home', 'การเติบโตในเมืองยุคหลังเกต', 'เสียงไซเรนซ้อมอพยพและมาตรการความปลอดภัยยุคใหม่', 'เมือง {cityName} ในยุคหลังเกตมีศูนย์เตือนภัยและแนวป้องกันมาตรฐานที่ทุกครอบครัวคุ้นเคย ผู้ปกครองสอนวิธีปฏิบัติตัวเมื่อได้ยินสัญญาณเตือน', 'ตั้งใจจำจุดนัดพบของครอบครัวและขั้นตอนความปลอดภัย', { sense: 2, int: 2, mood: 3 }, 'ความตื่นตัวและสติสัมปชัญญะตั้งแต่เด็กช่วยให้ครอบครัวอุ่นใจ', 'กอดผู้ปกครองและเรียนรู้ว่าการร่วมมือกันทำให้เมืองปลอดภัย', { cha: 2, stress: -4, mood: 5 }, 'คุณเติบโตอย่างเข้มแข็งท่ามกลางยุคสมัยที่เปลี่ยนไป'],
  ['c1051_hnt_post_02_hunter_documentary', 'hunter', 'POST_FIRST_GATE', 'MIDDLE_6_8', 72, 126, 'hunter_post_media_learn', 'world_context', 'watch_hunter_doc', undefined, ['study', 'adventure'], 'interest', 'hunter_knowledge', 'การเรียนรู้เรื่องฮันเตอร์ในสังคม', 'สารคดีประวัติฮันเตอร์และการคุ้มครองพลเรือน', 'รายการสารคดีทางโทรทัศน์นำเสนอการทำงานของหน่วยกู้ภัยและฮันเตอร์ผู้พิทักษ์เมืองจากรอยแยกมิติ', 'ศึกษาบทบาทหน้าที่และจรรยาบรรณของผู้พิทักษ์เมือง', { int: 3, sense: 2, mood: 4 }, 'คุณมองเห็นทั้งความกล้าหาญและความรับผิดชอบของอาชีพนี้', 'สนใจทีมสนับสนุนด้านการแพทย์และโลจิสติกส์เบื้องหลัง', { int: 2, cha: 2, mood: 5 }, 'คุณเข้าใจว่าสังคมยุคเกตต้องพึ่งพาทุกคน ไม่ใช่เพียงผู้ตื่นพลัง'],
  ['c1051_hnt_post_03_gate_safety_class', 'hunter', 'POST_FIRST_GATE', 'MIDDLE_6_8', 74, 132, 'hunter_post_gate_edu', 'school_milestone', 'gate_safety_lesson', 'mentor', ['study'], 'school', 'gate_safety_edu', 'ความรู้พื้นฐานเรื่องเกตและความปลอดภัย', 'ชั่วโมงเรียนวิชาความรู้พื้นฐานเรื่องเกตและคลื่นพลังงาน', 'โรงเรียนในยุคหลังเกตเพิ่มวิชาความปลอดภัยจากรอยแยกมิติและการปฐมพยาบาลเบื้องต้นเข้าในหลักสูตร', 'ฝึกจำแนกระดับสัญญาณเตือนและขั้นตอนการปฐมพยาบาล', { int: 3, sense: 2, vit: 1, mood: 4 }, 'ความรู้ภาคทฤษฎีที่ถูกต้องช่วยให้คุณรับมือเหตุฉุกเฉินได้อย่างมีสติ', 'ซักถามอาจารย์เกี่ยวกับหลักการเกิดคลื่นพลังงานอย่างใคร่รู้', { int: 4, sense: 1, mood: 5 }, 'อาจารย์ชื่นชมความสนใจเชิงวิทยาศาสตร์ของคุณ'],
  ['c1051_hnt_post_04_researcher_expo', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 108, 143, 'hunter_post_research_expo', 'inquiry', 'visit_research_expo', 'friend', ['study', 'adventure'], 'interest', 'ether_science', 'วิทยาศาสตร์พลังงานยุคเกต', 'งานแสดงผลงานนักวิจัยพลังงานสะอาดยุคเกต', 'ศูนย์วิทยาศาสตร์ {cityName} จัดนิทรรศการแสดงเทคโนโลยีพลังงานบริสุทธิ์และเครื่องตรวจวัดคลื่นที่พัฒนาหลังยุคเกต', 'จดบันทึกหลักการทำงานของเครื่องตรวจวัดและถามนักวิจัย', { int: 4, sense: 2, mood: 5 }, 'คุณหลงใหลในบทบาทของวิทยาศาสตร์ที่ช่วยยกระดับชีวิตผู้คน', 'ทดลองใช้งานเครื่องจำลองระบบป้องกันภัยสำหรับเยาวชน', { sense: 3, agi: 1, int: 2, mood: 6 }, 'ประสบการณ์ลงมือทดลองทำให้คุณเห็นอนาคตของเทคโนโลยีชัดเจน'],
  ['c1051_hnt_post_05_guild_family_visit', 'hunter', 'POST_FIRST_GATE', 'MIDDLE_6_8', 78, 138, 'hunter_post_guild_culture', 'family_bond', 'guild_open_house', 'parent', ['social', 'work'], 'family', 'guild_society', 'ครอบครัวและชุมชนในยุคกิลด์', 'วันเปิดบ้านเขตพลเรือนของสมาคมและกิลด์', 'สมาคมจัดกิจกรรมวันเด็กในโซนปลอดภัยสำหรับครอบครัว เพื่อแสดงอุปกรณ์กู้ภัยและเล่าเรื่องการทำงานเป็นทีม (ไม่อนุญาตให้เด็กเข้าพื้นที่อันตราย)', 'เรียนรู้การจัดการระบบงานและบทบาทเจ้าหน้าที่ฝ่ายสนับสนุน', { int: 3, cha: 2, mood: 5 }, 'คุณเห็นภาพการทำงานเป็นระบบขององค์กรสมัยใหม่', 'พูดคุยกับเจ้าหน้าที่กู้ภัยเรื่องการเตรียมร่างกายให้แข็งแรง', { vit: 2, str: 1, cha: 2, mood: 6 }, 'แรงบันดาลใจในการดูแลสุขภาพและวินัยเพิ่มขึ้นมาก'],
  ['c1051_hnt_post_06_post_gate_tech', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 108, 143, 'hunter_post_modern_tech', 'learning', 'post_gate_gadgets', undefined, ['study', 'work'], 'skill', 'post_gate_tech', 'เทคโนโลยีประยุกต์หลังยุคเกต', 'เรียนรู้เทคโนโลยีสื่อสารและโดรนกู้ภัยรุ่นใหม่', 'ชมรมวิทยาศาสตร์โรงเรียนได้รับชุดโดรนจำลองและเซ็นเซอร์รุ่นประยุกต์จากเทคโนโลยียุคใหม่มาให้นักเรียนฝึกบังคับ', 'ฝึกบังคับโดรนจำลองหลบสิ่งกีดขวางอย่างแม่นยำ', { agi: 2, sense: 3, int: 2, mood: 5 }, 'ทักษะการควบคุมและการประเมินระยะพัฒนาอย่างโดดเด่น', 'ศึกษาโครงสร้างแบตเตอรี่และระบบส่งสัญญาณของโดรน', { int: 4, sense: 1, mood: 5 }, 'คุณเข้าใจพื้นฐานวิศวกรรมยุคใหม่อย่างลึกซึ้ง'],
  ['c1051_hnt_post_07_youth_fitness_drill', 'hunter', 'POST_FIRST_GATE', 'MIDDLE_6_8', 80, 140, 'hunter_post_fitness', 'physical_growth', 'youth_stamina', 'friend', ['physical'], 'skill', 'post_gate_fitness', 'สมรรถภาพร่างกายเยาวชน', 'หลักสูตรพลศึกษาและทักษะการเคลื่อนไหวพื้นฐาน', 'โรงเรียนยุคใหม่เน้นการฝึกสมรรถภาพร่างกายและความยืดหยุ่นเพื่อสุขภาพที่แข็งแรงของเยาวชน', 'ฝึกวิ่งทนและทักษะการทรงตัวอย่างมีวินัย', { vit: 3, agi: 2, str: 1, mood: 5 }, 'พื้นฐานร่างกายแข็งแรงพร้อมเติบโตอย่างสมวัย', 'ชวนเพื่อนซ้อมกีฬาและให้กำลังใจกันจนครบโปรแกรม', { vit: 2, cha: 3, mood: 6 }, 'การออกกำลังกายร่วมกันสร้างทั้งสุขภาพและมิตรภาพ'],
  ['c1051_hnt_post_08_civic_memorial_day', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 110, 143, 'hunter_post_history_day', 'culture', 'first_gate_history', 'mentor', ['study', 'social'], 'school', 'first_gate_history', 'ประวัติศาสตร์ยุคอุบัติการณ์เกตแรก', 'นิทรรศการรำลึกประวัติศาสตร์วันอุบัติการณ์เกตแรก', 'โรงเรียนพาไปชมหอประวัติศาสตร์ที่บันทึกความกล้าหาญและการฟื้นฟูเมืองหลังวันเกตแรกเกิดขึ้นในอดีต', 'อ่านบันทึกเหตุการณ์และวิเคราะห์การปรับตัวของสังคมมนุษย์', { int: 3, sense: 2, mood: 4 }, 'ความเข้าใจรากเหง้าของยุคสมัยทำให้คุณมีมุมมองที่ลึกซึ้ง', 'วางดอกไม้รำลึกและตั้งใจเป็นคนที่มีคุณค่าต่อสังคม', { cha: 3, sense: 2, mood: 5 }, 'จิตสำนึกสาธารณะและความภาคภูมิใจในมนุษยชาติหยั่งรากในใจ'],
  ['c1051_hnt_post_09_civilian_heroes_talk', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 112, 143, 'hunter_post_civilian_value', 'identity', 'civilian_professions', 'parent', ['work', 'social'], 'aspiration', 'balanced_future', 'คุณค่าของทุกอาชีพในยุคหลังเกต', 'บทสนทนาเรื่องเส้นทางชีวิตของทั้งผู้ตื่นพลังและพลเรือน', 'ในยุคหลังเกต เด็กหลายคนคุยกันเรื่องอนาคตเมื่ออายุครบ 12 ปี ผู้ปกครองชวนคุยว่าชีวิตที่มีความหมายสร้างได้ทั้งในฐานะพลเรือนและผู้ตื่นพลัง', 'เห็นคุณค่าของสายวิชาการ ธุรกิจ และการสร้างนวัตกรรมไม่แพ้การต่อสู้', { int: 3, cha: 2, stress: -4, mood: 6 }, 'คุณเติบโตโดยไม่ยึดติดกับเกณฑ์วัดเพียงด้านเดียว', 'ตั้งใจพัฒนาทั้งร่างกายและปัญญาเพื่อเปิดโอกาสให้ทุกเส้นทาง', { int: 2, vit: 2, agi: 2, mood: 5 }, 'ความสมดุลทำให้คุณพร้อมรับผลประเมินในวัย 12 ปีอย่างสง่างาม'],
  ['c1051_hnt_post_10_shelter_drill_leader', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 114, 143, 'hunter_post_drill_lead', 'responsibility', 'evacuation_drill', undefined, ['social', 'physical'], 'achievement', 'drill_leader', 'ความรับผิดชอบในการซ้อมแผนปลอดภัย', 'ช่วยดูแลน้องเล็กในวันซ้อมอพยพประจำปีของโรงเรียน', 'ระหว่างการซ้อมแผนอพยพตามมาตรฐานความปลอดภัยของโรงเรียน เด็กประถมต้นบางคนเกิดตื่นตระหนก', 'คอยนำแถวอย่างสงบและปลอบใจน้องๆ จนถึงจุดรวมพล', { cha: 3, sense: 2, fame: 2, mood: 6 }, 'ความนิ่งและการดูแลผู้อื่นทำให้ครูยกย่องคุณเป็นแบบอย่าง', 'ตรวจเช็คจำนวนสมาชิกและรายงานครูอย่างแม่นยำ', { int: 3, sense: 2, mood: 5 }, 'ความรอบคอบภายใต้สถานการณ์จำลองโดดเด่นเกินวัย'],
  ['c1051_hnt_post_11_crystal_museum_art', 'hunter', 'POST_FIRST_GATE', 'EARLY_3_5', 52, 114, 'hunter_post_art_wonder', 'creativity', 'light_art_show', 'parent', ['rest', 'social'], 'hobby', 'modern_light_art', 'ศิลปะและนวัตกรรมแสงสียุคใหม่', 'นิทรรศการศิลปะแสงสีในพิพิธภัณฑ์เด็ก', 'พิพิธภัณฑ์เด็กใน {cityName} จัดแสดงงานศิลปะแสงเรืองรองที่ใช้เทคโนโลยีพลังงานสะอาดสร้างภาพป่าและดวงดาว', 'ลองวาดภาพแรงบันดาลใจจากแสงสีที่เห็นในห้องจัดแสดง', { sense: 3, cha: 2, mood: 6 }, 'ความคิดสร้างสรรค์และรสนิยมด้านศิลปะพัฒนาขึ้นอย่างสดใส', 'เดินสำรวจห้องเสียงสะท้อนและเรียนรู้กลไกการหักเหแสง', { int: 2, sense: 2, mood: 5 }, 'ความอยากรู้อยากเห็นทางวิทยาศาสตร์ถูกกระตุ้นอย่างอ่อนโยน'],
  ['c1051_hnt_post_12_age12_eval_prep', 'hunter', 'POST_FIRST_GATE', 'PRETEEN_9_11', 128, 143, 'hunter_post_age12_prep', 'milestone_prep', 'pre_eval_calm', 'parent', ['rest', 'study', 'physical'], 'aspiration', 'age12_eval_ready', 'เตรียมความพร้อมก่อนการตรวจประเมินอายุ 12 ปี', 'ค่ำคืนก่อนเข้าสู่การตรวจประเมินเกณฑ์อายุ 12 ปี', 'อีกไม่กี่เดือน {playerName} จะอายุครบ 12 ปี ซึ่งเป็นเกณฑ์มาตรฐานในการตรวจวัดคลื่นพลังงานและความถนัดประจำรุ่น', 'พักผ่อนให้เต็มที่และรักษาร่างกายให้แข็งแรงพร้อมรับวันสำคัญ', { vit: 3, stress: -6, mood: 5 }, 'คุณก้าวสู่วัย 12 ปีด้วยความสงบและสมดุล', 'ทบทวนความฝันและความถนัดทั้งหมดที่ค้นพบตลอดวัยเด็ก', { int: 3, sense: 2, mood: 5 }, 'ไม่ว่าจะตื่นพลังหรือไม่ คุณรู้แล้วว่าตนเองมีคุณค่าและเป้าหมายชัดเจน']
];

function worldRowToEventAndMeta(row: CompactWorldRow): {
  meta: ChildhoodArchetypeMeta1051;
  event: GameEventDefinition;
} {
  const [
    id,
    world,
    era,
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
    c1Text,
    c1Stats,
    c1Narr,
    c2Text,
    c2Stats,
    c2Narr
  ] = row;

  const meta: ChildhoodArchetypeMeta1051 = {
    id,
    world,
    era,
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
    semanticCooldownMonths: 18
  };

  const event: GameEventDefinition = {
    id,
    title,
    world,
    category: 'childhood',
    descriptionTemplate,
    requirements: {
      minAgeYears: Math.floor(minAgeMonths / 12),
      maxAgeYears: Math.floor(maxAgeMonths / 12),
      requiresAliveNpcRole: actorRole,
      requiresAfterFirstGate: world === 'hunter' && era === 'POST_FIRST_GATE' ? true : undefined,
      requiresBeforeFirstGate: world === 'hunter' && era === 'PRE_FIRST_GATE' ? true : undefined
    },
    weight: 4,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    choices: [
      {
        id: `${id}_a`,
        text: c1Text,
        difficulty: 0,
        shortTermPreview: 'เรียนรู้และเก็บเกี่ยวประสบการณ์ตามช่วงวัย',
        longTermPreview: `บันทึกในความทรงจำวัยเด็ก: ${memoryLabelTh}`,
        successOutcome: {
          statChanges: normalizeChildhoodStatChanges(c1Stats),
          setFlags: [`c1051_mem::${memoryCategory}:${memoryKey}`, `c1051_done::${id}`],
          narrativeText: c1Narr
        }
      },
      {
        id: `${id}_b`,
        text: c2Text,
        difficulty: 0,
        shortTermPreview: 'เลือกแนวทางที่เสริมสายสัมพันธ์และมุมมองส่วนตัว',
        longTermPreview: `บันทึกในความทรงจำวัยเด็ก: ${memoryLabelTh}`,
        successOutcome: {
          statChanges: normalizeChildhoodStatChanges(c2Stats),
          setFlags: [`c1051_mem::${memoryCategory}:${memoryKey}`, `c1051_done::${id}`],
          narrativeText: c2Narr
        }
      }
    ]
  };

  return { meta, event };
}

const BUILT_WORLD = [...ISEKAI_ROWS].map(worldRowToEventAndMeta);
export const PHASE1051_ISEKAI_CHILDHOOD_EVENTS: GameEventDefinition[] = BUILT_WORLD.filter(
  (x) => x.meta.world === 'isekai'
).map((x) => x.event);
export const PHASE1051_HUNTER_CHILDHOOD_EVENTS: GameEventDefinition[] = BUILT_WORLD.filter(
  (x) => x.meta.world === 'hunter'
).map((x) => x.event);
export const PHASE1051_WORLD_CHILDHOOD_META: ChildhoodArchetypeMeta1051[] = BUILT_WORLD.map(
  (x) => x.meta
);

// =========================================================================
// 12 CHILDHOOD STORY CHAINS (4 Common, 4 Isekai, 4 Hunter)
// Each Chain has 5 progressive stages (Stage 4-5 can continue past Age 12!)
// =========================================================================
export interface ChildhoodStoryChainStageSpec1051 {
  stage: number; // 1..5
  eventId: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  title: string;
  desc: string;
  c1Text: string;
  c1BranchKey: string;
  c1Stats: Record<string, number>;
  c1Narr: string;
  c2Text: string;
  c2BranchKey: string;
  c2Stats: Record<string, number>;
  c2Narr: string;
}

export interface ChildhoodStoryChainDefinition1051 {
  chainId: string;
  titleTh: string;
  world: WorldType | 'common';
  era?: 'PRE_FIRST_GATE' | 'POST_FIRST_GATE' | 'ANY';
  primaryActorRole?: NPCRole;
  minStartAgeMonths: number;
  maxStartAgeMonths: number;
  semanticFamily: string;
  endings: Record<string, { endingId: string; summaryTh: string }>;
  stages: ChildhoodStoryChainStageSpec1051[];
}

function buildChain(
  chainId: string,
  titleTh: string,
  world: WorldType | 'common',
  era: 'PRE_FIRST_GATE' | 'POST_FIRST_GATE' | 'ANY',
  primaryActorRole: NPCRole | undefined,
  minStartAgeMonths: number,
  maxStartAgeMonths: number,
  endings: Record<string, { endingId: string; summaryTh: string }>,
  stageTuples: Array<[number, number, number, string, string, string, string, Record<string, number>, string, string, string, Record<string, number>, string]>
): ChildhoodStoryChainDefinition1051 {
  return {
    chainId,
    titleTh,
    world,
    era,
    primaryActorRole,
    minStartAgeMonths,
    maxStartAgeMonths,
    semanticFamily: `chain_${chainId}`,
    endings,
    stages: stageTuples.map((t) => ({
      stage: t[0],
      eventId: `c1051_ch_${chainId}_s${t[0]}`,
      minAgeMonths: t[1],
      maxAgeMonths: t[2],
      title: t[3],
      desc: t[4],
      c1Text: t[5],
      c1BranchKey: t[6],
      c1Stats: t[7],
      c1Narr: t[8],
      c2Text: t[9],
      c2BranchKey: t[10],
      c2Stats: t[11],
      c2Narr: t[12]
    }))
  };
}

export const PHASE1051_CHILDHOOD_STORY_CHAINS: ChildhoodStoryChainDefinition1051[] = [
  // 4 COMMON CHAINS
  buildChain('com_friendship', 'มิตรภาพตั้งแต่วัยเด็ก', 'common', 'ANY', 'friend', 48, 96, {
    loyal: { endingId: 'lifelong_confidant', summaryTh: 'มิตรภาพวัยเด็กเติบโตเป็นสหายคู่ใจที่เคียงข้างกันสู่วัยผู้ใหญ่' },
    independent: { endingId: 'respectful_paths', summaryTh: 'ต่างคนต่างเติบโตบนเส้นทางของตนแต่ยังคงความเคารพและคำสัญญาไว้' }
  }, [
    [1, 48, 108, 'คำทักทายแรกของเพื่อนวัยเด็ก', '{npcName} นั่งเล่นอยู่ใกล้ลานชุมชนใน {cityName} และหันมาชวน {playerName} แบ่งปันของเล่นด้วยกัน', 'ตอบรับอย่างเป็นมิตรและชวนกันตั้งชื่อกลุ่มเล่นของสองคน', 'loyal', { cha: 2, mood: 6 }, 'จุดเริ่มต้นของมิตรภาพอันอบอุ่นก่อตัวขึ้นอย่างเป็นธรรมชาติ', 'ค่อยๆ ทำความรู้จักผ่านการช่วยกันต่อชิ้นส่วนไม้', 'independent', { int: 1, cha: 2, mood: 5 }, 'ความไว้วางใจค่อยๆ เติบโตอย่างมั่นคง'],
    [2, 72, 126, 'ภารกิจเล็กๆ ของสองสหาย', '{playerName} และ {npcName} ต้องช่วยกันทำโครงงานและผ่านบททดสอบแรกในโรงเรียนร่วมกัน', 'แบ่งงานกันตามจุดแข็งและคอยสนับสนุนกันไม่ทิ้งใคร', 'loyal', { cha: 3, int: 2, mood: 5 }, 'ความเข้าขาของทั้งคู่ทำให้ปัญหาผ่านพ้นไปได้ด้วยดี', 'ต่างคนต่างฝึกส่วนของตนให้ดีที่สุดแล้วนำมารวมกัน', 'independent', { int: 3, sense: 1, mood: 5 }, 'ทั้งสองเรียนรู้ที่จะพึ่งพาตนเองและเคารพความสามารถของอีกฝ่าย'],
    [3, 96, 143, 'ความเข้าใจผิดและบทพิสูจน์ใจ', 'เมื่อโตขึ้น ความสนใจของ {npcName} เริ่มเปลี่ยนไปจนเกิดการโต้เถียงเล็กๆ กับ {playerName}', 'เปิดใจคุยกันตรงๆ และรับฟังเหตุผลของเพื่อน', 'loyal', { cha: 3, sense: 2, mood: 5 }, 'ความจริงใจช่วยคลี่คลายปมในใจและทำให้มิตรภาพลึกซึ้งกว่าเดิม', 'ให้พื้นที่กันสักพักก่อนกลับมาทบทวนด้วยความสงบ', 'independent', { int: 2, stress: -4, mood: 4 }, 'ทั้งคู่เติบโตขึ้นและรู้จักเคารพขอบเขตของกันและกัน'],
    [4, 120, 180, 'คำสัญญาบนทางแยกก่อนวัยรุ่น', 'ก่อนเข้าสู่ช่วงวัยรุ่น {npcName} ชวน {playerName} มานั่งคุยเรื่องเส้นทางที่แต่ละคนอยากเดินต่อไป', 'ให้คำมั่นว่าจะคอยเป็นกำลังใจและพบกันเสมอไม่ว่าจะเลือกทางใด', 'loyal', { cha: 3, mood: 7 }, 'คำสัญญาในวัยเยาว์กลายเป็นหลักยึดใจที่แสนอบอุ่น', 'แลกเปลี่ยนของที่ระลึกและอวยพรให้ต่างฝ่ายก้าวไกลในทางของตน', 'independent', { sense: 2, cha: 2, mood: 6 }, 'ความผูกพันเปลี่ยนเป็นแรงผลักดันให้ต่างฝ่ายเติบโต'],
    [5, 144, 240, 'พบกันอีกครั้งในวันที่เติบโต (หลังอายุ 12 ปี)', 'เมื่อพ้นวัยเด็กเข้าสู่วัยรุ่น {playerName} และ {npcName} กลับมาพบกันอีกครั้งพร้อมประสบการณ์ใหม่ที่สั่งสมมา', 'จับมือสานต่อความฝันร่วมกันในบทใหม่ของชีวิต', 'loyal', { cha: 4, fame: 2, mood: 8 }, 'มิตรภาพตั้งแต่วัยเด็กพิสูจน์แล้วว่ายั่งยืนข้ามกาลเวลา', 'แลกเปลี่ยนบทเรียนชีวิตและยังคงเป็นสหายที่เคารพกันเสมอ', 'independent', { int: 3, cha: 3, mood: 7 }, 'แม้เส้นทางจะต่างกัน แต่รากฐานวัยเด็กยังคงงดงามเสมอ']
  ]),
  buildChain('com_hobby', 'การค้นพบงานอดิเรก', 'common', 'ANY', undefined, 48, 108, {
    mastery: { endingId: 'dedicated_craft', summaryTh: 'งานอดิเรกวัยเด็กพัฒนาเป็นทักษะประจำตัวที่สร้างความภาคภูมิใจ' },
    joyful: { endingId: 'lifelong_joy', summaryTh: 'งานอดิเรกกลายเป็นพื้นที่พักใจและแหล่งความคิดสร้างสรรค์ตลอดชีวิต' }
  }, [
    [1, 48, 108, 'ประกายแรกของงานอดิเรกที่รัก', '{playerName} บังเอิญลองวาดภาพ เล่นดนตรี หรือประดิษฐ์ของชิ้นเล็กแล้วรู้สึกเวลาผ่านไปอย่างรวดเร็ว', 'ตั้งใจเก็บอุปกรณ์ชุดแรกไว้ฝึกซ้อมทุกสัปดาห์', 'mastery', { int: 2, sense: 2, mood: 5 }, 'ความหลงใหลเล็กๆ เริ่มกลายเป็นกิจวัตรที่มีความหมาย', 'ทำอย่างอิสระทุกครั้งที่อยากผ่อนคลาย', 'joyful', { mood: 6, stress: -5 }, 'คุณพบพื้นที่แห่งความสุขที่เป็นของตัวเอง'],
    [2, 74, 126, 'กำแพงแรกของการฝึกฝน', 'เมื่องานเริ่มซับซ้อนขึ้น ผลงานของ {playerName} ยังไม่เป็นอย่างที่จินตนาการไว้', 'ฝึกพื้นฐานซ้ำอย่างอดทนและศึกษาตัวอย่างจากผู้รู้', 'mastery', { int: 3, vit: 1, mood: 4 }, 'ความพยายามช่วยให้ฝีมือข้ามผ่านจุดติดขัดไปได้', 'ปรับสไตล์ให้เป็นเอกลักษณ์ของตัวเองโดยไม่กดดันเกินไป', 'joyful', { cha: 2, sense: 2, mood: 6 }, 'สไตล์เฉพาะตัวเริ่มปรากฏชัดในผลงาน'],
    [3, 98, 143, 'ผลงานชิ้นแรกที่กล้าแบ่งปัน', 'โรงเรียนและชุมชนเปิดเวทีแสดงผลงานเยาวชน {playerName} มีโอกาสนำผลงานจากงานอดิเรกไปร่วมจัดแสดง', 'ส่งผลงานที่ขัดเกลาอย่างดีที่สุดเข้าประกวด', 'mastery', { fame: 3, sense: 2, int: 2, mood: 6 }, 'คำวิจารณ์เชิงสร้างสรรค์และเสียงปรบมือช่วยยกระดับฝีมือคุณ', 'จัดแสดงเพื่อแลกเปลี่ยนความสุขกับเพื่อนที่ชอบสิ่งเดียวกัน', 'joyful', { cha: 3, mood: 7 }, 'คุณได้พบกลุ่มเพื่อนที่เข้าใจความหลงใหลเดียวกัน'],
    [4, 124, 180, 'ยกระดับงานอดิเรกสู่อีกขั้น', 'เมื่อเติบโตขึ้น {playerName} เริ่มผสมผสานความรู้ใหม่เข้ากับงานอดิเรกที่รักตั้งแต่วัยเด็ก', 'วางแผนสร้างโครงการชิ้นใหญ่ที่มีความประณีตสูง', 'mastery', { int: 3, sense: 3, mood: 5 }, 'ทักษะของคุณก้าวข้ามระดับมือสมัครเล่นทั่วไปแล้ว', 'ใช้ผลงานสร้างความสุขและช่วยเหลือกิจกรรมชุมชน', 'joyful', { cha: 3, fame: 2, mood: 7 }, 'ผลงานของคุณสร้างรอยยิ้มให้ผู้คนรอบข้าง'],
    [5, 144, 240, 'ดอกผลแห่งความหลงใหล (หลังอายุ 12 ปี)', 'งานอดิเรกที่เริ่มตั้งแต่วัยเด็กได้หล่อหลอมเป็นความถนัดสำคัญในวัยรุ่นของ {playerName}', 'ต่อยอดเป็นความเชี่ยวชาญเฉพาะตัวที่สร้างชื่อเสียงได้จริง', 'mastery', { int: 4, sense: 3, fame: 4, mood: 7 }, 'ความสม่ำเสมอตั้งแต่วัยเด็กออกดอกผลอย่างงดงาม', 'รักษาไว้เป็นศิลปะหล่อเลี้ยงจิตใจท่ามกลางโลกอันวุ่นวาย', 'joyful', { cha: 3, stress: -10, mood: 8 }, 'ไม่ว่าชีวิตจะหนักหนาเพียงใด คุณมีพื้นที่สงบในใจเสมอ']
  ]),
  buildChain('com_mentor', 'อาจารย์ที่สร้างแรงบันดาลใจ', 'common', 'ANY', 'mentor', 72, 114, {
    disciple: { endingId: 'torchbearer', summaryTh: 'สืบสานแนวคิดและมาตรฐานการเรียนรู้ของอาจารย์สู่เส้นทางตนเอง' },
    innovator: { endingId: 'new_horizon', summaryTh: 'ต่อยอดคำสอนของอาจารย์ด้วยมุมมองใหม่ของคนรุ่นหลัง' }
  }, [
    [1, 72, 114, 'บทเรียนแรกที่เปลี่ยนมุมมอง', 'อาจารย์ {npcName} สังเกตเห็นแววความตั้งใจของ {playerName} และมอบโจทย์ชวนคิดที่ต่างจากตำราทั่วไป', 'ตั้งใจทำตามแนวทางที่อาจารย์ชี้แนะอย่างเคร่งครัด', 'disciple', { int: 3, sense: 1, mood: 5 }, 'พื้นฐานวิธีคิดของคุณเป็นระเบียบและแม่นยำขึ้นมาก', 'ลองเสนอวิธีแก้ปัญหาในมุมมองใหม่ของตนเอง', 'innovator', { int: 2, cha: 2, sense: 2, mood: 5 }, 'อาจารย์ยิ้มอย่างพอใจในความคิดสร้างสรรค์ของคุณ'],
    [2, 86, 130, 'บททดสอบความอดทนจากอาจารย์', 'อาจารย์ {npcName} มอบหมายงานค้นคว้าที่ต้องใช้เวลาหลายสัปดาห์เพื่อวัดความสม่ำเสมอของ {playerName}', 'ทำบันทึกความคืบหน้าทุกวันไม่ขาดตกบกพร่อง', 'disciple', { int: 3, vit: 2, mood: 4 }, 'วินัยในการเรียนรู้ทำให้คุณได้รับความไว้วางใจเต็มที่', 'รวบรวมข้อมูลจากหลายแหล่งมาเปรียบเทียบอย่างสร้างสรรค์', 'innovator', { int: 3, sense: 3, mood: 5 }, 'ผลงานค้นคว้าของคุณมีมุมมองแปลกใหม่น่าทึ่ง'],
    [3, 108, 143, 'คำแนะนำในวันที่เริ่มสงสัยในตนเอง', 'เมื่อ {playerName} รู้สึกไม่มั่นใจกับก้าวต่อไป อาจารย์ {npcName} ชวนนั่งสนทนาหลังเลิกเรียน', 'รับฟังประสบการณ์ชีวิตและคำสอนเรื่องความเพียรของอาจารย์', 'disciple', { int: 2, stress: -6, mood: 6 }, 'กำลังใจจากผู้ใหญ่ที่เข้าใจช่วยคืนความเชื่อมั่นให้คุณ', 'แลกเปลี่ยนความคิดเห็นเรื่องโลกที่กำลังเปลี่ยนไป', 'innovator', { cha: 3, int: 2, mood: 6 }, 'บทสนทนาที่เท่าเทียมทำให้คุณเติบโตทางความคิดอย่างรวดเร็ว'],
    [4, 126, 180, 'สมุดบันทึกที่ระลึกก่อนก้าวพ้นชั้นเรียน', 'ก่อนจะเลื่อนระดับการศึกษา อาจารย์ {npcName} มอบสมุดบันทึกและคำอวยพรให้ {playerName}', 'สัญญาว่าจะยึดมั่นในจริยธรรมและความใฝ่รู้ที่อาจารย์สอน', 'disciple', { int: 3, cha: 2, mood: 7 }, 'คำสอนของอาจารย์ฝังรากลึกเป็นเข็มทิศประจำใจ', 'สัญญาว่าจะสร้างแนวทางใหม่เพื่อต่อยอดความรู้ให้กว้างไกลขึ้น', 'innovator', { int: 4, sense: 2, mood: 7 }, 'อาจารย์ภาคภูมิใจที่เห็นศิษย์พร้อมบินไกลกว่าตน'],
    [5, 144, 240, 'ศิษย์ผู้เติบโตกลับมาเยี่ยมอาจารย์ (หลังอายุ 12 ปี)', 'เมื่อก้าวเข้าสู่วัยรุ่น {playerName} มีโอกาสกลับมาพบอาจารย์ {npcName} เพื่อเล่าถึงความก้าวหน้าของชีวิต', 'นำความสำเร็จและคำขอบคุณมามอบให้ผู้เปิดประตูความรู้', 'disciple', { cha: 4, fame: 3, mood: 8 }, 'สายสัมพันธ์ศิษย์อาจารย์งดงามและยืนยาว', 'ร่วมถกประเด็นความรู้ระดับสูงในฐานะผู้ร่วมสนทนา', 'innovator', { int: 4, sense: 3, mood: 8 }, 'อาจารย์ยิ้มรับความเติบโตของศิษย์คนโปรดอย่างเต็มภาคภูมิ']
  ]),
  buildChain('com_family', 'ความเปลี่ยนแปลงของครอบครัว', 'common', 'ANY', 'parent', 60, 114, {
    unity: { endingId: 'stronger_together', summaryTh: 'ครอบครัวก้าวผ่านความเปลี่ยนแปลงและยิ่งผูกพันแน่นแฟ้นกว่าเดิม' },
    resilience: { endingId: 'early_maturity', summaryTh: 'ความเปลี่ยนแปลงหล่อหลอมให้คุณเติบโตเป็นผู้ใหญ่ที่พึ่งพาตนเองได้' }
  }, [
    [1, 60, 114, 'ข่าวการเปลี่ยนแปลงภายในครัวเรือน', 'ครอบครัวของ {playerName} กำลังเผชิญการปรับเปลี่ยนงานและตารางชีวิต ทำให้ทุกคนต้องช่วยกันปรับตัว', 'เสนอตัวช่วยงานบ้านเล็กๆ เพื่อให้ผู้ปกครองเหนื่อยน้อยลง', 'unity', { cha: 2, vit: 1, mood: 4 }, 'น้ำใจของลูกทำให้ความกังวลในบ้านคลายลงมาก', 'ฝึกดูแลตารางเรียนและของใช้ส่วนตัวให้เรียบร้อยด้วยตนเอง', 'resilience', { int: 2, sense: 2, mood: 4 }, 'ความรับผิดชอบส่วนตัวของคุณพัฒนาเร็วกว่าวัย'],
    [2, 84, 132, 'ช่วงเวลาที่ต้องประหยัดและวางแผนร่วมกัน', 'ครอบครัวช่วยกันวางแผนค่าใช้จ่ายอย่างรอบคอบในช่วงเปลี่ยนผ่าน', 'ร่วมเสนอวิธีประหยัดและให้กำลังใจคนในบ้าน', 'unity', { cha: 3, int: 1, mood: 5 }, 'ความสามัคคีทำให้เรื่องยากกลายเป็นความอบอุ่น', 'เรียนรู้หลักการจัดลำดับความสำคัญของทรัพยากร', 'resilience', { int: 3, money: 25, mood: 4 }, 'คุณเข้าใจคุณค่าของความมั่นคงตั้งแต่วัยเด็ก'],
    [3, 104, 143, 'ก้าวใหม่ที่มั่นคงขึ้นของบ้าน', 'ความพยายามของทุกคนในครอบครัวเริ่มส่งผลให้สถานการณ์ในบ้านลงตัวและสดใสขึ้น', 'จัดมื้ออาหารอบอุ่นเล็กๆ ฉลองร่วมกับครอบครัว', 'unity', { cha: 3, stress: -6, mood: 7 }, 'เสียงหัวเราะกลับมาเต็มบ้านอีกครั้ง', 'จดจำบทเรียนครั้งนี้ไว้เป็นแรงผลักดันในการพัฒนาตนเอง', 'resilience', { int: 3, vit: 2, mood: 5 }, 'คุณมีความแข็งแกร่งทางใจที่พร้อมรับทุกคลื่นลม'],
    [4, 126, 180, 'บทสนทนาอย่างผู้ใหญ่ในครอบครัว', 'ผู้ปกครองเริ่มขอความคิดเห็นจาก {playerName} ในการตัดสินใจเรื่องสำคัญของบ้าน', 'ร่วมวางแผนอนาคตของครอบครัวด้วยความห่วงใยทุกคน', 'unity', { cha: 3, int: 2, mood: 6 }, 'คุณกลายเป็นเสาหลักทางใจอีกต้นของบ้าน', 'วางเป้าหมายการพึ่งพาตนเองเพื่อแบ่งเบาภาระในระยะยาว', 'resilience', { int: 3, vit: 2, money: 35, mood: 5 }, 'เส้นทางสู่ความเป็นอิสระชัดเจนขึ้นมาก'],
    [5, 144, 240, 'รากฐานบ้านที่หล่อหลอมตัวตน (หลังอายุ 12 ปี)', 'เมื่อพ้นวัยเด็ก {playerName} มองย้อนกลับไปยังช่วงเวลาที่ครอบครัวฝ่าฟันมาด้วยกัน', 'ตอบแทนความรักและดูแลสายใยครอบครัวให้มั่นคงต่อไป', 'unity', { cha: 4, mood: 8, stress: -8 }, 'ครอบครัวคือพลังสนับสนุนที่แข็งแกร่งที่สุดในชีวิตคุณ', 'นำความเข้มแข็งที่ได้รับมาสร้างอนาคตอันรุ่งโรจน์', 'resilience', { int: 3, vit: 3, fame: 2, mood: 7 }, 'ประสบการณ์วัยเด็กทำให้คุณยืนหยัดได้ในทุกสถานการณ์']
  ]),

  // 4 ISEKAI CHAINS (Lore-compliant pre-age-12; Stages 4-5 bridge past Age 12)
  buildChain('isk_magic_lore', 'เด็กผู้หลงใหลตำนานเวทมนตร์', 'isekai', 'ANY', 'mentor', 60, 114, {
    scholar: { endingId: 'arcane_theorist', summaryTh: 'ความหลงใหลในตำนานเวทเติบโตเป็นรากฐานนักวิชาการเวทที่เฉียบคม' },
    seeker: { endingId: 'mystic_wanderer', summaryTh: 'ความใฝ่รู้ผลักดันให้คุณออกค้นหาความลับของศาสตร์โบราณทั่วทวีป' }
  }, [
    [1, 60, 114, 'หนังสือภาพตำนานจอมเวทโบราณ', '{playerName} พบสมุดภาพเก่าแก่ที่เล่าถึงเจ็ดศาสตร์แห่งมานาในห้องหนังสือของ {cityName}', 'ตั้งใจอ่านหลักการพื้นฐานและจำสัญลักษณ์ธาตุ (ภาคทฤษฎี)', 'scholar', { int: 3, sense: 1, mood: 5 }, 'พื้นฐานความรู้ทฤษฎีเวทมนตร์เริ่มสะสมอย่างเป็นระบบ', 'จดชื่อโบราณสถานและตำนานลึกลับไว้ในสมุดส่วนตัว', 'seeker', { sense: 3, int: 1, mood: 6 }, 'จินตนาการถึงการค้นพบความลับของโลกจุดประกายขึ้น'],
    [2, 82, 130, 'บทสนทนากับผู้รู้ประจำหอสมุด', 'ผู้ดูแลหอสมุดสังเกตเห็นความสนใจของ {playerName} จึงแนะนำหนังสือทฤษฎีมานาระดับเยาวชนให้', 'ฝึกสรุปความเชื่อมโยงของธาตุและวงจรพลังงานบนกระดาษ', 'scholar', { int: 3, sense: 2, mood: 5 }, 'ความเข้าใจเชิงทฤษฎีของคุณล้ำหน้าเด็กวัยเดียวกัน', 'ซักถามเรื่องราวของนักเดินทางผู้ค้นพบศาสตร์ที่สาบสูญ', 'seeker', { sense: 2, cha: 2, mood: 6 }, 'โลกแห่งเวทมนตร์ในจินตนาการยิ่งน่าค้นหาขึ้นทุกวัน'],
    [3, 108, 143, 'ทดสอบความเข้าใจก่อนถึงวัยพิธีรับพร', 'ก่อนอายุครบ 12 ปี อาจารย์ประจำชุมชนทดสอบความเข้าใจด้านทฤษฎีเวทมนตร์และประวัติศาสตร์อาณาจักรของ {playerName}', 'ตอบคำถามอย่างแม่นยำด้วยความรู้ที่สั่งสมมาหลายปี', 'scholar', { int: 4, fame: 2, mood: 6 }, 'คุณได้รับการยอมรับว่ามีรากฐานทฤษฎีที่ยอดเยี่ยม', 'นำเสนอสมมติฐานแปลกใหม่ที่ทำให้ผู้ฟังต้องขบคิด', 'seeker', { int: 2, sense: 4, mood: 6 }, 'ความคิดสร้างสรรค์ของคุณสร้างความประทับใจให้ผู้ใหญ่'],
    [4, 126, 175, 'เตรียมก้าวจากตำราสู่โลกจริง', 'เมื่อเข้าใกล้หรือผ่านวัยพิธีรับพร ความรู้ที่ {playerName} สั่งสมมาตั้งแต่วัยเด็กเริ่มแสดงคุณค่าอย่างชัดเจน', 'จัดระบบบันทึกทฤษฎีทั้งหมดเพื่อใช้ต่อยอดการฝึกจริง', 'scholar', { int: 4, sense: 2, mood: 6 }, 'ทฤษฎีที่แน่นหนาช่วยให้คุณเข้าใจพลังและโลกเร็วกว่าคนทั่วไป', 'ตั้งเป้าหมายออกสำรวจห้องสมุดและศูนย์เรียนรู้ต่างเมือง', 'seeker', { sense: 3, agi: 2, mood: 6 }, 'หัวใจนักสำรวจพร้อมเปิดบทใหม่แล้ว'],
    [5, 144, 240, 'ความฝันวัยเด็กที่กลายเป็นความจริง (หลังอายุ 12 ปี)', 'หลังผ่านวัย 12 ปี {playerName} หยิบสมุดบันทึกตำนานเวทวัยเด็กกลับมาเปิดอ่านอีกครั้ง', 'ต่อยอดเป็นองค์ความรู้ระดับสูงของตนเองอย่างภาคภูมิ', 'scholar', { int: 5, fame: 3, mood: 8 }, 'จากเด็กผู้หลงใหลตำนานสู่ผู้เชี่ยวชาญที่มีรากฐานมั่นคง', 'ออกตามรอยปริศนาที่เคยจดไว้ในวัยเยาว์ด้วยสองขาของตนเอง', 'seeker', { sense: 4, agi: 3, fame: 3, mood: 8 }, 'ตำนานในวัยเด็กกลายเป็นจุดเริ่มต้นของการผจญภัยแท้จริง']
  ]),
  buildChain('isk_artisan', 'การเรียนรู้จากช่างฝีมือ', 'isekai', 'ANY', 'mentor', 66, 118, {
    craftsman: { endingId: 'master_hand', summaryTh: 'ฝีมือและความละเอียดอ่อนจากการฝึกกับช่างกลายเป็นจุดแข็งสำคัญ' },
    patron: { endingId: 'guild_bridge', summaryTh: 'ความเข้าใจงานช่างทำให้คุณเป็นสะพานเชื่อมระหว่างช่างฝีมือกับผู้คน' }
  }, [
    [1, 66, 118, 'เสียงค้อนและกลิ่นไม้ในโรงช่าง', '{playerName} แวะไปดูช่างฝีมือ {npcName} ซ่อมแซมเครื่องมือและแกะสลักงานไม้ใน {cityName}', 'ขออนุญาตช่วยเก็บกวาดและเรียนรู้ชื่อเครื่องมือทีละชิ้น', 'craftsman', { sense: 2, vit: 2, mood: 5 }, 'ช่างฝีมือเอ็นดูความขยันและยอมให้คุณแวะมาดูงานเสมอ', 'สอบถามเรื่องวัสดุและเส้นทางการจัดหาวัตถุดิบจากต่างเมือง', 'patron', { int: 2, cha: 2, mood: 5 }, 'คุณเริ่มเข้าใจคุณค่าและเศรษฐกิจเบื้องหลังงานฝีมือ'],
    [2, 86, 134, 'ชิ้นงานฝึกหัดชิ้นแรก', 'ช่างฝีมือ {npcName} มอบเศษไม้และหนังให้ {playerName} ลองฝึกขึ้นรูปของใช้ขนาดเล็กอย่างปลอดภัย', 'ตั้งใจขัดแต่งทุกรอยต่อจนได้ชิ้นงานที่แข็งแรง', 'craftsman', { sense: 3, str: 2, mood: 5 }, 'ความประณีตของมือคุณพัฒนาขึ้นอย่างชัดเจน', 'ออกแบบลวดลายที่ใช้งานได้จริงและถูกใจคนในชุมชน', 'patron', { cha: 3, int: 2, mood: 6 }, 'ชิ้นงานของคุณมีเอกลักษณ์จนเพื่อนบ้านเอ่ยชม'],
    [3, 108, 143, 'ช่วยแก้ปัญหาอุปกรณ์ชำรุดในชุมชน', 'ช่วงเตรียมงานเทศกาล อุปกรณ์ตกแต่งของชุมชนชำรุดกะทันหัน ช่าง {npcName} จึงชวน {playerName} มาช่วยซ่อม', 'ลงมือวัดขนาดและซ่อมโครงสร้างอย่างแม่นยำ', 'craftsman', { int: 2, sense: 3, fame: 2, mood: 6 }, 'ทุกอย่างกลับมาใช้งานได้ทันเวลาอย่างน่าทึ่ง', 'ช่วยประสานงานหาวัสดุสำรองจากร้านค้าใกล้เคียง', 'patron', { cha: 3, int: 2, fame: 2, mood: 6 }, 'ไหวพริบในการประสานงานช่วยให้งานสำเร็จราบรื่น'],
    [4, 126, 180, 'เครื่องมือคู่ใจชิ้นแรก', 'ช่าง {npcName} มอบชุดเครื่องมือขนาดพอดีมือให้ {playerName} เป็นรางวัลแห่งความตั้งใจตลอดหลายปี', 'เก็บรักษาและฝึกฝนฝีมือช่างให้ก้าวหน้ายิ่งขึ้น', 'craftsman', { sense: 3, agi: 2, str: 2, mood: 7 }, 'สายสัมพันธ์และทักษะงานฝีมือติดตัวคุณไปอีกนาน', 'ใช้ความรู้ด้านงานช่างช่วยแนะนำเพื่อนและครอบครัวเลือกของดี', 'patron', { int: 3, cha: 3, mood: 6 }, 'สายตาในการประเมินคุณภาพงานฝีมือเฉียบขาดขึ้นมาก'],
    [5, 144, 240, 'เกียรติยศของศิษย์โรงช่าง (หลังอายุ 12 ปี)', 'เมื่อเข้าสู่วัยรุ่น {playerName} กลับมาช่วยงานสำคัญที่โรงช่างของ {npcName} อีกครั้ง', 'ร่วมสร้างผลงานระดับมาสเตอร์พีซเคียงข้างอาจารย์ช่าง', 'craftsman', { sense: 4, str: 3, fame: 4, mood: 8 }, 'ชื่อเสียงด้านความประณีตของคุณเป็นที่กล่าวขวัญในเมือง', 'ช่วยเปิดตลาดและขยายเครือข่ายให้โรงช่างเติบโตมั่นคง', 'patron', { cha: 4, int: 3, money: 80, mood: 8 }, 'โรงช่างรุ่งเรืองและยังคงเป็นพันธมิตรสำคัญของคุณเสมอ']
  ]),
  buildChain('isk_cross_culture', 'เพื่อนจากต่างวัฒนธรรม', 'isekai', 'ANY', 'friend', 64, 120, {
    envoy: { endingId: 'cultural_bridge', summaryTh: 'มิตรภาพต่างวัฒนธรรมหล่อหลอมคุณให้เป็นผู้เชื่อมประสานระหว่างเผ่าพันธุ์' },
    companion: { endingId: 'boundless_bond', summaryTh: 'มิตรภาพที่ก้าวข้ามอคติกลายเป็นสายสัมพันธ์ที่มั่นคงเหนือกาลเวลา' }
  }, [
    [1, 64, 120, 'เพื่อนใหม่จากกองคาราวานต่างถิ่น', '{npcName} เด็กวัยไล่เลี่ยกันที่มีขนบธรรมเนียมต่างจากชาวเมือง {cityName} เพิ่งย้ายมาอาศัยใกล้บ้าน', 'เข้าไปทักทายและชวนเล่นอย่างเปิดใจ', 'companion', { cha: 3, mood: 6 }, 'รอยยิ้มที่จริงใจทลายกำแพงความแปลกหน้าได้ทันที', 'ชวนแลกเปลี่ยนคำศัพท์และนิทานประจำบ้านเกิดของกันและกัน', 'envoy', { int: 2, cha: 2, mood: 6 }, 'คุณได้เรียนรู้มุมมองใหม่ของโลกตั้งแต่วัยเด็ก'],
    [2, 84, 134, 'มื้ออาหารและเทศกาลต่างประเพณี', 'ครอบครัวของ {npcName} เชิญ {playerName} ไปร่วมงานฉลองประเพณีพื้นเมืองพร้อมอาหารและเสียงเพลงแปลกใหม่', 'ร่วมเต้นรำและสนุกไปกับบรรยากาศอย่างเต็มที่', 'companion', { cha: 3, agi: 1, mood: 7 }, 'ความสนุกสนานทำให้ทั้งสองครอบครัวสนิทสนมกันมาก', 'จดจำมารยาทและความหมายเบื้องหลังพิธีกรรมอย่างเคารพ', 'envoy', { int: 3, sense: 2, mood: 6 }, 'ผู้ใหญ่ต่างถิ่นชื่นชมความสุภาพและใฝ่รู้ของคุณ'],
    [3, 108, 143, 'ยืนหยัดเคียงข้างเมื่อเกิดอคติ', 'เด็กบางกลุ่มในตลาดล้อเลียนสำเนียงและธรรมเนียมของ {npcName} จนบรรยากาศตึงเครียด', 'ก้าวออกมายืนข้างเพื่อนอย่างมั่นคงโดยไม่ใช้ความรุนแรง', 'companion', { cha: 3, vit: 2, fame: 2, mood: 5 }, 'ความกล้าหาญของคุณทำให้มิตรภาพแน่นแฟ้นดุจหินผา', 'อธิบายความหมายของวัฒนธรรมเพื่อนจนทุกคนเข้าใจและขอโทษ', 'envoy', { cha: 4, int: 2, fame: 2, mood: 6 }, 'ความเข้าใจช่วยสลายอคติและสร้างความสงบสุขในกลุ่มเด็ก'],
    [4, 126, 180, 'ของขวัญสัญลักษณ์แห่งมิตรภาพ', '{npcName} มอบเครื่องรางพื้นเมืองธรรมดาที่เป็นสัญลักษณ์แห่งความปรารถนาดีให้ {playerName}', 'เก็บรักษาไว้ใกล้ตัวเป็นเครื่องเตือนใจถึงเพื่อนรัก', 'companion', { cha: 3, mood: 7, stress: -5 }, 'มิตรภาพต่างวัฒนธรรมกลายเป็นความภาคภูมิใจของคุณ', 'ตั้งใจเรียนรู้ภาษาและประวัติศาสตร์ของอีกดินแดนให้ลึกซึ้งขึ้น', 'envoy', { int: 4, cha: 2, mood: 6 }, 'คุณมีคุณสมบัติของนักเจรจาและทูตสันถวไมตรีตั้งแต่เยาว์วัย'],
    [5, 144, 240, 'สะพานเชื่อมสองวัฒนธรรม (หลังอายุ 12 ปี)', 'เมื่อเติบโตขึ้น {playerName} และ {npcName} มีโอกาสร่วมมือกันในงานแลกเปลี่ยนระหว่างชุมชน', 'ร่วมเดินหน้าผจญภัยและคอยระวังหลังให้กันเช่นเดิม', 'companion', { cha: 4, sense: 3, mood: 8 }, 'มิตรภาพที่ไม่แบ่งแยกเผ่าพันธุ์กลายเป็นตำนานเล็กๆ ของเมือง', 'ทำหน้าที่ตัวกลางสร้างความเข้าใจระหว่างกลุ่มคนต่างถิ่น', 'envoy', { cha: 5, int: 3, fame: 4, mood: 8 }, 'ชื่อเสียงด้านความยุติธรรมและเมตตาของคุณขจรขจาย']
  ]),
  buildChain('isk_pre_blessing', 'เส้นทางก่อนพิธีรับพร', 'isekai', 'ANY', 'parent', 96, 132, {
    devout: { endingId: 'serene_heart', summaryTh: 'คุณก้าวเข้าสู่พิธีรับพรด้วยความสงบและหัวใจที่พร้อมรับทุกชะตา' },
    selfmade: { endingId: 'unyielding_will', summaryTh: 'คุณเชื่อมั่นในความพยายามของตนเองเหนือกว่าคำทำนายใดๆ' }
  }, [
    [1, 96, 132, 'เสียงเล่าลือเรื่องพิธีรับพรในวัย 12 ปี', 'เมื่อเริ่มเข้าสู่วัยประถมปลาย เพื่อนๆ ใน {cityName} ต่างเริ่มพูดถึงพิธีรับพรที่วิหารกันอย่างตื่นเต้น', 'ตั้งใจศึกษาประวัติและคุณค่าทางจิตใจของพิธีอย่างสงบ', 'devout', { int: 2, sense: 2, mood: 5 }, 'ความตื่นตระหนกเปลี่ยนเป็นความเข้าใจและความเคารพ', 'เชื่อว่าไม่ว่าจะได้พรหรือไม่ ความพยายามของตนสำคัญที่สุด', 'selfmade', { vit: 2, str: 2, mood: 5 }, 'ความมุ่งมั่นพึ่งพาตนเองเติบโตขึ้นในใจ'],
    [2, 112, 138, 'การฝึกจิตและร่างกายก่อนปีสำคัญ', 'ผู้ปกครองแนะนำให้ {playerName} ดูแลทั้งสุขภาพและความสงบของจิตใจในปีก่อนถึงวัย 12 ปี', 'ฝึกสมาธิและการหายใจอย่างสม่ำเสมอทุกเช้า', 'devout', { sense: 3, stress: -5, mood: 5 }, 'จิตใจนิ่งสงบและรับรู้สิ่งรอบตัวได้ชัดเจนขึ้น', 'ฝึกออกกำลังกายและอ่านตำราเสริมจุดแข็งทุกด้าน', 'selfmade', { str: 2, int: 2, vit: 2, mood: 5 }, 'รากฐานรอบด้านของคุณแข็งแรงขึ้นอย่างเห็นได้ชัด'],
    [3, 126, 142, 'คำอวยพรจากครอบครัวก่อนเข้าสู่วิหาร', 'ใกล้ถึงเดือนเกิดอายุ 12 ปี ครอบครัวจัดเตรียมชุดสุภาพและมอบคำอวยพรอันอบอุ่นให้ {playerName}', 'รับคำอวยพรด้วยความซาบซึ้งและสงบนิ่ง', 'devout', { cha: 2, sense: 2, mood: 7 }, 'คุณรู้ดีว่าครอบครัวจะรักคุณไม่ว่าผลพิธีจะเป็นเช่นไร', 'ให้คำมั่นกับครอบครัวว่าจะสร้างชีวิตที่ดีด้วยสองมือของตน', 'selfmade', { vit: 2, cha: 2, mood: 7 }, 'ความเชื่อมั่นอันอบอุ่นเต็มเปี่ยมในอก'],
    [4, 144, 180, 'ทบทวนเส้นทางหลังผ่านพิธีรับพร (หลังอายุ 12 ปี)', 'หลังผ่านวันครบรอบ 12 ปีและพิธีรับพรที่วิหาร {playerName} นั่งทบทวนผลลัพธ์และก้าวแรกของวัยรุ่น', 'น้อมรับเส้นทางที่เปิดออกและพัฒนาศักยภาพอย่างถ่อมตน', 'devout', { sense: 3, int: 3, mood: 6 }, 'ความสมดุลระหว่างศรัทธากับปัญญานำพาคุณไปข้างหน้า', 'นำผลลัพธ์มาวางแผนฝึกฝนจริงจังตามเป้าหมายชีวิต', 'selfmade', { str: 2, int: 3, vit: 2, mood: 6 }, 'คุณก้าวเดินอย่างมั่นคงในฐานะผู้กำหนดชะตาตนเอง'],
    [5, 168, 240, 'บทเรียนจากเด็กน้อยก่อนวันรับพร', 'เมื่อเติบโตสู่ช่วงกลางวัยรุ่น {playerName} หวนนึกถึงคำสัญญาที่เคยให้ไว้กับตนเองก่อนอายุ 12 ปี', 'ถ่ายทอดคำแนะนำที่อ่อนโยนให้น้องรุ่นหลังที่กำลังรอพิธี', 'devout', { cha: 4, fame: 3, mood: 8 }, 'คุณกลายเป็นรุ่นพี่ที่สร้างแรงบันดาลใจให้เด็กๆ ในเมือง', 'พิสูจน์ด้วยผลงานจริงว่าความเพียรสร้างปาฏิหาริย์ได้เสมอ', 'selfmade', { int: 3, vit: 3, fame: 4, mood: 8 }, 'เรื่องราวความมุ่งมั่นของคุณเป็นที่ยกย่องไปทั่ว']
  ]),

  // 4 HUNTER CHAINS (2 Pre-Gate / Both, 1 Pre-Gate, 1 Post-Gate — strictly lore-compliant!)
  buildChain('hnt_ordinary_dream', 'ความฝันของเด็กธรรมดา', 'hunter', 'PRE_FIRST_GATE', 'parent', 60, 114, {
    grounded: { endingId: 'steady_dreamer', summaryTh: 'ความฝันอันเรียบง่ายในโลกปกติหล่อหลอมรากฐานชีวิตที่มั่นคง' },
    ambitious: { endingId: 'sky_reacher', summaryTh: 'ความทะเยอทะยานตั้งแต่วัยเด็กผลักดันให้คุณกล้าเผชิญโลกที่เปลี่ยนแปลง' }
  }, [
    [1, 60, 114, 'สมุดวาดความฝันในโลกอันสงบสุข', 'ในค่ำคืนอันสงบของเมือง {cityName} {playerName} วาดภาพอาชีพในฝันลงในสมุดเล่มโปรด', 'วาดภาพชีวิตที่อบอุ่นและงานที่สร้างประโยชน์ให้ผู้คน', 'grounded', { cha: 2, int: 2, mood: 6 }, 'ความฝันที่เรียบง่ายแต่มั่นคงสร้างรอยยิ้มให้ครอบครัว', 'วาดภาพการสร้างผลงานยิ่งใหญ่ที่เป็นที่รู้จักไปทั่วเมือง', 'ambitious', { int: 2, sense: 2, mood: 6 }, 'ไฟแห่งความมุ่งมั่นจุดประกายขึ้นตั้งแต่ยังเล็ก'],
    [2, 84, 130, 'ก้าวแรกของการลงมือทำตามฝัน', '{playerName} เริ่มแบ่งเวลาหลังเลิกเรียนมาฝึกทักษะที่เกี่ยวกับความฝันของตนเองอย่างสม่ำเสมอ', 'ฝึกทีละขั้นอย่างไม่เร่งรีบและมีความสุขกับทุกก้าว', 'grounded', { vit: 2, int: 2, mood: 5 }, 'ความสุขระหว่างทางช่วยให้คุณไม่หมดไฟง่ายๆ', 'ตั้งเป้าหมายท้าทายตัวเองให้เก่งขึ้นทุกภาคเรียน', 'ambitious', { int: 3, agi: 1, mood: 5 }, 'พัฒนาการของคุณก้าวหน้าเร็วอย่างเห็นได้ชัด'],
    [3, 108, 143, 'ความท้าทายแรกในโรงเรียนประถมปลาย', 'เมื่อการเรียนและกิจกรรมเข้มข้นขึ้น {playerName} ต้องจัดสมดุลระหว่างหน้าที่กับความฝัน', 'จัดตารางชีวิตอย่างสมดุลโดยไม่ทิ้งครอบครัวและเพื่อน', 'grounded', { cha: 2, vit: 2, stress: -4, mood: 5 }, 'ชีวิตที่สมดุลทำให้คุณเติบโตอย่างแข็งแรงทั้งกายและใจ', 'ทุ่มเทเต็มกำลังเพื่อคว้าผลงานเด่นมาเป็นก้าวกระโดด', 'ambitious', { int: 3, fame: 2, mood: 5 }, 'ผลงานของคุณเริ่มโดดเด่นในโรงเรียน'],
    [4, 144, 180, 'เมื่อโลกเปลี่ยนไปในวัย 12 ปี (หลังอายุ 12 ปี)', 'หลังอายุ 12 ปีและโลกเข้าสู่ยุคใหม่ {playerName} หยิบสมุดความฝันวัยเด็กขึ้นมาทบทวนท่ามกลางยุคสมัยที่เปลี่ยนไป', 'ปรับความฝันให้เข้ากับโลกใหม่โดยยังคงหัวใจเดิมไว้', 'grounded', { sense: 3, cha: 3, mood: 6 }, 'รากฐานวัยเด็กช่วยให้คุณไม่หลงทางแม้โลกจะพลิกผัน', 'ขยายความฝันให้ยิ่งใหญ่ขึ้นเพื่อรับมือความท้าทายของยุคใหม่', 'ambitious', { int: 3, vit: 3, mood: 6 }, 'ความกล้าหาญของคุณเติบโตเคียงคู่ยุคสมัยใหม่'],
    [5, 168, 240, 'ความหมายของความฝันที่เติบโต', 'เมื่อก้าวสู่วัยรุ่นตอนปลาย {playerName} พิสูจน์ให้เห็นว่าความฝันของเด็กธรรมดามีพลังเพียงใด', 'สร้างชีวิตที่มีความหมายและเป็นที่พึ่งของคนรอบข้าง', 'grounded', { cha: 4, fame: 3, mood: 8 }, 'คุณรักษาความสง่างามและความอบอุ่นไว้ได้เสมอ', 'ก้าวสู่แถวหน้าในสายทางที่เลือกด้วยความมุ่งมั่นไม่ย่อท้อ', 'ambitious', { int: 4, fame: 4, mood: 8 }, 'เด็กธรรมดาในวันวานได้เติบโตเป็นผู้สร้างตำนานของตนเอง']
  ]),
  buildChain('hnt_science_spark', 'การค้นพบความสนใจทางวิทยาศาสตร์', 'hunter', 'ANY', 'mentor', 72, 120, {
    scientist: { endingId: 'methodical_mind', summaryTh: 'ความรักในวิทยาศาสตร์พัฒนาเป็นทักษะการวิเคราะห์ระดับสูง' },
    inventor: { endingId: 'practical_builder', summaryTh: 'ความช่างคิดเชิงประยุกต์หล่อหลอมคุณให้เป็นนักประดิษฐ์แก้ปัญหาจริง' }
  }, [
    [1, 72, 120, 'คำถามว่าทำไมสิ่งต่างๆ จึงทำงานเช่นนี้', '{playerName} แกะนาฬิกาเก่าที่เสียแล้วและสังเกตการทำงานของฟันเฟืองด้วยความทึ่ง', 'จดบันทึกหลักการและค้นหาคำตอบจากหนังสือวิทยาศาสตร์', 'scientist', { int: 3, sense: 1, mood: 5 }, 'กระบวนการคิดแบบวิทยาศาสตร์เริ่มก่อตัวขึ้น', 'ลองประกอบและดัดแปลงกลไกให้กลับมาขยับได้อีกครั้ง', 'inventor', { int: 2, sense: 3, mood: 5 }, 'มือและสมองที่ทำงานประสานกันสร้างความภูมิใจอย่างมาก'],
    [2, 92, 134, 'ห้องทดลองเล็กๆ ในโรงเรียน', 'อาจารย์วิทยาศาสตร์ {npcName} เห็นแววของ {playerName} จึงชวนเข้าช่วยเตรียมอุปกรณ์การทดลองง่ายๆ หลังเลิกเรียน', 'เรียนรู้การตั้งสมมติฐานและการจดบันทึกผลอย่างแม่นยำ', 'scientist', { int: 4, sense: 2, mood: 5 }, 'มาตรฐานการทำงานเชิงวิชาการของคุณโดดเด่นเกินวัย', 'ช่วยประดิษฐ์ชุดสาธิตเพื่อให้เพื่อนในห้องเข้าใจบทเรียนง่ายขึ้น', 'inventor', { int: 2, cha: 2, sense: 2, mood: 6 }, 'สิ่งประดิษฐ์เล็กๆ ของคุณช่วยให้เพื่อนทั้งห้องสนุกกับวิทยาศาสตร์'],
    [3, 112, 143, 'การแข่งขันนวัตกรรมเยาวชน', '{playerName} ส่งผลงานการทดลองและแนวคิดแก้ปัญหาสิ่งแวดล้อมในเมือง {cityName} เข้าประกวดระดับเยาวชน', 'นำเสนอข้อมูลวิเคราะห์ที่แน่นหนาและตอบคำถามกรรมการได้ทุกข้อ', 'scientist', { int: 4, fame: 3, mood: 6 }, 'กรรมการชื่นชมความเฉียบคมทางตรรกะของคุณ', 'สาธิตต้นแบบที่ใช้งานได้จริงต่อหน้าผู้ชม', 'inventor', { int: 3, sense: 3, fame: 3, mood: 6 }, 'ต้นแบบของคุณได้รับเสียงปรบมือและรางวัลชมเชย'],
    [4, 144, 192, 'ความรู้วิทยาศาสตร์ในโลกวัยรุ่น (หลังอายุ 12 ปี)', 'หลังเข้าสู่วัย 12 ปี ความรู้วิทยาศาสตร์ที่ {playerName} สั่งสมไว้กลายเป็นเครื่องมือทำความเข้าใจปรากฏการณ์ใหม่ของโลก', 'ศึกษาหลักการพลังงานและระบบนิเวศยุคใหม่อย่างเป็นระบบ', 'scientist', { int: 4, sense: 3, mood: 6 }, 'คุณมองเห็นรูปแบบและเหตุผลเบื้องหลังความเปลี่ยนแปลงของโลก', 'นำความรู้มาปรับปรุงอุปกรณ์และวิธีทำงานให้ปลอดภัยขึ้น', 'inventor', { int: 3, sense: 3, agi: 2, mood: 6 }, 'ไหวพริบเชิงประยุกต์ของคุณสร้างประโยชน์ได้จริงในทุกสถานการณ์'],
    [5, 168, 240, 'ประกายปัญญาที่ไม่เคยดับ', 'จากเด็กน้อยผู้แกะฟันเฟืองในวันวาน {playerName} ก้าวสู่การเป็นผู้คิดค้นและวิเคราะห์ที่มีวิสัยทัศน์', 'วางรากฐานองค์ความรู้ใหม่ที่ต่อยอดไปได้อีกยาวไกล', 'scientist', { int: 5, fame: 4, mood: 8 }, 'ปัญญาและการใฝ่หาความจริงคือพลังที่แท้จริงของคุณ', 'สร้างนวัตกรรมที่ช่วยยกระดับคุณภาพชีวิตของผู้คน', 'inventor', { int: 4, sense: 4, fame: 4, mood: 8 }, 'ความคิดสร้างสรรค์ของคุณเปลี่ยนปัญหาให้เป็นโอกาสได้เสมอ']
  ]),
  buildChain('hnt_pre_gate_bond', 'มิตรภาพก่อนโลกเปลี่ยนแปลง', 'hunter', 'PRE_FIRST_GATE', 'friend', 72, 120, {
    anchor: { endingId: 'unchanged_anchor', summaryTh: 'มิตรภาพจากโลกเก่าเป็นหลักยึดใจที่พยุงกันผ่านพ้นยุคสมัยใหม่' },
    vanguard: { endingId: 'shared_courage', summaryTh: 'ความทรงจำในวันสงบสุขกลายเป็นพลังให้ทั้งคู่กล้าปกป้องอนาคต' }
  }, [
    [1, 72, 120, 'บ่ายวันธรรมดาที่ดาดฟ้าและสนามเด็กเล่น', '{playerName} และ {npcName} ใช้เวลาหลังเลิกเรียนคุยกันเรื่องเกม การ์ตูน และความฝันในเมือง {cityName} ที่แสนสงบสุข', 'ชวนกันทำกล่องแคปซูลเวลาฝังความทรงจำวัยเด็กไว้ด้วยกัน', 'anchor', { cha: 3, mood: 7 }, 'ช่วงเวลาธรรมดาที่อบอุ่นถูกเก็บรักษาไว้ในหัวใจ', 'สัญญากันว่าจะไม่ทิ้งกันไม่ว่าอนาคตจะเกิดอะไรขึ้น', 'vanguard', { cha: 2, vit: 2, mood: 6 }, 'คำสัญญาวัยเด็กมีความหมายมากกว่าที่ทั้งคู่คาดคิด'],
    [2, 92, 134, 'ฤดูร้อนสุดท้ายก่อนขึ้นชั้นประถมปลาย', 'สองเพื่อนสนิทชวนกันไปทัศนศึกษา อ่านหนังสือ และซ้อมวิ่งแข่งกันอย่างเต็มที่ตลอดปิดเทอม', 'ถ่ายภาพและจดบันทึกเรื่องราวสนุกๆ ทุกสัปดาห์', 'anchor', { cha: 3, sense: 1, mood: 7 }, 'ความทรงจำสีสดใสเต็มเปี่ยมไปด้วยเสียงหัวเราะ', 'ฝึกฝนร่างกายและตั้งเป้าเข้าโรงเรียนมัธยมเดียวกัน', 'vanguard', { agi: 2, vit: 2, int: 1, mood: 6 }, 'ทั้งคู่ต่างเป็นแรงผลักดันให้กันและกันเติบโต'],
    [3, 118, 143, 'วันธรรมดาที่มีค่าก่อนอายุ 12 ปี', 'ใกล้ถึงวันเกิดครบรอบ 12 ปี {npcName} ชวน {playerName} มานั่งกินไอศกรีมร้านประจำและมองท้องฟ้าเย็น', 'ซึมซับความสงบของวันธรรมดาด้วยความขอบคุณ', 'anchor', { cha: 3, stress: -6, mood: 7 }, 'คุณรู้ดีว่าความสุขที่แท้จริงอยู่ตรงหน้านี้เอง', 'พูดคุยกันอย่างตื่นเต้นถึงก้าวต่อไปเมื่อเข้าสู่วัยรุ่น', 'vanguard', { cha: 2, int: 2, mood: 6 }, 'มิตรภาพพร้อมจะเดินเคียงข้างกันสู่วันพรุ่งนี้'],
    [4, 144, 192, 'ตามหากันในโลกหลังอุบัติการณ์เกต (หลังอายุ 12 ปี)', 'เมื่อโลกเปลี่ยนแปลงไปหลังวัย 12 ปี {playerName} และ {npcName} ได้กลับมาพบหน้ากันและเล่าเรื่องราวที่เผชิญมา', 'จับมือปลอบโยนและยืนยันว่าความผูกพันเดิมไม่เคยเปลี่ยน', 'anchor', { cha: 4, stress: -8, mood: 7 }, 'ท่ามกลางโลกใหม่ เพื่อนเก่าคือบ้านที่ปลอดภัยของหัวใจ', 'จับมือกันเตรียมรับมือความท้าทายของยุคใหม่อย่างกล้าหาญ', 'vanguard', { cha: 3, vit: 3, mood: 7 }, 'ความทรงจำในวันสงบสุขคือเหตุผลที่ทำให้คุณยืนหยัด'],
    [5, 168, 240, 'เปิดแคปซูลเวลาแห่งวัยเยาว์', 'หลายปีผ่านไป {playerName} และ {npcName} กลับมาเปิดกล่องความทรงจำจากวัยเด็กด้วยรอยยิ้มทั้งน้ำตา', 'หวงแหนรากเหง้าและคอยดูแลกันไปตลอดชีวิต', 'anchor', { cha: 5, mood: 9 }, 'มิตรภาพจากโลกเก่าไม่เคยเลือนหายไปตามกาลเวลา', 'นำความกล้าหาญจากคำสัญญามาปกป้องความสงบสุขของเมือง', 'vanguard', { cha: 4, fame: 4, vit: 3, mood: 8 }, 'คุณทั้งสองเติบโตเป็นผู้พิทักษ์ความฝันวัยเยาว์อย่างแท้จริง']
  ]),
  buildChain('hnt_post_gate_childhood', 'วัยเด็กในสังคมหลัง First Gate', 'hunter', 'POST_FIRST_GATE', 'parent', 60, 118, {
    guardian: { endingId: 'new_gen_protector', summaryTh: 'การเติบโตในยุคหลังเกตหล่อหลอมคุณให้พร้อมปกป้องสังคมด้วยปัญญาและสติ' },
    builder: { endingId: 'era_rebuilder', summaryTh: 'คุณเติบโตขึ้นมาเพื่อสร้างความมั่นคงและอนาคตที่ดียิ่งกว่าให้โลกยุคเกต' }
  }, [
    [1, 60, 118, 'การเติบโตใต้ท้องฟ้าของยุคใหม่', 'สำหรับเด็กรุ่นใหม่อย่าง {playerName} เมือง {cityName} ที่มีศูนย์ป้องกันเกตและข่าวสารฮันเตอร์คือโลกที่คุ้นเคยตั้งแต่เกิด', 'ตั้งใจเรียนรู้กฎความปลอดภัยและช่วยดูแลเพื่อนตัวเล็กกว่า', 'guardian', { sense: 2, cha: 2, mood: 5 }, 'ความรับผิดชอบและสติสัมปชัญญะเติบโตขึ้นตามวัย', 'สนใจศึกษาวิธีที่ผู้คนสร้างเมืองให้กลับมาเจริญรุ่งเรือง', 'builder', { int: 3, sense: 1, mood: 5 }, 'คุณมองเห็นพลังของการฟื้นฟูและการสร้างสรรค์'],
    [2, 84, 132, 'โครงการเยาวชนเพื่อความปลอดภัยในชุมชน', 'โรงเรียนในยุคหลังเกตจัดค่ายเยาวชนฝึกปฐมพยาบาลและการทำงานเป็นทีมในพื้นที่ปลอดภัย', 'ฝึกทักษะช่วยชีวิตเบื้องต้นและการสื่อสารในภาวะฉุกเฉิน', 'guardian', { vit: 2, sense: 3, mood: 5 }, 'ทักษะที่ถูกต้องช่วยให้คุณมั่นใจและไม่ตื่นตระหนก', 'ช่วยออกแบบแผนที่จุดปลอดภัยสำหรับเด็กในชุมชน', 'builder', { int: 3, cha: 2, mood: 5 }, 'แผนที่ของคุณถูกนำไปติดไว้ที่บอร์ดโรงเรียนอย่างภาคภูมิใจ'],
    [3, 108, 143, 'มุมมองของคนรุ่นใหม่ก่อนอายุ 12 ปี', 'เมื่อใกล้ถึงเกณฑ์ตรวจประเมินวัย 12 ปี {playerName} และครอบครัวพูดคุยกันถึงอนาคตในสังคมยุคหลังเกต', 'เตรียมความแข็งแรงและจิตใจให้พร้อมหากต้องรับผิดชอบงานปกป้องผู้อื่น', 'guardian', { vit: 3, sense: 2, mood: 5 }, 'ความสงบและวินัยของคุณทำให้ครอบครัวไว้วางใจ', 'มุ่งมั่นพัฒนาความรู้และนวัตกรรมเพื่อทำให้โลกปลอดภัยขึ้นสำหรับทุกคน', 'builder', { int: 4, cha: 2, mood: 5 }, 'วิสัยทัศน์ของคุณกว้างไกลกว่าการวัดกันด้วยพลังเพียงอย่างเดียว'],
    [4, 144, 192, 'ก้าวแรกหลังการประเมินวัย 12 ปี (หลังอายุ 12 ปี)', 'เมื่อผ่านวัย 12 ปีในโลกยุคหลังเกต {playerName} เริ่มมองเห็นบทบาทที่แท้จริงของคนรุ่นใหม่', 'นำความพร้อมที่สั่งสมมาฝึกฝนและคุ้มครองคนรอบข้าง', 'guardian', { vit: 3, agi: 3, fame: 2, mood: 6 }, 'คนรุ่นใหม่เช่นคุณคือความหวังอันมั่นคงของเมือง', 'ร่วมกิจกรรมพัฒนาเทคโนโลยีและเศรษฐกิจเพื่อเสริมแกร่งสังคม', 'builder', { int: 4, cha: 3, fame: 2, mood: 6 }, 'ความสามารถของคุณเริ่มเป็นที่จับตามองในชุมชน'],
    [5, 168, 240, 'เจเนอเรชันใหม่แห่งโลกยุคเกต', 'ในฐานะผู้ที่เติบโตขึ้นมากับโลกยุคใหม่เต็มตัว {playerName} ยืนหยัดสร้างอนาคตโดยไม่ยอมให้ความกลัวครอบงำ', 'เป็นแบบอย่างของผู้พิทักษ์ที่มีทั้งสติและเมตตา', 'guardian', { vit: 4, sense: 4, fame: 4, mood: 8 }, 'คุณพิสูจน์ว่าคนรุ่นใหม่เข้มแข็งและอ่อนโยนได้พร้อมกัน', 'ขับเคลื่อนสังคมยุคหลังเกตสู่ความรุ่งเรืองและสันติสุข', 'builder', { int: 5, cha: 4, fame: 4, mood: 8 }, 'โลกใบใหม่กำลังงดงามขึ้นด้วยสองมือของคนรุ่นคุณ']
  ])
];

export const PHASE1051_CHILDHOOD_CHAIN_EVENTS: GameEventDefinition[] =
  PHASE1051_CHILDHOOD_STORY_CHAINS.flatMap((chain) =>
    chain.stages.map((st) => {
      const isTeenTransitionStage = Math.floor(st.maxAgeMonths / 12) >= 12;
      const c1Flags = [
        `c1051_chain::${chain.chainId}::s${st.stage}::${st.c1BranchKey}`,
        `c1051_done::${st.eventId}`
      ];
      const c2Flags = [
        `c1051_chain::${chain.chainId}::s${st.stage}::${st.c2BranchKey}`,
        `c1051_done::${st.eventId}`
      ];
      return {
        id: st.eventId,
        title: `${chain.titleTh}: ${st.title}`,
        world: chain.world,
        category: 'chain' as const,
        chainId: `p1051_${chain.chainId}`,
        chainStep: st.stage,
        descriptionTemplate: st.desc,
        requirements: {
          minAgeYears: Math.floor(st.minAgeMonths / 12),
          maxAgeYears: Math.floor(st.maxAgeMonths / 12),
          requiresAliveNpcRole: chain.primaryActorRole,
          requiresAfterFirstGate:
            chain.world === 'hunter' && chain.era === 'POST_FIRST_GATE' ? true : undefined,
          requiresBeforeFirstGate:
            chain.world === 'hunter' && chain.era === 'PRE_FIRST_GATE' && st.stage <= 3
              ? true
              : undefined
        },
        weight: 5,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        choices: [
          {
            id: `${st.eventId}_c1`,
            text: st.c1Text,
            difficulty: isTeenTransitionStage ? 14 : 0,
            primaryStat: isTeenTransitionStage ? ('sense' as const) : undefined,
            shortTermPreview: `ดำเนินเนื้อเรื่อง "${chain.titleTh}" ขั้นที่ ${st.stage}/${chain.stages.length}`,
            longTermPreview: 'ส่งผลต่อความคืบหน้าและบทสรุปของเรื่องราวต่อเนื่อง',
            successOutcome: {
              statChanges: normalizeChildhoodStatChanges(st.c1Stats),
              setFlags: c1Flags,
              narrativeText: st.c1Narr
            },
            failureOutcome: isTeenTransitionStage
              ? {
                  statChanges: { sense: 1, stress: 2 },
                  setFlags: c1Flags,
                  narrativeText: `${st.c1Narr} แม้จะต้องใช้ความพยายามและความอดทนมากกว่าที่คาดไว้`
                }
              : undefined
          },
          {
            id: `${st.eventId}_c2`,
            text: st.c2Text,
            difficulty: isTeenTransitionStage ? 16 : 0,
            primaryStat: isTeenTransitionStage ? ('int' as const) : undefined,
            shortTermPreview: `ดำเนินเนื้อเรื่อง "${chain.titleTh}" ขั้นที่ ${st.stage}/${chain.stages.length}`,
            longTermPreview: 'ส่งผลต่อความคืบหน้าและบทสรุปของเรื่องราวต่อเนื่อง',
            successOutcome: {
              statChanges: normalizeChildhoodStatChanges(st.c2Stats),
              setFlags: c2Flags,
              narrativeText: st.c2Narr
            },
            failureOutcome: isTeenTransitionStage
              ? {
                  statChanges: { int: 1, stress: 2 },
                  setFlags: c2Flags,
                  narrativeText: `${st.c2Narr} แม้จะมีอุปสรรคเล็กน้อยให้ต้องปรับตัวระหว่างทาง`
                }
              : undefined
          }
        ]
      };
    })
  );
