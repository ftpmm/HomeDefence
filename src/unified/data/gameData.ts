import * as h5 from '../../data/gameData';
import type { NpcAvatarSpec, NpcId } from '../../types/game';

export * from '../../data/gameData';

export const GAME_IMAGES = {
  ...h5.GAME_IMAGES,
  splashKeyArt: 'assets/textures/splash_key_art.jpg',
  loadingForestBee: 'assets/textures/loading_forest_bee.jpg',
  rescueCageSprite: 'assets/sprites/rescue_cage_q.jpg',
  woodenTrapCageSprite: 'assets/sprites/wooden_trap_cage_q.jpg',
  bossWarningArt: 'assets/sprites/boss_warning_art.jpg',
  rewardRibbonHeader: 'assets/sprites/reward_ribbon_header.jpg',
  homelandYieldBtn: 'assets/sprites/homeland_yield_btn.jpg',
  activityHudMine: 'assets/sprites/activity_hud_mine.jpg',
  activityHudMist: 'assets/sprites/activity_hud_mist.jpg',
  activityHudPier: 'assets/sprites/activity_hud_pier.jpg',
  activityModalMine: 'assets/sprites/activity_modal_mine.jpg',
  activityModalMist: 'assets/sprites/activity_modal_mist.jpg',
  activityModalPier: 'assets/sprites/activity_modal_pier.jpg',
  altarRuneArchBg: 'assets/sprites/altar_rune_arch_bg.jpg',
  altarRuneMandala: 'assets/sprites/altar_rune_mandala.jpg',
  campWorldMap: 'assets/textures/homeland_village_map.jpg',
  comicIntroPage: 'assets/comics/comic_intro_full_1.jpg',
  comicIntroPage2: 'assets/comics/comic_intro_full_2.jpg',
  comicRescuePage: 'assets/comics/comic_rescue_full_1.jpg',
  comicCtaButton: 'assets/comics/comic_cta_button.jpg',
  heroGunnerUiPose: 'assets/hero_class/hero_gunner_ui_pose.jpg',
  heroMageUiPose: 'assets/hero_class/hero_mage_ui_pose.jpg',
  heroArcherUiPose: 'assets/hero_class/hero_archer_ui_pose.jpg',
  heroCannonUiPose: 'assets/hero_class/hero_cannon_ui_pose.jpg',
  heroGunnerAvatar: 'assets/hero_class/hero_gunner_avatar.jpg',
  heroMageAvatar: 'assets/hero_class/hero_mage_avatar.jpg',
  heroArcherAvatar: 'assets/hero_class/hero_archer_avatar.jpg',
  heroCannonAvatar: 'assets/hero_class/hero_cannon_avatar.jpg',
  heroChibiGun: 'assets/hero_class/hero_chibi_gun.jpg',
  heroChibiMagic: 'assets/hero_class/hero_chibi_magic.jpg',
  heroChibiBow: 'assets/hero_class/hero_chibi_bow.jpg',
  heroChibiCannon: 'assets/hero_class/hero_chibi_cannon.jpg',
  armoryStageBackdrop: 'assets/hero_class/armory_stage_bg.jpg',
  uiWoodFramePanel: 'assets/hero_class/ui_wood_frame_panel.jpg',
  ruinsGuardianEmblem: 'assets/ruins/ruins_guardian_emblem.jpg',
  ruinsWorldMap: 'assets/ruins/ruins_world_map.jpg',
  ruinsCrystalNode: 'assets/ruins/ruins_crystal_node.jpg',
  ruinsCofferNode: 'assets/ruins/ruins_coffer_node.jpg',
  ruinsWellSpring: 'assets/ruins/ruins_well_spring.jpg',
  ruinsForgeHammer: 'assets/ruins/ruins_forge_hammer.jpg',
  altarBtnMatrix: 'assets/ruins/altar_btn_matrix.jpg',
  altarBtnForge: 'assets/ruins/altar_btn_forge.jpg',
  altarBtnTrial: 'assets/ruins/altar_btn_trial.jpg',
  altarBtnWell: 'assets/ruins/altar_btn_well.jpg',
  altarBtnSearch: 'assets/ruins/altar_btn_search.jpg',
  guardianTrialArenaBg: 'assets/ruins/guardian_trial_arena_bg.jpg',
  mistWorldMap: 'assets/mist/mist_world_map.jpg',
  mistUiPanel: 'assets/mist/mist_ui_panel.jpg',
  mistUiBanner: 'assets/mist/mist_ui_banner.jpg',
  mistItemIconsSheet: 'assets/mist/mist_item_icons_sheet.jpg',
  mistPotionIconsSheet: 'assets/mist/mist_potion_icons_sheet.jpg',
  mistFogNode: 'assets/mist/mist_fog_node.jpg',
  mistBossWisp: 'assets/mist/mist_boss_wisp.jpg',
  mistRoadBg: 'assets/mist/mist_road_mid_v3.jpg',
  mistMidTrees: 'assets/mist/mist_parallax_fg_trees_v2.jpg',
  mistParallaxFar: 'assets/mist/mist_parallax_far.jpg',
  mistParallaxFgBot: 'assets/mist/mist_parallax_fg_bot.jpg',
  mistParallaxFgTop: 'assets/mist/mist_parallax_fg_top.jpg',
  mistCampCauldron: 'assets/mist/mist_camp_cauldron.jpg',
  mistSpiritGuide: 'assets/mist/mist_spirit_guide.jpg',
  mistRoadEventsSheet: 'assets/mist/mist_road_events_sheet.jpg',
  mistRoadHazardsSheet: 'assets/mist/mist_road_hazards_sheet.jpg',
  mistCauldronChamberEmerald: 'assets/mist/mist_cauldron_chamber_emerald.jpg',
  mistCauldronChamberAmber: 'assets/mist/mist_cauldron_chamber_amber.jpg',
  mistCauldronChamberMoon: 'assets/mist/mist_cauldron_chamber_moon.jpg',
  mistCauldronChamberViolet: 'assets/mist/mist_cauldron_chamber_violet.jpg',
  mistAlchemyCauldronHero: 'assets/mist/mist_alchemy_cauldron_hero.jpg',
  pierWorldMap: 'assets/pier/pier_world_map.jpg',
  mineVerticalMap: 'assets/mine/mine_vertical_map.jpg',
  mineTileSoil: 'assets/mine/mine_tile_soil_cel.jpg',
  mineTileStone: 'assets/mine/mine_tile_stone.jpg',
  mineTileIronstone: 'assets/mine/mine_tile_ironstone.jpg',
  mineTileObsidian: 'assets/mine/mine_tile_obsidian.jpg',
  mineTileBedrock: 'assets/mine/mine_tile_bedrock.jpg',
  mineCrackOverlay: 'assets/sprites/mine_crack_overlay.jpg',
};

