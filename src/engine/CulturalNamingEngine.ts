import {
  CulturalNameOrderType,
  GameState,
  Gender,
  MarriageNamingRuleType,
  NPCEntity,
  NamingCultureId,
  NamingCultureProfile,
  PlayerCharacter,
  SurnameInheritanceRuleType,
  WorldType
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  HUNTER_NAMING_CULTURE_IDS,
  ISEKAI_NAMING_CULTURE_IDS,
  NAMING_CULTURE_PROFILES,
  getDefaultNamingCultureForWorld,
  getNamingCultureProfile
} from '../data/culturalNamingCatalog';

export interface GeneratedCulturalNameResult {
  givenName: string;
  familyName: string;
  displayName: string;
  namingCultureId: NamingCultureId;
  cultureId: string;
  nationalityId: string;
  birthRegionId: string;
  currentResidenceId: string;
  nameOrder: CulturalNameOrderType;
  surnameInheritanceRule: SurnameInheritanceRuleType;
  parentCultureIds: NamingCultureId[];
  namingOriginNote: string;
}

export interface CulturalNameValidationResult {
  valid: boolean;
  isMixedCulture: boolean;
  hasValidMixedProvenance: boolean;
  detectedGivenCultureIds: NamingCultureId[];
  detectedFamilyCultureIds: NamingCultureId[];
  reason?: string;
}

const CJK_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF\u3040-\u30FF\uAC00-\uD7AF]/;

export class CulturalNamingEngine {
  private static autoSequenceCounter = 0;

  public static containsCjkCharacters(text: string): boolean {
    return CJK_REGEX.test(text || '');
  }

  public static auditCatalogIntegrity(): {
    valid: boolean;
    totalProfiles: number;
    errors: string[];
  } {
    const errors: string[] = [];
    const profiles = Object.values(NAMING_CULTURE_PROFILES);
    for (const p of profiles) {
      if (p.masculineGivenNames.length < 100) {
        errors.push(`${p.id}: masculineGivenNames has ${p.masculineGivenNames.length} (<100)`);
      }
      if (p.feminineGivenNames.length < 100) {
        errors.push(`${p.id}: feminineGivenNames has ${p.feminineGivenNames.length} (<100)`);
      }
      if (p.familyNames.length < 100) {
        errors.push(`${p.id}: familyNames has ${p.familyNames.length} (<100)`);
      }
      for (const n of [...p.masculineGivenNames, ...p.feminineGivenNames, ...p.familyNames]) {
        if (CJK_REGEX.test(n)) {
          errors.push(`${p.id}: CJK character detected in "${n}"`);
        }
      }
    }
    return {
      valid: errors.length === 0,
      totalProfiles: profiles.length,
      errors
    };
  }

  public static generateCharacterName(params: {
    rng?: SeededRNG;
    worldType: WorldType;
    gender: Gender;
    worldSeed?: number;
    characterId?: string;
    sequenceIndex?: number;
    race?: string;
    birthRegionId?: string;
    currentResidenceId?: string;
    familyBackground?: string;
    namingCultureId?: NamingCultureId;
    inheritedFamilyName?: string;
    inheritedSurnameCultureId?: NamingCultureId;
    surnameInheritanceRule?: SurnameInheritanceRuleType;
    parentCultureIds?: NamingCultureId[];
    usedFullNames?: Set<string>;
    usedGivenNamesInScope?: Set<string>;
  }): GeneratedCulturalNameResult {
    CulturalNamingEngine.autoSequenceCounter += 1;
    const seq = params.sequenceIndex ?? CulturalNamingEngine.autoSequenceCounter;
    const seed = params.worldSeed ?? (params.rng ? params.rng.nextInt(1, 2147483640) : 101100 + seq);
    const charId = params.characterId || `char_gen_${seq}`;
    return this.generateCulturalName({
      ...params,
      worldSeed: seed,
      characterId: charId,
      sequenceIndex: seq
    });
  }

  /**
   * Formats full display name according to cultural nameOrder rules:
   * - FAMILY_NAME_FIRST (Korean, Chinese): "${familyName} ${givenName}" (e.g. "คิม มินจุน", "หลี่ เจ๋ออวี่")
   * - GIVEN_NAME_FIRST (Thai, Japanese, English, French, German, Russian, Spanish, Italian, Isekai): "${givenName} ${familyName}"
   * - SINGLE_NAME: "${givenName}"
   * - CLAN_BASED: "${givenName} ${familyName}"
   */
  public static formatDisplayName(
    givenName: string,
    familyName: string,
    nameOrderOrCulture: CulturalNameOrderType | NamingCultureId
  ): string {
    const g = (givenName || '').trim();
    const f = (familyName || '').trim();
    const nameOrder: CulturalNameOrderType =
      nameOrderOrCulture === 'GIVEN_NAME_FIRST' ||
      nameOrderOrCulture === 'FAMILY_NAME_FIRST' ||
      nameOrderOrCulture === 'SINGLE_NAME' ||
      nameOrderOrCulture === 'CLAN_BASED'
        ? nameOrderOrCulture
        : getNamingCultureProfile(nameOrderOrCulture as NamingCultureId).nameOrder;
    if (!f || nameOrder === 'SINGLE_NAME') {
      return g || f;
    }
    if (nameOrder === 'FAMILY_NAME_FIRST') {
      return `${f} ${g}`.trim();
    }
    return `${g} ${f}`.trim();
  }

  /**
   * Deterministically selects a NamingCultureId for a character/NPC or family based on
   * worldType, race, birthRegionId, or seed.
   */
  public static determineNamingCulture(params: {
    worldType: WorldType;
    race?: string;
    birthRegionId?: string;
    preferredCultureId?: NamingCultureId;
    worldSeed: number;
    entityKey: string;
  }): NamingCultureId {
    const { worldType, race, birthRegionId, preferredCultureId, worldSeed, entityKey } = params;

    if (preferredCultureId && preferredCultureId in NAMING_CULTURE_PROFILES) {
      const prof = NAMING_CULTURE_PROFILES[preferredCultureId];
      if (prof.worldTypes.includes(worldType)) {
        return preferredCultureId;
      }
    }

    if (worldType === 'isekai') {
      if (race) {
        const r = race.toLowerCase();
        if (r.includes('เอลฟ์') || r.includes('elf')) return 'ISEKAI_ELVEN';
        if (r.includes('คนแคระ') || r.includes('dwarf')) return 'ISEKAI_DWARVEN';
        if (r.includes('สมิง') || r.includes('สัตว์') || r.includes('beast')) return 'ISEKAI_BEASTKIN';
        if (r.includes('มาร') || r.includes('ปีศาจ') || r.includes('แวมไพร์') || r.includes('demon')) {
          return 'ISEKAI_DEMON_REALM';
        }
        if (r.includes('มังกร') || r.includes('dragon')) return 'ISEKAI_DRAGONKIN';
      }
      if (birthRegionId) {
        const reg = birthRegionId.toLowerCase();
        if (reg.includes('elf') || reg.includes('elven') || reg.includes('พงไพร') || reg.includes('ซิลวานัส')) {
          return 'ISEKAI_ELVEN';
        }
        if (reg.includes('dwarf') || reg.includes('dwarven') || reg.includes('คนแคระ') || reg.includes('ขุนเขาเหล็ก')) {
          return 'ISEKAI_DWARVEN';
        }
        if (reg.includes('beast') || reg.includes('สมิง')) return 'ISEKAI_BEASTKIN';
        if (reg.includes('demon') || reg.includes('มาร') || reg.includes('รัตติกาล')) return 'ISEKAI_DEMON_REALM';
        if (reg.includes('dragon') || reg.includes('มังกร')) return 'ISEKAI_DRAGONKIN';
      }
      return 'ISEKAI_HUMAN_KINGDOM';
    }

    // Hunter World: realistic distribution across modern nationalities
    // Weighted toward primary Lore regions while supporting all 10 nationalities
    const subseed = SeededRNG.hashString(`${worldSeed}::culture::${entityKey}`);
    const rng = new SeededRNG(subseed);
    const roll = rng.nextInt(1, 100);
    if (roll <= 32) return 'THAI';
    if (roll <= 48) return 'JAPANESE';
    if (roll <= 64) return 'KOREAN';
    if (roll <= 76) return 'CHINESE';
    if (roll <= 86) return 'ENGLISH';
    if (roll <= 90) return 'FRENCH';
    if (roll <= 93) return 'GERMAN';
    if (roll <= 96) return 'RUSSIAN';
    if (roll <= 98) return 'SPANISH';
    return 'ITALIAN';
  }

