import { ContentPackDefinition, EventCategory, GameEventDefinition, NPCRole, WorldType } from '../../../types/game';

export type Phase87EventCategoryGroup =
  | 'AWAKENING_DISCOVERY'
  | 'SKILL_TRAINING'
  | 'SKILL_BREAKTHROUGH'
  | 'SKILL_LIMITATION'
  | 'SKILL_CAREER'
  | 'SKILL_RELATIONSHIP';

interface Phase87ChainTheme {
  chainId: string;
  chainName: string;
  world: WorldType | 'common';
  categoryGroup: Phase87EventCategoryGroup;
  eventCategory: EventCategory;
  minAgeYears: number;
  requiresAwakened: boolean;
  grantStarterSkillId: string;
  grantAdvancedSkillId: string;
  npcRole: NPCRole;
  actorToken: string;
  node1Title: string;
  node1Desc: string;
  node2Title: string;
  node2Desc: string;
  node3Title: string;
  node3Desc: string;
  node4Title: string;
  node4Desc: string;
  node5Title: string;
  node5Desc: string;
  routeAText: string;
  routeBText: string;
  endingAText: string;
  endingBText: string;
  flagPrefix: string;
}

const PHASE87_CHAIN_THEMES: Phase87ChainTheme[] = [
  // 1. AWAKENING_DISCOVERY (Hunter: Late Awakening & Ether Core Discovery)
  {
    chainId: 'p87_chain_01_late_awakening_spark',
    chainName: 'ประกายตื่นรู้ล่าช้าในรอยแยกมรณะ',
    world: 'hunter',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 15,
    requiresAwakened: false,
    grantStarterSkillId: 'p87_h_phy_01',
    grantAdvancedSkillId: 'p87_h_phy_05',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    node1Title: 'คลื่นอีเธอร์รั่วไหลใกล้เขตปฏิบัติงานใน {cityName}',
    node1Desc:
      'ระหว่างที่ {playerName} ปฏิบัติงานในเขต {cityName} รอยแยกเกตขนาดเล็กเกิดการสั่นพ้องผิดปกติ คลื่นอนุภาคอีเธอร์เข้มข้นพุ่งเข้าปะทะร่างกายของคุณโดยตรง!',
    node2Title: 'อาการไข้มานาและชีพจรที่เปลี่ยนไป',
    node2Desc:
      '{mentorName} สังเกตเห็นว่าเส้นเลือดของ {playerName} เรืองแสงจางๆ หลังเหตุการณ์เกตปะทุ และแนะนำให้เข้ารับการตรวจวัดคลื่นพลังซ้ำที่ศูนย์สมาคม {cityName}',
    node3Title: 'การปลุกแก่นพลังภายใต้แรงกดดัน',
    node3Desc:
      'ในห้องทดสอบแรงดันอีเธอร์ของ {cityName} แก่นพลังที่เคยหลับใหลในร่างของ {playerName} เริ่มหมุนวนอย่างรุนแรง คุณต้องเลือกวิธีควบคุมการปะทุครั้งนี้',
    node4Title: 'บททดสอบภาคสนามของผู้ตื่นพลังใหม่',
    node4Desc:
      'ฝูงมอนสเตอร์ระดับต่ำหลุดออกจากแนวป้องกันชั่วคราวใน {cityName} {playerName} ต้องใช้พลังที่เพิ่งตื่นขึ้นเข้าสกัดกั้นร่วมกับ {mentorName}',
    node5Title: 'การรับรองสถานะผู้ตื่นพลังอย่างเป็นทางการ',
    node5Desc:
      'คณะกรรมการสมาคมฮันเตอร์แห่ง {cityName} ยืนยันผลการตื่นพลังของ {playerName} พร้อมมอบสิทธิ์ขึ้นทะเบียนสายอาชีพฮันเตอร์และทักษะประจำตัวขั้นสูง!',
    routeAText: 'เร่งเร้าคลื่นอีเธอร์ให้ปะทุเต็มพิกัดเพื่อทะลวงขีดจำกัดร่างกาย',
    routeBText: 'ประคองจังหวะการไหลเวียนของมานาอย่างมั่นคงตามคำแนะนำของ {mentorName}',
    endingAText:
      'คุณตื่นพลังอย่างสมบูรณ์พร้อมคลื่นพลังกายภาพที่ดุดันและได้รับการรับรองจากสมาคมฮันเตอร์แห่ง {cityName}!',
    endingBText:
      'คุณตื่นพลังด้วยความเสถียรสูงสุด สามารถควบคุมทักษะผู้ตื่นพลังได้อย่างแม่นยำไร้ผลข้างเคียง!',
    flagPrefix: 'p87_late_awk'
  },
  // 2. AWAKENING_DISCOVERY (Isekai: Sacred Blessing Resonance & Origin Discovery)
  {
    chainId: 'p87_chain_02_blessing_origin_awakening',
    chainName: 'เสียงเพรียกแห่งศิลาพรสวรรค์โบราณ',
    world: 'isekai',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 12,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_i_arc_01',
    grantAdvancedSkillId: 'p87_i_arc_06',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    node1Title: 'ปฏิกิริยาสั่นพ้องที่วิหารศิลาแห่ง {cityName}',
    node1Desc:
      'เมื่อ {playerName} ก้าวเข้าสู่วิหารโบราณใน {cityName} ตราพรสวรรค์ในร่างของคุณเกิดการสั่นพ้องกับอักษรรูนบนแท่นศิลาจนเปล่งประกายเจิดจ้า',
    node2Title: 'บันทึกที่สาบสูญของ {mentorName}',
    node2Desc:
      '{mentorName} นำคัมภีร์โบราณมาเทียบเคียงกับคลื่นมานาของ {playerName} และพบว่าพลังของคุณสามารถปลดล็อกวงจรเวทมนตร์ลับแห่ง {kingdomName} ได้',
    node3Title: 'พิธีประสานแก่นเวทกลางหอคอย {cityName}',
    node3Desc:
      'ในการทดลองเดินพลังเวทบริสุทธิ์ {playerName} ต้องเลือกว่าจะหลอมรวมอักษรรูนเข้ากับแก่นวิญญาณโดยตรงหรือสร้างวงแหวนเวทภายนอก',
    node4Title: 'การปะทะกับเงาผู้พิทักษ์ศิลาโบราณ',
    node4Desc:
      'หุ่นเวทผู้พิทักษ์วิหารใน {cityName} ตื่นขึ้นเพื่อทดสอบผู้ถือครองพรสวรรค์ {playerName} ต้องใช้ทักษะเวทมนตร์ที่เพิ่งค้นพบเข้าต่อกร!',
    node5Title: 'การตื่นรู้แห่งผู้สืบทอดอักษรรูน',
    node5Desc:
      'หลังผ่านบททดสอบแห่งวิหาร {cityName} พรสวรรค์ของ {playerName} ก้าวสู่ระดับความเข้าใจใหม่ พร้อมปลดล็อกทักษะอาร์เคนขั้นสูง!',
    routeAText: 'หลอมรวมอักษรรูนเข้าสู่แก่นมานาโดยตรงเพื่อเร่งอานุภาพสูงสุด',
    routeBText: 'ถักทอวงจรเวทอย่างประณีตเพื่อรักษาสมดุลของพลังวิญญาณ',
    endingAText:
      'แก่นเวทของคุณเปล่งอานุภาพอาร์เคนอันทรงพลังจนจอมเวททั่ว {cityName} ต้องยอมรับ!',
    endingBText:
      'คุณค้นพบความลับของอักษรรูนโบราณและเชี่ยวชาญการควบคุมเวทมนตร์ไร้ร่ายอย่างสมบูรณ์!',
    flagPrefix: 'p87_blessing_origin'
  },
  // 3. SKILL_TRAINING (Hunter: High-Frequency Resonance Blade Mastery)
  {
    chainId: 'p87_chain_03_resonance_blade_mastery',
    chainName: 'วิถีแห่งคมดาบคลื่นสั่นสะเทือนความถี่สูง',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 14,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_h_res_01',
    grantAdvancedSkillId: 'p87_h_res_05',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    node1Title: 'การปรับจูนความถี่ลงสู่ใบดาบครั้งแรกใน {cityName}',
    node1Desc:
      'ในโรงฝึกผู้ตื่นพลังแห่ง {cityName} {playerName} เริ่มฝึกส่งคลื่นสั่นสะเทือนความถี่สูงลงในอาวุธมีคมเพื่อตัดผ่านเกราะเกล็ดมอนสเตอร์ตามคำชี้แนะของ {mentorName}',
    node2Title: 'ปัญหาการแตกร้าวของโลหะและแรงสะท้อนกลับ',
    node2Desc:
      'การอัดคลื่นสั่นพ้องต่อเนื่องทำให้อาวุธฝึกซ้อมใน {cityName} แตกร้าวและส่งแรงสะท้อนกลับมายังข้อมือของ {playerName}',
    node3Title: 'การค้นพบความถี่เรโซแนนซ์เฉพาะตัว',
    node3Desc:
      '{mentorName} ทดสอบให้ {playerName} ทดลองตัดแท่งแร่อีเธอร์ความหนาแน่นสูงโดยใช้การจับจังหวะคลื่นเสียงแทนการใช้แรงปะทะดิบ',
    node4Title: 'การทดสอบคมดาบสั่นสะเทือนกับมอนสเตอร์เกราะเหล็ก',
    node4Desc:
      'ในการจำลองรบที่ศูนย์ฝึก {cityName} {playerName} ต้องเผชิญหน้ากับมอนสเตอร์จำลองหุ้มเกราะหนาเพื่อพิสูจน์ความชำนาญของคมดาบสั่นสะเทือน',
    node5Title: 'บรรลุเคล็ดวิชาคลื่นสั่นพ้องทะลวงเกราะ',
    node5Desc:
      'บัดนี้ {playerName} สามารถควบคุมคลื่นสั่นสะเทือนความถี่สูงได้อย่างเป็นธรรมชาติ เสียงหึ่งของใบดาบกลายเป็นสัญลักษณ์ที่ศัตรูใน {cityName} ต้องหวาดหวั่น!',
    routeAText: 'เร่งความถี่คลื่นสั่นสะเทือนสู่ระดับอัลตราโซนิกเพื่อเน้นพลังตัดขาดในฉับเดียว',
    routeBText: 'รักษาความถี่คงที่และผสานเข้ากับจังหวะก้าวเท้าเพื่อความต่อเนื่องในการรบ',
    endingAText:
      'คมดาบสั่นสะเทือนของคุณสามารถผ่าเกราะมอนสเตอร์ระดับสูงใน {cityName} ได้ราวกับตัดกระดาษ!',
    endingBText:
      'คุณบรรลุการควบคุมคลื่นสั่นพ้องที่เสถียรและไร้แรงสะท้อนกลับแม้ในการต่อสู้ยืดเยื้อ!',
    flagPrefix: 'p87_res_blade'
  },
  // 4. SKILL_TRAINING (Isekai: Elemental Dual-Weave Training)
  {
    chainId: 'p87_chain_04_elemental_spell_weave',
    chainName: 'การฝึกฝนถักทอเวทธาตุประสาน',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 13,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_i_fir_01',
    grantAdvancedSkillId: 'p87_i_fir_05',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    node1Title: 'พื้นฐานการควบแน่นธาตุในลานฝึกเวท {cityName}',
    node1Desc:
      '{playerName} เริ่มต้นฝึกฝนการควบแน่นมานาธาตุในลานฝึกของ {cityName} โดยมี {mentorName} คอยตรวจวัดความเสถียรของวงเวท',
    node2Title: 'การควบคุมอุณหภูมิและแรงดันมานา',
    node2Desc:
      'เมื่อเพิ่มความเข้มข้นของเวทธาตุ วงเวทของ {playerName} เริ่มแกว่งตัว {mentorName} จึงให้คุณฝึกแยกสมาธิเป็นสองสายพร้อมกัน',
    node3Title: 'บททดสอบยิงเวทต่อเนื่องร้อยนัด',
    node3Desc:
      'เพื่อเพิ่มระดับความชำนาญ (Skill Mastery) {playerName} ต้องร่ายเวทโจมตีเข้าใส่เป้าศิลาเวทใน {cityName} อย่างแม่นยำจนกว่ามานาจะหมดหยดสุดท้าย',
    node4Title: 'การดัดแปลงรูปทรงเวทในสถานการณ์จริง',
    node4Desc:
      'ระหว่างการฝึกซ้อมภาคสนามนอกกำแพง {cityName} ฝูงอสูรป่าบุกจู่โจมกะทันหัน {playerName} ต้องปรับเปลี่ยนรูปแบบเวทธาตุทันที!',
    node5Title: 'สำเร็จวิชาควบคุมธาตุระดับชำนาญการ',
    node5Desc:
      'ความทุ่มเทในการฝึกฝนทำให้ {playerName} สามารถเรียกใช้เวทธาตุได้รวดเร็วและรุนแรงขึ้นอย่างก้าวกระโดดใน {cityName}!',
    routeAText: 'บีบอัดแก่นเวทให้เล็กลงแต่ระเบิดพลังทำลายล้างสูงสุด',
    routeBText: 'ขยายขอบเขตการควบคุมเวทให้ครอบคลุมพื้นที่กว้างและประหยัดมานา',
    endingAText:
      'คุณบรรลุศาสตร์การบีบอัดเวทธาตุที่มีอานุภาพทะลวงแนวป้องกันของศัตรูในนัดเดียว!',
    endingBText:
      'คุณเชี่ยวชาญการควบคุมเวทธาตุวงกว้างที่ทั้งเสถียรและสิ้นเปลืองมานาน้อยลงอย่างมาก!',
    flagPrefix: 'p87_elem_weave'
  },
  // 5. SKILL_BREAKTHROUGH (Hunter: Shadow Assassin & Spatial Step Evolution)
  {
    chainId: 'p87_chain_05_shadow_step_evolution',
    chainName: 'การก้าวข้ามขีดจำกัดก้าวพริบตาและเงาสังหาร',
    world: 'hunter',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'dungeon',
    minAgeYears: 16,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_h_spd_01',
    grantAdvancedSkillId: 'p87_h_spd_06',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    node1Title: 'ขีดจำกัดของความเร็วในเกตเขาวงกต {cityName}',
    node1Desc:
      'ในการสำรวจเกตความเร็วสูงที่ {cityName} {playerName} และ {rivalName} ต้องเผชิญกับมอนสเตอร์ที่เคลื่อนที่เร็วจนสายตาปกติมองตามไม่ทัน',
    node2Title: 'การหลอมรวมจังหวะหายใจเข้ากับเงามืด',
    node2Desc:
      '{playerName} ทดลองลดการแผ่รังสีมานาออกนอกร่างกายเพื่อเร่งความเร็วในการพุ่งตัวพริบตาให้ไร้ร่องรอยยิ่งขึ้น',
    node3Title: 'วินาทีเฉียดตายที่ปลุกสัญชาตญาณความเร็วเหนือเสียง',
    node3Desc:
      'เมื่อกรงเล็บของบอสเกตพุ่งเข้าใส่ในระยะประชิด ความชำนาญทักษะความเร็วของ {playerName} พุ่งทะลุขีดจำกัดจนเวลารอบข้างดูเชื่องช้าลง!',
    node4Title: 'การประลองความเร็วตัดสินกับ {rivalName}',
    node4Desc:
      '{rivalName} ท้าประลองความเร็วกับ {playerName} กลางสนามจำลองของสมาคม {cityName} เพื่อพิสูจน์ว่าทักษะที่วิวัฒนาการของคุณเหนือกว่าจริงหรือไม่',
    node5Title: 'วิวัฒนาการทักษะสู่ระบำเงามรณะไร้เสียง',
    node5Desc:
      'ทักษะการเคลื่อนที่ของ {playerName} วิวัฒนาการสู่ขั้นสุดยอด สามารถตัดผ่านเงามืดในสมรภูมิ {cityName} ได้ราวกับภูตพราย!',
    routeAText: 'ทุ่มสมาธิทั้งหมดไปที่ความเร็วในการโจมตีจุดตายฉับพลัน',
    routeBText: 'ผสานการสร้างภาพติดตาเพื่อหลอกล่อและหลบหลีกการโจมตีอย่างสมบูรณ์',
    endingAText:
      'ทักษะความเร็วของคุณวิวัฒนาการสู่คมเขี้ยวสังหารพริบตาที่ไม่มีศัตรูหน้าไหนป้องกันทัน!',
    endingBText:
      'ทักษะของคุณวิวัฒนาการสู่ก้าวพริบตาภาพมายาที่ทำให้คุณไร้เทียมทานในการหลบหลีก!',
    flagPrefix: 'p87_shadow_evo'
  },
  // 6. SKILL_BREAKTHROUGH (Isekai: Holy Aegis & Sanctuary Evolution)
  {
    chainId: 'p87_chain_06_holy_sanctuary_evolution',
    chainName: 'ปาฏิหาริย์การวิวัฒนาการเวทศักดิ์สิทธิ์',
    world: 'isekai',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'magic',
    minAgeYears: 15,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_i_hol_01',
    grantAdvancedSkillId: 'p87_i_hol_06',
    npcRole: 'friend',
    actorToken: '{friendName}',
    node1Title: 'โรคระบาดไอมืดในเขตชายแดน {cityName}',
    node1Desc:
      'ไอมืดจากดันเจี้ยนแพร่กระจายเข้าสู่หมู่บ้านรอบนอก {cityName} {playerName} และ {friendName} เดินทางไปช่วยเหลือผู้ได้รับบาดเจ็บ',
    node2Title: 'ขีดจำกัดของเวทรักษาขั้นพื้นฐาน',
    node2Desc:
      'จำนวนผู้ป่วยที่มีมากเกินไปทำให้เวทรักษาพื้นฐานของ {playerName} ไม่เพียงพอ คุณต้องค้นหาวิธีขยายรัศมีพลังศักดิ์สิทธิ์',
    node3Title: 'คำอธิษฐานท่ามกลางวงล้อมอสูรทมิฬ',
    node3Desc:
      'เมื่อฝูงอสูรบุกโจมตีจุดพักฟื้นใน {cityName} จิตอธิษฐานอันแรงกล้าของ {playerName} ทำให้วงเวทศักดิ์สิทธิ์เปล่งแสงสีทองบริสุทธิ์ผิดไปจากเดิม!',
    node4Title: 'การประสานม่านพลังศักดิ์สิทธิ์ร่วมกับ {friendName}',
    node4Desc:
      'ด้วยความช่วยเหลือของ {friendName} {playerName} สามารถตรึงเสาหลักแห่งแสงเพื่อชำระล้างไอมืดทั้งสมรภูมิได้พร้อมกัน',
    node5Title: 'การจุติของมหาวิหารแสงศักดิ์สิทธิ์',
    node5Desc:
      'ทักษะเวทศักดิ์สิทธิ์ของ {playerName} วิวัฒนาการสู่ระดับสูง สามารถทั้งฟื้นฟูบาดแผลและสร้างปราการปกป้องพันธมิตรทั่ว {cityName}!',
    routeAText: 'มุ่งเน้นพลังชำระล้างและฟื้นฟูบาดแผลฉับพลันให้พรรคพวก',
    routeBText: 'มุ่งเน้นการสร้างโดมปราการแสงศักดิ์สิทธิ์สะท้อนการโจมตีความมืด',
    endingAText:
      'เวทศักดิ์สิทธิ์ของคุณวิวัฒนาการสู่แสงแห่งการฟื้นคืนที่ช่วยชีวิตผู้คนใน {cityName} ได้นับร้อย!',
    endingBText:
      'เวทศักดิ์สิทธิ์ของคุณวิวัฒนาการสู่มหาปราการแห่งทวยเทพที่ไม่มีศาสตร์มืดใดเจาะผ่านได้!',
    flagPrefix: 'p87_holy_evo'
  },
  // 7. SKILL_LIMITATION (Hunter: Mana Overload & Resonance Rebound Crisis)
  {
    chainId: 'p87_chain_07_mana_overload_rebound',
    chainName: 'วิกฤตมานาตีกลับและขีดจำกัดของร่างกาย',
    world: 'hunter',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'health',
    minAgeYears: 16,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_h_elm_01',
    grantAdvancedSkillId: 'p87_h_ctl_03',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    node1Title: 'สัญญาณเตือนของการใช้ทักษะเกินขีดจำกัดใน {cityName}',
    node1Desc:
      'หลังจากการฝึกและใช้ทักษะพลังตื่นรู้ติดต่อกันอย่างหนักใน {cityName} {playerName} เริ่มรู้สึกถึงอาการชาตามปลายประสาทและจังหวะมานาที่ติดขัด',
    node2Title: 'ความผิดพลาดกลางภารกิจเพราะมานาขาดช่วง',
    node2Desc:
      'ระหว่างการปะทะในเกต {cityName} ทักษะของ {playerName} เกิดการสะดุดกะทันหันจากภาวะช่องทางมานาร้อนจัด (Overheat) จนเกือบเพลี่ยงพล้ำ!',
    node3Title: 'การวินิจฉัยจากแพทย์ผู้เชี่ยวชาญและ {mentorName}',
    node3Desc:
      '{mentorName} พา {playerName} เข้ารับการตรวจที่ศูนย์การแพทย์ฮันเตอร์แห่ง {cityName} และพบว่าการใช้พลังเกินตัวโดยไม่พักฟื้นอาจทำให้พลังถูกจำกัดชั่วคราว',
    node4Title: 'การฝึกควบคุมวาล์วมานาและลดภาระร่างกาย',
    node4Desc:
      '{playerName} ต้องเรียนรู้ที่จะยอมรับขีดจำกัดของทักษะ และฝึกเทคนิคตัดวงจรมานาส่วนเกินเพื่อป้องกันอาการบาดเจ็บเรื้อรัง',
    node5Title: 'ก้าวข้ามจุดอ่อนสู่การควบคุมพลังที่สมบูรณ์',
    node5Desc:
      'จากบทเรียนความล้มเหลวและข้อจำกัดของพลัง {playerName} สามารถจัดสรรการใช้มานาใน {cityName} ได้อย่างชาญฉลาดและปลอดภัยยิ่งขึ้น!',
    routeAText: 'ฝึกเทคนิคระบายมานาส่วนเกินออกสู่สภาพแวดล้อมเพื่อลดภาระร่างกาย',
    routeBText: 'เสริมสร้างความทนทานของเส้นชีพจรมานาด้วยการทำสมาธิและสมุนไพรฟื้นฟู',
    endingAText:
      'คุณเปลี่ยนจุดอ่อนเรื่องมานาตีกลับให้กลายเป็นทักษะควบคุมคลื่นรบกวนศัตรูได้อย่างยอดเยี่ยม!',
    endingBText:
      'วงจรมานาของคุณแข็งแกร่งและยืดหยุ่นขึ้น สามารถใช้ทักษะระดับสูงได้โดยไม่เกิดอาการตีกลับอีก!',
    flagPrefix: 'p87_overload_lim'
  },
  // 8. SKILL_LIMITATION (Common/Isekai: Tactical Miscalculation & Terrain Counter)
  {
    chainId: 'p87_chain_08_tactical_counter_lesson',
    chainName: 'บทเรียนราคาแพงเมื่อทักษะถูกแก้ทาง',
    world: 'common',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'random_life',
    minAgeYears: 15,
    requiresAwakened: false,
    grantStarterSkillId: 'p87_c_cmb_01',
    grantAdvancedSkillId: 'p87_c_knw_01',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    node1Title: 'ความมั่นใจที่มากเกินไปในการประลองที่ {cityName}',
    node1Desc:
      '{playerName} พึ่งพาทักษะถนัดเพียงอย่างเดียวในการแข่งขันที่ {cityName} โดยไม่ทันสังเกตว่า {rivalName} กำลังศึกษาจุดบอดและจังหวะคูลดาวน์ของคุณอย่างละเอียด',
    node2Title: 'วันที่ทักษะเก่งกาจถูกแก้ทางอย่างสิ้นเชิง',
    node2Desc:
      'ในการปะทะครั้งสำคัญที่ {cityName} ศัตรูใช้สภาพพื้นที่และจังหวะสวนกลับดักทางทักษะหลักของ {playerName} จนคุณตกเป็นฝ่ายเสียเปรียบอย่างหนัก!',
    node3Title: 'การทบทวนข้อจำกัดและช่องโหว่ของวิชา',
    node3Desc:
      'หลังความพ่ายแพ้ {playerName} เก็บตัววิเคราะห์ข้อจำกัดของทักษะตนเอง และตระหนักว่าไม่มีทักษะใดที่ไร้เทียมทานในทุกสถานการณ์',
    node4Title: 'การฝึกทักษะเสริมเพื่อปิดจุดบอด',
    node4Desc:
      '{playerName} เริ่มฝึกฝนทักษะการอ่านกลยุทธ์และทักษะพื้นฐานแขนงรองใน {cityName} เพื่อใช้สลับจังหวะเมื่อทักษะหลักติดข้อจำกัด',
    node5Title: 'การแก้มืออย่างเหนือชั้นต่อหน้า {rivalName}',
    node5Desc:
      'เมื่อต้องเผชิญหน้ากับแผนดักทางอีกครั้งใน {cityName} {playerName} สามารถพลิกแพลงสลับทักษะเอาชนะข้อจำกัดเดิมได้อย่างงดงาม!',
    routeAText: 'พัฒนาทักษะหลอกล่อและเปลี่ยนจังหวะโจมตีฉับพลันเพื่อทำลายการดักทาง',
    routeBText: 'ศึกษาตำรากลยุทธ์และสภาพภูมิประเทศเพื่อชิงความได้เปรียบก่อนเริ่มปะทะ',
    endingAText:
      'คุณกลายเป็นนักสู้ที่อ่านทางยากที่สุดใน {cityName} แม้แต่ {rivalName} ก็ไม่อาจดักทางได้อีก!',
    endingBText:
      'คุณแตกฉานในศาสตร์กลยุทธ์ภาคสนาม สามารถเปลี่ยนข้อจำกัดของพื้นที่ให้เป็นอาวุธของตนเอง!',
    flagPrefix: 'p87_counter_lim'
  },
  // 9. SKILL_CAREER (Hunter: Certified Specialist Gate Contractor)
  {
    chainId: 'p87_chain_09_specialist_hunter_career',
    chainName: 'เส้นทางผู้เชี่ยวชาญเฉพาะทางแห่งสมาคมฮันเตอร์',
    world: 'hunter',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 17,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_h_det_01',
    grantAdvancedSkillId: 'p87_h_det_05',
    npcRole: 'patron',
    actorToken: '{mentorName}',
    node1Title: 'ประกาศรับสมัครผู้เชี่ยวชาญทักษะพิเศษใน {cityName}',
    node1Desc:
      'สมาคมฮันเตอร์แห่ง {cityName} เปิดรับผู้ตื่นพลังที่มีความชำนาญทักษะเฉพาะทางเพื่อเข้าร่วมหน่วยปฏิบัติการพิเศษภายใต้การดูแลของ {mentorName}',
    node2Title: 'การทดสอบความชำนาญทักษะภาคปฏิบัติ',
    node2Desc:
      '{playerName} ต้องแสดงความเชี่ยวชาญของทักษะในการตรวจจับกับดักและวิเคราะห์โครงสร้างเกตต่อหน้าคณะกรรมการสมาคม {cityName}',
    node3Title: 'ภารกิจร่วมกับทีมเรดแนวหน้าของกิลด์ใหญ่',
    node3Desc:
      'ทักษะของ {playerName} กลายเป็นกุญแจสำคัญที่ช่วยให้ทีมเรดใน {cityName} รอดพ้นจากการซุ่มโจมตีของมอนสเตอร์ระดับบอส!',
    node4Title: 'ข้อเสนอสัญญาจ้างระดับวีไอพีและตำแหน่งหัวหน้าหน่วย',
    node4Desc:
      'กิลด์ชั้นนำและสมาคมฮันเตอร์ใน {cityName} ต่างยื่นข้อเสนอผลตอบแทนสูงลิ่วเพื่อดึงตัว {playerName} ไปประจำการถาวร',
    node5Title: 'ก้าวขึ้นสู่ทำเนียบฮันเตอร์ผู้เชี่ยวชาญแถวหน้า',
    node5Desc:
      'ด้วยความชำนาญทักษะที่หาตัวจับยาก {playerName} ได้รับการแต่งตั้งเป็นผู้เชี่ยวชาญพิเศษที่มีทั้งชื่อเสียงและรายได้มั่นคงใน {cityName}!',
    routeAText: 'เลือกรับงานภารกิจเกตความเสี่ยงสูงเพื่อรับโบนัสหินเวทและแต้มผลงานก้าวกระโดด',
    routeBText: 'เลือกรับตำแหน่งที่ปรึกษาและหัวหน้าชุดสำรวจของสมาคมเพื่อความมั่นคงระยะยาว',
    endingAText:
      'คุณสร้างรายได้มหาศาลและก้าวขึ้นเป็นฮันเตอร์ผู้เชี่ยวชาญที่ทุกกิลด์ใน {cityName} ต้องแย่งตัว!',
    endingBText:
      'คุณได้รับตำแหน่งสำคัญในสมาคมฮันเตอร์แห่ง {cityName} พร้อมอำนาจตัดสินใจในภารกิจระดับสูง!',
    flagPrefix: 'p87_spec_career'
  },
  // 10. SKILL_CAREER (Isekai/Common: Royal Artificer & Tactical Advisor Career)
  {
    chainId: 'p87_chain_10_guild_master_skill_career',
    chainName: 'วิชาชีพชั้นสูงและเกียรติยศแห่งสภาวิชาการ',
    world: 'isekai',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 16,
    requiresAwakened: false,
    grantStarterSkillId: 'p87_c_knw_02',
    grantAdvancedSkillId: 'p87_c_knw_05',
    npcRole: 'patron',
    actorToken: '{mentorName}',
    node1Title: 'การประเมินทักษะวิชาชีพที่สมาคมการค้า {cityName}',
    node1Desc:
      'ความสามารถด้านการวางแผนและการจัดการของ {playerName} ไปเข้าตา {mentorName} ผู้ดูแลสภาวิชาชีพแห่ง {cityName}',
    node2Title: 'การแก้ปัญหาวิกฤตเสบียงและคลังสินค้าใน {cityName}',
    node2Desc:
      '{playerName} ใช้ทักษะความรู้และการเจรจาต่อรองเข้าคลี่คลายความขัดแย้งระหว่างกิลด์นักผจญภัยและขบวนพ่อค้าใน {cityName}',
    node3Title: 'การแข่งขันชิงตราตั้งผู้เชี่ยวชาญแห่ง {kingdomName}',
    node3Desc:
      'ตัวแทนจากทั่ว {kingdomName} เดินทางมายัง {cityName} เพื่อประชันทักษะการบริหารและกลยุทธ์ {playerName} ต้องแสดงฝีมืออย่างเต็มความสามารถ',
    node4Title: 'ภารกิจวางแผนป้องกันเมืองร่วมกับสภา {cityName}',
    node4Desc:
      'เมื่อเกิดเหตุฉุกเฉินที่ชายแดน {cityName} สภาเมืองได้มอบหมายให้ {playerName} ใช้ทักษะบัญชาการและจัดสรรทรัพยากรแนวหลัง',
    node5Title: 'การรับรองตราเกียรติยศผู้เชี่ยวชาญระดับสูง',
    node5Desc:
      '{playerName} ได้รับการยกย่องให้เป็นเสาหลักด้านทักษะวิชาชีพและการวางแผนแห่ง {cityName} เปิดประตูสู่ตำแหน่งระดับสูงของอาณาจักร!',
    routeAText: 'มุ่งเน้นการขยายเครือข่ายการค้าและผลกำไรให้สมาคมอย่างเต็มรูปแบบ',
    routeBText: 'มุ่งเน้นการวางระบบยุทธศาสตร์และสวัสดิการนักผจญภัยเพื่อชื่อเสียงระยะยาว',
    endingAText:
      'ทักษะการบริหารของคุณสร้างความมั่งคั่งและอิทธิพลทางเศรษฐกิจไปทั่ว {cityName}!',
    endingBText:
      'คุณได้รับการแต่งตั้งเป็นที่ปรึกษากิตติมศักดิ์แห่ง {cityName} ที่ทุกฝ่ายให้ความเคารพยำเกรง!',
    flagPrefix: 'p87_guild_career'
  },
  // 11. SKILL_RELATIONSHIP (Hunter: Resonance Synchrony & Raid Partner Bond)
  {
    chainId: 'p87_chain_11_skill_resonance_partner',
    chainName: 'พันธะคลื่นพลังประสานและคู่หูสมรภูมิ',
    world: 'hunter',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 16,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_h_sup_01',
    grantAdvancedSkillId: 'p87_h_sup_06',
    npcRole: 'friend',
    actorToken: '{friendName}',
    node1Title: 'ความเข้ากันได้ของคลื่นมานาที่ไม่คาดฝันใน {cityName}',
    node1Desc:
      'ในการฝึกซ้อมจับคู่ที่ศูนย์ฮันเตอร์ {cityName} เครื่องวัดตรวจพบว่าคลื่นพลังของ {playerName} และ {friendName} มีอัตราการประสาน (Synchronization) สูงผิดปกติ!',
    node2Title: 'การฝึกใช้ทักษะผสาน (Combo Skill) ร่วมกับ {friendName}',
    node2Desc:
      '{playerName} และ {friendName} ใช้เวลาหลังเลิกงานใน {cityName} ฝึกจังหวะการส่งต่อบัฟและสลับตำแหน่งป้องกันจนรู้ใจกันโดยไม่ต้องเอ่ยปาก',
    node3Title: 'ความขัดแย้งเมื่อจังหวะทักษะไม่ตรงกันในสถานการณ์ตึงเครียด',
    node3Desc:
      'ความกดดันจากการสำรวจเกตระดับสูงใน {cityName} ทำให้จังหวะการใช้ทักษะของทั้งคู่คลาดเคลื่อน คุณต้องพูดคุยปรับความเข้าใจกับ {friendName}',
    node4Title: 'การปกป้องชีวิตคู่หูด้วยทักษะทั้งหมดที่มี',
    node4Desc:
      'เมื่อบอสเกตพุ่งเป้าโจมตี {friendName} {playerName} ตัดสินใจรีดเร้นพลังทักษะสนับสนุนและป้องกันออกมาถึงขีดสุดเพื่อคุ้มครองคู่หู!',
    node5Title: 'คู่หูผู้ตื่นพลังไร้พ่ายแห่ง {cityName}',
    node5Desc:
      'สายสัมพันธ์และความเข้าใจในทักษะของกันและกันทำให้ {playerName} และ {friendName} กลายเป็นคู่หูฮันเตอร์ที่ทรงประสิทธิภาพที่สุดใน {cityName}!',
    routeAText: 'ประสานคลื่นพลังรุกเต็มรูปแบบเพื่อเผด็จศึกศัตรูร่วมกับ {friendName}',
    routeBText: 'เชื่อมโยงม่านพลังคุ้มกันและแบ่งปันมานาเพื่อความปลอดภัยของ {friendName}',
    endingAText:
      'ท่าผสานทักษะของคุณและ {friendName} กลายเป็นตำนานบทใหม่ของสมาคมฮันเตอร์แห่ง {cityName}!',
    endingBText:
      'ความเชื่อใจระหว่างคุณและ {friendName} แน่นแฟ้นดุจครอบครัว พร้อมเคียงข้างกันในทุกวิกฤต!',
    flagPrefix: 'p87_partner_sync'
  },
  // 12. SKILL_RELATIONSHIP (Isekai: Summoner Pact & Rival Magic Duel Bond)
  {
    chainId: 'p87_chain_12_arcane_duel_companionship',
    chainName: 'มิตรภาพเหนือคมดาบและพันธะเวทมนตร์',
    world: 'isekai',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 14,
    requiresAwakened: true,
    grantStarterSkillId: 'p87_i_wnd_01',
    grantAdvancedSkillId: 'p87_i_wnd_05',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    node1Title: 'การแลกเปลี่ยนเคล็ดวิชาเวทกับ {rivalName} ใน {cityName}',
    node1Desc:
      'หลังการประลองเวทมนตร์ที่ {cityName} {rivalName} เข้ามาขอแลกเปลี่ยนมุมมองการใช้ทักษะธาตุและทักษะการต่อสู้กับ {playerName}',
    node2Title: 'การค้นพบจุดอ่อนในทักษะของกันและกัน',
    node2Desc:
      'ระหว่างการฝึกซ้อมร่วมกันใน {cityName} {playerName} สังเกตเห็นจังหวะหน่วงในทักษะของ {rivalName} และต้องตัดสินใจว่าจะช่วยชี้แนะหรือไม่',
    node3Title: 'ภารกิจคุ้มกันขบวนเวทมนตร์ร่วมกับ {rivalName}',
    node3Desc:
      'กิลด์แห่ง {cityName} มอบหมายให้ {playerName} และ {rivalName} ออกปฏิบัติภารกิจคู่กัน ทักษะของทั้งสองต้องสอดประสานเพื่อรับมือฝูงมอนสเตอร์บิน',
    node4Title: 'การช่วยเหลือ {rivalName} จากอาการมานาปั่นป่วน',
    node4Desc:
      'เมื่อ {rivalName} ฝืนใช้เวทใหญ่จนมานาตีกลับ {playerName} ต้องใช้ทักษะควบคุมมานาของตนเข้าช่วยปรับสมดุลให้ทันเวลา!',
    node5Title: 'คำมั่นสัญญาแห่งสองยอดฝีมือแห่ง {cityName}',
    node5Desc:
      'จากคู่แข่งที่เคยห้ำหั่นกัน บัดนี้ {playerName} และ {rivalName} ต่างยอมรับในทักษะของกันและกันและกลายเป็นสหายร่วมรบคนสำคัญใน {cityName}!',
    routeAText: 'ร่วมกันคิดค้นทักษะเวทผสานบทใหม่ที่ไม่เคยมีใครทำได้มาก่อน',
    routeBText: 'ให้คำมั่นสัญญาว่าจะคอยผลักดันความชำนาญทักษะของกันและกันไปตลอดชีวิต',
    endingAText:
      'คุณและ {rivalName} ร่วมกันสร้างสรรค์ศาสตร์เวทประสานที่โด่งดังไปทั่ว {kingdomName}!',
    endingBText:
      'มิตรภาพระหว่างคุณและ {rivalName} กลายเป็นแรงผลักดันให้ทั้งคู่ก้าวสู่จุดสูงสุดของสายวิชา!',
    flagPrefix: 'p87_rival_skill_bond'
  }
];

