import { WorldType } from '../../types/game';
import {
  HUNTER_AWAKENING_ABILITIES,
  ISEKAI_BLESSINGS_CATALOG,
} from '../../data/rpgCatalog';
import { SKILLS_DATA } from '../../data/skills';
import { SKILL_FUSION_RECIPES } from '../../data/customSkillCatalog';
import {
  EvolutionNode2,
  HunterPowerFamilyId2,
  IsekaiBlessingFamilyId2,
  MissionContextType2,
  PHASE_11_5_POWER_VERSION,
  PowerDefinition2,
  PowerFamilyId2,
  PowerRarity2,
  PowerResearchTemplate2,
  PowerSkillDefinition2,
  SkillComponentDefinition2,
  SkillFusionPattern2,
  TypedEffectHandlerContract2,
  TypedEffectType2,
} from '../types';
import {
  SKILL_COMPONENTS_100,
  TYPED_EFFECT_HANDLERS_17,
} from './PowerSkillComponentsPack';
import {
  ALL_POWER_FAMILY_SPECS,
  buildProfAppsForFamily,
  buildResourceModelForFamily,
  COMMON_DISCIPLINE_FAMILIES_6,
  HUNTER_POWER_FAMILIES_20,
  ISEKAI_BLESSING_FAMILIES_20,
  POWER_FAMILY_SPEC_BY_ID,
  PowerFamilySpec2,
} from './PowerFamiliesPack';

export { SKILL_COMPONENTS_100, TYPED_EFFECT_HANDLERS_17 };

// =========================================================================
// 1. DIVINE BLESSINGS (80 ISEKAI — 14 LEGACY + 66 NEW ACROSS 20 FAMILIES)
// =========================================================================

const LEGACY_BLESSING_FAMILY_MAP: Record<string, IsekaiBlessingFamilyId2> = {
  blessing_strength: 'BLESS_PHYSICAL_ENHANCEMENT',
  blessing_wisdom: 'BLESS_WISDOM',
  blessing_healing: 'BLESS_HEALING',
  blessing_swiftness: 'BLESS_PHYSICAL_ENHANCEMENT',
  blessing_forge: 'BLESS_CRAFTSMANSHIP',
  blessing_fortune: 'BLESS_LEADERSHIP',
  blessing_flame: 'BLESS_ELEMENTAL_AFFINITY',
  blessing_aegis: 'BLESS_PROTECTION',
  blessing_nature: 'BLESS_NATURE',
  blessing_shadow: 'BLESS_PERCEPTION',
  blessing_mana_core: 'BLESS_MAGICAL_CONTROL',
  blessing_dragon_heart: 'BLESS_REGENERATION',
  blessing_time: 'BLESS_SPATIAL_AFFINITY',
  blessing_celestial_sovereign: 'BLESS_MAGICAL_RESEARCH',
};

const ISEKAI_BLESSING_SEEDS_66: Array<{
  id: string;
  familyId: IsekaiBlessingFamilyId2;
  rarity: PowerRarity2;
  nameTh: string;
  descTh: string;
}> = [
  // Elemental Affinity (4)
  { id: 'pwr_ise_elem_tide', familyId: 'BLESS_ELEMENTAL_AFFINITY', rarity: 'Common', nameTh: 'พรสายน้ำบริสุทธิ์แห่งลำธาร', descTh: 'ควบคุมความชุ่มชื้นและกระแสน้ำขนาดย่อมเพื่อดับเพลิงและชลประทาน' },
  { id: 'pwr_ise_elem_gale', familyId: 'BLESS_ELEMENTAL_AFFINITY', rarity: 'Uncommon', nameTh: 'พรสายลมนำทางแห่งหุบเขา', descTh: 'ควบคุมแรงลมและกระแสอากาศเพื่อการเดินทาง การสื่อสาร และแรงผลัก' },
  { id: 'pwr_ise_elem_terracotta', familyId: 'BLESS_ELEMENTAL_AFFINITY', rarity: 'Rare', nameTh: 'พรศิลาสถาปนิกแห่งปฐพี', descTh: 'ปรับโครงสร้างดินและหินเพื่อเสริมแนวป้องกันและงานวิศวกรรมโยธา' },
  { id: 'pwr_ise_elem_aurora', familyId: 'BLESS_ELEMENTAL_AFFINITY', rarity: 'Mythic', nameTh: 'พรประสานสี่ธาตุแห่งแสงเหนือ', descTh: 'สลับคุณสมบัติธาตุอย่างสมดุลตามสภาพภูมิประเทศด้วยความแม่นยำสูง' },
  // Magical Control (4)
  { id: 'pwr_ise_ctrl_thread', familyId: 'BLESS_MAGICAL_CONTROL', rarity: 'Common', nameTh: 'พรเส้นใยมานาละเอียด', descTh: 'ลดการรั่วไหลของมานาเมื่อร่ายเวทพื้นฐานและงานประณีต' },
  { id: 'pwr_ise_ctrl_harmonic', familyId: 'BLESS_MAGICAL_CONTROL', rarity: 'Uncommon', nameTh: 'พรจังหวะวงจรประสาน', descTh: 'รักษาวงจรเวทหลายชั้นให้ทำงานต่อเนื่องโดยไม่ปะทะกัน' },
  { id: 'pwr_ise_ctrl_prism', familyId: 'BLESS_MAGICAL_CONTROL', rarity: 'Epic', nameTh: 'พรปริซึมหักเหเวทมนตร์', descTh: 'ปรับมุมและขอบเขตของเวทเพื่อคัดแยกพันธมิตรออกจากพื้นที่ผลกระทบ' },
  { id: 'pwr_ise_ctrl_zenith', familyId: 'BLESS_MAGICAL_CONTROL', rarity: 'Divine', nameTh: 'พรดุลยภาพแห่งมหาจักรวาลเวท', descTh: 'ควบคุมกระแสมานาระดับสูงสุดอย่างสมบูรณ์ภายใต้เพดานทรัพยากรของตน' },
  // Physical Enhancement (3)
  { id: 'pwr_ise_phys_endurance', familyId: 'BLESS_PHYSICAL_ENHANCEMENT', rarity: 'Common', nameTh: 'พรฝีเท้ามั่นคงแห่งนักเดินทาง', descTh: 'เพิ่มความอึดและความคล่องตัวในการเดินทางไกลและแบกสัมภาระ' },
  { id: 'pwr_ise_phys_ironbone', familyId: 'BLESS_PHYSICAL_ENHANCEMENT', rarity: 'Rare', nameTh: 'พรกระดูกเหล็กกล้าแห่งผู้พิทักษ์', descTh: 'เสริมความทนทานของโครงสร้างร่างกายต่อแรงกระแทกหนัก' },
  { id: 'pwr_ise_phys_vanguard', familyId: 'BLESS_PHYSICAL_ENHANCEMENT', rarity: 'Legendary', nameTh: 'พรกายาวีรชนไร้พ่าย', descTh: 'ผสานพละกำลังและความแม่นยำการเคลื่อนไหวในระยะประชิดอย่างยอดเยี่ยม' },
  // Healing (3)
  { id: 'pwr_ise_heal_balm', familyId: 'BLESS_HEALING', rarity: 'Common', nameTh: 'พรหัตถ์ประคองแผล', descTh: 'บรรเทาอาการบาดเจ็บเบื้องต้นและลดความเสี่ยงการติดเชื้อ' },
  { id: 'pwr_ise_heal_purify', familyId: 'BLESS_HEALING', rarity: 'Rare', nameTh: 'พรน้ำพุชำระพิษร้าย', descTh: 'ถอนพิษและอาการผิดปกติในสนามรบหรือพื้นที่โรคระบาด' },
  { id: 'pwr_ise_heal_sanctuary', familyId: 'BLESS_HEALING', rarity: 'Legendary', nameTh: 'พรมหาวิหารแห่งการเยียวยา', descTh: 'ดูแลผู้บาดเจ็บหลายคนพร้อมกันอย่างมีเสถียรภาพภายใต้เพดานพลังชีวิต' },
  // Regeneration (3)
  { id: 'pwr_ise_reg_steady', familyId: 'BLESS_REGENERATION', rarity: 'Common', nameTh: 'พรชีพจรฟื้นตัวไว', descTh: 'ช่วยฟื้นกำลังกายและลดระยะเวลาพักฟื้นจากการฝึกหนัก' },
  { id: 'pwr_ise_reg_cedar', familyId: 'BLESS_REGENERATION', rarity: 'Uncommon', nameTh: 'พรแก่นสนไม่โรยรา', descTh: 'เสริมภูมิคุ้มกันต่อสภาพอากาศแปรปรวนและอาการอ่อนล้าเรื้อรัง' },
  { id: 'pwr_ise_reg_phoenix_spark', familyId: 'BLESS_REGENERATION', rarity: 'Epic', nameTh: 'พรประกายฟื้นชีพแห่งรุ่งอรุณ', descTh: 'เร่งการสมานบาดแผลรุนแรงของตนเองเมื่อควบคุมการหายใจได้มั่นคง' },
  // Perception (3)
  { id: 'pwr_ise_perc_keen_eye', familyId: 'BLESS_PERCEPTION', rarity: 'Common', nameTh: 'พรสายตาพินิจภูมิประเทศ', descTh: 'มองเห็นจุดเสี่ยง กับดักธรรมชาติ และร่องรอยในระยะไกลได้ชัดขึ้น' },
  { id: 'pwr_ise_perc_mana_sight', familyId: 'BLESS_PERCEPTION', rarity: 'Rare', nameTh: 'พรเนตรอ่านกระแสมานา', descTh: 'ตรวจจับโครงสร้างวงจรเวทและความผันผวนของพลังงานรอบตัว' },
  { id: 'pwr_ise_perc_horizon', familyId: 'BLESS_PERCEPTION', rarity: 'Epic', nameTh: 'พรญาณทัศน์เส้นขอบฟ้า', descTh: 'ประเมินทิศทางภัยคุกคามและเส้นทางปลอดภัยครอบคลุมพื้นที่กว้าง' },
  // Knowledge (4)
  { id: 'pwr_ise_know_scribe', familyId: 'BLESS_KNOWLEDGE', rarity: 'Common', nameTh: 'พรนักจดบันทึกไม่ลืมเลือน', descTh: 'จัดระบบข้อมูล ตำรา และรายละเอียดการทดลองได้อย่างแม่นยำ' },
  { id: 'pwr_ise_know_linguist', familyId: 'BLESS_KNOWLEDGE', rarity: 'Uncommon', nameTh: 'พรผู้ถอดความจารึกโบราณ', descTh: 'ทำความเข้าใจโครงสร้างภาษา อักขระ และคัมภีร์ต่างดินแดนได้ไว' },
  { id: 'pwr_ise_know_taxonomy', familyId: 'BLESS_KNOWLEDGE', rarity: 'Rare', nameTh: 'พรสารานุกรมสิ่งมีชีวิตและแร่ธาตุ', descTh: 'จำแนกคุณสมบัติสมุนไพร แร่ และจุดอ่อนศัตรูจากหลักฐานที่สังเกตได้' },
  { id: 'pwr_ise_know_akashic_lens', familyId: 'BLESS_KNOWLEDGE', rarity: 'Mythic', nameTh: 'พรเลนส์สังเคราะห์คลังปัญญา', descTh: 'เชื่อมโยงองค์ความรู้ข้ามศาสตร์เพื่อเร่งความก้าวหน้าของการวิจัยจริง' },
  // Wisdom (3)
  { id: 'pwr_ise_wis_arbiter', familyId: 'BLESS_WISDOM', rarity: 'Uncommon', nameTh: 'พรตาชั่งผู้วินิจฉัย', descTh: 'วิเคราะห์ข้อเท็จจริงและชั่งน้ำหนักความเสี่ยงอย่างเที่ยงธรรม' },
  { id: 'pwr_ise_wis_counsel', familyId: 'BLESS_WISDOM', rarity: 'Rare', nameTh: 'พรคำปรึกษาแห่งปราชญ์เมือง', descTh: 'ช่วยทีมและองค์กรมองเห็นทางออกที่ปลอดภัยกว่าในภาวะวิกฤต' },
  { id: 'pwr_ise_wis_oracle_calm', familyId: 'BLESS_WISDOM', rarity: 'Epic', nameTh: 'พรจิตนิ่งกลางพายุศึก', descTh: 'คงความกระจ่างและลดผลจากสถานะสับสนหรือความกดดันสูง' },
  // Craftsmanship (3)
  { id: 'pwr_ise_craft_joiner', familyId: 'BLESS_CRAFTSMANSHIP', rarity: 'Common', nameTh: 'พรมือเที่ยงแห่งช่างหัตถศิลป์', descTh: 'เพิ่มความประณีตและความทนทานของเครื่องมือ งานไม้ และงานโลหะ' },
  { id: 'pwr_ise_craft_runesmith', familyId: 'BLESS_CRAFTSMANSHIP', rarity: 'Rare', nameTh: 'พรค้อนจารึกอักขระรูน', descTh: 'สลักวงจรเวทลงบนอุปกรณ์ให้รับมานาได้เสถียรโดยไม่ร้าว' },
  { id: 'pwr_ise_craft_masterwork', familyId: 'BLESS_CRAFTSMANSHIP', rarity: 'Legendary', nameTh: 'พรหัตถ์สถาปนิกศัสตราวุธ', descTh: 'สร้างอุปกรณ์ต้นแบบระดับมาตรฐานสูงสุดด้วยวัตถุดิบที่คัดสรรจริง' },
  // Alchemy (4)
  { id: 'pwr_ise_alch_herbal', familyId: 'BLESS_ALCHEMY', rarity: 'Common', nameTh: 'พรผู้สกัดสมุนไพรบริสุทธิ์', descTh: 'แยกสารออกฤทธิ์จากพืชสมุนไพรโดยสูญเสียน้อยที่สุด' },
  { id: 'pwr_ise_alch_distill', familyId: 'BLESS_ALCHEMY', rarity: 'Uncommon', nameTh: 'พรหอกลั่นสมดุลสารตั้งต้น', descTh: 'ควบคุมอุณหภูมิและอัตราส่วนในกระบวนการปรุงยาและแร่ธาตุ' },
  { id: 'pwr_ise_alch_catalyst', familyId: 'BLESS_ALCHEMY', rarity: 'Rare', nameTh: 'พรตัวเร่งปฏิกิริยาเสถียร', descTh: 'ลดโอกาสการทดลองแปรธาตุล้มเหลวและเพิ่มความบริสุทธิ์ผลิตภัณฑ์' },
  { id: 'pwr_ise_alch_philosopher_lens', familyId: 'BLESS_ALCHEMY', rarity: 'Mythic', nameTh: 'พรหลักปราชญ์แปรสสาร', descTh: 'ปรับโครงสร้างวัสดุและโอสถขั้นสูงภายใต้กฎสมดุลมวลและต้นทุนจริง' },
  // Nature (3)
  { id: 'pwr_ise_nat_grove', familyId: 'BLESS_NATURE', rarity: 'Common', nameTh: 'พรผู้ดูแลพงไพรอ่อนโยน', descTh: 'รับรู้ความสมบูรณ์ของดิน แหล่งน้ำ และพืชพรรณรอบตัว' },
  { id: 'pwr_ise_nat_canopy', familyId: 'BLESS_NATURE', rarity: 'Rare', nameTh: 'พรเรือนยอดพิทักษ์ระบบนิเวศ', descTh: 'ใช้พืชพรรณช่วยตรึงพื้นที่ ฟื้นฟูดิน และลดความรุนแรงของพายุ' },
  { id: 'pwr_ise_nat_worldroot', familyId: 'BLESS_NATURE', rarity: 'Legendary', nameTh: 'พรพฤกษารากโลก', descTh: 'ประสานสมดุลธรรมชาติระดับภูมิภาคเพื่อฟื้นฟูและคุ้มครองชีวิต' },
  // Summoning (4)
  { id: 'pwr_ise_sum_familiar', familyId: 'BLESS_SUMMONING', rarity: 'Common', nameTh: 'พรพันธสัญญาสหายตัวน้อย', descTh: 'อัญเชิญหน่วยผู้ช่วยขนาดเล็กเพื่อลาดตระเวนและส่งข่าวสาร' },
  { id: 'pwr_ise_sum_sentinel', familyId: 'BLESS_SUMMONING', rarity: 'Uncommon', nameTh: 'พรผู้พิทักษ์โครงสร้างศิลา', descTh: 'เรียกผู้ช่วยสายคุ้มกันที่มีอายุจำกัดมาช่วยตรึงแนวป้องกัน' },
  { id: 'pwr_ise_sum_elemental_pact', familyId: 'BLESS_SUMMONING', rarity: 'Epic', nameTh: 'พรสัญญาภูตธาตุพิทักษ์', descTh: 'ประสานงานกับผู้ช่วยธาตุที่ลงทะเบียนเพื่อสนับสนุนภารกิจเฉพาะทาง' },
  { id: 'pwr_ise_sum_astral_choir', familyId: 'BLESS_SUMMONING', rarity: 'Mythic', nameTh: 'พรพันธสัญญาผู้พิทักษ์ดารา', descTh: 'อัญเชิญหน่วยพลังงานระดับสูงสองตนภายใต้กฎควบคุมมานาอย่างเคร่งครัด' },
  // Spirit Communion (4)
  { id: 'pwr_ise_spr_whisper', familyId: 'BLESS_SPIRIT_COMMUNION', rarity: 'Common', nameTh: 'พรเสียงกระซิบแห่งสายลมป่า', descTh: 'รับรู้สัญญาณเตือนภัยธรรมชาติและอารมณ์ของระบบนิเวศ' },
  { id: 'pwr_ise_spr_hearth', familyId: 'BLESS_SPIRIT_COMMUNION', rarity: 'Uncommon', nameTh: 'พรภูตเตาไฟและน้ำพุชุมชน', descTh: 'ช่วยรักษาความอบอุ่น น้ำสะอาด และความสงบของพื้นที่อยู่อาศัย' },
  { id: 'pwr_ise_spr_shrine', familyId: 'BLESS_SPIRIT_COMMUNION', rarity: 'Rare', nameTh: 'พรผู้ไกล่เกลี่ยแห่งศาลธรรมชาติ', descTh: 'คลายความปั่นป่วนของมานาและปลดสถานะผิดปกติจากพื้นที่' },
  { id: 'pwr_ise_spr_sovereign_echo', familyId: 'BLESS_SPIRIT_COMMUNION', rarity: 'Epic', nameTh: 'พรเสียงสะท้อนแห่งจิตวิญญาณโบราณ', descTh: 'ประสานความร่วมมือกับจิตวิญญาณธรรมชาติในงานสำรวจและคุ้มครอง' },
  // Spatial Affinity (3)
  { id: 'pwr_ise_spa_pocket', familyId: 'BLESS_SPATIAL_AFFINITY', rarity: 'Uncommon', nameTh: 'พรช่องเก็บพิกัดขนาดย่อม', descTh: 'จัดเก็บเครื่องมือและเวชภัณฑ์ภายในขีดจำกัดมวลและปริมาตรที่กำหนด' },
  { id: 'pwr_ise_spa_step', familyId: 'BLESS_SPATIAL_AFFINITY', rarity: 'Rare', nameTh: 'พรก้าวพริบตาระยะสั้น', descTh: 'ย้ายตำแหน่งในระยะสายตาเพื่อหลบอันตรายและเข้าช่วยเหลือทีม' },
  { id: 'pwr_ise_spa_fold', familyId: 'BLESS_SPATIAL_AFFINITY', rarity: 'Divine', nameTh: 'พรสถาปนิกพับพิกัดมิติ', descTh: 'ควบคุมช่องว่างและแนวป้องกันมิติระดับสูงสุดโดยมีช่วงพักฟื้นชัดเจน' },
  // Protection (3)
  { id: 'pwr_ise_pro_ward', familyId: 'BLESS_PROTECTION', rarity: 'Common', nameTh: 'พรเกราะคุ้มภัยประจำตัว', descTh: 'สร้างม่านป้องกันบางๆ ลดความรุนแรงจากอุบัติเหตุและการปะทะ' },
  { id: 'pwr_ise_pro_bastion', familyId: 'BLESS_PROTECTION', rarity: 'Rare', nameTh: 'พรปราการพิทักษ์หมู่คณะ', descTh: 'กางแนวป้องกันคุ้มครองพันธมิตรและพลเรือนรอบข้าง' },
  { id: 'pwr_ise_pro_citadel', familyId: 'BLESS_PROTECTION', rarity: 'Legendary', nameTh: 'พรมหาปราการแห่งสันติภาพ', descTh: 'ดูดซับแรงปะทะมหาศาลและชำระสถานะอันตรายแก่ทีมในยามวิกฤต' },
  // Leadership (3)
  { id: 'pwr_ise_lead_banner', familyId: 'BLESS_LEADERSHIP', rarity: 'Common', nameTh: 'พรธงนำประสานแถว', descTh: 'ช่วยให้การสื่อสารและจัดระเบียบทีมเป็นไปอย่างราบรื่น' },
  { id: 'pwr_ise_lead_marshal', familyId: 'BLESS_LEADERSHIP', rarity: 'Rare', nameTh: 'พรจอมทัพผู้รักษาขวัญ', descTh: 'พยุงสติและความร่วมมือของทีมภายใต้สถานการณ์กดดันสูง' },
  { id: 'pwr_ise_lead_accord', familyId: 'BLESS_LEADERSHIP', rarity: 'Epic', nameTh: 'พรพันธมิตรแห่งความสามัคคี', descTh: 'เสริมจังหวะการทำงานร่วมกันข้ามสายวิชาชีพและข้ามหน่วยรบ' },
  // Agriculture (3)
  { id: 'pwr_ise_agr_seed', familyId: 'BLESS_AGRICULTURE', rarity: 'Common', nameTh: 'พรเมล็ดพันธุ์งอกงาม', descTh: 'เพิ่มอัตราการงอกและความแข็งแรงของพืชพันธุ์ในฤดูเพาะปลูก' },
  { id: 'pwr_ise_agr_orchard', familyId: 'BLESS_AGRICULTURE', rarity: 'Rare', nameTh: 'พรสวนพฤกษาต้านภัยแล้ง', descTh: 'ช่วยให้พืชผลทนต่อความแปรปรวนของอากาศและศัตรูพืชได้ดีขึ้น' },
  { id: 'pwr_ise_agr_granary', familyId: 'BLESS_AGRICULTURE', rarity: 'Epic', nameTh: 'พรอู่ข้าวอู่น้ำแห่งอาณาจักร', descTh: 'ยกระดับคุณภาพผลผลิตและการเก็บรักษาอาหารระดับภูมิภาค' },
  // Artistic Creation (3)
  { id: 'pwr_ise_art_melody', familyId: 'BLESS_ARTISTIC_CREATION', rarity: 'Common', nameTh: 'พรทำนองปลอบประโลมใจ', descTh: 'ใช้ดนตรีและจังหวะช่วยผ่อนคลายความเครียดและเพิ่มสมาธิผู้ฟัง' },
  { id: 'pwr_ise_art_tapestry', familyId: 'BLESS_ARTISTIC_CREATION', rarity: 'Rare', nameTh: 'พรผืนผ้าบันทึกประวัติศาสตร์', descTh: 'ถ่ายทอดองค์ความรู้และวัฒนธรรมลงในผลงานศิลป์ที่ทรงคุณค่า' },
  { id: 'pwr_ise_art_muse', familyId: 'BLESS_ARTISTIC_CREATION', rarity: 'Epic', nameTh: 'พรแรงบันดาลใจแห่งยุคทอง', descTh: 'ยกระดับคุณภาพงานออกแบบ ศิลปะ และขวัญกำลังใจของชุมชน' },
  // Learning Efficiency (3)
  { id: 'pwr_ise_lrn_focus', familyId: 'BLESS_LEARNING_EFFICIENCY', rarity: 'Common', nameTh: 'พรสมาธิใฝ่รู้', descTh: 'จับประเด็นจากบทเรียนและการฝึกปฏิบัติได้ชัดเจนกว่าปกติ' },
  { id: 'pwr_ise_lrn_polymath', familyId: 'BLESS_LEARNING_EFFICIENCY', rarity: 'Rare', nameTh: 'พรผู้เชื่อมโยงสหวิทยาการ', descTh: 'นำพื้นฐานจากศาสตร์หนึ่งมาช่วยเร่งความเข้าใจในศาสตร์ใกล้เคียง' },
  { id: 'pwr_ise_lrn_enlightenment', familyId: 'BLESS_LEARNING_EFFICIENCY', rarity: 'Epic', nameTh: 'พรปัญญาแตกฉานแห่งสำนักหลวง', descTh: 'วิเคราะห์ข้อผิดพลาดจากการฝึกและปรับปรุงได้เร็วโดยไม่ข้ามขั้นตอน' },
  // Magical Research (3)
  { id: 'pwr_ise_res_hypothesis', familyId: 'BLESS_MAGICAL_RESEARCH', rarity: 'Uncommon', nameTh: 'พรผู้วางสมมติฐานเวทมนตร์', descTh: 'ออกแบบการทดลองควบคุมเพื่อตรวจสอบวงจรเวทใหม่ได้อย่างปลอดภัย' },
  { id: 'pwr_ise_res_apparatus', familyId: 'BLESS_MAGICAL_RESEARCH', rarity: 'Rare', nameTh: 'พรวิศวกรเครื่องมือวัดมานา', descTh: 'ประดิษฐ์และปรับเทียบเครื่องมือวิจัยเพื่อวัดค่าความเสถียรเวท' },
  { id: 'pwr_ise_res_grand_theory', familyId: 'BLESS_MAGICAL_RESEARCH', rarity: 'Legendary', nameTh: 'พรทฤษฎีเอกภาพแห่งศาสตร์เวท', descTh: 'วางรากฐานโครงสร้างวิชาใหม่และมาตรฐานความปลอดภัยระดับสถาบัน' },
];

