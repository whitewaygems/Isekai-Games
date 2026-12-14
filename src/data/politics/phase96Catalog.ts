import {
  DiplomaticRelationEdge,
  GovernmentRulesSpec,
  GovernmentType,
  PoliticalEntity,
  RegionTerritorialState,
  WorldType
} from '../../types/game';

/**
 * PHASE 9.6 — GEOPOLITICAL GENESIS CATALOG
 * Unified Government Specifications, Sovereign States, Regional/City Governments,
 * Institutions, Guild Coalitions, and Territorial Connectivity Graphs.
 *
 * Strictly honors existing World Regions & Factions (Single Source of Truth)
 * and enforces Hunter Pre-First-Gate isolation (0 active Hunter guilds/gate bodies before Age 12).
 */

export const GOVERNMENT_RULES: Record<GovernmentType, GovernmentRulesSpec> = {
  MONARCHY: {
    governmentType: 'MONARCHY',
    labelThai: 'ราชาธิปไตย',
    leadershipSelectionThai: 'การสืบสันตติวงศ์หรือรับรองโดยสภาขุนนางหลวง',
    decisionAuthorityMode: 'RULER_DECREE',
    successionRule: 'HEREDITARY_OR_NOBLE',
    termLengthMonths: 0,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.35
  },
  NOBLE_COUNCIL: {
    governmentType: 'NOBLE_COUNCIL',
    labelThai: 'สภาขุนนางและผู้ปกครองเขต',
    leadershipSelectionThai: 'การลงมติของตระกูลขุนนางและตัวแทนเขตเกษตรกรรม',
    decisionAuthorityMode: 'COUNCIL_MAJORITY',
    successionRule: 'COUNCIL_ELECTION',
    termLengthMonths: 72,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.45
  },
  CITY_STATE: {
    governmentType: 'CITY_STATE',
    labelThai: 'สภานครรัฐ',
    leadershipSelectionThai: 'แต่งตั้งโดยสภาเมืองและผู้แทนสมาคมการค้า',
    decisionAuthorityMode: 'COUNCIL_MAJORITY',
    successionRule: 'COUNCIL_ELECTION',
    termLengthMonths: 60,
    emergencyPowersEnabled: false,
    publicAccountabilityWeight: 0.6
  },
  KINGDOM_CONFEDERATION: {
    governmentType: 'KINGDOM_CONFEDERATION',
    labelThai: 'สมาพันธ์นครการค้า',
    leadershipSelectionThai: 'เลือกตั้งจากสภานครสมาชิกและสมาคมพาณิชย์',
    decisionAuthorityMode: 'COUNCIL_MAJORITY',
    successionRule: 'TERM_ELECTION',
    termLengthMonths: 60,
    emergencyPowersEnabled: false,
    publicAccountabilityWeight: 0.72
  },
  MAGE_COUNCIL: {
    governmentType: 'MAGE_COUNCIL',
    labelThai: 'สภาจอมเวทและปราชญ์',
    leadershipSelectionThai: 'คัดเลือกตามคุณวุฒิวิชาการและผลงานวิจัยเวทมนตร์',
    decisionAuthorityMode: 'REGULATORY_BOARD',
    successionRule: 'MERIT_APPOINTMENT',
    termLengthMonths: 0,
    emergencyPowersEnabled: false,
    publicAccountabilityWeight: 0.4
  },
  AUTONOMOUS_MARCH: {
    governmentType: 'AUTONOMOUS_MARCH',
    labelThai: 'เขตปกครองอิสระชายแดน',
    leadershipSelectionThai: 'เลือกผู้บัญชาการเขตจากความสามารถด้านป้องกันและเสบียง',
    decisionAuthorityMode: 'RULER_DECREE',
    successionRule: 'MERIT_APPOINTMENT',
    termLengthMonths: 84,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.5
  },
  CIVILIAN_REPUBLIC: {
    governmentType: 'CIVILIAN_REPUBLIC',
    labelThai: 'สาธารณรัฐพลเรือน',
    leadershipSelectionThai: 'การเลือกตั้งตามวาระภายใต้กฎหมายพลเรือน',
    decisionAuthorityMode: 'PARLIAMENT_VOTE',
    successionRule: 'TERM_ELECTION',
    termLengthMonths: 48,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.85
  },
  PARLIAMENTARY_STATE: {
    governmentType: 'PARLIAMENTARY_STATE',
    labelThai: 'รัฐบาลระบบรัฐสภา',
    leadershipSelectionThai: 'ได้รับความไว้วางใจจากเสียงข้างมากในสภาผู้แทน',
    decisionAuthorityMode: 'PARLIAMENT_VOTE',
    successionRule: 'TERM_ELECTION',
    termLengthMonths: 48,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.88
  },
  REGIONAL_ADMINISTRATION: {
    governmentType: 'REGIONAL_ADMINISTRATION',
    labelThai: 'เขตบริหารภูมิภาคพิเศษ',
    leadershipSelectionThai: 'แต่งตั้งและประเมินผลงานโดยคณะกรรมการบริหารส่วนภูมิภาค',
    decisionAuthorityMode: 'REGULATORY_BOARD',
    successionRule: 'MERIT_APPOINTMENT',
    termLengthMonths: 60,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.7
  },
  HUNTER_REGULATORY_AUTHORITY: {
    governmentType: 'HUNTER_REGULATORY_AUTHORITY',
    labelThai: 'หน่วยงานกำกับดูแลฮันเตอร์และเกต',
    leadershipSelectionThai: 'แต่งตั้งโดยคณะกรรมการความมั่นคงและผู้เชี่ยวชาญด้านเกต',
    decisionAuthorityMode: 'REGULATORY_BOARD',
    successionRule: 'MERIT_APPOINTMENT',
    termLengthMonths: 60,
    emergencyPowersEnabled: true,
    publicAccountabilityWeight: 0.78
  },
  INTERNATIONAL_COOPERATION_COUNCIL: {
    governmentType: 'INTERNATIONAL_COOPERATION_COUNCIL',
    labelThai: 'องค์กรความร่วมมือระหว่างประเทศ',
    leadershipSelectionThai: 'มติเห็นชอบร่วมกันจากรัฐภาคีสมาชิก',
    decisionAuthorityMode: 'COUNCIL_MAJORITY',
    successionRule: 'COUNCIL_ELECTION',
    termLengthMonths: 48,
    emergencyPowersEnabled: false,
    publicAccountabilityWeight: 0.8
  }
};

