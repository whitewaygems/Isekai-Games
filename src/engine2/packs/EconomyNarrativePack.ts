import {
  AdaptiveStoryLengthTier,
  CompositionGrammarElementType,
  NarrativePriorityTier,
  NarrativeStoryletArchetype2,
  StoryArcHorizon,
  StoryArcScope,
  StoryArcStateDef,
  StoryArcTemplate2,
} from '../types';
import { NarrativeContentRegistry2 } from './InfiniteNarrativeContentPack';

// =========================================================================
// 1. 36 LONG-TERM ECONOMIC STORY ARCS (Section 46: 12 COMMON + 12 ISEKAI + 12 HUNTER)
// =========================================================================

interface EconArcSeed {
  id: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  horizon: StoryArcHorizon;
  defaultScope: StoryArcScope;
  titleTh: string;
  summaryTh: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  entryRequirements: string[];
  approaches: string[];
  approachLabelsTh: string[];
  resolutions: string[];
  stageLabelsTh: string[];
  terminationConditions: string[];
}

const ECON_ARC_SEEDS_36: EconArcSeed[] = [
  // COMMON — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_econ_com_01_salary_security',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การสร้างความมั่นคงจากรายได้ประจำ',
    summaryTh: 'วางแผนเงินเดือน ค่าครองชีพ และบัญชีเงินสำรองฉุกเฉินเพื่อความมั่นคงของตนเองและครอบครัว',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['age_at_least_18'],
    approaches: ['budget_discipline', 'skill_upgrade', 'steady_deposit'],
    approachLabelsTh: ['จัดงบประมาณครัวเรือนและลดรายจ่ายฟุ่มเฟือย', 'พัฒนาทักษะอาชีพเพื่อเลื่อนตำแหน่ง', 'ฝากเงินออมสม่ำเสมอทุกเดือน'],
    resolutions: ['STABLE_HOUSEHOLD', 'MODEST_SECURITY', 'TIGHT_BUDGET'],
    stageLabelsTh: ['รับเงินเดือนจริงงวดแรก', 'จัดทำงบดุลส่วนตัวและครัวเรือน', 'สะสมเงินสำรองครบ 6 เดือน', 'รับมือค่าครองชีพที่เปลี่ยนแปลง', 'รักษาสมดุลรายได้และคุณภาพชีวิต', 'บรรลุความมั่นคงทางการเงินพื้นฐาน'],
    terminationConditions: ['salary_security_reached'],
  },
  {
    id: 'arc_econ_com_02_saving_life_goals',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การออมเพื่อเป้าหมายชีวิต',
    summaryTh: 'ตั้งเป้าหมายการเงินจริง เช่น ทุนการศึกษา ที่อยู่อาศัย หรือเงินสำรอง และออมเงินจากรายได้ที่ตรวจสอบได้',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['age_at_least_16'],
    approaches: ['deposit_account', 'expense_trim', 'family_coop'],
    approachLabelsTh: ['ฝากเงินในบัญชีออมทรัพย์รับดอกเบี้ยจริง', 'ควบคุมค่าใช้จ่ายตามระดับการครองชีพ', 'วางแผนออมร่วมกับครอบครัวอย่างโปร่งใส'],
    resolutions: ['GOAL_ACHIEVED', 'REVISED_GOAL', 'STEADY_SAVER'],
    stageLabelsTh: ['กำหนดเป้าหมายการเงินที่เป็นรูปธรรม', 'แยกบัญชีเงินออมออกจากเงินใช้จ่าย', 'ติดตามความคืบหน้าจากงบการเงินจริง', 'ปรับแผนเมื่อมีเหตุการณ์ไม่คาดคิด', 'สะสมเงินทุนใกล้ครบตามเป้าหมาย', 'นำเงินออมไปใช้บรรลุเป้าหมายชีวิต'],
    terminationConditions: ['financial_goal_completed'],
  },
  {
    id: 'arc_econ_com_03_employee_to_founder',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'จากพนักงานสู่เจ้าของกิจการ',
    summaryTh: 'สะสมประสบการณ์ อาชีพ และเงินทุนตั้งต้นจนพร้อมจดทะเบียนก่อตั้งกิจการของตนเองตามกฎหมาย',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['age_at_least_18'],
    approaches: ['self_funded', 'partner_capital', 'business_loan'],
    approachLabelsTh: ['ใช้เงินออมส่วนตัวเป็นทุนจดทะเบียน', 'ชวนเพื่อนร่วมงานลงขันตามสัดส่วนหุ้น', 'ยื่นขอสินเชื่อธุรกิจโดยมีแผนการเงินจริง'],
    resolutions: ['INDEPENDENT_FOUNDER', 'SMALL_OWNER', 'RETURN_TO_CAREER'],
    stageLabelsTh: ['เก็บประสบการณ์ในอุตสาหกรรมจริง', 'ศึกษาต้นทุน วัตถุดิบ และความต้องการตลาด', 'เตรียมทุนจดทะเบียนและแยกบัญชีบริษัท', 'เริ่มเปิดดำเนินการและทำสัญญาลูกจ้าง', 'ผ่านช่วงขาดทุนเริ่มต้นสู่กระแสเงินสดเป็นบวก', 'ยืนหยัดในฐานะเจ้าของกิจการเต็มตัว'],
    terminationConditions: ['founder_transition_complete'],
  },
  {
    id: 'arc_econ_com_04_first_shop',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างร้านค้าแห่งแรก',
    summaryTh: 'จัดซื้อสินค้าคงคลัง บริหารราคาขายตามอุปสงค์ท้องถิ่น และสร้างความไว้วางใจแก่ลูกค้าในชุมชน',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['age_at_least_18'],
    approaches: ['local_trust', 'cost_leader', 'curated_quality'],
    approachLabelsTh: ['เน้นบริการและสินค้าที่ชุมชนต้องการจริง', 'บริหารต้นทุนจัดซื้อและสต็อกอย่างรัดกุม', 'คัดสรรสินค้าคุณภาพสูงจากผู้ผลิตโดยตรง'],
    resolutions: ['BELOVED_LOCAL_SHOP', 'STEADY_STORE', 'CLOSED_WITH_LESSONS'],
    stageLabelsTh: ['จัดหาทำเลและสินค้าคงคลังชุดแรก', 'เปิดขายและบันทึกรายรับ-ต้นทุนจริง', 'ปรับการสั่งซื้อตามยอดขายจริง', 'รับมือคู่แข่งและราคาต้นทุนผันผวน', 'สร้างฐานลูกค้าประจำและชื่อเสียงร้าน', 'กิจการมีกำไรสุทธิและเงินสดหมุนเวียนมั่นคง'],
    terminationConditions: ['first_shop_established'],
  },
  {
    id: 'arc_econ_com_05_old_friend_venture',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การร่วมธุรกิจกับเพื่อนเก่า',
    summaryTh: 'ร่วมลงทุนและแบ่งสัดส่วนความเป็นเจ้าของกับเพื่อนวัยเด็กพร้อมกติกาธรรมาภิบาลที่โปร่งใส',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['age_at_least_18'],
    approaches: ['equal_partnership', 'silent_investor', 'active_co_founder'],
    approachLabelsTh: ['แบ่งหุ้นและอำนาจบริหารอย่างชัดเจนตามสัญญา', 'ร่วมลงเงินทุนโดยให้เพื่อนบริหารตามงบ', 'ร่วมกันบริหารสายการผลิตและตลาด'],
    resolutions: ['ENDURING_PARTNERSHIP', 'FRIENDLY_BUYOUT', 'DISSOLVED_VENTURE'],
    stageLabelsTh: ['รับฟังข้อเสนอธุรกิจและตรวจสอบงบจริง', 'ตกลงสัดส่วนหุ้นและขอบเขตอำนาจ', 'โอนเงินทุนเข้าบัญชีบริษัทอย่างถูกต้อง', 'ฝ่าฟันความท้าทายด้านยอดขายและต้นทุน', 'เจรจาแบ่งปันผลหรือขยายกิจการร่วมกัน', 'พิสูจน์มิตรภาพและความซื่อสัตย์ทางธุรกิจ'],
    terminationConditions: ['partnership_resolved'],
  },
  {
    id: 'arc_econ_com_06_product_development',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การพัฒนาผลิตภัณฑ์ใหม่',
    summaryTh: 'สำรวจความต้องการจริง พัฒนาต้นแบบ ทดสอบคุณภาพ ควบคุมต้นทุน และนำออกจำหน่ายสู่ตลาด',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['age_at_least_18'],
    approaches: ['quality_testing', 'cost_engineering', 'ip_registration'],
    approachLabelsTh: ['ทดสอบคุณภาพและความทนทานก่อนขายจริง', 'ออกแบบสูตรการผลิตให้ประหยัดวัตถุดิบ', 'จดทะเบียนแบบแปลนและสิทธิ์ในผลงาน'],
    resolutions: ['MARKET_HIT_PRODUCT', 'NICHE_PRODUCT', 'DISCONTINUED_LINE'],
    stageLabelsTh: ['วิเคราะห์ปัญหาและความต้องการของผู้บริโภค', 'จัดสรรงบวิจัยและสร้างต้นแบบจริง', 'ทดสอบคุณภาพและปรับปรุงสูตรการผลิต', 'จัดหาวัตถุดิบและเริ่มผลิตล็อตแรก', 'เปิดตัวสู่ตลาดและรับฟังผลตอบรับจริง', 'พัฒนาสายผลิตภัณฑ์อย่างต่อเนื่อง'],
    terminationConditions: ['product_launched'],
  },
  {
    id: 'arc_econ_com_07_sustainable_expansion',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การขยายกิจการอย่างยั่งยืน',
    summaryTh: 'ขยายกำลังการผลิต จ้างงานเพิ่ม และเชื่อมโยงตลาดภูมิภาคโดยไม่ก่อหนี้เกินกำลังกระแสเงินสด',
    minAgeMonths: 240, maxAgeMonths: 1020, entryRequirements: ['age_at_least_20'],
    approaches: ['retained_earnings', 'regional_supply_chain', 'subsidiary_group'],
    approachLabelsTh: ['ใช้กำไรสะสมลงทุนขยายโรงงานอย่างรอบคอบ', 'สร้างเครือข่ายผู้จัดหาและขนส่งข้ามเมือง', 'จัดตั้งบริษัทในเครือพร้อมงบการเงินรวม'],
    resolutions: ['REGIONAL_ENTERPRISE', 'SOLID_MIDSIZE', 'CONTROLLED_DOWNSIZE'],
    stageLabelsTh: ['ประเมินกำลังการผลิตและกระแสเงินสดจริง', 'วางแผนขยายโรงงานและจัดหาแรงงานเพิ่ม', 'ลงทุนเครื่องจักรและเชื่อมเส้นทางขนส่ง', 'บริหารสินค้าคงคลังและสัญญาจัดส่ง', 'ควบคุมอัตราส่วนหนี้สินต่อทุนอย่างปลอดภัย', 'กิจการเติบโตยั่งยืนข้ามวัฏจักรเศรษฐกิจ'],
    terminationConditions: ['expansion_stabilized'],
  },
  {
    id: 'arc_econ_com_08_restart_after_failure',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเริ่มต้นใหม่หลังธุรกิจล้มเหลว',
    summaryTh: 'เผชิญภาวะขาดสภาพคล่อง ปรับโครงสร้างหนี้หรือปิดกิจการอย่างรับผิดชอบ และเริ่มต้นชีวิตหรือธุรกิจใหม่',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['age_at_least_18'],
    approaches: ['debt_restructure', 'asset_liquidation', 'career_retrain'],
    approachLabelsTh: ['เจรจาปรับโครงสร้างหนี้กับเจ้าหนี้ตามจริง', 'ขายทรัพย์สินเพื่อชำระภาระและปิดบัญชีอย่างถูกต้อง', 'กลับไปทำงานประจำและเรียนรู้ทักษะใหม่'],
    resolutions: ['RESILIENT_COMEBACK', 'DEBT_FREE_RESTART', 'QUIET_NEW_CHAPTER'],
    stageLabelsTh: ['ยอมรับปัญหาสภาพคล่องจากงบการเงินจริง', 'หยุดการขาดทุนสะสมและเจรจากับเจ้าหนี้', 'ชำระสะสางสัญญาและคุ้มครองสิทธิ์ลูกจ้าง', 'ทบทวนบทเรียนความผิดพลาดโดยไม่โทษโชค', 'สร้างรายได้และเครดิตใหม่ทีละขั้น', 'กลับมายืนหยัดในเส้นทางชีวิตใหม่อย่างมั่นคง'],
    terminationConditions: ['financial_recovery_complete'],
  },
  {
    id: 'arc_econ_com_09_delegated_management',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การบริหารกิจการผ่านผู้จัดการ',
    summaryTh: 'แต่งตั้งผู้จัดการ NPC ที่มีความสามารถ กำหนดขอบเขตงบประมาณ และติดตามผลผ่านรายงานโดยไม่ต้องจุกจิกทุกเดือน',
    minAgeMonths: 240, maxAgeMonths: 1020, entryRequirements: ['age_at_least_20'],
    approaches: ['strict_budget_cap', 'strategy_alignment', 'quarterly_audit'],
    approachLabelsTh: ['กำหนดเพดานงบประมาณและอำนาจอนุมัติชัดเจน', 'สื่อสารกลยุทธ์และเป้าหมายระยะยาวให้ผู้จัดการ', 'ตรวจสอบงบการเงินและผลงานเป็นรายไตรมาส'],
    resolutions: ['SMOOTH_DELEGATION', 'MANAGER_REPLACEMENT', 'HANDS_ON_RETURN'],
    stageLabelsTh: ['คัดเลือกผู้จัดการจากคุณสมบัติจริง', 'ทำสัญญาจ้างและบันทึกขอบเขตอำนาจ', 'ส่งมอบการดำเนินงานรายเดือนให้ผู้จัดการ', 'ตรวจสอบรายงานกำไรขาดทุนและกระแสเงินสด', 'ปรับกลยุทธ์หรือเพดานงบตามสถานการณ์', 'เจ้าของมีเวลาใช้ชีวิตในมิติอื่นควบคู่กับกิจการ'],
    terminationConditions: ['delegation_established'],
  },
  {
    id: 'arc_econ_com_10_investing_for_future',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การลงทุนเพื่ออนาคต',
    summaryTh: 'จัดสรรเงินออมลงทุนในกิจการ ตราสารหนี้ หรือทรัพย์สินจริง พร้อมรับความเสี่ยงและความผันผวนของตลาด',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['age_at_least_18'],
    approaches: ['diversified_portfolio', 'value_investing', 'bond_income'],
    approachLabelsTh: ['กระจายการลงทุนในหลายอุตสาหกรรมจริง', 'วิเคราะห์งบดุลและมูลค่าพื้นฐานก่อนซื้อหุ้น', 'เน้นตราสารหนี้และเงินฝากความเสี่ยงต่ำ'],
    resolutions: ['PRUDENT_INVESTOR', 'MIXED_RETURNS', 'CONSERVATIVE_REBALANCE'],
    stageLabelsTh: ['ประเมินเงินสดส่วนเกินและระดับความเสี่ยง', 'ศึกษาข้อมูลกิจการที่เปิดเผยจริง', 'เข้าลงทุนและบันทึกต้นทุนถือครองจริง', 'ติดตามผลประกอบการและเงินปันผลตามสิทธิ์', 'รับมือช่วงเศรษฐกิจชะลอตัวโดยไม่ตื่นตระหนก', 'สร้างพอร์ตการลงทุนที่สอดคล้องกับเป้าหมายชีวิต'],
    terminationConditions: ['investment_horizon_reached'],
  },
  {
    id: 'arc_econ_com_11_retirement_planning',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การเตรียมเกษียณ',
    summaryTh: 'สะสมเงินออม เคลียร์หนี้สิน และปรับโครงสร้างสินทรัพย์ให้สร้างกระแสเงินสดรองรับวัยเกษียณ',
    minAgeMonths: 480, maxAgeMonths: 1140, entryRequirements: ['age_at_least_40'],
    approaches: ['debt_clearance', 'passive_dividends', 'family_support_plan'],
    approachLabelsTh: ['ปิดภาระหนี้สินทั้งหมดก่อนเกษียณ', 'ปรับพอร์ตสู่สินทรัพย์ที่จ่ายผลตอบแทนสม่ำเสมอ', 'วางแผนค่าใช้จ่ายสุขภาพและครัวเรือนระยะยาว'],
    resolutions: ['COMFORTABLE_RETIREMENT', 'MODEST_RETIREMENT', 'ADVISORY_ELDER'],
    stageLabelsTh: ['ประเมินค่าใช้จ่ายวัยเกษียณและสุขภาพ', 'ชำระหนี้คงค้างและลดความเสี่ยงพอร์ต', 'โอนงานบริหารประจำให้ผู้จัดการหรือทายาท', 'ตรวจสอบรายได้จากดอกเบี้ยและปันผลจริง', 'ปรับวิถีชีวิตให้เรียบง่ายและมั่นคง', 'ใช้ชีวิตบั้นปลายอย่างสงบและมีอิสระ'],
    terminationConditions: ['retirement_plan_active'],
  },
  {
    id: 'arc_econ_com_12_next_gen_handover',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การส่งต่อธุรกิจให้คนรุ่นใหม่',
    summaryTh: 'เตรียมแผนสืบทอด ฝึกอบรมทายาทหรือผู้บริหาร และจัดทำพินัยกรรมส่งต่อทรัพย์สินและหนี้อย่างเป็นธรรม',
    minAgeMonths: 540, maxAgeMonths: 1140, entryRequirements: ['age_at_least_45'],
    approaches: ['heir_mentorship', 'professional_board', 'fair_estate_split'],
    approachLabelsTh: ['ให้ทายาทฝึกงานจากระดับปฏิบัติการจริง', 'ตั้งคณะกรรมการมืออาชีพดูแลกิจการต่อเนื่อง', 'จัดสรรหุ้นและทรัพย์สินตามกฎหมายอย่างโปร่งใส'],
    resolutions: ['MULTI_GEN_LEGACY', 'PROFESSIONAL_SUCCESSION', 'CLEAN_EXIT'],
    stageLabelsTh: ['ประเมินความพร้อมและความสมัครใจของทายาท', 'แยกทรัพย์สินส่วนตัวออกจากเงินทุนบริษัทชัดเจน', 'ฝึกอบรมการบริหารและธรรมาภิบาลให้รุ่นถัดไป', 'จัดทำเอกสารการโอนสิทธิ์และแผนผู้ปกครอง', 'ถ่ายโอนอำนาจตัดสินใจทีละขั้นตอน', 'กิจการดำเนินต่ออย่างราบรื่นสู่รุ่นถัดไป'],
    terminationConditions: ['succession_ready'],
  },

  // ISEKAI — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_econ_ise_01_border_merchant',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'พ่อค้าแห่งเมืองชายแดน',
    summaryTh: 'ใช้ประโยชน์จากความแตกต่างของราคาและทรัพยากรระหว่างเมืองชายแดนกับเมืองหลวงผ่านการขนส่งจริง',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['caravan_escort', 'price_arbitrage', 'local_supply_contract'],
    approachLabelsTh: ['จ้างหน่วยคุ้มกันลดความเสี่ยงระหว่างทาง', 'เปรียบเทียบอุปสงค์-อุปทานข้ามภูมิภาคจริง', 'ทำสัญญาจัดซื้อระยะยาวกับผู้ผลิตท้องถิ่น'],
    resolutions: ['BORDER_TRADE_MASTER', 'RESPECTED_MERCHANT', 'SETTLED_SHOPKEEPER'],
    stageLabelsTh: ['สำรวจราคาสินค้าและต้นทุนขนส่งสองเมือง', 'จัดซื้อสินค้าล็อตแรกด้วยเงินทุนจริง', 'ส่งขบวนสินค้าผ่านเส้นทางการค้า', 'รับมอบสินค้าปลายทางและขายให้ผู้ซื้อจริง', 'รับมือความล่าช้าและราคาผันผวนตามฤดูกาล', 'สร้างชื่อเสียงในฐานะพ่อค้าผู้เที่ยงตรง'],
    terminationConditions: ['border_trade_established'],
  },
  {
    id: 'arc_econ_ise_02_interkingdom_network',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การสร้างเครือข่ายการค้าต่างอาณาจักร',
    summaryTh: 'เชื่อมเส้นทางขนส่ง คลังสินค้า ข้อตกลงภาษี และคู่ค้าระหว่างหลายอาณาจักร',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['diplomatic_tariff', 'warehouse_hubs', 'merchant_alliance'],
    approachLabelsTh: ['เจรจาข้อตกลงการค้าลดอุปสรรคด่านภาษี', 'ตั้งคลังสินค้าและจุดเปลี่ยนถ่ายระหว่างเมือง', 'ร่วมมือกับหอการค้าท้องถิ่นในหลายอาณาจักร'],
    resolutions: ['CONTINENTAL_TRADE_HOUSE', 'REGIONAL_NETWORK', 'FOCUSED_CORRIDOR'],
    stageLabelsTh: ['ประเมินสินค้าขาดแคลนในต่างอาณาจักร', 'ปฏิบัติตามกฎด่านศุลกากรและภาษีการค้า', 'เปิดเส้นทางขนส่งประจำระหว่างภูมิภาค', 'บริหารความเสี่ยงด้วยประกันภัยขนส่ง', 'ปรับเปลี่ยนเส้นทางเมื่อเกิดเหตุขัดข้อง', 'เครือข่ายการค้าเชื่อมเศรษฐกิจหลายดินแดน'],
    terminationConditions: ['interkingdom_network_active'],
  },
  {
    id: 'arc_econ_ise_03_artisan_foundry',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ช่างฝีมือผู้ก่อตั้งสำนักผลิต',
    summaryTh: 'ยกระดับงานฝีมือเดี่ยวสู่โรงช่างที่มีมาตรฐานคุณภาพ ลูกมือที่มีสัญญาจ้าง และห่วงโซ่วัตถุดิบมั่นคง',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['masterwork_guild', 'apprentice_workshop', 'standardized_tools'],
    approachLabelsTh: ['เน้นชิ้นงานระดับมาสเตอร์เวิร์กคุณภาพสูง', 'รับศิษย์และช่างฝีมือพร้อมค่าจ้างเป็นธรรม', 'จัดทำแบบแปลนและมาตรฐานการผลิตซ้ำได้'],
    resolutions: ['RENOWNED_WORKSHOP', 'PROSPEROUS_CRAFT_HOUSE', 'HUMBLE_ATELIER'],
    stageLabelsTh: ['สร้างชื่อจากชิ้นงานที่พิสูจน์คุณภาพจริง', 'จัดตั้งโรงช่างและจัดหาวัตถุดิบต่อเนื่อง', 'จ้างช่างฝีมือและฝึกอบรมมาตรฐานเดียวกัน', 'ส่งมอบคำสั่งซื้อให้ลูกค้าและกิลด์ตรงเวลา', 'จดทะเบียนแบบแปลนและรักษาคุณภาพแบรนด์', 'สำนักผลิตเป็นที่ยอมรับทั่วอาณาจักร'],
    terminationConditions: ['artisan_foundry_established'],
  },
  {
    id: 'arc_econ_ise_04_herb_market',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การพัฒนาตลาดสมุนไพร',
    summaryTh: 'เชื่อมเกษตรกรสมุนไพรเวท โรงสกัดยา และสถานพยาบาลเข้าด้วยกันอย่างยั่งยืนไม่ให้ทรัพยากรสูญพันธุ์',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['sustainable_cultivation', 'cold_chain_storage', 'apothecary_contracts'],
    approachLabelsTh: ['ส่งเสริมการเพาะปลูกสมุนไพรทดแทนการเก็บป่า', 'ลงทุนหีบแช่เย็นรูนลดการเน่าเสียของสินค้า', 'ทำสัญญาส่งมอบสม่ำเสมอกับโรงปรุงยาและคลินิก'],
    resolutions: ['HERB_MARKET_LEADER', 'SUSTAINABLE_COOP', 'REGIONAL_SUPPLIER'],
    stageLabelsTh: ['วิเคราะห์ฤดูกาลและการเน่าเสียของสมุนไพร', 'ลงทุนแปลงเพาะปลูกและคลังควบคุมความชื้น', 'ลดสัดส่วนการสูญเสียระหว่างขนส่ง', 'จัดหาวัตถุดิบคุณภาพให้ห้องปรุงยาอย่างต่อเนื่อง', 'รักษาสมดุลราคาในช่วงฤดูขาดแคลน', 'ตลาดสมุนไพรเติบโตอย่างยั่งยืน'],
    terminationConditions: ['herb_market_matured'],
  },
  {
    id: 'arc_econ_ise_05_magitech_business',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างธุรกิจอุปกรณ์เวท',
    summaryTh: 'นำองค์ความรู้รูนและผลึกมานามาผลิตอุปกรณ์ที่ปลอดภัย มีกำลังการผลิตจริง และจำหน่ายในตลาด',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['civic_magitech', 'adventurer_gear', 'crystal_recycling'],
    approachLabelsTh: ['ผลิตโคมไฟและเครื่องกรองน้ำรูนสำหรับครัวเรือน', 'ผลิตอุปกรณ์ป้องกันและเครื่องมือสำรวจคุณภาพสูง', 'วางระบบรับซื้อและฟื้นฟูผลึกใช้แล้วลดต้นทุน'],
    resolutions: ['MAGITECH_PIONEER', 'SPECIALIZED_MAKER', 'NICHE_WORKSHOP'],
    stageLabelsTh: ['เข้าถึงองค์ความรู้และแบบแปลนที่ตรวจสอบแล้ว', 'จัดหาผลึกมานาและโลหะสื่อนำจริง', 'เปิดสายการผลิตตามกำลังโรงงานและแรงงาน', 'ตรวจสอบความปลอดภัยและคุณภาพทุกล็อต', 'สร้างยอดขายจริงและบริการซ่อมบำรุง', 'ธุรกิจอุปกรณ์เวทเติบโตอย่างมั่นคง'],
    terminationConditions: ['magitech_business_operating'],
  },
  {
    id: 'arc_econ_ise_06_agri_tools_innovation',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การคิดค้นเครื่องมือเพื่อเกษตรกรรม',
    summaryTh: 'พัฒนาผาลไถรูนและเครื่องสูบน้ำพลังมานาเพื่อเพิ่มผลผลิตอาหารและลดความเสี่ยงทุพภิกขภัย',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['cooperative_leasing', 'affordable_production', 'village_training'],
    approachLabelsTh: ['เปิดระบบเช่าซื้อและสหกรณ์ให้เกษตรกรเข้าถึงได้', 'ลดต้นทุนผลิตให้เหมาะกับกำลังซื้อท้องถิ่น', 'ฝึกอบรมการซ่อมบำรุงเครื่องมือให้ชาวบ้าน'],
    resolutions: ['AGRITECH_BENEFACTOR', 'RURAL_MODERNIZER', 'PRACTICAL_INVENTOR'],
    stageLabelsTh: ['รับฟังข้อจำกัดจริงของเกษตรกรในพื้นที่', 'พัฒนาต้นแบบเครื่องมือที่ซ่อมง่ายและทนทาน', 'ทดสอบใช้งานจริงในแปลงเพาะปลูก', 'ผลิตและส่งมอบผ่านสัญญาที่เป็นธรรม', 'ผลผลิตธัญพืชในภูมิภาคเพิ่มขึ้นอย่างชัดเจน', 'ชุมชนเกษตรกรรมมีความมั่นคงทางอาหาร'],
    terminationConditions: ['agri_tools_adopted'],
  },
  {
    id: 'arc_econ_ise_07_grimoire_knowledge_trade',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การค้าตำราและศาสตร์วิชา',
    summaryTh: 'จัดพิมพ์และซื้อขายตำราเรียน คู่มือรูน และลิขสิทธิ์ความรู้ภายใต้สัญญาที่ให้ความเป็นธรรมแก่ผู้แต่ง',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['licensed_publishing', 'academy_supply', 'open_reference'],
    approachLabelsTh: ['ทำสัญญาลิขสิทธิ์และจ่ายค่าตอบแทนจากยอดขายจริง', 'จัดส่งตำรามาตรฐานให้สถาบันการศึกษาและหอสมุด', 'จัดทำคู่มือราคาย่อมเยาสำหรับผู้เรียนทั่วไป'],
    resolutions: ['PREMIER_PUBLISHER', 'SCHOLARLY_HOUSE', 'SPECIALIZED_BOOKSHOP'],
    stageLabelsTh: ['จัดหากระดาษหนัง หมึก และต้นฉบับที่ถูกต้อง', 'ตกลงสัญญาลิขสิทธิ์กับผู้คิดค้นหรือนักวิชาการ', 'ผลิตและควบคุมความถูกต้องของเนื้อหา', 'กระจายตำราสู่เมืองและสถาบันการศึกษา', 'จ่ายค่าลิขสิทธิ์ตามยอดจำหน่ายจริงทุกงวด', 'ยกระดับการเข้าถึงความรู้ในอาณาจักร'],
    terminationConditions: ['knowledge_trade_established'],
  },
  {
    id: 'arc_econ_ise_08_trade_route_investment',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การลงทุนในเส้นทางการค้า',
    summaryTh: 'ร่วมลงทุนสร้างจุดพักคาราวาน ท่าเรือ หรือขบวนขนส่งพยุงแรงเวทพร้อมรับผลตอบแทนจากค่าขนส่งจริง',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['freight_syndicate', 'port_warehouse', 'escort_insurance'],
    approachLabelsTh: ['ร่วมทุนกองเรือและขบวนขนส่งข้ามภูมิภาค', 'ลงทุนสร้างคลังสินค้าและจุดเปลี่ยนถ่าย', 'จัดตั้งระบบประกันภัยสินค้าเพื่อลดความเสียหาย'],
    resolutions: ['LOGISTICS_TYCOON', 'RELIABLE_INVESTOR', 'CAUTIOUS_PARTNER'],
    stageLabelsTh: ['วิเคราะห์ปริมาณการค้าและต้นทุนขนส่งจริง', 'ลงเงินทุนผ่านสัญญาหุ้นส่วนโปร่งใส', 'เปิดให้บริการเส้นทางและติดตามอัตราใช้งาน', 'จัดการเหตุเส้นทางติดขัดและซ่อมบำรุง', 'รับส่วนแบ่งรายได้จากค่าขนส่งที่เกิดขึ้นจริง', 'เส้นทางกลายเป็นกลไกสำคัญของเศรษฐกิจภูมิภาค'],
    terminationConditions: ['trade_investment_matured'],
  },
  {
    id: 'arc_econ_ise_09_lore_finance_institution',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างสถาบันการเงินตาม Lore',
    summaryTh: 'จัดตั้งหอรับฝากทรัพย์สิน สมาคมสินเชื่อ หรือธนาคารอาณาจักรที่รักษาสมดุลเงินสำรองและหนี้สินอย่างเคร่งครัด',
    minAgeMonths: 264, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_22'],
    approaches: ['conservative_reserve', 'merchant_credit', 'regional_vaults'],
    approachLabelsTh: ['รักษาสัดส่วนเงินสดสำรองสูงสร้างความเชื่อมั่น', 'ปล่อยสินเชื่อการค้าที่มีหลักประกันและตรวจสอบจริง', 'เชื่อมโยงหอรับฝากหลายเมืองด้วยตั๋วแลกเงิน'],
    resolutions: ['TRUSTED_VAULT_HOUSE', 'MERCHANT_BANK', 'CONSERVATIVE_GUILD'],
    stageLabelsTh: ['วางทุนจดทะเบียนและระบบบัญชีคู่โปร่งใส', 'เปิดรับฝากทรัพย์สินและตรวจสอบยอดหนี้สินตรงกัน', 'ประเมินความเสี่ยงสินเชื่อจากรายได้และหลักประกันจริง', 'รับมือช่วงลูกค้าถอนเงินหรือเศรษฐกิจชะลอตัว', 'ขยายบริการชำระหนี้และโอนเงินข้ามเมือง', 'สถาบันการเงินได้รับความเชื่อถือข้ามยุคสมัย'],
    terminationConditions: ['finance_institution_stable'],
  },
  {
    id: 'arc_econ_ise_10_arcane_industrial_shift',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การเปลี่ยนผ่านสู่อุตสาหกรรมเวท',
    summaryTh: 'ปรับตัวเมื่อเทคโนโลยีวงจรรูนและโครงข่ายมานาเปลี่ยนต้นทุนการผลิตและโครงสร้างตลาดทั่วอาณาจักร',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['tech_adoption', 'worker_retraining', 'craft_heritage'],
    approachLabelsTh: ['ลงทุนติดตั้งเทคโนโลยีเวทใหม่ในโรงงานจริง', 'ฝึกอบรมช่างฝีมือเดิมให้ทำงานกับเครื่องจักรใหม่', 'รักษาจุดแข็งงานฝีมือเฉพาะทางที่มีคุณค่า'],
    resolutions: ['INDUSTRIAL_VANGUARD', 'ADAPTED_ENTERPRISE', 'HERITAGE_MASTER'],
    stageLabelsTh: ['สังเกตสัญญาณการนำเทคโนโลยีใหม่มาใช้งานจริง', 'คำนวณต้นทุนลงทุนเครื่องจักรและเวลาฝึกแรงงาน', 'ติดตั้งอุปกรณ์ใหม่โดยไม่ทิ้งลูกค้ากลุ่มเดิม', 'ปรับห่วงโซ่อุปทานและรับมือคู่แข่งยุคใหม่', 'วัดผลต้นทุนต่อหน่วยและคุณภาพหลังใช้งานจริง', 'ยืนหยัดอย่างแข็งแกร่งในยุคอุตสาหกรรมพลังเวท'],
    terminationConditions: ['arcane_industrial_adapted'],
  },
  {
    id: 'arc_econ_ise_11_interkingdom_cooperation',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'ความร่วมมือระหว่างอาณาจักร',
    summaryTh: 'ผลักดันมาตรฐานสินค้า การค้าเสรีบางหมวด และโครงการวิจัยร่วมข้ามอาณาจักรด้วยทรัพยากรจริง',
    minAgeMonths: 264, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_22'],
    approaches: ['trade_treaty', 'joint_research_fund', 'standards_council'],
    approachLabelsTh: ['สนับสนุนสนธิสัญญาการค้าและลดภาษีซ้ำซ้อน', 'จัดตั้งกองทุนวิจัยร่วมข้ามอาณาจักร', 'ผลักดันมาตรฐานความปลอดภัยสินค้าและผลึกมานา'],
    resolutions: ['ECONOMIC_STATESMAN', 'CROSS_BORDER_PARTNER', 'REGIONAL_ENVOY'],
    stageLabelsTh: ['ระบุจุดร่วมทางเศรษฐกิจระหว่างสองอาณาจักร', 'ประสานผู้ประกอบการและตัวแทนรัฐบาล', 'ลงนามข้อตกลงที่มีเงื่อนไขและงบประมาณจริง', 'ติดตามปริมาณการค้าและการส่งมอบตามสัญญา', 'แก้ไขข้อพิพาทและอุปสรรคด่านการค้า', 'ความร่วมมือสร้างเสถียรภาพทางเศรษฐกิจระยะยาว'],
    terminationConditions: ['interkingdom_cooperation_active'],
  },
  {
    id: 'arc_econ_ise_12_merchant_dynasty',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ตระกูลพ่อค้าข้ามชั่วอายุคน',
    summaryTh: 'สร้างเครือข่ายกิจการ พันธมิตรการค้า และธรรมาภิบาลครอบครัวที่สืบทอดผ่านพินัยกรรมและการจัดการมรดกจริง',
    minAgeMonths: 360, maxAgeMonths: 1140, entryRequirements: ['world_is_isekai', 'age_at_least_30'],
    approaches: ['family_charter', 'holding_structure', 'guild_legacy'],
    approachLabelsTh: ['วางกฎบัตรครอบครัวแยกเงินบริษัทจากเงินส่วนตัว', 'จัดโครงสร้างกลุ่มบริษัทและงบการเงินรวม', 'สร้างความสัมพันธ์ระยะยาวกับสมาคมการค้า'],
    resolutions: ['GREAT_MERCHANT_HOUSE', 'STEADY_FAMILY_GUILD', 'NEW_ERA_HEIRS'],
    stageLabelsTh: ['วางรากฐานกิจการหลักและชื่อเสียงตระกูล', 'จัดทำบัญชีทรัพย์สินและหนี้สินโปร่งใส', 'บ่มเพาะทายาทและผู้จัดการมืออาชีพ', 'ฝ่าฟันวัฏจักรเศรษฐกิจตกต่ำข้ามทศวรรษ', 'ดำเนินการโอนมรดกและหุ้นตามกฎหมายจริง', 'ตระกูลยังคงบทบาทในเศรษฐกิจโลกยุคใหม่'],
    terminationConditions: ['merchant_dynasty_continued'],
  },

  // HUNTER — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_econ_hun_01_pre_gate_work',
    worldScope: 'hunter', eraScope: 'pre_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตการทำงานก่อน First Gate',
    summaryTh: 'ทำงานประจำ สร้างฐานะ ออมเงิน และเรียนรู้ทักษะในโลกสมัยใหม่ก่อนยุคเกตจะเปลี่ยนแปลงทุกสิ่ง',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'age_at_least_16'],
    approaches: ['corporate_career', 'small_savings', 'technical_study'],
    approachLabelsTh: ['ทำงานในบริษัทเอกชนและสะสมประสบการณ์', 'ออมเงินในบัญชีธนาคารและควบคุมหนี้สิน', 'ศึกษาทักษะวิศวกรรมและการบริหารสมัยใหม่'],
    resolutions: ['PREPARED_CITIZEN', 'STABLE_WORKER', 'MODEST_SAVINGS'],
    stageLabelsTh: ['เริ่มต้นอาชีพในโลกสมัยใหม่ปกติ', 'บริหารรายได้ประจำและค่าครองชีพในเมือง', 'เปิดบัญชีเงินฝากและสร้างเครดิตการเงิน', 'พัฒนาความเชี่ยวชาญเฉพาะทางในสายงาน', 'สะสมเงินสำรองและเครือข่ายเพื่อนร่วมงาน', 'ยืนหยัดพร้อมรับความเปลี่ยนแปลงครั้งใหญ่ของโลก'],
    terminationConditions: ['pre_gate_foundation_set'],
  },
  {
    id: 'arc_econ_hun_02_adaptation_economy',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'เศรษฐกิจในช่วงการปรับตัว',
    summaryTh: 'รับมือความผันผวนของราคา อุปทาน และตลาดแรงงานทันทีหลังเหตุการณ์ First Gate เปลี่ยนโครงสร้างเมือง',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'age_at_least_16'],
    approaches: ['defensive_cash', 'supply_stabilization', 'retrain_sector'],
    approachLabelsTh: ['รักษาสภาพคล่องและลดหนี้เสี่ยงสูง', 'จัดหาสินค้าจำเป็นและบริการนิรภัยที่ขาดแคลน', 'ปรับทักษะเข้าสู่อุตสาหกรรมที่เติบโตหลังเกต'],
    resolutions: ['CRISIS_ADAPTER', 'STEADY_SURVIVOR', 'SECTOR_SWITCHER'],
    stageLabelsTh: ['เผชิญแรงกระแทกทางเศรษฐกิจหลัง First Gate', 'ประเมินความต้องการใหม่ของเมืองและครอบครัว', 'ปรับแผนค่าใช้จ่ายและแหล่งรายได้จริง', 'เชื่อมโยงโอกาสในอุตสาหกรรมปรับตัว', 'รับมือความไม่แน่นอนของตลาดและกฎระเบียบ', 'ตั้งหลักได้ในระบบเศรษฐกิจยุคใหม่'],
    terminationConditions: ['adaptation_complete'],
  },
  {
    id: 'arc_econ_hun_03_dimensional_materials_biz',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ธุรกิจที่เกิดจากวัสดุต่างมิติ',
    summaryTh: 'จัดซื้อ คัดแยก แปรรูป และจำหน่ายแร่ต่างมิติและผลึกพลังงานภายใต้มาตรฐานความปลอดภัยและกฎหมายจริง',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_18'],
    approaches: ['sorting_refinery', 'guild_supply_deal', 'recycling_loop'],
    approachLabelsTh: ['ตั้งโรงคัดแยกและแปรรูปวัสดุเกตมาตรฐานสูง', 'ทำสัญญารับซื้อวัสดุจริงกับกิลด์ฮันเตอร์', 'ลงทุนสายการรีไซเคิลเศษโลหะและเปลือกผลึก'],
    resolutions: ['MATERIALS_LEADER', 'RELIABLE_REFINERY', 'SPECIALIZED_PROCESSOR'],
    stageLabelsTh: ['ตรวจสอบแหล่งที่มาและใบอนุญาตวัสดุต่างมิติ', 'จัดตั้งโรงงานและอุปกรณ์กักเก็บปลอดภัย', 'เจรจาซื้อวัตถุดิบจริงจากตลาดหรือกิลด์', 'แปรรูปเป็นโลหะผสมและเซลล์พลังงานมาตรฐาน', 'รับมือภาวะวัตถุดิบขาดแคลนด้วยการปรับซัพพลายเออร์', 'เป็นฟันเฟืองหลักของอุตสาหกรรมต่างมิติ'],
    terminationConditions: ['dim_materials_biz_active'],
  },
  {
    id: 'arc_econ_hun_04_hunter_gear_company',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การก่อตั้งบริษัทอุปกรณ์ Hunter',
    summaryTh: 'ออกแบบ ผลิต และทดสอบชุดเกราะ อาวุธยุทธวิธี และเซนเซอร์เพื่อความปลอดภัยของทีมภาคสนามจริง',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_18'],
    approaches: ['safety_first', 'mass_guild_gear', 'custom_high_rank'],
    approachLabelsTh: ['เน้นมาตรฐานป้องกันชีวิตและการทดสอบภาคสนาม', 'ผลิตอุปกรณ์มาตรฐานจำนวนมากให้ฮันเตอร์ทั่วไป', 'ผลิตชุดยุทธวิธีเฉพาะทางสำหรับภารกิจระดับสูง'],
    resolutions: ['PREMIER_GEAR_MAKER', 'TRUSTED_ARMORY', 'BOUTIQUE_FABRICATOR'],
    stageLabelsTh: ['ศึกษาจุดอ่อนของอุปกรณ์ภาคสนามจริง', 'ลงทุนเครื่องจักรและจ้างวิศวกรวัสดุ', 'ผลิตและทดสอบคุณภาพทุกล็อตก่อนขาย', 'เจรจาสัญญาจัดซื้อกับกิลด์และสมาคม', 'ปรับปรุงรุ่นใหม่ตามข้อมูลการใช้งานจริง', 'แบรนด์อุปกรณ์ได้รับความไว้วางใจทั่วประเทศ'],
    terminationConditions: ['hunter_gear_company_established'],
  },
  {
    id: 'arc_econ_hun_05_research_to_market',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'นักวิจัยกับการนำผลงานสู่ตลาด',
    summaryTh: 'เปลี่ยนงานวิจัยในห้องแล็บสู่สิทธิบัตร การอนุญาตใช้สิทธิ์ และสายการผลิตที่สร้างผลตอบแทนจริง',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_18'],
    approaches: ['ip_licensing', 'spinout_company', 'industry_partnership'],
    approachLabelsTh: ['จดสิทธิบัตรและทำสัญญารับค่าลิขสิทธิ์จากยอดขายจริง', 'ก่อตั้งบริษัทเทคโนโลยีแยกตัวจากห้องวิจัย', 'ร่วมทุนกับโรงงานที่มีกำลังผลิตและตลาดอยู่แล้ว'],
    resolutions: ['TECH_COMMERCIALIZER', 'PATENT_LICENSOR', 'APPLIED_SCIENTIST'],
    stageLabelsTh: ['พิสูจน์ต้นแบบเทคโนโลยีในห้องปฏิบัติการ', 'จดทะเบียนทรัพย์สินทางปัญญาอย่างถูกต้อง', 'คำนวณต้นทุนการผลิตระดับอุตสาหกรรม', 'ทำสัญญาอนุญาตใช้สิทธิ์หรือตั้งสายการผลิต', 'ติดตามยอดขายจริงและรับค่าลิขสิทธิ์ตามสัญญา', 'เทคโนโลยีเปลี่ยนมาตรฐานอุตสาหกรรมได้จริง'],
    terminationConditions: ['research_commercialized'],
  },
  {
    id: 'arc_econ_hun_06_materials_logistics',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การสร้างเครือข่ายขนส่งวัสดุ',
    summaryTh: 'วางระบบตู้กักเก็บ รถหุ้มเกราะ ประกันภัยสินค้า และเส้นทางขนส่งวัสดุเกตอย่างปลอดภัยและตรงเวลา',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_18'],
    approaches: ['armored_fleet', 'cargo_insurance', 'multi_hub_network'],
    approachLabelsTh: ['ลงทุนตู้กักเก็บและรถหุ้มเกราะลดการสูญเสีย', 'ผูกระบบประกันภัยขนส่งทุกเที่ยว', 'เชื่อมศูนย์กระจายสินค้าระหว่างเมืองและท่าเรือ'],
    resolutions: ['LOGISTICS_BACKBONE', 'SAFE_CARRIER', 'REGIONAL_FLEET'],
    stageLabelsTh: ['สำรวจคอขวดการขนส่งวัสดุจากปากเกตสู่โรงงาน', 'จัดซื้อตู้กักเก็บและวางมาตรฐานความปลอดภัย', 'เปิดให้บริการขนส่งและติดตามการถึงปลายทางจริง', 'จัดการเหตุเส้นทางปิดและเคลมประกันตามสัญญา', 'ขยายเส้นทางเชื่อมเขตอุตสาหกรรมหลัก', 'เครือข่ายโลจิสติกส์เดินเครื่องอย่างแม่นยำ'],
    terminationConditions: ['logistics_network_operational'],
  },
  {
    id: 'arc_econ_hun_07_hunter_to_entrepreneur',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนจาก Hunter สู่ผู้ประกอบการ',
    summaryTh: 'นำประสบการณ์ภาคสนามและเงินทุนสะสมจากการลงเกตมาสร้างกิจการฝึกอบรม อุปกรณ์ หรือบริการสนับสนุน',
    minAgeMonths: 228, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_19'],
    approaches: ['training_center', 'equipment_brand', 'delegated_venture'],
    approachLabelsTh: ['เปิดศูนย์ฝึกจำลองความปลอดภัยสำหรับมือใหม่', 'ก่อตั้งแบรนด์อุปกรณ์จากประสบการณ์จริง', 'ลงเงินทุนและแต่งตั้งผู้บริหารมืออาชีพดูแล'],
    resolutions: ['VETERAN_ENTREPRENEUR', 'INDUSTRY_MENTOR', 'DUAL_CAREER_OWNER'],
    stageLabelsTh: ['วางแผนอนาคตระยะยาวนอกสนามรบ', 'เปลี่ยนเงินสะสมเป็นทุนจดทะเบียนบริษัท', 'เรียนรู้การอ่านงบดุลและบริหารพนักงาน', 'ใช้ความเข้าใจภาคสนามพัฒนาบริการที่ตอบโจทย์', 'สร้างสมดุลระหว่างบทบาทผู้ประกอบการกับชีวิตส่วนตัว', 'ก้าวสู่บทบาทใหม่ได้อย่างสง่างาม'],
    terminationConditions: ['hunter_entrepreneur_complete'],
  },
  {
    id: 'arc_econ_hun_08_non_awakened_innovator',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ผู้ไม่ตื่นพลังกับธุรกิจนวัตกรรม',
    summaryTh: 'พิสูจน์ว่าคนธรรมดาที่ไม่ตื่นพลังสามารถสร้างธุรกิจวิศวกรรม โครงช่วยแรง เซนเซอร์ หรือการเงินที่ทรงคุณค่าได้',
    minAgeMonths: 216, maxAgeMonths: 1020, entryRequirements: ['world_is_hunter', 'age_at_least_18'],
    approaches: ['exo_engineering', 'civilian_tech', 'analytics_finance'],
    approachLabelsTh: ['พัฒนาโครงช่วยเสริมแรงและอุปกรณ์นิรภัย', 'สร้างผลิตภัณฑ์พลเรือนจากพลังงานมิติ', 'ให้บริการวิเคราะห์ข้อมูลและการเงินระดับมืออาชีพ'],
    resolutions: ['CIVILIAN_INNOVATOR', 'INDUSTRY_BUILDER', 'RESPECTED_SPECIALIST'],
    stageLabelsTh: ['ค้นพบโอกาสที่ต้องใช้ปัญญาและระบบมากกว่าพลัง', 'ศึกษาต่อและร่วมงานกับผู้เชี่ยวชาญจริง', 'ก่อตั้งกิจการด้วยแผนธุรกิจและงบประมาณรัดกุม', 'จ้างทั้งผู้ตื่นพลังและพลเรือนร่วมทีมอย่างลงตัว', 'ส่งมอบนวัตกรรมที่ตลาดต้องการจริง', 'สร้างความมั่นคงและชื่อเสียงในฐานะผู้ประกอบการพลเรือน'],
    terminationConditions: ['non_awakened_biz_established'],
  },
  {
    id: 'arc_econ_hun_09_international_expansion',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การขยายกิจการระหว่างประเทศ',
    summaryTh: 'ส่งออกเทคโนโลยี อุปกรณ์ และบริการข้ามประเทศภายใต้กฎหมายศุลกากร ภาษี อัตราแลกเปลี่ยน และข้อตกลงการค้า',
    minAgeMonths: 264, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'age_at_least_22'],
    approaches: ['export_contracts', 'foreign_subsidiary', 'joint_venture'],
    approachLabelsTh: ['ทำสัญญาส่งออกระยะยาวผ่านเส้นทางขนส่งสากล', 'จัดตั้งบริษัทลูกในตลาดต่างประเทศ', 'ร่วมทุนกับพันธมิตรท้องถิ่นลดความเสี่ยงกฎระเบียบ'],
    resolutions: ['GLOBAL_ENTERPRISE', 'REGIONAL_EXPORTER', 'DOMESTIC_FOCUS'],
    stageLabelsTh: ['วิเคราะห์กฎการค้า ภาษี และข้อจำกัดส่งออก', 'ประเมินความเสี่ยงอัตราแลกเปลี่ยนและค่าขนส่ง', 'ลงนามสัญญาการค้าระหว่างประเทศฉบับแรก', 'บริหารการจัดส่งและประกันภัยข้ามแดน', 'จัดทำงบการเงินรวมตัดรายการระหว่างบริษัทในเครือ', 'ก้าวขึ้นเป็นผู้เล่นระดับนานาชาติอย่างยั่งยืน'],
    terminationConditions: ['international_expansion_complete'],
  },
  {
    id: 'arc_econ_hun_10_post_crisis_recovery',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การฟื้นฟูอุตสาหกรรมหลังวิกฤต',
    summaryTh: 'นำกิจการและห่วงโซ่อุปทานผ่านพ้นภาวะเศรษฐกิจถดถอยหรือ Supply Shock ด้วยการปรับแผนและสินเชื่อฟื้นฟูจริง',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'age_at_least_20'],
    approaches: ['cost_restructure', 'supplier_diversify', 'recovery_financing'],
    approachLabelsTh: ['ปรับลดต้นทุนและรักษาสภาพคล่องไม่ให้ผิดนัดชำระ', 'กระจายแหล่งวัตถุดิบลดการพึ่งพาแหล่งเดียว', 'ใช้สินเชื่อฟื้นฟูอย่างมีวินัยตามกระแสเงินสด'],
    resolutions: ['RESILIENT_LEADER', 'STABILIZED_SECTOR', 'ORDERLY_PIVOT'],
    stageLabelsTh: ['ตรวจพบสัญญาณชะลอตัวและห่วงโซ่อุปทานสะดุด', 'ประเมินกระแสเงินสดและความสามารถชำระหนี้', 'ปรับกลยุทธ์การผลิตและเปลี่ยนคู่ค้าทางเลือก', 'รักษาบุคลากรหลักและเจรจาสัญญาใหม่', 'กลับมาเดินเครื่องเต็มกำลังเมื่ออุปสงค์ฟื้นตัว', 'อุตสาหกรรมแข็งแกร่งและยืดหยุ่นกว่าเดิม'],
    terminationConditions: ['industrial_recovery_done'],
  },
  {
    id: 'arc_econ_hun_11_tech_conglomerate',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างเครือบริษัทเทคโนโลยี',
    summaryTh: 'ควบรวมหรือก่อตั้งบริษัทในเครือหลายอุตสาหกรรม วางระบบธรรมาภิบาล คณะกรรมการ และเข้าจดทะเบียนตลาดทุน',
    minAgeMonths: 288, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'age_at_least_24'],
    approaches: ['organic_subsidiaries', 'strategic_ma', 'public_listing'],
    approachLabelsTh: ['ขยายบริษัทลูกจากเทคโนโลยีที่พัฒนาเอง', 'ซื้อกิจการที่มีอยู่จริงผ่านการตรวจสอบสถานะ', 'นำบริษัทเข้าจดทะเบียนตลาดหุ้นเพื่อระดมทุน'],
    resolutions: ['TECH_CONGLOMERATE', 'FOCUSED_GROUP', 'INDEPENDENT_HOLDING'],
    stageLabelsTh: ['สร้างธุรกิจแกนหลักที่มีกำไรและกระแสเงินสดแข็งแกร่ง', 'วางโครงสร้างบริษัทแม่และบริษัทลูกโดยไม่วนซ้ำหุ้น', 'ทำธุรกรรมซื้อกิจการหรือตั้งบริษัทย่อยอย่างถูกต้อง', 'จัดทำงบการเงินรวมและแต่งตั้งผู้บริหารแต่ละหน่วย', 'พิจารณาเข้าจดทะเบียนและจ่ายปันผลตามสิทธิ์จริง', 'เครือบริษัทดำเนินงานภายใต้ธรรมาภิบาลที่เข้มแข็ง'],
    terminationConditions: ['conglomerate_established'],
  },
  {
    id: 'arc_econ_hun_12_family_business_legacy',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'มรดกทางธุรกิจของครอบครัว',
    summaryTh: 'วางแผนสืบทอดหุ้น สิทธิบัตร และอสังหาริมทรัพย์ให้ลูกหลานพร้อมความรับผิดชอบและทางเลือกชีวิตของแต่ละคน',
    minAgeMonths: 360, maxAgeMonths: 1140, entryRequirements: ['world_is_hunter', 'age_at_least_30'],
    approaches: ['family_trust_rules', 'independent_board', 'heir_freedom'],
    approachLabelsTh: ['วางกฎการถือหุ้นและจัดการมรดกตามกฎหมายชัดเจน', 'แยกความเป็นเจ้าของออกจากการบริหารประจำ', 'เปิดโอกาสให้ทายาทเลือกว่าจะบริหารหรือถือหุ้นระยะยาว'],
    resolutions: ['ENDURING_FAMILY_EMPIRE', 'MODERN_SHAREHOLDER_FAMILY', 'GRACEFUL_HANDOFF'],
    stageLabelsTh: ['สรุปรายการสินทรัพย์ หนี้สิน และหุ้นทั้งหมด', 'ป้องกันการปะปนระหว่างเงินครอบครัวกับเงินบริษัท', 'ถ่ายทอดความเข้าใจด้านการเงินและจริยธรรมธุรกิจ', 'เตรียมแผนผู้ปกครองหากทายาทยังเป็นผู้เยาว์', 'ส่งมอบมรดกผ่านกระบวนการ Estate Settlement จริง', 'มรดกทางเศรษฐกิจเกื้อหนุนชีวิตของคนรุ่นหลัง'],
    terminationConditions: ['family_business_legacy_complete'],
  },
];

