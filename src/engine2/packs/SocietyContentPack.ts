import { WorldType } from '../../types/game';
import {
  BeliefDefinition2,
  CommunityArchetypeDefinition2,
  CommunityProjectTemplate2,
  CulturalPracticeDefinition2,
  CultureDefinition2,
  FestivalDefinition2,
  LanguageProfileDefinition2,
  RegionalSocietyProfileTemplate2,
  SocialInstitutionTypeDefinition2,
  SocialMobilityPathwayDefinition2,
  SocialNormDefinition2
} from '../types';
import { NAMING_CULTURE_PROFILES } from '../../data/culturalNamingCatalog';

// =========================================================================
// 1. LANGUAGE PROFILES (Section 8 — Integrated with Skill Framework)
// =========================================================================
export const LANGUAGE_PROFILES_2: LanguageProfileDefinition2[] = [
  {
    languageId: 'lang_isekai_common',
    worldScope: 'isekai',
    nameTh: 'ภาษากลางแห่งจักรวรรดิ (Common Tongue)',
    isLinguaFranca: true,
    linkedSkillId: 'diplomacy',
    regionalAssociationIds: ['solaris', 'valeria', 'sylvan', 'dwarven', 'plains', 'coast'],
    academicTermTier: 2,
    communicationStyleTh: 'สุภาพเป็นทางการตามลำดับชั้นและตำแหน่งหน้าที่'
  },
  {
    languageId: 'lang_isekai_elven',
    worldScope: 'isekai',
    nameTh: 'ภาษาโบราณแห่งพงไพร (Sylvan Elvish)',
    isLinguaFranca: false,
    linkedSkillId: 'arcane_theory',
    regionalAssociationIds: ['sylvan'],
    academicTermTier: 3,
    communicationStyleTh: 'ละเมียดละไม ให้ความสำคัญกับจังหวะและความเคารพธรรมชาติ'
  },
  {
    languageId: 'lang_isekai_dwarven',
    worldScope: 'isekai',
    nameTh: 'ภาษารูนและช่างหลอม (Khazad Runic)',
    isLinguaFranca: false,
    linkedSkillId: 'blacksmithing',
    regionalAssociationIds: ['dwarven', 'valeria'],
    academicTermTier: 2,
    communicationStyleTh: 'ตรงไปตรงมา ชัดเจน เน้นสัจจะและคุณภาพผลงาน'
  },
  {
    languageId: 'lang_isekai_arcane_latin',
    worldScope: 'isekai',
    nameTh: 'ภาษาวิชาการอักษรเวท (High Arcana)',
    isLinguaFranca: false,
    linkedSkillId: 'arcane_theory',
    regionalAssociationIds: ['solaris', 'sylvan'],
    academicTermTier: 4,
    communicationStyleTh: 'ศัพท์เฉพาะทางเวทมนตร์และตำราวิจัยระดับสูง'
  },
  {
    languageId: 'lang_hunter_thai',
    worldScope: 'hunter',
    nameTh: 'ภาษาไทยมาตรฐาน (Modern Thai)',
    isLinguaFranca: true,
    linkedSkillId: 'communication',
    regionalAssociationIds: ['neobkk', 'eastbay', 'northhigh', 'southport', 'westagri', 'frontier'],
    academicTermTier: 2,
    communicationStyleTh: 'สุภาพ ยืดหยุ่นตามระดับความสนิทสนมและบริบทสังคม'
  },
  {
    languageId: 'lang_hunter_global_en',
    worldScope: 'hunter',
    nameTh: 'ภาษาอังกฤษสากลและวิชาการ (Global English)',
    isLinguaFranca: true,
    linkedSkillId: 'research_methods',
    regionalAssociationIds: ['neobkk', 'eastbay', 'northhigh'],
    academicTermTier: 3,
    communicationStyleTh: 'กระชับ เน้นข้อมูลและการสื่อสารข้ามชาติ'
  },
  {
    languageId: 'lang_hunter_east_asian',
    worldScope: 'hunter',
    nameTh: 'กลุ่มภาษาเอเชียตะวันออก (East Asian Trade)',
    isLinguaFranca: false,
    linkedSkillId: 'negotiation',
    regionalAssociationIds: ['eastbay', 'neobkk'],
    academicTermTier: 2,
    communicationStyleTh: 'เน้นความเคารพอาวุโสและความร่วมมือเป็นหมู่คณะ'
  },
  {
    languageId: 'lang_hunter_ether_tech',
    worldScope: 'hunter',
    nameTh: 'ศัพท์เฉพาะทางเทคนิคและพลังงานอีเธอร์',
    isLinguaFranca: false,
    linkedSkillId: 'research_methods',
    regionalAssociationIds: ['northhigh', 'neobkk'],
    academicTermTier: 4,
    communicationStyleTh: 'ศัพท์เฉพาะทางวิทยาศาสตร์และระบบประเมินเกต'
  }
];

// =========================================================================
// 2. SOCIAL NORMS (Section 9 — Separated from Individual Personal Values!)
// =========================================================================
export const SOCIAL_NORMS_2: SocialNormDefinition2[] = [
  { normId: 'norm_respect_mentor', worldScope: 'common', nameTh: 'การเคารพครูอาจารย์และผู้ถ่ายทอดความรู้', descriptionTh: 'ชุมชนให้เกียรติผู้สอนและคาดหวังความนอบน้อมในการเรียนรู้', domain: 'EDUCATION', valueTraitAlignment: 'conscientiousness' },
  { normId: 'norm_family_duty', worldScope: 'common', nameTh: 'ความรับผิดชอบและการดูแลครอบครัว', descriptionTh: 'สมาชิกครอบครัวร่วมแบ่งเบาภาระและดูแลกันในยามลำบาก', domain: 'FAMILY', valueTraitAlignment: 'empathy' },
  { normId: 'norm_education_priority', worldScope: 'common', nameTh: 'การให้ความสำคัญกับการศึกษา', descriptionTh: 'ครอบครัวและชุมชนสนับสนุนให้เยาวชนเรียนรู้เพื่ออนาคต', domain: 'EDUCATION', valueTraitAlignment: 'curiosity' },
  { normId: 'norm_trade_succession', worldScope: 'common', nameTh: 'ธรรมเนียมการสืบทอดกิจการครอบครัว', descriptionTh: 'หลายครอบครัวคาดหวังให้ทายาทสานต่ออาชีพหรือร้านค้าของบ้าน', domain: 'WORK', valueTraitAlignment: 'tradition' },
  { normId: 'norm_merit_output', worldScope: 'common', nameTh: 'การตัดสินคุณค่าจากผลงานจริง', descriptionTh: 'องค์กรและชุมชนวิชาชีพยกย่องความสามารถและผลลัพธ์ที่เป็นรูปธรรม', domain: 'WORK', valueTraitAlignment: 'ambition' },
  { normId: 'norm_keep_promise', worldScope: 'common', nameTh: 'การรักษาคำสัญญาและสัจจะ', descriptionTh: 'ความน่าเชื่อถือในชุมชนสร้างจากการทำตามข้อตกลงอย่างสม่ำเสมอ', domain: 'HONOR', valueTraitAlignment: 'honesty' },
  { normId: 'norm_community_mutual_aid', worldScope: 'common', nameTh: 'การลงแรงช่วยเหลือชุมชนร่วมกัน', descriptionTh: 'เพื่อนบ้านร่วมมือกันในยามสร้างสาธารณประโยชน์และเทศกาล', domain: 'COMMUNITY', valueTraitAlignment: 'agreeableness' },
  { normId: 'norm_civic_order', worldScope: 'common', nameTh: 'การเคารพกติกาและกฎหมายส่วนรวม', descriptionTh: 'การเจรจาและการแก้ไขข้อพิพาทดำเนินผ่านกระบวนการที่เป็นธรรม', domain: 'AUTHORITY', valueTraitAlignment: 'discipline' },
  { normId: 'norm_isekai_oath_chivalry', worldScope: 'isekai', nameTh: 'สัตย์ปฏิญาณแห่งอัศวินและผู้พิทักษ์', descriptionTh: 'ผู้ถืออาวุธและขุนนางถูกคาดหวังให้ปกป้องผู้ที่อ่อนแอกว่า', domain: 'HONOR', valueTraitAlignment: 'courage' },
  { normId: 'norm_isekai_craft_pride', worldScope: 'isekai', nameTh: 'ศักดิ์ศรีและมาตรฐานของงานช่างฝีมือ', descriptionTh: 'โรงช่างและสมาคมช่างยึดมั่นในคุณภาพและจรรยาบรรณการผลิต', domain: 'WORK', valueTraitAlignment: 'conscientiousness' },
  { normId: 'norm_hunter_professional_ethics', worldScope: 'hunter', nameTh: 'จรรยาบรรณวิชาชีพและความโปร่งใส', descriptionTh: 'สังคมยุคใหม่คาดหวังมาตรฐานความปลอดภัยและความตรวจสอบได้', domain: 'WORK', valueTraitAlignment: 'honesty' },
  { normId: 'norm_hunter_civilian_protection', worldScope: 'hunter', nameTh: 'การแยกบทบาทผู้ตื่นพลังกับสิทธิพลเรือน', descriptionTh: 'พลังพิเศษไม่ถือเป็นสิทธิ์เหนือพลเรือนและต้องอยู่ใต้กฎหมาย', domain: 'AUTHORITY', valueTraitAlignment: 'empathy' }
];

// =========================================================================
// 3. FICTIONAL BELIEF SYSTEMS (Section 21 — NEVER grants free power!)
// =========================================================================
export const BELIEF_DEFINITIONS_2: BeliefDefinition2[] = [
  {
    beliefId: 'bel_isekai_celestial_order',
    worldScope: 'isekai',
    nameTh: 'วิถีแห่งศิลาดาราและทวยเทพผู้ประทานพร',
    loreDescriptionTh: 'ความเชื่อหลักของราชอาณาจักรมนุษย์ที่ให้ความเคารพต่อพิธีรับพรและการรักษาสมดุลของโลก',
    associatedInstitutionTypeIds: ['inst_isekai_temple', 'inst_common_charity'],
    practiceIds: ['prac_isekai_01', 'prac_isekai_02'],
    festivalIds: ['fest_isekai_01', 'fest_isekai_05'],
    communityActivityTh: 'พิธีสวดอวยพรประจำฤดูกาลและโรงทานช่วยเหลือชาวบ้าน',
    knowledgeRequirements: 10,
    grantsFreePower: false
  },
  {
    beliefId: 'bel_isekai_world_tree',
    worldScope: 'isekai',
    nameTh: 'ปรัชญาแห่งพฤกษาโลกและกระแสมานา',
    loreDescriptionTh: 'ความเชื่อแห่งนครพฤกษาซิลแวนที่มองว่าทุกชีวิตและมานาล้วนเชื่อมโยงกัน',
    associatedInstitutionTypeIds: ['inst_isekai_magic_academy', 'inst_isekai_herb_guild'],
    practiceIds: ['prac_isekai_03', 'prac_isekai_04'],
    festivalIds: ['fest_isekai_03'],
    communityActivityTh: 'การปลูกป่าฟื้นฟูและวงสนทนาปรัชญาธรรมชาติ',
    knowledgeRequirements: 20,
    grantsFreePower: false
  },
  {
    beliefId: 'bel_isekai_hearth_anvil',
    worldScope: 'isekai',
    nameTh: 'ธรรมเนียมเตาหลอมบรรพชน',
    loreDescriptionTh: 'ปรัชญาของช่างฝีมือและคนแคระที่ยกย่องความพากเพียรและความซื่อสัตย์ต่องานสร้างสรรค์',
    associatedInstitutionTypeIds: ['inst_isekai_craft_guild', 'inst_common_vocational'],
    practiceIds: ['prac_isekai_05', 'prac_isekai_06'],
    festivalIds: ['fest_isekai_04'],
    communityActivityTh: 'การประกวดงานฝีมือและถ่ายทอดความรู้แก่ศิษย์รุ่นใหม่',
    knowledgeRequirements: 15,
    grantsFreePower: false
  },
  {
    beliefId: 'bel_hunter_civic_humanism',
    worldScope: 'hunter',
    nameTh: 'ปรัชญามนุษยนิยมและการเรียนรู้ตลอดชีวิต',
    loreDescriptionTh: 'แนวคิดสมัยใหม่ที่ยึดมั่นในเหตุผล การศึกษา ศักดิ์ศรีพลเรือน และความร่วมมือทางสังคม',
    associatedInstitutionTypeIds: ['inst_common_university', 'inst_common_community_center'],
    practiceIds: ['prac_hunter_01', 'prac_hunter_02'],
    festivalIds: ['fest_hunter_02', 'fest_hunter_04'],
    communityActivityTh: 'เวทีเสวนาวิชาการและโครงการอาสาสมัครชุมชน',
    knowledgeRequirements: 10,
    grantsFreePower: false
  },
  {
    beliefId: 'bel_hunter_ancestral_heritage',
    worldScope: 'hunter',
    nameTh: 'ธรรมเนียมเคารพบรรพชนและสายใยท้องถิ่น',
    loreDescriptionTh: 'วิถีปฏิบัติทางวัฒนธรรมที่เน้นการกตัญญู การรวมญาติ และการสืบสานภูมิปัญญาท้องถิ่น',
    associatedInstitutionTypeIds: ['inst_common_community_center', 'inst_common_charity'],
    practiceIds: ['prac_hunter_03', 'prac_hunter_04'],
    festivalIds: ['fest_hunter_01', 'fest_hunter_05'],
    communityActivityTh: 'งานรวมญาติประจำปีและกิจกรรมดูแลผู้สูงอายุในย่าน',
    knowledgeRequirements: 5,
    grantsFreePower: false
  },
  {
    beliefId: 'bel_hunter_scientific_inquiry',
    worldScope: 'hunter',
    nameTh: 'จริยธรรมทางวิทยาศาสตร์และการพิสูจน์เชิงประจักษ์',
    loreDescriptionTh: 'แนวคิดของกลุ่มนักวิจัยและวิศวกรที่มุ่งค้นหาคำอธิบายเชิงระบบต่อปรากฏการณ์โลกและเกต',
    associatedInstitutionTypeIds: ['inst_common_research', 'inst_hunter_ether_lab'],
    practiceIds: ['prac_hunter_05', 'prac_hunter_06'],
    festivalIds: ['fest_hunter_03', 'fest_hunter_06'],
    communityActivityTh: 'การเปิดห้องแล็บเพื่อสาธารณะและการแลกเปลี่ยนงานวิจัย',
    knowledgeRequirements: 25,
    grantsFreePower: false
  }
];