  /**
   * Infers which NamingCultureId(s) a givenName or familyName belongs to.
   */
  public static detectCultureIdsForToken(
    token: string,
    worldType: WorldType,
    kind: 'given' | 'family'
  ): NamingCultureId[] {
    const clean = (token || '').trim();
    if (!clean) return [];
    const poolIds: NamingCultureId[] =
      worldType === 'isekai' ? ISEKAI_NAMING_CULTURE_IDS : HUNTER_NAMING_CULTURE_IDS;
    const matches: NamingCultureId[] = [];

    for (const cid of poolIds) {
      const prof = NAMING_CULTURE_PROFILES[cid];
      if (kind === 'given') {
        if (
          prof.masculineGivenNames.includes(clean) ||
          prof.feminineGivenNames.includes(clean) ||
          prof.neutralGivenNames.includes(clean)
        ) {
          matches.push(cid);
        }
      } else {
        if (prof.familyNames.includes(clean) || prof.clanNames.includes(clean)) {
          matches.push(cid);
        }
      }
    }
    return matches;
  }

  /**
   * Resolves default NamingCultureId for a character/NPC based on worldType, race, regionId, or seed.
   */
  public static resolveDefaultNamingCulture(params: {
    worldType?: WorldType;
    world?: WorldType;
    race?: string;
    regionId?: string;
    regionName?: string;
    birthRegionId?: string;
    familyBackground?: string;
    preferredCultureId?: NamingCultureId;
    rng?: SeededRNG;
    seed?: number;
    worldSeed?: number;
    entityKey?: string;
  }): NamingCultureId {
    const wt: WorldType = params.worldType || params.world || 'isekai';
    const wSeed =
      params.worldSeed ??
      params.seed ??
      (params.rng ? params.rng.nextInt(1, 2147483640) : 101100);
    return this.determineNamingCulture({
      worldType: wt,
      race: params.race,
      birthRegionId: params.birthRegionId || params.regionId || params.regionName,
      preferredCultureId: params.preferredCultureId,
      worldSeed: wSeed,
      entityKey: params.entityKey || 'default_entity'
    });
  }

  /**
   * Parses a display name into { givenName, familyName, inferredCultureId, isCulturallyConsistent }.
   */
  public static parseDisplayName(
    fullName: string,
    hintedCultureId?: NamingCultureId,
    worldType?: WorldType
  ): {
    givenName: string;
    familyName: string;
    inferredCultureId: NamingCultureId;
    isCulturallyConsistent: boolean;
  } {
    const wt: WorldType =
      worldType ||
      (hintedCultureId?.startsWith('ISEKAI_') ? 'isekai' : 'hunter');
    return this.parseExistingFullName(fullName, wt, hintedCultureId);
  }

  /**
   * Infers a NamingCultureId from an existing full name in a given world.
   */
  public static inferCultureFromExistingName(
    fullName: string,
    worldType: WorldType
  ): NamingCultureId {
    return this.parseExistingFullName(fullName, worldType).inferredCultureId;
  }

  /**
   * Parses an existing full display name into { givenName, familyName, namingCultureId, nameOrder }
   * while respecting FAMILY_NAME_FIRST (Korean / Chinese) vs GIVEN_NAME_FIRST.
   */
  public static parseExistingFullName(
    fullName: string,
    worldType: WorldType,
    hintedCultureId?: NamingCultureId,
    race?: string
  ): {
    givenName: string;
    familyName: string;
    inferredCultureId: NamingCultureId;
    isCulturallyConsistent: boolean;
  } {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    const fallbackCulture =
      hintedCultureId || getDefaultNamingCultureForWorld(worldType, race);

    if (parts.length === 0) {
      const prof = getNamingCultureProfile(fallbackCulture);
      return {
        givenName: prof.masculineGivenNames[0],
        familyName: prof.familyNames[0],
        inferredCultureId: fallbackCulture,
        isCulturallyConsistent: true
      };
    }

    if (parts.length === 1) {
      const givenMatches = this.detectCultureIdsForToken(parts[0], worldType, 'given');
      const cid = givenMatches[0] || fallbackCulture;
      const prof = getNamingCultureProfile(cid);
      return {
        givenName: parts[0],
        familyName: prof.allowSingleName ? '' : prof.familyNames[0],
        inferredCultureId: cid,
        isCulturallyConsistent: Boolean(prof.allowSingleName)
      };
    }

    const firstToken = parts[0];
    const secondToken = parts.slice(1).join(' ');

    // Check GIVEN_NAME_FIRST interpretation: firstToken = givenName, secondToken = familyName
    const gFirstGivenCultures = this.detectCultureIdsForToken(firstToken, worldType, 'given');
    const gFirstFamilyCultures = this.detectCultureIdsForToken(secondToken, worldType, 'family');
    const gFirstShared = gFirstGivenCultures.filter((c) => gFirstFamilyCultures.includes(c));

    // Check FAMILY_NAME_FIRST interpretation: firstToken = familyName, secondToken = givenName
    const fFirstFamilyCultures = this.detectCultureIdsForToken(firstToken, worldType, 'family');
    const fFirstGivenCultures = this.detectCultureIdsForToken(secondToken, worldType, 'given');
    const fFirstShared = fFirstFamilyCultures.filter((c) => fFirstGivenCultures.includes(c));

    // If FAMILY_NAME_FIRST matches a FAMILY_NAME_FIRST culture (KOREAN or CHINESE), prefer that
    const familyFirstMatch = fFirstShared.find(
      (c) => NAMING_CULTURE_PROFILES[c]?.nameOrder === 'FAMILY_NAME_FIRST'
    );
    if (familyFirstMatch) {
      return {
        givenName: secondToken,
        familyName: firstToken,
        inferredCultureId: familyFirstMatch,
        isCulturallyConsistent: true
      };
    }

    // If GIVEN_NAME_FIRST matches a GIVEN_NAME_FIRST culture, prefer that
    const givenFirstMatch = gFirstShared.find(
      (c) => NAMING_CULTURE_PROFILES[c]?.nameOrder !== 'FAMILY_NAME_FIRST'
    );
    if (givenFirstMatch) {
      return {
        givenName: firstToken,
        familyName: secondToken,
        inferredCultureId: givenFirstMatch,
        isCulturallyConsistent: true
      };
    }

    // What if a Korean/Chinese name was stored in legacy GIVEN_NAME_FIRST order (e.g., "มินจุน คิม")?
    if (gFirstShared.length > 0) {
      return {
        givenName: firstToken,
        familyName: secondToken,
        inferredCultureId: gFirstShared[0],
        isCulturallyConsistent:
          NAMING_CULTURE_PROFILES[gFirstShared[0]]?.nameOrder !== 'FAMILY_NAME_FIRST'
      };
    }

    // Otherwise, tokens come from different cultures or are custom
    const primaryCulture =
      hintedCultureId ||
      gFirstFamilyCultures[0] ||
      gFirstGivenCultures[0] ||
      fFirstFamilyCultures[0] ||
      fallbackCulture;

    return {
      givenName: firstToken,
      familyName: secondToken,
      inferredCultureId: primaryCulture,
      isCulturallyConsistent: false
    };
  }

