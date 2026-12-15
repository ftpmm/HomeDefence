const battleDesertBg = 'assets/textures/map_desert.jpg';
const battleForestBg = 'assets/textures/map_forest.jpg';
const battleUnderwaterBg = 'assets/textures/map_ocean.jpg';
const bossDesertPharaoh = 'assets/sprites/boss_desert.png';
const bossForestBee = 'assets/sprites/boss_forest.png';
const bossForestBeetle1 = 'assets/sprites/boss_beetle_emerald.jpg';
const bossForestBeetle2 = 'assets/sprites/boss_beetle_cobalt.png';
const bossOceanLeviathan = 'assets/sprites/boss_ocean.png';
const loadingForestBee = 'assets/textures/loading_forest_bee.jpg';
const lobbyUnderwaterBg = 'assets/textures/map_ocean.jpg';
const monsterDesertScarab = 'assets/sprites/monster_desert_scarab.png';
const monsterDesertScorpion = 'assets/sprites/monster_desert_scorpion.png';
const monsterDesertSprite = 'assets/sprites/monster_desert.png';
const monsterForestBeetle = 'assets/sprites/monster_forest_beetle.png';
const monsterForestSprite = 'assets/sprites/monster_forest.png';
const monsterForestWasp = 'assets/sprites/monster_forest_wasp.png';
const monsterOceanCrab = 'assets/sprites/monster_ocean_crab.png';
const monsterOceanJelly = 'assets/sprites/monster_ocean_jelly.png';
const monsterOceanSprite = 'assets/sprites/monster_ocean.png';
const campWorldMap = 'assets/textures/homeland_village_map.jpg';
const npcSheetWitch1 = 'assets/sprites/npc_sheet_witch_1.jpg';
const npcSheetWitch2 = 'assets/sprites/npc_sheet_witch_2.jpg';
const npcSheetWitch3 = 'assets/sprites/npc_sheet_witch_3.jpg';
const npcSheetWitch4 = 'assets/sprites/npc_sheet_witch_4.jpg';
const npcHeadSheet1 = 'assets/sprites/npc_head_sheet_1.jpg';
const npcHeadSheet2 = 'assets/sprites/npc_head_sheet_2.jpg';
const npcHeadSheet3 = 'assets/sprites/npc_head_sheet_3.jpg';
const npcHeadSheet4 = 'assets/sprites/npc_head_sheet_4.jpg';
const bossWarningArt = 'assets/sprites/boss_warning_art.jpg';
const rescueCageSprite = 'assets/sprites/rescue_cage_q.jpg';
const splashKeyArt = 'assets/textures/splash_key_art.jpg';
const comicIntroPage = 'assets/comics/comic_intro_full_1.jpg';
const comicIntroPage2 = 'assets/comics/comic_intro_full_2.jpg';
const comicRescuePage = 'assets/comics/comic_rescue_full_1.jpg';
const comicCtaButton = 'assets/comics/comic_cta_button.jpg';
const heroBattleSprite = 'assets/sprites/hero_battle.png';
const magicTrapCageSprite = 'assets/sprites/wooden_trap_cage_q.jpg';
const claimChestIcon = 'assets/icons/chest_gold.png';
const shopHeaderBanner = 'assets/shop/sunset_banner.jpg';
const upgradeHeaderBanner = 'assets/shop/workshop_banner.jpg';
const rewardPopupPanel = 'assets/hero_class/ui_wood_frame_panel.jpg';
const rewardRibbonHeader = 'assets/sprites/reward_ribbon_header.jpg';
const homelandYieldBtn = 'assets/sprites/homeland_yield_btn.jpg';
const heroGunnerUiPose = 'assets/hero_class/hero_gunner_ui_pose.jpg';
const heroMageUiPose = 'assets/hero_class/hero_mage_ui_pose.jpg';
const heroArcherUiPose = 'assets/hero_class/hero_archer_ui_pose.jpg';
const heroCannonUiPose = 'assets/hero_class/hero_cannon_ui_pose.jpg';
const heroGunnerAvatar = 'assets/hero_class/hero_gunner_avatar.jpg';
const heroMageAvatar = 'assets/hero_class/hero_mage_avatar.jpg';
const heroArcherAvatar = 'assets/hero_class/hero_archer_avatar.jpg';
const heroCannonAvatar = 'assets/hero_class/hero_cannon_avatar.jpg';
const armoryStageBackdrop = 'assets/hero_class/armory_stage_bg.jpg';
const uiWoodFramePanel = 'assets/hero_class/ui_wood_frame_panel.jpg';
const mineCavernBackdrop = 'assets/mine/mine_cavern_backdrop.jpg';
const mineModalBanner = 'assets/mine/mine_modal_banner.jpg';
const mineRelicAltar = 'assets/mine/mine_relic_altar.jpg';
const mineToolBomb = 'assets/mine/mine_tool_bomb.jpg';
const mineCrystalCluster = 'assets/mine/mine_crystal_cluster.jpg';
const mineMobMole = 'assets/sprites/mine_mob_mole.jpg';
const mineMobSpore = 'assets/sprites/mine_mob_spore.jpg';
const mineMobCrystal = 'assets/sprites/mine_mob_crystal.jpg';
const mineMobGolem = 'assets/sprites/mine_mob_golem.jpg';
import {
  CampLandmarkConfig,
  CampStationConfig,
  CoinPack,
  DailyShopItem,
  DiamondPack,
  HeroAffixEffects,
  HeroClassConfig,
  HeroClassId,
  HeroConfig,
  HeroId,
  MapConfig,
  MapMechanic,
  MaterialConfig,
  MaterialTier,
  MineBossCoreConfig,
  MineMonsterConfig,
  MinePickaxeTierConfig,
  MineRelicConfig,
  MineTierConfig,
  MineToolConfig,
  MineToolId,
  NpcAvatarSpec,
  NpcConfig,
  NpcId,
  NpcRarity,
  PlayerSaveData,
  StageConfig,
  TutorialStep,
  TutorialUiFlags,
  UnlockableFeatureId,
  WeaponRarity,
} from '../types/game';

const chestSupplyGold = '';
const chestSupplyWood = '';

// Set to true to re-enable all rewarded video ad buttons and flows
export const ADS_ENABLED = false;

export const GAME_IMAGES = {
  splashKeyArt,
  loadingForestBee,
  lobbyUnderwaterBg,
  battleUnderwaterBg,
  battleForestBg,
  battleDesertBg,
  monsterForestSprite,
  monsterForestWasp,
  monsterForestBeetle,
  monsterOceanSprite,
  monsterOceanCrab,
  monsterOceanJelly,
  monsterDesertSprite,
  monsterDesertScarab,
  monsterDesertScorpion,
  bossForestBee,
  bossForestBeetle1,
  bossForestBeetle2,
  bossOceanLeviathan,
  bossDesertPharaoh,
  heroBattleSprite,
  chestSupplyWood,
  chestSupplyGold,
  rescueCageSprite,
  magicTrapCageSprite,
  claimChestIcon,
  shopHeaderBanner,
  upgradeHeaderBanner,
  rewardPopupPanel,
  rewardRibbonHeader,
  homelandYieldBtn,
  bossWarningArt,
  campWorldMap,
  comicIntroPage,
  comicIntroPage2,
  comicRescuePage,
  comicCtaButton,
  heroGunnerUiPose,
  heroMageUiPose,
  heroArcherUiPose,
  heroCannonUiPose,
  heroGunnerAvatar,
  heroMageAvatar,
  heroArcherAvatar,
  heroCannonAvatar,
  armoryStageBackdrop,
  uiWoodFramePanel,
  mineCavernBackdrop,
  mineModalBanner,
  mineRelicAltar,
  mineToolBomb,
  mineCrystalCluster,
  mineMobMole,
  mineMobSpore,
  mineMobCrystal,
  mineMobGolem,
};

export interface ComicBubbleConfig {
  speaker: string;
  role: 'hero' | 'villager' | 'boss';
  text: string;
  topPct?: number;
  bottomPct?: number;
  leftPct?: number;
  rightPct?: number;
  maxWidthPct: number;
  tailDir: 'up' | 'down' | 'left' | 'right';
}

export interface ComicPanelItem {
  id: string;
  clipPath: string;
  bubble: ComicBubbleConfig;
  caption: string;
}

export interface ComicPageConfig {
  id: string;
  title: string;
  subtitle: string;
  pageImage: string;
  nextLabel: string;
  panels: ComicPanelItem[];
}

export interface ComicStoryConfig {
  id: 'intro' | 'rescue';
  title: string;
  ctaLabel: string;
  pages: ComicPageConfig[];
}

export const COMIC_STORIES: Record<'intro' | 'rescue', ComicStoryConfig> = {
  intro: {
    id: 'intro',
    title: '序章 · 小镇危机',
    ctaLabel: '立即出击 · 第 1 关',
    pages: [
      {
        id: 'intro-page-1',
        title: '序章（上）· 小镇突袭',
        subtitle: '第 1 篇 / 共 2 篇',
        pageImage: comicIntroPage,
        nextLabel: '继续故事 · 下篇',
        panels: [
          {
            id: 'intro-1-p1',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 32.2%, 0% 38.6%)',
            bubble: {
              speaker: '镇上村民',
              role: 'villager',
              text: '救命啊！蜂王带着怪物闯进镇里抓走乡亲了！',
              topPct: 2.2,
              rightPct: 2.5,
              maxWidthPct: 46,
              tailDir: 'down',
            },
            caption: '暮色降临，森林蜂王率领怪潮突袭小镇，将惊慌失措的村民锁进囚笼！',
          },
          {
            id: 'intro-1-p2',
            clipPath: 'polygon(0% 38.0%, 100% 31.6%, 100% 58.4%, 0% 65.2%)',
            bubble: {
              speaker: '焦急的乡亲',
              role: 'villager',
              text: '勇士快停步！大家全被掠去迷雾森林了，求求你救救他们！',
              topPct: 35.8,
              leftPct: 3,
              maxWidthPct: 48,
              tailDir: 'down',
            },
            caption: '镇口石门外，侥幸逃出的乡亲急切求助，主角立刻启动装甲战车装填铜弹！',
          },
          {
            id: 'intro-1-p3',
            clipPath: 'polygon(0% 64.6%, 100% 57.8%, 100% 100%, 0% 100%)',
            bubble: {
              speaker: '战车主角',
              role: 'hero',
              text: '别害怕！守住小镇、救回乡亲就交给我和这台战车吧！',
              topPct: 64.5,
              leftPct: 3,
              maxWidthPct: 48,
              tailDir: 'down',
            },
            caption: '主角驾车冲上森林石桥，迎着林间夜风向蜂王怪潮打响第一轮反击！',
          },
        ],
      },
      {
        id: 'intro-page-2',
        title: '序章（下）· 桥头追击',
        subtitle: '第 2 篇 / 共 2 篇',
        pageImage: comicIntroPage2,
        nextLabel: '立即出击 · 第 1 关',
        panels: [
          {
            id: 'intro-2-p1',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 31.6%, 0% 38.2%)',
            bubble: {
              speaker: '森林蜂王',
              role: 'boss',
              text: '可恶的铁皮战车！快把俘虏带进深林桥头布阵拦住他！',
              topPct: 2.2,
              leftPct: 3,
              maxWidthPct: 49,
              tailDir: 'right',
            },
            caption: '连发铜弹炸飞前排小怪，蜂王恼羞成怒，拎着木笼退往桥头深处！',
          },
          {
            id: 'intro-2-p2',
            clipPath: 'polygon(0% 37.6%, 100% 31.0%, 100% 53.2%, 0% 60.6%)',
            bubble: {
              speaker: '阿木（被困村民）',
              role: 'villager',
              text: '恩人就在后面！快冲破前面怪阵把笼子砸开！',
              topPct: 33.2,
              leftPct: 33,
              maxWidthPct: 38,
              tailDir: 'right',
            },
            caption: '战车炮塔蓄能锁定蜂王冠冕，被困囚笼的斥候阿木奋力挥手呼救！',
          },
          {
            id: 'intro-2-p3',
            clipPath: 'polygon(0% 60.0%, 100% 52.6%, 100% 100%, 0% 100%)',
            bubble: {
              speaker: '战车主角',
              role: 'hero',
              text: '火力全开！击破补给木箱强化战车，把怪物全部轰飞！',
              topPct: 59.8,
              leftPct: 3,
              maxWidthPct: 42,
              tailDir: 'down',
            },
            caption: '双线石桥怪潮逼近，主角持枪就位——第 1 关营救之战一触即发！',
          },
        ],
      },
    ],
  },
  rescue: {
    id: 'rescue',
    title: '归乡 · 重建之始',
    ctaLabel: '护送回村 · 回小镇',
    pages: [
      {
        id: 'rescue-page-1',
        title: '归乡 · 重建之始',
        subtitle: '营救凯旋篇',
        pageImage: comicRescuePage,
        nextLabel: '护送回村 · 回小镇',
        panels: [
          {
            id: 'rescue-1-p1',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 30.2%, 0% 37.2%)',
            bubble: {
              speaker: '阿木',
              role: 'villager',
              text: '哇！魔法锁链碎掉了！谢谢你打败大蜂王救了我！',
              topPct: 2.2,
              leftPct: 30,
              maxWidthPct: 46,
              tailDir: 'down',
            },
            caption: '蜂王眩晕败退，紫色封印应声碎裂，斥候阿木欢呼着跃出木笼！',
          },
          {
            id: 'rescue-1-p2',
            clipPath: 'polygon(0% 36.6%, 100% 29.6%, 100% 57.8%, 0% 64.8%)',
            bubble: {
              speaker: '阿木',
              role: 'villager',
              text: '铁匠炉的火光还亮着！太好了，我们终于回到家园小镇啦！',
              topPct: 32.5,
              leftPct: 33,
              maxWidthPct: 44,
              tailDir: 'down',
            },
            caption: '花瓣随风飘落，战车护送阿木沿着石道凯旋回到温暖的家园广场！',
          },
          {
            id: 'rescue-1-p3',
            clipPath: 'polygon(0% 64.2%, 100% 57.2%, 100% 100%, 0% 100%)',
            bubble: {
              speaker: '阿木',
              role: 'villager',
              text: '以后小镇后勤侦察包在我身上！这把强光手电和路线图请收好！',
              topPct: 62.5,
              leftPct: 22,
              maxWidthPct: 54,
              tailDir: 'down',
            },
            caption: '回到镇口广场，阿木兴冲冲献出路线图与强光手电武器，携手重建家园！',
          },
        ],
      },
    ],
  },
};

export const NPC_AVATAR_SHEETS: Record<NpcId, NpcAvatarSpec> = {
  npc_scout: { url: npcSheetWitch1, cols: 2, rows: 2, col: 0, row: 0 },
  npc_forager: { url: npcSheetWitch1, cols: 2, rows: 2, col: 1, row: 0 },
  npc_cook: { url: npcSheetWitch1, cols: 2, rows: 2, col: 0, row: 1 },
  npc_tinker: { url: npcSheetWitch1, cols: 2, rows: 2, col: 1, row: 1 },
  npc_medic: { url: npcSheetWitch2, cols: 2, rows: 2, col: 0, row: 0 },
  npc_sentry: { url: npcSheetWitch2, cols: 2, rows: 2, col: 1, row: 0 },
  npc_diver: { url: npcSheetWitch2, cols: 2, rows: 2, col: 0, row: 1 },
  npc_pearl: { url: npcSheetWitch2, cols: 2, rows: 2, col: 1, row: 1 },
  npc_archaeologist: { url: npcSheetWitch3, cols: 2, rows: 2, col: 0, row: 0 },
  npc_guardian: { url: npcSheetWitch3, cols: 2, rows: 2, col: 1, row: 0 },
  npc_alchemist: { url: npcSheetWitch3, cols: 2, rows: 2, col: 0, row: 1 },
  npc_artisan: { url: npcSheetWitch3, cols: 2, rows: 2, col: 1, row: 1 },
  npc_oracle: { url: npcSheetWitch4, cols: 2, rows: 1, col: 0, row: 0 },
  npc_pharaoh: { url: npcSheetWitch4, cols: 2, rows: 1, col: 1, row: 0 },
};

export const NPC_HEAD_AVATAR_SHEETS: Record<
  NpcId,
  NpcAvatarSpec & { headCropRatio?: number }
