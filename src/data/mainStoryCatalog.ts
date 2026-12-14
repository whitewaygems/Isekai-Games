import {
  MainStoryEndingDefinition,
  SideStoryArcRuntimeState,
  StoryNodeDefinition,
  StoryRoleType,
  WorldType
} from '../types/game';
import {
  ISEKAI_ACT_TITLES,
  ISEKAI_MAIN_STORY_ENDINGS,
  ISEKAI_MAIN_STORY_NODES,
  ISEKAI_SIDE_STORY_NODES
} from './mainStoryIsekaiCatalog';
import {
  HUNTER_ACT_TITLES,
  HUNTER_MAIN_STORY_ENDINGS,
  HUNTER_MAIN_STORY_NODES,
  HUNTER_SIDE_STORY_NODES
} from './mainStoryHunterCatalog';

export {
  ISEKAI_ACT_TITLES,
  ISEKAI_MAIN_STORY_ENDINGS,
  ISEKAI_MAIN_STORY_NODES,
  ISEKAI_SIDE_STORY_NODES,
  HUNTER_ACT_TITLES,
  HUNTER_MAIN_STORY_ENDINGS,
  HUNTER_MAIN_STORY_NODES,
  HUNTER_SIDE_STORY_NODES
};

export const STORY_ROLE_LABELS: Record<StoryRoleType, string> = {
  HERO_CANDIDATE: 'ตัวแทนผู้กล้า / ฮันเตอร์แนวหน้า',
  GUILD_LEADER: 'ผู้นำกิลด์หลัก',
  KINGDOM_RULER: 'ผู้ปกครองอาณาจักร / ผู้นำสภาความมั่นคง',
  MILITARY_COMMANDER: 'ผู้บัญชาการกองทัพ / หน่วยรบพิเศษ',
  RESEARCH_LEADER: 'หัวหน้านักวิจัยเวทมนตร์ / อีเธอร์',
  CRISIS_RESPONDER: 'ผู้บัญชาการรับมือวิกฤตแนวหน้า',
  ANTAGONIST: 'ผู้นำฝ่ายปฏิปักษ์ / เงามืด',
  POLITICAL_MEDIATOR: 'ผู้ไกล่เกลี่ยทางการเมือง / ผู้แทนสมาคม'
};

export const ALL_STORY_ROLES: StoryRoleType[] = [
  'HERO_CANDIDATE',
  'GUILD_LEADER',
  'KINGDOM_RULER',
  'MILITARY_COMMANDER',
  'RESEARCH_LEADER',
  'CRISIS_RESPONDER',
  'ANTAGONIST',
  'POLITICAL_MEDIATOR'
];

export const ALL_STORY_NODES: StoryNodeDefinition[] = [
  ...ISEKAI_MAIN_STORY_NODES,
  ...ISEKAI_SIDE_STORY_NODES,
  ...HUNTER_MAIN_STORY_NODES,
  ...HUNTER_SIDE_STORY_NODES
];

export const ALL_MAIN_STORY_ENDINGS: MainStoryEndingDefinition[] = [
  ...ISEKAI_MAIN_STORY_ENDINGS,
  ...HUNTER_MAIN_STORY_ENDINGS
];

const STORY_NODE_MAP = new Map<string, StoryNodeDefinition>(
  ALL_STORY_NODES.map((n) => [n.id, n])
);

const ENDING_MAP = new Map<string, MainStoryEndingDefinition>(
  ALL_MAIN_STORY_ENDINGS.map((e) => [e.id, e])
);

export function getStoryNodeById(nodeId: string): StoryNodeDefinition | undefined {
  return STORY_NODE_MAP.get(nodeId);
}

export function getMainStoryNodesForWorld(world: WorldType): StoryNodeDefinition[] {
  return world === 'isekai' ? ISEKAI_MAIN_STORY_NODES : HUNTER_MAIN_STORY_NODES;
}

export function getSideStoryNodesForWorld(world: WorldType): StoryNodeDefinition[] {
  return world === 'isekai' ? ISEKAI_SIDE_STORY_NODES : HUNTER_SIDE_STORY_NODES;
}