function buildEconArcTemplate(a: EconArcSeed): StoryArcTemplate2 {
  const [a1, a2, a3] = a.approaches;
  const [al1, al2, al3] = a.approachLabelsTh;
  const [l0, l1, l2, l3, l4, l5] = [
    a.stageLabelsTh[0] || 'เริ่มต้นและตรวจสอบข้อมูลจริง',
    a.stageLabelsTh[1] || 'วางแผนงบประมาณและทรัพยากร',
    a.stageLabelsTh[2] || 'ลงมือปฏิบัติจริงตามกำลัง',
    a.stageLabelsTh[3] || 'จุดเปลี่ยนและการปรับกลยุทธ์',
    a.stageLabelsTh[4] || 'ผลลัพธ์ทางเศรษฐกิจที่ตรวจสอบได้',
    a.stageLabelsTh[5] || 'มรดกและความยั่งยืนระยะยาว',
  ];

  const states: StoryArcStateDef[] = [
    {
      stateId: `${a.id}_s1_intro`,
      stage: 'INTRODUCTION',
      labelTh: l0,
      descriptionTh: a.summaryTh,
      allowedTransitions: [
        { toStateId: `${a.id}_s2_commit`, approachId: a1, approachLabelTh: al1, requiredCondition: 'eligibility_met', outcomeTag: 'COMMIT_PRIMARY' },
        { toStateId: `${a.id}_s2_commit`, approachId: a2, approachLabelTh: al2, requiredCondition: 'capital_verified', outcomeTag: 'COMMIT_PARTNERSHIP' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'always_valid', outcomeTag: 'DEFER_VENTURE' },
      ],
    },
    {
      stateId: `${a.id}_s2_commit`,
      stage: 'COMMITMENT',
      labelTh: l1,
      descriptionTh: `จัดสรรงบประมาณ วัตถุดิบ และแผนการเงินจริงสำหรับ "${a.titleTh}"`,
      allowedTransitions: [
        { toStateId: `${a.id}_s3_develop`, approachId: a1, approachLabelTh: al1, requiredCondition: 'resources_committed', outcomeTag: 'ENTER_EXECUTION' },
        { toStateId: `${a.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'partner_backing', outcomeTag: 'ACCELERATED_GROWTH' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'budget_constrained', outcomeTag: 'SCOPED_DOWN' },
      ],
    },
    {
      stateId: `${a.id}_s3_develop`,
      stage: 'DEVELOPMENT',
      labelTh: l2,
      descriptionTh: `ดำเนินงานผลิต การค้า หรือการบริหารการเงินอย่างต่อเนื่องตามกระแสเงินสดจริง`,
      allowedTransitions: [
        { toStateId: `${a.id}_s4_turning`, approachId: a1, approachLabelTh: al1, requiredCondition: 'milestone_reached', outcomeTag: 'REACH_TURNING_POINT' },
        { toStateId: `${a.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'audit_verified', outcomeTag: 'VALIDATED_PROGRESS' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'setback_recorded', outcomeTag: 'ARCHIVE_LESSONS' },
      ],
    },
    {
      stateId: `${a.id}_s4_turning`,
      stage: 'TURNING_POINT',
      labelTh: l3,
      descriptionTh: `บททดสอบความผันผวนของตลาด ต้นทุน และการตัดสินใจเชิงกลยุทธ์ที่ส่งผลจริงต่อบัญชี`,
      allowedTransitions: [
        { toStateId: `${a.id}_s5_resolve`, approachId: a1, approachLabelTh: al1, requiredCondition: 'verified_outcome', outcomeTag: 'ECON_BREAKTHROUGH' },
        { toStateId: `${a.id}_s5_resolve`, approachId: a2, approachLabelTh: al2, requiredCondition: 'market_consensus', outcomeTag: 'STABLE_POSITION' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'partial_outcome', outcomeTag: 'ORDERLY_EXIT' },
      ],
    },
    {
      stateId: `${a.id}_s5_resolve`,
      stage: 'RESOLUTION',
      labelTh: l4,
      descriptionTh: `บันทึกผลประกอบการ งบดุล และประวัติธุรกรรมจริงลงในระบบเศรษฐกิจโลก`,
      allowedTransitions: [
        { toStateId: `${a.id}_s6_aftermath`, approachId: a1, approachLabelTh: al1, requiredCondition: 'completed', outcomeTag: 'ENTER_AFTERMATH' },
      ],
    },
    {
      stateId: `${a.id}_s6_aftermath`,
      stage: 'AFTERMATH',
      labelTh: l5,
      descriptionTh: `ผลลัพธ์ระยะยาวต่อสถานะการเงิน องค์กร และเศรษฐกิจภูมิภาค`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'RESOLVED',
    },
    {
      stateId: `${a.id}_s6_alt_end`,
      stage: 'AFTERMATH',
      labelTh: 'การทบทวนและปรับแผนใหม่',
      descriptionTh: `เก็บบทเรียนทางการเงินและข้อจำกัดไว้ใช้ตัดสินใจในโอกาสถัดไปอย่างรอบคอบ`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'ABANDONED',
    },
  ];

  return {
    arcTemplateId: a.id,
    titleTh: a.titleTh,
    summaryTh: a.summaryTh,
    worldScope: a.worldScope,
    eraScope: a.eraScope,
    horizon: a.horizon,
    defaultScope: a.defaultScope,
    entryRequirements: a.entryRequirements,
    approaches: [a1, a2, a3],
    resolutions: [a.resolutions[0], a.resolutions[1], a.resolutions[2]],
    states,
    terminationConditions: a.terminationConditions,
    minAgeMonths: a.minAgeMonths,
    maxAgeMonths: a.maxAgeMonths,
  };
}

export const ECONOMY_STORY_ARCS_36: StoryArcTemplate2[] = ECON_ARC_SEEDS_36.map(buildEconArcTemplate);

// =========================================================================
// 2. 240 ECONOMIC STORYLET ARCHETYPES (Section 45 & 47: 80 COMMON + 80 ISEKAI + 80 HUNTER)
// Strictly age >= 144 months (zero childhood leaks) & Hunter post_first_gate guard!
// =========================================================================

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'WORLD_CONDITION',
  'ACTIVE_GOAL',
  'KNOWN_NPC',
  'FEASIBLE_ASSISTANCE',
];

