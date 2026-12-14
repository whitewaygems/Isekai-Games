import {
  WorldHistoricalEventRecord,
  WorldNewsFilterCategory,
  WorldRegionState,
  WorldType
} from '../types/game';

export const INITIAL_WORLD_REGIONS: Record<WorldType, WorldRegionState[]> = {
  isekai: [
    {
      id: 'reg_isekai_solaris',
      name: 'นครหลวงโซลาริส',
      world: 'isekai',
      controllingFactionId: 'fac_isekai_crown',
      population: 380000,
      economy: 76,
      stability: 78,
      threatLevel: 25,
      activeGateCount: 2,
      description: 'ศูนย์กลางการปกครองของราชวงศ์โซลาริส หอคอยมหาปราชญ์ และสมาคมนักผจญภัยหลัก'
    },
    {
      id: 'reg_isekai_aurea_plains',
      name: 'ที่ราบเกษตรกรรมออร์เรีย',
      world: 'isekai',
      controllingFactionId: 'fac_isekai_crown',
      population: 240000,
      economy: 68,
      stability: 74,
      threatLevel: 32,
      activeGateCount: 3,
      description: 'แหล่งผลิตเสบียงหลักของอาณาจักรเอลโดรา มีเขาวงกตระดับต่ำกระจายอยู่ตามแนวป่า'
    },
    {
      id: 'reg_isekai_valeria_fortress',
      name: 'ป้อมปราการเหล็กวาเลเรีย',
      world: 'isekai',
      controllingFactionId: 'fac_isekai_valeria',
      population: 290000,
      economy: 64,
      stability: 68,
      threatLevel: 48,
      activeGateCount: 4,
      description: 'ดินแดนภูเขาหิมะและเหมืองแร่มิธริลภายใต้การปกครองของจักรวรรดิวาเลเรียเหนือ'
    },
    {
      id: 'reg_isekai_sylvan_port',
      name: 'เมืองท่าซิลแวนและพงไพรโบราณ',
      world: 'isekai',
      controllingFactionId: 'fac_isekai_sylvan_republic',
      population: 310000,
      economy: 84,
      stability: 76,
      threatLevel: 38,
      activeGateCount: 3,
      description: 'มหานครการค้าเสรีและท่าจอดเรือเหาะเวทมนตร์ เชื่อมต่อกับป่าโบราณของเผ่าเอลฟ์'
    }
  ],
  hunter: [
    {
      id: 'reg_hunter_neo_bangkok',
      name: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
      world: 'hunter',
      controllingFactionId: 'fac_hunter_association',
      population: 2850000,
      economy: 82,
      stability: 84,
      threatLevel: 12,
      activeGateCount: 0,
      description: 'ศูนย์บัญชาการสมาคมฮันเตอร์แห่งชาติและสำนักงานใหญ่ของกิลด์ระดับแนวหน้า'
    },
    {
      id: 'reg_hunter_cyber_north',
      name: 'เขตนิคมอุตสาหกรรมไซเบอร์เหนือ',
      world: 'hunter',
      controllingFactionId: 'fac_hunter_nova_corp',
      population: 1420000,
      economy: 86,
      stability: 78,
      threatLevel: 15,
      activeGateCount: 0,
      description: 'ศูนย์วิจัยพลังงานอีเธอร์และโรงงานแปรรูปผลึกเวทของกลุ่มทุนโนวาคอร์ป'
    },
    {
      id: 'reg_hunter_east_bay',
      name: 'เขตเมืองท่าอ่าวตะวันออก',
      world: 'hunter',
      controllingFactionId: 'fac_hunter_titan_shield',
      population: 1180000,
      economy: 76,
      stability: 80,
      threatLevel: 14,
      activeGateCount: 0,
      description: 'ท่าเรือขนส่งยุทธภัณฑ์ระหว่างประเทศและแนวป้องกันชายฝั่งของกิลด์ปราการไททัน'
    },
    {
      id: 'reg_hunter_west_ether_valley',
      name: 'เขตชายแดนหุบเขาอีเธอร์ตะวันตก',
      world: 'hunter',
      controllingFactionId: 'fac_hunter_crimson_lotus',
      population: 640000,
      economy: 62,
      stability: 66,
      threatLevel: 20,
      activeGateCount: 0,
      description: 'พื้นที่เหมืองแร่และหุบเขาที่มีความเข้มข้นของคลื่นมิติสูง'
    }
  ]
};

export interface WorldMacroEventDefinition {
  id: string;
  title: string;
  world: WorldType | 'common';
  category: WorldHistoricalEventRecord['category'];
  newsFilterCategory: WorldNewsFilterCategory;
  location: string;
  minWorldMonth?: number;
  requiresFirstGateOpened?: boolean;
  minEconomy?: number;
  maxEconomy?: number;
  minStability?: number;
  maxStability?: number;
  minThreat?: number;
  minWarTension?: number;
  worldEffects: Partial<{
    economy: number;
    stability: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
  }>;
  headline: string;
  impactSummary: string;
  historicalSummary: string;
  setWorldFlag?: string;
}