function rarityProfileBoost(rarity: PowerRarity2): number {
  switch (rarity) {
    case 'Common': return 0;
    case 'Uncommon': return 3;
    case 'Rare': return 6;
    case 'Epic': return 10;
    case 'Legendary': return 14;
    case 'Mythic': return 18;
    case 'Divine': return 22;
  }
}

function makePowerDefinition(params: {
  id: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType;
  familyId: PowerFamilyId2;
  rarity: PowerRarity2;
  legacyPowerId?: string;
  extraLimitations?: string[];
  starterSkillIds?: string[];
}): PowerDefinition2 {
  const spec = POWER_FAMILY_SPEC_BY_ID[params.familyId];
  const boost = rarityProfileBoost(params.rarity);
  const clampP = (v: number) => Math.max(15, Math.min(92, Math.round(v)));
  const isHunter = params.worldScope === 'hunter';

  return {
    id: params.id,
    version: PHASE_11_5_POWER_VERSION,
    nameTh: params.nameTh,
    descriptionTh: params.descriptionTh,
    worldScope: params.worldScope,
    sourceType: spec.sourceType,
    powerFamilyId: params.familyId,
    rarity: params.rarity,
    affinityTags: [...spec.affinityTags],
    capabilityTags: [...spec.capabilityTags],
    allowedEffectIds: [...spec.allowedEffectIds],
    activationRequirements: {
      minAgeMonths: 144, // Strict Age 12 minimum
      requiresAwakening: isHunter,
      requiresPostFirstGate: isHunter,
    },
    resourceModel: buildResourceModelForFamily(spec, Math.floor(boost / 5)),
    baseAttributeProfile: {
      output: clampP(spec.baseProfile.output + boost * 0.65),
      control: clampP(spec.baseProfile.control + boost * 0.55),
      efficiency: clampP(spec.baseProfile.efficiency + boost * 0.45),
      capacity: clampP(spec.baseProfile.capacity + boost * 0.65),
      range: clampP(spec.baseProfile.range + boost * 0.5),
      duration: clampP(spec.baseProfile.duration + boost * 0.45),
      stability: clampP(spec.baseProfile.stability + boost * 0.4),
      versatility: clampP(spec.baseProfile.versatility + boost * 0.5),
    },
    scalingRules: {
      primaryStat: spec.primaryStat,
      secondaryStat: spec.secondaryStat,
      masteryWeight: 0.58,
      diminishingReturnThreshold: 70,
    },
    limitations: [
      ...spec.defaultLimitationsTh,
      ...(params.extraLimitations || []),
    ],
    masteryProfileId: `mprof_${params.familyId.toLowerCase()}`,
    evolutionGraphId: `evograph_${params.familyId.toLowerCase()}`,
    compatibleComponentIds: [...spec.compatibleComponentIds],
    incompatibleComponentIds: [...spec.incompatibleComponentIds],
    professionalApplications: buildProfAppsForFamily(spec, params.id),
    knowledgeRequirements: [...spec.knowledgeRequirements],
    narrativeTags: [params.worldScope, params.familyId.toLowerCase(), params.rarity.toLowerCase()],
    legacyPowerId: params.legacyPowerId,
    starterSkillIds: params.starterSkillIds || [],
  };
}

export const DIVINE_BLESSINGS_80: PowerDefinition2[] = [
  ...ISEKAI_BLESSINGS_CATALOG.map((b) => {
    const familyId = LEGACY_BLESSING_FAMILY_MAP[b.id] || 'BLESS_MAGICAL_CONTROL';
    const rarity = (b.rarity as PowerRarity2) || 'Common';
    return makePowerDefinition({
      id: b.id,
      nameTh: b.name,
      descriptionTh: b.description,
      worldScope: 'isekai',
      familyId,
      rarity,
      legacyPowerId: b.id,
      extraLimitations: b.limitations ? [b.limitations] : [],
    });
  }),
  ...ISEKAI_BLESSING_SEEDS_66.map((s) =>
    makePowerDefinition({
      id: s.id,
      nameTh: s.nameTh,
      descriptionTh: s.descTh,
      worldScope: 'isekai',
      familyId: s.familyId,
      rarity: s.rarity,
    })
  ),
];

// =========================================================================
// 2. HUNTER POWERS (120 HUNTER — 18 LEGACY + 102 NEW ACROSS 20 FAMILIES)
// ALL REQUIRE POST-FIRST-GATE & AGE >= 144 MONTHS
// =========================================================================

const LEGACY_HUNTER_FAMILY_MAP: Record<string, HunterPowerFamilyId2> = {
  awk_titan_muscle: 'HUN_PHYSICAL_ENHANCEMENT',
  awk_sonic_edge: 'HUN_SPEED_MOBILITY',
  awk_arcane_pulse: 'HUN_ENERGY_MANIPULATION',
  awk_gravity_domain: 'HUN_GRAVITY_MANIPULATION',
  awk_solar_inferno: 'HUN_ELEMENTAL_MANIPULATION',
  awk_cryo_glacier: 'HUN_ELEMENTAL_MANIPULATION',
  awk_lightning_storm: 'HUN_ELEMENTAL_MANIPULATION',
  awk_shadow_step: 'HUN_SPEED_MOBILITY',
  awk_void_cloak: 'HUN_SPATIAL_MANIPULATION',
  awk_ether_mending: 'HUN_HEALING_RESTORATION',
  awk_aegis_dome: 'HUN_BARRIER_CREATION',
  awk_hawk_sense: 'HUN_SENSORY_ABILITIES',
  awk_danger_precognition: 'HUN_DETECTION_ANALYSIS',
  awk_steel_golem_summon: 'HUN_SUMMONING',
  awk_shadow_legion: 'HUN_SUMMONING',
  awk_spatial_rift: 'HUN_SPATIAL_MANIPULATION',
  awk_chronos_dilation: 'HUN_ANOMALOUS_ABILITIES',
  awk_monarch_authority: 'HUN_FORCE_MANIPULATION',
};

const HUNTER_EXTRA_VARIANTS_BY_FAMILY: Record<
  HunterPowerFamilyId2,
  Array<{ slug: string; rarity: PowerRarity2; nameTh: string; descTh: string }>
