export type ScreenState = 'SPLASH' | 'LOADING' | 'COMIC' | 'LOBBY' | 'BATTLE';

export type LobbyTab = 'SHOP' | 'UPGRADE' | 'BATTLE' | 'IDLE';

export type TutorialStep =
  | 'INTRO_COMIC'
  | 'STAGE_1'
  | 'POST_1_RESCUE_COMIC'
  | 'HOMELAND_1'
  | 'STAGE_2'
  | 'HOMELAND_2'
  | 'HOMELAND_2_EQUIP'
  | 'STAGE_3_LOSS'
  | 'HOMELAND_3_ENCOURAGE'
  | 'FORCE_UPGRADE'
  | 'STAGE_3_REMATCH'
  | 'DONE';

export interface TutorialUiFlags {
  isTutorial: boolean;
  showBottomNav: boolean;
  showShopTab: boolean;
  showUpgradeTab: boolean;
  showBattleTab: boolean;
  showIdleTab: boolean;
  showSideRails: boolean;
  showChapterInfoBtn: boolean;
  showMapSwitcher: boolean;
  showStageSelector: boolean;
  showMilestoneBar: boolean;
  showTopResourceAddBtns: boolean;
  showBattleStatsBtn: boolean;
  allowDungeonTab: boolean;
}

export type CampStationId =
  | 'forge'
  | 'watchtower'
  | 'medical'
  | 'kitchen'
  | 'alchemy'
  | 'market';

export interface CampStationConfig {
  id: CampStationId;
  name: string;
  roleGroup: string;
  xPct: number;
  yPct: number;
  labelXPct: number;
  labelYPct: number;
  accentColor: string;
}

export type ExplorationLandmarkId = 'mine' | 'mist_forest' | 'ruins' | 'creek_pier';

export interface CampLandmarkConfig {
  id: ExplorationLandmarkId;
  name: string;
  subtitle: string;
  futureGameplay: string;
  previewRewards: string;
  description: string;
  xPct: number;
  yPct: number;
  accentColor: string;
}

export type HeroId =
  | 'bullet'
  | 'windarrow'
  | 'wukong'
  | 'needle'
  | 'poop'
  | 'fireman'
  | 'pea'
  | 'sausage'
  | 'laserbeam'
  | 'fan'
  | 'icicle'
  | 'tornado'
  | 'icetea'
  | 'paperplane'
  | 'battery'
  | 'banana'
  | 'tianlong'
  | 'basketball'
  | 'monstereye'
  | 'trieye'
  | 'caishen'
  | 'sword'
  | 'icepalm'
  | 'wheel'
  | 'boomerang'
  | 'cleaver'
  | 'droplet'
  | 'fist'
  | 'capsule'
  | 'plug'
  | 'wanbing'
  | 'relic'
  | 'vine'
  | 'dragon'
  | 'luckycat';

export type HeroClassId = 'gun' | 'magic' | 'bow' | 'cannon';

export type MaterialTier = 'green' | 'blue' | 'purple' | 'gold';

export interface HeroAffixConfig {
  id: string;
  name: string;
  shortTag: string;
  unlockBreakthrough: 0 | 1 | 2;
  color: string;
  describe: (heroLevel: number, btRank: number) => string;
  effectTag: (heroLevel: number, btRank: number) => string;
}

export interface HeroAffixEffects {
  damageMult: number;
  fireRateMult: number;
  critChanceBonus: number;
  critDamageBonus: number;
  extraStreamsBonus: number;
  pierceBonus: number;
  projSpeedMult: number;
  burnRatio: number;
  slowPct: number;
  knockbackMult: number;
  crateDamageMult: number;
  lowHpDamageBonus: number;
  killHeal: number;
  maxHpBonus: number;
  lootMult: number;
}

export interface HeroClassConfig {
  id: HeroClassId;
  name: string;
  title: string;
  squadName: string;
  rarityLabel: 'SSR';
  subtitle: string;
  unlockStage: number;
  unlockGems: number;
  accentColor: string;
  badgeGradient: string;
  description: string;
  chibiQuote: string;
  baseAtk: number;
  baseHp: number;
  baseCritPct: number;
  affixes: [HeroAffixConfig, HeroAffixConfig, HeroAffixConfig];
}