export const POLITICAL_ENTITY_TYPE_LABELS_TH: Record<PoliticalEntity['entityType'], string> = {
  SOVEREIGN_STATE: 'รัฐอธิปไตย / อาณาจักร',
  REGIONAL_GOVERNMENT: 'รัฐบาลส่วนภูมิภาค',
  CITY_GOVERNMENT: 'สภาปกครองนคร',
  INDEPENDENT_FACTION: 'กลุ่มอิทธิพลอิสระ',
  INTERNATIONAL_ORGANIZATION: 'องค์กรระหว่างประเทศ',
  GUILD_COALITION: 'พันธมิตรกิลด์ (ไม่ใช่อำนาจอธิปไตย)',
  RELIGIOUS_OR_MAGICAL_INSTITUTION: 'สถาบันเวทมนตร์และปราชญ์'
};

export const STRATEGIC_DIRECTION_LABELS_TH: Record<PoliticalEntity['strategicDirection'], string> = {
  DIPLOMATIC: 'เน้นการทูตและความร่วมมือ',
  ECONOMIC: 'เน้นการค้าและความมั่นคงทางเศรษฐกิจ',
  DEFENSIVE: 'เน้นการป้องกันและความพร้อมชายแดน',
  RESEARCH: 'เน้นการวิจัยและเทคโนโลยี',
  PUBLIC_WELFARE: 'เน้นคุณภาพชีวิตและสวัสดิการประชาชน',
  BALANCED: 'รักษาสมดุลทุกมิติ'
};

export const TREATY_TYPE_LABELS_TH: Record<string, string> = {
  TRADE_TREATY: 'สนธิสัญญาการค้า',
  TRAVEL_ACCORD: 'ข้อตกลงการเดินทางข้ามเขต',
  NON_AGGRESSION_PACT: 'กติกาไม่รุกรานซึ่งกันและกัน',
  MUTUAL_DEFENSE_ALLIANCE: 'พันธมิตรป้องกันร่วม',
  RESOURCE_SHARING: 'ข้อตกลงแบ่งปันทรัพยากร',
  KNOWLEDGE_EXCHANGE: 'ข้อตกลงแลกเปลี่ยนความรู้และงานวิจัย',
  JOINT_GATE_GOVERNANCE: 'ข้อตกลงจัดการเกตร่วมกันระหว่างประเทศ',
  HUMANITARIAN_AID: 'ข้อตกลงช่วยเหลือด้านมนุษยธรรม',
  PEACE_TREATY: 'สนธิสัญญาสันติภาพ'
};

export const CONFLICT_STATUS_LABELS_TH: Record<string, string> = {
  STABLE: 'สงบปกติ',
  DISPUTE: 'เกิดข้อพิพาท',
  TENSE: 'ตึงเครียดเพิ่มขึ้น',
  DIPLOMATIC_CRISIS: 'วิกฤตทางการทูต',
  ARMED_CONFLICT: 'การปะทะชายแดน',
  WAR: 'ภาวะสงครามเต็มรูปแบบ',
  CEASEFIRE: 'หยุดยิงชั่วคราว',
  PEACE_NEGOTIATION: 'กำลังเจรจาสันติภาพ',
  SETTLED: 'ยุติข้อพิพาทแล้ว',
  UNRESOLVED: 'ข้อพิพาทค้างคา'
};

export const CRISIS_STATUS_LABELS_TH: Record<string, string> = {
  DORMANT: 'ยังไม่แสดงผลชัดเจน',
  EMERGING: 'เริ่มตรวจพบความผิดปกติ',
  ESCALATING: 'กำลังทวีความรุนแรง',
  CRITICAL: 'วิกฤตขั้นรุนแรง',
  CONTAINED: 'ควบคุมสถานการณ์ได้บางส่วน',
  RESOLVING: 'กำลังแก้ไข',
  RESOLVED: 'คลี่คลายแล้ว',
  FAILED_RESPONSE: 'การรับมือไม่สำเร็จ',
  RECOVERY: 'อยู่ในช่วงฟื้นฟู'
};