> = {
  HUN_PHYSICAL_ENHANCEMENT: [
    { slug: 'iron_grip', rarity: 'Common', nameTh: 'แรงยึดจับอีเธอร์เสริมข้อต่อ', descTh: 'เพิ่มแรงยึดเหนี่ยวและความมั่นคงในการยกหรือตรึงวัตถุหนัก' },
    { slug: 'shock_fist', rarity: 'Uncommon', nameTh: 'หมัดส่งแรงสะเทือนควบคุม', descTh: 'ถ่ายทอดคลื่นแรงจลน์ระยะประชิดเพื่อเปิดทางหรือทำลายเกราะหนา' },
    { slug: 'reinforced_frame', rarity: 'Rare', nameTh: 'โครงสร้างกระดูกเสริมอีเธอร์', descTh: 'เพิ่มขีดจำกัดรับน้ำหนักและลดอาการบาดเจ็บจากแรงกระแทก' },
    { slug: 'seismic_anchor', rarity: 'Epic', nameTh: 'หลักปักพสุธาต้านแรงปะทะ', descTh: 'ตรึงร่างกายมั่นคงไม่เสียหลักแม้เผชิญคลื่นกระแทกจากบอสดันเจี้ยน' },
    { slug: 'apex_kinetic_body', rarity: 'Legendary', nameTh: 'กายาจลนศาสตร์สมบูรณ์แบบ', descTh: 'ประสานแรงกล้ามเนื้อกับอีเธอร์อย่างมีประสิทธิภาพสูงในระยะประชิด' },
  ],
  HUN_SPEED_MOBILITY: [
    { slug: 'quick_stride', rarity: 'Common', nameTh: 'ก้าวเร่งความเร็วระยะสั้น', descTh: 'เพิ่มความคล่องตัวในการหลบหลีกและเคลื่อนที่ข้ามสิ่งกีดขวาง' },
    { slug: 'wall_traction', rarity: 'Uncommon', nameTh: 'ยึดเกาะพื้นผิวต่างมุม', descTh: 'เคลื่อนที่บนพื้นเอียงหรือซากอาคารพังถล่มได้อย่างมั่นคง' },
    { slug: 'flash_extract', rarity: 'Rare', nameTh: 'เร่งความเร็วลำเลียงกู้ภัย', descTh: 'เคลื่อนย้ายผู้บาดเจ็บออกจากจุดอันตรายในเสี้ยววินาที' },
    { slug: 'slipstream_reflex', rarity: 'Epic', nameTh: 'ปฏิกิริยาสลายแรงต้านอากาศ', descTh: 'ตอบสนองต่อการโจมตีและเปลี่ยนทิศทางกลางอากาศได้แม่นยำ' },
  ],
  HUN_DEFENSIVE_ABILITIES: [
    { slug: 'skin_temper', rarity: 'Common', nameTh: 'ผิวหนังทนแรงเฉือน', descTh: 'ลดความเสียหายจากสะเก็ดหินและแรงกระแทกทั่วไป' },
    { slug: 'brace_stance', rarity: 'Uncommon', nameTh: 'ท่ายืนดูดซับแรงปะทะ', descTh: 'กระจายแรงกระแทกลงสู่พื้นเพื่อยืนหยัดปกป้องแนวหลัง' },
    { slug: 'ceramic_shell', rarity: 'Rare', nameTh: 'เกราะเคลือบอีเธอร์ทนความร้อน', descTh: 'ป้องกันไฟ กรด และสภาพแวดล้อมอันตรายในเกต' },
    { slug: 'bulwark_heart', rarity: 'Epic', nameTh: 'หัวใจปราการแนวหน้า', descTh: 'คงแนวป้องกันต่อเนื่องเพื่อคุ้มครองทีมระหว่างการถอนกำลัง' },
    { slug: 'indomitable_aegis', rarity: 'Legendary', nameTh: 'กายาป้อมปราการไร้รอยร้าว', descTh: 'ดูดซับแรงโจมตีรุนแรงและลดสถานะผิดปกติภายใต้เพดานทรัพยากร' },
    { slug: 'bastion_sentinel', rarity: 'Mythic', nameTh: 'ผู้พิทักษ์ด่านหน้าแห่งมหานคร', descTh: 'ตั้งแนวป้องกันเชิงยุทธศาสตร์ที่ช่วยรักษาชีวิตทีมในเกตระดับสูง' },
  ],
  HUN_ELEMENTAL_MANIPULATION: [
    { slug: 'thermal_spark', rarity: 'Common', nameTh: 'ควบคุมประกายความร้อนเฉพาะจุด', descTh: 'สร้างและลดความร้อนในพื้นที่เล็กสำหรับงานภาคสนามและกู้ภัย' },
    { slug: 'frost_mist', rarity: 'Uncommon', nameTh: 'หมอกเยือกแข็งชะลอเป้าหมาย', descTh: 'ลดอุณหภูมิเฉพาะจุดเพื่อควบคุมไฟหรือชะลอการเคลื่อนไหว' },
    { slug: 'volt_grounding', rarity: 'Rare', nameTh: 'สายล่อประจุไฟฟ้าควบคุม', descTh: 'เบี่ยงเบนและปล่อยกระแสไฟฟ้าแรงดันสูงอย่างแม่นยำ' },
    { slug: 'plasma_arc', rarity: 'Mythic', nameTh: 'เส้นโค้งพลาสมาอุณหพลศาสตร์', descTh: 'แปรสภาพพลังงานธาตุความเข้มข้นสูงภายใต้การควบคุมความร้อนเคร่งครัด' },
  ],
  HUN_ENERGY_MANIPULATION: [
    { slug: 'ether_needle', rarity: 'Common', nameTh: 'เข็มพลังงานอีเธอร์แม่นยำ', descTh: 'ยิงอนุภาคพลังงานขนาดเล็กที่ประหยัดทรัพยากร' },
    { slug: 'flux_deflect', rarity: 'Uncommon', nameTh: 'เบี่ยงเบนคลื่นพลังงาน', descTh: 'เปลี่ยนทิศทางลำแสงและคลื่นกระแทกที่พุ่งเข้ามา' },
    { slug: 'harmonic_beam', rarity: 'Rare', nameTh: 'ลำแสงอีเธอร์ปรับความถี่', descTh: 'ปรับความถี่พลังงานให้สอดคล้องกับจุดอ่อนของเกราะมอนสเตอร์' },
    { slug: 'capacitor_burst', rarity: 'Epic', nameTh: 'ตัวเก็บประจุพลังงานเร่งจังหวะ', descTh: 'สะสมพลังงานอย่างปลอดภัยแล้วปลดปล่อยในจังหวะสำคัญ' },
    { slug: 'stellar_converger', rarity: 'Legendary', nameTh: 'ตัวรวมอนุภาคดารา', descTh: 'ควบแน่นพลังงานอีเธอร์อย่างมีเสถียรภาพสำหรับภารกิจระดับสูง' },
  ],
  HUN_HEALING_RESTORATION: [
    { slug: 'coagulate_touch', rarity: 'Common', nameTh: 'สัมผัสห้ามเลือดฉุกเฉิน', descTh: 'ช่วยห้ามเลือดและลดความเสี่ยงช็อกในภาคสนาม' },
    { slug: 'nerve_soothe', rarity: 'Uncommon', nameTh: 'คลื่นบรรเทาอาการบาดเจ็บและล้า', descTh: 'ฟื้นความมั่นคงของระบบประสาทและลดอาการปวดเฉียบพลัน' },
    { slug: 'bio_detox', rarity: 'Rare', nameTh: 'ชำระพิษและสารปนเปื้อนเกต', descTh: 'ขจัดสารพิษและอาการผิดปกติจากมอนสเตอร์ต่างมิติ' },
    { slug: 'field_triage_pulse', rarity: 'Epic', nameTh: 'คลื่นฟื้นฟูทีมเวชกรรมสนาม', descTh: 'ฟื้นพลังชีวิตสมาชิกหลายคนพร้อมกันภายใต้เพดานความปลอดภัย' },
    { slug: 'celestial_medic', rarity: 'Legendary', nameTh: 'หัตถ์ฟื้นฟูเซลล์ระดับสูง', descTh: 'ประสานอีเธอร์กับเวชศาสตร์สมัยใหม่เพื่อช่วยชีวิตผู้บาดเจ็บวิกฤต' },
  ],
  HUN_SENSORY_ABILITIES: [
    { slug: 'echo_hearing', rarity: 'Common', nameTh: 'โสตประสาทสะท้อนเสียง', descTh: 'รับรู้การเคลื่อนไหวในความมืดและพื้นที่ทัศนวิสัยต่ำ' },
    { slug: 'thermal_vision', rarity: 'Uncommon', nameTh: 'ทัศนวิสัยตรวจจับความร้อน', descTh: 'ค้นหาผู้รอดชีวิตและสิ่งมีชีวิตหลังสิ่งกีดขวาง' },
    { slug: 'tremor_sense', rarity: 'Rare', nameTh: 'รับรู้แรงสั่นสะเทือนใต้พื้น', descTh: 'ตรวจจับฝูงศัตรูและโครงสร้างอาคารที่เสี่ยงถล่มล่วงหน้า' },
    { slug: 'omni_radar', rarity: 'Epic', nameTh: 'เรดาร์รับรู้รอบทิศ 360 องศา', descTh: 'ลดจุดอับสายตาของทีมตลอดภารกิจสำรวจและอพยพ' },
    { slug: 'astral_perception', rarity: 'Legendary', nameTh: 'ประสาทสัมผัสจับคลื่นต่างมิติ', descTh: 'ตรวจวัดการก่อตัวของเกตและช่องโหว่พลังงานได้ล่วงหน้า' },
  ],
  HUN_DETECTION_ANALYSIS: [
    { slug: 'density_scan', rarity: 'Common', nameTh: 'วิเคราะห์ความหนาแน่นวัสดุ', descTh: 'ตรวจรอยร้าวโครงสร้างและประเมินความแข็งแรงของเป้าหมาย' },
    { slug: 'ether_spectrometer', rarity: 'Uncommon', nameTh: 'สเปกโตรมิเตอร์อ่านคลื่นอีเธอร์', descTh: 'จำแนกประเภทพลังงานและระดับภัยคุกคามของเกตได้อย่างแม่นยำ' },
    { slug: 'pattern_breaker', rarity: 'Rare', nameTh: 'วิเคราะห์จังหวะการเคลื่อนไหวศัตรู', descTh: 'อ่านรูปแบบการโจมตีเพื่อวางแผนหลบหลีกและแก้ทาง' },
    { slug: 'structural_blueprint', rarity: 'Epic', nameTh: 'ฉายภาพโครงสร้างจุดเปราะบาง', descTh: 'ชี้จุดอ่อนของศัตรูและโครงสร้างเกตให้ทั้งทีมประสานงานได้แม่นยำ' },
    { slug: 'grand_diagnostician', rarity: 'Legendary', nameTh: 'ผู้วินิจฉัยสนามพลังงานสัมบูรณ์', descTh: 'สังเคราะห์ข้อมูลสภาพแวดล้อม ศัตรู และความเสี่ยงครบทุกมิติ' },
  ],
  HUN_SPATIAL_MANIPULATION: [
    { slug: 'cargo_pocket', rarity: 'Common', nameTh: 'ช่องมิติเก็บสัมภาระมาตรฐาน', descTh: 'พกพาเวชภัณฑ์และอุปกรณ์ภายใต้ขีดจำกัดมวลชัดเจน' },
    { slug: 'short_swap', rarity: 'Uncommon', nameTh: 'สลับพิกัดวัตถุระยะใกล้', descTh: 'ช่วยดึงผู้บาดเจ็บหรือส่งอุปกรณ์ข้ามสิ่งกีดขวางอย่างรวดเร็ว' },
    { slug: 'anchor_beacon', rarity: 'Rare', nameTh: 'หมุดพิกัดถอนกำลังฉุกเฉิน', descTh: 'ตั้งจุดอ้างอิงระยะสั้นเพื่อให้ทีมกลับจุดปลอดภัยเมื่อจำเป็น' },
    { slug: 'dimension_fold', rarity: 'Divine', nameTh: 'พับพิกัดมิติระดับยุทธศาสตร์', descTh: 'ปรับเส้นทางและแนวป้องกันเชิงมิติภายใต้คูลดาวน์และข้อจำกัดมวล' },
  ],
  HUN_GRAVITY_MANIPULATION: [
    { slug: 'light_cargo', rarity: 'Common', nameTh: 'ลดน้ำหนักสัมภาระเฉพาะจุด', descTh: 'ช่วยให้เคลื่อนย้ายอุปกรณ์หนักและเศษซากได้ง่ายขึ้น' },
    { slug: 'anchor_weight', rarity: 'Uncommon', nameTh: 'เพิ่มแรงกดตรึงเป้าหมาย', descTh: 'ชะลอเป้าหมายที่เคลื่อนที่เร็วหรือตรึงอุปกรณ์ไม่ให้ขยับ' },
    { slug: 'lift_crane', rarity: 'Rare', nameTh: 'สนามแรงโน้มถ่วงยกโครงสร้าง', descTh: 'ช่วยงานวิศวกรรมโยธาและกู้ภัยอาคารถล่มภายใต้เพดานมวล' },
    { slug: 'vector_inversion', rarity: 'Epic', nameTh: 'กลับทิศแรงโน้มถ่วงระยะสั้น', descTh: 'เปลี่ยนสมดุลพื้นที่เพื่อเปิดโอกาสให้ทีมควบคุมสถานการณ์' },
    { slug: 'orbital_well', rarity: 'Mythic', nameTh: 'บ่อแรงโน้มถ่วงเสถียร', descTh: 'ควบคุมแรงดึงดูดในเขตยุทธวิธีพร้อมระบบกรองแยกมิตรและศัตรู' },
  ],
  HUN_FORCE_MANIPULATION: [
    { slug: 'push_palm', rarity: 'Common', nameTh: 'แรงผลักเวกเตอร์ระยะใกล้', descTh: 'ผลักวัตถุหรือเบี่ยงทิศแรงกระแทกออกจากตัว' },
    { slug: 'recoil_cancel', rarity: 'Uncommon', nameTh: 'สลายแรงสะท้อนกลับ', descTh: 'ลดแรงถีบของอาวุธหนักและแรงตกจากที่สูง' },
    { slug: 'kinetic_cushion', rarity: 'Rare', nameTh: 'เบาะเวกเตอร์รับแรงตก', descTh: 'รองรับผู้ประสบภัยหรืออุปกรณ์เปราะบางจากการตกกระแทก' },
    { slug: 'impulse_rail', rarity: 'Epic', nameTh: 'รางเร่งเวกเตอร์ความแม่นยำ', descTh: 'ส่งแรงผลักตามแนวเส้นตรงเพื่อทำลายสิ่งกีดขวางหนา' },
    { slug: 'sovereign_vector', rarity: 'Mythic', nameTh: 'ควบคุมเวกเตอร์แรงสมบูรณ์', descTh: 'ปรับทิศและขนาดแรงปะทะในเขตควบคุมด้วยความแม่นยำสูง' },
  ],
  HUN_BARRIER_CREATION: [
    { slug: 'buckler_pane', rarity: 'Common', nameTh: 'แผ่นม่านป้องกันพกพา', descTh: 'สร้างแผ่นเกราะขนาดเล็กกันสะเก็ดและการโจมตีเฉพาะทิศ' },
    { slug: 'corridor_wall', rarity: 'Uncommon', nameTh: 'กำแพงกั้นแนวทางเดิน', descTh: 'ปิดกั้นช่องทางอันตรายและคุ้มครองเส้นทางอพยพ' },
    { slug: 'filter_screen', rarity: 'Rare', nameTh: 'ม่านกรองพิษและฝุ่นละออง', descTh: 'ป้องกันแก๊สพิษและอนุภาคอันตรายโดยยังให้อากาศถ่ายเทได้' },
    { slug: 'prism_bastion', rarity: 'Epic', nameTh: 'ปราการม่านหักเหพลังงาน', descTh: 'กระจายแรงปะทะจากการโจมตีพลังงานเข้มข้นสูง' },
    { slug: 'sanctuary_shell', rarity: 'Legendary', nameTh: 'โดมพิทักษ์เขตอพยพ', descTh: 'ปกป้องพลเรือนและทีมปฏิบัติการในพื้นที่กว้างภายใต้กฎ HIGHEST_ONLY' },
  ],
  HUN_SUMMONING: [
    { slug: 'drone_wisp', rarity: 'Common', nameTh: 'หน่วยแสงสำรวจจุดอับ', descTh: 'เรียกหน่วยพลังงานขนาดเล็กช่วยส่องสว่างและตรวจเส้นทาง' },
    { slug: 'hound_scout', rarity: 'Uncommon', nameTh: 'หน่วยลาดตระเวนติดตามรอย', descTh: 'อัญเชิญผู้ช่วยติดตามกลิ่นและสัญญาณในพื้นที่ซับซ้อน' },
    { slug: 'shield_automaton', rarity: 'Rare', nameTh: 'หุ่นพลังงานคุ้มกันแนวหน้า', descTh: 'หน่วยคุ้มกันที่ลงทะเบียนพร้อมอายุการทำงานชัดเจน' },
    { slug: 'valkyrie_echo', rarity: 'Epic', nameTh: 'หน่วยประสานยุทธวิธีอากาศ', descTh: 'อัญเชิญผู้ช่วยสนับสนุนการตรวจจับและคุ้มกันทีม' },
  ],
  HUN_CONSTRUCT_CREATION: [
    { slug: 'ether_ladder', rarity: 'Common', nameTh: 'บันไดและราวยึดพลังงาน', descTh: 'สร้างเครื่องมือช่วยปีนป่ายและเข้าถึงพื้นที่สูงในงานกู้ภัย' },
    { slug: 'tactical_bridge', rarity: 'Uncommon', nameTh: 'สะพานพลังงานข้ามเหว', descTh: 'ก่อรูปทางข้ามชั่วคราวให้ทีมและผู้ประสบภัยเคลื่อนผ่านได้' },
    { slug: 'brace_pillar', rarity: 'Rare', nameTh: 'เสาค้ำยันโครงสร้างฉุกเฉิน', descTh: 'พยุงเพดานหรืออาคารที่เสี่ยงถล่มระหว่างการอพยพ' },
    { slug: 'modular_turret', rarity: 'Epic', nameTh: 'แท่นโครงสร้างสนับสนุนพื้นที่', descTh: 'สร้างอุปกรณ์ค้ำจุนและแนวกำบังปรับรูปทรงได้ตามภูมิประเทศ' },
    { slug: 'architect_forge', rarity: 'Legendary', nameTh: 'สถาปนิกโครงสร้างอีเธอร์', descTh: 'ออกแบบโครงสร้างพลังงานซับซ้อนที่แม่นยำและปลอดภัย' },
    { slug: 'citadel_frame', rarity: 'Mythic', nameTh: 'โครงข่ายปราการพลังงานสมบูรณ์', descTh: 'สร้างแนวค้ำยันและปราการสนามครบวงจรตลอดระยะเวลาสมาธิ' },
  ],
  HUN_SUPPORT_ENHANCEMENT: [
    { slug: 'tempo_cue', rarity: 'Common', nameTh: 'สัญญาณปรับจังหวะทีม', descTh: 'ช่วยให้สมาชิกทีมประสานการเคลื่อนไหวได้อย่างราบรื่น' },
    { slug: 'stamina_pace', rarity: 'Uncommon', nameTh: 'คลื่นพยุงความอึดภาคสนาม', descTh: 'ลดความเหนื่อยล้าสะสมของทีมระหว่างภารกิจยาวนาน' },
    { slug: 'focus_link', rarity: 'Rare', nameTh: 'เครือข่ายเชื่อมสมาธิยุทธวิธี', descTh: 'เพิ่มความแม่นยำในการเล็งและการตัดสินใจของพันธมิตร' },
    { slug: 'aegis_chorus', rarity: 'Epic', nameTh: 'ประสานขวัญและแนวป้องกันร่วม', descTh: 'ยกระดับความทนทานและปลดสถานะสับสนให้สมาชิกทีม' },
    { slug: 'command_symphony', rarity: 'Legendary', nameTh: 'วาทศิลป์และคลื่นบัญชาการเอกภาพ', descTh: 'เพิ่มประสิทธิภาพรวมของทีมต่างสายพลังภายใต้เพดาน ADDITIVE_CAPPED' },
    { slug: 'beacon_of_unity', rarity: 'Mythic', nameTh: 'ประภาคารรวมใจแห่งแนวหน้า', descTh: 'ผสานบทบาทป้องกัน รักษา และโจมตีของทีมให้ไร้รอยต่อ' },
  ],
  HUN_RESOURCE_MANIPULATION: [
    { slug: 'cell_tap', rarity: 'Common', nameTh: 'ถ่ายโอนประจุคริสตัลพื้นฐาน', descTh: 'จ่ายพลังงานจากเซลล์คริสตัลเข้าสู่อุปกรณ์ภาคสนามอย่างปลอดภัย' },
    { slug: 'flow_balancer', rarity: 'Uncommon', nameTh: 'ปรับสมดุลการจ่ายอีเธอร์', descTh: 'ลดการสูญเสียพลังงานขณะใช้งานทักษะต่อเนื่อง' },
    { slug: 'relay_conduit', rarity: 'Rare', nameTh: 'ท่อส่งอีเธอร์สนับสนุนพันธมิตร', descTh: 'แบ่งปันทรัพยากรพลังงานแก่เพื่อนร่วมทีมโดยมีต้นทุนสุทธิจริง' },
    { slug: 'crystal_optimizer', rarity: 'Epic', nameTh: 'เพิ่มประสิทธิภาพแกนพลังงานเกต', descTh: 'ยืดอายุการใช้งานของอุปกรณ์คริสตัลในงานวิจัยและอุตสาหกรรม' },
    { slug: 'zero_waste_regulator', rarity: 'Legendary', nameTh: 'ตัวควบคุมวงจรลดการสูญเสียขั้นสูง', descTh: 'บริหารจัดการพลังงานระดับสูงโดยเคารพกฎป้องกันลูปฟื้นฟูไม่จำกัด' },
    { slug: 'harmonic_reactor', rarity: 'Mythic', nameTh: 'เครื่องกำเนิดสมดุลอีเธอร์', descTh: 'รักษาระดับพลังงานของทั้งทีมและอุปกรณ์ให้เสถียรในภารกิจหนัก' },
  ],
  HUN_MATERIAL_MANIPULATION: [
    { slug: 'patch_weld', rarity: 'Common', nameTh: 'เชื่อมรอยร้าวอุปกรณ์ภาคสนาม', descTh: 'ซ่อมแซมชุดเกราะและเครื่องมือที่เสียหายชั่วคราวด้วยวัตถุดิบจริง' },
    { slug: 'temper_alloy', rarity: 'Uncommon', nameTh: 'ปรับเกรนโลหะผสม', descTh: 'เพิ่มความเหนียวและความทนทานให้ชิ้นส่วนเครื่องจักรและอาวุธ' },
    { slug: 'crystal_facet', rarity: 'Rare', nameTh: 'เจียระไนแกนคริสตัลต่างมิติ', descTh: 'ลดสิ่งเจือปนในคริสตัลเกตเพื่อเพิ่มความเสถียรในงานผลิต' },
    { slug: 'composite_bind', rarity: 'Epic', nameTh: 'ผสานวัสดุคอมโพสิตทนอีเธอร์', descTh: 'สร้างชิ้นส่วนเกราะและอุปกรณ์วิจัยที่ทนต่อสภาพแวดล้อมเกต' },
    { slug: 'molecular_artisan', rarity: 'Legendary', nameTh: 'ช่างวิศวกรรมวัสดุระดับจุลภาค', descTh: 'ปรับแต่งคุณสมบัติอุปกรณ์อย่างแม่นยำภายใต้ต้นทุนวัตถุดิบจริง' },
    { slug: 'grand_refiner', rarity: 'Mythic', nameTh: 'มหาผู้แปรรูปวัสดุต่างมิติ', descTh: 'ยกระดับมาตรฐานอุตสาหกรรมอุปกรณ์ฮันเตอร์ทั้งระบบ' },
  ],
  HUN_ENVIRONMENTAL_ADAPTATION: [
    { slug: 'lung_filter', rarity: 'Common', nameTh: 'ระบบกรองอากาศชีวภาพ', descTh: 'หายใจในพื้นที่ควัน ฝุ่น และไอพิษระดับต่ำได้ปลอดภัยขึ้น' },
    { slug: 'thermal_adapt', rarity: 'Uncommon', nameTh: 'ปรับสมดุลอุณหภูมิร่างกาย', descTh: 'ทนต่อเกตน้ำแข็งและเกตทะเลทรายได้นานกว่าคนทั่วไป' },
    { slug: 'pressure_shell', rarity: 'Rare', nameTh: 'ต้านทานความดันและแรงสั่นสะเทือน', descTh: 'ปฏิบัติงานใต้ดิน ใต้น้ำ หรือพื้นที่ความดันผิดปกติได้อย่างมั่นคง' },
    { slug: 'toxin_immunity', rarity: 'Epic', nameTh: 'ภูมิคุ้มกันพิษและเชื้อต่างมิติ', descTh: 'ลดผลกระทบจากสภาพแวดล้อมเป็นพิษและช่วยเก็บตัวอย่างวิจัย' },
    { slug: 'apex_survivor', rarity: 'Legendary', nameTh: 'กายาผู้รอดชีวิตทุกภูมิประเทศ', descTh: 'ปรับตัวรับมือสภาพอากาศสุดขั้วของเกตระดับสูงได้อย่างต่อเนื่อง' },
    { slug: 'biosphere_warden', rarity: 'Mythic', nameTh: 'ผู้พิทักษ์สมดุลสภาพแวดล้อม', descTh: 'ขยายความต้านทานสภาพแวดล้อมอันตรายช่วยคุ้มครองสมาชิกทีม' },
  ],
  HUN_INFORMATION_ABILITIES: [
    { slug: 'signal_relay', rarity: 'Common', nameTh: 'ทวนสัญญาณสื่อสารในเขตอับ', descTh: 'รักษาการติดต่อระหว่างทีมภาคสนามกับศูนย์บัญชาการ' },
    { slug: 'cipher_reader', rarity: 'Rare', nameTh: 'ถอดรูปแบบคลื่นและสัญญาณรบกวน', descTh: 'แยกสัญญาณสำคัญออกจากคลื่นแปรปรวนของเกต' },
    { slug: 'tactical_ledger', rarity: 'Epic', nameTh: 'แบบจำลองคาดการณ์ความเสี่ยง', descTh: 'ประเมินโอกาสสำเร็จและจุดเสี่ยงจากข้อมูลที่ตรวจวัดได้จริง' },
    { slug: 'network_architect', rarity: 'Legendary', nameTh: 'สถาปนิกเครือข่ายข่าวกรองเกต', descTh: 'เชื่อมโยงข้อมูลการสำรวจหลายทีมเข้าสู่ระบบวิเคราะห์เดียว' },
    { slug: 'codex_nexus', rarity: 'Mythic', nameTh: 'ศูนย์รวมข้อมูลยุทธศาสตร์แห่งชาติ', descTh: 'สนับสนุนการวิจัย การวางแผน และความปลอดภัยระดับมหานคร' },
  ],
  HUN_ANOMALOUS_ABILITIES: [
    { slug: 'static_hush', rarity: 'Uncommon', nameTh: 'สนามลดเสียงและแรงสะท้อน', descTh: 'ลดเสียงรบกวนและแรงสั่นสะเทือนในพื้นที่จำกัดเพื่อการแทรกซึมและกู้ภัย' },
    { slug: 'phase_dampener', rarity: 'Rare', nameTh: 'ตัวหน่วงความผันผวนพลังงาน', descTh: 'ลดความรุนแรงของคลื่นพลังงานผิดปกติที่รั่วไหลจากเกต' },
    { slug: 'mirror_refraction', rarity: 'Epic', nameTh: 'หักเหภาพและทิศทางสัญญาณ', descTh: 'สร้างความคลาดเคลื่อนเชิงทัศนวิสัยเพื่อคุ้มครองเส้นทางถอนกำลัง' },
    { slug: 'null_pocket', rarity: 'Legendary', nameTh: 'เขตจำกัดปรากฏการณ์แปรปรวน', descTh: 'กักกันความผิดปกติของเกตชั่วคราวโดยมีช่วงพักฟื้นเคร่งครัด' },
    { slug: 'paradox_stabilizer', rarity: 'Divine', nameTh: 'ผู้รักษาเสถียรภาพกฎเกณฑ์มิติ', descTh: 'ระงับความปั่นป่วนระดับสูงสุดในเกตผิดปกติภายใต้เงื่อนไขความปลอดภัย' },
  ],
};

