// Auto-synced from src/data/gameData.ts for WeChat Mini Game.
// H5 数值、职业、词条、成长公式由 h5Data.js 原样编译引入；
// 仅覆盖微信端本地资源路径，避免手工同步造成数值漂移。
const h5 = require('./h5Data');

const ADS_ENABLED = h5.ADS_ENABLED;

const GAME_IMAGES = {
  splashKeyArt: 'assets/textures/splash_key_art.jpg',
  loadingForestBee: 'assets/textures/loading_forest_bee.jpg',
  rescueCageSprite: 'assets/sprites/rescue_cage_q.jpg',
  woodenTrapCageSprite: 'assets/sprites/wooden_trap_cage_q.jpg',
  bossWarningArt: 'assets/sprites/boss_warning_art.jpg',
  rewardRibbonHeader: 'assets/sprites/reward_ribbon_header.jpg',
  homelandYieldBtn: 'assets/sprites/homeland_yield_btn.jpg',
  campWorldMap: 'assets/textures/homeland_village_map.jpg',
  comicIntroPage: 'assets/comics/comic_intro_full_1.jpg',
  comicIntroPage2: 'assets/comics/comic_intro_full_2.jpg',
  comicRescuePage: 'assets/comics/comic_rescue_full_1.jpg',
  comicCtaButton: 'assets/comics/comic_cta_button.jpg',
  // H5 职业立绘 / 头像 / 舞台背景（来自 fc9d7c0）
  heroGunnerUiPose: 'assets/hero_class/hero_gunner_ui_pose.jpg',
  heroMageUiPose: 'assets/hero_class/hero_mage_ui_pose.jpg',
  heroArcherUiPose: 'assets/hero_class/hero_archer_ui_pose.jpg',
  heroCannonUiPose: 'assets/hero_class/hero_cannon_ui_pose.jpg',
  heroGunnerAvatar: 'assets/hero_class/hero_gunner_avatar.jpg',
  heroMageAvatar: 'assets/hero_class/hero_mage_avatar.jpg',
  heroArcherAvatar: 'assets/hero_class/hero_archer_avatar.jpg',
  heroCannonAvatar: 'assets/hero_class/hero_cannon_avatar.jpg',
  armoryStageBackdrop: 'assets/hero_class/armory_stage_bg.jpg',
  uiWoodFramePanel: 'assets/hero_class/ui_wood_frame_panel.jpg',
  // 补充图片（H5 新增但未直接使用，已一并补齐）
  armoryStageBackdropLegacy: 'assets/hero_class/armory_stage_backdrop.jpg',
  legacyGunnerUiPose: 'assets/hero_class/legacy_gunner_ui_pose.jpg',
  legacyMageUiPose: 'assets/hero_class/legacy_mage_ui_pose.jpg',
  legacyArcherUiPose: 'assets/hero_class/legacy_archer_ui_pose.jpg',
  legacyCannonUiPose: 'assets/hero_class/legacy_cannon_ui_pose.jpg',
  heroBattleFront: 'assets/hero_class/hero_battle_front.jpg',
  heroChibiAnime: 'assets/hero_class/hero_chibi_anime.jpg',
  heroNpcStyleFront: 'assets/hero_class/hero_npc_style_front.jpg',
};

const COMIC_STORIES = {
  intro: {
    id: 'intro',
    title: '序章 · 小镇危机',
    ctaLabel: '立即出击 · 第 1 关',
    pages: [
      {
        id: 'intro-page-1',
        title: '序章（上）· 小镇突袭',
        subtitle: '第 1 篇 / 共 2 篇',
        pageImage: GAME_IMAGES.comicIntroPage,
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
        pageImage: GAME_IMAGES.comicIntroPage2,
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
              text: '火力全开！击碎宝箱强化炮台，把怪物全部轰飞！',
              topPct: 59.8,
              leftPct: 3,
              maxWidthPct: 42,
              tailDir: 'down',
            },
            caption: '双线石桥怪潮逼近，宝箱已就位——第 1 关营救之战一触即发！',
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
        pageImage: GAME_IMAGES.comicRescuePage,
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
              text: '以后小镇后勤侦察包在我身上！这束银针和地图请收好！',
              topPct: 62.5,
              leftPct: 22,
              maxWidthPct: 54,
              tailDir: 'down',
            },
            caption: '回到镇口广场，阿木兴冲冲献出路线图与红线银针，携手重建家园！',
          },
        ],
      },
    ],
  },
};


// 与 H5 一致：两套 NPC 图集
// - NPC_AVATAR_SHEETS：witch 全身图，战斗场景求救村民 / 求救笼使用
// - NPC_HEAD_AVATAR_SHEETS：head 头像图，大厅 / 家园 / 结算卡片使用
const NPC_SHEET_1 = 'assets/sprites/npc_sheet_witch_1.jpg';
const NPC_SHEET_2 = 'assets/sprites/npc_sheet_witch_2.jpg';
const NPC_SHEET_3 = 'assets/sprites/npc_sheet_witch_3.jpg';
const NPC_SHEET_4 = 'assets/sprites/npc_sheet_witch_4.jpg';