function buildPhase87ChainEvents(): GameEventDefinition[] {
  const events: GameEventDefinition[] = [];

  for (const theme of PHASE87_CHAIN_THEMES) {
    const stepTitles = [
      theme.node1Title,
      theme.node2Title,
      theme.node3Title,
      theme.node4Title,
      theme.node5Title
    ];
    const stepDescs = [
      theme.node1Desc,
      theme.node2Desc,
      theme.node3Desc,
      theme.node4Desc,
      theme.node5Desc
    ];

    for (let step = 1; step <= 5; step++) {
      const id = `${theme.chainId}_step_${step}`;
      const nextId = step < 5 ? `${theme.chainId}_step_${step + 1}` : undefined;
      const prevFlag = step > 1 ? `${theme.flagPrefix}_step_${step - 1}_done` : undefined;
      const curFlag = `${theme.flagPrefix}_step_${step}_done`;

      const prerequisiteFlags: string[] = [];
      if (prevFlag) prerequisiteFlags.push(prevFlag);
      if (theme.requiresAwakened && theme.world === 'hunter') {
        prerequisiteFlags.push('hunter_awakened');
      }

      const forbiddenFlags: string[] = [curFlag];
      if (!theme.requiresAwakened && theme.world === 'hunter' && step === 1) {
        forbiddenFlags.push('hunter_awakened');
      }

      const grantSkillThisStep =
        step === 1
          ? theme.grantStarterSkillId
          : step === 5
          ? theme.grantAdvancedSkillId
          : theme.grantStarterSkillId;

      const setFlagsA = [curFlag, `${theme.flagPrefix}_route_a`];
      const setFlagsB = [curFlag, `${theme.flagPrefix}_route_b`];
      if (theme.chainId === 'p87_chain_01_late_awakening_spark' && step >= 3) {
        setFlagsA.push('hunter_awakened', 'late_awakening_triggered');
        setFlagsB.push('hunter_awakened', 'late_awakening_triggered');
      }

      const stepMinAgeYears = theme.minAgeYears + (step - 1);
      events.push({
        id,
        title: `${stepTitles[step - 1]} [บทที่ ${step}/5]`,
        world: theme.world,
        category: theme.eventCategory,
        chainId: theme.chainId,
        chainStep: step,
        minAgeMonths: stepMinAgeYears * 12,
        maxAgeMonths: 90 * 12 + 11,
        descriptionTemplate: stepDescs[step - 1],
        requirements: {
          minAgeMonths: stepMinAgeYears * 12,
          maxAgeMonths: 90 * 12 + 11,
          minAgeYears: stepMinAgeYears,
          prerequisiteFlags: prerequisiteFlags.length > 0 ? prerequisiteFlags : undefined,
          forbiddenFlags
        },
        weight: step === 1 ? 30 : 90,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        tags: ['phase87', 'power_chain', theme.categoryGroup.toLowerCase(), theme.chainId],
        choices: [
          {
            id: `${id}_c1`,
            text:
              step === 5
                ? `${theme.routeAText} (บทสรุปสายรุก/ทะลวงขีดจำกัด)`
                : `${theme.routeAText} (มุ่งเน้นอานุภาพและความชำนาญเชิงรุก)`,
            difficulty: 20 + step * 5,
            primaryStat: 'mana',
            secondaryStat: 'sense',
            shortTermPreview:
              step === 5
                ? 'สำเร็จขั้นสูงสุดของสายวิชาและปลดล็อกทักษะขั้นสูง'
                : 'เพิ่มความชำนาญทักษะ (Mastery) และส่งผลต่อบทถัดไป',
            longTermPreview: nextId
              ? 'เชื่อมโยงสู่เหตุการณ์ต่อเนื่องในอีกไม่กี่เดือนข้างหน้า'
              : 'จารึกเป็นจุดเปลี่ยนสำคัญของเส้นทางพลัง',
            successOutcome: {
              statChanges: {
                mana: 3 + step,
                sense: 2 + Math.floor(step / 2),
                str: 2,
                fame: step === 5 ? 8 : 2,
                mood: 5
              },
              grantSkillId: grantSkillThisStep,
              grantSkillExp: step === 5 ? 65 : 35,
              setFlags: setFlagsA,
              npcEffects: {
                role: theme.npcRole,
                affectionDelta: 4 + step,
                trustDelta: 3 + step,
                memoryNote: `ร่วมผ่านเหตุการณ์ ${theme.chainName} บทที่ ${step}`
              },
              scheduleConsequence: nextId
                ? {
                    delayMonths: 12,
                    description: `ผลลัพธ์ต่อเนื่องจาก ${theme.chainName} (บทที่ ${step + 1})`,
                    forcedEventId: nextId
                  }
                : undefined,
              narrativeText:
                step === 5
                  ? theme.endingAText
                  : `คุณตัดสินใจเลือกแนวทางรุกใน ${theme.chainName} บทที่ ${step} ความชำนาญทักษะของคุณพัฒนาขึ้นอย่างเห็นได้ชัด!`
            },
            failureOutcome: {
              statChanges: {
                hp: -6,
                stress: 5,
                mana: 2,
                sense: 2
              },
              grantSkillId: grantSkillThisStep,
              grantSkillExp: 20,
              setFlags: setFlagsA,
              scheduleConsequence: nextId
                ? {
                    delayMonths: 12,
                    description: `ผลลัพธ์ต่อเนื่องจาก ${theme.chainName} (บทที่ ${step + 1})`,
                    forcedEventId: nextId
                  }
                : undefined,
              narrativeText:
                step === 5
                  ? `${theme.endingAText} แม้ต้องแลกมาด้วยความเหนื่อยล้าอย่างหนักก็ตาม`
                  : `แม้การฝึกและตัดสินใจในบทที่ ${step} จะเผชิญอุปสรรค แต่คุณก็ได้เรียนรู้ข้อจำกัดสำคัญของทักษะเพื่อก้าวต่อไป`
            }
          },
          {
            id: `${id}_c2`,
            text:
              step === 5
                ? `${theme.routeBText} (บทสรุปสายสมดุล/ความเสถียร)`
                : `${theme.routeBText} (มุ่งเน้นความเสถียรและลดความเสี่ยง)`,
            difficulty: 12 + step * 2,
            primaryStat: 'int',
            secondaryStat: 'vit',
            shortTermPreview:
              step === 5
                ? 'สำเร็จวิชาสายสมดุลอย่างมั่นคงและได้รับความเชื่อมั่น'
                : 'พัฒนาทักษะอย่างเป็นระบบด้วยความเสี่ยงต่ำกว่าสายรุก',
            longTermPreview: nextId
              ? 'ดำเนินเนื้อเรื่องสายความเสถียรสู่บทถัดไป'
              : 'สร้างรากฐานทักษะที่มั่นคงระยะยาว',
            successOutcome: {
              statChanges: {
                int: 3,
                vit: 2,
                mana: 2 + Math.floor(step / 2),
                mood: 4,
                stress: -4
              },
              grantSkillId: grantSkillThisStep,
              grantSkillExp: step === 5 ? 55 : 28,
              setFlags: setFlagsB,
              npcEffects: {
                role: theme.npcRole,
                affectionDelta: 5,
                trustDelta: 5,
                memoryNote: `ประทับใจในความรอบคอบของคุณใน ${theme.chainName} บทที่ ${step}`
              },
              scheduleConsequence: nextId
                ? {
                    delayMonths: 12,
                    description: `ผลลัพธ์ต่อเนื่องจาก ${theme.chainName} (บทที่ ${step + 1})`,
                    forcedEventId: nextId
                  }
                : undefined,
              narrativeText:
                step === 5
                  ? theme.endingBText
                  : `คุณเลือกประคองจังหวะและวางรากฐานทักษะอย่างรอบคอบในบทที่ ${step} เตรียมพร้อมสำหรับก้าวต่อไป`
            },
            failureOutcome: {
              statChanges: {
                int: 1,
                stress: 2
              },
              grantSkillId: grantSkillThisStep,
              grantSkillExp: 15,
              setFlags: setFlagsB,
              scheduleConsequence: nextId
                ? {
                    delayMonths: 12,
                    description: `ผลลัพธ์ต่อเนื่องจาก ${theme.chainName} (บทที่ ${step + 1})`,
                    forcedEventId: nextId
                  }
                : undefined,
              narrativeText:
                step === 5
                  ? `${theme.endingBText} แม้จะต้องใช้สมาธิและเวลาปรับจูนมากกว่าที่วางแผนไว้`
                  : `การควบคุมจังหวะในบทที่ ${step} ยังติดขัดเล็กน้อย แต่คุณได้เก็บเกี่ยวพื้นฐานสำคัญไว้พร้อมสำหรับก้าวต่อไป`
            }
          }
        ]
      });
    }
  }

  return events;
}