export interface MaterialConfig {
  id: MaterialTier;
  name: string;
  shortName: string;
  tierIndex: number;
  color: string;
  borderColor: string;
  bgGradient: string;
  dropDesc: string;
}

export type WeaponRarity = 'common' | 'uncommon' | 'epic' | 'rare' | 'mythic';

export interface HeroConfig {
  id: HeroId;
  name: string;
  rarity: WeaponRarity;
  role: string;
  description: string;
  attackSummary: string;
  upgradeSummary: string;
  unlockNote: string;
  unlockStage?: number;
  canStarter: boolean;
  weaponName: string;
  baseDamage: number;
  fireIntervalMs: number;
  projectileSpeed: number;
  accentColor: string;
  unlockGems: number;
  upgradeBaseCoins: number;
}

// ===== 七日新鲜感：关卡机制标签 =====
// 每个地图拥有独特的 Boss 技能、小怪行为与关卡修饰，让 6 张地图的战斗体验各不相同，
// 而不是单纯堆数值。地图 1（1~5 关）为教学区，全部为 'none'，不改动教程脚本。
export type BossMechanic =
  | 'none'      // 教学，无特殊机制
  | 'shield'    // 潮汐护盾：周期性展开护盾，需穿透火力击破
  | 'revive'    // 亡灵复生：不断复活阵亡小怪
  | 'phantom'   // 毒雾分身：制造幻影分身，真身受分身庇护
  | 'reflect'   // 水晶弹反：张甲反弹正面攻击
  | 'gauntlet'; // 车轮战：按血量阶段轮换护盾/复生/弹反

export type MinionMechanic =
  | 'none'
  | 'exploder'  // 自爆：贴近防线时引爆
  | 'burrower'  // 钻地：周期性潜地免伤并加速
  | 'splitter'  // 分裂：死亡时分裂出两只小怪
  | 'armor'     // 举盾：正面免伤，需穿透或绕后
  | 'mixed';    // 混合：随机携带上述行为

export type StageModifier =
  | 'none'
  | 'swift'     // 疾行：小怪速度提升
  | 'armored'   // 重甲：小怪血量提升
  | 'swarm'     // 虫潮：小怪数量提升
  | 'elite'     // 精英：额外精英小怪
  | 'bossrush'; // 首领突袭：Boss 提前登场

export interface MapMechanic {
  bossMechanic: BossMechanic;
  minionMechanic: MinionMechanic;
  stageModifier: StageModifier;
  bossSkillName: string;
  bossSkillDesc: string;
  minionTraitName: string;
}

export type BossSlot = 'A' | 'B' | 'C';
export type StageDifficultyTier = 'intro' | 'pressure' | 'climax';

export interface MapConfig {
  id: number;
  name: string;
  subtitle: string;
  lobbyBg: string;
  battleBg: string;
  bgFilterClass: string;
  themeAccent: string;
  miniBossName: string;
  bossPool?: [string, string, string];
  majorBossName: string;
  bossType: 'bee' | 'puffer' | 'pharaoh';
  description: string;
  mechanic?: MapMechanic;
}

export interface StageConfig {
  globalStage: number; // 1..30
  mapId: number; // 1..6
  stageInMap: number; // 1..5
  isMajorBoss: boolean; // true on stage 5 of each map
  bossSlot?: BossSlot;
  difficultyTier?: StageDifficultyTier;
  bossName: string;
  durationSec: number;
  mobHpMult: number;
  mobSpeedMult: number;
  crateHpMult: number;
  bossHp: number;
  rewardCoins: number;
  rewardGems: number;
  mechanic?: MapMechanic;
}

export type ShopCurrency = 'coins' | 'gems' | 'ad';

export interface DailyShopItem {
  id: string;
  title: string;
  subtitle: string;
  currency: ShopCurrency;
  price: number;
  freeDailyLimit?: number;
  dailyLimit: number;
  rewardType:
    | 'coins'
    | 'gems'
    | 'stamina'
    | 'tickets'
    | 'hero_upgrade'
    | 'icetea_hero'
    | 'caishen_hero';
  rewardAmount: number;
}