export function buildInitialPoliticalEntities(
  worldType: WorldType,
  firstGateOpened: boolean
): Record<string, PoliticalEntity> {
  if (worldType === 'isekai') {
    const list: PoliticalEntity[] = [
      {
        id: 'ent_isekai_eldora',
        worldType: 'isekai',
        nameTh: 'ราชอาณาจักรเอลโดรา',
        entityType: 'SOVEREIGN_STATE',
        governmentType: 'MONARCHY',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'ราชสำนักโซลาริส',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: 'org_isekai_crown_eldora',
        linkedFactionId: 'fac_isekai_crown',
        controlledRegionIds: ['reg_isekai_solaris', 'reg_isekai_aurea_plains'],
        claimedRegionIds: ['reg_isekai_solaris', 'reg_isekai_aurea_plains'],
        capitalRegionId: 'reg_isekai_solaris',
        treasuryAccountId: 'fac_isekai_crown',
        reserveTreasury: 8500,
        legalFrameworkThai: 'กฎมณเฑียรบาลศิลาดาราและธรรมนูญราชอาณาจักร',
        politicalGoals: [
          {
            goalId: 'goal_eldora_1',
            titleThai: 'รักษาเสถียรภาพชายแดนและเส้นทางเสบียงออร์เรีย',
            category: 'SECURITY',
            priority: 82,
            progressPct: 45,
            targetRegionId: 'reg_isekai_aurea_plains',
            status: 'ACTIVE'
          },
          {
            goalId: 'goal_eldora_2',
            titleThai: 'ส่งเสริมการค้าศิลาเวทกับสหพันธรัฐซิลแวน',
            category: 'TRADE',
            priority: 74,
            progressPct: 50,
            targetEntityId: 'ent_isekai_sylvan',
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'BALANCED',
        activePolicyIds: ['pol_crown_border_watch'],
        legitimacy: 78,
        publicConfidence: 74,
        institutionalStability: 76,
        diplomaticInfluence: 80,
        militaryReadiness: 74,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_valeria',
        worldType: 'isekai',
        nameTh: 'จักรวรรดิวาเลเรียเหนือ',
        entityType: 'SOVEREIGN_STATE',
        governmentType: 'MONARCHY',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภาจักรวรรดิวาเลเรีย',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: 'org_isekai_valeria_empire',
        linkedFactionId: 'fac_isekai_valeria',
        controlledRegionIds: ['reg_isekai_valeria_fortress'],
        claimedRegionIds: ['reg_isekai_valeria_fortress', 'reg_isekai_aurea_plains'],
        capitalRegionId: 'reg_isekai_valeria_fortress',
        treasuryAccountId: 'fac_isekai_valeria',
        reserveTreasury: 7200,
        legalFrameworkThai: 'ธรรมนูญเหล็กแห่งขุนพลและเหมืองแร่วาเลเรีย',
        politicalGoals: [
          {
            goalId: 'goal_valeria_1',
            titleThai: 'รับประกันเส้นทางนำเข้าเสบียงอาหารจากที่ราบใต้',
            category: 'RESOURCES',
            priority: 84,
            progressPct: 35,
            targetRegionId: 'reg_isekai_aurea_plains',
            status: 'ACTIVE'
          },
          {
            goalId: 'goal_valeria_2',
            titleThai: 'ขยายอิทธิพลการค้าแร่มิธริลข้ามทวีป',
            category: 'TRADE',
            priority: 70,
            progressPct: 40,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'DEFENSIVE',
        activePolicyIds: ['pol_valeria_iron_discipline'],
        legitimacy: 72,
        publicConfidence: 68,
        institutionalStability: 70,
        diplomaticInfluence: 70,
        militaryReadiness: 84,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_sylvan',
        worldType: 'isekai',
        nameTh: 'สหพันธรัฐนครการค้าซิลแวน',
        entityType: 'SOVEREIGN_STATE',
        governmentType: 'KINGDOM_CONFEDERATION',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภาการค้าซิลแวน',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: 'org_isekai_sylvan_trade',
        linkedFactionId: 'fac_isekai_sylvan_republic',
        controlledRegionIds: ['reg_isekai_sylvan_port'],
        claimedRegionIds: ['reg_isekai_sylvan_port'],
        capitalRegionId: 'reg_isekai_sylvan_port',
        treasuryAccountId: 'fac_isekai_sylvan_republic',
        reserveTreasury: 9600,
        legalFrameworkThai: 'กฎบัตรการพาณิชย์เสรีและสภาเรือเหาะซิลแวน',
        politicalGoals: [
          {
            goalId: 'goal_sylvan_1',
            titleThai: 'รักษาสันติภาพและเปิดเสรีเส้นทางเรือเหาะทั่วทวีป',
            category: 'TRADE',
            priority: 88,
            progressPct: 60,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'ECONOMIC',
        activePolicyIds: ['pol_sylvan_free_ports'],
        legitimacy: 80,
        publicConfidence: 82,
        institutionalStability: 79,
        diplomaticInfluence: 78,
        militaryReadiness: 56,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_aurea_council',
        worldType: 'isekai',
        nameTh: 'สภาขุนนางเกษตรกรรมออร์เรีย',
        entityType: 'REGIONAL_GOVERNMENT',
        governmentType: 'NOBLE_COUNCIL',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'คณะผู้แทนออร์เรีย',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: null,
        linkedFactionId: null,
        controlledRegionIds: [],
        claimedRegionIds: ['reg_isekai_aurea_plains'],
        capitalRegionId: 'reg_isekai_aurea_plains',
        treasuryAccountId: 'reserve_ent_isekai_aurea_council',
        reserveTreasury: 4200,
        legalFrameworkThai: 'ข้อบังคับสภาที่ดินและคลังธัญพืชออร์เรีย',
        politicalGoals: [
          {
            goalId: 'goal_aurea_1',
            titleThai: 'ปกป้องผืนนาและเสถียรภาพราคาเสบียงในภูมิภาค',
            category: 'STABILITY',
            priority: 80,
            progressPct: 50,
            targetRegionId: 'reg_isekai_aurea_plains',
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'PUBLIC_WELFARE',
        activePolicyIds: [],
        legitimacy: 70,
        publicConfidence: 72,
        institutionalStability: 71,
        diplomaticInfluence: 52,
        militaryReadiness: 48,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_free_marches',
        worldType: 'isekai',
        nameTh: 'สหพันธ์นครอิสระชายแดนเหนือ',
        entityType: 'SOVEREIGN_STATE',
        governmentType: 'AUTONOMOUS_MARCH',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภาผู้พิทักษ์ชายแดน',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: null,
        linkedFactionId: null,
        controlledRegionIds: [],
        claimedRegionIds: ['reg_isekai_valeria_fortress'],
        capitalRegionId: null,
        treasuryAccountId: 'reserve_ent_isekai_free_marches',
        reserveTreasury: 3900,
        legalFrameworkThai: 'กฎบัตรนครอิสระและกติกาป้องกันตนเอง',
        politicalGoals: [
          {
            goalId: 'goal_marches_1',
            titleThai: 'รักษาความเป็นกลางและสิทธิผ่านทางคาราวาน',
            category: 'ALLIANCE',
            priority: 76,
            progressPct: 45,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'DIPLOMATIC',
        activePolicyIds: [],
        legitimacy: 68,
        publicConfidence: 70,
        institutionalStability: 66,
        diplomaticInfluence: 56,
        militaryReadiness: 62,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_solaris_city',
        worldType: 'isekai',
        nameTh: 'สภานครหลวงโซลาริส',
        entityType: 'CITY_GOVERNMENT',
        governmentType: 'CITY_STATE',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'คณะเทศมนตรีโซลาริส',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: null,
        linkedFactionId: null,
        controlledRegionIds: [],
        claimedRegionIds: [],
        capitalRegionId: 'reg_isekai_solaris',
        treasuryAccountId: 'reserve_ent_isekai_solaris_city',
        reserveTreasury: 5100,
        legalFrameworkThai: 'เทศบัญญัตินครหลวงและการจัดระเบียบตลาด',
        politicalGoals: [
          {
            goalId: 'goal_solaris_1',
            titleThai: 'ยกระดับโครงสร้างพื้นฐานและความปลอดภัยพลเรือน',
            category: 'STABILITY',
            priority: 78,
            progressPct: 55,
            targetRegionId: 'reg_isekai_solaris',
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'PUBLIC_WELFARE',
        activePolicyIds: [],
        legitimacy: 75,
        publicConfidence: 77,
        institutionalStability: 78,
        diplomaticInfluence: 55,
        militaryReadiness: 50,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_adv_guild',
        worldType: 'isekai',
        nameTh: 'สมาคมนักผจญภัยเสรีเอลโดรา',
        entityType: 'GUILD_COALITION',
        governmentType: 'REGIONAL_ADMINISTRATION',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภากิลด์นักผจญภัย',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: 'org_isekai_adventurer_guild',
        linkedFactionId: 'fac_isekai_adventurer_guild',
        controlledRegionIds: [],
        claimedRegionIds: [],
        capitalRegionId: 'reg_isekai_solaris',
        treasuryAccountId: 'fac_isekai_adventurer_guild',
        reserveTreasury: 6400,
        legalFrameworkThai: 'กฎระเบียบนักผจญภัยข้ามอาณาจักร (ไม่มีอำนาจอธิปไตยเหนือดินแดน)',
        politicalGoals: [
          {
            goalId: 'goal_advguild_1',
            titleThai: 'ลดภัยคุกคามสัตว์อสูรและรักษาความเป็นกลางทางการเมือง',
            category: 'SECURITY',
            priority: 82,
            progressPct: 50,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'DEFENSIVE',
        activePolicyIds: [],
        legitimacy: 76,
        publicConfidence: 80,
        institutionalStability: 76,
        diplomaticInfluence: 68,
        militaryReadiness: 72,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_arcane_tower',
        worldType: 'isekai',
        nameTh: 'สภาหอคอยมหาปราชญ์ศิลาดารา',
        entityType: 'RELIGIOUS_OR_MAGICAL_INSTITUTION',
        governmentType: 'MAGE_COUNCIL',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภาจอมเวทศิลาดารา',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: 'org_isekai_arcane_tower',
        linkedFactionId: 'fac_isekai_arcane_tower',
        controlledRegionIds: [],
        claimedRegionIds: [],
        capitalRegionId: 'reg_isekai_solaris',
        treasuryAccountId: 'fac_isekai_arcane_tower',
        reserveTreasury: 7000,
        legalFrameworkThai: 'จรรยาบรรณการวิจัยมนตราและข้อตกลงคุ้มครองวงจรเวท',
        politicalGoals: [
          {
            goalId: 'goal_arcane_1',
            titleThai: 'เฝ้าระวังความผันผวนของชีพจรมานาและถ่ายทอดวิทยาการ',
            category: 'RESEARCH',
            priority: 86,
            progressPct: 45,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'RESEARCH',
        activePolicyIds: [],
        legitimacy: 78,
        publicConfidence: 72,
        institutionalStability: 82,
        diplomaticInfluence: 70,
        militaryReadiness: 64,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      },
      {
        id: 'ent_isekai_shadow_cult',
        worldType: 'isekai',
        nameTh: 'ภาคีทมิฬแห่งหุบเหวอสูร',
        entityType: 'INDEPENDENT_FACTION',
        governmentType: 'AUTONOMOUS_MARCH',
        foundingWorldMonth: 0,
        leaderNpcId: null,
        leaderNpcName: 'สภาเงาหุบเหว',
        leaderStartMonth: 0,
        leaderHistory: [],
        governingOrganizationId: null,
        linkedFactionId: 'fac_isekai_shadow_abyss',
        controlledRegionIds: [],
        claimedRegionIds: [],
        capitalRegionId: null,
        treasuryAccountId: 'fac_isekai_shadow_abyss',
        reserveTreasury: 3200,
        legalFrameworkThai: 'กติกาลับของภาคีนอกกฎหมาย',
        politicalGoals: [
          {
            goalId: 'goal_shadow_1',
            titleThai: 'แสวงหาผลึกโบราณและบั่นทอนความร่วมมือระหว่างอาณาจักร',
            category: 'RESOURCES',
            priority: 75,
            progressPct: 25,
            status: 'ACTIVE'
          }
        ],
        strategicDirection: 'DEFENSIVE',
        activePolicyIds: [],
        legitimacy: 22,
        publicConfidence: 15,
        institutionalStability: 46,
        diplomaticInfluence: 25,
        militaryReadiness: 52,
        status: 'ACTIVE',
        lastAutonomousActionMonth: -1,
        historicalRecordIds: []
      }
    ];
    return Object.fromEntries(list.map((e) => [e.id, e]));
  }

  // HUNTER WORLD: Pre-Gate sovereign nations & civilian institutions + Post-First-Gate Hunter authorities
  const list: PoliticalEntity[] = [
    {
      id: 'ent_hunter_east_asia_fed',
      worldType: 'hunter',
      nameTh: 'สหพันธรัฐเอเชียตะวันออก',
      entityType: 'SOVEREIGN_STATE',
      governmentType: 'CIVILIAN_REPUBLIC',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'คณะรัฐมนตรีสหพันธรัฐ',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: ['reg_hunter_neo_bangkok', 'reg_hunter_east_bay'],
      claimedRegionIds: ['reg_hunter_neo_bangkok', 'reg_hunter_east_bay'],
      capitalRegionId: 'reg_hunter_neo_bangkok',
      treasuryAccountId: 'reserve_ent_hunter_east_asia_fed',
      reserveTreasury: 14500,
      legalFrameworkThai: 'รัฐธรรมนูญพลเรือนและกฎหมายความมั่นคงแห่งชาติ',
      politicalGoals: [
        {
          goalId: 'goal_eaf_1',
          titleThai: 'รักษาเสถียรภาพเศรษฐกิจมหานครและความปลอดภัยพลเรือน',
          category: 'STABILITY',
          priority: 85,
          progressPct: 60,
          targetRegionId: 'reg_hunter_neo_bangkok',
          status: 'ACTIVE'
        },
        {
          goalId: 'goal_eaf_2',
          titleThai: 'ขยายความร่วมมือการค้าท่าเรือกับสหภาพแปซิฟิก',
          category: 'TRADE',
          priority: 76,
          progressPct: 50,
          targetEntityId: 'ent_hunter_pacific_union',
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'BALANCED',
      activePolicyIds: ['pol_eaf_civilian_grid'],
      legitimacy: 84,
      publicConfidence: 78,
      institutionalStability: 82,
      diplomaticInfluence: 82,
      militaryReadiness: 76,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_nord_industrial',
      worldType: 'hunter',
      nameTh: 'สาธารณรัฐอุตสาหกรรมเหนือ',
      entityType: 'SOVEREIGN_STATE',
      governmentType: 'PARLIAMENTARY_STATE',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'สภาผู้แทนอุตสาหกรรมเหนือ',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: 'org_hunter_nova_corp',
      linkedFactionId: 'fac_hunter_nova_corp',
      controlledRegionIds: ['reg_hunter_cyber_north'],
      claimedRegionIds: ['reg_hunter_cyber_north'],
      capitalRegionId: 'reg_hunter_cyber_north',
      treasuryAccountId: 'fac_hunter_nova_corp',
      reserveTreasury: 12800,
      legalFrameworkThai: 'พระราชบัญญัติอุตสาหกรรม เทคโนโลยี และพลังงานสะอาด',
      politicalGoals: [
        {
          goalId: 'goal_nord_1',
          titleThai: 'พัฒนาอุตสาหกรรมพลังงานและโครงข่ายการผลิตขั้นสูง',
          category: 'RESEARCH',
          priority: 86,
          progressPct: 55,
          targetRegionId: 'reg_hunter_cyber_north',
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'RESEARCH',
      activePolicyIds: ['pol_nord_tech_grant'],
      legitimacy: 79,
      publicConfidence: 75,
      institutionalStability: 80,
      diplomaticInfluence: 76,
      militaryReadiness: 70,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_west_frontier',
      worldType: 'hunter',
      nameTh: 'เขตปกครองทรัพยากรตะวันตก',
      entityType: 'REGIONAL_GOVERNMENT',
      governmentType: 'REGIONAL_ADMINISTRATION',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'สภาบริหารเขตตะวันตก',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: ['reg_hunter_west_ether_valley'],
      claimedRegionIds: ['reg_hunter_west_ether_valley'],
      capitalRegionId: 'reg_hunter_west_ether_valley',
      treasuryAccountId: 'reserve_ent_hunter_west_frontier',
      reserveTreasury: 7400,
      legalFrameworkThai: 'ระเบียบบริหารเขตเหมืองแร่และพลังงานส่วนภูมิภาค',
      politicalGoals: [
        {
          goalId: 'goal_west_1',
          titleThai: 'ยกระดับโครงสร้างพื้นฐานคมนาคมและรายได้ภูมิภาค',
          category: 'RESOURCES',
          priority: 80,
          progressPct: 40,
          targetRegionId: 'reg_hunter_west_ether_valley',
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'ECONOMIC',
      activePolicyIds: [],
      legitimacy: 71,
      publicConfidence: 69,
      institutionalStability: 70,
      diplomaticInfluence: 58,
      militaryReadiness: 62,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_pacific_union',
      worldType: 'hunter',
      nameTh: 'สหภาพพาณิชย์แปซิฟิกตะวันออก',
      entityType: 'SOVEREIGN_STATE',
      governmentType: 'PARLIAMENTARY_STATE',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'สภาการค้าแปซิฟิก',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: null,
      treasuryAccountId: 'reserve_ent_hunter_pacific_union',
      reserveTreasury: 13200,
      legalFrameworkThai: 'กฎบัตรการเดินเรือและการค้าระหว่างประเทศ',
      politicalGoals: [
        {
          goalId: 'goal_pacific_1',
          titleThai: 'รักษาความปลอดภัยเส้นทางเดินเรือและการค้าท่าเรืออ่าวตะวันออก',
          category: 'TRADE',
          priority: 84,
          progressPct: 55,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'ECONOMIC',
      activePolicyIds: [],
      legitimacy: 82,
      publicConfidence: 79,
      institutionalStability: 81,
      diplomaticInfluence: 80,
      militaryReadiness: 72,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_euro_accord',
      worldType: 'hunter',
      nameTh: 'สหพันธ์รัฐแอตแลนติก-ยูเรเซีย',
      entityType: 'SOVEREIGN_STATE',
      governmentType: 'CIVILIAN_REPUBLIC',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'คณะกรรมาธิการสหพันธ์',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: null,
      treasuryAccountId: 'reserve_ent_hunter_euro_accord',
      reserveTreasury: 13800,
      legalFrameworkThai: 'สนธิสัญญาสหพันธ์รัฐและมาตรฐานวิจัยร่วม',
      politicalGoals: [
        {
          goalId: 'goal_euro_1',
          titleThai: 'สร้างมาตรฐานวิจัยวิทยาศาสตร์และความมั่นคงสากล',
          category: 'RESEARCH',
          priority: 78,
          progressPct: 50,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'DIPLOMATIC',
      activePolicyIds: [],
      legitimacy: 83,
      publicConfidence: 77,
      institutionalStability: 82,
      diplomaticInfluence: 84,
      militaryReadiness: 75,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_global_research',
      worldType: 'hunter',
      nameTh: 'องค์กรวิจัยวิทยาศาสตร์และพลังงานสากล',
      entityType: 'INTERNATIONAL_ORGANIZATION',
      governmentType: 'INTERNATIONAL_COOPERATION_COUNCIL',
      foundingWorldMonth: 0,
      leaderNpcId: null,
      leaderNpcName: 'คณะกรรมการวิทยาศาสตร์สากล',
      leaderStartMonth: 0,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: 'reg_hunter_neo_bangkok',
      treasuryAccountId: 'reserve_ent_hunter_global_research',
      reserveTreasury: 8800,
      legalFrameworkThai: 'กติกาแลกเปลี่ยนองค์ความรู้และมาตรฐานความปลอดภัยสากล',
      politicalGoals: [
        {
          goalId: 'goal_grs_1',
          titleThai: 'เชื่อมโยงโครงการวิจัยพลเรือนและรับมือภัยพิบัติข้ามชาติ',
          category: 'RESEARCH',
          priority: 82,
          progressPct: 50,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'RESEARCH',
      activePolicyIds: [],
      legitimacy: 80,
      publicConfidence: 82,
      institutionalStability: 84,
      diplomaticInfluence: 74,
      militaryReadiness: 35,
      status: 'ACTIVE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    // STRICTLY POST-FIRST-GATE ENTITIES (INACTIVE_PRE_GATE before First Gate!)
    {
      id: 'ent_hunter_gate_authority',
      worldType: 'hunter',
      nameTh: 'สมาคมฮันเตอร์และควบคุมเกตแห่งชาติ',
      entityType: 'INTERNATIONAL_ORGANIZATION',
      governmentType: 'HUNTER_REGULATORY_AUTHORITY',
      foundingWorldMonth: 144,
      leaderNpcId: null,
      leaderNpcName: 'คณะกรรมการสมาคมฮันเตอร์',
      leaderStartMonth: 144,
      leaderHistory: [],
      governingOrganizationId: 'org_hunter_association',
      linkedFactionId: 'fac_hunter_association',
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: 'reg_hunter_neo_bangkok',
      treasuryAccountId: 'fac_hunter_association',
      reserveTreasury: 9500,
      legalFrameworkThai: 'พระราชบัญญัติใบอนุญาตฮันเตอร์และมาตรฐานประเมินความเสี่ยงเกต',
      politicalGoals: [
        {
          goalId: 'goal_gateauth_1',
          titleThai: 'จัดทำมาตรฐานประเมินระดับเกตและป้องกันดันเจี้ยนเบรก',
          category: 'GATE_GOVERNANCE',
          priority: 92,
          progressPct: 25,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'DEFENSIVE',
      activePolicyIds: [],
      legitimacy: 78,
      publicConfidence: 74,
      institutionalStability: 80,
      diplomaticInfluence: 78,
      militaryReadiness: 78,
      requiresPostFirstGate: true,
      status: firstGateOpened ? 'ACTIVE' : 'INACTIVE_PRE_GATE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_aegis_coalition',
      worldType: 'hunter',
      nameTh: 'พันธมิตรกิลด์แนวหน้าอีจิส-ไททัน',
      entityType: 'GUILD_COALITION',
      governmentType: 'REGIONAL_ADMINISTRATION',
      foundingWorldMonth: 144,
      leaderNpcId: null,
      leaderNpcName: 'สภากิลด์แนวหน้า',
      leaderStartMonth: 144,
      leaderHistory: [],
      governingOrganizationId: 'org_hunter_aegis_guild',
      linkedFactionId: 'fac_hunter_aegis_guild',
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: 'reg_hunter_neo_bangkok',
      treasuryAccountId: 'fac_hunter_aegis_guild',
      reserveTreasury: 8200,
      legalFrameworkThai: 'ข้อตกลงปฏิบัติภารกิจเรดร่วมภายใต้การกำกับของรัฐบาล (ไม่มีอำนาจอธิปไตย)',
      politicalGoals: [
        {
          goalId: 'goal_aegis_1',
          titleThai: 'ประสานทีมเรดเคลียร์เกตระดับสูงและขยายเครือข่ายสนับสนุน',
          category: 'GATE_GOVERNANCE',
          priority: 86,
          progressPct: 30,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'DEFENSIVE',
      activePolicyIds: [],
      legitimacy: 72,
      publicConfidence: 76,
      institutionalStability: 75,
      diplomaticInfluence: 68,
      militaryReadiness: 84,
      requiresPostFirstGate: true,
      status: firstGateOpened ? 'ACTIVE' : 'INACTIVE_PRE_GATE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    },
    {
      id: 'ent_hunter_intl_gate_council',
      worldType: 'hunter',
      nameTh: 'สภาความร่วมมือเกตระหว่างประเทศ',
      entityType: 'INTERNATIONAL_ORGANIZATION',
      governmentType: 'INTERNATIONAL_COOPERATION_COUNCIL',
      foundingWorldMonth: 144,
      leaderNpcId: null,
      leaderNpcName: 'คณะผู้แทนเกตระหว่างประเทศ',
      leaderStartMonth: 144,
      leaderHistory: [],
      governingOrganizationId: null,
      linkedFactionId: null,
      controlledRegionIds: [],
      claimedRegionIds: [],
      capitalRegionId: null,
      treasuryAccountId: 'reserve_ent_hunter_intl_gate_council',
      reserveTreasury: 9000,
      legalFrameworkThai: 'อนุสัญญาแบ่งปันข้อมูลเกตและการระดมพลช่วยเหลือนานาชาติ',
      politicalGoals: [
        {
          goalId: 'goal_intlgate_1',
          titleThai: 'จัดตั้งเครือข่ายเตือนภัยเกตข้ามพรมแดนและรับรองใบอนุญาตสากล',
          category: 'GATE_GOVERNANCE',
          priority: 88,
          progressPct: 20,
          status: 'ACTIVE'
        }
      ],
      strategicDirection: 'DIPLOMATIC',
      activePolicyIds: [],
      legitimacy: 76,
      publicConfidence: 74,
      institutionalStability: 77,
      diplomaticInfluence: 82,
      militaryReadiness: 68,
      requiresPostFirstGate: true,
      status: firstGateOpened ? 'ACTIVE' : 'INACTIVE_PRE_GATE',
      lastAutonomousActionMonth: -1,
      historicalRecordIds: []
    }
  ];
  return Object.fromEntries(list.map((e) => [e.id, e]));
}

export function buildInitialRegionTerritories(
  worldType: WorldType
): Record<string, RegionTerritorialState> {
  if (worldType === 'isekai') {
    const list: RegionTerritorialState[] = [
      {
        regionId: 'reg_isekai_solaris',
        legalOwnerEntityId: 'ent_isekai_eldora',
        actualControlEntityId: 'ent_isekai_eldora',
        administrationEntityId: 'ent_isekai_solaris_city',
        claimedByEntityIds: ['ent_isekai_eldora'],
        neighborRegionIds: ['reg_isekai_aurea_plains', 'reg_isekai_sylvan_port'],
        infrastructure: 82,
        security: 80,
        publicWelfare: 76,
        warDamage: 0,
        recoveryProgressPct: 100,
        displacedPopulation: 0,
        activeConflictIds: []
      },
      {
        regionId: 'reg_isekai_aurea_plains',
        legalOwnerEntityId: 'ent_isekai_eldora',
        actualControlEntityId: 'ent_isekai_eldora',
        administrationEntityId: 'ent_isekai_aurea_council',
        claimedByEntityIds: ['ent_isekai_eldora', 'ent_isekai_valeria'],
        neighborRegionIds: ['reg_isekai_solaris', 'reg_isekai_valeria_fortress', 'reg_isekai_sylvan_port'],
        infrastructure: 70,
        security: 72,
        publicWelfare: 74,
        warDamage: 0,
        recoveryProgressPct: 100,
        displacedPopulation: 0,
        activeConflictIds: []
      },
      {
        regionId: 'reg_isekai_valeria_fortress',
        legalOwnerEntityId: 'ent_isekai_valeria',
        actualControlEntityId: 'ent_isekai_valeria',
        administrationEntityId: 'ent_isekai_valeria',
        claimedByEntityIds: ['ent_isekai_valeria', 'ent_isekai_free_marches'],
        neighborRegionIds: ['reg_isekai_aurea_plains', 'reg_isekai_sylvan_port'],
        infrastructure: 68,
        security: 76,
        publicWelfare: 65,
        warDamage: 0,
        recoveryProgressPct: 100,
        displacedPopulation: 0,
        activeConflictIds: []
      },
      {
        regionId: 'reg_isekai_sylvan_port',
        legalOwnerEntityId: 'ent_isekai_sylvan',
        actualControlEntityId: 'ent_isekai_sylvan',
        administrationEntityId: 'ent_isekai_sylvan',
        claimedByEntityIds: ['ent_isekai_sylvan'],
        neighborRegionIds: ['reg_isekai_solaris', 'reg_isekai_aurea_plains', 'reg_isekai_valeria_fortress'],
        infrastructure: 86,
        security: 78,
        publicWelfare: 82,
        warDamage: 0,
        recoveryProgressPct: 100,
        displacedPopulation: 0,
        activeConflictIds: []
      }
    ];
    return Object.fromEntries(list.map((r) => [r.regionId, r]));
  }

  const list: RegionTerritorialState[] = [
    {
      regionId: 'reg_hunter_neo_bangkok',
      legalOwnerEntityId: 'ent_hunter_east_asia_fed',
      actualControlEntityId: 'ent_hunter_east_asia_fed',
      administrationEntityId: 'ent_hunter_east_asia_fed',
      claimedByEntityIds: ['ent_hunter_east_asia_fed'],
      neighborRegionIds: ['reg_hunter_cyber_north', 'reg_hunter_east_bay', 'reg_hunter_west_ether_valley'],
      infrastructure: 88,
      security: 85,
      publicWelfare: 82,
      warDamage: 0,
      recoveryProgressPct: 100,
      displacedPopulation: 0,
      activeConflictIds: []
    },
    {
      regionId: 'reg_hunter_cyber_north',
      legalOwnerEntityId: 'ent_hunter_nord_industrial',
      actualControlEntityId: 'ent_hunter_nord_industrial',
      administrationEntityId: 'ent_hunter_nord_industrial',
      claimedByEntityIds: ['ent_hunter_nord_industrial'],
      neighborRegionIds: ['reg_hunter_neo_bangkok', 'reg_hunter_east_bay'],
      infrastructure: 90,
      security: 82,
      publicWelfare: 79,
      warDamage: 0,
      recoveryProgressPct: 100,
      displacedPopulation: 0,
      activeConflictIds: []
    },
    {
      regionId: 'reg_hunter_east_bay',
      legalOwnerEntityId: 'ent_hunter_east_asia_fed',
      actualControlEntityId: 'ent_hunter_east_asia_fed',
      administrationEntityId: 'ent_hunter_east_asia_fed',
      claimedByEntityIds: ['ent_hunter_east_asia_fed'],
      neighborRegionIds: ['reg_hunter_neo_bangkok', 'reg_hunter_cyber_north'],
      infrastructure: 84,
      security: 81,
      publicWelfare: 78,
      warDamage: 0,
      recoveryProgressPct: 100,
      displacedPopulation: 0,
      activeConflictIds: []
    },
    {
      regionId: 'reg_hunter_west_ether_valley',
      legalOwnerEntityId: 'ent_hunter_west_frontier',
      actualControlEntityId: 'ent_hunter_west_frontier',
      administrationEntityId: 'ent_hunter_west_frontier',
      claimedByEntityIds: ['ent_hunter_west_frontier', 'ent_hunter_nord_industrial'],
      neighborRegionIds: ['reg_hunter_neo_bangkok'],
      infrastructure: 66,
      security: 70,
      publicWelfare: 68,
      warDamage: 0,
      recoveryProgressPct: 100,
      displacedPopulation: 0,
      activeConflictIds: []
    }
  ];
  return Object.fromEntries(list.map((r) => [r.regionId, r]));
}

export function buildInitialDiplomaticRelations(
  worldType: WorldType,
  seedOffset = 0
): DiplomaticRelationEdge[] {
  const jitter = (idx: number) => ((seedOffset + idx * 7) % 9) - 4; // Deterministic small seed variance [-4..+4]
  const mkPair = (
    a: string,
    b: string,
    trustAB: number,
    trustBA: number,
    coop: number,
    econDep: number,
    tension: number,
    threatAB: number,
    threatBA: number,
    grievance: number,
    tags: DiplomaticRelationEdge['statusTags'],
    idx: number
  ): DiplomaticRelationEdge[] => [
    {
      fromEntityId: a,
      toEntityId: b,
      trust: Math.max(-100, Math.min(100, trustAB + jitter(idx))),
      cooperation: Math.max(0, Math.min(100, coop)),
      economicDependence: Math.max(0, Math.min(100, econDep)),
      tension: Math.max(0, Math.min(100, tension)),
      threatPerception: Math.max(0, Math.min(100, threatAB)),
      historicalGrievance: Math.max(0, Math.min(100, grievance)),
      diplomaticAccess: Math.max(10, Math.min(100, 65 - Math.round(tension * 0.4))),
      statusTags: [...tags],
      lastInteractionMonth: 0
    },
    {
      fromEntityId: b,
      toEntityId: a,
      trust: Math.max(-100, Math.min(100, trustBA + jitter(idx + 1))),
      cooperation: Math.max(0, Math.min(100, coop)),
      economicDependence: Math.max(0, Math.min(100, Math.max(5, econDep - 5))),
      tension: Math.max(0, Math.min(100, tension)),
      threatPerception: Math.max(0, Math.min(100, threatBA)),
      historicalGrievance: Math.max(0, Math.min(100, grievance)),
      diplomaticAccess: Math.max(10, Math.min(100, 65 - Math.round(tension * 0.4))),
      statusTags: [...tags],
      lastInteractionMonth: 0
    }
  ];

  if (worldType === 'isekai') {
    return [
      ...mkPair('ent_isekai_eldora', 'ent_isekai_valeria', -22, -28, 18, 28, 46, 58, 52, 48, ['RIVAL'], 1),
      ...mkPair('ent_isekai_eldora', 'ent_isekai_sylvan', 54, 48, 68, 65, 12, 10, 14, 6, ['TRADE_PARTNER', 'TREATY_SIGNATORY'], 2),
      ...mkPair('ent_isekai_valeria', 'ent_isekai_sylvan', -6, -12, 34, 42, 26, 22, 36, 18, ['TRADE_PARTNER'], 3),
      ...mkPair('ent_isekai_eldora', 'ent_isekai_free_marches', 24, 18, 44, 30, 18, 15, 24, 12, [], 4),
      ...mkPair('ent_isekai_valeria', 'ent_isekai_free_marches', -15, -30, 22, 32, 38, 28, 55, 36, ['RIVAL'], 5),
      ...mkPair('ent_isekai_eldora', 'ent_isekai_arcane_tower', 62, 56, 72, 48, 8, 8, 12, 4, ['TREATY_SIGNATORY'], 6),
      ...mkPair('ent_isekai_eldora', 'ent_isekai_adv_guild', 58, 54, 70, 52, 10, 10, 10, 5, ['TREATY_SIGNATORY'], 7),
      ...mkPair('ent_isekai_eldora', 'ent_isekai_shadow_cult', -85, -80, 0, 0, 82, 74, 70, 80, ['RIVAL'], 8)
    ];
  }

  return [
    ...mkPair('ent_hunter_east_asia_fed', 'ent_hunter_nord_industrial', 36, 32, 62, 68, 22, 24, 20, 12, ['TRADE_PARTNER'], 1),
    ...mkPair('ent_hunter_east_asia_fed', 'ent_hunter_west_frontier', 28, 20, 54, 58, 26, 18, 30, 16, ['TRADE_PARTNER'], 2),
    ...mkPair('ent_hunter_nord_industrial', 'ent_hunter_west_frontier', -8, -18, 35, 52, 36, 26, 44, 24, ['RIVAL'], 3),
    ...mkPair('ent_hunter_east_asia_fed', 'ent_hunter_pacific_union', 58, 54, 72, 74, 10, 12, 12, 5, ['TRADE_PARTNER', 'TREATY_SIGNATORY'], 4),
    ...mkPair('ent_hunter_east_asia_fed', 'ent_hunter_euro_accord', 46, 44, 60, 48, 14, 14, 15, 8, ['TRADE_PARTNER'], 5),
    ...mkPair('ent_hunter_pacific_union', 'ent_hunter_euro_accord', 52, 50, 66, 56, 12, 12, 12, 6, ['TRADE_PARTNER'], 6),
    ...mkPair('ent_hunter_east_asia_fed', 'ent_hunter_global_research', 64, 62, 78, 40, 6, 5, 5, 0, ['TREATY_SIGNATORY'], 7)
  ];
}