interface StandaloneSkillEventSeed {
  id: string;
  title: string;
  world: WorldType | 'common';
  categoryGroup: Phase87EventCategoryGroup;
  eventCategory: EventCategory;
  minAgeYears: number;
  requiresAwakened: boolean;
  skillIdA: string;
  skillIdB: string;
  desc: string;
  choiceAText: string;
  choiceBText: string;
  outcomeAText: string;
  outcomeBText: string;
  grantAwakeningOnSuccess?: boolean;
}

const STANDALONE_SEEDS: StandaloneSkillEventSeed[] = [
  // ============================================================================
  // CATEGORY 1: AWAKENING_DISCOVERY (5 standalone + 10 chain nodes = 15 total)
  // ============================================================================
  {
    id: 'p87_ev_awk_01',
    title: 'การตรวจวัดคลื่นความถี่อีเธอร์เฉพาะทาง',
    world: 'hunter',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 13,
    requiresAwakened: true,
    skillIdA: 'p87_h_res_01',
    skillIdB: 'p87_h_det_01',
    desc: 'ศูนย์วิจัยสมาคมฮันเตอร์แห่ง {cityName} เชิญ {playerName} เข้ารับการวัดสเปกตรัมพลังตื่นรู้เชิงลึก เพื่อระบุความถนัดของทักษะประจำสายพลัง',
    choiceAText: 'ทดสอบการส่งคลื่นสั่นพ้องความถี่สูงลงสู่อาวุธทดสอบ',
    choiceBText: 'ทดสอบการแผ่เรดาร์มานาตรวจจับวัตถุในห้องมืด',
    outcomeAText: 'เครื่องวัดยืนยันว่าคุณมีความเข้ากันได้สูงกับทักษะสายคลื่นสั่นพ้องและพลังโจมตีทะลวง!',
    outcomeBText: 'เครื่องวัดยืนยันว่าประสาทสัมผัสและการตรวจจับมานาของคุณเฉียบคมเหนือค่าเฉลี่ย!'
  },
  {
    id: 'p87_ev_awk_02',
    title: 'ปฏิกิริยาตื่นรู้เฉียบพลันในเขตภัยพิบัติเกต',
    world: 'hunter',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 16,
    requiresAwakened: false,
    skillIdA: 'p87_h_def_01',
    skillIdB: 'p87_h_spd_01',
    desc: 'ขณะเกิดเหตุฉุกเฉินเกตรั่วไหลใกล้สถานีขนส่ง {cityName} แรงกดดันมหาศาลบีบให้ร่างกายของ {playerName} ตอบสนองเพื่อเอาชีวิตรอด!',
    choiceAText: 'ตั้งสติเกร็งมวลร่างกายต้านรับแรงกระแทกเพื่อปกป้องผู้คนรอบข้าง',
    choiceBText: 'รีดเร้นความเร็วพุ่งตัวพริบตาพาผู้บาดเจ็บออกจากรัศมีระเบิด',
    outcomeAText: 'แก่นพลังในร่างของคุณตื่นขึ้นพร้อมผิวหนังเกราะอีเธอร์ที่แข็งแกร่งดุจเหล็กกล้า!',
    outcomeBText: 'แก่นพลังในร่างของคุณตื่นขึ้นพร้อมความเร็วเหนือมนุษย์และก้าวพริบตาฉับพลัน!',
    grantAwakeningOnSuccess: true
  },
  {
    id: 'p87_ev_awk_03',
    title: 'การค้นพบธาตุแฝงในหอสมุดเวทมนตร์หลวง',
    world: 'isekai',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 12,
    requiresAwakened: true,
    skillIdA: 'p87_i_wat_01',
    skillIdB: 'p87_i_ear_01',
    desc: 'ลูกแก้ววัดธาตุในหอสมุดแห่ง {cityName} ส่องประกายตอบรับมานาของ {playerName} เผยให้เห็นศักยภาพในการควบคุมเวทธาตุแขนงใหม่',
    choiceAText: 'ฝึกควบแน่นไอน้ำในอากาศให้กลายเป็นศรน้ำแข็งคมกริบ',
    choiceBText: 'ฝึกดึงพลังจากผืนดินสร้างกำแพงศิลาป้องกันตัว',
    outcomeAText: 'คุณค้นพบพรสวรรค์ในการควบคุมความเย็นและกระแสน้ำอย่างน่าทึ่ง!',
    outcomeBText: 'คุณค้นพบความเชื่อมโยงกับผืนปฐพีและสามารถสร้างเกราะศิลาได้อย่างมั่นคง!'
  },
  {
    id: 'p87_ev_awk_04',
    title: 'เสียงกระซิบจากมิติอัญเชิญโบราณ',
    world: 'hunter',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'awakening',
    minAgeYears: 14,
    requiresAwakened: true,
    skillIdA: 'p87_h_sum_01',
    skillIdB: 'p87_h_ano_01',
    desc: 'ระหว่างทำสมาธิเดินมานาใน {cityName} {playerName} สัมผัสได้ถึงรอยต่อมิติขนาดเล็กที่เชื่อมโยงกับสิ่งมีชีวิตวิญญาณ',
    choiceAText: 'หยดมานาทำพันธสัญญาอัญเชิญหมาป่าเงาออกมารับใช้',
    choiceBText: 'ศึกษาโครงสร้างมิติเพื่อเรียนรู้ทักษะลบล้างแรงเฉื่อยและบิดเบือนพื้นที่',
    outcomeAText: 'หมาป่าเงาอีเธอร์ก้าวออกมาจากเงาของคุณในฐานะอสูรรับใช้คู่ใจตัวแรก!',
    outcomeBText: 'คุณค้นพบทักษะพลังพิเศษนอกตำราที่สามารถบิดเบือนกฎฟิสิกส์รอบตัวได้!'
  },
  {
    id: 'p87_ev_awk_05',
    title: 'การตื่นรู้ของสัญชาตญาณการเอาชีวิตรอดของพลเรือน',
    world: 'common',
    categoryGroup: 'AWAKENING_DISCOVERY',
    eventCategory: 'training',
    minAgeYears: 13,
    requiresAwakened: false,
    skillIdA: 'p87_c_cmb_01',
    skillIdB: 'p87_c_cmb_05',
    desc: 'แม้ไม่ได้พึ่งพาปาฏิหาริย์เหนือธรรมชาติ {playerName} ก็ค้นพบว่าร่างกายและไหวพริบของมนุษย์สามารถฝึกฝนจนรับมืออันตรายใน {cityName} ได้',
    choiceAText: 'ฝึกฝนทักษะการต่อสู้ระยะประชิดและการปลดอาวุธด้วยมือเปล่า',
    choiceBText: 'เรียนรู้ทักษะการปฐมพยาบาลสนามและการห้ามเลือดฉุกเฉิน',
    outcomeAText: 'คุณค้นพบความถนัดในศิลปะการป้องกันตัวที่เฉียบขาดและใช้งานได้จริง!',
    outcomeBText: 'คุณเชี่ยวชาญการปฐมพยาบาลภาคสนามที่สามารถช่วยชีวิตตนเองและผู้อื่นได้ในยามคับขัน!'
  },

  // ============================================================================
  // CATEGORY 2: SKILL_TRAINING (15 standalone + 10 chain nodes = 25 total)
  // ============================================================================
  {
    id: 'p87_ev_trn_01',
    title: 'ค่ายฝึกเกราะปราการและการดึงความสนใจมอนสเตอร์',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_def_02',
    skillIdB: 'p87_h_def_03',
    desc: 'ครูฝึกสายแทงก์แห่งสมาคม {cityName} เปิดคอร์สฝึกการตั้งโล่รับแรงกระแทกและการปล่อยคลื่นมานาดึงความสนใจศัตรู',
    choiceAText: 'ฝึกตั้งปราการโล่อีเธอร์รับแรงปะทะหนักต่อเนื่อง',
    choiceBText: 'ฝึกคำรามอัดคลื่นมานาเพื่อดึงดูดเป้าหมายทั้งหมดมาที่ตนเอง',
    outcomeAText: 'ความชำนาญในการตั้งโล่ป้องกันของคุณเพิ่มขึ้นอย่างมาก!',
    outcomeBText: 'คุณสามารถควบคุมความสนใจของมอนสเตอร์ในสนามรบได้อย่างเด็ดขาด!'
  },
  {
    id: 'p87_ev_trn_02',
    title: 'สนามฝึกซุ่มยิงระยะไกลด้วยกระสุนมานา',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_rng_01',
    skillIdB: 'p87_h_rng_04',
    desc: 'ในสนามยิงปืนและธนูเวทแห่ง {cityName} {playerName} ฝึกอัดพลังงานอีเธอร์เข้าสู่หัวลูกศรและกระสุนเพื่อเพิ่มระยะหวังผล',
    choiceAText: 'ฝึกยิงศรอีเธอร์เจาะเกราะเข้าสู่จุดตายระยะไกล',
    choiceBText: 'ฝึกยิงกระสุนมานาวิถีโค้งติดตามเป้าหมายที่กำลังเคลื่อนที่',
    outcomeAText: 'ความแม่นยำและพลังเจาะทะลวงระยะไกลของคุณพัฒนาขึ้นอย่างก้าวกระโดด!',
    outcomeBText: 'คุณเชี่ยวชาญการควบคุมวิถีกระสุนมานาให้เลี้ยวหลบสิ่งกีดขวางได้!'
  },
  {
    id: 'p87_ev_trn_03',
    title: 'การฝึกควบคุมธาตุสายฟ้าและพายุในหุบเขา',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_elm_03',
    skillIdB: 'p87_h_elm_04',
    desc: '{playerName} เดินทางไปยังศูนย์ฝึกสภาพอากาศจำลองของ {cityName} เพื่อฝึกควบคุมประจุไฟฟ้าและกระแสลมแรงสูง',
    choiceAText: 'ฝึกปล่อยโซ่สายฟ้าช็อตศัตรูหลายเป้าหมายพร้อมกัน',
    choiceBText: 'ฝึกสร้างใบมีดวายุความเร็วสูงตัดผ่านเป้าหมายระยะกลาง',
    outcomeAText: 'คุณสามารถควบคุมกระแสไฟฟ้าแรงสูงให้ชิ่งโจมตีศัตรูได้อย่างแม่นยำ!',
    outcomeBText: 'ใบมีดสายลมของคุณมีความคมและเสถียรภาพสูงขึ้นมาก!'
  },
  {
    id: 'p87_ev_trn_04',
    title: 'การฝึกอบรมหน่วยแพทย์สนามฮันเตอร์',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_hea_01',
    skillIdB: 'p87_h_hea_03',
    desc: 'โรงพยาบาลฮันเตอร์แห่ง {cityName} จัดการฝึกอบรมการใช้มานาฟื้นฟูเนื้อเยื่อและการถอนพิษมอนสเตอร์ในภาวะวิกฤต',
    choiceAText: 'ฝึกส่งคลื่นแสงเยียวยาสมานบาดแผลฉกรรจ์อย่างรวดเร็ว',
    choiceBText: 'ฝึกสลายพิษและคำสาปในกระแสเลือดด้วยมานาบริสุทธิ์',
    outcomeAText: 'ทักษะการรักษาบาดแผลด้วยพลังตื่นรู้ของคุณมีความรวดเร็วยิ่งขึ้น!',
    outcomeBText: 'คุณเชี่ยวชาญการชำระล้างพิษและสถานะผิดปกติให้เพื่อนร่วมทีม!'
  },
  {
    id: 'p87_ev_trn_05',
    title: 'การฝึกทักษะเสริมพลังและม่านบัฟกลุ่ม',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_sup_01',
    skillIdB: 'p87_h_sup_02',
    desc: '{playerName} เข้าร่วมการฝึกประสานทีมที่สมาคม {cityName} เพื่อเรียนรู้การกระจายออร่าเสริมพละกำลังและความเร็วให้ปาร์ตี้',
    choiceAText: 'ฝึกแผ่ออร่าเสริมพลังโจมตีให้สมาชิกในรัศมี',
    choiceBText: 'ฝึกสร้างสายลมหนุนส่งเพิ่มความคล่องตัวให้ทั้งทีม',
    outcomeAText: 'ออร่าเสริมพลังรบของคุณช่วยยกระดับขีดความสามารถของทีมได้อย่างชัดเจน!',
    outcomeBText: 'ทักษะเร่งความเร็วกลุ่มของคุณมีความเสถียรและประหยัดมานามากขึ้น!'
  },
  {
    id: 'p87_ev_trn_06',
    title: 'การฝึกควบคุมฝูงอสูรรับใช้และโกเลม',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 16,
    requiresAwakened: true,
    skillIdA: 'p87_h_sum_02',
    skillIdB: 'p87_h_sum_04',
    desc: 'ในลานฝึกซัมมอนเนอร์แห่ง {cityName} {playerName} ฝึกการแบ่งสมาธิสั่งการสิ่งอัญเชิญหลายตัวพร้อมกันโดยไม่ให้สายใยมานาขาด',
    choiceAText: 'ฝึกเสริมความแข็งแกร่งให้อัศวินโครงกระดูกและโกเลมแนวหน้า',
    choiceBText: 'ฝึกสั่งการภูตวิญญาณให้คอยสนับสนุนและสอดแนมระยะไกล',
    outcomeAText: 'สิ่งอัญเชิญแนวหน้าของคุณมีพลังรบและความทนทานสูงขึ้นตามระดับ Mastery!',
    outcomeBText: 'การเชื่อมโยงประสาทสัมผัสกับภูตรับใช้ของคุณแนบแน่นและแม่นยำขึ้น!'
  },
  {
    id: 'p87_ev_trn_07',
    title: 'การฝึกตรึงพื้นที่และคลื่นสะกดจิตมอนสเตอร์',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_ctl_01',
    skillIdB: 'p87_h_ctl_02',
    desc: '{playerName} ฝึกการใช้โซ่ตรวนมานาและสนามแรงโน้มถ่วงจำลองใน {cityName} เพื่อหยุดยั้งการเคลื่อนไหวของเป้าหมายที่บ้าคลั่ง',
    choiceAText: 'ฝึกสร้างโซ่ตรวนอีเธอร์พันธนาการเป้าหมายเดี่ยว',
    choiceBText: 'ฝึกแผ่สนามหน่วงความเร็วในพื้นที่แคบ',
    outcomeAText: 'โซ่ตรวนมานาของคุณแข็งแกร่งจนมอนสเตอร์ระดับกลางดิ้นไม่หลุด!',
    outcomeBText: 'คุณสามารถควบคุมจังหวะการเคลื่อนที่ของศัตรูทั้งกลุ่มได้อย่างอยู่หมัด!'
  },
  {
    id: 'p87_ev_trn_08',
    title: 'การฝึกเนตรตรวจจับจุดอ่อนและแกะรอยมานา',
    world: 'hunter',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 14,
    requiresAwakened: true,
    skillIdA: 'p87_h_det_02',
    skillIdB: 'p87_h_det_03',
    desc: 'ในห้องจำลองเขาวงกตมืดของ {cityName} {playerName} ฝึกเพ่งสมาธิไปยังดวงตาและประสาทสัมผัสเพื่อมองทะลุสิ่งลวงตา',
    choiceAText: 'ฝึกเนตรวิเคราะห์จุดตายและรอยต่อเกราะของมอนสเตอร์',
    choiceBText: 'ฝึกแกะรอยคลื่นมานาตกค้างเพื่อค้นหาทางลับและกับดัก',
    outcomeAText: 'คุณสามารถมองเห็นจุดอ่อนของศัตรูได้ภายในไม่กี่วินาทีหลังเริ่มปะทะ!',
    outcomeBText: 'ไม่มีกับดักหรือมอนสเตอร์พรางตัวใดในเกตที่รอดพ้นสายตาของคุณไปได้!'
  },
  {
    id: 'p87_ev_trn_09',
    title: 'การฝึกเวทอัคคีและศรเพลิงระเบิดในหอคอยเวท',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'magic',
    minAgeYears: 12,
    requiresAwakened: true,
    skillIdA: 'p87_i_fir_02',
    skillIdB: 'p87_i_fir_03',
    desc: '{playerName} ฝึกควบคุมเปลวเพลิงเวทมนตร์ในลานหินทนไฟของ {cityName} เพื่อเพิ่มอำนาจการเผาผลาญและความแม่นยำ',
    choiceAText: 'ฝึกสร้างหอกเพลิงทะลวงเกราะความร้อนสูง',
    choiceBText: 'ฝึกสร้างม่านกำแพงอัคคีสกัดกั้นศัตรูรอบทิศทาง',
    outcomeAText: 'หอกเพลิงของคุณมีความร้อนแรงและพุ่งทะลวงเป้าหมายได้อย่างแม่นยำ!',
    outcomeBText: 'คุณสามารถควบคุมรูปร่างของกำแพงเพลิงได้ตามใจนึกโดยไม่ลามใส่พวกเดียวกัน!'
  },
  {
    id: 'p87_ev_trn_10',
    title: 'การฝึกเวทวารีและปราการเหมันต์ริมทะเลสาบ',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'magic',
    minAgeYears: 12,
    requiresAwakened: true,
    skillIdA: 'p87_i_wat_02',
    skillIdB: 'p87_i_wat_04',
    desc: 'ริมทะเลสาบนอกเมือง {cityName} {playerName} ฝึกเปลี่ยนสถานะของน้ำให้กลายเป็นโล่น้ำแข็งและละอองหมอกฟื้นฟู',
    choiceAText: 'ฝึกแช่แข็งพื้นผิวน้ำและตรึงขาศัตรูด้วยคุกน้ำแข็ง',
    choiceBText: 'ฝึกควบแน่นสายน้ำแห่งชีวิตเพื่อชะล้างความเหนื่อยล้า',
    outcomeAText: 'เวทน้ำแข็งของคุณสามารถหยุดยั้งการเคลื่อนไหวของศัตรูได้ในพริบตา!',
    outcomeBText: 'คุณเชี่ยวชาญการใช้เวทวารีเพื่อฟื้นฟูและประคองสติของตนเองในการรบ!'
  },
  {
    id: 'p87_ev_trn_11',
    title: 'การฝึกเวทวายุและอัสนีบาตบนยอดผา',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'magic',
    minAgeYears: 13,
    requiresAwakened: true,
    skillIdA: 'p87_i_wnd_02',
    skillIdB: 'p87_i_wnd_04',
    desc: 'ท่ามกลางลมกรดบนเนินเขาใกล้ {cityName} {playerName} ฝึกดึงกระแสลมและประจุสายฟ้าจากธรรมชาติมาผสานเข้ากับวงเวท',
    choiceAText: 'ฝึกร่ายหอกอัสนีบาตฟาดลงสู่เป้าหมายด้วยความเร็วแสง',
    choiceBText: 'ฝึกสร้างอาภรณ์สายลมห่อหุ้มร่างกายเพื่อเพิ่มความเร็วเคลื่อนที่',
    outcomeAText: 'เวทสายฟ้าของคุณทรงอานุภาพและร่ายได้รวดเร็วยิ่งขึ้น!',
    outcomeBText: 'คุณเคลื่อนไหวได้พลิ้วไหวดุจสายลมยากที่ศัตรูจะโจมตีโดน!'
  },
  {
    id: 'p87_ev_trn_12',
    title: 'การฝึกเวทปฐพีและหอกศิลากลางหุบเขา',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'magic',
    minAgeYears: 13,
    requiresAwakened: true,
    skillIdA: 'p87_i_ear_02',
    skillIdB: 'p87_i_ear_04',
    desc: '{playerName} ฝึกส่งมานาลงสู่ชั้นดินในเขตเหมืองเก่าของ {cityName} เพื่อควบคุมความหนาแน่นของหินและแร่ธาตุ',
    choiceAText: 'ฝึกเสกหนามศิลาพุ่งแทงขึ้นมาจากใต้เท้าศัตรู',
    choiceBText: 'ฝึกหลอมเกราะหินแกรนิตห่อหุ้มร่างกายลดแรงกระแทก',
    outcomeAText: 'คุณสามารถสั่งการผืนดินให้กลายเป็นกับดักหนามศิลาได้ในพริบตา!',
    outcomeBText: 'เกราะปฐพีของคุณแข็งแกร่งทนทานต่อการโจมตีทางกายภาพอย่างยิ่ง!'
  },
  {
    id: 'p87_ev_trn_13',
    title: 'การฝึกเวทอาร์เคนและการถอดรหัสวงเวทโบราณ',
    world: 'isekai',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'magic',
    minAgeYears: 14,
    requiresAwakened: true,
    skillIdA: 'p87_i_arc_02',
    skillIdB: 'p87_i_arc_04',
    desc: 'ในห้องปฏิบัติการเวทแห่ง {cityName} {playerName} ศึกษาการบีบอัดมานาไร้ธาตุและการสลายโครงสร้างเวทของคู่ต่อสู้',
    choiceAText: 'ฝึกยิงศรมานาอาร์เคนความหนาแน่นสูงทะลุเกราะเวท',
    choiceBText: 'ฝึกกางม่านสลายเวท (Counterspell) เพื่อลบล้างคาถาของศัตรู',
    outcomeAText: 'ศรมานาอาร์เคนของคุณมีความเสถียรและเจาะเกราะเวทมนตร์ได้ดีเยี่ยม!',
    outcomeBText: 'คุณสามารถอ่านและตัดวงจรเวทของศัตรูก่อนที่คาถาจะทำงานสมบูรณ์!'
  },
  {
    id: 'p87_ev_trn_14',
    title: 'การฝึกวิชาดาบและการเดินป่าเอาชีวิตรอด',
    world: 'common',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 13,
    requiresAwakened: false,
    skillIdA: 'p87_c_cmb_02',
    skillIdB: 'p87_c_cmb_04',
    desc: '{playerName} เข้ารับการฝึกฝนทักษะการใช้อาวุธพื้นฐานและการดำรงชีพในพื้นที่ทุรกันดารนอกเมือง {cityName}',
    choiceAText: 'ฝึกเพลงดาบและอาวุธระยะประชิดให้แม่นยำและหนักแน่น',
    choiceBText: 'ฝึกการสะกดรอย การพรางตัว และการหาแหล่งน้ำในป่า',
    outcomeAText: 'ทักษะการใช้อาวุธพื้นฐานของคุณเฉียบคมและพึ่งพาได้ในทุกสมรภูมิ!',
    outcomeBText: 'คุณเชี่ยวชาญการเอาชีวิตรอดในพื้นที่อันตรายโดยไม่ต้องพึ่งพาพลังวิเศษ!'
  },
  {
    id: 'p87_ev_trn_15',
    title: 'การฝึกวาทศิลป์และการประเมินค่าสิ่งของ',
    world: 'common',
    categoryGroup: 'SKILL_TRAINING',
    eventCategory: 'training',
    minAgeYears: 14,
    requiresAwakened: false,
    skillIdA: 'p87_c_knw_02',
    skillIdB: 'p87_c_knw_04',
    desc: 'ในย่านการค้าของ {cityName} {playerName} ฝึกฝนทักษะการเจรจาต่อรองและการตรวจสอบคุณภาพวัตถุดิบจากผู้เชี่ยวชาญ',
    choiceAText: 'ฝึกทักษะวาทศิลป์และการโน้มน้าวใจคู่เจรจา',
    choiceBText: 'ฝึกสายตาประเมินมูลค่าแร่ธาตุและอุปกรณ์อย่างแม่นยำ',
    outcomeAText: 'คำพูดและเหตุผลของคุณมีน้ำหนักจนคู่ค้าใน {cityName} ให้ความเชื่อถือ!',
    outcomeBText: 'คุณสามารถแยกแยะของแท้และประเมินราคาสินค้าได้อย่างไม่ผิดพลาด!'
  },

  // ============================================================================
  // CATEGORY 3: SKILL_BREAKTHROUGH (5 standalone + 10 chain nodes = 15 total)
  // ============================================================================
  {
    id: 'p87_ev_brk_01',
    title: 'วินาทีทะลวงขีดจำกัด: คลื่นสั่นพ้องสูญญากาศ',
    world: 'hunter',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'dungeon',
    minAgeYears: 17,
    requiresAwakened: true,
    skillIdA: 'p87_h_res_06',
    skillIdB: 'p87_h_res_08',
    desc: 'ท่ามกลางการต่อสู้ที่ดุเดือดในเกตระดับสูงแห่ง {cityName} ความเข้าใจในทักษะคลื่นสั่นพ้องของ {playerName} พุ่งถึงจุดสูงสุดจนเกิดการวิวัฒนาการ!',
    choiceAText: 'ควบแน่นคลื่นสั่นสะเทือนจนเกิดคมดาบสูญญากาศผ่าอากาศ',
    choiceBText: 'ปล่อยคลื่นโซนิคกัมปนาทสั่นสะเทือนทำลายอวัยวะภายในของบอส',
    outcomeAText: 'ทักษะของคุณวิวัฒนาการสู่คมตัดสูญญากาศที่ฟาดฟันศัตรูได้จากระยะไกล!',
    outcomeBText: 'ทักษะของคุณวิวัฒนาการสู่คลื่นสั่นพ้องทำลายล้างที่ทะลวงทุกเกราะป้องกัน!'
  },
  {
    id: 'p87_ev_brk_02',
    title: 'การหลอมรวมกายาเหล็กไหลและปราการอมตะ',
    world: 'hunter',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'dungeon',
    minAgeYears: 17,
    requiresAwakened: true,
    skillIdA: 'p87_h_phy_07',
    skillIdB: 'p87_h_def_07',
    desc: 'เมื่อต้องยืนหยัดรับการโจมตีของฝูงมอนสเตอร์ใน {cityName} เพียงลำพัง ทักษะกายภาพและการป้องกันของ {playerName} ก้าวข้ามสู่ขั้นวิวัฒนาการ!',
    choiceAText: 'เร่งการทำงานของกล้ามเนื้ออีเธอร์สู่สภาวะราชันย์ศึกไร้พ่าย',
    choiceBText: 'กางโดมปราการเอจิสสะท้อนแรงกระแทกทั้งหมดกลับคืนสู่ศัตรู',
    outcomeAText: 'พละกำลังกายภาพของคุณทะลวงขีดจำกัดสู่ระดับยอดมนุษย์ผู้ตื่นพลัง!',
    outcomeBText: 'ปราการป้องกันของคุณวิวัฒนาการสู่โล่สะท้อนสมบูรณ์แบบ!'
  },
  {
    id: 'p87_ev_brk_03',
    title: 'การบรรลุศาสตร์อัญเชิญราชันย์อสูรมิติ',
    world: 'hunter',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'awakening',
    minAgeYears: 18,
    requiresAwakened: true,
    skillIdA: 'p87_h_sum_07',
    skillIdB: 'p87_h_sum_09',
    desc: 'สายใยมานาระหว่าง {playerName} และมิติอัญเชิญใน {cityName} พัฒนาจนถึงระดับสูงสุด เปิดประตูสู่อสูรรับใช้ระดับขุนพล!',
    choiceAText: 'อัญเชิญขุนพลอัศวินทมิฬออกมานำทัพสิ่งอัญเชิญ',
    choiceBText: 'อัญเชิญมังกรวิญญาณอีเธอร์ออกมาถล่มแนวหน้าของศัตรู',
    outcomeAText: 'ขุนพลอัศวินทมิฬปรากฏกายพร้อมออร่าแม่ทัพที่เสริมพลังให้ซัมมอนทุกตัว!',
    outcomeBText: 'มังกรวิญญาณอีเธอร์คำรามกึกก้อง มอบพลังรบเสริมอันมหาศาลให้แก่คุณ!'
  },
  {
    id: 'p87_ev_brk_04',
    title: 'การตรัสรู้มหาเวทเพลิงสุริยันและเหมันต์นิรันดร์',
    world: 'isekai',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'magic',
    minAgeYears: 17,
    requiresAwakened: true,
    skillIdA: 'p87_i_fir_07',
    skillIdB: 'p87_i_wat_07',
    desc: 'ความชำนาญเวทธาตุของ {playerName} ใน {cityName} ก้าวสู่ระดับปรมาจารย์ สามารถเปลี่ยนโครงสร้างมานาในบรรยากาศให้กลายเป็นมหาเวทได้!',
    choiceAText: 'วิวัฒนาการเวทไฟสู่ลูกไฟสุริยันที่เผาผลาญทุกสรรพสิ่ง',
    choiceBText: 'วิวัฒนาการเวทน้ำแข็งสู่พายุเหมันต์เยือกแข็งระดับศูนย์สัมบูรณ์',
    outcomeAText: 'คุณบรรลุมหาเวทอัคคีระดับสูงที่มีอานุภาพทำลายล้างเทียบเท่าภัยพิบัติ!',
    outcomeBText: 'คุณบรรลุมหาเวทเหมันต์ที่สามารถแช่แข็งสมรภูมิทั้งผืนได้ในการร่ายครั้งเดียว!'
  },
  {
    id: 'p87_ev_brk_05',
    title: 'การหลอมรวมทักษะสามัญสู่ขั้นปรมาจารย์ยุทธ์',
    world: 'common',
    categoryGroup: 'SKILL_BREAKTHROUGH',
    eventCategory: 'training',
    minAgeYears: 18,
    requiresAwakened: false,
    skillIdA: 'p87_c_cmb_06',
    skillIdB: 'p87_c_knw_06',
    desc: 'จากการสั่งสมประสบการณ์จริงนับครั้งไม่ถ้วนใน {cityName} ทักษะสามัญของ {playerName} ถูกขัดเกลาจนก้าวสู่ระดับสุดยอดฝีมือ!',
    choiceAText: 'หลอมรวมทุกกระบวนท่าสู่สัญชาตญาณการต่อสู้ไร้รูปแบบ',
    choiceBText: 'ยกระดับทักษะการบัญชาการและภาวะผู้นำสู่ระดับแม่ทัพใหญ่',
    outcomeAText: 'แม้ใช้เพียงทักษะการต่อสู้ของมนุษย์ แต่ความเฉียบคมของคุณก็เทียบชั้นยอดฝีมือผู้มีพลังพิเศษได้!',
    outcomeBText: 'ภาวะผู้นำและกลยุทธ์ของคุณสามารถพลิกสถานการณ์ของทั้งกองกำลังใน {cityName}!'
  },

  // ============================================================================
  // CATEGORY 4: SKILL_LIMITATION (5 standalone + 10 chain nodes = 15 total)
  // ============================================================================
  {
    id: 'p87_ev_lim_01',
    title: 'ข้อจำกัดของทักษะระยะประชิดต่อศัตรูบินได้',
    world: 'hunter',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'dungeon',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_h_rng_02',
    skillIdB: 'p87_h_ctl_04',
    desc: 'ในการสำรวจเกตพื้นที่เปิดของ {cityName} ฝูงมอนสเตอร์มีปีกบินโฉบโจมตีจากระยะสูงที่ทักษะระยะประชิดของ {playerName} เอื้อมไม่ถึง!',
    choiceAText: 'ปรับใช้ทักษะขว้างซัดอาวุธอัดมานาเพื่อสอยเป้าหมายกลางอากาศ',
    choiceBText: 'ใช้คลื่นแรงดึงดูดหรือตาข่ายมานาดึงศัตรูให้ร่วงลงสู่พื้นดิน',
    outcomeAText: 'คุณเรียนรู้วิธีชดเชยข้อจำกัดระยะโจมตีด้วยการผสานทักษะโจมตีระยะไกล!',
    outcomeBText: 'คุณค้นพบวิธีใช้ทักษะควบคุมพื้นที่เพื่อบังคับให้ศัตรูลงมาสู้ในระยะที่คุณถนัด!'
  },
  {
    id: 'p87_ev_lim_02',
    title: 'วิกฤตมานาเหือดแห้งกลางดันเจี้ยนลึก',
    world: 'isekai',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'dungeon',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_i_arc_03',
    skillIdB: 'p87_c_cmb_03',
    desc: 'การใช้เวทใหญ่ต่อเนื่องทำให้มานาของ {playerName} ลดต่ำจนถึงขีดอันตรายในดันเจี้ยนใกล้ {cityName} ทำให้ไม่สามารถร่ายเวทหลักได้ชั่วคราว!',
    choiceAText: 'ใช้ทักษะดูดซับละอองมานาจากบรรยากาศเพื่อฟื้นฟูแก่นเวทฉุกเฉิน',
    choiceBText: 'สลับมาใช้อาวุธกายภาพและทักษะการหลบหลีกประคองตัวจนกว่ามานาจะฟื้น',
    outcomeAText: 'คุณเชี่ยวชาญการบริหารและดึงมานาสำรองมาใช้ในยามคับขัน!',
    outcomeBText: 'ทักษะการต่อสู้กายภาพช่วยชีวิตคุณไว้ในยามที่เวทมนตร์ถูกจำกัดการใช้งาน!'
  },
  {
    id: 'p87_ev_lim_03',
    title: 'เขตปลอดมานาและเครื่องรบกวนคลื่นอีเธอร์',
    world: 'hunter',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'random_life',
    minAgeYears: 16,
    requiresAwakened: true,
    skillIdA: 'p87_c_cmb_01',
    skillIdB: 'p87_c_knw_01',
    desc: 'ในเขตความมั่นคงสูงของ {cityName} มีการติดตั้งคลื่นรบกวนอีเธอร์ทำให้ทักษะผู้ตื่นพลังทำงานได้เพียงครึ่งเดียวเมื่อเกิดเหตุจลาจล!',
    choiceAText: 'พึ่งพาทักษะการต่อสู้มือเปล่าและพละกำลังพื้นฐานเข้าคลี่คลายเหตุการณ์',
    choiceBText: 'ใช้ทักษะการวางแผนยุทธวิธีและอาศัยสภาพแวดล้อมให้เป็นประโยชน์',
    outcomeAText: 'คุณพิสูจน์ให้เห็นว่าแม้พลังพิเศษจะถูกจำกัด ทักษะการต่อสู้พื้นฐานของคุณก็ยังเฉียบขาด!',
    outcomeBText: 'การอ่านสถานการณ์อย่างเยือกเย็นช่วยให้คุณผ่านพ้นวิกฤตในเขตจำกัดพลังได้อย่างปลอดภัย!'
  },
  {
    id: 'p87_ev_lim_04',
    title: 'ผลข้างเคียงของทักษะบิดเบือนมิติและเวลา',
    world: 'hunter',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'health',
    minAgeYears: 17,
    requiresAwakened: true,
    skillIdA: 'p87_h_ano_03',
    skillIdB: 'p87_h_hea_04',
    desc: 'การฝึกใช้ทักษะสายพลังพิเศษหายาก (Unique & Anomalous) ใน {cityName} สร้างภาระหนักต่อระบบประสาทและการรับรู้ของ {playerName}',
    choiceAText: 'กำหนดขอบเขตเวลาใช้งานทักษะอย่างเคร่งครัดเพื่อไม่ให้สมองรับภาระเกินไป',
    choiceBText: 'ฝึกทักษะฟื้นฟูจิตใจและสมาธิเพื่อลดอาการเวียนศีรษะหลังใช้พลัง',
    outcomeAText: 'คุณสามารถควบคุมระยะเวลาการใช้พลังพิเศษได้อย่างปลอดภัยและแม่นยำ!',
    outcomeBText: 'จิตใจและระบบประสาทของคุณแข็งแกร่งขึ้นจนทนทานต่อแรงสะท้อนของพลังมิติ!'
  },
  {
    id: 'p87_ev_lim_05',
    title: 'การแพ้ทางธาตุในศึกประลองเวทมนตร์',
    world: 'isekai',
    categoryGroup: 'SKILL_LIMITATION',
    eventCategory: 'magic',
    minAgeYears: 14,
    requiresAwakened: true,
    skillIdA: 'p87_i_arc_05',
    skillIdB: 'p87_i_ear_03',
    desc: 'ในการประลองเวทที่ {cityName} คู่ต่อสู้ของ {playerName} ใช้เวทธาตุที่ข่มทางธาตุหลักของคุณโดยตรง ทำให้พลังโจมตีลดลงอย่างมาก!',
    choiceAText: 'ผสานเวทอาร์เคนไร้ธาตุเคลือบชั้นนอกเพื่อทะลวงการแพ้ทางธาตุ',
    choiceBText: 'ใช้เวทปฐพีเปลี่ยนแปลงสภาพสนามประลองเพื่อตัดความได้เปรียบของคู่ต่อสู้',
    outcomeAText: 'คุณค้นพบวิธีใช้มานาไร้ธาตุเพื่อก้าวข้ามข้อจำกัดเรื่องการแพ้ทางธาตุได้สำเร็จ!',
    outcomeBText: 'ความเข้าใจในการดัดแปลงสภาพแวดล้อมช่วยให้คุณพลิกชนะคู่ต่อสู้ที่ชนะทางธาตุได้!'
  },

  // ============================================================================
  // CATEGORY 5: SKILL_CAREER (5 standalone + 10 chain nodes = 15 total)
  // ============================================================================
  {
    id: 'p87_ev_car_01',
    title: 'ภารกิจว่าจ้างพิเศษสำหรับผู้เชี่ยวชาญทักษะตรวจจับ',
    world: 'hunter',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 16,
    requiresAwakened: true,
    skillIdA: 'p87_h_det_04',
    skillIdB: 'p87_h_det_06',
    desc: 'ฝ่ายสำรวจทรัพยากรของสมาคมฮันเตอร์ {cityName} ว่าจ้าง {playerName} ให้ใช้ทักษะตรวจจับสแกนหาสายแร่หินเวทบริสุทธิ์ในเกตที่เพิ่งเปิดใหม่',
    choiceAText: 'ใช้คลื่นโซนาร์มานาสแกนหาจุดที่มีความหนาแน่นของแร่สูงสุด',
    choiceBText: 'ใช้เนตรตรวจจับวิเคราะห์ความปลอดภัยของโพรงถ้ำก่อนให้ทีมขุดเจาะเข้าพื้นที่',
    outcomeAText: 'คุณค้นพบสายแร่หินเวทเกรดพรีเมียมและได้รับส่วนแบ่งค่าตอบแทนก้อนโต!',
    outcomeBText: 'การประเมินความปลอดภัยที่แม่นยำของคุณทำให้สมาคมมอบโบนัสและแต้มผลงานพิเศษให้!'
  },
  {
    id: 'p87_ev_car_02',
    title: 'หน่วยแพทย์ฉุกเฉินประจำกิลด์แนวหน้า',
    world: 'hunter',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 16,
    requiresAwakened: true,
    skillIdA: 'p87_h_hea_02',
    skillIdB: 'p87_h_hea_05',
    desc: 'กิลด์ชั้นนำใน {cityName} เสนอค่าตอบแทนพิเศษให้ {playerName} เข้าร่วมทีมสนับสนุนการแพทย์ในการเคลียร์เกตระดับกลาง',
    choiceAText: 'ใช้ทักษะรักษาฟื้นฟูแนวหน้าอย่างต่อเนื่องตลอดการปะทะ',
    choiceBText: 'กางม่านพลังฟื้นฟูและป้องกันอาการบาดเจ็บสาหัสให้สมาชิกหลัก',
    outcomeAText: 'ทักษะการรักษาของคุณทำให้ทีมเรดผ่านเกตโดยไม่มีผู้เสียชีวิต ได้รับทั้งเงินและชื่อเสียง!',
    outcomeBText: 'กิลด์ประทับใจในม่านพลังคุ้มครองของคุณและขึ้นบัญชีคุณเป็นผู้เชี่ยวชาญระดับสูง!'
  },
  {
    id: 'p87_ev_car_03',
    title: 'งานว่าจ้างจอมเวทควบคุมสภาพอากาศและผลผลิต',
    world: 'isekai',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_i_wat_03',
    skillIdB: 'p87_i_ear_05',
    desc: 'สภาเกษตรกรรมและกิลด์การค้าแห่ง {cityName} ว่าจ้างผู้เชี่ยวชาญเวทธาตุให้ช่วยฟื้นฟูพื้นที่เพาะปลูกสมุนไพรเวทมนตร์',
    choiceAText: 'ใช้เวทวารีสร้างสายฝนละอองมานาหล่อเลี้ยงแปลงสมุนไพร',
    choiceBText: 'ใช้เวทปฐพีปรับสภาพแร่ธาตุในดินให้เหมาะแก่การเติบโตของพืชเวท',
    outcomeAText: 'สมุนไพรเวทงอกงามสมบูรณ์ คุณได้รับค่าจ้างและส่วนแบ่งโพชั่นจากกิลด์!',
    outcomeBText: 'ความเชี่ยวชาญเวทปฐพีของคุณสร้างรายได้มั่นคงและชื่อเสียงในสภาเมือง {cityName}!'
  },
  {
    id: 'p87_ev_car_04',
    title: 'ที่ปรึกษายุทธวิธีและครูฝึกประจำค่ายทหาร',
    world: 'common',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 17,
    requiresAwakened: false,
    skillIdA: 'p87_c_cmb_02',
    skillIdB: 'p87_c_knw_01',
    desc: 'กองกำลังป้องกันเมือง {cityName} เชิญ {playerName} ไปเป็นครูฝึกพิเศษเพื่อถ่ายทอดทักษะการต่อสู้และการจัดรูปขบวนรบ',
    choiceAText: 'สาธิตและฝึกสอนทักษะการใช้อาวุธและการตั้งรับระยะประชิด',
    choiceBText: 'บรรยายและจำลองแผนกลยุทธ์การรับมือเหตุฉุกเฉินในเขตเมือง',
    outcomeAText: 'ทหารยามแห่ง {cityName} มีทักษะการรบดีขึ้นและมอบค่าตอบแทนครูฝึกพิเศษให้คุณ!',
    outcomeBText: 'แผนยุทธวิธีของคุณได้รับการนำไปใช้จริงในระบบป้องกันเมือง {cityName}!'
  },
  {
    id: 'p87_ev_car_05',
    title: 'ผู้ประเมินราคาหินเวทและโบราณวัตถุแห่งสมาคม',
    world: 'common',
    categoryGroup: 'SKILL_CAREER',
    eventCategory: 'career',
    minAgeYears: 16,
    requiresAwakened: false,
    skillIdA: 'p87_c_knw_03',
    skillIdB: 'p87_c_knw_04',
    desc: 'โรงประมูลประจำ {cityName} ต้องการผู้เชี่ยวชาญที่มีทักษะความรู้และการประเมินค่ามาตรวจสอบล็อตสินค้าหายากจากดันเจี้ยน',
    choiceAText: 'ใช้ทักษะความรู้วิชาการตรวจสอบบันทึกและอายุของโบราณวัตถุ',
    choiceBText: 'ใช้ทักษะการประเมินและเจรจาจัดระดับราคาประมูลให้ได้กำไรสูงสุด',
    outcomeAText: 'คุณค้นพบไอเทมหายากที่ซ่อนอยู่และได้รับโบนัสพิเศษจากโรงประมูล!',
    outcomeBText: 'การประเมินราคาที่เฉียบแหลมของคุณทำให้งานประมูลใน {cityName} ประสบความสำเร็จอย่างงดงาม!'
  },

  // ============================================================================
  // CATEGORY 6: SKILL_RELATIONSHIP (5 standalone + 10 chain nodes = 15 total)
  // ============================================================================
  {
    id: 'p87_ev_rel_01',
    title: 'การช่วยฝึกทักษะควบคุมมานาให้เพื่อนร่วมรุ่น',
    world: 'common',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 14,
    requiresAwakened: false,
    skillIdA: 'p87_c_knw_06',
    skillIdB: 'p87_c_knw_02',
    desc: '{friendName} กำลังประสบปัญหาในการฝึกทักษะพื้นฐานที่ {cityName} และเข้ามาขอคำแนะนำจาก {playerName}',
    choiceAText: 'สละเวลาช่วยจับจังหวะและฝึกซ้อมเคียงข้าง {friendName} อย่างใกล้ชิด',
    choiceBText: 'สรุปเคล็ดลับและจุดสำคัญของทักษะให้ {friendName} เข้าใจง่ายขึ้น',
    outcomeAText: '{friendName} ซาบซึ้งในน้ำใจของคุณ และความชำนาญทักษะของทั้งคู่ก็พัฒนาขึ้นพร้อมกัน!',
    outcomeBText: 'คำอธิบายที่ชัดเจนของคุณช่วยให้ {friendName} ก้าวข้ามกำแพงการฝึกได้สำเร็จ!'
  },
  {
    id: 'p87_ev_rel_02',
    title: 'การประลองแลกเปลี่ยนคมดาบสั่นพ้องกับคู่ปรับ',
    world: 'hunter',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 16,
    requiresAwakened: true,
    skillIdA: 'p87_h_res_02',
    skillIdB: 'p87_h_phy_03',
    desc: '{rivalName} ขอท้าประลองวัดความชำนาญทักษะกับ {playerName} ในสนามซ้อมของสมาคม {cityName} โดยมีครูฝึกคอยเป็นกรรมการ',
    choiceAText: 'ใช้ทักษะคลื่นสั่นสะเทือนเข้าปะทะเพื่อทดสอบความคมของวิชา',
    choiceBText: 'ใช้ทักษะเสริมพลังกายภาพตั้งรับและสวนกลับอย่างรัดกุม',
    outcomeAText: 'การปะทะกันของคลื่นพลังทำให้ทั้งคุณและ {rivalName} มองเห็นแนวทางพัฒนาทักษะขั้นต่อไป!',
    outcomeBText: '{rivalName} ยอมรับในความแข็งแกร่งและความเยือกเย็นของคุณหลังจบการประลอง!'
  },
  {
    id: 'p87_ev_rel_03',
    title: 'การกางม่านเวทศักดิ์สิทธิ์ปกป้องคนสำคัญ',
    world: 'isekai',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 15,
    requiresAwakened: true,
    skillIdA: 'p87_i_hol_02',
    skillIdB: 'p87_i_hol_03',
    desc: 'ระหว่างเดินทางกลับเข้าเมือง {cityName} อสูรวิญญาณพุ่งเข้าลอบโจมตี {friendName} ในระยะประชิด!',
    choiceAText: 'ร่ายโล่แสงศักดิ์สิทธิ์เข้าขวางรับการโจมตีแทน {friendName} ทันที',
    choiceBText: 'ร่ายลำแสงชำระล้างขับไล่อสูรและฟื้นฟูบาดแผลให้ {friendName}',
    outcomeAText: 'โล่แสงของคุณปกป้อง {friendName} ไว้ได้อย่างไร้รอยขีดข่วน สร้างความประทับใจไม่รู้ลืม!',
    outcomeBText: 'พลังศักดิ์สิทธิ์ของคุณช่วยชีวิต {friendName} และกระชับสายสัมพันธ์ให้แน่นแฟ้นยิ่งขึ้น!'
  },
  {
    id: 'p87_ev_rel_04',
    title: 'การรับถ่ายทอดเคล็ดลับวิชาจากครูฝึกอาวุโส',
    world: 'common',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 15,
    requiresAwakened: false,
    skillIdA: 'p87_c_cmb_03',
    skillIdB: 'p87_c_knw_01',
    desc: '{mentorName} เห็นความตั้งใจในการฝึกฝนของ {playerName} ที่ {cityName} จึงเรียกคุณมาชี้แนะเคล็ดลับการประหยัดแรงและการอ่านจังหวะคู่ต่อสู้',
    choiceAText: 'ตั้งใจฝึกซ้อมทักษะการหลบหลีกและเคลื่อนไหวตามที่ {mentorName} สาธิต',
    choiceBText: 'จดจำหลักการวิเคราะห์จุดอ่อนและกลยุทธ์ที่ {mentorName} ถ่ายทอด',
    outcomeAText: '{mentorName} ชื่นชมในความหัวไวของคุณ และทักษะการเคลื่อนไหวของคุณก้าวหน้าขึ้นมาก!',
    outcomeBText: 'คุณได้รับความรู้เชิงลึกจากประสบการณ์ตรงของ {mentorName} อย่างเต็มเปี่ยม!'
  },
  {
    id: 'p87_ev_rel_05',
    title: 'การแสดงทักษะอัญเชิญและเวทมนตร์ในงานเทศกาลเมือง',
    world: 'isekai',
    categoryGroup: 'SKILL_RELATIONSHIP',
    eventCategory: 'relationship',
    minAgeYears: 14,
    requiresAwakened: true,
    skillIdA: 'p87_i_fir_04',
    skillIdB: 'p87_i_arc_01',
    desc: 'ในงานเทศกาลประจำปีของ {cityName} {friendName} ชวน {playerName} ร่วมแสดงทักษะเวทมนตร์เพื่อสร้างสีสันและชื่อเสียงให้กลุ่มของตน',
    choiceAText: 'ควบคุมดอกไม้ไฟเวทอัคคีให้แปรขบวนบนท้องฟ้าอย่างงดงาม',
    choiceBText: 'ถักทอภาพมายาแสงอาร์เคนบอกเล่าตำนานของ {cityName}',
    outcomeAText: 'ผู้คนทั่ว {cityName} และ {friendName} ต่างปรบมือชื่นชมในความชำนาญการควบคุมเวทของคุณ!',
    outcomeBText: 'การแสดงเวทอาร์เคนอันประณีตของคุณสร้างความประทับใจและเพิ่มความสนิทสนมกับคนรอบข้าง!'
  }
];