export interface DiamondPack {
  id: string;
  amount: number;
  amountLabel: string;
  bonusAmount: number;
  bonusLabel: string;
  priceYuan: number;
}

export interface CoinPack {
  id: string;
  amount: number;
  amountLabel: string;
  currency: 'ad' | 'gems';
  price: number;
  dailyLimit?: number;
}

export type NpcRarity = WeaponRarity;

export type NpcId =
  | 'npc_scout'
  | 'npc_forager'
  | 'npc_cook'
  | 'npc_tinker'
  | 'npc_medic'
  | 'npc_sentry'
  | 'npc_diver'
  | 'npc_pearl'
  | 'npc_archaeologist'
  | 'npc_guardian'
  | 'npc_alchemist'
  | 'npc_artisan'
  | 'npc_oracle'
  | 'npc_pharaoh';

export interface NpcConfig {
  id: NpcId;
  name: string;
  title: string;
  rarity: NpcRarity;
  unlockStage: number;
  specialty: string;
  specialtyResource: 'coins' | 'gems' | 'weaponShards' | 'stamina' | 'tickets' | 'all';
  stationId: CampStationId;
  roleCategory: string;
  workVerb: string;
  idleChatter: string[];
  accentColor: string;
  hairColor: string;
  outfitColor: string;
  skinColor: string;
  accessory: 'hood' | 'leaf' | 'chef' | 'goggles' | 'cross' | 'visor' | 'snorkel' | 'pearl' | 'turban' | 'helmet' | 'witch' | 'anvil' | 'crown' | 'pharaoh';
  description: string;
}

export interface NpcAvatarSpec {
  url: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
}

export interface IdleRewardBundle {
  coins: number;
  gems: number;
  weaponShards: number;
  stamina: number;
  tickets: number;
}

export type UnlockableFeatureId = 'checkin' | 'shop';

export interface NpcSurpriseBonus {
  type: 'coins' | 'gems' | 'stamina' | 'weaponShard';
  amount: number;
  label: string;
  heroId?: HeroId;
  createdAt: number;
}

export type AltarRuneColor = 'red' | 'blue' | 'gold';
export type AltarRuneShape = 'dot' | 'h2' | 'v2' | 'l3' | 'sq4';
export type AltarRuneAffixType =
  | 'boss_dmg'
  | 'fire_rate'
  | 'crit_dmg'
  | 'kill_heal'
  | 'armor_bypass';

export type AltarRuneSetId =
  | 'fentian'
  | 'kuangzhan'
  | 'chiyan'
  | 'lieshou'
  | 'jihan'
  | 'shenyou'
  | 'bingxin'
  | 'canglan'
  | 'shenglei'
  | 'xingyao'
  | 'leiji'
  | 'tianhui';

export type AltarRuneRarity = WeaponRarity | 'crimson';

export interface AltarRuneItem {
  id: string;
  name: string;
  color: AltarRuneColor;
  shape?: AltarRuneShape;
  rarity: AltarRuneRarity;
  level: number;
  stars?: number; // 1..5
  dmgPct: number;
  shieldDmgPct: number;
  pierce: number;
  maxHp: number;
  critPct: number;
  affixType?: AltarRuneAffixType;
  affixValue?: number;
  setId?: AltarRuneSetId;
}

export interface AltarPlacedRune {
  runeId: string;
  x: number; // 0..3
  y: number; // 0..3
  rot?: 0 | 1 | 2 | 3; // 90° clockwise rotation steps
  nodeId?: string; // optional constellation node id (core_red, core_blue, core_gold, m_top, etc.)
}

export type MistHerbTier = 'moonleaf' | 'sunspore' | 'abyssmoss';
export type MistResearchMapKey = 'map2' | 'map3' | 'map4' | 'map5' | 'map6';
export type ForestPotionId = 'thorns' | 'frenzy' | 'aegis' | 'acid';
export type PierRelicId = 'trident' | 'compass' | 'coral' | 'scarab' | 'anchor' | 'hourglass';