const ECON_STORYLET_THEMES: Record<'common' | 'isekai' | 'hunter', Array<[string, string, string]>> = {
  common: [
    ['ข้อเสนอร่วมทุนกิจการท้องถิ่น', 'คู่ค้าหรือเพื่อนเก่านำงบประมาณและแผนธุรกิจจริงมาเสนอให้พิจารณาร่วมลงทุน', 'ต้องตรวจสอบกระแสเงินสดและสัดส่วนหุ้นก่อนตัดสินใจ'],
    ['การเจรจาต่อรองสัญญาวัตถุดิบ', 'ผู้จัดหาหลักแจ้งต้นทุนวัตถุดิบเปลี่ยนตามอุปสงค์ตลาดและเสนอสัญญาจัดส่งใหม่', 'ส่งผลโดยตรงต่อต้นทุนการผลิตและสินค้าคงคลัง'],
    ['แผนออมเงินเพื่อเป้าหมายครอบครัว', 'ครอบครัวหารือการจัดสรรรายได้ระหว่างเงินสำรองฉุกเฉิน ทุนการศึกษา และที่อยู่อาศัย', 'กระทบสภาพคล่องส่วนตัวและเสถียรภาพครัวเรือน'],
    ['การขอสินเชื่อขยายกำลังผลิต', 'สถาบันการเงินประเมินรายได้และหลักประกันจริงเพื่อพิจารณาคำขอสินเชื่อ', 'เพิ่มโอกาสเติบโตพร้อมภาระดอกเบี้ยและกระแสเงินสด'],
    ['การแต่งตั้งผู้จัดการประจำกิจการ', 'กิจการขยายตัวจนต้องตัดสินใจว่าจะบริหารเองหรือมอบหมายผู้จัดการตามขอบเขตงบประมาณ', 'ช่วยลดภาระรายเดือนแต่ต้องติดตามธรรมาภิบาล'],
    ['โอกาสรับงานจัดซื้อจัดจ้างภูมิภาค', 'หน่วยงานท้องถิ่นเปิดประมูลจัดซื้อสินค้าและบริการตามมาตรฐานจริง', 'สร้างรายได้จริงหากมีกำลังการผลิตและสต็อกเพียงพอ'],
    ['การปรับกลยุทธ์รับมือคู่แข่งในตลาด', 'คู่แข่งปรับราคาหรือคุณภาพสินค้าในตลาดภูมิภาคเดียวกัน', 'ต้องเลือกระหว่างเน้นคุณภาพ ต้นทุน หรือบริการลูกค้า'],
    ['การปรับโครงสร้างหนี้และสภาพคล่อง', 'กระแสเงินสดตึงตัวจากยอดขายชะลอตัว ต้องเจรจาตารางชำระหนี้หรือลดต้นทุน', 'ช่วยประคองกิจการไม่ให้ลุกลามสู่การล้มละลาย'],
    ['การประกาศจ่ายเงินปันผลตามผลกำไรจริง', 'กิจการมีเงินสดและกำไรสะสมเพียงพอ คณะผู้ถือหุ้นต้องลงมติว่าจะปันผลหรือลงทุนต่อ', 'เลือกระหว่างผลตอบแทนวันนี้กับการเติบโตระยะยาว'],
    ['การวางแผนส่งต่อทรัพย์สินและธุรกิจ', 'ทบทวนรายการทรัพย์สิน หุ้น หนี้สิน และผู้สืบทอดเพื่อความชัดเจนทางกฎหมาย', 'สร้างความต่อเนื่องให้กิจการและครอบครัวข้ามรุ่น'],
  ],
  isekai: [
    ['ข้อเสนอเปิดเส้นทางคาราวานต่างเมือง', 'สมาคมพ่อค้าเสนอร่วมจัดส่งสินค้าระหว่างเมืองที่ราคาแตกต่างกันจริง', 'ต้องชั่งน้ำหนักกำไรส่วนต่างกับค่าขนส่งและความเสี่ยงเส้นทาง'],
    ['ความขาดแคลนผลึกมานาในตลาดภูมิภาค', 'ปริมาณผลึกมานาในตลาดลดลงทำให้ต้นทุนโรงช่างเวทขยับตัวสูงขึ้น', 'ต้องหาผู้จัดหาทางเลือกหรือใช้ผลึกรีไซเคิล'],
    ['คำสั่งซื้อน้ำยาฟื้นฟูจากกิลด์นักผจญภัย', 'กิลด์ต้องการทำสัญญารับซื้อน้ำยาฟื้นฟูและยาถอนพิษจำนวนแน่นอนทุกเดือน', 'รับประกันอุปสงค์จริงหากโรงปรุงยามีวัตถุดิบเพียงพอ'],
    ['การขออนุญาตใช้สูตรอาคมและแบบแปลน', 'สำนักผลิตอื่นขอทำสัญญาเช่าลิขสิทธิ์สูตรวงจรรูนโดยจ่ายค่าตอบแทนตามยอดขายจริง', 'สร้างรายได้ค่าลิขสิทธิ์โดยไม่เสียสิทธิ์ผู้คิดค้น'],
    ['การปรับปรุงโรงช่างด้วยเตาหลอมมานา', 'โอกาสลงทุนติดตั้งอุปกรณ์เวทใหม่เพื่อลดต้นทุนต่อหน่วยและเพิ่มกำลังผลิต', 'ต้องใช้เงินทุนและเวลาฝึกช่างก่อนเห็นผลผลิตจริง'],
    ['การร่วมทุนหอรับฝากทรัพย์สินอาณาจักร', 'สมาคมการค้าเชิญร่วมทุนจัดตั้งหอรับฝากและบริการตั๋วแลกเงินข้ามเมือง', 'ต้องรักษาวินัยเงินสำรองและบัญชีคู่ให้สมดุล'],
    ['อุปสรรคด่านภาษีและข้อตกลงข้ามอาณาจักร', 'ทางการปรับอัตราภาษีนำเข้าสินค้าบางหมวด กระทบต้นทุนขบวนสินค้า', 'ต้องเจรจาเส้นทางใหม่หรือปรับหมวดสินค้าค้าขาย'],
    ['การรับมือฤดูหนาวและการเก็บรักษาสมุนไพร', 'อุณหภูมิลดลงส่งผลต่อผลผลิตสมุนไพรและการขนส่งข้ามหุบเขา', 'การมีหีบแช่เย็นรูนและสต็อกสำรองช่วยรักษาความต่อเนื่อง'],
    ['การขยายแบรนด์อุปกรณ์เวทสู่ตลาดครัวเรือน', 'ชาวเมืองเริ่มต้องการโคมไฟมานาและเครื่องกรองน้ำรูนที่ทนทานและประหยัด', 'เปิดตลาดผู้บริโภคขนาดใหญ่กว่ากลุ่มนักผจญภัย'],
    ['การจัดทำกฎบัตรตระกูลพ่อค้า', 'ตระกูลหารือการแยกเงินทุนบริษัทออกจากเงินใช้จ่ายส่วนตัวและวางแผนทายาท', 'ป้องกันความขัดแย้งและรักษากิจการข้ามชั่วอายุคน'],
  ],
  hunter: [
    ['สัญญาจัดซื้อวัสดุต่างมิติจากกิลด์ภาคสนาม', 'กิลด์ฮันเตอร์เสนอสัญญาจัดส่งแร่และผลึกเกตจริงเข้าโรงงานแปรรูป', 'สร้างเสถียรภาพห่วงโซ่อุปทานตามใบอนุญาตที่ถูกต้อง'],
    ['ความต้องการอุปกรณ์ป้องกันรุ่นใหม่หลังเกตผันผวน', 'ทีมภาคสนามต้องการชุดเกราะและเซนเซอร์ตรวจวัดที่ผ่านการทดสอบมาตรฐาน', 'โอกาสทางธุรกิจสำหรับโรงงานที่มีเทคโนโลยีและวัตถุดิบพร้อม'],
    ['การนำสิทธิบัตรเซนเซอร์เกตออกสู่ตลาด', 'ห้องวิจัยพร้อมโอนสิทธิ์ผลิตเซนเซอร์เตือนภัยสู่สายการผลิตเชิงพาณิชย์', 'ต้องจัดหาทุนผลิตจริงและจัดการสัญญาค่าลิขสิทธิ์'],
    ['การทำประกันภัยขบวนขนส่งวัสดุพลังงานมิติ', 'การขนส่งวัสดุจากเกตมีความเสี่ยงความเสียหาย ต้องพิจารณาเบี้ยประกันและวงเงินคุ้มครอง', 'ลดผลกระทบจากเหตุขัดข้องระหว่างทางอย่างเป็นระบบ'],
    ['แผนนำบริษัทเทคโนโลยีเข้าจดทะเบียนตลาดทุน', 'บริษัทมีผลประกอบการและงบดุลแข็งแกร่ง พร้อมพิจารณาออกหุ้นเพิ่มทุน', 'เพิ่มแหล่งเงินทุนระยะยาวภายใต้กฎธรรมาภิบาลเข้มงวด'],
    ['โครงการโครงช่วยเสริมแรงสำหรับแรงงานพลเรือน', 'โอกาสพัฒนาตลาดอุปกรณ์สำหรับผู้ไม่ตื่นพลังในภาคก่อสร้างและโลจิสติกส์', 'ขยายฐานลูกค้าขนาดใหญ่และสร้างคุณค่าต่อสังคมพลเรือน'],
    ['การประเมินคำเสนอซื้อกิจการในห่วงโซ่อุปทาน', 'มีโอกาสเข้าซื้อโรงงานชิ้นส่วนเพื่อเชื่อมสายการผลิตโดยตรวจสอบหนี้และทรัพย์สินจริง', 'ต้องวิเคราะห์มูลค่าพื้นฐานและเงินสดที่มีอย่างรอบคอบ'],
    ['การรับมือภาวะเศรษฐกิจชะลอตัวในภาคอุตสาหกรรม', 'คำสั่งซื้อในตลาดลดลงและต้นทุนสินเชื่อสูงขึ้น กิจการต้องปรับแผนการผลิต', 'รักษาสภาพคล่องและปรับตัวเพื่อรอจังหวะฟื้นตัว'],
    ['การขยายสายการรีไซเคิลผลึกและโลหะเกต', 'ต้นทุนแร่ใหม่สูงขึ้น ทำให้เทคโนโลยีรีไซเคิลช่วยลดต้นทุนและลดความเสี่ยงขาดแคลน', 'สร้างความยั่งยืนให้โรงงานในระยะยาว'],
    ['การส่งมอบพอร์ตการลงทุนและเครือบริษัทให้ทายาท', 'ทบทวนโครงสร้างกลุ่มบริษัท งบการเงินรวม และอำนาจบริหารสำหรับคนรุ่นต่อไป', 'รักษาความมั่นคงขององค์กรและเปิดเสรีภาพให้ทายาท'],
  ],
};