export function getAllStoryNodesForWorld(world: WorldType): StoryNodeDefinition[] {
  return world === 'isekai'
    ? [...ISEKAI_MAIN_STORY_NODES, ...ISEKAI_SIDE_STORY_NODES]
    : [...HUNTER_MAIN_STORY_NODES, ...HUNTER_SIDE_STORY_NODES];
}

export function getEndingsForWorld(world: WorldType): MainStoryEndingDefinition[] {
  return world === 'isekai' ? ISEKAI_MAIN_STORY_ENDINGS : HUNTER_MAIN_STORY_ENDINGS;
}

export function getEndingById(endingId: string): MainStoryEndingDefinition | undefined {
  return ENDING_MAP.get(endingId);
}

export function getActTitleForWorld(world: WorldType, act: 1 | 2 | 3 | 4 | 5): string {
  return world === 'isekai' ? ISEKAI_ACT_TITLES[act] : HUNTER_ACT_TITLES[act];
}

export function createInitialSideStoryArcs(world: WorldType): SideStoryArcRuntimeState[] {
  if (world === 'isekai') {
    return [
      {
        arcId: 'side_arc_isekai_grimoire',
        title: 'คัมภีร์ต้องห้ามแห่งหอคอยดารา',
        world: 'isekai',
        description: 'การค้นพบห้องนิรภัยลับใต้หอคอยอาร์เคนและการแย่งชิงคัมภีร์เวทดาราโบราณ',
        status: 'ACTIVE',
        currentNodeId: 'side_isekai_grimoire_1',
        resolvedNodeIds: []
      },
      {
        arcId: 'side_arc_isekai_caravan',
        title: 'เส้นทางสายไหมทะเลทรายสีเงิน',
        world: 'isekai',
        description: 'การบุกเบิกเส้นทางคาราวานการค้าใหม่ของเมืองท่าเซฟีเรียท่ามกลางภัยกองโจร',
        status: 'ACTIVE',
        currentNodeId: 'side_isekai_caravan_1',
        resolvedNodeIds: []
      },
      {
        arcId: 'side_arc_isekai_sylvania',
        title: 'พันธสัญญาวิญญาณพงไพรซิลวาเนีย',
        world: 'isekai',
        description: 'วิกฤตการปนเปื้อนของรากมหาพฤกษาและการฟื้นฟูพันธสัญญาแห่งพงไพร',
        status: 'ACTIVE',
        currentNodeId: 'side_isekai_sylvania_1',
        resolvedNodeIds: []
      }
    ];
  }

  return [
    {
      arcId: 'side_arc_hunter_oracle',
      title: 'โครงการเอไอพยากรณ์รอยแยก "ออราเคิล"',
      world: 'hunter',
      description: 'การพัฒนาเรดาร์คำนวณพิกัดเกตล่วงหน้าและศึกชิงอัลกอริทึมความมั่นคง',
      status: 'ACTIVE',
      currentNodeId: 'side_hunter_oracle_1',
      resolvedNodeIds: []
    },
    {
      arcId: 'side_arc_hunter_union',
      title: 'สหภาพลูกหาบและผู้สนับสนุนแนวหลัง',
      world: 'hunter',
      description: 'การต่อสู้เพื่อสิทธิ ความปลอดภัย และศักดิ์ศรีของบุคลากรสายสนับสนุนเกต',
      status: 'ACTIVE',
      currentNodeId: 'side_hunter_union_1',
      resolvedNodeIds: []
    },
    {
      arcId: 'side_arc_hunter_blackmarket',
      title: 'ความลับของตลาดมืดแกนเวทสีดำ',
      world: 'hunter',
      description: 'ปฏิบัติการสืบสวนและกวาดล้างโรงหลอมแกนเวทปนเปื้อนในเขตตลาดมืดรอยแยก',
      status: 'ACTIVE',
      currentNodeId: 'side_hunter_blackmarket_1',
      resolvedNodeIds: []
    }
  ];
}