export interface PlayerSaveData {
  stamina: number;
  maxStamina: number;
  staminaLastRegenAt: number;
  coins: number;
  gems: number;
  tickets: number;
  selectedStage: number; // 1..30
  maxUnlockedStage: number; // 1..30
  clearedStages: number[];
  claimedMapMilestones: Record<number, number[]>;
  heroLevels: Partial<Record<HeroId, number>>;
  weaponShards: Partial<Record<HeroId, number>>;
  unlockedHeroes: HeroId[];
  equippedSlots: HeroId[];
  activeHeroClass: HeroClassId;
  unlockedHeroClasses: HeroClassId[];
  avatarHeroClass?: HeroClassId;
  avatarId?: HeroClassId | NpcId;
  heroCharacterLevels?: Partial<Record<HeroClassId, number>>;
  heroCharacterBreakthroughs?: Partial<Record<HeroClassId, number>>;
  heroClassLoadouts?: Partial<Record<HeroClassId, HeroId[]>>;
  weaponBreakthroughs: Partial<Record<HeroId, number>>;
  materials: Record<MaterialTier, number>;
  unlockedNpcs: NpcId[];
  npcLevels: Partial<Record<NpcId, number>>;
  npcShards: Partial<Record<NpcId, number>>;
  npcRescuedByHero?: Partial<Record<NpcId, HeroClassId>>;
  idleAssignedNpcs: NpcId[];
  idleLastClaimAt: number;
  idleQuickUsedToday: number;
  dailyDate: string;
  dailyShopBought: Record<string, number>;
  dailyAdGemsCount: number;
  checkInCount: number;
  lastCheckInDate: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  totalKills: number;
  shopLevel: number;
  shopExp: number;
  firstRechargeClaimed: Record<string, boolean>;
  tutorialStep: TutorialStep;
  tutorialUpgradedInForce?: boolean;
  tutorialSubStep?: number;
  tutorialComicPage?: number;
  tutorialRewardClaimedSteps?: string[];
  unlockedFeatures?: UnlockableFeatureId[];
  pendingFeatureUnlocks?: UnlockableFeatureId[];
  guidedFeature?: UnlockableFeatureId | null;
  pendingNpcWelcomes?: NpcId[];
  stage5LostPending?: boolean;
  stage3VictoryGuidePending?: boolean;
  stage2LaunchGuidePending?: boolean;
  mineActivityUnlocked?: boolean;
  mineActivityGuidePending?: boolean;
  mineActivityClears?: number;
  mineActivitySelectedTier?: number;
  minePoints?: number;
  mineDeepestFloor?: number;
  mineToolLevels?: Record<MineToolId, number>;
  minePickaxeTier?: 1 | 2 | 3;
  mineDailyRunsUsed?: number;
  mineBossCores?: Partial<Record<string, number>>;
  // 古老祭坛：遗迹探索地图 + 守卫试炼 + 符文铸造淬炼 + 九星共鸣圣坛
  altarDust?: number;
  altarDailyFreeUsed?: number;
  altarExploreUsedToday?: number;
  altarWellBlessedDate?: string;
  altarPuzzlesCleared?: number;
  altarShards?: Record<AltarRuneColor, number>;
  altarCores?: number;
  altarDeepestFloor?: number;
  altarSelectedFloor?: number;
  altarRunes?: AltarRuneItem[];
  altarPlacements?: AltarPlacedRune[];
  altarGuidePending?: boolean;
  altarGuideCompleted?: boolean;
  altarGuideStep?: number;
  altarStarterGranted?: boolean;
  altarGuideBasePower?: number;
  // 迷雾深林：分层迷雾远征 + 生态图鉴(L10) + 林灵共鸣 + 炼金精炼 + NPC驻守与随行
  mistHerbs?: Record<MistHerbTier, number>;
  mistSamples?: Record<MistResearchMapKey, number>;
  mistResearchLevels?: Record<MistResearchMapKey, number>;
  mistUnlockedPotions?: ForestPotionId[];
  mistEquippedPotion?: ForestPotionId | null;
  mistExpeditionsCleared?: number;
  mistDailyFreeUsed?: number;
  mistGuidePending?: boolean;
  mistGuideCompleted?: boolean;
  mistStarterGranted?: boolean;
  mistEssence?: number;
  mistDepthUnlocked?: number;
  mistDepthSelected?: number;
  mistPotionLevels?: Partial<Record<ForestPotionId, number>>;
  mistTreePerks?: { root: number; leaf: number; spore: number; bloom: number };
  mistNpcAssign?: {
    camp?: NpcId | null;
    tree?: NpcId | null;
    cauldron?: NpcId | null;
    buddy?: NpcId | null;
  };
  mistNpcExp?: Partial<Record<NpcId, number>>;
  mistStationCollectedAt?: {
    camp?: number;
    tree?: number;
    cauldron?: number;
  };
  // 隐秘码头：节奏钓鱼 + 商船打捞 + 传家宝藏品柜
  pierSeaCoins?: number;
  pierBaitCount?: number;
  pierDailyFishFreeUsed?: number;
  pierFishCaught?: Record<string, { count: number; maxWeight: number }>;
  pierRelics?: Partial<Record<PierRelicId, number>>;
  pierEquippedRelics?: PierRelicId[];
  pierVoyageEndAt?: number;
  pierVoyageRouteId?: string | null;
}

