import { ContentPackDefinition, GameEventDefinition,NPCRole, WorldType } from '../../../types/game';

interface Phase86ChainTheme {
  chainId: string;
  chainName: string;
  world: WorldType | 'common';
  npcRole: NPCRole;
  actorToken: string;
  minAgeYears: number;
  categoryGroup: 'NPC_INTERACTION' | 'NPC_LIFE_REL' | 'CONSEQUENCES' | 'WORLD_REACTION';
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

const PHASE86_CHAIN_THEMES: Phase86ChainTheme[] = [
  {
    chainId: 'p86_chain_01_mentor_legacy_trial',
    chainName: 'มรดกวิชาและพันธะของครูฝึก',
    world: 'common',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 14,
    categoryGroup: 'NPC_INTERACTION',
    node1Title: 'บททดสอบลับของ {mentorName}',
    node1Desc:
      'ในเมือง {cityName} {mentorName} เรียก {playerName} เข้าพบเป็นการส่วนตัว เพื่อถ่ายทอดเคล็ดวิชาดั้งเดิมที่แลกมาด้วยบาดแผลในอดีตของท่าน',
    node2Title: 'เงาอดีตของ {mentorName}',
    node2Desc:
      'ศัตรูเก่าของ {mentorName} ส่งสารท้าทายมาถึงสำนักใน {cityName} ทำให้ท่านต้องตัดสินใจว่าจะเปิดเผยตัวหรือให้ {playerName} เป็นผู้รับหน้าเสื่อ',
    node3Title: 'ทางแยกแห่งอุดมการณ์กับ {mentorName}',
    node3Desc:
      'ความจริงเปิดเผยว่าเคล็ดวิชาของ {mentorName} เคยถูกใช้ในศึกใหญ่ของ {kingdomName} คุณต้องเลือกระหว่างการสืบทอดเจตนารมณ์ดั้งเดิมหรือดัดแปลงวิชาใหม่',
    node4Title: 'วิกฤตสังขารของ {mentorName}',
    node4Desc:
      'อาการบาดเจ็บเรื้อรังของ {mentorName} กำเริบหนักระหว่างการประลองสำคัญใน {cityName} ทุกสายตาจับจ้องมาที่คุณในฐานะศิษย์เอก',
    node5Title: 'บทสรุปผู้สืบทอดแห่ง {mentorName}',
    node5Desc:
      'ถึงเวลาที่ {mentorName} จะวางมืออย่างเป็นทางการใน {cityName} การตัดสินใจสุดท้ายของคุณจะกำหนดชะตาของสำนักและเกียรติยศของครูผู้สอน',
    routeAText: 'ยึดมั่นแนวทางดั้งเดิมและปกป้องเกียรติของ {mentorName} ด้วยกำลังทั้งหมด',
    routeBText: 'ปฏิรูปแนวทางวิชาใหม่และแบ่งเบาภาระของ {mentorName} อย่างรอบคอบ',
    endingAText:
      'คุณประกาศศักดาเป็นผู้สืบทอดเอกของ {mentorName} สร้างชื่อเสียงขจรขจายไปทั่ว {cityName}',
    endingBText:
      'คุณและ {mentorName} ร่วมกันก่อตั้งหลักสูตรใหม่ที่ปลอดภัยและยั่งยืนใน {cityName}',
    flagPrefix: 'p86_mentor_legacy'
  },
  {
    chainId: 'p86_chain_02_rival_redemption_duel',
    chainName: 'ศึกตัดสินและเส้นทางไถ่บาปของคู่ปรับ',
    world: 'common',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 15,
    categoryGroup: 'NPC_INTERACTION',
    node1Title: 'คำท้าประลองกลาง {cityName} จาก {rivalName}',
    node1Desc:
      '{rivalName} ปรากฏตัวต่อหน้า {playerName} พร้อมประกาศท้าวัดฝีมืออย่างเป็นทางการเพื่อพิสูจน์ว่าใครคือดาวรุ่งอันดับหนึ่งของ {cityName}',
    node2Title: 'เบื้องหลังความทะเยอทะยานของ {rivalName}',
    node2Desc:
      'คุณบังเอิญพบว่า {rivalName} กำลังแบกรับหนี้สินและแรงกดดันมหาศาลจากตระกูลใน {cityName} จึงต้องทำทุกวิถีทางเพื่อคว้าชัยชนะ',
    node3Title: 'กับดักของผู้สนับสนุน {rivalName}',
    node3Desc:
      'กลุ่มอิทธิพลมืดพยายามบีบให้ {rivalName} ใช้วิธีสกปรกในการแข่งขันกับคุณที่ {cityName}',
    node4Title: 'ศึกเคียงบ่าเคียงไหล่กับ {rivalName}',
    node4Desc:
      'เมื่อผู้หนุนหลังหักหลัง {rivalName} จนตกอยู่ในอันตราย คุณต้องตัดสินใจว่าจะยื่นมือเข้าช่วยคู่ปรับตลอดกาลหรือไม่',
    node5Title: 'พันธสัญญาครั้งใหม่ระหว่างคุณกับ {rivalName}',
    node5Desc:
      'หลังผ่านพ้นวิกฤตใน {cityName} ความสัมพันธ์ระหว่าง {playerName} และ {rivalName} มาถึงจุดเปลี่ยนสำคัญที่จะกำหนดอนาคตของทั้งคู่',
    routeAText: 'ยื่นมือช่วยและเปิดใจยอมรับ {rivalName} ในฐานะสหายร่วมศึก',
    routeBText: 'รักษาระยะห่างอย่างมีเกียรติและตัดสินกันด้วยฝีมือที่บริสุทธิ์',
    endingAText:
      '{rivalName} กลายเป็นพันธมิตรคนสำคัญที่พร้อมระวังหลังให้คุณในทุกสมรภูมิของ {kingdomName}',
    endingBText:
      '{rivalName} ยอมรับความพ่ายแพ้อย่างขาวสะอาดและมุ่งมั่นฝึกฝนเป็นคู่แข่งผู้ทรงเกียรติของคุณต่อไป',
    flagPrefix: 'p86_rival_arc'
  },
  {
    chainId: 'p86_chain_03_friend_caravan_crisis',
    chainName: 'วิกฤตหนี้สินและกิจการของเพื่อนรัก',
    world: 'common',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 18,
    categoryGroup: 'NPC_INTERACTION',
    node1Title: 'คำขอความช่วยเหลือด่วนจาก {friendName}',
    node1Desc:
      '{friendName} เดินทางมาหา {playerName} ด้วยสีหน้าเคร่งเครียด เพราะโครงการการค้าใน {cityName} กำลังขาดสภาพคล่องอย่างหนัก',
    node2Title: 'รอยรั่วในบัญชีของ {friendName}',
    node2Desc:
      'เมื่อตรวจสอบลึกขึ้น คุณและ {friendName} พบว่ามีคนในองค์กรแอบยักยอกทรัพยากรและป้ายความผิดให้ {friendName}',
    node3Title: 'การเจรจาเจ้าหนี้ของ {friendName}',
    node3Desc:
      'เจ้าหนี้รายใหญ่ใน {cityName} ยื่นคำขาดให้ {friendName} ชำระหนี้ภายในสิ้นเดือน มิฉะนั้นจะยึดกิจการทั้งหมด',
    node4Title: 'แผนกอบกู้ชื่อเสียงของ {friendName}',
    node4Desc:
      '{friendName} เสนอแผนเปิดโปงคนโกงกลางที่ประชุมการค้าของ {cityName} แต่ต้องอาศัยเครดิตและเงินทุนของคุณค้ำประกัน',
    node5Title: 'ก้าวใหม่ของกิจการร่วมกับ {friendName}',
    node5Desc:
      'วิกฤตของ {friendName} คลี่คลายลง ถึงเวลาตกลงส่วนแบ่งและทิศทางความร่วมมือระยะยาวใน {cityName}',
    routeAText: 'ทุ่มทุนอุ้มชู {friendName} เต็มกำลังและร่วมเป็นหุ้นส่วนหลัก',
    routeBText: 'ให้คำปรึกษาเชิงระบบและจำกัดวงเงินช่วยเหลือเพื่อป้องกันความเสี่ยง',
    endingAText:
      'กิจการของ {friendName} เติบโตอย่างก้าวกระโดดและสร้างผลตอบแทนระยะยาวให้คุณใน {cityName}',
    endingBText:
      '{friendName} ประคองตัวรอดพ้นวิกฤตได้ด้วยตนเองและซาบซึ้งในคำแนะนำที่ตรงไปตรงมาของคุณ',
    flagPrefix: 'p86_friend_venture'
  },
  {
    chainId: 'p86_chain_04_parent_family_honor',
    chainName: 'เกียรติยศและมรดกของบุพการี',
    world: 'common',
    npcRole: 'parent',
    actorToken: '{parentName}',
    minAgeYears: 12,
    categoryGroup: 'NPC_LIFE_REL',
    node1Title: 'บันทึกเก่าแก่ของ {parentName}',
    node1Desc:
      '{parentName} เปิดหีบไม้เก่าในบ้านที่ {cityName} และเล่าให้ {playerName} ฟังถึงพันธสัญญาของครอบครัวที่ยังไม่ลุล่วง',
    node2Title: 'ผู้ทวงถามสัญญาของ {parentName}',
    node2Desc:
      'ตัวแทนจากตระกูลเก่าแก่ใน {cityName} เดินทางมาทวงถามหนี้บุญคุณที่ {parentName} เคยให้ไว้เมื่อหลายสิบปีก่อน',
    node3Title: 'สุขภาพและภาระของ {parentName}',
    node3Desc:
      'ความเครียดจากเรื่องในอดีตทำให้สุขภาพของ {parentName} ทรุดลง คุณต้องเลือกระหว่างการออกหน้ารับผิดชอบแทนหรือเจรจาประนีประนอม',
    node4Title: 'การพิสูจน์ศักดิ์ศรีต่อหน้า {parentName}',
    node4Desc:
      'คุณนำหลักฐานและผลงานเข้าชี้แจงต่อสภาเมือง {cityName} เพื่อกอบกู้ชื่อเสียงให้ {parentName}',
    node5Title: 'คำอวยพรแห่งสายเลือดจาก {parentName}',
    node5Desc:
      '{parentName} มองดูการเติบโตของ {playerName} ด้วยความภาคภูมิใจ และมอบมรดกชิ้นสุดท้ายของตระกูลให้คุณดูแล',
    routeAText: 'แบกรับภาระของ {parentName} ทั้งหมดและเชิดชูเกียรติของวงศ์ตระกูล',
    routeBText: 'เจรจายุติพันธะเก่าอย่างสันติเพื่อให้ {parentName} ได้พักผ่อนอย่างสงบ',
    endingAText:
      'ตระกูลของคุณได้รับการยกย่องใน {cityName} และ {parentName} มีความสุขอย่างยิ่งในบั้นปลาย',
    endingBText:
      'คุณปลดเปลื้องพันธะอดีตได้สำเร็จ ทำให้ {parentName} ใช้ชีวิตอย่างร่มเย็นไร้กังวล',
    flagPrefix: 'p86_parent_honor'
  },
  {
    chainId: 'p86_chain_05_sibling_divergence',
    chainName: 'เส้นทางชีวิตและความฝันของพี่น้อง',
    world: 'common',
    npcRole: 'sibling',
    actorToken: '{siblingName}',
    minAgeYears: 13,
    categoryGroup: 'NPC_LIFE_REL',
    node1Title: 'ความฝันอันแรงกล้าของ {siblingName}',
    node1Desc:
      '{siblingName} มาปรึกษา {playerName} เรื่องความตั้งใจจะออกเดินทางไปสร้างชื่อเสียงในเขตแดนใหม่ของ {kingdomName}',
    node2Title: 'ความขัดแย้งในครอบครัวเรื่อง {siblingName}',
    node2Desc:
      'คนในครอบครัวกังวลเรื่องความปลอดภัยของ {siblingName} และขอให้คุณช่วยเกลี้ยกล่อมหรือตัดสินใจแทน',
    node3Title: 'ข่าวคราวจากแดนไกลของ {siblingName}',
    node3Desc:
      '{siblingName} ส่งจดหมายกลับมาที่ {cityName} แจ้งว่ากำลังเผชิญอุปสรรคใหญ่ในการเริ่มต้นอาชีพและต้องการกำลังหนุน',
    node4Title: 'การกลับมาพบกันอีกครั้งกับ {siblingName}',
    node4Desc:
      '{siblingName} เดินทางกลับมายัง {cityName} พร้อมประสบการณ์ที่หล่อหลอมให้เติบโตขึ้น แต่ยังมีปมค้างคาใจกับคุณ',
    node5Title: 'สายใยพี่น้องที่ไม่เสื่อมคลายกับ {siblingName}',
    node5Desc:
      'คุณและ {siblingName} นั่งพูดคุยเปิดใจกันใต้แสงดาวแห่ง {cityName} เพื่อวางแผนอนาคตของครอบครัวร่วมกัน',
    routeAText: 'สนับสนุนทุนและอิสระให้ {siblingName} ก้าวเดินตามความฝันอย่างเต็มที่',
    routeBText: 'ชักชวน {siblingName} ให้มาร่วมสร้างฐานะใน {cityName} ด้วยกันอย่างมั่นคง',
    endingAText:
      '{siblingName} ประสบความสำเร็จในเส้นทางของตนเองและส่งแรงสนับสนุนกลับมาช่วยคุณเสมอ',
    endingBText:
      '{siblingName} กลายเป็นเสาหลักคู่คิดที่ช่วยดูแลครอบครัวและกิจการใน {cityName} เคียงข้างคุณ',
    flagPrefix: 'p86_sibling_path'
  },
  {
    chainId: 'p86_chain_06_spouse_life_covenant',
    chainName: 'พันธสัญญาคู่ชีวิตและมรสุมครอบครัว',
    world: 'common',
    npcRole: 'spouse',
    actorToken: '{spouseName}',
    minAgeYears: 20,
    categoryGroup: 'NPC_LIFE_REL',
    node1Title: 'แผนสร้างรากฐานครอบครัวกับ {spouseName}',
    node1Desc:
      '{spouseName} พูดคุยกับ {playerName} ถึงการวางแผนขยับขยายที่อยู่อาศัยและสร้างความมั่นคงระยะยาวใน {cityName}',
    node2Title: 'บททดสอบเวลาและภาระหน้าที่กับ {spouseName}',
    node2Desc:
      'ภารกิจการงานที่รัดตัวทำให้เวลาที่คุณมีให้ {spouseName} ลดน้อยลง จนเริ่มเกิดความเข้าใจผิดเล็กๆ ในบ้าน',
    node3Title: 'ภัยคุกคามที่พาดพิงถึง {spouseName}',
    node3Desc:
      'คู่แข่งในสายงานของคุณพยายามใช้ {spouseName} เป็นเครื่องมือต่อรองใน {cityName}',
    node4Title: 'การยืนหยัดเคียงข้าง {spouseName}',
    node4Desc:
      'คุณและ {spouseName} ร่วมมือกันวางแผนตอบโต้ผู้ไม่หวังดีและปกป้องความสงบสุขของครอบครัวใน {cityName}',
    node5Title: 'คำมั่นสัญญานิรันดร์กับ {spouseName}',
    node5Desc:
      'หลังผ่านพ้นมรสุมชีวิต ความผูกพันระหว่างคุณกับ {spouseName} ก็ยิ่งแน่นแฟ้นและกลายเป็นหลักยึดเหนี่ยวจิตใจที่แท้จริง',
    routeAText: 'ให้ความสำคัญกับ {spouseName} เป็นอันดับหนึ่งและปกป้องครอบครัวอย่างเด็ดขาด',
    routeBText: 'ประสานผลประโยชน์การงานและครอบครัวร่วมกับ {spouseName} อย่างสมดุล',
    endingAText:
      'ความรักและความเชื่อใจของ {spouseName} เติมเต็มพลังใจให้คุณก้าวข้ามทุกอุปสรรคในชีวิต',
    endingBText:
      'คุณและ {spouseName} สร้างครอบครัวที่มั่นคงทั้งฐานะและเกียรติยศใน {cityName}',
    flagPrefix: 'p86_spouse_covenant'
  },
  {
    chainId: 'p86_chain_07_guildmate_expedition_pact',
    chainName: 'สัญญาเลือดและการหักหลังในทีมสำรวจ',
    world: 'common',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 16,
    categoryGroup: 'NPC_LIFE_REL',
    node1Title: 'ข้อเสนอร่วมทีมพิเศษจาก {colleagueName}',
    node1Desc:
      '{colleagueName} ชวน {playerName} เข้าร่วมทีมปฏิบัติการเฉพาะกิจในเขตอันตรายรอบ {cityName} เพื่อแลกกับส่วนแบ่งก้อนโต',
    node2Title: 'ความขัดแย้งเรื่องส่วนแบ่งกับ {colleagueName}',
    node2Desc:
      'เมื่อภารกิจแรกสำเร็จ สมาชิกในทีมเริ่มถกเถียงเรื่องการจัดสรรทรัพยากร โดยมี {colleagueName} เป็นคนกลางไกล่เกลี่ย',
    node3Title: 'สัญญาณเตือนภัยในภารกิจของ {colleagueName}',
    node3Desc:
      'ข้อมูลข่าวกรองที่ {colleagueName} ได้รับมามีความคลาดเคลื่อน จนทีมเกือบตกอยู่ในวงล้อมศัตรู',
    node4Title: 'วินาทีเป็นตายเคียงข้าง {colleagueName}',
    node4Desc:
      '{colleagueName} เพลี่ยงพล้ำได้รับบาดเจ็บกลางพื้นที่เสี่ยงภัย คุณต้องเลือกระหว่างการสละสมบัติเพื่อพากลับหรือฝ่าด่านต่อ',
    node5Title: 'เกียรติยศของสหายร่วมรบ {colleagueName}',
    node5Desc:
      'การตัดสินใจของคุณในสนามรบถูกจารึกไว้ในบันทึกของสมาคมแห่ง {cityName} และกำหนดชะตาของ {colleagueName}',
    routeAText: 'รักษาชีวิตของ {colleagueName} เหนือสิ่งอื่นใดแม้ต้องสละผลประโยชน์',
    routeBText: 'บัญชาการอย่างเยือกเย็นเพื่อคว้าทั้งความสำเร็จของภารกิจและพา {colleagueName} รอด',
    endingAText:
      '{colleagueName} ยกย่องคุณเป็นผู้มีพระคุณสูงสุดและพร้อมติดตามคุณไปทุกสมรภูมิ',
    endingBText:
      'ทีมของคุณและ {colleagueName} ได้รับการยอมรับว่าเป็นหน่วยปฏิบัติการที่ทรงประสิทธิภาพที่สุดใน {cityName}',
    flagPrefix: 'p86_guildmate_pact'
  },
  {
    chainId: 'p86_chain_08_isekai_royal_covenant',
    chainName: 'สนธิสัญญาอักขระโบราณและเงาแห่งราชสำนัก',
    world: 'isekai',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 16,
    categoryGroup: 'CONSEQUENCES',
    node1Title: 'สาส์นลับจาก {leaderName} แห่ง {cityName}',
    node1Desc:
      '{leaderName} เชิญ {playerName} เข้าร่วมตรวจสอบศิลาอักขระโบราณที่เพิ่งถูกค้นพบใต้ฐานปราการของ {cityName}',
    node2Title: 'รอยร้าวในสภาขุนนางของ {kingdomName}',
    node2Desc:
      'ขุนนางฝ่ายอนุรักษนิยมคัดค้านการเปิดผนึกศิลา ขณะที่ {leaderName} ต้องการใช้พลังของศิลาเพื่อเสริมปราการเมือง',
    node3Title: 'ผลสะท้อนจากการตัดสินใจต่อ {leaderName}',
    node3Desc:
      'ละอองมานาจากศิลาเริ่มส่งผลต่อเศรษฐกิจและความมั่นคงของ {cityName} จนประชาชนออกมาเรียกร้องคำตอบจาก {leaderName}',
    node4Title: 'การเผชิญหน้ากลางท้องพระโรงกับ {leaderName}',
    node4Desc:
      'คลื่นมอนสเตอร์เคลื่อนพลประชิดชายแดน {kingdomName} คุณและ {leaderName} ต้องตัดสินใจขั้นเด็ดขาดต่อหน้าสภา',
    node5Title: 'จารึกบทใหม่แห่ง {kingdomName} ร่วมกับ {leaderName}',
    node5Desc:
      'วิกฤตศิลาโบราณสิ้นสุดลง ผลลัพธ์จากการกระทำของคุณได้เปลี่ยนดุลอำนาจของ {cityName} ไปอย่างถาวร',
    routeAText: 'ผนึกพลังศิลาอย่างปลอดภัยและปฏิรูปสภาร่วมกับ {leaderName}',
    routeBText: 'ปลดปล่อยพลังศิลาเพื่อบดขยี้ภัยคุกคามและเสริมอำนาจให้ {leaderName}',
    endingAText:
      '{kingdomName} ก้าวสู่ยุคแห่งเสถียรภาพ และ {leaderName} แต่งตั้งคุณเป็นที่ปรึกษากิตติมศักดิ์',
    endingBText:
      'พลังเวทของ {cityName} พุ่งทะยานสูงสุดพร้อมชื่อเสียงอันน่าเกรงขามของคุณและ {leaderName}',
    flagPrefix: 'p86_isk_covenant'
  },
  {
    chainId: 'p86_chain_09_isekai_frontier_caravan',
    chainName: 'เส้นทางสายไหมเวทมนตร์และสมาพันธ์พ่อค้า',
    world: 'isekai',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 16,
    categoryGroup: 'CONSEQUENCES',
    node1Title: 'แผนบุกเบิกเส้นทางค้าขายของ {merchantName}',
    node1Desc:
      '{merchantName} ชักชวน {playerName} ร่วมลงทุนเปิดเส้นทางคาราวานเวทมนตร์เชื่อมระหว่าง {cityName} กับหัวเมืองชายแดน',
    node2Title: 'ภาษีและด่านตรวจของขุนนางท้องถิ่น',
    node2Desc:
      'ขบวนสินค้าของ {merchantName} ถูกเรียกเก็บค่าธรรมเนียมพิเศษอย่างไม่เป็นธรรม คุณต้องเลือกวิธีรับมือที่จะส่งผลระยะยาว',
    node3Title: 'ผลพวงจากการตอบโต้ทางการค้ากับ {merchantName}',
    node3Desc:
      'มาตรการของคุณทำให้ราคาสินค้าในตลาด {cityName} ผันผวน และคู่แข่งของ {merchantName} เริ่มรวมตัวกันกดดัน',
    node4Title: 'ศึกปกป้องคลังสินค้าของ {merchantName}',
    node4Desc:
      'กองโจรชายแดนบุกปล้นขบวนคาราวานหลักของ {merchantName} คุณต้องนำกำลังเข้าคลี่คลายสถานการณ์',
    node5Title: 'เครือข่ายการค้าแห่ง {kingdomName} กับ {merchantName}',
    node5Desc:
      'เส้นทางสายไหมเวทมนตร์ตั้งมั่นอย่างสมบูรณ์ คุณและ {merchantName} กลายเป็นผู้กำหนดทิศทางเศรษฐกิจของภูมิภาค',
    routeAText: 'สร้างพันธมิตรการค้าที่เป็นธรรมและแบ่งปันผลประโยชน์สู่ชุมชนกับ {merchantName}',
    routeBText: 'ผูกขาดเส้นทางยุทธศาสตร์และสร้างกองกำลังคุ้มกันส่วนตัวร่วมกับ {merchantName}',
    endingAText:
      'เศรษฐกิจของ {cityName} รุ่งเรืองอย่างยั่งยืน และประชาชนต่างสรรเสริญคุณกับ {merchantName}',
    endingBText:
      'คุณและ {merchantName} กุมอำนาจการค้าและคลังสมบัติมหาศาลใน {kingdomName}',
    flagPrefix: 'p86_isk_caravan'
  },
  {
    chainId: 'p86_chain_10_hunter_redgate_inquest',
    chainName: 'คณะกรรมการสอบสวนเรดเกตและควันหลงความจริง',
    world: 'hunter',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 16,
    categoryGroup: 'CONSEQUENCES',
    node1Title: 'หมายเรียกพยานจาก {leaderName}',
    node1Desc:
      'หลังเหตุการณ์ความผันผวนของเกตใน {cityName} {leaderName} เชิญ {playerName} เข้าให้ข้อมูลลับต่อคณะกรรมการความมั่นคง',
    node2Title: 'หลักฐานชิ้นสำคัญในมือของ {leaderName}',
    node2Desc:
      'คุณพบว่าข้อมูลบันทึกเกจวัดมานาถูกดัดแปลงโดยผู้บริหารระดับสูง และ {leaderName} กำลังถูกกดดันให้ปิดสำนวน',
    node3Title: 'แรงกระเพื่อมจากสื่อมวลชนต่อ {leaderName}',
    node3Desc:
      'ข่าวลือเรื่องการปกปิดข้อมูลเกตแพร่สะพัดไปทั่ว {cityName} ส่งผลกระทบต่อความเชื่อมั่นของประชาชนและตำแหน่งของ {leaderName}',
    node4Title: 'การแถลงข่าวครั้งประวัติศาสตร์กับ {leaderName}',
    node4Desc:
      '{leaderName} ขอให้คุณขึ้นยืนยันข้อเท็จจริงต่อหน้าสื่อมวลชนและสภาฮันเตอร์แห่ง {kingdomName}',
    node5Title: 'มาตรการความมั่นคงยุคใหม่ของ {cityName}',
    node5Desc:
      'ผลการสอบสวนนำไปสู่การยกเครื่องระบบเตือนภัยเกตครั้งใหญ่ใน {cityName} โดยมีคุณและ {leaderName} เป็นแกนนำ',
    routeAText: 'เปิดเผยความจริงทั้งหมดต่อสาธารณะร่วมกับ {leaderName} เพื่อความโปร่งใส',
    routeBText: 'เจรจาต่อรองเบื้องหลังกับ {leaderName} เพื่อลงโทษคนผิดโดยไม่สร้างความตื่นตระหนก',
    endingAText:
      'ประชาชนใน {cityName} ยกย่องคุณและ {leaderName} เป็นวีรบุรุษผู้พิทักษ์ความจริง',
    endingBText:
      'เสถียรภาพของสมาคมฮันเตอร์ใน {cityName} มั่นคงขึ้น พร้อมอิทธิพลเบื้องหลังของคุณและ {leaderName}',
    flagPrefix: 'p86_hnt_inquest'
  },
  {
    chainId: 'p86_chain_11_hunter_aether_syndicate',
    chainName: 'สงครามสิทธิบัตรอีเทอร์และเครือข่ายมืด',
    world: 'hunter',
    npcRole: 'rival',
    actorToken: '{employerName}',
    minAgeYears: 18,
    categoryGroup: 'WORLD_REACTION',
    node1Title: 'ข้อเสนอซื้อข้อมูลอีเทอร์จาก {employerName}',
    node1Desc:
      '{employerName} ติดต่อ {playerName} ใน {cityName} เพื่อขอซื้อสิทธิ์การเข้าถึงข้อมูลผลึกมานาบริสุทธิ์ในราคาสูงลิ่ว',
    node2Title: 'สงครามตัดราคาในตลาดฮันเตอร์ {cityName}',
    node2Desc:
      'การเคลื่อนไหวของ {employerName} ทำให้ราคายุทธภัณฑ์และยารักษาใน {cityName} ปั่นป่วนอย่างหนัก',
    node3Title: 'การตอบโต้ของกิลด์ใหญ่ต่อ {employerName}',
    node3Desc:
      'สมาพันธ์กิลด์ใน {kingdomName} เริ่มมาตรการคว่ำบาตรเครือข่ายของ {employerName} และบีบให้คุณเลือกข้าง',
    node4Title: 'ปฏิบัติการชิงคลังข้อมูลกับ {employerName}',
    node4Desc:
      'ความขัดแย้งบานปลายเป็นการปะทะทางยุทธวิธีในเขตอุตสาหกรรมของ {cityName} โดยมี {employerName} เป็นเดิมพัน',
    node5Title: 'ระเบียบเศรษฐกิจอีเทอร์ใหม่แห่ง {cityName}',
    node5Desc:
      'สงครามสิทธิบัตรสิ้นสุดลง โครงสร้างตลาดพลังงานของ {cityName} ถูกจัดระเบียบใหม่ตามผลลัพธ์ที่คุณเลือก',
    routeAText: 'ผลักดันให้สิทธิบัตรอีเทอร์เป็นสมบัติสาธารณะของ {cityName} เพื่อสวัสดิการฮันเตอร์',
    routeBText: 'จับมือกับ {employerName} ตั้งกองทุนพลังงานเอกชนที่ทรงอิทธิพลที่สุดใน {kingdomName}',
    endingAText:
      'ฮันเตอร์รายย่อยและประชาชนใน {cityName} ได้รับประโยชน์ถ้วนหน้า พร้อมชื่อเสียงอันเกรียงไกรของคุณ',
    endingBText:
      'คุณและ {employerName} ก้าวขึ้นเป็นผู้กุมบังเหียนเศรษฐกิจพลังงานแห่ง {cityName}',
    flagPrefix: 'p86_hnt_syndicate'
  },
  {
    chainId: 'p86_chain_12_world_reconstruction_accord',
    chainName: 'มหาสนธิสัญญาฟื้นฟูเมืองและพันธมิตรประชาชน',
    world: 'common',
    npcRole: 'friend',
    actorToken: '{leaderName}',
    minAgeYears: 20,
    categoryGroup: 'WORLD_REACTION',
    node1Title: 'สภาฟื้นฟูเมือง {cityName} โดย {leaderName}',
    node1Desc:
      'ท่ามกลางความผันผวนของยุคสมัย {leaderName} เชิญ {playerName} เข้าร่วมเป็นกรรมการร่างแผนพัฒนาเขตเศรษฐกิจและความปลอดภัยของ {cityName}',
    node2Title: 'เสียงสะท้อนจากชาวเมือง {cityName}',
    node2Desc:
      'ตัวแทนพ่อค้าและประชาชนนำข้อร้องเรียนมามอบให้คุณและ {leaderName} เพื่อขอให้จัดสรรงบประมาณอย่างเป็นธรรม',
    node3Title: 'บทพิสูจน์ภาวะผู้นำเคียงข้าง {leaderName}',
    node3Desc:
      'เกิดเหตุฉุกเฉินในเขตรอบนอกของ {cityName} คุณและ {leaderName} ต้องลงพื้นที่บัญชาการแก้ไขปัญหาด้วยตนเอง',
    node4Title: 'การลงมติครั้งสำคัญของสภา {kingdomName}',
    node4Desc:
      'แผนปฏิรูปของ {leaderName} เข้าสู่วาระการลงมติขั้นสุดท้าย ซึ่งต้องอาศัยบารมีและเครือข่ายพันธมิตรที่คุณสั่งสมมา',
    node5Title: 'รุ่งอรุณใหม่แห่ง {cityName}',
    node5Desc:
      'มหาสนธิสัญญาฟื้นฟูเมืองมีผลบังคับใช้ ชื่อของ {playerName} และ {leaderName} ถูกจารึกในฐานะผู้วางรากฐานยุคทองของ {cityName}',
    routeAText: 'มุ่งเน้นสวัสดิการประชาชนและความมั่นคงของชุมชนร่วมกับ {leaderName}',
    routeBText: 'มุ่งเน้นการเติบโตทางเศรษฐกิจและแสนยานุภาพระดับมหภาคกับ {leaderName}',
    endingAText:
      '{cityName} กลายเป็นเมืองต้นแบบที่มีความสุขและเสถียรภาพสูงสุดใน {kingdomName}',
    endingBText:
      '{cityName} ผงาดขึ้นเป็นศูนย์กลางอำนาจและเศรษฐกิจอันดับหนึ่งของ {kingdomName}',
    flagPrefix: 'p86_world_accord'
  }
];

function buildPhase86Chains(): GameEventDefinition[] {
  const events: GameEventDefinition[] = [];

  for (const theme of PHASE86_CHAIN_THEMES) {
    const step1Id = `${theme.chainId}_step1`;
    const step2Id = `${theme.chainId}_step2`;
    const step3Id = `${theme.chainId}_step3`;
    const step4Id = `${theme.chainId}_step4`;
    const step5Id = `${theme.chainId}_step5`;

    const baseCategory =
      theme.categoryGroup === 'WORLD_REACTION'
        ? 'world_crisis'
        : theme.categoryGroup === 'CONSEQUENCES'
        ? 'faction'
        : 'relationship';

    // Node 1
    events.push({
      id: step1Id,
      title: theme.node1Title,
      world: theme.world,
      category: 'chain',
      chainId: theme.chainId,
      chainName: theme.chainName,
      chainStep: 1,
      intensityLevel: 2,
      descriptionTemplate: theme.node1Desc,
      requirements: {
        minAgeYears: theme.minAgeYears,
        requiresAliveNpcRole: theme.npcRole
      },
      weight: 14,
      cooldownMonths: 120,
      uniqueOncePerLife: true,
      choices: [
        {
          id: `${step1Id}_c1`,
          text: `ตอบรับและให้ความร่วมมือกับ ${theme.actorToken} อย่างจริงจัง`,
          difficulty: 20,
          relevantStats: ['int', 'sense'],
          shortTermPreview: `สร้างความเชื่อมั่นกับ ${theme.actorToken} และเปิดสายเนื้อเรื่อง`,
          longTermPreview: `นำไปสู่เหตุการณ์ต่อเนื่องใน "${theme.chainName}"`,
          followUpEventId: step2Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { int: 2, fame: 3, mood: 3 },
            setFlags: [`${theme.flagPrefix}_started`, `${theme.flagPrefix}_proactive`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 10,
              trustDelta: 12,
              addMemoryText: `เริ่มต้นภารกิจสำคัญใน "${theme.chainName}" ร่วมกับผู้เล่น`,
              addMemoryTag: 'helped'
            },
            scheduleConsequence: {
              delayMonths: 2,
              description: `ความคืบหน้าของ "${theme.chainName}" กับ ${theme.actorToken}`,
              forcedEventId: step2Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `คุณตอบรับข้อเสนอของ ${theme.actorToken} ด้วยความมุ่งมั่น จุดประกายจุดเปลี่ยนครั้งใหม่ใน {cityName}`
          }
        },
        {
          id: `${step1Id}_c2`,
          text: `รับฟังอย่างรอบคอบและตั้งเงื่อนไขความปลอดภัยกับ ${theme.actorToken}`,
          difficulty: 10,
          relevantStats: ['sense', 'int'],
          shortTermPreview: `รักษาระยะห่างอย่างปลอดภัยและประเมินท่าทีของ ${theme.actorToken}`,
          longTermPreview: `เข้าสู่บทต่อไปของ "${theme.chainName}" ด้วยความระมัดระวัง`,
          followUpEventId: step2Id,
          followUpDelayMonths: 3,
          successOutcome: {
            statChanges: { sense: 2, int: 1, stress: -2 },
            setFlags: [`${theme.flagPrefix}_started`, `${theme.flagPrefix}_cautious`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 4,
              trustDelta: 6,
              addMemoryText: `วางกรอบข้อตกลงอย่างรอบคอบกับผู้เล่นใน "${theme.chainName}"`,
              addMemoryTag: 'trusted'
            },
            scheduleConsequence: {
              delayMonths: 3,
              description: `เหตุการณ์ต่อเนื่องของ "${theme.chainName}"`,
              forcedEventId: step2Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `คุณและ ${theme.actorToken} ตกลงเงื่อนไขการทำงานร่วมกันอย่างรัดกุมก่อนเริ่มดำเนินการ`
          }
        }
      ]
    });

    // Node 2
    events.push({
      id: step2Id,
      title: theme.node2Title,
      world: theme.world,
      category: 'chain',
      chainId: theme.chainId,
      chainName: theme.chainName,
      chainStep: 2,
      intensityLevel: 3,
      descriptionTemplate: theme.node2Desc,
      requirements: {
        minAgeYears: theme.minAgeYears,
        requiresAliveNpcRole: theme.npcRole,
        prerequisiteEvents: [step1Id]
      },
      weight: 16,
      cooldownMonths: 120,
      uniqueOncePerLife: true,
      choices: [
        {
          id: `${step2Id}_c1`,
          text: `ออกหน้าสนับสนุน ${theme.actorToken} และใช้ทรัพยากรเข้าคลี่คลายปัญหา`,
          difficulty: 25,
          relevantStats: ['str', 'int', 'fame'],
          shortTermPreview: `เสียเงินทุนเล็กน้อยแต่ได้ใจ ${theme.actorToken} เต็มเปี่ยม`,
          longTermPreview: `ปูทางสู่สายพันธมิตรเชิงรุกใน "${theme.chainName}"`,
          followUpEventId: step3Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { money: -35, fame: 5, int: 2 },
            setFlags: [`${theme.flagPrefix}_step2_bold`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 12,
              trustDelta: 14,
              addMemoryText: `ผู้เล่นยอมสละทุนทรัพย์และออกหน้าปกป้องในยามคับขัน`,
              addMemoryTag: 'rescued'
            },
            scheduleConsequence: {
              delayMonths: 2,
              description: `ผลกระทบต่อเนื่องใน "${theme.chainName}"`,
              forcedEventId: step3Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `คุณทุ่มเทกำลังและทุนทรัพย์เข้าหนุนหลัง ${theme.actorToken} จนสามารถสกัดกั้นแรงกดดันใน {cityName} ได้ทันท่วงที`
          }
        },
        {
          id: `${step2Id}_c2`,
          text: `รวบรวมพยานหลักฐานและเจรจาต่อรองเบื้องหลังร่วมกับ ${theme.actorToken}`,
          difficulty: 20,
          relevantStats: ['int', 'sense'],
          shortTermPreview: `ใช้สติปัญญาคลี่คลายสถานการณ์โดยไม่เสียเงินทุน`,
          longTermPreview: `เปิดทางเลือกเชิงกลยุทธ์ในขั้นตอนถัดไปของ "${theme.chainName}"`,
          followUpEventId: step3Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { int: 3, sense: 2, fame: 2 },
            setFlags: [`${theme.flagPrefix}_step2_tactical`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 7,
              trustDelta: 10,
              addMemoryText: `ร่วมวางแผนเชิงกลยุทธ์กับผู้เล่นเพื่อรับมือวิกฤต`,
              addMemoryTag: 'helped'
            },
            scheduleConsequence: {
              delayMonths: 2,
              description: `จุดเปลี่ยนสำคัญของ "${theme.chainName}"`,
              forcedEventId: step3Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `ด้วยไหวพริบของคุณและข้อมูลของ ${theme.actorToken} ทำให้ฝ่ายตรงข้ามต้องยอมถอยไปตั้งหลัก`
          }
        }
      ]
    });

    // Node 3 (Branching Point: Route A vs Route B)
    events.push({
      id: step3Id,
      title: theme.node3Title,
      world: theme.world,
      category: 'chain',
      chainId: theme.chainId,
      chainName: theme.chainName,
      chainStep: 3,
      intensityLevel: 3,
      descriptionTemplate: theme.node3Desc,
      requirements: {
        minAgeYears: theme.minAgeYears,
        requiresAliveNpcRole: theme.npcRole,
        prerequisiteEvents: [step2Id]
      },
      weight: 18,
      cooldownMonths: 120,
      uniqueOncePerLife: true,
      choices: [
        {
          id: `${step3Id}_route_a`,
          text: theme.routeAText,
          difficulty: 30,
          relevantStats: ['str', 'vit', 'fame'],
          shortTermPreview: `เลือกเส้นทางสายที่ 1 ร่วมกับ ${theme.actorToken}`,
          longTermPreview: `กำหนดทิศทางของ "${theme.chainName}" สู่บทสรุปสาย A`,
          followUpEventId: step4Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { str: 2, fame: 6, mood: 4 },
            setFlags: [`${theme.flagPrefix}_route_a`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 14,
              trustDelta: 15,
              addMemoryText: `ตัดสินใจเลือกเส้นทางอุดมการณ์ร่วมกับผู้เล่นในจุดเปลี่ยนสำคัญ`,
              addMemoryTag: 'promised'
            },
            worldChanges: { stability: 2, economy: 1 },
            scheduleConsequence: {
              delayMonths: 2,
              description: `บททดสอบจุดไคลแมกซ์ของ "${theme.chainName}"`,
              forcedEventId: step4Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `คุณและ ${theme.actorToken} ตัดสินใจแน่วแน่ในเส้นทางที่เลือก สร้างแรงกระเพื่อมไปทั่ววงการใน {cityName}`
          }
        },
        {
          id: `${step3Id}_route_b`,
          text: theme.routeBText,
          difficulty: 25,
          relevantStats: ['int', 'sense', 'luck'],
          shortTermPreview: `เลือกเส้นทางสายที่ 2 ที่เน้นการปฏิรูปและสมดุล`,
          longTermPreview: `กำหนดทิศทางของ "${theme.chainName}" สู่บทสรุปสาย B`,
          followUpEventId: step4Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { int: 3, sense: 2, money: 40 },
            setFlags: [`${theme.flagPrefix}_route_b`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 10,
              trustDelta: 12,
              addMemoryText: `ผู้เล่นเสนอทางออกเชิงปฏิรูปที่ช่วยลดความสูญเสีย`,
              addMemoryTag: 'trusted'
            },
            worldChanges: { economy: 2, knowledgeLevel: 2 },
            scheduleConsequence: {
              delayMonths: 2,
              description: `บททดสอบจุดไคลแมกซ์ของ "${theme.chainName}"`,
              forcedEventId: step4Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `แนวทางอันสุขุมของคุณได้รับการยอมรับจาก ${theme.actorToken} และเปิดโอกาสใหม่ที่ยั่งยืนใน {cityName}`
          }
        }
      ]
    });

    // Node 4 (Climax)
    events.push({
      id: step4Id,
      title: theme.node4Title,
      world: theme.world,
      category: 'chain',
      chainId: theme.chainId,
      chainName: theme.chainName,
      chainStep: 4,
      intensityLevel: 4,
      descriptionTemplate: theme.node4Desc,
      requirements: {
        minAgeYears: theme.minAgeYears,
        requiresAliveNpcRole: theme.npcRole,
        prerequisiteEvents: [step3Id]
      },
      weight: 20,
      cooldownMonths: 120,
      uniqueOncePerLife: true,
      choices: [
        {
          id: `${step4Id}_c1`,
          text: `ทุ่มพลังทั้งหมดเข้าฟันฝ่าวิกฤตเคียงข้าง ${theme.actorToken}`,
          difficulty: 35,
          relevantStats: ['str', 'agi', 'mana', 'vit'],
          shortTermPreview: `เผชิญความท้าทายระดับสูงเพื่อปกป้อง ${theme.actorToken}`,
          longTermPreview: `เข้าสู่บทสรุปสุดท้ายของ "${theme.chainName}" ด้วยเกียรติยศสูงสุด`,
          followUpEventId: step5Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { str: 3, vit: 2, fame: 8, stress: 4 },
            setFlags: [`${theme.flagPrefix}_climax_heroic`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 16,
              trustDelta: 18,
              addMemoryText: `ยืนหยัดต่อสู้เคียงบ่าเคียงไหล่กับผู้เล่นในศึกตัดสิน`,
              addMemoryTag: 'rescued'
            },
            worldChanges: { stability: 3, threatLevel: -2 },
            scheduleConsequence: {
              delayMonths: 2,
              description: `บทสรุปสุดท้ายของ "${theme.chainName}"`,
              forcedEventId: step5Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `คุณและ ${theme.actorToken} ผนึกกำลังฝ่าวิกฤตอันหนักหน่วงใน {cityName} จนได้รับเสียงแซ่ซ้องจากผู้คนรอบข้าง`
          },
          failureOutcome: {
            statChanges: { hp: -12, stress: 8, fame: 3 },
            setFlags: [`${theme.flagPrefix}_climax_scarred`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 10,
              trustDelta: 10,
              addMemoryText: `ผ่านศึกหนักร่วมกับผู้เล่นแม้ต้องแลกด้วยบาดแผล`,
              addMemoryTag: 'helped'
            },
            scheduleConsequence: {
              delayMonths: 2,
              description: `บทสรุปสุดท้ายของ "${theme.chainName}"`,
              forcedEventId: step5Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `แม้จะได้รับบาดแผลจากการปะทะ แต่คุณและ ${theme.actorToken} ก็ยังประคองสถานการณ์จนผ่านพ้นจุดวิกฤตมาได้`
          }
        },
        {
          id: `${step4Id}_c2`,
          text: `ประสานเครือข่ายพันธมิตรใน {cityName} เข้าช่วยเหลือ ${theme.actorToken}`,
          difficulty: 25,
          relevantStats: ['int', 'fame', 'sense'],
          shortTermPreview: `ใช้อิทธิพลและพันธมิตรคลี่คลายวิกฤตอย่างเป็นระบบ`,
          longTermPreview: `เข้าสู่บทสรุปสุดท้ายของ "${theme.chainName}" อย่างมั่นคง`,
          followUpEventId: step5Id,
          followUpDelayMonths: 2,
          successOutcome: {
            statChanges: { int: 3, fame: 6, money: 30 },
            setFlags: [`${theme.flagPrefix}_climax_alliance`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 12,
              trustDelta: 15,
              addMemoryText: `ผู้เล่นระดมพันธมิตรในเมืองเข้าช่วยคลี่คลายวิกฤตได้อย่างงดงาม`,
              addMemoryTag: 'helped'
            },
            worldChanges: { stability: 2, economy: 2 },
            scheduleConsequence: {
              delayMonths: 2,
              description: `บทสรุปสุดท้ายของ "${theme.chainName}"`,
              forcedEventId: step5Id,
              requiredAliveNpcRole: theme.npcRole
            },
            narrativeText: `เครือข่ายพันธมิตรที่คุณสร้างไว้ใน {cityName} เข้าหนุนช่วย ${theme.actorToken} ได้อย่างทันท่วงที`
          }
        }
      ]
    });

    // Node 5 (2 Distinct Endings: Ending A & Ending B)
    events.push({
      id: step5Id,
      title: theme.node5Title,
      world: theme.world,
      category: baseCategory === 'relationship' ? 'chain' : baseCategory,
      chainId: theme.chainId,
      chainName: theme.chainName,
      chainStep: 5,
      intensityLevel: 4,
      descriptionTemplate: theme.node5Desc,
      requirements: {
        minAgeYears: theme.minAgeYears,
        requiresAliveNpcRole: theme.npcRole,
        prerequisiteEvents: [step4Id]
      },
      weight: 22,
      cooldownMonths: 240,
      uniqueOncePerLife: true,
      choices: [
        {
          id: `${step5Id}_ending_a`,
          text: `จารึกบทสรุปแห่งเกียรติยศและสายสัมพันธ์อันแน่นแฟ้นกับ ${theme.actorToken}`,
          difficulty: 20,
          relevantStats: ['fame', 'str', 'int'],
          shortTermPreview: `รับรางวัลเกียรติยศและยกระดับความสัมพันธ์สูงสุดกับ ${theme.actorToken}`,
          longTermPreview: `บรรลุฉากจบสาย A ของ "${theme.chainName}" พร้อมผลกระทบถาวร`,
          successOutcome: {
            statChanges: { fame: 12, money: 120, mood: 10, int: 3, str: 2 },
            setFlags: [`${theme.flagPrefix}_completed`, `${theme.flagPrefix}_ending_a`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 20,
              trustDelta: 20,
              addMemoryText: theme.endingAText,
              addMemoryTag: 'trusted'
            },
            worldChanges: { stability: 4, economy: 3, threatLevel: -3 },
            narrativeText: theme.endingAText
          }
        },
        {
          id: `${step5Id}_ending_b`,
          text: `สร้างรากฐานความมั่งคั่งและอิทธิพลระยะยาวร่วมกับ ${theme.actorToken}`,
          difficulty: 15,
          relevantStats: ['int', 'sense', 'luck'],
          shortTermPreview: `รับผลตอบแทนทางการเงินและเครือข่ายอำนาจใน {cityName}`,
          longTermPreview: `บรรลุฉากจบสาย B ของ "${theme.chainName}" พร้อมความมั่นคงระยะยาว`,
          successOutcome: {
            statChanges: { money: 220, int: 4, sense: 3, fame: 7, stress: -5 },
            setFlags: [`${theme.flagPrefix}_completed`, `${theme.flagPrefix}_ending_b`],
            npcEffects: {
              role: theme.npcRole,
              affectionDelta: 15,
              trustDelta: 18,
              addMemoryText: theme.endingBText,
              addMemoryTag: 'helped'
            },
            worldChanges: { economy: 5, knowledgeLevel: 3, stability: 2 },
            narrativeText: theme.endingBText
          }
        }
      ]
    });
  }

  return events;
}

interface StandaloneSeed {
  id: string;
  title: string;
  world: WorldType | 'common';
  category: GameEventDefinition['category'];
  npcRole?: NPCRole;
  actorToken: string;
  minAgeYears: number;
  desc: string;
  c1Text: string;
  c1Narrative: string;
  c1MoneyDelta: number;
  c1Stat: 'str' | 'int' | 'fame' | 'mana' | 'sense' | 'vit';
  c2Text: string;
  c2Narrative: string;
  c2MoneyDelta: number;
  worldDelta?: { economy?: number; stability?: number; threatLevel?: number; warTension?: number };
  flag: string;
}

const STANDALONE_SEEDS: StandaloneSeed[] = [
  // ==========================================================
  // A. NPC INTERACTION EVENTS (+25 standalone; +15 from chains 1-3 = 40 total)
  // ==========================================================
  {
    id: 'p86_npc_int_01',
    title: 'คำปรึกษาวิชาชีพยามค่ำกับ {mentorName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 14,
    desc: '{mentorName} ชวน {playerName} ร่วมดื่มชาสนทนาแลกเปลี่ยนประสบการณ์ชีวิตและชี้แนะจุดอ่อนที่คุณมองข้ามใน {cityName}',
    c1Text: 'น้อมรับคำชี้แนะของ {mentorName} และขอฝึกฝนเพิ่มเติม',
    c1Narrative: 'คุณได้รับเคล็ดลับอันทรงคุณค่าจาก {mentorName} ทำให้ทักษะและความเข้าใจก้าวหน้าขึ้นอย่างมาก',
    c1MoneyDelta: -15,
    c1Stat: 'int',
    c2Text: 'แลกเปลี่ยนมุมมองคนรุ่นใหม่และมอบของขวัญตอบแทน {mentorName}',
    c2Narrative: '{mentorName} ประทับใจในวิสัยทัศน์และน้ำใจของคุณ ความสัมพันธ์ครูศิษย์ยิ่งแน่นแฟ้น',
    c2MoneyDelta: -40,
    flag: 'p86_mentor_tea_counsel'
  },
  {
    id: 'p86_npc_int_02',
    title: 'การประลองกระชับมิตรกับ {rivalName}',
    world: 'common',
    category: 'training',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 14,
    desc: '{rivalName} ท้าประลองฝีมือกับ {playerName} ที่ลานฝึกกลาง {cityName} โดยมีผู้คนมามุงดูมากมาย',
    c1Text: 'รับคำท้าของ {rivalName} และทุ่มฝีมือเต็มกำลัง',
    c1Narrative: 'การประลองกับ {rivalName} ดุเดือดและสูสี จนผู้ชมใน {cityName} ต่างปรบมือชื่นชมทั้งสองฝ่าย',
    c1MoneyDelta: 30,
    c1Stat: 'str',
    c2Text: 'เปลี่ยนเป็นการฝึกซ้อมแลกเปลี่ยนเชิงยุทธ์กับ {rivalName}',
    c2Narrative: 'คุณและ {rivalName} ได้เรียนรู้จังหวะการเคลื่อนไหวของกันและกันโดยไม่บาดหมาง',
    c2MoneyDelta: 0,
    flag: 'p86_rival_public_spar'
  },
  {
    id: 'p86_npc_int_03',
    title: 'หุ้นส่วนเฉพาะกิจกับ {friendName}',
    world: 'common',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 16,
    desc: '{friendName} นำโอกาสงานพิเศษใน {cityName} มาชวน {playerName} ร่วมลงแรงและแบ่งผลกำไรคนละครึ่ง',
    c1Text: 'ร่วมลงทุนและลงแรงเคียงข้าง {friendName}',
    c1Narrative: 'งานพิเศษสำเร็จลุล่วงอย่างรวดเร็ว คุณและ {friendName} แบ่งรายได้กันอย่างยุติธรรม',
    c1MoneyDelta: 65,
    c1Stat: 'fame',
    c2Text: 'มอบทุนสนับสนุนให้ {friendName} ดำเนินการหลัก',
    c2Narrative: '{friendName} บริหารงานจนได้กำไรและแบ่งผลตอบแทนคืนให้คุณพร้อมความซาบซึ้งใจ',
    c2MoneyDelta: 45,
    flag: 'p86_friend_side_gig'
  },
  {
    id: 'p86_npc_int_04',
    title: 'ข้อเสนอสินค้าราคาพิเศษจาก {merchantName}',
    world: 'common',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 16,
    desc: '{merchantName} นำวัตถุดิบหายากที่เพิ่งมาถึง {cityName} มาเสนอขายให้ {playerName} ก่อนเปิดประมูลทั่วไป',
    c1Text: 'ตัดสินใจรับซื้อล็อตพิเศษจาก {merchantName} เพื่อเก็งกำไร',
    c1Narrative: 'สินค้าจาก {merchantName} สร้างกำไรส่วนต่างอย่างงามเมื่อนำไปกระจายต่อในตลาด {cityName}',
    c1MoneyDelta: 80,
    c1Stat: 'sense',
    c2Text: 'ช่วย {merchantName} หาผู้ซื้อรายใหญ่ใน {cityName} เพื่อรับค่านายหน้า',
    c2Narrative: 'คุณประสานงานให้ {merchantName} ปิดการขายได้สำเร็จและรับค่านายหน้าโดยไม่ต้องเสี่ยงเงินทุน',
    c2MoneyDelta: 40,
    flag: 'p86_merchant_exclusive_lot'
  },
  {
    id: 'p86_npc_int_05',
    title: 'การตรวจสุขภาพและฟื้นฟูกับ {healerName}',
    world: 'common',
    category: 'random_life',
    npcRole: 'mentor',
    actorToken: '{healerName}',
    minAgeYears: 12,
    desc: '{healerName} สังเกตเห็นความเหนื่อยล้าสะสมของ {playerName} จึงแนะนำคอร์สบำบัดฟื้นฟูร่างกายใน {cityName}',
    c1Text: 'เข้ารับการบำบัดเต็มรูปแบบภายใต้การดูแลของ {healerName}',
    c1Narrative: 'การรักษาของ {healerName} ช่วยฟื้นฟูพละกำลังและคลายความตึงเครียดสะสมได้อย่างยอดเยี่ยม',
    c1MoneyDelta: -45,
    c1Stat: 'vit',
    c2Text: 'ช่วยงานคลินิกของ {healerName} เพื่อแลกกับยาบำรุงกำลัง',
    c2Narrative: 'คุณได้เรียนรู้พื้นฐานการปฐมพยาบาลจาก {healerName} พร้อมได้รับยาบำรุงโดยไม่ต้องเสียเงิน',
    c2MoneyDelta: 10,
    flag: 'p86_healer_checkup'
  },
  {
    id: 'p86_npc_int_06',
    title: 'ภารกิจเร่งด่วนจาก {employerName}',
    world: 'common',
    category: 'career',
    npcRole: 'mentor',
    actorToken: '{employerName}',
    minAgeYears: 18,
    desc: '{employerName} มอบหมายงานสำคัญที่มีกำหนดส่งกระชั้นชิดใน {cityName} เพื่อทดสอบความสามารถในการบริหารจัดการของ {playerName}',
    c1Text: 'ทุ่มเวลาทำโอทีและส่งมอบงานคุณภาพสูงสุดให้ {employerName}',
    c1Narrative: '{employerName} ชื่นชมผลงานของคุณต่อหน้าทีมงานและอนุมัติโบนัสพิเศษให้ทันที',
    c1MoneyDelta: 90,
    c1Stat: 'fame',
    c2Text: 'กระจายงานร่วมกับทีมอย่างเป็นระบบเพื่อลดความผิดพลาด',
    c2Narrative: 'งานเสร็จทันเวลาอย่างราบรื่น {employerName} ยอมรับในทักษะการประสานงานของคุณ',
    c2MoneyDelta: 55,
    flag: 'p86_employer_urgent_task'
  },
  {
    id: 'p86_npc_int_07',
    title: 'การแลกเปลี่ยนเทคนิคสายงานกับ {colleagueName}',
    world: 'common',
    category: 'career',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 16,
    desc: '{colleagueName} ชวน {playerName} มาร่วมวิเคราะห์วิธีลดขั้นตอนการทำงานใน {cityName} ให้มีประสิทธิภาพมากขึ้น',
    c1Text: 'แบ่งปันเทคนิคเฉพาะตัวและร่วมพัฒนาระบบกับ {colleagueName}',
    c1Narrative: 'ความร่วมมือระหว่างคุณและ {colleagueName} ช่วยยกระดับผลงานของทั้งคู่จนโดดเด่นในองค์กร',
    c1MoneyDelta: 40,
    c1Stat: 'int',
    c2Text: 'ช่วยตรวจทานงานของ {colleagueName} และสร้างพันธมิตรในที่ทำงาน',
    c2Narrative: '{colleagueName} ซาบซึ้งในน้ำใจและคอยช่วยสนับสนุนงานของคุณในยามจำเป็น',
    c2MoneyDelta: 25,
    flag: 'p86_colleague_technique_share'
  },
  {
    id: 'p86_npc_int_08',
    title: 'ชั้นเรียนพิเศษของ {teacherName}',
    world: 'common',
    category: 'training',
    npcRole: 'mentor',
    actorToken: '{teacherName}',
    minAgeYears: 8,
    desc: '{teacherName} เปิดการอบรมหัวข้อขั้นสูงใน {cityName} และเชิญ {playerName} เข้าร่วมเป็นผู้ช่วยสาธิต',
    c1Text: 'ตั้งใจศึกษาและช่วย {teacherName} สาธิตบทเรียนอย่างเต็มที่',
    c1Narrative: 'การอธิบายความรู้ให้ผู้อื่นฟังภายใต้การดูแลของ {teacherName} ทำให้คุณแตกฉานในวิชามากยิ่งขึ้น',
    c1MoneyDelta: 20,
    c1Stat: 'int',
    c2Text: 'ซักถามประเด็นเชิงลึกกับ {teacherName} หลังเลิกเรียน',
    c2Narrative: '{teacherName} มอบตำราและบันทึกส่วนตัวให้คุณนำกลับไปศึกษาต่อยอด',
    c2MoneyDelta: 0,
    flag: 'p86_teacher_special_seminar'
  },
  {
    id: 'p86_npc_int_09',
    title: 'คำเชิญร่วมโต๊ะเจรจาจาก {leaderName}',
    world: 'common',
    category: 'faction',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 20,
    desc: '{leaderName} เชิญ {playerName} เข้าร่วมรับฟังการประชุมวางแผนนโยบายของ {cityName} ในฐานะตัวแทนคนรุ่นใหม่',
    c1Text: 'นำเสนอข้อคิดเห็นที่กล้าหาญและสร้างสรรค์ต่อ {leaderName}',
    c1Narrative: 'ข้อเสนอของคุณได้รับการบรรจุเข้าสู่วาระของ {cityName} และ {leaderName} จดจำชื่อของคุณได้แม่นยำ',
    c1MoneyDelta: 50,
    c1Stat: 'fame',
    c2Text: 'สังเกตการณ์ดุลอำนาจและสร้างคอนเนกชันกับผู้ติดตามของ {leaderName}',
    c2Narrative: 'คุณได้ทำความรู้จักกับบุคคลสำคัญหลายคนที่พร้อมเกื้อหนุนคุณในอนาคต',
    c2MoneyDelta: 30,
    flag: 'p86_leader_council_table'
  },
  {
    id: 'p86_npc_int_10',
    title: 'การขอหยิบยืมทุนฉุกเฉินของ {friendName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 18,
    desc: '{friendName} มีเหตุจำเป็นเร่งด่วนในครอบครัว จึงมาขอหยิบยืมเงินก้อนหนึ่งจาก {playerName} ใน {cityName}',
    c1Text: 'มอบเงินช่วยเหลือให้ {friendName} ทันทีโดยไม่คิดดอกเบี้ย',
    c1Narrative: '{friendName} ซาบซึ้งในน้ำใจของคุณอย่างสุดซึ้งและสัญญาว่าจะทดแทนบุญคุณในภายภาคหน้า',
    c1MoneyDelta: -60,
    c1Stat: 'fame',
    c2Text: 'ช่วยเหลือตามกำลังที่เหมาะสมและช่วย {friendName} วางแผนแก้ปัญหา',
    c2Narrative: 'คุณช่วยประคองให้ {friendName} ผ่านพ้นวิกฤตเฉพาะหน้าไปได้โดยที่การเงินของคุณไม่เดือดร้อน',
    c2MoneyDelta: -25,
    flag: 'p86_friend_emergency_loan'
  },
  {
    id: 'p86_npc_int_11',
    title: 'ตำราอักขระเวทโบราณของ {mentorName}',
    world: 'isekai',
    category: 'training',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 13,
    desc: '{mentorName} นำคัมภีร์เวทมนตร์โบราณแห่ง {kingdomName} มาให้ {playerName} ทดลองถอดรหัสวงจรพลัง',
    c1Text: 'เดินลมปราณและมานาตามคัมภีร์ของ {mentorName}',
    c1Narrative: 'กระแสมานาในร่างของคุณไหลเวียนเฉียบคมขึ้นภายใต้การประคองพลังของ {mentorName}',
    c1MoneyDelta: 0,
    c1Stat: 'mana',
    c2Text: 'คัดลอกและวิเคราะห์โครงสร้างอักขระร่วมกับ {mentorName}',
    c2Narrative: 'คุณเข้าใจหลักการร่ายเวทเชิงลึกและได้รับคำชมจาก {mentorName}',
    c2MoneyDelta: 0,
    flag: 'p86_isk_mentor_grimoire'
  },
  {
    id: 'p86_npc_int_12',
    title: 'การประมูลวัตถุดิบมอนสเตอร์กับ {merchantName}',
    world: 'isekai',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 16,
    desc: 'ในตลาดกลาง {cityName} {merchantName} ชวนคุณร่วมประมูลแกนเวทมอนสเตอร์ล็อตใหญ่จากชายแดน',
    c1Text: 'ลงขันร่วมกับ {merchantName} เพื่อชนะการประมูล',
    c1Narrative: 'คุณและ {merchantName} คว้าแกนเวทคุณภาพสูงมาครองและนำไปแปรรูปได้กำไรงาม',
    c1MoneyDelta: 85,
    c1Stat: 'sense',
    c2Text: 'ช่วย {merchantName} ตรวจสอบความบริสุทธิ์ของแกนเวท',
    c2Narrative: 'สายตาอันเฉียบคมของคุณช่วยให้ {merchantName} รอดพ้นจากสินค้าปลอมแปลงและมอบค่าตอบแทนให้คุณ',
    c2MoneyDelta: 50,
    flag: 'p86_isk_merchant_core_auction'
  },
  {
    id: 'p86_npc_int_13',
    title: 'ภารกิจคุ้มกันสมุนไพรของ {healerName}',
    world: 'isekai',
    category: 'dungeon',
    npcRole: 'mentor',
    actorToken: '{healerName}',
    minAgeYears: 15,
    desc: '{healerName} ต้องการเดินทางไปเก็บสมุนไพรวิญญาณที่ป่าชานเมือง {cityName} จึงขอให้ {playerName} ช่วยคุ้มกัน',
    c1Text: 'ออกเดินทางคุ้มกัน {healerName} เข้าสู่เขตป่าลึก',
    c1Narrative: 'คุณขับไล่สัตว์อสูรและพา {healerName} เก็บสมุนไพรหายากกลับมาได้อย่างปลอดภัย',
    c1MoneyDelta: 60,
    c1Stat: 'str',
    c2Text: 'จัดเตรียมแผนที่เส้นทางปลอดภัยและเสบียงให้ {healerName}',
    c2Narrative: '{healerName} เดินทางไปกลับอย่างราบรื่นและแบ่งโพชั่นฟื้นฟูให้คุณเป็นการตอบแทน',
    c2MoneyDelta: 30,
    flag: 'p86_isk_healer_herb_escort'
  },
  {
    id: 'p86_npc_int_14',
    title: 'การท้าดวลดาบและเวทจาก {rivalName}',
    world: 'isekai',
    category: 'training',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 15,
    desc: '{rivalName} ขอท้าประลองยุทธ์กับ {playerName} ต่อหน้าอัศวินและนักผจญภัยในลานประลอง {cityName}',
    c1Text: 'ปะทะคมดาบและพลังเวทกับ {rivalName} อย่างสมศักดิ์ศรี',
    c1Narrative: 'การดวลอันน่าตื่นตาตื่นใจทำให้ชื่อเสียงของคุณและ {rivalName} โด่งดังไปทั่วกิลด์ใน {cityName}',
    c1MoneyDelta: 45,
    c1Stat: 'str',
    c2Text: 'ใช้กลยุทธ์ตั้งรับและชี้จุดบกพร่องของ {rivalName}',
    c2Narrative: '{rivalName} ยอมรับในความเยือกเย็นของคุณและกลับไปขัดเกลาฝีมือใหม่',
    c2MoneyDelta: 20,
    flag: 'p86_isk_rival_arena_duel'
  },
  {
    id: 'p86_npc_int_15',
    title: 'งานเลี้ยงต้อนรับนักผจญภัยกับ {colleagueName}',
    world: 'isekai',
    category: 'relationship',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 16,
    desc: '{colleagueName} ชวน {playerName} ร่วมงานเลี้ยงฉลองความสำเร็จของปาร์ตี้ที่โรงเตี๊ยมใหญ่แห่ง {cityName}',
    c1Text: 'เป็นเจ้าภาพเลี้ยงฉลองให้กับ {colleagueName} และสหายในกิลด์',
    c1Narrative: 'บรรยากาศเต็มไปด้วยความอบอุ่น {colleagueName} และเพื่อนร่วมกิลด์ต่างยกย่องความใจกว้างของคุณ',
    c1MoneyDelta: -35,
    c1Stat: 'fame',
    c2Text: 'ร่วมพูดคุยแลกเปลี่ยนข่าวสารดันเจี้ยนกับ {colleagueName}',
    c2Narrative: 'คุณได้รับข้อมูลจุดปลอดภัยและแหล่งสมบัติในดันเจี้ยนจาก {colleagueName}',
    c2MoneyDelta: 15,
    flag: 'p86_isk_colleague_tavern_feast'
  },
  {
    id: 'p86_npc_int_16',
    title: 'การปรับจูนอุปกรณ์วัดมานากับ {colleagueName}',
    world: 'hunter',
    category: 'career',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 16,
    desc: '{colleagueName} ขอให้ {playerName} ช่วยทดสอบเครื่องตรวจจับคลื่นเกตรุ่นใหม่ในศูนย์ปฏิบัติการ {cityName}',
    c1Text: 'เดินพลังเต็มพิกัดเพื่อทดสอบขีดจำกัดเครื่องมือกับ {colleagueName}',
    c1Narrative: 'ข้อมูลการทดสอบของคุณช่วยให้ {colleagueName} ปรับจูนอุปกรณ์จนแม่นยำขึ้นและแบ่งค่าตอบแทนให้คุณ',
    c1MoneyDelta: 65,
    c1Stat: 'sense',
    c2Text: 'ช่วย {colleagueName} วิเคราะห์ชุดข้อมูลความถี่เกต',
    c2Narrative: 'คุณและ {colleagueName} ค้นพบรูปแบบสัญญาณเตือนล่วงหน้าที่มีประโยชน์ต่อการสำรวจ',
    c2MoneyDelta: 40,
    flag: 'p86_hnt_colleague_scanner_test'
  },
  {
    id: 'p86_npc_int_17',
    title: 'การแข่งขันทำเวลาเคลียร์ซิมูเลเตอร์กับ {rivalName}',
    world: 'hunter',
    category: 'training',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 15,
    desc: '{rivalName} ท้าคุณแข่งทำลายสถิติห้องจำลองการรบเสมือนจริงที่ศูนย์ฝึกของ {cityName}',
    c1Text: 'เร่งสปีดและทุ่มเทสมาธิทำลายสถิติของ {rivalName}',
    c1Narrative: 'ชื่อของคุณขึ้นสู่อันดับหนึ่งบนบอร์ดสถิติของ {cityName} ท่ามกลางสายตายอมรับของ {rivalName}',
    c1MoneyDelta: 50,
    c1Stat: 'str',
    c2Text: 'ลงซิมูเลเตอร์แบบคู่ร่วมกับ {rivalName} เพื่อทำสถิติทีม',
    c2Narrative: 'การประสานงานระหว่างคุณและ {rivalName} สร้างสถิติใหม่ของศูนย์ฝึกได้สำเร็จ',
    c2MoneyDelta: 30,
    flag: 'p86_hnt_rival_simulator_race'
  },
  {
    id: 'p86_npc_int_18',
    title: 'สัญญาว่าจ้างที่ปรึกษาภาคสนามจาก {employerName}',
    world: 'hunter',
    category: 'career',
    npcRole: 'mentor',
    actorToken: '{employerName}',
    minAgeYears: 18,
    desc: '{employerName} เสนอค่าตอบแทนพิเศษให้ {playerName} ช่วยประเมินความเสี่ยงพื้นที่รอบเกตในเขตธุรกิจของ {cityName}',
    c1Text: 'ลงพื้นที่ตรวจสอบอย่างละเอียดและทำรายงานเชิงลึกให้ {employerName}',
    c1Narrative: '{employerName} พึงพอใจมากและโอนค่าที่ปรึกษาพิเศษพร้อมแนะนำชื่อคุณให้ผู้บริหารระดับสูง',
    c1MoneyDelta: 110,
    c1Stat: 'fame',
    c2Text: 'ให้คำแนะนำมาตรการป้องกันเบื้องต้นแก่ทีมของ {employerName}',
    c2Narrative: 'ทีมงานของ {employerName} ปฏิบัติตามคำแนะนำของคุณจนพื้นที่ปลอดภัยไร้ความเสียหาย',
    c2MoneyDelta: 60,
    flag: 'p86_hnt_employer_field_consult'
  },
  {
    id: 'p86_npc_int_19',
    title: 'การซื้อขายผลึกอีเทอร์บริสุทธิ์กับ {merchantName}',
    world: 'hunter',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 17,
    desc: '{merchantName} ติดต่อขอรับซื้อผลึกพลังงานและชิ้นส่วนมอนสเตอร์ที่คุณสะสมไว้ในราคาตลาดพรีเมียมของ {cityName}',
    c1Text: 'ทำสัญญาซื้อขายระยะยาวกับเครือข่ายของ {merchantName}',
    c1Narrative: 'คุณได้รับเงินก้อนโตและมีช่องทางระบายทรัพยากรที่มั่นคงร่วมกับ {merchantName}',
    c1MoneyDelta: 95,
    c1Stat: 'int',
    c2Text: 'แลกเปลี่ยนผลึกบางส่วนเป็นอุปกรณ์เสริมสมรรถภาพจาก {merchantName}',
    c2Narrative: 'อุปกรณ์ที่คุณได้รับจาก {merchantName} ช่วยเพิ่มความปลอดภัยในการปฏิบัติงานครั้งต่อไป',
    c2MoneyDelta: 35,
    flag: 'p86_hnt_merchant_aether_deal'
  },
  {
    id: 'p86_npc_int_20',
    title: 'โปรแกรมฟื้นฟูคลื่นมานาโดย {healerName}',
    world: 'hunter',
    category: 'random_life',
    npcRole: 'mentor',
    actorToken: '{healerName}',
    minAgeYears: 15,
    desc: '{healerName} แห่งศูนย์การแพทย์ฮันเตอร์ {cityName} เชิญคุณเข้าร่วมโปรแกรมปรับสมดุลคลื่นพลังหลังออกศึกต่อเนื่อง',
    c1Text: 'เข้ารับการปรับสมดุลคลื่นพลังครบขั้นตอนกับ {healerName}',
    c1Narrative: 'ร่างกายและวงจรพลังของคุณฟื้นตัวเต็มเปี่ยมภายใต้การดูแลอย่างใกล้ชิดของ {healerName}',
    c1MoneyDelta: -50,
    c1Stat: 'vit',
    c2Text: 'แลกเปลี่ยนข้อมูลอาการล้าจากการใช้พลังให้ทีมวิจัยของ {healerName}',
    c2Narrative: '{healerName} ขอบคุณสำหรับข้อมูลภาคสนามและมอบเวชภัณฑ์ฟื้นฟูให้คุณฟรี',
    c2MoneyDelta: 20,
    flag: 'p86_hnt_healer_mana_therapy'
  },
  {
    id: 'p86_npc_int_21',
    title: 'มื้ออาหารค่ำในบ้านกับ {parentName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'parent',
    actorToken: '{parentName}',
    minAgeYears: 10,
    desc: '{parentName} เตรียมอาหารมื้อโปรดไว้รอ {playerName} ที่บ้านใน {cityName} เพื่อไถ่ถามสารทุกข์สุกดิบ',
    c1Text: 'ใช้เวลาพูดคุยและช่วยงานบ้านแบ่งเบาภาระของ {parentName}',
    c1Narrative: 'รอยยิ้มของ {parentName} เติมเต็มความอบอุ่นในหัวใจและช่วยให้ความเครียดของคุณมลายหายไป',
    c1MoneyDelta: 0,
    c1Stat: 'vit',
    c2Text: 'มอบเงินขวัญถุงและของบำรุงสุขภาพให้ {parentName}',
    c2Narrative: '{parentName} ตื้นตันใจในความกตัญญูของคุณและอวยพรให้คุณเจริญรุ่งเรือง',
    c2MoneyDelta: -40,
    flag: 'p86_parent_warm_dinner'
  },
  {
    id: 'p86_npc_int_22',
    title: 'การติววิชาและฝึกทักษะให้ {siblingName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'sibling',
    actorToken: '{siblingName}',
    minAgeYears: 12,
    desc: '{siblingName} กำลังเตรียมตัวสอบวัดระดับใน {cityName} จึงมาขอให้ {playerName} ช่วยติวเข้มให้',
    c1Text: 'สละเวลาติวเข้มและฝึกซ้อมให้ {siblingName} อย่างใกล้ชิด',
    c1Narrative: '{siblingName} ผ่านการทดสอบด้วยคะแนนยอดเยี่ยมและยกย่องคุณเป็นแบบอย่างในชีวิต',
    c1MoneyDelta: 0,
    c1Stat: 'int',
    c2Text: 'จัดหาหนังสือและอุปกรณ์การเรียนคุณภาพดีให้ {siblingName}',
    c2Narrative: 'อุปกรณ์ที่คุณมอบให้ช่วยให้ {siblingName} เรียนรู้ได้ไวขึ้นและผูกพันกับคุณยิ่งกว่าเดิม',
    c2MoneyDelta: -30,
    flag: 'p86_sibling_tutor_session'
  },
  {
    id: 'p86_npc_int_23',
    title: 'วันพักผ่อนสุดสัปดาห์กับ {spouseName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'spouse',
    actorToken: '{spouseName}',
    minAgeYears: 20,
    desc: '{spouseName} ชวน {playerName} ออกไปเดินเล่นพักผ่อนชมทิวทัศน์ของ {cityName} หลังผ่านเดือนที่เหน็ดเหนื่อย',
    c1Text: 'จัดทริปพักผ่อนสุดพิเศษเพื่อเติมความหวานกับ {spouseName}',
    c1Narrative: 'ช่วงเวลาแสนพิเศษกับ {spouseName} ช่วยฟื้นฟูจิตใจและกระชับความรักให้แน่นแฟ้นยิ่งขึ้น',
    c1MoneyDelta: -50,
    c1Stat: 'vit',
    c2Text: 'เดินเล่นพูดคุยและทำอาหารมื้ออบอุ่นร่วมกับ {spouseName} ที่บ้าน',
    c2Narrative: 'ความเรียบง่ายแต่อบอุ่นทำให้คุณและ {spouseName} เข้าใจกันและกันลึกซึ้งขึ้น',
    c2MoneyDelta: -10,
    flag: 'p86_spouse_weekend_retreat'
  },
  {
    id: 'p86_npc_int_24',
    title: 'ก้าวแรกแห่งการเรียนรู้ของ {childName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'child',
    actorToken: '{childName}',
    minAgeYears: 22,
    desc: '{childName} นำผลงานที่ตั้งใจฝึกฝนมาอวด {playerName} ด้วยแววตาเป็นประกายในบ้านที่ {cityName}',
    c1Text: 'ชื่นชมและถ่ายทอดเคล็ดลับประสบการณ์ของคุณให้ {childName}',
    c1Narrative: '{childName} มีกำลังใจเปี่ยมล้นและพัฒนาพรสวรรค์ตามรอยเท้าของคุณอย่างน่าภูมิใจ',
    c1MoneyDelta: 0,
    c1Stat: 'fame',
    c2Text: 'มอบทุนการศึกษาและอุปกรณ์ฝึกฝนชั้นดีให้ {childName}',
    c2Narrative: 'การสนับสนุนของคุณวางรากฐานอนาคตที่สดใสให้กับ {childName} ใน {cityName}',
    c2MoneyDelta: -60,
    flag: 'p86_child_first_milestone'
  },
  {
    id: 'p86_npc_int_25',
    title: 'งานวิจัยภาคสนามร่วมกับ {teacherName}',
    world: 'common',
    category: 'career',
    npcRole: 'mentor',
    actorToken: '{teacherName}',
    minAgeYears: 15,
    desc: '{teacherName} ชวนคุณร่วมจัดทำบันทึกข้อมูลประวัติศาสตร์และภูมิศาสตร์ของ {cityName}',
    c1Text: 'ลงพื้นที่สำรวจและเรียบเรียงบทความร่วมกับ {teacherName}',
    c1Narrative: 'ผลงานวิจัยได้รับการตีพิมพ์ใน {cityName} สร้างชื่อเสียงทางวิชาการให้ทั้งคุณและ {teacherName}',
    c1MoneyDelta: 55,
    c1Stat: 'int',
    c2Text: 'สนับสนุนข้อมูลภาคปฏิบัติให้ทีมวิจัยของ {teacherName}',
    c2Narrative: '{teacherName} ขอบคุณในความช่วยเหลือและมอบตำราอ้างอิงชุดพิเศษให้คุณ',
    c2MoneyDelta: 25,
    flag: 'p86_teacher_field_research'
  },

  // ==========================================================
  // B. NPC LIFE & RELATIONSHIP EVENTS (+10 standalone; +20 from chains 4-7 = 30 total)
  // ==========================================================
  {
    id: 'p86_npc_life_01',
    title: 'พิธีฉลองเลื่อนตำแหน่งของ {friendName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 18,
    desc: '{friendName} ได้รับการเลื่อนตำแหน่งสำคัญในสายอาชีพที่ {cityName} และส่งบัตรเชิญให้ {playerName} ไปร่วมเป็นเกียรติ',
    c1Text: 'ไปร่วมแสดงความยินดีพร้อมของขวัญชิ้นพิเศษให้ {friendName}',
    c1Narrative: '{friendName} ดีใจมากที่คุณมาร่วมงาน และแนะนำคุณให้รู้จักกับผู้บริหารในวงการของ {cityName}',
    c1MoneyDelta: -40,
    c1Stat: 'fame',
    c2Text: 'กล่าวสุนทรพจน์อวยพรและย้อนรำลึกความหลังกับ {friendName}',
    c2Narrative: 'คำพูดของคุณสร้างความประทับใจให้แขกในงานและตอกย้ำมิตรภาพอันยาวนานกับ {friendName}',
    c2MoneyDelta: -10,
    flag: 'p86_friend_promotion_celebration'
  },
  {
    id: 'p86_npc_life_02',
    title: 'อาการเจ็บป่วยกะทันหันของ {mentorName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 16,
    desc: 'คุณได้รับข่าวว่า {mentorName} ล้มป่วยลงจากการโหมงานหนักใน {cityName} และกำลังพักรักษาตัวอยู่',
    c1Text: 'ออกค่าใช้จ่ายจัดหาแพทย์และเวชภัณฑ์ชั้นเลิศมารักษา {mentorName}',
    c1Narrative: 'ด้วยการดูแลอย่างดีเยี่ยม {mentorName} อาการดีขึ้นอย่างรวดเร็วและซาบซึ้งในความกตัญญูของคุณ',
    c1MoneyDelta: -80,
    c1Stat: 'fame',
    c2Text: 'เฝ้าดูแลอาการและรับผิดชอบงานค้างแทน {mentorName}',
    c2Narrative: '{mentorName} หายห่วงเรื่องงานและพักฟื้นจนแข็งแรง พร้อมถ่ายทอดประสบการณ์ล้ำค่าให้คุณ',
    c2MoneyDelta: 0,
    flag: 'p86_mentor_sudden_illness_care'
  },
  {
    id: 'p86_npc_life_03',
    title: 'ความพ่ายแพ้ครั้งใหญ่ของ {rivalName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 16,
    desc: '{rivalName} ประสบความล้มเหลวในภารกิจสำคัญจนถูกวิพากษ์วิจารณ์อย่างหนักใน {cityName}',
    c1Text: 'เข้าไปให้กำลังใจและชวน {rivalName} ฝึกซ้อมเรียกความมั่นใจคืนมา',
    c1Narrative: '{rivalName} ประหลาดใจที่คุณไม่ซ้ำเติม และเริ่มเปิดใจยอมรับคุณในฐานะสหายผู้มีน้ำใจนักกีฬา',
    c1MoneyDelta: 0,
    c1Stat: 'fame',
    c2Text: 'ออกหน้าปกป้องเกียรติของ {rivalName} ต่อหน้าสาธารณชนใน {cityName}',
    c2Narrative: 'คำยืนยันของคุณช่วยกอบกู้ศักดิ์ศรีให้ {rivalName} และสร้างความเคารพอย่างสูงจากผู้คนรอบข้าง',
    c2MoneyDelta: 0,
    flag: 'p86_rival_darkest_hour_support'
  },
  {
    id: 'p86_npc_life_04',
    title: 'แผนการย้ายถิ่นฐานของ {colleagueName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 18,
    desc: '{colleagueName} ได้รับข้อเสนอให้ย้ายไปประจำสาขาหัวเมืองอื่น แต่ยังลังเลเพราะผูกพันกับทีมใน {cityName}',
    c1Text: 'โน้มน้าวและสนับสนุนให้ {colleagueName} อยู่สร้างผลงานร่วมกันที่ {cityName}',
    c1Narrative: '{colleagueName} ตัดสินใจอยู่ต่อที่ {cityName} เพื่อร่วมสร้างความสำเร็จเคียงข้างคุณ',
    c1MoneyDelta: 0,
    c1Stat: 'fame',
    c2Text: 'จัดงานเลี้ยงส่งและสร้างเครือข่ายประสานงานข้ามเมืองกับ {colleagueName}',
    c2Narrative: 'ไม่ว่าจะอยู่ที่ใด {colleagueName} ก็ยังคงเป็นพันธมิตรที่คอยส่งข่าวสารและโอกาสดีๆ ให้คุณเสมอ',
    c2MoneyDelta: -25,
    flag: 'p86_colleague_transfer_crossroads'
  },
  {
    id: 'p86_npc_life_05',
    title: 'การไกล่เกลี่ยความบาดหมางระหว่าง {friendName} กับ {rivalName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 16,
    desc: 'เกิดการปะทะคารมอย่างรุนแรงระหว่าง {friendName} และ {rivalName} กลางจัตุรัสของ {cityName} จนเกือบกลายเป็นเรื่องใหญ่',
    c1Text: 'ใช้อำนาจและเหตุผลเข้าไกล่เกลี่ยให้ทั้ง {friendName} และ {rivalName} ยอมถอยคนละก้าว',
    c1Narrative: 'ภาวะผู้นำของคุณทำให้ทั้งสองฝ่ายยอมสงบศึกและให้ความเกรงใจคุณมากยิ่งขึ้น',
    c1MoneyDelta: 0,
    c1Stat: 'fame',
    c2Text: 'ยืนหยัดปกป้อง {friendName} อย่างชัดเจนพร้อมรับผิดชอบผลที่ตามมา',
    c2Narrative: '{friendName} ซาบซึ้งที่คุณไม่ทอดทิ้งกันในยามคับขัน แม้ {rivalName} จะทวีความมุ่งมั่นในการเอาชนะคุณ',
    c2MoneyDelta: 0,
    flag: 'p86_friend_rival_mediation'
  },
  {
    id: 'p86_npc_life_06',
    title: 'วาระเกษียณของ {parentName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'parent',
    actorToken: '{parentName}',
    minAgeYears: 22,
    desc: '{parentName} ตัดสินใจวางมือจากงานประจำที่ทำมานานหลายสิบปีใน {cityName} เพื่อพักผ่อนในวัยอาวุโส',
    c1Text: 'จัดงานฉลองวัยเกษียณและตั้งกองทุนดูแล {parentName} อย่างสุขสบาย',
    c1Narrative: '{parentName} ปลื้มปีติและภูมิใจในตัวคุณอย่างที่สุด ชาวเมือง {cityName} ต่างชื่นชมในความกตัญญู',
    c1MoneyDelta: -90,
    c1Stat: 'fame',
    c2Text: 'เชิญ {parentName} มาเป็นที่ปรึกษาอาวุโสให้กับครอบครัวและงานของคุณ',
    c2Narrative: 'ประสบการณ์ชีวิตของ {parentName} ช่วยชี้แนะแนวทางอันล้ำค่าให้คุณในยามตัดสินใจเรื่องสำคัญ',
    c2MoneyDelta: -20,
    flag: 'p86_parent_retirement_milestone'
  },
  {
    id: 'p86_npc_life_07',
    title: 'พิธีมงคลสมรสของ {siblingName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'sibling',
    actorToken: '{siblingName}',
    minAgeYears: 20,
    desc: '{siblingName} พบรักแท้ใน {cityName} และกำลังจะเข้าพิธีมงคลสมรสท่ามกลางความยินดีของครอบครัว',
    c1Text: 'รับเป็นแม่งานและมอบของขวัญตั้งตัวก้อนใหญ่ให้ครอบครัวของ {siblingName}',
    c1Narrative: 'งานมงคลของ {siblingName} อบอุ่นและสมเกียรติ สร้างสายสัมพันธ์เครือญาติใหม่ที่แข็งแกร่งใน {cityName}',
    c1MoneyDelta: -75,
    c1Stat: 'fame',
    c2Text: 'อวยพรและช่วยวางแผนการเงินเริ่มต้นชีวิตคู่ให้ {siblingName}',
    c2Narrative: '{siblingName} ขอบคุณในความหวังดีและเริ่มต้นครอบครัวใหม่อย่างมั่นคง',
    c2MoneyDelta: -25,
    flag: 'p86_sibling_wedding_blessing'
  },
  {
    id: 'p86_npc_life_08',
    title: 'การขยายสาขาร้านค้าของ {merchantName}',
    world: 'common',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 19,
    desc: '{merchantName} กำลังจะเปิดสาขาการค้าแห่งใหม่ในย่านใจกลาง {cityName} และเชิญคุณเข้าร่วมเป็นหุ้นส่วนกิตติมศักดิ์',
    c1Text: 'ร่วมลงขันเปิดสาขาใหม่กับ {merchantName}',
    c1Narrative: 'สาขาใหม่ของ {merchantName} คึกคักตั้งแต่วันแรกและสร้างเงินปันผลกลับมาให้คุณอย่างคุ้มค่า',
    c1MoneyDelta: 70,
    c1Stat: 'int',
    c2Text: 'ช่วยประชาสัมพันธ์ร้านของ {merchantName} ในกลุ่มคนรู้จักของคุณ',
    c2Narrative: 'ชื่อเสียงของคุณช่วยดึงดูดลูกค้าจำนวนมากมาให้ร้านของ {merchantName}',
    c2MoneyDelta: 30,
    flag: 'p86_merchant_branch_expansion'
  },
  {
    id: 'p86_npc_life_09',
    title: 'ความสำเร็จทางวิชาการของ {spouseName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'spouse',
    actorToken: '{spouseName}',
    minAgeYears: 22,
    desc: '{spouseName} ได้รับรางวัลเชิดชูเกียรติจากผลงานที่ทุ่มเททำมาตลอดปีใน {cityName}',
    c1Text: 'จัดงานฉลองและสนับสนุนให้ {spouseName} ก้าวขึ้นสู่ตำแหน่งที่สูงขึ้น',
    c1Narrative: '{spouseName} ซาบซึ้งที่คุณคอยเป็นลมใต้ปีกเสมอมา ความสุขในครอบครัวเพิ่มพูนขึ้นทวีคูณ',
    c1MoneyDelta: -45,
    c1Stat: 'fame',
    c2Text: 'ร่วมวางแผนต่อยอดความสำเร็จของ {spouseName} สู่ระดับอาณาจักร',
    c2Narrative: 'ชื่อเสียงของครอบครัวคุณและ {spouseName} เป็นที่ยอมรับในแวดวงสังคมชั้นสูงของ {cityName}',
    c2MoneyDelta: 40,
    flag: 'p86_spouse_career_triumph'
  },
  {
    id: 'p86_npc_life_10',
    title: 'การตัดสินใจเลือกสายอาชีพของ {childName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'child',
    actorToken: '{childName}',
    minAgeYears: 28,
    desc: '{childName} เติบโตขึ้นและมาขอคำปรึกษาจาก {playerName} เรื่องการเลือกเส้นทางอาชีพของตนเองใน {cityName}',
    c1Text: 'ถ่ายทอดวิชาและใช้คอนเนกชันของคุณปูทางอาชีพให้ {childName}',
    c1Narrative: '{childName} ก้าวเข้าสู่วงการอย่างมั่นใจและสร้างชื่อเสียงสืบทอดเจตนารมณ์ของคุณ',
    c1MoneyDelta: -30,
    c1Stat: 'fame',
    c2Text: 'ให้อิสระแก่ {childName} ในการเลือกทางเดินของตนเองพร้อมคอยหนุนหลัง',
    c2Narrative: '{childName} ค้นพบพรสวรรค์เฉพาะตัวและเติบโตอย่างภาคภูมิใจในความเชื่อมั่นที่คุณมอบให้',
    c2MoneyDelta: 0,
    flag: 'p86_child_career_choice'
  },

  // ==========================================================
  // C. CONSEQUENCES & FOLLOW-UP EVENTS (+15 standalone; +15 from chains 8-10 = 30 total)
  // ==========================================================
  {
    id: 'p86_conseq_01',
    title: 'การตอบแทนบุญคุณจาก {friendName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 18,
    desc: 'จากความช่วยเหลือที่คุณเคยมอบให้ในอดีต วันนี้ {friendName} นำผลกำไรและของขวัญล้ำค่ามามอบคืนให้ {playerName} ที่ {cityName}',
    c1Text: 'รับน้ำใจจาก {friendName} และตกลงเป็นพันธมิตรระยะยาว',
    c1Narrative: 'คุณได้รับเงินทุนก้อนใหญ่และพันธมิตรที่ซื่อสัตย์ที่สุดคนหนึ่งใน {cityName}',
    c1MoneyDelta: 120,
    c1Stat: 'fame',
    c2Text: 'ให้นำเงินส่วนนี้ไปต่อยอดในกองทุนช่วยเหลือสหายร่วมกับ {friendName}',
    c2Narrative: 'ความเสียสละของคุณทำให้ชื่อเสียงและบารมีของคุณกับ {friendName} ขจรขจายไปทั่ว {cityName}',
    c2MoneyDelta: 50,
    worldDelta: { stability: 2, economy: 2 },
    flag: 'p86_conseq_friend_repayment'
  },
  {
    id: 'p86_conseq_02',
    title: 'ผลสะท้อนจากการปฏิเสธคำขอของ {rivalName}',
    world: 'common',
    category: 'faction',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 16,
    desc: 'ความตึงเครียดที่สะสมมากับ {rivalName} ทำให้เกิดการแข่งขันแย่งชิงโควตาทรัพยากรสำคัญใน {cityName}',
    c1Text: 'เข้าเจรจาแบ่งสรรโควตาอย่างเป็นธรรมเพื่อยุติความขัดแย้งกับ {rivalName}',
    c1Narrative: '{rivalName} ยอมรับข้อเสนอที่เป็นธรรม ลดแรงเสียดทานในวงการของ {cityName}',
    c1MoneyDelta: 30,
    c1Stat: 'int',
    c2Text: 'ใช้ผลงานและชื่อเสียงที่เหนือกว่าเข้าคว้าโควตาตัดหน้า {rivalName}',
    c2Narrative: 'คุณคว้าสิทธิ์ทรัพยากรมาครองได้สำเร็จ พร้อมตอกย้ำสถานะผู้นำเหนือ {rivalName}',
    c2MoneyDelta: 90,
    worldDelta: { economy: 1 },
    flag: 'p86_conseq_rival_quota_clash'
  },
  {
    id: 'p86_conseq_03',
    title: 'ดอกผลจากการอุปถัมภ์สำนักของ {mentorName}',
    world: 'common',
    category: 'training',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 18,
    desc: 'สำนักและศูนย์ฝึกที่ {mentorName} ดูแลใน {cityName} เติบโตขึ้นจากการสนับสนุนของคุณ และพร้อมมอบสิทธิ์ผู้ฝึกสอนอาวุโสให้คุณ',
    c1Text: 'รับตำแหน่งที่ปรึกษาอาวุโสเคียงข้าง {mentorName}',
    c1Narrative: 'ลูกศิษย์รุ่นใหม่ใน {cityName} ต่างให้ความเคารพคุณในฐานะครูผู้สืบทอดของ {mentorName}',
    c1MoneyDelta: 75,
    c1Stat: 'fame',
    c2Text: 'ร่วมกับ {mentorName} พัฒนาตำราฝึกฝนฉบับสมบูรณ์',
    c2Narrative: 'การสังเคราะห์ความรู้ร่วมกับ {mentorName} ยกระดับสติปัญญาและทักษะของคุณขึ้นอีกขั้น',
    c2MoneyDelta: 40,
    worldDelta: { stability: 2 },
    flag: 'p86_conseq_mentor_academy_fruit'
  },
  {
    id: 'p86_conseq_04',
    title: 'การตรวจสอบย้อนหลังของสมาคมการค้าและ {merchantName}',
    world: 'common',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 19,
    desc: 'ธุรกรรมการค้าขนาดใหญ่ที่คุณเคยดำเนินการใน {cityName} ถูกหยิบยกขึ้นมาทบทวนโดยมี {merchantName} เป็นพยานสำคัญ',
    c1Text: 'แสดงเอกสารบัญชีที่โปร่งใสร่วมกับ {merchantName}',
    c1Narrative: 'ความโปร่งใสของคุณและ {merchantName} ได้รับการรับรองระดับสูงสุดจากสมาคมการค้า {cityName}',
    c1MoneyDelta: 65,
    c1Stat: 'fame',
    c2Text: 'ชำระค่าธรรมเนียมพิเศษเพื่อเร่งรัดการอนุมัติสิทธิ์การค้าใหม่กับ {merchantName}',
    c2Narrative: 'ใบอนุญาตการค้าผ่านฉลุย เปิดทางให้ธุรกิจของคุณและ {merchantName} เดินหน้าต่อทันที',
    c2MoneyDelta: -30,
    worldDelta: { economy: 2 },
    flag: 'p86_conseq_merchant_audit_clear'
  },
  {
    id: 'p86_conseq_05',
    title: 'ปฏิกิริยาของคนในครอบครัวและ {parentName} ต่อชื่อเสียงของคุณ',
    world: 'common',
    category: 'relationship',
    npcRole: 'parent',
    actorToken: '{parentName}',
    minAgeYears: 16,
    desc: 'วีรกรรมและการตัดสินใจของคุณใน {cityName} ทราบถึงหูของ {parentName} และเครือญาติ',
    c1Text: 'เปิดบ้านต้อนรับผู้มาเยือนและให้เกียรติ {parentName} เป็นประธาน',
    c1Narrative: '{parentName} ปลื้มใจที่ผู้คนใน {cityName} ให้ความเคารพครอบครัวของคุณอย่างสูง',
    c1MoneyDelta: -25,
    c1Stat: 'fame',
    c2Text: 'ขอคำแนะนำจาก {parentName} เพื่อรักษาความถ่อมตนและระวังภัยมืด',
    c2Narrative: 'คำเตือนสติของ {parentName} ช่วยให้คุณไม่ประมาทและรอดพ้นจากกับดักทางการเมือง',
    c2MoneyDelta: 0,
    flag: 'p86_conseq_parent_reputation_echo'
  },
  {
    id: 'p86_conseq_06',
    title: 'สัญญาจ้างต่อเนื่องจาก {employerName}',
    world: 'common',
    category: 'career',
    npcRole: 'mentor',
    actorToken: '{employerName}',
    minAgeYears: 20,
    desc: 'จากผลงานที่ผ่านมา {employerName} เสนอสัญญาจ้างระดับผู้เชี่ยวชาญพิเศษพร้อมส่วนแบ่งกำไรใน {cityName}',
    c1Text: 'ลงนามรับสัญญาผู้เชี่ยวชาญพิเศษกับ {employerName}',
    c1Narrative: 'รายได้และอำนาจการตัดสินใจของคุณในองค์กรของ {employerName} เพิ่มสูงขึ้นอย่างก้าวกระโดด',
    c1MoneyDelta: 130,
    c1Stat: 'int',
    c2Text: 'ต่อรองขอรับเป็นงานที่ปรึกษาอิสระกับ {employerName}',
    c2Narrative: 'คุณได้รับทั้งค่าตอบแทนที่คุ้มค่าและยังคงรักษาอิสรภาพในการรับงานอื่นใน {cityName}',
    c2MoneyDelta: 85,
    flag: 'p86_conseq_employer_retainer'
  },
  {
    id: 'p86_conseq_07',
    title: 'เสียงเรียกร้องจากพันธมิตรของ {colleagueName}',
    world: 'common',
    category: 'faction',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 18,
    desc: 'กลุ่มเพื่อนร่วมสายงานที่นำโดย {colleagueName} ขอให้คุณเป็นตัวแทนยื่นข้อเสนอปรับปรุงสวัสดิการใน {cityName}',
    c1Text: 'รับเป็นผู้นำเจรจาเคียงข้าง {colleagueName} เพื่อประโยชน์ของส่วนรวม',
    c1Narrative: 'การเจรจาประสบผลสำเร็จ {colleagueName} และเพื่อนร่วมงานต่างยกย่องคุณเป็นผู้นำที่พึ่งพาได้',
    c1MoneyDelta: 40,
    c1Stat: 'fame',
    c2Text: 'ช่วยร่างข้อเสนอเชิงนโยบายให้ {colleagueName} นำไปยื่นอย่างเป็นทางการ',
    c2Narrative: 'เอกสารที่รัดกุมของคุณช่วยให้ข้อเสนอของ {colleagueName} ได้รับการอนุมัติโดยไร้ข้อขัดแย้ง',
    c2MoneyDelta: 25,
    worldDelta: { stability: 2 },
    flag: 'p86_conseq_colleague_union_voice'
  },
  {
    id: 'p86_conseq_08',
    title: 'ผลพวงการปลดผนึกโบราณสถานกับ {mentorName}',
    world: 'isekai',
    category: 'dungeon',
    npcRole: 'mentor',
    actorToken: '{mentorName}',
    minAgeYears: 16,
    desc: 'โบราณสถานที่คุณเคยสำรวจใน {kingdomName} เริ่มปลดปล่อยคลื่นมานาบริสุทธิ์ออกมา {mentorName} จึงชวนคุณกลับไปตรวจสอบ',
    c1Text: 'ดูดซับแก่นมานาโบราณภายใต้การคุ้มกันของ {mentorName}',
    c1Narrative: 'ขีดจำกัดมานาและพลังเวทของคุณยกระดับขึ้นอย่างชัดเจนด้วยการชี้แนะของ {mentorName}',
    c1MoneyDelta: 40,
    c1Stat: 'mana',
    c2Text: 'ติดตั้งเสาผนึกควบคุมกระแสมานาร่วมกับ {mentorName} เพื่อความปลอดภัยของเมือง',
    c2Narrative: 'ชาวเมือง {cityName} ปลอดภัยจากคลื่นมานารั่วไหล และสภาเมืองมอบรางวัลตอบแทนให้คุณกับ {mentorName}',
    c2MoneyDelta: 90,
    worldDelta: { stability: 3, threatLevel: -2 },
    flag: 'p86_conseq_isk_ruin_aftermath'
  },
  {
    id: 'p86_conseq_09',
    title: 'ภาษีคาราวานและคำขอบคุณจาก {merchantName}',
    world: 'isekai',
    category: 'career',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 17,
    desc: 'เส้นทางการค้าที่คุณเคยช่วยคุ้มกันใน {kingdomName} สร้างผลกำไรทะลุเป้า {merchantName} จึงนำส่วนแบ่งพิเศษมามอบให้',
    c1Text: 'รับเงินปันผลและขยายกองคาราวานร่วมกับ {merchantName}',
    c1Narrative: 'กองคาราวานของคุณและ {merchantName} กลายเป็นขบวนค้าขายที่มั่งคั่งที่สุดใน {cityName}',
    c1MoneyDelta: 115,
    c1Stat: 'sense',
    c2Text: 'บริจาคส่วนแบ่งบางส่วนบำรุงปราการเมือง {cityName} ร่วมกับ {merchantName}',
    c2Narrative: 'ความมั่นคงของ {cityName} แข็งแกร่งขึ้นพร้อมเกียรติคุณของคุณและ {merchantName}',
    c2MoneyDelta: 55,
    worldDelta: { economy: 3, stability: 2 },
    flag: 'p86_conseq_isk_caravan_dividend'
  },
  {
    id: 'p86_conseq_10',
    title: 'การเลื่อนขั้นในสภาอัศวินของ {colleagueName}',
    world: 'isekai',
    category: 'faction',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 18,
    desc: 'จากผลงานที่ร่วมรบเคียงบ่าเคียงไหล่กับคุณ {colleagueName} ได้รับแต่งตั้งเป็นหัวหน้าหน่วยลาดตระเวนแห่ง {cityName}',
    c1Text: 'ร่วมวางแผนยุทธศาสตร์ป้องกันเมืองกับหน่วยของ {colleagueName}',
    c1Narrative: 'การประสานงานระหว่างคุณและ {colleagueName} ทำให้แนวป้องกันของ {cityName} แข็งแกร่งดุจกำแพงเหล็ก',
    c1MoneyDelta: 60,
    c1Stat: 'str',
    c2Text: 'มอบอาวุธที่ระลึกและฉลองตำแหน่งใหม่ให้ {colleagueName}',
    c2Narrative: '{colleagueName} ให้คำมั่นว่าจะคอยสนับสนุนภารกิจของคุณในกิลด์และสภาอัศวินเสมอ',
    c2MoneyDelta: -30,
    worldDelta: { threatLevel: -2 },
    flag: 'p86_conseq_isk_knight_promotion'
  },
  {
    id: 'p86_conseq_11',
    title: 'รายงานประเมินผลหลังเคลียร์เกตจาก {leaderName}',
    world: 'hunter',
    category: 'dungeon',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 16,
    desc: '{leaderName} แห่งสมาคมฮันเตอร์ {cityName} เรียกคุณเข้ารับฟังผลประเมินและจัดสรรโควตาเกตแรงก์สูงจากผลงานที่ผ่านมา',
    c1Text: 'ขอรับสิทธิ์เข้าสำรวจเกตทรัพยากรพิเศษจาก {leaderName}',
    c1Narrative: '{leaderName} อนุมัติโควตาเกตพิเศษให้คุณ สร้างรายได้และประสบการณ์การรบอย่างงดงาม',
    c1MoneyDelta: 125,
    c1Stat: 'str',
    c2Text: 'เสนอให้ {leaderName} จัดตั้งกองทุนประกันภัยให้ทีมสำรวจรายย่อย',
    c2Narrative: 'น้ำใจของคุณทำให้ฮันเตอร์ทั่ว {cityName} ศรัทธา และ {leaderName} มอบเหรียญเกียรติคุณให้คุณ',
    c2MoneyDelta: 50,
    worldDelta: { stability: 3 },
    flag: 'p86_conseq_hnt_gate_quota_reward'
  },
  {
    id: 'p86_conseq_12',
    title: 'ผลตอบแทนสิทธิบัตรอุปกรณ์มานากับ {colleagueName}',
    world: 'hunter',
    category: 'career',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 18,
    desc: 'อุปกรณ์ตรวจจับมานาที่คุณเคยร่วมทดสอบกับ {colleagueName} ถูกนำไปผลิตจริงใน {cityName} และเริ่มจ่ายค่าลิขสิทธิ์',
    c1Text: 'รับค่าลิขสิทธิ์ก้อนแรกและลงทุนวิจัยรุ่นถัดไปกับ {colleagueName}',
    c1Narrative: 'คุณได้รับผลตอบแทนก้อนโตและต่อยอดนวัตกรรมใหม่ร่วมกับ {colleagueName}',
    c1MoneyDelta: 110,
    c1Stat: 'int',
    c2Text: 'แจกจ่ายอุปกรณ์รุ่นมาตรฐานให้หน่วยกู้ภัยของ {cityName} ร่วมกับ {colleagueName}',
    c2Narrative: 'หน่วยกู้ภัยทำงานได้ปลอดภัยขึ้นมาก ลดความสูญเสียจากเกตใน {cityName} ได้อย่างเป็นรูปธรรม',
    c2MoneyDelta: 45,
    worldDelta: { threatLevel: -2, stability: 2 },
    flag: 'p86_conseq_hnt_patent_royalty'
  },
  {
    id: 'p86_conseq_13',
    title: 'การกลับมาท้าพิสูจน์ฝีมืออีกครั้งของ {rivalName}',
    world: 'hunter',
    category: 'training',
    npcRole: 'rival',
    actorToken: '{rivalName}',
    minAgeYears: 17,
    desc: 'หลังกลับไปฝึกซ้อมอย่างหนัก {rivalName} มาขอท้าประลองวัดระดับพลังกับคุณอีกครั้งที่อารีนาของ {cityName}',
    c1Text: 'เปิดศึกประลองอย่างเต็มศักดิ์ศรีต่อหน้าผู้ชมกับ {rivalName}',
    c1Narrative: 'คุณแสดงพัฒนาการที่เหนือชั้นจน {rivalName} ยอมรับนับถือจากใจจริง พร้อมรับเงินรางวัลการแข่งขัน',
    c1MoneyDelta: 80,
    c1Stat: 'str',
    c2Text: 'ชวน {rivalName} ร่วมทีมเคลียร์เกตระดับสูงแทนการประลองกันเอง',
    c2Narrative: 'การจับคู่ระหว่างคุณและ {rivalName} กลายเป็นข่าวใหญ่และเคลียร์เกตได้ในเวลาอันรวดเร็ว',
    c2MoneyDelta: 95,
    worldDelta: { threatLevel: -2 },
    flag: 'p86_conseq_hnt_rival_rematch'
  },
  {
    id: 'p86_conseq_14',
    title: 'มรดกภูมิปัญญาของครอบครัวกับ {spouseName}',
    world: 'common',
    category: 'relationship',
    npcRole: 'spouse',
    actorToken: '{spouseName}',
    minAgeYears: 24,
    desc: 'การตัดสินใจร่วมกันของคุณและ {spouseName} ตลอดหลายปีที่ผ่านมาเริ่มออกดอกออกผลเป็นทรัพย์สินและบารมีใน {cityName}',
    c1Text: 'รวบรวมทรัพย์สินตั้งเป็นกองทุนตระกูลร่วมกับ {spouseName}',
    c1Narrative: 'ฐานะการเงินของครอบครัวมั่นคงแข็งแกร่ง พร้อมส่งต่อความมั่งคั่งสู่รุ่นลูกหลาน',
    c1MoneyDelta: 100,
    c1Stat: 'int',
    c2Text: 'จัดงานขอบคุณสหายและพันธมิตรของครอบครัวร่วมกับ {spouseName}',
    c2Narrative: 'เครือข่ายพันธมิตรของครอบครัวใน {cityName} แน่นแฟ้นและพร้อมเกื้อกูลกันในทุกสถานการณ์',
    c2MoneyDelta: -30,
    flag: 'p86_conseq_spouse_family_legacy'
  },
  {
    id: 'p86_conseq_15',
    title: 'ความสำเร็จก้าวแรกของ {childName} ในสังคม',
    world: 'common',
    category: 'relationship',
    npcRole: 'child',
    actorToken: '{childName}',
    minAgeYears: 30,
    desc: 'จากการอบรมสั่งสอนของคุณ วันนี้ {childName} สร้างผลงานโดดเด่นจนได้รับการยกย่องใน {cityName}',
    c1Text: 'ไปร่วมแสดงความยินดีและมอบรางวัลเป็นขวัญกำลังใจให้ {childName}',
    c1Narrative: '{childName} ประกาศต่อหน้าผู้คนว่าความสำเร็จทั้งหมดมาจากรากฐานที่คุณสร้างให้',
    c1MoneyDelta: -40,
    c1Stat: 'fame',
    c2Text: 'ให้ {childName} เข้ามาร่วมดูแลโครงการสำคัญของคุณใน {cityName}',
    c2Narrative: 'พลังของคนรุ่นใหม่จาก {childName} ช่วยให้งานของคุณก้าวหน้าและสร้างรายได้เพิ่มขึ้น',
    c2MoneyDelta: 75,
    flag: 'p86_conseq_child_public_honor'
  },

  // ==========================================================
  // D. WORLD REACTION EVENTS (+10 standalone; +10 from chains 11-12 = 20 total)
  // ==========================================================
  {
    id: 'p86_world_react_01',
    title: 'คลื่นเศรษฐกิจผันผวนในตลาด {cityName} กับ {merchantName}',
    world: 'common',
    category: 'world_crisis',
    npcRole: 'friend',
    actorToken: '{merchantName}',
    minAgeYears: 18,
    desc: 'ราคาสินค้าอุปโภคบริโภคใน {cityName} พุ่งสูงขึ้นจากปัญหาสายส่ง {merchantName} จึงมาขอความเห็นจากคุณในการตรึงราคาสินค้า',
    c1Text: 'ร่วมกับ {merchantName} ระบายสินค้าสำรองในราคายุติธรรมเพื่อช่วยชาวเมือง',
    c1Narrative: 'ค่าครองชีพใน {cityName} กลับสู่ภาวะปกติ ชาวเมืองต่างยกย่องน้ำใจของคุณและ {merchantName}',
    c1MoneyDelta: -45,
    c1Stat: 'fame',
    c2Text: 'ปรับพอร์ตการค้าและกระจายความเสี่ยงร่วมกับ {merchantName}',
    c2Narrative: 'คุณและ {merchantName} ประคองธุรกิจผ่านพ้นช่วงผันผวนพร้อมทำกำไรจากส่วนต่างตลาด',
    c2MoneyDelta: 85,
    worldDelta: { economy: 3, stability: 2 },
    flag: 'p86_world_market_stabilization'
  },
  {
    id: 'p86_world_react_02',
    title: 'มาตรการยกระดับความปลอดภัยเมือง {cityName} กับ {leaderName}',
    world: 'common',
    category: 'world_crisis',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 18,
    desc: 'อัตราภัยคุกคามรอบ {cityName} เพิ่มสูงขึ้น {leaderName} จึงเปิดรับอาสาสมัครและผู้เชี่ยวชาญเข้าร่วมวางแนวป้องกันเมือง',
    c1Text: 'นำทีมออกลาดตระเวนและเสริมแนวป้องกันร่วมกับ {leaderName}',
    c1Narrative: 'การปรากฏตัวของคุณช่วยสร้างขวัญกำลังใจให้เจ้าหน้าที่และกดดันให้ภัยคุกคามรอบ {cityName} ลดลง',
    c1MoneyDelta: 60,
    c1Stat: 'str',
    c2Text: 'บริจาคทุนทรัพย์และวางระบบเตือนภัยให้สำนักงานของ {leaderName}',
    c2Narrative: 'ระบบเตือนภัยใหม่ช่วยให้ {cityName} รับมือเหตุฉุกเฉินได้อย่างมีประสิทธิภาพ',
    c2MoneyDelta: -50,
    worldDelta: { stability: 4, threatLevel: -3 },
    flag: 'p86_world_city_security_drive'
  },
  {
    id: 'p86_world_react_03',
    title: 'วิกฤตขาดแคลนเวชภัณฑ์ใน {cityName} กับ {healerName}',
    world: 'common',
    category: 'world_crisis',
    npcRole: 'mentor',
    actorToken: '{healerName}',
    minAgeYears: 16,
    desc: 'เกิดโรคระบาดตามฤดูกาลในเขตรอบนอกของ {cityName} {healerName} จึงขอแรงสนับสนุนจาก {playerName} เพื่อตั้งจุดรักษาฉุกเฉิน',
    c1Text: 'ลงพื้นที่ช่วย {healerName} จัดตั้งหน่วยแพทย์เคลื่อนที่และแจกจ่ายยา',
    c1Narrative: 'ผู้ป่วยใน {cityName} ได้รับการรักษาอย่างทั่วถึง และชื่อของคุณกับ {healerName} เป็นที่รักของประชาชน',
    c1MoneyDelta: -40,
    c1Stat: 'vit',
    c2Text: 'ประสานงานจัดซื้อสมุนไพรและเวชภัณฑ์ส่งให้คลินิกของ {healerName}',
    c2Narrative: 'เสบียงยาไปถึงมือ {healerName} ทันเวลาและคุณได้รับค่าตอบแทนจากงบประมาณฉุกเฉินของเมือง',
    c2MoneyDelta: 45,
    worldDelta: { stability: 3 },
    flag: 'p86_world_medical_relief_effort'
  },
  {
    id: 'p86_world_react_04',
    title: 'การปฏิรูปหลักสูตรการศึกษาแห่ง {cityName} กับ {teacherName}',
    world: 'common',
    category: 'faction',
    npcRole: 'mentor',
    actorToken: '{teacherName}',
    minAgeYears: 18,
    desc: '{teacherName} เสนอแผนเปิดโอกาสให้เยาวชนใน {cityName} เข้าถึงการฝึกอบรมทักษะอาชีพและพลังพื้นฐานอย่างเท่าเทียม',
    c1Text: 'ร่วมเป็นวิทยากรพิเศษและมอบทุนสนับสนุนโครงการของ {teacherName}',
    c1Narrative: 'เยาวชนรุ่นใหม่ใน {cityName} ได้รับโอกาสทางการศึกษา ยกระดับองค์ความรู้ของเมืองอย่างยั่งยืน',
    c1MoneyDelta: -45,
    c1Stat: 'int',
    c2Text: 'ช่วย {teacherName} ร่างหลักสูตรภาคปฏิบัติที่สอดคล้องกับความต้องการของตลาด',
    c2Narrative: 'หลักสูตรใหม่ได้รับการอนุมัติและสร้างบุคลากรคุณภาพเข้าสู่วงการของ {cityName}',
    c2MoneyDelta: 35,
    worldDelta: { economy: 2, stability: 2 },
    flag: 'p86_world_education_reform'
  },
  {
    id: 'p86_world_react_05',
    title: 'คลื่นมอนสเตอร์อพยพประชิดปราการ {cityName} กับ {leaderName}',
    world: 'isekai',
    category: 'world_crisis',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 16,
    desc: 'ฝูงสัตว์อสูรเคลื่อนตัวออกจากป่าลึกเข้าใกล้เขตเกษตรกรรมของ {cityName} {leaderName} จึงระดมนักผจญภัยและอัศวินเข้าสกัดกั้น',
    c1Text: 'ออกนำทัพหน้าเข้าสกัดกั้นฝูงอสูรเคียงข้าง {leaderName}',
    c1Narrative: 'คุณและ {leaderName} บดขยี้แนวหน้าของฝูงอสูรจนแตกพ่าย ปกป้องไร่นาของชาวเมือง {cityName} ไว้ได้',
    c1MoneyDelta: 95,
    c1Stat: 'str',
    c2Text: 'กางม่านพลังเวทและจัดแนวอพยพชาวบ้านร่วมกับทีมของ {leaderName}',
    c2Narrative: 'ไม่มีชาวบ้านได้รับอันตรายแม้แต่คนเดียว และคุณได้รับบำเหน็จความชอบจากสภาเมือง {cityName}',
    c2MoneyDelta: 65,
    worldDelta: { threatLevel: -4, stability: 3 },
    flag: 'p86_world_isk_monster_stampede'
  },
  {
    id: 'p86_world_react_06',
    title: 'เทศกาลเฉลิมฉลองฤดูเก็บเกี่ยวแห่ง {kingdomName} กับ {friendName}',
    world: 'isekai',
    category: 'random_life',
    npcRole: 'friend',
    actorToken: '{friendName}',
    minAgeYears: 14,
    desc: 'เมือง {cityName} จัดงานเทศกาลขอบคุณเทพธิดาและฉลองฤดูเก็บเกี่ยว {friendName} ชวนคุณออกร้านและร่วมขบวนเกียรติยศ',
    c1Text: 'ร่วมขบวนเกียรติยศและบริจาคทานสร้างขวัญกำลังใจให้ชาวเมืองกับ {friendName}',
    c1Narrative: 'บรรยากาศใน {cityName} เปี่ยมด้วยรอยยิ้ม ชื่อเสียงของคุณและ {friendName} โด่งดังไปทั่วแคว้น',
    c1MoneyDelta: -30,
    c1Stat: 'fame',
    c2Text: 'เปิดซุ้มการค้าพิเศษในงานเทศกาลร่วมกับ {friendName}',
    c2Narrative: 'สินค้าของคุณและ {friendName} ขายดีเป็นเทน้ำเทท่าและกระตุ้นเศรษฐกิจใน {cityName}',
    c2MoneyDelta: 80,
    worldDelta: { economy: 3, stability: 2 },
    flag: 'p86_world_isk_harvest_jubilee'
  },
  {
    id: 'p86_world_react_07',
    title: 'ความตึงเครียดทางการทูตที่ชายแดน {kingdomName} กับ {leaderName}',
    world: 'isekai',
    category: 'world_crisis',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 18,
    desc: 'เกิดข้อพิพาทเรื่องพรมแดนแร่มานาใกล้ {cityName} {leaderName} จึงขอให้คุณร่วมคณะผู้แทนไปเจรจาแสดงแสนยานุภาพ',
    c1Text: 'ใช้สติปัญญาและเหตุผลเจรจาข้อตกลงแบ่งปันทรัพยากรร่วมกับ {leaderName}',
    c1Narrative: 'การเจรจาบรรลุข้อตกลงสันติภาพ ลดความตึงเครียดของสงครามและเปิดตลาดการค้าชายแดน',
    c1MoneyDelta: 75,
    c1Stat: 'int',
    c2Text: 'แสดงพลังยุทธ์อันน่าเกรงขามเพื่อป้องปรามฝ่ายตรงข้ามเคียงข้าง {leaderName}',
    c2Narrative: 'บารมีและพลังของคุณทำให้ฝ่ายตรงข้ามไม่กล้ารุกล้ำอธิปไตยของ {cityName}',
    c2MoneyDelta: 60,
    worldDelta: { warTension: -5, stability: 3 },
    flag: 'p86_world_isk_border_diplomacy'
  },
  {
    id: 'p86_world_react_08',
    title: 'สัญญาณเตือนเกตปะทุฉุกเฉินในเขต {cityName} กับ {leaderName}',
    world: 'hunter',
    category: 'world_crisis',
    npcRole: 'mentor',
    actorToken: '{leaderName}',
    minAgeYears: 16,
    desc: 'ไซเรนเตือนภัยคลื่นมานาดังกึกก้องใน {cityName} {leaderName} สั่งระดมทีมฮันเตอร์และหน่วยสนับสนุนเข้าควบคุมพื้นที่ทันที',
    c1Text: 'บุกเข้าตรึงแนวหน้าและสกัดกั้นรอยแยกเกตร่วมกับหน่วยของ {leaderName}',
    c1Narrative: 'คุณและทีมของ {leaderName} ปิดผนึกรอยแยกได้ก่อนที่จะเกิดเกตเบรก ปกป้อง {cityName} ไว้ได้อย่างงดงาม',
    c1MoneyDelta: 115,
    c1Stat: 'str',
    c2Text: 'บัญชาการอพยพพลเรือนและตั้งแนวป้องกันรอบนอกร่วมกับ {leaderName}',
    c2Narrative: 'การอพยพเป็นไปอย่างมีระเบียบไร้ผู้บาดเจ็บ และสมาคมมอบเงินรางวัลพิเศษให้คุณ',
    c2MoneyDelta: 75,
    worldDelta: { threatLevel: -4, stability: 3 },
    flag: 'p86_world_hnt_gate_surge_alert'
  },
  {
    id: 'p86_world_react_09',
    title: 'การประชุมสุดยอดอุตสาหกรรมฮันเตอร์แห่ง {cityName} กับ {employerName}',
    world: 'hunter',
    category: 'faction',
    npcRole: 'mentor',
    actorToken: '{employerName}',
    minAgeYears: 18,
    desc: 'กลุ่มบริษัทและกิลด์ชั้นนำจัดการประชุมใหญ่ที่ {cityName} โดยมี {employerName} เชิญคุณเข้าร่วมกำหนดมาตรฐานส่วนแบ่งแกนเวทใหม่',
    c1Text: 'ผลักดันข้อตกลงที่เป็นธรรมต่อผู้ปฏิบัติงานภาคสนามร่วมกับ {employerName}',
    c1Narrative: 'ข้อตกลงใหม่ช่วยยกระดับรายได้และความมั่นคงให้บุคลากรทั่ว {cityName}',
    c1MoneyDelta: 85,
    c1Stat: 'fame',
    c2Text: 'ลงนามความร่วมมือด้านเทคโนโลยีและทุนวิจัยกับกลุ่มของ {employerName}',
    c2Narrative: 'เม็ดเงินลงทุนหลั่งไหลเข้าสู่ {cityName} พร้อมผลตอบแทนก้อนงามสำหรับคุณ',
    c2MoneyDelta: 120,
    worldDelta: { economy: 4, stability: 2 },
    flag: 'p86_world_hnt_industry_summit'
  },
  {
    id: 'p86_world_react_10',
    title: 'โครงการฟื้นฟูเขตเมืองเก่า {cityName} กับ {colleagueName}',
    world: 'hunter',
    category: 'world_crisis',
    npcRole: 'guildmate',
    actorToken: '{colleagueName}',
    minAgeYears: 16,
    desc: 'พื้นที่ที่เคยได้รับผลกระทบจากเกตในอดีตของ {cityName} กำลังถูกพัฒนาใหม่ {colleagueName} ชวนคุณเข้าร่วมโครงการฟื้นฟูชุมชน',
    c1Text: 'ร่วมลงแรงเคลียร์พื้นที่ตกค้างและวางระบบความปลอดภัยกับ {colleagueName}',
    c1Narrative: 'เขตเมืองเก่ากลับมาปลอดภัยและน่าอยู่อาศัยอีกครั้ง ชาวเมืองต่างซาบซึ้งในผลงานของคุณกับ {colleagueName}',
    c1MoneyDelta: 70,
    c1Stat: 'vit',
    c2Text: 'ร่วมลงทุนพัฒนาอสังหาริมทรัพย์และศูนย์การค้าชุมชนกับ {colleagueName}',
    c2Narrative: 'ย่านชุมชนใหม่เติบโตอย่างรวดเร็วและสร้างผลตอบแทนระยะยาวให้คุณและ {colleagueName}',
    c2MoneyDelta: 95,
    worldDelta: { economy: 3, stability: 3, threatLevel: -2 },
    flag: 'p86_world_hnt_district_reclaim'
  }
];

function buildPhase86StandaloneEvents(): GameEventDefinition[] {
  return STANDALONE_SEEDS.map((s) => ({
    id: s.id,
    title: s.title,
    world: s.world,
    category: s.category,
    intensityLevel: s.category === 'world_crisis' ? 4 : 2,
    descriptionTemplate: s.desc,
    requirements: {
      minAgeYears: s.minAgeYears,
      ...(s.npcRole ? { requiresAliveNpcRole: s.npcRole } : {})
    },
    weight: 12,
    cooldownMonths: 36,
    choices: [
      {
        id: `${s.id}_c1`,
        text: s.c1Text,
        difficulty: 20,
        relevantStats: [s.c1Stat, 'int'],
        shortTermPreview: `ดำเนินการเชิงรุกร่วมกับ ${s.actorToken}`,
        longTermPreview: `สร้างผลลัพธ์ระยะยาวต่อความสัมพันธ์และบันทึกความทรงจำของ ${s.actorToken}`,
        successOutcome: {
          statChanges: {
            [s.c1Stat]: 3,
            ...(s.c1MoneyDelta !== 0 ? { money: s.c1MoneyDelta } : {}),
            mood: 3
          },
          setFlags: [s.flag, `${s.flag}_a`],
          ...(s.npcRole
            ? {
                npcEffects: {
                  role: s.npcRole,
                  affectionDelta: 10,
                  trustDelta: 12,
                  addMemoryText: s.c1Narrative,
                  addMemoryTag: 'helped'
                }
              }
            : {}),
          ...(s.worldDelta ? { worldChanges: s.worldDelta } : {}),
          narrativeText: s.c1Narrative
        }
      },
      {
        id: `${s.id}_c2`,
        text: s.c2Text,
        difficulty: 10,
        relevantStats: ['sense', 'int'],
        shortTermPreview: `เลือกแนวทางสมดุลและรอบคอบกับ ${s.actorToken}`,
        longTermPreview: `รักษาสมดุลทรัพยากรและสายสัมพันธ์ใน {cityName}`,
        successOutcome: {
          statChanges: {
            int: 2,
            sense: 1,
            ...(s.c2MoneyDelta !== 0 ? { money: s.c2MoneyDelta } : {})
          },
          setFlags: [s.flag, `${s.flag}_b`],
          ...(s.npcRole
            ? {
                npcEffects: {
                  role: s.npcRole,
                  affectionDelta: 6,
                  trustDelta: 8,
                  addMemoryText: s.c2Narrative,
                  addMemoryTag: 'trusted'
                }
              }
            : {}),
          ...(s.worldDelta ? { worldChanges: s.worldDelta } : {}),
          narrativeText: s.c2Narrative
        }
      }
    ]
  }));
}

export const PHASE86_CHAIN_EVENTS: GameEventDefinition[] = buildPhase86Chains();
export const PHASE86_STANDALONE_EVENTS: GameEventDefinition[] = buildPhase86StandaloneEvents();
export const PHASE86_ALL_EVENTS: GameEventDefinition[] = [
  ...PHASE86_CHAIN_EVENTS,
  ...PHASE86_STANDALONE_EVENTS
];

export const PHASE86_COMMON_EVENTS: GameEventDefinition[] = PHASE86_ALL_EVENTS.filter(
  (e) => e.world === 'common'
);
export const PHASE86_ISEKAI_EVENTS: GameEventDefinition[] = PHASE86_ALL_EVENTS.filter(
  (e) => e.world === 'isekai'
);
export const PHASE86_HUNTER_EVENTS: GameEventDefinition[] = PHASE86_ALL_EVENTS.filter(
  (e) => e.world === 'hunter'
);

export const PHASE86_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'phase86_world_genesis_chains_pack',
    version: '8.6.0',
    world: 'common',
    events: PHASE86_CHAIN_EVENTS
  },
  {
    packId: 'phase86_living_npc_and_consequences_pack',
    version: '8.6.0',
    world: 'common',
    events: PHASE86_STANDALONE_EVENTS
  }
];