export const HUNTER_POWERS_120: PowerDefinition2[] = [
  ...HUNTER_AWAKENING_ABILITIES.map((a) => {
    const familyId = LEGACY_HUNTER_FAMILY_MAP[a.id] || 'HUN_PHYSICAL_ENHANCEMENT';
    const rarity = (a.rarity as PowerRarity2) || 'Common';
    return makePowerDefinition({
      id: a.id,
      nameTh: a.name,
      descriptionTh: a.description,
      worldScope: 'hunter',
      familyId,
      rarity,
      legacyPowerId: a.id,
    });
  }),
  ...HUNTER_POWER_FAMILIES_20.flatMap((fam) => {
    const variants = HUNTER_EXTRA_VARIANTS_BY_FAMILY[fam.familyId as HunterPowerFamilyId2] || [];
    return variants.map((v) =>
      makePowerDefinition({
        id: `pwr_hun_${fam.familyId.replace('HUN_', '').toLowerCase()}_${v.slug}`,
        nameTh: v.nameTh,
        descriptionTh: v.descTh,
        worldScope: 'hunter',
        familyId: fam.familyId,
        rarity: v.rarity,
      })
    );
  }),
];

export const ALL_POWER_DEFINITIONS_200: PowerDefinition2[] = [
  ...DIVINE_BLESSINGS_80,
  ...HUNTER_POWERS_120,
];

// =========================================================================
// 3. FUNCTIONAL SKILLS (360: 60 COMMON + 150 ISEKAI + 150 HUNTER)
// Integrates all 223 SKILLS_DATA + 137 new skills, each mapped to 17 Typed Handlers
// =========================================================================

function inferEffectAndFamilyForLegacySkill(s: typeof SKILLS_DATA[number]): {
  effect: TypedEffectType2;
  familyId: PowerFamilyId2;
  target: PowerSkillDefinition2['targetType'];
  missions: MissionContextType2[];
  isSuper: boolean;
} {
  const idLow = `${s.id} ${s.name} ${s.category} ${s.specialization || ''}`.toLowerCase();
  const isCommon = s.world === 'common';
  const isIsekai = s.world === 'isekai';

  let effect: TypedEffectType2 = 'MODIFY_ATTRIBUTE';
  let target: PowerSkillDefinition2['targetType'] = 'SELF';
  let missions: MissionContextType2[] = ['COMBAT', 'EXPLORATION'];

  if (idLow.includes('heal') || idLow.includes('aid') || idLow.includes('med') || idLow.includes('รักษา') || idLow.includes('ฟื้นฟู') || idLow.includes('แพทย์')) {
    effect = 'RESTORE_HEALTH'; target = 'SINGLE_ALLY'; missions = ['RESCUE', 'SUPPORT'];
  } else if (idLow.includes('cleanse') || idLow.includes('purif') || idLow.includes('detox') || idLow.includes('ชำระ') || idLow.includes('ถอนพิษ')) {
    effect = 'REMOVE_STATUS'; target = 'SINGLE_ALLY'; missions = ['RESCUE', 'SUPPORT'];
  } else if (idLow.includes('shield') || idLow.includes('barrier') || idLow.includes('aegis') || idLow.includes('ward') || idLow.includes('ม่าน') || idLow.includes('ปราการ')) {
    effect = 'CREATE_BARRIER'; target = 'TEAM_AREA'; missions = ['DEFENSE', 'RESCUE'];
  } else if (idLow.includes('tank') || idLow.includes('guard') || idLow.includes('armor') || idLow.includes('ป้องกัน')) {
    effect = 'ABSORB_DAMAGE'; target = 'SELF'; missions = ['DEFENSE', 'COMBAT'];
  } else if (idLow.includes('summon') || idLow.includes('golem') || idLow.includes('shadow_legion') || idLow.includes('อัญเชิญ')) {
    effect = 'SUMMON_REGISTERED_ENTITY'; target = 'TEAM_AREA'; missions = ['COMBAT', 'EXPLORATION'];
  } else if (idLow.includes('construct') || idLow.includes('bridge') || idLow.includes('โครงสร้าง')) {
    effect = 'CREATE_VALID_CONSTRUCT'; target = 'ENVIRONMENT'; missions = ['RESCUE', 'DEFENSE'];
  } else if (idLow.includes('detect') || idLow.includes('sense') || idLow.includes('scout') || idLow.includes('trap') || idLow.includes('ตรวจจับ') || idLow.includes('สำรวจ')) {
    effect = 'MODIFY_DETECTION'; target = 'ENVIRONMENT'; missions = ['EXPLORATION', 'RESEARCH'];
  } else if (idLow.includes('dash') || idLow.includes('step') || idLow.includes('swift') || idLow.includes('mobility') || idLow.includes('speed') || idLow.includes('ก้าว') || idLow.includes('ความเร็ว')) {
    effect = 'MODIFY_MOVEMENT'; target = 'SELF'; missions = ['EXPLORATION', 'RESCUE', 'COMBAT'];
  } else if (idLow.includes('craft') || idLow.includes('forge') || idLow.includes('smith') || idLow.includes('alchemy') || idLow.includes('farm') || idLow.includes('cook') || idLow.includes('หลอม') || idLow.includes('แปรธาตุ') || idLow.includes('ช่าง')) {
    effect = 'SUPPORT_PRODUCTION'; target = 'PROJECT'; missions = ['SUPPORT', 'RESEARCH'];
  } else if (idLow.includes('enchant') || idLow.includes('rune') || idLow.includes('repair') || idLow.includes('จารึก') || idLow.includes('อุปกรณ์')) {
    effect = 'MODIFY_ITEM_PROPERTY'; target = 'ITEM'; missions = ['SUPPORT', 'RESEARCH'];
  } else if (idLow.includes('research') || idLow.includes('scholar') || idLow.includes('theory') || idLow.includes('science') || idLow.includes('วิจัย') || idLow.includes('วิเคราะห์')) {
    effect = 'SUPPORT_RESEARCH'; target = 'PROJECT'; missions = ['RESEARCH', 'SUPPORT'];
  } else if (idLow.includes('teach') || idLow.includes('mentor') || idLow.includes('learn') || idLow.includes('สอน') || idLow.includes('เรียน')) {
    effect = 'SUPPORT_LEARNING'; target = 'SINGLE_ALLY'; missions = ['SUPPORT', 'RESEARCH'];
  } else if (idLow.includes('mana') || idLow.includes('ether') || idLow.includes('flow') || idLow.includes('efficiency') || idLow.includes('มานา') || idLow.includes('อีเธอร์')) {
    effect = 'MODIFY_RESOURCE'; target = 'SELF'; missions = ['SUPPORT', 'COMBAT'];
  } else if (idLow.includes('fire') || idLow.includes('ice') || idLow.includes('lightning') || idLow.includes('flame') || idLow.includes('element') || idLow.includes('strike') || idLow.includes('slash') || idLow.includes('pierce') || idLow.includes('ดาบ') || idLow.includes('ไฟ') || idLow.includes('สายฟ้า')) {
    effect = 'CHANGE_DAMAGE_TYPE'; target = 'SINGLE_ENEMY'; missions = ['COMBAT'];
  } else if (idLow.includes('gravity') || idLow.includes('bind') || idLow.includes('stun') || idLow.includes('curse') || idLow.includes('แรงโน้มถ่วง')) {
    effect = 'APPLY_STATUS'; target = 'SINGLE_ENEMY'; missions = ['COMBAT', 'DEFENSE'];
  } else if (idLow.includes('nature') || idLow.includes('weather') || idLow.includes('terrain') || idLow.includes('ธรรมชาติ')) {
    effect = 'MODIFY_ENVIRONMENT'; target = 'ENVIRONMENT'; missions = ['EXPLORATION', 'SUPPORT'];
  }

  let familyId: PowerFamilyId2;
  if (isCommon) {
    if (effect === 'SUPPORT_RESEARCH' || effect === 'SUPPORT_LEARNING') familyId = 'COM_KNOWLEDGE_SCIENCE';
    else if (effect === 'SUPPORT_PRODUCTION' || effect === 'MODIFY_ITEM_PROPERTY') familyId = 'COM_CRAFTSMANSHIP';
    else if (effect === 'MODIFY_DETECTION') familyId = 'COM_PERCEPTION_SURVEY';
    else if (effect === 'RESTORE_HEALTH' || effect === 'REMOVE_STATUS') familyId = 'COM_PROFESSIONAL_APPLIED';
    else if (s.category === 'social') familyId = 'COM_STRATEGY_LEADERSHIP';
    else familyId = 'COM_PHYSICAL_DISCIPLINE';
  } else if (isIsekai) {
    if (effect === 'RESTORE_HEALTH') familyId = 'BLESS_HEALING';
    else if (effect === 'CREATE_BARRIER' || effect === 'ABSORB_DAMAGE') familyId = 'BLESS_PROTECTION';
    else if (effect === 'SUMMON_REGISTERED_ENTITY') familyId = 'BLESS_SUMMONING';
    else if (effect === 'SUPPORT_PRODUCTION' || effect === 'MODIFY_ITEM_PROPERTY') familyId = 'BLESS_CRAFTSMANSHIP';
    else if (effect === 'SUPPORT_RESEARCH') familyId = 'BLESS_MAGICAL_RESEARCH';
    else if (effect === 'MODIFY_DETECTION') familyId = 'BLESS_PERCEPTION';
    else if (effect === 'CHANGE_DAMAGE_TYPE') familyId = 'BLESS_ELEMENTAL_AFFINITY';
    else if (effect === 'MODIFY_RESOURCE') familyId = 'BLESS_MAGICAL_CONTROL';
    else familyId = 'BLESS_PHYSICAL_ENHANCEMENT';
  } else {
    if (effect === 'RESTORE_HEALTH') familyId = 'HUN_HEALING_RESTORATION';
    else if (effect === 'CREATE_BARRIER') familyId = 'HUN_BARRIER_CREATION';
    else if (effect === 'ABSORB_DAMAGE') familyId = 'HUN_DEFENSIVE_ABILITIES';
    else if (effect === 'SUMMON_REGISTERED_ENTITY') familyId = 'HUN_SUMMONING';
    else if (effect === 'CREATE_VALID_CONSTRUCT') familyId = 'HUN_CONSTRUCT_CREATION';
    else if (effect === 'SUPPORT_PRODUCTION' || effect === 'MODIFY_ITEM_PROPERTY') familyId = 'HUN_MATERIAL_MANIPULATION';
    else if (effect === 'SUPPORT_RESEARCH') familyId = 'HUN_INFORMATION_ABILITIES';
    else if (effect === 'MODIFY_DETECTION') familyId = 'HUN_DETECTION_ANALYSIS';
    else if (effect === 'MODIFY_MOVEMENT') familyId = 'HUN_SPEED_MOBILITY';
    else if (effect === 'CHANGE_DAMAGE_TYPE') familyId = 'HUN_ELEMENTAL_MANIPULATION';
    else if (effect === 'APPLY_STATUS') familyId = 'HUN_GRAVITY_MANIPULATION';
    else if (effect === 'MODIFY_RESOURCE') familyId = 'HUN_RESOURCE_MANIPULATION';
    else familyId = 'HUN_PHYSICAL_ENHANCEMENT';
  }

  return { effect, familyId, target, missions, isSuper: !isCommon };
}