// =========================================================================
// 4. 16 CULTURE PROFILES (Section 39 Target: 16 — 8 Isekai + 8 Hunter)
// =========================================================================
export const CULTURE_PROFILES_16: CultureDefinition2[] = [
  // ISEKAI (8 Cultures)
  {
    cultureId: 'cul_isekai_solaris_crown',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมราชธานีโซลาริส',
    historicalOriginsTh: 'สืบทอดจากยุคก่อตั้งราชอาณาจักรเอลดอรา ศูนย์กลางการปกครอง การศึกษา และวิหารรับพร',
    regionalAssociations: ['solaris', 'capital'],
    namingProfileId: 'ISEKAI_HUMAN_KINGDOM',
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_arcane_latin'],
    socialNormIds: ['norm_respect_mentor', 'norm_civic_order', 'norm_isekai_oath_chivalry'],
    traditionalPracticeIds: ['prac_isekai_01', 'prac_isekai_02', 'prac_common_01'],
    festivalDefinitionIds: ['fest_isekai_01', 'fest_isekai_02'],
    institutionalTraditions: ['inst_isekai_temple', 'inst_isekai_magic_academy', 'inst_common_library'],
    familyCustomsTh: 'ครอบครัวให้ความสำคัญกับชื่อเสียงตระกูล มารยาท และการศึกษาในสถาบัน',
    communicationStylesTh: 'สุภาพ มีแบบแผน ให้เกียรติตำแหน่งและผู้อาวุโส',
    culturalKnowledgeIds: ['know_solaris_history', 'know_court_etiquette'],
    blessingPresentationTh: 'พิธีรับพรแห่งวิหารหลวงศิลาดารา ณ นครหลวงโซลาริส',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_valerian_bastion',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมปราการวาเลเรีย',
    historicalOriginsTh: 'เติบโตจากชุมชนชายแดนและป้อมปราการที่ยึดมั่นในความสามัคคีและการป้องกันร่วมกัน',
    regionalAssociations: ['valeria', 'frontier', 'bastion'],
    namingProfileId: 'ISEKAI_HUMAN_KINGDOM',
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_dwarven'],
    socialNormIds: ['norm_keep_promise', 'norm_isekai_oath_chivalry', 'norm_community_mutual_aid'],
    traditionalPracticeIds: ['prac_isekai_07', 'prac_isekai_08', 'prac_common_03'],
    festivalDefinitionIds: ['fest_isekai_05', 'fest_isekai_06'],
    institutionalTraditions: ['inst_isekai_adventurer_guild', 'inst_isekai_craft_guild'],
    familyCustomsTh: 'ครอบครัวฝึกความพึ่งพาตนเองและช่วยเหลือเพื่อนบ้านอย่างใกล้ชิด',
    communicationStylesTh: 'ตรงไปตรงมา กระชับ จริงใจต่อคำพูด',
    culturalKnowledgeIds: ['know_frontier_survival', 'know_garrison_logistics'],
    blessingPresentationTh: 'พิธีรับพรประจำหอศิลาแห่งป้อมวาเลเรีย ท่ามกลางครอบครัวและเพื่อนร่วมชุมชน',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_sylvan_elven',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมนครพฤกษาซิลแวน',
    historicalOriginsTh: 'อารยธรรมแห่งผืนป่าและศาสตร์สมุนไพรที่สั่งสมความรู้มานาและพฤกษศาสตร์ยาวนานหลายศตวรรษ',
    regionalAssociations: ['sylvan', 'forest', 'elven'],
    namingProfileId: 'ISEKAI_ELVEN',
    languageProfileIds: ['lang_isekai_elven', 'lang_isekai_common', 'lang_isekai_arcane_latin'],
    socialNormIds: ['norm_respect_mentor', 'norm_education_priority', 'norm_keep_promise'],
    traditionalPracticeIds: ['prac_isekai_03', 'prac_isekai_04', 'prac_common_02'],
    festivalDefinitionIds: ['fest_isekai_03', 'fest_isekai_07'],
    institutionalTraditions: ['inst_isekai_herb_guild', 'inst_isekai_magic_academy'],
    familyCustomsTh: 'การถ่ายทอดความรู้จากผู้อาวุโสสู่เยาวชนผ่านการปฏิบัติจริงในธรรมชาติ',
    communicationStylesTh: 'นุ่มนวล ละเอียดอ่อน หลีกเลี่ยงการปะทะโดยไม่จำเป็น',
    culturalKnowledgeIds: ['know_botanical_lore', 'know_mana_harmony'],
    blessingPresentationTh: 'พิธีรับพรใต้ร่มพฤกษาแห่งซิลแวนตามธรรมเนียมโบราณ',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_ironpeak_dwarven',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมขุนเขาช่างหลอม',
    historicalOriginsTh: 'ชุมชนช่างเหล็ก วิศวกรรมเหมือง และช่างอักษรรูนที่ยึดมั่นในมาตรฐานฝีมือ',
    regionalAssociations: ['dwarven', 'ironpeak', 'mountain'],
    namingProfileId: 'ISEKAI_DWARVEN',
    languageProfileIds: ['lang_isekai_dwarven', 'lang_isekai_common'],
    socialNormIds: ['norm_isekai_craft_pride', 'norm_merit_output', 'norm_trade_succession'],
    traditionalPracticeIds: ['prac_isekai_05', 'prac_isekai_06', 'prac_common_04'],
    festivalDefinitionIds: ['fest_isekai_04', 'fest_common_04'],
    institutionalTraditions: ['inst_isekai_craft_guild', 'inst_common_vocational'],
    familyCustomsTh: 'การส่งต่อเครื่องมือช่างและบันทึกเทคนิคประจำตระกูล',
    communicationStylesTh: 'ชัดเจน หนักแน่น ให้ความสำคัญกับความซื่อสัตย์ต่อสัญญา',
    culturalKnowledgeIds: ['know_metallurgy', 'know_runic_engineering'],
    blessingPresentationTh: 'พิธีรับพรหน้าแท่นศิลาขุนเขาพร้อมคำอวยพรจากสภาช่าง',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_plains_beastkin',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมทุ่งกว้างเผ่าสมิง',
    historicalOriginsTh: 'เครือข่ายหมู่บ้านและคาราวานแห่งทุ่งกว้างที่เชี่ยวชาญการค้า การเลี้ยงสัตว์ และการสำรวจ',
    regionalAssociations: ['plains', 'savanna', 'beastkin'],
    namingProfileId: 'ISEKAI_BEASTKIN',
    languageProfileIds: ['lang_isekai_common'],
    socialNormIds: ['norm_family_duty', 'norm_community_mutual_aid', 'norm_keep_promise'],
    traditionalPracticeIds: ['prac_isekai_09', 'prac_isekai_10', 'prac_common_05'],
    festivalDefinitionIds: ['fest_isekai_06', 'fest_common_01'],
    institutionalTraditions: ['inst_isekai_merchant_league', 'inst_isekai_adventurer_guild'],
    familyCustomsTh: 'ครอบครัวขยายและเครือข่ายหมู่บ้านดูแลเด็กและผู้สูงอายุร่วมกัน',
    communicationStylesTh: 'เปิดเผย อบอุ่น แสดงความจริงใจผ่านการกระทำ',
    culturalKnowledgeIds: ['know_caravan_routes', 'know_plains_ecology'],
    blessingPresentationTh: 'พิธีรับพรกลางลานหมู่บ้านทุ่งกว้างพร้อมเสียงกลองเฉลิมฉลอง',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_azure_harbor',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมเมืองท่าอาซูร์',
    historicalOriginsTh: 'เมืองท่าการค้าทางทะเลที่เป็นจุดบรรจบของพ่อค้า นักเดินเรือ และช่างฝีมือจากหลายดินแดน',
    regionalAssociations: ['coast', 'harbor', 'port'],
    namingProfileId: 'ISEKAI_HUMAN_KINGDOM',
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_elven'],
    socialNormIds: ['norm_merit_output', 'norm_keep_promise', 'norm_trade_succession'],
    traditionalPracticeIds: ['prac_isekai_11', 'prac_common_06', 'prac_common_07'],
    festivalDefinitionIds: ['fest_isekai_02', 'fest_common_03'],
    institutionalTraditions: ['inst_isekai_merchant_league', 'inst_common_trade_assoc'],
    familyCustomsTh: 'เปิดกว้างรับวัฒนธรรมหลากหลายและสนับสนุนการเรียนรู้ภาษาและการบัญชี',
    communicationStylesTh: 'คล่องแคล่ว ช่างเจรจา ยืดหยุ่นตามคู่สนทนา',
    culturalKnowledgeIds: ['know_maritime_trade', 'know_contract_law'],
    blessingPresentationTh: 'พิธีรับพร ณ วิหารริมท่าเรือเมืองอาซูร์',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_twilight_scholars',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมหอคอยสนธยาและปราชญ์เวท',
    historicalOriginsTh: 'ชุมชนนักวิชาการและผู้วิจัยศาสตร์เวทโบราณที่ยึดถือเสรีภาพทางปัญญาและความรับผิดชอบ',
    regionalAssociations: ['academy', 'twilight', 'demon'],
    namingProfileId: 'ISEKAI_DEMON_REALM',
    languageProfileIds: ['lang_isekai_arcane_latin', 'lang_isekai_common'],
    socialNormIds: ['norm_education_priority', 'norm_merit_output', 'norm_respect_mentor'],
    traditionalPracticeIds: ['prac_isekai_12', 'prac_common_08'],
    festivalDefinitionIds: ['fest_isekai_07', 'fest_isekai_08'],
    institutionalTraditions: ['inst_isekai_magic_academy', 'inst_common_research'],
    familyCustomsTh: 'ให้คุณค่ากับห้องสมุดประจำบ้านและการถกเถียงด้วยเหตุผล',
    communicationStylesTh: 'วิเคราะห์ละเอียด ใช้เหตุผลและหลักฐานประกอบ',
    culturalKnowledgeIds: ['know_arcane_archives', 'know_research_ethics'],
    blessingPresentationTh: 'พิธีรับพรในหอสังเกตการณ์ศิลาดาราของสภาวิชาการ',
    version: '1.0.0'
  },
  {
    cultureId: 'cul_isekai_highland_dragonkin',
    worldScope: 'isekai',
    nameTh: 'วัฒนธรรมที่ราบสูงดราโกเนีย',
    historicalOriginsTh: 'ชุมชนแห่งที่ราบสูงที่ให้ความสำคัญกับเกียรติยศ การบันทึกประวัติศาสตร์ และการฝึกวินัย',
    regionalAssociations: ['highland', 'dragon'],
    namingProfileId: 'ISEKAI_DRAGONKIN',
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_arcane_latin'],
    socialNormIds: ['norm_isekai_oath_chivalry', 'norm_keep_promise', 'norm_respect_mentor'],
    traditionalPracticeIds: ['prac_isekai_13', 'prac_common_09'],
    festivalDefinitionIds: ['fest_isekai_08', 'fest_common_05'],
    institutionalTraditions: ['inst_isekai_temple', 'inst_isekai_adventurer_guild'],
    familyCustomsTh: 'เก็บบันทึกพงศาวดารครอบครัวและเน้นการฝึกฝนอย่างมีวินัย',
    communicationStylesTh: 'สง่างาม สุขุม รักษาคำมั่นสัญญาอย่างเคร่งครัด',
    culturalKnowledgeIds: ['know_highland_chronicles', 'know_ancient_treaties'],
    blessingPresentationTh: 'พิธีรับพร ณ แท่นศิลาสูงแห่งดราโกเนีย',
    version: '1.0.0'
  },

  // HUNTER WORLD (8 Cultures)
  {
    cultureId: 'cul_hunter_neobkk_metropolitan',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมมหานครนีโอ-แบงค็อก',
    historicalOriginsTh: 'สังคมเมืองสมัยใหม่ที่เป็นศูนย์กลางเศรษฐกิจ มหาวิทยาลัย โรงพยาบาล และการสื่อสารนานาชาติ',
    regionalAssociations: ['neobkk', 'capital', 'metro'],
    namingProfileId: 'THAI',
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_global_en'],
    socialNormIds: ['norm_education_priority', 'norm_hunter_professional_ethics', 'norm_family_duty'],
    traditionalPracticeIds: ['prac_hunter_01', 'prac_hunter_03', 'prac_common_01'],
    festivalDefinitionIds: ['fest_hunter_01', 'fest_hunter_02'],
    institutionalTraditions: ['inst_common_university', 'inst_common_hospital', 'inst_hunter_assoc_hq'],
    familyCustomsTh: 'ครอบครัวให้ความสำคัญกับการศึกษา การดูแลพ่อแม่ และการปรับตัวเข้ากับเทคโนโลยี',
    communicationStylesTh: 'สุภาพ ยืดหยุ่น ประนีประนอม และเปิดรับผู้คนหลากหลาย',
    culturalKnowledgeIds: ['know_metro_civic', 'know_thai_heritage'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_eastbay_industrial',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมเขตท่าเรือและอุตสาหกรรมบูรพา',
    historicalOriginsTh: 'เมืองท่าโลจิสติกส์และนิคมวิศวกรรมที่เชื่อมโยงการค้าเอเชียตะวันออกและอุตสาหกรรมสมัยใหม่',
    regionalAssociations: ['eastbay', 'port', 'industrial'],
    namingProfileId: 'THAI',
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_east_asian', 'lang_hunter_global_en'],
    socialNormIds: ['norm_merit_output', 'norm_hunter_professional_ethics', 'norm_keep_promise'],
    traditionalPracticeIds: ['prac_hunter_02', 'prac_hunter_07', 'prac_common_04'],
    festivalDefinitionIds: ['fest_hunter_03', 'fest_common_03'],
    institutionalTraditions: ['inst_common_vocational', 'inst_common_trade_assoc', 'inst_hunter_gear_foundry'],
    familyCustomsTh: 'เน้นทักษะอาชีพจริง ความขยัน และการสร้างเครือข่ายการทำงาน',
    communicationStylesTh: 'กระชับ เน้นประสิทธิภาพและกำหนดการที่ชัดเจน',
    culturalKnowledgeIds: ['know_industrial_logistics', 'know_port_commerce'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_northhigh_academic',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมนิคมวิจัยและวิชาการภาคเหนือ',
    historicalOriginsTh: 'เมืองมหาวิทยาลัยและศูนย์วิจัยวิทยาศาสตร์ที่เติบโตท่ามกลางชุมชนท้องถิ่นอันสงบ',
    regionalAssociations: ['northhigh', 'research', 'north'],
    namingProfileId: 'THAI',
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_global_en', 'lang_hunter_ether_tech'],
    socialNormIds: ['norm_education_priority', 'norm_respect_mentor', 'norm_hunter_civilian_protection'],
    traditionalPracticeIds: ['prac_hunter_05', 'prac_hunter_06', 'prac_common_08'],
    festivalDefinitionIds: ['fest_hunter_04', 'fest_hunter_06'],
    institutionalTraditions: ['inst_common_research', 'inst_common_university', 'inst_hunter_ether_lab'],
    familyCustomsTh: 'ส่งเสริมการตั้งคำถาม การอ่านหนังสือ และการใช้ชีวิตใกล้ชิดชุมชน',
    communicationStylesTh: 'สุภาพ นุ่มนวล เน้นเหตุผลและข้อมูลเชิงประจักษ์',
    culturalKnowledgeIds: ['know_scientific_method', 'know_northern_craft'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_west_agrarian',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมชุมชนเกษตรและภูมิปัญญาท้องถิ่น',
    historicalOriginsTh: 'ชุมชนเกษตรกรรมและสหกรณ์ท้องถิ่นที่พึ่งพาความร่วมมือระหว่างครัวเรือนและการเกษตรยั่งยืน',
    regionalAssociations: ['westagri', 'rural', 'village'],
    namingProfileId: 'THAI',
    languageProfileIds: ['lang_hunter_thai'],
    socialNormIds: ['norm_community_mutual_aid', 'norm_family_duty', 'norm_keep_promise'],
    traditionalPracticeIds: ['prac_hunter_04', 'prac_hunter_08', 'prac_common_05'],
    festivalDefinitionIds: ['fest_hunter_05', 'fest_common_01'],
    institutionalTraditions: ['inst_common_basic_school', 'inst_common_community_center'],
    familyCustomsTh: 'เครือญาติแน่นแฟ้น ช่วยเหลือกันตามฤดูกาลเพาะปลูกและเก็บเกี่ยว',
    communicationStylesTh: 'เป็นกันเอง อบอุ่น เคารพผู้อาวุโสในหมู่บ้าน',
    culturalKnowledgeIds: ['know_sustainable_farming', 'know_local_coop'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_jp_exchange',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมชุมชนญี่ปุ่นและวิศวกรรมประณีต',
    historicalOriginsTh: 'ชุมชนนักวิจัย วิศวกร และครอบครัวเชื้อสายญี่ปุ่นในเขตเศรษฐกิจและศูนย์วิจัยร่วม',
    regionalAssociations: ['eastbay', 'neobkk', 'northhigh'],
    namingProfileId: 'JAPANESE',
    languageProfileIds: ['lang_hunter_east_asian', 'lang_hunter_global_en', 'lang_hunter_thai'],
    socialNormIds: ['norm_merit_output', 'norm_respect_mentor', 'norm_civic_order'],
    traditionalPracticeIds: ['prac_hunter_09', 'prac_common_10'],
    festivalDefinitionIds: ['fest_hunter_03', 'fest_common_02'],
    institutionalTraditions: ['inst_common_research', 'inst_common_vocational'],
    familyCustomsTh: 'ให้ความสำคัญกับความมีระเบียบ การดูแลส่วนรวม และความประณีตในการทำงาน',
    communicationStylesTh: 'สุภาพ ระมัดระวังคำพูด และคำนึงถึงความกลมเกลียว',
    culturalKnowledgeIds: ['know_precision_engineering', 'know_team_kaizen'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_kr_civic',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมชุมชนเกาหลีและนวัตกรรมเมือง',
    historicalOriginsTh: 'เครือข่ายนักศึกษา นักเทคโนโลยี และผู้ประกอบการเชื้อสายเกาหลีในมหานครและศูนย์การค้า',
    regionalAssociations: ['neobkk', 'eastbay'],
    namingProfileId: 'KOREAN',
    languageProfileIds: ['lang_hunter_east_asian', 'lang_hunter_global_en', 'lang_hunter_thai'],
    socialNormIds: ['norm_education_priority', 'norm_family_duty', 'norm_merit_output'],
    traditionalPracticeIds: ['prac_hunter_10', 'prac_common_11'],
    festivalDefinitionIds: ['fest_hunter_02', 'fest_hunter_07'],
    institutionalTraditions: ['inst_common_university', 'inst_hunter_training_center'],
    familyCustomsTh: 'มุ่งมั่นด้านการศึกษา การสนับสนุนลูกหลาน และการรวมตัวของเครือข่ายศิษย์เก่า',
    communicationStylesTh: 'กระตือรือร้น เคารพอาวุโส และสื่อสารชัดเจนเรื่องเป้าหมาย',
    culturalKnowledgeIds: ['know_urban_tech', 'know_alumni_network'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_cn_commerce',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมสมาคมการค้าจีนโพ้นทะเล',
    historicalOriginsTh: 'เครือข่ายครอบครัวพ่อค้า แพทย์แผนบูรณาการ และสมาคมธุรกิจที่มีรากฐานยาวนานในเมืองท่า',
    regionalAssociations: ['neobkk', 'eastbay', 'southport'],
    namingProfileId: 'CHINESE',
    languageProfileIds: ['lang_hunter_east_asian', 'lang_hunter_thai'],
    socialNormIds: ['norm_trade_succession', 'norm_family_duty', 'norm_keep_promise'],
    traditionalPracticeIds: ['prac_hunter_11', 'prac_common_06'],
    festivalDefinitionIds: ['fest_hunter_01', 'fest_common_06'],
    institutionalTraditions: ['inst_common_trade_assoc', 'inst_common_charity'],
    familyCustomsTh: 'ส่งเสริมการออม ความสามัคคีในตระกูล และการสืบทอดเครือข่ายคู่ค้า',
    communicationStylesTh: 'ให้เกียรติความสัมพันธ์ระยะยาวและการเจรจาแบบได้ประโยชน์ร่วมกัน',
    culturalKnowledgeIds: ['know_trade_ledger', 'know_merchant_guilds'],
    version: '1.0.0'
  },
  {
    cultureId: 'cul_hunter_intl_academy',
    worldScope: 'hunter',
    nameTh: 'วัฒนธรรมเครือข่ายวิชาการนานาชาติ',
    historicalOriginsTh: 'ชุมชนนักวิจัย ผู้เชี่ยวชาญ และครอบครัวจากยุโรปและอเมริกาในสถาบันวิจัยและองค์กรสากล',
    regionalAssociations: ['neobkk', 'northhigh', 'frontier'],
    namingProfileId: 'ENGLISH',
    languageProfileIds: ['lang_hunter_global_en', 'lang_hunter_ether_tech', 'lang_hunter_thai'],
    socialNormIds: ['norm_hunter_professional_ethics', 'norm_merit_output', 'norm_hunter_civilian_protection'],
    traditionalPracticeIds: ['prac_hunter_12', 'prac_hunter_13', 'prac_common_12'],
    festivalDefinitionIds: ['fest_hunter_06', 'fest_hunter_08'],
    institutionalTraditions: ['inst_common_research', 'inst_hunter_gate_safety_board'],
    familyCustomsTh: 'เปิดกว้างต่อการเลือกเส้นทางชีวิตอย่างอิสระและการอภิปรายแลกเปลี่ยนความเห็น',
    communicationStylesTh: 'ตรงประเด็น เปิดเผย เน้นความเท่าเทียมในการแสดงความเห็น',
    culturalKnowledgeIds: ['know_global_standards', 'know_international_accord'],
    version: '1.0.0'
  }
];

// =========================================================================
// 5. 40 CULTURAL PRACTICES (Section 39 Target: 40 — 14 Common, 13 Isekai, 13 Hunter)
// =========================================================================
type PracticeTuple = [string, WorldType | 'common', string, string, string, CulturalPracticeDefinition2['category'], number, boolean?];

const PRACTICE_TUPLES: PracticeTuple[] = [
  // Common (14)
  ['prac_common_01', 'common', 'ธรรมเนียมรับประทานอาหารร่วมโต๊ะครอบครัว', 'มื้อค่ำประจำสัปดาห์เพื่อแลกเปลี่ยนข่าวสารและดูแลใจกันในบ้าน', 'cul_isekai_solaris_crown', 'FAMILY', 20],
  ['prac_common_02', 'common', 'ชมรมอ่านหนังสือและแลกเปลี่ยนตำรา', 'การแบ่งปันหนังสือและความรู้ระหว่างคนในชุมชนโดยไม่จำกัดฐานะ', 'cul_isekai_sylvan_elven', 'EDUCATION', 25],
  ['prac_common_03', 'common', 'ประเพณีลงแรงซ่อมแซมสาธารณสมบัติ', 'เพื่อนบ้านรวมตัวกันดูแลถนน สะพาน และลานกลางชุมชน', 'cul_isekai_valerian_bastion', 'CIVIC', 30],
  ['prac_common_04', 'common', 'การรับศิษย์ฝึกงานในโรงช่างและสถานประกอบการ', 'การถ่ายทอดทักษะวิชาชีพผ่านการลงมือทำเคียงข้างผู้เชี่ยวชาญ', 'cul_isekai_ironpeak_dwarven', 'CRAFT', 25],
  ['prac_common_05', 'common', 'ตลาดแลกเปลี่ยนผลผลิตประจำฤดูกาล', 'เกษตรกรและชาวเมืองแลกเปลี่ยนอาหารและภูมิปัญญาการถนอมอาหาร', 'cul_isekai_plains_beastkin', 'CUISINE', 20],
  ['prac_common_06', 'common', 'ธรรมเนียมการทำบัญชีและสัญญาที่เป็นธรรม', 'การบันทึกข้อตกลงการค้าด้วยความโปร่งใสเพื่อสร้างความไว้วางใจ', 'cul_isekai_azure_harbor', 'COMMERCE', 30],
  ['prac_common_07', 'common', 'พิธีต้อนรับผู้ย้ายถิ่นฐานเข้าสู่ชุมชน', 'การแนะนำบริการท้องถิ่นและเครือข่ายเพื่อนบ้านให้สมาชิกใหม่', 'cul_isekai_azure_harbor', 'CIVIC', 20],
  ['prac_common_08', 'common', 'เวทีเสวนาแลกเปลี่ยนงานวิจัยสาธารณะ', 'เปิดพื้นที่ให้นักเรียน นักวิจัย และประชาชนซักถามความรู้ใหม่', 'cul_isekai_twilight_scholars', 'SCHOLARLY', 35],
  ['prac_common_09', 'common', 'การจดบันทึกพงศาวดารและเรื่องเล่าท้องถิ่น', 'ผู้สูงอายุและเยาวชนร่วมกันบันทึกประวัติของเมืองและครอบครัว', 'cul_isekai_highland_dragonkin', 'FAMILY', 30],
  ['prac_common_10', 'common', 'ธรรมเนียมดูแลความสะอาดและพื้นที่ส่วนรวม', 'ทุกคนร่วมรับผิดชอบพื้นที่สาธารณะให้ปลอดภัยและน่าอยู่', 'cul_hunter_jp_exchange', 'CIVIC', 25],
  ['prac_common_11', 'common', 'เครือข่ายศิษย์เก่าแนะแนวเยาวชน', 'รุ่นพี่แบ่งปันประสบการณ์เรียนต่อและอาชีพแก่รุ่นน้อง', 'cul_hunter_kr_civic', 'EDUCATION', 25],
  ['prac_common_12', 'common', 'การอภิปรายข้อเสนอพัฒนาชุมชนอย่างเปิดกว้าง', 'รับฟังความเห็นต่างก่อนลงมือทำโครงการส่วนรวม', 'cul_hunter_intl_academy', 'CIVIC', 40],
  ['prac_common_13', 'common', 'การแบ่งปันสูตรอาหารประจำท้องถิ่น', 'ถ่ายทอดวัฒนธรรมอาหารข้ามรุ่นและระหว่างชุมชนใกล้เคียง', 'cul_hunter_west_agrarian', 'CUISINE', 15],
  ['prac_common_14', 'common', 'กองทุนออมทรัพย์ช่วยเหลือยามฉุกเฉินของชุมชน', 'สมาชิกชุมชนร่วมออมเพื่อช่วยเหลือเพื่อนบ้านยามเจ็บป่วย', 'cul_hunter_west_agrarian', 'CIVIC', 30],
  // Isekai (13)
  ['prac_isekai_01', 'isekai', 'ธรรมเนียมพิธีรับพรอายุครบ 12 ปี', 'การรวมตัวของครอบครัวเพื่อส่งเยาวชนเข้าสู่พิธีรับพรตามประเพณี', 'cul_isekai_solaris_crown', 'CEREMONY', 15],
  ['prac_isekai_02', 'isekai', 'ธรรมเนียมคารวะสภาวิชาการและห้องสมุดหลวง', 'การบันทึกผลการค้นคว้าเวทมนตร์และประวัติศาสตร์เข้าสู่คลังหลวง', 'cul_isekai_solaris_crown', 'SCHOLARLY', 40],
  ['prac_isekai_03', 'isekai', 'การปรุงชาสมุนไพรและบำบัดด้วยพฤกษา', 'ศาสตร์พื้นบ้านและสมุนไพรบำรุงสุขภาพแห่งนครซิลแวน', 'cul_isekai_sylvan_elven', 'CUISINE', 25],
  ['prac_isekai_04', 'isekai', 'การประสานกระแสมานากับผืนป่าและไร่นา', 'เทคนิคเกษตรเวทมนตร์ช่วยรักษาความอุดมสมบูรณ์ของดิน', 'cul_isekai_sylvan_elven', 'CRAFT', 45],
  ['prac_isekai_05', 'isekai', 'พิธีประทับตราประจำตัวช่างหลอม', 'ช่างฝีมือสลักสัญลักษณ์รับรองคุณภาพลงบนผลงานทุกชิ้น', 'cul_isekai_ironpeak_dwarven', 'CRAFT', 35],
  ['prac_isekai_06', 'isekai', 'การทดสอบฝีมือก่อนเลื่อนขั้นช่างอาวุโส', 'การประเมินทักษะด้วยชิ้นงานจริงต่อหน้าสมาคมช่าง', 'cul_isekai_ironpeak_dwarven', 'EDUCATION', 40],
  ['prac_isekai_07', 'isekai', 'เวรยามคุ้มกันเส้นทางคาราวาน', 'ชาวเมืองและนักผจญภัยร่วมกันวางแผนเส้นทางเดินทางที่ปลอดภัย', 'cul_isekai_valerian_bastion', 'CIVIC', 30],
  ['prac_isekai_08', 'isekai', 'การเลี้ยงฉลองหลังภารกิจสำรวจสำเร็จ', 'การแลกเปลี่ยนเรื่องเล่าและแผนที่ใหม่ในโรงเตี๊ยมประจำเมือง', 'cul_isekai_valerian_bastion', 'CEREMONY', 20],
  ['prac_isekai_09', 'isekai', 'ธรรมเนียมต้อนรับคาราวานข้ามทุ่ง', 'การเปิดจุดพักน้ำและแลกเปลี่ยนข่าวสารระหว่างหมู่บ้าน', 'cul_isekai_plains_beastkin', 'COMMERCE', 20],
  ['prac_isekai_10', 'isekai', 'การเล่าตำนานข้างกองไฟยามค่ำคืน', 'การสืบทอดภูมิปัญญาการเอาตัวรอดและคติสอนใจด้วยคำบอกเล่า', 'cul_isekai_plains_beastkin', 'FAMILY', 25],
  ['prac_isekai_11', 'isekai', 'การประมูลและแลกเปลี่ยนสินค้าข้ามทะเล', 'กลไกการค้าเสรีพร้อมผู้ตรวจรับรองคุณภาพสินค้าเมืองท่า', 'cul_isekai_azure_harbor', 'COMMERCE', 30],
  ['prac_isekai_12', 'isekai', 'การสอบเทียบตำราเวทข้ามสำนัก', 'นักวิชาการแลกเปลี่ยนบันทึกการทดลองเพื่อลดความคลาดเคลื่อน', 'cul_isekai_twilight_scholars', 'SCHOLARLY', 50],
  ['prac_isekai_13', 'isekai', 'ธรรมเนียมการกล่าวสัตย์ปฏิญาณประจำตระกูล', 'การย้ำเตือนคุณธรรมและความรับผิดชอบของทายาทแห่งที่ราบสูง', 'cul_isekai_highland_dragonkin', 'CEREMONY', 45],
  // Hunter (13)
  ['prac_hunter_01', 'hunter', 'วัฒนธรรมการเรียนรู้ตลอดชีวิตและคอร์สเสริมทักษะ', 'คนวัยทำงานและนักศึกษาพัฒนาทักษะใหม่ตามตลาดแรงงาน', 'cul_hunter_neobkk_metropolitan', 'EDUCATION', 20],
  ['prac_hunter_02', 'hunter', 'มาตรฐานความปลอดภัยและการตรวจสอบคุณภาพอุตสาหกรรม', 'การทบทวนขั้นตอนงานและฝึกซ้อมรับมือเหตุฉุกเฉินในโรงงาน', 'cul_hunter_eastbay_industrial', 'CRAFT', 30],
  ['prac_hunter_03', 'hunter', 'ธรรมเนียมไหว้ผู้ใหญ่และรดน้ำขอพรประจำปี', 'การแสดงความเคารพและความกตัญญูต่อพ่อแม่และครูอาจารย์', 'cul_hunter_neobkk_metropolitan', 'FAMILY', 15],
  ['prac_hunter_04', 'hunter', 'สหกรณ์เกษตรอินทรีย์และตลาดชุมชนวันหยุด', 'เกษตรกรเชื่อมตรงกับผู้บริโภคในเมืองเพื่อสร้างรายได้ที่มั่นคง', 'cul_hunter_west_agrarian', 'COMMERCE', 20],
  ['prac_hunter_05', 'hunter', 'การทบทวนงานวิจัยโดยผู้ทรงคุณวุฒิ (Peer Review)', 'ตรวจสอบความถูกต้องของข้อมูลก่อนเผยแพร่สู่สาธารณะ', 'cul_hunter_northhigh_academic', 'SCHOLARLY', 35],
  ['prac_hunter_06', 'hunter', 'โครงการวิทยาศาสตร์พลเมืองตรวจวัดสิ่งแวดล้อม', 'ประชาชนและนักศึกษาร่วมเก็บข้อมูลคุณภาพอากาศและพลังงาน', 'cul_hunter_northhigh_academic', 'CIVIC', 25],
  ['prac_hunter_07', 'hunter', 'การฝึกอาชีพช่างเทคนิคสมัยใหม่คู่ขนาน', 'ความร่วมมือระหว่างวิทยาลัยอาชีวะและสถานประกอบการท่าเรือ', 'cul_hunter_eastbay_industrial', 'EDUCATION', 25],
  ['prac_hunter_08', 'hunter', 'ธนาคารเมล็ดพันธุ์และองค์ความรู้ท้องถิ่น', 'ชุมชนร่วมอนุรักษ์พันธุ์พืชและปรับตัวต่อภูมิอากาศ', 'cul_hunter_west_agrarian', 'CRAFT', 30],
  ['prac_hunter_09', 'hunter', 'การปรับปรุงงานอย่างต่อเนื่อง (Kaizen Circle)', 'ทีมงานร่วมกันเสนอแนวทางลดความสูญเปล่าและเพิ่มคุณภาพ', 'cul_hunter_jp_exchange', 'CRAFT', 30],
  ['prac_hunter_10', 'hunter', 'กลุ่มติวหนังสือและเตรียมสอบชิงทุน', 'นักเรียนและนักศึกษาช่วยกันวางแผนอ่านหนังสือเป็นระบบ', 'cul_hunter_kr_civic', 'EDUCATION', 20],
  ['prac_hunter_11', 'hunter', 'ธรรมเนียมการเลี้ยงน้ำชาเจรจาธุรกิจ', 'สร้างความสัมพันธ์อันดีและความเชื่อใจก่อนลงนามความร่วมมือ', 'cul_hunter_cn_commerce', 'COMMERCE', 25],
  ['prac_hunter_12', 'hunter', 'แนวปฏิบัติเปิดเผยข้อมูลความปลอดภัยเกตสู่พลเรือน', 'การสื่อสารความเสี่ยงและแผนอพยพที่ชัดเจนโปร่งใสหลังยุคเกต', 'cul_hunter_intl_academy', 'CIVIC', 35, true],
  ['prac_hunter_13', 'hunter', 'มาตรฐานจริยธรรมการใช้เทคโนโลยีอีเธอร์เพื่อพลเรือน', 'นำพลังงานและอุปกรณ์จากเกตมาประยุกต์ใช้ด้านการแพทย์และโครงสร้างพื้นฐาน', 'cul_hunter_intl_academy', 'SCHOLARLY', 40, true]
];

export const CULTURAL_PRACTICES_40: CulturalPracticeDefinition2[] = PRACTICE_TUPLES.map((t) => ({
  practiceId: t[0],
  worldScope: t[1],
  nameTh: t[2],
  descriptionTh: t[3],
  originCultureId: t[4],
  category: t[5],
  diffusionResistance: t[6],
  requiresPostFirstGate: Boolean(t[7])
}));

// =========================================================================
// 6. 20 SOCIAL INSTITUTION TYPES (Section 39 Target: 20 — 8 Common, 6 Isekai, 6 Hunter)
// =========================================================================
export const SOCIAL_INSTITUTION_TYPES_20: SocialInstitutionTypeDefinition2[] = [
  // Common (8)
  {
    institutionTypeId: 'inst_common_basic_school',
    worldScope: 'common',
    nameTh: 'โรงเรียนพื้นฐานชุมชน',
    category: 'EDUCATION',
    defaultCapacity: 120,
    minAgeMonths: 72,
    baseTuitionOrFee: 30,
    durationMonths: 48,
    curriculumSkills: ['literacy', 'mathematics'],
    certificationTh: 'วุฒิการศึกษาพื้นฐาน',
    serviceContribution: { education: 24 }
  },
  {
    institutionTypeId: 'inst_common_vocational',
    worldScope: 'common',
    nameTh: 'สถาบันฝึกอาชีพและอาชีวศึกษา',
    category: 'EDUCATION',
    defaultCapacity: 80,
    minAgeMonths: 156,
    baseTuitionOrFee: 90,
    durationMonths: 24,
    curriculumSkills: ['crafting', 'logistics'],
    certificationTh: 'ประกาศนียบัตรวิชาชีพ',
    serviceContribution: { education: 18, infrastructure: 10 }
  },
  {
    institutionTypeId: 'inst_common_university',
    worldScope: 'common',
    nameTh: 'มหาวิทยาลัยและสถาบันอุดมศึกษา',
    category: 'EDUCATION',
    defaultCapacity: 180,
    minAgeMonths: 204,
    baseTuitionOrFee: 220,
    durationMonths: 48,
    curriculumSkills: ['research_methods', 'economics'],
    certificationTh: 'ปริญญาบัณฑิต',
    serviceContribution: { education: 30, research: 18 }
  },
  {
    institutionTypeId: 'inst_common_library',
    worldScope: 'common',
    nameTh: 'ห้องสมุดสาธารณะและหอจดหมายเหตุ',
    category: 'EDUCATION',
    defaultCapacity: 200,
    minAgeMonths: 60,
    baseTuitionOrFee: 0,
    durationMonths: 12,
    curriculumSkills: ['literacy', 'history'],
    serviceContribution: { education: 14, research: 8 }
  },
  {
    institutionTypeId: 'inst_common_hospital',
    worldScope: 'common',
    nameTh: 'โรงพยาบาลและสถานพยาบาลประจำภูมิภาค',
    category: 'HEALTHCARE',
    defaultCapacity: 150,
    minAgeMonths: 0,
    baseTuitionOrFee: 40,
    durationMonths: 1,
    curriculumSkills: ['first_aid'],
    serviceContribution: { healthcare: 35 }
  },
  {
    institutionTypeId: 'inst_common_research',
    worldScope: 'common',
    nameTh: 'สถาบันวิจัยและพัฒนาองค์ความรู้',
    category: 'RESEARCH',
    defaultCapacity: 60,
    minAgeMonths: 204,
    baseTuitionOrFee: 140,
    durationMonths: 24,
    curriculumSkills: ['research_methods'],
    certificationTh: 'นักวิจัยรับรอง',
    serviceContribution: { research: 30, education: 10 }
  },
  {
    institutionTypeId: 'inst_common_trade_assoc',
    worldScope: 'common',
    nameTh: 'สมาคมพ่อค้าและสภาวิชาชีพ',
    category: 'COMMERCE',
    defaultCapacity: 100,
    minAgeMonths: 180,
    baseTuitionOrFee: 60,
    durationMonths: 12,
    curriculumSkills: ['negotiation', 'accounting'],
    certificationTh: 'ใบรับรองสมาชิกสมาคมการค้า',
    serviceContribution: { infrastructure: 12 }
  },
  {
    institutionTypeId: 'inst_common_community_center',
    worldScope: 'common',
    nameTh: 'ศูนย์ชุมชนและมูลนิธิช่วยเหลือสังคม',
    category: 'COMMUNITY',
    defaultCapacity: 250,
    minAgeMonths: 0,
    baseTuitionOrFee: 0,
    durationMonths: 6,
    curriculumSkills: ['communication'],
    serviceContribution: { healthcare: 8, education: 6, safety: 10 }
  },
  // Isekai (6)
  {
    institutionTypeId: 'inst_isekai_magic_academy',
    worldScope: 'isekai',
    nameTh: 'สำนักเวทมนตร์และวิทยาลัยศิลาดารา',
    category: 'MAGIC_ACADEMY',
    defaultCapacity: 90,
    minAgeMonths: 144,
    baseTuitionOrFee: 240,
    durationMonths: 36,
    curriculumSkills: ['arcane_theory', 'mana_control'],
    certificationTh: 'ตราบัณฑิตเวทมนตร์',
    serviceContribution: { education: 26, research: 22 }
  },
  {
    institutionTypeId: 'inst_isekai_temple',
    worldScope: 'isekai',
    nameTh: 'วิหารแห่งพรและสถานพยาบาลศิลาดารา',
    category: 'BELIEF',
    defaultCapacity: 160,
    minAgeMonths: 0,
    baseTuitionOrFee: 10,
    durationMonths: 1,
    curriculumSkills: ['healing_lore'],
    serviceContribution: { healthcare: 24, safety: 10 }
  },
  {
    institutionTypeId: 'inst_isekai_adventurer_guild',
    worldScope: 'isekai',
    nameTh: 'สมาคมนักผจญภัยและศูนย์ประสานภารกิจ',
    category: 'PROFESSIONAL',
    defaultCapacity: 140,
    minAgeMonths: 168,
    baseTuitionOrFee: 50,
    durationMonths: 12,
    curriculumSkills: ['survival', 'tactics'],
    certificationTh: 'บัตรนักผจญภัยขึ้นทะเบียน',
    serviceContribution: { safety: 24 }
  },
  {
    institutionTypeId: 'inst_isekai_craft_guild',
    worldScope: 'isekai',
    nameTh: 'สมาคมช่างฝีมือและโรงหลอมรูน',
    category: 'PROFESSIONAL',
    defaultCapacity: 90,
    minAgeMonths: 156,
    baseTuitionOrFee: 80,
    durationMonths: 24,
    curriculumSkills: ['blacksmithing', 'alchemy'],
    certificationTh: 'ตรารับรองช่างฝีมือ',
    serviceContribution: { infrastructure: 18, education: 10 }
  },
  {
    institutionTypeId: 'inst_isekai_herb_guild',
    worldScope: 'isekai',
    nameTh: 'หอสมุนไพรและเภสัชกรรมซิลแวน',
    category: 'HEALTHCARE',
    defaultCapacity: 80,
    minAgeMonths: 144,
    baseTuitionOrFee: 70,
    durationMonths: 18,
    curriculumSkills: ['alchemy', 'botany'],
    certificationTh: 'ใบอนุญาตนักปรุงยา',
    serviceContribution: { healthcare: 22, research: 10 }
  },
  {
    institutionTypeId: 'inst_isekai_merchant_league',
    worldScope: 'isekai',
    nameTh: 'สมาพันธ์พ่อค้าและคาราวานข้ามแคว้น',
    category: 'COMMERCE',
    defaultCapacity: 110,
    minAgeMonths: 180,
    baseTuitionOrFee: 100,
    durationMonths: 12,
    curriculumSkills: ['negotiation', 'logistics'],
    serviceContribution: { infrastructure: 22 }
  },
  // Hunter (6 — Post-First-Gate Hunter Institutions STRICTLY gated by requiresPostFirstGate!)
  {
    institutionTypeId: 'inst_common_charity',
    worldScope: 'hunter',
    nameTh: 'มูลนิธิทุนการศึกษาและสวัสดิการพลเรือน',
    category: 'CHARITY',
    defaultCapacity: 200,
    minAgeMonths: 0,
    baseTuitionOrFee: 0,
    durationMonths: 6,
    curriculumSkills: ['communication'],
    serviceContribution: { education: 10, healthcare: 10 }
  },
  {
    institutionTypeId: 'inst_hunter_assoc_hq',
    worldScope: 'hunter',
    nameTh: 'สำนักงานรับรองและทะเบียนฮันเตอร์',
    category: 'HUNTER_SERVICE',
    defaultCapacity: 150,
    minAgeMonths: 144,
    baseTuitionOrFee: 80,
    durationMonths: 6,
    curriculumSkills: ['gate_safety'],
    certificationTh: 'ใบอนุญาตฮันเตอร์รับรอง',
    requiresPostFirstGate: true,
    serviceContribution: { safety: 28 }
  },
  {
    institutionTypeId: 'inst_hunter_ether_lab',
    worldScope: 'hunter',
    nameTh: 'ศูนย์วิจัยพลังงานต่างมิติและเทคโนโลยีอีเธอร์',
    category: 'RESEARCH',
    defaultCapacity: 70,
    minAgeMonths: 204,
    baseTuitionOrFee: 180,
    durationMonths: 24,
    curriculumSkills: ['ether_engineering', 'research_methods'],
    certificationTh: 'ผู้เชี่ยวชาญวิจัยอีเธอร์',
    requiresPostFirstGate: true,
    serviceContribution: { research: 34, infrastructure: 12 }
  },
  {
    institutionTypeId: 'inst_hunter_gear_foundry',
    worldScope: 'hunter',
    nameTh: 'โรงงานผลิตอุปกรณ์ป้องกันและเครื่องมือสำรวจเกต',
    category: 'COMMERCE',
    defaultCapacity: 90,
    minAgeMonths: 192,
    baseTuitionOrFee: 100,
    durationMonths: 12,
    curriculumSkills: ['equipment_craft', 'logistics'],
    requiresPostFirstGate: true,
    serviceContribution: { infrastructure: 20, safety: 12 }
  },
  {
    institutionTypeId: 'inst_hunter_training_center',
    worldScope: 'hunter',
    nameTh: 'ศูนย์ฝึกยุทธวิธีและการเอาตัวรอดภาคสนาม',
    category: 'HUNTER_SERVICE',
    defaultCapacity: 100,
    minAgeMonths: 156,
    baseTuitionOrFee: 160,
    durationMonths: 12,
    curriculumSkills: ['tactics', 'first_aid'],
    certificationTh: 'วุฒิบัตรฝึกภาคสนาม',
    requiresPostFirstGate: true,
    serviceContribution: { safety: 20, education: 10 }
  },
  {
    institutionTypeId: 'inst_hunter_gate_safety_board',
    worldScope: 'hunter',
    nameTh: 'ศูนย์เฝ้าระวังและอพยพพลเรือนยุคเกต',
    category: 'HUNTER_SERVICE',
    defaultCapacity: 220,
    minAgeMonths: 180,
    baseTuitionOrFee: 0,
    durationMonths: 6,
    curriculumSkills: ['crisis_coordination'],
    requiresPostFirstGate: true,
    serviceContribution: { safety: 30, healthcare: 12 }
  }
];

// =========================================================================
// 7. 24 COMMUNITY ARCHETYPES (Section 39 Target: 24 — 8 Common, 8 Isekai, 8 Hunter)
// =========================================================================
export const COMMUNITY_ARCHETYPES_24: CommunityArchetypeDefinition2[] = [
  // Common (8)
  { archetypeId: 'comm_common_village', worldScope: 'common', nameTh: 'หมู่บ้านชุมชนดั้งเดิม', communityKind: 'VILLAGE', sharedInterests: ['การช่วยเหลือเพื่อนบ้าน', 'เกษตรกรรม'], availableActivitiesTh: ['ประชุมหมู่บ้าน', 'ลงแรงพัฒนาแหล่งน้ำ'], preferredLifestyle: 'RURAL' },
  { archetypeId: 'comm_common_urban_ward', worldScope: 'common', nameTh: 'ย่านพักอาศัยในเมือง', communityKind: 'URBAN_NEIGHBORHOOD', sharedInterests: ['คุณภาพชีวิตเมือง', 'การศึกษาเยาวชน'], availableActivitiesTh: ['ตลาดนัดชุมชน', 'ชมรมผู้ปกครอง'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_common_trade_quarter', worldScope: 'common', nameTh: 'ย่านการค้าและตลาดกลาง', communityKind: 'TRADE_DISTRICT', sharedInterests: ['การค้าขาย', 'เครือข่ายคู่ค้า'], availableActivitiesTh: ['เสวนาตลาดท้องถิ่น', 'งานแสดงสินค้า'], preferredLifestyle: 'TRADE_CENTER' },
  { archetypeId: 'comm_common_agri_coop', worldScope: 'common', nameTh: 'สหกรณ์เกษตรกรรมท้องถิ่น', communityKind: 'AGRICULTURAL', sharedInterests: ['ผลผลิตการเกษตร', 'ชลประทาน'], availableActivitiesTh: ['อบรมปรับปรุงดิน', 'แบ่งปันเมล็ดพันธุ์'], preferredLifestyle: 'RURAL' },
  { archetypeId: 'comm_common_craft_circle', worldScope: 'common', nameTh: 'ชุมชนช่างฝีมือและนักประดิษฐ์', communityKind: 'CRAFTSMAN', sharedInterests: ['งานช่าง', 'การออกแบบเครื่องมือ'], availableActivitiesTh: ['เวิร์กชอปงานฝีมือ', 'แลกเปลี่ยนวัสดุ'], preferredLifestyle: 'INDUSTRIAL' },
  { archetypeId: 'comm_common_academic_circle', worldScope: 'common', nameTh: 'วงวิชาการและนักอ่าน', communityKind: 'ACADEMIC', sharedInterests: ['การศึกษา', 'วิจัยและประวัติศาสตร์'], availableActivitiesTh: ['เสวนาหนังสือ', 'กลุ่มติวและแนะแนวทุน'], preferredLifestyle: 'ACADEMIC' },
  { archetypeId: 'comm_common_elder_council', worldScope: 'common', nameTh: 'ชมรมผู้สูงอายุและผู้พิทักษ์เรื่องเล่า', communityKind: 'ELDER', sharedInterests: ['ประวัติศาสตร์ท้องถิ่น', 'การดูแลสุขภาพ'], availableActivitiesTh: ['บันทึกเรื่องเล่าเมือง', 'กิจกรรมถ่ายทอดภูมิปัญญา'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_common_migrant_net', worldScope: 'common', nameTh: 'เครือข่ายผู้ย้ายถิ่นและเริ่มต้นใหม่', communityKind: 'MIGRANT_NETWORK', sharedInterests: ['การปรับตัวข้ามภูมิภาค', 'หางานและที่พัก'], availableActivitiesTh: ['แลกเปลี่ยนข้อมูลที่พัก', 'กิจกรรมแลกเปลี่ยนวัฒนธรรม'], preferredLifestyle: 'TRADE_CENTER' },
  // Isekai (8)
  { archetypeId: 'comm_isekai_arcane_study', worldScope: 'isekai', nameTh: 'ชมรมศึกษาศาสตร์เวทอิสระ', communityKind: 'ACADEMIC', sharedInterests: ['ทฤษฎีเวทมนตร์', 'การวิเคราะห์มานา'], availableActivitiesTh: ['แลกเปลี่ยนบันทึกคาถา', 'ทดลองวงเวทพื้นฐาน'], preferredLifestyle: 'ACADEMIC' },
  { archetypeId: 'comm_isekai_tavern_guild', worldScope: 'isekai', nameTh: 'เครือข่ายนักผจญภัยและผู้สำรวจเส้นทาง', communityKind: 'GUILD_LINKED', sharedInterests: ['การสำรวจ', 'ความปลอดภัยเส้นทาง'], availableActivitiesTh: ['อัปเดตแผนที่ชายแดน', 'แลกเปลี่ยนข่าวสารภารกิจ'], preferredLifestyle: 'FRONTIER' },
  { archetypeId: 'comm_isekai_herbalist', worldScope: 'isekai', nameTh: 'ชุมชนผู้ปลูกสมุนไพรและเภสัชกรพื้นบ้าน', communityKind: 'AGRICULTURAL', sharedInterests: ['สมุนไพร', 'การรักษาโรค'], availableActivitiesTh: ['เก็บตัวอย่างพืชยา', 'ปรุงยาสามัญประจำหมู่บ้าน'], preferredLifestyle: 'RURAL' },
  { archetypeId: 'comm_isekai_forge_quarter', worldScope: 'isekai', nameTh: 'ย่านโรงตีเหล็กและช่างอักษรรูน', communityKind: 'CRAFTSMAN', sharedInterests: ['งานหลอมโลหะ', 'อุปกรณ์เดินทาง'], availableActivitiesTh: ['แสดงผลงานช่าง', 'รับศิษย์ฝึกงาน'], preferredLifestyle: 'INDUSTRIAL' },
  { archetypeId: 'comm_isekai_caravan_guild', worldScope: 'isekai', nameTh: 'เครือข่ายกองคาราวานข้ามแคว้น', communityKind: 'TRADE_DISTRICT', sharedInterests: ['การค้าทางไกล', 'ภาษาและวัฒนธรรม'], availableActivitiesTh: ['วางแผนเส้นทางค้าขาย', 'แลกเปลี่ยนสินค้าหายาก'], preferredLifestyle: 'TRADE_CENTER' },
  { archetypeId: 'comm_isekai_temple_volunteers', worldScope: 'isekai', nameTh: 'เครือข่ายอาสาสมัครวิหารและโรงทาน', communityKind: 'VILLAGE', sharedInterests: ['การช่วยเหลือผู้ยากไร้', 'พิธีกรรมประเพณี'], availableActivitiesTh: ['จัดเตรียมพิธีรับพร', 'ดูแลสถานพักฟื้น'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_isekai_bard_arts', worldScope: 'isekai', nameTh: 'คณะศิลปินและกวีขับขาน', communityKind: 'ARTS', sharedInterests: ['ดนตรี', 'ประวัติศาสตร์และละคร'], availableActivitiesTh: ['แสดงละครประวัติศาสตร์', 'สอนดนตรีแก่เยาวชน'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_isekai_frontier_wardens', worldScope: 'isekai', nameTh: 'ชุมชนผู้ตั้งถิ่นฐานชายแดน', communityKind: 'VILLAGE', sharedInterests: ['การพึ่งพาตนเอง', 'การเฝ้าระวังพื้นที่'], availableActivitiesTh: ['ซ่อมแนวรั้วชุมชน', 'ร่วมกันสร้างคลังเสบียง'], preferredLifestyle: 'FRONTIER' },
  // Hunter (8)
  { archetypeId: 'comm_hunter_student_union', worldScope: 'hunter', nameTh: 'เครือข่ายนักเรียนและชมรมวิชาการ', communityKind: 'ACADEMIC', sharedInterests: ['การสอบเข้า', 'วิทยาศาสตร์และเทคโนโลยี'], availableActivitiesTh: ['ค่ายแนะแนวการศึกษา', 'โครงงานวิทยาศาสตร์'], preferredLifestyle: 'ACADEMIC' },
  { archetypeId: 'comm_hunter_tech_makers', worldScope: 'hunter', nameTh: 'ชุมชนนักพัฒนาเทคโนโลยีและวิศวกร', communityKind: 'PROFESSIONAL', sharedInterests: ['หุ่นยนต์', 'วิศวกรรมและซอฟต์แวร์'], availableActivitiesTh: ['แฮกกาธอนพัฒนาเมือง', 'เวิร์กชอปซ่อมอุปกรณ์'], preferredLifestyle: 'INDUSTRIAL' },
  { archetypeId: 'comm_hunter_arts_design', worldScope: 'hunter', nameTh: 'ชุมชนศิลปะ ดนตรี และสื่อสร้างสรรค์', communityKind: 'ARTS', sharedInterests: ['การออกแบบ', 'ดนตรีร่วมสมัย'], availableActivitiesTh: ['นิทรรศการศิลปะชุมชน', 'เวิร์กชอปถ่ายภาพ'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_hunter_sports_hobby', worldScope: 'hunter', nameTh: 'ชมรมกีฬาและสุขภาพประจำเขต', communityKind: 'HOBBY', sharedInterests: ['การออกกำลังกาย', 'การปฐมพยาบาล'], availableActivitiesTh: ['วิ่งการกุศลชุมชน', 'อบรมดูแลสุขภาพ'], preferredLifestyle: 'URBAN' },
  { archetypeId: 'comm_hunter_port_workers', worldScope: 'hunter', nameTh: 'เครือข่ายแรงงานและผู้เชี่ยวชาญท่าเรือ', communityKind: 'PROFESSIONAL', sharedInterests: ['โลจิสติกส์', 'สวัสดิการแรงงาน'], availableActivitiesTh: ['เสวนาความปลอดภัยงานท่าเรือ', 'อบรมเครื่องจักร'], preferredLifestyle: 'INDUSTRIAL' },
  { archetypeId: 'comm_hunter_civilian_watch', worldScope: 'hunter', nameTh: 'เครือข่ายอาสาสมัครความปลอดภัยพลเรือน', communityKind: 'URBAN_NEIGHBORHOOD', sharedInterests: ['แผนอพยพ', 'การดูแลชุมชนหลังยุคเกต'], availableActivitiesTh: ['ซ้อมแผนรับมือเหตุฉุกเฉิน', 'ช่วยเหลือครอบครัวผู้ได้รับผลกระทบ'], preferredLifestyle: 'URBAN', requiresPostFirstGate: true },
  { archetypeId: 'comm_hunter_guild_support', worldScope: 'hunter', nameTh: 'สมาคมผู้สนับสนุนและนักวิเคราะห์ภารกิจเกต', communityKind: 'GUILD_LINKED', sharedInterests: ['ข้อมูลเกต', 'การบริหารอุปกรณ์'], availableActivitiesTh: ['แลกเปลี่ยนรายงานสภาพเกต', 'ประสานงานส่งกำลังบำรุง'], preferredLifestyle: 'TRADE_CENTER', requiresPostFirstGate: true },
  { archetypeId: 'comm_hunter_ether_research', worldScope: 'hunter', nameTh: 'เครือข่ายนักวิจัยพลังงานอีเธอร์', communityKind: 'ACADEMIC', sharedInterests: ['พลังงานสะอาดจากอีเธอร์', 'อุปกรณ์การแพทย์'], availableActivitiesTh: ['สัมมนาผลวิจัยอีเธอร์', 'ทดสอบเซนเซอร์ตรวจวัด'], preferredLifestyle: 'ACADEMIC', requiresPostFirstGate: true }
];

// =========================================================================
// 8. 24 FESTIVAL DEFINITIONS (Section 39 Target: 24 — 8 Common, 8 Isekai, 8 Hunter)
// =========================================================================
export const FESTIVAL_DEFINITIONS_24: FestivalDefinition2[] = [
  // Common (8)
  { festivalId: 'fest_common_01', worldScope: 'common', cultureId: 'cul_isekai_plains_beastkin', regionScope: 'REGIONAL', nameTh: 'เทศกาลขอบคุณฤดูเก็บเกี่ยว', monthOfYear: 10, requiredInstitutionTypes: [], requiredResources: { res_grain: 20 }, activityDescriptionsTh: ['ตลาดผลผลิตท้องถิ่น', 'การแบ่งปันอาหารชุมชน'], socialPurposeTh: 'เสริมสร้างความสามัคคีและเฉลิมฉลองผลผลิตของเกษตรกร', minAgeMonths: 36, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_02', worldScope: 'common', cultureId: 'cul_hunter_jp_exchange', regionScope: 'LOCAL', nameTh: 'งานวันเปิดบ้านสถานศึกษาและห้องสมุด', monthOfYear: 4, requiredInstitutionTypes: ['inst_common_basic_school'], requiredResources: {}, activityDescriptionsTh: ['นิทรรศการผลงานนักเรียน', 'แนะแนวทุนการศึกษา'], socialPurposeTh: 'เปิดโอกาสให้ครอบครัวและเยาวชนรู้จักเส้นทางการเรียนรู้', minAgeMonths: 60, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_03', worldScope: 'common', cultureId: 'cul_isekai_azure_harbor', regionScope: 'REGIONAL', nameTh: 'มหกรรมการค้าและแลกเปลี่ยนวัฒนธรรมประจำปี', monthOfYear: 7, requiredInstitutionTypes: ['inst_common_trade_assoc'], requiredResources: { res_goods: 15 }, activityDescriptionsTh: ['ออกร้านค้าท้องถิ่น', 'แลกเปลี่ยนอาหารและดนตรีหลายวัฒนธรรม'], socialPurposeTh: 'กระตุ้นเศรษฐกิจท้องถิ่นและเชื่อมเครือข่ายระหว่างภูมิภาค', minAgeMonths: 72, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_04', worldScope: 'common', cultureId: 'cul_isekai_ironpeak_dwarven', regionScope: 'LOCAL', nameTh: 'งานแสดงผลงานช่างฝีมือและนวัตกรรม', monthOfYear: 9, requiredInstitutionTypes: [], requiredResources: { res_iron: 10 }, activityDescriptionsTh: ['ประกวดเครื่องมือและงานสร้างสรรค์', 'รับสมัครศิษย์ฝึกงาน'], socialPurposeTh: 'ยกย่องมาตรฐานวิชาชีพและเปิดโอกาสให้ช่างรุ่นใหม่', minAgeMonths: 120, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_05', worldScope: 'common', cultureId: 'cul_isekai_highland_dragonkin', regionScope: 'REGIONAL', nameTh: 'วันรำลึกประวัติศาสตร์และบรรพชนเมือง', monthOfYear: 11, requiredInstitutionTypes: [], requiredResources: {}, activityDescriptionsTh: ['นิทรรศการพงศาวดารท้องถิ่น', 'การเชิดชูผู้ทำคุณประโยชน์'], socialPurposeTh: 'รักษาความทรงจำร่วมของชุมชนข้ามรุ่น', minAgeMonths: 72, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_06', worldScope: 'common', cultureId: 'cul_hunter_cn_commerce', regionScope: 'LOCAL', nameTh: 'เทศกาลโคมไฟและคืนวันขึ้นปีใหม่', monthOfYear: 1, requiredInstitutionTypes: [], requiredResources: {}, activityDescriptionsTh: ['รวมญาติรับประทานอาหาร', 'ประดับโคมไฟริมถนน'], socialPurposeTh: 'กระชับความสัมพันธ์ในครอบครัวและต้อนรับปีใหม่', minAgeMonths: 36, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_07', worldScope: 'common', cultureId: 'cul_hunter_neobkk_metropolitan', regionScope: 'LOCAL', nameTh: 'สัปดาห์อาสาสมัครและสุขภาพชุมชน', monthOfYear: 6, requiredInstitutionTypes: ['inst_common_community_center'], requiredResources: {}, activityDescriptionsTh: ['ตรวจสุขภาพเบื้องต้น', 'บริจาคหนังสือและอุปกรณ์การเรียน'], socialPurposeTh: 'ยกระดับความไว้วางใจและการดูแลกันในชุมชน', minAgeMonths: 72, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_common_08', worldScope: 'common', cultureId: 'cul_isekai_twilight_scholars', regionScope: 'REGIONAL', nameTh: 'เวทีนำเสนอผลงานวิชาการและวิจัยท้องถิ่น', monthOfYear: 8, requiredInstitutionTypes: ['inst_common_research'], requiredResources: {}, activityDescriptionsTh: ['เสวนาความรู้ใหม่', 'จับคู่นักวิจัยกับผู้สนับสนุน'], socialPurposeTh: 'เผยแพร่ความรู้ที่เป็นประโยชน์ต่อการพัฒนาภูมิภาค', minAgeMonths: 144, occurrenceScope: 'ANNUAL' },
  // Isekai (8)
  { festivalId: 'fest_isekai_01', worldScope: 'isekai', cultureId: 'cul_isekai_solaris_crown', regionScope: 'REGIONAL', nameTh: 'เทศกาลแสงศิลาดาราแห่งโซลาริส', monthOfYear: 3, requiredInstitutionTypes: ['inst_isekai_temple'], requiredResources: {}, activityDescriptionsTh: ['ขบวนโคมเวทมนตร์', 'พิธีอวยพรเยาวชนประจำปี'], socialPurposeTh: 'เฉลิมฉลองการเริ่มต้นฤดูใบไม้ผลิและสืบสานธรรมเนียมราชธานี', minAgeMonths: 36, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_02', worldScope: 'isekai', cultureId: 'cul_isekai_azure_harbor', regionScope: 'REGIONAL', nameTh: 'งานเทศกาลเรือใบและการค้าเมืองท่า', monthOfYear: 5, requiredInstitutionTypes: ['inst_isekai_merchant_league'], requiredResources: { res_timber: 10 }, activityDescriptionsTh: ['ตลาดสินค้าหายากต่างแคว้น', 'เจรจาเส้นทางเดินเรือ'], socialPurposeTh: 'ส่งเสริมการค้าเสรีและการแลกเปลี่ยนวัฒนธรรมข้ามทะเล', minAgeMonths: 72, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_03', worldScope: 'isekai', cultureId: 'cul_isekai_sylvan_elven', regionScope: 'REGIONAL', nameTh: 'เทศกาลผลิบานแห่งนครพฤกษาซิลแวน', monthOfYear: 4, requiredInstitutionTypes: ['inst_isekai_herb_guild'], requiredResources: {}, activityDescriptionsTh: ['แลกเปลี่ยนพันธุ์สมุนไพร', 'ดนตรีพิณกลางป่า'], socialPurposeTh: 'เฉลิมฉลองสมดุลธรรมชาติและถ่ายทอดภูมิปัญญาสมุนไพร', minAgeMonths: 48, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_04', worldScope: 'isekai', cultureId: 'cul_isekai_ironpeak_dwarven', regionScope: 'REGIONAL', nameTh: 'เทศกาลเตาหลอมและศาสตร์รูนประจำปี', monthOfYear: 9, requiredInstitutionTypes: ['inst_isekai_craft_guild'], requiredResources: { res_iron: 15 }, activityDescriptionsTh: ['ประชันฝีมือตีเหล็ก', 'นิทรรศการกลไกประยุกต์'], socialPurposeTh: 'ยกย่องช่างฝีมือและส่งเสริมการประดิษฐ์เครื่องมือเกษตรและป้องกัน', minAgeMonths: 96, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_05', worldScope: 'isekai', cultureId: 'cul_isekai_valerian_bastion', regionScope: 'LOCAL', nameTh: 'วันรำลึกผู้พิทักษ์ป้อมวาเลเรีย', monthOfYear: 11, requiredInstitutionTypes: ['inst_isekai_adventurer_guild'], requiredResources: {}, activityDescriptionsTh: ['ประลองกระชับมิตร', 'มอบทุนช่วยเหลือครอบครัวผู้บุกเบิก'], socialPurposeTh: 'รำลึกความเสียสละและสร้างความเข้มแข็งให้ชุมชนชายแดน', minAgeMonths: 84, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_06', worldScope: 'isekai', cultureId: 'cul_isekai_plains_beastkin', regionScope: 'REGIONAL', nameTh: 'มหกรรมคาราวานทุ่งกว้าง', monthOfYear: 10, requiredInstitutionTypes: [], requiredResources: { res_grain: 15 }, activityDescriptionsTh: ['แข่งความคล่องตัวและขี่สัตว์พาหนะ', 'ตลาดแลกเปลี่ยนเสบียง'], socialPurposeTh: 'รวมเครือข่ายหมู่บ้านทุ่งกว้างก่อนเข้าฤดูหนาว', minAgeMonths: 48, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_07', worldScope: 'isekai', cultureId: 'cul_isekai_twilight_scholars', regionScope: 'REGIONAL', nameTh: 'เทศกาลศาสตร์เวทและหอคอยความรู้', monthOfYear: 8, requiredInstitutionTypes: ['inst_isekai_magic_academy'], requiredResources: { res_mana_crystal: 5 }, activityDescriptionsTh: ['สาธิตเวทมนตร์เพื่อสาธารณประโยชน์', 'สอบชิงทุนสำนักเวท'], socialPurposeTh: 'เปิดโลกความรู้เวทมนตร์ให้เข้าถึงผู้มีใจรักการเรียนรู้ทุกชนชั้น', minAgeMonths: 108, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_isekai_08', worldScope: 'isekai', cultureId: 'cul_isekai_highland_dragonkin', regionScope: 'REGIONAL', nameTh: 'คืนจันทราดราโกเนียและสภาเรื่องเล่า', monthOfYear: 12, requiredInstitutionTypes: [], requiredResources: {}, activityDescriptionsTh: ['อ่านพงศาวดารอาณาจักร', 'แลกเปลี่ยนข้อตกลงสันติภาพระหว่างดินแดน'], socialPurposeTh: 'ทบทวนบทเรียนประวัติศาสตร์และเสริมสร้างมิตรภาพ', minAgeMonths: 96, occurrenceScope: 'BIENNIAL' },
  // Hunter (8)
  { festivalId: 'fest_hunter_01', worldScope: 'hunter', cultureId: 'cul_hunter_neobkk_metropolitan', regionScope: 'REGIONAL', nameTh: 'เทศกาลสงกรานต์และวันครอบครัว', monthOfYear: 4, requiredInstitutionTypes: [], requiredResources: {}, activityDescriptionsTh: ['รดน้ำขอพรผู้ใหญ่', 'กิจกรรมชุมชนกลางเมือง'], socialPurposeTh: 'สืบสานสายใยครอบครัวและวัฒนธรรมท้องถิ่น', minAgeMonths: 36, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_02', worldScope: 'hunter', cultureId: 'cul_hunter_kr_civic', regionScope: 'LOCAL', nameTh: 'งานวิชาการและเปิดบ้านโรงเรียนประจำปี', monthOfYear: 2, requiredInstitutionTypes: ['inst_common_basic_school'], requiredResources: {}, activityDescriptionsTh: ['แสดงโครงงานนักเรียน', 'แนะแนวอาชีพยุคใหม่'], socialPurposeTh: 'เปิดพื้นที่ให้เยาวชนค้นพบความถนัดและเป้าหมายของตน', minAgeMonths: 72, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_03', worldScope: 'hunter', cultureId: 'cul_hunter_eastbay_industrial', regionScope: 'REGIONAL', nameTh: 'มหกรรมเทคโนโลยีและวิศวกรรมท่าเรือ', monthOfYear: 7, requiredInstitutionTypes: ['inst_common_vocational'], requiredResources: { res_microchip: 10 }, activityDescriptionsTh: ['สาธิตหุ่นยนต์และเครื่องจักร', 'นัดพบผู้ประกอบการและนักศึกษา'], socialPurposeTh: 'เชื่อมโยงการศึกษาเข้ากับตลาดแรงงานและนวัตกรรม', minAgeMonths: 120, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_04', worldScope: 'hunter', cultureId: 'cul_hunter_northhigh_academic', regionScope: 'REGIONAL', nameTh: 'สัปดาห์วิทยาศาสตร์และนวัตกรรมภาคเหนือ', monthOfYear: 8, requiredInstitutionTypes: ['inst_common_university'], requiredResources: {}, activityDescriptionsTh: ['เปิดห้องทดลองสาธารณะ', 'ประกวดงานวิจัยเยาวชน'], socialPurposeTh: 'สร้างแรงบันดาลใจด้านวิทยาศาสตร์และการคิดเชิงวิเคราะห์', minAgeMonths: 96, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_05', worldScope: 'hunter', cultureId: 'cul_hunter_west_agrarian', regionScope: 'LOCAL', nameTh: 'งานบุญเดือนสิบและตลาดเกษตรอินทรีย์', monthOfYear: 10, requiredInstitutionTypes: [], requiredResources: { res_grain: 15 }, activityDescriptionsTh: ['ตลาดเกษตรกรพบผู้บริโภค', 'การแสดงพื้นบ้าน'], socialPurposeTh: 'ส่งเสริมเศรษฐกิจฐานรากและอนุรักษ์ภูมิปัญญาชุมชน', minAgeMonths: 36, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_06', worldScope: 'hunter', cultureId: 'cul_hunter_intl_academy', regionScope: 'REGIONAL', nameTh: 'การประชุมวิชาการนานาชาติเพื่ออนาคตเมือง', monthOfYear: 11, requiredInstitutionTypes: ['inst_common_research'], requiredResources: {}, activityDescriptionsTh: ['เสวนาพลังงานสะอาด', 'แลกเปลี่ยนทุนวิจัยข้ามชาติ'], socialPurposeTh: 'ยกระดับความร่วมมือทางวิทยาศาสตร์และนโยบายสาธารณะ', minAgeMonths: 180, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_07', worldScope: 'hunter', cultureId: 'cul_hunter_neobkk_metropolitan', regionScope: 'WORLD', nameTh: 'วันรำลึกการเปลี่ยนผ่านยุคเกตและความร่วมมือพลเรือน', monthOfYear: 12, requiredInstitutionTypes: ['inst_hunter_gate_safety_board'], requiredResources: {}, activityDescriptionsTh: ['นิทรรศการประวัติศาสตร์ยุคเกต', 'มอบรางวัลอาสาสมัครและนักวิจัย'], socialPurposeTh: 'รำลึกการปรับตัวของสังคมมนุษย์และความร่วมมือระหว่างพลเรือนกับผู้ตื่นพลัง', minAgeMonths: 72, requiresPostFirstGate: true, occurrenceScope: 'ANNUAL' },
  { festivalId: 'fest_hunter_08', worldScope: 'hunter', cultureId: 'cul_hunter_intl_academy', regionScope: 'REGIONAL', nameTh: 'มหกรรมนวัตกรรมอีเธอร์และอุปกรณ์ความปลอดภัย', monthOfYear: 9, requiredInstitutionTypes: ['inst_hunter_ether_lab'], requiredResources: { res_gate_core: 5 }, activityDescriptionsTh: ['แสดงอุปกรณ์การแพทย์จากอีเธอร์', 'สาธิตระบบเตือนภัยรอยแยก'], socialPurposeTh: 'นำความรู้ยุคเกตมาพัฒนาคุณภาพชีวิตของคนทุกกลุ่ม', minAgeMonths: 144, requiresPostFirstGate: true, occurrenceScope: 'ANNUAL' }
];

// =========================================================================
// 9. 30 COMMUNITY PROJECT TEMPLATES (Section 39 Target: 30 — 10 Common, 10 Isekai, 10 Hunter)
// =========================================================================
type ProjectTuple = [string, WorldType | 'common', string, string, string | undefined, CommunityProjectTemplate2['improvesService'], number, number, number, boolean?];

const PROJECT_TUPLES: ProjectTuple[] = [
  // Common (10)
  ['proj_common_01', 'common', 'โครงการก่อสร้างโรงเรียนพื้นฐานชุมชน', 'สร้างอาคารเรียนและจัดหาครูผู้สอนเพื่อขยายโอกาสการเข้าถึงการศึกษา', 'inst_common_basic_school', 'education', 900, 6, 35],
  ['proj_common_02', 'common', 'โครงการปรับปรุงและขยายห้องสมุดสาธารณะ', 'จัดซื้อตำราและขยายพื้นที่อ่านหนังสือสำหรับประชาชนทุกวัย', 'inst_common_library', 'education', 600, 4, 20],
  ['proj_common_03', 'common', 'โครงการพัฒนาชลประทานและพื้นที่เกษตร', 'ปรับปรุงแหล่งน้ำและระบบส่งน้ำเพื่อเพิ่มความมั่นคงด้านอาหาร', undefined, 'infrastructure', 850, 5, 25],
  ['proj_common_04', 'common', 'โครงการปรับปรุงตลาดกลางและลานค้าชุมชน', 'ยกระดับสุขอนามัยและพื้นที่จำหน่ายสินค้าของเกษตรกรและพ่อค้า', 'inst_common_trade_assoc', 'infrastructure', 700, 4, 25],
  ['proj_common_05', 'common', 'โครงการจัดตั้งศูนย์ฝึกอาชีพท้องถิ่น', 'เปิดหลักสูตรช่างและวิชาชีพเพื่อเพิ่มโอกาสสร้างรายได้', 'inst_common_vocational', 'education', 1100, 6, 40],
  ['proj_common_06', 'common', 'โครงการก่อสร้างสถานพยาบาลประจำชุมชน', 'ขยายเตียงผู้ป่วย เวชภัณฑ์ และบุคลากรทางการแพทย์ในพื้นที่', 'inst_common_hospital', 'healthcare', 1400, 7, 55],
  ['proj_common_07', 'common', 'โครงการพัฒนาถนนและระบบขนส่งเชื่อมภูมิภาค', 'ลดระยะเวลาและต้นทุนการเดินทางระหว่างชุมชนกับเมืองใหญ่', undefined, 'transportation', 1200, 6, 35],
  ['proj_common_08', 'common', 'โครงการก่อตั้งศูนย์วิจัยและพัฒนาองค์ความรู้', 'สร้างห้องปฏิบัติการและทุนสนับสนุนการวิจัยประยุกต์', 'inst_common_research', 'research', 1600, 8, 60],
  ['proj_common_09', 'common', 'โครงการจัดตั้งศูนย์กิจกรรมชุมชนและเยาวชน', 'สร้างพื้นที่พบปะ กีฬา และกิจกรรมอาสาสมัครสำหรับทุกวัย', 'inst_common_community_center', 'community', 650, 4, 20],
  ['proj_common_10', 'common', 'โครงการขยายมหาวิทยาลัยและหอพักนักศึกษา', 'เพิ่มจำนวนที่นั่งเรียนระดับอุดมศึกษาและที่พักราคาย่อมเยา', 'inst_common_university', 'education', 2200, 9, 80],
  // Isekai (10)
  ['proj_isekai_01', 'isekai', 'โครงการก่อตั้งสำนักเวทมนตร์ประจำภูมิภาค', 'สร้างอาคารฝึกเวทและหอสมุดตำรามานาพร้อมอาจารย์ผู้ทรงคุณวุฒิ', 'inst_isekai_magic_academy', 'education', 1800, 8, 65],
  ['proj_isekai_02', 'isekai', 'โครงการบูรณะวิหารศิลาดาราและสถานรักษา', 'ขยายพื้นที่พิธีรับพรและสถานพยาบาลช่วยเหลือชาวบ้าน', 'inst_isekai_temple', 'healthcare', 1100, 5, 35],
  ['proj_isekai_03', 'isekai', 'โครงการก่อตั้งโรงหลอมรูนและศูนย์ฝึกช่างฝีมือ', 'จัดตั้งเตาหลอมมาตรฐานและรับศิษย์ฝึกงานช่างโลหะ', 'inst_isekai_craft_guild', 'infrastructure', 1200, 6, 40],
  ['proj_isekai_04', 'isekai', 'โครงการจัดตั้งหอสมุนไพรและสวนพฤกษศาสตร์', 'เพาะปลูกพืชยาและฝึกอบรมเภสัชกรประจำท้องถิ่น', 'inst_isekai_herb_guild', 'healthcare', 950, 5, 30],
  ['proj_isekai_05', 'isekai', 'โครงการเปิดสาขาสมาคมนักผจญภัยและหอเฝ้าระวัง', 'เพิ่มความปลอดภัยเส้นทางและประสานงานช่วยเหลือชาวบ้าน', 'inst_isekai_adventurer_guild', 'safety', 1300, 6, 45],
  ['proj_isekai_06', 'isekai', 'โครงการปรับปรุงเส้นทางคาราวานและจุดพักม้า', 'ลดอันตรายและค่าขนส่งสินค้าระหว่างเมือง', 'inst_isekai_merchant_league', 'transportation', 1150, 5, 35],
  ['proj_isekai_07', 'isekai', 'โครงการวางโครงข่ายโคมมานาส่องสว่างชุมชน', 'เพิ่มความปลอดภัยยามค่ำคืนและขยายเวลาทำการของตลาด', undefined, 'infrastructure', 900, 4, 30],
  ['proj_isekai_08', 'isekai', 'โครงการจัดตั้งหอจดหมายเหตุและคลังตำราท้องถิ่น', 'รวบรวมความรู้เกษตร ช่าง และประวัติศาสตร์ให้ชาวเมืองเข้าถึงได้', 'inst_common_library', 'education', 750, 4, 20],
  ['proj_isekai_09', 'isekai', 'โครงการสร้างยุ้งฉางสำรองเสบียงประจำแคว้น', 'ลดความผันผวนราคาอาหารในช่วงฤดูหนาวและภัยแล้ง', undefined, 'infrastructure', 1000, 5, 25],
  ['proj_isekai_10', 'isekai', 'โครงการพัฒนาท่าเรือและคลังสินค้าเมืองชายฝั่ง', 'เพิ่มขีดความสามารถการค้าขายและการแลกเปลี่ยนวัฒนธรรม', undefined, 'transportation', 1500, 7, 50],
  // Hunter (10)
  ['proj_hunter_01', 'hunter', 'โครงการปรับปรุงระบบขนส่งมวลชนเชื่อมต่อเขต', 'ขยายรถไฟฟ้าและรถโดยสารเพื่อลดต้นทุนการเดินทางไปเรียนและทำงาน', undefined, 'transportation', 1500, 6, 50],
  ['proj_hunter_02', 'hunter', 'โครงการจัดตั้งห้องปฏิบัติการวิทยาศาสตร์โรงเรียน', 'ยกระดับการเรียนการสอนวิทยาศาสตร์และคณิตศาสตร์ในภูมิภาค', 'inst_common_basic_school', 'education', 1000, 5, 30],
  ['proj_hunter_03', 'hunter', 'โครงการพัฒนาคลินิกปฐมภูมิและระบบแพทย์ทางไกล', 'เพิ่มการเข้าถึงบริการสุขภาพในพื้นที่ห่างไกล', 'inst_common_hospital', 'healthcare', 1300, 6, 45],
  ['proj_hunter_04', 'hunter', 'โครงการจัดตั้งกองทุนทุนการศึกษาเพื่อโอกาสที่เท่าเทียม', 'ระดมทุนช่วยนักเรียนจากครอบครัวรายได้จำกัดให้เรียนต่อได้', 'inst_common_charity', 'education', 950, 4, 30],
  ['proj_hunter_05', 'hunter', 'โครงการศูนย์นวัตกรรมและฝึกทักษะดิจิทัลชุมชน', 'เปิดอบรมทักษะสมัยใหม่ให้คนทุกช่วงวัยปรับตัวตามตลาดงาน', 'inst_common_vocational', 'education', 1100, 5, 35],
  ['proj_hunter_06', 'hunter', 'โครงการก่อตั้งสำนักงานทะเบียนและมาตรฐานฮันเตอร์', 'วางระเบียบความปลอดภัยและรับรองคุณสมบัติผู้ตื่นพลังหลังยุคเกต', 'inst_hunter_assoc_hq', 'safety', 1700, 6, 65, true],
  ['proj_hunter_07', 'hunter', 'โครงการก่อสร้างศูนย์วิจัยพลังงานอีเธอร์และเซนเซอร์เกต', 'วิจัยการนำทรัพยากรเกตมาใช้ในด้านการแพทย์และพลังงานสะอาด', 'inst_hunter_ether_lab', 'research', 2100, 8, 75, true],
  ['proj_hunter_08', 'hunter', 'โครงการจัดตั้งศูนย์เฝ้าระวังและหลบภัยพลเรือนยุคเกต', 'สร้างระบบเตือนภัยล่วงหน้าและศูนย์พักพิงที่ปลอดภัยสำหรับทุกคน', 'inst_hunter_gate_safety_board', 'safety', 1600, 6, 55, true],
  ['proj_hunter_09', 'hunter', 'โครงการโรงงานผลิตอุปกรณ์ป้องกันและเครื่องมือสำรวจ', 'สร้างงานภาคอุตสาหกรรมและผลิตอุปกรณ์มาตรฐานความปลอดภัยสูง', 'inst_hunter_gear_foundry', 'infrastructure', 1800, 7, 60, true],
  ['proj_hunter_10', 'hunter', 'โครงการศูนย์ฝึกยุทธวิธีและการแพทย์สนาม', 'อบรมทั้งผู้ตื่นพลังและบุคลากรสนับสนุนด้านความปลอดภัยภาคสนาม', 'inst_hunter_training_center', 'safety', 1450, 6, 50, true]
];

export const COMMUNITY_PROJECT_TEMPLATES_30: CommunityProjectTemplate2[] = PROJECT_TUPLES.map((t) => ({
  templateId: t[0],
  worldScope: t[1],
  nameTh: t[2],
  descriptionTh: t[3],
  targetInstitutionTypeId: t[4],
  improvesService: t[5],
  requiredBudget: t[6],
  durationMonths: t[7],
  maintenanceMonthlyCost: t[8],
  requiresPostFirstGate: Boolean(t[9])
}));

// =========================================================================
// 10. 36 SOCIAL MOBILITY PATHWAYS (Section 39 Target: 36 — 12 Common, 12 Isekai, 12 Hunter)
// =========================================================================
type MobilityTuple = [
  string,
  WorldType | 'common',
  string,
  SocialMobilityPathwayDefinition2['channel'],
  string,
  SocialMobilityPathwayDefinition2['requirements'],
  number,
  keyof import('../types').MultidimensionalSocialStatus2,
  number
];

const MOBILITY_TUPLES: MobilityTuple[] = [
  // Common (12)
  ['mob_common_01', 'common', 'การเรียนต่อระดับพื้นฐานและมัธยม', 'EDUCATION', 'พัฒนาความรู้พื้นฐานเพื่อเปิดประตูสู่อาชีพที่กว้างขึ้น', { minAgeMonths: 72, minInt: 15 }, 12, 'educationalStatus', 14],
  ['mob_common_02', 'common', 'การสมัครทุนการศึกษาเพื่อเรียนต่อระดับสูง', 'EDUCATION', 'ใช้ผลการเรียนและความมุ่งมั่นเข้าถึงมหาวิทยาลัยโดยลดภาระครอบครัว', { minAgeMonths: 180, minInt: 45 }, 18, 'educationalStatus', 22],
  ['mob_common_03', 'common', 'การฝึกงานวิชาชีพและรับใบรับรองฝีมือ', 'PROFESSIONAL_QUALIFICATION', 'เรียนรู้ทักษะปฏิบัติจริงจนได้รับการยอมรับในตลาดแรงงาน', { minAgeMonths: 156, minInt: 25 }, 12, 'professionalStatus', 18],
  ['mob_common_04', 'common', 'การไต่เต้าในสายอาชีพด้วยผลงานจริง', 'CAREER_PROGRESSION', 'รับผิดชอบงานสำคัญและสร้างผลงานต่อเนื่องในองค์กร', { minAgeMonths: 192, minInt: 35 }, 18, 'professionalStatus', 20],
  ['mob_common_05', 'common', 'การออมและเริ่มกิจการขนาดเล็กในชุมชน', 'BUSINESS_DEVELOPMENT', 'สร้างรายได้อิสระจากการตอบสนองความต้องการตลาดท้องถิ่น', { minAgeMonths: 204, minMoney: 400 }, 18, 'economicStatus', 22],
  ['mob_common_06', 'common', 'การขยายเครือข่ายคู่ค้าข้ามภูมิภาค', 'BUSINESS_DEVELOPMENT', 'เชื่อมโยงสินค้าและบริการระหว่างเมืองเพื่อเพิ่มศักยภาพธุรกิจ', { minAgeMonths: 228, minMoney: 1000, minCharisma: 35 }, 24, 'economicStatus', 24],
  ['mob_common_07', 'common', 'การร่วมโครงการวิจัยและตีพิมพ์ความรู้', 'RESEARCH_ACHIEVEMENT', 'สร้างองค์ความรู้ใหม่ที่เป็นประโยชน์ต่อวงวิชาการและสังคม', { minAgeMonths: 204, minInt: 55 }, 24, 'socialPrestige', 20],
  ['mob_common_08', 'common', 'การเป็นอาสาสมัครและผู้นำโครงการชุมชน', 'COMMUNITY_CONTRIBUTION', 'อุทิศเวลาและกำลังพัฒนาสาธารณประโยชน์จนได้รับความไว้วางใจ', { minAgeMonths: 180, minCharisma: 30 }, 15, 'socialPrestige', 18],
  ['mob_common_09', 'common', 'การสร้างเครือข่ายวิชาชีพและศิษย์เก่า', 'COMMUNITY_CONTRIBUTION', 'เชื่อมความสัมพันธ์กับผู้เชี่ยวชาญและเพื่อนร่วมอาชีพอย่างจริงใจ', { minAgeMonths: 180, minCharisma: 35 }, 12, 'networkAccess', 22],
  ['mob_common_10', 'common', 'การรับตำแหน่งบริหารในองค์กรตามผลงาน', 'ORGANIZATION_LEADERSHIP', 'ผ่านการคัดเลือกและพิสูจน์ความสามารถด้านการบริหารบุคลากร', { minAgeMonths: 240, minInt: 45, minCharisma: 45 }, 24, 'politicalAuthority', 16],
  ['mob_common_11', 'common', 'การเข้ารับราชการและงานบริการสาธารณะ', 'PUBLIC_SERVICE', 'ผ่านการสอบคัดเลือกเพื่อทำงานด้านบริหารและบริการประชาชน', { minAgeMonths: 216, minInt: 50 }, 24, 'politicalAuthority', 20],
  ['mob_common_12', 'common', 'การรับช่วงและต่อยอดมรดกกิจการอย่างมีวินัย', 'INHERITANCE', 'บริหารทรัพย์สินหรือกิจการครอบครัวให้เติบโตอย่างยั่งยืน', { minAgeMonths: 216, minInt: 30 }, 18, 'economicStatus', 16],
  // Isekai (12)
  ['mob_isekai_01', 'isekai', 'การเข้าเรียนสำนักเวทมนตร์ด้วยความสามารถ', 'EDUCATION', 'ฝึกทฤษฎีเวทและการควบคุมมานาในสถาบันที่ได้รับการรับรอง', { minAgeMonths: 144, minInt: 40, requiresInstitutionTypeId: 'inst_isekai_magic_academy' }, 24, 'educationalStatus', 24],
  ['mob_isekai_02', 'isekai', 'การเป็นศิษย์ช่างหลอมและรับตราประจำตัว', 'PROFESSIONAL_QUALIFICATION', 'พิสูจน์ฝีมือต่อสมาคมช่างจนสามารถเปิดโรงช่างของตนได้', { minAgeMonths: 156, minInt: 25 }, 18, 'professionalStatus', 20],
  ['mob_isekai_03', 'isekai', 'การปรุงยาและรับรองเป็นเภสัชกรประจำเมือง', 'PROFESSIONAL_QUALIFICATION', 'เชี่ยวชาญสมุนไพรและการปรุงยารักษาโรคให้ชุมชน', { minAgeMonths: 168, minInt: 40 }, 18, 'professionalStatus', 18],
  ['mob_isekai_04', 'isekai', 'การไต่ระดับนักผจญภัยด้วยภารกิจสำเร็จจริง', 'POWER_DEVELOPMENT', 'สร้างชื่อเสียงจากการคุ้มกันและสำรวจพื้นที่อย่างมีวินัย', { minAgeMonths: 168 }, 18, 'socialPrestige', 20],
  ['mob_isekai_05', 'isekai', 'การก่อตั้งกองคาราวานค้าขายระหว่างแคว้น', 'BUSINESS_DEVELOPMENT', 'บริหารเส้นทางการค้าและสร้างความมั่งคั่งจากการแลกเปลี่ยนสินค้า', { minAgeMonths: 204, minMoney: 800 }, 24, 'economicStatus', 25],
  ['mob_isekai_06', 'isekai', 'การได้รับการแต่งตั้งเป็นขุนนางปฏิบัติหน้าที่จากผลงาน', 'LEGAL_APPOINTMENT', 'ได้รับพระบรมราชโองการแต่งตั้งตามกฎหมายจากคุณูปการสำคัญ', { minAgeMonths: 264, minInt: 55, minCharisma: 55 }, 36, 'politicalAuthority', 26],
  ['mob_isekai_07', 'isekai', 'การเป็นผู้สอนและคณบดีสำนักวิชาการ', 'EDUCATION', 'ถ่ายทอดศาสตร์เวทหรือประวัติศาสตร์จนได้รับการยกย่อง', { minAgeMonths: 252, minInt: 65 }, 24, 'socialPrestige', 22],
  ['mob_isekai_08', 'isekai', 'การเป็นตัวแทนสมาพันธ์พ่อค้าในสภาเมือง', 'ORGANIZATION_LEADERSHIP', 'ได้รับเลือกจากเครือข่ายผู้ประกอบการให้เป็นปากเสียงด้านเศรษฐกิจ', { minAgeMonths: 240, minCharisma: 50, minMoney: 1000 }, 24, 'networkAccess', 24],
  ['mob_isekai_09', 'isekai', 'การบุกเบิกและพัฒนาหมู่บ้านชายแดนให้มั่นคง', 'COMMUNITY_CONTRIBUTION', 'ร่วมวางระบบเสบียงและป้องกันจนชุมชนเติบโตเป็นเมืองการค้า', { minAgeMonths: 204 }, 24, 'socialPrestige', 20],
  ['mob_isekai_10', 'isekai', 'การวิจัยวงเวทเพื่อการเกษตรและสาธารณูปโภค', 'RESEARCH_ACHIEVEMENT', 'ประยุกต์เวทมนตร์ช่วยเพิ่มผลผลิตและลดความลำบากของชาวบ้าน', { minAgeMonths: 216, minInt: 60 }, 24, 'educationalStatus', 20],
  ['mob_isekai_11', 'isekai', 'การเป็นทูตวัฒนธรรมเชื่อมความสัมพันธ์ต่างเผ่าพันธุ์', 'PUBLIC_SERVICE', 'เรียนรู้ภาษาและธรรมเนียมต่างแดนเพื่อลดความขัดแย้ง', { minAgeMonths: 216, minCharisma: 50 }, 18, 'networkAccess', 24],
  ['mob_isekai_12', 'isekai', 'การฝึกฝนพรและศาสตร์เฉพาะทางอย่างเป็นระบบ', 'POWER_DEVELOPMENT', 'ต่อยอดความสามารถเฉพาะตัวหลังอายุ 12 ปีด้วยวินัยและการฝึกจริง', { minAgeMonths: 156, requiresPower: true }, 24, 'professionalStatus', 20],
  // Hunter (12)
  ['mob_hunter_01', 'hunter', 'การสำเร็จการศึกษามหาวิทยาลัยสายวิทยาศาสตร์และวิศวกรรม', 'EDUCATION', 'สร้างรากฐานวิชาชีพที่มั่นคงทั้งก่อนและหลังยุคเกต', { minAgeMonths: 216, minInt: 50 }, 24, 'educationalStatus', 24],
  ['mob_hunter_02', 'hunter', 'การได้รับใบประกอบวิชาชีพแพทย์หรือวิศวกร', 'PROFESSIONAL_QUALIFICATION', 'สอบผ่านมาตรฐานวิชาชีพที่สังคมต้องการสูงโดยไม่จำเป็นต้องมีพลังพิเศษ', { minAgeMonths: 240, minInt: 60 }, 24, 'professionalStatus', 26],
  ['mob_hunter_03', 'hunter', 'การก่อตั้งบริษัทเทคโนโลยีหรือบริการพลเรือน', 'BUSINESS_DEVELOPMENT', 'สร้างคุณค่าทางเศรษฐกิจและจ้างงานในตลาดสมัยใหม่', { minAgeMonths: 228, minMoney: 1000 }, 24, 'economicStatus', 26],
  ['mob_hunter_04', 'hunter', 'การสอบรับรองใบอนุญาตฮันเตอร์อย่างถูกต้อง', 'POWER_DEVELOPMENT', 'ผ่านการทดสอบความปลอดภัยและระเบียบหลังยุค First Gate', { minAgeMonths: 168, requiresPostFirstGate: true, requiresPower: true }, 12, 'professionalStatus', 18],
  ['mob_hunter_05', 'hunter', 'การเป็นผู้เชี่ยวชาญวิเคราะห์ข้อมูลเกตไร้พลัง', 'RESEARCH_ACHIEVEMENT', 'ใช้ความรู้ด้านฟิสิกส์และข้อมูลวางแผนความปลอดภัยโดยไม่ต้องลงแนวหน้า', { minAgeMonths: 204, minInt: 55, requiresPostFirstGate: true }, 18, 'professionalStatus', 24],
  ['mob_hunter_06', 'hunter', 'การผลิตและพัฒนาอุปกรณ์อุตสาหกรรมเกต', 'BUSINESS_DEVELOPMENT', 'ต่อยอดความรู้วิศวกรรมสู่การผลิตอุปกรณ์ป้องกันที่ได้มาตรฐาน', { minAgeMonths: 216, minMoney: 800, requiresPostFirstGate: true }, 24, 'economicStatus', 24],
  ['mob_hunter_07', 'hunter', 'การบริหารองค์กรหรือสมาคมวิชาชีพ', 'ORGANIZATION_LEADERSHIP', 'ได้รับความไว้วางใจให้บริหารงบประมาณและบุคลากรขององค์กร', { minAgeMonths: 252, minCharisma: 50 }, 24, 'politicalAuthority', 20],
  ['mob_hunter_08', 'hunter', 'การเป็นผู้เชี่ยวชาญนโยบายสาธารณะและความปลอดภัยเมือง', 'PUBLIC_SERVICE', 'ทำงานร่วมกับหน่วยงานรัฐวางแผนสวัสดิการและรับมือภัยพิบัติ', { minAgeMonths: 240, minInt: 55 }, 24, 'politicalAuthority', 22],
  ['mob_hunter_09', 'hunter', 'การวิจัยพลังงานอีเธอร์เพื่อการแพทย์พลเรือน', 'RESEARCH_ACHIEVEMENT', 'พัฒนาเทคโนโลยีที่ยกระดับคุณภาพชีวิตคนทั้งสังคม', { minAgeMonths: 228, minInt: 65, requiresPostFirstGate: true }, 24, 'socialPrestige', 26],
  ['mob_hunter_10', 'hunter', 'การสร้างเครือข่ายสหกรณ์และวิสาหกิจเพื่อสังคม', 'COMMUNITY_CONTRIBUTION', 'เชื่อมโยงชุมชนชนบทกับตลาดเมืองใหญ่ด้วยความเป็นธรรม', { minAgeMonths: 204, minCharisma: 40 }, 18, 'networkAccess', 22],
  ['mob_hunter_11', 'hunter', 'การเป็นอาจารย์และผู้ให้ทุนการศึกษาคนรุ่นใหม่', 'EDUCATION', 'แบ่งปันประสบการณ์และทรัพยากรเพื่อลดช่องว่างทางการศึกษา', { minAgeMonths: 264, minInt: 50 }, 18, 'socialPrestige', 22],
  ['mob_hunter_12', 'hunter', 'การเป็นผู้ประสานงานความร่วมมือระหว่างประเทศ', 'PUBLIC_SERVICE', 'เชื่อมโยงข้อมูลและมาตรฐานระหว่างองค์กรข้ามชาติอย่างโปร่งใส', { minAgeMonths: 252, minCharisma: 55, minInt: 50 }, 24, 'networkAccess', 26]
];

export const SOCIAL_MOBILITY_PATHWAYS_36: SocialMobilityPathwayDefinition2[] = MOBILITY_TUPLES.map((t) => ({
  pathwayId: t[0],
  worldScope: t[1],
  nameTh: t[2],
  channel: t[3],
  descriptionTh: t[4],
  requirements: t[5],
  expectedDurationMonths: t[6],
  targetDimension: t[7],
  targetDelta: t[8]
}));

// =========================================================================
// 11. 12 REGIONAL SOCIETY PROFILES (Section 39 Target: 12 — 6 Isekai + 6 Hunter)
// =========================================================================
export const REGIONAL_SOCIETY_PROFILES_12: RegionalSocietyProfileTemplate2[] = [
  // Isekai (6)
  {
    profileTemplateId: 'regsoc_isekai_01_solaris',
    worldScope: 'isekai',
    regionKeyPattern: 'solaris|capital|เอลดอรา|โซลาริส|หลวง',
    nameTh: 'สังคมนครหลวงโซลาริส',
    defaultLifestyle: 'URBAN',
    dominantCultureIds: ['cul_isekai_solaris_crown'],
    minorityCultureIds: ['cul_isekai_azure_harbor', 'cul_isekai_sylvan_elven'],
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_arcane_latin'],
    startingInstitutionTypeIds: ['inst_common_basic_school', 'inst_isekai_magic_academy', 'inst_isekai_temple', 'inst_common_library', 'inst_common_trade_assoc'],
    startingCommunityArchetypeIds: ['comm_common_urban_ward', 'comm_isekai_temple_volunteers', 'comm_isekai_arcane_study'],
    startingSocialNormIds: ['norm_respect_mentor', 'norm_civic_order', 'norm_isekai_oath_chivalry'],
    initialUrbanization: 78,
    initialHousingSupply: 1800,
    initialCostOfLivingFactor: 1.18
  },
  {
    profileTemplateId: 'regsoc_isekai_02_valeria',
    worldScope: 'isekai',
    regionKeyPattern: 'valeria|วาเลเรีย|ป้อม|ชายแดน|frontier',
    nameTh: 'สังคมป้อมปราการวาเลเรีย',
    defaultLifestyle: 'FRONTIER',
    dominantCultureIds: ['cul_isekai_valerian_bastion'],
    minorityCultureIds: ['cul_isekai_ironpeak_dwarven', 'cul_isekai_plains_beastkin'],
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_dwarven'],
    startingInstitutionTypeIds: ['inst_isekai_adventurer_guild', 'inst_isekai_craft_guild', 'inst_common_community_center'],
    startingCommunityArchetypeIds: ['comm_isekai_tavern_guild', 'comm_isekai_frontier_wardens'],
    startingSocialNormIds: ['norm_keep_promise', 'norm_community_mutual_aid', 'norm_isekai_oath_chivalry'],
    initialUrbanization: 42,
    initialHousingSupply: 900,
    initialCostOfLivingFactor: 0.94
  },
  {
    profileTemplateId: 'regsoc_isekai_03_sylvan',
    worldScope: 'isekai',
    regionKeyPattern: 'sylvan|ซิลแวน|ซิลวานัส|พฤกษา|พงไพร',
    nameTh: 'สังคมนครพฤกษาซิลแวน',
    defaultLifestyle: 'ACADEMIC',
    dominantCultureIds: ['cul_isekai_sylvan_elven'],
    minorityCultureIds: ['cul_isekai_twilight_scholars'],
    languageProfileIds: ['lang_isekai_elven', 'lang_isekai_common', 'lang_isekai_arcane_latin'],
    startingInstitutionTypeIds: ['inst_isekai_herb_guild', 'inst_isekai_magic_academy', 'inst_common_library'],
    startingCommunityArchetypeIds: ['comm_isekai_herbalist', 'comm_common_academic_circle'],
    startingSocialNormIds: ['norm_education_priority', 'norm_respect_mentor'],
    initialUrbanization: 54,
    initialHousingSupply: 1100,
    initialCostOfLivingFactor: 1.02
  },
  {
    profileTemplateId: 'regsoc_isekai_04_ironpeak',
    worldScope: 'isekai',
    regionKeyPattern: 'dwarf|iron|ขุนเขา|คนแคระ|เหล็ก',
    nameTh: 'สังคมขุนเขาช่างหลอม',
    defaultLifestyle: 'INDUSTRIAL',
    dominantCultureIds: ['cul_isekai_ironpeak_dwarven'],
    minorityCultureIds: ['cul_isekai_valerian_bastion'],
    languageProfileIds: ['lang_isekai_dwarven', 'lang_isekai_common'],
    startingInstitutionTypeIds: ['inst_isekai_craft_guild', 'inst_common_vocational', 'inst_common_trade_assoc'],
    startingCommunityArchetypeIds: ['comm_isekai_forge_quarter', 'comm_common_craft_circle'],
    startingSocialNormIds: ['norm_isekai_craft_pride', 'norm_merit_output'],
    initialUrbanization: 60,
    initialHousingSupply: 1050,
    initialCostOfLivingFactor: 1.0
  },
  {
    profileTemplateId: 'regsoc_isekai_05_azure',
    worldScope: 'isekai',
    regionKeyPattern: 'azure|harbor|port|ท่าเรือ|ชายฝั่ง|การค้า',
    nameTh: 'สังคมเมืองท่าการค้าอาซูร์',
    defaultLifestyle: 'TRADE_CENTER',
    dominantCultureIds: ['cul_isekai_azure_harbor'],
    minorityCultureIds: ['cul_isekai_solaris_crown', 'cul_isekai_plains_beastkin'],
    languageProfileIds: ['lang_isekai_common', 'lang_isekai_elven'],
    startingInstitutionTypeIds: ['inst_isekai_merchant_league', 'inst_common_trade_assoc', 'inst_common_basic_school'],
    startingCommunityArchetypeIds: ['comm_common_trade_quarter', 'comm_common_migrant_net', 'comm_isekai_caravan_guild'],
    startingSocialNormIds: ['norm_merit_output', 'norm_keep_promise', 'norm_trade_succession'],
    initialUrbanization: 70,
    initialHousingSupply: 1400,
    initialCostOfLivingFactor: 1.12
  },
  {
    profileTemplateId: 'regsoc_isekai_06_plains',
    worldScope: 'isekai',
    regionKeyPattern: 'plain|village|หมู่บ้าน|ทุ่ง|เกษตร|ชนบท',
    nameTh: 'สังคมชนบทและทุ่งกว้าง',
    defaultLifestyle: 'RURAL',
    dominantCultureIds: ['cul_isekai_plains_beastkin'],
    minorityCultureIds: ['cul_isekai_solaris_crown'],
    languageProfileIds: ['lang_isekai_common'],
    startingInstitutionTypeIds: ['inst_common_community_center'],
    startingCommunityArchetypeIds: ['comm_common_village', 'comm_common_agri_coop'],
    startingSocialNormIds: ['norm_family_duty', 'norm_community_mutual_aid'],
    initialUrbanization: 22,
    initialHousingSupply: 700,
    initialCostOfLivingFactor: 0.82
  },
  // Hunter (6 — strictly zero post-First-Gate institutions in startingInstitutionTypeIds!)
  {
    profileTemplateId: 'regsoc_hunter_01_neobkk',
    worldScope: 'hunter',
    regionKeyPattern: 'neobkk|นีโอ|แบงค็อก|กรุงเทพ|capital|มหานคร',
    nameTh: 'สังคมมหานครนีโอ-แบงค็อก',
    defaultLifestyle: 'URBAN',
    dominantCultureIds: ['cul_hunter_neobkk_metropolitan'],
    minorityCultureIds: ['cul_hunter_kr_civic', 'cul_hunter_cn_commerce', 'cul_hunter_intl_academy'],
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_global_en'],
    startingInstitutionTypeIds: ['inst_common_basic_school', 'inst_common_university', 'inst_common_hospital', 'inst_common_library', 'inst_common_charity'],
    startingCommunityArchetypeIds: ['comm_common_urban_ward', 'comm_hunter_student_union', 'comm_hunter_arts_design'],
    startingSocialNormIds: ['norm_education_priority', 'norm_hunter_professional_ethics', 'norm_family_duty'],
    initialUrbanization: 88,
    initialHousingSupply: 2400,
    initialCostOfLivingFactor: 1.24
  },
  {
    profileTemplateId: 'regsoc_hunter_02_eastbay',
    worldScope: 'hunter',
    regionKeyPattern: 'eastbay|บูรพา|ท่าเรือ|อุตสาหกรรม|port',
    nameTh: 'สังคมเขตท่าเรือและอุตสาหกรรมบูรพา',
    defaultLifestyle: 'INDUSTRIAL',
    dominantCultureIds: ['cul_hunter_eastbay_industrial'],
    minorityCultureIds: ['cul_hunter_jp_exchange', 'cul_hunter_cn_commerce'],
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_east_asian', 'lang_hunter_global_en'],
    startingInstitutionTypeIds: ['inst_common_basic_school', 'inst_common_vocational', 'inst_common_trade_assoc', 'inst_common_hospital'],
    startingCommunityArchetypeIds: ['comm_hunter_port_workers', 'comm_hunter_tech_makers', 'comm_common_trade_quarter'],
    startingSocialNormIds: ['norm_merit_output', 'norm_hunter_professional_ethics'],
    initialUrbanization: 74,
    initialHousingSupply: 1650,
    initialCostOfLivingFactor: 1.08
  },
  {
    profileTemplateId: 'regsoc_hunter_03_northhigh',
    worldScope: 'hunter',
    regionKeyPattern: 'north|เหนือ|วิจัย|วิชาการ|highland',
    nameTh: 'สังคมนิคมวิจัยและวิชาการภาคเหนือ',
    defaultLifestyle: 'ACADEMIC',
    dominantCultureIds: ['cul_hunter_northhigh_academic'],
    minorityCultureIds: ['cul_hunter_intl_academy', 'cul_hunter_jp_exchange'],
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_global_en'],
    startingInstitutionTypeIds: ['inst_common_university', 'inst_common_research', 'inst_common_library', 'inst_common_hospital'],
    startingCommunityArchetypeIds: ['comm_common_academic_circle', 'comm_hunter_student_union', 'comm_common_elder_council'],
    startingSocialNormIds: ['norm_education_priority', 'norm_respect_mentor', 'norm_hunter_civilian_protection'],
    initialUrbanization: 62,
    initialHousingSupply: 1300,
    initialCostOfLivingFactor: 0.98
  },
  {
    profileTemplateId: 'regsoc_hunter_04_southport',
    worldScope: 'hunter',
    regionKeyPattern: 'south|ใต้|การค้า|ทะเล',
    nameTh: 'สังคมศูนย์การค้าชายฝั่งภาคใต้',
    defaultLifestyle: 'TRADE_CENTER',
    dominantCultureIds: ['cul_hunter_cn_commerce', 'cul_hunter_neobkk_metropolitan'],
    minorityCultureIds: ['cul_hunter_intl_academy'],
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_east_asian'],
    startingInstitutionTypeIds: ['inst_common_basic_school', 'inst_common_trade_assoc', 'inst_common_community_center'],
    startingCommunityArchetypeIds: ['comm_common_trade_quarter', 'comm_common_migrant_net'],
    startingSocialNormIds: ['norm_trade_succession', 'norm_keep_promise'],
    initialUrbanization: 64,
    initialHousingSupply: 1200,
    initialCostOfLivingFactor: 1.02
  },
  {
    profileTemplateId: 'regsoc_hunter_05_westagri',
    worldScope: 'hunter',
    regionKeyPattern: 'west|เกษตร|ชนบท|หมู่บ้าน|rural',
    nameTh: 'สังคมเกษตรกรรมและชุมชนชนบทตะวันตก',
    defaultLifestyle: 'RURAL',
    dominantCultureIds: ['cul_hunter_west_agrarian'],
    minorityCultureIds: ['cul_hunter_neobkk_metropolitan'],
    languageProfileIds: ['lang_hunter_thai'],
    startingInstitutionTypeIds: ['inst_common_community_center'],
    startingCommunityArchetypeIds: ['comm_common_village', 'comm_common_agri_coop'],
    startingSocialNormIds: ['norm_family_duty', 'norm_community_mutual_aid'],
    initialUrbanization: 24,
    initialHousingSupply: 800,
    initialCostOfLivingFactor: 0.80
  },
  {
    profileTemplateId: 'regsoc_hunter_06_frontier',
    worldScope: 'hunter',
    regionKeyPattern: 'frontier|ชายแดน|ห่างไกล|นิคมใหม่',
    nameTh: 'สังคมเขตพัฒนาและพื้นที่ชายแดน',
    defaultLifestyle: 'FRONTIER',
    dominantCultureIds: ['cul_hunter_west_agrarian', 'cul_hunter_eastbay_industrial'],
    minorityCultureIds: ['cul_hunter_intl_academy'],
    languageProfileIds: ['lang_hunter_thai', 'lang_hunter_global_en'],
    startingInstitutionTypeIds: ['inst_common_community_center'],
    startingCommunityArchetypeIds: ['comm_common_migrant_net', 'comm_hunter_sports_hobby'],
    startingSocialNormIds: ['norm_community_mutual_aid', 'norm_keep_promise'],
    initialUrbanization: 34,
    initialHousingSupply: 750,
    initialCostOfLivingFactor: 0.88
  }
];

// =========================================================================
// 12. SOCIETY CONTENT REGISTRY 2.0 (Supports Modular Culture Packs — TEST 43!)
// =========================================================================
export interface CustomCulturePackPayload2 {
  packId: string;
  version: string;
  cultures?: CultureDefinition2[];
  practices?: CulturalPracticeDefinition2[];
  festivals?: FestivalDefinition2[];
  communityArchetypes?: CommunityArchetypeDefinition2[];
  institutionTypes?: SocialInstitutionTypeDefinition2[];
  projectTemplates?: CommunityProjectTemplate2[];
  mobilityPathways?: SocialMobilityPathwayDefinition2[];
  regionalProfiles?: RegionalSocietyProfileTemplate2[];
}

export interface SocietyContentValidationReport2 {
  valid: boolean;
  checkedCount: number;
  errors: string[];
  counts: {
    regionalProfiles: number;
    cultures: number;
    communities: number;
    institutionTypes: number;
    practices: number;
    festivals: number;
    mobilityPathways: number;
    projectTemplates: number;
    beliefs: number;
    languages: number;
    socialNorms: number;
  };
}

export class SocietyContentRegistry2 {
  private static customPacks: Map<string, CustomCulturePackPayload2> = new Map();

  public static getAllCultures(): CultureDefinition2[] {
    const extra: CultureDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.cultures) extra.push(...p.cultures);
    return [...CULTURE_PROFILES_16, ...extra];
  }

  public static getCultureById(cultureId: string): CultureDefinition2 | undefined {
    return this.getAllCultures().find((c) => c.cultureId === cultureId);
  }

  public static getAllPractices(): CulturalPracticeDefinition2[] {
    const extra: CulturalPracticeDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.practices) extra.push(...p.practices);
    return [...CULTURAL_PRACTICES_40, ...extra];
  }

  public static getAllFestivals(): FestivalDefinition2[] {
    const extra: FestivalDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.festivals) extra.push(...p.festivals);
    return [...FESTIVAL_DEFINITIONS_24, ...extra];
  }

  public static getAllCommunityArchetypes(): CommunityArchetypeDefinition2[] {
    const extra: CommunityArchetypeDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.communityArchetypes) extra.push(...p.communityArchetypes);
    return [...COMMUNITY_ARCHETYPES_24, ...extra];
  }

  public static getAllInstitutionTypes(): SocialInstitutionTypeDefinition2[] {
    const extra: SocialInstitutionTypeDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.institutionTypes) extra.push(...p.institutionTypes);
    return [...SOCIAL_INSTITUTION_TYPES_20, ...extra];
  }

  public static getInstitutionTypeById(id: string): SocialInstitutionTypeDefinition2 | undefined {
    return this.getAllInstitutionTypes().find((i) => i.institutionTypeId === id);
  }

  public static getAllProjectTemplates(): CommunityProjectTemplate2[] {
    const extra: CommunityProjectTemplate2[] = [];
    for (const p of this.customPacks.values()) if (p.projectTemplates) extra.push(...p.projectTemplates);
    return [...COMMUNITY_PROJECT_TEMPLATES_30, ...extra];
  }

  public static getAllMobilityPathways(): SocialMobilityPathwayDefinition2[] {
    const extra: SocialMobilityPathwayDefinition2[] = [];
    for (const p of this.customPacks.values()) if (p.mobilityPathways) extra.push(...p.mobilityPathways);
    return [...SOCIAL_MOBILITY_PATHWAYS_36, ...extra];
  }

  public static getAllRegionalProfiles(): RegionalSocietyProfileTemplate2[] {
    const extra: RegionalSocietyProfileTemplate2[] = [];
    for (const p of this.customPacks.values()) if (p.regionalProfiles) extra.push(...p.regionalProfiles);
    return [...REGIONAL_SOCIETY_PROFILES_12, ...extra];
  }

  public static getAllBeliefs(): BeliefDefinition2[] {
    return BELIEF_DEFINITIONS_2;
  }

  public static getAllLanguages(): LanguageProfileDefinition2[] {
    return LANGUAGE_PROFILES_2;
  }

  public static getAllSocialNorms(): SocialNormDefinition2[] {
    return SOCIAL_NORMS_2;
  }

  /**
   * Validates the entire Society Content Registry (plus optional candidate pack).
   * Enforces valid namingProfileId links, zero CJK leaks, unique IDs, zero free belief power,
   * valid calendar months (1..12), and valid post-First-Gate tags on Hunter gate institutions.
   */
  public static validateSocietyContent(
    candidatePack?: CustomCulturePackPayload2
  ): SocietyContentValidationReport2 {
    const errors: string[] = [];
    const cultures = [...this.getAllCultures(), ...(candidatePack?.cultures || [])];
    const practices = [...this.getAllPractices(), ...(candidatePack?.practices || [])];
    const festivals = [...this.getAllFestivals(), ...(candidatePack?.festivals || [])];
    const communities = [...this.getAllCommunityArchetypes(), ...(candidatePack?.communityArchetypes || [])];
    const institutionTypes = [...this.getAllInstitutionTypes(), ...(candidatePack?.institutionTypes || [])];
    const projectTemplates = [...this.getAllProjectTemplates(), ...(candidatePack?.projectTemplates || [])];
    const mobilityPathways = [...this.getAllMobilityPathways(), ...(candidatePack?.mobilityPathways || [])];
    const regionalProfiles = [...this.getAllRegionalProfiles(), ...(candidatePack?.regionalProfiles || [])];
    const beliefs = this.getAllBeliefs();
    const languages = this.getAllLanguages();
    const socialNorms = this.getAllSocialNorms();

    const seenIds = new Set<string>();
    const checkId = (id: string, kind: string) => {
      if (!id || !id.trim()) errors.push(`EMPTY_ID:${kind}`);
      else if (seenIds.has(id)) errors.push(`DUPLICATE_ID:${kind}:${id}`);
      else seenIds.add(id);
    };

    const CJK_RE = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/;
    const checkThai = (txt: string, id: string) => {
      if (!txt || !txt.trim()) errors.push(`MISSING_THAI_TEXT:${id}`);
      if (CJK_RE.test(txt)) errors.push(`UNINTENDED_CJK:${id}`);
    };

    for (const c of cultures) {
      checkId(c.cultureId, 'culture');
      checkThai(c.nameTh, c.cultureId);
      checkThai(c.historicalOriginsTh, c.cultureId);
      if (!(c.namingProfileId in NAMING_CULTURE_PROFILES)) {
        errors.push(`INVALID_NAMING_PROFILE:${c.cultureId}:${c.namingProfileId}`);
      } else {
        const np = NAMING_CULTURE_PROFILES[c.namingProfileId];
        if (!np.worldTypes.includes(c.worldScope)) {
          errors.push(`NAMING_WORLD_SCOPE_MISMATCH:${c.cultureId}:${c.namingProfileId}`);
        }
      }
      if (!c.languageProfileIds.length) errors.push(`CULTURE_NO_LANGUAGE:${c.cultureId}`);
    }

    for (const p of practices) {
      checkId(p.practiceId, 'practice');
      checkThai(p.nameTh, p.practiceId);
      if (p.diffusionResistance < 0 || p.diffusionResistance > 100) {
        errors.push(`INVALID_DIFFUSION_RESISTANCE:${p.practiceId}`);
      }
    }

    for (const f of festivals) {
      checkId(f.festivalId, 'festival');
      checkThai(f.nameTh, f.festivalId);
      if (f.monthOfYear < 1 || f.monthOfYear > 12) {
        errors.push(`INVALID_FESTIVAL_MONTH:${f.festivalId}`);
      }
    }

    for (const cm of communities) {
      checkId(cm.archetypeId, 'community');
      checkThai(cm.nameTh, cm.archetypeId);
    }

    for (const inst of institutionTypes) {
      checkId(inst.institutionTypeId, 'institutionType');
      checkThai(inst.nameTh, inst.institutionTypeId);
      if (inst.defaultCapacity <= 0) errors.push(`INVALID_INSTITUTION_CAPACITY:${inst.institutionTypeId}`);
      if (inst.category === 'HUNTER_SERVICE' && !inst.requiresPostFirstGate) {
        errors.push(`HUNTER_INSTITUTION_MISSING_GATE_GUARD:${inst.institutionTypeId}`);
      }
    }

    for (const proj of projectTemplates) {
      checkId(proj.templateId, 'projectTemplate');
      checkThai(proj.nameTh, proj.templateId);
      if (proj.requiredBudget <= 0 || proj.durationMonths <= 0) {
        errors.push(`INVALID_PROJECT_TEMPLATE:${proj.templateId}`);
      }
    }

    for (const m of mobilityPathways) {
      checkId(m.pathwayId, 'mobilityPathway');
      checkThai(m.nameTh, m.pathwayId);
      if (m.expectedDurationMonths <= 0) errors.push(`INVALID_MOBILITY_DURATION:${m.pathwayId}`);
    }

    for (const rp of regionalProfiles) {
      checkId(rp.profileTemplateId, 'regionalProfile');
      checkThai(rp.nameTh, rp.profileTemplateId);
      for (const instId of rp.startingInstitutionTypeIds) {
        const instDef = institutionTypes.find((i) => i.institutionTypeId === instId);
        if (instDef?.requiresPostFirstGate) {
          errors.push(`PRE_GATE_STARTING_HUNTER_INSTITUTION:${rp.profileTemplateId}:${instId}`);
        }
      }
    }

    for (const b of beliefs) {
      checkId(b.beliefId, 'belief');
      checkThai(b.nameTh, b.beliefId);
      if (b.grantsFreePower !== false) {
        errors.push(`BELIEF_GRANTS_FREE_POWER:${b.beliefId}`);
      }
    }

    const checkedCount =
      cultures.length +
      practices.length +
      festivals.length +
      communities.length +
      institutionTypes.length +
      projectTemplates.length +
      mobilityPathways.length +
      regionalProfiles.length +
      beliefs.length +
      languages.length +
      socialNorms.length;

    return {
      valid: errors.length === 0,
      checkedCount,
      errors,
      counts: {
        regionalProfiles: regionalProfiles.length,
        cultures: cultures.length,
        communities: communities.length,
        institutionTypes: institutionTypes.length,
        practices: practices.length,
        festivals: festivals.length,
        mobilityPathways: mobilityPathways.length,
        projectTemplates: projectTemplates.length,
        beliefs: beliefs.length,
        languages: languages.length,
        socialNorms: socialNorms.length
      }
    };
  }

  /**
   * Registers an external Culture/Society Content Pack WITHOUT modifying the Simulation Kernel (TEST 43).
   */
  public static registerCustomCulturePack(pack: CustomCulturePackPayload2): SocietyContentValidationReport2 {
    const report = this.validateSocietyContent(pack);
    if (report.valid) {
      this.customPacks.set(pack.packId, pack);
    }
    return report;
  }

  public static unregisterCustomCulturePack(packId: string): void {
    this.customPacks.delete(packId);
  }

  public static getRegisteredCustomPackIds(): string[] {
    return Array.from(this.customPacks.keys());
  }
}
