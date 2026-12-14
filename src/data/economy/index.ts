import { CommodityDefinition, IndustryDefinition, ProductionRecipe, WorldType } from '../../types/game';
import { COMMON_COMMODITIES } from './commoditiesCommon';
import { ISEKAI_COMMODITIES } from './commoditiesIsekai';
import { HUNTER_COMMODITIES } from './commoditiesHunter';
import {
  ECONOMIC_RESEARCH_PROJECTS,
  INDUSTRY_DEFINITIONS,
  PRODUCTION_RECIPES,
  buildInitialResourceSources,
  buildInitialTradeRoutes
} from './industriesAndRecipes';

// Normalize any minor sourceType alias cleanly
const NORMALIZED_HUNTER_COMMODITIES: CommodityDefinition[] = HUNTER_COMMODITIES.map((c) => ({
  ...c,
  sourceType: (c.sourceType as string) === 'TECH_INDUSTRIAL' ? 'CRAFT_MANUFACTURING' : c.sourceType
}));

export const ALL_150_COMMODITIES: CommodityDefinition[] = [
  ...COMMON_COMMODITIES,
  ...ISEKAI_COMMODITIES,
  ...NORMALIZED_HUNTER_COMMODITIES
];

export const COMMODITY_BY_ID: Record<string, CommodityDefinition> = Object.fromEntries(
  ALL_150_COMMODITIES.map((c) => [c.id, c])
);

export const INDUSTRY_BY_ID: Record<string, IndustryDefinition> = Object.fromEntries(
  INDUSTRY_DEFINITIONS.map((ind) => [ind.id, ind])
);

export const RECIPE_BY_ID: Record<string, ProductionRecipe> = Object.fromEntries(
  PRODUCTION_RECIPES.map((r) => [r.id, r])
);

export function getAccessibleCommodities(
  world: WorldType,
  firstGateOpened: boolean
): CommodityDefinition[] {
  return ALL_150_COMMODITIES.filter((c) => {
    if (c.world !== 'common' && c.world !== world) return false;
    if (world === 'hunter' && c.requiresPostFirstGate && !firstGateOpened) return false;
    return true;
  });
}

export function getAccessibleIndustries(
  world: WorldType,
  firstGateOpened: boolean
): IndustryDefinition[] {
  return INDUSTRY_DEFINITIONS.filter((ind) => {
    if (ind.world !== world) return false;
    if (world === 'hunter' && ind.requiresPostFirstGate && !firstGateOpened) return false;
    return true;
  });
}

export function getAccessibleRecipes(
  world: WorldType,
  firstGateOpened: boolean
): ProductionRecipe[] {
  return PRODUCTION_RECIPES.filter((r) => {
    if (r.world !== 'common' && r.world !== world) return false;
    if (world === 'hunter' && r.requiresPostFirstGate && !firstGateOpened) return false;
    return true;
  });
}

export function getAccessibleResearchProjects(
  world: WorldType,
  firstGateOpened: boolean
) {
  return ECONOMIC_RESEARCH_PROJECTS.filter((p) => {
    if (p.world !== 'common' && p.world !== world) return false;
    if (world === 'hunter' && p.requiresPostFirstGate && !firstGateOpened) return false;
    return true;
  });
}

export {
  COMMON_COMMODITIES,
  ISEKAI_COMMODITIES,
  NORMALIZED_HUNTER_COMMODITIES as HUNTER_COMMODITIES,
  INDUSTRY_DEFINITIONS,
  PRODUCTION_RECIPES,
  ECONOMIC_RESEARCH_PROJECTS,
  buildInitialResourceSources,
  buildInitialTradeRoutes
};