/**
 * 36 Structured Autonomous World Events (12 Common, 12 Isekai, 12 Hunter)
 * Section 14: Every World Event has Event ID, Preconditions, Outcomes, World Effects, and Historical Record.
 */
export const WORLD_MACRO_EVENTS: WorldMacroEventDefinition[] = [
  // =====================================================
  // 12 COMMON WORLD EVENTS
  // =====================================================
  {
    id: 'wev_common_01_trade_boom',
    title: 'ยุคทองแห่งการพาณิชย์ข้ามภูมิภาค',
    world: 'common',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'ทุกภูมิภาคหลัก',
    minStability: 55,
    worldEffects: { economy: 7, stability: 3 },
    headline: '[ข่าวโลก] การค้าขายระหว่างภูมิภาคคึกคัก ดัชนีเศรษฐกิจและการจ้างงานพุ่งสูงขึ้น',
    impactSummary: 'เศรษฐกิจโลก +7 · เสถียรภาพ +3 · รายได้สายอาชีพการค้าเพิ่มขึ้น',
    historicalSummary: 'การขยายตัวของเส้นทางพาณิชย์นำความมั่งคั่งสู่เมืองหลัก'
  },
  {
    id: 'wev_common_02_resource_shortage',
    title: 'วิกฤตขาดแคลนแร่และวัตถุดิบยุทธปัจจัย',
    world: 'common',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'เขตเหมืองแร่',
    minThreat: 45,
    worldEffects: { economy: -6, warTension: 5 },
    headline: '[ข่าวโลก] แหล่งแร่สำคัญผลิตได้ลดลง ส่งผลให้ราคายุทธภัณฑ์และค่าครองชีพปรับตัวสูงขึ้น',
    impactSummary: 'เศรษฐกิจ -6 · ความตึงเครียดทางการเมือง +5',
    historicalSummary: 'เกิดภาวะขาดแคลนแร่ธาตุสำคัญจนสร้างแรงกดดันทางเศรษฐกิจ'
  },
  {
    id: 'wev_common_03_medical_breakthrough',
    title: 'ความก้าวหน้าครั้งใหญ่ด้านเวชศาสตร์และการฟื้นฟู',
    world: 'common',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'นครหลวง',
    minEconomy: 55,
    worldEffects: { publicSafety: 6, stability: 4 },
    headline: '[ข่าวโลก] คณะผู้วิจัยค้นพบวิทยาการรักษาบาดแผลแบบใหม่ ลดอัตราการเสียชีวิตของผู้ปฏิบัติงานแนวหน้า',
    impactSummary: 'ความปลอดภัยสาธารณะ +6 · เสถียรภาพ +4',
    historicalSummary: 'การค้นพบทางการแพทย์ครั้งสำคัญช่วยยกระดับคุณภาพชีวิตประชากร'
  },
  {
    id: 'wev_common_04_epidemic_wave',
    title: 'การแพร่ระบาดของไข้ละอองมานาตามแนวชายแดน',
    world: 'common',
    category: 'catastrophe',
    newsFilterCategory: 'World Events',
    location: 'เขตชายแดน',
    maxStability: 68,
    worldEffects: { stability: -6, economy: -5, publicSafety: -6 },
    headline: '[ข่าวโลก] พบการระบาดของไข้ละอองมานาในเขตชายแดน ทางการเร่งจัดตั้งหน่วยแพทย์ฉุกเฉิน',
    impactSummary: 'เสถียรภาพ -6 · เศรษฐกิจ -5 · ความปลอดภัยสาธารณะ -6',
    historicalSummary: 'โรคระบาดไข้ละอองมานาส่งผลกระทบต่อประชากรในเขตชายแดน'
  },
  {
    id: 'wev_common_05_harvest_festival',
    title: 'เทศกาลเฉลิมฉลองสันติภาพและผลผลิตอุดมสมบูรณ์',
    world: 'common',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'นครหลวงและเมืองท่า',
    minStability: 60,
    worldEffects: { economy: 5, stability: 5, warTension: -4 },
    headline: '[ข่าวโลก] มหกรรมเทศกาลประจำปีจัดขึ้นอย่างยิ่งใหญ่ ประชาชนและนักเดินทางร่วมเฉลิมฉลองทั่วเมือง',
    impactSummary: 'เศรษฐกิจ +5 · เสถียรภาพ +5 · ความตึงเครียด -4',
    historicalSummary: 'เทศกาลแห่งความอุดมสมบูรณ์ช่วยฟื้นฟูขวัญกำลังใจของประชาชน'
  },
  {
    id: 'wev_common_06_corruption_scandal',
    title: 'การเปิดโปงเครือข่ายทุจริตงบประมาณความมั่นคง',
    world: 'common',
    category: 'kingdom',
    newsFilterCategory: 'World Events',
    location: 'ศูนย์กลางการปกครอง',
    worldEffects: { stability: -5, warTension: 6 },
    headline: '[ข่าวโลก] ข่าวอื้อฉาวการทุจริตของเจ้าหน้าที่ระดับสูงสร้างความไม่พอใจในหมู่ประชาชนและองค์กร',
    impactSummary: 'เสถียรภาพ -5 · ความตึงเครียดทางการเมือง +6',
    historicalSummary: 'คดีทุจริตครั้งใหญ่สั่นคลอนความเชื่อมั่นในสถาบันปกครอง'
  },
  {
    id: 'wev_common_07_security_reform',
    title: 'การปฏิรูปกองกำลังรักษาความปลอดภัยเมืองหลัก',
    world: 'common',
    category: 'kingdom',
    newsFilterCategory: 'World Events',
    location: 'นครหลวง',
    worldEffects: { publicSafety: 7, threatLevel: -4, stability: 4 },
    headline: '[ข่าวโลก] ทางการยกระดับมาตรการตรวจตราและป้องกันภัย ลดอัตราอาชญากรรมในเขตเมือง',
    impactSummary: 'ความปลอดภัยสาธารณะ +7 · ภัยคุกคาม -4 · เสถียรภาพ +4',
    historicalSummary: 'การปฏิรูประบบรักษาความปลอดภัยทำให้เมืองหลวงกลับมาสงบเรียบร้อย'
  },
  {
    id: 'wev_common_08_black_market_crackdown',
    title: 'ปฏิบัติการกวาดล้างตลาดมืดค้าอาวุธเถื่อน',
    world: 'common',
    category: 'guild',
    newsFilterCategory: 'World Events',
    location: 'เขตเมืองท่า',
    worldEffects: { publicSafety: 5, threatLevel: -5, economy: 2 },
    headline: '[ข่าวโลก] หน่วยเฉพาะกิจบุกทลายแหล่งค้ายุทธภัณฑ์ผิดกฎหมายขององค์กรใต้ดินสำเร็จ',
    impactSummary: 'ความปลอดภัยสาธารณะ +5 · ภัยคุกคาม -5',
    historicalSummary: 'การทลายเครือข่ายตลาดมืดช่วยตัดทอนกำลังของกลุ่มอิทธิพลมืด'
  },
  {
    id: 'wev_common_09_infrastructure_expansion',
    title: 'โครงการเมกะโปรเจกต์ขยายเส้นทางคมนาคมหลัก',
    world: 'common',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'ทุกภูมิภาค',
    minEconomy: 50,
    worldEffects: { economy: 6, stability: 3 },
    headline: '[ข่าวโลก] โครงการก่อสร้างเส้นทางคมนาคมเชื่อมภูมิภาคเสร็จสมบูรณ์ ลดต้นทุนการขนส่งทั่วประเทศ',
    impactSummary: 'เศรษฐกิจ +6 · เสถียรภาพ +3',
    historicalSummary: 'โครงสร้างพื้นฐานคมนาคมใหม่เชื่อมโยงเศรษฐกิจทุกภูมิภาคเข้าด้วยกัน'
  },
  {
    id: 'wev_common_10_diplomatic_summit',
    title: 'การประชุมสุดยอดผู้นำองค์กรและขั้วอำนาจหลัก',
    world: 'common',
    category: 'kingdom',
    newsFilterCategory: 'World Events',
    location: 'นครหลวง',
    minWarTension: 35,
    worldEffects: { warTension: -8, stability: 5 },
    headline: '[ข่าวโลก] ตัวแทนขั้วอำนาจหลักร่วมโต๊ะเจรจาลดความขัดแย้งและลงนามข้อตกลงความร่วมมือ',
    impactSummary: 'ความตึงเครียดทางการเมือง -8 · เสถียรภาพ +5',
    historicalSummary: 'การประชุมสุดยอดผู้นำช่วยคลี่คลายวิกฤตความขัดแย้งระหว่างฝ่าย'
  },
  {
    id: 'wev_common_11_natural_storm',
    title: 'พายุคลื่นพลังงานแปรปรวนพัดถล่มเขตชายฝั่ง',
    world: 'common',
    category: 'catastrophe',
    newsFilterCategory: 'World Events',
    location: 'เขตเมืองท่า',
    worldEffects: { economy: -5, publicSafety: -4 },
    headline: '[ข่าวโลก] พายุแปรปรวนสร้างความเสียหายแก่ท่าเรือขนส่งสินค้า ต้องใช้เวลาฟื้นฟูระยะหนึ่ง',
    impactSummary: 'เศรษฐกิจ -5 · ความปลอดภัยสาธารณะ -4',
    historicalSummary: 'ภัยธรรมชาติทางทะเลสร้างความเสียหายต่อเส้นทางเดินเรือ'
  },
  {
    id: 'wev_common_12_new_generation_Boom',
    title: 'คลื่นคนรุ่นใหม่ไฟแรงก้าวเข้าสู่วงการแนวหน้า',
    world: 'common',
    category: 'npc',
    newsFilterCategory: 'NPC',
    location: 'สถาบันฝึกอบรมหลัก',
    minWorldMonth: 180,
    worldEffects: { stability: 4, economy: 3, threatLevel: -3 },
    headline: '[ข่าวโลก] ผู้มีความสามารถรุ่นใหม่สำเร็จการฝึกอบรมและเริ่มเข้าประจำการตามองค์กรสำคัญ',
    impactSummary: 'เสถียรภาพ +4 · เศรษฐกิจ +3 · ภัยคุกคาม -3',
    historicalSummary: 'คนรุ่นใหม่ที่มีพรสวรรค์ก้าวขึ้นมาเป็นกำลังสำคัญของโลก'
  },

  // =====================================================
  // 12 ISEKAI WORLD EVENTS
  // =====================================================
  {
    id: 'wev_isekai_01_king_passing',
    title: 'การผลัดเปลี่ยนรัชกาลแห่งราชบัลลังก์โซลาริส',
    world: 'isekai',
    category: 'kingdom',
    newsFilterCategory: 'Kingdom',
    location: 'นครหลวงโซลาริส',
    minWorldMonth: 240,
    worldEffects: { stability: -6, warTension: 7 },
    headline: '[ข่าวอาณาจักร] กษัตริย์องค์ก่อนสวรรคต รัชทายาทขึ้นครองราชย์ท่ามกลางการจับตามองของอาณาจักรเพื่อนบ้าน',
    impactSummary: 'เสถียรภาพ -6 · ความตึงเครียดสงคราม +7',
    historicalSummary: 'การผลัดเปลี่ยนรัชกาลในนครหลวงโซลาริสเปิดฉากยุคการเมืองใหม่',
    setWorldFlag: 'isekai_new_monarch_crowned'
  },
  {
    id: 'wev_isekai_02_border_skirmish',
    title: 'การปะทะตามแนวชายแดนป้อมปราการเหล็กวาเลเรีย',
    world: 'isekai',
    category: 'war',
    newsFilterCategory: 'Kingdom',
    location: 'ป้อมปราการเหล็กวาเลเรีย',
    minWarTension: 45,
    worldEffects: { warTension: 10, stability: -6, publicSafety: -5 },
    headline: '[ข่าวอาณาจักร] กองลาดตระเวนจักรวรรดิวาเลเรียปะทะกับทหารรักษาชายแดนเอลโดรา ความตึงเครียดพุ่งสูง!',
    impactSummary: 'ความตึงเครียดสงคราม +10 · เสถียรภาพ -6',
    historicalSummary: 'เกิดการปะทะทางทหารบริเวณพรมแดนวาเลเรีย-เอลโดรา'
  },
  {
    id: 'wev_isekai_03_airship_trade_route',
    title: 'การเปิดเส้นทางเรือเหาะเวทมนตร์ซิลแวน-โซลาริส',
    world: 'isekai',
    category: 'economy',
    newsFilterCategory: 'Kingdom',
    location: 'เมืองท่าซิลแวนและพงไพรโบราณ',
    worldEffects: { economy: 9, stability: 4, warTension: -4 },
    headline: '[ข่าวอาณาจักร] สหพันธรัฐซิลแวนและเอลโดราเปิดสายการบินเรือเหาะพาณิชย์ เศรษฐกิจรุ่งเรืองอย่างรวดเร็ว',
    impactSummary: 'เศรษฐกิจ +9 · เสถียรภาพ +4 · ความตึงเครียด -4',
    historicalSummary: 'กองเรือเหาะเวทมนตร์ปฏิวัติการค้าระหว่างนครหลวงโซลาริสและซิลแวน'
  },
  {
    id: 'wev_isekai_04_archmage_emergence',
    title: 'มหาจอมเวทระดับตำนานบรรลุศาสตร์วงจรเวทขั้นที่ 9',
    world: 'isekai',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'หอคอยมหาปราชญ์ศิลาดารา',
    worldEffects: { threatLevel: -7, stability: 5 },
    headline: '[ข่าวกิลด์/ภาคี] หอคอยมหาปราชญ์ศิลาดาราประกาศความสำเร็จในการสร้างบาเรียเวทคุ้มครองเมืองหลวง',
    impactSummary: 'ภัยคุกคามอสูร -7 · เสถียรภาพ +5',
    historicalSummary: 'หอคอยมหาปราชญ์ยกระดับมหาเวทป้องกันนครหลวงโซลาริส'
  },
  {
    id: 'wev_isekai_05_labyrinth_awakening',
    title: 'เขาวงกตโบราณใต้พิภพสั่นสะเทือนและปลดปล่อยฝูงอสูร',
    world: 'isekai',
    category: 'gate',
    newsFilterCategory: 'Gate',
    location: 'ที่ราบเกษตรกรรมออร์เรีย',
    worldEffects: { dungeonActivity: 12, threatLevel: 9, publicSafety: -7 },
    headline: '[ข่าวดันเจี้ยน] ดันเจี้ยนโบราณในเขตออร์เรียเกิดการปะทุของมานา สมาคมนักผจญภัยประกาศระดมพลด่วน!',
    impactSummary: 'ความเคลื่อนไหวดันเจี้ยน +12 · ภัยคุกคาม +9 · ความปลอดภัย -7',
    historicalSummary: 'การปะทุของเขาวงกตโบราณทำให้สมาคมนักผจญภัยต้องระดมพลครั้งใหญ่'
  },
  {
    id: 'wev_isekai_06_mithril_vein_discovery',
    title: 'การค้นพบสายแร่มิธริลบริสุทธิ์ขนาดมหึมา',
    world: 'isekai',
    category: 'economy',
    newsFilterCategory: 'Kingdom',
    location: 'ป้อมปราการเหล็กวาเลเรีย',
    worldEffects: { economy: 8, warTension: 6 },
    headline: '[ข่าวอาณาจักร] พบสายแร่มิธริลบริสุทธิ์บริเวณเทือกเขาชายแดน ทุกอาณาจักรต่างต้องการครอบครองสิทธิ์!',
    impactSummary: 'เศรษฐกิจ +8 · ความตึงเครียดแย่งชิงทรัพยากร +6',
    historicalSummary: 'การค้นพบเหมืองมิธริลใหม่จุดชนวนการแข่งขันระหว่างอาณาจักร'
  },
  {
    id: 'wev_isekai_07_adventurer_guild_expedition',
    title: 'ทัพนักผจญภัยระดับสูงพิชิตบอสมังกรศิลาสำเร็จ',
    world: 'isekai',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'นครหลวงโซลาริส',
    worldEffects: { threatLevel: -8, publicSafety: 7, economy: 4 },
    headline: '[ข่าวกิลด์] สมาคมนักผจญภัยเสรีเอลโดรานำทัพนักผจญภัยระดับ A-S โค่นล้มมังกรศิลาลงได้สำเร็จ!',
    impactSummary: 'ภัยคุกคาม -8 · ความปลอดภัย +7 · เศรษฐกิจ +4',
    historicalSummary: 'ชัยชนะเหนือมังกรศิลาสร้างชื่อเสียงโด่งดังให้สมาคมนักผจญภัยเอลโดรา'
  },
  {
    id: 'wev_isekai_08_cult_sabotage',
    title: 'ภาคีทมิฬลอบทำลายศิลาผนึกดันเจี้ยนชายแดน',
    world: 'isekai',
    category: 'catastrophe',
    newsFilterCategory: 'World Events',
    location: 'ป้อมปราการเหล็กวาเลเรีย',
    worldEffects: { threatLevel: 10, stability: -6, dungeonActivity: 8 },
    headline: '[ข่าวโลก] ภาคีทมิฬแห่งหุบเหวอสูรลอบวางเพลิงศิลาผนึก ส่งผลให้มอนสเตอร์หลุดออกมาคุกคามหมู่บ้าน!',
    impactSummary: 'ภัยคุกคาม +10 · เสถียรภาพ -6 · ดันเจี้ยน +8',
    historicalSummary: 'การก่อวินาศกรรมของภาคีทมิฬสร้างวิกฤตการณ์อสูรทะลักแนวชายแดน'
  },
  {
    id: 'wev_isekai_09_peace_accord',
    title: 'สนธิสัญญาพันธมิตรการค้าและความมั่นคงแห่งสามนคร',
    world: 'isekai',
    category: 'kingdom',
    newsFilterCategory: 'Kingdom',
    location: 'เมืองท่าซิลแวนและพงไพรโบราณ',
    minWarTension: 40,
    worldEffects: { warTension: -12, stability: 7, economy: 6 },
    headline: '[ข่าวอาณาจักร] ผู้แทนจากเอลโดรา วาเลเรีย และซิลแวน ลงนามข้อตกลงหยุดยิงและเปิดด่านการค้าชายแดน',
    impactSummary: 'ความตึงเครียดสงคราม -12 · เสถียรภาพ +7 · เศรษฐกิจ +6',
    historicalSummary: 'สนธิสัญญาสามนครยุติความขัดแย้งชายแดนและฟื้นฟูการค้า'
  },
  {
    id: 'wev_isekai_10_guild_branch_collapse',
    title: 'สาขากิลด์นักผจญภัยชายแดนยุบตัวหลังสูญเสียหนัก',
    world: 'isekai',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'ป้อมปราการเหล็กวาเลเรีย',
    minThreat: 65,
    worldEffects: { publicSafety: -6, stability: -4 },
    headline: '[ข่าวกิลด์] สาขาย่อยของกิลด์นักผจญภัยในเขตเสี่ยงภัยประกาศปิดตัวชั่วคราวหลังขาดแคลนกำลังพล',
    impactSummary: 'ความปลอดภัยสาธารณะ -6 · เสถียรภาพ -4',
    historicalSummary: 'วิกฤตอสูรทำให้สาขากิลด์ชายแดนต้องถอนกำลังพลกลับเมืองหลัก'
  },
  {
    id: 'wev_isekai_11_new_frontier_town',
    title: 'การสถาปนาเมืองหน้าด่านแห่งใหม่ใกล้หุบเขาดารา',
    world: 'isekai',
    category: 'kingdom',
    newsFilterCategory: 'Kingdom',
    location: 'ที่ราบเกษตรกรรมออร์เรีย',
    minEconomy: 62,
    worldEffects: { economy: 6, stability: 5 },
    headline: '[ข่าวอาณาจักร] ราชสำนักโซลาริสสถาปนาเมืองหน้าด่านแห่งใหม่ เปิดโอกาสให้นักผจญภัยและพ่อค้าเข้าจับจองพื้นที่',
    impactSummary: 'เศรษฐกิจ +6 · เสถียรภาพ +5',
    historicalSummary: 'การก่อตั้งเมืองหน้าด่านหุบเขาดาราขยายพรมแดนของอาณาจักรเอลโดรา'
  },
  {
    id: 'wev_isekai_12_royal_tournament',
    title: 'ศึกประลองยุทธ์และเวทมนตร์ชิงแชมป์แห่งทวีปเอลโดรา',
    world: 'isekai',
    category: 'npc',
    newsFilterCategory: 'NPC',
    location: 'นครหลวงโซลาริส',
    minWorldMonth: 180,
    worldEffects: { stability: 5, economy: 4 },
    headline: '[ข่าวบุคคล/โลก] การประลองยุทธ์หลวงประจำปีสร้างวีรบุรุษและดาวรุ่งดวงใหม่ขึ้นสู่ทำเนียบนักผจญภัย!',
    impactSummary: 'เสถียรภาพ +5 · เศรษฐกิจ +4',
    historicalSummary: 'ศึกประลองยุทธ์หลวงแห่งโซลาริสแจ้งเกิดยอดฝีมือรุ่นใหม่ของทวีป'
  },

  // =====================================================
  // 12 HUNTER WORLD EVENTS
  // =====================================================
  {
    id: 'wev_hunter_01_a_rank_gate_emerges',
    title: 'รอยแยกมิติระดับ A ปรากฏเหนืออ่าวตะวันออก',
    world: 'hunter',
    category: 'gate',
    newsFilterCategory: 'Gate',
    location: 'เขตเมืองท่าอ่าวตะวันออก',
    requiresFirstGateOpened: true,
    worldEffects: { gateActivity: 10, threatLevel: 8, publicSafety: -6 },
    headline: '[ข่าวเกต] สมาคมฮันเตอร์ตรวจพบเกตระดับ A ขนาดใหญ่เหนืออ่าวตะวันออก กิลด์หลักเร่งจัดทีมเรดเข้าควบคุมพื้นที่!',
    impactSummary: 'ความถี่เกต +10 · ภัยคุกคาม +8 · ความปลอดภัย -6',
    historicalSummary: 'การปรากฏของเกตระดับ A เหนืออ่าวตะวันออกทำให้กิลด์ใหญ่ต้องผนึกกำลัง'
  },
  {
    id: 'wev_hunter_02_guild_bidding_war',
    title: 'ศึกประมูลแย่งชิงสัมปทานเกตแร่อีเธอร์ระหว่างกิลด์ใหญ่',
    world: 'hunter',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'เขตนิคมอุตสาหกรรมไซเบอร์เหนือ',
    requiresFirstGateOpened: true,
    worldEffects: { economy: 7, warTension: 8 },
    headline: '[ข่าวกิลด์] กิลด์อีจิสแวนการ์ดและกิลด์อาร์คไลท์ทุ่มเม็ดเงินมหาศาลประมูลสิทธิ์สัมปทานเกตระดับสูง!',
    impactSummary: 'เศรษฐกิจ +7 · ความตึงเครียดระหว่างกิลด์ +8',
    historicalSummary: 'การแข่งขันประมูลสิทธิ์เกตระหว่างกิลด์ใหญ่ดันมูลค่าตลาดหินเวทพุ่งสูง'
  },
  {
    id: 'wev_hunter_03_s_rank_certification',
    title: 'สมาคมฮันเตอร์ประกาศรับรองฮันเตอร์ระดับ Rank S คนใหม่',
    world: 'hunter',
    category: 'npc',
    newsFilterCategory: 'NPC',
    location: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
    requiresFirstGateOpened: true,
    minWorldMonth: 216,
    worldEffects: { stability: 7, threatLevel: -6, publicSafety: 6 },
    headline: '[ข่าวบุคคล/ฮันเตอร์] เครื่องวัดคลื่นอีเธอร์ยืนยันการถือกำเนิดของฮันเตอร์ระดับ Rank S สร้างความเชื่อมั่นทั่วประเทศ!',
    impactSummary: 'เสถียรภาพ +7 · ภัยคุกคาม -6 · ความปลอดภัย +6',
    historicalSummary: 'การรับรองฮันเตอร์ระดับ Rank S คนใหม่ช่วยเสริมขีดความสามารถในการป้องกันประเทศ',
    setWorldFlag: 'hunter_new_s_rank_certified'
  },
  {
    id: 'wev_hunter_04_regional_dungeon_break',
    title: 'อุบัติการณ์ดันเจี้ยนเบรกในเขตหุบเขาอีเธอร์ตะวันตก',
    world: 'hunter',
    category: 'catastrophe',
    newsFilterCategory: 'Gate',
    location: 'เขตชายแดนหุบเขาอีเธอร์ตะวันตก',
    requiresFirstGateOpened: true,
    minThreat: 55,
    worldEffects: { publicSafety: -11, stability: -8, economy: -6, threatLevel: 8 },
    headline: '[ข่าวเกต/วิกฤต] เกตที่ไร้การควบคุมเกิดดันเจี้ยนเบรกในเขตตะวันตก! สมาคมส่งหน่วยจู่โจมพิเศษเข้าสกัดกั้นด่วน',
    impactSummary: 'ความปลอดภัย -11 · เสถียรภาพ -8 · เศรษฐกิจ -6',
    historicalSummary: 'เหตุการณ์ดันเจี้ยนเบรกในหุบเขาตะวันตกสร้างความเสียหายก่อนถูกควบคุมไว้ได้'
  },
  {
    id: 'wev_hunter_05_association_new_charter',
    title: 'สมาคมฮันเตอร์ประกาศใช้กฎหมายควบคุมเกตสีแดงฉบับใหม่',
    world: 'hunter',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
    requiresFirstGateOpened: true,
    worldEffects: { stability: 6, publicSafety: 6, threatLevel: -4 },
    headline: '[ข่าวสมาคม] สมาคมฮันเตอร์บังคับใช้เกณฑ์ความปลอดภัยใหม่ ห้ามฮันเตอร์แรงก์ต่ำกว่าเกณฑ์เข้า Red Gate โดยเด็ดขาด',
    impactSummary: 'เสถียรภาพ +6 · ความปลอดภัย +6 · ภัยคุกคาม -4',
    historicalSummary: 'การประกาศใช้กฎหมายควบคุมเกตสีแดงช่วยลดอัตราการสูญเสียของฮันเตอร์'
  },
  {
    id: 'wev_hunter_06_ether_battery_revolution',
    title: 'กลุ่มทุนโนวาคอร์ปเปิดตัวเตาปฏิกรณ์ผลึกอีเธอร์รุ่นใหม่',
    world: 'hunter',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'เขตนิคมอุตสาหกรรมไซเบอร์เหนือ',
    requiresFirstGateOpened: true,
    worldEffects: { economy: 10, stability: 4 },
    headline: '[ข่าวเศรษฐกิจ] โนวาอีเธอร์ คอร์ปอเรชั่น เปิดตัวเทคโนโลยีพลังงานสะอาดจากหินเวท ดึงดูดเม็ดเงินลงทุนทั่วโลก!',
    impactSummary: 'เศรษฐกิจ +10 · เสถียรภาพ +4',
    historicalSummary: 'การปฏิวัติพลังงานอีเธอร์ของโนวาคอร์ปผลักดันเศรษฐกิจยุคเกตสู่จุดสูงสุด'
  },
  {
    id: 'wev_hunter_07_eclipse_raid_foiled',
    title: 'การปราบปรามฐานปฏิบัติการลับขององค์กรอีคลิปส์',
    world: 'hunter',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'เขตชายแดนหุบเขาอีเธอร์ตะวันตก',
    requiresFirstGateOpened: true,
    worldEffects: { threatLevel: -7, publicSafety: 7, stability: 4 },
    headline: '[ข่าวกิลด์] หน่วยผู้ตรวจการสมาคมร่วมกับกิลด์พันธมิตรบุกทลายห้องทดลองมานาผิดกฎหมายขององค์กรอีคลิปส์!',
    impactSummary: 'ภัยคุกคาม -7 · ความปลอดภัย +7 · เสถียรภาพ +4',
    historicalSummary: 'การบุกทลายฐานทัพองค์กรอีคลิปส์ช่วยยับยั้งแผนการทดลองเกตผิดกฎหมาย'
  },
  {
    id: 'wev_hunter_08_joint_guild_raid',
    title: 'ปฏิบัติการเรดร่วม 3 กิลด์ใหญ่พิชิตบอสเกตระดับสูง',
    world: 'hunter',
    category: 'gate',
    newsFilterCategory: 'Gate',
    location: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
    requiresFirstGateOpened: true,
    worldEffects: { threatLevel: -9, publicSafety: 8, warTension: -5 },
    headline: '[ข่าวเกต] กิลด์อีจิส ปราการไททัน และปีกวัลคีรี ผนึกกำลังเคลียร์เกตวิกฤตสำเร็จไร้ผู้เสียชีวิต!',
    impactSummary: 'ภัยคุกคาม -9 · ความปลอดภัย +8 · ความตึงเครียดกิลด์ -5',
    historicalSummary: 'ปฏิบัติการเรดร่วม 3 กิลด์กลายเป็นต้นแบบความร่วมมือในการป้องกันมหานคร'
  },
  {
    id: 'wev_hunter_09_prodigy_awakening',
    title: 'การตื่นพลังของอัจฉริยะรุ่นเยาว์ที่ทำลายสถิติศูนย์วัดพลัง',
    world: 'hunter',
    category: 'npc',
    newsFilterCategory: 'NPC',
    location: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
    requiresFirstGateOpened: true,
    worldEffects: { stability: 4, economy: 3 },
    headline: '[ข่าวบุคคล] ดาวรุ่งผู้ตื่นพลังรุ่นใหม่ทำค่าการสั่นพ้องอีเธอร์สูงสุดของปี กิลด์ใหญ่เร่งยื่นข้อเสนอดึงตัว!',
    impactSummary: 'เสถียรภาพ +4 · เศรษฐกิจ +3',
    historicalSummary: 'การถือกำเนิดของฮันเตอร์ดาวรุ่งรุ่นใหม่สร้างความตื่นตัวในวงการกิลด์'
  },
  {
    id: 'wev_hunter_10_guild_split_crisis',
    title: 'ความขัดแย้งภายในกิลด์นำไปสู่การแยกตัวของหน่วยจู่โจม',
    world: 'hunter',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'เขตนิคมอุตสาหกรรมไซเบอร์เหนือ',
    requiresFirstGateOpened: true,
    minWarTension: 40,
    worldEffects: { warTension: 7, stability: -4 },
    headline: '[ข่าวกิลด์] ความเห็นไม่ลงรอยเรื่องส่วนแบ่งหินเวททำให้สมาชิกแนวหน้าบางส่วนตัดสินใจย้ายสังกัดกิลด์!',
    impactSummary: 'ความตึงเครียดกิลด์ +7 · เสถียรภาพ -4',
    historicalSummary: 'ความขัดแย้งเรื่องผลประโยชน์ทำให้เกิดการปรับเปลี่ยนขั้วอำนาจระหว่างกิลด์'
  },
  {
    id: 'wev_hunter_11_gate_radar_satellite',
    title: 'การปล่อยดาวเทียมตรวจจับคลื่นเกตความแม่นยำสูง',
    world: 'hunter',
    category: 'economy',
    newsFilterCategory: 'World Events',
    location: 'มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง)',
    requiresFirstGateOpened: true,
    worldEffects: { publicSafety: 8, threatLevel: -5, stability: 5 },
    headline: '[ข่าวโลก] สมาคมฮันเตอร์และรัฐบาลส่งดาวเทียมเรดาร์อีเธอร์ขึ้นสู่วงโคจร แจ้งเตือนเกตเปิดล่วงหน้าได้แม่นยำขึ้น!',
    impactSummary: 'ความปลอดภัย +8 · ภัยคุกคาม -5 · เสถียรภาพ +5',
    historicalSummary: 'ระบบดาวเทียมเรดาร์อีเธอร์ยกระดับการเตือนภัยเกตของมนุษยชาติ'
  },
  {
    id: 'wev_hunter_12_international_hunter_exchange',
    title: 'โครงการแลกเปลี่ยนยุทธวิธีฮันเตอร์นานาชาติ',
    world: 'hunter',
    category: 'guild',
    newsFilterCategory: 'Guild',
    location: 'เขตเมืองท่าอ่าวตะวันออก',
    requiresFirstGateOpened: true,
    worldEffects: { economy: 6, stability: 5, threatLevel: -4 },
    headline: '[ข่าวกิลด์] ตัวแทนกิลด์ชั้นนำร่วมฝึกซ้อมยุทธวิธีรับมือเกตระดับสูงร่วมกับฮันเตอร์พันธมิตรนานาชาติ',
    impactSummary: 'เศรษฐกิจ +6 · เสถียรภาพ +5 · ภัยคุกคาม -4',
    historicalSummary: 'การฝึกซ้อมฮันเตอร์นานาชาติช่วยยกระดับมาตรฐานทีมเรดในประเทศ'
  }
];
