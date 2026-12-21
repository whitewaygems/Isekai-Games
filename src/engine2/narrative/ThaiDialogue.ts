import type { NPCEntity, GameState } from '../../types/game';
import type { NpcCommunicationStyle3 } from '../types';

export interface DialogueContext {
  situationTag?: string;
  scenarioIntent?: string;
  sceneText?: string;
  includeFollowUp?: boolean;
}

export interface SpokenLine {
  lineTh: string;
  opening?: string;
  familyId: string;
  style: NpcCommunicationStyle3;
}

// One pass so a user's name containing "$&" or another token isn't interpreted.
export function fillStoryNames(template: string, actor: string, player: string, city: string): string {
  const names: Record<string, string> = {
    npc: actor, actor, player, character: player, city, settlement: city, location: city
  };
  return template.replace(
    /\{\{(actor|npc|player|character|city|settlement|location)Name\}\}|\{(actor|npc|player|character|city|settlement|location)Name\}|<(npc|actor|player|character|city|settlement|location)(?:\s+name)?>/gi,
    (_, modern, legacy, angle) => names[(modern || legacy || angle).toLowerCase()]
  );
}

// Literal evidence for dialogue which would otherwise imply an unrelated event.
// "guild", "family" and "world" alone are not evidence of a contract or a crisis.
const cues: Record<string, RegExp> = {
  hnt_post_first_shock: /เกตแรก|เกตแห่งแรก|SHOCK_OF_CHANGE/i,
  hnt_post_evacuation_calm: /อพยพ|EVACUATION/i,
  hnt_post_shelter_drill: /ซ้อม.*(?:ภัย|อพยพ)/,
  hnt_post_guild_contract: /สัญญา.*กิลด์|กิลด์.*สัญญา/,
  hnt_post_media_factcheck: /ข่าวลือ|ข่าวปลอม|ตรวจสอบข่าว/,
  hnt_post_equipment_artisan: /ซ่อม.*อุปกรณ์|อุปกรณ์.*ชำรุด/,
  isk_post_blessing_reflect: /หลัง.*รับพร|POST_BLESSING_PATH/i,
  isk_blacksmith_forge: /ตีเหล็ก|เตาหลอม|ตีดาบ/,
  isk_academy_scholar: /สถาบันเวท|วิทยาลัยเวท/,
  isk_guild_reception: /สมัคร.*กิลด์|ลงทะเบียน.*กิลด์/,
  isk_caravan_merchant: /คาราวาน/,
  isk_mana_anomaly: /มานา.*ผิดปกติ|ผันผวน.*มานา/,
  isk_festival_prep: /เตรียม.*เทศกาล/,
  friend_reunion: /พบกันอีกครั้ง|กลับมาพบ|REUNION/i,
  mentor_challenge: /แบบฝึก|ทดสอบฝีมือ|PRACTICAL_DRILL/i,
  teacher_lesson: /การบ้าน|โจทย์|ตรวจงาน/,
  merchant_negotiation: /ต่อรองราคา|เจรจา.*ราคา/,
  financial_caution: /ลงทุน|ผลตอบแทน/,
  reputation_rumor: /ข่าวลือ|คำครหา/,
  artisan_craft_talk: /งานฝีมือ|งานช่าง|งานหัตถกรรม/,
  hobby_club: /ชมรม|งานอดิเรก/,
  family_elder_care: /ดูแล.*(?:ผู้สูงอายุ|พ่อแม่|ผู้ใหญ่ในบ้าน)/,
  community_meeting: /ประชุม.*ชุมชน|สภาชุมชน/,
  moving_farewell: /อำลา|ย้ายเมือง|ย้ายบ้าน/,
  grief_comfort: /สูญเสียคน|งานศพ/,
  apology_reconcile: /ขอโทษ|ปรับความเข้าใจ/,
};

export function fitsScene(tag: string, context: DialogueContext): boolean {
  if (context.situationTag === tag) return true;
  return cues[tag]?.test([context.scenarioIntent, context.sceneText].join(' ')) ?? false;
}

type Topic = {
  id: string;
  matches: RegExp;
  lines: [string, string, string];
};