> = {
  npc_scout: { url: npcHeadSheet1, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_forager: { url: npcHeadSheet1, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_cook: { url: npcHeadSheet1, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 0.68 },
  npc_tinker: { url: npcHeadSheet1, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 0.7 },
  npc_medic: { url: npcHeadSheet2, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_sentry: { url: npcHeadSheet2, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_diver: { url: npcHeadSheet2, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 0.7 },
  npc_pearl: { url: npcHeadSheet2, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 0.68 },
  npc_archaeologist: { url: npcHeadSheet3, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_guardian: { url: npcHeadSheet3, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_alchemist: { url: npcHeadSheet3, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 1 },
  npc_artisan: { url: npcHeadSheet3, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 1 },
  npc_oracle: { url: npcHeadSheet4, cols: 2, rows: 1, col: 0, row: 0, headCropRatio: 0.72 },
  npc_pharaoh: { url: npcHeadSheet4, cols: 2, rows: 1, col: 1, row: 0, headCropRatio: 0.7 },
};

export const MAX_HERO_LEVEL = 25;

export const HERO_CLASSES: Record<HeroClassId, HeroClassConfig> = {
  gun: {
    id: 'gun',
    name: '艾琳',
    title: '黎明守望者 · 艾琳',
    squadName: '黎明守望小队',
    rarityLabel: 'SSR',
    subtitle: '全能火力与致命会心专精',
    unlockStage: 0,
    unlockGems: 0,
    accentColor: '#38bdf8',
    badgeGradient: 'from-sky-500 to-blue-600',
    description: '身穿战术蓝甲、经验丰富的先锋队长。能驾驭任意武器并赋予全队稳定的攻击力、暴击与多弹道齐射加成。',
    chibiQuote: '所有装备已就位，瞄准防线前方全弹发射！',
    baseAtk: 140,
    baseHp: 1120,
    baseCritPct: 10,
    affixes: [
      {
        id: 'gun_atk',
        name: '战术火力统御',
        shortTag: '全武器伤害',
        unlockBreakthrough: 0,
        color: '#38bdf8',
        describe: (lv, bt) => {
          const pct = Math.round(12 + Math.max(0, lv - 1) * 2.5 + bt * 8);
          return `出阵期间，所有已装备武器的攻击伤害提高 +${pct}%`;
        },
        effectTag: (lv, bt) => `伤害 +${Math.round(12 + Math.max(0, lv - 1) * 2.5 + bt * 8)}%`,
      },
      {
        id: 'gun_crit',
        name: '致命弱点校准',
        shortTag: '暴击与暴伤',
        unlockBreakthrough: 1,
        color: '#f59e0b',
        describe: (lv, bt) => {
          const cPct = Math.round(8 + Math.max(0, lv - 1) * 0.8 + bt * 4);
          const dPct = Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 15);
          return `所有武器暴击率 +${cPct}%，暴击伤害额外提升 +${dPct}%`;
        },
        effectTag: (lv, bt) => `暴击 +${Math.round(8 + Math.max(0, lv - 1) * 0.8 + bt * 4)}%`,
      },
      {
        id: 'gun_barrage',
        name: '超载齐射协议',
        shortTag: '主槽弹道与穿透',
        unlockBreakthrough: 2,
        color: '#c084fc',
        describe: (lv, bt) => {
          const streams = bt >= 3 || lv >= 18 ? 2 : 1;
          const pierce = 1 + (bt >= 3 ? 1 : 0);
          return `1号位武器额外增加 +${streams} 道齐射弹道，全武器穿透目标 +${pierce}`;
        },
        effectTag: (lv, bt) => `弹道 +${bt >= 3 || lv >= 18 ? 2 : 1}`,
      },
    ],
  },
  magic: {
    id: 'magic',
    name: '菲娜',
    title: '星穹秘法师 · 菲娜',
    squadName: '秘法共鸣团',
    rarityLabel: 'SSR',
    subtitle: '急速施法与冰火双系附魔',
    unlockStage: 10,
    unlockGems: 0,
    accentColor: '#c084fc',
    badgeGradient: 'from-purple-500 to-fuchsia-600',
    description: '精通星穹魔导秘术的少女法师。无论搭配何种武器，都能大幅缩短攻速冷却并为攻击附加灼烧与冰霜减速。',
    chibiQuote: '元素共鸣完毕，让冰火风暴席卷整条石桥吧！',
    baseAtk: 132,
    baseHp: 1050,
    baseCritPct: 9,
    affixes: [
      {
        id: 'magic_haste',
        name: '奥术急速咏唱',
        shortTag: '全武器攻速',
        unlockBreakthrough: 0,
        color: '#c084fc',
        describe: (lv, bt) => {
          const pct = Math.round(14 + Math.max(0, lv - 1) * 2 + bt * 7);
          return `缩短所有武器射击冷却，全队攻击频率提高 +${pct}%`;
        },
        effectTag: (lv, bt) => `攻速 +${Math.round(14 + Math.max(0, lv - 1) * 2 + bt * 7)}%`,
      },
      {
        id: 'magic_burn',
        name: '炽焰魔纹附魔',
        shortTag: '命中持续灼烧',
        unlockBreakthrough: 1,
        color: '#fb923c',
        describe: (lv, bt) => {
          const pct = Math.round(18 + Math.max(0, lv - 1) * 2 + bt * 8);
          return `任意武器命中敌人时附加「炽焰灼烧」，每秒造成命中伤害 ${pct}% 的火焰伤害`;
        },
        effectTag: (lv, bt) => `灼烧 ${Math.round(18 + Math.max(0, lv - 1) * 2 + bt * 8)}%`,
      },
      {
        id: 'magic_frost',
        name: '极寒时间领域',
        shortTag: '命中冰缓控场',
        unlockBreakthrough: 2,
        color: '#38bdf8',
        describe: (lv, bt) => {
          const pct = Math.min(48, Math.round(22 + Math.max(0, lv - 1) * 1 + bt * 6));
          return `所有武器命中目标时触发冰霜迟缓，降低怪物 ${pct}% 移动速度持续 2.2 秒`;
        },
        effectTag: (lv, bt) => `减速 ${Math.min(48, Math.round(22 + Math.max(0, lv - 1) * 1 + bt * 6))}%`,
      },
    ],
  },
  bow: {
    id: 'bow',
    name: '羽汐',
    title: '疾风游侠 · 羽汐',
    squadName: '苍穹斥候队',
    rarityLabel: 'SSR',
    subtitle: '贯穿疾射与战地续航收割',
    unlockStage: 15,
    unlockGems: 0,
    accentColor: '#4ade80',
    badgeGradient: 'from-emerald-500 to-teal-600',
    description: '身姿矫健的林间游侠。可指挥任何武器打出高速穿刺与收割回血效果，逆风局中更能激发狂暴伤害。',
    chibiQuote: '屏息凝神，每一发攻击都将贯穿整支怪潮！',
    baseAtk: 138,
    baseHp: 1080,
    baseCritPct: 12,
    affixes: [
      {
        id: 'bow_pierce',
        name: '疾风贯穿印记',
        shortTag: '穿透与弹速',
        unlockBreakthrough: 0,
        color: '#4ade80',
        describe: (lv, bt) => {
          const pierce = 1 + (bt >= 2 || lv >= 12 ? 1 : 0);
          const spd = Math.round(15 + Math.max(0, lv - 1) * 2 + bt * 6);
          return `所有直飞武器穿透 +${pierce}，弹道飞行速度提升 +${spd}%`;
        },
        effectTag: (lv, bt) => `穿透 +${1 + (bt >= 2 || lv >= 12 ? 1 : 0)}`,
      },
      {
        id: 'bow_siphon',
        name: '猎手生机汲取',
        shortTag: '击杀修墙+暴击',
        unlockBreakthrough: 1,
        color: '#22d3ee',
        describe: (lv, bt) => {
          const heal = Math.round(4 + Math.max(0, lv - 1) * 0.6 + bt * 3);
          const crit = Math.round(6 + bt * 3);
          return `全武器暴击率 +${crit}%，每击退一名怪物恢复防线 ${heal} 点耐久值`;
        },
        effectTag: (lv, bt) => `击杀回血 +${Math.round(4 + Math.max(0, lv - 1) * 0.6 + bt * 3)}`,
      },
      {
        id: 'bow_berserk',
        name: '绝境狙杀本能',
        shortTag: '低血量爆发',
        unlockBreakthrough: 2,
        color: '#f43f5e',
        describe: (lv, bt) => {
          const pct = Math.round(28 + Math.max(0, lv - 1) * 2.5 + bt * 12);
          return `当防线耐久低于 65% 时，全队武器伤害额外激增 +${pct}%`;
        },
        effectTag: (lv, bt) => `逆境伤害 +${Math.round(28 + Math.max(0, lv - 1) * 2.5 + bt * 12)}%`,
      },
    ],
  },
  cannon: {
    id: 'cannon',
    name: '洛琳',
    title: '重装工程官 · 洛琳',
    squadName: '重铁壁垒部',
    rarityLabel: 'SSR',
    subtitle: '铁壁护盾、震荡击退与双倍战利',
    unlockStage: 20,
    unlockGems: 0,
    accentColor: '#fb923c',
    badgeGradient: 'from-orange-500 to-red-600',
    description: '精通战车改装与重火力防御的工程师。大幅加厚防线耐久、强化击退与木箱破坏力，并提升战后金币材料掉落。',
    chibiQuote: '护甲已焊死，把怪物轰出防线外还能顺手捞战利品！',
    baseAtk: 130,
    baseHp: 1380,
    baseCritPct: 8,
    affixes: [
      {
        id: 'cannon_fortify',
        name: '复合装甲防线',
        shortTag: '防线耐久上限',
        unlockBreakthrough: 0,
        color: '#fb923c',
        describe: (lv, bt) => {
          const hp = Math.round(240 + Math.max(0, lv - 1) * 45 + bt * 150);
          return `战车木栅防线最大耐久值额外增加 +${hp} 点，大幅提高容错率`;
        },
        effectTag: (lv, bt) => `耐久 +${Math.round(240 + Math.max(0, lv - 1) * 45 + bt * 150)}`,
      },
      {
        id: 'cannon_impact',
        name: '重锤震荡破箱',
        shortTag: '击退与拆箱伤害',
        unlockBreakthrough: 1,
        color: '#facc15',
        describe: (lv, bt) => {
          const kb = Math.round(30 + Math.max(0, lv - 1) * 3 + bt * 15);
          const cratePct = Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 12);
          return `全武器击退距离提升 +${kb}%，对战术补给木箱的伤害提高 +${cratePct}%`;
        },
        effectTag: (lv, bt) => `破箱 +${Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 12)}%`,
      },
      {
        id: 'cannon_bounty',
        name: '战利品回收改装',
        shortTag: '金币与材料爆率',
        unlockBreakthrough: 2,
        color: '#34d399',
        describe: (lv, bt) => {
          const lootPct = Math.round(20 + Math.max(0, lv - 1) * 1.5 + bt * 10);
          return `战斗结算时，金币收益与各品阶武器材料掉落额外提升 +${lootPct}%`;
        },
        effectTag: (lv, bt) => `战利 +${Math.round(20 + Math.max(0, lv - 1) * 1.5 + bt * 10)}%`,
      },
    ],
  },
};

export const HERO_CLASS_ORDER: HeroClassId[] = ['gun', 'magic', 'bow', 'cannon'];

export const HERO_DEFAULT_WEAPONS: Record<HeroClassId, HeroId> = {
  gun: 'bullet',
  magic: 'fireman',
  bow: 'needle',
  cannon: 'poop',
};

export const DEFAULT_WEAPON_IDS: HeroId[] = ['bullet', 'fireman', 'needle', 'poop'];

export function getHeroDefaultWeapon(heroClassId: HeroClassId): HeroId {
  return HERO_DEFAULT_WEAPONS[heroClassId] || 'bullet';
}

export function isDefaultHeroWeapon(weaponId: HeroId): boolean {
  return DEFAULT_WEAPON_IDS.includes(weaponId);
}

export function getHeroClassForDefaultWeapon(weaponId: HeroId): HeroClassId | null {
  for (const cid of HERO_CLASS_ORDER) {
    if (HERO_DEFAULT_WEAPONS[cid] === weaponId) return cid;
  }
  return null;
}

export const MATERIAL_TIERS: Record<MaterialTier, MaterialConfig> = {
  green: {
    id: 'green',
    name: '精铁零件',
    shortName: '绿材',
    tierIndex: 1,
    color: '#4ade80',
    borderColor: '#16a34a',
    bgGradient: 'from-emerald-500 to-green-700',
    dropDesc: '1~4级武器强化基础材料（全关卡战斗掉落）',
  },
  blue: {
    id: 'blue',
    name: '秘银核心',
    shortName: '蓝材',
    tierIndex: 2,
    color: '#38bdf8',
    borderColor: '#0284c7',
    bgGradient: 'from-sky-400 to-blue-700',
    dropDesc: '5~9级武器强化与突破 I 阶材料（第3关起掉落）',
  },
  purple: {
    id: 'purple',
    name: '星辉晶核',
    shortName: '紫材',
    tierIndex: 3,
    color: '#c084fc',
    borderColor: '#9333ea',
    bgGradient: 'from-purple-400 to-violet-700',
    dropDesc: '10~14级武器强化与突破 II 阶材料（第6关起掉落）',
  },
  gold: {
    id: 'gold',
    name: '神铸圣晶',
    shortName: '金材',
    tierIndex: 4,
    color: '#facc15',
    borderColor: '#d97706',
    bgGradient: 'from-amber-300 to-orange-600',
    dropDesc: '15级以上武器强化与突破 III 阶材料（第10关起掉落）',
  },
};

export const MATERIAL_TIER_ORDER: MaterialTier[] = ['green', 'blue', 'purple', 'gold'];

/**
 * 强化材料统一倍率：强化/突破消耗、新手引导发放、矿洞每趟携带上限与通关保底同比放大 3 倍。
 * 矿洞「单层掉落」按 1 倍配置（见 MINE_ACTIVITY_TIERS.dropPool / MINE_MONSTERS.dropAmount）：
 * 单趟材料总量 = 层数 × 单层掉落，层数拉长 3 倍后单趟总量与 3 倍化前挖 2 层持平。
 * 金币与勘探点不受影响。
 */
export const MATERIAL_ECONOMY_MULTIPLIER = 3;
const scaledMat = (amount: number): number =>
  Math.max(0, Math.round(amount * MATERIAL_ECONOMY_MULTIPLIER));

export const BREAKTHROUGH_LEVELS = [5, 10, 15] as const;
export const MAX_WEAPON_LEVEL = 25;

export const HEROES: Record<HeroId, HeroConfig> = {
  bullet: {
    id: 'bullet',
    name: '子弹',
    rarity: 'common',
    role: '基础武器 · 单体直线速射',
    description: '标准标配铜壳子弹，射速稳定，命中首个敌人即引爆，适合任意英雄装配作为主输出。',
    attackSummary: '直线单发子弹 · 无穿透',
    upgradeSummary: '升级提高基础伤害；突破解锁更高等级上限',
    unlockNote: '艾琳默认自带武器（随艾琳升级同步强化）',
    weaponName: '连发铜弹',
    baseDamage: 28,
    fireIntervalMs: 310,
    projectileSpeed: 700,
    accentColor: '#eab308',
    unlockGems: 0,
    upgradeBaseCoins: 40,
    canStarter: true,
  },
  wukong: {
    id: 'wukong',
    name: '金箍棒',
    rarity: 'common',
    role: '重装武器 · 定点旋风范围持续',
    description: '向前方目标点投掷旋转金箍棒，到达目标位置后悬停旋转，对圆形范围内所有敌人间隔造成持续伤害。',
    attackSummary: '飞出悬停旋转 · 范围持续伤害',
    upgradeSummary: '升级提升旋风冲击伤害；突破解放高阶面板上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '如意金箍棒',
    baseDamage: 24,
    fireIntervalMs: 1350,
    projectileSpeed: 460,
    accentColor: '#f59e0b',
    unlockGems: 0,
    upgradeBaseCoins: 55,
    canStarter: false,
  },
  needle: {
    id: 'needle',
    name: '针',
    rarity: 'common',
    role: '穿刺武器 · 高穿透穿刺飞针',
    description: '牵引红线发射高速银针，自带多目标直线穿透与精准收割能力。',
    attackSummary: '高速直线穿刺 · 穿透多名敌人',
    upgradeSummary: '升级提升飞针伤害；突破解锁高阶伤害加成',
    unlockNote: '羽汐默认自带武器（随羽汐升级同步强化）',
    weaponName: '红线银针',
    baseDamage: 24,
    fireIntervalMs: 280,
    projectileSpeed: 840,
    accentColor: '#ef4444',
    unlockGems: 0,
    upgradeBaseCoins: 50,
    canStarter: true,
  },
  flashlight: {
    id: 'flashlight',
    name: '手电筒',
    rarity: 'common',
    role: '战术武器 · 前方扇形持续照射',
    description: '向前方照亮一片扇形强光光束区域，对处于扇形照射范围内的所有敌人造成高频率范围光束伤害。',
    attackSummary: '扇形光束照射 · 范围内群体伤害',
    upgradeSummary: '升级提升光束伤害；突破提高等级与面板倍率',
    unlockNote: '第1关营救阿木获赠',
    weaponName: '强光射线',
    baseDamage: 26,
    fireIntervalMs: 480,
    projectileSpeed: 600,
    accentColor: '#38bdf8',
    unlockGems: 0,
    upgradeBaseCoins: 50,
    canStarter: false,
  },
  poop: {
    id: 'poop',
    name: '便便',
    rarity: 'common',
    role: '控场武器 · 落地臭雾减速腐蚀',
    description: '向前抛掷粘稠便便团，命中敌人后溅开一滩恶臭沼泽，持续减速并腐蚀踩中其中的敌军。',
    attackSummary: '抛掷爆裂 · 生成臭雾减速毒区',
    upgradeSummary: '升级提高腐毒伤害；突破解锁更高强化上限',
    unlockNote: '洛林默认自带武器（随洛林升级同步强化）',
    weaponName: '臭臭炸弹',
    baseDamage: 24,
    fireIntervalMs: 740,
    projectileSpeed: 510,
    accentColor: '#92400e',
    unlockGems: 0,
    upgradeBaseCoins: 45,
    canStarter: false,
  },
  fireman: {
    id: 'fireman',
    name: '小火人',
    rarity: 'uncommon',
    role: '火焰武器 · 烈焰灼烧持续点燃',
    description: '放出跃动前进的小火人精灵，撞击敌人后引发火焰溅射并附带持续燃烧掉血效果。',
    attackSummary: '火焰弹冲撞 · 点燃目标持续灼烧',
    upgradeSummary: '升级提升火焰爆发伤害；突破解锁高阶上限',
    unlockNote: '菲娜默认自带武器（随菲娜升级同步强化）',
    weaponName: '炽焰小火人',
    baseDamage: 30,
    fireIntervalMs: 520,
    projectileSpeed: 580,
    accentColor: '#f97316',
    unlockGems: 0,
    upgradeBaseCoins: 55,
    canStarter: true,
  },
  pea: {
    id: 'pea',
    name: '豌豆',
    rarity: 'uncommon',
    role: '连射武器 · 极速连射双发连弹',
    description: '连珠发射饱满翠绿豌豆炮弹，射速轻快稳定，持久压制前排怪潮。',
    attackSummary: '多发连续速射 · 稳定连发输出',
    upgradeSummary: '升级提升炮弹威力；突破提高等级上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '连发豌豆炮',
    baseDamage: 26,
    fireIntervalMs: 360,
    projectileSpeed: 740,
    accentColor: '#65a30d',
    unlockGems: 0,
    upgradeBaseCoins: 55,
    canStarter: true,
  },
  sausage: {
    id: 'sausage',
    name: '香肠',
    rarity: 'uncommon',
    role: '穿刺武器 · 重磅穿刺击退',
    description: '发射粗大烤香肠飞弹，自带多目标穿刺与击退效果，有效推开逼近护栏的近战怪。',
    attackSummary: '穿刺多名敌人 · 附带击退效果',
    upgradeSummary: '升级提升穿透伤害；突破解锁高阶强化上限',
    unlockNote: '第2关营救小艾获赠',
    weaponName: '霸王烤肠',
    baseDamage: 36,
    fireIntervalMs: 540,
    projectileSpeed: 640,
    accentColor: '#dc2626',
    unlockGems: 0,
    upgradeBaseCoins: 60,
    canStarter: false,
  },
  laserbeam: {
    id: 'laserbeam',
    name: '激光束',
    rarity: 'uncommon',
    role: '射线武器 · 贯穿激光瞬发直穿',
    description: '瞬发一道高能青色激光射线直通战场尽头，光束路径上的所有敌人与木箱都会同时受到贯穿伤害。',
    attackSummary: '全纵深瞬间激光 · 整列全穿透',
    upgradeSummary: '升级提升激光破坏力；突破提升面板伤害倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '脉冲激光束',
    baseDamage: 38,
    fireIntervalMs: 680,
    projectileSpeed: 900,
    accentColor: '#06b6d4',
    unlockGems: 0,
    upgradeBaseCoins: 65,
    canStarter: false,
  },
  fan: {
    id: 'fan',
    name: '电风扇',
    rarity: 'epic',
    role: '控场武器 · 强风吹退扇形控场',
    description: '向前吹出强劲螺旋飓风波，大范围击退前方怪潮并短暂减速，为输出争取充裕时间。',
    attackSummary: '宽幅强风冲击 · 群体大幅击退',
    upgradeSummary: '升级提高风压伤害；突破解放高阶上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '旋风强力扇',
    baseDamage: 28,
    fireIntervalMs: 760,
    projectileSpeed: 520,
    accentColor: '#94a3b8',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  icicle: {
    id: 'icicle',
    name: '冰锥',
    rarity: 'epic',
    role: '冰霜武器 · 扇形齐射穿透冰缓',
    description: '向前方扇形齐射数枚锋利冰锥，穿透敌人并施加45%极寒减速，冻结整片怪群推进节奏。',
    attackSummary: '多发冰锥扇射 · 穿透+45%减速',
    upgradeSummary: '升级提升寒冰穿刺伤害；突破解锁更高阶上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '极寒冰锥阵',
    baseDamage: 27,
    fireIntervalMs: 540,
    projectileSpeed: 760,
    accentColor: '#7dd3fc',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  tornado: {
    id: 'tornado',
    name: '龙卷风',
    rarity: 'epic',
    role: '聚怪武器 · 游走旋风牵引绞杀',
    description: '召唤一股呼啸游走的龙卷风席卷道路，持续将周围怪物吸向风眼并打出高频绞杀伤害。',
    attackSummary: '游走涡流旋风 · 聚怪牵引+多段绞杀',
    upgradeSummary: '升级提升风眼绞杀伤害；突破解锁更高面板倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '狂暴龙卷风',
    baseDamage: 24,
    fireIntervalMs: 1450,
    projectileSpeed: 280,
    accentColor: '#cbd5e1',
    unlockGems: 0,
    upgradeBaseCoins: 85,
    canStarter: false,
  },
  icetea: {
    id: 'icetea',
    name: '冰茶',
    rarity: 'epic',
    role: '领域武器 · 超远冰池强力控场',
    description: '远投冰镇红茶瓶碎裂铺开超大面积寒冰领域，对领域内所有敌人造成持续冰冻伤害与50%强减速。',
    attackSummary: '超远冰茶炸裂 · 大范围冰域持续减速',
    upgradeSummary: '升级提高冰域冻伤；突破解锁更高强化上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '极冰红茶爆弹',
    baseDamage: 28,
    fireIntervalMs: 820,
    projectileSpeed: 560,
    accentColor: '#d97706',
    unlockGems: 60,
    upgradeBaseCoins: 85,
    canStarter: false,
  },
  paperplane: {
    id: 'paperplane',
    name: '纸飞机',
    rarity: 'epic',
    role: '穿梭武器 · 曲线滑翔多重穿透',
    description: '放飞轻盈银色纸飞机沿灵动曲线滑翔穿梭，高速连续穿透多名敌人后飞离战场。',
    attackSummary: 'S形曲线滑翔 · 高速多目标穿透',
    upgradeSummary: '升级提升滑翔切割伤害；突破提升伤害上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '疾风纸飞机',
    baseDamage: 32,
    fireIntervalMs: 490,
    projectileSpeed: 680,
    accentColor: '#e2e8f0',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  battery: {
    id: 'battery',
    name: '电池',
    rarity: 'epic',
    role: '感电武器 · 高压脉冲范围感电',
    description: '发射高能电池弹命中后释放环形电磁脉冲震荡，对周围所有敌军打出范围感电爆发伤害。',
    attackSummary: '命中引爆电磁环 · 群体感电冲击',
    upgradeSummary: '升级提升感电脉冲伤害；突破解放等级上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '超载电池弹',
    baseDamage: 42,
    fireIntervalMs: 600,
    projectileSpeed: 640,
    accentColor: '#eab308',
    unlockGems: 0,
    upgradeBaseCoins: 85,
    canStarter: false,
  },
  banana: {
    id: 'banana',
    name: '香蕉',
    rarity: 'epic',
    role: '回旋武器 · 弧线回旋滑倒减速',
    description: '掷出旋转大香蕉沿弧线飞出再回旋返回战车，命中敌人使其打滑减速并受到往返双段伤害。',
    attackSummary: '香蕉回旋两段伤害 · 命中打滑减速',
    upgradeSummary: '升级提升回旋爆发；突破解放更高面板',
    unlockNote: '武器抽卡解锁',
    weaponName: '滑稽回旋蕉',
    baseDamage: 34,
    fireIntervalMs: 560,
    projectileSpeed: 610,
    accentColor: '#facc15',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  tianlong: {
    id: 'tianlong',
    name: '大威天龙',
    rarity: 'epic',
    role: '贯穿武器 · 金龙破阵全列贯穿',
    description: '召唤金色神龙呼啸升腾冲锋，所过之处碾压贯穿整排怪物并迸发金色符文冲击。',
    attackSummary: '金龙直线咆哮冲锋 · 宽幅全贯穿',
    upgradeSummary: '升级提升神龙爆发力；突破解锁高阶伤害加成',
    unlockNote: '武器抽卡解锁',
    weaponName: '大威天龙诀',
    baseDamage: 54,
    fireIntervalMs: 780,
    projectileSpeed: 720,
    accentColor: '#f59e0b',
    unlockGems: 0,
    upgradeBaseCoins: 95,
    canStarter: false,
  },
  basketball: {
    id: 'basketball',
    name: '篮球',
    rarity: 'epic',
    role: '弹射武器 · 弹跳灌篮连续弹射',
    description: '轰出弹性十足的极速篮球，在边界与敌人之间连续高速弹射多次，越狭窄的怪群弹跳越爽快。',
    attackSummary: '敌群与边界连环弹射 · 多次碰撞伤害',
    upgradeSummary: '升级提升重扣冲击；突破解放高阶面板上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '旋风灌篮弹',
    baseDamage: 38,
    fireIntervalMs: 550,
    projectileSpeed: 640,
    accentColor: '#ea580c',
    unlockGems: 0,
    upgradeBaseCoins: 85,
    canStarter: false,
  },
  monstereye: {
    id: 'monstereye',
    name: '怪兽之眼',
    rarity: 'epic',
    role: '追踪武器 · 锁定追踪灵能爆破',
    description: '发射诡异的怪兽魔眼能量球自动锁定追击目标，命中后炸开一圈紫红灵能震荡波。',
    attackSummary: '自动追踪索敌 · 命中范围灵能爆破',
    upgradeSummary: '升级提升灵能震荡伤害；突破解放高等级上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '凝视魔眼球',
    baseDamage: 44,
    fireIntervalMs: 590,
    projectileSpeed: 620,
    accentColor: '#a855f7',
    unlockGems: 0,
    upgradeBaseCoins: 90,
    canStarter: false,
  },
  trieye: {
    id: 'trieye',
    name: '三眼射线',
    rarity: 'epic',
    role: '射线武器 · 三路射线扇形穿透',
    description: '同时激射左中右三道紫青高能射线贯穿三路敌阵，大范围覆盖战场清怪效率极高。',
    attackSummary: '三束高能射线齐发 · 三线穿透伤害',
    upgradeSummary: '升级提升三线射线破坏力；突破提升输出上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '神威三眼射线',
    baseDamage: 30,
    fireIntervalMs: 520,
    projectileSpeed: 860,
    accentColor: '#c084fc',
    unlockGems: 0,
    upgradeBaseCoins: 90,
    canStarter: false,
  },
  caishen: {
    id: 'caishen',
    name: '财神',
    rarity: 'rare',
    role: '散射武器 · 散射元宝额外产金',
    description: '财神炮轰出成排黄金元宝弹幕扇形散射，命中敌人有概率额外掉落局内金币加速发育。',
    attackSummary: '黄金元宝散射 · 命中额外掉金币',
    upgradeSummary: '升级提升元宝伤害；突破解锁高阶伤害倍率',
    unlockNote: '武器抽卡或新人好礼2解锁',
    weaponName: '聚宝元宝',
    baseDamage: 24,
    fireIntervalMs: 420,
    projectileSpeed: 640,
    accentColor: '#f59e0b',
    unlockGems: 120,
    upgradeBaseCoins: 70,
    canStarter: false,
  },
  sword: {
    id: 'sword',
    name: '飞剑',
    rarity: 'rare',
    role: '追踪武器 · 智能追踪直线穿透',
    description: '御剑飞出自动追踪场上最近或高血量目标的灵剑，命中后可继续贯穿前方敌人。',
    attackSummary: '自动追踪锁敌 · 贯穿伤害',
    upgradeSummary: '升级提升飞剑锋锐度；突破解放高阶上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '青冥灵剑',
    baseDamage: 40,
    fireIntervalMs: 460,
    projectileSpeed: 760,
    accentColor: '#38bdf8',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  icepalm: {
    id: 'icepalm',
    name: '冰掌',
    rarity: 'rare',
    role: '冰霜武器 · 范围冰浪减速控场',
    description: '向前拍出巨型寒冰掌气，大范围穿透敌人并施加38%持续减速，显著延缓怪潮与首领推进。',
    attackSummary: '宽幅寒冰冲击 · 穿透并减速敌人',
    upgradeSummary: '升级提升玄冰掌力；突破提升面板倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '玄冰掌劲',
    baseDamage: 32,
    fireIntervalMs: 620,
    projectileSpeed: 500,
    accentColor: '#22d3ee',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  wheel: {
    id: 'wheel',
    name: '风火轮',
    rarity: 'rare',
    role: '弹射武器 · 斜向飞轮撞墙反弹',
    description: '投掷炙热旋转的风火轮斜向切入敌阵，触碰道路两侧边界后会多次反弹并持续穿透割草。',
    attackSummary: '道路边界多次反弹 · 往返穿透切割',
    upgradeSummary: '升级提升风火切割伤害；突破解锁高阶上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '烈焰风火轮',
    baseDamage: 34,
    fireIntervalMs: 580,
    projectileSpeed: 540,
    accentColor: '#f97316',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  boomerang: {
    id: 'boomerang',
    name: '回旋镖',
    rarity: 'rare',
    role: '回旋武器 · 去程回程两段穿透',
    description: '向前掷出高速旋转的四角回旋镖，穿透敌群到达顶点后自动折返战车，打出往返两段高额伤害。',
    attackSummary: '飞出折返回收 · 往返双段穿透',
    upgradeSummary: '升级提升回旋锐利度；突破提升伤害上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '疾风回旋镖',
    baseDamage: 35,
    fireIntervalMs: 560,
    projectileSpeed: 620,
    accentColor: '#eab308',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  cleaver: {
    id: 'cleaver',
    name: '菜刀',
    rarity: 'rare',
    role: '暴击武器 · 超高暴击重劈击退',
    description: '抡出沉重旋转菜刀，拥有极高的自带暴击率与暴伤加成，命中前排重甲怪可小幅击退。',
    attackSummary: '高暴击旋转重劈 · 附带轻度击退',
    upgradeSummary: '升级提升重劈伤害；突破解放极限暴击输出',
    unlockNote: '武器抽卡解锁',
    weaponName: '霸王菜刀',
    baseDamage: 56,
    fireIntervalMs: 650,
    projectileSpeed: 560,
    accentColor: '#94a3b8',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  droplet: {
    id: 'droplet',
    name: '水滴',
    rarity: 'rare',
    role: '分裂武器 · 命中分裂四散溅射',
    description: '发射高速高压水滴弹，命中目标后瞬间爆裂分裂为四枚溅射小水珠，波及周围敌群并附带减速。',
    attackSummary: '命中分裂四枚水珠 · 范围溅射减速',
    upgradeSummary: '升级提升高压溅射伤害；突破提升伤害倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '高压水滴',
    baseDamage: 34,
    fireIntervalMs: 430,
    projectileSpeed: 670,
    accentColor: '#0ea5e9',
    unlockGems: 0,
    upgradeBaseCoins: 75,
    canStarter: false,
  },
  fist: {
    id: 'fist',
    name: '拳头',
    rarity: 'rare',
    role: '击退武器 · 强力击退震荡冲击',
    description: '轰出烈焰重拳冲击，对前排怪物造成高额物理爆发并将怪物大幅向后击退，守护木栅防线。',
    attackSummary: '大威力重拳爆破 · 强力击退前排',
    upgradeSummary: '升级提升破甲重拳伤害；突破提升伤害上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '烈焰铁拳',
    baseDamage: 54,
    fireIntervalMs: 660,
    projectileSpeed: 590,
    accentColor: '#ea580c',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  capsule: {
    id: 'capsule',
    name: '胶囊',
    rarity: 'rare',
    role: '毒雾武器 · 落地毒雾持续腐蚀',
    description: '投出高能生化胶囊，命中目标后碎裂铺开一片腐蚀毒区，持续对踩入其中的敌人造成多段毒伤。',
    attackSummary: '命中生成毒雾区 · 持续范围腐蚀',
    upgradeSummary: '升级提升腐蚀毒伤；突破提升伤害倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '生化毒囊',
    baseDamage: 26,
    fireIntervalMs: 780,
    projectileSpeed: 520,
    accentColor: '#22c55e',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  plug: {
    id: 'plug',
    name: '插头',
    rarity: 'rare',
    role: '雷电武器 · 连锁闪电群怪弹跳',
    description: '发射高压电弧插头，命中目标后释放连锁闪电在周围多名敌人之间跳跃传导，专治密集怪群。',
    attackSummary: '高压电弧连锁 · 自动弹跳多目标',
    upgradeSummary: '升级提升雷霆电弧伤害；突破提升伤害倍率',
    unlockNote: '武器抽卡解锁',
    weaponName: '雷霆插头',
    baseDamage: 36,
    fireIntervalMs: 500,
    projectileSpeed: 740,
    accentColor: '#38bdf8',
    unlockGems: 0,
    upgradeBaseCoins: 80,
    canStarter: false,
  },
  wanbing: {
    id: 'wanbing',
    name: '万兵决',
    rarity: 'mythic',
    role: '神话武器 · T0 万剑齐发高频穿透',
    description: '召唤海量幻化飞剑阵列高频连射，多道剑气同时直线穿透全屏怪潮，清场效率与输出上限极高。',
    attackSummary: '多剑齐发高频连射 · 强力直线穿透',
    upgradeSummary: '升级提升万兵剑气伤害；突破大幅拔高输出上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '万兵剑阵',
    baseDamage: 34,
    fireIntervalMs: 260,
    projectileSpeed: 860,
    accentColor: '#fb7185',
    unlockGems: 0,
    upgradeBaseCoins: 110,
    canStarter: false,
  },
  relic: {
    id: 'relic',
    name: '圣器',
    rarity: 'mythic',
    role: '神话武器 · 天降裁决百分比伤害',
    description: '发射天基瞄准信标锁定血量最高的首领降下神圣裁决光柱，造成巨额爆发与额外百分比生命伤害。',
    attackSummary: '天降裁决光柱 · 锁定Boss百分比伤害',
    upgradeSummary: '升级提升圣光爆发；突破解锁更高神圣伤害',
    unlockNote: '武器抽卡解锁',
    weaponName: '圣光裁决',
    baseDamage: 78,
    fireIntervalMs: 920,
    projectileSpeed: 900,
    accentColor: '#60a5fa',
    unlockGems: 0,
    upgradeBaseCoins: 115,
    canStarter: false,
  },
  vine: {
    id: 'vine',
    name: '藤蔓',
    rarity: 'mythic',
    role: '神话武器 · 横扫缠绕击退控场',
    description: '激射出大范围带刺森林藤蔓横扫，击退敌军并施加45%缠绕减速效果，Boss也难以前进半步。',
    attackSummary: '大范围藤蔓横扫 · 强力击退+缠绕减速',
    upgradeSummary: '升级提升荆棘绞杀；突破提升伤害上限',
    unlockNote: '武器抽卡解锁',
    weaponName: '荆棘狂蔓',
    baseDamage: 48,
    fireIntervalMs: 740,
    projectileSpeed: 650,
    accentColor: '#4ade80',
    unlockGems: 0,
    upgradeBaseCoins: 110,
    canStarter: false,
  },
  dragon: {
    id: 'dragon',
    name: '魔龙',
    rarity: 'mythic',
    role: '神话武器 · 龙焰吐息灼烧清屏',
    description: '召唤魔龙喷吐赤红扇形龙息横扫战场，造成大范围爆发灼伤并点燃敌人持续掉血。',
    attackSummary: '魔龙赤焰横扫 · 范围爆发+持续灼烧',
    upgradeSummary: '升级提升毁灭龙息；突破解锁更高灼炎威力',
    unlockNote: '武器抽卡解锁',
    weaponName: '灭世龙息',
    baseDamage: 54,
    fireIntervalMs: 680,
    projectileSpeed: 640,
    accentColor: '#ef4444',
    unlockGems: 0,
    upgradeBaseCoins: 115,
    canStarter: false,
  },
  luckycat: {
    id: 'luckycat',
    name: '招财猫',
    rarity: 'mythic',
    role: '神话武器 · 超高爆发招财增金',
    description: '投掷蕴含巨额威力的黄金招财弹，单体爆发面板极高（无穿透），并被动提升整场战斗金币收益。',
    attackSummary: '巨额单体金球爆破 · 提升全局金币收益',
    upgradeSummary: '升级大幅提高金球爆发；突破解锁更高收益上限',
    unlockNote: '武器抽卡或一起来财活动解锁',
    weaponName: '黄金招财弹',
    baseDamage: 92,
    fireIntervalMs: 420,
    projectileSpeed: 690,
    accentColor: '#facc15',
    unlockGems: 0,
    upgradeBaseCoins: 115,
    canStarter: false,
  },
};

export const HERO_ORDER: HeroId[] = [
  'bullet',
  'wukong',
  'needle',
  'flashlight',
  'poop',
  'fireman',
  'pea',
  'sausage',
  'laserbeam',
  'fan',
  'icicle',
  'tornado',
  'icetea',
  'paperplane',
  'battery',
  'banana',
  'tianlong',
  'basketball',
  'monstereye',
  'trieye',
  'caishen',
  'sword',
  'icepalm',
  'wheel',
  'boomerang',
  'cleaver',
  'droplet',
  'fist',
  'capsule',
  'plug',
  'wanbing',
  'relic',
  'vine',
  'dragon',
  'luckycat',
];

export const EQUIPPABLE_WEAPON_ORDER: HeroId[] = HERO_ORDER.filter(
  (id) => !DEFAULT_WEAPON_IDS.includes(id)
);

export function getWeaponShardsRequired(level: number): number {
  const table = [5, 15, 35, 60, 90, 130, 180, 240, 310];
  return table[Math.min(table.length - 1, Math.max(0, level - 1))] || 310;
}

export function getWeaponUpgradeCoins(id: HeroId, level: number): number {
  const base = HEROES[id]?.upgradeBaseCoins || 50;
  return Math.round(base * (1 + (level - 1) * 0.48));
}

export function getWeaponRarityCostMultiplier(rarity: WeaponRarity): number {
  switch (rarity) {
    case 'common':
      return 1;
    case 'uncommon':
      return 1.35;
    case 'epic':
      return 1.75;
    case 'rare':
      return 2.2;
    case 'mythic':
      return 2.85;
  }
}

export function getWeaponMaxLevelForBreakthrough(rank: number): number {
  const caps = [5, 10, 15, MAX_WEAPON_LEVEL];
  return caps[Math.min(caps.length - 1, Math.max(0, rank))];
}

export function getWeaponUpgradeMaterialTier(level: number): MaterialTier {
  if (level < 5) return 'green';
  if (level < 10) return 'blue';
  if (level < 15) return 'purple';
  return 'gold';
}

export function getWeaponUpgradeCost(
  heroId: HeroId,
  level: number
): { tier: MaterialTier; amount: number; coins: number } {
  const hero = HEROES[heroId];
  const tier = getWeaponUpgradeMaterialTier(level);
  const rarityMult = getWeaponRarityCostMultiplier(hero.rarity);
  const tierLocalLvl =
    level < 5 ? level : level < 10 ? level - 4 : level < 15 ? level - 9 : level - 14;
  const baseMat = 2 + Math.floor((tierLocalLvl - 1) * 1.4);
  const amount = scaledMat(Math.max(2, Math.round(baseMat * rarityMult)));
  const coins = Math.round(getWeaponUpgradeCoins(heroId, level) * (0.85 + rarityMult * 0.15));
  return { tier, amount, coins };
}

export function getWeaponBreakthroughCost(
  heroId: HeroId,
  currentRank: number
): { tier: MaterialTier; amount: number; coins: number; nextCap: number } {
  const hero = HEROES[heroId];
  const rarityMult = getWeaponRarityCostMultiplier(hero.rarity);
  const tierList: MaterialTier[] = ['blue', 'purple', 'gold'];
  const tier = tierList[Math.min(2, Math.max(0, currentRank))];
  const baseAmount = [4, 6, 8][Math.min(2, Math.max(0, currentRank))];
  const baseCoins = [180, 420, 880][Math.min(2, Math.max(0, currentRank))];
  const amount = scaledMat(Math.max(3, Math.round(baseAmount * rarityMult)));
  const coins = Math.round(baseCoins * (0.8 + rarityMult * 0.25));
  const nextCap = getWeaponMaxLevelForBreakthrough(currentRank + 1);
  return { tier, amount, coins, nextCap };
}

export function getWeaponDamageAtLevel(
  heroId: HeroId,
  level: number,
  breakthroughRank = 0
): number {
  const hero = HEROES[heroId];
  const lvlBonus = 1 + Math.max(0, level - 1) * 0.28;
  const btBonus = 1 + Math.max(0, breakthroughRank) * 0.22;
  return Math.round(hero.baseDamage * lvlBonus * btBonus);
}

export function getHeroMaxSlotCount(
  save: Pick<
    PlayerSaveData,
    'clearedStages' | 'maxUnlockedStage' | 'weaponBreakthroughs' | 'heroCharacterBreakthroughs'
  >
): number {
  const heroBts = Object.values(save.heroCharacterBreakthroughs || {});
  const weaponBts = Object.values(save.weaponBreakthroughs || {});
  const hasBt2 =
    heroBts.some((rank) => (rank || 0) >= 2) ||
    weaponBts.some((rank) => (rank || 0) >= 2);
  if ((save.clearedStages || []).includes(6) || (save.maxUnlockedStage || 1) >= 7 || hasBt2) {
    return 4;
  }
  const hasBt1 =
    heroBts.some((rank) => (rank || 0) >= 1) ||
    weaponBts.some((rank) => (rank || 0) >= 1);
  if ((save.clearedStages || []).includes(4) || (save.maxUnlockedStage || 1) >= 5 || hasBt1) {
    return 3;
  }
  return 2;
}

export function isThirdWeaponSlotUnlocked(
  save: Pick<
    PlayerSaveData,
    'clearedStages' | 'maxUnlockedStage' | 'weaponBreakthroughs' | 'heroCharacterBreakthroughs'
  >
): boolean {
  return getHeroMaxSlotCount(save) >= 3;
}

export function getHeroMaxLevelForBreakthrough(rank: number): number {
  const caps = [5, 10, 15, MAX_HERO_LEVEL];
  return caps[Math.min(caps.length - 1, Math.max(0, rank))];
}

export function getHeroUpgradeCost(
  _heroId: HeroClassId,
  level: number
): { tier: MaterialTier; amount: number; coins: number } {
  const tier = getWeaponUpgradeMaterialTier(level);
  const tierLocalLvl =
    level < 5 ? level : level < 10 ? level - 4 : level < 15 ? level - 9 : level - 14;
  const amount = scaledMat(Math.max(2, Math.round(2 + (tierLocalLvl - 1) * 1.5)));
  const coins = Math.round(70 * (1 + Math.max(0, level - 1) * 0.42));
  return { tier, amount, coins };
}

export function getHeroBreakthroughCost(
  _heroId: HeroClassId,
  currentRank: number
): { tier: MaterialTier; amount: number; coins: number; nextCap: number } {
  const tierList: MaterialTier[] = ['blue', 'purple', 'gold'];
  const tier = tierList[Math.min(2, Math.max(0, currentRank))];
  const amount = scaledMat([5, 8, 12][Math.min(2, Math.max(0, currentRank))]);
  const coins = [220, 520, 1050][Math.min(2, Math.max(0, currentRank))];
  const nextCap = getHeroMaxLevelForBreakthrough(currentRank + 1);
  return { tier, amount, coins, nextCap };
}

export function canHeroClassUpgradeOrBreakthrough(
  save: Pick<
    PlayerSaveData,
    'unlockedHeroClasses' | 'heroCharacterLevels' | 'heroCharacterBreakthroughs' | 'materials' | 'coins'
  >,
  classId: HeroClassId
): boolean {
  if (!(save.unlockedHeroClasses || ['gun']).includes(classId)) return false;
  const lv = save.heroCharacterLevels?.[classId] || 1;
  if (lv >= MAX_HERO_LEVEL) return false;
  const bt = save.heroCharacterBreakthroughs?.[classId] || 0;
  const cap = getHeroMaxLevelForBreakthrough(bt);
  const atBtWall = lv >= cap && lv < MAX_HERO_LEVEL && bt < 3;
  const cost = atBtWall
    ? getHeroBreakthroughCost(classId, bt)
    : getHeroUpgradeCost(classId, lv);
  return (save.materials?.[cost.tier] || 0) >= cost.amount && save.coins >= cost.coins;
}

export function hasAnyHeroUpgradeAvailable(
  save: Pick<
    PlayerSaveData,
    'unlockedHeroClasses' | 'heroCharacterLevels' | 'heroCharacterBreakthroughs' | 'materials' | 'coins'
  >
): boolean {
  const unlocked = save.unlockedHeroClasses || ['gun'];
  return unlocked.some((cid) => canHeroClassUpgradeOrBreakthrough(save, cid));
}

export function canWeaponUpgradeOrBreakthrough(
  save: Pick<
    PlayerSaveData,
    'unlockedHeroes' | 'heroLevels' | 'weaponBreakthroughs' | 'materials' | 'coins'
  >,
  weaponId: HeroId
): boolean {
  if (isDefaultHeroWeapon(weaponId)) return false;
  if (!(save.unlockedHeroes || []).includes(weaponId)) return false;
  const lv = save.heroLevels?.[weaponId] || 1;
  if (lv >= MAX_WEAPON_LEVEL) return false;
  const bt = save.weaponBreakthroughs?.[weaponId] || 0;
  const cap = getWeaponMaxLevelForBreakthrough(bt);
  const atBtWall = lv >= cap && lv < MAX_WEAPON_LEVEL && bt < 3;
  const cost = atBtWall
    ? getWeaponBreakthroughCost(weaponId, bt)
    : getWeaponUpgradeCost(weaponId, lv);
  return (save.materials?.[cost.tier] || 0) >= cost.amount && save.coins >= cost.coins;
}

export function hasAnyWeaponUpgradeAvailable(
  save: Pick<
    PlayerSaveData,
    'unlockedHeroes' | 'heroLevels' | 'weaponBreakthroughs' | 'materials' | 'coins'
  >
): boolean {
  const unlocked = (save.unlockedHeroes || []).filter((wid) => !isDefaultHeroWeapon(wid));
  return unlocked.some((wid) => canWeaponUpgradeOrBreakthrough(save, wid));
}

export function getHeroAffixEffects(
  heroId: HeroClassId,
  heroLevel: number,
  btRank: number
): HeroAffixEffects {
  const lv = Math.max(1, heroLevel);
  const bt = Math.max(0, btRank);
  const effects: HeroAffixEffects = {
    damageMult: 1,
    fireRateMult: 1,
    critChanceBonus: 0,
    critDamageBonus: 0,
    extraStreamsBonus: 0,
    pierceBonus: 0,
    projSpeedMult: 1,
    burnRatio: 0,
    slowPct: 0,
    knockbackMult: 1,
    crateDamageMult: 1,
    lowHpDamageBonus: 0,
    killHeal: 0,
    maxHpBonus: 0,
    lootMult: 1,
  };

  if (heroId === 'gun') {
    effects.damageMult = 1 + (12 + (lv - 1) * 2.5 + bt * 8) / 100;
    if (bt >= 1) {
      effects.critChanceBonus = (8 + (lv - 1) * 0.8 + bt * 4) / 100;
      effects.critDamageBonus = (25 + (lv - 1) * 3 + bt * 15) / 100;
    }
    if (bt >= 2) {
      effects.extraStreamsBonus = bt >= 3 || lv >= 18 ? 2 : 1;
      effects.pierceBonus = 1 + (bt >= 3 ? 1 : 0);
    }
  } else if (heroId === 'magic') {
    effects.fireRateMult = 1 + (14 + (lv - 1) * 2 + bt * 7) / 100;
    if (bt >= 1) {
      effects.burnRatio = (18 + (lv - 1) * 2 + bt * 8) / 100;
    }
    if (bt >= 2) {
      effects.slowPct = Math.min(0.48, (22 + (lv - 1) * 1 + bt * 6) / 100);
    }
  } else if (heroId === 'bow') {
    effects.pierceBonus = 1 + (bt >= 2 || lv >= 12 ? 1 : 0);
    effects.projSpeedMult = 1 + (15 + (lv - 1) * 2 + bt * 6) / 100;
    if (bt >= 1) {
      effects.critChanceBonus = (6 + bt * 3) / 100;
      effects.killHeal = Math.round(4 + (lv - 1) * 0.6 + bt * 3);
    }
    if (bt >= 2) {
      effects.lowHpDamageBonus = (28 + (lv - 1) * 2.5 + bt * 12) / 100;
    }
  } else if (heroId === 'cannon') {
    effects.maxHpBonus = Math.round(240 + (lv - 1) * 45 + bt * 150);
    if (bt >= 1) {
      effects.knockbackMult = 1 + (30 + (lv - 1) * 3 + bt * 15) / 100;
      effects.crateDamageMult = 1 + (25 + (lv - 1) * 3 + bt * 12) / 100;
    }
    if (bt >= 2) {
      effects.lootMult = 1 + (20 + (lv - 1) * 1.5 + bt * 10) / 100;
    }
  }

  return effects;
}

export function getHeroCombatStats(
  heroId: HeroClassId,
  heroLevel: number,
  btRank: number,
  equippedWeaponIds: HeroId[],
  weaponLevels: Partial<Record<HeroId, number>>,
  weaponBts: Partial<Record<HeroId, number>>
): { atk: number; hp: number; critPct: number; combatPower: number } {
  const cfg = HERO_CLASSES[heroId] || HERO_CLASSES.gun;
  const fx = getHeroAffixEffects(heroId, heroLevel, btRank);
  const lv = Math.max(1, heroLevel);
  const bt = Math.max(0, btRank);

  const heroAtk = Math.round(cfg.baseAtk * (1 + (lv - 1) * 0.14 + bt * 0.22));
  const defaultWeaponId = getHeroDefaultWeapon(heroId);
  let weaponAtkSum = getWeaponDamageAtLevel(defaultWeaponId, lv, bt);
  equippedWeaponIds.forEach((wid) => {
    if (!HEROES[wid] || isDefaultHeroWeapon(wid)) return;
    weaponAtkSum += getWeaponDamageAtLevel(wid, weaponLevels[wid] || 1, weaponBts[wid] || 0);
  });

  const atk = Math.round((heroAtk + weaponAtkSum * 2.4) * fx.damageMult);
  const hp = Math.round(cfg.baseHp * (1 + (lv - 1) * 0.1 + bt * 0.16) + fx.maxHpBonus);
  const critPct = Math.round((cfg.baseCritPct + fx.critChanceBonus * 100) * 10) / 10;
  const combatPower = Math.round(
    atk * 1.45 * fx.fireRateMult + hp * 0.32 + critPct * 12 + (bt * 160)
  );
  return { atk, hp, critPct, combatPower };
}

export function getHeroActiveLoadout(
  save: Pick<
    PlayerSaveData,
    | 'equippedSlots'
    | 'unlockedHeroes'
    | 'clearedStages'
    | 'maxUnlockedStage'
    | 'weaponBreakthroughs'
    | 'heroCharacterBreakthroughs'
  >
): HeroId[] {
  const maxSlots = getHeroMaxSlotCount(save);
  const unlockedSet = new Set<HeroId>(
    (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id))
  );

  const rawList = Array.isArray(save.equippedSlots) ? save.equippedSlots : [];
  const unique: HeroId[] = [];
  for (const rawId of rawList) {
    const id = rawId as HeroId;
    if (HEROES[id] && !isDefaultHeroWeapon(id) && unlockedSet.has(id) && !unique.includes(id)) {
      unique.push(id);
    }
  }
  return unique.slice(0, maxSlots);
}

// 六张地图各自的独特机制：让每一段旅程都有"没见过的东西"，而非单纯堆数值。
// 地图 1 为教学区保持 mechanics 全 none；地图 2~6 逐级引入不同 Boss 技能与小怪行为。
export const MAP_MECHANICS: Record<number, MapMechanic> = {
  1: {
    bossMechanic: 'none', minionMechanic: 'none', stageModifier: 'none',
    bossSkillName: '', bossSkillDesc: '', minionTraitName: '',
  },
  2: {
    bossMechanic: 'shield', minionMechanic: 'exploder', stageModifier: 'swift',
    bossSkillName: '潮汐护盾',
    bossSkillDesc: '刺豚皇周期性展开水膜护盾，需以穿透火力击破',
    minionTraitName: '自爆刺豚',
  },
  3: {
    bossMechanic: 'revive', minionMechanic: 'burrower', stageModifier: 'armored',
    bossSkillName: '亡灵复生',
    bossSkillDesc: '法老不断唤醒阵亡的圣甲虫，优先击破本体',
    minionTraitName: '钻地圣甲虫',
  },
  4: {
    bossMechanic: 'phantom', minionMechanic: 'splitter', stageModifier: 'swarm',
    bossSkillName: '毒雾分身',
    bossSkillDesc: '暗影蜂王制造幻影分身，唯有击中真身方能造成伤害',
    minionTraitName: '分裂毒蜂',
  },
  5: {
    bossMechanic: 'reflect', minionMechanic: 'armor', stageModifier: 'elite',
    bossSkillName: '晶壳弹反',
    bossSkillDesc: '巨兽张开折射甲壳，正面攻击将被反弹',
    minionTraitName: '重甲蟹卫',
  },
  6: {
    bossMechanic: 'gauntlet', minionMechanic: 'mixed', stageModifier: 'bossrush',
    bossSkillName: '亡者车轮战',
    bossSkillDesc: '法老王轮转护盾、复生与弹反三重权能',
    minionTraitName: '王陵禁卫',
  },
};

const MAPS_BASE: MapConfig[] = [
  {
    id: 1,
    name: '1. 奇幻森林',
    subtitle: '阳光林道初阵',
    lobbyBg: GAME_IMAGES.battleForestBg,
    battleBg: GAME_IMAGES.battleForestBg,
    bgFilterClass: '',
    themeAccent: '#10b981',
    miniBossName: '蜜蜂巡逻官',
    majorBossName: '蜂王柴犬领主',
    bossType: 'bee',
    description: '第 1~5 关：难度循序渐进，前 4 关可轻松熟悉走位与击破宝箱强化战车，第 5 关迎战森林大 Boss。',
  },
  {
    id: 2,
    name: '2. 海底世界',
    subtitle: '珊瑚海道攻防',
    lobbyBg: GAME_IMAGES.battleUnderwaterBg,
    battleBg: GAME_IMAGES.battleUnderwaterBg,
    bgFilterClass: '',
    themeAccent: '#06b6d4',
    miniBossName: '铁甲刺豚队长',
    majorBossName: '深海刺豚皇',
    bossType: 'puffer',
    description: '第 6~10 关：深海怪群加快推进节奏，击破宝箱获取多重强化，第 10 关击败深海刺豚皇即可解锁「菲娜」与三阶矿具核心！',
  },
  {
    id: 3,
    name: '3. 失落沙漠',
    subtitle: '神庙石道决战',
    lobbyBg: GAME_IMAGES.battleDesertBg,
    battleBg: GAME_IMAGES.battleDesertBg,
    bgFilterClass: '',
    themeAccent: '#f59e0b',
    miniBossName: '沙暴圣甲卫',
    majorBossName: '翡翠法老木乃伊',
    bossType: 'pharaoh',
    description: '第 11~15 关：烈日古道迎战亡灵守卫，合理击破强化宝箱冲破第 15 关大 Boss 即可剧情解锁「羽汐」！',
  },
  {
    id: 4,
    name: '4. 幽暗古林',
    subtitle: '迷雾深林突围',
    lobbyBg: GAME_IMAGES.battleForestBg,
    battleBg: GAME_IMAGES.battleForestBg,
    bgFilterClass: 'hue-rotate-[38deg] saturate-125 brightness-90',
    themeAccent: '#8b5cf6',
    miniBossName: '毒刺蜂卫',
    majorBossName: '暗影蜂王皇',
    bossType: 'bee',
    description: '第 16~20 关：幽暗古林怪物护甲更高，提升英雄潜能击败第 20 关大 Boss 即可剧情解锁「洛琳」。',
  },
  {
    id: 5,
    name: '5. 深渊海沟',
    subtitle: '高压暗流防线',
    lobbyBg: GAME_IMAGES.battleUnderwaterBg,
    battleBg: GAME_IMAGES.battleUnderwaterBg,
    bgFilterClass: 'hue-rotate-[-25deg] contrast-110 brightness-85',
    themeAccent: '#3b82f6',
    miniBossName: '渊海重装蟹',
    majorBossName: '海渊巨兽领主',
    bossType: 'puffer',
    description: '第 21~25 关：深渊高压海流来袭，高密度宝箱与狂暴时钟门将是击溃第 25 关巨兽的关键。',
  },
  {
    id: 6,
    name: '6. 法老王陵',
    subtitle: '终极王座守卫',
    lobbyBg: GAME_IMAGES.battleDesertBg,
    battleBg: GAME_IMAGES.battleDesertBg,
    bgFilterClass: 'hue-rotate-[-18deg] saturate-125 contrast-105',
    themeAccent: '#ef4444',
    miniBossName: '黄金诅咒卫',
    majorBossName: '不朽大法老王',
    bossType: 'pharaoh',
    description: '第 26~30 关：最终防线挑战！第 30 关不朽大法老王拥有极强压迫力，全力武装战车迎战终局！',
  },
];

// 为每张地图注入独特机制（教学地图 1 保持全 none）
export const MAPS: MapConfig[] = MAPS_BASE.map((map) => ({
  ...map,
  mechanic: MAP_MECHANICS[map.id] || MAP_MECHANICS[1],
}));

// Build balanced 30 stages (6 maps * 5 stages) anchored at Stage 5 (+15% => 153,321 Boss HP / 2.74 mobHpMult):
// - Stage 5: Day-1 capstone (drops 蜂王核心 for T2 pickaxe)
// - Stage 10: Day-2 capstone (~299k HP + 14% tidal shield, unlocks 菲娜 & 深海晶核 for T3 pickaxe)
// - Stage 15: Breakthrough II milestone (667k HP + revive, unlocks 羽汐)
// - Stage 20: Breakthrough II cap (1,173k HP + phantom, unlocks 洛琳)
// - Stage 25 / 30: Breakthrough III / Lv25 endgame (2,185k / 3,220k HP)
const STAGE_BALANCE_PRESETS: Record<
  number,
  { bossHp: number; mobHpMult: number; crateHpMult: number; mobSpeedMult?: number; durationSec: number }
> = {
  1: { bossHp: 4800, mobHpMult: 0.42, crateHpMult: 0.42, mobSpeedMult: 0.85, durationSec: 28 },
  2: { bossHp: 11200, mobHpMult: 0.62, crateHpMult: 0.58, mobSpeedMult: 0.9, durationSec: 34 },
  3: { bossHp: 13500, mobHpMult: 0.82, crateHpMult: 0.78, mobSpeedMult: 0.95, durationSec: 40 },
  4: { bossHp: 28000, mobHpMult: 1.15, crateHpMult: 1.05, durationSec: 58 },
  5: { bossHp: 153321, mobHpMult: 2.74, crateHpMult: 1.55, durationSec: 68 },
  6: { bossHp: 170000, mobHpMult: 2.93, crateHpMult: 1.85, durationSec: 52 },
  7: { bossHp: 193000, mobHpMult: 3.22, crateHpMult: 2.1, durationSec: 56 },
  8: { bossHp: 223000, mobHpMult: 3.57, crateHpMult: 2.4, durationSec: 60 },
  9: { bossHp: 259000, mobHpMult: 3.97, crateHpMult: 2.75, durationSec: 64 },
  10: { bossHp: 299000, mobHpMult: 4.43, crateHpMult: 3.15, durationSec: 72 },
  11: { bossHp: 345000, mobHpMult: 4.77, crateHpMult: 3.4, durationSec: 54 },
  12: { bossHp: 408000, mobHpMult: 5.12, crateHpMult: 3.65, durationSec: 58 },
  13: { bossHp: 483000, mobHpMult: 5.46, crateHpMult: 3.9, durationSec: 62 },
  14: { bossHp: 569000, mobHpMult: 5.81, crateHpMult: 4.2, durationSec: 66 },
  15: { bossHp: 667000, mobHpMult: 6.33, crateHpMult: 4.55, durationSec: 72 },
  16: { bossHp: 736000, mobHpMult: 6.84, crateHpMult: 4.9, durationSec: 54 },
  17: { bossHp: 828000, mobHpMult: 7.22, crateHpMult: 5.2, durationSec: 58 },
  18: { bossHp: 932000, mobHpMult: 7.59, crateHpMult: 5.5, durationSec: 62 },
  19: { bossHp: 1047000, mobHpMult: 7.99, crateHpMult: 5.8, durationSec: 66 },
  20: { bossHp: 1173000, mobHpMult: 8.51, crateHpMult: 6.2, durationSec: 72 },
  21: { bossHp: 1311000, mobHpMult: 9.09, crateHpMult: 6.6, durationSec: 54 },
  22: { bossHp: 1484000, mobHpMult: 9.55, crateHpMult: 6.95, durationSec: 58 },
  23: { bossHp: 1691000, mobHpMult: 10.01, crateHpMult: 7.3, durationSec: 62 },
  24: { bossHp: 1921000, mobHpMult: 10.47, crateHpMult: 7.65, durationSec: 66 },
  25: { bossHp: 2185000, mobHpMult: 11.04, crateHpMult: 8.1, durationSec: 72 },
  26: { bossHp: 2358000, mobHpMult: 11.62, crateHpMult: 8.5, durationSec: 54 },
  27: { bossHp: 2553000, mobHpMult: 12.08, crateHpMult: 8.85, durationSec: 58 },
  28: { bossHp: 2760000, mobHpMult: 12.59, crateHpMult: 9.25, durationSec: 62 },
  29: { bossHp: 2979000, mobHpMult: 13.11, crateHpMult: 9.65, durationSec: 66 },
  30: { bossHp: 3220000, mobHpMult: 13.8, crateHpMult: 10.2, durationSec: 72 },
};

export const STAGES: StageConfig[] = MAPS.flatMap((map) =>
  [1, 2, 3, 4, 5].map((stageInMap) => {
    const globalStage = (map.id - 1) * 5 + stageInMap;
    const isMajorBoss = stageInMap === 5;
    const preset = STAGE_BALANCE_PRESETS[globalStage];
    const post10Idx = Math.max(1, globalStage - 10);

    const mobHpMult = preset
      ? preset.mobHpMult
      : Number((4.77 * Math.pow(1.055, post10Idx - 1) * (isMajorBoss ? 1.05 : 1)).toFixed(2));
    const mobSpeedMult =
      preset && preset.mobSpeedMult !== undefined
        ? preset.mobSpeedMult
        : Number(Math.min(1.65, 0.92 + map.id * 0.08 + stageInMap * 0.03).toFixed(2));
    const crateHpMult = preset
      ? preset.crateHpMult
      : Number((3.4 * Math.pow(1.056, post10Idx - 1) * (isMajorBoss ? 1.05 : 1)).toFixed(2));
    const bossHp = preset
      ? preset.bossHp
      : Math.round(345000 * Math.pow(1.115, post10Idx - 1) * (isMajorBoss ? 1.15 : 1));
    const durationSec = preset ? preset.durationSec : isMajorBoss ? 72 : 50 + stageInMap * 4;

    const bossName =
      globalStage === 1
        ? '翠甲独角虫 (1-1)'
        : globalStage === 2
          ? '苍蓝双角甲王 (1-2)'
          : isMajorBoss
            ? map.majorBossName
            : `${map.miniBossName} (${map.id}-${stageInMap})`;

    return {
      globalStage,
      mapId: map.id,
      stageInMap,
      isMajorBoss,
      bossName,
      durationSec,
      mobHpMult,
      mobSpeedMult,
      crateHpMult,
      bossHp,
      rewardCoins: Math.round((95 + globalStage * 20) * (isMajorBoss ? 1.9 : 1)),
      rewardGems: isMajorBoss ? 15 + map.id * 4 : 3 + Math.floor(map.id / 2),
      mechanic: map.mechanic,
    };
  })
);

export const DAILY_SHOP_ITEMS: DailyShopItem[] = [
  // Ad items (免费看广告领取)
  {
    id: 'ad_gems_pack',
    title: '看广告领钻石',
    subtitle: '观看一段简短激励视频，立刻获得 30 钻石',
    currency: 'ad',
    price: 0,
    dailyLimit: 5,
    rewardType: 'gems',
    rewardAmount: 30,
  },
  {
    id: 'ad_stamina_pack',
    title: '广告营养烤肉',
    subtitle: '免费补充 15 点体力，随时继续推进关卡',
    currency: 'ad',
    price: 0,
    dailyLimit: 3,
    rewardType: 'stamina',
    rewardAmount: 15,
  },
  {
    id: 'ad_coins_pack',
    title: '广告金库补贴',
    subtitle: '免费领取 200 金币用于强化战车',
    currency: 'ad',
    price: 0,
    dailyLimit: 3,
    rewardType: 'coins',
    rewardAmount: 200,
  },
  // Coin items (金币商品)
  {
    id: 'coin_stamina',
    title: '营地体力餐 (+15)',
    subtitle: '每日可免费领取 2 次，之后花费少量金币快速回复体力',
    currency: 'coins',
    price: 80,
    freeDailyLimit: 2,
    dailyLimit: 5,
    rewardType: 'stamina',
    rewardAmount: 15,
  },
  {
    id: 'coin_tickets',
    title: '首领试炼券 (x2)',
    subtitle: '用于开启高爆率首领试炼副本',
    currency: 'coins',
    price: 120,
    dailyLimit: 3,
    rewardType: 'tickets',
    rewardAmount: 2,
  },
  {
    id: 'coin_hero_xp',
    title: '随机英雄晋升书',
    subtitle: '使一名已解锁英雄立即提升 1 级',
    currency: 'coins',
    price: 220,
    dailyLimit: 2,
    rewardType: 'hero_upgrade',
    rewardAmount: 1,
  },
  // Gem items (钻石商品)
  {
    id: 'gem_coins_chest',
    title: '沉船大金库 (x650)',
    subtitle: '大量金币直接助力三大强化系统升级',
    currency: 'gems',
    price: 35,
    dailyLimit: 5,
    rewardType: 'coins',
    rewardAmount: 650,
  },
  {
    id: 'gem_tickets_bundle',
    title: '豪华试炼券包 (x5)',
    subtitle: '刷取金币与钻石的好帮手',
    currency: 'gems',
    price: 30,
    dailyLimit: 3,
    rewardType: 'tickets',
    rewardAmount: 5,
  },
  {
    id: 'gem_icetea_hero',
    title: '新人好礼1 · 冰茶',
    subtitle: '提前解锁超强控场武器「冰茶」（已有则转为20碎片）',
    currency: 'gems',
    price: 60,
    dailyLimit: 1,
    rewardType: 'icetea_hero',
    rewardAmount: 1,
  },
  {
    id: 'gem_caishen_hero',
    title: '新人好礼2 · 财神',
    subtitle: '解锁稀有散射掉金武器「财神」（已有则转为20碎片）',
    currency: 'gems',
    price: 120,
    dailyLimit: 1,
    rewardType: 'caishen_hero',
    rewardAmount: 1,
  },
];

export const DIAMOND_PACKS: DiamondPack[] = [
  { id: 'gem_300', amount: 300, amountLabel: '300', bonusAmount: 300, bonusLabel: '300', priceYuan: 6 },
  { id: 'gem_1500', amount: 1500, amountLabel: '1500', bonusAmount: 1500, bonusLabel: '1500', priceYuan: 30 },
  { id: 'gem_5000', amount: 5000, amountLabel: '5000', bonusAmount: 5000, bonusLabel: '5000', priceYuan: 98 },
  { id: 'gem_11000', amount: 11000, amountLabel: '1.1万', bonusAmount: 11000, bonusLabel: '1.1万', priceYuan: 198 },
  { id: 'gem_25000', amount: 25000, amountLabel: '2.5万', bonusAmount: 25000, bonusLabel: '2.5万', priceYuan: 328 },
  { id: 'gem_60000', amount: 60000, amountLabel: '6万', bonusAmount: 60000, bonusLabel: '6万', priceYuan: 648 },
];

export const COIN_PACKS: CoinPack[] = [
  { id: 'coin_pack_ad', amount: 500, amountLabel: '500', currency: 'ad', price: 0, dailyLimit: 5 },
  { id: 'coin_pack_2500', amount: 2500, amountLabel: '2500', currency: 'gems', price: 60 },
  { id: 'coin_pack_8000', amount: 8000, amountLabel: '8000', currency: 'gems', price: 180 },
];

// 每次战斗消耗 3 点体力；结合单局 ~150~400 金币+碎片收益与每日 32 点免费体力基线，
// 设定 8 分钟回复 1 点体力（24 分钟 1 局，4 小时满 30 点上限），既保障推进节奏又保留商店/家园补给价值
export const BATTLE_STAMINA_COST = 3;
export const BATTLE_FAIL_STAMINA_COST = 1;
export const STAMINA_REGEN_MINUTES = 8;
export const STAMINA_REGEN_MS = STAMINA_REGEN_MINUTES * 60 * 1000;

export const DEFAULT_SAVE: PlayerSaveData = {
  stamina: 30,
  maxStamina: 30,
  staminaLastRegenAt: 0,
  coins: 150,
  gems: 20,
  tickets: 2,
  selectedStage: 1,
  maxUnlockedStage: 1,
  clearedStages: [],
  claimedMapMilestones: {},
  heroLevels: {},
  weaponShards: {},
  unlockedHeroes: [],
  equippedSlots: [],
  activeHeroClass: 'gun',
  unlockedHeroClasses: ['gun'],
  heroCharacterLevels: {
    gun: 1,
  },
  heroCharacterBreakthroughs: {
    gun: 0,
  },
  weaponBreakthroughs: {},
  materials: {
    green: 0,
    blue: 0,
    purple: 0,
    gold: 0,
  },
  unlockedNpcs: [],
  npcLevels: {},
  npcShards: {},
  idleAssignedNpcs: [],
  idleLastClaimAt: 0,
  idleQuickUsedToday: 0,
  dailyDate: '',
  dailyShopBought: {},
  dailyAdGemsCount: 0,
  checkInCount: 0,
  lastCheckInDate: '',
  soundEnabled: true,
  musicEnabled: true,
  soundVolume: 0.85,
  musicVolume: 0.78,
  totalKills: 0,
  shopLevel: 1,
  shopExp: 0,
  firstRechargeClaimed: {},
  tutorialStep: 'INTRO_COMIC',
  tutorialUpgradedInForce: false,
  tutorialSubStep: 0,
  tutorialComicPage: 0,
  tutorialRewardClaimedSteps: [],
  unlockedFeatures: [],
  pendingFeatureUnlocks: [],
  guidedFeature: null,
  pendingNpcWelcomes: [],
  stage5LostPending: false,
  stage3VictoryGuidePending: false,
  stage2LaunchGuidePending: false,
  mineActivityUnlocked: false,
  mineActivityGuidePending: false,
  mineActivityClears: 0,
  mineActivitySelectedTier: 1,
  minePoints: 0,
  mineDeepestFloor: 0,
  mineToolLevels: { drill: 1, lamp: 1, radar: 1 },
  minePickaxeTier: 1,
  mineDailyRunsUsed: 0,
  mineBossCores: {},
};

export const MINE_STAMINA_COST = BATTLE_STAMINA_COST;

export const MINE_BOSS_CORES: Record<string, MineBossCoreConfig> = {
  stage5_bee: {
    id: 'stage5_bee',
    name: '蜂王核心',
    dropStage: 5,
    dropBossName: '蜂王柴犬领主',
    accentColor: '#38bdf8',
    desc: '击败第 5 关守关 Boss 蜂王柴犬领主掉落的共振晶核，可将矿具升阶为「精钢动力钻」。',
  },
  stage10_puffer: {
    id: 'stage10_puffer',
    name: '深海晶核',
    dropStage: 10,
    dropBossName: '深海刺豚皇',
    accentColor: '#c084fc',
    desc: '击败第 10 关大 Boss 深海刺豚皇掉落的高压能量晶核，可将矿具升阶为「秘银破壁钻」。',
  },
};

export const MINE_PICKAXE_TIERS: MinePickaxeTierConfig[] = [
  {
    tier: 1,
    name: '粗铁矿镐',
    subtitle: `每日 4 次配额 · 主产绿材精铁（蓝材≤${MATERIAL_ECONOMY_MULTIPLIER}）`,
    dailyLimit: 4,
    dropCaps: {
      green: scaledMat(3),
      blue: scaledMat(1),
      purple: 0,
      gold: 0,
    },
    guaranteedExtract: { green: scaledMat(2) },
    rewardCoins: 160,
    accentColor: '#4ade80',
  },
  {
    tier: 2,
    name: '精钢动力钻',
    subtitle: '每日 6 次配额 · 稳定高产绿材与蓝材',
    dailyLimit: 6,
    unlockBossCoreId: 'stage5_bee',
    unlockBossCoreName: '蜂王核心',
    unlockBossStage: 5,
    upgradeMatTier: 'green',
    upgradeMatAmount: scaledMat(10),
    upgradePoints: 30,
    dropCaps: {
      green: scaledMat(4),
      blue: scaledMat(2),
      purple: 0,
      gold: 0,
    },
    guaranteedExtract: { green: scaledMat(3), blue: scaledMat(2) },
    rewardCoins: 300,
    accentColor: '#38bdf8',
  },
  {
    tier: 3,
    name: '秘银破壁钻',
    subtitle: '每日 8 次配额 · 解锁高阶紫晶与深层圣晶',
    dailyLimit: 8,
    unlockBossCoreId: 'stage10_puffer',
    unlockBossCoreName: '深海晶核',
    unlockBossStage: 10,
    upgradeMatTier: 'blue',
    upgradeMatAmount: scaledMat(15),
    upgradePoints: 80,
    dropCaps: {
      green: scaledMat(6),
      blue: scaledMat(4),
      purple: scaledMat(2),
      gold: scaledMat(1),
    },
    guaranteedExtract: { blue: scaledMat(3), purple: scaledMat(1) },
    rewardCoins: 520,
    accentColor: '#c084fc',
  },
];

export function getPickaxeTierConfig(tier?: number): MinePickaxeTierConfig {
  const clamped = Math.max(1, Math.min(3, Math.floor(Number(tier) || 1)));
  return MINE_PICKAXE_TIERS.find((p) => p.tier === clamped) || MINE_PICKAXE_TIERS[0];
}

export function getNextPickaxeTierConfig(tier?: number): MinePickaxeTierConfig | null {
  const clamped = Math.max(1, Math.min(3, Math.floor(Number(tier) || 1)));
  return MINE_PICKAXE_TIERS.find((p) => p.tier === clamped + 1) || null;
}

export function getDailyMineQuotaStatus(
  save: Pick<PlayerSaveData, 'dailyDate' | 'mineDailyRunsUsed' | 'minePickaxeTier'>,
  todayKey: string
) {
  const pickaxe = getPickaxeTierConfig(save.minePickaxeTier);
  const used = save.dailyDate === todayKey ? Math.max(0, Math.floor(save.mineDailyRunsUsed || 0)) : 0;
  const limit = pickaxe.dailyLimit;
  const remaining = Math.max(0, limit - used);
  return {
    pickaxe,
    used,
    limit,
    remaining,
    canEnter: remaining > 0,
  };
}

export const MINE_TOOL_ORDER: MineToolId[] = ['drill', 'lamp', 'radar'];

export const MINE_TOOLS: Record<MineToolId, MineToolConfig> = {
  drill: {
    id: 'drill',
    name: '精钢矿镐',
    shortName: '矿镐破岩',
    desc: '提升矿镐单次敲击破岩威力，高效击碎花岗岩与晶壳岩层',
    maxLevel: 10,
    baseCostPoints: 18,
    costStepPoints: 14,
    accentColor: '#fb923c',
  },
  lamp: {
    id: 'lamp',
    name: '扩容矿灯',
    shortName: '初始能量',
    desc: '提升每次下矿的初始掘进能量上限（+3 能量/级）',
    maxLevel: 10,
    baseCostPoints: 20,
    costStepPoints: 15,
    accentColor: '#facc15',
  },
  radar: {
    id: 'radar',
    name: '地脉勘探仪',
    shortName: '地脉勘探',
    desc: '提高每层开局自动显露矿脉的位置数量，并提升高阶晶矿出现率',
    maxLevel: 10,
    baseCostPoints: 22,
    costStepPoints: 16,
    accentColor: '#38bdf8',
  },
};

export function getMineToolUpgradeCost(toolId: MineToolId, level: number): number {
  const cfg = MINE_TOOLS[toolId];
  return cfg.baseCostPoints + Math.max(0, level - 1) * cfg.costStepPoints;
}

export const MINE_RELICS: MineRelicConfig[] = [
  {
    id: 'greed_pick',
    name: '贪婪矿镐',
    desc: '本趟挖到的所有强化材料额外 +1 个',
    accentColor: '#fbbf24',
  },
  {
    id: 'free_swing',
    name: '节能钻头',
    desc: '每次敲击岩土或矿脉有 30% 概率不消耗能量',
    accentColor: '#38bdf8',
  },
  {
    id: 'chain_boom',
    name: '连锁爆破',
    desc: '矿井脉冲爆破桶爆炸范围扩大且震开周围岩层',
    accentColor: '#fb7185',
  },
  {
    id: 'warm_stove',
    name: '热能烤炉',
    desc: '每次沿矿梯下潜新楼层，额外恢复 +4 点能量',
    accentColor: '#4ade80',
  },
  {
    id: 'crystal_magnet',
    name: '晶石磁铁',
    desc: '击碎矿脉时，自动震开周围 1 格松软岩土',
    accentColor: '#c084fc',
  },
  {
    id: 'armor_breaker',
    name: '穿甲重锤',
    desc: '矿镐对坚硬花岗岩与晶核岩壁的破岩伤害翻倍',
    accentColor: '#f97316',
  },
  {
    id: 'lucky_sonar',
    name: '幸运探眼',
    desc: '进入新楼层额外自动显露 2 处矿脉或宝箱位置',
    accentColor: '#22d3ee',
  },
];

export const MINE_MONSTERS: MineMonsterConfig[] = [
  {
    id: 'mole',
    name: '灰岩矿鼹',
    rarity: 'common',
    rarityLabel: '普通',
    spriteKey: 'mine_mob_mole',
    accentColor: '#4ade80',
    powerMult: 1.12,
    energyPenalty: 6,
    minFloor: 1,
    rewardCoins: 14,
    rewardPoints: 3,
    dropTier: 'green',
    dropAmount: 1,
    desc: '潜伏在岩土深处的矿洞猛兽，看似圆滚却极具攻击性，击败仅掉落普通矿渣。',
  },
  {
    id: 'spore',
    name: '荧光菌菇仔',
    rarity: 'uncommon',
    rarityLabel: '精锐',
    spriteKey: 'mine_mob_spore',
    accentColor: '#38bdf8',
    powerMult: 1.4,
    energyPenalty: 8,
    minFloor: 1,
    rewardCoins: 18,
    rewardPoints: 4,
    dropTier: 'green',
    dropAmount: 1,
    desc: '伪装在岩石中的剧毒孢子怪，误触会消耗大量体力与钻探能量，仅掉落普通材料。',
  },
  {
    id: 'crystal',
    name: '紫晶穿山甲',
    rarity: 'rare',
    rarityLabel: '稀有',
    spriteKey: 'mine_mob_crystal',
    accentColor: '#c084fc',
    powerMult: 1.75,
    energyPenalty: 10,
    minFloor: 2,
    rewardCoins: 22,
    rewardPoints: 6,
    dropTier: 'green',
    dropAmount: 1,
    desc: '藏身坚硬岩壁后的凶猛穿山甲，撞击极痛，战力不足贸然遇袭损失惨重。',
  },
  {
    id: 'golem',
    name: '熔核晶岩霸主',
    rarity: 'boss',
    rarityLabel: '霸主',
    spriteKey: 'mine_mob_golem',
    accentColor: '#fbbf24',
    powerMult: 2.18,
    energyPenalty: 12,
    minFloor: 3,
    rewardCoins: 28,
    rewardPoints: 8,
    dropTier: 'green',
    dropAmount: 1,
    desc: '伏击深层矿脉与下潜通道的强敌霸主，高危遇敌事件，战败将损失大量能量！',
  },
];

export function createMineMonsterEncounter(
  floorNum: number,
  isGatekeeper = false
): MineMonsterConfig & {
  power: number;
  isGatekeeper: boolean;
  weakened?: boolean;
  displayName: string;
} {
  let pool: Array<{ cfg: MineMonsterConfig; weight: number }>;
  const floorBase = 1150 + Math.max(0, floorNum - 1) * 340;
  if (isGatekeeper) {
    const useGolem = floorNum >= 3;
    const cfg = useGolem ? MINE_MONSTERS[3] : MINE_MONSTERS[2];
    const power = Math.round(floorBase * cfg.powerMult * 1.22);
    return {
      ...cfg,
      power,
      isGatekeeper: true,
      displayName: `${cfg.name} · 伏击守卫`,
      energyPenalty: cfg.energyPenalty + 2,
      rewardCoins: Math.round(cfg.rewardCoins * 1.15),
      rewardPoints: cfg.rewardPoints + 2,
      dropTier: 'green',
      dropAmount: 1,
    };
  }

  if (floorNum <= 2) {
    pool = [
      { cfg: MINE_MONSTERS[0], weight: 58 },
      { cfg: MINE_MONSTERS[1], weight: 32 },
      { cfg: MINE_MONSTERS[2], weight: 10 },
    ];
  } else if (floorNum <= 6) {
    pool = [
      { cfg: MINE_MONSTERS[0], weight: 20 },
      { cfg: MINE_MONSTERS[1], weight: 38 },
      { cfg: MINE_MONSTERS[2], weight: 30 },
      { cfg: MINE_MONSTERS[3], weight: floorNum >= 4 ? 12 : 0 },
    ];
  } else {
    pool = [
      { cfg: MINE_MONSTERS[0], weight: 8 },
      { cfg: MINE_MONSTERS[1], weight: 22 },
      { cfg: MINE_MONSTERS[2], weight: 42 },
      { cfg: MINE_MONSTERS[3], weight: 28 },
    ];
  }

  const totalW = pool.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalW;
  let picked = pool[0].cfg;
  for (let i = 0; i < pool.length; i++) {
    r -= pool[i].weight;
    if (r <= 0 || i === pool.length - 1) {
      picked = pool[i].cfg;
      break;
    }
  }
  const jitter = 0.96 + Math.random() * 0.1;
  const power = Math.round(floorBase * picked.powerMult * jitter);
  return {
    ...picked,
    power,
    isGatekeeper: false,
    displayName: picked.name,
    dropTier: 'green',
    dropAmount: 1,
  };
}

export const MINE_ACTIVITY_TIERS: MineTierConfig[] = [
  {
    id: 1,
    name: '浅层晶矿脉',
    subtitle: 'B1F 起步 · 精铁与秘银入门掘进',
    staminaCost: MINE_STAMINA_COST,
    unlockClears: 0,
    unlockDeepestFloor: 0,
    startFloor: 1,
    recommendedPower: 1750,
    durationSec: 34,
    mobHpMult: 1.05,
    mobSpeedMult: 0.96,
    crateHpMult: 0.9,
    bossName: '晶甲钻地兽',
    bossHp: 34000,
    rewardCoins: 160,
    guaranteedMaterials: { green: scaledMat(2) },
    dropPool: [
      { tier: 'green', min: 1, max: 2, weight: 80 },
      { tier: 'blue', min: 1, max: 1, weight: 20 },
    ],
    accentColor: '#4ade80',
  },
  {
    id: 2,
    name: '中层秘银窟',
    subtitle: 'B5F 起步 · 高产秘银与星辉晶核',
    staminaCost: MINE_STAMINA_COST,
    unlockClears: 1,
    unlockDeepestFloor: 3,
    startFloor: 5,
    recommendedPower: 3200,
    durationSec: 40,
    mobHpMult: 1.55,
    mobSpeedMult: 1.05,
    crateHpMult: 1.32,
    bossName: '秘银巨钳领主',
    bossHp: 64000,
    rewardCoins: 300,
    guaranteedMaterials: { green: scaledMat(3), blue: scaledMat(2) },
    dropPool: [
      { tier: 'green', min: 1, max: 2, weight: 40 },
      { tier: 'blue', min: 1, max: 2, weight: 60 },
    ],
    accentColor: '#38bdf8',
  },
  {
    id: 3,
    name: '深层星辉脉',
    subtitle: 'B10F 起步 · 星辉与神铸圣晶圣地',
    staminaCost: MINE_STAMINA_COST,
    unlockClears: 3,
    unlockDeepestFloor: 7,
    startFloor: 10,
    recommendedPower: 5400,
    durationSec: 46,
    mobHpMult: 2.3,
    mobSpeedMult: 1.15,
    crateHpMult: 1.88,
    bossName: '星辉晶核古兽',
    bossHp: 112000,
    rewardCoins: 520,
    guaranteedMaterials: { blue: scaledMat(3), purple: scaledMat(1) },
    dropPool: [
      { tier: 'blue', min: 1, max: 2, weight: 45 },
      { tier: 'purple', min: 1, max: 2, weight: 45 },
      { tier: 'gold', min: 1, max: 1, weight: 10 },
    ],
    accentColor: '#fbbf24',
  },
];

export interface FeatureUnlockConfig {
  id: UnlockableFeatureId;
  title: string;
  subtitle: string;
  description: string;
  npcId: NpcId;
  unlockStage: number;
  guideText: string;
  accentColor: string;
}

export const FEATURE_UNLOCK_ORDER: UnlockableFeatureId[] = [
  'checkin',
  'shop',
];

export const FEATURE_UNLOCK_CONFIGS: Record<UnlockableFeatureId, FeatureUnlockConfig> = {
  checkin: {
    id: 'checkin',
    title: '七日签到',
    subtitle: '营地每日补给表开放',
    description:
      '战地医护「雪梨」回到城镇后整理好了每日补给签到表，每天登录都能领取金币、钻石与体力！',
    npcId: 'npc_medic',
    unlockStage: 4,
    guideText: '点此每日签到领好礼！',
    accentColor: '#fb7185',
  },
  shop: {
    id: 'shop',
    title: '珍宝商店',
    subtitle: '宝箱抽卡与每日特惠开张',
    description:
      '珍珠商贩「贝拉」获救归来，把镇上的珍宝商铺重新开张！现在可以开启宝箱抽武器碎片并购买每日特惠补给。',
    npcId: 'npc_pearl',
    unlockStage: 5,
    guideText: '点此进入商店抽卡补给！',
    accentColor: '#f43f5e',
  },
};

export function getTutorialUiFlags(step?: TutorialStep): TutorialUiFlags {
  const s: TutorialStep = step || 'DONE';
  const isTutorial = s !== 'DONE';
  const showShopTab = s === 'DONE';
  const showUpgradeTab =
    s === 'HOMELAND_2_EQUIP' ||
    s === 'FORCE_UPGRADE' ||
    s === 'STAGE_3_REMATCH' ||
    s === 'DONE';
  const showIdleTab =
    s === 'HOMELAND_1' ||
    s === 'STAGE_2' ||
    s === 'HOMELAND_2' ||
    s === 'HOMELAND_2_EQUIP' ||
    s === 'STAGE_3_LOSS' ||
    s === 'HOMELAND_3_ENCOURAGE' ||
    s === 'FORCE_UPGRADE' ||
    s === 'STAGE_3_REMATCH' ||
    s === 'DONE';
  const showBattleTab = s !== 'INTRO_COMIC' && s !== 'POST_1_RESCUE_COMIC';

  return {
    isTutorial,
    showBottomNav: showIdleTab || showUpgradeTab || showShopTab,
    showShopTab,
    showUpgradeTab,
    showBattleTab,
    showIdleTab,
    showSideRails: s === 'DONE',
    showChapterInfoBtn: s === 'DONE',
    showMapSwitcher: s === 'DONE',
    showStageSelector: s === 'DONE',
    showMilestoneBar: s === 'DONE',
    showTopResourceAddBtns: s === 'DONE',
    showBattleStatsBtn: s !== 'STAGE_1' && s !== 'INTRO_COMIC',
    allowDungeonTab: s === 'DONE',
  };
}

export const CHECK_IN_REWARDS = [
  { day: 1, label: '金币 x150', type: 'coins' as const, amount: 150 },
  { day: 2, label: '体力 x15', type: 'stamina' as const, amount: 15 },
  { day: 3, label: '钻石 x25', type: 'gems' as const, amount: 25 },
  { day: 4, label: '金币 x300', type: 'coins' as const, amount: 300 },
  { day: 5, label: '入场券 x3', type: 'tickets' as const, amount: 3 },
  { day: 6, label: '钻石 x50', type: 'gems' as const, amount: 50 },
  { day: 7, label: '金币 x600', type: 'coins' as const, amount: 600 },
];

export const MAX_IDLE_SLOTS = 6;
export const MAX_IDLE_HOURS = 24;
export const MAX_DAILY_QUICK_IDLE = 2;
export const NPC_MAX_LEVEL = 10;
export const MAX_IDLE_FREE_CAP_RATIO = 0.4;

export const NPC_RARITY_WEIGHTS: Record<NpcRarity, number> = {
  common: 1.0,
  uncommon: 1.35,
  epic: 1.75,
  rare: 2.2,
  mythic: 2.8,
};

export const NPC_RARITY_LABELS: Record<NpcRarity, string> = {
  common: '普通',
  uncommon: '精良',
  epic: '史诗',
  rare: '稀有',
  mythic: '神话',
};

export function getNpcShardsRequired(level: number): number {
  const table = [2, 4, 6, 9, 12, 16, 20, 25, 30];
  return table[Math.min(table.length - 1, Math.max(0, level - 1))] || 30;
}

export const CAMP_STATIONS: CampStationConfig[] = [
  {
    id: 'forge',
    name: '铁匠工坊',
    roleGroup: '工匠锻造',
    xPct: 25,
    yPct: 35,
    labelXPct: 25,
    labelYPct: 27,
    accentColor: '#f97316',
  },
  {
    id: 'watchtower',
    name: '瞭望哨塔',
    roleGroup: '侦察防卫',
    xPct: 52,
    yPct: 25,
    labelXPct: 52,
    labelYPct: 16,
    accentColor: '#3b82f6',
  },
  {
    id: 'medical',
    name: '战地医务所',
    roleGroup: '医护救援',
    xPct: 77,
    yPct: 36,
    labelXPct: 77,
    labelYPct: 28,
    accentColor: '#22d3ee',
  },
  {
    id: 'kitchen',
    name: '篝火炊事台',
    roleGroup: '后勤补给',
    xPct: 17,
    yPct: 55,
    labelXPct: 17,
    labelYPct: 47,
    accentColor: '#fb923c',
  },
  {
    id: 'alchemy',
    name: '草药炼金台',
    roleGroup: '学徒研习',
    xPct: 81,
    yPct: 55,
    labelXPct: 81,
    labelYPct: 47,
    accentColor: '#a855f7',
  },
  {
    id: 'market',
    name: '珍宝商铺',
    roleGroup: '商贩整备',
    xPct: 51,
    yPct: 67,
    labelXPct: 51,
    labelYPct: 59,
    accentColor: '#facc15',
  },
];

export const EXPLORATION_LANDMARKS: CampLandmarkConfig[] = [
  {
    id: 'mine',
    name: '废弃矿洞',
    subtitle: '地脉掘进 · 策略挖矿与宝库深潜',
    futureGameplay: '消耗体力掘进 · 隐藏危机与安全撤离',
    previewRewards: '精铁零件、秘银核心、星辉晶核、神铸圣晶',
    description:
      '村庄西北角山崖下的地下晶石迷宫！消耗体力手持矿镐挖掘地层，小心岩石后暗藏的伏击强敌与深层陷阱，借助祝福遗物逐层深潜，随时见好就收安全撤离带回全额突破材料！',
    xPct: 24,
    yPct: 20,
    accentColor: '#f59e0b',
  },
  {
    id: 'mist_forest',
    name: '迷雾深林',
    subtitle: '荧光菌菇秘境',
    futureGameplay: '迷雾探险 · 稀有草药与神秘宝箱事件',
    previewRewards: '钻石、体力烤肉、伙伴好感信物',
    description:
      '村北东方散发着蓝色灵光的神秘森林石拱门，林间潜藏未知奇遇。后续将开放伙伴组队林间探险玩法！',
    xPct: 75,
    yPct: 24,
    accentColor: '#38bdf8',
  },
  {
    id: 'ruins',
    name: '古老祭坛',
    subtitle: '石刻符文遗迹',
    futureGameplay: '遗迹解谜 · 古代圣物铭文激活',
    previewRewards: '稀有/神话武器碎片、家园效率祝福',
    description:
      '村西南林地间长满青苔的古代符文石碑，刻着守护战车的失落秘术，敬请期待后续遗迹挑战玩法。',
    xPct: 21,
    yPct: 80,
    accentColor: '#a855f7',
  },
  {
    id: 'creek_pier',
    name: '隐秘码头',
    subtitle: '清澈溪流渡口',
    futureGameplay: '休闲垂钓 · 远航商船漂流寻宝',
    previewRewards: '钻石、体力补给、限定收藏徽章',
    description:
      '村东南碧波闪烁的小溪木码头，小木船正静静泊在岸边。后续版本可在此休闲垂钓与接待神秘商船！',
    xPct: 74,
    yPct: 78,
    accentColor: '#22d3ee',
  },
];

export const NPCS: Record<NpcId, NpcConfig> = {
  npc_scout: {
    id: 'npc_scout',
    name: '阿木',
    title: '林间斥候',
    rarity: 'common',
    unlockStage: 1,
    specialty: '金币侦察',
    specialtyResource: 'coins',
    stationId: 'watchtower',
    roleCategory: '哨兵',
    workVerb: '瞭望侦察',
    idleChatter: ['风向不错！', '我去广场散步~', '发现金币踪迹!'],
    accentColor: '#4ade80',
    hairColor: '#78350f',
    outfitColor: '#15803d',
    skinColor: '#fed7aa',
    accessory: 'hood',
    description: '熟悉奇幻森林小径的年轻斥候，擅长搜罗遗落金币与沿途物资。',
  },
  npc_forager: {
    id: 'npc_forager',
    name: '小艾',
    title: '采药学徒',
    rarity: 'common',
    unlockStage: 1,
    specialty: '营地补给',
    specialtyResource: 'stamina',
    stationId: 'alchemy',
    roleCategory: '学徒',
    workVerb: '照料草药',
    idleChatter: ['新草药长高啦!', '阳光好舒服呀', '今天也元气满满~'],
    accentColor: '#84cc16',
    hairColor: '#92400e',
    outfitColor: '#3f6212',
    skinColor: '#ffedd5',
    accessory: 'leaf',
    description: '随身携带草药篮的精灵学徒，能为防线将士调配体力补给。',
  },
  npc_cook: {
    id: 'npc_cook',
    name: '胖虎',
    title: '篝火炊事官',
    rarity: 'common',
    unlockStage: 2,
    specialty: '后勤整备',
    specialtyResource: 'coins',
    stationId: 'kitchen',
    roleCategory: '炊事',
    workVerb: '熬制浓汤',
    idleChatter: ['秘制烤肉真香!', '先休息会再掌勺', '大家都吃饱了吗'],
    accentColor: '#fb923c',
    hairColor: '#451a03',
    outfitColor: '#ea580c',
    skinColor: '#fed7aa',
    accessory: 'chef',
    description: '热衷研究烤肉秘方的营地大厨，让全队在家园中保持高昂士气。',
  },
  npc_tinker: {
    id: 'npc_tinker',
    name: '铁锤',
    title: '齿轮工匠',
    rarity: 'uncommon',
    unlockStage: 3,
    specialty: '碎片锻造',
    specialtyResource: 'weaponShards',
    stationId: 'forge',
    roleCategory: '工匠',
    workVerb: '锻打齿轮',
    idleChatter: ['叮叮当当~', '需要修战车吗?', '去井边透透气'],
    accentColor: '#38bdf8',
    hairColor: '#334155',
    outfitColor: '#0284c7',
    skinColor: '#fde68a',
    accessory: 'goggles',
    description: '戴着护目镜的机械修理师，能从战利品中拆解出可用的武器碎片。',
  },
  npc_medic: {
    id: 'npc_medic',
    name: '雪梨',
    title: '战地医护',
    rarity: 'uncommon',
    unlockStage: 4,
    specialty: '体力恢复',
    specialtyResource: 'stamina',
    stationId: 'medical',
    roleCategory: '医护',
    workVerb: '调配药剂',
    idleChatter: ['记得多喝温水~', '伤员都痊愈啦', '医疗包准备完毕'],
    accentColor: '#22d3ee',
    hairColor: '#f8fafc',
    outfitColor: '#0369a1',
    skinColor: '#ffedd5',
    accessory: 'cross',
    description: '温柔可靠的医疗兵，大幅加快营地休息时的体力回复。',
  },
  npc_sentry: {
    id: 'npc_sentry',
    name: '夜鹰',
    title: '哨塔狙击手',
    rarity: 'uncommon',
    unlockStage: 7,
    specialty: '悬赏整备',
    specialtyResource: 'tickets',
    stationId: 'watchtower',
    roleCategory: '哨兵',
    workVerb: '高塔警戒',
    idleChatter: ['视野一切正常', '擦拭瞄准镜中', '随时准备侦察'],
    accentColor: '#0ea5e9',
    hairColor: '#0f172a',
    outfitColor: '#1e3a8a',
    skinColor: '#fed7aa',
    accessory: 'visor',
    description: '经验丰富的老练哨兵，熟知各类怪物与武装情报，回镇后负责整理图鉴与悬赏资源。',
  },
  npc_diver: {
    id: 'npc_diver',
    name: '阿浪',
    title: '珊瑚潜手',
    rarity: 'uncommon',
    unlockStage: 6,
    specialty: '沉船寻宝',
    specialtyResource: 'coins',
    stationId: 'kitchen',
    roleCategory: '潜手',
    workVerb: '清点渔获',
    idleChatter: ['水井挺凉快的!', '海风的味道~', '刚捞到好东西'],
    accentColor: '#06b6d4',
    hairColor: '#1d4ed8',
    outfitColor: '#0e7490',
    skinColor: '#fed7aa',
    accessory: 'snorkel',
    description: '海底世界出身的矫健潜水员，熟知深海沉船金币箱的位置。',
  },
  npc_pearl: {
    id: 'npc_pearl',
    name: '贝拉',
    title: '珍珠商贩',
    rarity: 'epic',
    unlockStage: 5,
    specialty: '宝石提纯',
    specialtyResource: 'gems',
    stationId: 'market',
    roleCategory: '商贩',
    workVerb: '鉴宝交易',
    idleChatter: ['珍宝商铺开张啦!', '欢迎光临小摊~', '今天行情真好'],
    accentColor: '#c084fc',
    hairColor: '#f472b6',
    outfitColor: '#7e22ce',
    skinColor: '#ffedd5',
    accessory: 'pearl',
    description: '精明又热心的珍珠商贩，获救回到城镇后重新开张「珍宝商铺」，为防线供应宝箱与每日特惠补给。',
  },
  npc_archaeologist: {
    id: 'npc_archaeologist',
    name: '沙罗',
    title: '遗迹学者',
    rarity: 'epic',
    unlockStage: 11,
    specialty: '图纸破译',
    specialtyResource: 'weaponShards',
    stationId: 'alchemy',
    roleCategory: '学者',
    workVerb: '破译图纸',
    idleChatter: ['古卷轴有新线索!', '研究一下石板', '营地真宁静啊'],
    accentColor: '#a855f7',
    hairColor: '#713f12',
    outfitColor: '#6b21a8',
    skinColor: '#fde68a',
    accessory: 'turban',
    description: '在失落沙漠中研究古代兵器的学者，产出大量高阶武器碎片。',
  },
  npc_guardian: {
    id: 'npc_guardian',
    name: '巴图',
    title: '沙丘卫士',
    rarity: 'epic',
    unlockStage: 14,
    specialty: '试炼统率',
    specialtyResource: 'tickets',
    stationId: 'watchtower',
    roleCategory: '卫士',
    workVerb: '防卫巡逻',
    idleChatter: ['防线固若金汤!', '盾牌擦得锃亮', '准备迎战强敌'],
    accentColor: '#d946ef',
    hairColor: '#1e293b',
    outfitColor: '#86198f',
    skinColor: '#fdba74',
    accessory: 'helmet',
    description: '历经百战的沙漠护卫队长，统筹营地防卫队以高效率巡逻产出。',
  },
  npc_alchemist: {
    id: 'npc_alchemist',
    name: '薇拉',
    title: '秘林炼金师',
    rarity: 'rare',
    unlockStage: 16,
    specialty: '秘药点金',
    specialtyResource: 'gems',
    stationId: 'alchemy',
    roleCategory: '炼金师',
    workVerb: '炼制秘药',
    idleChatter: ['紫色药水完成!', '点石成金术~', '草药香气真好闻'],
    accentColor: '#facc15',
    hairColor: '#c026d3',
    outfitColor: '#b45309',
    skinColor: '#ffedd5',
    accessory: 'witch',
    description: '栖居幽暗古林的神秘炼金术士，能提纯大量稀缺钻石与金币。',
  },
  npc_artisan: {
    id: 'npc_artisan',
    name: '洛克',
    title: '深渊神匠',
    rarity: 'rare',
    unlockStage: 19,
    specialty: '神兵铸片',
    specialtyResource: 'weaponShards',
    stationId: 'forge',
    roleCategory: '神匠',
    workVerb: '熔炉铸兵',
    idleChatter: ['炉火正旺!', '神兵碎片出炉!', '好铁要千锤百炼'],
    accentColor: '#eab308',
    hairColor: '#9a3412',
    outfitColor: '#92400e',
    skinColor: '#fed7aa',
    accessory: 'anvil',
    description: '掌握古代熔炉技艺的传奇匠师，每小时源源不断锻出武器碎片。',
  },
  npc_oracle: {
    id: 'npc_oracle',
    name: '汐月',
    title: '深渊先知',
    rarity: 'mythic',
    unlockStage: 21,
    specialty: '星海增幅',
    specialtyResource: 'all',
    stationId: 'alchemy',
    roleCategory: '先知',
    workVerb: '星海祈福',
    idleChatter: ['星辰指引丰收~', '潮汐带来好运', '大家辛苦了'],
    accentColor: '#fb7185',
    hairColor: '#38bdf8',
    outfitColor: '#be123c',
    skinColor: '#ffedd5',
    accessory: 'crown',
    description: '掌控深渊海沟潮汐预言的神话祭司，全面统筹所有资源家园收益。',
  },
  npc_pharaoh: {
    id: 'npc_pharaoh',
    name: '阿努',
    title: '王陵守秘人',
    rarity: 'mythic',
    unlockStage: 26,
    specialty: '终极圣库',
    specialtyResource: 'all',
    stationId: 'market',
    roleCategory: '守秘人',
    workVerb: '开启圣库',
    idleChatter: ['黄金圣库已开!', '丰厚宝藏来袭', '荣耀守护家园'],
    accentColor: '#f43f5e',
    hairColor: '#facc15',
    outfitColor: '#9f1239',
    skinColor: '#fde68a',
    accessory: 'pharaoh',
    description: '法老王陵的终极守护者，携黄金圣库之力使家园产出达到当前关卡上限。',
  },
};

export const NPC_ORDER: NpcId[] = [
  'npc_scout',
  'npc_forager',
  'npc_cook',
  'npc_tinker',
  'npc_medic',
  'npc_pearl',
  'npc_diver',
  'npc_sentry',
  'npc_archaeologist',
  'npc_guardian',
  'npc_alchemist',
  'npc_artisan',
  'npc_oracle',
  'npc_pharaoh',
];

export interface NpcDialogueBeat {
  speaker: 'npc' | 'player';
  text: string;
}

export const NPC_WELCOME_DIALOGUES: Record<NpcId, NpcDialogueBeat[]> = {
  npc_scout: [
    {
      speaker: 'npc',
      text: '恩人！终于回到安全的小镇了……谢谢您冲进怪潮把我从魔笼里救出来，这份救命之恩我一辈子都记在心里！',
    },
    {
      speaker: 'player',
      text: '平安回来就好！镇上的大家一直都很惦记你呢。',
    },
    {
      speaker: 'npc',
      text: '休息一下我就能登上哨塔帮忙啦！以后沿途的巡逻金币与外围侦察全都包在我身上，祝您下一战旗开得胜！',
    },
  ],
  npc_forager: [
    {
      speaker: 'npc',
      text: '呜哇，终于呼吸到小镇的青草香了！刚才在外面吓得草药篮都要抓不稳了，真的太谢谢指挥官救我出来！',
    },
    {
      speaker: 'player',
      text: '别怕了小艾，以后就在家园的炼药房安心照料草药吧。',
    },
    {
      speaker: 'npc',
      text: '嗯嗯！我刚看了眼药圃，嫩芽都还好好长着呢！等我煮好元气药茶，大家战斗累了随时都能补充体力哦！',
    },
  ],
  npc_cook: [
    {
      speaker: 'npc',
      text: '哈哈，可算脱离虎口啦！多亏指挥官火力够猛，把那些烦人的怪物全轰跑了，大恩大德胖虎先记在锅铲上！',
    },
    {
      speaker: 'player',
      text: '哈哈，你的手艺大家可都念叨着呢，篝火灶台一直给你留着。',
    },
    {
      speaker: 'npc',
      text: '那是必须的！等我把秘制烤肉架起来，让整座营地都飘满肉香！战士们吃饱喝足，士气和产出肯定节节高！',
    },
  ],
  npc_tinker: [
    {
      speaker: 'npc',
      text: '呼……总算能摘下护目镜喘口气了！谢谢指挥官顶着火力把我救回来，不然我这把老扳手可真要折在外面了！',
    },
    {
      speaker: 'player',
      text: '能把你救回来真是太及时了，铁匠工坊正缺一把好手呢。',
    },
    {
      speaker: 'npc',
      text: '包在我身上！回到工坊听到熔炉和齿轮响就踏实了，平时我还能帮您敲打拆解些武器碎片出来，咱们战车一定会越来越强！',
    },
  ],
  npc_medic: [
    {
      speaker: 'npc',
      text: '指挥官，非常感谢您冒着危险救我脱困！一路上看到战车那么拼命守护大家，我都感动得不行呢。',
    },
    {
      speaker: 'player',
      text: '保护每一位乡亲都是应该的，快回医疗站好好歇歇吧。',
    },
    {
      speaker: 'npc',
      text: '我没事的！能回到温暖的营地我就浑身有劲了，以后大家的伤口照料与体力恢复就交给我吧！',
    },
  ],
  npc_pearl: [
    {
      speaker: 'npc',
      text: '哎呀，终于得救啦！谢谢亲爱的指挥官出手相救，不然我这一兜子宝贝珍珠可都要便宜那群怪物了！',
    },
    {
      speaker: 'player',
      text: '人平安回来比什么都重要，镇上的摊位大伙一直替你看着呢。',
    },
    {
      speaker: 'npc',
      text: '还是家里踏实又敞亮！等我把货架擦亮、挑出最剔透的宝石，肯定让咱们营地的补给越来越富裕！',
    },
  ],
  npc_diver: [
    {
      speaker: 'npc',
      text: '呼哈！总算回到陆地上见到亲人了！多谢指挥官把我从怪物包围圈捞出来，您这波救援简直太帅了！',
    },
    {
      speaker: 'player',
      text: '不客气，在水下坚持那么久你也辛苦了！',
    },
    {
      speaker: 'npc',
      text: '小意思啦！镇中央那口水井看着就清凉，有空我再去水底摸几箱沉船金币回来，给战车添添家底！',
    },
  ],
  npc_sentry: [
    {
      speaker: 'npc',
      text: '敬礼！感谢指挥官精准突围将我营救回镇，外围怪潮的火力比预想中密集不少，您辛苦了。',
    },
    {
      speaker: 'player',
      text: '有你这样经验丰富的哨兵归队，小镇防线就更稳固了。',
    },
    {
      speaker: 'npc',
      text: '职责所在！我会立刻登上高塔重新校对瞄准镜、盯紧外围动向，顺便帮您多筹备些悬赏探索券！',
    },
  ],
  npc_archaeologist: [
    {
      speaker: 'npc',
      text: '难以置信……多亏了指挥官的神勇救援，我才带着这批古代石板安全脱身！请允许我向您致以最诚挚的谢意！',
    },
    {
      speaker: 'player',
      text: '沙漠遗迹里危机四伏，这些古文献能平安带回来实在难得。',
    },
    {
      speaker: 'npc',
      text: '嗯！我还抢救出了几卷记载古代兵器的残破图纸呢！安顿好后我就在炼药台旁慢慢破译，定能转化成珍贵的武器碎片！',
    },
  ],
  npc_guardian: [
    {
      speaker: 'npc',
      text: '哈哈，痛快！感谢指挥官一路杀进沙海救出老巴图！您战车的炮火可比沙漠的烈日还要威风！',
    },
    {
      speaker: 'player',
      text: '巴图队长威名远扬，有你坐镇营地防卫，大家心里都踏实多了。',
    },
    {
      speaker: 'npc',
      text: '客气客气！我已经把盾牌擦得锃亮，待会儿就去哨塔巡逻放哨，顺带替您打点试炼悬赏，只管放心向前推进吧！',
    },
  ],
  npc_alchemist: [
    {
      speaker: 'npc',
      text: '哎呀呀……还以为要被困在那片阴森古林里了呢。多谢勇敢的指挥官破笼相救，这份人情我一定加倍奉还！',
    },
    {
      speaker: 'player',
      text: '欢迎来到我们的小镇！这里的炼药房应该很合你心意。',
    },
    {
      speaker: 'npc',
      text: '嘻嘻，我看那口炼药坩埚就很有灵气呢！等我架起炉火调出紫色秘药，说不定还能帮营地提纯出不少璀璨钻石哦！',
    },
  ],
  npc_artisan: [
    {
      speaker: 'npc',
      text: '哼……欠了指挥官一条命啊！多谢您击退那些深渊魔物把我带回来，要不然这身锻造手艺可就要埋没了。',
    },
    {
      speaker: 'player',
      text: '神匠不必多礼，工坊里的熔炉正等着高手来大显身手呢。',
    },
    {
      speaker: 'npc',
      text: '好铁还需千锤百炼！等工坊炉火重新烧旺，我每天都会尽力锻出更精良的武器碎片，助您的战车一路势如破竹！',
    },
  ],
  npc_oracle: [
    {
      speaker: 'npc',
      text: '星海的预言果然没有错……感谢您穿越深渊险境救我归来，指挥官，您身上正闪耀着守护众人的光芒。',
    },
    {
      speaker: 'player',
      text: '能将你平安带回家园，大家对未来的决战就更有信心了。',
    },
    {
      speaker: 'npc',
      text: '嗯，海风告诉我，这座小镇正在凝聚起强大的生机呢。今后我会以星辰祈福守护大家，愿丰收与好运常伴您左右。',
    },
  ],
  npc_pharaoh: [
    {
      speaker: 'npc',
      text: '吾乃王陵守秘人阿努。感谢阁下打破黑暗枷锁将我救回，这份勇气与仁义，足以赢得黄金圣库的敬重。',
    },
    {
      speaker: 'player',
      text: '欢迎加入家园大家庭，阿努！有你守护营地财库，我们更有底气迎接最终挑战了。',
    },
    {
      speaker: 'npc',
      text: '荣幸之至。黄金圣库的秘钥已随我归来，今后镇上的集市与各类物资产出都将受我庇佑，愿您的战车所向披靡！',
    },
  ],
};