function buildPhase87StandaloneEvents(): GameEventDefinition[] {
  return STANDALONE_SEEDS.map((seed) => {
    const prerequisiteFlags: string[] = [];
    const forbiddenFlags: string[] = [];

    if (seed.requiresAwakened && seed.world === 'hunter') {
      prerequisiteFlags.push('hunter_awakened');
    }
    if (seed.grantAwakeningOnSuccess && seed.world === 'hunter') {
      forbiddenFlags.push('hunter_awakened');
    }

    const setFlagsA = [`${seed.id}_resolved_a`];
    const setFlagsB = [`${seed.id}_resolved_b`];
    if (seed.grantAwakeningOnSuccess) {
      setFlagsA.push('hunter_awakened', 'late_awakening_triggered');
      setFlagsB.push('hunter_awakened', 'late_awakening_triggered');
    }

    return {
      id: seed.id,
      title: seed.title,
      world: seed.world,
      category: seed.eventCategory,
      descriptionTemplate: seed.desc,
      requirements: {
        minAgeYears: seed.minAgeYears,
        prerequisiteFlags: prerequisiteFlags.length > 0 ? prerequisiteFlags : undefined,
        forbiddenFlags: forbiddenFlags.length > 0 ? forbiddenFlags : undefined
      },
      weight: 34,
      cooldownMonths: 24,
      uniqueOncePerLife: seed.grantAwakeningOnSuccess ? true : false,
      tags: ['phase87', 'skill_event', seed.categoryGroup.toLowerCase()],
      choices: [
        {
          id: `${seed.id}_c1`,
          text: seed.choiceAText,
          difficulty: 22,
          primaryStat: 'mana',
          secondaryStat: 'sense',
          shortTermPreview: 'ฝึกฝนและใช้งานทักษะสายหลัก เพิ่มความชำนาญ (Mastery)',
          longTermPreview: 'สะสมประสบการณ์ทักษะเพื่อปลดล็อกขั้นวิวัฒนาการ',
          successOutcome: {
            statChanges: { mana: 4, sense: 3, str: 2, mood: 4, fame: 2 },
            grantSkillId: seed.skillIdA,
            grantSkillExp: 40,
            setFlags: setFlagsA,
            narrativeText: seed.outcomeAText
          },
          failureOutcome: {
            statChanges: { hp: -5, stress: 4, mana: 2 },
            grantSkillId: seed.skillIdA,
            grantSkillExp: 20,
            setFlags: setFlagsA,
            narrativeText: `${seed.outcomeAText} แม้จะต้องใช้ความพยายามอย่างหนักในการควบคุมพลังก็ตาม`
          }
        },
        {
          id: `${seed.id}_c2`,
          text: seed.choiceBText,
          difficulty: 14,
          primaryStat: 'int',
          secondaryStat: 'vit',
          shortTermPreview: 'พัฒนาความชำนาญทักษะทางเลือกอย่างเป็นระบบ (ความเสี่ยงต่ำ)',
          longTermPreview: 'เพิ่มความหลากหลายของทักษะที่ใช้รับมือสถานการณ์ต่างๆ',
          successOutcome: {
            statChanges: { int: 3, vit: 2, sense: 2, mood: 3, stress: -3 },
            grantSkillId: seed.skillIdB,
            grantSkillExp: 35,
            setFlags: setFlagsB,
            narrativeText: seed.outcomeBText
          },
          failureOutcome: {
            statChanges: { int: 1, stress: 2 },
            grantSkillId: seed.skillIdB,
            grantSkillExp: 15,
            setFlags: setFlagsB,
            narrativeText: `${seed.outcomeBText} แม้จะต้องใช้สมาธิและเวลาฝึกเพิ่มเติมมากกว่าที่คาดไว้`
          }
        }
      ]
    };
  });
}