// Short exchanges for scenes with no matching long-form dialogue. No invented
// history, rewards or commitments. The player still chooses how to respond.
const topics: Topic[] = [
  { id: 'rent', matches: /ค่าเช่า|ค่าครองชีพ/, lines: [
    'ถ้าขยับออกไปไกลอีกหน่อย ค่าเดินทางจะกินส่วนที่ประหยัดได้ไปเท่าไรนะ',
    'ลองรวมค่าเช่ากับค่าเดินทางทั้งเดือนดูสิ ตัวเลขอาจใกล้กันกว่าที่คิด',
    'เวลาเดินทางตอนเช้าก็สำคัญนะ ลองนับดูว่าแต่ละวันจะเหลือเวลาพักแค่ไหน'
  ] },
  { id: 'bills', matches: /รายจ่าย|ค่าใช้จ่าย|เงินสำรอง|ค่าซ่อม|TIGHT_BUDGET/i, lines: [
    'ลองแยกดูก่อนไหมว่าอะไรต้องจ่ายวันนี้ อะไรยังรอได้',
    'ถ้าจ่ายหมดทีเดียว จะเหลือพอใช้ถึงสิ้นเดือนไหม',
    'เริ่มจากรายการที่เลื่อนไม่ได้ก่อน ที่เหลือค่อยมาดูกันอีกที'
  ] },
  { id: 'scholarship', matches: /ทุนการศึกษา|ชิงทุน|สมัครทุน/, lines: [
    'ดูวันปิดรับสมัครหรือยัง เผื่อต้องขอเอกสารเพิ่ม',
    'ในใบสมัครมีข้อไหนที่ยังไม่แน่ใจบ้าง ลองอ่านด้วยกันไหม',
    'ถ้าต้องเล่าว่าทำไมถึงอยากได้ทุนนี้ อยากเริ่มเล่าจากตรงไหน'
  ] },
  { id: 'exam', matches: /ข้อสอบ|การสอบ|เตรียมสอบ|สอบเข้า|การบ้าน|บทเรียน|ตำรา|ติว|จดบันทึกในห้อง/, lines: [
    'ลองเล่าให้ฟังหน่อยสิว่าติดตรงไหน',
    'เริ่มจากข้อที่มั่นใจก่อนดีไหม แล้วค่อยย้อนมาดูข้อยาก',
    'ถ้าปิดหนังสือตอนนี้ ยังมีตรงไหนที่นึกไม่ออกบ้าง'
  ] },
  { id: 'rumour', matches: /คำเล่าลือ|ข่าวลือ|ข่าวปลอม|RUMOR/i, lines: [
    'เรื่องนี้ใครเป็นคนเล่าคนแรกนะ',
    'ขอฟังจากคนที่อยู่ตรงนั้นก่อนดีกว่า',
    'มีใครเห็นเองบ้าง หรือได้ยินต่อกันมาทั้งหมด'
  ] },
  { id: 'shift', matches: /ตารางงาน|นัด.*ชนกัน|เวรงาน|ทำงานล่วงเวลา|SCHEDULE_CLASH/i, lines: [
    'เวลาไหนขยับได้บ้าง จะได้รีบบอกคนที่กำลังรอ',
    'ถ้าต้องเลือกจริง ๆ งานไหนให้คนอื่นรับช่วงได้บ้าง',
    'เช็กเวลาอีกทีเถอะ จะได้ไม่เผลอรับปากเกินกำลัง'
  ] },
  { id: 'promise', matches: /รับปาก|สัญญาใจ|คำสัญญา|FAMILY_PROMISE/i, lines: [
    'ยังพอทำตามที่คุยกันไว้ได้ไหม',
    'ถ้าแผนเปลี่ยน บอกกันแต่เนิ่น ๆ ก็ยังดีนะ',
    'เรื่องที่รับปากไว้ อยากให้ช่วยตรงไหนบ้าง'
  ] },
  { id: 'workshop', matches: /ต้นแบบ|ทดสอบ|ทดลอง|ฝึกฝน|ฝึกซ้อม|งานฝีมือ|ฝึกภาคปฏิบัติ/, lines: [
    'ถ้าลองอีกครั้ง อยากเปลี่ยนตรงไหนก่อน',
    'ลองเปลี่ยนทีละอย่างดีไหม จะได้รู้ว่าอะไรทำให้ผลต่างไป',
    'พักสักนิดแล้วค่อยลองใหม่ บางทีอาจเห็นสิ่งที่มองข้ามไป'
  ] },
  { id: 'care', matches: /เจ็บป่วย|พักฟื้น|อ่อนล้า|ดูแล.*สุขภาพ|หมดแรง/, lines: [
    'วันนี้ไหวแค่ไหนก็บอกกันได้นะ',
    'มีอะไรที่พอจะแบ่งเบาได้บ้างไหม',
    'เรื่องไหนรอได้ ค่อยกลับมาทำตอนพร้อมก็ได้'
  ] },
  { id: 'move', matches: /ย้ายบ้าน|ย้ายเมือง|ย้ายที่ทำงาน|ออกเดินทาง/, lines: [
    'ถ้าไปจริง ๆ สิ่งแรกที่ต้องจัดการคืออะไร',
    'ยังมีเรื่องอะไรที่นี่ที่อยากทำให้เสร็จก่อนไปไหม',
    'ลองดูทั้งเรื่องที่พักกับการเดินทางก่อนค่อยตัดสินใจก็ได้'
  ] },
  { id: 'team', matches: /ตั้งทีม|แบ่งหน้าที่|ทำงานเป็นทีม|ร่วมมือ|อาสาสมัคร/, lines: [
    'เริ่มจากตกลงกันก่อนดีไหมว่าใครจะรับส่วนไหน',
    'มีงานส่วนไหนที่ยังขาดคนอยู่บ้าง',
    'ลองถามคนที่ต้องลงมือด้วยกันก่อนเถอะ'
  ] },
  { id: 'contract', matches: /เงื่อนไข|ว่าจ้าง|ข้อตกลง|ข้อเสนอ|เซ็นสัญญา/, lines: [
    'ถ้าตกลงไปแล้ว มีข้อไหนที่เปลี่ยนทีหลังไม่ได้บ้าง',
    'ยังมีรายละเอียดตรงไหนที่อยากถามให้ชัดก่อนตอบไหม',
    'ลองดูด้วยว่าแต่ละฝ่ายต้องรับผิดชอบอะไรบ้าง'
  ] },
  { id: 'decision', matches: /ตัดสินใจ|ทางเลือก|ต้องเลือก|ลังเล|อนาคต|ความฝัน/, lines: [
    'ถ้าตัดเรื่องที่คนอื่นคาดหวังออกไป อยากเลือกทางไหน',
    'เรื่องไหนที่ยังทำให้ลังเลอยู่',
    'ลองนึกถึงวันพรุ่งนี้ดูสิ อยากให้มันเป็นแบบไหน'
  ] },
];