function buildLegacySkills223(): PowerSkillDefinition2[] {
  return SKILLS_DATA.map((s) => {
    const mapped = inferEffectAndFamilyForLegacySkill(s);
    const handler = TYPED_EFFECT_HANDLERS_17[mapped.effect];
    const isHunter = s.world === 'hunter';
    const mag = Math.max(
      handler.minMagnitude,
      Math.min(handler.maxMagnitude, Math.round((s.basePowerBonus || 6) * 2.1 + (s.tier || 1) * 3))
    );
    const validTarget = handler.validTargetTypes.includes(mapped.target)
      ? mapped.target
      : handler.validTargetTypes[0];

    return {
      skillId: s.id,
      version: PHASE_11_5_POWER_VERSION,
      nameTh: s.name,
      descriptionTh: s.description,
      worldScope: s.world,
      sourceType: POWER_FAMILY_SPEC_BY_ID[mapped.familyId].sourceType,
      powerFamilyId: mapped.familyId,
      isSupernatural: mapped.isSuper,
      requiresAwakening: isHunter && mapped.isSuper,
      requiresPostFirstGate: isHunter,
      minAgeMonths: mapped.isSuper ? 144 : 120,
      effectHandlerId: mapped.effect,
      effectMagnitude: mag,
      stackingPolicy: handler.stackingPolicy,
      resourceCost: Math.max(4, handler.baseResourceCost),
      cooldownMonths: mapped.effect === 'SUMMON_REGISTERED_ENTITY' ? 1 : 0,
      targetType: validTarget,
      componentIds: POWER_FAMILY_SPEC_BY_ID[mapped.familyId].compatibleComponentIds.slice(0, 3),
      limitationsTh: [handler.antiExploitRuleTh],
      professionalDomainTag: POWER_FAMILY_SPEC_BY_ID[mapped.familyId].careerFamilyId,
      missionSuitability: mapped.missions,
      legacySkillId: s.id,
    };
  });
}

function generateSupplementSkills(params: {
  world: WorldType | 'common';
  neededCount: number;
  families: PowerFamilySpec2[];
  prefix: string;
}): PowerSkillDefinition2[] {
  const results: PowerSkillDefinition2[] = [];
  const tierLabels = [
    'พื้นฐาน',
    'ประยุกต์',
    'ควบคุมละเอียด',
    'สนับสนุนทีม',
    'ปฏิบัติการภาคสนาม',
    'มาตรฐานวิชาชีพ',
    'ป้องกันและกู้ภัย',
    'วิเคราะห์เชิงลึก',
    'เชี่ยวชาญเฉพาะทาง',
    'ขั้นสูง',
  ];
  const effectActionNames: Record<TypedEffectType2, string> = {
    MODIFY_ATTRIBUTE: 'ปรับสมดุลสมรรถภาพ',
    MODIFY_RESOURCE: 'จัดระเบียบพลังงาน',
    RESTORE_HEALTH: 'เยียวยาฟื้นฟูร่างกาย',
    APPLY_STATUS: 'ตรึงและลดแรงเป้าหมาย',
    REMOVE_STATUS: 'ชำระล้างสถานะผิดปกติ',
    MODIFY_MOVEMENT: 'เร่งจังหวะการเคลื่อนที่',
    MODIFY_DETECTION: 'ตรวจจับและวิเคราะห์พื้นที่',
    CREATE_BARRIER: 'กางม่านป้องกัน',
    ABSORB_DAMAGE: 'ตั้งรับดูดซับแรงปะทะ',
    CHANGE_DAMAGE_TYPE: 'แปรคุณสมบัติพลังงานโจมตี',
    MODIFY_ENVIRONMENT: 'ปรับสมดุลสภาพแวดล้อม',
    MODIFY_ITEM_PROPERTY: 'เสริมคุณสมบัติอุปกรณ์',
    SUPPORT_PRODUCTION: 'ยกระดับคุณภาพงานผลิต',
    SUPPORT_RESEARCH: 'เร่งวิเคราะห์งานวิจัย',
    SUPPORT_LEARNING: 'ถ่ายทอดและเร่งความเข้าใจ',
    CREATE_VALID_CONSTRUCT: 'ก่อรูปโครงสร้างค้ำจุน',
    SUMMON_REGISTERED_ENTITY: 'อัญเชิญหน่วยผู้ช่วยลงทะเบียน',
  };

  for (let i = 0; i < params.neededCount; i++) {
    const fam = params.families[i % params.families.length];
    const effect = fam.allowedEffectIds[Math.floor(i / params.families.length) % fam.allowedEffectIds.length];
    const handler = TYPED_EFFECT_HANDLERS_17[effect];
    const tierIdx = Math.floor(i / Math.max(1, Math.floor(params.neededCount / tierLabels.length))) % tierLabels.length;
    const isSuper = params.world !== 'common';
    const isHunter = params.world === 'hunter';
    const mag = Math.max(
      handler.minMagnitude,
      Math.min(handler.maxMagnitude, Math.round(handler.minMagnitude + ((handler.maxMagnitude - handler.minMagnitude) * (0.25 + (tierIdx / 14)))))
    );
    const id = `${params.prefix}_${String(i + 1).padStart(3, '0')}`;
    const missions: MissionContextType2[] =
      effect === 'RESTORE_HEALTH' || effect === 'REMOVE_STATUS' ? ['RESCUE', 'SUPPORT'] :
      effect === 'CREATE_BARRIER' || effect === 'ABSORB_DAMAGE' ? ['DEFENSE', 'RESCUE'] :
      effect === 'MODIFY_DETECTION' || effect === 'MODIFY_ENVIRONMENT' ? ['EXPLORATION', 'RESEARCH'] :
      effect === 'SUPPORT_RESEARCH' || effect === 'SUPPORT_LEARNING' || effect === 'SUPPORT_PRODUCTION' || effect === 'MODIFY_ITEM_PROPERTY' ? ['RESEARCH', 'SUPPORT'] :
      ['COMBAT', 'EXPLORATION'];

    results.push({
      skillId: id,
      version: PHASE_11_5_POWER_VERSION,
      nameTh: `${effectActionNames[effect]}: ${fam.nameTh} (${tierLabels[tierIdx]} #${i + 1})`,
      descriptionTh: `ทักษะสาย${fam.nameTh} สำหรับ${effectActionNames[effect]}อย่างเป็นระบบและปลอดภัยภายใต้ข้อจำกัดของทรัพยากรจริง`,
      worldScope: params.world,
      sourceType: fam.sourceType,
      powerFamilyId: fam.familyId,
      isSupernatural: isSuper,
      requiresAwakening: isHunter,
      requiresPostFirstGate: isHunter,
      minAgeMonths: isSuper ? 144 : 120,
      effectHandlerId: effect,
      effectMagnitude: mag,
      stackingPolicy: handler.stackingPolicy,
      resourceCost: Math.max(4, handler.baseResourceCost + (tierIdx >= 7 ? 2 : 0)),
      cooldownMonths: effect === 'SUMMON_REGISTERED_ENTITY' ? 1 : 0,
      targetType: handler.validTargetTypes[0],
      componentIds: fam.compatibleComponentIds.slice(0, 3),
      limitationsTh: [handler.antiExploitRuleTh, fam.defaultLimitationsTh[0]],
      professionalDomainTag: fam.careerFamilyId,
      missionSuitability: missions,
    });
  }
  return results;
}

const LEGACY_SKILLS_223 = buildLegacySkills223();
const legacyCommonCount = LEGACY_SKILLS_223.filter((s) => s.worldScope === 'common').length;
const legacyIsekaiCount = LEGACY_SKILLS_223.filter((s) => s.worldScope === 'isekai').length;
const legacyHunterCount = LEGACY_SKILLS_223.filter((s) => s.worldScope === 'hunter').length;

export const POWER_SKILLS_360: PowerSkillDefinition2[] = [
  ...LEGACY_SKILLS_223,
  ...generateSupplementSkills({
    world: 'common',
    neededCount: Math.max(0, 60 - legacyCommonCount),
    families: COMMON_DISCIPLINE_FAMILIES_6,
    prefix: 'skill_p115_com',
  }),
  ...generateSupplementSkills({
    world: 'isekai',
    neededCount: Math.max(0, 150 - legacyIsekaiCount),
    families: ISEKAI_BLESSING_FAMILIES_20,
    prefix: 'skill_p115_ise',
  }),
  ...generateSupplementSkills({
    world: 'hunter',
    neededCount: Math.max(0, 150 - legacyHunterCount),
    families: HUNTER_POWER_FAMILIES_20,
    prefix: 'skill_p115_hun',
  }),
];

// =========================================================================
// 4. ACYCLIC EVOLUTION NODES (160 = 40 SUPERNATURAL FAMILIES x 4 TIERS/BRANCHES)
// Tier 1: Linear foundation
// Tier 2A: High Output / Wide Scale (mutually exclusive with 2B, trade-off: higher cost / lower efficiency)
// Tier 2B: High Control / Efficiency / Professional Precision (mutually exclusive with 2A, trade-off: lower peak output)
// Tier 3: Convergent / Hybrid / Conditional mastery synthesis
// =========================================================================

function buildEvolutionNodes160(): EvolutionNode2[] {
  const nodes: EvolutionNode2[] = [];
  const superFamilies = [...ISEKAI_BLESSING_FAMILIES_20, ...HUNTER_POWER_FAMILIES_20];

  for (const fam of superFamilies) {
    const slug = fam.familyId.toLowerCase();
    const graphId = `evograph_${slug}`;
    const isHunter = fam.worldScope === 'hunter';
    const powerIds = ALL_POWER_DEFINITIONS_200
      .filter((p) => p.powerFamilyId === fam.familyId)
      .map((p) => p.id);

    const n1Id = `evo_${slug}_t1_foundation`;
    const n2aId = `evo_${slug}_t2a_output`;
    const n2bId = `evo_${slug}_t2b_control`;
    const n3Id = `evo_${slug}_t3_synthesis`;

    nodes.push(
      {
        nodeId: n1Id,
        graphId,
        powerFamilyId: fam.familyId,
        worldScope: fam.worldScope as WorldType,
        pathKind: 'LINEAR',
        tier: 1,
        nameTh: `วิวัฒนาการขั้นที่ 1: จัดระเบียบแก่น${fam.nameTh}`,
        hiddenClueTh: 'ต้องฝึกฝนพื้นฐานและเข้าใจข้อจำกัดของพลังจนมั่นคงก่อน',
        descriptionTh: `ยกระดับความเสถียรและการควบคุมของ${fam.nameTh}ให้พร้อมสำหรับการใช้งานจริงในทุกบริบท`,
        sourcePowerIds: powerIds,
        requiredNodeIds: [],
        forbiddenNodeIds: [],
        requirements: {
          minMastery: 30,
          minAgeMonths: 168,
          requiredKnowledgeTags: fam.knowledgeRequirements.slice(0, 1),
          requiredExperienceMonths: 6,
          requiredResearchCount: 0,
          resourceCostMoney: 400,
          requiresPostFirstGate: isHunter,
        },
        attributeDeltas: { control: 8, stability: 8, efficiency: 6, output: 5 },
        addedCapabilities: [`${slug}_stabilized`],
        modifiedEffectIds: fam.allowedEffectIds.slice(0, 2),
        tradeOffLimitationsTh: ['ต้องฝึกทบทวนควบคุมอย่างต่อเนื่องหากเปลี่ยนรูปแบบใช้งาน'],
        professionalApplicationsUnlocked: [`papp_evo_${slug}_t1`],
        reversible: false,
      },
      {
        nodeId: n2aId,
        graphId,
        powerFamilyId: fam.familyId,
        worldScope: fam.worldScope as WorldType,
        pathKind: 'BRANCHING',
        tier: 2,
        nameTh: `วิวัฒนาการแขนง A (กำลังและขอบเขต): มหาศักยภาพ${fam.nameTh}`,
        hiddenClueTh: 'เส้นทางแยกที่แลกความประหยัดพลังงานกับกำลังขับเคลื่อนและระยะที่เหนือกว่า',
        descriptionTh: `มุ่งเน้นแรงขับเคลื่อน ความจุ และขอบเขตสูงสุดของ${fam.nameTh} เหมาะกับภารกิจกดดันสูง`,
        sourcePowerIds: powerIds,
        requiredNodeIds: [n1Id],
        forbiddenNodeIds: [n2bId],
        requirements: {
          minMastery: 55,
          minAgeMonths: 192,
          requiredKnowledgeTags: fam.knowledgeRequirements,
          requiredExperienceMonths: 12,
          requiredResearchCount: 1,
          resourceCostMoney: 1200,
          requiresPostFirstGate: isHunter,
        },
        attributeDeltas: { output: 16, capacity: 12, range: 10, efficiency: -6, stability: -4 },
        addedCapabilities: [`${slug}_high_output`],
        modifiedEffectIds: fam.allowedEffectIds.slice(0, 3),
        tradeOffLimitationsTh: ['สิ้นเปลืองทรัพยากรต่อครั้งเพิ่มขึ้น (+20%)', 'ไม่สามารถเลือกแขนงควบคุมละเอียด (แขนง B) ควบคู่ได้'],
        professionalApplicationsUnlocked: [`papp_evo_${slug}_t2a`],
        reversible: false,
      },
      {
        nodeId: n2bId,
        graphId,
        powerFamilyId: fam.familyId,
        worldScope: fam.worldScope as WorldType,
        pathKind: 'BRANCHING',
        tier: 2,
        nameTh: `วิวัฒนาการแขนง B (ควบคุมและประณีต): ศิลปะจุลภาค${fam.nameTh}`,
        hiddenClueTh: 'เส้นทางแยกที่แลกเพดานความรุนแรงสูงสุดกับความแม่นยำ ความเสถียร และการประยุกต์วิชาชีพ',
        descriptionTh: `มุ่งเน้นความละเอียด การประหยัดทรัพยากร และความยืดหยุ่นของ${fam.nameTh} เหมาะกับงานวิจัย วิชาชีพ และสนับสนุนทีม`,
        sourcePowerIds: powerIds,
        requiredNodeIds: [n1Id],
        forbiddenNodeIds: [n2aId],
        requirements: {
          minMastery: 55,
          minAgeMonths: 192,
          requiredKnowledgeTags: fam.knowledgeRequirements,
          requiredExperienceMonths: 12,
          requiredResearchCount: 1,
          resourceCostMoney: 1200,
          requiresPostFirstGate: isHunter,
        },
        attributeDeltas: { control: 16, efficiency: 14, stability: 10, versatility: 10, output: -5 },
        addedCapabilities: [`${slug}_precision_mastery`],
        modifiedEffectIds: fam.allowedEffectIds,
        tradeOffLimitationsTh: ['เพดานแรงปะทะสูงสุดต่ำกว่าแขนงกำลัง', 'ไม่สามารถเลือกแขนงกำลังสูงสุด (แขนง A) ควบคู่ได้'],
        professionalApplicationsUnlocked: [`papp_evo_${slug}_t2b`],
        reversible: false,
      },
      {
        nodeId: n3Id,
        graphId,
        powerFamilyId: fam.familyId,
        worldScope: fam.worldScope as WorldType,
        pathKind: isHunter ? 'CONDITIONAL' : 'CONVERGENT',
        tier: 3,
        nameTh: `วิวัฒนาการขั้นสูงสุด (สังเคราะห์): เอกลักษณ์สมบูรณ์แห่ง${fam.nameTh}`,
        hiddenClueTh: 'ต้องเชี่ยวชาญขั้นที่ 2 ผ่านงานวิจัยจริง และผ่านบททดสอบความชำนาญระดับปรมาจารย์',
        descriptionTh: `หลอมรวมประสบการณ์ การวิจัย และความเชี่ยวชาญของ${fam.nameTh}จนเกิดรูปแบบเฉพาะตัวที่สมบูรณ์และถ่ายทอดเป็นตำราได้`,
        sourcePowerIds: powerIds,
        // Note: requires T1 + at least one T2 branch checked by engine (DAG edge points to n1Id so both 2A and 2B converge cleanly without cycles)
        requiredNodeIds: [n1Id],
        forbiddenNodeIds: [],
        requirements: {
          minMastery: 78,
          minAgeMonths: 228,
          requiredKnowledgeTags: fam.knowledgeRequirements,
          requiredExperienceMonths: 24,
          requiredResearchCount: 2,
          resourceCostMoney: 3200,
          requiresPostFirstGate: isHunter,
        },
        attributeDeltas: { output: 10, control: 12, efficiency: 8, versatility: 14, stability: 10 },
        addedCapabilities: [`${slug}_apex_synthesis`],
        modifiedEffectIds: fam.allowedEffectIds,
        tradeOffLimitationsTh: ['ต้องมีวิวัฒนาการขั้นที่ 2 อย่างน้อย 1 แขนงก่อนปลดล็อก', 'ต้องรักษาวินัยและข้อจำกัดทรัพยากรตามมาตรฐานปรมาจารย์'],
        professionalApplicationsUnlocked: [`papp_evo_${slug}_t3`],
        reversible: false,
      }
    );
  }

  return nodes;
}

export const EVOLUTION_NODES_160: EvolutionNode2[] = buildEvolutionNodes160();

// =========================================================================
// 5. SKILL FUSION PATTERNS (60: 18 LEGACY + 42 NEW)
// =========================================================================

