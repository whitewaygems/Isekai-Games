import { CareerDefinition, CareerLevelStep } from '../../types/game';

function buildLevels(titles: string[], baseMults = [1.0, 1.35, 1.75, 2.25, 2.9]): CareerLevelStep[] {
  return titles.map((title, idx) => ({
    level: idx + 1,
    title,
    minMonthsAtPrevLevel: idx === 0 ? 0 : 12 + idx * 6,
    minCareerExperience: idx === 0 ? 0 : idx * 140,
    minPerformance: idx === 0 ? 0 : 45 + idx * 8,
    salaryMultiplier: baseMults[idx] || 1 + idx * 0.4
  }));
}

export const CAREERS_DATA: CareerDefinition[] = [
  // Childhood & Unemployed / Retired States
  {
    id: 'career_child',
    name: 'วัยเยาว์ในครอบครัว',
    world: 'common',
    category: 'civilian',
    tier: 0,
    minAgeYears: 0,
    monthlySalary: 0,
    careerLevels: buildLevels(['เด็กน้อยในครอบครัว', 'เยาวชนวัยเรียนรู้', 'วัยรุ่นเตรียมสู่อนาคต'], [0, 0, 0]),
    nextCareers: [],
    description: 'เติบโตและเรียนรู้โลกกว้างภายใต้การดูแลของครอบครัว'
  },
  {
    id: 'career_unemployed',
    name: 'ว่างงาน / แสวงหาเส้นทางใหม่',
    world: 'common',
    category: 'civilian',
    tier: 0,
    minAgeYears: 15,
    monthlySalary: 0,
    careerLevels: buildLevels(['ผู้ว่างงาน', 'รับจ้างทั่วไปรายวัน', 'ผู้แสวงหาโอกาสใหม่'], [0, 0, 0]),
    nextCareers: [],
    description: 'อยู่ในช่วงพักงานหรือกำลังค้นหาโอกาสและสายอาชีพใหม่'
  },

  // =========================================================
  // ISEKAI CAREERS (16 DISTINCT CAREERS ACROSS 6 SPECIALIZATIONS)
  // =========================================================

  // 1. ADVENTURER TRACK
  {
    id: 'isekai_apprentice_adventurer',
    name: 'นักผจญภัยฝึกหัด',
    world: 'isekai',
    category: 'combat',
    specializationGroup: 'ADVENTURER',
    specializationTracks: ['Exploration', 'Combat', 'Guild Leadership'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 38,
    statRequirements: { str: 18, vit: 15 },
    careerLevels: buildLevels([
      'นักผจญภัยฝึกหัดชั้นทองแดง',
      'นักผจญภัยลาดตระเวนกำแพงเมือง',
      'นักผจญภัยชำนาญเส้นทาง',
      'หัวหน้าชุดสำรวจย่อย'
    ]),
    requiredExperience: 0,
    promotionRules: 'สะสมผลงานภารกิจกิลด์และประสบการณ์สำรวจครบเกณฑ์',
    risks: 'ความเสี่ยงบาดเจ็บจากมอนสเตอร์นอกกำแพงเมือง',
    alternativePaths: ['isekai_squire_soldier', 'isekai_merchant_peddler'],
    nextCareers: ['isekai_vanguard_adventurer', 'isekai_royal_knight'],
    description: 'รับภารกิจเก็บสมุนไพรและล่าอสูรระดับต่ำรอบกำแพงเมือง',
    switchCostMoney: 50
  },
  {
    id: 'isekai_vanguard_adventurer',
    name: 'นักผจญภัยแนวหน้า',
    world: 'isekai',
    category: 'combat',
    specializationGroup: 'ADVENTURER',
    specializationTracks: ['Exploration', 'Combat', 'Guild Leadership'],
    tier: 2,
    minAgeYears: 18,
    monthlySalary: 145,
    statRequirements: { str: 38, agi: 32, vit: 35 },
    rankRequirement: 'D',
    careerLevels: buildLevels([
      'นักผจญภัยแนวหน้าชั้นเงิน',
      'ผู้บุกเบิกเขาวงกตชั้นกลาง',
      'รองหัวหน้าปาร์ตี้จู่โจม',
      'นักล่าอสูรเกียรติยศ'
    ]),
    requiredExperience: 120,
    promotionRules: 'ผ่านภารกิจดันเจี้ยนระดับ D ขึ้นไปและมีผลงานต่อเนื่อง',
    risks: 'กับดักโบราณและมอนสเตอร์กลายพันธุ์ในเขาวงกต',
    alternativePaths: ['isekai_royal_knight', 'isekai_blacksmith_artisan'],
    nextCareers: ['isekai_party_captain', 'isekai_guild_master'],
    description: 'บุกเบิกเขาวงกตโบราณและปราบสัตว์อสูรที่คุกคามคาราวาน',
    switchCostMoney: 200
  },
  {
    id: 'isekai_party_captain',
    name: 'หัวหน้ากลุ่มสำรวจเขาวงกต',
    world: 'isekai',
    category: 'combat',
    specializationGroup: 'ADVENTURER',
    specializationTracks: ['Exploration', 'Combat', 'Guild Leadership'],
    tier: 3,
    minAgeYears: 22,
    monthlySalary: 380,
    statRequirements: { str: 55, sense: 50, fame: 35 },
    rankRequirement: 'B',
    careerLevels: buildLevels([
      'กัปตันปาร์ตี้ชั้นทองคำ',
      'ผู้บัญชาการกองสำรวจโบราณสถาน',
      'หัวหน้าคณะพิชิตหุบเหวลึก',
      'ขุนพลนักผจญภัยแห่งเอลโดรา'
    ]),
    requiredExperience: 300,
    promotionRules: 'นำทีมพิชิตดันเจี้ยนระดับสูงและสร้างชื่อเสียงในสมาคม',
    risks: 'ภาระความรับผิดชอบต่อชีวิตลูกทีมในดันเจี้ยนระดับอันตราย',
    nextCareers: ['isekai_guild_master', 'isekai_mythic_champion'],
    description: 'นำกองกำลังนักผจญภัยชั้นยอดพิชิตดันเจี้ยนระดับลึก',
    switchCostMoney: 600
  },
  {
    id: 'isekai_guild_master',
    name: 'ประมุขสมาคมนักผจญภัยสาขาใหญ่',
    world: 'isekai',
    category: 'guild',
    specializationGroup: 'ADVENTURER',
    specializationTracks: ['Guild Leadership', 'Administration', 'Diplomacy'],
    tier: 4,
    minAgeYears: 28,
    monthlySalary: 950,
    statRequirements: { int: 55, fame: 65, str: 55 },
    rankRequirement: 'A',
    careerLevels: buildLevels([
      'รองประมุขสมาคมสาขาเมืองหลวง',
      'ประมุขสมาคมนักผจญภัยสาขาใหญ่',
      'กรรมการบริหารสภากิลด์แห่งทวีป',
      'มหาประมุขสหพันธ์นักผจญภัยสูงสุด'
    ]),
    requiredExperience: 500,
    nextCareers: ['isekai_mythic_champion', 'isekai_noble_lord'],
    description: 'บริหารภารกิจความมั่นคงของทวีปและบัญชาการเหล่านักผจญภัย',
    switchCostMoney: 1500
  },
  {
    id: 'isekai_mythic_champion',
    name: 'วีรชนผู้พิทักษ์ทวีป',
    world: 'isekai',
    category: 'combat',
    specializationGroup: 'ADVENTURER',
    specializationTracks: ['Combat', 'Exploration', 'Guild Leadership'],
    tier: 5,
    minAgeYears: 25,
    monthlySalary: 2200,
    statRequirements: { str: 75, mana: 70, fame: 80 },
    rankRequirement: 'S',
    careerLevels: buildLevels([
      'วีรชนแห่งราชอาณาจักร',
      'ผู้พิทักษ์มงกุฎผลึก',
      'จอมทัพผู้สยบภัยพิบัติ',
      'ตำนานที่มีลมหายใจแห่งเอลโดรา'
    ]),
    nextCareers: [],
    description: 'ตัวตนระดับตำนานที่เป็นเสาหลักปกป้องอาณาจักรจากภัยพิบัติจอมมาร',
    switchCostMoney: 3000
  },

  // 2. MAGIC PROFESSION & SCHOLAR TRACK
  {
    id: 'isekai_apprentice_mage',
    name: 'นักเวทฝึกหัดหอคอยศิลา',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'MAGIC_PROFESSION',
    specializationTracks: ['Magic Research', 'Healing', 'Education'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 48,
    statRequirements: { int: 24, mana: 22 },
    careerLevels: buildLevels([
      'ผู้ช่วยคัดลอกคัมภีร์เวท',
      'นักเวทฝึกหัดชั้นต้น',
      'นักเวทผู้ดูแลวงจรศิลา',
      'นักวิจัยมนตราประจำหอคอย'
    ]),
    nextCareers: ['isekai_court_mage', 'isekai_arcane_scholar', 'isekai_temple_healer'],
    description: 'ศึกษาวงจรเวทและคัดลอกคัมภีร์มนตราในหอคอยเวทมนตร์',
    switchCostMoney: 80
  },
  {
    id: 'isekai_arcane_scholar',
    name: 'นักปราชญ์หอจดหมายเหตุหลวง',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'SCHOLAR',
    specializationTracks: ['Research', 'Teaching', 'Administration'],
    tier: 2,
    minAgeYears: 18,
    monthlySalary: 165,
    statRequirements: { int: 38 },
    careerLevels: buildLevels([
      'บัณฑิตผู้ช่วยวิจัยโบราณคดี',
      'นักปราชญ์ประจำหอสมุดหลวง',
      'หัวหน้าคณะชำระประวัติศาสตร์ทวีป',
      'ราชบัณฑิตที่ปรึกษาสภาขุนนาง'
    ]),
    nextCareers: ['isekai_magic_professor', 'isekai_royal_chancellor'],
    description: 'ค้นคว้าตำราประวัติศาสตร์ กฎหมายอาณาจักร และอารยธรรมยุคบรรพกาล',
    switchCostMoney: 160
  },
  {
    id: 'isekai_temple_healer',
    name: 'นักบวชเวทฟื้นฟูประจำวิหารแสง',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'MAGIC_PROFESSION',
    specializationTracks: ['Healing', 'Education', 'Magic Research'],
    tier: 2,
    minAgeYears: 17,
    monthlySalary: 155,
    statRequirements: { int: 32, mana: 34 },
    careerLevels: buildLevels([
      'นักบวชฝึกหัดวิหารแห่งแสง',
      'ผู้เยียวยาประจำสถานพยาบาลหลวง',
      'หัวหน้านักบวชเวทชำระล้าง',
      'มหาปุโรหิตแห่งพรศักดิ์สิทธิ์'
    ]),
    nextCareers: ['isekai_magic_professor', 'isekai_court_mage'],
    description: 'รักษาอาการบาดเจ็บของนักผจญภัยและประชาชนด้วยมนตราแห่งการเยียวยา',
    switchCostMoney: 150
  },
  {
    id: 'isekai_court_mage',
    name: 'นักเวทประจำราชสำนัก',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'MAGIC_PROFESSION',
    specializationTracks: ['Magic Research', 'Healing', 'Education'],
    tier: 2,
    minAgeYears: 19,
    monthlySalary: 215,
    statRequirements: { int: 45, mana: 48 },
    rankRequirement: 'D',
    careerLevels: buildLevels([
      'นักเวทตรีประจำราชสำนัก',
      'นักเวทโทผู้ดูแลม่านพลังเมืองหลวง',
      'นักเวทเอกที่ปรึกษากองทัพเวท',
      'รองเจ้ากรมเวทมนตร์หลวง'
    ]),
    nextCareers: ['isekai_magic_professor', 'isekai_archmage_tower'],
    description: 'วิจัยเวทมนตร์ยุทธศาสตร์และดูแลม่านพลังป้องกันเมืองหลวง',
    switchCostMoney: 300
  },
  {
    id: 'isekai_magic_professor',
    name: 'อาจารย์ใหญ่สถาบันมนตรา',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'SCHOLAR',
    specializationTracks: ['Teaching', 'Research', 'Administration'],
    tier: 3,
    minAgeYears: 24,
    monthlySalary: 490,
    statRequirements: { int: 65, mana: 62, fame: 40 },
    rankRequirement: 'B',
    careerLevels: buildLevels([
      'อาจารย์ประจำภาควิชาเวทพื้นฐาน',
      'หัวหน้าภาควิชาอักขระโบราณ',
      'รองอธิการบดีสถาบันมนตราหลวง',
      'อธิการบดีสูงสุดแห่งสถาบันเวทเอลโดรา'
    ]),
    nextCareers: ['isekai_archmage_tower', 'isekai_royal_chancellor'],
    description: 'ถ่ายทอดศาสตร์เวทชั้นสูงและวิจัยอักขระโบราณ',
    switchCostMoney: 800
  },
  {
    id: 'isekai_archmage_tower',
    name: 'เจ้าหอคอยมหาปราชญ์เวท',
    world: 'isekai',
    category: 'research',
    specializationGroup: 'MAGIC_PROFESSION',
    specializationTracks: ['Magic Research', 'Education', 'Administration'],
    tier: 4,
    minAgeYears: 30,
    monthlySalary: 1450,
    statRequirements: { int: 80, mana: 82, fame: 70 },
    rankRequirement: 'S',
    careerLevels: buildLevels([
      'ผู้พิทักษ์หอคอยศิลาดารา',
      'เจ้าหอคอยมหาปราชญ์เวท',
      'จอมเวทสูงสุดแห่งสภาเจ็ดดารา',
      'มหาปราชญ์ผู้หยั่งรู้สัจธรรมแห่งมานา'
    ]),
    nextCareers: [],
    description: 'ผู้นำสูงสุดแห่งวงการเวทมนตร์ผู้กุมความลับแห่งทวยเทพ',
    switchCostMoney: 2000
  },

  // 3. CRAFTSMAN TRACK
  {
    id: 'isekai_blacksmith_artisan',
    name: 'ช่างฝีมือและนักเล่นแร่แปรธาตุ',
    world: 'isekai',
    category: 'craft',
    specializationGroup: 'CRAFTSMAN',
    specializationTracks: ['Smithing', 'Alchemy', 'Enchantment'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 55,
    statRequirements: { str: 20, int: 20 },
    careerLevels: buildLevels([
      'ลูกมือโรงตีเหล็กและเตาหลอม',
      'ช่างฝีมือประจำสมาคมหัตถกรรม',
      'นายช่างสลักอักขระเวทและปรุงยา',
      'หัวหน้าโรงงานศัสตราวุธเมืองหลวง',
      'ปรมาจารย์ช่างหลวงแห่งเอลโดรา'
    ]),
    nextCareers: ['isekai_grand_artificer', 'isekai_chamber_master'],
    description: 'ตีดาบเวทมนตร์ ปรุงโพชั่น และสลักรูนเสริมพลังให้เหล่านักผจญภัย',
    switchCostMoney: 90
  },
  {
    id: 'isekai_grand_artificer',
    name: 'ปรมาจารย์ศัสตราเวทและแปรธาตุหลวง',
    world: 'isekai',
    category: 'craft',
    specializationGroup: 'CRAFTSMAN',
    specializationTracks: ['Smithing', 'Alchemy', 'Enchantment'],
    tier: 3,
    minAgeYears: 23,
    monthlySalary: 540,
    statRequirements: { int: 52, str: 42, fame: 35 },
    careerLevels: buildLevels([
      'นายช่างเอกแห่งสมาคมช่างฝีมือ',
      'ผู้อำนวยการโรงหลอมศัสตราเวทหลวง',
      'ปรมาจารย์แปรธาตุระดับแผ่นดิน',
      'ผู้สร้างศัสตราในตำนานแห่งทวยเทพ'
    ]),
    nextCareers: ['isekai_chamber_master', 'isekai_noble_lord'],
    description: 'สร้างยุทธภัณฑ์ระดับตำนานและควบคุมมาตรฐานงานช่างทั่วราชอาณาจักร',
    switchCostMoney: 750
  },

  // 4. MILITARY & NOBILITY TRACK
  {
    id: 'isekai_squire_soldier',
    name: 'ทหารกองรักษาการณ์',
    world: 'isekai',
    category: 'military',
    specializationGroup: 'NOBILITY',
    specializationTracks: ['Administration', 'Leadership', 'Combat'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 42,
    statRequirements: { str: 20, vit: 20 },
    careerLevels: buildLevels([
      'พลทหารฝึกหัดกองรักษาการณ์',
      'สิบเอกลาดตระเวนกำแพงชั้นนอก',
      'หัวหน้าหมวดป้องกันป้อมปราการ',
      'นายกองรักษาความสงบเขตเมือง'
    ]),
    nextCareers: ['isekai_royal_knight'],
    description: 'รักษาความสงบเรียบร้อยตามแนวชายแดนและป้อมปราการ',
    switchCostMoney: 40
  },
  {
    id: 'isekai_royal_knight',
    name: 'อัศวินตราพยัคฆ์ทองคำ',
    world: 'isekai',
    category: 'military',
    specializationGroup: 'NOBILITY',
    specializationTracks: ['Leadership', 'Diplomacy', 'Administration'],
    tier: 2,
    minAgeYears: 19,
    monthlySalary: 235,
    statRequirements: { str: 46, vit: 45, fame: 25 },
    careerLevels: buildLevels([
      'อัศวินองครักษ์ชั้นต้น',
      'อัศวินหัวหน้ากองร้อยพยัคฆ์ทองคำ',
      'ขุนพลอัศวินพิทักษ์ราชบัลลังก์',
      'รองแม่ทัพกองอัศวินหลวง'
    ]),
    nextCareers: ['isekai_knight_commander', 'isekai_noble_lord'],
    description: 'อัศวินผู้ถวายสัตย์ปกป้องราชบัลลังก์และออกศึกแนวหน้า',
    switchCostMoney: 350,
    permanentLockOnLeave: true
  },
  {
    id: 'isekai_knight_commander',
    name: 'ผู้บัญชาการกองทัพอัศวินหลวง',
    world: 'isekai',
    category: 'military',
    specializationGroup: 'NOBILITY',
    specializationTracks: ['Leadership', 'Administration', 'Diplomacy'],
    tier: 4,
    minAgeYears: 27,
    monthlySalary: 1100,
    statRequirements: { str: 68, vit: 65, int: 50, fame: 60 },
    careerLevels: buildLevels([
      'ผู้บัญชาการกองพลอัศวินแนวหน้า',
      'แม่ทัพภาคพื้นชายแดน',
      'ผู้บัญชาการสูงสุดกองทัพอัศวินหลวง',
      'จอมทัพพิทักษ์ราชอาณาจักรเอลโดรา'
    ]),
    nextCareers: ['isekai_noble_lord', 'isekai_royal_chancellor'],
    description: 'แม่ทัพใหญ่ผู้วางแผนยุทธศาสตร์สงครามระหว่างอาณาจักร',
    switchCostMoney: 1200,
    permanentLockOnLeave: true
  },

  // 5. MERCHANT & NOBILITY TRACK
  {
    id: 'isekai_merchant_peddler',
    name: 'พ่อค้าคาราวานต่างแดน',
    world: 'isekai',
    category: 'commerce',
    specializationGroup: 'MERCHANT',
    specializationTracks: ['Trading', 'Logistics', 'Investment'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 62,
    statRequirements: { int: 18 },
    careerLevels: buildLevels([
      'ลูกมือพ่อค้า',
      'พ่อค้า',
      'เจ้าของร้าน',
      'เจ้าของเครือข่ายการค้า',
      'ผู้นำสมาคมพาณิชย์'
    ]),
    nextCareers: ['isekai_chamber_master', 'isekai_noble_lord'],
    description: 'ซื้อขายแลกเปลี่ยนสินค้าเวทมนตร์และแร่หายากระหว่างเมือง',
    switchCostMoney: 100
  },
  {
    id: 'isekai_chamber_master',
    name: 'ประธานหอการค้าหลวง',
    world: 'isekai',
    category: 'commerce',
    specializationGroup: 'MERCHANT',
    specializationTracks: ['Trading', 'Logistics', 'Investment'],
    tier: 3,
    minAgeYears: 24,
    monthlySalary: 780,
    statRequirements: { int: 58, luck: 40, fame: 45 },
    careerLevels: buildLevels([
      'กรรมการบริหารหอการค้าเมืองหลวง',
      'รองประธานหอการค้าหลวง',
      'ประธานหอการค้าหลวงแห่งเอลโดรา',
      'เจ้าสัวผู้กุมเส้นทางการค้าสามอาณาจักร'
    ]),
    nextCareers: ['isekai_noble_lord', 'isekai_royal_chancellor'],
    description: 'กุมเส้นทางการค้าและคลังเสบียงหลักของอาณาจักร',
    switchCostMoney: 1500
  },
  {
    id: 'isekai_noble_lord',
    name: 'ขุนนางผู้ครองนครศักดินา',
    world: 'isekai',
    category: 'noble',
    specializationGroup: 'NOBILITY',
    specializationTracks: ['Administration', 'Diplomacy', 'Leadership'],
    tier: 4,
    minAgeYears: 25,
    monthlySalary: 1350,
    statRequirements: { int: 60, fame: 70 },
    careerLevels: buildLevels([
      'บารอนผู้ดูแลเขตศักดินาชายขอบ',
      'ไวเคานต์ผู้ปกครองเมืองการค้า',
      'เอิร์ลผู้ครองนครศักดินาหลัก',
      'ดยุกผู้ทรงอิทธิพลแห่งสภาสูง'
    ]),
    nextCareers: ['isekai_royal_chancellor'],
    description: 'ปกครองดินแดน เก็บภาษี และตัดสินชะตาทางการเมืองของราชสำนัก',
    switchCostMoney: 2500,
    permanentLockOnLeave: true
  },
  {
    id: 'isekai_royal_chancellor',
    name: 'อัครมหาเสนาบดีแห่งราชสำนัก',
    world: 'isekai',
    category: 'noble',
    specializationGroup: 'NOBILITY',
    specializationTracks: ['Administration', 'Diplomacy', 'Leadership'],
    tier: 5,
    minAgeYears: 30,
    monthlySalary: 1950,
    statRequirements: { int: 76, fame: 78 },
    careerLevels: buildLevels([
      'เสนาบดีกรมคลังและการปกครอง',
      'องคมนตรีที่ปรึกษาราชบัลลังก์',
      'อัครมหาเสนาบดีแห่งเอลโดรา',
      'ผู้สำเร็จราชการสูงสุดแห่งทวีป'
    ]),
    nextCareers: [],
    description: 'บริหารราชการแผ่นดิน เจรจาสนธิสัญญาระหว่างอาณาจักร และกำหนดนโยบายระดับทวีป',
    switchCostMoney: 3000
  },

  // =========================================================
  // HUNTER CAREERS (15 DISTINCT CAREERS ACROSS 6 SPECIALIZATIONS)
  // =========================================================

  // 1. HUNTER SUPPORT TRACK
  {
    id: 'hunter_porter',
    name: 'พอร์ตเตอร์และผู้สนับสนุนทีมเรด',
    world: 'hunter',
    category: 'civilian',
    specializationGroup: 'HUNTER_SUPPORT',
    specializationTracks: ['Porter', 'Analyst', 'Medic', 'Coordinator'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 58,
    statRequirements: { vit: 18, str: 16 },
    careerLevels: buildLevels([
      'พอร์ตเตอร์ฝึกหัดประจำเกตระดับต่ำ',
      'เจ้าหน้าที่ลำเลียงและเก็บกู้แกนเวท',
      'หัวหน้าชุดสนับสนุนภาคสนาม',
      'ผู้ประสานงานยุทธวิธีเรดอาวุโส'
    ]),
    nextCareers: ['hunter_licensed_e', 'hunter_tactical_analyst', 'hunter_assoc_officer', 'hunter_corp_entrepreneur'],
    description: 'ขนเสบียงและเก็บกู้หินเวทในเกตระดับปลอดภัย เสี่ยงชีวิตแต่รายได้ดี',
    switchCostMoney: 50
  },
  {
    id: 'hunter_tactical_analyst',
    name: 'นักวิเคราะห์ยุทธวิธีเกตและแพทย์สนาม',
    world: 'hunter',
    category: 'research',
    specializationGroup: 'HUNTER_SUPPORT',
    specializationTracks: ['Analyst', 'Medic', 'Coordinator'],
    tier: 2,
    minAgeYears: 18,
    monthlySalary: 195,
    statRequirements: { int: 36, sense: 28 },
    careerLevels: buildLevels([
      'ผู้ช่วยวิเคราะห์สัญญาณมอนสเตอร์',
      'นักวิเคราะห์ยุทธวิธีและปฐมพยาบาลเรด',
      'หัวหน้าศูนย์บัญชาการสนับสนุนหน้าเกต',
      'ผู้อำนวยการฝ่ายยุทธการสนับสนุนฮันเตอร์'
    ]),
    nextCareers: ['hunter_guild_executive', 'hunter_gate_researcher', 'hunter_assoc_inspector'],
    description: 'วิเคราะห์แผนผังรอยแยก ประสานงานกู้ภัย และดูแลหน่วยแพทย์ฉุกเฉินหน้าเกต',
    switchCostMoney: 180
  },

  // 2. HUNTER COMBAT TRACK
  {
    id: 'hunter_licensed_e',
    name: 'ฮันเตอร์อิสระ',
    world: 'hunter',
    category: 'combat',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Combat', 'Raid Leadership', 'Guild Management'],
    tier: 1,
    minAgeYears: 15,
    monthlySalary: 125,
    rankRequirement: 'E',
    requiredFlags: ['hunter_awakened'],
    careerLevels: buildLevels([
      'ฮันเตอร์อิสระขึ้นทะเบียนใหม่',
      'ฮันเตอร์รับจ้างประจำเขตเมือง',
      'ฮันเตอร์อิสระมืออาชีพ',
      'หัวหน้าทีมฮันเตอร์รับจ้างอิสระ'
    ]),
    nextCareers: ['hunter_strike_member', 'hunter_assoc_inspector'],
    description: 'ผู้ตื่นพลังที่ได้รับใบอนุญาตลงดันเจี้ยนจากสมาคมฮันเตอร์',
    switchCostMoney: 100
  },
  {
    id: 'hunter_strike_member',
    name: 'ฮันเตอร์หน่วยจู่โจมหลักของกิลด์',
    world: 'hunter',
    category: 'combat',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Combat', 'Raid Leadership', 'Guild Management'],
    tier: 2,
    minAgeYears: 18,
    monthlySalary: 325,
    statRequirements: { str: 38, agi: 35, sense: 35 },
    rankRequirement: 'D',
    requiredFlags: ['hunter_awakened'],
    careerLevels: buildLevels([
      'สมาชิกหน่วยจู่โจมที่ 3',
      'สมาชิกหน่วยจู่โจมหลักของกิลด์',
      'รองหัวหน้าชุดปะทะแนวหน้า',
      'เอซประจำหน่วยจู่โจมกิลด์ใหญ่'
    ]),
    nextCareers: ['hunter_raid_captain', 'hunter_guild_executive'],
    description: 'สมาชิกปาร์ตี้แนวหน้าของกิลด์ใหญ่ ลุยเกตระดับกลางเป็นประจำ',
    switchCostMoney: 300
  },
  {
    id: 'hunter_raid_captain',
    name: 'หัวหน้าทีมเรดพิชิตเกตระดับสูง',
    world: 'hunter',
    category: 'combat',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Raid Leadership', 'Combat', 'Guild Management'],
    tier: 3,
    minAgeYears: 21,
    monthlySalary: 720,
    statRequirements: { str: 56, sense: 55, fame: 40 },
    rankRequirement: 'B',
    requiredFlags: ['hunter_awakened'],
    careerLevels: buildLevels([
      'กัปตันทีมเรดระดับ B',
      'ผู้บัญชาการหน่วยปราบปราม Red Gate',
      'หัวหน้ากองกำลังจู่โจมพิเศษของกิลด์',
      'รองมาสเตอร์กิลด์ฝ่ายปฏิบัติการรบ'
    ]),
    nextCareers: ['hunter_guild_master', 'hunter_national_authority'],
    description: 'สั่งการทีมเรดเข้าเคลียร์เกตสีแดงและป้องกันเหตุการณ์ดันเจี้ยนเบรก',
    switchCostMoney: 800
  },
  {
    id: 'hunter_guild_executive',
    name: 'ผู้บริหารยุทธศาสตร์กิลด์',
    world: 'hunter',
    category: 'guild',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Guild Management', 'Raid Leadership', 'Investment'],
    tier: 3,
    minAgeYears: 23,
    monthlySalary: 680,
    statRequirements: { int: 55, fame: 45 },
    careerLevels: buildLevels([
      'ผู้จัดการฝ่ายสัมปทานเกต',
      'ผู้อำนวยการฝ่ายทรัพยากรและสรรหาฮันเตอร์',
      'รองประธานบริหารยุทธศาสตร์กิลด์',
      'ประธานเจ้าหน้าที่บริหารเครือข่ายกิลด์'
    ]),
    nextCareers: ['hunter_guild_master', 'hunter_corp_tycoon'],
    description: 'บริหารสัญญาสัมปทานเกต ประมูลหินเวท และคัดเลือกฮันเตอร์เข้ากิลด์',
    switchCostMoney: 750
  },
  {
    id: 'hunter_guild_master',
    name: 'มาสเตอร์กิลด์ระดับแนวหน้า',
    world: 'hunter',
    category: 'guild',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Guild Management', 'Raid Leadership', 'Combat'],
    tier: 4,
    minAgeYears: 26,
    monthlySalary: 1550,
    statRequirements: { int: 60, fame: 70 },
    rankRequirement: 'A',
    careerLevels: buildLevels([
      'มาสเตอร์กิลด์ระดับภูมิภาค',
      'มาสเตอร์กิลด์ชั้นนำระดับประเทศ',
      'ประธานสหพันธ์กิลด์ฮันเตอร์',
      'ผู้ทรงอิทธิพลสูงสุดแห่งวงการกิลด์โลก'
    ]),
    nextCareers: ['hunter_national_authority'],
    description: 'ผู้นำสูงสุดของกิลด์ฮันเตอร์ที่มีอิทธิพลต่อเศรษฐกิจและความมั่นคงของชาติ',
    switchCostMoney: 2000
  },
  {
    id: 'hunter_national_authority',
    name: 'ฮันเตอร์ระดับยุทธศาสตร์ชาติ',
    world: 'hunter',
    category: 'combat',
    specializationGroup: 'HUNTER',
    specializationTracks: ['Combat', 'Raid Leadership', 'Guild Management'],
    tier: 5,
    minAgeYears: 25,
    monthlySalary: 2800,
    statRequirements: { str: 78, mana: 75, sense: 75, fame: 85 },
    rankRequirement: 'S',
    requiredFlags: ['hunter_awakened'],
    careerLevels: buildLevels([
      'ฮันเตอร์ระดับ S แถวหน้าของประเทศ',
      'ฮันเตอร์ระดับยุทธศาสตร์ชาติ',
      'ผู้บัญชาการแนวรบป้องกันมนุษยชาติ',
      'เสาหลักสูงสุดแห่งยุคสมัยรอยแยก'
    ]),
    nextCareers: [],
    description: 'ผู้ตื่นพลังที่มีอำนาจเทียบเท่ากองทัพหนึ่งประเทศ ความหวังสุดท้ายของมนุษยชาติ',
    switchCostMoney: 4000
  },

  // 3. RESEARCH TRACK
  {
    id: 'hunter_gate_researcher',
    name: 'นักวิจัยอนุภาคเกตและมิติ',
    world: 'hunter',
    category: 'research',
    specializationGroup: 'RESEARCH',
    specializationTracks: ['Gate Science', 'Monster Ecology', 'Energy Research'],
    tier: 2,
    minAgeYears: 18,
    monthlySalary: 245,
    statRequirements: { int: 42, sense: 28 },
    careerLevels: buildLevels([
      'นักวิจัยผู้ช่วยห้องปฏิบัติการอีเธอร์',
      'นักวิจัยอนุภาคเกตและนิเวศวิทยามอนสเตอร์',
      'หัวหน้าโครงการวิจัยพลังงานหินเวท',
      'นักวิทยาศาสตร์อาวุโสระดับชาติ'
    ]),
    nextCareers: ['hunter_chief_scientist', 'hunter_guild_executive'],
    description: 'วิเคราะห์คลื่นความถี่เกตและพัฒนาอุปกรณ์ตรวจจับดันเจี้ยนเบรก',
    switchCostMoney: 250
  },
  {
    id: 'hunter_chief_scientist',
    name: 'ผู้อำนวยการสถาบันวิจัยอีเธอร์แห่งชาติ',
    world: 'hunter',
    category: 'research',
    specializationGroup: 'RESEARCH',
    specializationTracks: ['Gate Science', 'Energy Research', 'Monster Ecology'],
    tier: 4,
    minAgeYears: 28,
    monthlySalary: 1180,
    statRequirements: { int: 78, sense: 55, fame: 55 },
    careerLevels: buildLevels([
      'รองผู้อำนวยการศูนย์วิจัยมิติ',
      'ผู้อำนวยการสถาบันวิจัยอีเธอร์แห่งชาติ',
      'ประธานสภาวิทยาศาสตร์และเทคโนโลยีเกต',
      'บิดาแห่งวิทยาการพลังงานมิติยุคใหม่'
    ]),
    nextCareers: ['hunter_government_minister'],
    description: 'หัวหน้านักวิทยาศาสตร์ผู้สร้างอาวุธหินเวทและระบบเตือนภัยเกตระดับโลก',
    switchCostMoney: 1500
  },

  // 4. GOVERNMENT & MILITARY TRACK
  {
    id: 'hunter_assoc_officer',
    name: 'เจ้าหน้าที่สมาคมฮันเตอร์',
    world: 'hunter',
    category: 'civilian',
    specializationGroup: 'GOVERNMENT',
    specializationTracks: ['Public Administration', 'Crisis Management', 'Management'],
    tier: 1,
    minAgeYears: 18,
    monthlySalary: 135,
    statRequirements: { int: 28, vit: 22 },
    careerLevels: buildLevels([
      'พนักงานสมาคมฝึกหัด',
      'เจ้าหน้าที่สมาคม',
      'เจ้าหน้าที่อาวุโส',
      'หัวหน้าแผนก',
      'ผู้บริหารสมาคม'
    ]),
    nextCareers: ['hunter_assoc_inspector', 'hunter_guild_executive', 'hunter_government_minister'],
    description: 'ประเมินระดับเกต ประสานงานกู้ภัย และควบคุมกฎระเบียบของผู้ตื่นพลัง',
    switchCostMoney: 100
  },
  {
    id: 'hunter_assoc_inspector',
    name: 'ผู้ตรวจการพิเศษสมาคมฮันเตอร์',
    world: 'hunter',
    category: 'military',
    specializationGroup: 'GOVERNMENT',
    specializationTracks: ['Crisis Management', 'Public Administration'],
    tier: 3,
    minAgeYears: 24,
    monthlySalary: 610,
    statRequirements: { int: 52, sense: 48, vit: 45 },
    careerLevels: buildLevels([
      'ผู้ตรวจการภาคสนาม',
      'ผู้ตรวจการพิเศษฝ่ายควบคุมกิลด์',
      'ผู้อำนวยการสำนักเฝ้าระวังอาชญากรรมฮันเตอร์',
      'รองประธานสมาคมฮันเตอร์ฝ่ายความมั่นคง'
    ]),
    nextCareers: ['hunter_guild_master', 'hunter_government_minister'],
    description: 'สืบสวนอาชญากรรมของผู้ตื่นพลังและควบคุมความขัดแย้งระหว่างกิลด์ใหญ่',
    switchCostMoney: 600,
    permanentLockOnLeave: true
  },
  {
    id: 'hunter_defense_soldier',
    name: 'ทหารหน่วยรบต่อต้านมอนสเตอร์',
    world: 'hunter',
    category: 'military',
    specializationGroup: 'GOVERNMENT',
    specializationTracks: ['Crisis Management', 'Public Administration'],
    tier: 1,
    minAgeYears: 18,
    monthlySalary: 115,
    statRequirements: { str: 25, vit: 25 },
    careerLevels: buildLevels([
      'พลทหารหน่วยป้องกันเขตเกต',
      'หัวหน้าชุดปฏิบัติการอาวุธหินเวท',
      'ผู้บังคับหมวดปืนใหญ่พลังงานมิติ',
      'ผู้บังคับกองร้อยป้องกันมหานคร'
    ]),
    nextCareers: ['hunter_special_commander', 'hunter_assoc_inspector'],
    description: 'กำลังพลกองทัพที่ใช้อาวุธสมัยใหม่ผสมแก่นหินเวทป้องกันแนวเขตเมือง',
    switchCostMoney: 80
  },
  {
    id: 'hunter_special_commander',
    name: 'ผู้บัญชาการกองกำลังป้องกันภัยเกต',
    world: 'hunter',
    category: 'military',
    specializationGroup: 'GOVERNMENT',
    specializationTracks: ['Crisis Management', 'Public Administration'],
    tier: 3,
    minAgeYears: 26,
    monthlySalary: 690,
    statRequirements: { str: 50, vit: 52, int: 50, fame: 45 },
    careerLevels: buildLevels([
      'ผู้บัญชาการศูนย์ป้องกันภัยเขตมหานคร',
      'ผู้บัญชาการกองพลยุทธโธปกรณ์หินเวท',
      'แม่ทัพป้องกันภัยดันเจี้ยนเบรกแห่งชาติ',
      'เสนาธิการสูงสุดกองบัญชาการความมั่นคงเกต'
    ]),
    nextCareers: ['hunter_government_minister'],
    description: 'บัญชาการกองทัพและปืนใหญ่พลังงานเวทเมื่อเกิดวิกฤตมอนสเตอร์ทะลักออกนอกเกต',
    switchCostMoney: 900,
    permanentLockOnLeave: true
  },
  {
    id: 'hunter_government_minister',
    name: 'คณะกรรมการนโยบายเกตและบริหารรัฐกิจ',
    world: 'hunter',
    category: 'noble',
    specializationGroup: 'GOVERNMENT',
    specializationTracks: ['Public Administration', 'Crisis Management'],
    tier: 4,
    minAgeYears: 28,
    monthlySalary: 1420,
    statRequirements: { int: 68, fame: 60 },
    careerLevels: buildLevels([
      'สมาชิกสภาเมืองฝ่ายจัดการวิกฤตเกต',
      'เลขาธิการคณะกรรมการความมั่นคงมิติ',
      'รัฐมนตรีว่าการกระทรวงพลังงานและกิจการฮันเตอร์',
      'ประธานสภาความมั่นคงแห่งชาติยุคเกต'
    ]),
    nextCareers: [],
    description: 'กำหนดกฎหมายควบคุมกิลด์ จัดสรรงบประมาณป้องกันประเทศ และบริหารนโยบายระดับรัฐ',
    switchCostMoney: 1800
  },

  // 5. CIVILIAN & BUSINESS TRACK
  {
    id: 'hunter_civilian_worker',
    name: 'พนักงานบริษัทเอกชนและบริการ',
    world: 'hunter',
    category: 'civilian',
    specializationGroup: 'CIVILIAN',
    specializationTracks: ['Office', 'Management', 'Service'],
    tier: 1,
    minAgeYears: 18,
    monthlySalary: 88,
    statRequirements: { int: 18 },
    careerLevels: buildLevels([
      'พนักงานปฏิบัติการระดับต้น',
      'เจ้าหน้าที่อาวุโสประจำฝ่าย',
      'ผู้จัดการแผนกบริหารจัดการ',
      'ผู้อำนวยการสายงานบริหารองค์กร'
    ]),
    nextCareers: ['hunter_corp_entrepreneur', 'hunter_assoc_officer', 'hunter_tactical_analyst'],
    description: 'ใช้ชีวิตพลเรือนทั่วไปในเมืองที่ต้องปรับตัวเข้ากับยุคสมัยของเกต',
    switchCostMoney: 40
  },
  {
    id: 'hunter_corp_entrepreneur',
    name: 'นักธุรกิจอุตสาหกรรมหินเวท',
    world: 'hunter',
    category: 'commerce',
    specializationGroup: 'BUSINESS',
    specializationTracks: ['Equipment Trading', 'Logistics', 'Investment'],
    tier: 2,
    minAgeYears: 21,
    monthlySalary: 295,
    statRequirements: { int: 42, luck: 30 },
    careerLevels: buildLevels([
      'ผู้ประกอบการค้าวัสดุเกต',
      'กรรมการผู้จัดการบริษัทโลจิสติกส์หินเวท',
      'ประธานเครือข่ายธุรกิจยุทธภัณฑ์ฮันเตอร์',
      'ผู้นำกลุ่มธุรกิจอุตสาหกรรมมิติ'
    ]),
    nextCareers: ['hunter_corp_tycoon', 'hunter_guild_executive'],
    description: 'ลงทุนแปรรูปซากมอนสเตอร์และจัดหาอุปกรณ์ยุทธภัณฑ์ให้เหล่าฮันเตอร์',
    switchCostMoney: 400
  },
  {
    id: 'hunter_corp_tycoon',
    name: 'มหาเศรษฐีกลุ่มทุนพลังงานมิติ',
    world: 'hunter',
    category: 'commerce',
    specializationGroup: 'BUSINESS',
    specializationTracks: ['Investment', 'Equipment Trading', 'Logistics'],
    tier: 4,
    minAgeYears: 28,
    monthlySalary: 1650,
    statRequirements: { int: 70, luck: 50, fame: 65 },
    careerLevels: buildLevels([
      'ประธานกลุ่มทุนเทคโนโลยีหินเวท',
      'มหาเศรษฐีผู้กุมสัมปทานพลังงานเกต',
      'ประธานสมาพันธ์ธุรกิจข้ามชาติยุคเกต',
      'เจ้าสัวผู้ทรงอิทธิพลสูงสุดแห่งเศรษฐกิจโลก'
    ]),
    nextCareers: ['hunter_government_minister'],
    description: 'ผู้ทรงอิทธิพลทางเศรษฐกิจที่อยู่เบื้องหลังกิลด์ยักษ์ใหญ่และรัฐบาล',
    switchCostMoney: 2500
  },

  // =========================================================
  // PHASE 9.6 POLITICAL & DIPLOMATIC CAREER TRACKS
  // =========================================================
  {
    id: 'isekai_local_official',
    name: 'เจ้าหน้าที่ปกครองและข้าราชการท้องถิ่น',
    world: 'isekai',
    category: 'civilian',
    specializationGroup: 'SCHOLAR',
    specializationTracks: ['Administration', 'Public Policy', 'Diplomacy'],
    tier: 1,
    minAgeYears: 18,
    monthlySalary: 95,
    statRequirements: { int: 28 },
    careerLevels: buildLevels([
      'เสมียนศาลาว่าการเมือง',
      'เจ้าหน้าที่จัดเก็บและวางแผนภูมิภาค',
      'ปลัดเมืองและผู้ประสานงานท้องถิ่น',
      'ที่ปรึกษาสภานครหลวง'
    ]),
    nextCareers: ['isekai_diplomat', 'isekai_noble_lord'],
    description: 'ดูแลงานบริหารท้องถิ่น เสบียงสาธารณะ และประสานงานระหว่างประชาชนกับราชสำนัก',
    switchCostMoney: 80
  },
  {
    id: 'isekai_diplomat',
    name: 'คณะทูตและผู้แทนเจรจาระหว่างอาณาจักร',
    world: 'isekai',
    category: 'civilian',
    specializationGroup: 'SCHOLAR',
    specializationTracks: ['Diplomacy', 'Treaty Law', 'Administration'],
    tier: 3,
    minAgeYears: 22,
    monthlySalary: 420,
    statRequirements: { int: 52, sense: 45, fame: 25 },
    careerLevels: buildLevels([
      'เลขานุการคณะทูต',
      'ผู้แทนเจรจาสนธิสัญญาการค้า',
      'อัครราชทูตพิเศษประจำต่างอาณาจักร',
      'หัวหน้าคณะผู้แทนสันติภาพแห่งทวีป'
    ]),
    nextCareers: ['isekai_noble_lord', 'isekai_royal_chancellor'],
    description: 'เป็นตัวแทนเจรจาสนธิสัญญาการค้า ไกล่เกลี่ยข้อพิพาท และประสานพันธมิตรระหว่างอาณาจักร',
    switchCostMoney: 450
  },
  {
    id: 'hunter_policy_analyst',
    name: 'เจ้าหน้าที่รัฐและนักวิเคราะห์นโยบายสาธารณะ',
    world: 'hunter',
    category: 'civilian',
    specializationGroup: 'CIVILIAN',
    specializationTracks: ['Public Policy', 'Administration', 'Diplomacy'],
    tier: 2,
    minAgeYears: 20,
    monthlySalary: 210,
    statRequirements: { int: 38 },
    careerLevels: buildLevels([
      'เจ้าหน้าที่วิเคราะห์นโยบายระดับต้น',
      'นักวางแผนยุทธศาสตร์ภูมิภาค',
      'ผู้อำนวยการฝ่ายประสานงานสาธารณะ',
      'ที่ปรึกษานโยบายคณะรัฐมนตรี'
    ]),
    nextCareers: ['hunter_diplomat', 'hunter_assoc_officer', 'hunter_government_minister'],
    description: 'วิเคราะห์ผลกระทบเศรษฐกิจ-ความมั่นคงและร่างนโยบายรับมือการเปลี่ยนแปลงของประเทศ',
    switchCostMoney: 160
  },
  {
    id: 'hunter_diplomat',
    name: 'นักการทูตและผู้แทนความร่วมมือระหว่างประเทศ',
    world: 'hunter',
    category: 'civilian',
    specializationGroup: 'CIVILIAN',
    specializationTracks: ['Diplomacy', 'International Law', 'Crisis Coordination'],
    tier: 3,
    minAgeYears: 23,
    monthlySalary: 460,
    statRequirements: { int: 55, sense: 45, fame: 25 },
    careerLevels: buildLevels([
      'เลขานุการเอกกระทรวงการต่างประเทศ',
      'ผู้แทนเจรจาความตกลงระหว่างประเทศ',
      'เอกอัครราชทูตผู้แทนพิเศษ',
      'หัวหน้าคณะเจรจาสภาความร่วมมือสากล'
    ]),
    nextCareers: ['hunter_government_minister'],
    description: 'เจรจาข้อตกลงการค้า ความร่วมมือด้านวิจัย และสนธิสัญญาความมั่นคงระหว่างประเทศ',
    switchCostMoney: 500
  }
];

export function getCareerById(id: string): CareerDefinition | undefined {
  return CAREERS_DATA.find((c) => c.id === id);
}
