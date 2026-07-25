export type AppView = 'main' | 'skin-collection' | 'serious-record' | 'serious-detail';

export type ModeTab = 'universal' | 'serious';

export type BlockFace = 'flat' | 'convex'; // 平 or 凸

export type DivinationType = '笑杯' | '阴杯' | '圣杯';

export interface BlockResult {
  left: BlockFace;
  right: BlockFace;
  type: DivinationType;
}

export type MultiRoundResult = 
  | '圣杯'
  | '笑杯'
  | '阴杯'
  | '圣杯-圣杯'
  | '圣杯-笑杯'
  | '圣杯-阴杯'
  | '圣杯-圣杯-圣杯'
  | '圣杯-圣杯-笑杯'
  | '圣杯-圣杯-阴杯';

export type SkinRarity = 'normal' | 'rare' | 'epic' | 'legendary';

export interface SkinItem {
  id: string;
  name: string;
  rarity: SkinRarity;
  stars: number; // 2, 3, 4, 5
  description: string;
  acquisition: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  texturePattern: 'wood' | 'celadon' | 'cinnabar' | 'gold_nanmu' | 'purple_sandal' | 'jade' | 'gold_light' | 'glass';
  isDefault?: boolean;
}

export interface SeriousRecord {
  id: string;
  timestamp: number;
  question: string;
  isSilent: boolean;
  rounds: DivinationType[];
  finalResult: MultiRoundResult;
  interpretation: string;
  lunarTime: string;
}

export interface SeriousDailyState {
  dateStr: string; // YYYY-MM-DD
  count: number; // max 3
  isLocked: boolean; // if Mazu rejected (3 non-shengbei in permission step)
  lockedUntil?: number; // timestamp until midnight
}