export function groundedLines(
  state: GameState, npc: NPCEntity, context: DialogueContext, style: NpcCommunicationStyle3
): { id: string; lines: string[] } | undefined {
  const scene = [context.scenarioIntent, context.sceneText].join(' ');
  const close = npc.affection >= 55 && npc.trust >= 40;
  const child = state.character.ageMonths < 144;
  if (child) {
    const intent = context.scenarioIntent;
    if (npc.role === 'parent' && intent === 'EXPLORE_CURIOSITY' && scene.includes('ลิ้นชัก')) return {
      id: 'drawer', lines: ['อยากรู้ว่าชิ้นไหนใช้ทำอะไร ลองชี้ให้ดูสิลูก', 'ลูกว่าในกล่องนี้มีอะไรเก่าที่สุด', 'เห็นอะไรน่าสนใจในลิ้นชักบ้างไหมลูก']
    };
    if (npc.role === 'parent' && intent === 'CURIOSITY_READING' && scene.includes('หน้าสุดท้าย')) return {
      id: 'lost_page', lines: ['ถ้าลูกเป็นคนเขียน หน้าสุดท้ายจะจบยังไง', 'ลองพลิกกลับไปดูหน้าแรกไหม เผื่อมีคำใบ้', 'ถ้าเล่มนี้มีอีกเล่ม ลูกอยากลองหาดูไหม']
    };
    if (npc.role === 'parent' && intent === 'URBAN_CHILDHOOD' && scene.includes('ฝน')) return {
      id: 'rain', lines: ['ขยับเข้ามาอีกนิดลูก เดี๋ยวไหล่เปียก', 'เอ้า มาหลบฝนตรงนี้ก่อนลูก', 'ลูกว่าเรารอฝนซาอีกหน่อยดีไหม']
    };
    if (npc.role === 'parent' && /ออมเงิน|เงินออม|เงินเก็บ|เก็บเงิน/.test(scene)) return {
      id: 'savings', lines: ['ลูกอยากเก็บเงินไว้ทำอะไรเหรอ', 'เริ่มเก็บทีละนิดก็ได้ลูก', 'ลองนับดูไหมลูกว่าเก็บได้เท่าไรแล้ว']
    };
    if (npc.role === 'friend' && /เล่น|แข่งขัน|กีฬา/.test(scene)) return {
      id: 'play', lines: ['เอาไงดี เราลองด้วยกันไหม', 'ใครจะเริ่มก่อนดี', 'อยากลองแบบไหน บอกเราได้นะ']
    };
    if (npc.role === 'parent' && /โรงเรียน|เรียน|การบ้าน/.test(scene)) return {
      id: 'homework', lines: ['วันนี้ที่โรงเรียนเป็นยังไงบ้างลูก', 'มีอะไรอยากเล่าให้ฟังไหมลูก', 'ค่อย ๆ เล่าก็ได้ ยังมีเวลาฟังอยู่']
    };
    return;
  }
  if (npc.role === 'parent' && /TIGHT_BUDGET|รายจ่ายฉุกเฉิน/i.test(scene)) return {
    id: 'family_budget', lines: ['เอารายการมาดูด้วยกันก่อนลูก อันไหนเร่งด่วนที่สุด', 'เดือนนี้เราค่อย ๆ จัดการทีละอย่างนะลูก', 'เหลือเงินไว้กินอยู่ก่อนนะลูก เรื่องอื่นค่อยว่ากัน']
  };
  if (state.character.world === 'isekai' && npc.role === 'parent' && /POST_BLESSING_PATH|หลัง.*พิธีรับพร/i.test(scene)) return {
    id: 'family_blessing', lines: ['พอคนอื่นเงียบลงแล้ว ลูกอยากเอาพรนี้ไปทำอะไร', 'ลูกรู้ไหม ก่อนถึงวันรับพรลูกก็มีความฝันของตัวเองอยู่แล้ว', 'ได้พรมาแล้วก็ยังเปลี่ยนใจได้นะลูก']
  };
  if (state.character.world === 'hunter' && state.world.firstGateOpened && npc.role === 'parent' &&
      /SHOCK_OF_CHANGE|เกตแห่งแรก/i.test(scene)) return {
    id: 'family_siren', lines: ['อยู่ใกล้ ๆ กันไว้ลูก ฟังประกาศให้จบก่อน', 'ลูกได้ยินเสียงเตือนเหมือนกันใช่ไหม มาทางนี้ก่อน', 'เดี๋ยวค่อยดูข่าวต่อ ตอนนี้ขอให้ลูกอยู่ในที่ปลอดภัยก่อนนะ']
  };
  const topic = topics.find(t => t.matches.test(scene));
  if (!topic) return;
  const lines: string[] = [...topic.lines];
  if (!close && (npc.trust < 25 || npc.affection < 15)) {
    lines.push('ขอฟังรายละเอียดอีกนิดก่อน ยังมีบางอย่างที่ไม่แน่ใจ');
  } else if (close && npc.role === 'friend') {
    lines.push('เอาอย่างนี้ เล่ามาก่อน เดี๋ยวช่วยคิดอีกแรง');
  } else if (style === 'SCHOLARLY' || npc.role === 'mentor') {
    lines.push('ลองอธิบายเหตุผลที่เลือกวิธีนี้ให้ฟังหน่อย');
  }
  return { id: topic.id, lines };
}