const SUPPLEMENT_FUSION_42: Array<{
  id: string;
  world: WorldType | 'common';
  nameTh: string;
  descTh: string;
  tagA: string;
  tagB: string;
  effect: TypedEffectType2;
  minMastery: number;
  cap: number;
}> = [
  // 14 Common
  { id: 'fus_com_01_triage_ward', world: 'common', nameTh: 'ปฐมพยาบาลคุ้มกันสนาม', descTh: 'ผสานการปฐมพยาบาลกับการจัดตำแหน่งป้องกันทีม', tagA: 'healing', tagB: 'defense', effect: 'RESTORE_HEALTH', minMastery: 30, cap: 34 },
  { id: 'fus_com_02_precision_craft', world: 'common', nameTh: 'วิศวกรรมวัดละเอียด', descTh: 'ผสานการสังเกตละเอียดกับงานช่างเพื่อลดของเสียการผลิต', tagA: 'craft', tagB: 'analysis', effect: 'SUPPORT_PRODUCTION', minMastery: 30, cap: 32 },
  { id: 'fus_com_03_scout_command', world: 'common', nameTh: 'แผนผังลาดตระเวนประสานทีม', descTh: 'ผสานการสำรวจพื้นที่กับการสั่งการทีมอย่างแม่นยำ', tagA: 'detection', tagB: 'leadership', effect: 'MODIFY_DETECTION', minMastery: 30, cap: 34 },
  { id: 'fus_com_04_agile_guard', world: 'common', nameTh: 'ก้าวหลบปัดป้องสมดุล', descTh: 'ผสานความคล่องตัวกับการตั้งรับแรงกระแทก', tagA: 'mobility', tagB: 'defense', effect: 'ABSORB_DAMAGE', minMastery: 35, cap: 32 },
  { id: 'fus_com_05_research_pedagogy', world: 'common', nameTh: 'หลักสูตรวิจัยเชิงปฏิบัติ', descTh: 'ผสานระเบียบวิธีวิจัยกับการถ่ายทอดความรู้', tagA: 'research', tagB: 'learning', effect: 'SUPPORT_LEARNING', minMastery: 30, cap: 30 },
  { id: 'fus_com_06_field_repair', world: 'common', nameTh: 'ซ่อมบำรุงอุปกรณ์กลางภารกิจ', descTh: 'ผสานงานช่างกับวินัยภาคสนามเพื่อคงสภาพเครื่องมือ', tagA: 'craft', tagB: 'physical', effect: 'MODIFY_ITEM_PROPERTY', minMastery: 35, cap: 28 },
  { id: 'fus_com_07_calm_detox', world: 'common', nameTh: 'กำหนดลมหายใจต้านพิษและแรงกดดัน', descTh: 'ผสานการควบคุมร่างกายกับความรู้เวชศาสตร์', tagA: 'physical', tagB: 'medical', effect: 'REMOVE_STATUS', minMastery: 30, cap: 28 },
  { id: 'fus_com_08_logistics_drill', world: 'common', nameTh: 'จังหวะส่งกำลังบำรุงไร้รอยต่อ', descTh: 'ผสานการวางแผนกลยุทธ์กับการบริหารทรัพยากรทีม', tagA: 'leadership', tagB: 'production', effect: 'MODIFY_ATTRIBUTE', minMastery: 35, cap: 28 },
  { id: 'fus_com_09_terrain_brace', world: 'common', nameTh: 'ใช้ภูมิประเทศตั้งแนวค้ำยัน', descTh: 'ผสานการสำรวจภูมิประเทศกับการก่อโครงสร้างชั่วคราว', tagA: 'detection', tagB: 'craft', effect: 'CREATE_VALID_CONSTRUCT', minMastery: 35, cap: 32 },
  { id: 'fus_com_10_empirical_assay', world: 'common', nameTh: 'ตรวจสอบคุณภาพวัสดุเชิงวิทยาศาสตร์', descTh: 'ผสานวิทยาศาสตร์วิเคราะห์กับหัตถศิลป์', tagA: 'science', tagB: 'craft', effect: 'SUPPORT_RESEARCH', minMastery: 30, cap: 32 },
  { id: 'fus_com_11_rescue_sprint', world: 'common', nameTh: 'วิ่งฝ่าแนวเสี่ยงลำเลียงผู้บาดเจ็บ', descTh: 'ผสานความเร็วร่างกายกับการปฐมพยาบาล', tagA: 'mobility', tagB: 'healing', effect: 'MODIFY_MOVEMENT', minMastery: 35, cap: 30 },
  { id: 'fus_com_12_safety_audit', world: 'common', nameTh: 'ตรวจสอบความเสี่ยงก่อนปฏิบัติการ', descTh: 'ผสานการวิเคราะห์ข้อมูลกับมาตรฐานความปลอดภัย', tagA: 'analysis', tagB: 'professional', effect: 'MODIFY_DETECTION', minMastery: 30, cap: 34 },
  { id: 'fus_com_13_morale_anchor', world: 'common', nameTh: 'คำสั่งพยุงสติในภาวะวิกฤต', descTh: 'ผสานภาวะผู้นำกับจิตวิทยาการแพทย์', tagA: 'leadership', tagB: 'medical', effect: 'REMOVE_STATUS', minMastery: 35, cap: 28 },
  { id: 'fus_com_14_workshop_mentor', world: 'common', nameTh: 'ถ่ายทอดฝีมือช่างในโรงปฏิบัติการ', descTh: 'ผสานทักษะผลิตกับการฝึกสอนศิษย์', tagA: 'production', tagB: 'learning', effect: 'SUPPORT_PRODUCTION', minMastery: 30, cap: 32 },

  // 14 Isekai
  { id: 'fus_ise_01_steam_barrier', world: 'isekai', nameTh: 'ม่านไอน้ำหักเหความร้อน', descTh: 'ผสานเวทน้ำกับเวทไฟควบคุมสร้างแนวป้องกันอุณหภูมิ', tagA: 'elemental', tagB: 'barrier', effect: 'CREATE_BARRIER', minMastery: 40, cap: 40 },
  { id: 'fus_ise_02_runic_triage', world: 'isekai', nameTh: 'จารึกวงจรเยียวยาประหยัดมานา', descTh: 'ผสานการควบคุมวงจรเวทกับพรแห่งการเยียวยา', tagA: 'control', tagB: 'healing', effect: 'RESTORE_HEALTH', minMastery: 40, cap: 42 },
  { id: 'fus_ise_03_alchemical_soil', world: 'isekai', nameTh: 'แปรธาตุฟื้นฟูดินและระบบนิเวศ', descTh: 'ผสานการแปรธาตุกับศาสตร์ธรรมชาติและกสิกรรม', tagA: 'alchemy', tagB: 'nature', effect: 'SUPPORT_PRODUCTION', minMastery: 35, cap: 36 },
  { id: 'fus_ise_04_mana_blade_precision', world: 'isekai', nameTh: 'คมเวทประณีตประสานเพลงดาบ', descTh: 'ผสานการเสริมกำลังกายกับวงจรเวทควบคุมละเอียด', tagA: 'physical', tagB: 'magic', effect: 'CHANGE_DAMAGE_TYPE', minMastery: 40, cap: 36 },
  { id: 'fus_ise_05_spirit_cartography', world: 'isekai', nameTh: 'แผนที่ภูตตรวจจับภัยธรรมชาติ', descTh: 'ผสานการสื่อสารจิตวิญญาณกับการรับรู้ระยะไกล', tagA: 'spirit', tagB: 'detection', effect: 'MODIFY_DETECTION', minMastery: 35, cap: 38 },
  { id: 'fus_ise_06_spatial_ward', world: 'isekai', nameTh: 'ม่านพับพิกัดเบี่ยงแรงปะทะ', descTh: 'ผสานเวทมิติกับปราการศักดิ์สิทธิ์', tagA: 'spatial', tagB: 'protection', effect: 'ABSORB_DAMAGE', minMastery: 45, cap: 38 },
  { id: 'fus_ise_07_scholar_construct', world: 'isekai', nameTh: 'โครงสร้างรูนจำลองห้องทดลอง', descTh: 'ผสานการวิจัยเวทกับการจารึกอักขระรูน', tagA: 'research', tagB: 'runes', effect: 'CREATE_VALID_CONSTRUCT', minMastery: 40, cap: 36 },
  { id: 'fus_ise_08_harmonic_summon', world: 'isekai', nameTh: 'พันธสัญญาผู้ช่วยประหยัดมานา', descTh: 'ผสานศาสตร์อัญเชิญกับการควบคุมวงจรเวท', tagA: 'summoning', tagB: 'control', effect: 'SUMMON_REGISTERED_ENTITY', minMastery: 45, cap: 38 },
  { id: 'fus_ise_09_herbal_cleanse', world: 'isekai', nameTh: 'โอสถสกัดชำระคำสาปและพิษ', descTh: 'ผสานการแปรธาตุกับเวทชำระล้าง', tagA: 'alchemy', tagB: 'healing', effect: 'REMOVE_STATUS', minMastery: 35, cap: 30 },
  { id: 'fus_ise_10_artisan_enchant', world: 'isekai', nameTh: 'หัตถศิลป์รูนเสริมความทนทาน', descTh: 'ผสานช่างศัสตรากับศิลปะการสร้างสรรค์', tagA: 'craft', tagB: 'runes', effect: 'MODIFY_ITEM_PROPERTY', minMastery: 40, cap: 30 },
  { id: 'fus_ise_11_wind_marshal', world: 'isekai', nameTh: 'สายลมส่งสัญญาณบัญชาการทีม', descTh: 'ผสานธาตุลมกับภาวะผู้นำประสานทีม', tagA: 'elemental', tagB: 'leadership', effect: 'MODIFY_MOVEMENT', minMastery: 40, cap: 32 },
  { id: 'fus_ise_12_archive_mentorship', world: 'isekai', nameTh: 'ตำราอักขระเร่งความเข้าใจศิษย์', descTh: 'ผสานองค์ความรู้กับการเรียนรู้เร็ว', tagA: 'knowledge', tagB: 'learning', effect: 'SUPPORT_LEARNING', minMastery: 35, cap: 32 },
  { id: 'fus_ise_13_grove_sanctuary', world: 'isekai', nameTh: 'เขตพงไพรปรับสภาพแวดล้อมปลอดภัย', descTh: 'ผสานธรรมชาติกับปราการพิทักษ์', tagA: 'nature', tagB: 'protection', effect: 'MODIFY_ENVIRONMENT', minMastery: 40, cap: 34 },
  { id: 'fus_ise_14_mana_recovery_cadence', world: 'isekai', nameTh: 'จังหวะหมุนเวียนมานาเชิงวิจัย', descTh: 'ผสานการควบคุมมานากับทฤษฎีวิจัยเวท (คุมเพดานไม่เกิดลูปไม่จำกัด)', tagA: 'magic', tagB: 'research', effect: 'MODIFY_RESOURCE', minMastery: 45, cap: 18 },

  // 14 Hunter (Post-First-Gate)
  { id: 'fus_hun_01_gravity_scaffold', world: 'hunter', nameTh: 'โครงค้ำยันแรงโน้มถ่วงกู้ภัย', descTh: 'ผสานแรงโน้มถ่วงกับการสร้างโครงสร้างพลังงานเพื่อพยุงอาคาร', tagA: 'gravity', tagB: 'construct', effect: 'CREATE_VALID_CONSTRUCT', minMastery: 40, cap: 38 },
  { id: 'fus_hun_02_radar_barrier', world: 'hunter', nameTh: 'ม่านป้องกันปรับมุมตามเรดาร์', descTh: 'ผสานการตรวจจับวิเคราะห์กับการสร้างม่านป้องกัน', tagA: 'detection', tagB: 'barrier', effect: 'CREATE_BARRIER', minMastery: 40, cap: 42 },
  { id: 'fus_hun_03_ether_triage_dash', world: 'hunter', nameTh: 'พุ่งสกัดลำเลียงและปฐมพยาบาลอีเธอร์', descTh: 'ผสานความเร็วคล่องตัวกับเวชกรรมฟื้นฟูสนาม', tagA: 'mobility', tagB: 'healing', effect: 'RESTORE_HEALTH', minMastery: 40, cap: 40 },
  { id: 'fus_hun_04_crystal_alloy_reforge', world: 'hunter', nameTh: 'หลอมผสานคริสตัลเสริมอุปกรณ์ฮันเตอร์', descTh: 'ผสานการแปรรูปวัสดุกับการถ่ายโอนพลังงานคริสตัล', tagA: 'material', tagB: 'crystal', effect: 'MODIFY_ITEM_PROPERTY', minMastery: 40, cap: 30 },
  { id: 'fus_hun_05_vector_shock_guard', world: 'hunter', nameTh: 'ตั้งรับสะท้อนเวกเตอร์แรงกระแทก', descTh: 'ผสานการป้องกันกายภาพกับเวกเตอร์แรง', tagA: 'defense', tagB: 'force', effect: 'ABSORB_DAMAGE', minMastery: 40, cap: 38 },
  { id: 'fus_hun_06_thermal_containment', world: 'hunter', nameTh: 'เขตควบคุมอุณหภูมิและความดันเกต', descTh: 'ผสานธาตุกับการปรับตัวต่อสภาพแวดล้อมสุดขั้ว', tagA: 'elemental', tagB: 'adaptation', effect: 'MODIFY_ENVIRONMENT', minMastery: 40, cap: 36 },
  { id: 'fus_hun_07_tactical_recon_unit', world: 'hunter', nameTh: 'หน่วยอัญเชิญลาดตระเวนเชื่อมข้อมูล', descTh: 'ผสานการอัญเชิญหน่วยพลังงานกับเครือข่ายสารสนเทศ', tagA: 'summoning', tagB: 'information', effect: 'SUMMON_REGISTERED_ENTITY', minMastery: 45, cap: 38 },
  { id: 'fus_hun_08_spatial_logistics', world: 'hunter', nameTh: 'ลำเลียงเวชภัณฑ์ผ่านพิกัดมิติ', descTh: 'ผสานการควบคุมมิติกับการสนับสนุนทีมภาคสนาม', tagA: 'spatial', tagB: 'support', effect: 'MODIFY_MOVEMENT', minMastery: 45, cap: 34 },
  { id: 'fus_hun_09_anomaly_suppressor', world: 'hunter', nameTh: 'สนามระงับความผันผวนเกต', descTh: 'ผสานพลังสายผิดปกติกับการตรวจวัดวิเคราะห์', tagA: 'anomalous', tagB: 'analysis', effect: 'REMOVE_STATUS', minMastery: 45, cap: 30 },
  { id: 'fus_hun_10_particle_weakpoint', world: 'hunter', nameTh: 'ลำแสงอนุภาคเจาะจุดเปราะบาง', descTh: 'ผสานการควบคุมพลังงานกับการวิเคราะห์จุดอ่อน', tagA: 'energy', tagB: 'analysis', effect: 'CHANGE_DAMAGE_TYPE', minMastery: 45, cap: 36 },
  { id: 'fus_hun_11_squad_efficiency_grid', world: 'hunter', nameTh: 'โครงข่ายแบ่งปันประสิทธิภาพอีเธอร์', descTh: 'ผสานการบริหารพลังงานกับการสนับสนุนทีมภายใต้เพดานปลอดภัย', tagA: 'efficiency', tagB: 'team', effect: 'MODIFY_RESOURCE', minMastery: 45, cap: 18 },
  { id: 'fus_hun_12_gate_data_lab', world: 'hunter', nameTh: 'แบบจำลองวิจัยเกตจากสัญญาณจริง', descTh: 'ผสานสารสนเทศกับการวิเคราะห์ฟิสิกส์ต่างมิติ', tagA: 'information', tagB: 'research', effect: 'SUPPORT_RESEARCH', minMastery: 35, cap: 34 },
  { id: 'fus_hun_13_gravity_pin_control', world: 'hunter', nameTh: 'ตรึงแรงโน้มถ่วงประสานแนวป้องกัน', descTh: 'ผสานแรงโน้มถ่วงกับเวกเตอร์แรงเพื่อหยุดยั้งศัตรู', tagA: 'gravity', tagB: 'force', effect: 'APPLY_STATUS', minMastery: 45, cap: 34 },
  { id: 'fus_hun_14_civil_factory_sync', world: 'hunter', nameTh: 'มาตรฐานแปรรูปคริสตัลระดับอุตสาหกรรม', descTh: 'ผสานการแปรรูปวัสดุกับการวิจัยอุปกรณ์', tagA: 'material', tagB: 'research', effect: 'SUPPORT_PRODUCTION', minMastery: 35, cap: 34 },
];

export const FUSION_PATTERNS_60: SkillFusionPattern2[] = [
  ...SKILL_FUSION_RECIPES.map((r) => ({
    patternId: r.id,
    nameTh: r.defaultNameTh,
    descriptionTh: r.descriptionTh,
    worldScope: (r.world === 'both' ? 'common' : r.world) as 'common' | WorldType,
    sourceTagA: r.requiredSkillIds[0] || 'general',
    sourceTagB: r.requiredSkillIds[1] || 'general',
    requiredComponentSlots: ['SOURCE', 'DELIVERY', 'EFFECT', 'LIMITATION'] as SkillFusionPattern2['requiredComponentSlots'],
    resultEffectHandlerId: (
      (r.category as string) === 'DEFENSE' ? 'CREATE_BARRIER' :
      (r.category as string) === 'UTILITY_CRAFT' ? 'SUPPORT_PRODUCTION' :
      (r.category as string) === 'HEALING' || (r.category as string) === 'SUPPORT' ? 'RESTORE_HEALTH' :
      'CHANGE_DAMAGE_TYPE'
    ) as TypedEffectType2,
    minMastery: Math.max(25, r.requiredPowerMastery || 35),
    requiresPostFirstGate: r.world === 'hunter',
    resourceCost: Math.max(10, Math.round((r.creationStressCost || 10) * 1.4)),
    magnitudeCap: 36,
    preservesSourceSkills: true,
    limitationsTh: [r.synergyBonusNoteTh, 'ห้ามผสานสกิลที่เกิดจากการผสานซ้ำ (ความลึกการผสานสูงสุด = 1)'],
  })),
  ...SUPPLEMENT_FUSION_42.map((f) => ({
    patternId: f.id,
    nameTh: f.nameTh,
    descriptionTh: f.descTh,
    worldScope: f.world,
    sourceTagA: f.tagA,
    sourceTagB: f.tagB,
    requiredComponentSlots: ['SOURCE', 'DELIVERY', 'TARGET', 'EFFECT', 'LIMITATION'] as SkillFusionPattern2['requiredComponentSlots'],
    resultEffectHandlerId: f.effect,
    minMastery: f.minMastery,
    requiresPostFirstGate: f.world === 'hunter',
    resourceCost: 14,
    magnitudeCap: f.cap,
    preservesSourceSkills: true,
    limitationsTh: ['รักษาทักษะต้นทางทั้งสองไว้ครบถ้วน', 'ห้ามผสานสกิลที่เกิดจากการผสานซ้ำ (ความลึกการผสานสูงสุด = 1)'],
  })),
];