  /**
   * Section 8: 10-Step Deterministic NPC Name Generation Algorithm
   * 1. determineWorldType
   * 2. determineBirthRegion
   * 3. determineFamilyBackground
   * 4. determineNamingCulture
   * 5. resolveInheritedFamilyName
   * 6. selectCompatibleGivenName
   * 7. applyCulturalNameOrder
   * 8. validateFullName
   * 9. registerStableNpcIdentity
   * 10. persistName
   */
  public static generateCulturalName(params: {
    worldType?: WorldType;
    world?: WorldType;
    gender: Gender;
    rng?: SeededRNG;
    worldSeed?: number;
    characterId?: string;
    sequenceIndex?: number;
    race?: string;
    birthRegionId?: string;
    currentResidenceId?: string;
    familyBackground?: string;
    namingCultureId?: NamingCultureId;
    inheritedFamilyName?: string;
    forcedFamilyName?: string;
    inheritedSurnameCultureId?: NamingCultureId;
    surnameInheritanceRule?: SurnameInheritanceRuleType;
    parentCultureIds?: NamingCultureId[];
    usedFullNames?: Set<string>;
    usedDisplayNames?: Set<string>;
    usedGivenNamesInScope?: Set<string>;
    usedGivenNamesInFamily?: Set<string>;
    preferSingleName?: boolean;
  }): GeneratedCulturalNameResult {
    const wSeed =
      params.worldSeed ??
      (params.rng ? params.rng.nextInt(1, 2147483640) : 101100 + ++CulturalNamingEngine.autoSequenceCounter);
    const seq =
      params.sequenceIndex ??
      (params.rng || params.worldSeed !== undefined
        ? (Math.abs(wSeed) % 999983) + 1
        : ++CulturalNamingEngine.autoSequenceCounter);
    const charId = params.characterId || `char_gen_${seq}`;

    // 1. determineWorldType
    const worldType: WorldType = params.worldType || params.world || 'isekai';

    // 2. determineBirthRegion
    const defaultRegion =
      worldType === 'isekai' ? 'reg_isekai_royal_capital' : 'reg_hunter_neo_bangkok';
    const birthRegionId = params.birthRegionId || defaultRegion;
    const currentResidenceId = params.currentResidenceId || birthRegionId;

    // 3. determineFamilyBackground & 4. determineNamingCulture
    const namingCultureId = this.determineNamingCulture({
      worldType,
      race: params.race,
      birthRegionId,
      preferredCultureId: params.namingCultureId || params.inheritedSurnameCultureId,
      worldSeed: wSeed,
      entityKey: charId
    });
    const profile: NamingCultureProfile = getNamingCultureProfile(namingCultureId);

    // 5. resolveInheritedFamilyName
    const subseed = SeededRNG.hashString(
      `${wSeed}::${charId}::${seq}::cultural_name_v1011`
    );
    const rng = new SeededRNG(subseed);

    const effectiveSurnameRule: SurnameInheritanceRuleType =
      params.surnameInheritanceRule ||
      (params.preferSingleName && profile.allowSingleName
        ? 'SINGLE_NAME'
        : profile.surnameInheritanceRule);

    const surnamePool =
      effectiveSurnameRule === 'CLAN_NAME' && profile.familyNames.length > 0
        ? profile.familyNames
        : profile.familyNames;

    // Verify inheritedFamilyName belongs to compatible culture or valid mixed-culture parents
    let resolvedFamilyName = '';
    const hasValidMixedParents =
      Array.isArray(params.parentCultureIds) &&
      new Set(params.parentCultureIds).size >= 2;

    const inheritedOrForcedSurname = params.inheritedFamilyName || params.forcedFamilyName;
    if (effectiveSurnameRule !== 'SINGLE_NAME') {
      if (inheritedOrForcedSurname && inheritedOrForcedSurname.trim().length > 0) {
        const candidateSurname = inheritedOrForcedSurname.trim();
        const surnameCultures = this.detectCultureIdsForToken(
          candidateSurname,
          worldType,
          'family'
        );
        if (
          surnameCultures.includes(namingCultureId) ||
          hasValidMixedParents ||
          surnameCultures.length === 0
        ) {
          resolvedFamilyName = candidateSurname;
        }
      }
    }

    // 6. selectCompatibleGivenName
    const givenPool =
      params.gender === 'female'
        ? profile.feminineGivenNames
        : params.gender === 'nonbinary' && profile.neutralGivenNames.length > 0
        ? [...profile.neutralGivenNames, ...profile.masculineGivenNames]
        : profile.masculineGivenNames;

    const startGivenIdx = rng.nextInt(0, givenPool.length - 1);
    const startSurnameIdx = rng.nextInt(0, Math.max(0, surnamePool.length - 1));
    const givenStep = 7;
    const surnameStep = 11;

    // 7. applyCulturalNameOrder & 8. validateFullName
    // When mixed parents give a surname from another culture (e.g. Japanese given name + English surname "ฮารุโตะ เบนเน็ตต์"),
    // use GIVEN_NAME_FIRST unless both given and surname belong to a FAMILY_NAME_FIRST culture.
    const effectiveSurnameCulture = params.inheritedSurnameCultureId || namingCultureId;
    const effectiveNameOrder: CulturalNameOrderType =
      effectiveSurnameRule === 'SINGLE_NAME'
        ? 'SINGLE_NAME'
        : profile.nameOrder === 'FAMILY_NAME_FIRST' &&
          getNamingCultureProfile(effectiveSurnameCulture).nameOrder === 'FAMILY_NAME_FIRST'
        ? 'FAMILY_NAME_FIRST'
        : 'GIVEN_NAME_FIRST';

    let selectedGivenName = givenPool[startGivenIdx];
    let selectedFamilyName =
      effectiveSurnameRule === 'SINGLE_NAME'
        ? ''
        : resolvedFamilyName || surnamePool[startSurnameIdx];
    let selectedDisplayName = this.formatDisplayName(
      selectedGivenName,
      selectedFamilyName,
      effectiveNameOrder
    );

    const maxAttempts = givenPool.length * 4;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const gIdx = (startGivenIdx + attempt * givenStep) % givenPool.length;
      const sIdx =
        (startSurnameIdx + Math.floor(attempt / 2) * surnameStep) %
        Math.max(1, surnamePool.length);

      const gCandidate = givenPool[gIdx];
      const fCandidate =
        effectiveSurnameRule === 'SINGLE_NAME'
          ? ''
          : resolvedFamilyName || surnamePool[sIdx];
      const dCandidate = this.formatDisplayName(
        gCandidate,
        fCandidate,
        effectiveNameOrder
      );

      const usedFullSet = params.usedFullNames || params.usedDisplayNames;
      const usedGivenSet = params.usedGivenNamesInScope || params.usedGivenNamesInFamily;
      const fullConflict = usedFullSet ? usedFullSet.has(dCandidate) : false;
      const givenConflict =
        usedGivenSet && attempt < givenPool.length
          ? usedGivenSet.has(gCandidate)
          : false;

      if (!fullConflict && !givenConflict && !CJK_REGEX.test(dCandidate)) {
        selectedGivenName = gCandidate;
        selectedFamilyName = fCandidate;
        selectedDisplayName = dCandidate;
        break;
      }
    }

    const usedFullSetFinal = params.usedFullNames || params.usedDisplayNames;
    const usedGivenSetFinal = params.usedGivenNamesInScope || params.usedGivenNamesInFamily;

    // If forced surname still collided after exhausting givenPool, combine two compatible given stems from the SAME culture
    if (usedFullSetFinal && usedFullSetFinal.has(selectedDisplayName)) {
      for (let i = 0; i < givenPool.length; i++) {
        const g1 = givenPool[(startGivenIdx + i) % givenPool.length];
        const g2 = givenPool[(startGivenIdx + i + 13) % givenPool.length];
        if (g1 === g2) continue;
        const compoundGiven = `${g1}${g2}`;
        const dCandidate = this.formatDisplayName(
          compoundGiven,
          selectedFamilyName,
          effectiveNameOrder
        );
        if (!usedFullSetFinal.has(dCandidate)) {
          selectedGivenName = compoundGiven;
          selectedDisplayName = dCandidate;
          break;
        }
      }
    }