function buildEconomyStorylets240(): NarrativeStoryletArchetype2[] {
  const result: NarrativeStoryletArchetype2[] = [];
  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; count: number; prefix: string; arcOffset: number }> = [
    { world: 'common', count: 80, prefix: 'st_econ_com', arcOffset: 0 },
    { world: 'isekai', count: 80, prefix: 'st_econ_ise', arcOffset: 12 },
    { world: 'hunter', count: 80, prefix: 'st_econ_hun', arcOffset: 24 },
  ];

  const domains: Array<'economy' | 'career' | 'society' | 'education' | 'politics'> = [
    'economy',
    'career',
    'society',
    'education',
    'politics',
  ];
  const blueprintsA = [
    'bp_audit_contract_terms',
    'bp_establish_joint_partnership',
    'bp_delegate_org_task',
    'bp_craft_prototype_item',
    'bp_investigate_research_data',
  ];
  const blueprintsB = [
    'bp_ask_info_org_records',
    'bp_accept_project_role',
    'bp_contribute_world_research',
    'bp_establish_academy_school',
    'bp_honor_past_callback',
  ];
  const followUps = [
    'fu_042_friend_joins_org_project',
    'fu_012_research_peer_feedback',
    'fu_001_study_habit_gain',
    'fu_096_gen_community_honor',
    'fu_097_gen_research_foundation',
  ];

  for (const spec of specs) {
    const themes = ECON_STORYLET_THEMES[spec.world];
    for (let i = 0; i < spec.count; i++) {
      const id = `${spec.prefix}_${String(i + 1).padStart(3, '0')}`;
      const [baseTitle, situationTh, stakeTh] = themes[i % themes.length];
      const variantNo = Math.floor(i / themes.length) + 1;
      const titleTh = variantNo === 1 ? baseTitle : `${baseTitle} (วาระที่ ${variantNo})`;
      const domain = domains[i % domains.length];
      const arcId = ECONOMY_STORY_ARCS_36[spec.arcOffset + (i % 12)].arcTemplateId;
      const era: 'any' | 'post_first_gate' = spec.world === 'hunter' ? 'post_first_gate' : 'any';
      const minAge = 216 + (i % 4) * 24; // 18..24 years (>= 144 strictly, zero childhood leak!)
      const maxAge = 960;
      const priority: NarrativePriorityTier =
        i % 6 === 0 ? 'P4_ACTIVE_STORY' : i % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
      const lengthTier: AdaptiveStoryLengthTier = i % 5 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

      result.push({
        storyletId: id,
        semanticFamilyId: `sem_${id}`,
        scenarioIntent: `intent_${id}`,
        storyFunction: domain,
        worldScope: spec.world,
        eraScope: era,
        ageScope: { minAgeMonths: minAge, maxAgeMonths: maxAge },
        actorRoles: ['mentor'],
        requiredFacts: ['valid_economy_state'],
        forbiddenFacts: [],
        motivationRequirements: [`intent_${id}`],
        locationRequirements: ['valid_settlement'],
        knowledgeRequirements: ['observable_by_player'],
        grammarSignature: VALID_GRAMMAR,
        opportunityType: domain,
        actionBlueprintIds: [blueprintsA[i % blueprintsA.length], blueprintsB[i % blueprintsB.length], 'bp_decline_politely'],
        outcomeContract: {
          allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
          stateDiffDomains: ['economy', domain],
          producesCausalRecord: true,
        },
        followUpRuleIds: [followUps[i % followUps.length]],
        presentationPolicy: {
          channel: 'CHOICE_POPUP',
          priorityTier: priority,
          adaptiveLength: lengthTier,
        },
        cooldownPolicy: {
          exactMonths: 36,
          semanticMonths: 24,
          actorPairMonths: 24,
        },
        titleTemplateTh: titleTh,
        narrativeTemplateTh: `${situationTh} ณ {cityName} โดย {npcName} ได้ยื่นรายละเอียดตัวเลขและเงื่อนไขจริงแก่ {playerName}`,
        situationTh,
        stakeTh,
        arcTemplateId: arcId,
      });
    }
  }
  return result;
}

export const ECONOMY_STORYLET_ARCHETYPES_240: NarrativeStoryletArchetype2[] = buildEconomyStorylets240();

let phase117EconNarrativeRegistered = false;

export function ensurePhase117EconomyNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
} {
  if (!phase117EconNarrativeRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'phase_11_7_global_economy_narrative_pack',
      storylets: ECONOMY_STORYLET_ARCHETYPES_240,
      storyArcs: ECONOMY_STORY_ARCS_36,
    });
    phase117EconNarrativeRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: ECONOMY_STORYLET_ARCHETYPES_240.length,
      arcCount: ECONOMY_STORY_ARCS_36.length,
      errorCount: rep.errors.length,
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: ECONOMY_STORYLET_ARCHETYPES_240.length,
    arcCount: ECONOMY_STORY_ARCS_36.length,
    errorCount: 0,
  };
}