const NPC_AVATAR_SHEETS = {
  npc_scout: { url: NPC_SHEET_1, cols: 2, rows: 2, col: 0, row: 0 },
  npc_forager: { url: NPC_SHEET_1, cols: 2, rows: 2, col: 1, row: 0 },
  npc_cook: { url: NPC_SHEET_1, cols: 2, rows: 2, col: 0, row: 1 },
  npc_tinker: { url: NPC_SHEET_1, cols: 2, rows: 2, col: 1, row: 1 },
  npc_medic: { url: NPC_SHEET_2, cols: 2, rows: 2, col: 0, row: 0 },
  npc_sentry: { url: NPC_SHEET_2, cols: 2, rows: 2, col: 1, row: 0 },
  npc_diver: { url: NPC_SHEET_2, cols: 2, rows: 2, col: 0, row: 1 },
  npc_pearl: { url: NPC_SHEET_2, cols: 2, rows: 2, col: 1, row: 1 },
  npc_archaeologist: { url: NPC_SHEET_3, cols: 2, rows: 2, col: 0, row: 0 },
  npc_guardian: { url: NPC_SHEET_3, cols: 2, rows: 2, col: 1, row: 0 },
  npc_alchemist: { url: NPC_SHEET_3, cols: 2, rows: 2, col: 0, row: 1 },
  npc_artisan: { url: NPC_SHEET_3, cols: 2, rows: 2, col: 1, row: 1 },
  npc_oracle: { url: NPC_SHEET_4, cols: 2, rows: 1, col: 0, row: 0 },
  npc_pharaoh: { url: NPC_SHEET_4, cols: 2, rows: 1, col: 1, row: 0 },
};

const NPC_HEAD_SHEET_1 = 'assets/sprites/npc_head_sheet_1.jpg';
const NPC_HEAD_SHEET_2 = 'assets/sprites/npc_head_sheet_2.jpg';
const NPC_HEAD_SHEET_3 = 'assets/sprites/npc_head_sheet_3.jpg';
const NPC_HEAD_SHEET_4 = 'assets/sprites/npc_head_sheet_4.jpg';

const NPC_HEAD_AVATAR_SHEETS = {
  npc_scout: { url: NPC_HEAD_SHEET_1, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_forager: { url: NPC_HEAD_SHEET_1, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_cook: { url: NPC_HEAD_SHEET_1, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 0.68 },
  npc_tinker: { url: NPC_HEAD_SHEET_1, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 0.7 },
  npc_medic: { url: NPC_HEAD_SHEET_2, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_sentry: { url: NPC_HEAD_SHEET_2, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_diver: { url: NPC_HEAD_SHEET_2, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 0.7 },
  npc_pearl: { url: NPC_HEAD_SHEET_2, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 0.68 },
  npc_archaeologist: { url: NPC_HEAD_SHEET_3, cols: 2, rows: 2, col: 0, row: 0, headCropRatio: 1 },
  npc_guardian: { url: NPC_HEAD_SHEET_3, cols: 2, rows: 2, col: 1, row: 0, headCropRatio: 1 },
  npc_alchemist: { url: NPC_HEAD_SHEET_3, cols: 2, rows: 2, col: 0, row: 1, headCropRatio: 1 },
  npc_artisan: { url: NPC_HEAD_SHEET_3, cols: 2, rows: 2, col: 1, row: 1, headCropRatio: 1 },
  npc_oracle: { url: NPC_HEAD_SHEET_4, cols: 2, rows: 1, col: 0, row: 0, headCropRatio: 0.72 },
  npc_pharaoh: { url: NPC_HEAD_SHEET_4, cols: 2, rows: 1, col: 1, row: 0, headCropRatio: 0.7 },
};

// 职业立绘 / 头像映射（对应 H5 HERO_UI_POSE_URLS / HERO_AVATAR_URLS）
const HERO_CLASS_POSE_IMAGES = {
  gun: GAME_IMAGES.heroGunnerUiPose,
  magic: GAME_IMAGES.heroMageUiPose,
  bow: GAME_IMAGES.heroArcherUiPose,
  cannon: GAME_IMAGES.heroCannonUiPose,
};
const HERO_CLASS_AVATAR_IMAGES = {
  gun: GAME_IMAGES.heroGunnerAvatar,
  magic: GAME_IMAGES.heroMageAvatar,
  bow: GAME_IMAGES.heroArcherAvatar,
  cannon: GAME_IMAGES.heroCannonAvatar,
};


const MAP_BG = {
  1: 'assets/textures/map_forest.jpg',
  2: 'assets/textures/map_ocean.jpg',
  3: 'assets/textures/map_desert.jpg',
  4: 'assets/textures/map_forest_dark.jpg',
  5: 'assets/textures/map_ocean_abyss.jpg',
  6: 'assets/textures/map_desert_tomb.jpg',
};

const MAPS = h5.MAPS.map((m) => ({
  ...m,
  lobbyBg: MAP_BG[m.id] || m.lobbyBg,
  battleBg: MAP_BG[m.id] || m.battleBg,
}));

const STAGES = h5.STAGES;

module.exports = {
  ...h5,
  ADS_ENABLED,
  GAME_IMAGES,
  COMIC_STORIES,
  NPC_AVATAR_SHEETS,
  NPC_HEAD_AVATAR_SHEETS,
  HERO_CLASS_POSE_IMAGES,
  HERO_CLASS_AVATAR_IMAGES,
  MAPS,
  STAGES,
};