    if (usedFullSetFinal) usedFullSetFinal.add(selectedDisplayName);
    if (usedGivenSetFinal) usedGivenSetFinal.add(selectedGivenName);

    const parentCultureIds =
      params.parentCultureIds && params.parentCultureIds.length > 0
        ? Array.from(new Set(params.parentCultureIds))
        : [namingCultureId];

    const namingOriginNote =
      parentCultureIds.length > 1
        ? `ลูกครึ่งวัฒนธรรม (${parentCultureIds.join(' + ')})`
        : `${profile.nameTh}`;

    // 9. registerStableNpcIdentity & 10. persistName
    return {
      givenName: selectedGivenName,
      familyName: selectedFamilyName,
      displayName: selectedDisplayName,
      namingCultureId,
      cultureId: profile.compatibleCultureIds[0] || namingCultureId,
      nationalityId: profile.nationalityLabelTh,
      birthRegionId,
      currentResidenceId,
      nameOrder: effectiveNameOrder,
      surnameInheritanceRule: effectiveSurnameRule,
      parentCultureIds,
      namingOriginNote
    };
  }

  /**
   * Section 6 & 7: Resolves a child's name from father and/or mother (or adoptive family),
   * strictly enforcing family surname inheritance and mixed-culture rules.
   */
  public static resolveChildNamingFromParents(params: {
    worldType?: WorldType;
    world?: WorldType;
    gender?: Gender;
    childGender?: Gender;
    rng?: SeededRNG;
    worldSeed?: number;
    childCharacterId?: string;
    sequenceIndex?: number;
    father?: {
      id?: string;
      name?: string;
      givenName?: string;
      familyName?: string;
      namingCultureId?: NamingCultureId;
      cultureId?: string;
      nationalityId?: string;
      familyId?: string;
      race?: string;
      birthRegionId?: string;
    } | null;
    mother?: {
      id?: string;
      name?: string;
      givenName?: string;
      familyName?: string;
      maidenFamilyName?: string;
      namingCultureId?: NamingCultureId;
      cultureId?: string;
      nationalityId?: string;
      familyId?: string;
      race?: string;
      birthRegionId?: string;
    } | null;
    race?: string;
    birthRegionId?: string;
    currentResidenceId?: string;
    isAdopted?: boolean;
    adoptiveFamilyName?: string;
    adoptiveCultureId?: NamingCultureId;
    surnameRuleOverride?: SurnameInheritanceRuleType;
    givenNameCulturePreference?: 'FATHER' | 'MOTHER';
    usedFullNames?: Set<string>;
    usedDisplayNames?: Set<string>;
    usedFamilyGivenNames?: Set<string>;
    usedGivenNamesInFamily?: Set<string>;
    existingFamilyGivenNames?: Set<string>;
  }): GeneratedCulturalNameResult {
    CulturalNamingEngine.autoSequenceCounter += 1;
    const effectiveWorldType: WorldType = params.worldType || params.world || 'isekai';
    const effectiveGender: Gender = params.gender || params.childGender || 'male';
    const effectiveSeq = params.sequenceIndex ?? CulturalNamingEngine.autoSequenceCounter;
    const effectiveSeed =
      params.worldSeed ?? (params.rng ? params.rng.nextInt(1, 2147483640) : 101100 + effectiveSeq);
    const effectiveChildId = params.childCharacterId || `child_${effectiveSeq}`;
    const fatherCulture = params.father?.namingCultureId;
    const motherCulture = params.mother?.namingCultureId;

    const primaryParentCulture: NamingCultureId =
      (params.isAdopted && params.adoptiveCultureId) ||
      (params.givenNameCulturePreference === 'MOTHER' && motherCulture) ||
      fatherCulture ||
      motherCulture ||
      getDefaultNamingCultureForWorld(effectiveWorldType, params.race, params.birthRegionId);

    const parentCultureIds: NamingCultureId[] = [];
    if (fatherCulture) parentCultureIds.push(fatherCulture);
    if (motherCulture && !parentCultureIds.includes(motherCulture)) {
      parentCultureIds.push(motherCulture);
    }
    if (parentCultureIds.length === 0) {
      parentCultureIds.push(primaryParentCulture);
    }

    const fatherProfile = getNamingCultureProfile(fatherCulture || primaryParentCulture);
    const rule: SurnameInheritanceRuleType =
      params.surnameRuleOverride ||
      (params.isAdopted ? 'ADOPTIVE_SURNAME' : fatherProfile.surnameInheritanceRule);

    let inheritedFamilyName = '';
    let inheritedSurnameCultureId: NamingCultureId = fatherCulture || primaryParentCulture;

    if (rule === 'ADOPTIVE_SURNAME' && params.adoptiveFamilyName) {
      inheritedFamilyName = params.adoptiveFamilyName;
      inheritedSurnameCultureId = params.adoptiveCultureId || primaryParentCulture;
    } else if (rule === 'MOTHER_SURNAME') {
      inheritedFamilyName =
        params.mother?.maidenFamilyName ||
        params.mother?.familyName ||
        params.father?.familyName ||
        '';
      inheritedSurnameCultureId = motherCulture || primaryParentCulture;
    } else if (rule === 'COMPOUND_SURNAME') {
      const fSur = params.father?.familyName || '';
      const mSur = params.mother?.maidenFamilyName || params.mother?.familyName || '';
      inheritedFamilyName =
        fSur && mSur && fSur !== mSur ? `${fSur}-${mSur}` : fSur || mSur;
      inheritedSurnameCultureId = fatherCulture || primaryParentCulture;
    } else if (rule === 'SINGLE_NAME') {
      inheritedFamilyName = '';
    } else {
      // FATHER_SURNAME or CLAN_NAME
      inheritedFamilyName =
        params.father?.familyName ||
        params.mother?.familyName ||
        '';
      inheritedSurnameCultureId = fatherCulture || motherCulture || primaryParentCulture;
    }

    const usedGivenSet =
      params.usedFamilyGivenNames ||
      params.usedGivenNamesInFamily ||
      params.existingFamilyGivenNames;
    if (usedGivenSet) {
      if (params.father?.givenName) usedGivenSet.add(params.father.givenName);
      if (params.mother?.givenName) usedGivenSet.add(params.mother.givenName);
    }

    return this.generateCulturalName({
      worldType: effectiveWorldType,
      gender: effectiveGender,
      worldSeed: effectiveSeed,
      characterId: effectiveChildId,
      sequenceIndex: effectiveSeq,
      race: params.race || params.father?.race || params.mother?.race,
      birthRegionId:
        params.birthRegionId || params.father?.birthRegionId || params.mother?.birthRegionId,
      currentResidenceId: params.currentResidenceId,
      namingCultureId: primaryParentCulture,
      inheritedFamilyName,
      inheritedSurnameCultureId,
      surnameInheritanceRule: rule,
      parentCultureIds,
      usedFullNames: params.usedFullNames || params.usedDisplayNames,
      usedGivenNamesInScope: usedGivenSet,
      preferSingleName: rule === 'SINGLE_NAME'
    });
  }

  /**
   * Section 6: Applies cultural marriage naming rules when two characters marry.
   * - KEEP_ORIGINAL: spouse keeps original maiden surname
   * - TAKE_SPOUSE_SURNAME: records maidenFamilyName and updates familyName & displayName
   * - HYPHENATED_COMPOUND: creates compound familyName
   */
  public static applyMarriageSurnameRule(
    targetNpc: NPCEntity,
    spouseFamilyName: string,
    spouseCultureId?: NamingCultureId,
    ruleOverrideOrUsedNames?: MarriageNamingRuleType | Set<string>,
    usedNamesOptional?: Set<string>
  ): void {
    if (!spouseFamilyName || !spouseFamilyName.trim()) return;
    const profile = getNamingCultureProfile(targetNpc.namingCultureId);
    const rule: MarriageNamingRuleType =
      typeof ruleOverrideOrUsedNames === 'string'
        ? ruleOverrideOrUsedNames
        : profile.marriageNamingRule;
    const usedNames =
      ruleOverrideOrUsedNames instanceof Set ? ruleOverrideOrUsedNames : usedNamesOptional;

    const currentFamilyName = targetNpc.familyName || '';
    if (!targetNpc.maidenFamilyName && currentFamilyName) {
      targetNpc.maidenFamilyName = currentFamilyName;
    }

    if (rule === 'KEEP_ORIGINAL') {
      return;
    }

    if (rule === 'HYPHENATED_COMPOUND') {
      const base = targetNpc.maidenFamilyName || currentFamilyName;
      if (base && base !== spouseFamilyName) {
        targetNpc.marriedFamilyName = `${base}-${spouseFamilyName}`;
        targetNpc.familyName = targetNpc.marriedFamilyName;
      }
    } else if (rule === 'TAKE_SPOUSE_SURNAME') {
      targetNpc.marriedFamilyName = spouseFamilyName.trim();
      targetNpc.familyName = targetNpc.marriedFamilyName;
    }

    if (targetNpc.givenName && targetNpc.familyName) {
      // If taking a surname from another culture, record marriage provenance in parentCultureIds / namingOriginNote
      if (
        spouseCultureId &&
        targetNpc.namingCultureId &&
        spouseCultureId !== targetNpc.namingCultureId
      ) {
        const merged = new Set<NamingCultureId>(targetNpc.parentCultureIds || [targetNpc.namingCultureId]);
        merged.add(spouseCultureId);
        targetNpc.parentCultureIds = Array.from(merged);
        targetNpc.namingOriginNote = `สมรสข้ามวัฒนธรรม (${targetNpc.namingCultureId} + ${spouseCultureId})`;
      }
      const order: CulturalNameOrderType =
        profile.nameOrder === 'FAMILY_NAME_FIRST' &&
        (!spouseCultureId ||
          getNamingCultureProfile(spouseCultureId).nameOrder === 'FAMILY_NAME_FIRST')
          ? 'FAMILY_NAME_FIRST'
          : 'GIVEN_NAME_FIRST';
      targetNpc.nameOrder = order;
      targetNpc.displayName = this.formatDisplayName(
        targetNpc.givenName,
        targetNpc.familyName,
        order
      );
      targetNpc.name = targetNpc.displayName;
    }
  }

  /**
   * Section 7 & 9: Validates that a character or NPC's givenName, familyName, displayName,
   * and namingCultureId are culturally consistent OR have valid mixed-culture provenance.
   */
  public static validateNameCulturalConsistency(
    entity: {
      name?: string;
      givenName?: string;
      familyName?: string;
      maidenFamilyName?: string;
      marriedFamilyName?: string;
      displayName?: string;
      namingCultureId?: NamingCultureId;
      nameOrder?: CulturalNameOrderType;
      parentCultureIds?: NamingCultureId[];
      namingOriginNote?: string;
      isPlayerChosenCustomName?: boolean;
      isPlayerCustomName?: boolean;
      isAdopted?: boolean;
      worldType?: WorldType;
      world?: WorldType;
    },
    worldTypeOverride?: WorldType
  ): CulturalNameValidationResult {
    const wt: WorldType =
      worldTypeOverride ||
      entity.worldType ||
      entity.world ||
      (entity.namingCultureId?.startsWith('ISEKAI_') ? 'isekai' : 'hunter');
    return this.validateEntityCulturalName(
      {
        ...entity,
        name: entity.displayName || entity.name || ''
      },
      wt
    );
  }

  public static validateEntityCulturalName(
    entity: {
      name: string;
      givenName?: string;
      familyName?: string;
      maidenFamilyName?: string;
      marriedFamilyName?: string;
      displayName?: string;
      namingCultureId?: NamingCultureId;
      nameOrder?: CulturalNameOrderType;
      parentCultureIds?: NamingCultureId[];
      isPlayerChosenCustomName?: boolean;
      isPlayerCustomName?: boolean;
      isAdopted?: boolean;
    },
    worldType: WorldType
  ): CulturalNameValidationResult {
    if (entity.isPlayerChosenCustomName || entity.isPlayerCustomName) {
      return {
        valid: true,
        isMixedCulture: false,
        hasValidMixedProvenance: true,
        detectedGivenCultureIds: entity.namingCultureId ? [entity.namingCultureId] : [],
        detectedFamilyCultureIds: entity.namingCultureId ? [entity.namingCultureId] : []
      };
    }

    const fullName = (entity.displayName || entity.name || '').trim();
    if (!fullName || CJK_REGEX.test(fullName)) {
      return {
        valid: false,
        isMixedCulture: false,
        hasValidMixedProvenance: false,
        detectedGivenCultureIds: [],
        detectedFamilyCultureIds: [],
        reason: 'ชื่อว่างเปล่าหรือมีอักษร CJK ปะปน'
      };
    }

    const given = (entity.givenName || '').trim();
    const family = (entity.familyName || '').trim();
    const cid = entity.namingCultureId;
    if (!cid || !(cid in NAMING_CULTURE_PROFILES)) {
      return {
        valid: false,
        isMixedCulture: false,
        hasValidMixedProvenance: false,
        detectedGivenCultureIds: [],
        detectedFamilyCultureIds: [],
        reason: 'ไม่มี namingCultureId ที่ถูกต้อง'
      };
    }

    const profile = getNamingCultureProfile(cid);
    if (!given) {
      return {
        valid: false,
        isMixedCulture: false,
        hasValidMixedProvenance: false,
        detectedGivenCultureIds: [],
        detectedFamilyCultureIds: [],
        reason: 'ไม่มี givenName'
      };
    }

    if (!family && !profile.allowSingleName && entity.nameOrder !== 'SINGLE_NAME') {
      return {
        valid: false,
        isMixedCulture: false,
        hasValidMixedProvenance: false,
        detectedGivenCultureIds: [],
        detectedFamilyCultureIds: [],
        reason: 'ไม่มี familyName สำหรับวัฒนธรรมที่ต้องมีนามสกุล'
      };
    }

    const givenCultures = this.detectCultureIdsForToken(given, worldType, 'given');
    const familyCultures = family
      ? this.detectCultureIdsForToken(family, worldType, 'family')
      : [cid];

    const sameCulture =
      givenCultures.includes(cid) &&
      (!family || familyCultures.includes(cid) || givenCultures.some((g) => familyCultures.includes(g)));

    const hasValidMixedProvenance =
      (Array.isArray(entity.parentCultureIds) && new Set(entity.parentCultureIds).size >= 2) ||
      Boolean(entity.marriedFamilyName && entity.maidenFamilyName) ||
      Boolean(entity.isAdopted);

    // Check name order matches expected displayName
    const expectedOrder = entity.nameOrder || profile.nameOrder;
    const expectedDisplay = this.formatDisplayName(given, family, expectedOrder);
    if (expectedDisplay !== fullName) {
      return {
        valid: false,
        isMixedCulture: !sameCulture,
        hasValidMixedProvenance,
        detectedGivenCultureIds: givenCultures,
        detectedFamilyCultureIds: familyCultures,
        reason: `ลำดับการแสดงผลชื่อ (${fullName}) ไม่ตรงกับ ${expectedOrder} (${expectedDisplay})`
      };
    }

    if (!sameCulture && !hasValidMixedProvenance) {
      return {
        valid: false,
        isMixedCulture: true,
        hasValidMixedProvenance: false,
        detectedGivenCultureIds: givenCultures,
        detectedFamilyCultureIds: familyCultures,
        reason: `ชื่อและนามสกุลผสมข้ามวัฒนธรรมโดยไม่มีข้อมูลพ่อแม่/การแต่งงาน/การรับเลี้ยงรองรับ (${given} + ${family})`
      };
    }

    return {
      valid: true,
      isMixedCulture: !sameCulture,
      hasValidMixedProvenance: !sameCulture ? hasValidMixedProvenance : true,
      detectedGivenCultureIds: givenCultures,
      detectedFamilyCultureIds: familyCultures
    };
  }

  /**
   * Populates all required Phase 10.1.1 cultural identity fields on an NPCEntity.
   */
  public static applyCulturalIdentityToNpc(
    npc: NPCEntity,
    arg2: Partial<GeneratedCulturalNameResult> | WorldType,
    arg3?: string | Partial<GeneratedCulturalNameResult>,
    arg4?: WorldType | string,
    arg5?: string,
    arg6?: string
  ): void {
    let nameRes: Partial<GeneratedCulturalNameResult>;
    let worldId: string | undefined;
    let worldType: WorldType | undefined;
    let familyId: string | undefined;
    let birthRegionOverride: string | undefined;
    let residenceOverride: string | undefined;

    if (typeof arg2 === 'string') {
      // Called as (npc, world, nameRes, regionId, locationName, familyId)
      worldType = arg2;
      nameRes = (typeof arg3 === 'object' && arg3 !== null ? arg3 : {}) as Partial<GeneratedCulturalNameResult>;
      birthRegionOverride = typeof arg4 === 'string' ? arg4 : undefined;
      residenceOverride = arg5;
      familyId = arg6;
    } else {
      // Called as (npc, nameRes, worldId, worldType, familyId)
      nameRes = arg2;
      worldId = typeof arg3 === 'string' ? arg3 : undefined;
      worldType = (arg4 as WorldType | undefined);
      familyId = arg5;
    }

    const prof = getNamingCultureProfile(nameRes.namingCultureId);
    npc.characterId = npc.characterId || npc.id;
    npc.worldId = worldId || npc.worldId || `world_${worldType || 'isekai'}`;
    npc.worldType = worldType || npc.worldType;
    npc.birthRegionId = birthRegionOverride || nameRes.birthRegionId || npc.regionId || 'reg_capital';
    npc.regionId = npc.regionId || npc.birthRegionId;
    npc.currentResidenceId = residenceOverride || nameRes.currentResidenceId || npc.location || npc.birthRegionId;
    npc.nationalityId = nameRes.nationalityId || prof.nationalityLabelTh;
    npc.cultureId = nameRes.cultureId || prof.compatibleCultureIds[0] || prof.id;
    npc.namingCultureId = nameRes.namingCultureId || prof.id;
    if (familyId) {
      npc.familyId = familyId;
    }
    if (nameRes.givenName !== undefined) npc.givenName = nameRes.givenName;
    if (nameRes.familyName !== undefined) npc.familyName = nameRes.familyName;
    if (nameRes.displayName) {
      npc.displayName = nameRes.displayName;
      npc.name = nameRes.displayName;
    }
    npc.nameOrder = nameRes.nameOrder || prof.nameOrder;
    npc.surnameInheritanceRule = nameRes.surnameInheritanceRule || prof.surnameInheritanceRule;
    npc.parentCultureIds = nameRes.parentCultureIds || [npc.namingCultureId];
    npc.namingOriginNote = nameRes.namingOriginNote || prof.nameTh;
  }

  /**
   * Populates all required Phase 10.1.1 cultural identity fields on PlayerCharacter.
   */
  public static applyCulturalIdentityToPlayer(
    player: PlayerCharacter,
    nameRes: GeneratedCulturalNameResult,
    worldId?: string,
    familyId?: string,
    isCustomName = false
  ): void {
    player.characterId = player.characterId || 'char_player_1';
    player.worldId = worldId || player.worldId || `world_${player.world}`;
    player.worldType = player.world;
    player.birthRegionId = nameRes.birthRegionId;
    player.currentResidenceId = nameRes.currentResidenceId;
    player.nationalityId = nameRes.nationalityId;
    player.cultureId = nameRes.cultureId;
    player.namingCultureId = nameRes.namingCultureId;
    if (familyId) {
      player.familyId = familyId;
    }
    player.givenName = nameRes.givenName;
    player.familyName = nameRes.familyName;
    player.displayName = nameRes.displayName;
    player.name = nameRes.displayName;
    player.nameOrder = nameRes.nameOrder;
    player.surnameInheritanceRule = nameRes.surnameInheritanceRule;
    player.parentCultureIds = nameRes.parentCultureIds;
    player.namingOriginNote = nameRes.namingOriginNote;
    player.isPlayerChosenCustomName = isCustomName;
    player.isPlayerCustomName = isCustomName;
  }

  /**
   * Section 10: Safe One-Time Existing Save Name Repair Migration
   * - Repairs mismatched generator names (e.g. Korean given name + Thai surname without mixed-parent context)
   * - Enforces family surname consistency across father, mother, siblings, player, and children
   * - Preserves player custom names, valid mixed-culture names, all npc.id / characterId, relationships, and memories
   * - Stores backup mapping in state.phase1011NameRepairBackup and state.oldNameMapping
   */
  public static repairExistingSaveNamesOnce(state: GameState): {
    repairedCount: number;
    preservedCount: number;
  } {
    const worldType = state.character.world;
    const worldId = state.worldId || state.world.worldId || `world_${worldType}`;
    const defaultRegionId =
      state.world.regions?.[0]?.id ||
      (worldType === 'isekai' ? 'reg_isekai_royal_capital' : 'reg_hunter_neo_bangkok');

    if (!state.phase1011NameRepairBackup) {
      state.phase1011NameRepairBackup = {};
    }
    if (!state.oldNameMapping) {
      state.oldNameMapping = {};
    }

    const usedFullNames = new Set<string>();
    let repairedCount = 0;
    let preservedCount = 0;

    // 1. Inspect Player Character first
    const player = state.character;
    const parsedPlayer = this.parseExistingFullName(
      player.name,
      worldType,
      player.namingCultureId,
      player.race
    );

    const playerValidation = this.validateEntityCulturalName(player, worldType);
    if (player.isPlayerChosenCustomName || player.isPlayerCustomName) {
      player.isPlayerChosenCustomName = true;
      player.isPlayerCustomName = true;
      // Never overwrite a custom name chosen by the player; just ensure metadata is populated
      const cid = parsedPlayer.inferredCultureId;
      const prof = getNamingCultureProfile(cid);
      player.worldId = player.worldId || worldId;
      player.worldType = worldType;
      player.birthRegionId = player.birthRegionId || defaultRegionId;
      player.currentResidenceId = player.currentResidenceId || player.birthRegionId;
      player.namingCultureId = player.namingCultureId || cid;
      player.cultureId = player.cultureId || prof.compatibleCultureIds[0] || cid;
      player.nationalityId = player.nationalityId || prof.nationalityLabelTh;
      player.familyId = player.familyId || 'fam_player_origin';
      player.givenName = player.givenName || parsedPlayer.givenName;
      player.familyName = player.familyName ?? parsedPlayer.familyName;
      player.displayName = player.name;
      player.nameOrder = player.nameOrder || prof.nameOrder;
      player.surnameInheritanceRule = player.surnameInheritanceRule || prof.surnameInheritanceRule;
      usedFullNames.add(player.name);
      preservedCount += 1;
    } else if (playerValidation.valid && player.namingCultureId && player.givenName && player.familyName !== undefined) {
      usedFullNames.add(player.name);
      preservedCount += 1;
    } else if (parsedPlayer.isCulturallyConsistent) {
      const cid = parsedPlayer.inferredCultureId;
      const prof = getNamingCultureProfile(cid);
      const formatted = this.formatDisplayName(
        parsedPlayer.givenName,
        parsedPlayer.familyName,
        prof.nameOrder
      );
      this.applyCulturalIdentityToPlayer(
        player,
        {
          givenName: parsedPlayer.givenName,
          familyName: parsedPlayer.familyName,
          displayName: formatted,
          namingCultureId: cid,
          cultureId: prof.compatibleCultureIds[0] || cid,
          nationalityId: prof.nationalityLabelTh,
          birthRegionId: player.birthRegionId || defaultRegionId,
          currentResidenceId: player.currentResidenceId || defaultRegionId,
          nameOrder: prof.nameOrder,
          surnameInheritanceRule: prof.surnameInheritanceRule,
          parentCultureIds: [cid],
          namingOriginNote: prof.nameTh
        },
        worldId,
        player.familyId || 'fam_player_origin',
        false
      );
      usedFullNames.add(player.name);
      preservedCount += 1;
    } else {
      // Repair mismatched generator name on player
      const oldPlayerName = player.name;
      const targetCulture = this.determineNamingCulture({
        worldType,
        race: player.race,
        birthRegionId: player.birthRegionId || defaultRegionId,
        preferredCultureId: parsedPlayer.inferredCultureId,
        worldSeed: state.seed,
        entityKey: player.characterId || 'char_player_1'
      });
      const repairedPlayerName = this.generateCulturalName({
        worldType,
        gender: player.gender,
        worldSeed: state.seed,
        characterId: player.characterId || 'char_player_1',
        sequenceIndex: 0,
        race: player.race,
        birthRegionId: player.birthRegionId || defaultRegionId,
        namingCultureId: targetCulture,
        usedFullNames
      });
      this.applyCulturalIdentityToPlayer(
        player,
        repairedPlayerName,
        worldId,
        player.familyId || 'fam_player_origin',
        false
      );
      if (oldPlayerName !== player.name) {
        state.phase1011NameRepairBackup[player.characterId || 'player'] = {
          oldName: oldPlayerName,
          newName: player.name,
          namingCultureId: player.namingCultureId!,
          reason: 'แก้ไขชื่อที่ผสมข้ามวัฒนธรรมจากระบบสุ่มเดิมให้ตรงตาม NamingCultureProfile'
        };
        repairedCount += 1;
      }
    }

    const playerCultureId: NamingCultureId =
      player.namingCultureId || getDefaultNamingCultureForWorld(worldType, player.race);
    const playerFamilySurname = player.familyName || getNamingCultureProfile(playerCultureId).familyNames[0];
    const playerFamilyGivenNames = new Set<string>([player.givenName || '']);

    // 2. Repair Player's Core Family NPCs (Father, Mother, Siblings, Player's Children) first so surname inheritance is 100% consistent
    const npcById = new Map<string, NPCEntity>();
    for (const n of state.npcs) {
      npcById.set(n.id, n);
    }

    const recordNpcRepair = (npc: NPCEntity, oldName: string, oldGiven?: string, oldFamily?: string, reason = 'ปรับปรุงชื่อและนามสกุลตามวัฒนธรรมและตระกูล') => {
      if (oldName !== npc.name) {
        state.phase1011NameRepairBackup![npc.id] = {
          oldName,
          oldGivenName: oldGiven,
          oldFamilyName: oldFamily,
          newName: npc.name,
          namingCultureId: npc.namingCultureId!,
          reason
        };
        state.oldNameMapping![npc.id] = { oldName, newName: npc.name };
        repairedCount += 1;
      } else {
        preservedCount += 1;
      }
    };

    // Identify player's parents & siblings
    const fatherId = player.family?.fatherId || 'npc_father';
    const motherId = player.family?.motherId || 'npc_mother';
    const siblingIds = new Set<string>(player.family?.siblingIds || []);
    const playerChildrenIds = new Set<string>([
      ...(player.family?.childrenIds || []),
      ...(state.childrenIds || [])
    ]);

    for (const n of state.npcs) {
      if (n.role === 'parent' && n.gender === 'male' && n.id === fatherId) {
        const oldName = n.name;
        const val = this.validateEntityCulturalName(n, worldType);
        if (val.valid && n.familyName === playerFamilySurname && n.namingCultureId === playerCultureId && n.givenName !== player.givenName) {
          usedFullNames.add(n.name);
          playerFamilyGivenNames.add(n.givenName!);
          preservedCount += 1;
        } else {
          const gen = this.generateCulturalName({
            worldType,
            gender: n.gender,
            worldSeed: state.seed,
            characterId: n.id,
            sequenceIndex: 1,
            race: n.race || player.race,
            birthRegionId: n.regionId || player.birthRegionId || defaultRegionId,
            namingCultureId: playerCultureId,
            inheritedFamilyName: playerFamilySurname,
            inheritedSurnameCultureId: playerCultureId,
            usedFullNames,
            usedGivenNamesInScope: playerFamilyGivenNames
          });
          this.applyCulturalIdentityToNpc(n, gen, worldId, worldType, player.familyId || 'fam_player_origin');
          recordNpcRepair(n, oldName, undefined, undefined, 'จัดนามสกุลบิดาให้ตรงกับตระกูลผู้เล่น');
        }
      }
    }

    for (const n of state.npcs) {
      if (n.role === 'parent' && (n.id === motherId || (n.gender === 'female' && n.id !== fatherId))) {
        const oldName = n.name;
        const motherProfile = getNamingCultureProfile(playerCultureId);
        // Mother has her own maiden family name from the same culture (or takes spouse surname if TAKE_SPOUSE_SURNAME)
        const genMaiden = this.generateCulturalName({
          worldType,
          gender: n.gender,
          worldSeed: state.seed + 17,
          characterId: `${n.id}_maiden`,
          sequenceIndex: 2,
          race: n.race || player.race,
          birthRegionId: n.regionId || player.birthRegionId || defaultRegionId,
          namingCultureId: playerCultureId,
          usedFullNames: new Set<string>(),
          usedGivenNamesInScope: playerFamilyGivenNames
        });
        const useSpouseSurname = motherProfile.marriageNamingRule === 'TAKE_SPOUSE_SURNAME';
        const effectiveMotherSurname = useSpouseSurname ? playerFamilySurname : genMaiden.familyName;
        const display = this.formatDisplayName(
          genMaiden.givenName,
          effectiveMotherSurname,
          motherProfile.nameOrder
        );
        usedFullNames.add(display);
        playerFamilyGivenNames.add(genMaiden.givenName);

        this.applyCulturalIdentityToNpc(
          n,
          {
            ...genMaiden,
            familyName: effectiveMotherSurname,
            displayName: display
          },
          worldId,
          worldType,
          player.familyId || 'fam_player_origin'
        );
        n.maidenFamilyName = genMaiden.familyName;
        if (useSpouseSurname) {
          n.marriedFamilyName = playerFamilySurname;
        }
        recordNpcRepair(n, oldName, undefined, undefined, 'จัดชื่อและนามสกุลมารดาตามกฎการสมรสของวัฒนธรรม');
      }
    }

    // Siblings of player share playerFamilySurname and playerCultureId
    let sibSeq = 3;
    for (const n of state.npcs) {
      if (n.role === 'sibling' || siblingIds.has(n.id)) {
        const oldName = n.name;
        const val = this.validateEntityCulturalName(n, worldType);
        if (
          val.valid &&
          n.familyName === playerFamilySurname &&
          n.namingCultureId === playerCultureId &&
          !playerFamilyGivenNames.has(n.givenName || '')
        ) {
          usedFullNames.add(n.name);
          if (n.givenName) playerFamilyGivenNames.add(n.givenName);
          preservedCount += 1;
        } else {
          const gen = this.generateCulturalName({
            worldType,
            gender: n.gender,
            worldSeed: state.seed,
            characterId: n.id,
            sequenceIndex: sibSeq++,
            race: n.race || player.race,
            birthRegionId: n.regionId || player.birthRegionId || defaultRegionId,
            namingCultureId: playerCultureId,
            inheritedFamilyName: playerFamilySurname,
            inheritedSurnameCultureId: playerCultureId,
            usedFullNames,
            usedGivenNamesInScope: playerFamilyGivenNames
          });
          this.applyCulturalIdentityToNpc(n, gen, worldId, worldType, player.familyId || 'fam_player_origin');
          recordNpcRepair(n, oldName, undefined, undefined, 'จัดนามสกุลพี่น้องร่วมสายเลือดให้ตรงกับตระกูลเดียวกัน');
        }
      }
    }

    // Player's children inherit player's surname (or spouse's according to rule)
    let childSeq = 20;
    for (const n of state.npcs) {
      if (n.role === 'child' || playerChildrenIds.has(n.id)) {
        const oldName = n.name;
        const val = this.validateEntityCulturalName(n, worldType);
        if (
          val.valid &&
          n.familyName === playerFamilySurname &&
          !playerFamilyGivenNames.has(n.givenName || '')
        ) {
          usedFullNames.add(n.name);
          if (n.givenName) playerFamilyGivenNames.add(n.givenName);
          preservedCount += 1;
        } else {
          const gen = this.generateCulturalName({
            worldType,
            gender: n.gender,
            worldSeed: state.seed,
            characterId: n.id,
            sequenceIndex: childSeq++,
            race: n.race || player.race,
            birthRegionId: n.regionId || player.birthRegionId || defaultRegionId,
            namingCultureId: playerCultureId,
            inheritedFamilyName: playerFamilySurname,
            inheritedSurnameCultureId: playerCultureId,
            usedFullNames,
            usedGivenNamesInScope: playerFamilyGivenNames
          });
          this.applyCulturalIdentityToNpc(n, gen, worldId, worldType, player.familyId || 'fam_player_origin');
          recordNpcRepair(n, oldName, undefined, undefined, 'จัดนามสกุลบุตรหลานให้สืบทอดจากตระกูลผู้เล่น');
        }
      }
    }

    // 3. Group remaining NPCs by familyId so members of the same NPC family share a single NamingCultureId and family surname
    const handledIds = new Set<string>();
    for (const n of state.npcs) {
      if (
        n.id === fatherId ||
        n.id === motherId ||
        n.role === 'sibling' ||
        siblingIds.has(n.id) ||
        n.role === 'child' ||
        playerChildrenIds.has(n.id)
      ) {
        handledIds.add(n.id);
      }
    }

    const familyCultureMap = new Map<string, { cultureId: NamingCultureId; surname: string; givenSet: Set<string> }>();

    let npcSeq = 50;
    for (const n of state.npcs) {
      if (handledIds.has(n.id)) continue;
      const oldName = n.name;
      const famKey = n.familyId && n.familyId !== 'fam_player_origin' ? n.familyId : `fam_npc_${n.id}`;

      let famCtx = familyCultureMap.get(famKey);
      if (!famCtx) {
        const parsed = this.parseExistingFullName(n.name, worldType, n.namingCultureId, n.race);
        const cid = this.determineNamingCulture({
          worldType,
          race: n.race,
          birthRegionId: n.regionId || n.birthRegionId || defaultRegionId,
          preferredCultureId: parsed.isCulturallyConsistent ? parsed.inferredCultureId : n.namingCultureId,
          worldSeed: state.seed,
          entityKey: famKey
        });
        const prof = getNamingCultureProfile(cid);
        const surSeed = SeededRNG.hashString(`${state.seed}::fam_sur::${famKey}`);
        const surRng = new SeededRNG(surSeed);
        const surname =
          parsed.isCulturallyConsistent && prof.familyNames.includes(parsed.familyName)
            ? parsed.familyName
            : prof.familyNames[surRng.nextInt(0, prof.familyNames.length - 1)];
        famCtx = { cultureId: cid, surname, givenSet: new Set<string>() };
        familyCultureMap.set(famKey, famCtx);
      }

      const val = this.validateEntityCulturalName(n, worldType);
      if (
        val.valid &&
        n.namingCultureId === famCtx.cultureId &&
        (!n.familyId || n.familyName === famCtx.surname || val.hasValidMixedProvenance) &&
        !usedFullNames.has(n.name)
      ) {
        usedFullNames.add(n.name);
        if (n.givenName) famCtx.givenSet.add(n.givenName);
        n.characterId = n.characterId || n.id;
        n.worldId = n.worldId || worldId;
        n.worldType = worldType;
        n.birthRegionId = n.birthRegionId || n.regionId || defaultRegionId;
        n.currentResidenceId = n.currentResidenceId || n.birthRegionId;
        preservedCount += 1;
        continue;
      }

      // Check if existing fullName is already culturally consistent with famCtx.cultureId and has no familyId constraint
      const parsed = this.parseExistingFullName(n.name, worldType, famCtx.cultureId, n.race);
      if (
        parsed.isCulturallyConsistent &&
        parsed.inferredCultureId === famCtx.cultureId &&
        (!n.familyId || parsed.familyName === famCtx.surname)
      ) {
        const prof = getNamingCultureProfile(famCtx.cultureId);
        const formatted = this.formatDisplayName(
          parsed.givenName,
          parsed.familyName,
          prof.nameOrder
        );
        if (!usedFullNames.has(formatted) && !famCtx.givenSet.has(parsed.givenName)) {
          usedFullNames.add(formatted);
          famCtx.givenSet.add(parsed.givenName);
          this.applyCulturalIdentityToNpc(
            n,
            {
              givenName: parsed.givenName,
              familyName: parsed.familyName,
              displayName: formatted,
              namingCultureId: famCtx.cultureId,
              cultureId: prof.compatibleCultureIds[0] || famCtx.cultureId,
              nationalityId: prof.nationalityLabelTh,
              birthRegionId: n.birthRegionId || n.regionId || defaultRegionId,
              currentResidenceId: n.currentResidenceId || n.regionId || defaultRegionId,
              nameOrder: prof.nameOrder,
              surnameInheritanceRule: prof.surnameInheritanceRule,
              parentCultureIds: [famCtx.cultureId],
              namingOriginNote: prof.nameTh
            },
            worldId,
            worldType,
            famKey
          );
          recordNpcRepair(n, oldName, undefined, undefined, 'จัดลำดับชื่อและนามสกุลให้ตรงตามวัฒนธรรม');
          continue;
        }
      }

      // Otherwise generate a clean culturally consistent name within famCtx
      const gen = this.generateCulturalName({
        worldType,
        gender: n.gender,
        worldSeed: state.seed,
        characterId: n.id,
        sequenceIndex: npcSeq++,
        race: n.race,
        birthRegionId: n.birthRegionId || n.regionId || defaultRegionId,
        namingCultureId: famCtx.cultureId,
        inheritedFamilyName: famCtx.surname,
        inheritedSurnameCultureId: famCtx.cultureId,
        usedFullNames,
        usedGivenNamesInScope: famCtx.givenSet
      });
      this.applyCulturalIdentityToNpc(n, gen, worldId, worldType, famKey);
      recordNpcRepair(n, oldName, undefined, undefined, 'ซ่อมแซมชื่อที่สุ่มผสมข้ามสัญชาติให้ตรงกับวัฒนธรรมและตระกูล');
    }

    // 4. Sync repaired NPC names into dynastyOverview.membersById & faction leaderName & npcRegistry
    if (state.dynastyOverview?.membersById) {
      for (const [mId, member] of Object.entries(state.dynastyOverview.membersById)) {
        if (mId === player.characterId || member.isCurrentPlayer) {
          member.name = player.name;
        } else {
          const matchNpc = npcById.get(mId) || npcById.get(member.characterId);
          if (matchNpc) {
            member.name = matchNpc.name;
          }
        }
      }
    }

    for (const faction of state.world.factions || []) {
      if (faction.leaderNpcId) {
        const leader = npcById.get(faction.leaderNpcId);
        if (leader) {
          faction.leaderName = leader.name;
        }
      }
    }

    if (state.npcRegistry) {
      for (const n of state.npcs) {
        state.npcRegistry[n.id] = n;
      }
    }

    state.nameRepairMigrationVersion = '10.1.1';
    return { repairedCount, preservedCount };
  }
}