// =========================================================================
// 6. POWER RESEARCH TEMPLATES (60: 20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

const RESEARCH_SEEDS_60: Array<{
  id: string;
  world: WorldType | 'common';
  cat: PowerResearchTemplate2['category'];
  nameTh: string;
  qTh: string;
  outcome: PowerResearchTemplate2['outcomeType'];
  unlocksId: string;
  budget: number;
  months: number;
  minInt: number;
}> = [
  // 20 COMMON
  { id: 'res_com_01', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'ชีวกลศาสตร์การเคลื่อนไหวลดอาการบาดเจ็บ', qTh: 'จัดระเบียบท่วงท่าอย่างไรให้เพิ่มประสิทธิภาพโดยลดแรงกดข้อต่อ', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_combat_conditioning', budget: 350, months: 3, minInt: 14 },
  { id: 'res_com_02', world: 'common', cat: 'HEALING_ARTS', nameTh: 'มาตรฐานคัดกรองและปฐมพยาบาลภาคสนาม', qTh: 'จัดลำดับการดูแลผู้บาดเจ็บอย่างไรเพื่อเพิ่มโอกาสรอดชีวิตสูงสุด', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_anatomy_basics', budget: 400, months: 3, minInt: 16 },
  { id: 'res_com_03', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'หลักการวัดและวิเคราะห์ข้อมูลภาคสนาม', qTh: 'ลดความคลาดเคลื่อนของการสำรวจพื้นที่ด้วยเครื่องมือมาตรฐานได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_data_analysis', budget: 420, months: 3, minInt: 18 },
  { id: 'res_com_04', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'วิศวกรรมโลหะและวัสดุโครงสร้างพื้นฐาน', qTh: 'ควบคุมส่วนผสมและการอบชุบอย่างไรให้เครื่องมือทนทานขึ้น', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_metallurgy_basics', budget: 480, months: 4, minInt: 16 },
  { id: 'res_com_05', world: 'common', cat: 'CUSTOM_SKILL_RND', nameTh: 'ระเบียบวิธีออกแบบทักษะเฉพาะตัวแบบแยกส่วน', qTh: 'เลือกเงื่อนไขและข้อจำกัดอย่างไรให้เทคนิคใหม่เสถียรและสอนต่อได้', outcome: 'NEW_SKILL_COMPONENT', unlocksId: 'cmp_cnd_certified_protocol', budget: 500, months: 4, minInt: 18 },
  { id: 'res_com_06', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'กลศาสตร์โครงสร้างและแรงค้ำยัน', qTh: 'กระจายน้ำหนักในโครงสร้างฉุกเฉินอย่างไรไม่ให้เกิดการพังทลาย', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_structural_mechanics', budget: 520, months: 4, minInt: 20 },
  { id: 'res_com_07', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'การจัดรูปแบบแนวป้องกันและอพยพหมู่คณะ', qTh: 'วางตำแหน่งสมาชิกทีมอย่างไรให้ลดช่องโหว่ระหว่างภารกิจกู้ภัย', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_defensive_formations', budget: 450, months: 3, minInt: 16 },
  { id: 'res_com_08', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'หลักการสอนและการฝึกอบรมเชิงระบบ', qTh: 'ออกแบบแบบฝึกหัดอย่างไรให้ผู้เรียนสร้างความชำนาญจริงโดยไม่บาดเจ็บ', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_pedagogy_basics', budget: 380, months: 3, minInt: 16 },
  { id: 'res_com_09', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'พฤกษศาสตร์และการปรับปรุงดินยั่งยืน', qTh: 'ฟื้นฟูแร่ธาตุในดินเพาะปลูกอย่างไรโดยไม่พึ่งสารเคมีเกินพอดี', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_agronomy_basics', budget: 400, months: 3, minInt: 14 },
  { id: 'res_com_10', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'หลักการบริหารองค์กรและธรรมาภิบาล', qTh: 'วางระบบประสานงานและตรวจสอบความโปร่งใสในทีมขนาดใหญ่ได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_org_governance', budget: 440, months: 3, minInt: 18 },
  { id: 'res_com_11', world: 'common', cat: 'CUSTOM_SKILL_RND', nameTh: 'การประเมินความเสี่ยงและแบบจำลองแก้ทาง', qTh: 'จับคู่บทบาททีมกับบริบทภารกิจทั้ง 6 แบบอย่างไรให้คุ้มค่าที่สุด', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'know_tactical_command', budget: 560, months: 4, minInt: 20 },
  { id: 'res_com_12', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'หลักการทำแผนที่และการสำรวจภูมิประเทศ', qTh: 'บันทึกข้อมูลเส้นทางและจุดเสี่ยงอย่างไรให้ทีมอื่นนำไปใช้ต่อได้ทันที', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_cartography_basics', budget: 360, months: 3, minInt: 15 },
  { id: 'res_com_13', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'ระเบียบวิธีวิจัยเชิงประจักษ์และตรวจสอบซ้ำ', qTh: 'ออกแบบกลุ่มควบคุมและบันทึกผลการทดลองอย่างไรให้เชื่อถือได้', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_scholarly_method', budget: 460, months: 3, minInt: 20 },
  { id: 'res_com_14', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'กฎหมาย จรรยาบรรณ และความปลอดภัยวิชาชีพ', qTh: 'กำหนดขอบเขตความรับผิดชอบของเทคนิคขั้นสูงในสังคมอย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_civics_law', budget: 420, months: 3, minInt: 18 },
  { id: 'res_com_15', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'องค์ประกอบศิลป์และการออกแบบเชิงหน้าที่', qTh: 'ผสานความงามเข้ากับความทนทานและประโยชน์ใช้สอยของเครื่องมือได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_design_composition', budget: 380, months: 3, minInt: 15 },
  { id: 'res_com_16', world: 'common', cat: 'CUSTOM_SKILL_RND', nameTh: 'การเพิ่มประสิทธิภาพการใช้อุปกรณ์สื่อนำ', qTh: 'ปรับเทียบเครื่องมือมาตรฐานเพื่อลดภาระร่างกายระหว่างทำงานหนัก', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_precision_kit', budget: 600, months: 4, minInt: 18 },
  { id: 'res_com_17', world: 'common', cat: 'CUSTOM_SKILL_RND', nameTh: 'มาตรฐานการผสานทักษะสองศาสตร์อย่างปลอดภัย', qTh: 'ป้องกันความขัดแย้งของจังหวะและต้นทุนทรัพยากรในการผสานสกิล', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'know_fusion_stability', budget: 650, months: 4, minInt: 22 },
  { id: 'res_com_18', world: 'common', cat: 'HEALING_ARTS', nameTh: 'จรรยาบรรณและขีดจำกัดของการฟื้นฟูร่างกาย', qTh: 'ป้องกันอาการแทรกซ้อนจากการเร่งฟื้นฟูร่างกายเกินขีดจำกัดธรรมชาติ', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_healing_ethics', budget: 460, months: 3, minInt: 18 },
  { id: 'res_com_19', world: 'common', cat: 'CROSS_DISCIPLINE', nameTh: 'อุณหพลศาสตร์ประยุกต์ในงานดับเพลิงและผลิต', qTh: 'ควบคุมการถ่ายเทความร้อนในพื้นที่ปิดอย่างปลอดภัยได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_thermodynamics', budget: 540, months: 4, minInt: 20 },
  { id: 'res_com_20', world: 'common', cat: 'CUSTOM_SKILL_RND', nameTh: 'การเรียบเรียงตำรามาตรฐานสำหรับส่งต่อข้ามรุ่น', qTh: 'จัดโครงสร้างคู่มือการฝึกอย่างไรให้ผู้สืบทอดศึกษาและพัฒนาต่อได้จริง', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_codex_standard', budget: 500, months: 4, minInt: 20 },

  // 20 ISEKAI
  { id: 'res_ise_01', world: 'isekai', cat: 'MANA_PROPERTIES', nameTh: 'คุณสมบัติพื้นฐานและการไหลเวียนของมานา', qTh: 'ลดการสูญเสียมานาขณะเริ่มร่ายเวทและจัดระเบียบวงจรได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_mana_basics', budget: 400, months: 3, minInt: 15 },
  { id: 'res_ise_02', world: 'isekai', cat: 'ELEMENTAL_INTERACTION', nameTh: 'ทฤษฎีปฏิสัมพันธ์ของธาตุธรรมชาติทั้งสี่', qTh: 'ความสัมพันธ์และการต้านทานระหว่างไฟ น้ำ ลม ดิน ส่งผลต่อสภาพแวดล้อมอย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_elemental_theory', budget: 520, months: 4, minInt: 18 },
  { id: 'res_ise_03', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'เรขาคณิตวงจรเวทและการคัดแยกเป้าหมาย', qTh: 'ออกแบบรูปทรงวงจรเวทอย่างไรไม่ให้กระทบพันธมิตรในพื้นที่ใกล้เคียง', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_circuit_geometry', budget: 580, months: 4, minInt: 20 },
  { id: 'res_ise_04', world: 'isekai', cat: 'ENCHANTMENT_ALCHEMY', nameTh: 'หลักการสกัดและแปรธาตุสารตั้งต้นมาตรฐาน', qTh: 'ควบคุมความบริสุทธิ์และลดโอกาสปฏิกิริยาล้มเหลวในการปรุงยาได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_alchemy_basics', budget: 500, months: 4, minInt: 18 },
  { id: 'res_ise_05', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'โครงสร้างและข้อจำกัดของพันธสัญญาอัญเชิญ', qTh: 'กำหนดขอบเขต อายุการทำงาน และภาระมานาของหน่วยอัญเชิญอย่างปลอดภัย', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_summoning_pacts', budget: 620, months: 4, minInt: 20 },
  { id: 'res_ise_06', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'จรรยาบรรณการสื่อสารกับภูตและระบบนิเวศ', qTh: 'สร้างความร่วมมือกับธรรมชาติโดยไม่ก่อความปั่นป่วนมานาในพื้นที่', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_spirit_etiquette', budget: 480, months: 3, minInt: 17 },
  { id: 'res_ise_07', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'เรขาคณิตมิติและการคำนวณขีดจำกัดมวล', qTh: 'คำนวณเสถียรภาพพิกัดมิติและช่วงพักฟื้นเพื่อลดความคลาดเคลื่อน', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_spatial_geometry', budget: 720, months: 5, minInt: 24 },
  { id: 'res_ise_08', world: 'isekai', cat: 'HEALING_ARTS', nameTh: 'การผสานเวทเยียวยากับสมุนไพรพื้นบ้าน', qTh: 'ลดการใช้มานาในสถานพยาบาลด้วยการเตรียมยาและประเมินอาการล่วงหน้า', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_ise_herbal_heal', budget: 520, months: 4, minInt: 18 },
  { id: 'res_ise_09', world: 'isekai', cat: 'ENCHANTMENT_ALCHEMY', nameTh: 'การจารึกอักขระรูนลงบนโลหะผสม', qTh: 'ป้องกันรอยร้าวและอาการร้อนเกินพิกัดในอุปกรณ์เวทมนตร์', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_ise_runic_alloy', budget: 640, months: 4, minInt: 20 },
  { id: 'res_ise_10', world: 'isekai', cat: 'MANA_PROPERTIES', nameTh: 'การวิเคราะห์เสถียรภาพของพรศักดิ์สิทธิ์หลังวิวัฒนาการ', qTh: 'ตรวจสอบการเปลี่ยนแปลงโครงสร้างมานาเมื่อเลือกแขนงวิวัฒนาการ', outcome: 'EVOLUTION_DISCOVERY', unlocksId: 'evo_insight_isekai_t2', budget: 760, months: 5, minInt: 22 },
  { id: 'res_ise_11', world: 'isekai', cat: 'ELEMENTAL_INTERACTION', nameTh: 'เวทควบคุมอุณหภูมิสำหรับเตาหลอมและโรงช่าง', qTh: 'ประยุกต์เวทธาตุอย่างประหยัดในกระบวนการผลิตเชิงพาณิชย์', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_ise_forge_temp', budget: 540, months: 4, minInt: 18 },
  { id: 'res_ise_12', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'พฤกษศาสตร์เวทและการฟื้นฟูพื้นที่แห้งแล้ง', qTh: 'ผสานมานาธรรมชาติเข้ากับการจัดการแหล่งน้ำของชุมชน', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_botany_basics', budget: 460, months: 3, minInt: 16 },
  { id: 'res_ise_13', world: 'isekai', cat: 'CUSTOM_SKILL_RND', nameTh: 'การสร้างองค์ประกอบวงจรเวทประหยัดมานา', qTh: 'ปรับรูปแบบการถ่ายทอดมานาให้ลดต้นทุนโดยยังคงเสถียรภาพ', outcome: 'NEW_SKILL_COMPONENT', unlocksId: 'cmp_res_efficient_loop', budget: 680, months: 4, minInt: 22 },
  { id: 'res_ise_14', world: 'isekai', cat: 'ENCHANTMENT_ALCHEMY', nameTh: 'มาตรฐานความบริสุทธิ์โอสถฟื้นฟูและยาต้านพิษ', qTh: 'ตรวจสอบและจัดเกรดสารละลายแปรธาตุให้ใช้งานได้ปลอดภัย', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_ise_potion_grade', budget: 580, months: 4, minInt: 19 },
  { id: 'res_ise_15', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'เวทมนตร์วิชาการสำหรับผู้ไร้พรศักดิ์สิทธิ์', qTh: 'วางเส้นทางพัฒนาเวทมนตร์และรูนด้วยสติปัญญาและอุปกรณ์สื่อนำ', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_ise_unblessed_arcana', budget: 600, months: 4, minInt: 20 },
  { id: 'res_ise_16', world: 'isekai', cat: 'MANA_PROPERTIES', nameTh: 'มาตรวัดความเข้มข้นและคุณภาพมานาในพื้นที่', qTh: 'สร้างเครื่องมือตรวจจับจุดมานาแปรปรวนก่อนเกิดภัยพิบัติ', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_ise_mana_meter', budget: 660, months: 4, minInt: 21 },
  { id: 'res_ise_17', world: 'isekai', cat: 'HEALING_ARTS', nameTh: 'ศาสตร์ชำระคำสาปและสถานะผิดปกติระดับสูง', qTh: 'แยกโครงสร้างคำสาปออกเป็นชั้นเพื่อปลดออกอย่างปลอดภัย', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_ise_curse_unweave', budget: 700, months: 5, minInt: 22 },
  { id: 'res_ise_18', world: 'isekai', cat: 'ELEMENTAL_INTERACTION', nameTh: 'ตารางแก้ทางธาตุและม่านป้องกันเฉพาะทาง', qTh: 'ปรับคุณสมบัติปราการให้รับมือธาตุตรงข้ามได้อย่างมีประสิทธิภาพ', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_ise_counter_ward', budget: 620, months: 4, minInt: 20 },
  { id: 'res_ise_19', world: 'isekai', cat: 'CUSTOM_SKILL_RND', nameTh: 'การทดสอบต้นแบบคาถาผสานสองธาตุ', qTh: 'ควบคุมแรงปะทะระหว่างสองธาตุในคาถาเดียวให้ผ่านเกณฑ์ความปลอดภัย', outcome: 'EVOLUTION_DISCOVERY', unlocksId: 'evo_insight_isekai_t3', budget: 880, months: 5, minInt: 25 },
  { id: 'res_ise_20', world: 'isekai', cat: 'MAGIC_THEORY', nameTh: 'ธรรมนูญความปลอดภัยและหลักสูตรสภาเวทหลวง', qTh: 'กำหนดมาตรฐานทดสอบความเสถียรของคาถาใหม่ก่อนรับรองใช้จริง', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_ise_academy_standard', budget: 780, months: 5, minInt: 24 },

  // 20 HUNTER (ALL POST-FIRST-GATE)
  { id: 'res_hun_01', world: 'hunter', cat: 'GATE_ENVIRONMENT', nameTh: 'มาตรฐานความปลอดภัยภาคสนามหลังอุบัติการณ์ First Gate', qTh: 'ประเมินความเสี่ยงการรั่วไหลของอีเธอร์และเส้นทางอพยพในเขตเกต', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_gate_safety', budget: 450, months: 3, minInt: 14 },
  { id: 'res_hun_02', world: 'hunter', cat: 'DIMENSIONAL_ENERGY', nameTh: 'ฟิสิกส์พลังงานต่างมิติและคลื่นอีเธอร์พื้นฐาน', qTh: 'วัดความเข้มข้นและรูปแบบการแผ่คลื่นของเกตแต่ละระดับได้อย่างไร', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_gate_physics', budget: 600, months: 4, minInt: 18 },
  { id: 'res_hun_03', world: 'hunter', cat: 'AWAKENING_ANALYSIS', nameTh: 'การวิเคราะห์ลักษณะการตื่นรู้และขีดจำกัดร่างกาย', qTh: 'แยกแยะความหายาก พลังประเมิน และความสามารถใช้งานจริงของผู้ตื่นรู้', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_awakening_profile', budget: 580, months: 4, minInt: 18 },
  { id: 'res_hun_04', world: 'hunter', cat: 'HEALING_ARTS', nameTh: 'มาตรฐานเวชกรรมสนามและภาวะอีเธอร์เป็นพิษ', qTh: 'รักษาอาการบาดเจ็บเฉพาะจากเกตและป้องกันผลข้างเคียงจากการฟื้นฟู', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_gate_medical_protocol', budget: 560, months: 4, minInt: 19 },
  { id: 'res_hun_05', world: 'hunter', cat: 'DETECTION_TECH', nameTh: 'เทคโนโลยีเซนเซอร์ตรวจวัดเกตสำหรับพลเรือน', qTh: 'พัฒนาเครื่องมือที่ช่วยให้ผู้เชี่ยวชาญไม่ตื่นรู้วิเคราะห์เกตได้แม่นยำ', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_hun_gate_sensor', budget: 680, months: 4, minInt: 20 },
  { id: 'res_hun_06', world: 'hunter', cat: 'HUNTER_EQUIPMENT', nameTh: 'การแปรรูปและคัดเกรดคริสตัลมอนสเตอร์', qTh: 'เพิ่มความเสถียรของเซลล์พลังงานคริสตัลโดยลดความเสี่ยงการระเบิด', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_hun_crystal_refinery', budget: 640, months: 4, minInt: 19 },
  { id: 'res_hun_07', world: 'hunter', cat: 'GATE_ENVIRONMENT', nameTh: 'การกักกันปรากฏการณ์เกตผิดปกติ (Anomaly Containment)', qTh: 'ลดความผันผวนของเกตสายพิเศษด้วยเงื่อนไขและอุปกรณ์หน่วงคลื่น', outcome: 'NEW_KNOWLEDGE', unlocksId: 'know_anomaly_containment', budget: 780, months: 5, minInt: 23 },
  { id: 'res_hun_08', world: 'hunter', cat: 'AWAKENING_ANALYSIS', nameTh: 'การศึกษาปรากฏการณ์ตื่นรู้ครั้งที่สองอย่างเป็นระบบ', qTh: 'สัญญาณชีวภาพและเสถียรภาพอีเธอร์เปลี่ยนแปลงอย่างไรเมื่อเกิดตื่นรู้ครั้งที่สอง', outcome: 'EVOLUTION_DISCOVERY', unlocksId: 'evo_insight_second_awakening', budget: 900, months: 6, minInt: 25 },
  { id: 'res_hun_09', world: 'hunter', cat: 'HUNTER_EQUIPMENT', nameTh: 'ชุดเกราะคอมโพสิตทนแรงปะทะและสภาพแวดล้อมเกต', qTh: 'ผสานวัสดุอุตสาหกรรมกับผงคริสตัลเพื่อลดการบาดเจ็บของแนวหน้า', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_hun_composite_armor', budget: 720, months: 4, minInt: 20 },
  { id: 'res_hun_10', world: 'hunter', cat: 'DIMENSIONAL_ENERGY', nameTh: 'วิศวกรรมแรงโน้มถ่วงและโครงสร้างค้ำยันกู้ภัยเมือง', qTh: 'กำหนดเพดานมวลและเสถียรภาพสนามแรงโน้มถ่วงในงานวิศวกรรมพลเรือน', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_hun_civil_gravity', budget: 700, months: 4, minInt: 22 },
  { id: 'res_hun_11', world: 'hunter', cat: 'DETECTION_TECH', nameTh: 'ระบบพยากรณ์ความเสี่ยงเกตเบรกจากข้อมูลสถิติ', qTh: 'ใช้บันทึกการตรวจวัดหลายพื้นที่เพื่อเตือนภัยชุมชนล่วงหน้า', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_hun_break_forecast', budget: 740, months: 5, minInt: 23 },
  { id: 'res_hun_12', world: 'hunter', cat: 'CUSTOM_SKILL_RND', nameTh: 'การออกแบบองค์ประกอบอีเธอร์ประหยัดพลังงาน', qTh: 'ปรับจูนการถ่ายโอนอีเธอร์ผ่านอุปกรณ์คริสตัลเพื่อลดภาระร่างกาย', outcome: 'NEW_SKILL_COMPONENT', unlocksId: 'cmp_res_crystal_cell', budget: 680, months: 4, minInt: 21 },
  { id: 'res_hun_13', world: 'hunter', cat: 'GATE_ENVIRONMENT', nameTh: 'ยุทธวิธีปฏิบัติการ 6 บริบท (สำรวจ ป้องกัน กู้ภัย วิจัย สนับสนุน ปะทะ)', qTh: 'จัดทีมและเลือกทักษะอย่างไรให้ได้เปรียบเชิงบริบทสูงสุด', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_hun_six_context_doctrine', budget: 640, months: 4, minInt: 20 },
  { id: 'res_hun_14', world: 'hunter', cat: 'AWAKENING_ANALYSIS', nameTh: 'แผนผังวิวัฒนาการพลังตื่นรู้และข้อแลกเปลี่ยน', qTh: 'เปรียบเทียบแขนงกำลังขับเคลื่อนกับแขนงควบคุมละเอียดในภารกิจจริง', outcome: 'EVOLUTION_DISCOVERY', unlocksId: 'evo_insight_hunter_t2', budget: 800, months: 5, minInt: 22 },
  { id: 'res_hun_15', world: 'hunter', cat: 'HUNTER_EQUIPMENT', nameTh: 'ระบบสื่อสารทะลุคลื่นรบกวนในดันเจี้ยนลึก', qTh: 'รักษาการเชื่อมต่อระหว่างทีมแนวหน้าและศูนย์บัญชาการตลอดภารกิจ', outcome: 'EQUIPMENT_BLUEPRINT', unlocksId: 'bp_hun_deep_comms', budget: 620, months: 4, minInt: 20 },
  { id: 'res_hun_16', world: 'hunter', cat: 'DIMENSIONAL_ENERGY', nameTh: 'การควบคุมเสถียรภาพม่านป้องกันเขตอพยพ', qTh: 'ออกแบบการซ้อนทับและแบ่งภาระม่านป้องกันโดยไม่เสียพลังงานซ้ำซ้อน', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_hun_barrier_protocol', budget: 660, months: 4, minInt: 21 },
  { id: 'res_hun_17', world: 'hunter', cat: 'DETECTION_TECH', nameTh: 'การจำแนกจุดเปราะบางของมอนสเตอร์ต่างมิติ', qTh: 'สร้างฐานข้อมูลลักษณะเกราะและธาตุต้านทานสำหรับทีมเรด', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_hun_weakpoint_db', budget: 640, months: 4, minInt: 20 },
  { id: 'res_hun_18', world: 'hunter', cat: 'CUSTOM_SKILL_RND', nameTh: 'มาตรฐานการทดสอบต้นแบบเทคนิคฮันเตอร์เฉพาะตัว', qTh: 'ตรวจสอบความปลอดภัย ต้นทุนอีเธอร์ และความเข้ากันได้ของเทคนิคใหม่', outcome: 'IMPROVED_TECHNIQUE', unlocksId: 'tech_hun_custom_cert', budget: 760, months: 5, minInt: 22 },
  { id: 'res_hun_19', world: 'hunter', cat: 'AWAKENING_ANALYSIS', nameTh: 'เกณฑ์ประเมินและรับรองศักยภาพระดับสูง (S–SSS)', qTh: 'พัฒนาตัวชี้วัดผลงานจริงและเสถียรภาพพลังสำหรับระดับสูงสุดของสมาคม', outcome: 'EVOLUTION_DISCOVERY', unlocksId: 'evo_insight_hunter_t3', budget: 960, months: 6, minInt: 26 },
  { id: 'res_hun_20', world: 'hunter', cat: 'DIMENSIONAL_ENERGY', nameTh: 'พลังงานสะอาดจากแกนคริสตัลเกตสำหรับโครงสร้างพื้นฐานเมือง', qTh: 'แปลงพลังงานต่างมิติสู่ภาคพลเรือนอย่างปลอดภัยและตรวจสอบได้', outcome: 'TECHNOLOGY_RECORD', unlocksId: 'tech_hun_clean_crystal_grid', budget: 920, months: 6, minInt: 25 },
];

export const POWER_RESEARCH_TEMPLATES_60: PowerResearchTemplate2[] = RESEARCH_SEEDS_60.map((r) => ({
  templateId: r.id,
  worldScope: r.world,
  category: r.cat,
  nameTh: r.nameTh,
  researchQuestionTh: r.qTh,
  methodTh: 'ตั้งสมมติฐาน เก็บข้อมูล ทดสอบต้นแบบภายใต้เงื่อนไขควบคุม และตรวจสอบผลซ้ำ',
  knowledgePrerequisites: r.world === 'hunter' && r.id !== 'res_hun_01' ? ['know_gate_safety'] : [],
  minInt: r.minInt,
  minMastery: r.world === 'common' ? 10 : 20,
  requiresPostFirstGate: r.world === 'hunter',
  requiredBudgetMoney: r.budget,
  durationMonths: r.months,
  outcomeType: r.outcome,
  unlocksId: r.unlocksId,
  evaluationCriteriaTh: 'ต้องผ่านการทดสอบความเสถียรและต้นทุนทรัพยากรโดยไม่เกิดความแปรปรวนเกินเกณฑ์',
}));

// =========================================================================
// 7. CONTENT REGISTRY & VALIDATION COMPILER (NO DUPLICATES, ACYCLIC DAG)
// =========================================================================

export const PowerContentRegistry2 = {
  version: PHASE_11_5_POWER_VERSION,
  families: ALL_POWER_FAMILY_SPECS,
  divineBlessings: DIVINE_BLESSINGS_80,
  hunterPowers: HUNTER_POWERS_120,
  allPowers: ALL_POWER_DEFINITIONS_200,
  skills: POWER_SKILLS_360,
  evolutionNodes: EVOLUTION_NODES_160,
  skillComponents: SKILL_COMPONENTS_100,
  fusionPatterns: FUSION_PATTERNS_60,
  researchTemplates: POWER_RESEARCH_TEMPLATES_60,
  typedEffectHandlers: TYPED_EFFECT_HANDLERS_17,

  powerById: ALL_POWER_DEFINITIONS_200.reduce((acc, p) => {
    acc[p.id] = p;
    return acc;
  }, {} as Record<string, PowerDefinition2>),

  skillById: POWER_SKILLS_360.reduce((acc, s) => {
    acc[s.skillId] = s;
    return acc;
  }, {} as Record<string, PowerSkillDefinition2>),

  evolutionNodeById: EVOLUTION_NODES_160.reduce((acc, n) => {
    acc[n.nodeId] = n;
    return acc;
  }, {} as Record<string, EvolutionNode2>),

  componentById: SKILL_COMPONENTS_100.reduce((acc, c) => {
    acc[c.componentId] = c;
    return acc;
  }, {} as Record<string, SkillComponentDefinition2>),

  fusionPatternById: FUSION_PATTERNS_60.reduce((acc, f) => {
    acc[f.patternId] = f;
    return acc;
  }, {} as Record<string, SkillFusionPattern2>),

  researchTemplateById: POWER_RESEARCH_TEMPLATES_60.reduce((acc, t) => {
    acc[t.templateId] = t;
    return acc;
  }, {} as Record<string, PowerResearchTemplate2>),

  getHandler(effectType: TypedEffectType2): TypedEffectHandlerContract2 | undefined {
    return TYPED_EFFECT_HANDLERS_17[effectType];
  },

  getEvolutionGraph(graphId: string): EvolutionNode2[] {
    return EVOLUTION_NODES_160.filter((n) => n.graphId === graphId);
  },

  getPowersByWorld(world: WorldType): PowerDefinition2[] {
    return world === 'isekai' ? DIVINE_BLESSINGS_80 : HUNTER_POWERS_120;
  },
};

export function validatePowerContent(): { valid: boolean; errors: string[]; counts: Record<string, number> } {
  const errors: string[] = [];

  // 1. Duplicate ID checks
  const checkUnique = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`DUPLICATE_ID_${label}:${id}`);
      seen.add(id);
    }
  };

  checkUnique('POWER', ALL_POWER_DEFINITIONS_200.map((p) => p.id));
  checkUnique('SKILL', POWER_SKILLS_360.map((s) => s.skillId));
  checkUnique('EVOLUTION', EVOLUTION_NODES_160.map((n) => n.nodeId));
  checkUnique('COMPONENT', SKILL_COMPONENTS_100.map((c) => c.componentId));
  checkUnique('FUSION', FUSION_PATTERNS_60.map((f) => f.patternId));
  checkUnique('RESEARCH', POWER_RESEARCH_TEMPLATES_60.map((r) => r.templateId));

  // 2. Power definitions validation (Age >= 144, Hunter post-First-Gate, valid handlers)
  for (const p of ALL_POWER_DEFINITIONS_200) {
    if (p.activationRequirements.minAgeMonths < 144) {
      errors.push(`POWER_AGE_VIOLATION:${p.id}`);
    }
    if (p.worldScope === 'hunter' && !p.activationRequirements.requiresPostFirstGate) {
      errors.push(`HUNTER_PRE_GATE_VIOLATION:${p.id}`);
    }
    for (const eff of p.allowedEffectIds) {
      if (!TYPED_EFFECT_HANDLERS_17[eff]) errors.push(`MISSING_EFFECT_HANDLER:${p.id}:${eff}`);
    }
    if (p.limitations.length === 0) errors.push(`POWER_MISSING_LIMITATIONS:${p.id}`);
  }

  // 3. Skills validation
  for (const s of POWER_SKILLS_360) {
    const h = TYPED_EFFECT_HANDLERS_17[s.effectHandlerId];
    if (!h) {
      errors.push(`SKILL_INVALID_HANDLER:${s.skillId}`);
    } else {
      if (s.effectMagnitude < h.minMagnitude || s.effectMagnitude > h.maxMagnitude) {
        errors.push(`SKILL_MAGNITUDE_OUT_OF_BOUNDS:${s.skillId}`);
      }
      if (!h.validTargetTypes.includes(s.targetType)) {
        errors.push(`SKILL_INVALID_TARGET:${s.skillId}`);
      }
    }
    if (s.isSupernatural && s.minAgeMonths < 144) {
      errors.push(`SKILL_SUPERNATURAL_AGE_VIOLATION:${s.skillId}`);
    }
    if (s.worldScope === 'hunter' && !s.requiresPostFirstGate) {
      errors.push(`HUNTER_SKILL_PRE_GATE_VIOLATION:${s.skillId}`);
    }
  }

  // 4. Evolution DAG cycle detection (DFS) & reference check
  const nodeMap = PowerContentRegistry2.evolutionNodeById;
  const color: Record<string, 0 | 1 | 2> = {};
  const dfsCycle = (nodeId: string): boolean => {
    color[nodeId] = 1;
    const node = nodeMap[nodeId];
    if (node) {
      for (const reqId of node.requiredNodeIds) {
        if (!nodeMap[reqId]) {
          errors.push(`EVO_MISSING_PREREQ:${nodeId}:${reqId}`);
          continue;
        }
        if (color[reqId] === 1) return true;
        if (!color[reqId] && dfsCycle(reqId)) return true;
      }
    }
    color[nodeId] = 2;
    return false;
  };
  for (const n of EVOLUTION_NODES_160) {
    if (!color[n.nodeId] && dfsCycle(n.nodeId)) {
      errors.push(`EVO_CYCLE_DETECTED:${n.nodeId}`);
    }
    if (n.worldScope === 'hunter' && !n.requirements.requiresPostFirstGate) {
      errors.push(`EVO_HUNTER_PRE_GATE:${n.nodeId}`);
    }
    if (n.requirements.minAgeMonths < 144) {
      errors.push(`EVO_AGE_VIOLATION:${n.nodeId}`);
    }
  }

  // 5. Skill component parameter bounds check
  for (const c of SKILL_COMPONENTS_100) {
    if (c.parameterBounds.minMagnitude > c.parameterBounds.maxMagnitude) {
      errors.push(`COMPONENT_MAG_BOUNDS:${c.componentId}`);
    }
    if (c.parameterBounds.minDuration > c.parameterBounds.maxDuration) {
      errors.push(`COMPONENT_DUR_BOUNDS:${c.componentId}`);
    }
    if (c.effectHandlerId && !TYPED_EFFECT_HANDLERS_17[c.effectHandlerId]) {
      errors.push(`COMPONENT_INVALID_EFFECT:${c.componentId}`);
    }
  }

  // 6. Research templates check
  for (const r of POWER_RESEARCH_TEMPLATES_60) {
    if (r.worldScope === 'hunter' && !r.requiresPostFirstGate) {
      errors.push(`RESEARCH_HUNTER_PRE_GATE:${r.templateId}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts: {
      divineBlessings: DIVINE_BLESSINGS_80.length,
      hunterPowers: HUNTER_POWERS_120.length,
      totalPowers: ALL_POWER_DEFINITIONS_200.length,
      totalSkills: POWER_SKILLS_360.length,
      commonSkills: POWER_SKILLS_360.filter((s) => s.worldScope === 'common').length,
      isekaiSkills: POWER_SKILLS_360.filter((s) => s.worldScope === 'isekai').length,
      hunterSkills: POWER_SKILLS_360.filter((s) => s.worldScope === 'hunter').length,
      evolutionNodes: EVOLUTION_NODES_160.length,
      skillComponents: SKILL_COMPONENTS_100.length,
      fusionPatterns: FUSION_PATTERNS_60.length,
      researchTemplates: POWER_RESEARCH_TEMPLATES_60.length,
      typedEffectHandlers: Object.keys(TYPED_EFFECT_HANDLERS_17).length,
    },
  };
}