const COMIC_PAGE_IMAGE_MAP: Record<string, string> = {
  'intro-page-1': GAME_IMAGES.comicIntroPage,
  'intro-page-2': GAME_IMAGES.comicIntroPage2,
  'rescue-page-1': GAME_IMAGES.comicRescuePage,
};

export const COMIC_STORIES: Record<'intro' | 'rescue', h5.ComicStoryConfig> = {
  intro: {
    ...h5.COMIC_STORIES.intro,
    pages: h5.COMIC_STORIES.intro.pages.map((page) => ({
      ...page,
      pageImage: COMIC_PAGE_IMAGE_MAP[page.id] || page.pageImage,
    })),
  },
  rescue: {
    ...h5.COMIC_STORIES.rescue,
    pages: h5.COMIC_STORIES.rescue.pages.map((page) => ({
      ...page,
      pageImage: COMIC_PAGE_IMAGE_MAP[page.id] || page.pageImage,
    })),
  },
};

const NPC_SHEET_1 = 'assets/sprites/npc_sheet_witch_1.jpg';
const NPC_SHEET_2 = 'assets/sprites/npc_sheet_witch_2.jpg';
const NPC_SHEET_3 = 'assets/sprites/npc_sheet_witch_3.jpg';
const NPC_SHEET_4 = 'assets/sprites/npc_sheet_witch_4.jpg';