export const PHASE87_CHAIN_EVENTS: GameEventDefinition[] = buildPhase87ChainEvents();
export const PHASE87_STANDALONE_EVENTS: GameEventDefinition[] = buildPhase87StandaloneEvents();

export const PHASE87_ALL_100_EVENTS: GameEventDefinition[] = [
  ...PHASE87_CHAIN_EVENTS,
  ...PHASE87_STANDALONE_EVENTS
];

export const PHASE87_COMMON_EVENTS: GameEventDefinition[] = PHASE87_ALL_100_EVENTS.filter(
  (e) => e.world === 'common'
);
export const PHASE87_ISEKAI_EVENTS: GameEventDefinition[] = PHASE87_ALL_100_EVENTS.filter(
  (e) => e.world === 'isekai'
);
export const PHASE87_HUNTER_EVENTS: GameEventDefinition[] = PHASE87_ALL_100_EVENTS.filter(
  (e) => e.world === 'hunter'
);

export const PHASE87_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'pack_phase87_awakening_discovery',
    nameThai: 'ภาคเสริม Phase 8.7: การตื่นพลังและการค้นพบแก่นทักษะ',
    world: 'common',
    ageBrackets: ['CHILDHOOD', 'TEEN', 'YOUNG_ADULT', 'ADULT'],
    categories: ['awakening', 'training'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('awakening_discovery'))
  },
  {
    packId: 'pack_phase87_skill_training',
    nameThai: 'ภาคเสริม Phase 8.7: การฝึกฝนและขัดเกลาความชำนาญทักษะ',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['training', 'magic'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('skill_training'))
  },
  {
    packId: 'pack_phase87_skill_breakthrough',
    nameThai: 'ภาคเสริม Phase 8.7: การทะลวงขีดจำกัดและวิวัฒนาการทักษะ',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['dungeon', 'magic', 'awakening'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('skill_breakthrough'))
  },
  {
    packId: 'pack_phase87_skill_limitation',
    nameThai: 'ภาคเสริม Phase 8.7: ข้อจำกัดของพลังและการพลิกแพลง',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['health', 'dungeon', 'random_life'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('skill_limitation'))
  },
  {
    packId: 'pack_phase87_skill_career',
    nameThai: 'ภาคเสริม Phase 8.7: วิชาชีพเฉพาะทางและภารกิจตามสายทักษะ',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['career'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('skill_career'))
  },
  {
    packId: 'pack_phase87_skill_relationship',
    nameThai: 'ภาคเสริม Phase 8.7: สายสัมพันธ์และคู่หูร่วมฝึกวิชา',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['relationship'],
    events: PHASE87_ALL_100_EVENTS.filter((e) => e.tags?.includes('skill_relationship'))
  }
];
