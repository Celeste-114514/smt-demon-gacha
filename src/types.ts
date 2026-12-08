export type Rarity = 'UR' | 'SSR' | 'SR' | 'R' | 'N';

export interface DemonNames {
  en: string;
  ja: string;
  zhHans: string;
  zhHant: string;
  aliases: string[];
}

export interface RaceInfo {
  en: string;
  zh: string;
}

export interface ArtistInfo {
  en: string;
  zh: string;
}

export interface SkillEntry {
  name: string;
  level: number;
}

export interface GameVersion {
  gameId: string;
  gameName: string;
  gameNameZh: string;
  series: string;
  year: number;
  nameInGame: string;
  formNote: string | null;
  race: RaceInfo;
  level: number;
  stats: Record<string, number>;
  resists: Record<string, string>;
  skills: SkillEntry[];
}

export interface ArtVariant {
  variantId: string;
  demonId: string;
  label: string;
  labelZh: string;
  artist: ArtistInfo;
  styleCategory: string;
  sourceGame: string;
  series: string;
  imageUrl: string;
  localImage: string | null;
  rarity: Rarity;
  isRedesign: boolean;
  width?: number;
  height?: number;
}

export interface Demon {
  id: string;
  slug: string;
  names: DemonNames;
  wikiTitle: string;
  lore: {
    en: string;
    sourceGame: string;
  };
  primaryRace: RaceInfo;
  allRaces: string[];
  series: string[];
  appearanceCount: number;
  minLevel: number;
  maxLevel: number;
  rarity: Rarity;
  artVariants: ArtVariant[];
  gameVersions: GameVersion[];
}

export interface GachaCard {
  cardId: string;
  demonId: string;
  names: DemonNames;
  race: RaceInfo;
  level: number;
  rarity: Rarity;
  variantLabel: string;
  variantLabelZh: string;
  artist: ArtistInfo;
  styleCategory: string;
  sourceGame: string;
  series: string;
  allSeries: string[];
  imageUrl: string;
  isRedesign: boolean;
  variantCount: number;
  gameCount: number;
  resists: Record<string, string>;
}

export interface GameMeta {
  id: string;
  en: string;
  zh: string;
  series: string;
  year: number;
  demonCount: number;
}

export interface DatabaseStats {
  totalCanonicalDemons: number;
  totalGameVersionEntries: number;
  totalGames: number;
  totalArtVariants: number;
  totalCollectibleCards: number;
  demonsWithArt: number;
  multiArtVariantDemons: number;
  demonsWithChineseName: number;
  demonsWithJapaneseName: number;
  demonsWithLore: number;
  demonRarityBreakdown: Record<Rarity, number>;
  cardRarityBreakdown: Record<Rarity, number>;
  seriesBreakdown: Record<string, number>;
  styleBreakdown: Record<string, number>;
  topArtists: [string, number][];
}

export interface MetaBundle {
  stats: DatabaseStats;
  games: GameMeta[];
}

export interface PullResult {
  card: GachaCard;
  isNew: boolean;
  duplicateCount: number;
  essenceRefund: number;
  timestamp: number;
  bannerId: string;
}

export interface PlayerSave {
  gems: number; // 魔石
  essence: number; // 恶魔精髓
  pityCount: number;
  totalPulls: number;
  ownedCards: Record<string, number>; // cardId -> count
  history: {
    cardId: string;
    demonName: string;
    variantLabelZh: string;
    rarity: Rarity;
    bannerId: string;
    timestamp: number;
  }[];
}