const NPC_SHEET_BY_INDEX = [NPC_SHEET_1, NPC_SHEET_2, NPC_SHEET_3, NPC_SHEET_4];

export const NPC_AVATAR_SHEETS: Record<NpcId, NpcAvatarSpec> = Object.fromEntries(
  Object.entries(h5.NPC_AVATAR_SHEETS).map(([npcId, spec]) => {
    const match = String(spec.url).match(/npc_sheet_witch_(\d)/);
    const sheetIdx = match ? Math.max(0, Math.min(3, Number(match[1]) - 1)) : 0;
    return [npcId, { ...spec, url: NPC_SHEET_BY_INDEX[sheetIdx] }];
  })
) as Record<NpcId, NpcAvatarSpec>;

const NPC_HEAD_SHEET_1 = 'assets/sprites/npc_head_sheet_1.jpg';
const NPC_HEAD_SHEET_2 = 'assets/sprites/npc_head_sheet_2.jpg';
const NPC_HEAD_SHEET_3 = 'assets/sprites/npc_head_sheet_3.jpg';
const NPC_HEAD_SHEET_4 = 'assets/sprites/npc_head_sheet_4.jpg';

const NPC_HEAD_SHEET_BY_INDEX = [
  NPC_HEAD_SHEET_1,
  NPC_HEAD_SHEET_2,
  NPC_HEAD_SHEET_3,
  NPC_HEAD_SHEET_4,
];

export const NPC_HEAD_AVATAR_SHEETS = Object.fromEntries(
  Object.entries(h5.NPC_HEAD_AVATAR_SHEETS).map(([npcId, spec]) => {
    const match = String(spec.url).match(/npc_head_sheet_(\d)/);
    const sheetIdx = match ? Math.max(0, Math.min(3, Number(match[1]) - 1)) : 0;
    return [npcId, { ...spec, url: NPC_HEAD_SHEET_BY_INDEX[sheetIdx] }];
  })
) as typeof h5.NPC_HEAD_AVATAR_SHEETS;

export const HERO_CLASS_POSE_IMAGES = {
  gun: GAME_IMAGES.heroGunnerUiPose,
  magic: GAME_IMAGES.heroMageUiPose,
  bow: GAME_IMAGES.heroArcherUiPose,
  cannon: GAME_IMAGES.heroCannonUiPose,
};

export const HERO_CLASS_AVATAR_IMAGES = {
  gun: GAME_IMAGES.heroGunnerAvatar,
  magic: GAME_IMAGES.heroMageAvatar,
  bow: GAME_IMAGES.heroArcherAvatar,
  cannon: GAME_IMAGES.heroCannonAvatar,
};

export const HERO_CLASS_CHIBI_IMAGES = {
  gun: GAME_IMAGES.heroChibiGun,
  magic: GAME_IMAGES.heroChibiMagic,
  bow: GAME_IMAGES.heroChibiBow,
  cannon: GAME_IMAGES.heroChibiCannon,
};

const MAP_BG: Record<number, string> = {
  1: 'assets/textures/map_forest.jpg',
  2: 'assets/textures/map_ocean.jpg',
  3: 'assets/textures/map_desert.jpg',
  4: 'assets/textures/map_forest_dark.jpg',
  5: 'assets/textures/map_ocean_abyss.jpg',
  6: 'assets/textures/map_desert_tomb.jpg',
};

export const MAPS = h5.MAPS.map((m) => ({
  ...m,
  lobbyBg: MAP_BG[m.id] || m.lobbyBg,
  battleBg: MAP_BG[m.id] || m.battleBg,
}));