export type BattleMode = 'normal' | 'dungeon' | 'mine';

export type MineToolId = 'drill' | 'lamp' | 'radar';

export interface MineBossCoreConfig {
  id: string;
  name: string;
  dropStage: number;
  dropBossName: string;
  accentColor: string;
  desc: string;
}

export interface MinePickaxeTierConfig {
  tier: 1 | 2 | 3;
  name: string;
  subtitle: string;
  dailyLimit: number;
  unlockBossCoreId?: string;
  unlockBossCoreName?: string;
  unlockBossStage?: number;
  upgradeMatTier?: MaterialTier;
  upgradeMatAmount?: number;
  upgradePoints?: number;
  dropCaps: Record<MaterialTier, number>;
  guaranteedExtract: Partial<Record<MaterialTier, number>>;
  rewardCoins: number;
  accentColor: string;
}

export interface MineToolConfig {
  id: MineToolId;
  name: string;
  shortName: string;
  desc: string;
  maxLevel: number;
  baseCostPoints: number;
  costStepPoints: number;
  accentColor: string;
}

export interface MineRelicConfig {
  id: string;
  name: string;
  desc: string;
  accentColor: string;
}

export type MineMonsterRarity = 'common' | 'uncommon' | 'rare' | 'boss';

export interface MineMonsterConfig {
  id: string;
  name: string;
  rarity: MineMonsterRarity;
  rarityLabel: string;
  spriteKey: 'mine_mob_mole' | 'mine_mob_spore' | 'mine_mob_crystal' | 'mine_mob_golem';
  accentColor: string;
  powerMult: number;
  energyPenalty: number;
  minFloor: number;
  rewardCoins: number;
  rewardPoints: number;
  dropTier: MaterialTier;
  dropAmount: number;
  desc: string;
}

export interface MineTierConfig {
  id: number;
  name: string;
  subtitle: string;
  staminaCost: number;
  unlockStage: number;
  startFloor: number;
  recommendedPower: number;
  durationSec: number;
  mobHpMult: number;
  mobSpeedMult: number;
  crateHpMult: number;
  bossName: string;
  bossHp: number;
  rewardCoins: number;
  guaranteedMaterials: Partial<Record<MaterialTier, number>>;
  dropPool: Array<{ tier: MaterialTier; min: number; max: number; weight: number }>;
  accentColor: string;
}

export interface HeroDamageStat {
  heroId: HeroId;
  damage: number;
  kills: number;
  dps?: number;
}

export interface BattleModifiers {
  damageMult: number;
  fireRateMult: number;
  extraStreams: number;
  pierceCount: number;
  critChance: number;
  critDamageMult: number;
  crateDamageMult: number;
  spreadShot: boolean;
}
