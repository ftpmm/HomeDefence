try { globalThis.__MINIGAME_CDN_CONFIG__ = require("./cdnConfig.js"); } catch (e) {}
(() => {
  // <define:__BUNDLED_ASSET_MANIFEST__>
  var define_BUNDLED_ASSET_MANIFEST_default = { assetVersion: "1.0.3", generatedAt: "2026-12-11T12:01:45.959Z", totalFiles: 121, files: { "assets/audio/bgm_battle.mp3": "e9add884419e", "assets/audio/bgm_lobby.mp3": "91e2abf0325b", "assets/audio/boss_shatter.mp3": "a33c4deee1de", "assets/audio/boss_warning.mp3": "78550e29f57b", "assets/audio/buff.mp3": "f49c2ede4ad9", "assets/audio/chest_unlock.mp3": "ed3b6640110b", "assets/audio/click.mp3": "eef2d2998d92", "assets/audio/crate_break.mp3": "00301d9712a9", "assets/audio/damage.mp3": "dd50c397c1a3", "assets/audio/defeat.mp3": "054cdf8966e7", "assets/audio/explosion_heavy.mp3": "c50784bfce9b", "assets/audio/explosion.mp3": "77b9120a2396", "assets/audio/hit.mp3": "c325aceea848", "assets/audio/pop.mp3": "e36358fd6c04", "assets/audio/shoot.mp3": "972732d9dfd5", "assets/audio/victory.mp3": "1cac0eabf556", "assets/comics/comic_cta_button.jpg": "a4956cdfea96", "assets/comics/comic_intro_full_1.jpg": "eb980cd2f6ac", "assets/comics/comic_intro_full_2.jpg": "cdb6de51f70c", "assets/comics/comic_rescue_full_1.jpg": "00bc4ba706da", "assets/hero_class/armory_stage_bg.jpg": "66f55f318586", "assets/hero_class/hero_archer_avatar.jpg": "b8656a0b933a", "assets/hero_class/hero_archer_ui_pose.jpg": "c1cffb7b7a68", "assets/hero_class/hero_cannon_avatar.jpg": "4aa2824b7c88", "assets/hero_class/hero_cannon_ui_pose.jpg": "e7d7766f1e0c", "assets/hero_class/hero_gunner_avatar.jpg": "ea8e319f26e6", "assets/hero_class/hero_gunner_ui_pose.jpg": "82c46122a0d6", "assets/hero_class/hero_mage_avatar.jpg": "645db5475a25", "assets/hero_class/hero_mage_ui_pose.jpg": "7c314855c987", "assets/hero_class/ui_wood_frame_panel.jpg": "f12ce8cf84ce", "assets/heroes/banana.png": "0fe09ce68508", "assets/heroes/basketball.png": "fa9ba7a75da6", "assets/heroes/battery.png": "33b652e622c3", "assets/heroes/boomerang.png": "0893bc7da87e", "assets/heroes/bullet.png": "c28aa0772e64", "assets/heroes/caishen.png": "4c50f13cc164", "assets/heroes/capsule.png": "407a12c40df7", "assets/heroes/cleaver.png": "8735c3e14394", "assets/heroes/dragon.png": "64191e9e7db8", "assets/heroes/droplet.png": "4c8d5dc61e04", "assets/heroes/fan.png": "5afbcb468b10", "assets/heroes/fireman.png": "47835298da8c", "assets/heroes/fist.png": "7de4df0616df", "assets/heroes/flashlight.png": "3c82df5a81c4", "assets/heroes/icepalm.png": "27bccfaaa3ba", "assets/heroes/icetea.png": "8a8ba6beba05", "assets/heroes/icicle.png": "937881bc12e3", "assets/heroes/laserbeam.png": "33c652934023", "assets/heroes/luckycat.png": "2ed066c9148a", "assets/heroes/monstereye.png": "905d799b52db", "assets/heroes/needle.png": "ec63432febf7", "assets/heroes/paperplane.png": "7b654cce352e", "assets/heroes/pea.png": "37b3f6698d86", "assets/heroes/plug.png": "36797db90a72", "assets/heroes/poop.png": "087e796bf03d", "assets/heroes/relic.png": "eb1060795757", "assets/heroes/sausage.png": "dfb70c4cbec2", "assets/heroes/sword.png": "252601ebb1b8", "assets/heroes/tianlong.png": "97e0fcf2af15", "assets/heroes/tornado.png": "a4ffa4711102", "assets/heroes/trieye.png": "3a93f9ab9686", "assets/heroes/vine.png": "7852429d97c5", "assets/heroes/wanbing.png": "5a77f8a7b514", "assets/heroes/wheel.png": "65256685f24f", "assets/heroes/wukong.png": "dd7c297431c1", "assets/icons/chest_diamond.png": "dfc649cdb03e", "assets/icons/chest_gold.png": "b7525285bee8", "assets/icons/chest_wood.png": "009362cba4d5", "assets/icons/lock.png": "af705d3b731b", "assets/icons/mat_blue.png": "95129c10641b", "assets/icons/mat_gold.png": "3912ab7efbb7", "assets/icons/mat_green.png": "cc6e943b09c0", "assets/icons/mat_purple.png": "380b55775c2f", "assets/icons/res_coin.png": "3ee6c2b3a56e", "assets/icons/res_gem.png": "62f3a7b4fe6c", "assets/icons/res_meat.png": "5ee716a3b9d4", "assets/icons/res_ticket.png": "44fdbe95b31b", "assets/icons/shard.png": "d2f2eca5e54b", "assets/shop/chest_epic.png": "ab130cb4ee35", "assets/shop/chest_normal.png": "bd55879f3e9c", "assets/shop/pack_coin.png": "141b25605a88", "assets/shop/pack_gem.png": "63fbf5206578", "assets/shop/sunset_banner.jpg": "ce6ab4a573b0", "assets/shop/workshop_banner.jpg": "18419c9a6eb8", "assets/sprites/boss_desert.png": "9ef22c121eda", "assets/sprites/boss_forest.png": "df9f897de08f", "assets/sprites/boss_ocean.png": "07537173b2f0", "assets/sprites/boss_warning_art.jpg": "f98969dbbb09", "assets/sprites/chest_gold.png": "8932398784b3", "assets/sprites/chest_wood.png": "5960b2e6dc95", "assets/sprites/hero_battle.png": "d4455440ea7c", "assets/sprites/homeland_yield_btn.jpg": "a6a9671955ed", "assets/sprites/monster_desert_scarab.png": "9b1e6ec9097c", "assets/sprites/monster_desert_scorpion.png": "dd17f4213533", "assets/sprites/monster_desert.png": "1b930a3e3c82", "assets/sprites/monster_forest_beetle.png": "5c06bfd5230e", "assets/sprites/monster_forest_wasp.png": "767de9ffc6a3", "assets/sprites/monster_forest.png": "a324ccf379ed", "assets/sprites/monster_ocean_crab.png": "00b2756ed505", "assets/sprites/monster_ocean_jelly.png": "069b6f20f2f5", "assets/sprites/monster_ocean.png": "9a2165d0bc90", "assets/sprites/npc_head_sheet_1.jpg": "c08578f7e192", "assets/sprites/npc_head_sheet_2.jpg": "ecc5d5339f6d", "assets/sprites/npc_head_sheet_3.jpg": "9c1b8153fbf7", "assets/sprites/npc_head_sheet_4.jpg": "6ebe51c8ff9d", "assets/sprites/npc_sheet_witch_1.jpg": "b35c72e6dd66", "assets/sprites/npc_sheet_witch_2.jpg": "f6ff380cbd42", "assets/sprites/npc_sheet_witch_3.jpg": "877434619108", "assets/sprites/npc_sheet_witch_4.jpg": "39fad68e33c9", "assets/sprites/rescue_cage_q.jpg": "ed517c39944a", "assets/sprites/reward_ribbon_header.jpg": "0c075fbf096b", "assets/sprites/wooden_trap_cage_q.jpg": "bd3ad40e1394", "assets/textures/homeland_village_map.jpg": "9020e26b62c1", "assets/textures/loading_forest_bee.jpg": "801b49a2ad1b", "assets/textures/map_desert_tomb.jpg": "3e69fbd6ad9e", "assets/textures/map_desert.jpg": "4a38cff0fb50", "assets/textures/map_forest_dark.jpg": "7329effcd8c7", "assets/textures/map_forest.jpg": "22da299cea98", "assets/textures/map_ocean_abyss.jpg": "ce330593e60a", "assets/textures/map_ocean.jpg": "3567ed1343e9", "assets/textures/splash_key_art.jpg": "85d3a2ef5491" } };

  // <define:import.meta.env>
  var define_import_meta_env_default = {};

  // src/data/gameData.ts
  var battleDesertBg = "assets/textures/map_desert.jpg";
  var battleForestBg = "assets/textures/map_forest.jpg";
  var battleUnderwaterBg = "assets/textures/map_ocean.jpg";
  var bossDesertPharaoh = "assets/sprites/boss_desert.png";
  var bossForestBee = "assets/sprites/boss_forest.png";
  var bossOceanLeviathan = "assets/sprites/boss_ocean.png";
  var loadingForestBee = "assets/textures/loading_forest_bee.jpg";
  var lobbyUnderwaterBg = "assets/textures/map_ocean.jpg";
  var monsterDesertScarab = "assets/sprites/monster_desert_scarab.png";
  var monsterDesertScorpion = "assets/sprites/monster_desert_scorpion.png";
  var monsterDesertSprite = "assets/sprites/monster_desert.png";
  var monsterForestBeetle = "assets/sprites/monster_forest_beetle.png";
  var monsterForestSprite = "assets/sprites/monster_forest.png";
  var monsterForestWasp = "assets/sprites/monster_forest_wasp.png";
  var monsterOceanCrab = "assets/sprites/monster_ocean_crab.png";
  var monsterOceanJelly = "assets/sprites/monster_ocean_jelly.png";
  var monsterOceanSprite = "assets/sprites/monster_ocean.png";
  var campWorldMap = "assets/textures/homeland_village_map.jpg";
  var npcSheetWitch1 = "assets/sprites/npc_sheet_witch_1.jpg";
  var npcSheetWitch2 = "assets/sprites/npc_sheet_witch_2.jpg";
  var npcSheetWitch3 = "assets/sprites/npc_sheet_witch_3.jpg";
  var npcSheetWitch4 = "assets/sprites/npc_sheet_witch_4.jpg";
  var npcHeadSheet1 = "assets/sprites/npc_head_sheet_1.jpg";
  var npcHeadSheet2 = "assets/sprites/npc_head_sheet_2.jpg";
  var npcHeadSheet3 = "assets/sprites/npc_head_sheet_3.jpg";
  var npcHeadSheet4 = "assets/sprites/npc_head_sheet_4.jpg";
  var bossWarningArt = "assets/sprites/boss_warning_art.jpg";
  var rescueCageSprite = "assets/sprites/rescue_cage_q.jpg";
  var splashKeyArt = "assets/textures/splash_key_art.jpg";
  var comicIntroPage = "assets/comics/comic_intro_full_1.jpg";
  var comicIntroPage2 = "assets/comics/comic_intro_full_2.jpg";
  var comicRescuePage = "assets/comics/comic_rescue_full_1.jpg";
  var comicCtaButton = "assets/comics/comic_cta_button.jpg";
  var heroBattleSprite = "assets/sprites/hero_battle.png";
  var magicTrapCageSprite = "assets/sprites/wooden_trap_cage_q.jpg";
  var claimChestIcon = "assets/icons/chest_gold.png";
  var shopHeaderBanner = "assets/shop/sunset_banner.jpg";
  var upgradeHeaderBanner = "assets/shop/workshop_banner.jpg";
  var rewardPopupPanel = "assets/hero_class/ui_wood_frame_panel.jpg";
  var rewardRibbonHeader = "assets/sprites/reward_ribbon_header.jpg";
  var homelandYieldBtn = "assets/sprites/homeland_yield_btn.jpg";
  var heroGunnerUiPose = "assets/hero_class/hero_gunner_ui_pose.jpg";
  var heroMageUiPose = "assets/hero_class/hero_mage_ui_pose.jpg";
  var heroArcherUiPose = "assets/hero_class/hero_archer_ui_pose.jpg";
  var heroCannonUiPose = "assets/hero_class/hero_cannon_ui_pose.jpg";
  var heroGunnerAvatar = "assets/hero_class/hero_gunner_avatar.jpg";
  var heroMageAvatar = "assets/hero_class/hero_mage_avatar.jpg";
  var heroArcherAvatar = "assets/hero_class/hero_archer_avatar.jpg";
  var heroCannonAvatar = "assets/hero_class/hero_cannon_avatar.jpg";
  var armoryStageBackdrop = "assets/hero_class/armory_stage_bg.jpg";
  var uiWoodFramePanel = "assets/hero_class/ui_wood_frame_panel.jpg";
  var chestSupplyGold = "";
  var chestSupplyWood = "";
  var ADS_ENABLED = false;
  var GAME_IMAGES = {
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
    uiWoodFramePanel
  };
  var COMIC_STORIES = {
    intro: {
      id: "intro",
      title: "\u5E8F\u7AE0 \xB7 \u5C0F\u9547\u5371\u673A",
      ctaLabel: "\u7ACB\u5373\u51FA\u51FB \xB7 \u7B2C 1 \u5173",
      pages: [
        {
          id: "intro-page-1",
          title: "\u5E8F\u7AE0\uFF08\u4E0A\uFF09\xB7 \u5C0F\u9547\u7A81\u88AD",
          subtitle: "\u7B2C 1 \u7BC7 / \u5171 2 \u7BC7",
          pageImage: comicIntroPage,
          nextLabel: "\u7EE7\u7EED\u6545\u4E8B \xB7 \u4E0B\u7BC7",
          panels: [
            {
              id: "intro-1-p1",
              clipPath: "polygon(0% 0%, 100% 0%, 100% 32.2%, 0% 38.6%)",
              bubble: {
                speaker: "\u9547\u4E0A\u6751\u6C11",
                role: "villager",
                text: "\u6551\u547D\u554A\uFF01\u8702\u738B\u5E26\u7740\u602A\u7269\u95EF\u8FDB\u9547\u91CC\u6293\u8D70\u4E61\u4EB2\u4E86\uFF01",
                topPct: 2.2,
                rightPct: 2.5,
                maxWidthPct: 46,
                tailDir: "down"
              },
              caption: "\u66AE\u8272\u964D\u4E34\uFF0C\u68EE\u6797\u8702\u738B\u7387\u9886\u602A\u6F6E\u7A81\u88AD\u5C0F\u9547\uFF0C\u5C06\u60CA\u614C\u5931\u63AA\u7684\u6751\u6C11\u9501\u8FDB\u56DA\u7B3C\uFF01"
            },
            {
              id: "intro-1-p2",
              clipPath: "polygon(0% 38.0%, 100% 31.6%, 100% 58.4%, 0% 65.2%)",
              bubble: {
                speaker: "\u7126\u6025\u7684\u4E61\u4EB2",
                role: "villager",
                text: "\u52C7\u58EB\u5FEB\u505C\u6B65\uFF01\u5927\u5BB6\u5168\u88AB\u63A0\u53BB\u8FF7\u96FE\u68EE\u6797\u4E86\uFF0C\u6C42\u6C42\u4F60\u6551\u6551\u4ED6\u4EEC\uFF01",
                topPct: 35.8,
                leftPct: 3,
                maxWidthPct: 48,
                tailDir: "down"
              },
              caption: "\u9547\u53E3\u77F3\u95E8\u5916\uFF0C\u4FA5\u5E78\u9003\u51FA\u7684\u4E61\u4EB2\u6025\u5207\u6C42\u52A9\uFF0C\u4E3B\u89D2\u7ACB\u523B\u542F\u52A8\u88C5\u7532\u6218\u8F66\u88C5\u586B\u94DC\u5F39\uFF01"
            },
            {
              id: "intro-1-p3",
              clipPath: "polygon(0% 64.6%, 100% 57.8%, 100% 100%, 0% 100%)",
              bubble: {
                speaker: "\u6218\u8F66\u4E3B\u89D2",
                role: "hero",
                text: "\u522B\u5BB3\u6015\uFF01\u5B88\u4F4F\u5C0F\u9547\u3001\u6551\u56DE\u4E61\u4EB2\u5C31\u4EA4\u7ED9\u6211\u548C\u8FD9\u53F0\u6218\u8F66\u5427\uFF01",
                topPct: 64.5,
                leftPct: 3,
                maxWidthPct: 48,
                tailDir: "down"
              },
              caption: "\u4E3B\u89D2\u9A7E\u8F66\u51B2\u4E0A\u68EE\u6797\u77F3\u6865\uFF0C\u8FCE\u7740\u6797\u95F4\u591C\u98CE\u5411\u8702\u738B\u602A\u6F6E\u6253\u54CD\u7B2C\u4E00\u8F6E\u53CD\u51FB\uFF01"
            }
          ]
        },
        {
          id: "intro-page-2",
          title: "\u5E8F\u7AE0\uFF08\u4E0B\uFF09\xB7 \u6865\u5934\u8FFD\u51FB",
          subtitle: "\u7B2C 2 \u7BC7 / \u5171 2 \u7BC7",
          pageImage: comicIntroPage2,
          nextLabel: "\u7ACB\u5373\u51FA\u51FB \xB7 \u7B2C 1 \u5173",
          panels: [
            {
              id: "intro-2-p1",
              clipPath: "polygon(0% 0%, 100% 0%, 100% 31.6%, 0% 38.2%)",
              bubble: {
                speaker: "\u68EE\u6797\u8702\u738B",
                role: "boss",
                text: "\u53EF\u6076\u7684\u94C1\u76AE\u6218\u8F66\uFF01\u5FEB\u628A\u4FD8\u864F\u5E26\u8FDB\u6DF1\u6797\u6865\u5934\u5E03\u9635\u62E6\u4F4F\u4ED6\uFF01",
                topPct: 2.2,
                leftPct: 3,
                maxWidthPct: 49,
                tailDir: "right"
              },
              caption: "\u8FDE\u53D1\u94DC\u5F39\u70B8\u98DE\u524D\u6392\u5C0F\u602A\uFF0C\u8702\u738B\u607C\u7F9E\u6210\u6012\uFF0C\u62CE\u7740\u6728\u7B3C\u9000\u5F80\u6865\u5934\u6DF1\u5904\uFF01"
            },
            {
              id: "intro-2-p2",
              clipPath: "polygon(0% 37.6%, 100% 31.0%, 100% 53.2%, 0% 60.6%)",
              bubble: {
                speaker: "\u963F\u6728\uFF08\u88AB\u56F0\u6751\u6C11\uFF09",
                role: "villager",
                text: "\u6069\u4EBA\u5C31\u5728\u540E\u9762\uFF01\u5FEB\u51B2\u7834\u524D\u9762\u602A\u9635\u628A\u7B3C\u5B50\u7838\u5F00\uFF01",
                topPct: 33.2,
                leftPct: 33,
                maxWidthPct: 38,
                tailDir: "right"
              },
              caption: "\u6218\u8F66\u70AE\u5854\u84C4\u80FD\u9501\u5B9A\u8702\u738B\u51A0\u5195\uFF0C\u88AB\u56F0\u56DA\u7B3C\u7684\u65A5\u5019\u963F\u6728\u594B\u529B\u6325\u624B\u547C\u6551\uFF01"
            },
            {
              id: "intro-2-p3",
              clipPath: "polygon(0% 60.0%, 100% 52.6%, 100% 100%, 0% 100%)",
              bubble: {
                speaker: "\u6218\u8F66\u4E3B\u89D2",
                role: "hero",
                text: "\u706B\u529B\u5168\u5F00\uFF01\u51FB\u7834\u8865\u7ED9\u6728\u7BB1\u5F3A\u5316\u6218\u8F66\uFF0C\u628A\u602A\u7269\u5168\u90E8\u8F70\u98DE\uFF01",
                topPct: 59.8,
                leftPct: 3,
                maxWidthPct: 42,
                tailDir: "down"
              },
              caption: "\u53CC\u7EBF\u77F3\u6865\u602A\u6F6E\u903C\u8FD1\uFF0C\u4E3B\u89D2\u6301\u67AA\u5C31\u4F4D\u2014\u2014\u7B2C 1 \u5173\u8425\u6551\u4E4B\u6218\u4E00\u89E6\u5373\u53D1\uFF01"
            }
          ]
        }
      ]
    },
    rescue: {
      id: "rescue",
      title: "\u5F52\u4E61 \xB7 \u91CD\u5EFA\u4E4B\u59CB",
      ctaLabel: "\u62A4\u9001\u56DE\u6751 \xB7 \u56DE\u5C0F\u9547",
      pages: [
        {
          id: "rescue-page-1",
          title: "\u5F52\u4E61 \xB7 \u91CD\u5EFA\u4E4B\u59CB",
          subtitle: "\u8425\u6551\u51EF\u65CB\u7BC7",
          pageImage: comicRescuePage,
          nextLabel: "\u62A4\u9001\u56DE\u6751 \xB7 \u56DE\u5C0F\u9547",
          panels: [
            {
              id: "rescue-1-p1",
              clipPath: "polygon(0% 0%, 100% 0%, 100% 30.2%, 0% 37.2%)",
              bubble: {
                speaker: "\u963F\u6728",
                role: "villager",
                text: "\u54C7\uFF01\u9B54\u6CD5\u9501\u94FE\u788E\u6389\u4E86\uFF01\u8C22\u8C22\u4F60\u6253\u8D25\u5927\u8702\u738B\u6551\u4E86\u6211\uFF01",
                topPct: 2.2,
                leftPct: 30,
                maxWidthPct: 46,
                tailDir: "down"
              },
              caption: "\u8702\u738B\u7729\u6655\u8D25\u9000\uFF0C\u7D2B\u8272\u5C01\u5370\u5E94\u58F0\u788E\u88C2\uFF0C\u65A5\u5019\u963F\u6728\u6B22\u547C\u7740\u8DC3\u51FA\u6728\u7B3C\uFF01"
            },
            {
              id: "rescue-1-p2",
              clipPath: "polygon(0% 36.6%, 100% 29.6%, 100% 57.8%, 0% 64.8%)",
              bubble: {
                speaker: "\u963F\u6728",
                role: "villager",
                text: "\u94C1\u5320\u7089\u7684\u706B\u5149\u8FD8\u4EAE\u7740\uFF01\u592A\u597D\u4E86\uFF0C\u6211\u4EEC\u7EC8\u4E8E\u56DE\u5230\u5BB6\u56ED\u5C0F\u9547\u5566\uFF01",
                topPct: 32.5,
                leftPct: 33,
                maxWidthPct: 44,
                tailDir: "down"
              },
              caption: "\u82B1\u74E3\u968F\u98CE\u98D8\u843D\uFF0C\u6218\u8F66\u62A4\u9001\u963F\u6728\u6CBF\u7740\u77F3\u9053\u51EF\u65CB\u56DE\u5230\u6E29\u6696\u7684\u5BB6\u56ED\u5E7F\u573A\uFF01"
            },
            {
              id: "rescue-1-p3",
              clipPath: "polygon(0% 64.2%, 100% 57.2%, 100% 100%, 0% 100%)",
              bubble: {
                speaker: "\u963F\u6728",
                role: "villager",
                text: "\u4EE5\u540E\u5C0F\u9547\u540E\u52E4\u4FA6\u5BDF\u5305\u5728\u6211\u8EAB\u4E0A\uFF01\u8FD9\u628A\u5F3A\u5149\u624B\u7535\u548C\u8DEF\u7EBF\u56FE\u8BF7\u6536\u597D\uFF01",
                topPct: 62.5,
                leftPct: 22,
                maxWidthPct: 54,
                tailDir: "down"
              },
              caption: "\u56DE\u5230\u9547\u53E3\u5E7F\u573A\uFF0C\u963F\u6728\u5174\u51B2\u51B2\u732E\u51FA\u8DEF\u7EBF\u56FE\u4E0E\u5F3A\u5149\u624B\u7535\u6B66\u5668\uFF0C\u643A\u624B\u91CD\u5EFA\u5BB6\u56ED\uFF01"
            }
          ]
        }
      ]
    }
  };
  var NPC_AVATAR_SHEETS = {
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
    npc_pharaoh: { url: npcSheetWitch4, cols: 2, rows: 1, col: 1, row: 0 }
  };
  var NPC_HEAD_AVATAR_SHEETS = {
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
    npc_pharaoh: { url: npcHeadSheet4, cols: 2, rows: 1, col: 1, row: 0, headCropRatio: 0.7 }
  };
  var MAX_HERO_LEVEL = 25;
  var HERO_CLASSES = {
    gun: {
      id: "gun",
      name: "\u827E\u7433",
      title: "\u9ECE\u660E\u5B88\u671B\u8005 \xB7 \u827E\u7433",
      squadName: "\u9ECE\u660E\u5B88\u671B\u5C0F\u961F",
      rarityLabel: "SSR",
      subtitle: "\u5168\u80FD\u706B\u529B\u4E0E\u81F4\u547D\u4F1A\u5FC3\u4E13\u7CBE",
      unlockStage: 0,
      unlockGems: 0,
      accentColor: "#38bdf8",
      badgeGradient: "from-sky-500 to-blue-600",
      description: "\u8EAB\u7A7F\u6218\u672F\u84DD\u7532\u3001\u7ECF\u9A8C\u4E30\u5BCC\u7684\u5148\u950B\u961F\u957F\u3002\u80FD\u9A7E\u9A6D\u4EFB\u610F\u6B66\u5668\u5E76\u8D4B\u4E88\u5168\u961F\u7A33\u5B9A\u7684\u653B\u51FB\u529B\u3001\u66B4\u51FB\u4E0E\u591A\u5F39\u9053\u9F50\u5C04\u52A0\u6210\u3002",
      chibiQuote: "\u6240\u6709\u88C5\u5907\u5DF2\u5C31\u4F4D\uFF0C\u7784\u51C6\u9632\u7EBF\u524D\u65B9\u5168\u5F39\u53D1\u5C04\uFF01",
      baseAtk: 140,
      baseHp: 1120,
      baseCritPct: 10,
      affixes: [
        {
          id: "gun_atk",
          name: "\u6218\u672F\u706B\u529B\u7EDF\u5FA1",
          shortTag: "\u5168\u6B66\u5668\u4F24\u5BB3",
          unlockBreakthrough: 0,
          color: "#38bdf8",
          describe: (lv, bt) => {
            const pct = Math.round(12 + Math.max(0, lv - 1) * 2.5 + bt * 8);
            return `\u51FA\u9635\u671F\u95F4\uFF0C\u6240\u6709\u5DF2\u88C5\u5907\u6B66\u5668\u7684\u653B\u51FB\u4F24\u5BB3\u63D0\u9AD8 +${pct}%`;
          },
          effectTag: (lv, bt) => `\u4F24\u5BB3 +${Math.round(12 + Math.max(0, lv - 1) * 2.5 + bt * 8)}%`
        },
        {
          id: "gun_crit",
          name: "\u81F4\u547D\u5F31\u70B9\u6821\u51C6",
          shortTag: "\u66B4\u51FB\u4E0E\u66B4\u4F24",
          unlockBreakthrough: 1,
          color: "#f59e0b",
          describe: (lv, bt) => {
            const cPct = Math.round(8 + Math.max(0, lv - 1) * 0.8 + bt * 4);
            const dPct = Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 15);
            return `\u6240\u6709\u6B66\u5668\u66B4\u51FB\u7387 +${cPct}%\uFF0C\u66B4\u51FB\u4F24\u5BB3\u989D\u5916\u63D0\u5347 +${dPct}%`;
          },
          effectTag: (lv, bt) => `\u66B4\u51FB +${Math.round(8 + Math.max(0, lv - 1) * 0.8 + bt * 4)}%`
        },
        {
          id: "gun_barrage",
          name: "\u8D85\u8F7D\u9F50\u5C04\u534F\u8BAE",
          shortTag: "\u4E3B\u69FD\u5F39\u9053\u4E0E\u7A7F\u900F",
          unlockBreakthrough: 2,
          color: "#c084fc",
          describe: (lv, bt) => {
            const streams = bt >= 3 || lv >= 18 ? 2 : 1;
            const pierce = 1 + (bt >= 3 ? 1 : 0);
            return `1\u53F7\u4F4D\u6B66\u5668\u989D\u5916\u589E\u52A0 +${streams} \u9053\u9F50\u5C04\u5F39\u9053\uFF0C\u5168\u6B66\u5668\u7A7F\u900F\u76EE\u6807 +${pierce}`;
          },
          effectTag: (lv, bt) => `\u5F39\u9053 +${bt >= 3 || lv >= 18 ? 2 : 1}`
        }
      ]
    },
    magic: {
      id: "magic",
      name: "\u83F2\u5A1C",
      title: "\u661F\u7A79\u79D8\u6CD5\u5E08 \xB7 \u83F2\u5A1C",
      squadName: "\u79D8\u6CD5\u5171\u9E23\u56E2",
      rarityLabel: "SSR",
      subtitle: "\u6025\u901F\u65BD\u6CD5\u4E0E\u51B0\u706B\u53CC\u7CFB\u9644\u9B54",
      unlockStage: 4,
      unlockGems: 180,
      accentColor: "#c084fc",
      badgeGradient: "from-purple-500 to-fuchsia-600",
      description: "\u7CBE\u901A\u661F\u7A79\u9B54\u5BFC\u79D8\u672F\u7684\u5C11\u5973\u6CD5\u5E08\u3002\u65E0\u8BBA\u642D\u914D\u4F55\u79CD\u6B66\u5668\uFF0C\u90FD\u80FD\u5927\u5E45\u7F29\u77ED\u653B\u901F\u51B7\u5374\u5E76\u4E3A\u653B\u51FB\u9644\u52A0\u707C\u70E7\u4E0E\u51B0\u971C\u51CF\u901F\u3002",
      chibiQuote: "\u5143\u7D20\u5171\u9E23\u5B8C\u6BD5\uFF0C\u8BA9\u51B0\u706B\u98CE\u66B4\u5E2D\u5377\u6574\u6761\u77F3\u6865\u5427\uFF01",
      baseAtk: 132,
      baseHp: 1050,
      baseCritPct: 9,
      affixes: [
        {
          id: "magic_haste",
          name: "\u5965\u672F\u6025\u901F\u548F\u5531",
          shortTag: "\u5168\u6B66\u5668\u653B\u901F",
          unlockBreakthrough: 0,
          color: "#c084fc",
          describe: (lv, bt) => {
            const pct = Math.round(14 + Math.max(0, lv - 1) * 2 + bt * 7);
            return `\u7F29\u77ED\u6240\u6709\u6B66\u5668\u5C04\u51FB\u51B7\u5374\uFF0C\u5168\u961F\u653B\u51FB\u9891\u7387\u63D0\u9AD8 +${pct}%`;
          },
          effectTag: (lv, bt) => `\u653B\u901F +${Math.round(14 + Math.max(0, lv - 1) * 2 + bt * 7)}%`
        },
        {
          id: "magic_burn",
          name: "\u70BD\u7130\u9B54\u7EB9\u9644\u9B54",
          shortTag: "\u547D\u4E2D\u6301\u7EED\u707C\u70E7",
          unlockBreakthrough: 1,
          color: "#fb923c",
          describe: (lv, bt) => {
            const pct = Math.round(18 + Math.max(0, lv - 1) * 2 + bt * 8);
            return `\u4EFB\u610F\u6B66\u5668\u547D\u4E2D\u654C\u4EBA\u65F6\u9644\u52A0\u300C\u70BD\u7130\u707C\u70E7\u300D\uFF0C\u6BCF\u79D2\u9020\u6210\u547D\u4E2D\u4F24\u5BB3 ${pct}% \u7684\u706B\u7130\u4F24\u5BB3`;
          },
          effectTag: (lv, bt) => `\u707C\u70E7 ${Math.round(18 + Math.max(0, lv - 1) * 2 + bt * 8)}%`
        },
        {
          id: "magic_frost",
          name: "\u6781\u5BD2\u65F6\u95F4\u9886\u57DF",
          shortTag: "\u547D\u4E2D\u51B0\u7F13\u63A7\u573A",
          unlockBreakthrough: 2,
          color: "#38bdf8",
          describe: (lv, bt) => {
            const pct = Math.min(48, Math.round(22 + Math.max(0, lv - 1) * 1 + bt * 6));
            return `\u6240\u6709\u6B66\u5668\u547D\u4E2D\u76EE\u6807\u65F6\u89E6\u53D1\u51B0\u971C\u8FDF\u7F13\uFF0C\u964D\u4F4E\u602A\u7269 ${pct}% \u79FB\u52A8\u901F\u5EA6\u6301\u7EED 2.2 \u79D2`;
          },
          effectTag: (lv, bt) => `\u51CF\u901F ${Math.min(48, Math.round(22 + Math.max(0, lv - 1) * 1 + bt * 6))}%`
        }
      ]
    },
    bow: {
      id: "bow",
      name: "\u7FBD\u6C50",
      title: "\u75BE\u98CE\u6E38\u4FA0 \xB7 \u7FBD\u6C50",
      squadName: "\u82CD\u7A79\u65A5\u5019\u961F",
      rarityLabel: "SSR",
      subtitle: "\u8D2F\u7A7F\u75BE\u5C04\u4E0E\u6218\u5730\u7EED\u822A\u6536\u5272",
      unlockStage: 6,
      unlockGems: 260,
      accentColor: "#4ade80",
      badgeGradient: "from-emerald-500 to-teal-600",
      description: "\u8EAB\u59FF\u77EB\u5065\u7684\u6797\u95F4\u6E38\u4FA0\u3002\u53EF\u6307\u6325\u4EFB\u4F55\u6B66\u5668\u6253\u51FA\u9AD8\u901F\u7A7F\u523A\u4E0E\u6536\u5272\u56DE\u8840\u6548\u679C\uFF0C\u9006\u98CE\u5C40\u4E2D\u66F4\u80FD\u6FC0\u53D1\u72C2\u66B4\u4F24\u5BB3\u3002",
      chibiQuote: "\u5C4F\u606F\u51DD\u795E\uFF0C\u6BCF\u4E00\u53D1\u653B\u51FB\u90FD\u5C06\u8D2F\u7A7F\u6574\u652F\u602A\u6F6E\uFF01",
      baseAtk: 138,
      baseHp: 1080,
      baseCritPct: 12,
      affixes: [
        {
          id: "bow_pierce",
          name: "\u75BE\u98CE\u8D2F\u7A7F\u5370\u8BB0",
          shortTag: "\u7A7F\u900F\u4E0E\u5F39\u901F",
          unlockBreakthrough: 0,
          color: "#4ade80",
          describe: (lv, bt) => {
            const pierce = 1 + (bt >= 2 || lv >= 12 ? 1 : 0);
            const spd = Math.round(15 + Math.max(0, lv - 1) * 2 + bt * 6);
            return `\u6240\u6709\u76F4\u98DE\u6B66\u5668\u7A7F\u900F +${pierce}\uFF0C\u5F39\u9053\u98DE\u884C\u901F\u5EA6\u63D0\u5347 +${spd}%`;
          },
          effectTag: (lv, bt) => `\u7A7F\u900F +${1 + (bt >= 2 || lv >= 12 ? 1 : 0)}`
        },
        {
          id: "bow_siphon",
          name: "\u730E\u624B\u751F\u673A\u6C72\u53D6",
          shortTag: "\u51FB\u6740\u4FEE\u5899+\u66B4\u51FB",
          unlockBreakthrough: 1,
          color: "#22d3ee",
          describe: (lv, bt) => {
            const heal = Math.round(4 + Math.max(0, lv - 1) * 0.6 + bt * 3);
            const crit = Math.round(6 + bt * 3);
            return `\u5168\u6B66\u5668\u66B4\u51FB\u7387 +${crit}%\uFF0C\u6BCF\u51FB\u9000\u4E00\u540D\u602A\u7269\u6062\u590D\u9632\u7EBF ${heal} \u70B9\u8010\u4E45\u503C`;
          },
          effectTag: (lv, bt) => `\u51FB\u6740\u56DE\u8840 +${Math.round(4 + Math.max(0, lv - 1) * 0.6 + bt * 3)}`
        },
        {
          id: "bow_berserk",
          name: "\u7EDD\u5883\u72D9\u6740\u672C\u80FD",
          shortTag: "\u4F4E\u8840\u91CF\u7206\u53D1",
          unlockBreakthrough: 2,
          color: "#f43f5e",
          describe: (lv, bt) => {
            const pct = Math.round(28 + Math.max(0, lv - 1) * 2.5 + bt * 12);
            return `\u5F53\u9632\u7EBF\u8010\u4E45\u4F4E\u4E8E 65% \u65F6\uFF0C\u5168\u961F\u6B66\u5668\u4F24\u5BB3\u989D\u5916\u6FC0\u589E +${pct}%`;
          },
          effectTag: (lv, bt) => `\u9006\u5883\u4F24\u5BB3 +${Math.round(28 + Math.max(0, lv - 1) * 2.5 + bt * 12)}%`
        }
      ]
    },
    cannon: {
      id: "cannon",
      name: "\u6D1B\u7433",
      title: "\u91CD\u88C5\u5DE5\u7A0B\u5B98 \xB7 \u6D1B\u7433",
      squadName: "\u91CD\u94C1\u58C1\u5792\u90E8",
      rarityLabel: "SSR",
      subtitle: "\u94C1\u58C1\u62A4\u76FE\u3001\u9707\u8361\u51FB\u9000\u4E0E\u53CC\u500D\u6218\u5229",
      unlockStage: 8,
      unlockGems: 340,
      accentColor: "#fb923c",
      badgeGradient: "from-orange-500 to-red-600",
      description: "\u7CBE\u901A\u6218\u8F66\u6539\u88C5\u4E0E\u91CD\u706B\u529B\u9632\u5FA1\u7684\u5DE5\u7A0B\u5E08\u3002\u5927\u5E45\u52A0\u539A\u9632\u7EBF\u8010\u4E45\u3001\u5F3A\u5316\u51FB\u9000\u4E0E\u6728\u7BB1\u7834\u574F\u529B\uFF0C\u5E76\u63D0\u5347\u6218\u540E\u91D1\u5E01\u6750\u6599\u6389\u843D\u3002",
      chibiQuote: "\u62A4\u7532\u5DF2\u710A\u6B7B\uFF0C\u628A\u602A\u7269\u8F70\u51FA\u9632\u7EBF\u5916\u8FD8\u80FD\u987A\u624B\u635E\u6218\u5229\u54C1\uFF01",
      baseAtk: 130,
      baseHp: 1380,
      baseCritPct: 8,
      affixes: [
        {
          id: "cannon_fortify",
          name: "\u590D\u5408\u88C5\u7532\u9632\u7EBF",
          shortTag: "\u9632\u7EBF\u8010\u4E45\u4E0A\u9650",
          unlockBreakthrough: 0,
          color: "#fb923c",
          describe: (lv, bt) => {
            const hp = Math.round(240 + Math.max(0, lv - 1) * 45 + bt * 150);
            return `\u6218\u8F66\u6728\u6805\u9632\u7EBF\u6700\u5927\u8010\u4E45\u503C\u989D\u5916\u589E\u52A0 +${hp} \u70B9\uFF0C\u5927\u5E45\u63D0\u9AD8\u5BB9\u9519\u7387`;
          },
          effectTag: (lv, bt) => `\u8010\u4E45 +${Math.round(240 + Math.max(0, lv - 1) * 45 + bt * 150)}`
        },
        {
          id: "cannon_impact",
          name: "\u91CD\u9524\u9707\u8361\u7834\u7BB1",
          shortTag: "\u51FB\u9000\u4E0E\u62C6\u7BB1\u4F24\u5BB3",
          unlockBreakthrough: 1,
          color: "#facc15",
          describe: (lv, bt) => {
            const kb = Math.round(30 + Math.max(0, lv - 1) * 3 + bt * 15);
            const cratePct = Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 12);
            return `\u5168\u6B66\u5668\u51FB\u9000\u8DDD\u79BB\u63D0\u5347 +${kb}%\uFF0C\u5BF9\u6218\u672F\u8865\u7ED9\u6728\u7BB1\u7684\u4F24\u5BB3\u63D0\u9AD8 +${cratePct}%`;
          },
          effectTag: (lv, bt) => `\u7834\u7BB1 +${Math.round(25 + Math.max(0, lv - 1) * 3 + bt * 12)}%`
        },
        {
          id: "cannon_bounty",
          name: "\u6218\u5229\u54C1\u56DE\u6536\u6539\u88C5",
          shortTag: "\u91D1\u5E01\u4E0E\u6750\u6599\u7206\u7387",
          unlockBreakthrough: 2,
          color: "#34d399",
          describe: (lv, bt) => {
            const lootPct = Math.round(20 + Math.max(0, lv - 1) * 1.5 + bt * 10);
            return `\u6218\u6597\u7ED3\u7B97\u65F6\uFF0C\u91D1\u5E01\u6536\u76CA\u4E0E\u5404\u54C1\u9636\u6B66\u5668\u6750\u6599\u6389\u843D\u989D\u5916\u63D0\u5347 +${lootPct}%`;
          },
          effectTag: (lv, bt) => `\u6218\u5229 +${Math.round(20 + Math.max(0, lv - 1) * 1.5 + bt * 10)}%`
        }
      ]
    }
  };
  var HERO_CLASS_ORDER = ["gun", "magic", "bow", "cannon"];
  var HERO_DEFAULT_WEAPONS = {
    gun: "bullet",
    magic: "fireman",
    bow: "needle",
    cannon: "poop"
  };
  var DEFAULT_WEAPON_IDS = ["bullet", "fireman", "needle", "poop"];
  function getHeroDefaultWeapon(heroClassId) {
    return HERO_DEFAULT_WEAPONS[heroClassId] || "bullet";
  }
  function isDefaultHeroWeapon(weaponId) {
    return DEFAULT_WEAPON_IDS.includes(weaponId);
  }
  function getHeroClassForDefaultWeapon(weaponId) {
    for (const cid of HERO_CLASS_ORDER) {
      if (HERO_DEFAULT_WEAPONS[cid] === weaponId) return cid;
    }
    return null;
  }
  var MATERIAL_TIERS = {
    green: {
      id: "green",
      name: "\u7CBE\u94C1\u96F6\u4EF6",
      shortName: "\u7EFF\u6750",
      tierIndex: 1,
      color: "#4ade80",
      borderColor: "#16a34a",
      bgGradient: "from-emerald-500 to-green-700",
      dropDesc: "1~4\u7EA7\u6B66\u5668\u5F3A\u5316\u57FA\u7840\u6750\u6599\uFF08\u5168\u5173\u5361\u6218\u6597\u6389\u843D\uFF09"
    },
    blue: {
      id: "blue",
      name: "\u79D8\u94F6\u6838\u5FC3",
      shortName: "\u84DD\u6750",
      tierIndex: 2,
      color: "#38bdf8",
      borderColor: "#0284c7",
      bgGradient: "from-sky-400 to-blue-700",
      dropDesc: "5~9\u7EA7\u6B66\u5668\u5F3A\u5316\u4E0E\u7A81\u7834 I \u9636\u6750\u6599\uFF08\u7B2C3\u5173\u8D77\u6389\u843D\uFF09"
    },
    purple: {
      id: "purple",
      name: "\u661F\u8F89\u6676\u6838",
      shortName: "\u7D2B\u6750",
      tierIndex: 3,
      color: "#c084fc",
      borderColor: "#9333ea",
      bgGradient: "from-purple-400 to-violet-700",
      dropDesc: "10~14\u7EA7\u6B66\u5668\u5F3A\u5316\u4E0E\u7A81\u7834 II \u9636\u6750\u6599\uFF08\u7B2C6\u5173\u8D77\u6389\u843D\uFF09"
    },
    gold: {
      id: "gold",
      name: "\u795E\u94F8\u5723\u6676",
      shortName: "\u91D1\u6750",
      tierIndex: 4,
      color: "#facc15",
      borderColor: "#d97706",
      bgGradient: "from-amber-300 to-orange-600",
      dropDesc: "15\u7EA7\u4EE5\u4E0A\u6B66\u5668\u5F3A\u5316\u4E0E\u7A81\u7834 III \u9636\u6750\u6599\uFF08\u7B2C10\u5173\u8D77\u6389\u843D\uFF09"
    }
  };
  var MATERIAL_TIER_ORDER = ["green", "blue", "purple", "gold"];
  var MAX_WEAPON_LEVEL = 25;
  var HEROES = {
    bullet: {
      id: "bullet",
      name: "\u5B50\u5F39",
      rarity: "common",
      role: "\u57FA\u7840\u6B66\u5668 \xB7 \u5355\u4F53\u76F4\u7EBF\u901F\u5C04",
      description: "\u6807\u51C6\u6807\u914D\u94DC\u58F3\u5B50\u5F39\uFF0C\u5C04\u901F\u7A33\u5B9A\uFF0C\u547D\u4E2D\u9996\u4E2A\u654C\u4EBA\u5373\u5F15\u7206\uFF0C\u9002\u5408\u4EFB\u610F\u82F1\u96C4\u88C5\u914D\u4F5C\u4E3A\u4E3B\u8F93\u51FA\u3002",
      attackSummary: "\u76F4\u7EBF\u5355\u53D1\u5B50\u5F39 \xB7 \u65E0\u7A7F\u900F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u9AD8\u57FA\u7840\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u7B49\u7EA7\u4E0A\u9650",
      unlockNote: "\u827E\u7433\u9ED8\u8BA4\u81EA\u5E26\u6B66\u5668\uFF08\u968F\u827E\u7433\u5347\u7EA7\u540C\u6B65\u5F3A\u5316\uFF09",
      weaponName: "\u8FDE\u53D1\u94DC\u5F39",
      baseDamage: 28,
      fireIntervalMs: 310,
      projectileSpeed: 700,
      accentColor: "#eab308",
      unlockGems: 0,
      upgradeBaseCoins: 40,
      canStarter: true
    },
    wukong: {
      id: "wukong",
      name: "\u91D1\u7B8D\u68D2",
      rarity: "common",
      role: "\u91CD\u88C5\u6B66\u5668 \xB7 \u5B9A\u70B9\u65CB\u98CE\u8303\u56F4\u6301\u7EED",
      description: "\u5411\u524D\u65B9\u76EE\u6807\u70B9\u6295\u63B7\u65CB\u8F6C\u91D1\u7B8D\u68D2\uFF0C\u5230\u8FBE\u76EE\u6807\u4F4D\u7F6E\u540E\u60AC\u505C\u65CB\u8F6C\uFF0C\u5BF9\u5706\u5F62\u8303\u56F4\u5185\u6240\u6709\u654C\u4EBA\u95F4\u9694\u9020\u6210\u6301\u7EED\u4F24\u5BB3\u3002",
      attackSummary: "\u98DE\u51FA\u60AC\u505C\u65CB\u8F6C \xB7 \u8303\u56F4\u6301\u7EED\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u65CB\u98CE\u51B2\u51FB\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u653E\u9AD8\u9636\u9762\u677F\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C3\u5173\u540E\u5F00\u653E",
      unlockStage: 3,
      weaponName: "\u5982\u610F\u91D1\u7B8D\u68D2",
      baseDamage: 24,
      fireIntervalMs: 1350,
      projectileSpeed: 460,
      accentColor: "#f59e0b",
      unlockGems: 0,
      upgradeBaseCoins: 55,
      canStarter: false
    },
    needle: {
      id: "needle",
      name: "\u9488",
      rarity: "common",
      role: "\u7A7F\u523A\u6B66\u5668 \xB7 \u9AD8\u7A7F\u900F\u7A7F\u523A\u98DE\u9488",
      description: "\u7275\u5F15\u7EA2\u7EBF\u53D1\u5C04\u9AD8\u901F\u94F6\u9488\uFF0C\u81EA\u5E26\u591A\u76EE\u6807\u76F4\u7EBF\u7A7F\u900F\u4E0E\u7CBE\u51C6\u6536\u5272\u80FD\u529B\u3002",
      attackSummary: "\u9AD8\u901F\u76F4\u7EBF\u7A7F\u523A \xB7 \u7A7F\u900F\u591A\u540D\u654C\u4EBA",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u98DE\u9488\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u4F24\u5BB3\u52A0\u6210",
      unlockNote: "\u7FBD\u6C50\u9ED8\u8BA4\u81EA\u5E26\u6B66\u5668\uFF08\u968F\u7FBD\u6C50\u5347\u7EA7\u540C\u6B65\u5F3A\u5316\uFF09",
      weaponName: "\u7EA2\u7EBF\u94F6\u9488",
      baseDamage: 24,
      fireIntervalMs: 280,
      projectileSpeed: 840,
      accentColor: "#ef4444",
      unlockGems: 0,
      upgradeBaseCoins: 50,
      canStarter: true
    },
    flashlight: {
      id: "flashlight",
      name: "\u624B\u7535\u7B52",
      rarity: "common",
      role: "\u6218\u672F\u6B66\u5668 \xB7 \u524D\u65B9\u6247\u5F62\u6301\u7EED\u7167\u5C04",
      description: "\u5411\u524D\u65B9\u7167\u4EAE\u4E00\u7247\u6247\u5F62\u5F3A\u5149\u5149\u675F\u533A\u57DF\uFF0C\u5BF9\u5904\u4E8E\u6247\u5F62\u7167\u5C04\u8303\u56F4\u5185\u7684\u6240\u6709\u654C\u4EBA\u9020\u6210\u9AD8\u9891\u7387\u8303\u56F4\u5149\u675F\u4F24\u5BB3\u3002",
      attackSummary: "\u6247\u5F62\u5149\u675F\u7167\u5C04 \xB7 \u8303\u56F4\u5185\u7FA4\u4F53\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u5149\u675F\u4F24\u5BB3\uFF1B\u7A81\u7834\u63D0\u9AD8\u7B49\u7EA7\u4E0E\u9762\u677F\u500D\u7387",
      unlockNote: "\u7B2C1\u5173\u8425\u6551\u963F\u6728\u83B7\u8D60",
      unlockStage: 1,
      weaponName: "\u5F3A\u5149\u5C04\u7EBF",
      baseDamage: 26,
      fireIntervalMs: 480,
      projectileSpeed: 600,
      accentColor: "#38bdf8",
      unlockGems: 0,
      upgradeBaseCoins: 50,
      canStarter: false
    },
    poop: {
      id: "poop",
      name: "\u4FBF\u4FBF",
      rarity: "common",
      role: "\u63A7\u573A\u6B66\u5668 \xB7 \u843D\u5730\u81ED\u96FE\u51CF\u901F\u8150\u8680",
      description: "\u5411\u524D\u629B\u63B7\u7C98\u7A20\u4FBF\u4FBF\u56E2\uFF0C\u547D\u4E2D\u654C\u4EBA\u540E\u6E85\u5F00\u4E00\u6EE9\u6076\u81ED\u6CBC\u6CFD\uFF0C\u6301\u7EED\u51CF\u901F\u5E76\u8150\u8680\u8E29\u4E2D\u5176\u4E2D\u7684\u654C\u519B\u3002",
      attackSummary: "\u629B\u63B7\u7206\u88C2 \xB7 \u751F\u6210\u81ED\u96FE\u51CF\u901F\u6BD2\u533A",
      upgradeSummary: "\u5347\u7EA7\u63D0\u9AD8\u8150\u6BD2\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u5F3A\u5316\u4E0A\u9650",
      unlockNote: "\u6D1B\u6797\u9ED8\u8BA4\u81EA\u5E26\u6B66\u5668\uFF08\u968F\u6D1B\u6797\u5347\u7EA7\u540C\u6B65\u5F3A\u5316\uFF09",
      weaponName: "\u81ED\u81ED\u70B8\u5F39",
      baseDamage: 24,
      fireIntervalMs: 740,
      projectileSpeed: 510,
      accentColor: "#92400e",
      unlockGems: 0,
      upgradeBaseCoins: 45,
      canStarter: false
    },
    fireman: {
      id: "fireman",
      name: "\u5C0F\u706B\u4EBA",
      rarity: "uncommon",
      role: "\u706B\u7130\u6B66\u5668 \xB7 \u70C8\u7130\u707C\u70E7\u6301\u7EED\u70B9\u71C3",
      description: "\u653E\u51FA\u8DC3\u52A8\u524D\u8FDB\u7684\u5C0F\u706B\u4EBA\u7CBE\u7075\uFF0C\u649E\u51FB\u654C\u4EBA\u540E\u5F15\u53D1\u706B\u7130\u6E85\u5C04\u5E76\u9644\u5E26\u6301\u7EED\u71C3\u70E7\u6389\u8840\u6548\u679C\u3002",
      attackSummary: "\u706B\u7130\u5F39\u51B2\u649E \xB7 \u70B9\u71C3\u76EE\u6807\u6301\u7EED\u707C\u70E7",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u706B\u7130\u7206\u53D1\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u4E0A\u9650",
      unlockNote: "\u83F2\u5A1C\u9ED8\u8BA4\u81EA\u5E26\u6B66\u5668\uFF08\u968F\u83F2\u5A1C\u5347\u7EA7\u540C\u6B65\u5F3A\u5316\uFF09",
      weaponName: "\u70BD\u7130\u5C0F\u706B\u4EBA",
      baseDamage: 30,
      fireIntervalMs: 520,
      projectileSpeed: 580,
      accentColor: "#f97316",
      unlockGems: 0,
      upgradeBaseCoins: 55,
      canStarter: true
    },
    pea: {
      id: "pea",
      name: "\u8C4C\u8C46",
      rarity: "uncommon",
      role: "\u8FDE\u5C04\u6B66\u5668 \xB7 \u6781\u901F\u8FDE\u5C04\u53CC\u53D1\u8FDE\u5F39",
      description: "\u8FDE\u73E0\u53D1\u5C04\u9971\u6EE1\u7FE0\u7EFF\u8C4C\u8C46\u70AE\u5F39\uFF0C\u5C04\u901F\u8F7B\u5FEB\u7A33\u5B9A\uFF0C\u6301\u4E45\u538B\u5236\u524D\u6392\u602A\u6F6E\u3002",
      attackSummary: "\u591A\u53D1\u8FDE\u7EED\u901F\u5C04 \xB7 \u7A33\u5B9A\u8FDE\u53D1\u8F93\u51FA",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u70AE\u5F39\u5A01\u529B\uFF1B\u7A81\u7834\u63D0\u9AD8\u7B49\u7EA7\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C8\u5173\u6216\u62BD\u5361\u89E3\u9501",
      unlockStage: 8,
      weaponName: "\u8FDE\u53D1\u8C4C\u8C46\u70AE",
      baseDamage: 26,
      fireIntervalMs: 360,
      projectileSpeed: 740,
      accentColor: "#65a30d",
      unlockGems: 0,
      upgradeBaseCoins: 55,
      canStarter: true
    },
    sausage: {
      id: "sausage",
      name: "\u9999\u80A0",
      rarity: "uncommon",
      role: "\u7A7F\u523A\u6B66\u5668 \xB7 \u91CD\u78C5\u7A7F\u523A\u51FB\u9000",
      description: "\u53D1\u5C04\u7C97\u5927\u70E4\u9999\u80A0\u98DE\u5F39\uFF0C\u81EA\u5E26\u591A\u76EE\u6807\u7A7F\u523A\u4E0E\u51FB\u9000\u6548\u679C\uFF0C\u6709\u6548\u63A8\u5F00\u903C\u8FD1\u62A4\u680F\u7684\u8FD1\u6218\u602A\u3002",
      attackSummary: "\u7A7F\u523A\u591A\u540D\u654C\u4EBA \xB7 \u9644\u5E26\u51FB\u9000\u6548\u679C",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u7A7F\u900F\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u5F3A\u5316\u4E0A\u9650",
      unlockNote: "\u7B2C2\u5173\u8425\u6551\u5C0F\u827E\u83B7\u8D60",
      unlockStage: 2,
      weaponName: "\u9738\u738B\u70E4\u80A0",
      baseDamage: 36,
      fireIntervalMs: 540,
      projectileSpeed: 640,
      accentColor: "#dc2626",
      unlockGems: 0,
      upgradeBaseCoins: 60,
      canStarter: false
    },
    laserbeam: {
      id: "laserbeam",
      name: "\u6FC0\u5149\u675F",
      rarity: "uncommon",
      role: "\u5C04\u7EBF\u6B66\u5668 \xB7 \u8D2F\u7A7F\u6FC0\u5149\u77AC\u53D1\u76F4\u7A7F",
      description: "\u77AC\u53D1\u4E00\u9053\u9AD8\u80FD\u9752\u8272\u6FC0\u5149\u5C04\u7EBF\u76F4\u901A\u6218\u573A\u5C3D\u5934\uFF0C\u5149\u675F\u8DEF\u5F84\u4E0A\u7684\u6240\u6709\u654C\u4EBA\u4E0E\u6728\u7BB1\u90FD\u4F1A\u540C\u65F6\u53D7\u5230\u8D2F\u7A7F\u4F24\u5BB3\u3002",
      attackSummary: "\u5168\u7EB5\u6DF1\u77AC\u95F4\u6FC0\u5149 \xB7 \u6574\u5217\u5168\u7A7F\u900F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u6FC0\u5149\u7834\u574F\u529B\uFF1B\u7A81\u7834\u63D0\u5347\u9762\u677F\u4F24\u5BB3\u500D\u7387",
      unlockNote: "\u901A\u5173\u7B2C6\u5173\u89E3\u9501",
      unlockStage: 6,
      weaponName: "\u8109\u51B2\u6FC0\u5149\u675F",
      baseDamage: 38,
      fireIntervalMs: 680,
      projectileSpeed: 900,
      accentColor: "#06b6d4",
      unlockGems: 0,
      upgradeBaseCoins: 65,
      canStarter: false
    },
    fan: {
      id: "fan",
      name: "\u7535\u98CE\u6247",
      rarity: "epic",
      role: "\u63A7\u573A\u6B66\u5668 \xB7 \u5F3A\u98CE\u5439\u9000\u6247\u5F62\u63A7\u573A",
      description: "\u5411\u524D\u5439\u51FA\u5F3A\u52B2\u87BA\u65CB\u98D3\u98CE\u6CE2\uFF0C\u5927\u8303\u56F4\u51FB\u9000\u524D\u65B9\u602A\u6F6E\u5E76\u77ED\u6682\u51CF\u901F\uFF0C\u4E3A\u8F93\u51FA\u4E89\u53D6\u5145\u88D5\u65F6\u95F4\u3002",
      attackSummary: "\u5BBD\u5E45\u5F3A\u98CE\u51B2\u51FB \xB7 \u7FA4\u4F53\u5927\u5E45\u51FB\u9000",
      upgradeSummary: "\u5347\u7EA7\u63D0\u9AD8\u98CE\u538B\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u653E\u9AD8\u9636\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C7\u5173\u89E3\u9501",
      unlockStage: 7,
      weaponName: "\u65CB\u98CE\u5F3A\u529B\u6247",
      baseDamage: 28,
      fireIntervalMs: 760,
      projectileSpeed: 520,
      accentColor: "#94a3b8",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    icicle: {
      id: "icicle",
      name: "\u51B0\u9525",
      rarity: "epic",
      role: "\u51B0\u971C\u6B66\u5668 \xB7 \u6247\u5F62\u9F50\u5C04\u7A7F\u900F\u51B0\u7F13",
      description: "\u5411\u524D\u65B9\u6247\u5F62\u9F50\u5C04\u6570\u679A\u950B\u5229\u51B0\u9525\uFF0C\u7A7F\u900F\u654C\u4EBA\u5E76\u65BD\u52A045%\u6781\u5BD2\u51CF\u901F\uFF0C\u51BB\u7ED3\u6574\u7247\u602A\u7FA4\u63A8\u8FDB\u8282\u594F\u3002",
      attackSummary: "\u591A\u53D1\u51B0\u9525\u6247\u5C04 \xB7 \u7A7F\u900F+45%\u51CF\u901F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u5BD2\u51B0\u7A7F\u523A\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u9636\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C8\u5173\u89E3\u9501",
      unlockStage: 8,
      weaponName: "\u6781\u5BD2\u51B0\u9525\u9635",
      baseDamage: 27,
      fireIntervalMs: 540,
      projectileSpeed: 760,
      accentColor: "#7dd3fc",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    tornado: {
      id: "tornado",
      name: "\u9F99\u5377\u98CE",
      rarity: "epic",
      role: "\u805A\u602A\u6B66\u5668 \xB7 \u6E38\u8D70\u65CB\u98CE\u7275\u5F15\u7EDE\u6740",
      description: "\u53EC\u5524\u4E00\u80A1\u547C\u5578\u6E38\u8D70\u7684\u9F99\u5377\u98CE\u5E2D\u5377\u9053\u8DEF\uFF0C\u6301\u7EED\u5C06\u5468\u56F4\u602A\u7269\u5438\u5411\u98CE\u773C\u5E76\u6253\u51FA\u9AD8\u9891\u7EDE\u6740\u4F24\u5BB3\u3002",
      attackSummary: "\u6E38\u8D70\u6DA1\u6D41\u65CB\u98CE \xB7 \u805A\u602A\u7275\u5F15+\u591A\u6BB5\u7EDE\u6740",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u98CE\u773C\u7EDE\u6740\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u9762\u677F\u500D\u7387",
      unlockNote: "\u901A\u5173\u7B2C13\u5173\u89E3\u9501",
      unlockStage: 13,
      weaponName: "\u72C2\u66B4\u9F99\u5377\u98CE",
      baseDamage: 24,
      fireIntervalMs: 1450,
      projectileSpeed: 280,
      accentColor: "#cbd5e1",
      unlockGems: 0,
      upgradeBaseCoins: 85,
      canStarter: false
    },
    icetea: {
      id: "icetea",
      name: "\u51B0\u8336",
      rarity: "epic",
      role: "\u9886\u57DF\u6B66\u5668 \xB7 \u8D85\u8FDC\u51B0\u6C60\u5F3A\u529B\u63A7\u573A",
      description: "\u8FDC\u6295\u51B0\u9547\u7EA2\u8336\u74F6\u788E\u88C2\u94FA\u5F00\u8D85\u5927\u9762\u79EF\u5BD2\u51B0\u9886\u57DF\uFF0C\u5BF9\u9886\u57DF\u5185\u6240\u6709\u654C\u4EBA\u9020\u6210\u6301\u7EED\u51B0\u51BB\u4F24\u5BB3\u4E0E50%\u5F3A\u51CF\u901F\u3002",
      attackSummary: "\u8D85\u8FDC\u51B0\u8336\u70B8\u88C2 \xB7 \u5927\u8303\u56F4\u51B0\u57DF\u6301\u7EED\u51CF\u901F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u9AD8\u51B0\u57DF\u51BB\u4F24\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u5F3A\u5316\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u6216\u65B0\u4EBA\u597D\u793C1\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u6781\u51B0\u7EA2\u8336\u7206\u5F39",
      baseDamage: 28,
      fireIntervalMs: 820,
      projectileSpeed: 560,
      accentColor: "#d97706",
      unlockGems: 60,
      upgradeBaseCoins: 85,
      canStarter: false
    },
    paperplane: {
      id: "paperplane",
      name: "\u7EB8\u98DE\u673A",
      rarity: "epic",
      role: "\u7A7F\u68AD\u6B66\u5668 \xB7 \u66F2\u7EBF\u6ED1\u7FD4\u591A\u91CD\u7A7F\u900F",
      description: "\u653E\u98DE\u8F7B\u76C8\u94F6\u8272\u7EB8\u98DE\u673A\u6CBF\u7075\u52A8\u66F2\u7EBF\u6ED1\u7FD4\u7A7F\u68AD\uFF0C\u9AD8\u901F\u8FDE\u7EED\u7A7F\u900F\u591A\u540D\u654C\u4EBA\u540E\u98DE\u79BB\u6218\u573A\u3002",
      attackSummary: "S\u5F62\u66F2\u7EBF\u6ED1\u7FD4 \xB7 \u9AD8\u901F\u591A\u76EE\u6807\u7A7F\u900F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u6ED1\u7FD4\u5207\u5272\u4F24\u5BB3\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u75BE\u98CE\u7EB8\u98DE\u673A",
      baseDamage: 32,
      fireIntervalMs: 490,
      projectileSpeed: 680,
      accentColor: "#e2e8f0",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    battery: {
      id: "battery",
      name: "\u7535\u6C60",
      rarity: "epic",
      role: "\u611F\u7535\u6B66\u5668 \xB7 \u9AD8\u538B\u8109\u51B2\u8303\u56F4\u611F\u7535",
      description: "\u53D1\u5C04\u9AD8\u80FD\u7535\u6C60\u5F39\u547D\u4E2D\u540E\u91CA\u653E\u73AF\u5F62\u7535\u78C1\u8109\u51B2\u9707\u8361\uFF0C\u5BF9\u5468\u56F4\u6240\u6709\u654C\u519B\u6253\u51FA\u8303\u56F4\u611F\u7535\u7206\u53D1\u4F24\u5BB3\u3002",
      attackSummary: "\u547D\u4E2D\u5F15\u7206\u7535\u78C1\u73AF \xB7 \u7FA4\u4F53\u611F\u7535\u51B2\u51FB",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u611F\u7535\u8109\u51B2\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u653E\u7B49\u7EA7\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C5\u5173\u89E3\u9501",
      unlockStage: 5,
      weaponName: "\u8D85\u8F7D\u7535\u6C60\u5F39",
      baseDamage: 42,
      fireIntervalMs: 600,
      projectileSpeed: 640,
      accentColor: "#eab308",
      unlockGems: 0,
      upgradeBaseCoins: 85,
      canStarter: false
    },
    banana: {
      id: "banana",
      name: "\u9999\u8549",
      rarity: "epic",
      role: "\u56DE\u65CB\u6B66\u5668 \xB7 \u5F27\u7EBF\u56DE\u65CB\u6ED1\u5012\u51CF\u901F",
      description: "\u63B7\u51FA\u65CB\u8F6C\u5927\u9999\u8549\u6CBF\u5F27\u7EBF\u98DE\u51FA\u518D\u56DE\u65CB\u8FD4\u56DE\u6218\u8F66\uFF0C\u547D\u4E2D\u654C\u4EBA\u4F7F\u5176\u6253\u6ED1\u51CF\u901F\u5E76\u53D7\u5230\u5F80\u8FD4\u53CC\u6BB5\u4F24\u5BB3\u3002",
      attackSummary: "\u9999\u8549\u56DE\u65CB\u4E24\u6BB5\u4F24\u5BB3 \xB7 \u547D\u4E2D\u6253\u6ED1\u51CF\u901F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u56DE\u65CB\u7206\u53D1\uFF1B\u7A81\u7834\u89E3\u653E\u66F4\u9AD8\u9762\u677F",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u6ED1\u7A3D\u56DE\u65CB\u8549",
      baseDamage: 34,
      fireIntervalMs: 560,
      projectileSpeed: 610,
      accentColor: "#facc15",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    tianlong: {
      id: "tianlong",
      name: "\u5927\u5A01\u5929\u9F99",
      rarity: "epic",
      role: "\u8D2F\u7A7F\u6B66\u5668 \xB7 \u91D1\u9F99\u7834\u9635\u5168\u5217\u8D2F\u7A7F",
      description: "\u53EC\u5524\u91D1\u8272\u795E\u9F99\u547C\u5578\u5347\u817E\u51B2\u950B\uFF0C\u6240\u8FC7\u4E4B\u5904\u78BE\u538B\u8D2F\u7A7F\u6574\u6392\u602A\u7269\u5E76\u8FF8\u53D1\u91D1\u8272\u7B26\u6587\u51B2\u51FB\u3002",
      attackSummary: "\u91D1\u9F99\u76F4\u7EBF\u5486\u54EE\u51B2\u950B \xB7 \u5BBD\u5E45\u5168\u8D2F\u7A7F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u795E\u9F99\u7206\u53D1\u529B\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u4F24\u5BB3\u52A0\u6210",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u5927\u5A01\u5929\u9F99\u8BC0",
      baseDamage: 54,
      fireIntervalMs: 780,
      projectileSpeed: 720,
      accentColor: "#f59e0b",
      unlockGems: 0,
      upgradeBaseCoins: 95,
      canStarter: false
    },
    basketball: {
      id: "basketball",
      name: "\u7BEE\u7403",
      rarity: "epic",
      role: "\u5F39\u5C04\u6B66\u5668 \xB7 \u5F39\u8DF3\u704C\u7BEE\u8FDE\u7EED\u5F39\u5C04",
      description: "\u8F70\u51FA\u5F39\u6027\u5341\u8DB3\u7684\u6781\u901F\u7BEE\u7403\uFF0C\u5728\u8FB9\u754C\u4E0E\u654C\u4EBA\u4E4B\u95F4\u8FDE\u7EED\u9AD8\u901F\u5F39\u5C04\u591A\u6B21\uFF0C\u8D8A\u72ED\u7A84\u7684\u602A\u7FA4\u5F39\u8DF3\u8D8A\u723D\u5FEB\u3002",
      attackSummary: "\u654C\u7FA4\u4E0E\u8FB9\u754C\u8FDE\u73AF\u5F39\u5C04 \xB7 \u591A\u6B21\u78B0\u649E\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u91CD\u6263\u51B2\u51FB\uFF1B\u7A81\u7834\u89E3\u653E\u9AD8\u9636\u9762\u677F\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u65CB\u98CE\u704C\u7BEE\u5F39",
      baseDamage: 38,
      fireIntervalMs: 550,
      projectileSpeed: 640,
      accentColor: "#ea580c",
      unlockGems: 0,
      upgradeBaseCoins: 85,
      canStarter: false
    },
    monstereye: {
      id: "monstereye",
      name: "\u602A\u517D\u4E4B\u773C",
      rarity: "epic",
      role: "\u8FFD\u8E2A\u6B66\u5668 \xB7 \u9501\u5B9A\u8FFD\u8E2A\u7075\u80FD\u7206\u7834",
      description: "\u53D1\u5C04\u8BE1\u5F02\u7684\u602A\u517D\u9B54\u773C\u80FD\u91CF\u7403\u81EA\u52A8\u9501\u5B9A\u8FFD\u51FB\u76EE\u6807\uFF0C\u547D\u4E2D\u540E\u70B8\u5F00\u4E00\u5708\u7D2B\u7EA2\u7075\u80FD\u9707\u8361\u6CE2\u3002",
      attackSummary: "\u81EA\u52A8\u8FFD\u8E2A\u7D22\u654C \xB7 \u547D\u4E2D\u8303\u56F4\u7075\u80FD\u7206\u7834",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u7075\u80FD\u9707\u8361\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u653E\u9AD8\u7B49\u7EA7\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C18\u5173\u89E3\u9501",
      unlockStage: 18,
      weaponName: "\u51DD\u89C6\u9B54\u773C\u7403",
      baseDamage: 44,
      fireIntervalMs: 590,
      projectileSpeed: 620,
      accentColor: "#a855f7",
      unlockGems: 0,
      upgradeBaseCoins: 90,
      canStarter: false
    },
    trieye: {
      id: "trieye",
      name: "\u4E09\u773C\u5C04\u7EBF",
      rarity: "epic",
      role: "\u5C04\u7EBF\u6B66\u5668 \xB7 \u4E09\u8DEF\u5C04\u7EBF\u6247\u5F62\u7A7F\u900F",
      description: "\u540C\u65F6\u6FC0\u5C04\u5DE6\u4E2D\u53F3\u4E09\u9053\u7D2B\u9752\u9AD8\u80FD\u5C04\u7EBF\u8D2F\u7A7F\u4E09\u8DEF\u654C\u9635\uFF0C\u5927\u8303\u56F4\u8986\u76D6\u6218\u573A\u6E05\u602A\u6548\u7387\u6781\u9AD8\u3002",
      attackSummary: "\u4E09\u675F\u9AD8\u80FD\u5C04\u7EBF\u9F50\u53D1 \xB7 \u4E09\u7EBF\u7A7F\u900F\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u4E09\u7EBF\u5C04\u7EBF\u7834\u574F\u529B\uFF1B\u7A81\u7834\u63D0\u5347\u8F93\u51FA\u4E0A\u9650",
      unlockNote: "\u901A\u5173\u7B2C10\u5173\u89E3\u9501",
      unlockStage: 10,
      weaponName: "\u795E\u5A01\u4E09\u773C\u5C04\u7EBF",
      baseDamage: 30,
      fireIntervalMs: 520,
      projectileSpeed: 860,
      accentColor: "#c084fc",
      unlockGems: 0,
      upgradeBaseCoins: 90,
      canStarter: false
    },
    caishen: {
      id: "caishen",
      name: "\u8D22\u795E",
      rarity: "rare",
      role: "\u6563\u5C04\u6B66\u5668 \xB7 \u6563\u5C04\u5143\u5B9D\u989D\u5916\u4EA7\u91D1",
      description: "\u8D22\u795E\u70AE\u8F70\u51FA\u6210\u6392\u9EC4\u91D1\u5143\u5B9D\u5F39\u5E55\u6247\u5F62\u6563\u5C04\uFF0C\u547D\u4E2D\u654C\u4EBA\u6709\u6982\u7387\u989D\u5916\u6389\u843D\u5C40\u5185\u91D1\u5E01\u52A0\u901F\u53D1\u80B2\u3002",
      attackSummary: "\u9EC4\u91D1\u5143\u5B9D\u6563\u5C04 \xB7 \u547D\u4E2D\u989D\u5916\u6389\u91D1\u5E01",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u5143\u5B9D\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u4F24\u5BB3\u500D\u7387",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u6216\u65B0\u4EBA\u597D\u793C2\u89E3\u9501",
      weaponName: "\u805A\u5B9D\u5143\u5B9D",
      baseDamage: 24,
      fireIntervalMs: 420,
      projectileSpeed: 640,
      accentColor: "#f59e0b",
      unlockGems: 120,
      upgradeBaseCoins: 70,
      canStarter: false
    },
    sword: {
      id: "sword",
      name: "\u98DE\u5251",
      rarity: "rare",
      role: "\u8FFD\u8E2A\u6B66\u5668 \xB7 \u667A\u80FD\u8FFD\u8E2A\u76F4\u7EBF\u7A7F\u900F",
      description: "\u5FA1\u5251\u98DE\u51FA\u81EA\u52A8\u8FFD\u8E2A\u573A\u4E0A\u6700\u8FD1\u6216\u9AD8\u8840\u91CF\u76EE\u6807\u7684\u7075\u5251\uFF0C\u547D\u4E2D\u540E\u53EF\u7EE7\u7EED\u8D2F\u7A7F\u524D\u65B9\u654C\u4EBA\u3002",
      attackSummary: "\u81EA\u52A8\u8FFD\u8E2A\u9501\u654C \xB7 \u8D2F\u7A7F\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u98DE\u5251\u950B\u9510\u5EA6\uFF1B\u7A81\u7834\u89E3\u653E\u9AD8\u9636\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u9752\u51A5\u7075\u5251",
      baseDamage: 40,
      fireIntervalMs: 460,
      projectileSpeed: 760,
      accentColor: "#38bdf8",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    icepalm: {
      id: "icepalm",
      name: "\u51B0\u638C",
      rarity: "rare",
      role: "\u51B0\u971C\u6B66\u5668 \xB7 \u8303\u56F4\u51B0\u6D6A\u51CF\u901F\u63A7\u573A",
      description: "\u5411\u524D\u62CD\u51FA\u5DE8\u578B\u5BD2\u51B0\u638C\u6C14\uFF0C\u5927\u8303\u56F4\u7A7F\u900F\u654C\u4EBA\u5E76\u65BD\u52A038%\u6301\u7EED\u51CF\u901F\uFF0C\u663E\u8457\u5EF6\u7F13\u602A\u6F6E\u4E0E\u9996\u9886\u63A8\u8FDB\u3002",
      attackSummary: "\u5BBD\u5E45\u5BD2\u51B0\u51B2\u51FB \xB7 \u7A7F\u900F\u5E76\u51CF\u901F\u654C\u4EBA",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u7384\u51B0\u638C\u529B\uFF1B\u7A81\u7834\u63D0\u5347\u9762\u677F\u500D\u7387",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u7384\u51B0\u638C\u52B2",
      baseDamage: 32,
      fireIntervalMs: 620,
      projectileSpeed: 500,
      accentColor: "#22d3ee",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    wheel: {
      id: "wheel",
      name: "\u98CE\u706B\u8F6E",
      rarity: "rare",
      role: "\u5F39\u5C04\u6B66\u5668 \xB7 \u659C\u5411\u98DE\u8F6E\u649E\u5899\u53CD\u5F39",
      description: "\u6295\u63B7\u7099\u70ED\u65CB\u8F6C\u7684\u98CE\u706B\u8F6E\u659C\u5411\u5207\u5165\u654C\u9635\uFF0C\u89E6\u78B0\u9053\u8DEF\u4E24\u4FA7\u8FB9\u754C\u540E\u4F1A\u591A\u6B21\u53CD\u5F39\u5E76\u6301\u7EED\u7A7F\u900F\u5272\u8349\u3002",
      attackSummary: "\u9053\u8DEF\u8FB9\u754C\u591A\u6B21\u53CD\u5F39 \xB7 \u5F80\u8FD4\u7A7F\u900F\u5207\u5272",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u98CE\u706B\u5207\u5272\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u9501\u9AD8\u9636\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u70C8\u7130\u98CE\u706B\u8F6E",
      baseDamage: 34,
      fireIntervalMs: 580,
      projectileSpeed: 540,
      accentColor: "#f97316",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    boomerang: {
      id: "boomerang",
      name: "\u56DE\u65CB\u9556",
      rarity: "rare",
      role: "\u56DE\u65CB\u6B66\u5668 \xB7 \u53BB\u7A0B\u56DE\u7A0B\u4E24\u6BB5\u7A7F\u900F",
      description: "\u5411\u524D\u63B7\u51FA\u9AD8\u901F\u65CB\u8F6C\u7684\u56DB\u89D2\u56DE\u65CB\u9556\uFF0C\u7A7F\u900F\u654C\u7FA4\u5230\u8FBE\u9876\u70B9\u540E\u81EA\u52A8\u6298\u8FD4\u6218\u8F66\uFF0C\u6253\u51FA\u5F80\u8FD4\u4E24\u6BB5\u9AD8\u989D\u4F24\u5BB3\u3002",
      attackSummary: "\u98DE\u51FA\u6298\u8FD4\u56DE\u6536 \xB7 \u5F80\u8FD4\u53CC\u6BB5\u7A7F\u900F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u56DE\u65CB\u9510\u5229\u5EA6\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u75BE\u98CE\u56DE\u65CB\u9556",
      baseDamage: 35,
      fireIntervalMs: 560,
      projectileSpeed: 620,
      accentColor: "#eab308",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    cleaver: {
      id: "cleaver",
      name: "\u83DC\u5200",
      rarity: "rare",
      role: "\u66B4\u51FB\u6B66\u5668 \xB7 \u8D85\u9AD8\u66B4\u51FB\u91CD\u5288\u51FB\u9000",
      description: "\u62A1\u51FA\u6C89\u91CD\u65CB\u8F6C\u83DC\u5200\uFF0C\u62E5\u6709\u6781\u9AD8\u7684\u81EA\u5E26\u66B4\u51FB\u7387\u4E0E\u66B4\u4F24\u52A0\u6210\uFF0C\u547D\u4E2D\u524D\u6392\u91CD\u7532\u602A\u53EF\u5C0F\u5E45\u51FB\u9000\u3002",
      attackSummary: "\u9AD8\u66B4\u51FB\u65CB\u8F6C\u91CD\u5288 \xB7 \u9644\u5E26\u8F7B\u5EA6\u51FB\u9000",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u91CD\u5288\u4F24\u5BB3\uFF1B\u7A81\u7834\u89E3\u653E\u6781\u9650\u66B4\u51FB\u8F93\u51FA",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u9738\u738B\u83DC\u5200",
      baseDamage: 56,
      fireIntervalMs: 650,
      projectileSpeed: 560,
      accentColor: "#94a3b8",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    droplet: {
      id: "droplet",
      name: "\u6C34\u6EF4",
      rarity: "rare",
      role: "\u5206\u88C2\u6B66\u5668 \xB7 \u547D\u4E2D\u5206\u88C2\u56DB\u6563\u6E85\u5C04",
      description: "\u53D1\u5C04\u9AD8\u901F\u9AD8\u538B\u6C34\u6EF4\u5F39\uFF0C\u547D\u4E2D\u76EE\u6807\u540E\u77AC\u95F4\u7206\u88C2\u5206\u88C2\u4E3A\u56DB\u679A\u6E85\u5C04\u5C0F\u6C34\u73E0\uFF0C\u6CE2\u53CA\u5468\u56F4\u654C\u7FA4\u5E76\u9644\u5E26\u51CF\u901F\u3002",
      attackSummary: "\u547D\u4E2D\u5206\u88C2\u56DB\u679A\u6C34\u73E0 \xB7 \u8303\u56F4\u6E85\u5C04\u51CF\u901F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u9AD8\u538B\u6E85\u5C04\u4F24\u5BB3\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u500D\u7387",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u9AD8\u538B\u6C34\u6EF4",
      baseDamage: 34,
      fireIntervalMs: 430,
      projectileSpeed: 670,
      accentColor: "#0ea5e9",
      unlockGems: 0,
      upgradeBaseCoins: 75,
      canStarter: false
    },
    fist: {
      id: "fist",
      name: "\u62F3\u5934",
      rarity: "rare",
      role: "\u51FB\u9000\u6B66\u5668 \xB7 \u5F3A\u529B\u51FB\u9000\u9707\u8361\u51B2\u51FB",
      description: "\u8F70\u51FA\u70C8\u7130\u91CD\u62F3\u51B2\u51FB\uFF0C\u5BF9\u524D\u6392\u602A\u7269\u9020\u6210\u9AD8\u989D\u7269\u7406\u7206\u53D1\u5E76\u5C06\u602A\u7269\u5927\u5E45\u5411\u540E\u51FB\u9000\uFF0C\u5B88\u62A4\u6728\u6805\u9632\u7EBF\u3002",
      attackSummary: "\u5927\u5A01\u529B\u91CD\u62F3\u7206\u7834 \xB7 \u5F3A\u529B\u51FB\u9000\u524D\u6392",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u7834\u7532\u91CD\u62F3\u4F24\u5BB3\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u70C8\u7130\u94C1\u62F3",
      baseDamage: 54,
      fireIntervalMs: 660,
      projectileSpeed: 590,
      accentColor: "#ea580c",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    capsule: {
      id: "capsule",
      name: "\u80F6\u56CA",
      rarity: "rare",
      role: "\u6BD2\u96FE\u6B66\u5668 \xB7 \u843D\u5730\u6BD2\u96FE\u6301\u7EED\u8150\u8680",
      description: "\u6295\u51FA\u9AD8\u80FD\u751F\u5316\u80F6\u56CA\uFF0C\u547D\u4E2D\u76EE\u6807\u540E\u788E\u88C2\u94FA\u5F00\u4E00\u7247\u8150\u8680\u6BD2\u533A\uFF0C\u6301\u7EED\u5BF9\u8E29\u5165\u5176\u4E2D\u7684\u654C\u4EBA\u9020\u6210\u591A\u6BB5\u6BD2\u4F24\u3002",
      attackSummary: "\u547D\u4E2D\u751F\u6210\u6BD2\u96FE\u533A \xB7 \u6301\u7EED\u8303\u56F4\u8150\u8680",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u8150\u8680\u6BD2\u4F24\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u500D\u7387",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u751F\u5316\u6BD2\u56CA",
      baseDamage: 26,
      fireIntervalMs: 780,
      projectileSpeed: 520,
      accentColor: "#22c55e",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    plug: {
      id: "plug",
      name: "\u63D2\u5934",
      rarity: "rare",
      role: "\u96F7\u7535\u6B66\u5668 \xB7 \u8FDE\u9501\u95EA\u7535\u7FA4\u602A\u5F39\u8DF3",
      description: "\u53D1\u5C04\u9AD8\u538B\u7535\u5F27\u63D2\u5934\uFF0C\u547D\u4E2D\u76EE\u6807\u540E\u91CA\u653E\u8FDE\u9501\u95EA\u7535\u5728\u5468\u56F4\u591A\u540D\u654C\u4EBA\u4E4B\u95F4\u8DF3\u8DC3\u4F20\u5BFC\uFF0C\u4E13\u6CBB\u5BC6\u96C6\u602A\u7FA4\u3002",
      attackSummary: "\u9AD8\u538B\u7535\u5F27\u8FDE\u9501 \xB7 \u81EA\u52A8\u5F39\u8DF3\u591A\u76EE\u6807",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u96F7\u9706\u7535\u5F27\u4F24\u5BB3\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u500D\u7387",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u96F7\u9706\u63D2\u5934",
      baseDamage: 36,
      fireIntervalMs: 500,
      projectileSpeed: 740,
      accentColor: "#38bdf8",
      unlockGems: 0,
      upgradeBaseCoins: 80,
      canStarter: false
    },
    wanbing: {
      id: "wanbing",
      name: "\u4E07\u5175\u51B3",
      rarity: "mythic",
      role: "\u795E\u8BDD\u6B66\u5668 \xB7 T0 \u4E07\u5251\u9F50\u53D1\u9AD8\u9891\u7A7F\u900F",
      description: "\u53EC\u5524\u6D77\u91CF\u5E7B\u5316\u98DE\u5251\u9635\u5217\u9AD8\u9891\u8FDE\u5C04\uFF0C\u591A\u9053\u5251\u6C14\u540C\u65F6\u76F4\u7EBF\u7A7F\u900F\u5168\u5C4F\u602A\u6F6E\uFF0C\u6E05\u573A\u6548\u7387\u4E0E\u8F93\u51FA\u4E0A\u9650\u6781\u9AD8\u3002",
      attackSummary: "\u591A\u5251\u9F50\u53D1\u9AD8\u9891\u8FDE\u5C04 \xB7 \u5F3A\u529B\u76F4\u7EBF\u7A7F\u900F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u4E07\u5175\u5251\u6C14\u4F24\u5BB3\uFF1B\u7A81\u7834\u5927\u5E45\u62D4\u9AD8\u8F93\u51FA\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u4E07\u5175\u5251\u9635",
      baseDamage: 34,
      fireIntervalMs: 260,
      projectileSpeed: 860,
      accentColor: "#fb7185",
      unlockGems: 0,
      upgradeBaseCoins: 110,
      canStarter: false
    },
    relic: {
      id: "relic",
      name: "\u5723\u5668",
      rarity: "mythic",
      role: "\u795E\u8BDD\u6B66\u5668 \xB7 \u5929\u964D\u88C1\u51B3\u767E\u5206\u6BD4\u4F24\u5BB3",
      description: "\u53D1\u5C04\u5929\u57FA\u7784\u51C6\u4FE1\u6807\u9501\u5B9A\u8840\u91CF\u6700\u9AD8\u7684\u9996\u9886\u964D\u4E0B\u795E\u5723\u88C1\u51B3\u5149\u67F1\uFF0C\u9020\u6210\u5DE8\u989D\u7206\u53D1\u4E0E\u989D\u5916\u767E\u5206\u6BD4\u751F\u547D\u4F24\u5BB3\u3002",
      attackSummary: "\u5929\u964D\u88C1\u51B3\u5149\u67F1 \xB7 \u9501\u5B9ABoss\u767E\u5206\u6BD4\u4F24\u5BB3",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u5723\u5149\u7206\u53D1\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u795E\u5723\u4F24\u5BB3",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u5723\u5149\u88C1\u51B3",
      baseDamage: 78,
      fireIntervalMs: 920,
      projectileSpeed: 900,
      accentColor: "#60a5fa",
      unlockGems: 0,
      upgradeBaseCoins: 115,
      canStarter: false
    },
    vine: {
      id: "vine",
      name: "\u85E4\u8513",
      rarity: "mythic",
      role: "\u795E\u8BDD\u6B66\u5668 \xB7 \u6A2A\u626B\u7F20\u7ED5\u51FB\u9000\u63A7\u573A",
      description: "\u6FC0\u5C04\u51FA\u5927\u8303\u56F4\u5E26\u523A\u68EE\u6797\u85E4\u8513\u6A2A\u626B\uFF0C\u51FB\u9000\u654C\u519B\u5E76\u65BD\u52A045%\u7F20\u7ED5\u51CF\u901F\u6548\u679C\uFF0CBoss\u4E5F\u96BE\u4EE5\u524D\u8FDB\u534A\u6B65\u3002",
      attackSummary: "\u5927\u8303\u56F4\u85E4\u8513\u6A2A\u626B \xB7 \u5F3A\u529B\u51FB\u9000+\u7F20\u7ED5\u51CF\u901F",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u8346\u68D8\u7EDE\u6740\uFF1B\u7A81\u7834\u63D0\u5347\u4F24\u5BB3\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u8346\u68D8\u72C2\u8513",
      baseDamage: 48,
      fireIntervalMs: 740,
      projectileSpeed: 650,
      accentColor: "#4ade80",
      unlockGems: 0,
      upgradeBaseCoins: 110,
      canStarter: false
    },
    dragon: {
      id: "dragon",
      name: "\u9B54\u9F99",
      rarity: "mythic",
      role: "\u795E\u8BDD\u6B66\u5668 \xB7 \u9F99\u7130\u5410\u606F\u707C\u70E7\u6E05\u5C4F",
      description: "\u53EC\u5524\u9B54\u9F99\u55B7\u5410\u8D64\u7EA2\u6247\u5F62\u9F99\u606F\u6A2A\u626B\u6218\u573A\uFF0C\u9020\u6210\u5927\u8303\u56F4\u7206\u53D1\u707C\u4F24\u5E76\u70B9\u71C3\u654C\u4EBA\u6301\u7EED\u6389\u8840\u3002",
      attackSummary: "\u9B54\u9F99\u8D64\u7130\u6A2A\u626B \xB7 \u8303\u56F4\u7206\u53D1+\u6301\u7EED\u707C\u70E7",
      upgradeSummary: "\u5347\u7EA7\u63D0\u5347\u6BC1\u706D\u9F99\u606F\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u707C\u708E\u5A01\u529B",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u89E3\u9501",
      weaponName: "\u706D\u4E16\u9F99\u606F",
      baseDamage: 54,
      fireIntervalMs: 680,
      projectileSpeed: 640,
      accentColor: "#ef4444",
      unlockGems: 0,
      upgradeBaseCoins: 115,
      canStarter: false
    },
    luckycat: {
      id: "luckycat",
      name: "\u62DB\u8D22\u732B",
      rarity: "mythic",
      role: "\u795E\u8BDD\u6B66\u5668 \xB7 \u8D85\u9AD8\u7206\u53D1\u62DB\u8D22\u589E\u91D1",
      description: "\u6295\u63B7\u8574\u542B\u5DE8\u989D\u5A01\u529B\u7684\u9EC4\u91D1\u62DB\u8D22\u5F39\uFF0C\u5355\u4F53\u7206\u53D1\u9762\u677F\u6781\u9AD8\uFF08\u65E0\u7A7F\u900F\uFF09\uFF0C\u5E76\u88AB\u52A8\u63D0\u5347\u6574\u573A\u6218\u6597\u91D1\u5E01\u6536\u76CA\u3002",
      attackSummary: "\u5DE8\u989D\u5355\u4F53\u91D1\u7403\u7206\u7834 \xB7 \u63D0\u5347\u5168\u5C40\u91D1\u5E01\u6536\u76CA",
      upgradeSummary: "\u5347\u7EA7\u5927\u5E45\u63D0\u9AD8\u91D1\u7403\u7206\u53D1\uFF1B\u7A81\u7834\u89E3\u9501\u66F4\u9AD8\u6536\u76CA\u4E0A\u9650",
      unlockNote: "\u6B66\u5668\u62BD\u5361\u6216\u4E00\u8D77\u6765\u8D22\u6D3B\u52A8\u89E3\u9501",
      weaponName: "\u9EC4\u91D1\u62DB\u8D22\u5F39",
      baseDamage: 92,
      fireIntervalMs: 420,
      projectileSpeed: 690,
      accentColor: "#facc15",
      unlockGems: 0,
      upgradeBaseCoins: 115,
      canStarter: false
    }
  };
  var HERO_ORDER = [
    "bullet",
    "wukong",
    "needle",
    "flashlight",
    "poop",
    "fireman",
    "pea",
    "sausage",
    "laserbeam",
    "fan",
    "icicle",
    "tornado",
    "icetea",
    "paperplane",
    "battery",
    "banana",
    "tianlong",
    "basketball",
    "monstereye",
    "trieye",
    "caishen",
    "sword",
    "icepalm",
    "wheel",
    "boomerang",
    "cleaver",
    "droplet",
    "fist",
    "capsule",
    "plug",
    "wanbing",
    "relic",
    "vine",
    "dragon",
    "luckycat"
  ];
  var EQUIPPABLE_WEAPON_ORDER = HERO_ORDER.filter(
    (id) => !DEFAULT_WEAPON_IDS.includes(id)
  );
  function getWeaponShardsRequired(level) {
    const table = [5, 15, 35, 60, 90, 130, 180, 240, 310];
    return table[Math.min(table.length - 1, Math.max(0, level - 1))] || 310;
  }
  function getWeaponUpgradeCoins(id, level) {
    var _a;
    const base = ((_a = HEROES[id]) == null ? void 0 : _a.upgradeBaseCoins) || 50;
    return Math.round(base * (1 + (level - 1) * 0.48));
  }
  function getWeaponRarityCostMultiplier(rarity) {
    switch (rarity) {
      case "common":
        return 1;
      case "uncommon":
        return 1.35;
      case "epic":
        return 1.75;
      case "rare":
        return 2.2;
      case "mythic":
        return 2.85;
    }
  }
  function getWeaponMaxLevelForBreakthrough(rank) {
    const caps = [5, 10, 15, MAX_WEAPON_LEVEL];
    return caps[Math.min(caps.length - 1, Math.max(0, rank))];
  }
  function getWeaponUpgradeMaterialTier(level) {
    if (level < 5) return "green";
    if (level < 10) return "blue";
    if (level < 15) return "purple";
    return "gold";
  }
  function getWeaponUpgradeCost(heroId, level) {
    const hero = HEROES[heroId];
    const tier = getWeaponUpgradeMaterialTier(level);
    const rarityMult = getWeaponRarityCostMultiplier(hero.rarity);
    const tierLocalLvl = level < 5 ? level : level < 10 ? level - 4 : level < 15 ? level - 9 : level - 14;
    const baseMat = 2 + Math.floor((tierLocalLvl - 1) * 1.4);
    const amount = Math.max(2, Math.round(baseMat * rarityMult));
    const coins = Math.round(getWeaponUpgradeCoins(heroId, level) * (0.85 + rarityMult * 0.15));
    return { tier, amount, coins };
  }
  function getWeaponBreakthroughCost(heroId, currentRank) {
    const hero = HEROES[heroId];
    const rarityMult = getWeaponRarityCostMultiplier(hero.rarity);
    const tierList = ["blue", "purple", "gold"];
    const tier = tierList[Math.min(2, Math.max(0, currentRank))];
    const baseAmount = [4, 6, 8][Math.min(2, Math.max(0, currentRank))];
    const baseCoins = [180, 420, 880][Math.min(2, Math.max(0, currentRank))];
    const amount = Math.max(3, Math.round(baseAmount * rarityMult));
    const coins = Math.round(baseCoins * (0.8 + rarityMult * 0.25));
    const nextCap = getWeaponMaxLevelForBreakthrough(currentRank + 1);
    return { tier, amount, coins, nextCap };
  }
  function getWeaponDamageAtLevel(heroId, level, breakthroughRank = 0) {
    const hero = HEROES[heroId];
    const lvlBonus = 1 + Math.max(0, level - 1) * 0.28;
    const btBonus = 1 + Math.max(0, breakthroughRank) * 0.22;
    return Math.round(hero.baseDamage * lvlBonus * btBonus);
  }
  function getHeroMaxSlotCount(save) {
    const heroBts = Object.values(save.heroCharacterBreakthroughs || {});
    const weaponBts = Object.values(save.weaponBreakthroughs || {});
    const hasBt2 = heroBts.some((rank) => (rank || 0) >= 2) || weaponBts.some((rank) => (rank || 0) >= 2);
    if ((save.clearedStages || []).includes(6) || (save.maxUnlockedStage || 1) >= 7 || hasBt2) {
      return 4;
    }
    const hasBt1 = heroBts.some((rank) => (rank || 0) >= 1) || weaponBts.some((rank) => (rank || 0) >= 1);
    if ((save.clearedStages || []).includes(4) || (save.maxUnlockedStage || 1) >= 5 || hasBt1) {
      return 3;
    }
    return 2;
  }
  function getHeroMaxLevelForBreakthrough(rank) {
    const caps = [5, 10, 15, MAX_HERO_LEVEL];
    return caps[Math.min(caps.length - 1, Math.max(0, rank))];
  }
  function getHeroUpgradeCost(_heroId, level) {
    const tier = getWeaponUpgradeMaterialTier(level);
    const tierLocalLvl = level < 5 ? level : level < 10 ? level - 4 : level < 15 ? level - 9 : level - 14;
    const amount = Math.max(2, Math.round(2 + (tierLocalLvl - 1) * 1.5));
    const coins = Math.round(70 * (1 + Math.max(0, level - 1) * 0.42));
    return { tier, amount, coins };
  }
  function getHeroBreakthroughCost(_heroId, currentRank) {
    const tierList = ["blue", "purple", "gold"];
    const tier = tierList[Math.min(2, Math.max(0, currentRank))];
    const amount = [5, 8, 12][Math.min(2, Math.max(0, currentRank))];
    const coins = [220, 520, 1050][Math.min(2, Math.max(0, currentRank))];
    const nextCap = getHeroMaxLevelForBreakthrough(currentRank + 1);
    return { tier, amount, coins, nextCap };
  }
  function canHeroClassUpgradeOrBreakthrough(save, classId) {
    var _a, _b, _c;
    if (!(save.unlockedHeroClasses || ["gun"]).includes(classId)) return false;
    const lv = ((_a = save.heroCharacterLevels) == null ? void 0 : _a[classId]) || 1;
    if (lv >= MAX_HERO_LEVEL) return false;
    const bt = ((_b = save.heroCharacterBreakthroughs) == null ? void 0 : _b[classId]) || 0;
    const cap = getHeroMaxLevelForBreakthrough(bt);
    const atBtWall = lv >= cap && lv < MAX_HERO_LEVEL && bt < 3;
    const cost = atBtWall ? getHeroBreakthroughCost(classId, bt) : getHeroUpgradeCost(classId, lv);
    return (((_c = save.materials) == null ? void 0 : _c[cost.tier]) || 0) >= cost.amount && save.coins >= cost.coins;
  }
  function hasAnyHeroUpgradeAvailable(save) {
    const unlocked = save.unlockedHeroClasses || ["gun"];
    return unlocked.some((cid) => canHeroClassUpgradeOrBreakthrough(save, cid));
  }
  function canWeaponUpgradeOrBreakthrough(save, weaponId) {
    var _a, _b, _c;
    if (isDefaultHeroWeapon(weaponId)) return false;
    if (!(save.unlockedHeroes || []).includes(weaponId)) return false;
    const lv = ((_a = save.heroLevels) == null ? void 0 : _a[weaponId]) || 1;
    if (lv >= MAX_WEAPON_LEVEL) return false;
    const bt = ((_b = save.weaponBreakthroughs) == null ? void 0 : _b[weaponId]) || 0;
    const cap = getWeaponMaxLevelForBreakthrough(bt);
    const atBtWall = lv >= cap && lv < MAX_WEAPON_LEVEL && bt < 3;
    const cost = atBtWall ? getWeaponBreakthroughCost(weaponId, bt) : getWeaponUpgradeCost(weaponId, lv);
    return (((_c = save.materials) == null ? void 0 : _c[cost.tier]) || 0) >= cost.amount && save.coins >= cost.coins;
  }
  function hasAnyWeaponUpgradeAvailable(save) {
    const unlocked = (save.unlockedHeroes || []).filter((wid) => !isDefaultHeroWeapon(wid));
    return unlocked.some((wid) => canWeaponUpgradeOrBreakthrough(save, wid));
  }
  function hasStage5FailUpgradeAvailable(save) {
    const activeHeroClass = save.activeHeroClass || "gun";
    return canHeroClassUpgradeOrBreakthrough(save, activeHeroClass) || hasAnyWeaponUpgradeAvailable(save);
  }
  function getHeroAffixEffects(heroId, heroLevel, btRank) {
    const lv = Math.max(1, heroLevel);
    const bt = Math.max(0, btRank);
    const effects = {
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
      lootMult: 1
    };
    if (heroId === "gun") {
      effects.damageMult = 1 + (12 + (lv - 1) * 2.5 + bt * 8) / 100;
      if (bt >= 1) {
        effects.critChanceBonus = (8 + (lv - 1) * 0.8 + bt * 4) / 100;
        effects.critDamageBonus = (25 + (lv - 1) * 3 + bt * 15) / 100;
      }
      if (bt >= 2) {
        effects.extraStreamsBonus = bt >= 3 || lv >= 18 ? 2 : 1;
        effects.pierceBonus = 1 + (bt >= 3 ? 1 : 0);
      }
    } else if (heroId === "magic") {
      effects.fireRateMult = 1 + (14 + (lv - 1) * 2 + bt * 7) / 100;
      if (bt >= 1) {
        effects.burnRatio = (18 + (lv - 1) * 2 + bt * 8) / 100;
      }
      if (bt >= 2) {
        effects.slowPct = Math.min(0.48, (22 + (lv - 1) * 1 + bt * 6) / 100);
      }
    } else if (heroId === "bow") {
      effects.pierceBonus = 1 + (bt >= 2 || lv >= 12 ? 1 : 0);
      effects.projSpeedMult = 1 + (15 + (lv - 1) * 2 + bt * 6) / 100;
      if (bt >= 1) {
        effects.critChanceBonus = (6 + bt * 3) / 100;
        effects.killHeal = Math.round(4 + (lv - 1) * 0.6 + bt * 3);
      }
      if (bt >= 2) {
        effects.lowHpDamageBonus = (28 + (lv - 1) * 2.5 + bt * 12) / 100;
      }
    } else if (heroId === "cannon") {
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
  function getHeroCombatStats(heroId, heroLevel, btRank, equippedWeaponIds, weaponLevels, weaponBts) {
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
      atk * 1.45 * fx.fireRateMult + hp * 0.32 + critPct * 12 + bt * 160
    );
    return { atk, hp, critPct, combatPower };
  }
  function getHeroActiveLoadout(save) {
    const maxSlots = getHeroMaxSlotCount(save);
    const unlockedSet = new Set(
      (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id))
    );
    const rawList = Array.isArray(save.equippedSlots) ? save.equippedSlots : [];
    const unique = [];
    for (const rawId of rawList) {
      const id = rawId;
      if (HEROES[id] && !isDefaultHeroWeapon(id) && unlockedSet.has(id) && !unique.includes(id)) {
        unique.push(id);
      }
    }
    return unique.slice(0, maxSlots);
  }
  function getStageMaterialDrops(globalStage, mode, victory) {
    const scale = mode === "campaign" ? 1 : 1.45;
    const factor = victory ? 1 : 0.45;
    const drops = {};
    const greenCount = Math.max(victory ? 2 : 1, Math.round((3 + Math.min(8, Math.floor(globalStage * 0.45))) * scale * factor));
    drops.green = greenCount;
    if (globalStage >= 3) {
      const blueCount = Math.max(victory ? 1 : 0, Math.round((1 + Math.floor((globalStage - 2) * 0.4)) * scale * factor));
      if (blueCount > 0) drops.blue = blueCount;
    }
    if (globalStage >= 6) {
      const purpleCount = Math.max(victory ? 1 : 0, Math.round((1 + Math.floor((globalStage - 5) * 0.28)) * scale * factor));
      if (purpleCount > 0) drops.purple = purpleCount;
    }
    if (globalStage >= 10) {
      const goldCount = Math.max(victory && globalStage % 5 === 0 ? 2 : victory ? 1 : 0, Math.round(Math.floor((globalStage - 8) * 0.22) * scale * factor));
      if (goldCount > 0) drops.gold = goldCount;
    }
    return drops;
  }
  var MAP_MECHANICS = {
    1: {
      bossMechanic: "none",
      minionMechanic: "none",
      stageModifier: "none",
      bossSkillName: "",
      bossSkillDesc: "",
      minionTraitName: ""
    },
    2: {
      bossMechanic: "shield",
      minionMechanic: "exploder",
      stageModifier: "swift",
      bossSkillName: "\u6F6E\u6C50\u62A4\u76FE",
      bossSkillDesc: "\u523A\u8C5A\u7687\u5468\u671F\u6027\u5C55\u5F00\u6C34\u819C\u62A4\u76FE\uFF0C\u9700\u4EE5\u7A7F\u900F\u706B\u529B\u51FB\u7834",
      minionTraitName: "\u81EA\u7206\u523A\u8C5A"
    },
    3: {
      bossMechanic: "revive",
      minionMechanic: "burrower",
      stageModifier: "armored",
      bossSkillName: "\u4EA1\u7075\u590D\u751F",
      bossSkillDesc: "\u6CD5\u8001\u4E0D\u65AD\u5524\u9192\u9635\u4EA1\u7684\u5723\u7532\u866B\uFF0C\u4F18\u5148\u51FB\u7834\u672C\u4F53",
      minionTraitName: "\u94BB\u5730\u5723\u7532\u866B"
    },
    4: {
      bossMechanic: "phantom",
      minionMechanic: "splitter",
      stageModifier: "swarm",
      bossSkillName: "\u6BD2\u96FE\u5206\u8EAB",
      bossSkillDesc: "\u6697\u5F71\u8702\u738B\u5236\u9020\u5E7B\u5F71\u5206\u8EAB\uFF0C\u552F\u6709\u51FB\u4E2D\u771F\u8EAB\u65B9\u80FD\u9020\u6210\u4F24\u5BB3",
      minionTraitName: "\u5206\u88C2\u6BD2\u8702"
    },
    5: {
      bossMechanic: "reflect",
      minionMechanic: "armor",
      stageModifier: "elite",
      bossSkillName: "\u6676\u58F3\u5F39\u53CD",
      bossSkillDesc: "\u5DE8\u517D\u5F20\u5F00\u6298\u5C04\u7532\u58F3\uFF0C\u6B63\u9762\u653B\u51FB\u5C06\u88AB\u53CD\u5F39",
      minionTraitName: "\u91CD\u7532\u87F9\u536B"
    },
    6: {
      bossMechanic: "gauntlet",
      minionMechanic: "mixed",
      stageModifier: "bossrush",
      bossSkillName: "\u4EA1\u8005\u8F66\u8F6E\u6218",
      bossSkillDesc: "\u6CD5\u8001\u738B\u8F6E\u8F6C\u62A4\u76FE\u3001\u590D\u751F\u4E0E\u5F39\u53CD\u4E09\u91CD\u6743\u80FD",
      minionTraitName: "\u738B\u9675\u7981\u536B"
    }
  };
  var MAPS_BASE = [
    {
      id: 1,
      name: "1. \u5947\u5E7B\u68EE\u6797",
      subtitle: "\u9633\u5149\u6797\u9053\u521D\u9635",
      lobbyBg: GAME_IMAGES.battleForestBg,
      battleBg: GAME_IMAGES.battleForestBg,
      bgFilterClass: "",
      themeAccent: "#10b981",
      miniBossName: "\u871C\u8702\u5DE1\u903B\u5B98",
      majorBossName: "\u8702\u738B\u67F4\u72AC\u9886\u4E3B",
      bossType: "bee",
      description: "\u7B2C 1~5 \u5173\uFF1A\u96BE\u5EA6\u5FAA\u5E8F\u6E10\u8FDB\uFF0C\u524D 4 \u5173\u53EF\u8F7B\u677E\u719F\u6089\u8D70\u4F4D\u4E0E\u51FB\u7834\u5B9D\u7BB1\u5F3A\u5316\u6218\u8F66\uFF0C\u7B2C 5 \u5173\u8FCE\u6218\u68EE\u6797\u5927 Boss\u3002"
    },
    {
      id: 2,
      name: "2. \u6D77\u5E95\u4E16\u754C",
      subtitle: "\u73CA\u745A\u6D77\u9053\u653B\u9632",
      lobbyBg: GAME_IMAGES.battleUnderwaterBg,
      battleBg: GAME_IMAGES.battleUnderwaterBg,
      bgFilterClass: "",
      themeAccent: "#06b6d4",
      miniBossName: "\u94C1\u7532\u523A\u8C5A\u961F\u957F",
      majorBossName: "\u6DF1\u6D77\u523A\u8C5A\u7687",
      bossType: "puffer",
      description: "\u7B2C 6~10 \u5173\uFF1A\u6DF1\u6D77\u602A\u7FA4\u52A0\u5FEB\u63A8\u8FDB\u8282\u594F\uFF0C\u51FB\u7834\u5B9D\u7BB1\u83B7\u53D6\u591A\u91CD\u5F3A\u5316\uFF0C\u7B2C 10 \u5173\u51FB\u8D25\u6DF1\u6D77\u523A\u8C5A\u7687\u5373\u53EF\u89E3\u9501\u4E09\u9636\u6838\u5FC3\u79D1\u6280\uFF01"
    },
    {
      id: 3,
      name: "3. \u5931\u843D\u6C99\u6F20",
      subtitle: "\u795E\u5E99\u77F3\u9053\u51B3\u6218",
      lobbyBg: GAME_IMAGES.battleDesertBg,
      battleBg: GAME_IMAGES.battleDesertBg,
      bgFilterClass: "",
      themeAccent: "#f59e0b",
      miniBossName: "\u6C99\u66B4\u5723\u7532\u536B",
      majorBossName: "\u7FE1\u7FE0\u6CD5\u8001\u6728\u4E43\u4F0A",
      bossType: "pharaoh",
      description: "\u7B2C 11~15 \u5173\uFF1A\u70C8\u65E5\u53E4\u9053\u8FCE\u6218\u4EA1\u7075\u5B88\u536B\uFF0C\u5408\u7406\u51FB\u7834\u5F3A\u5316\u5B9D\u7BB1\u5E76\u642D\u914D\u5F3A\u5316\u79D1\u6280\u51B2\u7834\u7B2C 15 \u5173\u5927 Boss\uFF01"
    },
    {
      id: 4,
      name: "4. \u5E7D\u6697\u53E4\u6797",
      subtitle: "\u8FF7\u96FE\u6DF1\u6797\u7A81\u56F4",
      lobbyBg: GAME_IMAGES.battleForestBg,
      battleBg: GAME_IMAGES.battleForestBg,
      bgFilterClass: "hue-rotate-[38deg] saturate-125 brightness-90",
      themeAccent: "#8b5cf6",
      miniBossName: "\u6BD2\u523A\u8702\u536B",
      majorBossName: "\u6697\u5F71\u8702\u738B\u7687",
      bossType: "bee",
      description: "\u7B2C 16~20 \u5173\uFF1A\u5E7D\u6697\u53E4\u6797\u602A\u7269\u62A4\u7532\u66F4\u9AD8\uFF0C\u8BF7\u5148\u5728\u5F3A\u5316\u7CFB\u7EDF\u4E2D\u63D0\u5347\u82F1\u96C4\u6F5C\u80FD\u540E\u518D\u8FCE\u6218\u7B2C 20 \u5173\u5927 Boss\u3002"
    },
    {
      id: 5,
      name: "5. \u6DF1\u6E0A\u6D77\u6C9F",
      subtitle: "\u9AD8\u538B\u6697\u6D41\u9632\u7EBF",
      lobbyBg: GAME_IMAGES.battleUnderwaterBg,
      battleBg: GAME_IMAGES.battleUnderwaterBg,
      bgFilterClass: "hue-rotate-[-25deg] contrast-110 brightness-85",
      themeAccent: "#3b82f6",
      miniBossName: "\u6E0A\u6D77\u91CD\u88C5\u87F9",
      majorBossName: "\u6D77\u6E0A\u5DE8\u517D\u9886\u4E3B",
      bossType: "puffer",
      description: "\u7B2C 21~25 \u5173\uFF1A\u6DF1\u6E0A\u9AD8\u538B\u6D77\u6D41\u6765\u88AD\uFF0C\u9AD8\u5BC6\u5EA6\u5B9D\u7BB1\u4E0E\u72C2\u66B4\u65F6\u949F\u95E8\u5C06\u662F\u51FB\u6E83\u7B2C 25 \u5173\u5DE8\u517D\u7684\u5173\u952E\u3002"
    },
    {
      id: 6,
      name: "6. \u6CD5\u8001\u738B\u9675",
      subtitle: "\u7EC8\u6781\u738B\u5EA7\u5B88\u536B",
      lobbyBg: GAME_IMAGES.battleDesertBg,
      battleBg: GAME_IMAGES.battleDesertBg,
      bgFilterClass: "hue-rotate-[-18deg] saturate-125 contrast-105",
      themeAccent: "#ef4444",
      miniBossName: "\u9EC4\u91D1\u8BC5\u5492\u536B",
      majorBossName: "\u4E0D\u673D\u5927\u6CD5\u8001\u738B",
      bossType: "pharaoh",
      description: "\u7B2C 26~30 \u5173\uFF1A\u6700\u7EC8\u9632\u7EBF\u6311\u6218\uFF01\u7B2C 30 \u5173\u4E0D\u673D\u5927\u6CD5\u8001\u738B\u62E5\u6709\u6781\u5F3A\u538B\u8FEB\u529B\uFF0C\u5168\u529B\u6B66\u88C5\u6218\u8F66\u8FCE\u6218\u7EC8\u5C40\uFF01"
    }
  ];
  var MAPS = MAPS_BASE.map((map) => ({
    ...map,
    mechanic: MAP_MECHANICS[map.id] || MAP_MECHANICS[1]
  }));
  var STAGES = MAPS.flatMap(
    (map) => [1, 2, 3, 4, 5].map((stageInMap) => {
      const globalStage = (map.id - 1) * 5 + stageInMap;
      const isMajorBoss = stageInMap === 5;
      const mapBase = Math.pow(1.45, map.id - 1);
      const inMapStep = 1 + (stageInMap - 1) * 0.16;
      const earlyEase = globalStage <= 3 ? 0.82 + (globalStage - 1) * 0.08 : 1;
      const bossSpike = isMajorBoss ? 2.35 : 1;
      const bossTierScale = isMajorBoss ? 4 : 10;
      let mobHpMult = Number((mapBase * inMapStep * earlyEase * (isMajorBoss ? 1.45 : 1.2)).toFixed(2));
      let mobSpeedMult = Number(Math.min(1.65, 0.92 + map.id * 0.08 + stageInMap * 0.03).toFixed(2));
      let crateHpMult = Number((mapBase * inMapStep * earlyEase * (isMajorBoss ? 1.35 : 1.15)).toFixed(2));
      let bossHp = Math.round(
        11500 * mapBase * (0.95 + stageInMap * 0.18) * earlyEase * bossSpike * bossTierScale * (2 / 3)
      );
      let durationSec = isMajorBoss ? 68 : 48 + stageInMap * 4;
      if (globalStage === 1) {
        mobHpMult = 0.42;
        mobSpeedMult = 0.85;
        crateHpMult = 0.42;
        bossHp = 2400;
        durationSec = 28;
      } else if (globalStage === 2) {
        mobHpMult = 0.62;
        mobSpeedMult = 0.9;
        crateHpMult = 0.58;
        bossHp = 5600;
        durationSec = 34;
      } else if (globalStage === 3) {
        mobHpMult = 0.82;
        mobSpeedMult = 0.95;
        crateHpMult = 0.78;
        bossHp = 9800;
        durationSec = 40;
      } else if (globalStage === 4) {
        mobHpMult = 1.08;
        crateHpMult = 1.02;
        bossHp = 28e3;
      }
      return {
        globalStage,
        mapId: map.id,
        stageInMap,
        isMajorBoss,
        bossName: isMajorBoss ? map.majorBossName : `${map.miniBossName} (${map.id}-${stageInMap})`,
        durationSec,
        mobHpMult,
        mobSpeedMult,
        crateHpMult,
        bossHp,
        rewardCoins: Math.round((95 + globalStage * 20) * (isMajorBoss ? 1.9 : 1)),
        rewardGems: isMajorBoss ? 15 + map.id * 4 : 3 + Math.floor(map.id / 2),
        mechanic: map.mechanic
      };
    })
  );
  var DAILY_SHOP_ITEMS = [
    // Ad items (免费看广告领取)
    {
      id: "ad_gems_pack",
      title: "\u770B\u5E7F\u544A\u9886\u94BB\u77F3",
      subtitle: "\u89C2\u770B\u4E00\u6BB5\u7B80\u77ED\u6FC0\u52B1\u89C6\u9891\uFF0C\u7ACB\u523B\u83B7\u5F97 30 \u94BB\u77F3",
      currency: "ad",
      price: 0,
      dailyLimit: 5,
      rewardType: "gems",
      rewardAmount: 30
    },
    {
      id: "ad_stamina_pack",
      title: "\u5E7F\u544A\u8425\u517B\u70E4\u8089",
      subtitle: "\u514D\u8D39\u8865\u5145 15 \u70B9\u4F53\u529B\uFF0C\u968F\u65F6\u7EE7\u7EED\u63A8\u8FDB\u5173\u5361",
      currency: "ad",
      price: 0,
      dailyLimit: 3,
      rewardType: "stamina",
      rewardAmount: 15
    },
    {
      id: "ad_coins_pack",
      title: "\u5E7F\u544A\u91D1\u5E93\u8865\u8D34",
      subtitle: "\u514D\u8D39\u9886\u53D6 200 \u91D1\u5E01\u7528\u4E8E\u5F3A\u5316\u6218\u8F66",
      currency: "ad",
      price: 0,
      dailyLimit: 3,
      rewardType: "coins",
      rewardAmount: 200
    },
    // Coin items (金币商品)
    {
      id: "coin_stamina",
      title: "\u8425\u5730\u4F53\u529B\u9910 (+15)",
      subtitle: "\u82B1\u8D39\u5C11\u91CF\u91D1\u5E01\u5FEB\u901F\u56DE\u590D\u4F53\u529B",
      currency: "coins",
      price: 80,
      dailyLimit: 5,
      rewardType: "stamina",
      rewardAmount: 15
    },
    {
      id: "coin_tickets",
      title: "\u9996\u9886\u8BD5\u70BC\u5238 (x2)",
      subtitle: "\u7528\u4E8E\u5F00\u542F\u9AD8\u7206\u7387\u9996\u9886\u8BD5\u70BC\u526F\u672C",
      currency: "coins",
      price: 120,
      dailyLimit: 3,
      rewardType: "tickets",
      rewardAmount: 2
    },
    {
      id: "coin_hero_xp",
      title: "\u968F\u673A\u82F1\u96C4\u664B\u5347\u4E66",
      subtitle: "\u4F7F\u4E00\u540D\u5DF2\u89E3\u9501\u82F1\u96C4\u7ACB\u5373\u63D0\u5347 1 \u7EA7",
      currency: "coins",
      price: 220,
      dailyLimit: 2,
      rewardType: "hero_upgrade",
      rewardAmount: 1
    },
    // Gem items (钻石商品)
    {
      id: "gem_coins_chest",
      title: "\u6C89\u8239\u5927\u91D1\u5E93 (x650)",
      subtitle: "\u5927\u91CF\u91D1\u5E01\u76F4\u63A5\u52A9\u529B\u4E09\u5927\u5F3A\u5316\u7CFB\u7EDF\u5347\u7EA7",
      currency: "gems",
      price: 35,
      dailyLimit: 5,
      rewardType: "coins",
      rewardAmount: 650
    },
    {
      id: "gem_tickets_bundle",
      title: "\u8C6A\u534E\u8BD5\u70BC\u5238\u5305 (x5)",
      subtitle: "\u5237\u53D6\u91D1\u5E01\u4E0E\u94BB\u77F3\u7684\u597D\u5E2E\u624B",
      currency: "gems",
      price: 30,
      dailyLimit: 3,
      rewardType: "tickets",
      rewardAmount: 5
    },
    {
      id: "gem_icetea_hero",
      title: "\u65B0\u4EBA\u597D\u793C1 \xB7 \u51B0\u8336",
      subtitle: "\u63D0\u524D\u89E3\u9501\u8D85\u5F3A\u63A7\u573A\u6B66\u5668\u300C\u51B0\u8336\u300D\uFF08\u5DF2\u6709\u5219\u8F6C\u4E3A20\u788E\u7247\uFF09",
      currency: "gems",
      price: 60,
      dailyLimit: 1,
      rewardType: "icetea_hero",
      rewardAmount: 1
    },
    {
      id: "gem_caishen_hero",
      title: "\u65B0\u4EBA\u597D\u793C2 \xB7 \u8D22\u795E",
      subtitle: "\u89E3\u9501\u7A00\u6709\u6563\u5C04\u6389\u91D1\u6B66\u5668\u300C\u8D22\u795E\u300D\uFF08\u5DF2\u6709\u5219\u8F6C\u4E3A20\u788E\u7247\uFF09",
      currency: "gems",
      price: 120,
      dailyLimit: 1,
      rewardType: "caishen_hero",
      rewardAmount: 1
    }
  ];
  var DIAMOND_PACKS = [
    { id: "gem_300", amount: 300, amountLabel: "300", bonusAmount: 300, bonusLabel: "300", priceYuan: 6 },
    { id: "gem_1500", amount: 1500, amountLabel: "1500", bonusAmount: 1500, bonusLabel: "1500", priceYuan: 30 },
    { id: "gem_5000", amount: 5e3, amountLabel: "5000", bonusAmount: 5e3, bonusLabel: "5000", priceYuan: 98 },
    { id: "gem_11000", amount: 11e3, amountLabel: "1.1\u4E07", bonusAmount: 11e3, bonusLabel: "1.1\u4E07", priceYuan: 198 },
    { id: "gem_25000", amount: 25e3, amountLabel: "2.5\u4E07", bonusAmount: 25e3, bonusLabel: "2.5\u4E07", priceYuan: 328 },
    { id: "gem_60000", amount: 6e4, amountLabel: "6\u4E07", bonusAmount: 6e4, bonusLabel: "6\u4E07", priceYuan: 648 }
  ];
  var COIN_PACKS = [
    { id: "coin_pack_ad", amount: 500, amountLabel: "500", currency: "ad", price: 0, dailyLimit: 5 },
    { id: "coin_pack_2500", amount: 2500, amountLabel: "2500", currency: "gems", price: 60 },
    { id: "coin_pack_8000", amount: 8e3, amountLabel: "8000", currency: "gems", price: 180 }
  ];
  var BATTLE_STAMINA_COST = 3;
  var STAMINA_REGEN_MINUTES = 8;
  var STAMINA_REGEN_MS = STAMINA_REGEN_MINUTES * 60 * 1e3;
  var DEFAULT_SAVE = {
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
    activeHeroClass: "gun",
    unlockedHeroClasses: ["gun"],
    heroCharacterLevels: {
      gun: 1
    },
    heroCharacterBreakthroughs: {
      gun: 0
    },
    weaponBreakthroughs: {},
    materials: {
      green: 4,
      blue: 0,
      purple: 0,
      gold: 0
    },
    unlockedNpcs: [],
    npcLevels: {},
    npcShards: {},
    idleAssignedNpcs: [],
    idleLastClaimAt: 0,
    idleQuickUsedToday: 0,
    dailyDate: "",
    dailyShopBought: {},
    dailyAdGemsCount: 0,
    checkInCount: 0,
    lastCheckInDate: "",
    soundEnabled: true,
    musicEnabled: true,
    soundVolume: 0.85,
    musicVolume: 0.78,
    totalKills: 0,
    shopLevel: 1,
    shopExp: 0,
    firstRechargeClaimed: {},
    tutorialStep: "INTRO_COMIC",
    tutorialUpgradedInForce: false,
    tutorialSubStep: 0,
    tutorialComicPage: 0,
    tutorialRewardClaimedSteps: [],
    unlockedFeatures: [],
    pendingFeatureUnlocks: [],
    guidedFeature: null,
    pendingNpcWelcomes: [],
    stage5LostPending: false,
    stage5FailGuidePhase: "NONE",
    stage3VictoryGuidePending: false
  };
  var FEATURE_UNLOCK_ORDER = [
    "checkin",
    "shop"
  ];
  var FEATURE_UNLOCK_CONFIGS = {
    checkin: {
      id: "checkin",
      title: "\u4E03\u65E5\u7B7E\u5230",
      subtitle: "\u8425\u5730\u6BCF\u65E5\u8865\u7ED9\u8868\u5F00\u653E",
      description: "\u6218\u5730\u533B\u62A4\u300C\u96EA\u68A8\u300D\u56DE\u5230\u57CE\u9547\u540E\u6574\u7406\u597D\u4E86\u6BCF\u65E5\u8865\u7ED9\u7B7E\u5230\u8868\uFF0C\u6BCF\u5929\u767B\u5F55\u90FD\u80FD\u9886\u53D6\u91D1\u5E01\u3001\u94BB\u77F3\u4E0E\u4F53\u529B\uFF01",
      npcId: "npc_medic",
      unlockStage: 4,
      guideText: "\u70B9\u6B64\u6BCF\u65E5\u7B7E\u5230\u9886\u597D\u793C\uFF01",
      accentColor: "#fb7185"
    },
    shop: {
      id: "shop",
      title: "\u73CD\u5B9D\u5546\u5E97",
      subtitle: "\u5B9D\u7BB1\u62BD\u5361\u4E0E\u6BCF\u65E5\u7279\u60E0\u5F00\u5F20",
      description: "\u73CD\u73E0\u5546\u8D29\u300C\u8D1D\u62C9\u300D\u83B7\u6551\u5F52\u6765\uFF0C\u628A\u9547\u4E0A\u7684\u73CD\u5B9D\u5546\u94FA\u91CD\u65B0\u5F00\u5F20\uFF01\u73B0\u5728\u53EF\u4EE5\u5F00\u542F\u5B9D\u7BB1\u62BD\u6B66\u5668\u788E\u7247\u5E76\u8D2D\u4E70\u6BCF\u65E5\u7279\u60E0\u8865\u7ED9\u3002",
      npcId: "npc_pearl",
      unlockStage: 5,
      guideText: "\u70B9\u6B64\u8FDB\u5165\u5546\u5E97\u62BD\u5361\u8865\u7ED9\uFF01",
      accentColor: "#f43f5e"
    }
  };
  function getTutorialUiFlags(step) {
    const s = step || "DONE";
    const isTutorial = s !== "DONE";
    const showShopTab = s === "DONE";
    const showUpgradeTab = s === "FORCE_UPGRADE" || s === "STAGE_3_REMATCH" || s === "DONE";
    const showIdleTab = s === "HOMELAND_1" || s === "STAGE_2" || s === "HOMELAND_2" || s === "STAGE_3_LOSS" || s === "HOMELAND_3_ENCOURAGE" || s === "FORCE_UPGRADE" || s === "STAGE_3_REMATCH" || s === "DONE";
    const showBattleTab = s !== "INTRO_COMIC" && s !== "POST_1_RESCUE_COMIC";
    return {
      isTutorial,
      showBottomNav: showIdleTab || showUpgradeTab || showShopTab,
      showShopTab,
      showUpgradeTab,
      showBattleTab,
      showIdleTab,
      showSideRails: s === "DONE",
      showChapterInfoBtn: s === "DONE",
      showMapSwitcher: s === "DONE",
      showStageSelector: s === "DONE",
      showMilestoneBar: s === "DONE",
      showTopResourceAddBtns: s === "DONE",
      showBattleStatsBtn: s !== "STAGE_1" && s !== "INTRO_COMIC",
      allowDungeonTab: s === "DONE"
    };
  }
  var CHECK_IN_REWARDS = [
    { day: 1, label: "\u91D1\u5E01 x150", type: "coins", amount: 150 },
    { day: 2, label: "\u4F53\u529B x15", type: "stamina", amount: 15 },
    { day: 3, label: "\u94BB\u77F3 x25", type: "gems", amount: 25 },
    { day: 4, label: "\u91D1\u5E01 x300", type: "coins", amount: 300 },
    { day: 5, label: "\u5165\u573A\u5238 x3", type: "tickets", amount: 3 },
    { day: 6, label: "\u94BB\u77F3 x50", type: "gems", amount: 50 },
    { day: 7, label: "\u91D1\u5E01 x600", type: "coins", amount: 600 }
  ];
  var MAX_IDLE_HOURS = 24;
  var MAX_DAILY_QUICK_IDLE = 2;
  var NPC_MAX_LEVEL = 10;
  var MAX_IDLE_FREE_CAP_RATIO = 0.4;
  var NPC_RARITY_WEIGHTS = {
    common: 1,
    uncommon: 1.35,
    epic: 1.75,
    rare: 2.2,
    mythic: 2.8
  };
  function getNpcShardsRequired(level) {
    const table = [2, 4, 6, 9, 12, 16, 20, 25, 30];
    return table[Math.min(table.length - 1, Math.max(0, level - 1))] || 30;
  }
  var CAMP_STATIONS = [
    {
      id: "forge",
      name: "\u94C1\u5320\u5DE5\u574A",
      roleGroup: "\u5DE5\u5320\u953B\u9020",
      xPct: 27,
      yPct: 37,
      labelXPct: 18,
      labelYPct: 26,
      accentColor: "#f97316"
    },
    {
      id: "watchtower",
      name: "\u77AD\u671B\u54E8\u5854",
      roleGroup: "\u4FA6\u5BDF\u9632\u536B",
      xPct: 58.5,
      yPct: 26,
      labelXPct: 54,
      labelYPct: 14.5,
      accentColor: "#3b82f6"
    },
    {
      id: "medical",
      name: "\u6218\u5730\u533B\u52A1\u6240",
      roleGroup: "\u533B\u62A4\u6551\u63F4",
      xPct: 79,
      yPct: 37,
      labelXPct: 84,
      labelYPct: 26,
      accentColor: "#22d3ee"
    },
    {
      id: "kitchen",
      name: "\u7BDD\u706B\u708A\u4E8B\u53F0",
      roleGroup: "\u540E\u52E4\u8865\u7ED9",
      xPct: 16,
      yPct: 67.5,
      labelXPct: 11,
      labelYPct: 52,
      accentColor: "#fb923c"
    },
    {
      id: "alchemy",
      name: "\u8349\u836F\u70BC\u91D1\u53F0",
      roleGroup: "\u5B66\u5F92\u7814\u4E60",
      xPct: 84,
      yPct: 62,
      labelXPct: 88,
      labelYPct: 51,
      accentColor: "#a855f7"
    },
    {
      id: "market",
      name: "\u73CD\u5B9D\u5546\u94FA",
      roleGroup: "\u5546\u8D29\u6574\u5907",
      xPct: 50,
      yPct: 80,
      labelXPct: 51,
      labelYPct: 67,
      accentColor: "#facc15"
    }
  ];
  var EXPLORATION_LANDMARKS = [
    {
      id: "mine",
      name: "\u5E9F\u5F03\u77FF\u6D1E",
      subtitle: "\u5730\u4E0B\u6676\u77F3\u77FF\u8109",
      futureGameplay: "\u77FF\u8F66\u6316\u6398 \xB7 \u5B9D\u77F3\u4E0E\u5F3A\u5316\u77FF\u77F3\u8FDC\u5F81",
      previewRewards: "\u5927\u91CF\u91D1\u5E01\u3001\u6B66\u5668\u5F3A\u5316\u788E\u7247",
      description: "\u6751\u5E84\u897F\u5317\u89D2\u5C71\u5D16\u4E0B\u7684\u53E4\u8001\u77FF\u9053\uFF0C\u94C1\u8F68\u4E0A\u8FD8\u505C\u7740\u88C5\u6EE1\u6676\u77F3\u7684\u77FF\u8F66\u3002\u672A\u6765\u53EF\u6D3E\u9063\u5DE5\u5320\u4F19\u4F34\u6DF1\u5165\u77FF\u8109\u9650\u65F6\u91C7\u6398\uFF01",
      xPct: 18,
      yPct: 12,
      accentColor: "#f59e0b"
    },
    {
      id: "mist_forest",
      name: "\u8FF7\u96FE\u6DF1\u6797",
      subtitle: "\u8367\u5149\u83CC\u83C7\u79D8\u5883",
      futureGameplay: "\u8FF7\u96FE\u63A2\u9669 \xB7 \u7A00\u6709\u8349\u836F\u4E0E\u795E\u79D8\u5B9D\u7BB1\u4E8B\u4EF6",
      previewRewards: "\u94BB\u77F3\u3001\u4F53\u529B\u70E4\u8089\u3001\u4F19\u4F34\u597D\u611F\u4FE1\u7269",
      description: "\u6751\u5317\u4E1C\u65B9\u6563\u53D1\u7740\u84DD\u8272\u7075\u5149\u7684\u795E\u79D8\u68EE\u6797\u77F3\u62F1\u95E8\uFF0C\u6797\u95F4\u6F5C\u85CF\u672A\u77E5\u5947\u9047\u3002\u540E\u7EED\u5C06\u5F00\u653E\u4F19\u4F34\u7EC4\u961F\u6797\u95F4\u63A2\u9669\u73A9\u6CD5\uFF01",
      xPct: 84,
      yPct: 12,
      accentColor: "#38bdf8"
    },
    {
      id: "ruins",
      name: "\u53E4\u8001\u796D\u575B",
      subtitle: "\u77F3\u523B\u7B26\u6587\u9057\u8FF9",
      futureGameplay: "\u9057\u8FF9\u89E3\u8C1C \xB7 \u53E4\u4EE3\u5723\u7269\u94ED\u6587\u6FC0\u6D3B",
      previewRewards: "\u7A00\u6709/\u795E\u8BDD\u6B66\u5668\u788E\u7247\u3001\u5BB6\u56ED\u6548\u7387\u795D\u798F",
      description: "\u6751\u897F\u5357\u6797\u5730\u95F4\u957F\u6EE1\u9752\u82D4\u7684\u53E4\u4EE3\u7B26\u6587\u77F3\u7891\uFF0C\u523B\u7740\u5B88\u62A4\u6218\u8F66\u7684\u5931\u843D\u79D8\u672F\uFF0C\u656C\u8BF7\u671F\u5F85\u540E\u7EED\u9057\u8FF9\u6311\u6218\u73A9\u6CD5\u3002",
      xPct: 14,
      yPct: 88,
      accentColor: "#a855f7"
    },
    {
      id: "creek_pier",
      name: "\u9690\u79D8\u7801\u5934",
      subtitle: "\u6E05\u6F88\u6EAA\u6D41\u6E21\u53E3",
      futureGameplay: "\u4F11\u95F2\u5782\u9493 \xB7 \u8FDC\u822A\u5546\u8239\u6F02\u6D41\u5BFB\u5B9D",
      previewRewards: "\u94BB\u77F3\u3001\u4F53\u529B\u8865\u7ED9\u3001\u9650\u5B9A\u6536\u85CF\u5FBD\u7AE0",
      description: "\u6751\u4E1C\u5357\u78A7\u6CE2\u95EA\u70C1\u7684\u5C0F\u6EAA\u6728\u7801\u5934\uFF0C\u5C0F\u6728\u8239\u6B63\u9759\u9759\u6CCA\u5728\u5CB8\u8FB9\u3002\u540E\u7EED\u7248\u672C\u53EF\u5728\u6B64\u4F11\u95F2\u5782\u9493\u4E0E\u63A5\u5F85\u795E\u79D8\u5546\u8239\uFF01",
      xPct: 83,
      yPct: 87,
      accentColor: "#22d3ee"
    }
  ];
  var NPCS = {
    npc_scout: {
      id: "npc_scout",
      name: "\u963F\u6728",
      title: "\u6797\u95F4\u65A5\u5019",
      rarity: "common",
      unlockStage: 1,
      specialty: "\u91D1\u5E01\u4FA6\u5BDF",
      specialtyResource: "coins",
      stationId: "watchtower",
      roleCategory: "\u54E8\u5175",
      workVerb: "\u77AD\u671B\u4FA6\u5BDF",
      idleChatter: ["\u98CE\u5411\u4E0D\u9519\uFF01", "\u6211\u53BB\u5E7F\u573A\u6563\u6B65~", "\u53D1\u73B0\u91D1\u5E01\u8E2A\u8FF9!"],
      accentColor: "#4ade80",
      hairColor: "#78350f",
      outfitColor: "#15803d",
      skinColor: "#fed7aa",
      accessory: "hood",
      description: "\u719F\u6089\u5947\u5E7B\u68EE\u6797\u5C0F\u5F84\u7684\u5E74\u8F7B\u65A5\u5019\uFF0C\u64C5\u957F\u641C\u7F57\u9057\u843D\u91D1\u5E01\u4E0E\u6CBF\u9014\u7269\u8D44\u3002"
    },
    npc_forager: {
      id: "npc_forager",
      name: "\u5C0F\u827E",
      title: "\u91C7\u836F\u5B66\u5F92",
      rarity: "common",
      unlockStage: 1,
      specialty: "\u8425\u5730\u8865\u7ED9",
      specialtyResource: "stamina",
      stationId: "alchemy",
      roleCategory: "\u5B66\u5F92",
      workVerb: "\u7167\u6599\u8349\u836F",
      idleChatter: ["\u65B0\u8349\u836F\u957F\u9AD8\u5566!", "\u9633\u5149\u597D\u8212\u670D\u5440", "\u4ECA\u5929\u4E5F\u5143\u6C14\u6EE1\u6EE1~"],
      accentColor: "#84cc16",
      hairColor: "#92400e",
      outfitColor: "#3f6212",
      skinColor: "#ffedd5",
      accessory: "leaf",
      description: "\u968F\u8EAB\u643A\u5E26\u8349\u836F\u7BEE\u7684\u7CBE\u7075\u5B66\u5F92\uFF0C\u80FD\u4E3A\u9632\u7EBF\u5C06\u58EB\u8C03\u914D\u4F53\u529B\u8865\u7ED9\u3002"
    },
    npc_cook: {
      id: "npc_cook",
      name: "\u80D6\u864E",
      title: "\u7BDD\u706B\u708A\u4E8B\u5B98",
      rarity: "common",
      unlockStage: 2,
      specialty: "\u540E\u52E4\u6574\u5907",
      specialtyResource: "coins",
      stationId: "kitchen",
      roleCategory: "\u708A\u4E8B",
      workVerb: "\u71AC\u5236\u6D53\u6C64",
      idleChatter: ["\u79D8\u5236\u70E4\u8089\u771F\u9999!", "\u5148\u4F11\u606F\u4F1A\u518D\u638C\u52FA", "\u5927\u5BB6\u90FD\u5403\u9971\u4E86\u5417"],
      accentColor: "#fb923c",
      hairColor: "#451a03",
      outfitColor: "#ea580c",
      skinColor: "#fed7aa",
      accessory: "chef",
      description: "\u70ED\u8877\u7814\u7A76\u70E4\u8089\u79D8\u65B9\u7684\u8425\u5730\u5927\u53A8\uFF0C\u8BA9\u5168\u961F\u5728\u5BB6\u56ED\u4E2D\u4FDD\u6301\u9AD8\u6602\u58EB\u6C14\u3002"
    },
    npc_tinker: {
      id: "npc_tinker",
      name: "\u94C1\u9524",
      title: "\u9F7F\u8F6E\u5DE5\u5320",
      rarity: "uncommon",
      unlockStage: 3,
      specialty: "\u788E\u7247\u953B\u9020",
      specialtyResource: "weaponShards",
      stationId: "forge",
      roleCategory: "\u5DE5\u5320",
      workVerb: "\u953B\u6253\u9F7F\u8F6E",
      idleChatter: ["\u53EE\u53EE\u5F53\u5F53~", "\u9700\u8981\u4FEE\u6218\u8F66\u5417?", "\u53BB\u4E95\u8FB9\u900F\u900F\u6C14"],
      accentColor: "#38bdf8",
      hairColor: "#334155",
      outfitColor: "#0284c7",
      skinColor: "#fde68a",
      accessory: "goggles",
      description: "\u6234\u7740\u62A4\u76EE\u955C\u7684\u673A\u68B0\u4FEE\u7406\u5E08\uFF0C\u80FD\u4ECE\u6218\u5229\u54C1\u4E2D\u62C6\u89E3\u51FA\u53EF\u7528\u7684\u6B66\u5668\u788E\u7247\u3002"
    },
    npc_medic: {
      id: "npc_medic",
      name: "\u96EA\u68A8",
      title: "\u6218\u5730\u533B\u62A4",
      rarity: "uncommon",
      unlockStage: 4,
      specialty: "\u4F53\u529B\u6062\u590D",
      specialtyResource: "stamina",
      stationId: "medical",
      roleCategory: "\u533B\u62A4",
      workVerb: "\u8C03\u914D\u836F\u5242",
      idleChatter: ["\u8BB0\u5F97\u591A\u559D\u6E29\u6C34~", "\u4F24\u5458\u90FD\u75CA\u6108\u5566", "\u533B\u7597\u5305\u51C6\u5907\u5B8C\u6BD5"],
      accentColor: "#22d3ee",
      hairColor: "#f8fafc",
      outfitColor: "#0369a1",
      skinColor: "#ffedd5",
      accessory: "cross",
      description: "\u6E29\u67D4\u53EF\u9760\u7684\u533B\u7597\u5175\uFF0C\u5927\u5E45\u52A0\u5FEB\u8425\u5730\u4F11\u606F\u65F6\u7684\u4F53\u529B\u56DE\u590D\u3002"
    },
    npc_sentry: {
      id: "npc_sentry",
      name: "\u591C\u9E70",
      title: "\u54E8\u5854\u72D9\u51FB\u624B",
      rarity: "uncommon",
      unlockStage: 7,
      specialty: "\u60AC\u8D4F\u6574\u5907",
      specialtyResource: "tickets",
      stationId: "watchtower",
      roleCategory: "\u54E8\u5175",
      workVerb: "\u9AD8\u5854\u8B66\u6212",
      idleChatter: ["\u89C6\u91CE\u4E00\u5207\u6B63\u5E38", "\u64E6\u62ED\u7784\u51C6\u955C\u4E2D", "\u968F\u65F6\u51C6\u5907\u4FA6\u5BDF"],
      accentColor: "#0ea5e9",
      hairColor: "#0f172a",
      outfitColor: "#1e3a8a",
      skinColor: "#fed7aa",
      accessory: "visor",
      description: "\u7ECF\u9A8C\u4E30\u5BCC\u7684\u8001\u7EC3\u54E8\u5175\uFF0C\u719F\u77E5\u5404\u7C7B\u602A\u7269\u4E0E\u6B66\u88C5\u60C5\u62A5\uFF0C\u56DE\u9547\u540E\u8D1F\u8D23\u6574\u7406\u56FE\u9274\u4E0E\u60AC\u8D4F\u8D44\u6E90\u3002"
    },
    npc_diver: {
      id: "npc_diver",
      name: "\u963F\u6D6A",
      title: "\u73CA\u745A\u6F5C\u624B",
      rarity: "uncommon",
      unlockStage: 6,
      specialty: "\u6C89\u8239\u5BFB\u5B9D",
      specialtyResource: "coins",
      stationId: "kitchen",
      roleCategory: "\u6F5C\u624B",
      workVerb: "\u6E05\u70B9\u6E14\u83B7",
      idleChatter: ["\u6C34\u4E95\u633A\u51C9\u5FEB\u7684!", "\u6D77\u98CE\u7684\u5473\u9053~", "\u521A\u635E\u5230\u597D\u4E1C\u897F"],
      accentColor: "#06b6d4",
      hairColor: "#1d4ed8",
      outfitColor: "#0e7490",
      skinColor: "#fed7aa",
      accessory: "snorkel",
      description: "\u6D77\u5E95\u4E16\u754C\u51FA\u8EAB\u7684\u77EB\u5065\u6F5C\u6C34\u5458\uFF0C\u719F\u77E5\u6DF1\u6D77\u6C89\u8239\u91D1\u5E01\u7BB1\u7684\u4F4D\u7F6E\u3002"
    },
    npc_pearl: {
      id: "npc_pearl",
      name: "\u8D1D\u62C9",
      title: "\u73CD\u73E0\u5546\u8D29",
      rarity: "epic",
      unlockStage: 5,
      specialty: "\u5B9D\u77F3\u63D0\u7EAF",
      specialtyResource: "gems",
      stationId: "market",
      roleCategory: "\u5546\u8D29",
      workVerb: "\u9274\u5B9D\u4EA4\u6613",
      idleChatter: ["\u73CD\u5B9D\u5546\u94FA\u5F00\u5F20\u5566!", "\u6B22\u8FCE\u5149\u4E34\u5C0F\u644A~", "\u4ECA\u5929\u884C\u60C5\u771F\u597D"],
      accentColor: "#c084fc",
      hairColor: "#f472b6",
      outfitColor: "#7e22ce",
      skinColor: "#ffedd5",
      accessory: "pearl",
      description: "\u7CBE\u660E\u53C8\u70ED\u5FC3\u7684\u73CD\u73E0\u5546\u8D29\uFF0C\u83B7\u6551\u56DE\u5230\u57CE\u9547\u540E\u91CD\u65B0\u5F00\u5F20\u300C\u73CD\u5B9D\u5546\u94FA\u300D\uFF0C\u4E3A\u9632\u7EBF\u4F9B\u5E94\u5B9D\u7BB1\u4E0E\u6BCF\u65E5\u7279\u60E0\u8865\u7ED9\u3002"
    },
    npc_archaeologist: {
      id: "npc_archaeologist",
      name: "\u6C99\u7F57",
      title: "\u9057\u8FF9\u5B66\u8005",
      rarity: "epic",
      unlockStage: 11,
      specialty: "\u56FE\u7EB8\u7834\u8BD1",
      specialtyResource: "weaponShards",
      stationId: "alchemy",
      roleCategory: "\u5B66\u8005",
      workVerb: "\u7834\u8BD1\u56FE\u7EB8",
      idleChatter: ["\u53E4\u5377\u8F74\u6709\u65B0\u7EBF\u7D22!", "\u7814\u7A76\u4E00\u4E0B\u77F3\u677F", "\u8425\u5730\u771F\u5B81\u9759\u554A"],
      accentColor: "#a855f7",
      hairColor: "#713f12",
      outfitColor: "#6b21a8",
      skinColor: "#fde68a",
      accessory: "turban",
      description: "\u5728\u5931\u843D\u6C99\u6F20\u4E2D\u7814\u7A76\u53E4\u4EE3\u5175\u5668\u7684\u5B66\u8005\uFF0C\u4EA7\u51FA\u5927\u91CF\u9AD8\u9636\u6B66\u5668\u788E\u7247\u3002"
    },
    npc_guardian: {
      id: "npc_guardian",
      name: "\u5DF4\u56FE",
      title: "\u6C99\u4E18\u536B\u58EB",
      rarity: "epic",
      unlockStage: 14,
      specialty: "\u8BD5\u70BC\u7EDF\u7387",
      specialtyResource: "tickets",
      stationId: "watchtower",
      roleCategory: "\u536B\u58EB",
      workVerb: "\u9632\u536B\u5DE1\u903B",
      idleChatter: ["\u9632\u7EBF\u56FA\u82E5\u91D1\u6C64!", "\u76FE\u724C\u64E6\u5F97\u9503\u4EAE", "\u51C6\u5907\u8FCE\u6218\u5F3A\u654C"],
      accentColor: "#d946ef",
      hairColor: "#1e293b",
      outfitColor: "#86198f",
      skinColor: "#fdba74",
      accessory: "helmet",
      description: "\u5386\u7ECF\u767E\u6218\u7684\u6C99\u6F20\u62A4\u536B\u961F\u957F\uFF0C\u7EDF\u7B79\u8425\u5730\u9632\u536B\u961F\u4EE5\u9AD8\u6548\u7387\u5DE1\u903B\u4EA7\u51FA\u3002"
    },
    npc_alchemist: {
      id: "npc_alchemist",
      name: "\u8587\u62C9",
      title: "\u79D8\u6797\u70BC\u91D1\u5E08",
      rarity: "rare",
      unlockStage: 16,
      specialty: "\u79D8\u836F\u70B9\u91D1",
      specialtyResource: "gems",
      stationId: "alchemy",
      roleCategory: "\u70BC\u91D1\u5E08",
      workVerb: "\u70BC\u5236\u79D8\u836F",
      idleChatter: ["\u7D2B\u8272\u836F\u6C34\u5B8C\u6210!", "\u70B9\u77F3\u6210\u91D1\u672F~", "\u8349\u836F\u9999\u6C14\u771F\u597D\u95FB"],
      accentColor: "#facc15",
      hairColor: "#c026d3",
      outfitColor: "#b45309",
      skinColor: "#ffedd5",
      accessory: "witch",
      description: "\u6816\u5C45\u5E7D\u6697\u53E4\u6797\u7684\u795E\u79D8\u70BC\u91D1\u672F\u58EB\uFF0C\u80FD\u63D0\u7EAF\u5927\u91CF\u7A00\u7F3A\u94BB\u77F3\u4E0E\u91D1\u5E01\u3002"
    },
    npc_artisan: {
      id: "npc_artisan",
      name: "\u6D1B\u514B",
      title: "\u6DF1\u6E0A\u795E\u5320",
      rarity: "rare",
      unlockStage: 19,
      specialty: "\u795E\u5175\u94F8\u7247",
      specialtyResource: "weaponShards",
      stationId: "forge",
      roleCategory: "\u795E\u5320",
      workVerb: "\u7194\u7089\u94F8\u5175",
      idleChatter: ["\u7089\u706B\u6B63\u65FA!", "\u795E\u5175\u788E\u7247\u51FA\u7089!", "\u597D\u94C1\u8981\u5343\u9524\u767E\u70BC"],
      accentColor: "#eab308",
      hairColor: "#9a3412",
      outfitColor: "#92400e",
      skinColor: "#fed7aa",
      accessory: "anvil",
      description: "\u638C\u63E1\u53E4\u4EE3\u7194\u7089\u6280\u827A\u7684\u4F20\u5947\u5320\u5E08\uFF0C\u6BCF\u5C0F\u65F6\u6E90\u6E90\u4E0D\u65AD\u953B\u51FA\u6B66\u5668\u788E\u7247\u3002"
    },
    npc_oracle: {
      id: "npc_oracle",
      name: "\u6C50\u6708",
      title: "\u6DF1\u6E0A\u5148\u77E5",
      rarity: "mythic",
      unlockStage: 21,
      specialty: "\u661F\u6D77\u589E\u5E45",
      specialtyResource: "all",
      stationId: "alchemy",
      roleCategory: "\u5148\u77E5",
      workVerb: "\u661F\u6D77\u7948\u798F",
      idleChatter: ["\u661F\u8FB0\u6307\u5F15\u4E30\u6536~", "\u6F6E\u6C50\u5E26\u6765\u597D\u8FD0", "\u5927\u5BB6\u8F9B\u82E6\u4E86"],
      accentColor: "#fb7185",
      hairColor: "#38bdf8",
      outfitColor: "#be123c",
      skinColor: "#ffedd5",
      accessory: "crown",
      description: "\u638C\u63A7\u6DF1\u6E0A\u6D77\u6C9F\u6F6E\u6C50\u9884\u8A00\u7684\u795E\u8BDD\u796D\u53F8\uFF0C\u5168\u9762\u7EDF\u7B79\u6240\u6709\u8D44\u6E90\u5BB6\u56ED\u6536\u76CA\u3002"
    },
    npc_pharaoh: {
      id: "npc_pharaoh",
      name: "\u963F\u52AA",
      title: "\u738B\u9675\u5B88\u79D8\u4EBA",
      rarity: "mythic",
      unlockStage: 26,
      specialty: "\u7EC8\u6781\u5723\u5E93",
      specialtyResource: "all",
      stationId: "market",
      roleCategory: "\u5B88\u79D8\u4EBA",
      workVerb: "\u5F00\u542F\u5723\u5E93",
      idleChatter: ["\u9EC4\u91D1\u5723\u5E93\u5DF2\u5F00!", "\u4E30\u539A\u5B9D\u85CF\u6765\u88AD", "\u8363\u8000\u5B88\u62A4\u5BB6\u56ED"],
      accentColor: "#f43f5e",
      hairColor: "#facc15",
      outfitColor: "#9f1239",
      skinColor: "#fde68a",
      accessory: "pharaoh",
      description: "\u6CD5\u8001\u738B\u9675\u7684\u7EC8\u6781\u5B88\u62A4\u8005\uFF0C\u643A\u9EC4\u91D1\u5723\u5E93\u4E4B\u529B\u4F7F\u5BB6\u56ED\u4EA7\u51FA\u8FBE\u5230\u5F53\u524D\u5173\u5361\u4E0A\u9650\u3002"
    }
  };
  var NPC_ORDER = [
    "npc_scout",
    "npc_forager",
    "npc_cook",
    "npc_tinker",
    "npc_medic",
    "npc_pearl",
    "npc_diver",
    "npc_sentry",
    "npc_archaeologist",
    "npc_guardian",
    "npc_alchemist",
    "npc_artisan",
    "npc_oracle",
    "npc_pharaoh"
  ];
  var NPC_WELCOME_DIALOGUES = {
    npc_scout: [
      {
        speaker: "npc",
        text: "\u6069\u4EBA\uFF01\u7EC8\u4E8E\u56DE\u5230\u5B89\u5168\u7684\u5C0F\u9547\u4E86\u2026\u2026\u8C22\u8C22\u60A8\u51B2\u8FDB\u602A\u6F6E\u628A\u6211\u4ECE\u9B54\u7B3C\u91CC\u6551\u51FA\u6765\uFF0C\u8FD9\u4EFD\u6551\u547D\u4E4B\u6069\u6211\u4E00\u8F88\u5B50\u90FD\u8BB0\u5728\u5FC3\u91CC\uFF01"
      },
      {
        speaker: "player",
        text: "\u5E73\u5B89\u56DE\u6765\u5C31\u597D\uFF01\u9547\u4E0A\u7684\u5927\u5BB6\u4E00\u76F4\u90FD\u5F88\u60E6\u8BB0\u4F60\u5462\u3002"
      },
      {
        speaker: "npc",
        text: "\u4F11\u606F\u4E00\u4E0B\u6211\u5C31\u80FD\u767B\u4E0A\u54E8\u5854\u5E2E\u5FD9\u5566\uFF01\u4EE5\u540E\u6CBF\u9014\u7684\u5DE1\u903B\u91D1\u5E01\u4E0E\u5916\u56F4\u4FA6\u5BDF\u5168\u90FD\u5305\u5728\u6211\u8EAB\u4E0A\uFF0C\u795D\u60A8\u4E0B\u4E00\u6218\u65D7\u5F00\u5F97\u80DC\uFF01"
      }
    ],
    npc_forager: [
      {
        speaker: "npc",
        text: "\u545C\u54C7\uFF0C\u7EC8\u4E8E\u547C\u5438\u5230\u5C0F\u9547\u7684\u9752\u8349\u9999\u4E86\uFF01\u521A\u624D\u5728\u5916\u9762\u5413\u5F97\u8349\u836F\u7BEE\u90FD\u8981\u6293\u4E0D\u7A33\u4E86\uFF0C\u771F\u7684\u592A\u8C22\u8C22\u6307\u6325\u5B98\u6551\u6211\u51FA\u6765\uFF01"
      },
      {
        speaker: "player",
        text: "\u522B\u6015\u4E86\u5C0F\u827E\uFF0C\u4EE5\u540E\u5C31\u5728\u5BB6\u56ED\u7684\u70BC\u836F\u623F\u5B89\u5FC3\u7167\u6599\u8349\u836F\u5427\u3002"
      },
      {
        speaker: "npc",
        text: "\u55EF\u55EF\uFF01\u6211\u521A\u770B\u4E86\u773C\u836F\u5703\uFF0C\u5AE9\u82BD\u90FD\u8FD8\u597D\u597D\u957F\u7740\u5462\uFF01\u7B49\u6211\u716E\u597D\u5143\u6C14\u836F\u8336\uFF0C\u5927\u5BB6\u6218\u6597\u7D2F\u4E86\u968F\u65F6\u90FD\u80FD\u8865\u5145\u4F53\u529B\u54E6\uFF01"
      }
    ],
    npc_cook: [
      {
        speaker: "npc",
        text: "\u54C8\u54C8\uFF0C\u53EF\u7B97\u8131\u79BB\u864E\u53E3\u5566\uFF01\u591A\u4E8F\u6307\u6325\u5B98\u706B\u529B\u591F\u731B\uFF0C\u628A\u90A3\u4E9B\u70E6\u4EBA\u7684\u602A\u7269\u5168\u8F70\u8DD1\u4E86\uFF0C\u5927\u6069\u5927\u5FB7\u80D6\u864E\u5148\u8BB0\u5728\u9505\u94F2\u4E0A\uFF01"
      },
      {
        speaker: "player",
        text: "\u54C8\u54C8\uFF0C\u4F60\u7684\u624B\u827A\u5927\u5BB6\u53EF\u90FD\u5FF5\u53E8\u7740\u5462\uFF0C\u7BDD\u706B\u7076\u53F0\u4E00\u76F4\u7ED9\u4F60\u7559\u7740\u3002"
      },
      {
        speaker: "npc",
        text: "\u90A3\u662F\u5FC5\u987B\u7684\uFF01\u7B49\u6211\u628A\u79D8\u5236\u70E4\u8089\u67B6\u8D77\u6765\uFF0C\u8BA9\u6574\u5EA7\u8425\u5730\u90FD\u98D8\u6EE1\u8089\u9999\uFF01\u6218\u58EB\u4EEC\u5403\u9971\u559D\u8DB3\uFF0C\u58EB\u6C14\u548C\u4EA7\u51FA\u80AF\u5B9A\u8282\u8282\u9AD8\uFF01"
      }
    ],
    npc_tinker: [
      {
        speaker: "npc",
        text: "\u547C\u2026\u2026\u603B\u7B97\u80FD\u6458\u4E0B\u62A4\u76EE\u955C\u5598\u53E3\u6C14\u4E86\uFF01\u8C22\u8C22\u6307\u6325\u5B98\u9876\u7740\u706B\u529B\u628A\u6211\u6551\u56DE\u6765\uFF0C\u4E0D\u7136\u6211\u8FD9\u628A\u8001\u6273\u624B\u53EF\u771F\u8981\u6298\u5728\u5916\u9762\u4E86\uFF01"
      },
      {
        speaker: "player",
        text: "\u80FD\u628A\u4F60\u6551\u56DE\u6765\u771F\u662F\u592A\u53CA\u65F6\u4E86\uFF0C\u94C1\u5320\u5DE5\u574A\u6B63\u7F3A\u4E00\u628A\u597D\u624B\u5462\u3002"
      },
      {
        speaker: "npc",
        text: "\u5305\u5728\u6211\u8EAB\u4E0A\uFF01\u56DE\u5230\u5DE5\u574A\u542C\u5230\u7194\u7089\u548C\u9F7F\u8F6E\u54CD\u5C31\u8E0F\u5B9E\u4E86\uFF0C\u5E73\u65F6\u6211\u8FD8\u80FD\u5E2E\u60A8\u6572\u6253\u62C6\u89E3\u4E9B\u6B66\u5668\u788E\u7247\u51FA\u6765\uFF0C\u54B1\u4EEC\u6218\u8F66\u4E00\u5B9A\u4F1A\u8D8A\u6765\u8D8A\u5F3A\uFF01"
      }
    ],
    npc_medic: [
      {
        speaker: "npc",
        text: "\u6307\u6325\u5B98\uFF0C\u975E\u5E38\u611F\u8C22\u60A8\u5192\u7740\u5371\u9669\u6551\u6211\u8131\u56F0\uFF01\u4E00\u8DEF\u4E0A\u770B\u5230\u6218\u8F66\u90A3\u4E48\u62FC\u547D\u5B88\u62A4\u5927\u5BB6\uFF0C\u6211\u90FD\u611F\u52A8\u5F97\u4E0D\u884C\u5462\u3002"
      },
      {
        speaker: "player",
        text: "\u4FDD\u62A4\u6BCF\u4E00\u4F4D\u4E61\u4EB2\u90FD\u662F\u5E94\u8BE5\u7684\uFF0C\u5FEB\u56DE\u533B\u7597\u7AD9\u597D\u597D\u6B47\u6B47\u5427\u3002"
      },
      {
        speaker: "npc",
        text: "\u6211\u6CA1\u4E8B\u7684\uFF01\u80FD\u56DE\u5230\u6E29\u6696\u7684\u8425\u5730\u6211\u5C31\u6D51\u8EAB\u6709\u52B2\u4E86\uFF0C\u4EE5\u540E\u5927\u5BB6\u7684\u4F24\u53E3\u7167\u6599\u4E0E\u4F53\u529B\u6062\u590D\u5C31\u4EA4\u7ED9\u6211\u5427\uFF01"
      }
    ],
    npc_pearl: [
      {
        speaker: "npc",
        text: "\u54CE\u5440\uFF0C\u7EC8\u4E8E\u5F97\u6551\u5566\uFF01\u8C22\u8C22\u4EB2\u7231\u7684\u6307\u6325\u5B98\u51FA\u624B\u76F8\u6551\uFF0C\u4E0D\u7136\u6211\u8FD9\u4E00\u515C\u5B50\u5B9D\u8D1D\u73CD\u73E0\u53EF\u90FD\u8981\u4FBF\u5B9C\u90A3\u7FA4\u602A\u7269\u4E86\uFF01"
      },
      {
        speaker: "player",
        text: "\u4EBA\u5E73\u5B89\u56DE\u6765\u6BD4\u4EC0\u4E48\u90FD\u91CD\u8981\uFF0C\u9547\u4E0A\u7684\u644A\u4F4D\u5927\u4F19\u4E00\u76F4\u66FF\u4F60\u770B\u7740\u5462\u3002"
      },
      {
        speaker: "npc",
        text: "\u8FD8\u662F\u5BB6\u91CC\u8E0F\u5B9E\u53C8\u655E\u4EAE\uFF01\u7B49\u6211\u628A\u8D27\u67B6\u64E6\u4EAE\u3001\u6311\u51FA\u6700\u5254\u900F\u7684\u5B9D\u77F3\uFF0C\u80AF\u5B9A\u8BA9\u54B1\u4EEC\u8425\u5730\u7684\u8865\u7ED9\u8D8A\u6765\u8D8A\u5BCC\u88D5\uFF01"
      }
    ],
    npc_diver: [
      {
        speaker: "npc",
        text: "\u547C\u54C8\uFF01\u603B\u7B97\u56DE\u5230\u9646\u5730\u4E0A\u89C1\u5230\u4EB2\u4EBA\u4E86\uFF01\u591A\u8C22\u6307\u6325\u5B98\u628A\u6211\u4ECE\u602A\u7269\u5305\u56F4\u5708\u635E\u51FA\u6765\uFF0C\u60A8\u8FD9\u6CE2\u6551\u63F4\u7B80\u76F4\u592A\u5E05\u4E86\uFF01"
      },
      {
        speaker: "player",
        text: "\u4E0D\u5BA2\u6C14\uFF0C\u5728\u6C34\u4E0B\u575A\u6301\u90A3\u4E48\u4E45\u4F60\u4E5F\u8F9B\u82E6\u4E86\uFF01"
      },
      {
        speaker: "npc",
        text: "\u5C0F\u610F\u601D\u5566\uFF01\u9547\u4E2D\u592E\u90A3\u53E3\u6C34\u4E95\u770B\u7740\u5C31\u6E05\u51C9\uFF0C\u6709\u7A7A\u6211\u518D\u53BB\u6C34\u5E95\u6478\u51E0\u7BB1\u6C89\u8239\u91D1\u5E01\u56DE\u6765\uFF0C\u7ED9\u6218\u8F66\u6DFB\u6DFB\u5BB6\u5E95\uFF01"
      }
    ],
    npc_sentry: [
      {
        speaker: "npc",
        text: "\u656C\u793C\uFF01\u611F\u8C22\u6307\u6325\u5B98\u7CBE\u51C6\u7A81\u56F4\u5C06\u6211\u8425\u6551\u56DE\u9547\uFF0C\u5916\u56F4\u602A\u6F6E\u7684\u706B\u529B\u6BD4\u9884\u60F3\u4E2D\u5BC6\u96C6\u4E0D\u5C11\uFF0C\u60A8\u8F9B\u82E6\u4E86\u3002"
      },
      {
        speaker: "player",
        text: "\u6709\u4F60\u8FD9\u6837\u7ECF\u9A8C\u4E30\u5BCC\u7684\u54E8\u5175\u5F52\u961F\uFF0C\u5C0F\u9547\u9632\u7EBF\u5C31\u66F4\u7A33\u56FA\u4E86\u3002"
      },
      {
        speaker: "npc",
        text: "\u804C\u8D23\u6240\u5728\uFF01\u6211\u4F1A\u7ACB\u523B\u767B\u4E0A\u9AD8\u5854\u91CD\u65B0\u6821\u5BF9\u7784\u51C6\u955C\u3001\u76EF\u7D27\u5916\u56F4\u52A8\u5411\uFF0C\u987A\u4FBF\u5E2E\u60A8\u591A\u7B79\u5907\u4E9B\u60AC\u8D4F\u63A2\u7D22\u5238\uFF01"
      }
    ],
    npc_archaeologist: [
      {
        speaker: "npc",
        text: "\u96BE\u4EE5\u7F6E\u4FE1\u2026\u2026\u591A\u4E8F\u4E86\u6307\u6325\u5B98\u7684\u795E\u52C7\u6551\u63F4\uFF0C\u6211\u624D\u5E26\u7740\u8FD9\u6279\u53E4\u4EE3\u77F3\u677F\u5B89\u5168\u8131\u8EAB\uFF01\u8BF7\u5141\u8BB8\u6211\u5411\u60A8\u81F4\u4EE5\u6700\u8BDA\u631A\u7684\u8C22\u610F\uFF01"
      },
      {
        speaker: "player",
        text: "\u6C99\u6F20\u9057\u8FF9\u91CC\u5371\u673A\u56DB\u4F0F\uFF0C\u8FD9\u4E9B\u53E4\u6587\u732E\u80FD\u5E73\u5B89\u5E26\u56DE\u6765\u5B9E\u5728\u96BE\u5F97\u3002"
      },
      {
        speaker: "npc",
        text: "\u55EF\uFF01\u6211\u8FD8\u62A2\u6551\u51FA\u4E86\u51E0\u5377\u8BB0\u8F7D\u53E4\u4EE3\u5175\u5668\u7684\u6B8B\u7834\u56FE\u7EB8\u5462\uFF01\u5B89\u987F\u597D\u540E\u6211\u5C31\u5728\u70BC\u836F\u53F0\u65C1\u6162\u6162\u7834\u8BD1\uFF0C\u5B9A\u80FD\u8F6C\u5316\u6210\u73CD\u8D35\u7684\u6B66\u5668\u788E\u7247\uFF01"
      }
    ],
    npc_guardian: [
      {
        speaker: "npc",
        text: "\u54C8\u54C8\uFF0C\u75DB\u5FEB\uFF01\u611F\u8C22\u6307\u6325\u5B98\u4E00\u8DEF\u6740\u8FDB\u6C99\u6D77\u6551\u51FA\u8001\u5DF4\u56FE\uFF01\u60A8\u6218\u8F66\u7684\u70AE\u706B\u53EF\u6BD4\u6C99\u6F20\u7684\u70C8\u65E5\u8FD8\u8981\u5A01\u98CE\uFF01"
      },
      {
        speaker: "player",
        text: "\u5DF4\u56FE\u961F\u957F\u5A01\u540D\u8FDC\u626C\uFF0C\u6709\u4F60\u5750\u9547\u8425\u5730\u9632\u536B\uFF0C\u5927\u5BB6\u5FC3\u91CC\u90FD\u8E0F\u5B9E\u591A\u4E86\u3002"
      },
      {
        speaker: "npc",
        text: "\u5BA2\u6C14\u5BA2\u6C14\uFF01\u6211\u5DF2\u7ECF\u628A\u76FE\u724C\u64E6\u5F97\u9503\u4EAE\uFF0C\u5F85\u4F1A\u513F\u5C31\u53BB\u54E8\u5854\u5DE1\u903B\u653E\u54E8\uFF0C\u987A\u5E26\u66FF\u60A8\u6253\u70B9\u8BD5\u70BC\u60AC\u8D4F\uFF0C\u53EA\u7BA1\u653E\u5FC3\u5411\u524D\u63A8\u8FDB\u5427\uFF01"
      }
    ],
    npc_alchemist: [
      {
        speaker: "npc",
        text: "\u54CE\u5440\u5440\u2026\u2026\u8FD8\u4EE5\u4E3A\u8981\u88AB\u56F0\u5728\u90A3\u7247\u9634\u68EE\u53E4\u6797\u91CC\u4E86\u5462\u3002\u591A\u8C22\u52C7\u6562\u7684\u6307\u6325\u5B98\u7834\u7B3C\u76F8\u6551\uFF0C\u8FD9\u4EFD\u4EBA\u60C5\u6211\u4E00\u5B9A\u52A0\u500D\u5949\u8FD8\uFF01"
      },
      {
        speaker: "player",
        text: "\u6B22\u8FCE\u6765\u5230\u6211\u4EEC\u7684\u5C0F\u9547\uFF01\u8FD9\u91CC\u7684\u70BC\u836F\u623F\u5E94\u8BE5\u5F88\u5408\u4F60\u5FC3\u610F\u3002"
      },
      {
        speaker: "npc",
        text: "\u563B\u563B\uFF0C\u6211\u770B\u90A3\u53E3\u70BC\u836F\u5769\u57DA\u5C31\u5F88\u6709\u7075\u6C14\u5462\uFF01\u7B49\u6211\u67B6\u8D77\u7089\u706B\u8C03\u51FA\u7D2B\u8272\u79D8\u836F\uFF0C\u8BF4\u4E0D\u5B9A\u8FD8\u80FD\u5E2E\u8425\u5730\u63D0\u7EAF\u51FA\u4E0D\u5C11\u7480\u74A8\u94BB\u77F3\u54E6\uFF01"
      }
    ],
    npc_artisan: [
      {
        speaker: "npc",
        text: "\u54FC\u2026\u2026\u6B20\u4E86\u6307\u6325\u5B98\u4E00\u6761\u547D\u554A\uFF01\u591A\u8C22\u60A8\u51FB\u9000\u90A3\u4E9B\u6DF1\u6E0A\u9B54\u7269\u628A\u6211\u5E26\u56DE\u6765\uFF0C\u8981\u4E0D\u7136\u8FD9\u8EAB\u953B\u9020\u624B\u827A\u53EF\u5C31\u8981\u57CB\u6CA1\u4E86\u3002"
      },
      {
        speaker: "player",
        text: "\u795E\u5320\u4E0D\u5FC5\u591A\u793C\uFF0C\u5DE5\u574A\u91CC\u7684\u7194\u7089\u6B63\u7B49\u7740\u9AD8\u624B\u6765\u5927\u663E\u8EAB\u624B\u5462\u3002"
      },
      {
        speaker: "npc",
        text: "\u597D\u94C1\u8FD8\u9700\u5343\u9524\u767E\u70BC\uFF01\u7B49\u5DE5\u574A\u7089\u706B\u91CD\u65B0\u70E7\u65FA\uFF0C\u6211\u6BCF\u5929\u90FD\u4F1A\u5C3D\u529B\u953B\u51FA\u66F4\u7CBE\u826F\u7684\u6B66\u5668\u788E\u7247\uFF0C\u52A9\u60A8\u7684\u6218\u8F66\u4E00\u8DEF\u52BF\u5982\u7834\u7AF9\uFF01"
      }
    ],
    npc_oracle: [
      {
        speaker: "npc",
        text: "\u661F\u6D77\u7684\u9884\u8A00\u679C\u7136\u6CA1\u6709\u9519\u2026\u2026\u611F\u8C22\u60A8\u7A7F\u8D8A\u6DF1\u6E0A\u9669\u5883\u6551\u6211\u5F52\u6765\uFF0C\u6307\u6325\u5B98\uFF0C\u60A8\u8EAB\u4E0A\u6B63\u95EA\u8000\u7740\u5B88\u62A4\u4F17\u4EBA\u7684\u5149\u8292\u3002"
      },
      {
        speaker: "player",
        text: "\u80FD\u5C06\u4F60\u5E73\u5B89\u5E26\u56DE\u5BB6\u56ED\uFF0C\u5927\u5BB6\u5BF9\u672A\u6765\u7684\u51B3\u6218\u5C31\u66F4\u6709\u4FE1\u5FC3\u4E86\u3002"
      },
      {
        speaker: "npc",
        text: "\u55EF\uFF0C\u6D77\u98CE\u544A\u8BC9\u6211\uFF0C\u8FD9\u5EA7\u5C0F\u9547\u6B63\u5728\u51DD\u805A\u8D77\u5F3A\u5927\u7684\u751F\u673A\u5462\u3002\u4ECA\u540E\u6211\u4F1A\u4EE5\u661F\u8FB0\u7948\u798F\u5B88\u62A4\u5927\u5BB6\uFF0C\u613F\u4E30\u6536\u4E0E\u597D\u8FD0\u5E38\u4F34\u60A8\u5DE6\u53F3\u3002"
      }
    ],
    npc_pharaoh: [
      {
        speaker: "npc",
        text: "\u543E\u4E43\u738B\u9675\u5B88\u79D8\u4EBA\u963F\u52AA\u3002\u611F\u8C22\u9601\u4E0B\u6253\u7834\u9ED1\u6697\u67B7\u9501\u5C06\u6211\u6551\u56DE\uFF0C\u8FD9\u4EFD\u52C7\u6C14\u4E0E\u4EC1\u4E49\uFF0C\u8DB3\u4EE5\u8D62\u5F97\u9EC4\u91D1\u5723\u5E93\u7684\u656C\u91CD\u3002"
      },
      {
        speaker: "player",
        text: "\u6B22\u8FCE\u52A0\u5165\u5BB6\u56ED\u5927\u5BB6\u5EAD\uFF0C\u963F\u52AA\uFF01\u6709\u4F60\u5B88\u62A4\u8425\u5730\u8D22\u5E93\uFF0C\u6211\u4EEC\u66F4\u6709\u5E95\u6C14\u8FCE\u63A5\u6700\u7EC8\u6311\u6218\u4E86\u3002"
      },
      {
        speaker: "npc",
        text: "\u8363\u5E78\u4E4B\u81F3\u3002\u9EC4\u91D1\u5723\u5E93\u7684\u79D8\u94A5\u5DF2\u968F\u6211\u5F52\u6765\uFF0C\u4ECA\u540E\u9547\u4E0A\u7684\u96C6\u5E02\u4E0E\u5404\u7C7B\u7269\u8D44\u4EA7\u51FA\u90FD\u5C06\u53D7\u6211\u5E87\u4F51\uFF0C\u613F\u60A8\u7684\u6218\u8F66\u6240\u5411\u62AB\u9761\uFF01"
      }
    ]
  };

  // src/unified/data/gameData.ts
  var GAME_IMAGES2 = {
    ...GAME_IMAGES,
    splashKeyArt: "assets/textures/splash_key_art.jpg",
    loadingForestBee: "assets/textures/loading_forest_bee.jpg",
    rescueCageSprite: "assets/sprites/rescue_cage_q.jpg",
    woodenTrapCageSprite: "assets/sprites/wooden_trap_cage_q.jpg",
    bossWarningArt: "assets/sprites/boss_warning_art.jpg",
    rewardRibbonHeader: "assets/sprites/reward_ribbon_header.jpg",
    homelandYieldBtn: "assets/sprites/homeland_yield_btn.jpg",
    campWorldMap: "assets/textures/homeland_village_map.jpg",
    comicIntroPage: "assets/comics/comic_intro_full_1.jpg",
    comicIntroPage2: "assets/comics/comic_intro_full_2.jpg",
    comicRescuePage: "assets/comics/comic_rescue_full_1.jpg",
    comicCtaButton: "assets/comics/comic_cta_button.jpg",
    heroGunnerUiPose: "assets/hero_class/hero_gunner_ui_pose.jpg",
    heroMageUiPose: "assets/hero_class/hero_mage_ui_pose.jpg",
    heroArcherUiPose: "assets/hero_class/hero_archer_ui_pose.jpg",
    heroCannonUiPose: "assets/hero_class/hero_cannon_ui_pose.jpg",
    heroGunnerAvatar: "assets/hero_class/hero_gunner_avatar.jpg",
    heroMageAvatar: "assets/hero_class/hero_mage_avatar.jpg",
    heroArcherAvatar: "assets/hero_class/hero_archer_avatar.jpg",
    heroCannonAvatar: "assets/hero_class/hero_cannon_avatar.jpg",
    armoryStageBackdrop: "assets/hero_class/armory_stage_bg.jpg",
    uiWoodFramePanel: "assets/hero_class/ui_wood_frame_panel.jpg"
  };
  var COMIC_PAGE_IMAGE_MAP = {
    "intro-page-1": GAME_IMAGES2.comicIntroPage,
    "intro-page-2": GAME_IMAGES2.comicIntroPage2,
    "rescue-page-1": GAME_IMAGES2.comicRescuePage
  };
  var COMIC_STORIES2 = {
    intro: {
      ...COMIC_STORIES.intro,
      pages: COMIC_STORIES.intro.pages.map((page) => ({
        ...page,
        pageImage: COMIC_PAGE_IMAGE_MAP[page.id] || page.pageImage
      }))
    },
    rescue: {
      ...COMIC_STORIES.rescue,
      pages: COMIC_STORIES.rescue.pages.map((page) => ({
        ...page,
        pageImage: COMIC_PAGE_IMAGE_MAP[page.id] || page.pageImage
      }))
    }
  };
  var NPC_SHEET_1 = "assets/sprites/npc_sheet_witch_1.jpg";
  var NPC_SHEET_2 = "assets/sprites/npc_sheet_witch_2.jpg";
  var NPC_SHEET_3 = "assets/sprites/npc_sheet_witch_3.jpg";
  var NPC_SHEET_4 = "assets/sprites/npc_sheet_witch_4.jpg";
  var NPC_SHEET_BY_INDEX = [NPC_SHEET_1, NPC_SHEET_2, NPC_SHEET_3, NPC_SHEET_4];
  var NPC_AVATAR_SHEETS2 = Object.fromEntries(
    Object.entries(NPC_AVATAR_SHEETS).map(([npcId, spec]) => {
      const match = String(spec.url).match(/npc_sheet_witch_(\d)/);
      const sheetIdx = match ? Math.max(0, Math.min(3, Number(match[1]) - 1)) : 0;
      return [npcId, { ...spec, url: NPC_SHEET_BY_INDEX[sheetIdx] }];
    })
  );
  var NPC_HEAD_SHEET_1 = "assets/sprites/npc_head_sheet_1.jpg";
  var NPC_HEAD_SHEET_2 = "assets/sprites/npc_head_sheet_2.jpg";
  var NPC_HEAD_SHEET_3 = "assets/sprites/npc_head_sheet_3.jpg";
  var NPC_HEAD_SHEET_4 = "assets/sprites/npc_head_sheet_4.jpg";
  var NPC_HEAD_SHEET_BY_INDEX = [
    NPC_HEAD_SHEET_1,
    NPC_HEAD_SHEET_2,
    NPC_HEAD_SHEET_3,
    NPC_HEAD_SHEET_4
  ];
  var NPC_HEAD_AVATAR_SHEETS2 = Object.fromEntries(
    Object.entries(NPC_HEAD_AVATAR_SHEETS).map(([npcId, spec]) => {
      const match = String(spec.url).match(/npc_head_sheet_(\d)/);
      const sheetIdx = match ? Math.max(0, Math.min(3, Number(match[1]) - 1)) : 0;
      return [npcId, { ...spec, url: NPC_HEAD_SHEET_BY_INDEX[sheetIdx] }];
    })
  );
  var HERO_CLASS_POSE_IMAGES = {
    gun: GAME_IMAGES2.heroGunnerUiPose,
    magic: GAME_IMAGES2.heroMageUiPose,
    bow: GAME_IMAGES2.heroArcherUiPose,
    cannon: GAME_IMAGES2.heroCannonUiPose
  };
  var HERO_CLASS_AVATAR_IMAGES = {
    gun: GAME_IMAGES2.heroGunnerAvatar,
    magic: GAME_IMAGES2.heroMageAvatar,
    bow: GAME_IMAGES2.heroArcherAvatar,
    cannon: GAME_IMAGES2.heroCannonAvatar
  };
  var MAP_BG = {
    1: "assets/textures/map_forest.jpg",
    2: "assets/textures/map_ocean.jpg",
    3: "assets/textures/map_desert.jpg",
    4: "assets/textures/map_forest_dark.jpg",
    5: "assets/textures/map_ocean_abyss.jpg",
    6: "assets/textures/map_desert_tomb.jpg"
  };
  var MAPS2 = MAPS.map((m) => ({
    ...m,
    lobbyBg: MAP_BG[m.id] || m.lobbyBg,
    battleBg: MAP_BG[m.id] || m.battleBg
  }));

  // src/unified/platform.ts
  function getRuntimePlatform() {
    if (true) {
      if (false) return "wx";
      if (typeof tt !== "undefined") return "tt";
    }
    if (typeof wx !== "undefined" && typeof wx.createCanvas === "function") {
      return "wx";
    }
    if (typeof tt !== "undefined" && typeof tt.createCanvas === "function") {
      return "tt";
    }
    if (typeof window !== "undefined" && window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
      return "capacitor";
    }
    return "web";
  }
  function getMiniGameApi() {
    const platform = getRuntimePlatform();
    if (platform === "wx" && typeof wx !== "undefined") return wx;
    if (platform === "tt" && typeof tt !== "undefined") return tt;
    return null;
  }
  function isMiniGameRuntime() {
    const p = getRuntimePlatform();
    return p === "wx" || p === "tt";
  }
  function registerAndroidBackHandler(handler) {
    var _a, _b;
    if (typeof window === "undefined") return () => {
    };
    const bridge = window.__CAPACITOR_BRIDGE__;
    if (bridge && typeof bridge.onBackButton === "function") {
      return bridge.onBackButton(handler);
    }
    const capApp = (_b = (_a = window.Capacitor) == null ? void 0 : _a.Plugins) == null ? void 0 : _b.App;
    if (capApp && typeof capApp.addListener === "function") {
      let listenerHandle = null;
      let disposed = false;
      const maybePromise = capApp.addListener("backButton", () => {
        const handled = handler();
        if (!handled && typeof capApp.exitApp === "function") {
          capApp.exitApp();
        }
      });
      Promise.resolve(maybePromise).then((h) => {
        var _a2;
        if (disposed) (_a2 = h == null ? void 0 : h.remove) == null ? void 0 : _a2.call(h);
        else listenerHandle = h;
      });
      return () => {
        var _a2;
        disposed = true;
        (_a2 = listenerHandle == null ? void 0 : listenerHandle.remove) == null ? void 0 : _a2.call(listenerHandle);
      };
    }
    return () => {
    };
  }

  // src/unified/utils/adapter.ts
  var LOGICAL_W = 420;
  var MIN_LOGICAL_H = 740;
  function ensureRoundRectPolyfill(ctx) {
    if (!ctx || typeof ctx.roundRect === "function") return;
    const proto = Object.getPrototypeOf(ctx);
    if (proto && typeof proto.roundRect !== "function") {
      proto.roundRect = function roundRectPolyfill(x, y, w, h, r) {
        let tl = 0;
        let tr = 0;
        let br = 0;
        let bl = 0;
        if (Array.isArray(r)) {
          tl = r[0] || 0;
          tr = r[1] !== void 0 ? r[1] : tl;
          br = r[2] !== void 0 ? r[2] : tl;
          bl = r[3] !== void 0 ? r[3] : tr;
        } else {
          tl = tr = br = bl = Number(r) || 0;
        }
        const maxR = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
        tl = Math.min(tl, maxR);
        tr = Math.min(tr, maxR);
        br = Math.min(br, maxR);
        bl = Math.min(bl, maxR);
        this.moveTo(x + tl, y);
        this.lineTo(x + w - tr, y);
        this.quadraticCurveTo(x + w, y, x + w, y + tr);
        this.lineTo(x + w, y + h - br);
        this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
        this.lineTo(x + bl, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - bl);
        this.lineTo(x, y + tl);
        this.quadraticCurveTo(x, y, x + tl, y);
        this.closePath();
        return this;
      };
    }
  }
  function getStorage(key) {
    try {
      const mg = getMiniGameApi();
      if (mg && mg.getStorageSync) {
        const val = mg.getStorageSync(key);
        return val ? typeof val === "string" ? val : JSON.stringify(val) : null;
      }
      if (typeof localStorage !== "undefined") {
        return localStorage.getItem(key);
      }
    } catch (e) {
    }
    return null;
  }
  function setStorage(key, valueStr) {
    try {
      const mg = getMiniGameApi();
      if (mg && mg.setStorageSync) {
        mg.setStorageSync(key, valueStr);
        return;
      }
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, valueStr);
      }
    } catch (e) {
    }
  }
  function removeStorage(key) {
    try {
      const mg = getMiniGameApi();
      if (mg && mg.removeStorageSync) {
        mg.removeStorageSync(key);
        return;
      }
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
      }
    } catch (e) {
    }
  }
  function getTodayKey() {
    const d = /* @__PURE__ */ new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function createCanvasElement() {
    const mg = getMiniGameApi();
    if (mg && mg.createCanvas) {
      return mg.createCanvas();
    }
    if (typeof document !== "undefined") {
      return document.createElement("canvas");
    }
    return null;
  }
  function createImageElement() {
    const mg = getMiniGameApi();
    if (mg && mg.createImage) {
      return mg.createImage();
    }
    if (typeof Image !== "undefined") {
      return new Image();
    }
    return null;
  }
  function readBrowserSafeAreaInsets() {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { top: 0, bottom: 0 };
    }
    const bridge = window.__CAPACITOR_BRIDGE__;
    if (bridge && typeof bridge.getSafeAreaInsets === "function") {
      const insets = bridge.getSafeAreaInsets();
      return {
        top: Math.max(0, insets.top || 0),
        bottom: Math.max(0, insets.bottom || 0)
      };
    }
    try {
      const cs = getComputedStyle(document.documentElement);
      const parsePx = (v) => {
        const n = parseFloat(v);
        return Number.isFinite(n) ? Math.max(0, n) : 0;
      };
      const top = parsePx(cs.getPropertyValue("--sat")) || parsePx(cs.getPropertyValue("padding-top"));
      const bottom = parsePx(cs.getPropertyValue("--sab")) || parsePx(cs.getPropertyValue("padding-bottom"));
      return { top, bottom };
    } catch (e) {
      return { top: 0, bottom: 0 };
    }
  }
  function computeViewport(containerW, containerH) {
    let screenW = containerW || 390;
    let screenH = containerH || 844;
    let dpr = 2;
    let safeTop = 0;
    let safeBottom = 0;
    let menuBottomPx = 0;
    const platform = getRuntimePlatform();
    const mg = getMiniGameApi();
    if (mg && (platform === "wx" || platform === "tt")) {
      const winInfo = mg.getWindowInfo ? mg.getWindowInfo() : mg.getSystemInfoSync ? mg.getSystemInfoSync() : null;
      if (winInfo) {
        screenW = winInfo.windowWidth || winInfo.screenWidth || 390;
        screenH = winInfo.windowHeight || winInfo.screenHeight || 844;
        dpr = Math.min(3, Math.max(1, winInfo.pixelRatio || 2));
        if (winInfo.safeArea) {
          safeTop = Math.max(0, winInfo.safeArea.top || 0);
          safeBottom = Math.max(0, screenH - (winInfo.safeArea.bottom || screenH));
        }
      }
      if (mg.getMenuButtonBoundingClientRect) {
        try {
          const menuRect = mg.getMenuButtonBoundingClientRect();
          if (menuRect && menuRect.bottom > 0 && menuRect.bottom < screenH * 0.25) {
            menuBottomPx = menuRect.bottom;
          }
        } catch (e) {
        }
      }
    } else if (typeof window !== "undefined") {
      screenW = containerW || window.innerWidth || 390;
      screenH = containerH || window.innerHeight || 844;
      dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 2));
      const insets = readBrowserSafeAreaInsets();
      safeTop = insets.top;
      safeBottom = insets.bottom;
    }
    let frameW = screenW;
    let frameH = screenH;
    let offsetX = 0;
    let offsetY = 0;
    if (screenW / Math.max(1, screenH) > 0.62) {
      const targetAspect = LOGICAL_W / 820;
      frameH = Math.min(screenH, Math.round(screenH * 0.94));
      frameW = Math.min(screenW, Math.round(frameH * targetAspect));
      if (frameW > screenW * 0.94) {
        frameW = Math.round(screenW * 0.94);
        frameH = Math.round(frameW / targetAspect);
      }
      offsetX = Math.round((screenW - frameW) / 2);
      offsetY = Math.round((screenH - frameH) / 2);
    }
    let scale = frameW / LOGICAL_W;
    if (frameH / Math.max(1e-3, scale) < MIN_LOGICAL_H) {
      scale = frameH / MIN_LOGICAL_H;
      frameW = Math.round(LOGICAL_W * scale);
      offsetX = Math.round((screenW - frameW) / 2);
    }
    const logicalH = Math.max(MIN_LOGICAL_H, Math.ceil(frameH / Math.max(1e-3, scale)));
    const isTopEdgeFlush = offsetY <= 4;
    const isBottomEdgeFlush = offsetY + frameH >= screenH - 4;
    const rawTopPx = isTopEdgeFlush ? Math.max(safeTop, menuBottomPx > 0 ? menuBottomPx + 4 : 0) : 0;
    const rawBotPx = isBottomEdgeFlush ? safeBottom : 0;
    return {
      screenW,
      screenH,
      dpr,
      frameW,
      frameH,
      offsetX,
      offsetY,
      scale,
      logicalW: LOGICAL_W,
      logicalH,
      safeTopLogical: rawTopPx > 0 ? Math.min(105, Math.max(0, Math.round(rawTopPx / scale) - 8)) : 0,
      safeBottomLogical: rawBotPx > 0 ? Math.min(34, Math.max(0, Math.round(rawBotPx / scale))) : 0
    };
  }

  // src/unified/cdnConfig.ts
  function readEnvVar(key) {
    try {
      const env = define_import_meta_env_default;
      if (env && typeof env[key] === "string") {
        return env[key].trim();
      }
    } catch (e) {
    }
    return "";
  }
  var DEFAULT_CDN_CONFIG = {
    cdnBaseUrl: "http://tong2ar38.hn-bkt.clouddn.com",
    assetVersion: "1.0.3",
    versionManifestPath: "version.json",
    enableRemoteVersionCheck: true,
    versionCheckTimeoutMs: 3500,
    enableLocalCache: true,
    preloadAllOnSplash: true,
    localAssets: ["assets/textures/splash_key_art.jpg"],
    maxConcurrency: 5,
    downloadTimeoutMs: 2e4,
    retryCount: 1
  };
  function getBundledAssetManifest() {
    try {
      if (typeof define_BUNDLED_ASSET_MANIFEST_default !== "undefined" && define_BUNDLED_ASSET_MANIFEST_default) {
        return define_BUNDLED_ASSET_MANIFEST_default;
      }
    } catch (e) {
    }
    return {
      assetVersion: DEFAULT_CDN_CONFIG.assetVersion,
      files: {}
    };
  }
  function getCdnConfig() {
    var _a;
    const override = typeof globalThis !== "undefined" && globalThis.__MINIGAME_CDN_CONFIG__ ? globalThis.__MINIGAME_CDN_CONFIG__ : {};
    const envCdn = readEnvVar("VITE_CDN_BASE_URL");
    const envVer = readEnvVar("VITE_ASSET_VERSION");
    const bundled = getBundledAssetManifest();
    return {
      ...DEFAULT_CDN_CONFIG,
      assetVersion: envVer || bundled.assetVersion || DEFAULT_CDN_CONFIG.assetVersion,
      ...override,
      cdnBaseUrl: (_a = override.cdnBaseUrl) != null ? _a : envCdn || DEFAULT_CDN_CONFIG.cdnBaseUrl,
      localAssets: Array.isArray(override.localAssets) ? override.localAssets : DEFAULT_CDN_CONFIG.localAssets
    };
  }
  var cdnConfig = getCdnConfig();

  // src/unified/utils/cdnAssetManager.ts
  var cdnConfig2 = getCdnConfig();
  var META_STORAGE_KEY = "home_defence_asset_meta_v1";
  var IDB_DB_NAME = "home_defence_hot_assets_v1";
  var IDB_STORE_NAME = "assets";
  function normalizeRelPath(assetPath) {
    return String(assetPath || "").trim().replace(/^\.\//, "").replace(/^\/+/, "");
  }
  function normalizeBaseUrl(rawUrl) {
    return String(rawUrl || "").trim().replace(/\/+$/, "");
  }
  function compareAssetVersions(a, b) {
    var _a, _b;
    const pa = String(a || "0").trim().split(/[^0-9a-zA-Z]+/).filter(Boolean);
    const pb = String(b || "0").trim().split(/[^0-9a-zA-Z]+/).filter(Boolean);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const sa = (_a = pa[i]) != null ? _a : "0";
      const sb = (_b = pb[i]) != null ? _b : "0";
      const na = /^\d+$/.test(sa) ? Number(sa) : NaN;
      const nb = /^\d+$/.test(sb) ? Number(sb) : NaN;
      if (!Number.isNaN(na) && !Number.isNaN(nb)) {
        if (na !== nb) return na > nb ? 1 : -1;
      } else if (sa !== sb) {
        return sa > sb ? 1 : -1;
      }
    }
    return 0;
  }
  function canFetchUrlInCurrentOrigin(url) {
    if (!url) return false;
    if (isMiniGameRuntime()) return /^https?:\/\//i.test(url);
    if (typeof window !== "undefined" && window.location) {
      if (window.location.protocol === "https:" && /^http:\/\//i.test(url)) {
        return false;
      }
    }
    return /^https?:\/\//i.test(url) || url.startsWith("/") || url.startsWith("./");
  }
  function getSafeVersion(ver) {
    const raw = ver || activeVersionOverride || getCdnConfig().assetVersion || "1.0.0";
    return String(raw).replace(/[^a-zA-Z0-9._-]/g, "_") || "1.0.0";
  }
  var activeVersionOverride = "";
  var activeBaseUrlOverride = "";
  var activeBaselineMeta = null;
  var pendingRemoteManifest = null;
  var outdatedPathSet = /* @__PURE__ */ new Set();
  var allRemoteUpdateMode = false;
  var hotUpdatedFiles = /* @__PURE__ */ new Set();
  var downloadedHashMap = {};
  var resolvedMemoryMap = /* @__PURE__ */ new Map();
  var objectUrlMap = /* @__PURE__ */ new Map();
  var inFlightMap = /* @__PURE__ */ new Map();
  var warnedMissingCdn = false;
  var warnedHttpMixedContent = false;
  var staleCleanedVersion = "";
  function readStoredMeta() {
    try {
      const rawStr = getStorage(META_STORAGE_KEY);
      if (!rawStr) return null;
      const raw = typeof rawStr === "string" ? JSON.parse(rawStr) : rawStr;
      if (!raw || typeof raw !== "object") return null;
      if (typeof raw.assetVersion !== "string") return null;
      return {
        assetVersion: raw.assetVersion,
        cdnBaseUrl: typeof raw.cdnBaseUrl === "string" ? raw.cdnBaseUrl : void 0,
        files: raw.files && typeof raw.files === "object" ? { ...raw.files } : {}
      };
    } catch (e) {
      return null;
    }
  }
  function writeStoredMeta(meta) {
    try {
      setStorage(META_STORAGE_KEY, JSON.stringify(meta));
    } catch (e) {
    }
  }
  function openHotAssetDb() {
    if (isMiniGameRuntime() || typeof indexedDB === "undefined") {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
            db.createObjectStore(IDB_STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }
  async function idbGetBlob(key) {
    const db = await openHotAssetDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE_NAME, "readonly");
        const req = tx.objectStore(IDB_STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }
  async function idbPutBlob(key, blob) {
    const db = await openHotAssetDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE_NAME, "readwrite");
        const req = tx.objectStore(IDB_STORE_NAME).put(blob, key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }
  async function idbListKeys() {
    const db = await openHotAssetDb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE_NAME, "readonly");
        const req = tx.objectStore(IDB_STORE_NAME).getAllKeys();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result.map((k) => String(k)) : []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  }
  async function idbClearStaleVersions(keepVersion) {
    const db = await openHotAssetDb();
    if (!db) return;
    const keys = await idbListKeys();
    const prefix = keepVersion ? `${keepVersion}::` : "";
    const toDelete = keys.filter((k) => !prefix || !k.startsWith(prefix));
    if (toDelete.length === 0) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE_NAME, "readwrite");
        const store = tx.objectStore(IDB_STORE_NAME);
        toDelete.forEach((k) => store.delete(k));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (e) {
        resolve();
      }
    });
  }
  function registerObjectUrl(rel, blob) {
    const prev = objectUrlMap.get(rel);
    if (prev && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      try {
        URL.revokeObjectURL(prev);
      } catch (e) {
      }
    }
    const url = URL.createObjectURL(blob);
    objectUrlMap.set(rel, url);
    resolvedMemoryMap.set(rel, url);
    hotUpdatedFiles.add(rel);
    return url;
  }
  async function hydrateHotAssetsFromIdb(version) {
    if (isMiniGameRuntime()) return;
    const keys = await idbListKeys();
    const prefix = `${version}::`;
    const matching = keys.filter((k) => k.startsWith(prefix));
    for (const k of matching) {
      const rel = normalizeRelPath(k.slice(prefix.length));
      if (!rel || resolvedMemoryMap.has(rel)) continue;
      const blob = await idbGetBlob(k);
      if (blob) {
        registerObjectUrl(rel, blob);
      }
    }
  }
  function initBaselineMeta() {
    if (activeBaselineMeta) return activeBaselineMeta;
    const cfg = getCdnConfig();
    const bundled = getBundledAssetManifest();
    const stored = readStoredMeta();
    if (isMiniGameRuntime()) {
      const baseVer = stored && compareAssetVersions(stored.assetVersion, cfg.assetVersion) > 0 ? stored.assetVersion : cfg.assetVersion;
      activeBaselineMeta = {
        assetVersion: baseVer,
        cdnBaseUrl: stored && stored.cdnBaseUrl || cfg.cdnBaseUrl,
        files: stored && stored.assetVersion === baseVer ? { ...stored.files } : {}
      };
      activeVersionOverride = baseVer;
      return activeBaselineMeta;
    }
    const bundledVer = bundled.assetVersion || cfg.assetVersion;
    if (stored && compareAssetVersions(stored.assetVersion, bundledVer) > 0) {
      activeBaselineMeta = stored;
      activeVersionOverride = stored.assetVersion;
      if (stored.cdnBaseUrl) activeBaseUrlOverride = stored.cdnBaseUrl;
    } else {
      activeBaselineMeta = {
        assetVersion: bundledVer,
        files: { ...bundled.files || {} }
      };
      activeVersionOverride = bundledVer;
      if (stored && compareAssetVersions(bundledVer, stored.assetVersion) >= 0) {
        writeStoredMeta(activeBaselineMeta);
        void idbClearStaleVersions("");
      }
    }
    return activeBaselineMeta;
  }
  function getActiveAssetVersion() {
    initBaselineMeta();
    return activeVersionOverride || getCdnConfig().assetVersion;
  }
  function getCdnBaseUrl() {
    if (activeBaseUrlOverride) return normalizeBaseUrl(activeBaseUrlOverride);
    const cfgBase = normalizeBaseUrl(getCdnConfig().cdnBaseUrl);
    if (!isMiniGameRuntime()) {
      if (!cfgBase) return "";
      if (!canFetchUrlInCurrentOrigin(cfgBase)) {
        if (!warnedHttpMixedContent) {
          warnedHttpMixedContent = true;
          console.info(
            "[AssetUpdater] \u5F53\u524D\u9875\u9762\u4E3A HTTPS\uFF0C\u5FFD\u7565\u975E HTTPS \u7684 CDN \u5730\u5740\uFF0C\u5C06\u68C0\u67E5\u540C\u6E90\u6E05\u5355\u6216\u4F7F\u7528\u672C\u5730\u6253\u5305\u8D44\u6E90\u3002"
          );
        }
        return "";
      }
      return cfgBase;
    }
    return cfgBase;
  }
  function isCdnEnabled() {
    const base = getCdnBaseUrl();
    if (!isMiniGameRuntime()) {
      return Boolean(base && canFetchUrlInCurrentOrigin(base));
    }
    return /^https?:\/\//i.test(base);
  }
  function getLocalAssetSet() {
    const cfg = getCdnConfig();
    return new Set(
      Array.isArray(cfg.localAssets) ? cfg.localAssets.map(normalizeRelPath).filter(Boolean) : []
    );
  }
  function isLocalBundledAsset(assetPath) {
    const rel = normalizeRelPath(assetPath);
    if (!rel) return true;
    if (/^https?:\/\//i.test(rel)) return false;
    if (outdatedPathSet.has(rel) || hotUpdatedFiles.has(rel)) return false;
    if (!isMiniGameRuntime()) return !allRemoteUpdateMode;
    return getLocalAssetSet().has(rel);
  }
  function resolveRemoteUrl(assetPath) {
    const rel = normalizeRelPath(assetPath);
    if (!rel) return "";
    if (/^https?:\/\//i.test(rel)) return rel;
    if (isLocalBundledAsset(rel)) return rel;
    const base = getCdnBaseUrl();
    if (!base) return rel;
    return `${base}/${rel}`;
  }
  function buildVersionedUrl(baseOrRel, rel) {
    const ver = pendingRemoteManifest && pendingRemoteManifest.files && pendingRemoteManifest.files[rel] || getSafeVersion();
    const sep = baseOrRel.includes("?") ? "&" : "?";
    return `${baseOrRel}${sep}v=${encodeURIComponent(ver)}`;
  }
  function isMiniGameDownloadSupported() {
    const mg = getMiniGameApi();
    return Boolean(mg && typeof mg.downloadFile === "function");
  }
  function getFs() {
    const mg = getMiniGameApi();
    if (mg && typeof mg.getFileSystemManager === "function") {
      try {
        return mg.getFileSystemManager();
      } catch (e) {
        return null;
      }
    }
    return null;
  }
  function getCacheRootDir() {
    const mg = getMiniGameApi();
    if (mg && mg.env && mg.env.USER_DATA_PATH) {
      return `${mg.env.USER_DATA_PATH}/cdn_assets`;
    }
    return "";
  }
  function getVersionCacheDir(ver) {
    const root = getCacheRootDir();
    return root ? `${root}/${getSafeVersion(ver)}` : "";
  }
  function getCachedFilePath(assetPath, ver) {
    const rel = normalizeRelPath(assetPath);
    const versionDir = getVersionCacheDir(ver);
    if (!rel || !versionDir) return "";
    return `${versionDir}/${rel}`;
  }
  function ensureDirRecursive(fs, dirPath) {
    if (!fs || !dirPath) return;
    try {
      fs.accessSync(dirPath);
      return;
    } catch (e) {
    }
    try {
      fs.mkdirSync(dirPath, { recursive: true });
      return;
    } catch (e) {
    }
    const parts = dirPath.split("/");
    let curr = "";
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) {
        if (i === 0) curr = "";
        continue;
      }
      curr = curr ? `${curr}/${part}` : part;
      if (curr === "wxfile://usr" || curr === "ttfile://user" || curr === "http://usr") continue;
      try {
        fs.accessSync(curr);
      } catch (e) {
        try {
          fs.mkdirSync(curr);
        } catch (e2) {
        }
      }
    }
  }
  function cleanupStaleVersionsOnce() {
    const activeVersion = getSafeVersion();
    if (staleCleanedVersion === activeVersion) return;
    staleCleanedVersion = activeVersion;
    if (!isMiniGameRuntime()) {
      void idbClearStaleVersions(activeVersion);
      return;
    }
    if (getCdnConfig().enableLocalCache === false) return;
    const fs = getFs();
    const root = getCacheRootDir();
    if (!fs || !root) return;
    try {
      const entries = fs.readdirSync(root);
      if (!Array.isArray(entries)) return;
      entries.forEach((entry) => {
        if (entry && entry !== activeVersion) {
          try {
            fs.rmdirSync(`${root}/${entry}`, { recursive: true });
          } catch (e) {
          }
        }
      });
    } catch (e) {
    }
  }
  function warnMissingCdnOnce() {
    if (warnedMissingCdn || !isMiniGameRuntime()) return;
    warnedMissingCdn = true;
    if (typeof console !== "undefined" && console.warn) {
      console.warn("[CDN] \u672A\u914D\u7F6E cdnBaseUrl\uFF0C\u5F53\u524D\u5C1D\u8BD5\u76F4\u63A5\u52A0\u8F7D\u672C\u5730 assets/ \u76EE\u5F55\u3002");
    }
  }
  function fetchJsonWithTimeout(url, timeoutMs) {
    if (isMiniGameRuntime()) {
      const mg = getMiniGameApi();
      if (!mg || typeof mg.request !== "function") return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          mg.request({
            url,
            method: "GET",
            dataType: "json",
            timeout: timeoutMs,
            success(res) {
              if (res && res.statusCode >= 200 && res.statusCode < 300 && res.data) {
                if (typeof res.data === "string") {
                  try {
                    resolve(JSON.parse(res.data));
                  } catch (e) {
                    resolve(null);
                  }
                } else {
                  resolve(res.data);
                }
              } else {
                resolve(null);
              }
            },
            fail() {
              resolve(null);
            }
          });
        } catch (e) {
          resolve(null);
        }
      });
    }
    if (typeof fetch !== "function") return Promise.resolve(null);
    return new Promise((resolve) => {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => {
        try {
          controller == null ? void 0 : controller.abort();
        } catch (e) {
        }
        resolve(null);
      }, timeoutMs);
      fetch(url, {
        method: "GET",
        cache: "no-store",
        signal: controller ? controller.signal : void 0
      }).then((res) => {
        clearTimeout(timer);
        if (!res.ok) {
          resolve(null);
          return;
        }
        return res.json().then(resolve).catch(() => resolve(null));
      }).catch(() => {
        clearTimeout(timer);
        resolve(null);
      });
    });
  }
  async function checkForAssetUpdates() {
    const baseline = initBaselineMeta();
    const cfg = getCdnConfig();
    const currentVersion = baseline.assetVersion || cfg.assetVersion;
    if (!isMiniGameRuntime() && compareAssetVersions(currentVersion, getBundledAssetManifest().assetVersion || cfg.assetVersion) > 0) {
      await hydrateHotAssetsFromIdb(currentVersion);
    }
    if (cfg.enableRemoteVersionCheck === false) {
      return {
        checked: false,
        hasUpdate: false,
        currentVersion,
        remoteVersion: currentVersion,
        outdatedPaths: [],
        updateAllOnRemote: false,
        source: "disabled"
      };
    }
    const manifestPath = normalizeRelPath(cfg.versionManifestPath || "version.json") || "version.json";
    const cdnBase = getCdnBaseUrl();
    let manifestUrl = "";
    let sourceType = "remote";
    if (cdnBase && canFetchUrlInCurrentOrigin(cdnBase)) {
      manifestUrl = `${cdnBase}/${manifestPath}`;
      sourceType = "remote";
    } else if (!isMiniGameRuntime() && typeof window !== "undefined" && window.location && /^https?:$/i.test(window.location.protocol)) {
      manifestUrl = `./${manifestPath}`;
      sourceType = "same-origin";
    }
    if (!manifestUrl) {
      return {
        checked: false,
        hasUpdate: false,
        currentVersion,
        remoteVersion: currentVersion,
        outdatedPaths: [],
        updateAllOnRemote: false,
        source: "offline"
      };
    }
    const timeoutMs = Math.max(1200, Number(cfg.versionCheckTimeoutMs || 3500));
    const sep = manifestUrl.includes("?") ? "&" : "?";
    const rawManifest = await fetchJsonWithTimeout(`${manifestUrl}${sep}t=${Date.now()}`, timeoutMs);
    if (!rawManifest || typeof rawManifest !== "object") {
      return {
        checked: false,
        hasUpdate: false,
        currentVersion,
        remoteVersion: currentVersion,
        outdatedPaths: [],
        updateAllOnRemote: false,
        source: "offline",
        error: "MANIFEST_UNREACHABLE"
      };
    }
    const remoteVersion = String(rawManifest.assetVersion || rawManifest.version || "").trim();
    if (!remoteVersion) {
      return {
        checked: true,
        hasUpdate: false,
        currentVersion,
        remoteVersion: currentVersion,
        outdatedPaths: [],
        updateAllOnRemote: false,
        source: sourceType
      };
    }
    const remoteFiles = rawManifest.files && typeof rawManifest.files === "object" ? rawManifest.files : null;
    const manifestCdnBase = normalizeBaseUrl(rawManifest.cdnBaseUrl || "");
    const effectiveRemoteBase = manifestCdnBase && canFetchUrlInCurrentOrigin(manifestCdnBase) ? manifestCdnBase : sourceType === "remote" ? cdnBase : "";
    const cmp = compareAssetVersions(remoteVersion, currentVersion);
    const changedByHash = [];
    if (remoteFiles) {
      Object.entries(remoteFiles).forEach(([rawPath, hash]) => {
        const rel = normalizeRelPath(rawPath);
        if (!rel) return;
        if (baseline.files[rel] !== String(hash)) {
          changedByHash.push(rel);
        }
      });
    }
    const hasNewerVersion = cmp > 0 || cmp === 0 && changedByHash.length > 0 && sourceType === "remote";
    if (!hasNewerVersion) {
      return {
        checked: true,
        hasUpdate: false,
        currentVersion,
        remoteVersion,
        outdatedPaths: [],
        updateAllOnRemote: false,
        source: sourceType
      };
    }
    pendingRemoteManifest = {
      assetVersion: remoteVersion,
      cdnBaseUrl: effectiveRemoteBase || void 0,
      files: remoteFiles || void 0
    };
    activeVersionOverride = remoteVersion;
    if (effectiveRemoteBase) {
      activeBaseUrlOverride = effectiveRemoteBase;
    }
    if (remoteFiles && Object.keys(remoteFiles).length > 0) {
      allRemoteUpdateMode = false;
      outdatedPathSet = new Set(changedByHash.length > 0 ? changedByHash : Object.keys(remoteFiles).map(normalizeRelPath));
      if (isMiniGameRuntime()) {
        const fs = getFs();
        const prevVerDir = getVersionCacheDir(currentVersion);
        const nextVerDir = getVersionCacheDir(remoteVersion);
        Object.keys(remoteFiles).forEach((rawPath) => {
          const rel = normalizeRelPath(rawPath);
          if (!rel) return;
          if (outdatedPathSet.has(rel)) return;
          if (fs && prevVerDir && nextVerDir && prevVerDir !== nextVerDir && !getLocalAssetSet().has(rel)) {
            const oldPath = getCachedFilePath(rel, currentVersion);
            const newPath = getCachedFilePath(rel, remoteVersion);
            try {
              fs.accessSync(oldPath);
              ensureDirRecursive(fs, newPath.slice(0, newPath.lastIndexOf("/")));
              if (typeof fs.copyFileSync === "function") {
                fs.copyFileSync(oldPath, newPath);
                return;
              }
            } catch (e) {
            }
            outdatedPathSet.add(rel);
          }
        });
      }
      return {
        checked: true,
        hasUpdate: outdatedPathSet.size > 0,
        currentVersion,
        remoteVersion,
        outdatedPaths: Array.from(outdatedPathSet),
        updateAllOnRemote: false,
        source: sourceType
      };
    }
    allRemoteUpdateMode = true;
    outdatedPathSet.clear();
    return {
      checked: true,
      hasUpdate: true,
      currentVersion,
      remoteVersion,
      outdatedPaths: null,
      updateAllOnRemote: true,
      source: sourceType
    };
  }
  function getOutdatedAssetPaths() {
    return Array.from(outdatedPathSet);
  }
  function commitAssetUpdateState() {
    if (!pendingRemoteManifest) return;
    const baseline = initBaselineMeta();
    const nextFiles = {
      ...baseline.files,
      ...downloadedHashMap
    };
    if (pendingRemoteManifest.files) {
      Object.entries(pendingRemoteManifest.files).forEach(([k, v]) => {
        const rel = normalizeRelPath(k);
        if (rel && !outdatedPathSet.has(rel)) {
          nextFiles[rel] = String(v);
        }
      });
    }
    const committed = {
      assetVersion: pendingRemoteManifest.assetVersion,
      cdnBaseUrl: activeBaseUrlOverride || baseline.cdnBaseUrl,
      files: nextFiles
    };
    activeBaselineMeta = committed;
    writeStoredMeta(committed);
    cleanupStaleVersionsOnce();
  }
  function clearPendingUpdatesForFallback() {
    outdatedPathSet.clear();
    allRemoteUpdateMode = false;
    pendingRemoteManifest = null;
  }
  function getImmediateAssetSrc(assetPath) {
    const rel = normalizeRelPath(assetPath);
    if (!rel) return "";
    if (resolvedMemoryMap.has(rel) && !outdatedPathSet.has(rel)) {
      return resolvedMemoryMap.get(rel);
    }
    if (!isMiniGameRuntime()) return rel;
    if (isLocalBundledAsset(rel)) return rel;
    if (isCdnEnabled() && getCdnConfig().enableLocalCache !== false && isMiniGameDownloadSupported()) {
      const fs = getFs();
      const cachedPath = getCachedFilePath(rel);
      if (fs && cachedPath) {
        try {
          fs.accessSync(cachedPath);
          resolvedMemoryMap.set(rel, cachedPath);
          return cachedPath;
        } catch (e) {
        }
      }
    }
    return resolveRemoteUrl(rel);
  }
  function hasCachedLocalAsset(assetPath) {
    const rel = normalizeRelPath(assetPath);
    if (!rel) return false;
    if (outdatedPathSet.has(rel)) return false;
    if (resolvedMemoryMap.has(rel)) return true;
    if (!isMiniGameRuntime()) return !allRemoteUpdateMode;
    if (isLocalBundledAsset(rel)) return true;
    if (!isCdnEnabled()) return true;
    if (getCdnConfig().enableLocalCache !== false && isMiniGameDownloadSupported()) {
      const fs = getFs();
      const cachedPath = getCachedFilePath(rel);
      if (fs && cachedPath) {
        try {
          fs.accessSync(cachedPath);
          resolvedMemoryMap.set(rel, cachedPath);
          return true;
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  }
  function downloadSingleOnce(remoteUrl, timeoutMs) {
    const mg = getMiniGameApi();
    return new Promise((resolve) => {
      try {
        mg.downloadFile({
          url: remoteUrl,
          timeout: timeoutMs,
          success(res) {
            if (res && res.statusCode >= 200 && res.statusCode < 300 && res.tempFilePath) {
              resolve({ ok: true, tempFilePath: res.tempFilePath });
            } else {
              resolve({ ok: false, error: `HTTP_${res ? res.statusCode : "UNKNOWN"}` });
            }
          },
          fail(err) {
            resolve({ ok: false, error: err && err.errMsg || "DOWNLOAD_FAIL" });
          }
        });
      } catch (e) {
        resolve({ ok: false, error: e && e.message || "DOWNLOAD_EXCEPTION" });
      }
    });
  }
  async function fetchBlobWithTimeout(url, timeoutMs) {
    if (typeof fetch !== "function") return { ok: false, error: "NO_FETCH" };
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = setTimeout(() => {
      try {
        controller == null ? void 0 : controller.abort();
      } catch (e) {
      }
    }, timeoutMs);
    try {
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
        signal: controller ? controller.signal : void 0
      });
      clearTimeout(timer);
      if (!res.ok) return { ok: false, error: `HTTP_${res.status}` };
      const blob = await res.blob();
      return { ok: true, blob };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, error: (err == null ? void 0 : err.message) || "FETCH_ERROR" };
    }
  }
  function persistTempFile(tempFilePath, targetPath) {
    const fs = getFs();
    if (!fs || !tempFilePath || !targetPath) return "";
    const lastSlash = targetPath.lastIndexOf("/");
    const parentDir = lastSlash > 0 ? targetPath.slice(0, lastSlash) : "";
    ensureDirRecursive(fs, parentDir);
    try {
      if (typeof fs.saveFileSync === "function") {
        fs.saveFileSync(tempFilePath, targetPath);
        return targetPath;
      }
    } catch (e) {
    }
    try {
      if (typeof fs.copyFileSync === "function") {
        fs.copyFileSync(tempFilePath, targetPath);
        return targetPath;
      }
    } catch (e) {
    }
    return "";
  }
  function ensureAsset(assetPath) {
    var _a;
    const rel = normalizeRelPath(assetPath);
    if (!rel) return Promise.resolve({ ok: false, src: "", fromCache: false });
    initBaselineMeta();
    const needsRemoteUpdate = outdatedPathSet.has(rel) || allRemoteUpdateMode;
    if (!needsRemoteUpdate && resolvedMemoryMap.has(rel)) {
      return Promise.resolve({
        ok: true,
        src: resolvedMemoryMap.get(rel),
        fromCache: true
      });
    }
    if (!isMiniGameRuntime()) {
      if (!needsRemoteUpdate) {
        return Promise.resolve({ ok: true, src: rel, fromCache: true });
      }
      if (inFlightMap.has(rel)) {
        return inFlightMap.get(rel);
      }
      const cfg2 = getCdnConfig();
      const base2 = getCdnBaseUrl();
      const rawTarget = base2 ? `${base2}/${rel}` : `./${rel}`;
      const versionedUrl = buildVersionedUrl(rawTarget, rel);
      const activeVer = getActiveAssetVersion();
      const retries = Math.max(0, Number((_a = cfg2.retryCount) != null ? _a : 1));
      const timeoutMs = Math.max(3e3, Number(cfg2.downloadTimeoutMs || 2e4));
      const task2 = (async () => {
        var _a2, _b;
        const idbKey = `${activeVer}::${rel}`;
        if (cfg2.enableLocalCache !== false) {
          const cachedBlob = await idbGetBlob(idbKey);
          if (cachedBlob) {
            const url = registerObjectUrl(rel, cachedBlob);
            outdatedPathSet.delete(rel);
            if ((_a2 = pendingRemoteManifest == null ? void 0 : pendingRemoteManifest.files) == null ? void 0 : _a2[rel]) {
              downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
            }
            return { ok: true, src: url, fromCache: true };
          }
        }
        let dl = { ok: false, error: "UNKNOWN" };
        for (let attempt = 0; attempt <= retries; attempt++) {
          dl = await fetchBlobWithTimeout(versionedUrl, timeoutMs);
          if (dl.ok && dl.blob) break;
          if (attempt < retries) {
            await new Promise((r) => setTimeout(r, 250));
          }
        }
        if (dl.ok && dl.blob) {
          if (cfg2.enableLocalCache !== false) {
            await idbPutBlob(idbKey, dl.blob);
          }
          const url = registerObjectUrl(rel, dl.blob);
          outdatedPathSet.delete(rel);
          if ((_b = pendingRemoteManifest == null ? void 0 : pendingRemoteManifest.files) == null ? void 0 : _b[rel]) {
            downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
          }
          return { ok: true, src: url, fromCache: false };
        }
        return {
          ok: false,
          src: rel,
          fallbackSrc: rel,
          fromCache: false,
          error: dl.error || "DOWNLOAD_FAILED"
        };
      })().finally(() => {
        inFlightMap.delete(rel);
      });
      inFlightMap.set(rel, task2);
      return task2;
    }
    if (isLocalBundledAsset(rel) && !needsRemoteUpdate) {
      return Promise.resolve({ ok: true, src: rel, fromCache: true });
    }
    if (!isCdnEnabled()) {
      warnMissingCdnOnce();
      return Promise.resolve({ ok: true, src: rel, fromCache: true });
    }
    if (inFlightMap.has(rel)) {
      return inFlightMap.get(rel);
    }
    cleanupStaleVersionsOnce();
    const cfg = getCdnConfig();
    const base = getCdnBaseUrl();
    const remoteUrl = buildVersionedUrl(`${base}/${rel}`, rel);
    const useCache = cfg.enableLocalCache !== false && isMiniGameDownloadSupported();
    const task = (async () => {
      var _a2, _b;
      if (!isMiniGameDownloadSupported()) {
        resolvedMemoryMap.set(rel, remoteUrl);
        outdatedPathSet.delete(rel);
        return { ok: true, src: remoteUrl, fromCache: false };
      }
      const fs = useCache ? getFs() : null;
      const cachedPath = useCache ? getCachedFilePath(rel) : "";
      if (fs && cachedPath && !needsRemoteUpdate) {
        try {
          fs.accessSync(cachedPath);
          resolvedMemoryMap.set(rel, cachedPath);
          return { ok: true, src: cachedPath, fromCache: true };
        } catch (e) {
        }
      }
      const retries = Math.max(0, Number((_a2 = cfg.retryCount) != null ? _a2 : 1));
      const timeoutMs = Math.max(3e3, Number(cfg.downloadTimeoutMs || 2e4));
      let dlRes = null;
      for (let attempt = 0; attempt <= retries; attempt++) {
        dlRes = await downloadSingleOnce(remoteUrl, timeoutMs);
        if (dlRes.ok) break;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }
      if (dlRes && dlRes.ok && dlRes.tempFilePath) {
        let finalSrc = dlRes.tempFilePath;
        if (fs && cachedPath) {
          const saved = persistTempFile(dlRes.tempFilePath, cachedPath);
          if (saved) finalSrc = saved;
        }
        resolvedMemoryMap.set(rel, finalSrc);
        outdatedPathSet.delete(rel);
        if ((_b = pendingRemoteManifest == null ? void 0 : pendingRemoteManifest.files) == null ? void 0 : _b[rel]) {
          downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
        }
        return { ok: true, src: finalSrc, fromCache: false };
      }
      return {
        ok: false,
        src: remoteUrl,
        fromCache: false,
        error: dlRes && dlRes.error || "DOWNLOAD_FAILED"
      };
    })().finally(() => {
      inFlightMap.delete(rel);
    });
    inFlightMap.set(rel, task);
    return task;
  }

  // src/unified/utils/sound.ts
  var AUDIO_FILES = {
    click: "assets/audio/click.mp3",
    shoot: "assets/audio/shoot.mp3",
    hit: "assets/audio/hit.mp3",
    pop: "assets/audio/pop.mp3",
    crate_break: "assets/audio/crate_break.mp3",
    chest_unlock: "assets/audio/chest_unlock.mp3",
    buff: "assets/audio/buff.mp3",
    damage: "assets/audio/damage.mp3",
    victory: "assets/audio/victory.mp3",
    defeat: "assets/audio/defeat.mp3",
    explosion: "assets/audio/explosion.mp3",
    explosion_heavy: "assets/audio/explosion_heavy.mp3",
    boss_shatter: "assets/audio/boss_shatter.mp3",
    boss_warning: "assets/audio/boss_warning.mp3"
  };
  var BGM_FILES = {
    lobby: "assets/audio/bgm_lobby.mp3",
    battle: "assets/audio/bgm_battle.mp3"
  };
  var AUDIO_ASSET_PATHS = Array.from(
    /* @__PURE__ */ new Set([...Object.values(BGM_FILES), ...Object.values(AUDIO_FILES)])
  );
  var BGM_BASE_VOLUME = {
    lobby: 0.56,
    battle: 0.52
  };
  function clamp01(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
  }
  var SoundEngine = class {
    constructor() {
      this.enabled = true;
      this.musicEnabled = true;
      this.soundVolume = 0.85;
      this.musicVolume = 0.78;
      this.lastPlayed = {};
      this.pools = {};
      this.poolIdx = {};
      this.currentBgm = null;
      this.bgmContexts = {};
      this.bgmPlaying = {};
      this.bgmPendingLoads = {};
      this.bgmDucked = false;
      this.appHidden = false;
      this.audioOptionReady = false;
    }
    getAudioAssetPaths() {
      return AUDIO_ASSET_PATHS.slice();
    }
    resetPoolsForPaths(paths) {
      const pathSet = paths ? new Set(paths.map((p) => String(p || "").replace(/^\.\//, "").replace(/^\/+/, ""))) : null;
      Object.keys(AUDIO_FILES).forEach((key) => {
        if (!pathSet || pathSet.has(AUDIO_FILES[key])) {
          const pool = this.pools[key];
          if (Array.isArray(pool)) {
            pool.forEach((ctx) => {
              var _a;
              try {
                (_a = ctx == null ? void 0 : ctx.destroy) == null ? void 0 : _a.call(ctx);
              } catch (e) {
              }
            });
          }
          delete this.pools[key];
          delete this.poolIdx[key];
        }
      });
      Object.keys(BGM_FILES).forEach((track) => {
        var _a, _b;
        if (!pathSet || pathSet.has(BGM_FILES[track])) {
          const ctx = this.bgmContexts[track];
          if (ctx) {
            try {
              (_a = ctx.pause) == null ? void 0 : _a.call(ctx);
              (_b = ctx.destroy) == null ? void 0 : _b.call(ctx);
            } catch (e) {
            }
          }
          delete this.bgmContexts[track];
          delete this.bgmPlaying[track];
        }
      });
    }
    _ensureAudioOption() {
      if (this.audioOptionReady) return;
      this.audioOptionReady = true;
      try {
        const mg = getMiniGameApi();
        if (mg && mg.setInnerAudioOption) {
          mg.setInnerAudioOption({
            obeyMuteSwitch: true,
            mixWithOther: false
          });
        }
      } catch (e) {
      }
    }
    _getBgmVolume(track) {
      if (!this.musicEnabled || this.musicVolume <= 1e-3) return 0;
      const base = BGM_BASE_VOLUME[track] || 0.28;
      const vol = base * clamp01(this.musicVolume);
      return this.bgmDucked ? vol * 0.36 : vol;
    }
    _createBgmContextWithSrc(track, src) {
      var _a, _b, _c, _d;
      if (!src) return null;
      if (this.bgmContexts[track]) return this.bgmContexts[track];
      this._ensureAudioOption();
      const mg = getMiniGameApi();
      if (mg && mg.createInnerAudioContext) {
        try {
          const ctx = mg.createInnerAudioContext();
          ctx.src = src;
          ctx.loop = true;
          ctx.volume = this._getBgmVolume(track);
          (_a = ctx.onPlay) == null ? void 0 : _a.call(ctx, () => {
            this.bgmPlaying[track] = true;
          });
          (_b = ctx.onPause) == null ? void 0 : _b.call(ctx, () => {
            this.bgmPlaying[track] = false;
          });
          (_c = ctx.onStop) == null ? void 0 : _c.call(ctx, () => {
            this.bgmPlaying[track] = false;
          });
          (_d = ctx.onError) == null ? void 0 : _d.call(ctx, () => {
            this.bgmPlaying[track] = false;
          });
          this.bgmContexts[track] = ctx;
          return ctx;
        } catch (e) {
          return null;
        }
      }
      if (typeof Audio !== "undefined") {
        try {
          const audio = new Audio(src);
          audio.loop = true;
          audio.volume = this._getBgmVolume(track);
          audio.addEventListener("play", () => {
            this.bgmPlaying[track] = true;
          });
          audio.addEventListener("pause", () => {
            this.bgmPlaying[track] = false;
          });
          this.bgmContexts[track] = audio;
          return audio;
        } catch (e) {
          return null;
        }
      }
      return null;
    }
    _ensureBgmContext(track) {
      const rawPath = BGM_FILES[track];
      if (!rawPath) return null;
      if (this.bgmContexts[track]) return this.bgmContexts[track];
      if (isCdnEnabled() && !isLocalBundledAsset(rawPath) && !hasCachedLocalAsset(rawPath)) {
        if (!this.bgmPendingLoads[track]) {
          this.bgmPendingLoads[track] = ensureAsset(rawPath).then((res) => {
            delete this.bgmPendingLoads[track];
            if (res && res.ok && res.src) {
              this._createBgmContextWithSrc(track, res.src);
              if (this.currentBgm === track && this.musicEnabled && this.musicVolume > 1e-3 && !this.appHidden) {
                this._startTrack(track);
              }
            }
          }).catch(() => {
            delete this.bgmPendingLoads[track];
          });
        }
        return null;
      }
      return this._createBgmContextWithSrc(track, getImmediateAssetSrc(rawPath));
    }
    _applyBgmVolumes() {
      Object.keys(this.bgmContexts).forEach((track) => {
        const ctx = this.bgmContexts[track];
        if (!ctx) return;
        try {
          ctx.volume = this._getBgmVolume(track);
        } catch (e) {
        }
      });
    }
    _pauseTrack(track, resetPos = false) {
      const ctx = this.bgmContexts[track];
      if (!ctx) return;
      try {
        ctx.pause();
        if (resetPos && typeof ctx.seek === "function") {
          ctx.seek(0);
        } else if (resetPos && "currentTime" in ctx) {
          ctx.currentTime = 0;
        }
      } catch (e) {
      }
      this.bgmPlaying[track] = false;
    }
    _startTrack(track) {
      if (!this.musicEnabled || this.musicVolume <= 1e-3 || this.appHidden) return;
      const ctx = this._ensureBgmContext(track);
      if (!ctx) return;
      try {
        ctx.loop = true;
        ctx.volume = this._getBgmVolume(track);
        const res = ctx.play();
        if (res && typeof res.catch === "function") {
          res.catch(() => {
            this.bgmPlaying[track] = false;
          });
        }
        this.bgmPlaying[track] = true;
      } catch (e) {
        this.bgmPlaying[track] = false;
      }
    }
    playBgm(track) {
      if (!track || track === "none") {
        this.stopBgm();
        return;
      }
      if (!BGM_FILES[track]) return;
      const changed = this.currentBgm !== track;
      this.currentBgm = track;
      Object.keys(this.bgmContexts).forEach((k) => {
        if (k !== track) {
          this._pauseTrack(k, true);
        }
      });
      if (!this.musicEnabled || this.musicVolume <= 1e-3 || this.appHidden) {
        this._pauseTrack(track, false);
        return;
      }
      if (changed || !this.bgmPlaying[track]) {
        if (changed) {
          const ctx = this._ensureBgmContext(track);
          if (ctx) {
            try {
              if (typeof ctx.seek === "function") ctx.seek(0);
              else if ("currentTime" in ctx) ctx.currentTime = 0;
            } catch (e) {
            }
          }
        }
        this._startTrack(track);
      } else {
        this._applyBgmVolumes();
      }
    }
    stopBgm() {
      this.currentBgm = null;
      Object.keys(this.bgmContexts).forEach((k) => {
        this._pauseTrack(k, true);
      });
    }
    setMusicEnabled(enabled) {
      const next = Boolean(enabled);
      if (this.musicEnabled === next && (!next || this.musicVolume <= 1e-3 || this.currentBgm && this.bgmPlaying[this.currentBgm])) {
        return;
      }
      this.musicEnabled = next;
      if (!next || this.musicVolume <= 1e-3) {
        Object.keys(this.bgmContexts).forEach((k) => {
          this._pauseTrack(k, false);
        });
      } else if (this.currentBgm && !this.appHidden) {
        this._startTrack(this.currentBgm);
      }
    }
    setMusicVolume(volume) {
      this.musicVolume = clamp01(volume);
      if (!this.musicEnabled || this.musicVolume <= 1e-3) {
        Object.keys(this.bgmContexts).forEach((k) => {
          this._pauseTrack(k, false);
        });
        return;
      }
      this._applyBgmVolumes();
      if (this.currentBgm && !this.appHidden && !this.bgmPlaying[this.currentBgm]) {
        this._startTrack(this.currentBgm);
      }
    }
    setSoundEnabled(enabled) {
      this.enabled = Boolean(enabled);
    }
    setSoundVolume(volume) {
      this.soundVolume = clamp01(volume);
    }
    setBgmDucked(ducked) {
      const next = Boolean(ducked);
      if (this.bgmDucked === next) return;
      this.bgmDucked = next;
      this._applyBgmVolumes();
    }
    unlock() {
      if (this.musicEnabled && this.musicVolume > 1e-3 && this.currentBgm && !this.appHidden && !this.bgmPlaying[this.currentBgm]) {
        this._startTrack(this.currentBgm);
      }
    }
    handleAppHide() {
      this.appHidden = true;
      Object.keys(this.bgmContexts).forEach((k) => {
        this._pauseTrack(k, false);
      });
    }
    handleAppShow() {
      this.appHidden = false;
      if (this.musicEnabled && this.musicVolume > 1e-3 && this.currentBgm) {
        this._startTrack(this.currentBgm);
      }
    }
    _play(key, volume = 0.85, cooldownMs = 35) {
      const finalVol = Math.max(0, Math.min(1, volume * clamp01(this.soundVolume)));
      if (!this.enabled || finalVol <= 1e-3) return;
      const now = Date.now();
      if (this.lastPlayed[key] && now - this.lastPlayed[key] < cooldownMs) return;
      this.lastPlayed[key] = now;
      const rawPath = AUDIO_FILES[key];
      if (!rawPath) return;
      if (isCdnEnabled() && !isLocalBundledAsset(rawPath) && !hasCachedLocalAsset(rawPath)) {
        ensureAsset(rawPath);
        return;
      }
      const src = getImmediateAssetSrc(rawPath);
      if (!src) return;
      try {
        const mg = getMiniGameApi();
        if (mg && mg.createInnerAudioContext) {
          this._ensureAudioOption();
          if (!this.pools[key]) {
            const poolSize = key === "shoot" || key === "hit" ? 3 : 1;
            this.pools[key] = [];
            this.poolIdx[key] = 0;
            for (let i = 0; i < poolSize; i++) {
              const ctx2 = mg.createInnerAudioContext();
              ctx2.src = src;
              ctx2.volume = finalVol;
              this.pools[key].push(ctx2);
            }
          }
          const pool = this.pools[key];
          const idx = (this.poolIdx[key] || 0) % pool.length;
          this.poolIdx[key] = idx + 1;
          const ctx = pool[idx];
          ctx.volume = finalVol;
          try {
            ctx.stop();
            ctx.seek(0);
          } catch (e) {
          }
          ctx.play();
          return;
        }
        if (typeof Audio !== "undefined") {
          if (!this.pools[key]) {
            const poolSize = key === "shoot" || key === "hit" ? 4 : 2;
            this.pools[key] = [];
            this.poolIdx[key] = 0;
            for (let i = 0; i < poolSize; i++) {
              const audio2 = new Audio(src);
              audio2.preload = "auto";
              audio2.volume = finalVol;
              this.pools[key].push(audio2);
            }
          }
          const pool = this.pools[key];
          const idx = (this.poolIdx[key] || 0) % pool.length;
          this.poolIdx[key] = idx + 1;
          const audio = pool[idx];
          audio.volume = finalVol;
          try {
            audio.currentTime = 0;
          } catch (e) {
          }
          const p = audio.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => {
            });
          }
        }
      } catch (e) {
      }
    }
    playClick() {
      this._play("click", 0.85, 40);
    }
    playShoot() {
      this._play("shoot", 0.55, 70);
    }
    playHit() {
      this._play("hit", 0.58, 55);
    }
    playPop() {
      this._play("pop", 0.82, 45);
    }
    playCrateBreak() {
      this._play("crate_break", 0.9, 60);
    }
    playChestUnlock() {
      this._play("chest_unlock", 0.95, 100);
    }
    playGateBuff() {
      this._play("buff", 0.9, 80);
    }
    playDamage() {
      this._play("damage", 0.95, 80);
    }
    playVictory() {
      this._play("victory", 1, 200);
    }
    playDefeat() {
      this._play("defeat", 0.95, 200);
    }
    playExplosion(heavy = false) {
      this._play(heavy ? "explosion_heavy" : "explosion", 1, 90);
    }
    playBossShatter() {
      this._play("boss_shatter", 1, 200);
    }
    playBossWarning() {
      this._play("boss_warning", 1, 350);
    }
  };
  var soundFX = new SoundEngine();

  // src/unified/utils/spriteLoader.js
  var SPRITE_FILES = {
    boss_forest: "assets/sprites/boss_forest.png",
    boss_ocean: "assets/sprites/boss_ocean.png",
    boss_desert: "assets/sprites/boss_desert.png",
    hero_battle: "assets/sprites/hero_battle.png",
    chest_wood: "assets/sprites/chest_wood.png",
    chest_gold: "assets/sprites/chest_gold.png",
    rescue_cage: "assets/sprites/rescue_cage_q.jpg",
    wooden_trap_cage: "assets/sprites/wooden_trap_cage_q.jpg",
    boss_warning_art: "assets/sprites/boss_warning_art.jpg",
    reward_ribbon_header: "assets/sprites/reward_ribbon_header.jpg",
    homeland_yield_btn: "assets/sprites/homeland_yield_btn.jpg",
    monster_forest: "assets/sprites/monster_forest.png",
    monster_forest_wasp: "assets/sprites/monster_forest_wasp.png",
    monster_forest_beetle: "assets/sprites/monster_forest_beetle.png",
    monster_ocean: "assets/sprites/monster_ocean.png",
    monster_ocean_jelly: "assets/sprites/monster_ocean_jelly.png",
    monster_ocean_crab: "assets/sprites/monster_ocean_crab.png",
    monster_desert: "assets/sprites/monster_desert.png",
    monster_desert_scorpion: "assets/sprites/monster_desert_scorpion.png",
    monster_desert_scarab: "assets/sprites/monster_desert_scarab.png"
  };
  var ICON_FILES = {
    res_meat: "assets/icons/res_meat.png",
    res_coin: "assets/icons/res_coin.png",
    res_gem: "assets/icons/res_gem.png",
    res_ticket: "assets/icons/res_ticket.png",
    // 4 档材料图标（模型生成，H5/微信共用同一套）
    mat_green: "assets/icons/mat_green.png",
    mat_blue: "assets/icons/mat_blue.png",
    mat_purple: "assets/icons/mat_purple.png",
    mat_gold: "assets/icons/mat_gold.png",
    chest_wood: "assets/icons/chest_wood.png",
    chest_gold: "assets/icons/chest_gold.png",
    chest_diamond: "assets/icons/chest_diamond.png",
    shard: "assets/icons/shard.png",
    lock: "assets/icons/lock.png"
  };
  var SHOP_FILES = {
    sunset_banner: "assets/shop/sunset_banner.jpg",
    workshop_banner: "assets/shop/workshop_banner.jpg",
    chest_normal: "assets/shop/chest_normal.png",
    chest_epic: "assets/shop/chest_epic.png",
    pack_gem: "assets/shop/pack_gem.png",
    pack_coin: "assets/shop/pack_coin.png"
  };
  var TEXTURE_FILES = [
    "assets/textures/splash_key_art.jpg",
    "assets/textures/loading_forest_bee.jpg",
    "assets/textures/homeland_village_map.jpg",
    "assets/textures/map_forest.jpg",
    "assets/textures/map_ocean.jpg",
    "assets/textures/map_desert.jpg",
    "assets/textures/map_forest_dark.jpg",
    "assets/textures/map_ocean_abyss.jpg",
    "assets/textures/map_desert_tomb.jpg"
  ];
  var COMIC_FILES = [
    "assets/comics/comic_intro_full_1.jpg",
    "assets/comics/comic_intro_full_2.jpg",
    "assets/comics/comic_rescue_full_1.jpg",
    "assets/comics/comic_cta_button.jpg"
  ];
  var HERO_CLASS_POSE_FILES = Object.values(HERO_CLASS_POSE_IMAGES);
  var HERO_CLASS_AVATAR_FILES = Object.values(HERO_CLASS_AVATAR_IMAGES);
  var HERO_CLASS_EXTRA_FILES = [
    GAME_IMAGES2.armoryStageBackdrop,
    GAME_IMAGES2.uiWoodFramePanel
  ].filter(Boolean);
  var WHITE_KEY_SPRITES = /* @__PURE__ */ new Set([
    "rescue_cage",
    "wooden_trap_cage",
    "boss_warning_art",
    "reward_ribbon_header",
    "homeland_yield_btn"
  ]);
  var imageCache = /* @__PURE__ */ new Map();
  var imageReady = /* @__PURE__ */ new Set();
  var imageLoadPromises = /* @__PURE__ */ new Map();
  var processedSpriteCache = /* @__PURE__ */ new Map();
  var flashCache = /* @__PURE__ */ new Map();
  var darkCache = /* @__PURE__ */ new Map();
  var npcIconCache = /* @__PURE__ */ new Map();
  var npcHeadIconCache = /* @__PURE__ */ new Map();
  var npcSheetPromises = /* @__PURE__ */ new Map();
  function buildTintCanvas(img, overlayColor) {
    try {
      const w = img.width || 128;
      const h = img.height || 128;
      const off = createCanvasElement();
      if (!off) return null;
      off.width = w;
      off.height = h;
      const c = off.getContext("2d");
      if (!c) return null;
      c.drawImage(img, 0, 0, w, h);
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = overlayColor;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "source-over";
      return off;
    } catch (e) {
      return null;
    }
  }
  function removeOuterWhiteBackgroundFromCanvas(canvas, removeInteriorWhite = false) {
    try {
      const c = canvas.getContext("2d");
      if (!c) return canvas;
      const w = canvas.width;
      const h = canvas.height;
      const imgData = c.getImageData(0, 0, w, h);
      const data = imgData.data;
      const visited = new Uint8Array(w * h);
      const isNearWhite = (idx) => {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        return minC > 224 && maxC - minC < 26;
      };
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;
      const tryEnqueue = (x, y) => {
        const idx = y * w + x;
        if (visited[idx]) return;
        if (isNearWhite(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };
      for (let x = 0; x < w; x++) {
        tryEnqueue(x, 0);
        tryEnqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        tryEnqueue(0, y);
        tryEnqueue(w - 1, y);
      }
      while (head < tail) {
        const curr = queue[head++];
        data[curr * 4 + 3] = 0;
        const cx = curr % w;
        const cy = (curr - cx) / w;
        if (cx > 0) tryEnqueue(cx - 1, cy);
        if (cx < w - 1) tryEnqueue(cx + 1, cy);
        if (cy > 0) tryEnqueue(cx, cy - 1);
        if (cy < h - 1) tryEnqueue(cx, cy + 1);
      }
      if (removeInteriorWhite) {
        for (let i = 0; i < w * h; i++) {
          if (!visited[i] && isNearWhite(i)) {
            visited[i] = 1;
            data[i * 4 + 3] = 0;
          }
        }
      }
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (visited[idx]) continue;
          const p = idx * 4;
          const transNeighbors = (visited[idx - 1] ? 1 : 0) + (visited[idx + 1] ? 1 : 0) + (visited[idx - w] ? 1 : 0) + (visited[idx + w] ? 1 : 0);
          if (transNeighbors > 0) {
            const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
            const minC = Math.min(data[p], data[p + 1], data[p + 2]);
            const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
            if (lum > 145 && maxC - minC < 38) {
              const t = Math.min(1, Math.max(0, (232 - lum) / 87));
              const neighborFactor = transNeighbors >= 3 ? 0.55 : transNeighbors === 2 ? 0.78 : 0.92;
              data[p + 3] = Math.round(data[p + 3] * t * neighborFactor);
            }
          }
        }
      }
      c.putImageData(imgData, 0, 0);
    } catch (e) {
    }
    return canvas;
  }
  function buildWhiteKeyCanvas(img, targetW, targetH, removeInteriorWhite = false) {
    try {
      const off = createCanvasElement();
      if (!off) return img;
      off.width = targetW;
      off.height = targetH;
      const c = off.getContext("2d");
      if (!c) return img;
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(img, 0, 0, targetW, targetH);
      return removeOuterWhiteBackgroundFromCanvas(off, removeInteriorWhite);
    } catch (e) {
      return img;
    }
  }
  function cropAndCenterNpcCell(sheetImg, cols, rows, col, row, outSize = 256, headCropRatio = 1) {
    try {
      const srcW = sheetImg.naturalWidth || sheetImg.width;
      const srcH = sheetImg.naturalHeight || sheetImg.height;
      if (!srcW || !srcH) return null;
      const cellW = srcW / cols;
      const cellH = srcH / rows;
      const sx = Math.floor(col * cellW);
      const sy = Math.floor(row * cellH);
      const sw = Math.ceil(cellW);
      const sh = Math.ceil(cellH);
      const workW = 360;
      const workH = Math.max(1, Math.round(sh / Math.max(1, sw) * workW));
      const workCanvas = createCanvasElement();
      if (!workCanvas) return null;
      workCanvas.width = workW;
      workCanvas.height = workH;
      const wctx = workCanvas.getContext("2d");
      if (!wctx) return null;
      wctx.imageSmoothingEnabled = true;
      wctx.imageSmoothingQuality = "high";
      wctx.drawImage(sheetImg, sx, sy, sw, sh, 0, 0, workW, workH);
      removeOuterWhiteBackgroundFromCanvas(workCanvas);
      let minX = workW;
      let minY = workH;
      let maxX = -1;
      let maxY = -1;
      try {
        const imgData = wctx.getImageData(0, 0, workW, workH).data;
        for (let y = 0; y < workH; y++) {
          for (let x = 0; x < workW; x++) {
            if (imgData[(y * workW + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
      } catch (e) {
        maxX = -1;
      }
      const outCanvas = createCanvasElement();
      if (!outCanvas) return workCanvas;
      outCanvas.width = outSize;
      outCanvas.height = outSize;
      const octx = outCanvas.getContext("2d");
      if (!octx) return workCanvas;
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = "high";
      if (maxX <= minX || maxY <= minY) {
        octx.drawImage(workCanvas, 0, 0, outSize, outSize);
        return outCanvas;
      }
      const bw = maxX - minX + 1;
      const fullBh = maxY - minY + 1;
      const bh = headCropRatio < 1 ? Math.max(1, Math.round(fullBh * headCropRatio)) : fullBh;
      const pad = 12;
      const maxDraw = outSize - pad * 2;
      const scale = Math.min(maxDraw / bw, maxDraw / bh);
      const dw = bw * scale;
      const dh = bh * scale;
      const dx = (outSize - dw) / 2;
      const dy = (outSize - dh) / 2;
      octx.drawImage(workCanvas, minX, minY, bw, bh, dx, dy, dw, dh);
      return outCanvas;
    } catch (e) {
      return null;
    }
  }
  function buildNpcIconsFromSheet(sheetUrl, sheetImg, sheets = NPC_AVATAR_SHEETS2, cache = npcIconCache) {
    const normalizedUrl = normalizeRelPath(sheetUrl);
    NPC_ORDER.forEach((npcId) => {
      var _a;
      const spec = sheets[npcId];
      if (!spec || normalizeRelPath(spec.url) !== normalizedUrl || cache.has(npcId)) return;
      const cut = cropAndCenterNpcCell(
        sheetImg,
        spec.cols,
        spec.rows,
        spec.col,
        spec.row,
        256,
        (_a = spec.headCropRatio) != null ? _a : 1
      );
      if (cut) {
        cache.set(npcId, cut);
      }
    });
  }
  function buildNpcHeadIconsFromSheet(sheetUrl, sheetImg) {
    buildNpcIconsFromSheet(sheetUrl, sheetImg, NPC_HEAD_AVATAR_SHEETS2, npcHeadIconCache);
  }
  function invalidateCachedAssets(paths = null) {
    if (!paths) {
      imageCache.clear();
      imageReady.clear();
      processedSpriteCache.clear();
      flashCache.clear();
      darkCache.clear();
      npcIconCache.clear();
      npcHeadIconCache.clear();
      npcSheetPromises.clear();
      return;
    }
    const set = new Set((paths || []).map(normalizeRelPath).filter(Boolean));
    set.forEach((key) => {
      imageCache.delete(key);
      imageReady.delete(key);
      processedSpriteCache.delete(key);
      npcSheetPromises.delete(key);
      if (key === "assets/comics/comic_cta_button.jpg") {
        processedSpriteCache.delete("comic_cta_button");
      }
      Object.entries(SPRITE_FILES).forEach(([spKey, spPath]) => {
        if (normalizeRelPath(spPath) === key) {
          processedSpriteCache.delete(spKey);
          flashCache.delete(spKey);
          darkCache.delete(spKey);
        }
      });
      Object.entries(NPC_AVATAR_SHEETS2).forEach(([npcId, spec]) => {
        if (spec && normalizeRelPath(spec.url) === key) {
          npcIconCache.delete(npcId);
        }
      });
      Object.entries(NPC_HEAD_AVATAR_SHEETS2).forEach(([npcId, spec]) => {
        if (spec && normalizeRelPath(spec.url) === key) {
          npcHeadIconCache.delete(npcId);
        }
      });
    });
  }
  function loadImage(src, onLoadExtras) {
    const key = normalizeRelPath(src);
    if (!key) return Promise.resolve(null);
    const existing = imageCache.get(key);
    if (existing && imageReady.has(key)) {
      if (onLoadExtras) onLoadExtras(existing);
      return Promise.resolve(existing);
    }
    if (imageLoadPromises.has(key)) {
      return imageLoadPromises.get(key).then((img) => {
        if (img && onLoadExtras) onLoadExtras(img);
        return img;
      });
    }
    const p = (async () => {
      const resolved = await ensureAsset(key);
      if (!resolved || !resolved.src) return null;
      if (!resolved.ok) return null;
      return await new Promise((resolve) => {
        const img = createImageElement();
        if (!img) {
          resolve(null);
          return;
        }
        if (!isMiniGameRuntime() && /^https?:\/\//i.test(resolved.src)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          imageCache.set(key, img);
          imageReady.add(key);
          if (onLoadExtras) onLoadExtras(img);
          resolve(img);
        };
        img.onerror = () => {
          imageCache.delete(key);
          resolve(null);
        };
        img.src = resolved.src;
      });
    })().finally(() => {
      imageLoadPromises.delete(key);
    });
    imageLoadPromises.set(key, p);
    return p;
  }
  function loadNpcSheet(sheetUrl, builder = buildNpcIconsFromSheet) {
    const key = normalizeRelPath(sheetUrl);
    if (!key) return Promise.resolve(null);
    const existing = npcSheetPromises.get(key);
    if (existing) return existing;
    const p = loadImage(key, (img) => builder(key, img)).then((img) => {
      if (!img) npcSheetPromises.delete(key);
      return img;
    });
    npcSheetPromises.set(key, p);
    return p;
  }
  function loadNpcHeadSheet(sheetUrl) {
    return loadNpcSheet(sheetUrl, buildNpcHeadIconsFromSheet);
  }
  function processHeroClassPose(src, img) {
    const key = normalizeRelPath(src);
    if (!key || !img || processedSpriteCache.has(key)) return;
    const natW = img.naturalWidth || img.width || 600;
    const natH = img.naturalHeight || img.height || 800;
    const targetW = Math.max(1, natW);
    const targetH = Math.max(1, natH);
    processedSpriteCache.set(key, buildWhiteKeyCanvas(img, targetW, targetH, false));
  }
  function processHeroClassAvatar(src, img) {
    const key = normalizeRelPath(src);
    if (!key || !img || processedSpriteCache.has(key)) return;
    processedSpriteCache.set(key, buildWhiteKeyCanvas(img, 256, 256, false));
  }
  function getHeroClassPoseImage(classId) {
    const src = HERO_CLASS_POSE_IMAGES[classId];
    if (!src) return null;
    const key = normalizeRelPath(src);
    if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
    const raw = getImage(src);
    if (raw) processHeroClassPose(src, raw);
    return processedSpriteCache.get(key) || raw || null;
  }
  function getHeroClassAvatarImage(classId) {
    const src = HERO_CLASS_AVATAR_IMAGES[classId];
    if (!src) return null;
    const key = normalizeRelPath(src);
    if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
    const raw = getImage(src);
    if (raw) processHeroClassAvatar(src, raw);
    return processedSpriteCache.get(key) || raw || null;
  }
  function processComicCtaButton(img) {
    if (!img || processedSpriteCache.has("comic_cta_button")) return;
    processedSpriteCache.set("comic_cta_button", buildWhiteKeyCanvas(img, 768, 432));
  }
  function processSpriteKey(key, img) {
    let baseImg = img;
    if (WHITE_KEY_SPRITES.has(key)) {
      const tw = key === "reward_ribbon_header" ? 768 : key === "boss_warning_art" ? 640 : 256;
      const th = key === "reward_ribbon_header" ? 432 : key === "boss_warning_art" ? 360 : 256;
      const removeInterior = key === "wooden_trap_cage";
      const processed = buildWhiteKeyCanvas(img, tw, th, removeInterior);
      processedSpriteCache.set(key, processed);
      baseImg = processed;
    }
    flashCache.set(key, buildTintCanvas(baseImg, "rgba(255, 255, 255, 0.72)"));
    if (key === "hero_battle") {
      darkCache.set(key, buildTintCanvas(baseImg, "rgba(15, 23, 42, 0.58)"));
    }
  }
  function getImage(src) {
    const key = normalizeRelPath(src);
    if (!key || !imageReady.has(key)) return null;
    return imageCache.get(key) || null;
  }
  function getSprite(key) {
    if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
    const src = SPRITE_FILES[key];
    return src ? getImage(src) : null;
  }
  function getFlashSprite(key) {
    return flashCache.get(key) || null;
  }
  function getDarkSprite(key) {
    return darkCache.get(key) || null;
  }
  function getHeroIcon(heroId) {
    return getImage(`assets/heroes/${heroId}.png`);
  }
  function getNpcIcon(npcId) {
    const cached = npcIconCache.get(npcId);
    if (cached) return cached;
    const spec = NPC_AVATAR_SHEETS2[npcId];
    if (spec && spec.url) {
      loadNpcSheet(spec.url);
    }
    return null;
  }
  function getNpcHeadIcon(npcId) {
    const cached = npcHeadIconCache.get(npcId);
    if (cached) return cached;
    const spec = NPC_HEAD_AVATAR_SHEETS2[npcId];
    if (spec && spec.url) {
      loadNpcHeadSheet(spec.url);
    }
    return null;
  }
  function getUiIcon(key) {
    const src = ICON_FILES[key];
    return src ? getImage(src) : null;
  }
  function getShopGraphic(key) {
    const src = SHOP_FILES[key];
    return src ? getImage(src) : null;
  }
  function getComicCtaButton() {
    if (processedSpriteCache.has("comic_cta_button")) {
      return processedSpriteCache.get("comic_cta_button") || null;
    }
    const raw = getImage("assets/comics/comic_cta_button.jpg");
    if (raw) {
      processComicCtaButton(raw);
      return processedSpriteCache.get("comic_cta_button") || raw;
    }
    return null;
  }
  function preloadAsset(src) {
    const key = normalizeRelPath(src);
    if (key === "assets/comics/comic_cta_button.jpg") {
      return loadImage(key, processComicCtaButton);
    }
    return loadImage(key);
  }
  function getBiomeSpriteKeys(bossType) {
    const keys = bossType === "bee" ? ["boss_forest", "monster_forest", "monster_forest_wasp", "monster_forest_beetle"] : bossType === "pharaoh" ? ["boss_desert", "monster_desert", "monster_desert_scorpion", "monster_desert_scarab"] : ["boss_ocean", "monster_ocean", "monster_ocean_jelly", "monster_ocean_crab"];
    keys.push(
      "hero_battle",
      "chest_wood",
      "chest_gold",
      "rescue_cage",
      "wooden_trap_cage",
      "boss_warning_art"
    );
    return keys;
  }
  function getAllImageTaskEntries(options = {}) {
    const preloadAll = options.preloadAll !== void 0 ? Boolean(options.preloadAll) : cdnConfig2.preloadAllOnSplash !== false;
    const taskMap = /* @__PURE__ */ new Map();
    const addTask = (path, handler) => {
      const key = normalizeRelPath(path);
      if (!key) return;
      if (!taskMap.has(key)) {
        taskMap.set(key, handler || (() => loadImage(key)));
      }
    };
    Object.values(ICON_FILES).forEach((src) => addTask(src));
    Object.values(SHOP_FILES).forEach((src) => addTask(src));
    HERO_ORDER.forEach((heroId) => addTask(`assets/heroes/${heroId}.png`));
    Object.values(NPC_AVATAR_SHEETS2).forEach((spec) => {
      if (spec && spec.url) addTask(spec.url, () => loadNpcSheet(spec.url));
    });
    Object.values(NPC_HEAD_AVATAR_SHEETS2).forEach((spec) => {
      if (spec && spec.url) addTask(spec.url, () => loadNpcHeadSheet(spec.url));
    });
    HERO_CLASS_POSE_FILES.forEach((src) => addTask(src, () => loadImage(src, (img) => processHeroClassPose(src, img))));
    HERO_CLASS_AVATAR_FILES.forEach((src) => addTask(src, () => loadImage(src, (img) => processHeroClassAvatar(src, img))));
    HERO_CLASS_EXTRA_FILES.forEach((src) => addTask(src));
    addTask("assets/textures/loading_forest_bee.jpg");
    addTask("assets/textures/homeland_village_map.jpg");
    COMIC_FILES.forEach((src) => {
      if (normalizeRelPath(src) === "assets/comics/comic_cta_button.jpg") {
        addTask(src, () => loadImage(src, processComicCtaButton));
      } else {
        addTask(src);
      }
    });
    if (preloadAll) {
      const selectedStage = Number(options.selectedStage) || 1;
      const st = STAGES.find((s) => s.globalStage === selectedStage) || STAGES[0];
      const mp = MAPS2.find((m) => m.id === (st && st.mapId)) || MAPS2[0];
      if (mp) {
        addTask(mp.lobbyBg);
        addTask(mp.battleBg);
        getBiomeSpriteKeys(mp.bossType).forEach((key) => {
          if (SPRITE_FILES[key]) addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
        });
      }
      Object.entries(SPRITE_FILES).forEach(([key, src]) => {
        addTask(src, () => loadImage(src, (img) => processSpriteKey(key, img)));
      });
      TEXTURE_FILES.forEach((src) => {
        if (normalizeRelPath(src) !== "assets/textures/splash_key_art.jpg") {
          addTask(src);
        }
      });
    } else {
      const selectedStage = Number(options.selectedStage) || 1;
      const st = STAGES.find((s) => s.globalStage === selectedStage) || STAGES[0];
      const mp = MAPS2.find((m) => m.id === (st && st.mapId)) || MAPS2[0];
      if (mp) {
        addTask(mp.lobbyBg);
        addTask(mp.battleBg);
        getBiomeSpriteKeys(mp.bossType).forEach((key) => {
          if (SPRITE_FILES[key]) {
            addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
          }
        });
      }
    }
    return Array.from(taskMap.entries()).map(([path, run]) => ({ path, run }));
  }
  function preloadBiomeSprites(bossType) {
    const keys = getBiomeSpriteKeys(bossType);
    const tasks = keys.map(
      (key) => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img))
    );
    const uniqueSheets = Array.from(
      new Set(Object.values(NPC_AVATAR_SHEETS2).map((s) => s.url))
    );
    uniqueSheets.forEach((url) => tasks.push(loadNpcSheet(url)));
    const uniqueHeadSheets = Array.from(
      new Set(Object.values(NPC_HEAD_AVATAR_SHEETS2).map((s) => s.url))
    );
    uniqueHeadSheets.forEach((url) => tasks.push(loadNpcHeadSheet(url)));
    return Promise.all(tasks);
  }
  async function preloadGameResourcesWithProgress(options = {}) {
    const {
      selectedStage = 1,
      audioPaths = [],
      onlyPaths = null,
      onProgress = null
    } = options;
    const imageEntries = getAllImageTaskEntries({ selectedStage });
    const taskMap = /* @__PURE__ */ new Map();
    imageEntries.forEach((entry) => {
      taskMap.set(entry.path, async () => {
        const img = await entry.run();
        return Boolean(img);
      });
    });
    (audioPaths || []).forEach((rawAudioPath) => {
      const audioPath = normalizeRelPath(rawAudioPath);
      if (!audioPath || taskMap.has(audioPath)) return;
      taskMap.set(audioPath, async () => {
        const res = await ensureAsset(audioPath);
        return Boolean(res && res.ok);
      });
    });
    getOutdatedAssetPaths().forEach((rawOutdatedPath) => {
      const outdatedPath = normalizeRelPath(rawOutdatedPath);
      if (!outdatedPath || taskMap.has(outdatedPath)) return;
      taskMap.set(outdatedPath, async () => {
        const res = await ensureAsset(outdatedPath);
        return Boolean(res && res.ok);
      });
    });
    let queue = Array.from(taskMap.entries()).map(([path, run]) => ({ path, run }));
    if (Array.isArray(onlyPaths) && onlyPaths.length > 0) {
      const filterSet = new Set(onlyPaths.map(normalizeRelPath));
      queue = queue.filter((item) => filterSet.has(item.path));
    }
    const total = queue.length;
    if (total === 0) {
      if (onProgress) onProgress({ completed: 0, total: 0, failed: [] });
      return { total: 0, completed: 0, failed: [] };
    }
    let completed = 0;
    const failed = [];
    const maxConcurrency = Math.max(
      1,
      Math.min(8, Number(cdnConfig2 && cdnConfig2.maxConcurrency || 5))
    );
    let nextIdx = 0;
    const runWorker = async () => {
      while (nextIdx < queue.length) {
        const idx = nextIdx++;
        const item = queue[idx];
        let ok = false;
        try {
          ok = await item.run();
        } catch (e) {
          ok = false;
        }
        if (!ok) failed.push(item.path);
        completed += 1;
        if (onProgress) {
          onProgress({
            completed,
            total,
            failed: failed.slice(),
            currentPath: item.path
          });
        }
      }
    };
    const workers = [];
    const workerCount = Math.min(maxConcurrency, queue.length);
    for (let i = 0; i < workerCount; i++) {
      workers.push(runWorker());
    }
    await Promise.all(workers);
    return { total, completed, failed };
  }

  // src/unified/utils/canvasUi.js
  var FONT_STACK = '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif';
  var FONT_NUM = '"Arial Rounded MT Bold", "Helvetica Neue", sans-serif';
  function makeHitRegistry() {
    return {
      items: [],
      scrolls: [],
      sliders: [],
      pans: [],
      clear() {
        this.items.length = 0;
        this.scrolls.length = 0;
        this.sliders.length = 0;
        this.pans.length = 0;
      },
      add(x, y, w, h, onTap, z = 0) {
        this.items.push({ x, y, w, h, onTap, z });
      },
      addSlider(x, y, w, h, onDrag) {
        this.sliders.push({ x, y, w, h, onDrag });
      },
      addScroll(x, y, w, h, state, maxScroll) {
        state.maxScroll = Math.max(0, maxScroll);
        if (state.offset > state.maxScroll) state.offset = state.maxScroll;
        if (state.offset < 0) state.offset = 0;
        this.scrolls.push({ x, y, w, h, state });
      },
      addPan(x, y, w, h, state, minX, maxX, minY, maxY) {
        state.minX = minX;
        state.maxX = maxX;
        state.minY = minY;
        state.maxY = maxY;
        const curX = Number.isFinite(state.x) ? state.x : 0;
        const curY = Number.isFinite(state.y) ? state.y : 0;
        state.x = Math.max(minX, Math.min(maxX, curX));
        state.y = Math.max(minY, Math.min(maxY, curY));
        this.pans.push({ x, y, w, h, state, minX, maxX, minY, maxY });
      },
      hitTest(px, py) {
        for (let i = this.items.length - 1; i >= 0; i--) {
          const it = this.items[i];
          if (px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h) {
            return it;
          }
        }
        return null;
      },
      findSlider(px, py) {
        for (let i = this.sliders.length - 1; i >= 0; i--) {
          const sl = this.sliders[i];
          if (px >= sl.x && px <= sl.x + sl.w && py >= sl.y && py <= sl.y + sl.h) {
            return sl;
          }
        }
        return null;
      },
      findScroll(px, py) {
        for (let i = this.scrolls.length - 1; i >= 0; i--) {
          const sc = this.scrolls[i];
          if (px >= sc.x && px <= sc.x + sc.w && py >= sc.y && py <= sc.y + sc.h) {
            return sc;
          }
        }
        return null;
      },
      findPan(px, py) {
        for (let i = this.pans.length - 1; i >= 0; i--) {
          const p = this.pans[i];
          if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) {
            return p;
          }
        }
        return null;
      }
    };
  }
  function drawCoverImage(ctx, img, dx, dy, dw, dh, zoom = 1) {
    if (!img || !img.width || !img.height || dw <= 0 || dh <= 0) return;
    const imgRatio = img.width / img.height;
    const targetRatio = dw / dh;
    let drawW;
    let drawH;
    if (imgRatio > targetRatio) {
      drawH = dh;
      drawW = dh * imgRatio;
    } else {
      drawW = dw;
      drawH = dw / imgRatio;
    }
    const z = Math.max(1, zoom || 1);
    drawW *= z;
    drawH *= z;
    const ox = dx + (dw - drawW) / 2;
    const oy = dy + (dh - drawH) / 2;
    ctx.drawImage(img, ox, oy, drawW, drawH);
  }
  function makeLinearGradient(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, color] of stops) {
      g.addColorStop(offset, color);
    }
    return g;
  }
  function drawOutlinedText(ctx, text, x, y, opts = {}) {
    const {
      font = `800 14px ${FONT_STACK}`,
      fill = "#ffffff",
      stroke = "#0b0d14",
      lineWidth = 3,
      align = "center",
      baseline = "middle",
      maxWidth
    } = opts;
    ctx.save();
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    if (lineWidth > 0 && stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
      else ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = fill;
    if (maxWidth) ctx.fillText(text, x, y, maxWidth);
    else ctx.fillText(text, x, y);
    ctx.restore();
  }
  function draw3DButton(ctx, x, y, w, h, opts = {}) {
    const {
      radius = 12,
      topColor = "#fde047",
      midColor = null,
      bottomColor = "#eab308",
      borderColor = "#0b0d14",
      borderWidth = 2.5,
      lipColor = "#78350f",
      lipDepth = 4,
      pressed = false,
      gloss = false
    } = opts;
    const py = pressed ? y + Math.max(1, lipDepth - 2) : y;
    const activeLip = pressed ? 1 : lipDepth;
    ctx.save();
    if (activeLip > 0 && lipColor) {
      ctx.fillStyle = lipColor;
      ctx.beginPath();
      ctx.roundRect(x, py + activeLip, w, h, radius);
      ctx.fill();
    }
    const grad = ctx.createLinearGradient(x, py, x, py + h);
    grad.addColorStop(0, topColor);
    if (midColor) grad.addColorStop(0.5, midColor);
    grad.addColorStop(1, bottomColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, py, w, h, radius);
    ctx.fill();
    if (gloss) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.roundRect(x + 4, py + 2.5, w - 8, Math.min(10, h * 0.35), radius * 0.6);
      ctx.fill();
    }
    if (borderWidth > 0) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.beginPath();
      ctx.roundRect(x, py, w, h, radius);
      ctx.stroke();
    }
    ctx.restore();
    return py;
  }
  function getRarityColors(rarity, unlocked) {
    if (rarity === "common") {
      return unlocked ? ["#9ef01a", "#70e000", "#38b000"] : ["#608c38", "#608c38", "#608c38"];
    }
    if (rarity === "uncommon") {
      return unlocked ? ["#22d3ee", "#0ea5e9", "#0284c7"] : ["#1e9ab8", "#177e9e", "#0f5c78"];
    }
    if (rarity === "epic") {
      return unlocked ? ["#c084fc", "#a855f7", "#7e22ce"] : ["#a882c9", "#8b64ad", "#68458a"];
    }
    if (rarity === "rare") {
      return unlocked ? ["#fde047", "#eab308", "#b45309"] : ["#d9be63", "#bda14b", "#8a7230"];
    }
    return unlocked ? ["#fb7185", "#e11d48", "#9f1239"] : ["#c76a74", "#a7525c", "#7c3740"];
  }
  function drawResourceIcon(ctx, type, cx, cy, size) {
    const key = type === "meat" ? "res_meat" : type === "coin" ? "res_coin" : type === "gem" ? "res_gem" : "res_ticket";
    const img = getUiIcon(key);
    if (img) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
      return;
    }
    ctx.save();
    ctx.fillStyle = type === "coin" ? "#facc15" : type === "gem" ? "#4ade80" : type === "meat" ? "#fb923c" : "#fde047";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  function drawHeroIcon(ctx, heroId, cx, cy, size, alpha = 1) {
    const img = getHeroIcon(heroId);
    if (img) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawChestGraphic(ctx, tier, cx, cy, size) {
    const key = tier === "wood" ? "chest_wood" : tier === "gold" ? "chest_gold" : "chest_diamond";
    const img = getUiIcon(key);
    if (img) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
  }
  function drawShardIcon(ctx, cx, cy, size) {
    const img = getUiIcon("shard");
    if (img) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
  }
  function drawLockBadgeIcon(ctx, cx, cy, size) {
    const img = getUiIcon("lock");
    if (img) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }
  }
  function drawPlusBadge(ctx, cx, cy, r = 5.5) {
    ctx.save();
    ctx.fillStyle = "#10b981";
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.52, cy);
    ctx.lineTo(cx + r * 0.52, cy);
    ctx.moveTo(cx, cy - r * 0.52);
    ctx.lineTo(cx, cy + r * 0.52);
    ctx.stroke();
    ctx.restore();
  }
  function drawVectorIcon(ctx, name, cx, cy, size = 18, color = "#ffffff", lineWidth = 2) {
    const s = size / 24;
    ctx.save();
    ctx.translate(cx - 12 * s, cy - 12 * s);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    switch (name) {
      case "chevronLeft":
        ctx.beginPath();
        ctx.moveTo(15, 18);
        ctx.lineTo(9, 12);
        ctx.lineTo(15, 6);
        ctx.stroke();
        break;
      case "chevronRight":
        ctx.beginPath();
        ctx.moveTo(9, 18);
        ctx.lineTo(15, 12);
        ctx.lineTo(9, 6);
        ctx.stroke();
        break;
      case "chevronUp":
        ctx.beginPath();
        ctx.moveTo(18, 15);
        ctx.lineTo(12, 9);
        ctx.lineTo(6, 15);
        ctx.stroke();
        break;
      case "chevronDown":
        ctx.beginPath();
        ctx.moveTo(6, 9);
        ctx.lineTo(12, 15);
        ctx.lineTo(18, 9);
        ctx.stroke();
        break;
      case "settings":
        ctx.beginPath();
        ctx.arc(12, 12, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI * i / 4;
          ctx.beginPath();
          ctx.moveTo(12 + Math.cos(a) * 6.8, 12 + Math.sin(a) * 6.8);
          ctx.lineTo(12 + Math.cos(a) * 9.5, 12 + Math.sin(a) * 9.5);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(12, 12, 7.2, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "book":
        ctx.beginPath();
        ctx.roundRect(4, 4, 16, 16, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, 4);
        ctx.lineTo(12, 20);
        ctx.stroke();
        break;
      case "calendar":
        ctx.beginPath();
        ctx.roundRect(3, 5, 18, 16, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3, 10);
        ctx.lineTo(21, 10);
        ctx.moveTo(8, 3);
        ctx.lineTo(8, 6);
        ctx.moveTo(16, 3);
        ctx.lineTo(16, 6);
        ctx.moveTo(9, 15);
        ctx.lineTo(11, 17);
        ctx.lineTo(15, 13);
        ctx.stroke();
        break;
      case "playCircle":
        ctx.beginPath();
        ctx.arc(12, 12, 9.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, 8);
        ctx.lineTo(16.5, 12);
        ctx.lineTo(10, 16);
        ctx.closePath();
        ctx.fill();
        break;
      case "play":
        ctx.beginPath();
        ctx.moveTo(7, 5);
        ctx.lineTo(19, 12);
        ctx.lineTo(7, 19);
        ctx.closePath();
        ctx.fill();
        break;
      case "pause":
        ctx.fillRect(6.5, 5, 4, 14);
        ctx.fillRect(13.5, 5, 4, 14);
        break;
      case "info":
        ctx.beginPath();
        ctx.arc(12, 12, 9.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, 11);
        ctx.lineTo(12, 16.5);
        ctx.moveTo(12, 7.8);
        ctx.lineTo(12, 8);
        ctx.stroke();
        break;
      case "crown":
        ctx.beginPath();
        ctx.moveTo(3, 17);
        ctx.lineTo(5, 7);
        ctx.lineTo(9.5, 12);
        ctx.lineTo(12, 5.5);
        ctx.lineTo(14.5, 12);
        ctx.lineTo(19, 7);
        ctx.lineTo(21, 17);
        ctx.closePath();
        ctx.stroke();
        break;
      case "skull":
        ctx.beginPath();
        ctx.arc(12, 10.5, 6.5, Math.PI, Math.PI * 2);
        ctx.lineTo(18.5, 14.5);
        ctx.lineTo(16, 16.5);
        ctx.lineTo(16, 19.5);
        ctx.lineTo(8, 19.5);
        ctx.lineTo(8, 16.5);
        ctx.lineTo(5.5, 14.5);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9.5, 11.5, 1.3, 0, Math.PI * 2);
        ctx.arc(14.5, 11.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "swords":
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.translate(12, 12);
          ctx.rotate(dir * Math.PI / 4);
          ctx.beginPath();
          ctx.moveTo(0, -10.4);
          ctx.lineTo(2.1, -6.6);
          ctx.lineTo(1.8, 3.2);
          ctx.lineTo(-1.8, 3.2);
          ctx.lineTo(-2.1, -6.6);
          ctx.closePath();
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.fill();
          ctx.restore();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -5.5);
          ctx.lineTo(0, 3);
          ctx.moveTo(-4.3, 3.3);
          ctx.lineTo(4.3, 3.3);
          ctx.moveTo(0, 3.3);
          ctx.lineTo(0, 8.2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 9.2, 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      case "shield":
        ctx.beginPath();
        ctx.moveTo(12, 2.8);
        ctx.lineTo(20, 6.2);
        ctx.lineTo(20, 12);
        ctx.quadraticCurveTo(20, 18.2, 12, 21.2);
        ctx.quadraticCurveTo(4, 18.2, 4, 12);
        ctx.lineTo(4, 6.2);
        ctx.closePath();
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.fill();
        ctx.restore();
        ctx.stroke();
        break;
      case "shop":
        ctx.beginPath();
        ctx.moveTo(6.2, 3.2);
        ctx.lineTo(17.8, 3.2);
        ctx.lineTo(20, 7.2);
        ctx.lineTo(20, 19);
        ctx.quadraticCurveTo(20, 21, 18, 21);
        ctx.lineTo(6, 21);
        ctx.quadraticCurveTo(4, 21, 4, 19);
        ctx.lineTo(4, 7.2);
        ctx.closePath();
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.fill();
        ctx.restore();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4.2, 7.4);
        ctx.lineTo(19.8, 7.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(12, 11.2, 3.5, 0, Math.PI);
        ctx.stroke();
        break;
      case "zap":
        ctx.beginPath();
        ctx.moveTo(13.2, 2.6);
        ctx.lineTo(4.8, 13.4);
        ctx.lineTo(11.6, 13.4);
        ctx.lineTo(10.6, 21.4);
        ctx.lineTo(19.2, 10.4);
        ctx.lineTo(12.4, 10.4);
        ctx.closePath();
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fill();
        ctx.restore();
        ctx.stroke();
        break;
      case "check":
        ctx.beginPath();
        ctx.moveTo(5, 12.5);
        ctx.lineTo(9.5, 17);
        ctx.lineTo(19, 7);
        ctx.stroke();
        break;
      case "close":
        ctx.beginPath();
        ctx.moveTo(6, 6);
        ctx.lineTo(18, 18);
        ctx.moveTo(18, 6);
        ctx.lineTo(6, 18);
        ctx.stroke();
        break;
      case "video":
        ctx.beginPath();
        ctx.roundRect(3, 6.5, 13, 11, 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(16, 10);
        ctx.lineTo(21, 7.5);
        ctx.lineTo(21, 16.5);
        ctx.lineTo(16, 14);
        ctx.closePath();
        ctx.fill();
        break;
      case "heart":
        ctx.beginPath();
        ctx.moveTo(12, 20);
        ctx.bezierCurveTo(4, 14.5, 3, 9, 6.2, 6.2);
        ctx.bezierCurveTo(8.5, 4.2, 11.2, 5.5, 12, 7.6);
        ctx.bezierCurveTo(12.8, 5.5, 15.5, 4.2, 17.8, 6.2);
        ctx.bezierCurveTo(21, 9, 20, 14.5, 12, 20);
        ctx.closePath();
        ctx.fill();
        break;
      case "chart":
        ctx.fillRect(5, 12, 3, 7);
        ctx.fillRect(10.5, 7, 3, 12);
        ctx.fillRect(16, 10, 3, 9);
        break;
      case "flame":
        ctx.beginPath();
        ctx.moveTo(12, 3);
        ctx.quadraticCurveTo(18, 9, 17, 15);
        ctx.arc(12, 15, 5, 0, Math.PI);
        ctx.quadraticCurveTo(6, 9, 12, 3);
        ctx.fill();
        break;
      case "gift":
        ctx.beginPath();
        ctx.roundRect(4, 9, 16, 11, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, 9);
        ctx.lineTo(12, 20);
        ctx.moveTo(4, 12);
        ctx.lineTo(20, 12);
        ctx.stroke();
        break;
      case "trophy":
        ctx.beginPath();
        ctx.moveTo(7, 4);
        ctx.lineTo(17, 4);
        ctx.lineTo(16, 12);
        ctx.quadraticCurveTo(12, 16, 8, 12);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, 14.5);
        ctx.lineTo(12, 19);
        ctx.moveTo(8, 19);
        ctx.lineTo(16, 19);
        ctx.stroke();
        break;
      case "lock":
        ctx.beginPath();
        ctx.roundRect(5, 11, 14, 9, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(12, 9, 4, Math.PI, Math.PI * 2);
        ctx.stroke();
        break;
      case "rotateCcw":
        ctx.beginPath();
        ctx.arc(12, 12, 7.5, Math.PI * 1.15, Math.PI * 2.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4.5, 6);
        ctx.lineTo(4.5, 10.5);
        ctx.lineTo(9, 10.5);
        ctx.stroke();
        break;
      case "home":
        ctx.beginPath();
        ctx.moveTo(4, 11);
        ctx.lineTo(12, 4.5);
        ctx.lineTo(20, 11);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(6, 10.5, 12, 9.5, 1.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(10, 14, 4, 6, 0.8);
        ctx.stroke();
        break;
      case "music":
        ctx.beginPath();
        ctx.moveTo(9, 17.5);
        ctx.lineTo(9, 6);
        ctx.lineTo(20, 4);
        ctx.lineTo(20, 15.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(6.5, 17.5, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(17.5, 15.5, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "volume":
        ctx.beginPath();
        ctx.moveTo(4, 9.5);
        ctx.lineTo(8, 9.5);
        ctx.lineTo(13, 5.5);
        ctx.lineTo(13, 18.5);
        ctx.lineTo(8, 14.5);
        ctx.lineTo(4, 14.5);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(15, 12, 3.2, -0.7, 0.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(15.5, 12, 6.2, -0.7, 0.7);
        ctx.stroke();
        break;
      case "cloud":
        ctx.beginPath();
        ctx.moveTo(7.5, 18);
        ctx.lineTo(17.5, 18);
        ctx.arc(17.5, 14, 4, Math.PI * 0.5, -Math.PI * 0.45, true);
        ctx.arc(11.5, 10.5, 5, 0, Math.PI * 1.15, true);
        ctx.arc(7.5, 14.5, 3.5, Math.PI * 1.25, Math.PI * 0.5, true);
        ctx.closePath();
        ctx.stroke();
        break;
      case "clock":
        ctx.beginPath();
        ctx.arc(12, 12, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, 7);
        ctx.lineTo(12, 12.2);
        ctx.lineTo(15.8, 14.5);
        ctx.stroke();
        break;
      case "users":
        ctx.beginPath();
        ctx.arc(9.5, 8.5, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(16.2, 9.5, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4, 19);
        ctx.quadraticCurveTo(4, 14, 9.5, 14);
        ctx.quadraticCurveTo(15, 14, 15, 19);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(15.5, 14.5);
        ctx.quadraticCurveTo(20, 14.5, 20, 19);
        ctx.stroke();
        break;
      case "wand":
        ctx.beginPath();
        ctx.moveTo(4.5, 19.5);
        ctx.lineTo(15.5, 8.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(15.5, 4);
        ctx.lineTo(15.5, 7);
        ctx.moveTo(14, 5.5);
        ctx.lineTo(17, 5.5);
        ctx.moveTo(19, 9);
        ctx.lineTo(19, 11.5);
        ctx.moveTo(17.7, 10.2);
        ctx.lineTo(20.3, 10.2);
        ctx.stroke();
        break;
      case "compass":
        ctx.beginPath();
        ctx.arc(12, 12, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(15.5, 8.5);
        ctx.lineTo(13.5, 13.5);
        ctx.lineTo(8.5, 15.5);
        ctx.lineTo(10.5, 10.5);
        ctx.closePath();
        ctx.fill();
        break;
      case "mapPin":
        ctx.beginPath();
        ctx.arc(12, 10, 6.5, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(18.5, 14, 12, 21);
        ctx.quadraticCurveTo(5.5, 14, 5.5, 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(12, 10, 2.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "briefcase":
        ctx.beginPath();
        ctx.roundRect(3.5, 7.5, 17, 12, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(8.5, 4.5, 7, 3, 1);
        ctx.stroke();
        break;
      case "sparkles":
        ctx.beginPath();
        ctx.moveTo(12, 3);
        ctx.lineTo(13.8, 9.2);
        ctx.lineTo(20, 11);
        ctx.lineTo(13.8, 12.8);
        ctx.lineTo(12, 19);
        ctx.lineTo(10.2, 12.8);
        ctx.lineTo(4, 11);
        ctx.lineTo(10.2, 9.2);
        ctx.closePath();
        ctx.fill();
        break;
      case "hammer":
        ctx.beginPath();
        ctx.moveTo(14.5, 5.5);
        ctx.lineTo(19, 10);
        ctx.lineTo(16.5, 12.5);
        ctx.lineTo(12, 8);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(14, 10);
        ctx.lineTo(5.5, 18.5);
        ctx.stroke();
        break;
      case "eye":
        ctx.beginPath();
        ctx.moveTo(3, 12);
        ctx.quadraticCurveTo(12, 5, 21, 12);
        ctx.quadraticCurveTo(12, 19, 3, 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(12, 12, 3, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "eyeOff":
        ctx.beginPath();
        ctx.moveTo(3, 12);
        ctx.quadraticCurveTo(12, 5, 21, 12);
        ctx.quadraticCurveTo(12, 19, 3, 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3, 21);
        ctx.lineTo(21, 3);
        ctx.stroke();
        break;
      case "heartPulse":
        ctx.beginPath();
        ctx.moveTo(12, 20);
        ctx.bezierCurveTo(4, 14.5, 3, 9, 6.2, 6.2);
        ctx.bezierCurveTo(8.5, 4.2, 11.2, 5.5, 12, 7.6);
        ctx.bezierCurveTo(12.8, 5.5, 15.5, 4.2, 17.8, 6.2);
        ctx.bezierCurveTo(21, 9, 20, 14.5, 12, 20);
        ctx.stroke();
        break;
      case "flask":
        ctx.beginPath();
        ctx.moveTo(9, 4);
        ctx.lineTo(15, 4);
        ctx.moveTo(10, 4);
        ctx.lineTo(10, 9.5);
        ctx.lineTo(5.5, 17.5);
        ctx.quadraticCurveTo(5, 19.5, 7, 19.5);
        ctx.lineTo(17, 19.5);
        ctx.quadraticCurveTo(19, 19.5, 18.5, 17.5);
        ctx.lineTo(14, 9.5);
        ctx.lineTo(14, 4);
        ctx.stroke();
        break;
      case "coins":
        ctx.beginPath();
        ctx.arc(9.5, 9.5, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(15, 15, 5, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "helpCircle":
        ctx.beginPath();
        ctx.arc(12, 12, 9.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(12, 9.2, 2.6, Math.PI, Math.PI * 2.35);
        ctx.lineTo(12, 14);
        ctx.moveTo(12, 17);
        ctx.lineTo(12, 17.2);
        ctx.stroke();
        break;
      case "arrowLeft":
        ctx.beginPath();
        ctx.moveTo(19, 12);
        ctx.lineTo(5, 12);
        ctx.moveTo(12, 19);
        ctx.lineTo(5, 12);
        ctx.lineTo(12, 5);
        ctx.stroke();
        break;
      default:
        break;
    }
    ctx.restore();
  }
  var NPC_PALETTE_MAP = {
    npc_scout: { top: "#a7f3d0", mid: "#4ade80", bot: "#15803d", cheek: "#fb7185", acc: "hood" },
    npc_forager: { top: "#ecfccb", mid: "#84cc16", bot: "#3f6212", cheek: "#f472b6", acc: "leaf" },
    npc_cook: { top: "#fed7aa", mid: "#fb923c", bot: "#c2410c", cheek: "#f43f5e", acc: "chef" },
    npc_tinker: { top: "#bae6fd", mid: "#38bdf8", bot: "#0369a1", cheek: "#fb7185", acc: "goggles" },
    npc_medic: { top: "#cffafe", mid: "#22d3ee", bot: "#0e7490", cheek: "#f472b6", acc: "cross" },
    npc_sentry: { top: "#bfdbfe", mid: "#3b82f6", bot: "#1e3a8a", cheek: "#fb7185", acc: "visor" },
    npc_diver: { top: "#a5f3fc", mid: "#06b6d4", bot: "#155e75", cheek: "#fb7185", acc: "snorkel" },
    npc_pearl: { top: "#f3e8ff", mid: "#c084fc", bot: "#7e22ce", cheek: "#f472b6", acc: "pearl" },
    npc_archaeologist: { top: "#fef08a", mid: "#f59e0b", bot: "#92400e", cheek: "#fb7185", acc: "turban" },
    npc_guardian: { top: "#f5d0fe", mid: "#d946ef", bot: "#86198f", cheek: "#fb7185", acc: "helmet" },
    npc_alchemist: { top: "#fef9c3", mid: "#eab308", bot: "#a16207", cheek: "#f472b6", acc: "witch" },
    npc_artisan: { top: "#ffedd5", mid: "#f97316", bot: "#9a3412", cheek: "#fb7185", acc: "anvil" },
    npc_oracle: { top: "#ffe4e6", mid: "#fb7185", bot: "#be123c", cheek: "#f43f5e", acc: "crown" },
    npc_pharaoh: { top: "#fef08a", mid: "#fbbf24", bot: "#b45309", cheek: "#fb7185", acc: "pharaoh" }
  };
  function drawNpcIconWith(ctx, npcId, cx, cy, size = 48, iconGetter = getNpcIcon) {
    const sprite = iconGetter(npcId);
    if (sprite) {
      ctx.drawImage(sprite, cx - size / 2, cy - size / 2, size, size);
      return;
    }
    const pal = NPC_PALETTE_MAP[npcId] || NPC_PALETTE_MAP.npc_scout;
    const s = size / 64;
    const stroke = "#3b1e0a";
    ctx.save();
    ctx.translate(cx - 32 * s, cy - 32 * s);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.fillStyle = pal.bot;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(23, 52, 4.5, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(41, 52, 4.5, 4.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.mid;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(13, 38, 4.8, 3.8, -0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(51, 38, 4.8, 3.8, 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const grad = ctx.createRadialGradient(25, 29, 3, 32, 36, 24);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(32, 36, 19.5, 17.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.58;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(22.5, 26, 5.2, 2.6, -0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(17.5, 30.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.ellipse(32, 41.5, 11.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = pal.cheek;
    ctx.beginPath();
    ctx.ellipse(19, 39.5, 3.2, 1.9, 0, 0, Math.PI * 2);
    ctx.ellipse(45, 39.5, 3.2, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    [24, 40].forEach((ex) => {
      ctx.fillStyle = "#2b1406";
      ctx.beginPath();
      ctx.arc(ex, 34.5, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex - 1.4, 33, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 1.2, 36, 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(28.5, 39.2);
    ctx.quadraticCurveTo(32, 42, 35.5, 39.2);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    switch (pal.acc) {
      case "hood":
        ctx.fillStyle = "#16a34a";
        ctx.beginPath();
        ctx.moveTo(17, 25);
        ctx.quadraticCurveTo(32, 8, 48, 25);
        ctx.quadraticCurveTo(32, 20, 17, 25);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(36, 13);
        ctx.lineTo(43, 8);
        ctx.lineTo(41, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case "leaf":
        ctx.beginPath();
        ctx.moveTo(32, 19);
        ctx.lineTo(32, 11);
        ctx.stroke();
        ctx.fillStyle = "#bef264";
        ctx.beginPath();
        ctx.ellipse(25, 13, 6, 3.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#86efac";
        ctx.beginPath();
        ctx.ellipse(39, 13, 6, 3.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(32, 8.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case "chef":
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(24, 15, 5.5, 0, Math.PI * 2);
        ctx.arc(32, 12.5, 6.5, 0, Math.PI * 2);
        ctx.arc(40, 15, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath();
        ctx.roundRect(22, 18.5, 20, 5, 2);
        ctx.fill();
        ctx.stroke();
        break;
      case "goggles":
        ctx.fillStyle = "#92400e";
        ctx.beginPath();
        ctx.roundRect(16, 19, 32, 5, 2.5);
        ctx.fill();
        ctx.stroke();
        [25, 39].forEach((gx) => {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(gx, 21.5, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        break;
      case "cross":
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(21, 11, 22, 10, 3);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(32, 13.5);
        ctx.lineTo(32, 18.8);
        ctx.moveTo(29.3, 16.1);
        ctx.lineTo(34.7, 16.1);
        ctx.stroke();
        break;
      case "visor":
        ctx.fillStyle = "#1e40af";
        ctx.beginPath();
        ctx.arc(32, 23, 16, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.roundRect(21, 21, 22, 4.5, 2.2);
        ctx.fill();
        ctx.stroke();
        break;
      case "snorkel":
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(47, 36);
        ctx.lineTo(47, 13);
        ctx.lineTo(52, 9);
        ctx.stroke();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.3;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.ellipse(32, 21, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case "pearl":
        ctx.fillStyle = "#f472b6";
        ctx.beginPath();
        ctx.moveTo(21, 21);
        ctx.lineTo(26, 11);
        ctx.lineTo(32, 16);
        ctx.lineTo(38, 11);
        ctx.lineTo(43, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fdf4ff";
        ctx.beginPath();
        ctx.arc(32, 12, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case "turban":
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath();
        ctx.ellipse(32, 18, 14, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.arc(32, 14, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case "helmet":
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(32, 24, 16.5, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(16, 14);
        ctx.lineTo(11, 8);
        ctx.moveTo(48, 14);
        ctx.lineTo(53, 8);
        ctx.stroke();
        break;
      case "witch":
        ctx.fillStyle = "#7e22ce";
        ctx.beginPath();
        ctx.ellipse(32, 21, 19, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#9333ea";
        ctx.beginPath();
        ctx.moveTo(22, 20);
        ctx.lineTo(32, 5);
        ctx.lineTo(42, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case "anvil":
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(32, 19, 13, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.roundRect(28, 8, 8, 7, 1.5);
        ctx.fill();
        ctx.stroke();
        break;
      case "crown":
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(32, 14, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(19, 19);
        ctx.lineTo(24, 9);
        ctx.lineTo(32, 14);
        ctx.lineTo(40, 9);
        ctx.lineTo(45, 19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case "pharaoh":
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(14, 28);
        ctx.lineTo(19, 12);
        ctx.lineTo(45, 12);
        ctx.lineTo(50, 28);
        ctx.lineTo(45, 31);
        ctx.lineTo(42, 21);
        ctx.lineTo(22, 21);
        ctx.lineTo(19, 31);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(32, 12, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      default:
        break;
    }
    ctx.restore();
  }
  function drawNpcIcon(ctx, npcId, cx, cy, size = 48) {
    return drawNpcIconWith(ctx, npcId, cx, cy, size, getNpcIcon);
  }
  function drawNpcHeadIcon(ctx, npcId, cx, cy, size = 48) {
    return drawNpcIconWith(ctx, npcId, cx, cy, size, getNpcHeadIcon);
  }
  function wrapLines(ctx, text, maxWidth) {
    const chars = String(text || "").split("");
    const lines = [];
    let line = "";
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = chars[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function getLobbyModalBounds(W, H, lobby) {
    const b = lobby && lobby._layoutBounds || null;
    const minTop = b ? b.modalMinTop : 74;
    const maxBot = b ? b.modalMaxBot : H - 78;
    const availH = Math.max(200, maxBot - minTop);
    return { minTop, maxBot, availH };
  }
  function computeModalBox(W, H, desiredW, desiredH, opts) {
    const o = opts || {};
    const minMarginX = typeof o.minMarginX === "number" ? o.minMarginX : 13;
    const minTop = typeof o.minTop === "number" ? o.minTop : 12;
    const maxBot = typeof o.maxBot === "number" ? o.maxBot : H - 12;
    const mw = Math.min(desiredW, Math.max(200, W - minMarginX * 2));
    const availH = Math.max(180, maxBot - minTop);
    const mh = Math.min(availH, desiredH);
    const mx = Math.round((W - mw) / 2);
    const my = Math.round(minTop + Math.max(0, (availH - mh) / 2));
    return { mx, my, mw, mh, minTop, maxBot, availH };
  }
  function drawTutorialGuideArrow(ctx, cx, tipY, label, animTime, opts = {}) {
    const maxW = opts.maxW || 420;
    const bounce = Math.sin((animTime || 0) * 6.5) * 4.5;
    const ay = tipY + bounce;
    const isUp = opts.direction === "up";
    ctx.save();
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#0b0d14";
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (isUp) {
      ctx.moveTo(cx, ay);
      ctx.lineTo(cx - 10, ay + 11);
      ctx.lineTo(cx - 4, ay + 11);
      ctx.lineTo(cx - 4, ay + 20);
      ctx.lineTo(cx + 4, ay + 20);
      ctx.lineTo(cx + 4, ay + 11);
      ctx.lineTo(cx + 10, ay + 11);
    } else {
      ctx.moveTo(cx, ay);
      ctx.lineTo(cx - 10, ay - 11);
      ctx.lineTo(cx - 4, ay - 11);
      ctx.lineTo(cx - 4, ay - 20);
      ctx.lineTo(cx + 4, ay - 20);
      ctx.lineTo(cx + 4, ay - 11);
      ctx.lineTo(cx + 10, ay - 11);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (label) {
      ctx.font = `900 11px ${FONT_STACK}`;
      const pillW = Math.min(maxW - 16, Math.max(76, ctx.measureText(label).width + 20));
      const pillH = 24;
      const pillX = Math.max(8, Math.min(maxW - pillW - 8, Math.round(cx - pillW / 2)));
      const pillY = isUp ? Math.max(4, ay + 24) : Math.max(4, ay - 20 - pillH - 4);
      ctx.fillStyle = opts.bgColor || "#fde047";
      ctx.strokeStyle = "#0b0d14";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = opts.textColor || "#0b0d14";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, pillX + pillW / 2, pillY + pillH / 2 + 0.5, pillW - 10);
    }
    ctx.restore();
  }
  function drawMaterialIcon(ctx, tier, cx, cy, size) {
    const tierToKey = { green: "mat_green", blue: "mat_blue", purple: "mat_purple", gold: "mat_gold" };
    const img = getUiIcon(tierToKey[tier] || "mat_green");
    if (img) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
      return;
    }
    const palettes = {
      green: { outer: "#16a34a", mid: "#4ade80", hi: "#bbf7d0", stroke: "#14532d", shape: "gear" },
      blue: { outer: "#0284c7", mid: "#38bdf8", hi: "#bae6fd", stroke: "#0c4a6e", shape: "core" },
      purple: { outer: "#9333ea", mid: "#c084fc", hi: "#f3e8ff", stroke: "#581c87", shape: "crystal" },
      gold: { outer: "#d97706", mid: "#facc15", hi: "#fef08a", stroke: "#78350f", shape: "crown" }
    };
    const p = palettes[tier] || palettes.green;
    const r = size / 2;
    ctx.save();
    ctx.fillStyle = p.outer;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = Math.max(1, size * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.mid;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(cx, cy);
    ctx.scale(size / 32, size / 32);
    ctx.fillStyle = p.hi;
    ctx.strokeStyle = p.stroke;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    if (p.shape === "gear") {
      ctx.beginPath();
      ctx.moveTo(16, 9);
      ctx.lineTo(18, 11.5);
      ctx.lineTo(21, 11);
      ctx.lineTo(20.5, 14);
      ctx.lineTo(23, 16);
      ctx.lineTo(20.5, 18);
      ctx.lineTo(21, 21);
      ctx.lineTo(18, 20.5);
      ctx.lineTo(16, 23);
      ctx.lineTo(14, 20.5);
      ctx.lineTo(11, 21);
      ctx.lineTo(11.5, 18);
      ctx.lineTo(9, 16);
      ctx.lineTo(11.5, 14);
      ctx.lineTo(11, 11);
      ctx.lineTo(14, 11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.shape === "core") {
      ctx.beginPath();
      ctx.moveTo(16, 7.5);
      ctx.lineTo(23.5, 16);
      ctx.lineTo(16, 24.5);
      ctx.lineTo(8.5, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.shape === "crystal") {
      ctx.beginPath();
      ctx.moveTo(16, 7);
      ctx.lineTo(22, 12.5);
      ctx.lineTo(19.5, 24);
      ctx.lineTo(12.5, 24);
      ctx.lineTo(10, 12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(9.5, 21);
      ctx.lineTo(8.5, 12);
      ctx.lineTo(13, 15.5);
      ctx.lineTo(16, 10);
      ctx.lineTo(19, 15.5);
      ctx.lineTo(23.5, 12);
      ctx.lineTo(22.5, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // src/utils/staminaSystem.ts
  function applyTimedStaminaRegen(save, nowMs = Date.now()) {
    const maxStamina = Math.max(1, save.maxStamina || 30);
    const currentStamina = Math.max(0, save.stamina || 0);
    if (currentStamina >= maxStamina) {
      if (save.staminaLastRegenAt === 0) {
        return save;
      }
      return {
        ...save,
        staminaLastRegenAt: 0
      };
    }
    if (typeof save.staminaLastRegenAt !== "number" || save.staminaLastRegenAt <= 0) {
      return {
        ...save,
        staminaLastRegenAt: nowMs
      };
    }
    const anchor = Math.min(nowMs, save.staminaLastRegenAt);
    const elapsedMs = Math.max(0, nowMs - anchor);
    const gained = Math.floor(elapsedMs / STAMINA_REGEN_MS);
    if (gained <= 0) {
      return save;
    }
    const nextStamina = Math.min(maxStamina, currentStamina + gained);
    const nextAnchor = nextStamina >= maxStamina ? 0 : anchor + gained * STAMINA_REGEN_MS;
    return {
      ...save,
      stamina: nextStamina,
      staminaLastRegenAt: nextAnchor
    };
  }
  function spendBattleStamina(save, cost, nowMs = Date.now()) {
    const refreshed = applyTimedStaminaRegen(save, nowMs);
    const nextStamina = Math.max(0, refreshed.stamina - Math.max(0, cost));
    const nextAnchor = nextStamina >= refreshed.maxStamina ? 0 : refreshed.staminaLastRegenAt > 0 ? refreshed.staminaLastRegenAt : nowMs;
    return {
      ...refreshed,
      stamina: nextStamina,
      staminaLastRegenAt: nextAnchor
    };
  }
  function getStaminaRegenStatus(save, nowMs = Date.now()) {
    const maxStamina = Math.max(1, save.maxStamina || 30);
    const currentStamina = Math.max(0, save.stamina || 0);
    if (currentStamina >= maxStamina) {
      return {
        isFullOrOver: true,
        remainingSecToNext: 0,
        totalRemainingSecToFull: 0,
        nextLabel: "\u5DF2\u6EE1"
      };
    }
    const anchor = typeof save.staminaLastRegenAt === "number" && save.staminaLastRegenAt > 0 ? Math.min(nowMs, save.staminaLastRegenAt) : nowMs;
    const elapsedInCycleMs = Math.max(0, nowMs - anchor) % STAMINA_REGEN_MS;
    const remainingMs = Math.max(1e3, STAMINA_REGEN_MS - elapsedInCycleMs);
    const remainingSecToNext = Math.ceil(remainingMs / 1e3);
    const missingAfterNext = Math.max(0, maxStamina - currentStamina - 1);
    const totalRemainingSecToFull = remainingSecToNext + missingAfterNext * Math.round(STAMINA_REGEN_MS / 1e3);
    const mm = String(Math.floor(remainingSecToNext / 60)).padStart(2, "0");
    const ss = String(remainingSecToNext % 60).padStart(2, "0");
    return {
      isFullOrOver: false,
      remainingSecToNext,
      totalRemainingSecToFull,
      nextLabel: `${mm}:${ss}`
    };
  }

  // src/unified/screens/splashScreen.js
  var ART_CHARS = [
    { char: "\u602A", dx: -124, dy: 4, rot: -0.085, size: 35 },
    { char: "\u7269", dx: -74, dy: 0, rot: -0.035, size: 37 },
    { char: "\u522B", dx: -24, dy: -3, rot: 0.03, size: 39 },
    { char: "\u60F3", dx: 26, dy: -3, rot: -0.03, size: 39 },
    { char: "\u9760", dx: 76, dy: 0, rot: 0.035, size: 37 },
    { char: "\u8FD1", dx: 126, dy: 4, rot: 0.085, size: 35 }
  ];
  var SplashScreen = class {
    constructor(onContinue, options = {}) {
      this.onContinue = onContinue;
      this.selectedStage = Number(options.selectedStage) || 1;
      this.elapsed = 0;
      this.done = false;
      this.dotTimer = 0;
      this.dotCount = 1;
      this.loadState = "CHECKING";
      this.completedCount = 0;
      this.totalCount = 0;
      this.failedPaths = [];
      this.errorTip = "";
      this.visualPct = 0.08;
      this.readyHoldTimer = 0;
      this.hasRemoteUpdate = false;
      this.updateVersion = "";
      this.updatedPaths = null;
      this._loadSessionId = 0;
      preloadAsset(GAME_IMAGES2.splashKeyArt);
      this._checkAndStartResourceLoad();
    }
    async _checkAndStartResourceLoad() {
      const sessionId = ++this._loadSessionId;
      this.loadState = "CHECKING";
      this.visualPct = 0.06;
      try {
        const updateRes = await checkForAssetUpdates();
        if (sessionId !== this._loadSessionId || this.done) return;
        if (updateRes && updateRes.hasUpdate) {
          this.hasRemoteUpdate = true;
          this.updateVersion = updateRes.remoteVersion || "";
          this.updatedPaths = updateRes.outdatedPaths;
          invalidateCachedAssets(updateRes.outdatedPaths);
          preloadAsset(GAME_IMAGES2.splashKeyArt);
        }
      } catch (e) {
      }
      if (sessionId !== this._loadSessionId || this.done) return;
      this._startResourceLoad(null, sessionId);
    }
    _startResourceLoad(onlyPaths = null, existingSessionId = null) {
      const sessionId = existingSessionId != null ? existingSessionId : ++this._loadSessionId;
      this.loadState = "LOADING";
      this.errorTip = "";
      this.failedPaths = [];
      this.completedCount = 0;
      this.totalCount = onlyPaths ? onlyPaths.length : 0;
      if (!onlyPaths) {
        this.visualPct = 0.1;
      }
      preloadGameResourcesWithProgress({
        selectedStage: this.selectedStage,
        audioPaths: soundFX.getAudioAssetPaths(),
        onlyPaths,
        onProgress: (info) => {
          if (sessionId !== this._loadSessionId || this.done) return;
          this.completedCount = info.completed;
          this.totalCount = info.total;
        }
      }).then((res) => {
        if (sessionId !== this._loadSessionId || this.done) return;
        this.completedCount = res.completed;
        this.totalCount = res.total;
        if (res.failed && res.failed.length > 0) {
          this.failedPaths = res.failed;
          this.loadState = "ERROR";
          this.errorTip = this.hasRemoteUpdate ? `\u65B0\u7248\u672C\u8D44\u6E90\u4E0B\u8F7D\u5931\u8D25 (${res.failed.length}/${res.total})\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216 CDN` : isCdnEnabled() ? `\u90E8\u5206\u8D44\u6E90\u8F7D\u5165\u5931\u8D25 (${res.failed.length}/${res.total})\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216 CDN` : "\u90E8\u5206\u8D44\u6E90\u8F7D\u5165\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u8D44\u6E90\u76EE\u5F55";
        } else {
          if (this.hasRemoteUpdate) {
            commitAssetUpdateState();
            soundFX.resetPoolsForPaths(this.updatedPaths);
          }
          this.loadState = "READY";
          this.readyHoldTimer = 0;
        }
      });
    }
    _triggerContinue() {
      if (this.done) return;
      if (this.loadState === "ERROR") {
        clearPendingUpdatesForFallback();
      }
      this.done = true;
      soundFX.playClick();
      this.onContinue();
    }
    update(dt) {
      if (this.done) return;
      this.elapsed += dt;
      this.dotTimer += dt;
      if (this.dotTimer >= 0.38) {
        this.dotTimer -= 0.38;
        this.dotCount = this.dotCount % 3 + 1;
      }
      let targetPct = 0.08;
      if (this.loadState === "CHECKING") {
        targetPct = 0.09;
      } else if (this.loadState === "READY") {
        targetPct = 1;
      } else if (this.totalCount > 0) {
        targetPct = Math.max(0.1, Math.min(0.96, 0.1 + this.completedCount / this.totalCount * 0.86));
      }
      const lerpSpeed = this.loadState === "READY" ? 6.5 : 4.5;
      this.visualPct += (targetPct - this.visualPct) * Math.min(1, dt * lerpSpeed);
      if (this.loadState === "READY") {
        if (this.visualPct >= 0.985) {
          this.visualPct = 1;
          this.readyHoldTimer += dt;
          if (this.elapsed >= 1.1 && this.readyHoldTimer >= 0.15) {
            this.done = true;
            this.onContinue();
          }
        }
      }
    }
    _drawSparkle(ctx, cx, cy, r, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.3, cy - r * 0.3);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx + r * 0.3, cy + r * 0.3);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.3, cy + r * 0.3);
      ctx.lineTo(cx - r, cy);
      ctx.lineTo(cx - r * 0.3, cy - r * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
      hits.clear();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);
      const keyArt = getImage(GAME_IMAGES2.splashKeyArt);
      if (keyArt) {
        drawCoverImage(ctx, keyArt, 0, 0, W, H, 1);
      } else {
        ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
          [0, "#075985"],
          [0.5, "#b45309"],
          [1, "#0f172a"]
        ]);
        ctx.fillRect(0, 0, W, H);
        drawOutlinedText(ctx, "\u602A\u7269\u522B\u60F3\u9760\u8FD1", W / 2, H / 2, {
          font: `900 28px ${FONT_STACK}`
        });
      }
      const topScrimH = 136 + safeTop;
      ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, topScrimH, [
        [0, "rgba(2, 6, 23, 0.60)"],
        [1, "rgba(2, 6, 23, 0)"]
      ]);
      ctx.fillRect(0, 0, W, topScrimH);
      const botScrimH = (this.loadState === "ERROR" ? 168 : 128) + safeBottom;
      ctx.fillStyle = makeLinearGradient(ctx, 0, H - botScrimH, 0, H, [
        [0, "rgba(2, 6, 23, 0)"],
        [0.45, "rgba(2, 6, 23, 0.55)"],
        [1, "rgba(2, 6, 23, 0.92)"]
      ]);
      ctx.fillRect(0, H - botScrimH, W, botScrimH);
      const cx = W / 2;
      const floatDy = Math.sin(this.elapsed * 2.4) * 3;
      const emblemScale = Math.min(1.02, (W - 28) / 348);
      const titleY = Math.max(58, safeTop + 50) + floatDy;
      ctx.save();
      ctx.translate(cx, titleY);
      ctx.scale(emblemScale, emblemScale);
      const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 168);
      glow.addColorStop(0, "rgba(253, 224, 71, 0.42)");
      glow.addColorStop(0.65, "rgba(249, 115, 22, 0.14)");
      glow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, 168, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      const drawRibbonPath = (dy) => {
        ctx.beginPath();
        ctx.moveTo(-152, -8 + dy);
        ctx.quadraticCurveTo(0, -34 + dy, 152, -8 + dy);
        ctx.lineTo(138, 22 + dy);
        ctx.quadraticCurveTo(0, 0 + dy, -138, 22 + dy);
        ctx.closePath();
      };
      drawRibbonPath(4);
      ctx.fillStyle = "#451a03";
      ctx.fill();
      drawRibbonPath(0);
      ctx.fillStyle = makeLinearGradient(ctx, 0, -24, 0, 22, [
        [0, "#fbbf24"],
        [0.55, "#f59e0b"],
        [1, "#c2410c"]
      ]);
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-138, -5);
      ctx.quadraticCurveTo(0, -28, 138, -5);
      ctx.strokeStyle = "rgba(254, 249, 195, 0.72)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.save();
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / 5;
        const rad = i % 2 === 0 ? 13 : 6;
        const px = Math.cos(ang) * rad;
        const py = -29 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ART_CHARS.forEach((item) => {
        ctx.save();
        ctx.translate(item.dx, item.dy);
        ctx.rotate(item.rot);
        ctx.font = `900 ${item.size}px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.miterLimit = 2;
        ctx.strokeStyle = "#3a0d02";
        ctx.fillStyle = "#3a0d02";
        ctx.lineWidth = 9;
        ctx.strokeText(item.char, 0, 4.5);
        ctx.fillText(item.char, 0, 4.5);
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 8;
        ctx.strokeText(item.char, 0, 0);
        ctx.fillStyle = makeLinearGradient(ctx, 0, -item.size * 0.45, 0, item.size * 0.45, [
          [0, "#ffffff"],
          [0.34, "#fef08a"],
          [0.72, "#fbbf24"],
          [1, "#f97316"]
        ]);
        ctx.fillText(item.char, 0, 0);
        ctx.restore();
      });
      this._drawSparkle(ctx, -158, -14, 9, "#fef08a");
      this._drawSparkle(ctx, 158, -15, 9, "#fef08a");
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-140, 26, 2.5, 0, Math.PI * 2);
      ctx.arc(140, 26, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const botOffset = Math.round(safeBottom * 0.65);
      if (this.loadState === "ERROR") {
        drawOutlinedText(ctx, this.errorTip || "\u90E8\u5206\u8D44\u6E90\u8F7D\u5165\u5931\u8D25", W / 2, H - 72 - botOffset, {
          font: `700 11px ${FONT_STACK}`,
          fill: "#fecaca",
          stroke: "rgba(2, 6, 23, 0.95)",
          lineWidth: 2.5
        });
        const btnW = 104;
        const btnH = 34;
        const gap = 14;
        const startX = (W - (btnW * 2 + gap)) / 2;
        const btnY = H - 52 - botOffset;
        const pyRetry = draw3DButton(ctx, startX, btnY, btnW, btnH, {
          radius: 10,
          topColor: "#fbbf24",
          midColor: null,
          bottomColor: "#d97706",
          borderColor: "#451a03",
          borderWidth: 2,
          lipColor: "#451a03",
          lipDepth: 2
        });
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = "#451a03";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u91CD\u8BD5\u52A0\u8F7D", startX + btnW / 2, pyRetry + btnH / 2 + 0.5);
        hits.add(startX, btnY, btnW, btnH, () => {
          soundFX.playClick();
          this._startResourceLoad(this.failedPaths);
        });
        const enterX = startX + btnW + gap;
        const pyEnter = draw3DButton(ctx, enterX, btnY, btnW, btnH, {
          radius: 10,
          topColor: "#475569",
          midColor: null,
          bottomColor: "#1e293b",
          borderColor: "#020617",
          borderWidth: 2,
          lipColor: "#020617",
          lipDepth: 2
        });
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = "#f8fafc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u76F4\u63A5\u8FDB\u5165", enterX + btnW / 2, pyEnter + btnH / 2 + 0.5);
        hits.add(enterX, btnY, btnW, btnH, () => this._triggerContinue());
        return;
      }
      const barW = 200;
      const barH = 7;
      const barX = (W - barW) / 2;
      const barY = H - 48 - botOffset;
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 3.5);
      ctx.fill();
      ctx.stroke();
      const pct = Math.min(1, Math.max(0.06, this.visualPct));
      const fillW = Math.max(4, Math.round((barW - 2) * pct));
      ctx.fillStyle = makeLinearGradient(ctx, barX, barY, barX + barW, barY, [
        [0, "#fcd34d"],
        [0.6, "#fde047"],
        [1, "#22d3ee"]
      ]);
      ctx.beginPath();
      ctx.roundRect(barX + 1, barY + 1, fillW, barH - 2, 2.5);
      ctx.fill();
      const pctNum = Math.min(100, Math.max(0, Math.round(pct * 100)));
      const dots = ".".repeat(this.dotCount);
      const statusText = this.loadState === "CHECKING" ? `\u6B63\u5728\u68C0\u67E5\u7248\u672C\u66F4\u65B0${dots}` : this.loadState === "READY" ? this.hasRemoteUpdate ? `\u8D44\u6E90\u5DF2\u66F4\u65B0\u81F3 v${this.updateVersion}` : "\u8D44\u6E90\u8F7D\u5165\u5B8C\u6210" : this.hasRemoteUpdate && this.updateVersion ? `\u53D1\u73B0\u65B0\u7248\u672C v${this.updateVersion}\uFF0C\u66F4\u65B0\u8D44\u6E90\u4E2D${dots} ${pctNum}%` : `\u6B63\u5728\u8F7D\u5165\u8D44\u6E90${dots} ${pctNum}%`;
      drawOutlinedText(ctx, statusText, W / 2, H - 25 - botOffset, {
        font: `700 12px ${FONT_NUM}`,
        fill: "rgba(241, 245, 249, 0.96)",
        stroke: "rgba(2, 6, 23, 0.9)",
        lineWidth: 2.5
      });
      if (this.loadState === "READY") {
        hits.add(0, 0, W, H, () => this._triggerContinue());
      }
    }
  };

  // src/unified/screens/loadingScreen.js
  var LoadingScreen = class {
    constructor({ label, durationMs, preloadUrls, biomeType, onComplete }) {
      this.label = label || "\u6B63\u5728\u51C6\u5907\u6218\u8F66\u4E0E\u82F1\u96C4\u9632\u7EBF";
      this.durationMs = durationMs || 1100;
      this.onComplete = onComplete;
      this.elapsed = 0;
      this.progress = 0;
      this.dotTimer = 0;
      this.dotCount = 1;
      this.assetsReady = false;
      this.completedTasks = 0;
      this.totalTasks = 0;
      this.done = false;
      this.finishPause = 0;
      const urls = Array.from(new Set([GAME_IMAGES2.loadingForestBee, ...preloadUrls || []].filter(Boolean)));
      this.totalTasks = urls.length + (biomeType ? 1 : 0);
      if (this.totalTasks === 0) {
        this.assetsReady = true;
      } else {
        const markDone = () => {
          this.completedTasks += 1;
          if (this.completedTasks >= this.totalTasks) {
            this.assetsReady = true;
          }
        };
        urls.forEach((u) => preloadAsset(u).then(markDone));
        if (biomeType) {
          preloadBiomeSprites(biomeType).then(markDone);
        }
      }
    }
    update(dt) {
      if (this.done) return;
      this.elapsed += dt * 1e3;
      this.dotTimer += dt;
      if (this.dotTimer >= 0.32) {
        this.dotTimer -= 0.32;
        this.dotCount = this.dotCount % 3 + 1;
      }
      const timeRatio = Math.min(1, this.elapsed / this.durationMs);
      const assetRatio = this.totalTasks > 0 ? this.completedTasks / this.totalTasks : 1;
      if (this.assetsReady && timeRatio >= 1) {
        this.progress = 100;
        this.finishPause += dt;
        if (this.finishPause >= 0.12) {
          this.done = true;
          this.onComplete();
        }
        return;
      }
      const blended = Math.min(timeRatio * 0.55 + assetRatio * 0.45, this.assetsReady ? 0.99 : 0.94);
      this.progress = Math.min(99, Math.round(blended * 100));
    }
    render(ctx, W, H, hits) {
      hits.clear();
      ctx.fillStyle = "#69DFE6";
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-18 * Math.PI / 180);
      ctx.fillStyle = "#ffffff";
      const step = 110;
      for (let py = -H; py <= H; py += step) {
        for (let px = -W; px <= W; px += step) {
          ctx.beginPath();
          ctx.roundRect(px + 30, py + 34, 44, 32, 9);
          ctx.roundRect(px + 46, py + 20, 12, 16, 4);
          ctx.roundRect(px + 23, py + 38, 9, 12, 3);
          ctx.roundRect(px + 72, py + 38, 9, 12, 3);
          ctx.roundRect(px + 23, py + 54, 9, 12, 3);
          ctx.roundRect(px + 72, py + 54, 9, 12, 3);
          ctx.fill();
        }
      }
      ctx.restore();
      const frameH = Math.round(W * 0.75);
      const frameY = Math.round((H - frameH - 135) / 2);
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.fillRect(0, frameY + 6, W, frameH);
      const loadingArt = getImage(GAME_IMAGES2.loadingForestBee);
      ctx.beginPath();
      ctx.rect(0, frameY, W, frameH);
      ctx.clip();
      if (loadingArt) {
        drawCoverImage(ctx, loadingArt, 0, frameY, W, frameH, 1);
      } else {
        ctx.fillStyle = "#10b981";
        ctx.fillRect(0, frameY, W, frameH);
        drawOutlinedText(ctx, "\u5947\u5E7B\u68EE\u6797\u6574\u5907\u4E2D", W / 2, frameY + frameH / 2, {
          font: `800 20px ${FONT_STACK}`
        });
      }
      ctx.restore();
      ctx.fillStyle = "#1f4d57";
      ctx.fillRect(0, frameY, W, 4);
      ctx.fillRect(0, frameY + frameH - 4, W, 4);
      const textY = frameY + frameH + 40;
      drawOutlinedText(ctx, `loading${".".repeat(this.dotCount)}`, W / 2, textY, {
        font: `800 30px ${FONT_STACK}`,
        fill: "#ffffff",
        stroke: "#0b0d14",
        lineWidth: 5
      });
      const barW = 256;
      const barH = 14;
      const barX = (W - barW) / 2;
      const barY = textY + 32;
      ctx.fillStyle = "rgba(26, 82, 94, 0.45)";
      ctx.strokeStyle = "#16424d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 7);
      ctx.fill();
      ctx.stroke();
      const fillW = Math.max(0, Math.round((barW - 4) * this.progress / 100));
      if (fillW > 0) {
        const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
        grad.addColorStop(0, "#fcd34d");
        grad.addColorStop(1, "#facc15");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(barX + 2, barY + 2, fillW, barH - 4, 5);
        ctx.fill();
      }
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#133b45";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(this.progress < 100 ? this.label : "\u8D44\u6E90\u52A0\u8F7D\u5B8C\u6210\uFF0C\u5373\u5C06\u8FDB\u5165...", barX, barY + 28);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.textAlign = "right";
      ctx.fillText(`${this.progress}%`, barX + barW, barY + 28);
    }
  };

  // src/unified/screens/comicScreen.js
  function parseClipPolygon(clipPath) {
    if (!clipPath || typeof clipPath !== "string") return null;
    const match = clipPath.match(/polygon\(([^)]+)\)/i);
    if (!match) return null;
    const pts = [];
    const parts = match[1].split(",");
    for (let i = 0; i < parts.length; i++) {
      const tokens = parts[i].trim().split(/\s+/);
      if (tokens.length >= 2) {
        const xPct = parseFloat(tokens[0]);
        const yPct = parseFloat(tokens[1]);
        if (!Number.isNaN(xPct) && !Number.isNaN(yPct)) {
          pts.push({ xPct, yPct });
        }
      }
    }
    return pts.length >= 3 ? pts : null;
  }
  var ComicScreen = class {
    constructor(storyId, onComplete, options = {}) {
      this.storyId = storyId || "intro";
      this.story = COMIC_STORIES2[this.storyId] || COMIC_STORIES2.intro;
      this.onComplete = onComplete;
      this.onPageChange = options && typeof options.onPageChange === "function" ? options.onPageChange : null;
      const maxIdx = Math.max(0, this.story.pages.length - 1);
      const rawPage = options && typeof options.initialPage === "number" ? Math.floor(options.initialPage) : 0;
      this.pageIdx = Math.max(0, Math.min(maxIdx, rawPage));
      this.revealedPanels = 1;
      this.revealedBubbles = 0;
      this.autoBubbleTimer = 0;
      this.panelPopTimer = 0;
      this.bubblePopTimer = 0;
      this.ctaPopTimer = 0;
      this.animTime = 0;
    }
    get currentPage() {
      return this.story.pages[this.pageIdx] || this.story.pages[0];
    }
    get isLastPage() {
      return this.pageIdx >= this.story.pages.length - 1;
    }
    get isPageComplete() {
      const total = this.currentPage.panels.length;
      return this.revealedPanels >= total && this.revealedBubbles >= total;
    }
    update(dt) {
      this.animTime += dt;
      this.panelPopTimer = Math.min(1, this.panelPopTimer + dt * 3.5);
      this.bubblePopTimer = Math.min(1, this.bubblePopTimer + dt * 4.5);
      if (this.isPageComplete) {
        this.ctaPopTimer = Math.min(1, this.ctaPopTimer + dt * 3.2);
      }
      if (this.revealedBubbles < this.revealedPanels) {
        this.autoBubbleTimer += dt;
        if (this.autoBubbleTimer >= 1.4) {
          this.autoBubbleTimer = 0;
          this.revealedBubbles = this.revealedPanels;
          this.bubblePopTimer = 0;
          soundFX.playPop();
        }
      } else {
        this.autoBubbleTimer = 0;
      }
    }
    handleStageTap() {
      const total = this.currentPage.panels.length;
      if (this.revealedBubbles < this.revealedPanels) {
        this.revealedBubbles = this.revealedPanels;
        this.autoBubbleTimer = 0;
        this.bubblePopTimer = 0;
        soundFX.playPop();
        return;
      }
      if (this.revealedPanels < total) {
        this.revealedPanels = Math.min(total, this.revealedPanels + 1);
        this.panelPopTimer = 0;
        this.autoBubbleTimer = 0;
        soundFX.playClick();
      }
    }
    handleActionButton() {
      if (!this.isPageComplete) {
        this.handleStageTap();
        return;
      }
      if (!this.isLastPage) {
        soundFX.playClick();
        this.pageIdx += 1;
        this.revealedPanels = 1;
        this.revealedBubbles = 0;
        this.autoBubbleTimer = 0;
        this.panelPopTimer = 0;
        this.bubblePopTimer = 0;
        this.ctaPopTimer = 0;
        if (this.onPageChange) this.onPageChange(this.pageIdx);
        return;
      }
      soundFX.playChestUnlock();
      if (this.onComplete) this.onComplete();
    }
    _drawBubble(ctx, W, H, bubble, isLatestBubble, safeTop = 0) {
      const maxBoxW = Math.max(110, Math.min(Math.round(W * (bubble.maxWidthPct || 48) / 100), W - 16));
      ctx.font = `800 11px ${FONT_STACK}`;
      const lines = wrapLines(ctx, bubble.text || "", maxBoxW - 20);
      let maxTextW = 0;
      for (let i = 0; i < lines.length; i++) {
        maxTextW = Math.max(maxTextW, ctx.measureText(lines[i]).width);
      }
      ctx.font = `800 9.5px ${FONT_STACK}`;
      const speakerW = Math.ceil(ctx.measureText(bubble.speaker || "").width) + 14;
      const boxW = Math.min(maxBoxW, Math.max(speakerW + 18, Math.ceil(maxTextW) + 22));
      const lineH = 15;
      const boxH = Math.max(38, lines.length * lineH + 18);
      let bx = 10;
      if (typeof bubble.leftPct === "number") {
        bx = Math.round(W * bubble.leftPct / 100);
      } else if (typeof bubble.rightPct === "number") {
        bx = Math.round(W - W * bubble.rightPct / 100 - boxW);
      }
      let by = 16;
      if (typeof bubble.topPct === "number") {
        by = Math.round(H * bubble.topPct / 100);
      } else if (typeof bubble.bottomPct === "number") {
        by = Math.round(H - H * bubble.bottomPct / 100 - boxH);
      }
      bx = Math.max(8, Math.min(W - boxW - 8, bx));
      const isTopBubble = typeof bubble.topPct === "number" && bubble.topPct <= 3;
      const topFloor = isTopBubble ? Math.max(14, safeTop + 18) : 14;
      by = Math.max(topFloor, Math.min(H - boxH - 18, by));
      const popScale = isLatestBubble ? Math.min(1.04, 0.78 + Math.min(1, this.bubblePopTimer) * 0.24) : 1;
      ctx.save();
      if (isLatestBubble && this.bubblePopTimer < 1) {
        ctx.globalAlpha = Math.min(1, this.bubblePopTimer * 1.4);
        ctx.translate(bx + boxW / 2, by + boxH / 2);
        ctx.scale(popScale, popScale);
        ctx.translate(-(bx + boxW / 2), -(by + boxH / 2));
      }
      ctx.fillStyle = "#241105";
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 3, boxW, boxH, 14);
      ctx.fill();
      ctx.fillStyle = "#fffdf2";
      ctx.strokeStyle = "#241105";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 14);
      ctx.fill();
      ctx.stroke();
      const tailDir = bubble.tailDir || "down";
      ctx.fillStyle = "#fffdf2";
      ctx.strokeStyle = "#241105";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      if (tailDir === "down") {
        const tx = Math.min(bx + boxW - 22, bx + 20);
        ctx.moveTo(tx, by + boxH - 1.5);
        ctx.lineTo(tx + 4, by + boxH + 10);
        ctx.lineTo(tx + 12, by + boxH - 1.5);
      } else if (tailDir === "up") {
        const tx = Math.max(bx + 18, bx + boxW - 34);
        ctx.moveTo(tx, by + 1.5);
        ctx.lineTo(tx + 6, by - 10);
        ctx.lineTo(tx + 12, by + 1.5);
      } else if (tailDir === "right") {
        const ty = by + boxH / 2;
        ctx.moveTo(bx + boxW - 1.5, ty - 6);
        ctx.lineTo(bx + boxW + 10, ty);
        ctx.lineTo(bx + boxW - 1.5, ty + 6);
      } else if (tailDir === "left") {
        const ty = by + boxH / 2;
        ctx.moveTo(bx + 1.5, ty - 6);
        ctx.lineTo(bx - 10, ty);
        ctx.lineTo(bx + 1.5, ty + 6);
      }
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fffdf2";
      if (tailDir === "down") {
        const tx = Math.min(bx + boxW - 22, bx + 20);
        ctx.fillRect(tx - 1, by + boxH - 4, 14, 4);
      } else if (tailDir === "up") {
        const tx = Math.max(bx + 18, bx + boxW - 34);
        ctx.fillRect(tx - 1, by, 14, 4);
      } else if (tailDir === "right") {
        const ty = by + boxH / 2;
        ctx.fillRect(bx + boxW - 4, ty - 7, 4, 14);
      } else if (tailDir === "left") {
        const ty = by + boxH / 2;
        ctx.fillRect(bx, ty - 7, 4, 14);
      }
      const tagX = bx + 10;
      const tagY = by - 11;
      const tagH = 18;
      const badgeTop = bubble.role === "hero" ? "#fde047" : bubble.role === "boss" ? "#fb7185" : "#86efac";
      const badgeBot = bubble.role === "hero" ? "#f59e0b" : bubble.role === "boss" ? "#e11d48" : "#22c55e";
      const badgeText = bubble.role === "hero" ? "#241105" : bubble.role === "boss" ? "#ffffff" : "#052e16";
      ctx.fillStyle = "#241105";
      ctx.beginPath();
      ctx.roundRect(tagX + 1.5, tagY + 1.5, speakerW, tagH, 6);
      ctx.fill();
      ctx.fillStyle = makeLinearGradient(ctx, tagX, tagY, tagX, tagY + tagH, [
        [0, badgeTop],
        [1, badgeBot]
      ]);
      ctx.strokeStyle = "#241105";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tagX, tagY, speakerW, tagH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = badgeText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bubble.speaker || "", tagX + speakerW / 2, tagY + tagH / 2 + 0.5);
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = "#241105";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], bx + 10, by + 11 + i * lineH);
      }
      ctx.restore();
    }
    render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
      hits.clear();
      ctx.fillStyle = "#160b04";
      ctx.fillRect(0, 0, W, H);
      const page = this.currentPage;
      const pageImg = getImage(page.pageImage);
      hits.add(0, 0, W, H, () => this.handleStageTap());
      if (!pageImg) {
        const cx = W / 2;
        const cy = H / 2;
        ctx.save();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.stroke();
        const a0 = this.animTime * 5.2;
        ctx.strokeStyle = "#fcd34d";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, 18, a0, a0 + Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
        return;
      }
      const panels = page.panels || [];
      for (let idx = 0; idx < panels.length; idx++) {
        if (idx >= this.revealedPanels) break;
        const panel = panels[idx];
        const poly = parseClipPolygon(panel.clipPath);
        const isCurrentPanel = idx === this.revealedPanels - 1;
        ctx.save();
        if (poly) {
          ctx.beginPath();
          for (let p = 0; p < poly.length; p++) {
            const px = poly[p].xPct / 100 * W;
            const py = poly[p].yPct / 100 * H;
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.clip();
        }
        if (isCurrentPanel && this.panelPopTimer < 1) {
          ctx.globalAlpha = Math.min(1, 0.35 + this.panelPopTimer * 0.65);
        }
        drawCoverImage(ctx, pageImg, 0, 0, W, H, 1);
        ctx.restore();
      }
      for (let idx = 0; idx < panels.length; idx++) {
        if (idx >= this.revealedPanels || idx >= this.revealedBubbles) break;
        const panel = panels[idx];
        if (panel.bubble) {
          this._drawBubble(
            ctx,
            W,
            H,
            panel.bubble,
            idx === this.revealedBubbles - 1,
            safeTop
          );
        }
      }
      if (this.isPageComplete) {
        const ctaImg = getComicCtaButton();
        const btnW = Math.min(278, Math.round(W * 0.84));
        const aspect = ctaImg && ctaImg.width && ctaImg.height ? ctaImg.height / ctaImg.width : 432 / 768;
        const btnH = Math.round(btnW * aspect);
        const bobY = Math.sin(this.animTime * 4) * 2.2;
        const appearScale = 0.86 + Math.min(1, this.ctaPopTimer) * 0.14;
        const btnX = Math.round((W - btnW) / 2);
        const btnY = Math.round(H - safeBottom - 20 - btnH + bobY);
        const cx = btnX + btnW / 2;
        const cy = btnY + btnH / 2;
        const label = this.isLastPage ? this.story.ctaLabel : page.nextLabel;
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.ctaPopTimer * 1.6);
        ctx.translate(cx, cy);
        ctx.scale(appearScale, appearScale);
        ctx.translate(-cx, -cy);
        if (ctaImg) {
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.62)";
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 8;
          ctx.drawImage(ctaImg, btnX, btnY, btnW, btnH);
          ctx.restore();
        } else {
          draw3DButton(ctx, btnX, btnY + 8, btnW, Math.max(54, btnH - 16), {
            radius: 16,
            topColor: "#fcd34d",
            bottomColor: "#f97316",
            borderColor: "#241105",
            borderWidth: 3,
            lipColor: "#241105",
            lipDepth: 6
          });
        }
        ctx.save();
        ctx.translate(cx, cy + 2);
        ctx.rotate(-3 * Math.PI / 180);
        drawOutlinedText(ctx, label, 0, 0, {
          font: `800 ${W <= 340 ? 15 : 17}px ${FONT_STACK}`,
          fill: "#fffef5",
          stroke: "#241105",
          lineWidth: 4.5,
          shadowColor: "#241105",
          shadowOffsetY: 2,
          maxWidth: btnW - 56
        });
        ctx.restore();
        ctx.restore();
        hits.add(btnX, btnY, btnW, btnH, () => this.handleActionButton());
      }
    }
  };

  // src/utils/cloudSave.ts
  function sanitizeHeroId(id) {
    return id in HEROES ? id : null;
  }
  function sanitizeNpcId(id) {
    return id in NPCS ? id : null;
  }
  function sanitizeFeatureId(id) {
    return id in FEATURE_UNLOCK_CONFIGS ? id : null;
  }
  var VALID_STAGE5_GUIDE_PHASES = [
    "NONE",
    "PRE_UPGRADE_DIALOGUE",
    "GUIDING_UPGRADES",
    "POST_UPGRADE_DIALOGUE",
    "READY_TO_CHALLENGE",
    "NO_UPGRADE_DIALOGUE",
    "COMPLETED"
  ];
  function sanitizeStage5FailGuidePhase(val) {
    return VALID_STAGE5_GUIDE_PHASES.includes(val) ? val : "NONE";
  }
  function normalizeCloudSaveData(parsed) {
    if (!parsed || typeof parsed !== "object") {
      return { ...DEFAULT_SAVE, idleLastClaimAt: Date.now() };
    }
    const rawLevels = parsed.heroLevels || {};
    const heroLevels = { ...DEFAULT_SAVE.heroLevels };
    Object.entries(rawLevels).forEach(([k, v]) => {
      const mapped = sanitizeHeroId(k);
      if (mapped && typeof v === "number" && v > 0) {
        heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
      }
    });
    const rawShards = parsed.weaponShards || {};
    const weaponShards = { ...DEFAULT_SAVE.weaponShards };
    Object.entries(rawShards).forEach(([k, v]) => {
      const mapped = sanitizeHeroId(k);
      if (mapped && typeof v === "number" && v >= 0) {
        weaponShards[mapped] = v;
      }
    });
    const unlockedList = Array.isArray(parsed.unlockedHeroes) ? parsed.unlockedHeroes.map((id) => sanitizeHeroId(String(id))).filter((id) => id !== null && !isDefaultHeroWeapon(id)) : DEFAULT_SAVE.unlockedHeroes;
    const clearedListPre = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
    const maxClearedPre = clearedListPre.length > 0 ? Math.max(...clearedListPre) : 0;
    const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses) ? parsed.unlockedHeroClasses.filter((id) => id in HERO_CLASSES) : [];
    const unlockedHeroClasses = Array.from(
      /* @__PURE__ */ new Set([
        "gun",
        ...rawUnlockedClasses,
        ...HERO_CLASS_ORDER.filter((cid) => {
          const req = HERO_CLASSES[cid].unlockStage;
          return req > 0 && (clearedListPre.includes(req) || maxClearedPre >= req);
        })
      ])
    );
    const activeHeroClass = parsed.activeHeroClass && parsed.activeHeroClass in HERO_CLASSES && unlockedHeroClasses.includes(parsed.activeHeroClass) ? parsed.activeHeroClass : "gun";
    const avatarHeroClass = parsed.avatarHeroClass && parsed.avatarHeroClass in HERO_CLASSES && unlockedHeroClasses.includes(parsed.avatarHeroClass) ? parsed.avatarHeroClass : void 0;
    const rawAvatarId = parsed.avatarId;
    const avatarId = rawAvatarId && (rawAvatarId in HERO_CLASSES && unlockedHeroClasses.includes(rawAvatarId) || rawAvatarId in NPCS && Array.isArray(parsed.unlockedNpcs) && parsed.unlockedNpcs.includes(rawAvatarId)) ? rawAvatarId : avatarHeroClass;
    const unlockedHeroes = Array.from(
      /* @__PURE__ */ new Set([
        ...DEFAULT_SAVE.unlockedHeroes,
        ...unlockedList
      ])
    );
    const heroCharacterLevels = {
      gun: 1
    };
    Object.entries(parsed.heroCharacterLevels || {}).forEach(([k, v]) => {
      if (k in HERO_CLASSES && typeof v === "number" && v >= 1) {
        heroCharacterLevels[k] = Math.min(25, Math.floor(v));
      }
    });
    unlockedHeroClasses.forEach((cid) => {
      heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
    });
    const heroCharacterBreakthroughs = {
      gun: 0
    };
    Object.entries(parsed.heroCharacterBreakthroughs || {}).forEach(
      ([k, v]) => {
        if (k in HERO_CLASSES && typeof v === "number" && v >= 0) {
          heroCharacterBreakthroughs[k] = Math.min(3, Math.floor(v));
        }
      }
    );
    unlockedHeroClasses.forEach((cid) => {
      var _a;
      heroCharacterBreakthroughs[cid] = (_a = heroCharacterBreakthroughs[cid]) != null ? _a : 0;
    });
    const weaponBreakthroughs = {};
    Object.entries(parsed.weaponBreakthroughs || {}).forEach(([k, v]) => {
      const mapped = sanitizeHeroId(k);
      if (mapped && typeof v === "number" && v >= 0) {
        weaponBreakthroughs[mapped] = Math.min(3, Math.floor(v));
      }
    });
    unlockedHeroClasses.forEach((cid) => {
      var _a;
      const defWep = getHeroDefaultWeapon(cid);
      heroLevels[defWep] = heroCharacterLevels[cid] || 1;
      weaponBreakthroughs[defWep] = (_a = heroCharacterBreakthroughs[cid]) != null ? _a : 0;
    });
    const materials = { ...DEFAULT_SAVE.materials };
    const rawMats = parsed.materials || {};
    MATERIAL_TIER_ORDER.forEach((tier) => {
      const val = rawMats[tier];
      if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
        materials[tier] = Math.floor(val);
      }
    });
    const rawEquipped = Array.isArray(parsed.equippedSlots) ? parsed.equippedSlots.map((id) => sanitizeHeroId(String(id))).filter(
      (id) => id !== null && !isDefaultHeroWeapon(id) && unlockedHeroes.includes(id)
    ) : [];
    const maxUnlockedStage = typeof parsed.maxUnlockedStage === "number" ? parsed.maxUnlockedStage : 1;
    const uniqueSlots = getHeroActiveLoadout({
      equippedSlots: rawEquipped,
      unlockedHeroes,
      clearedStages: clearedListPre,
      maxUnlockedStage,
      weaponBreakthroughs,
      heroCharacterBreakthroughs
    });
    const unlockedNpcs = Array.from(
      new Set(
        Array.isArray(parsed.unlockedNpcs) ? parsed.unlockedNpcs.map((id) => sanitizeNpcId(String(id))).filter((id) => id !== null) : []
      )
    );
    const npcLevels = {};
    Object.entries(parsed.npcLevels || {}).forEach(([k, v]) => {
      const mapped = sanitizeNpcId(k);
      if (mapped && typeof v === "number" && v >= 1) {
        npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
      }
    });
    unlockedNpcs.forEach((id) => {
      npcLevels[id] = npcLevels[id] || 1;
    });
    const npcShards = {};
    Object.entries(parsed.npcShards || {}).forEach(([k, v]) => {
      const mapped = sanitizeNpcId(k);
      if (mapped && typeof v === "number" && v >= 0) {
        npcShards[mapped] = Math.floor(v);
      }
    });
    const npcRescuedByHero = {};
    Object.entries(parsed.npcRescuedByHero || {}).forEach(
      ([k, v]) => {
        const mapped = sanitizeNpcId(k);
        if (mapped && typeof v === "string" && v in HERO_CLASSES) {
          npcRescuedByHero[mapped] = v;
        }
      }
    );
    const idleAssignedNpcs = [...unlockedNpcs];
    const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
    const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
    const unlockedFeatures = Array.isArray(parsed.unlockedFeatures) ? Array.from(
      new Set(
        parsed.unlockedFeatures.map((id) => sanitizeFeatureId(String(id))).filter((id) => id !== null)
      )
    ) : FEATURE_UNLOCK_ORDER.filter((fid) => {
      const cfg = FEATURE_UNLOCK_CONFIGS[fid];
      return clearedList.includes(cfg.unlockStage) || maxCleared >= cfg.unlockStage || unlockedNpcs.includes(cfg.npcId);
    });
    const pendingFeatureUnlocks = Array.isArray(
      parsed.pendingFeatureUnlocks
    ) ? Array.from(
      new Set(
        parsed.pendingFeatureUnlocks.map((id) => sanitizeFeatureId(String(id))).filter(
          (id) => id !== null && unlockedFeatures.includes(id)
        )
      )
    ) : [];
    const guidedFeature = parsed.guidedFeature && sanitizeFeatureId(String(parsed.guidedFeature)) ? sanitizeFeatureId(String(parsed.guidedFeature)) : null;
    const pendingNpcWelcomes = Array.isArray(parsed.pendingNpcWelcomes) ? Array.from(
      new Set(
        parsed.pendingNpcWelcomes.map((id) => sanitizeNpcId(String(id))).filter((id) => id !== null && unlockedNpcs.includes(id))
      )
    ) : [];
    return applyTimedStaminaRegen({
      ...DEFAULT_SAVE,
      ...parsed,
      tutorialStep: parsed.tutorialStep || DEFAULT_SAVE.tutorialStep,
      tutorialUpgradedInForce: Boolean(parsed.tutorialUpgradedInForce),
      tutorialSubStep: typeof parsed.tutorialSubStep === "number" ? Math.max(0, Math.min(3, Math.floor(parsed.tutorialSubStep))) : 0,
      tutorialComicPage: typeof parsed.tutorialComicPage === "number" ? Math.max(0, Math.floor(parsed.tutorialComicPage)) : 0,
      tutorialRewardClaimedSteps: Array.isArray(parsed.tutorialRewardClaimedSteps) ? Array.from(new Set(parsed.tutorialRewardClaimedSteps.map(String))) : [],
      heroLevels,
      weaponShards,
      unlockedHeroes,
      equippedSlots: uniqueSlots.slice(0, 4),
      activeHeroClass,
      unlockedHeroClasses,
      avatarHeroClass,
      avatarId,
      heroCharacterLevels,
      heroCharacterBreakthroughs,
      weaponBreakthroughs,
      materials,
      unlockedNpcs,
      npcLevels,
      npcShards,
      npcRescuedByHero,
      idleAssignedNpcs,
      unlockedFeatures,
      pendingFeatureUnlocks,
      guidedFeature,
      pendingNpcWelcomes,
      stage5LostPending: Boolean(parsed.stage5LostPending),
      stage5FailGuidePhase: sanitizeStage5FailGuidePhase(parsed.stage5FailGuidePhase),
      stage3VictoryGuidePending: Boolean(parsed.stage3VictoryGuidePending),
      staminaLastRegenAt: typeof parsed.staminaLastRegenAt === "number" && parsed.staminaLastRegenAt > 0 ? parsed.staminaLastRegenAt : 0,
      idleLastClaimAt: typeof parsed.idleLastClaimAt === "number" && parsed.idleLastClaimAt > 0 ? parsed.idleLastClaimAt : Date.now(),
      idleQuickUsedToday: typeof parsed.idleQuickUsedToday === "number" && parsed.idleQuickUsedToday >= 0 ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday)) : 0,
      soundVolume: typeof parsed.soundVolume === "number" ? Math.max(0, Math.min(1, parsed.soundVolume)) : DEFAULT_SAVE.soundVolume,
      musicVolume: typeof parsed.musicVolume === "number" ? Math.max(0, Math.min(1, parsed.musicVolume)) : DEFAULT_SAVE.musicVolume,
      claimedMapMilestones: {
        ...DEFAULT_SAVE.claimedMapMilestones,
        ...parsed.claimedMapMilestones || {}
      },
      dailyShopBought: parsed.dailyShopBought || {},
      firstRechargeClaimed: parsed.firstRechargeClaimed || {}
    });
  }
  function getEndpoint() {
    try {
      const env = define_import_meta_env_default;
      return ((env == null ? void 0 : env.VITE_CLOUD_SAVE_ENDPOINT) || "").trim();
    } catch (e) {
      return "";
    }
  }
  var DefaultCloudSaveProvider = class {
    constructor() {
      this.name = "default-http-interface";
    }
    isConfigured() {
      return getEndpoint().length > 0;
    }
    async getCloudMeta() {
      const endpoint = getEndpoint();
      if (!endpoint) {
        return {
          ok: false,
          notConfigured: true,
          message: "\u5DF2\u9884\u7559\u4E91\u5B58\u6863\u63A5\u53E3\uFF08wx-minigame \u76EE\u5F55\u5DF2\u5185\u7F6E\u5FAE\u4FE1\u4E91\u5F00\u53D1\u5B9E\u73B0\uFF09"
        };
      }
      try {
        const res = await fetch(`${endpoint}?action=meta`, { method: "GET" });
        if (!res.ok) {
          return { ok: false, message: `\u67E5\u8BE2\u4E91\u7AEF\u5B58\u6863\u5931\u8D25 (${res.status})` };
        }
        const json = await res.json();
        return { ok: true, message: "\u67E5\u8BE2\u6210\u529F", data: json, updatedAt: json.updatedAt };
      } catch (e) {
        return { ok: false, message: "\u7F51\u7EDC\u5F02\u5E38\uFF0C\u65E0\u6CD5\u8FDE\u63A5\u4E91\u5B58\u6863\u63A5\u53E3" };
      }
    }
    async uploadSave(save) {
      const endpoint = getEndpoint();
      if (!endpoint) {
        return {
          ok: false,
          notConfigured: true,
          message: "\u5F53\u524D\u4E3A\u63A5\u53E3\u9884\u7559\u6A21\u5F0F\uFF1A\u8BF7\u914D\u7F6E VITE_CLOUD_SAVE_ENDPOINT \u6216\u6CE8\u5165 CloudSaveProvider"
        };
      }
      try {
        const payload = {
          version: 2,
          updatedAt: Date.now(),
          saveData: save,
          stage: save.selectedStage,
          unlockedCount: save.unlockedHeroes.length
        };
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "upload", ...payload })
        });
        if (!res.ok) {
          return { ok: false, message: `\u4E0A\u4F20\u4E91\u5B58\u6863\u5931\u8D25 (${res.status})` };
        }
        return {
          ok: true,
          message: "\u5DF2\u540C\u6B65\u5B58\u6863\u5230\u4E91\u7AEF",
          data: payload,
          updatedAt: payload.updatedAt
        };
      } catch (e) {
        return { ok: false, message: "\u4E0A\u4F20\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5" };
      }
    }
    async downloadSave() {
      const endpoint = getEndpoint();
      if (!endpoint) {
        return {
          ok: false,
          notConfigured: true,
          message: "\u5F53\u524D\u4E3A\u63A5\u53E3\u9884\u7559\u6A21\u5F0F\uFF1A\u8BF7\u914D\u7F6E VITE_CLOUD_SAVE_ENDPOINT \u6216\u6CE8\u5165 CloudSaveProvider"
        };
      }
      try {
        const res = await fetch(`${endpoint}?action=download`, { method: "GET" });
        if (!res.ok) {
          return { ok: false, message: `\u62C9\u53D6\u4E91\u5B58\u6863\u5931\u8D25 (${res.status})` };
        }
        const json = await res.json();
        if (!json || !json.saveData) {
          return { ok: false, message: "\u4E91\u7AEF\u6682\u65E0\u53EF\u6062\u590D\u7684\u5B58\u6863\u6570\u636E" };
        }
        const normalized = normalizeCloudSaveData(json.saveData);
        const updatedAt = typeof json.updatedAt === "number" ? json.updatedAt : Date.now();
        return {
          ok: true,
          message: "\u5DF2\u4ECE\u4E91\u7AEF\u540C\u6B65\u5B58\u6863",
          updatedAt,
          data: {
            version: json.version || 2,
            updatedAt,
            saveData: normalized,
            stage: normalized.selectedStage,
            unlockedCount: normalized.unlockedHeroes.length
          }
        };
      } catch (e) {
        return { ok: false, message: "\u62C9\u53D6\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5" };
      }
    }
  };
  var activeProvider = new DefaultCloudSaveProvider();
  async function getCloudSaveMeta() {
    return activeProvider.getCloudMeta();
  }
  async function uploadSaveToCloud(save) {
    return activeProvider.uploadSave(save);
  }
  async function downloadSaveFromCloud() {
    return activeProvider.downloadSave();
  }
  function formatCloudSyncTime(ts) {
    if (!ts || !Number.isFinite(ts)) return "";
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${mm}-${dd} ${hh}:${mi}`;
  }

  // src/unified/utils/cloudSave.ts
  var CLOUD_ENV_ID = "";
  var CLOUD_COLLECTION = "player_saves";
  var cloudInitialized = false;
  function ensureMiniGameCloudInit() {
    const mg = getMiniGameApi();
    if (!mg || !mg.cloud || typeof mg.cloud.init !== "function" || typeof mg.cloud.database !== "function") {
      return false;
    }
    if (!cloudInitialized) {
      try {
        const initOpts = { traceUser: true };
        if (CLOUD_ENV_ID) {
          initOpts.env = CLOUD_ENV_ID;
        }
        mg.cloud.init(initOpts);
        cloudInitialized = true;
      } catch (e) {
        return false;
      }
    }
    return true;
  }
  function formatCloudError(err, fallbackMsg) {
    const msg = String(err && (err.errMsg || err.message) || "");
    if (msg.includes("COLLECTION_NOT_EXIST") || msg.includes("-502005") || msg.includes("collection not exists")) {
      return "\u8BF7\u5728\u4E91\u5F00\u53D1\u63A7\u5236\u53F0\u65B0\u5EFA player_saves \u6570\u636E\u5E93\u96C6\u5408";
    }
    if (msg.includes("-501001") || msg.includes("env") || msg.includes("cloud init")) {
      return "\u8BF7\u5148\u5728\u5F00\u53D1\u8005\u5DE5\u5177\u5F00\u901A\u4E91\u5F00\u53D1\u670D\u52A1";
    }
    if (msg.includes("permission") || msg.includes("auth")) {
      return "\u4E91\u6570\u636E\u5E93\u6743\u9650\u4E0D\u8DB3\uFF0C\u8BF7\u68C0\u67E5\u96C6\u5408\u8BFB\u5199\u6743\u9650";
    }
    return fallbackMsg;
  }
  function formatCloudTime(ts) {
    return formatCloudSyncTime(ts);
  }
  async function getCloudMeta() {
    const platform = getRuntimePlatform();
    if (platform === "wx" || platform === "tt") {
      if (!ensureMiniGameCloudInit()) {
        return {
          ok: false,
          notSupported: true,
          message: "\u5F53\u524D\u57FA\u7840\u5E93\u672A\u542F\u7528\u4E91\u5F00\u53D1\u80FD\u529B"
        };
      }
      const mg = getMiniGameApi();
      try {
        const db = mg.cloud.database();
        const res = await db.collection(CLOUD_COLLECTION).orderBy("updatedAt", "desc").limit(1).get();
        const doc = res && res.data && res.data[0];
        if (!doc) {
          return { ok: true, message: "\u4E91\u7AEF\u6682\u65E0\u5B58\u6863", data: { exists: false } };
        }
        return {
          ok: true,
          message: "\u67E5\u8BE2\u6210\u529F",
          data: {
            exists: true,
            updatedAt: doc.updatedAt || 0,
            stage: doc.stage || doc.saveData && doc.saveData.selectedStage || 1,
            unlockedCount: doc.unlockedCount || (doc.saveData && Array.isArray(doc.saveData.unlockedHeroes) ? doc.saveData.unlockedHeroes.length : 4)
          }
        };
      } catch (err) {
        return { ok: false, message: formatCloudError(err, "\u67E5\u8BE2\u4E91\u7AEF\u5B58\u6863\u5931\u8D25") };
      }
    }
    return getCloudSaveMeta();
  }
  async function uploadSave(save) {
    const platform = getRuntimePlatform();
    if (platform === "wx" || platform === "tt") {
      if (!ensureMiniGameCloudInit()) {
        return {
          ok: false,
          notSupported: true,
          message: "\u8BF7\u5728\u771F\u673A\u6216\u5DF2\u5F00\u901A\u4E91\u5F00\u53D1\u7684\u5F00\u53D1\u8005\u5DE5\u5177\u4E2D\u4F7F\u7528"
        };
      }
      const mg = getMiniGameApi();
      try {
        const db = mg.cloud.database();
        const now = Date.now();
        const payload = {
          version: 2,
          updatedAt: now,
          stage: save.selectedStage || 1,
          unlockedCount: Array.isArray(save.unlockedHeroes) ? save.unlockedHeroes.length : 4,
          saveData: JSON.parse(JSON.stringify(save))
        };
        const existing = await db.collection(CLOUD_COLLECTION).limit(1).get();
        const doc = existing && existing.data && existing.data[0];
        if (doc && doc._id) {
          await db.collection(CLOUD_COLLECTION).doc(doc._id).update({ data: payload });
        } else {
          await db.collection(CLOUD_COLLECTION).add({ data: payload });
        }
        return {
          ok: true,
          message: `\u4E91\u7AEF\u5B58\u6863\u5DF2\u4E0A\u4F20 (${formatCloudTime(now)})`,
          updatedAt: now,
          data: payload
        };
      } catch (err) {
        return { ok: false, message: formatCloudError(err, "\u4E0A\u4F20\u4E91\u7AEF\u5B58\u6863\u5931\u8D25") };
      }
    }
    return uploadSaveToCloud(save);
  }
  async function downloadSave() {
    const platform = getRuntimePlatform();
    if (platform === "wx" || platform === "tt") {
      if (!ensureMiniGameCloudInit()) {
        return {
          ok: false,
          notSupported: true,
          message: "\u8BF7\u5728\u771F\u673A\u6216\u5DF2\u5F00\u901A\u4E91\u5F00\u53D1\u7684\u5F00\u53D1\u8005\u5DE5\u5177\u4E2D\u4F7F\u7528"
        };
      }
      const mg = getMiniGameApi();
      try {
        const db = mg.cloud.database();
        const res = await db.collection(CLOUD_COLLECTION).orderBy("updatedAt", "desc").limit(1).get();
        const doc = res && res.data && res.data[0];
        if (!doc || !doc.saveData) {
          return { ok: false, message: "\u4E91\u7AEF\u5C1A\u65E0\u4F60\u7684\u5B58\u6863\uFF0C\u8BF7\u5148\u4E0A\u4F20\u672C\u5730\u8FDB\u5EA6" };
        }
        return {
          ok: true,
          message: `\u5DF2\u62C9\u53D6\u4E91\u7AEF\u5B58\u6863\uFF08${formatCloudTime(doc.updatedAt)}\uFF09`,
          updatedAt: doc.updatedAt || 0,
          data: {
            version: doc.version || 2,
            updatedAt: doc.updatedAt || 0,
            saveData: doc.saveData,
            stage: doc.stage,
            unlockedCount: doc.unlockedCount
          }
        };
      } catch (err) {
        return { ok: false, message: formatCloudError(err, "\u62C9\u53D6\u4E91\u7AEF\u5B58\u6863\u5931\u8D25") };
      }
    }
    return downloadSaveFromCloud();
  }

  // src/utils/idleSystem.ts
  function getDailyFreeBaseline(clearedCountInput) {
    const clearedCount = Math.max(0, Math.min(30, clearedCountInput));
    const refStage = Math.max(1, clearedCount);
    const mapId = Math.min(6, Math.floor((refStage - 1) / 5) + 1);
    const stageRewardCoins = Math.round(95 + refStage * 20);
    const stageRewardGems = 3 + Math.floor(mapId / 2);
    const coins = Math.round(10 * (stageRewardCoins + 35) + 2 * 1.6 * stageRewardCoins + 150);
    const gems = Math.round(10 * stageRewardGems + 2 * 1.4 * stageRewardGems + 10);
    const weaponShards = Math.round(6 * (3 + mapId) + 2 * (5 + mapId));
    return {
      coins,
      gems,
      weaponShards,
      stamina: 32,
      tickets: 2
    };
  }
  function computeCombatPowerRatio(bundle, clearedCountInput) {
    const baseline = getDailyFreeBaseline(clearedCountInput);
    const coinValue = 1;
    const shardValue = 65;
    const gemValue = 20;
    const basePower = baseline.coins * coinValue + baseline.weaponShards * shardValue + baseline.gems * gemValue;
    if (basePower <= 0) return 0;
    const runPowerPerStamina = basePower * 0.68 / Math.max(1, baseline.stamina);
    const powerPerTicket = basePower * 0.14 / Math.max(1, baseline.tickets);
    const bundlePower = bundle.coins * coinValue + bundle.weaponShards * shardValue + bundle.gems * gemValue + bundle.stamina * runPowerPerStamina + bundle.tickets * powerPerTicket;
    return bundlePower / basePower;
  }
  function getMaxDailyIdleOutput(clearedCountInput) {
    const clearedCount = Math.max(0, Math.min(30, clearedCountInput));
    const baseline = getDailyFreeBaseline(clearedCount);
    const chapter1Coeff = clearedCount >= 5 ? 1 : clearedCount === 0 ? 0.3 : 0.35 + clearedCount * 0.13;
    const hasDungeonUnlock = clearedCount >= 5;
    const rawTickets = hasDungeonUnlock ? clearedCount >= 20 ? 1 : 1 : 0;
    const rawStamina = Math.max(1, Math.round(3 * chapter1Coeff));
    const directShare = 0.28 * chapter1Coeff;
    const shardShare = 0.3 * chapter1Coeff;
    const candidate = {
      coins: Math.max(20, Math.round(baseline.coins * directShare)),
      gems: Math.max(1, Math.round(baseline.gems * directShare)),
      weaponShards: Math.max(1, Math.round(baseline.weaponShards * shardShare)),
      stamina: rawStamina,
      tickets: rawTickets
    };
    const ratio = computeCombatPowerRatio(candidate, clearedCount);
    const maxAllowed = MAX_IDLE_FREE_CAP_RATIO * chapter1Coeff;
    if (ratio > maxAllowed && ratio > 0) {
      const clampScale = maxAllowed * 0.985 / ratio;
      candidate.coins = Math.max(1, Math.floor(candidate.coins * clampScale));
      candidate.gems = Math.max(1, Math.floor(candidate.gems * clampScale));
      candidate.weaponShards = Math.max(1, Math.floor(candidate.weaponShards * clampScale));
      candidate.stamina = Math.floor(candidate.stamina * clampScale);
      if (computeCombatPowerRatio(candidate, clearedCount) > maxAllowed) {
        candidate.tickets = 0;
      }
    }
    return candidate;
  }
  function getMaxAttainableNpcRarity(maxUnlockedStage) {
    const stage = Math.max(1, maxUnlockedStage);
    let bestRarity = "common";
    let bestWeight = 0;
    for (const id of NPC_ORDER) {
      const cfg = NPCS[id];
      if (cfg.unlockStage <= stage) {
        const w = NPC_RARITY_WEIGHTS[cfg.rarity];
        if (w >= bestWeight) {
          bestWeight = w;
          bestRarity = cfg.rarity;
        }
      }
    }
    return bestRarity;
  }
  function calculateIdleTeamStats(save) {
    var _a;
    const clearedCount = Math.max(0, Math.min(30, (save.clearedStages || []).length));
    const chapter1Coeff = clearedCount >= 5 ? 1 : clearedCount === 0 ? 0.3 : 0.35 + clearedCount * 0.13;
    const maxUnlockedStage = Math.max(1, save.maxUnlockedStage || 1);
    const maxAttainableRarity = getMaxAttainableNpcRarity(maxUnlockedStage);
    const maxAttainableQualityWeight = NPC_RARITY_WEIGHTS[maxAttainableRarity];
    const activeNpcs = Array.from(new Set(save.unlockedNpcs || [])).filter((id) => id in NPCS);
    const attainableWeights = NPC_ORDER.filter((id) => NPCS[id].unlockStage <= maxUnlockedStage).map((id) => NPC_RARITY_WEIGHTS[NPCS[id].rarity]);
    const optimalQualitySum = Math.max(
      2,
      attainableWeights.reduce((acc, w) => acc + w, 0)
    );
    const maxLevelFactor = 0.72 + 0.028 * NPC_MAX_LEVEL;
    const slotScores = [];
    let sumWeightedScore = 0;
    for (const npcId of activeNpcs) {
      const cfg = NPCS[npcId];
      const lv = Math.max(1, Math.min(NPC_MAX_LEVEL, ((_a = save.npcLevels) == null ? void 0 : _a[npcId]) || 1));
      const qualityWeight = NPC_RARITY_WEIGHTS[cfg.rarity];
      const levelRatio = Math.min(1, (0.72 + 0.028 * lv) / maxLevelFactor);
      const slotVisualScore = Math.max(
        0,
        Math.min(1, qualityWeight / maxAttainableQualityWeight * levelRatio)
      );
      slotScores.push(slotVisualScore);
      sumWeightedScore += qualityWeight * levelRatio;
    }
    const efficiency = activeNpcs.length === 0 ? 0 : Math.max(0.18, Math.min(1, sumWeightedScore / optimalQualitySum));
    const dailyPowerSharePct = Number(
      (efficiency * chapter1Coeff * MAX_IDLE_FREE_CAP_RATIO * 100).toFixed(1)
    );
    return {
      assignedCount: activeNpcs.length,
      halfDutyCount: 0,
      maxSlots: NPC_ORDER.length,
      efficiency,
      maxAttainableRarity,
      maxAttainableQualityWeight,
      slotScores,
      clearedCount,
      chapter1Coeff,
      dailyPowerSharePct
    };
  }
  function calculateIdleRates(save) {
    const teamStats = calculateIdleTeamStats(save);
    const freeDailyBaseline = getDailyFreeBaseline(teamStats.clearedCount);
    const maxDailyBundle = getMaxDailyIdleOutput(teamStats.clearedCount);
    const eff = teamStats.efficiency;
    const currentDailyBundle = {
      coins: Math.round(maxDailyBundle.coins * eff),
      gems: Math.round(maxDailyBundle.gems * eff),
      weaponShards: Math.round(maxDailyBundle.weaponShards * eff),
      stamina: Math.round(maxDailyBundle.stamina * eff),
      tickets: Math.round(maxDailyBundle.tickets * eff)
    };
    return {
      coinsPerHour: Number((currentDailyBundle.coins / 24).toFixed(2)),
      gemsPerHour: Number((currentDailyBundle.gems / 24).toFixed(2)),
      shardsPerHour: Number((currentDailyBundle.weaponShards / 24).toFixed(2)),
      staminaPerHour: Number((currentDailyBundle.stamina / 24).toFixed(3)),
      ticketsPerHour: Number((currentDailyBundle.tickets / 24).toFixed(3)),
      currentDailyBundle,
      maxDailyBundle,
      freeDailyBaseline,
      teamStats
    };
  }
  function calculateAccumulatedIdleRewards(save, nowMs = Date.now()) {
    const rates = calculateIdleRates(save);
    const lastClaim = save.idleLastClaimAt > 0 ? save.idleLastClaimAt : nowMs;
    const elapsedSec = Math.max(0, Math.floor((nowMs - lastClaim) / 1e3));
    const maxSec = MAX_IDLE_HOURS * 3600;
    const cappedSec = Math.min(maxSec, elapsedSec);
    const isFull = elapsedSec >= maxSec;
    const hours = cappedSec / 3600;
    const rewards = {
      coins: Math.floor(rates.coinsPerHour * hours),
      gems: Math.floor(rates.gemsPerHour * hours),
      weaponShards: Math.floor(rates.shardsPerHour * hours),
      stamina: Math.floor(rates.staminaPerHour * hours),
      tickets: Math.floor(rates.ticketsPerHour * hours)
    };
    return {
      elapsedSec,
      cappedSec,
      isFull,
      rewards,
      rates
    };
  }
  function pickStageRescueNpc(globalStage, unlockedNpcs, excludeIds = []) {
    const unlockedSet = new Set(unlockedNpcs);
    const excludedSet = new Set(excludeIds);
    const eligible = NPC_ORDER.filter(
      (id) => NPCS[id].unlockStage <= globalStage && !excludedSet.has(id)
    );
    const pool = eligible.length > 0 ? eligible : NPC_ORDER.filter((id) => NPCS[id].unlockStage <= globalStage);
    const safePool = pool.length > 0 ? pool : ["npc_scout"];
    const unrescued = safePool.filter((id) => !unlockedSet.has(id));
    if (unrescued.length > 0) {
      unrescued.sort((a, b) => NPCS[b].unlockStage - NPCS[a].unlockStage);
      return unrescued[0];
    }
    const mapStartStage = Math.floor((Math.max(1, globalStage) - 1) / 5) * 5 + 1;
    const chapterPool = safePool.filter((id) => NPCS[id].unlockStage >= mapStartStage);
    const finalPool = chapterPool.length > 0 ? chapterPool : safePool;
    return finalPool[Math.floor(Math.random() * finalPool.length)];
  }
  function rollWeaponShardDistribution(totalShards, unlockedHeroes) {
    const out = {};
    if (totalShards <= 0) return out;
    const pool = unlockedHeroes && unlockedHeroes.length > 0 ? unlockedHeroes.filter((id) => id in HEROES && !isDefaultHeroWeapon(id)) : EQUIPPABLE_WEAPON_ORDER.slice(0, 4);
    const safePool = pool.length > 0 ? pool : ["flashlight", "sausage", "wukong", "pea"];
    for (let i = 0; i < totalShards; i++) {
      const pick = safePool[Math.floor(Math.random() * safePool.length)];
      out[pick] = (out[pick] || 0) + 1;
    }
    return out;
  }

  // src/unified/screens/idleModal.js
  var CAMP_ROAD_GRAPH = {
    lane_nw_mine: { x: 32, y: 24.5, neighbors: ["lane_nw_mid"] },
    lane_nw_mid: { x: 42, y: 29, neighbors: ["lane_nw_mine", "lane_n_gate"] },
    lane_n_gate: {
      x: 52.5,
      y: 31,
      neighbors: ["lane_nw_mid", "lane_ne_curve", "street_upper_mid"]
    },
    lane_ne_curve: {
      x: 64.5,
      y: 27.5,
      neighbors: ["lane_n_gate", "lane_ne_wood", "street_upper_e"]
    },
    lane_ne_wood: { x: 74.5, y: 22, neighbors: ["lane_ne_curve"] },
    street_forge_door: { x: 35.5, y: 40.5, neighbors: ["street_upper_w"] },
    street_upper_w: {
      x: 38,
      y: 42.5,
      neighbors: ["street_forge_door", "street_upper_mid", "street_west_bend"]
    },
    street_upper_mid: {
      x: 50,
      y: 38,
      neighbors: ["lane_n_gate", "street_upper_w", "street_upper_e"]
    },
    street_upper_e: {
      x: 62.5,
      y: 38.5,
      neighbors: ["lane_ne_curve", "street_upper_mid", "street_med_front"]
    },
    street_med_front: {
      x: 71.5,
      y: 41.5,
      neighbors: ["street_upper_e", "street_east_bend"]
    },
    street_west_bend: {
      x: 33,
      y: 45.5,
      neighbors: ["street_upper_w", "street_west_stone", "street_west_gap"]
    },
    street_west_stone: {
      x: 21,
      y: 48,
      neighbors: ["street_west_bend", "street_west_far"]
    },
    street_west_far: {
      x: 12,
      y: 49.5,
      neighbors: ["street_west_stone"]
    },
    street_west_gap: {
      x: 35.5,
      y: 51,
      neighbors: ["street_west_bend", "plaza_w", "street_west_eastlane"]
    },
    street_west_eastlane: {
      x: 38,
      y: 56.5,
      neighbors: ["street_west_gap", "plaza_sw", "street_sw_curve"]
    },
    street_sw_curve: {
      x: 37,
      y: 63,
      neighbors: ["street_west_eastlane", "street_sw_corner"]
    },
    street_sw_corner: {
      x: 33,
      y: 69,
      neighbors: ["street_sw_curve", "street_sw_fork"]
    },
    street_sw_fork: {
      x: 29,
      y: 73.5,
      neighbors: ["street_sw_corner", "street_sw_lane", "street_sw_south"]
    },
    street_sw_lane: {
      x: 21.5,
      y: 75.5,
      neighbors: ["street_sw_fork", "street_sw_tavern"]
    },
    street_sw_tavern: {
      x: 13.5,
      y: 74.5,
      neighbors: ["street_sw_lane"]
    },
    street_sw_south: {
      x: 33,
      y: 78.5,
      neighbors: ["street_sw_fork", "market_apron_w"]
    },
    street_east_bend: {
      x: 68.5,
      y: 46,
      neighbors: ["street_med_front", "street_east_lamp"]
    },
    street_east_lamp: {
      x: 65.5,
      y: 51,
      neighbors: ["street_east_bend", "plaza_e", "street_east_lane"]
    },
    street_east_lane: {
      x: 65.5,
      y: 57.5,
      neighbors: ["street_east_lamp", "plaza_se", "street_se_turn"]
    },
    street_se_turn: {
      x: 68,
      y: 64,
      neighbors: ["street_east_lane", "street_herb_door", "street_se_wagon"]
    },
    street_herb_door: {
      x: 73.5,
      y: 65.5,
      neighbors: ["street_se_turn"]
    },
    street_se_wagon: {
      x: 69,
      y: 71,
      neighbors: ["street_se_turn", "street_se_fork"]
    },
    street_se_fork: {
      x: 69.5,
      y: 77.5,
      neighbors: ["street_se_wagon", "market_apron_e", "pier_approach"]
    },
    plaza_w: {
      x: 42.5,
      y: 53.5,
      neighbors: ["street_west_gap", "plaza_sw"]
    },
    plaza_sw: {
      x: 44.5,
      y: 57.5,
      neighbors: ["plaza_w", "street_west_eastlane", "plaza_s"]
    },
    plaza_s: {
      x: 51.5,
      y: 59,
      neighbors: ["plaza_sw", "plaza_se"]
    },
    plaza_se: {
      x: 58.5,
      y: 57.5,
      neighbors: ["plaza_s", "plaza_e", "street_east_lane"]
    },
    plaza_e: {
      x: 60.5,
      y: 53,
      neighbors: ["plaza_se", "street_east_lamp"]
    },
    market_apron_w: {
      x: 40.5,
      y: 81.5,
      neighbors: ["street_sw_south", "market_apron_mid"]
    },
    market_apron_mid: {
      x: 51,
      y: 82,
      neighbors: ["market_apron_w", "market_apron_e"]
    },
    market_apron_e: {
      x: 62,
      y: 81,
      neighbors: ["market_apron_mid", "street_se_fork"]
    },
    pier_approach: {
      x: 75,
      y: 80.5,
      neighbors: ["street_se_fork"]
    }
  };
  var START_ROAD_NODES = [
    "plaza_s",
    "plaza_sw",
    "plaza_se",
    "street_west_eastlane",
    "street_east_lane",
    "street_upper_mid",
    "street_se_turn",
    "market_apron_mid",
    "market_apron_w",
    "street_sw_fork"
  ];
  var STATION_ANCHORS = {
    forge: { x: 31.5, y: 38.5, gateNode: "street_forge_door" },
    watchtower: { x: 56.5, y: 29.5, gateNode: "lane_n_gate" },
    medical: { x: 76, y: 39.5, gateNode: "street_med_front" },
    kitchen: { x: 25.5, y: 71.5, gateNode: "street_sw_fork" },
    alchemy: { x: 79, y: 63, gateNode: "street_herb_door" },
    market: { x: 49.5, y: 80, gateNode: "market_apron_mid" }
  };
  var STATION_MULTI_OFFSETS = [
    { dx: 0, dy: 0 },
    { dx: -2.2, dy: 0.6 },
    { dx: 2.2, dy: 0.6 },
    { dx: 0, dy: 1.4 }
  ];
  var REST_EMOJIS = ["\u2615", "\u{1F4A4}", "\u{1F33F}"];
  var REST_CHATTER_LINES = [
    "\u6B47\u4E00\u4F1A\u513F~",
    "\u5439\u5439\u5FAE\u98CE\u597D\u8212\u670D",
    "\u559D\u53E3\u70ED\u8336\u518D\u5E72\u6D3B",
    "\u5C0F\u9547\u8D8A\u6765\u8D8A\u70ED\u95F9\u5566",
    "\u6652\u6652\u592A\u9633\u771F\u60EC\u610F~"
  ];
  var NPC_POSE_ANIMS = {
    walk: {
      durationMs: 440,
      eased: false,
      frames: [
        { p: 0, tx: 0, ty: 0, rot: -3.5, sx: 1.01, sy: 0.97, opacity: 1 },
        { p: 0.25, tx: 0, ty: -2.5, rot: 0, sx: 0.98, sy: 1.03, opacity: 1 },
        { p: 0.5, tx: 0, ty: 0, rot: 3.5, sx: 1.01, sy: 0.97, opacity: 1 },
        { p: 0.75, tx: 0, ty: -2.5, rot: 0, sx: 0.98, sy: 1.03, opacity: 1 },
        { p: 1, tx: 0, ty: 0, rot: -3.5, sx: 1.01, sy: 0.97, opacity: 1 }
      ]
    },
    idle: {
      durationMs: 2600,
      eased: true,
      frames: [
        { p: 0, tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, opacity: 1 },
        { p: 0.5, tx: 0, ty: 0, rot: 0, sx: 1.025, sy: 0.975, opacity: 1 },
        { p: 1, tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, opacity: 1 }
      ]
    },
    work: {
      durationMs: 1150,
      eased: true,
      frames: [
        { p: 0, tx: 0, ty: 0, rot: -1.5, sx: 1, sy: 1, opacity: 1 },
        { p: 0.24, tx: 0, ty: 0, rot: 3.5, sx: 1.05, sy: 0.93, opacity: 1 },
        { p: 0.48, tx: 0, ty: 0, rot: -1.5, sx: 0.98, sy: 1.03, opacity: 1 },
        { p: 0.72, tx: 0, ty: 0, rot: 2.8, sx: 1.04, sy: 0.94, opacity: 1 },
        { p: 1, tx: 0, ty: 0, rot: -1.5, sx: 1, sy: 1, opacity: 1 }
      ]
    },
    rest: {
      durationMs: 3100,
      eased: true,
      frames: [
        { p: 0, tx: 0, ty: 1, rot: 0, sx: 1.03, sy: 0.96, opacity: 1 },
        { p: 0.5, tx: 0, ty: 2, rot: 0, sx: 1.05, sy: 0.93, opacity: 1 },
        { p: 1, tx: 0, ty: 1, rot: 0, sx: 1.03, sy: 0.96, opacity: 1 }
      ]
    }
  };
  var NPC_WALK_SHADOW_ANIM = {
    durationMs: 440,
    frames: [
      { p: 0, sx: 1, sy: 1, opacity: 0.42 },
      { p: 0.25, sx: 0.86, sy: 0.86, opacity: 0.28 },
      { p: 0.5, sx: 1, sy: 1, opacity: 0.42 },
      { p: 0.75, sx: 0.86, sy: 0.86, opacity: 0.28 },
      { p: 1, sx: 1, sy: 1, opacity: 0.42 }
    ]
  };
  var NPC_WORK_TOOL_ANIM = {
    durationMs: 1150,
    frames: [
      { p: 0, tx: 0, ty: 0, rot: -14, sx: 0.92, opacity: 0.8 },
      { p: 0.28, tx: 2, ty: 2, rot: 18, sx: 1.08, opacity: 1 },
      { p: 0.55, tx: 0, ty: -1, rot: -8, sx: 0.95, opacity: 0.85 },
      { p: 1, tx: 0, ty: 0, rot: -14, sx: 0.92, opacity: 0.8 }
    ]
  };
  function sampleNpcKeyframes(frames, phase, eased) {
    let i = 0;
    while (i < frames.length - 1 && phase > frames[i + 1].p) i++;
    const a = frames[i];
    const b = frames[Math.min(i + 1, frames.length - 1)];
    let t = b.p > a.p ? (phase - a.p) / (b.p - a.p) : 0;
    t = Math.max(0, Math.min(1, t));
    if (eased) t = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const lerp = (key, fallback) => {
      const av = typeof a[key] === "number" ? a[key] : fallback;
      const bv = typeof b[key] === "number" ? b[key] : fallback;
      return av + (bv - av) * t;
    };
    return {
      tx: lerp("tx", 0),
      ty: lerp("ty", 0),
      rot: lerp("rot", 0),
      sx: lerp("sx", 1),
      sy: lerp("sy", 1),
      opacity: lerp("opacity", 1)
    };
  }
  function getStationName(stationId) {
    const found = CAMP_STATIONS.find((s) => s.id === stationId);
    return found ? found.name : "\u4E2D\u592E\u5E7F\u573A";
  }
  function findRoadPath(start, goal) {
    if (start === goal) return [];
    const queue = [start];
    const visited = /* @__PURE__ */ new Set([start]);
    const parent = {};
    while (queue.length > 0) {
      const cur = queue.shift();
      const neighbors = CAMP_ROAD_GRAPH[cur] && CAMP_ROAD_GRAPH[cur].neighbors || [];
      for (let i = 0; i < neighbors.length; i++) {
        const next = neighbors[i];
        if (visited.has(next)) continue;
        visited.add(next);
        parent[next] = cur;
        if (next === goal) {
          const path = [];
          let trace = goal;
          while (trace && trace !== start) {
            path.unshift(trace);
            trace = parent[trace];
          }
          return path;
        }
        queue.push(next);
      }
    }
    return [];
  }
  function createSurpriseBonus(npcId, save) {
    const lv = save.npcLevels && save.npcLevels[npcId] || 1;
    const stageScale = Math.max(1, save.maxUnlockedStage || 1);
    const now = Date.now();
    const roll = Math.random();
    if (roll < 0.13) {
      const amt = lv >= 6 ? 2 : 1;
      return {
        type: "gems",
        amount: amt,
        label: `\u53D1\u73B0\u5B9D\u77F3 +${amt}`,
        createdAt: now
      };
    }
    if (roll < 0.28) {
      return {
        type: "stamina",
        amount: 1,
        label: "\u5907\u597D\u70E4\u8089 +1",
        createdAt: now
      };
    }
    if (roll < 0.36) {
      const equippablePool = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
      const pool = equippablePool.length > 0 ? equippablePool : ["flashlight", "sausage", "wukong"];
      const heroId = pool[Math.floor(Math.random() * pool.length)];
      const heroName = HEROES[heroId] && HEROES[heroId].name || "\u6B66\u5668";
      return {
        type: "weaponShard",
        amount: 1,
        heroId,
        label: `${heroName}\u788E\u7247 +1`,
        createdAt: now
      };
    }
    const coinAmt = 8 + lv * 2 + Math.floor(stageScale * 0.8);
    return {
      type: "coins",
      amount: coinAmt,
      label: `\u610F\u5916\u91D1\u5E01 +${coinAmt}`,
      createdAt: now
    };
  }
  function createInitialSimEntry(npcId, idx, stIdx, simClockMs) {
    const cfg = NPCS[npcId] || NPCS.npc_scout;
    const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
    const offset = STATION_MULTI_OFFSETS[stIdx % STATION_MULTI_OFFSETS.length];
    if (idx % 2 === 0) {
      const x = Math.max(10, Math.min(90, anchor.x + offset.dx));
      const y = Math.max(18, Math.min(90, anchor.y + offset.dy));
      return {
        mode: "WORKING",
        nodeId: anchor.gateNode,
        pathQueue: [],
        x,
        y,
        fromX: x,
        fromY: y,
        toX: x,
        toY: y,
        facingLeft: false,
        moving: false,
        moveElapsedMs: 0,
        moveDurationMs: 0,
        nextActionMs: simClockMs + 5200 + idx * 1400,
        chatter: null,
        restEmoji: null,
        surprise: null,
        slotIndexAtStation: stIdx
      };
    }
    const startId = START_ROAD_NODES[idx * 3 % START_ROAD_NODES.length];
    const node = CAMP_ROAD_GRAPH[startId] || CAMP_ROAD_GRAPH.plaza_s;
    return {
      mode: "STROLLING",
      nodeId: startId,
      pathQueue: [],
      x: node.x,
      y: node.y,
      fromX: node.x,
      fromY: node.y,
      toX: node.x,
      toY: node.y,
      facingLeft: idx % 2 === 1,
      moving: false,
      moveElapsedMs: 0,
      moveDurationMs: 0,
      nextActionMs: simClockMs + 1800 + idx * 700,
      chatter: null,
      restEmoji: null,
      surprise: null,
      slotIndexAtStation: stIdx
    };
  }
  function ensureSimPositions(hs, unlockedNpcs) {
    if (!hs.simPositions) hs.simPositions = {};
    const activeTownNpcs = (unlockedNpcs || []).filter((id) => id in NPCS);
    const stationCountMap = {};
    const activeSet = new Set(activeTownNpcs);
    Object.keys(hs.simPositions).forEach((id) => {
      if (!activeSet.has(id)) delete hs.simPositions[id];
    });
    activeTownNpcs.forEach((id, idx) => {
      const cfg = NPCS[id];
      const stIdx = stationCountMap[cfg.stationId] || 0;
      stationCountMap[cfg.stationId] = stIdx + 1;
      if (!hs.simPositions[id]) {
        hs.simPositions[id] = createInitialSimEntry(id, idx, stIdx, hs.simClockMs || 0);
      }
    });
    return activeTownNpcs;
  }
  function resolveTutorialBubbleStep(save) {
    const step = save.tutorialStep;
    const raw = typeof save.tutorialSubStep === "number" ? save.tutorialSubStep : 0;
    if ((step === "HOMELAND_1" || step === "HOMELAND_2" || step === "HOMELAND_3_ENCOURAGE") && Array.isArray(save.tutorialRewardClaimedSteps) && save.tutorialRewardClaimedSteps.includes(step)) {
      return 3;
    }
    return raw >= 0 && raw <= 3 ? raw : 0;
  }
  function updateHomelandState(lobby, dt) {
    const hs = lobby.homelandState;
    if (!hs) return;
    const save = lobby.save;
    const dtMs = dt * 1e3;
    hs.simClockMs = (hs.simClockMs || 0) + dtMs;
    if (hs.lastTutorialStep !== save.tutorialStep) {
      hs.lastTutorialStep = save.tutorialStep;
      hs.tutorialBubbleStep = resolveTutorialBubbleStep(save);
      hs.awaitingTutorialReward = false;
      hs.earlyEncourageBeat = 0;
      hs.earlyEncourageDismissed = false;
    } else if ((save.tutorialStep === "HOMELAND_1" || save.tutorialStep === "HOMELAND_2" || save.tutorialStep === "HOMELAND_3_ENCOURAGE") && Array.isArray(save.tutorialRewardClaimedSteps) && save.tutorialRewardClaimedSteps.includes(save.tutorialStep) && hs.tutorialBubbleStep < 3) {
      hs.tutorialBubbleStep = 3;
    }
    const stage5Phase = save.stage5FailGuidePhase || "NONE";
    if (hs.lastStage5Phase !== stage5Phase) {
      hs.lastStage5Phase = stage5Phase;
      hs.stage5DialogueBeat = 0;
    }
    const hasAnyUpgradeNow = hasStage5FailUpgradeAvailable(save);
    if (save.clearedStages && save.clearedStages.includes(5)) {
      if (stage5Phase !== "NONE" && stage5Phase !== "COMPLETED") {
        lobby.handleStage5GuideAction && lobby.handleStage5GuideAction("COMPLETED", { clearPending: true });
      }
    } else if (save.stage5LostPending) {
      if (stage5Phase === "GUIDING_UPGRADES" && !hasAnyUpgradeNow) {
        lobby.handleStage5GuideAction && lobby.handleStage5GuideAction("POST_UPGRADE_DIALOGUE");
      } else if (stage5Phase === "PRE_UPGRADE_DIALOGUE" && !hasAnyUpgradeNow) {
        lobby.handleStage5GuideAction && lobby.handleStage5GuideAction("NO_UPGRADE_DIALOGUE");
      } else if (stage5Phase === "NO_UPGRADE_DIALOGUE" && hasAnyUpgradeNow) {
        lobby.handleStage5GuideAction && lobby.handleStage5GuideAction("PRE_UPGRADE_DIALOGUE");
      }
    }
    if (hs.floatingPopups && hs.floatingPopups.length > 0) {
      for (let i = hs.floatingPopups.length - 1; i >= 0; i--) {
        const p = hs.floatingPopups[i];
        p.life -= dt;
        p.y -= dt * 6;
        if (p.life <= 0) hs.floatingPopups.splice(i, 1);
      }
    }
    const hasOtherOverlay = Boolean(
      lobby.selectedHeroInspect || lobby.modal && lobby.modal !== "NONE" || lobby.pendingDiamondPack || lobby.pendingAdAction || lobby.rewardShowcase || hs.showRosterModal || hs.inspectNpc || hs.inspectLandmark
    );
    const pendingHead = save.tutorialStep === "DONE" && !hasOtherOverlay && !hs.featureCutscene && !hs.unlockAnim && !hs.npcWelcomeCutscene && save.pendingFeatureUnlocks && save.pendingFeatureUnlocks[0];
    if (pendingHead && FEATURE_UNLOCK_CONFIGS[pendingHead]) {
      soundFX.playPop();
      hs.featureCutscene = {
        featureId: pendingHead,
        stage: "PRE_BUBBLE",
        bubbleIdx: 0
      };
    }
    const pendingWelcome = save.tutorialStep === "DONE" && !pendingHead && !hasOtherOverlay && !hs.featureCutscene && !hs.unlockAnim && !hs.npcWelcomeCutscene && save.pendingNpcWelcomes && save.pendingNpcWelcomes.find((id) => id in NPCS);
    if (pendingWelcome) {
      soundFX.playPop();
      hs.npcWelcomeCutscene = {
        npcId: pendingWelcome,
        bubbleIdx: 0
      };
    }
    if (hs.unlockAnim) {
      hs.unlockAnim.elapsed += dt;
      if (hs.unlockAnim.phase === "POPUP" && hs.unlockAnim.elapsed >= 1.05) {
        soundFX.playGateBuff();
        const fid = hs.unlockAnim.featureId;
        const anchor = hs.hudAnchors && hs.hudAnchors[fid] || null;
        hs.unlockAnim.phase = "FLYING";
        hs.unlockAnim.elapsed = 0;
        hs.unlockAnim.targetX = anchor ? anchor.x : null;
        hs.unlockAnim.targetY = anchor ? anchor.y : null;
      } else if (hs.unlockAnim.phase === "FLYING") {
        const anchor = hs.hudAnchors && hs.hudAnchors[hs.unlockAnim.featureId];
        if (anchor) {
          hs.unlockAnim.targetX = anchor.x;
          hs.unlockAnim.targetY = anchor.y;
        }
        if (hs.unlockAnim.elapsed >= 0.54) {
          soundFX.playPop();
          hs.unlockAnim.phase = "EMERGING";
          hs.unlockAnim.elapsed = 0;
        }
      } else if (hs.unlockAnim.phase === "EMERGING" && hs.unlockAnim.elapsed >= 0.82) {
        const fid = hs.unlockAnim.featureId;
        hs.unlockAnim = null;
        if (hs.featureCutscene && hs.featureCutscene.featureId === fid) {
          hs.featureCutscene = {
            featureId: fid,
            stage: "POST_BUBBLE",
            bubbleIdx: 0
          };
        } else if (fid !== "upgrade") {
          lobby.handleCompleteFeatureUnlock(fid);
        }
      }
    }
    const activeTownNpcs = ensureSimPositions(hs, save.unlockedNpcs);
    if (activeTownNpcs.length === 0) return;
    const inTutorialOverlay = save.tutorialStep === "HOMELAND_1" || save.tutorialStep === "HOMELAND_2" || save.tutorialStep === "HOMELAND_3_ENCOURAGE";
    if (!inTutorialOverlay && hs.simClockMs >= (hs.nextSurpriseRollMs || 0)) {
      const activeSurprises = activeTownNpcs.filter(
        (id) => hs.simPositions[id] && hs.simPositions[id].surprise
      ).length;
      if (lobby.canSpawnSurprise && activeSurprises === 0 && Math.random() < 0.2) {
        const candidates = activeTownNpcs.filter(
          (id) => hs.simPositions[id] && !hs.simPositions[id].surprise
        );
        if (candidates.length > 0) {
          const preferred = candidates.filter(
            (id) => hs.simPositions[id].mode === "WORKING" || hs.simPositions[id].mode === "RESTING"
          );
          const pool = preferred.length > 0 ? preferred : candidates;
          const pickedId = pool[Math.floor(Math.random() * pool.length)];
          hs.simPositions[pickedId].surprise = createSurpriseBonus(pickedId, save);
        }
      }
      hs.nextSurpriseRollMs = hs.simClockMs + 4e4 + Math.floor(Math.random() * 25e3);
    }
    activeTownNpcs.forEach((id, idx) => {
      const cur = hs.simPositions[id];
      if (!cur) return;
      if (cur.moving && cur.moveDurationMs > 0) {
        cur.moveElapsedMs = Math.min(cur.moveDurationMs, (cur.moveElapsedMs || 0) + dtMs);
        const t = Math.min(1, cur.moveElapsedMs / cur.moveDurationMs);
        cur.x = cur.fromX + (cur.toX - cur.fromX) * t;
        cur.y = cur.fromY + (cur.toY - cur.fromY) * t;
      }
      if (hs.simClockMs < cur.nextActionMs) return;
      if (cur.moving) {
        cur.x = cur.toX;
        cur.y = cur.toY;
        cur.fromX = cur.toX;
        cur.fromY = cur.toY;
      }
      const cfg = NPCS[id];
      const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
      const offset = STATION_MULTI_OFFSETS[cur.slotIndexAtStation % STATION_MULTI_OFFSETS.length];
      const padX = Math.max(10, Math.min(90, anchor.x + offset.dx));
      const padY = Math.max(18, Math.min(90, anchor.y + offset.dy));
      const beginMove = (tx2, ty2, dur2, nextMode, nextNodeId, queueOverride) => {
        cur.fromX = cur.x;
        cur.fromY = cur.y;
        cur.toX = tx2;
        cur.toY = ty2;
        cur.facingLeft = Math.abs(tx2 - cur.x) > 0.4 ? tx2 < cur.x : cur.facingLeft;
        cur.moving = true;
        cur.moveElapsedMs = 0;
        cur.moveDurationMs = dur2;
        cur.nextActionMs = hs.simClockMs + dur2;
        cur.mode = nextMode;
        if (nextNodeId) cur.nodeId = nextNodeId;
        if (queueOverride !== void 0) cur.pathQueue = queueOverride;
        cur.chatter = null;
        cur.restEmoji = null;
      };
      if (cur.mode === "WORKING") {
        const gate = CAMP_ROAD_GRAPH[anchor.gateNode];
        const dist2 = Math.hypot(gate.x - cur.x, (gate.y - cur.y) * 1.33);
        const dur2 = Math.max(650, Math.min(1800, Math.round(dist2 * 135)));
        beginMove(gate.x, gate.y, dur2, "TO_ROAD", anchor.gateNode, []);
        return;
      }
      if (cur.mode === "TO_ROAD") {
        cur.mode = "STROLLING";
        cur.moving = false;
        cur.nextActionMs = hs.simClockMs + 350;
        cur.chatter = null;
        cur.restEmoji = null;
        return;
      }
      if (cur.mode === "WALK_PAD") {
        const lines = cfg.idleChatter || ["\u5F00\u59CB\u5E72\u6D3B\u5566!"];
        cur.mode = "WORKING";
        cur.moving = false;
        cur.nextActionMs = hs.simClockMs + 6500 + Math.floor(Math.random() * 4e3);
        cur.chatter = Math.random() < 0.45 ? lines[Math.floor(Math.random() * lines.length)] : null;
        cur.restEmoji = null;
        return;
      }
      if (cur.mode === "TO_WORK") {
        if (cur.pathQueue && cur.pathQueue.length > 0) {
          const nextNodeId = cur.pathQueue[0];
          const restQueue = cur.pathQueue.slice(1);
          const targetNode2 = CAMP_ROAD_GRAPH[nextNodeId];
          const tx2 = targetNode2.x + (Math.random() - 0.5) * 0.8;
          const ty2 = targetNode2.y + (Math.random() - 0.5) * 0.7;
          const dist3 = Math.hypot(tx2 - cur.x, (ty2 - cur.y) * 1.33);
          const dur3 = Math.max(850, Math.min(2400, Math.round(dist3 * 130)));
          beginMove(tx2, ty2, dur3, "TO_WORK", nextNodeId, restQueue);
          return;
        }
        const dist2 = Math.hypot(padX - cur.x, (padY - cur.y) * 1.33);
        const dur2 = Math.max(650, Math.min(1800, Math.round(dist2 * 135)));
        beginMove(padX, padY, dur2, "WALK_PAD", cur.nodeId, []);
        return;
      }
      if (cur.mode === "RESTING") {
        if (Math.random() < 0.65) {
          cur.mode = "TO_WORK";
          cur.pathQueue = findRoadPath(cur.nodeId, anchor.gateNode);
          cur.moving = false;
          cur.nextActionMs = hs.simClockMs + 200;
          cur.chatter = null;
          cur.restEmoji = null;
        } else {
          cur.mode = "STROLLING";
          cur.moving = false;
          cur.nextActionMs = hs.simClockMs + 200;
          cur.chatter = null;
          cur.restEmoji = null;
        }
        return;
      }
      if (cur.moving) {
        cur.moving = false;
        const roll = Math.random();
        if (roll < 0.42) {
          cur.mode = "RESTING";
          cur.nextActionMs = hs.simClockMs + 3800 + Math.floor(Math.random() * 2600);
          cur.restEmoji = REST_EMOJIS[Math.floor(Math.random() * REST_EMOJIS.length)];
          cur.chatter = Math.random() < 0.55 ? REST_CHATTER_LINES[Math.floor(Math.random() * REST_CHATTER_LINES.length)] : null;
          return;
        }
        if (roll < 0.7) {
          cur.mode = "TO_WORK";
          cur.pathQueue = findRoadPath(cur.nodeId, anchor.gateNode);
          cur.nextActionMs = hs.simClockMs + 300;
          cur.chatter = null;
          cur.restEmoji = null;
          return;
        }
        const lines = cfg.idleChatter || ["\u5BB6\u56ED\u771F\u70ED\u95F9~"];
        cur.nextActionMs = hs.simClockMs + 900 + Math.floor(Math.random() * 1100);
        cur.chatter = Math.random() < 0.35 ? lines[Math.floor(Math.random() * lines.length)] : null;
        cur.restEmoji = null;
        return;
      }
      const fallbackId = START_ROAD_NODES[idx * 3 % START_ROAD_NODES.length];
      const curNode = CAMP_ROAD_GRAPH[cur.nodeId] || CAMP_ROAD_GRAPH[fallbackId];
      const neighbors = curNode.neighbors;
      const targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
      const targetNode = CAMP_ROAD_GRAPH[targetId];
      const tx = targetNode.x + (Math.random() - 0.5) * 0.9;
      const ty = targetNode.y + (Math.random() - 0.5) * 0.8;
      const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
      const dur = Math.max(950, Math.min(2600, Math.round(dist * 135)));
      beginMove(tx, ty, dur, "STROLLING", targetId, []);
    });
  }
  function drawFeatureHudIcon(ctx, fid, cx, cy, size, color) {
    if (fid === "upgrade") {
      drawVectorIcon(ctx, "shield", cx, cy, size, color, 2.1);
    } else if (fid === "shop") {
      drawVectorIcon(ctx, "shop", cx, cy, size, color, 2.1);
    } else {
      drawVectorIcon(ctx, "calendar", cx, cy, size, color, 2.1);
    }
  }
  function drawEmergingSparks(ctx, cx, cy, elapsed, color) {
    const progress = Math.min(1, elapsed / 0.82);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = Math.max(0, 1 - progress);
    ctx.lineWidth = 2.5 * (1 - progress * 0.5);
    ctx.beginPath();
    ctx.arc(cx, cy, 18 + progress * 24, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4;
      const dist = 12 + progress * 26;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.2, 3.6 * (1 - progress)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawStationWorkTool(ctx, stationId, cx, cy, animTime) {
    const wiggle = Math.sin(animTime * 7) * 0.25;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wiggle);
    ctx.fillStyle = "rgba(36, 20, 10, 0.92)";
    ctx.strokeStyle = "rgba(253, 224, 71, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (stationId === "forge") drawVectorIcon(ctx, "hammer", 0, 0, 12, "#fdba74", 2);
    else if (stationId === "watchtower") drawVectorIcon(ctx, "eye", 0, 0, 12, "#7dd3fc", 2);
    else if (stationId === "medical") drawVectorIcon(ctx, "heartPulse", 0, 0, 12, "#a5f3fc", 2);
    else if (stationId === "kitchen") drawVectorIcon(ctx, "flame", 0, 0, 12, "#fcd34d", 2);
    else if (stationId === "alchemy") drawVectorIcon(ctx, "flask", 0, 0, 12, "#d8b4fe", 2);
    else drawVectorIcon(ctx, "coins", 0, 0, 12, "#fde047", 2);
    ctx.restore();
  }
  function renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, lobby) {
    const { save, currentStage } = lobby;
    const hs = lobby.homelandState;
    const nowMs = Date.now();
    const isBlocking = lobby.hasBlockingModal();
    const summary = calculateAccumulatedIdleRewards(save, nowMs);
    const { rewards } = summary;
    const hasClaimable = rewards.coins > 0 || rewards.gems > 0 || rewards.weaponShards > 0 || rewards.stamina > 0 || rewards.tickets > 0;
    const activeTownNpcs = ensureSimPositions(hs, save.unlockedNpcs);
    const baseMapW = Math.max(Math.round(W * 1.85), Math.round(H * 1.55 * 0.75));
    const baseMapH = Math.round(baseMapW * 4 / 3);
    const zoomFloor = Math.min(1, Math.max(W / baseMapW, H / baseMapH));
    const defaultZoom = (zoomFloor + 1) / 2;
    if (!hs.pan.zoomDefaulted) {
      hs.pan.zoom = defaultZoom;
      hs.pan.zoomDefaulted = true;
    }
    if (typeof hs.pan.zoom !== "number" || !isFinite(hs.pan.zoom)) hs.pan.zoom = defaultZoom;
    hs.pan.zoom = Math.max(zoomFloor, Math.min(1, hs.pan.zoom));
    hs.pan.zoomFloor = zoomFloor;
    hs.pan.baseMapW = baseMapW;
    hs.pan.baseMapH = baseMapH;
    const zoom = hs.pan.zoom;
    const mapW = Math.round(baseMapW * zoom);
    const mapH = Math.round(baseMapH * zoom);
    const minX = W - mapW;
    const maxX = 0;
    const minY = H - mapH;
    const maxY = 0;
    if (!hs.pan.initialized) {
      hs.pan.x = Math.round((W - mapW) / 2);
      hs.pan.y = Math.round((H - mapH) / 2);
      hs.pan.initialized = true;
    }
    hs.pan.x = Math.max(minX, Math.min(maxX, hs.pan.x));
    hs.pan.y = Math.max(minY, Math.min(maxY, hs.pan.y));
    const ox = hs.pan.x;
    const oy = hs.pan.y;
    const mapImg = getImage(GAME_IMAGES2.campWorldMap);
    if (mapImg) {
      ctx.drawImage(mapImg, ox, oy, mapW, mapH);
    } else {
      ctx.fillStyle = "#2c4a26";
      ctx.fillRect(0, 0, W, H);
      drawOutlinedText(ctx, "\u5BB6\u56ED\u5730\u56FE\u52A0\u8F7D\u4E2D...", W / 2, H / 2, {
        font: `800 14px ${FONT_STACK}`
      });
    }
    const inTutorialOverlay = save.tutorialStep === "HOMELAND_1" || save.tutorialStep === "HOMELAND_2" || save.tutorialStep === "HOMELAND_3_ENCOURAGE";
    const isEarlyStageHeroEncourage = (save.tutorialStep === "STAGE_1" || save.tutorialStep === "STAGE_2") && !hs.earlyEncourageDismissed;
    const isHomelandUpgradeUnlocking = save.tutorialStep === "HOMELAND_3_ENCOURAGE" && Boolean(
      hs.featureCutscene && hs.featureCutscene.featureId === "upgrade" || hs.unlockAnim && hs.unlockAnim.featureId === "upgrade"
    );
    const hasOtherOverlay = Boolean(
      lobby.selectedHeroInspect || lobby.modal && lobby.modal !== "NONE" || lobby.pendingDiamondPack || lobby.pendingAdAction || lobby.rewardShowcase || hs.showRosterModal || hs.inspectNpc || hs.inspectLandmark
    );
    const stage5Phase = save.stage5FailGuidePhase || "NONE";
    const hasAnyUpgradeNow = hasStage5FailUpgradeAvailable(save);
    const hasPendingFeature = save.tutorialStep === "DONE" && !hasOtherOverlay && !hs.npcWelcomeCutscene && Boolean(save.pendingFeatureUnlocks && save.pendingFeatureUnlocks[0]);
    const hasPendingWelcome = save.tutorialStep === "DONE" && !hasOtherOverlay && !hasPendingFeature && !hs.featureCutscene && !hs.unlockAnim && Boolean(save.pendingNpcWelcomes && save.pendingNpcWelcomes.find((id) => id in NPCS));
    const isStage5DialogueActive = !inTutorialOverlay && !isEarlyStageHeroEncourage && !hasPendingFeature && !hasPendingWelcome && !hs.featureCutscene && !hs.npcWelcomeCutscene && !hs.unlockAnim && !hasOtherOverlay && (stage5Phase === "PRE_UPGRADE_DIALOGUE" || stage5Phase === "POST_UPGRADE_DIALOGUE" || stage5Phase === "NO_UPGRADE_DIALOGUE");
    const isAnyCutsceneActive = inTutorialOverlay || isEarlyStageHeroEncourage || isStage5DialogueActive || Boolean(hs.featureCutscene) || Boolean(hs.npcWelcomeCutscene);
    const showTopHudBar = (!inTutorialOverlay || isHomelandUpgradeUnlocking) && (!hs.featureCutscene || hs.featureCutscene.stage === "POST_BUBBLE" || hs.featureCutscene.stage === "UNLOCK_ANIM" && Boolean(hs.unlockAnim && hs.unlockAnim.phase !== "POPUP"));
    const showBottomActionAndYield = !isAnyCutsceneActive;
    const showMapLabelsAndWell = !isAnyCutsceneActive;
    const activeSpotlightTarget = !hasOtherOverlay && !isAnyCutsceneActive && !hs.unlockAnim && !hs.npcWelcomeCutscene ? save.guidedFeature ? save.guidedFeature : save.tutorialStep === "FORCE_UPGRADE" ? save.tutorialUpgradedInForce ? "battle" : "upgrade" : stage5Phase === "GUIDING_UPGRADES" && hasAnyUpgradeNow ? "upgrade" : null : null;
    const addMapHit = (hx, hy, hw, hh, fn) => {
      if (isBlocking || activeSpotlightTarget) return;
      const cy = hy + hh / 2;
      if (cy < 10 + safeTop + 52) return;
      hits.add(hx, hy, hw, hh, fn);
    };
    if (showMapLabelsAndWell) {
      EXPLORATION_LANDMARKS.forEach((lm) => {
        const lx = ox + lm.xPct / 100 * mapW;
        const ly = oy + lm.yPct / 100 * mapH;
        if (lx < -90 || lx > W + 90 || ly < -60 || ly > H + 60) return;
        ctx.font = `800 11px ${FONT_STACK}`;
        const pillW = Math.max(76, Math.round(ctx.measureText(lm.name).width + 32));
        const pillH = 22;
        const px = lx - pillW / 2;
        const py = ly - 17;
        ctx.save();
        ctx.fillStyle = "rgba(42, 23, 11, 0.92)";
        ctx.strokeStyle = "rgba(252, 211, 77, 0.8)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(px, py, pillW, pillH, 10);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, "compass", px + 13, py + pillH / 2, 13, "#fcd34d", 2);
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(lm.name, px + 23, py + pillH / 2 + 0.5);
        const subW = 48;
        const subY = py + pillH + 3;
        ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
        ctx.strokeStyle = "rgba(34, 211, 238, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(lx - subW / 2, subY, subW, 15, 5);
        ctx.fill();
        ctx.stroke();
        ctx.font = `700 9px ${FONT_STACK}`;
        ctx.fillStyle = "#a5f3fc";
        ctx.textAlign = "center";
        ctx.fillText("\u70B9\u51FB\u63A2\u7D22", lx, subY + 7.5);
        ctx.restore();
        addMapHit(px - 4, py - 4, pillW + 8, 46, () => {
          soundFX.playClick();
          hs.inspectLandmark = lm;
        });
      });
      CAMP_STATIONS.forEach((st) => {
        const sx = ox + st.labelXPct / 100 * mapW;
        const sy = oy + st.labelYPct / 100 * mapH;
        if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) return;
        ctx.font = `800 10px ${FONT_STACK}`;
        const tagW = Math.max(56, Math.round(ctx.measureText(st.name).width + 16));
        const tagH = 20;
        ctx.save();
        ctx.fillStyle = "rgba(43, 24, 12, 0.88)";
        ctx.strokeStyle = "rgba(253, 230, 138, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sx - tagW / 2, sy - tagH / 2, tagW, tagH, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(st.name, sx, sy + 0.5);
        ctx.restore();
        addMapHit(sx - tagW / 2 - 4, sy - tagH / 2 - 4, tagW + 8, tagH + 8, () => {
          soundFX.playClick();
          if (save.tutorialStep === "DONE") {
            hs.filterMode = "all";
            hs.showRosterModal = true;
          } else {
            lobby.showToast(`${st.name} \xB7 \u4F19\u4F34\u4EEC\u4F1A\u81EA\u52A8\u524D\u5F80\u52B3\u4F5C`);
          }
        });
      });
      const wellX = ox + 0.515 * mapW;
      const wellY = oy + 0.54 * mapH;
      if (wellX > -70 && wellX < W + 70 && wellY > -40 && wellY < H + 40) {
        const btnSize = 56;
        let ringAngle = 0;
        let ringScale = 1;
        if (hasClaimable) {
          const cycle = lobby.animTime % 1.9 / 1.9;
          if (cycle < 0.55) {
            const p = cycle / 0.55;
            const decay = Math.sin(p * Math.PI);
            ringAngle = Math.sin(p * Math.PI * 6) * decay * (15 * Math.PI / 180);
            ringScale = 1 + decay * 0.04;
          }
        }
        const cy = wellY;
        const pivotY = wellY - btnSize * 0.32;
        const yieldImg = getSprite("homeland_yield_btn");
        ctx.save();
        ctx.translate(wellX, pivotY);
        if (ringAngle !== 0) ctx.rotate(ringAngle);
        if (ringScale !== 1) ctx.scale(ringScale, ringScale);
        ctx.translate(-wellX, -pivotY);
        if (hasClaimable) {
          const pulse = 0.45 + Math.sin(lobby.animTime * 5) * 0.2;
          const glow = ctx.createRadialGradient(wellX, cy, 8, wellX, cy, 36);
          glow.addColorStop(0, `rgba(251, 191, 36, ${pulse})`);
          glow.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(wellX, cy, 36, 0, Math.PI * 2);
          ctx.fill();
        }
        if (yieldImg) {
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          ctx.beginPath();
          ctx.arc(wellX, cy, btnSize / 2, 0, Math.PI * 2);
          ctx.clip();
          if (!hasClaimable) ctx.globalAlpha = 0.92;
          const drawSize = btnSize * 1.18;
          ctx.drawImage(yieldImg, wellX - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
          ctx.restore();
        } else {
          draw3DButton(ctx, wellX - 26, cy - 26, 52, 52, {
            radius: 26,
            topColor: hasClaimable ? "#fef08a" : "#f5e6c8",
            midColor: hasClaimable ? "#fbbf24" : null,
            bottomColor: hasClaimable ? "#d97706" : "#d6b888",
            borderColor: "#3b1e0a",
            borderWidth: 2.4,
            lipColor: "#3b1e0a",
            lipDepth: 2
          });
          drawVectorIcon(ctx, "sparkles", wellX, cy, 22, "#9a3412", 2.1);
        }
        ctx.fillStyle = "#3b1e0a";
        ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(wellX - 18, cy + 19, 36, 14, 7);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 9.5px ${FONT_STACK}`;
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u6536\u76CA", wellX, cy + 26.2);
        if (hasClaimable) {
          ctx.fillStyle = "#fbbf24";
          ctx.strokeStyle = "#3b1e0a";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(wellX + 20, cy - 20, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        addMapHit(wellX - 32, wellY - 34, 64, 70, () => lobby.handleClaimIdle());
      }
    }
    const sortedTownNpcs = [...activeTownNpcs].sort((a, b) => {
      const pa = hs.simPositions[a];
      const pb = hs.simPositions[b];
      return (pa ? pa.y : 50) - (pb ? pb.y : 50);
    });
    sortedTownNpcs.forEach((npcId, idx) => {
      const pos = hs.simPositions[npcId];
      if (!pos) return;
      const cfg = NPCS[npcId];
      const lv = save.npcLevels && save.npcLevels[npcId] || 1;
      const shards = save.npcShards && save.npcShards[npcId] || 0;
      const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
      const isWorking = pos.mode === "WORKING" && !pos.moving;
      const isResting = pos.mode === "RESTING" && !pos.moving;
      const surprise = pos.surprise;
      const nx = ox + pos.x / 100 * mapW;
      const ny = oy + pos.y / 100 * mapH;
      if (nx < -60 || nx > W + 60 || ny < -80 || ny > H + 60) return;
      const poseName = pos.moving ? "walk" : isWorking ? "work" : isResting ? "rest" : "idle";
      const poseAnim = NPC_POSE_ANIMS[poseName];
      const posePhase = (hs.simClockMs % poseAnim.durationMs + poseAnim.durationMs) % poseAnim.durationMs / poseAnim.durationMs;
      const pose = sampleNpcKeyframes(poseAnim.frames, posePhase, poseAnim.eased);
      const poseTy = pose.ty;
      const iconSize = (isWorking ? 56 : 52) * zoom;
      ctx.save();
      if (surprise) {
        const pulseR = 22 + Math.sin(lobby.animTime * 5) * 3;
        ctx.fillStyle = "rgba(250, 204, 21, 0.45)";
        ctx.beginPath();
        ctx.ellipse(nx, ny + 18, pulseR, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (pos.moving) {
        const shPhase = hs.simClockMs % NPC_WALK_SHADOW_ANIM.durationMs / NPC_WALK_SHADOW_ANIM.durationMs;
        const shPose = sampleNpcKeyframes(NPC_WALK_SHADOW_ANIM.frames, shPhase, false);
        ctx.fillStyle = `rgba(26, 15, 7, ${shPose.opacity})`;
        ctx.beginPath();
        ctx.ellipse(nx, ny + 18, 17 * shPose.sx, 4.2 * shPose.sy, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(26, 15, 7, 0.42)";
        ctx.beginPath();
        ctx.ellipse(nx, ny + 18, 17, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(nx + pose.tx, ny + poseTy + iconSize / 2);
      ctx.rotate(pose.rot * Math.PI / 180);
      ctx.scale(pose.sx, pose.sy);
      if (pos.facingLeft && pos.moving) {
        ctx.scale(-1, 1);
      }
      drawNpcIcon(ctx, npcId, 0, -iconSize / 2, iconSize);
      ctx.restore();
      if (isWorking) {
        const toolPhase = hs.simClockMs % NPC_WORK_TOOL_ANIM.durationMs / NPC_WORK_TOOL_ANIM.durationMs;
        const toolPose = sampleNpcKeyframes(NPC_WORK_TOOL_ANIM.frames, toolPhase, true);
        ctx.save();
        ctx.translate(nx + 18 + toolPose.tx, ny + 6 + toolPose.ty);
        ctx.rotate(toolPose.rot * Math.PI / 180);
        ctx.scale(toolPose.sx, toolPose.sx);
        ctx.globalAlpha = toolPose.opacity;
        drawStationWorkTool(ctx, cfg.stationId, 0, 0, 0);
        ctx.restore();
      }
      if (canUpgrade && !surprise) {
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#3b1e0a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(nx + 17, ny - 16 + poseTy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 10px ${FONT_NUM}`;
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2191", nx + 17, ny - 15.5 + poseTy);
      }
      const nameText = isWorking ? `${cfg.name} Lv.${lv}` : cfg.name;
      ctx.font = `800 9px ${FONT_STACK}`;
      const nameW = Math.max(36, Math.round(ctx.measureText(nameText).width + 10));
      const nameY = ny + 25;
      ctx.fillStyle = surprise ? "#fbbf24" : isWorking ? "rgba(28, 18, 11, 0.9)" : "rgba(2, 6, 23, 0.82)";
      ctx.strokeStyle = surprise ? "#3b1e0a" : isWorking ? "rgba(251, 191, 36, 0.7)" : "rgba(148, 163, 184, 0.6)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(nx - nameW / 2, nameY, nameW, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (isWorking && !surprise) {
        const lvLabel = ` Lv.${lv}`;
        const nmW = ctx.measureText(cfg.name).width;
        const lvW = ctx.measureText(lvLabel).width;
        const startTx = nx - (nmW + lvW) / 2;
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(cfg.name, startTx, nameY + 7.5);
        ctx.fillStyle = "#fcd34d";
        ctx.fillText(lvLabel, startTx + nmW, nameY + 7.5);
      } else {
        ctx.fillStyle = surprise ? "#3b1e0a" : "#f1f5f9";
        ctx.fillText(cfg.name, nx, nameY + 7.5);
      }
      if (surprise) {
        const sbBounce = Math.abs(Math.sin(lobby.animTime * 5.2 + idx)) * -5;
        const sbY = ny - 42 + sbBounce;
        ctx.save();
        ctx.shadowColor = "rgba(250, 204, 21, 0.85)";
        ctx.shadowBlur = 10;
        ctx.fillStyle = makeLinearGradient(ctx, nx, sbY - 16, nx, sbY + 16, [
          [0, "#fef08a"],
          [0.5, "#facc15"],
          [1, "#f59e0b"]
        ]);
        ctx.strokeStyle = "#3b1e0a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nx, sbY, 15.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(nx, sbY, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#3b1e0a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(nx - 4, sbY + 14);
        ctx.lineTo(nx, sbY + 20);
        ctx.lineTo(nx + 4, sbY + 14);
        ctx.stroke();
        ctx.fill();
        if (surprise.type === "coins") drawResourceIcon(ctx, "coin", nx, sbY, 18);
        else if (surprise.type === "gems") drawResourceIcon(ctx, "gem", nx, sbY, 18);
        else if (surprise.type === "stamina") drawResourceIcon(ctx, "meat", nx, sbY, 18);
        else drawShardIcon(ctx, nx, sbY, 18);
      } else if (pos.chatter) {
        ctx.font = `800 9px ${FONT_STACK}`;
        const cw = Math.min(130, Math.max(44, Math.round(ctx.measureText(pos.chatter).width + 12)));
        const cy = ny - 42 + poseTy;
        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        ctx.strokeStyle = "#3b1e0a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(nx - cw / 2, cy, cw, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pos.chatter, nx, cy + 9.5, cw - 8);
      } else if (isResting && pos.restEmoji) {
        const cy = ny - 40 + poseTy;
        ctx.fillStyle = "rgba(30, 41, 59, 0.88)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(nx - 12, cy, 24, 17, 8.5);
        ctx.fill();
        ctx.stroke();
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pos.restEmoji, nx, cy + 9);
      }
      ctx.restore();
      addMapHit(
        nx - 26 * zoom,
        ny - (surprise ? 58 : 30) * zoom,
        52 * zoom,
        (surprise ? 96 : 68) * zoom,
        () => {
          if (pos.surprise) {
            const bonus = pos.surprise;
            pos.surprise = null;
            soundFX.playChestUnlock();
            hs.floatingPopups.push({
              id: Date.now() + Math.random(),
              x: pos.x,
              y: pos.y - 6,
              text: bonus.label,
              type: bonus.type,
              life: 1.25
            });
            lobby.handleClaimSurpriseBonus(npcId, bonus);
            return;
          }
          soundFX.playClick();
          hs.inspectNpc = npcId;
        }
      );
    });
    (hs.floatingPopups || []).forEach((pop) => {
      const px = ox + pop.x / 100 * mapW;
      const py = oy + pop.y / 100 * mapH;
      const alpha = Math.max(0, Math.min(1, pop.life / 0.35));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 11.5px ${FONT_STACK}`;
      const pw = Math.round(ctx.measureText(pop.text).width + 34);
      ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
      ctx.strokeStyle = "#fcd34d";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(px - pw / 2, py - 13, pw, 26, 13);
      ctx.fill();
      ctx.stroke();
      if (pop.type === "coins") drawResourceIcon(ctx, "coin", px - pw / 2 + 14, py, 14);
      else if (pop.type === "gems") drawResourceIcon(ctx, "gem", px - pw / 2 + 14, py, 14);
      else if (pop.type === "stamina") drawResourceIcon(ctx, "meat", px - pw / 2 + 14, py, 14);
      else drawShardIcon(ctx, px - pw / 2 + 14, py, 14);
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(pop.text, px - pw / 2 + 24, py + 0.5);
      ctx.restore();
    });
    if (!isBlocking && !activeSpotlightTarget) {
      hits.addPan(0, 0, W, H, hs.pan, minX, maxX, minY, maxY);
    }
    if (showTopHudBar) {
      ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, 114 + safeTop, [
        [0, "rgba(2, 6, 23, 0.72)"],
        [0.65, "rgba(2, 6, 23, 0.25)"],
        [1, "rgba(2, 6, 23, 0)"]
      ]);
      ctx.fillRect(0, 0, W, 114 + safeTop);
    }
    const renderSpotlightOverlay = () => {
      if (!activeSpotlightTarget) return;
      ctx.fillStyle = "rgba(2, 6, 23, 0.58)";
      ctx.fillRect(0, 0, W, H);
      hits.add(0, 0, W, H, () => {
        soundFX.playClick();
        if (activeSpotlightTarget === "battle") {
          lobby.showToast("\u8BF7\u70B9\u51FB\u4E0B\u65B9\u9AD8\u4EAE\u7684\u300C\u51FA\u51FB\u300D\u6309\u94AE\u524D\u5F80\u7B2C 3 \u5173");
          return;
        }
        const label = activeSpotlightTarget === "upgrade" ? "\u82F1\u96C4\u51FA\u9635" : FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget] && FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget].title || "\u529F\u80FD";
        lobby.showToast(
          stage5Phase === "GUIDING_UPGRADES" ? "\u8BF7\u5148\u70B9\u51FB\u4E0A\u65B9\u9AD8\u4EAE\u7684\u300C\u82F1\u96C4\u51FA\u9635\u300D\u5B8C\u6210\u6240\u6709\u53EF\u5F3A\u5316\u9879\u76EE" : `\u8BF7\u70B9\u51FB\u4E0A\u65B9\u9AD8\u4EAE\u7684\u300C${label}\u300D\u56FE\u6807\u524D\u5F80\u4F7F\u7528`
        );
      });
    };
    let spotlightDrawFn = null;
    if (showTopHudBar) {
      const hudY = 66 + safeTop;
      const btnSize = 36;
      const gap = 6;
      let lx = 10;
      const upgradeUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === "upgrade";
      const upgradeCutscene = hs.featureCutscene && hs.featureCutscene.featureId === "upgrade";
      if (save.tutorialStep === "FORCE_UPGRADE" || save.tutorialStep === "STAGE_3_REMATCH" || save.tutorialStep === "DONE" || upgradeUnlocking || upgradeCutscene) {
        const ux = lx;
        hs.hudAnchors.upgrade = { x: ux + btnSize / 2, y: hudY + btnSize / 2 };
        const hideBtn = upgradeUnlocking && (hs.unlockAnim.phase === "POPUP" || hs.unlockAnim.phase === "FLYING");
        const isEmerging = upgradeUnlocking && hs.unlockAnim.phase === "EMERGING";
        const isPostBubbleGlow = hs.featureCutscene && hs.featureCutscene.stage === "POST_BUBBLE" && hs.featureCutscene.featureId === "upgrade";
        const isGuidedUpg = !upgradeUnlocking && activeSpotlightTarget === "upgrade";
        const dimmed = Boolean(activeSpotlightTarget && !isGuidedUpg);
        const showUpgradeRedDot = stage5Phase === "GUIDING_UPGRADES" ? hasStage5FailUpgradeAvailable(save) : hasAnyHeroUpgradeAvailable(save) || hasAnyWeaponUpgradeAvailable(save);
        const drawUpgradeBtn = () => {
          if (hideBtn) return;
          const uScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
          ctx.save();
          if (dimmed) ctx.globalAlpha = 0.25;
          ctx.translate(ux + btnSize / 2, hudY + btnSize / 2);
          ctx.scale(uScale, uScale);
          draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
            radius: 10,
            topColor: "#3b2563",
            bottomColor: "#2b1b47",
            borderColor: isEmerging || isPostBubbleGlow || isGuidedUpg ? "#fde047" : "rgba(196, 181, 253, 0.75)",
            borderWidth: 2,
            lipColor: "#160b29",
            lipDepth: 2
          });
          drawVectorIcon(ctx, "shield", 0, 0, 18, "#fcd34d", 2.2);
          if (showUpgradeRedDot) {
            ctx.beginPath();
            ctx.arc(btnSize / 2 - 1, -btnSize / 2 + 1, 5, 0, Math.PI * 2);
            ctx.fillStyle = "#ef4444";
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();
          }
          ctx.restore();
          if (isEmerging) {
            drawEmergingSparks(ctx, ux + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, "#fde047");
          }
          if (isGuidedUpg && !isBlocking) {
            drawTutorialGuideArrow(
              ctx,
              ux + btnSize / 2,
              hudY + btnSize + 4,
              stage5Phase === "GUIDING_UPGRADES" ? "\u70B9\u51FB\u524D\u5F80\u5B8C\u6210\u5168\u90E8\u5F3A\u5316" : "\u70B9\u51FB\u8FDB\u5165\u300C\u82F1\u96C4\u51FA\u9635\u300D",
              lobby.animTime,
              {
                maxW: W,
                direction: "up"
              }
            );
          }
          if (!isBlocking && !dimmed) {
            hits.add(ux, hudY, btnSize, btnSize, () => {
              soundFX.playClick();
              lobby._heroDeploy = null;
              lobby.activeTab = "UPGRADE";
            });
          }
        };
        if (isGuidedUpg) spotlightDrawFn = drawUpgradeBtn;
        else drawUpgradeBtn();
        lx += btnSize + gap;
      }
      const shopUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === "shop";
      const shopCutscene = hs.featureCutscene && hs.featureCutscene.featureId === "shop";
      if (lobby.hasShopUnlocked || shopUnlocking || shopCutscene) {
        const sx = lx;
        hs.hudAnchors.shop = { x: sx + btnSize / 2, y: hudY + btnSize / 2 };
        const hideBtn = shopUnlocking && (hs.unlockAnim.phase === "POPUP" || hs.unlockAnim.phase === "FLYING");
        const isEmerging = shopUnlocking && hs.unlockAnim.phase === "EMERGING";
        const isPostBubbleGlow = hs.featureCutscene && hs.featureCutscene.stage === "POST_BUBBLE" && hs.featureCutscene.featureId === "shop";
        const isGuided = !shopUnlocking && save.guidedFeature === "shop";
        const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== "shop");
        const drawShopBtn = () => {
          if (hideBtn) return;
          const sScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
          ctx.save();
          if (dimmed) ctx.globalAlpha = 0.25;
          ctx.translate(sx + btnSize / 2, hudY + btnSize / 2);
          ctx.scale(sScale, sScale);
          draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
            radius: 10,
            topColor: "#4f212f",
            bottomColor: "#381822",
            borderColor: isEmerging || isPostBubbleGlow || isGuided ? "#fde047" : "rgba(253, 164, 175, 0.75)",
            borderWidth: 2,
            lipColor: "#1f0a11",
            lipDepth: 2
          });
          drawVectorIcon(ctx, "shop", 0, 0, 18, "#fda4af", 2.2);
          ctx.restore();
          if (isEmerging) {
            drawEmergingSparks(ctx, sx + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, "#fde047");
          }
          if (isGuided && activeSpotlightTarget === "shop" && !isBlocking) {
            drawTutorialGuideArrow(
              ctx,
              sx + btnSize / 2,
              hudY + btnSize + 4,
              FEATURE_UNLOCK_CONFIGS.shop.guideText,
              lobby.animTime,
              { maxW: W, direction: "up" }
            );
          }
          if (!isBlocking && !dimmed) {
            hits.add(sx, hudY, btnSize, btnSize, () => {
              soundFX.playClick();
              if (isGuided) lobby.handleDismissFeatureGuide("shop");
              lobby.activeTab = "SHOP";
            });
          }
        };
        if (isGuided && activeSpotlightTarget === "shop") spotlightDrawFn = drawShopBtn;
        else drawShopBtn();
        lx += btnSize + gap;
      }
      if (save.tutorialStep === "DONE") {
        const dimmed = Boolean(activeSpotlightTarget);
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        draw3DButton(ctx, lx, hudY, btnSize, btnSize, {
          radius: 10,
          topColor: "#3a2110",
          bottomColor: "#2a170b",
          borderColor: "rgba(251, 191, 36, 0.75)",
          borderWidth: 2,
          lipColor: "#1e0e04",
          lipDepth: 2
        });
        drawVectorIcon(ctx, "users", lx + btnSize / 2, hudY + btnSize / 2, 18, "#fcd34d", 2.2);
        ctx.restore();
        if (!isBlocking && !dimmed) {
          hits.add(lx, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            hs.showRosterModal = true;
          });
        }
      }
      let rx = W - 10 - btnSize;
      const checkinUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === "checkin";
      const checkinCutscene = hs.featureCutscene && hs.featureCutscene.featureId === "checkin";
      if (lobby.hasCheckinUnlocked || checkinUnlocking || checkinCutscene) {
        const chX = rx;
        hs.hudAnchors.checkin = { x: chX + btnSize / 2, y: hudY + btnSize / 2 };
        const hideBtn = checkinUnlocking && (hs.unlockAnim.phase === "POPUP" || hs.unlockAnim.phase === "FLYING");
        const isEmerging = checkinUnlocking && hs.unlockAnim.phase === "EMERGING";
        const isPostBubbleGlow = hs.featureCutscene && hs.featureCutscene.stage === "POST_BUBBLE" && hs.featureCutscene.featureId === "checkin";
        const isGuided = !checkinUnlocking && save.guidedFeature === "checkin";
        const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== "checkin");
        const drawCheckinBtn = () => {
          if (hideBtn) return;
          const chScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
          ctx.save();
          if (dimmed) ctx.globalAlpha = 0.25;
          ctx.translate(chX + btnSize / 2, hudY + btnSize / 2);
          ctx.scale(chScale, chScale);
          draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
            radius: 10,
            topColor: "#1e293b",
            bottomColor: "#0f172a",
            borderColor: isEmerging || isPostBubbleGlow || isGuided ? "#fde047" : "rgba(251, 113, 133, 0.65)",
            borderWidth: 2,
            lipColor: null,
            lipDepth: 0
          });
          drawVectorIcon(ctx, "calendar", 0, 0, 18, "#fda4af", 2.2);
          ctx.restore();
          if (lobby.canCheckIn) {
            ctx.fillStyle = "#ef4444";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(chX + btnSize - 2, hudY + 2, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          if (isEmerging) {
            drawEmergingSparks(ctx, chX + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, "#fda4af");
          }
          if (isGuided && activeSpotlightTarget === "checkin" && !isBlocking) {
            drawTutorialGuideArrow(
              ctx,
              chX + btnSize / 2,
              hudY + btnSize + 4,
              FEATURE_UNLOCK_CONFIGS.checkin.guideText,
              lobby.animTime,
              { maxW: W, direction: "up" }
            );
          }
          if (!isBlocking && !dimmed) {
            hits.add(chX, hudY, btnSize, btnSize, () => {
              soundFX.playClick();
              if (isGuided) lobby.handleDismissFeatureGuide("checkin");
              lobby.modal = "CHECKIN";
            });
          }
        };
        if (isGuided && activeSpotlightTarget === "checkin") spotlightDrawFn = drawCheckinBtn;
        else drawCheckinBtn();
      }
    }
    if (showBottomActionAndYield) {
      const isBoss = currentStage.isMajorBoss;
      const btnW = 164;
      const btnH = 58;
      const btnX = Math.round((W - btnW) / 2);
      const btnY = Math.round(H - safeBottom - 96 - btnH);
      if (save.tutorialStep === "DONE" && save.maxUnlockedStage > 1) {
        const arrowSize = 36;
        const leftArrowX = btnX - 10 - arrowSize;
        const rightArrowX = btnX + btnW + 10;
        const arrowY = btnY + btnH - arrowSize - 4;
        const canPrev = save.selectedStage > 1;
        const canNext = save.selectedStage < save.maxUnlockedStage;
        const dimmedArrow = Boolean(activeSpotlightTarget);
        ctx.save();
        if (dimmedArrow) ctx.globalAlpha = 0.25;
        else if (!canPrev) ctx.globalAlpha = 0.42;
        draw3DButton(ctx, leftArrowX, arrowY, arrowSize, arrowSize, {
          radius: 10,
          topColor: "#fcd34d",
          bottomColor: "#f59e0b",
          borderColor: "#451a03",
          borderWidth: 2.2,
          lipColor: "#451a03",
          lipDepth: 3
        });
        drawVectorIcon(ctx, "chevronLeft", leftArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, "#451a03", 3);
        ctx.restore();
        if (canNext) {
          ctx.save();
          if (dimmedArrow) ctx.globalAlpha = 0.25;
          draw3DButton(ctx, rightArrowX, arrowY, arrowSize, arrowSize, {
            radius: 10,
            topColor: "#fcd34d",
            bottomColor: "#f59e0b",
            borderColor: "#451a03",
            borderWidth: 2.2,
            lipColor: "#451a03",
            lipDepth: 3
          });
          drawVectorIcon(ctx, "chevronRight", rightArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, "#451a03", 3);
          ctx.restore();
        }
        if (!isBlocking && !dimmedArrow) {
          if (canPrev) {
            hits.add(leftArrowX, arrowY, arrowSize, arrowSize + 3, () => {
              lobby.handleSelectStage(Math.max(1, save.selectedStage - 1));
            });
          }
          if (canNext) {
            hits.add(rightArrowX, arrowY, arrowSize, arrowSize + 3, () => {
              lobby.handleSelectStage(Math.min(save.maxUnlockedStage, save.selectedStage + 1));
            });
          }
        }
      }
      const yieldRows = [
        { type: "coin", val: `${rewards.coins}`, color: "#fcd34d" },
        { type: "gem", val: `${rewards.gems}`, color: "#6ee7b7" },
        { type: "shard", val: `${rewards.weaponShards}`, color: "#67e8f9" },
        { type: "meat", val: `${rewards.stamina}`, color: "#fdba74" },
        { type: "ticket", val: `${rewards.tickets}`, color: "#fef08a" }
      ];
      const startYy = H - safeBottom - 10 - yieldRows.length * 16;
      ctx.save();
      if (activeSpotlightTarget) ctx.globalAlpha = 0.25;
      yieldRows.forEach((r, idx) => {
        const ry = startYy + idx * 16 + 7;
        if (r.type === "shard") drawShardIcon(ctx, 16, ry, 13);
        else drawResourceIcon(ctx, r.type, 16, ry, 13);
        drawOutlinedText(ctx, r.val, 26, ry + 0.5, {
          font: `800 11px ${FONT_NUM}`,
          fill: r.color,
          stroke: "#020617",
          lineWidth: 2.2,
          align: "left"
        });
      });
      ctx.restore();
      const drawBattleBtn = () => {
        const battleGuideLabel = save.tutorialStep === "STAGE_1" ? "\u70B9\u51FB\u7EE7\u7EED\u95EF\u5173 \xB7 \u7B2C 1 \u5173" : save.tutorialStep === "STAGE_2" ? "\u70B9\u51FB\u7EE7\u7EED\u95EF\u5173 \xB7 \u7B2C 2 \u5173" : save.tutorialStep === "STAGE_3_LOSS" ? "\u7EE7\u7EED\u5F15\u5BFC \xB7 \u70B9\u51FB\u51FA\u51FB\u8FCE\u6218\u7B2C 3 \u5173" : save.tutorialStep === "FORCE_UPGRADE" && save.tutorialUpgradedInForce ? "\u6218\u529B\u63D0\u5347\uFF01\u70B9\u51FB\u51FA\u51FB\u7B2C 3 \u5173\u6551\u56DE\u6751\u6C11" : save.tutorialStep === "STAGE_3_REMATCH" ? "\u706B\u529B\u5DF2\u5F3A\u5316\uFF01\u70B9\u51FB\u51FA\u51FB\u7B2C 3 \u5173\u6551\u56DE\u6751\u6C11" : stage5Phase === "READY_TO_CHALLENGE" && save.selectedStage === 5 && !(save.clearedStages || []).includes(5) ? "\u6218\u529B\u5DF2\u5F3A\u5316\uFF01\u70B9\u51FB\u51FA\u51FB\u518D\u6218\u7B2C 5 \u5173 Boss" : save.stage3VictoryGuidePending && save.selectedStage === 4 && !(save.clearedStages || []).includes(4) ? "\u518D\u63A5\u518D\u5389\uFF01\u70B9\u51FB\u51FA\u51FB\u7EE7\u7EED\u6311\u6218\u7B2C 4 \u5173" : null;
        const dimmedBattle = Boolean(activeSpotlightTarget && activeSpotlightTarget !== "battle");
        ctx.save();
        if (dimmedBattle) ctx.globalAlpha = 0.25;
        if (isBoss) {
          ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
          ctx.beginPath();
          ctx.roundRect(btnX - 4, btnY - 3, btnW + 8, btnH + 9, 18);
          ctx.fill();
        }
        const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
          radius: 15,
          topColor: isBoss ? "#fb923c" : "#fcd34d",
          midColor: isBoss ? "#dc2626" : "#fbbf24",
          bottomColor: isBoss ? "#9f1239" : "#f59e0b",
          borderColor: isBoss ? "#4c0519" : "#451a03",
          borderWidth: 2.8,
          lipColor: isBoss ? "#4c0519" : "#451a03",
          lipDepth: 4,
          gloss: true
        });
        if (isBoss) {
          drawVectorIcon(ctx, "skull", W / 2 - 40, py + 21, 17, "#fde68a", 2);
          drawVectorIcon(ctx, "swords", W / 2 + 40, py + 21, 16, "#fde68a", 2);
        }
        drawOutlinedText(ctx, "\u51FA\u51FB", W / 2, py + 21, {
          font: `800 20px ${FONT_STACK}`,
          fill: "#ffffff",
          stroke: "#0b0d14",
          lineWidth: 3.8
        });
        ctx.fillStyle = isBoss ? "rgba(0, 0, 0, 0.32)" : "rgba(69, 26, 3, 0.68)";
        ctx.strokeStyle = isBoss ? "rgba(252, 211, 77, 0.35)" : "rgba(253, 230, 138, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 48, py + 36, 96, 17, 8.5);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 10.5px ${FONT_STACK}`;
        ctx.fillStyle = isBoss ? "#fde68a" : "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`\u7B2C${currentStage.globalStage}\u5173 \xB7`, W / 2 - 14, py + 45);
        drawResourceIcon(ctx, "meat", W / 2 + 19, py + 44.5, 13);
        ctx.font = `800 10.5px ${FONT_NUM}`;
        ctx.fillText("x3", W / 2 + 33, py + 45);
        ctx.restore();
        if (battleGuideLabel && !isBlocking && !dimmedBattle) {
          drawTutorialGuideArrow(ctx, btnX + btnW / 2, btnY - 4, battleGuideLabel, lobby.animTime, {
            maxW: W
          });
        }
        if (!isBlocking && !dimmedBattle) {
          hits.add(btnX, btnY, btnW, btnH + 4, () => lobby.handleLaunchGame("normal"));
        }
      };
      if (activeSpotlightTarget === "battle") {
        spotlightDrawFn = drawBattleBtn;
      } else {
        drawBattleBtn();
      }
    }
    if (activeSpotlightTarget) {
      renderSpotlightOverlay();
      if (spotlightDrawFn) spotlightDrawFn();
    }
  }
  function renderHomelandModals(ctx, W, H, hits, lobby) {
    const hs = lobby.homelandState;
    const save = lobby.save;
    if (!hs) return;
    const isTutOverlay = save.tutorialStep === "HOMELAND_1" || save.tutorialStep === "HOMELAND_2" || save.tutorialStep === "HOMELAND_3_ENCOURAGE";
    const isEarlyStageHeroEncourage = (save.tutorialStep === "STAGE_1" || save.tutorialStep === "STAGE_2") && !hs.earlyEncourageDismissed;
    const hasOtherOverlay = Boolean(
      lobby.selectedHeroInspect || lobby.modal && lobby.modal !== "NONE" || lobby.pendingDiamondPack || lobby.pendingAdAction || lobby.rewardShowcase || hs.showRosterModal || hs.inspectNpc || hs.inspectLandmark
    );
    const hasPendingFeature = save.tutorialStep === "DONE" && !hasOtherOverlay && !hs.npcWelcomeCutscene && Boolean(save.pendingFeatureUnlocks && save.pendingFeatureUnlocks[0]);
    const hasPendingWelcome = save.tutorialStep === "DONE" && !hasOtherOverlay && !hasPendingFeature && !hs.featureCutscene && !hs.unlockAnim && Boolean(save.pendingNpcWelcomes && save.pendingNpcWelcomes.find((id) => id in NPCS));
    const stage5Phase = save.stage5FailGuidePhase || "NONE";
    const isStage5DialogueActive = !isTutOverlay && !isEarlyStageHeroEncourage && !hasPendingFeature && !hasPendingWelcome && !hs.featureCutscene && !hs.npcWelcomeCutscene && !hs.unlockAnim && !hasOtherOverlay && (stage5Phase === "PRE_UPGRADE_DIALOGUE" || stage5Phase === "POST_UPGRADE_DIALOGUE" || stage5Phase === "NO_UPGRADE_DIALOGUE");
    if (hs.showRosterModal) {
      renderRosterModal(ctx, W, H, hits, lobby);
    }
    if (hs.inspectNpc) {
      renderInspectNpcModal(ctx, W, H, hits, lobby);
    }
    if (hs.inspectLandmark) {
      renderInspectLandmarkModal(ctx, W, H, hits, lobby);
    }
    if (hs.unlockAnim && hs.unlockAnim.phase !== "EMERGING") {
      renderFeatureUnlockOverlay(ctx, W, H, hits, lobby);
    }
    if (isTutOverlay && !hs.awaitingTutorialReward && !hs.featureCutscene && !hs.unlockAnim) {
      renderHomelandTutorialBubble(ctx, W, H, hits, lobby);
    }
    if (isEarlyStageHeroEncourage && !isTutOverlay && !hs.featureCutscene && !hs.npcWelcomeCutscene && !hs.unlockAnim) {
      renderEarlyStageHeroEncourageBubble(ctx, W, H, hits, lobby);
    }
    if (hs.featureCutscene && hs.featureCutscene.stage !== "UNLOCK_ANIM" && !hs.unlockAnim) {
      renderFeatureCutsceneBubble(ctx, W, H, hits, lobby);
    }
    if (hs.npcWelcomeCutscene && !hs.featureCutscene && !hs.unlockAnim) {
      renderNpcWelcomeCutsceneBubble(ctx, W, H, hits, lobby);
    }
    if (isStage5DialogueActive) {
      renderStage5GuideDialogueBubble(ctx, W, H, hits, lobby);
    }
  }
  function renderRosterModal(ctx, W, H, hits, lobby) {
    const hs = lobby.homelandState;
    const { save } = lobby;
    const unlockedSet = new Set(save.unlockedNpcs || []);
    ctx.fillStyle = "rgba(36, 21, 12, 0.7)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      hs.showRosterModal = false;
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const { mx, my, mw, mh } = computeModalBox(W, H, 376, Math.round((maxBot - minTop) * 0.96), {
      minMarginX: 10,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
    ctx.beginPath();
    ctx.roundRect(mx, my + 6, mw, mh, 20);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 248, 234, 0.96)";
    ctx.strokeStyle = "#5c3618";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 20);
    ctx.fill();
    ctx.stroke();
    const pad = 12;
    const headerY = my + pad;
    const iconS = 28;
    ctx.fillStyle = makeLinearGradient(ctx, mx + pad, headerY, mx + pad, headerY + iconS, [
      [0, "#6b4423"],
      [1, "#3d2312"]
    ]);
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx + pad, headerY, iconS, iconS, 11);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "users", mx + pad + iconS / 2, headerY + iconS / 2, 16, "#fde68a", 2);
    ctx.font = `900 14px ${FONT_STACK}`;
    ctx.fillStyle = "#2b180c";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `\u5BB6\u56ED\u4F19\u4F34\u540D\u5F55 (${(save.unlockedNpcs || []).length}/${NPC_ORDER.length})`,
      mx + pad + iconS + 8,
      headerY + 10
    );
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = "#7c4d25";
    ctx.fillText("\u70B9\u51FB\u5361\u7247\u67E5\u770B\u8BE6\u60C5\u6216\u788E\u7247\u5347\u7EA7", mx + pad + iconS + 8, headerY + 23);
    const closeS = 32;
    const closeX = mx + mw - pad - closeS;
    const closeY = headerY;
    ctx.fillStyle = makeLinearGradient(ctx, closeX, closeY, closeX, closeY + closeS, [
      [0, "#fb7185"],
      [1, "#e11d48"]
    ]);
    ctx.strokeStyle = "#4a2b13";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(closeX, closeY, closeS, closeS, 11);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "close", closeX + closeS / 2, closeY + closeS / 2, 15, "#ffffff", 2.6);
    hits.add(closeX - 4, closeY - 4, closeS + 8, closeS + 8, () => {
      hs.showRosterModal = false;
    });
    ctx.strokeStyle = "#dfc39b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx + pad, headerY + iconS + 8);
    ctx.lineTo(mx + mw - pad, headerY + iconS + 8);
    ctx.stroke();
    const tabY = headerY + iconS + 16;
    const tabH = 30;
    const tabGap = 6;
    const tabs = [
      { id: "all", label: `\u5168\u90E8 (${NPC_ORDER.length})` },
      { id: "unlocked", label: `\u5DF2\u83B7\u6551 (${(save.unlockedNpcs || []).length})` },
      { id: "locked", label: `\u5F85\u8425\u6551 (${NPC_ORDER.length - (save.unlockedNpcs || []).length})` }
    ];
    const tabW = (mw - pad * 2 - tabGap * 2) / 3;
    tabs.forEach((t, ti) => {
      const tx = mx + pad + ti * (tabW + tabGap);
      const active = hs.filterMode === t.id;
      ctx.fillStyle = active ? "#4a2b13" : "#fffdf7";
      ctx.strokeStyle = active ? "#4a2b13" : "#cfa97c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tx, tabY, tabW, tabH, 11);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = active ? "#fde68a" : "#6b4423";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.label, tx + tabW / 2, tabY + tabH / 2, tabW - 4);
      hits.add(tx, tabY, tabW, tabH, () => {
        soundFX.playClick();
        hs.filterMode = t.id;
        hs.rosterScroll.offset = 0;
      });
    });
    const viewX = mx + pad;
    const viewY = tabY + tabH + 10;
    const viewW = mw - pad * 2;
    const viewH = Math.max(80, my + mh - viewY - pad);
    const list = NPC_ORDER.filter((id) => {
      const un = unlockedSet.has(id);
      if (hs.filterMode === "unlocked") return un;
      if (hs.filterMode === "locked") return !un;
      return true;
    }).sort((a, b) => {
      const au = unlockedSet.has(a) ? 0 : 1;
      const bu = unlockedSet.has(b) ? 0 : 1;
      if (au !== bu) return au - bu;
      return NPCS[b].unlockStage - NPCS[a].unlockStage;
    });
    const cardGap = 8;
    const cardW = (viewW - cardGap * 2) / 3;
    const cardH = 168;
    const rowH = cardH + cardGap;
    const totalH = Math.max(80, Math.ceil(list.length / 3) * rowH);
    const offset = hs.rosterScroll.offset;
    ctx.save();
    ctx.beginPath();
    ctx.rect(viewX, viewY, viewW, viewH);
    ctx.clip();
    if (list.length === 0) {
      ctx.fillStyle = "#fffdf7";
      ctx.strokeStyle = "#b78958";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(viewX, viewY + 8, viewW, 50, 11);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.fillText("\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u65E0\u4F19\u4F34", viewX + viewW / 2, viewY + 33);
    } else {
      const hitIfVisible = (hx, hy, hw, hh, fn) => {
        const t = Math.max(viewY, hy);
        const b = Math.min(viewY + viewH, hy + hh);
        if (b > t) hits.add(hx, t, hw, b - t, fn);
      };
      const rarityStyle = (rarity) => {
        if (rarity === "uncommon") return { badge: "#059669", border: "#10b981", glow: ["#064e3b", "#022c22"], label: "\u7CBE\u826F" };
        if (rarity === "epic") return { badge: "#9333ea", border: "#c084fc", glow: ["#581c87", "#3b0764"], label: "\u53F2\u8BD7" };
        if (rarity === "rare") return { badge: "#f59e0b", border: "#fbbf24", glow: ["#92400e", "#451a03"], label: "\u7A00\u6709" };
        if (rarity === "mythic") return { badge: "#e11d48", border: "#fb7185", glow: ["#881337", "#4c0519"], label: "\u795E\u8BDD" };
        return { badge: "#57534e", border: "#8a6a4b", glow: ["#4a3728", "#2e2016"], label: "\u666E\u901A" };
      };
      for (let i = 0; i < list.length; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = viewX + col * (cardW + cardGap);
        const cy = viewY + row * rowH - offset;
        if (cy + cardH < viewY || cy > viewY + viewH) continue;
        const npcId = list[i];
        const cfg = NPCS[npcId];
        const unlocked = unlockedSet.has(npcId);
        const lv = save.npcLevels && save.npcLevels[npcId] || 1;
        const shards = save.npcShards && save.npcShards[npcId] || 0;
        const isMax = lv >= NPC_MAX_LEVEL;
        const req = getNpcShardsRequired(lv);
        const canUpgrade = unlocked && !isMax && shards >= req;
        const st = rarityStyle(cfg.rarity);
        const stName = getStationName(cfg.stationId);
        ctx.fillStyle = unlocked ? "#fffdf7" : "#e6d5bc";
        ctx.strokeStyle = unlocked ? st.border : "#b99c74";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, 12);
        ctx.fill();
        ctx.stroke();
        const tagFont = `900 8px ${FONT_NUM}`;
        ctx.font = tagFont;
        const lvText = unlocked ? `Lv.${lv}` : `${cfg.unlockStage}\u5173`;
        ctx.fillStyle = unlocked ? "#059669" : "#7c5e3c";
        ctx.beginPath();
        ctx.roundRect(cx + 4, cy + 4, ctx.measureText(lvText).width + 8, 13, 3);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(lvText, cx + 8, cy + 10.5);
        ctx.font = `900 8px ${FONT_STACK}`;
        const badgeW = ctx.measureText(st.label).width + 8;
        ctx.fillStyle = st.badge;
        ctx.beginPath();
        ctx.roundRect(cx + cardW - badgeW - 4, cy + 4, badgeW, 13, 3);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(st.label, cx + cardW - badgeW / 2 - 4, cy + 10.5);
        if (canUpgrade) {
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx + cardW - 3, cy + 1, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        const avS = 52;
        const avX = cx + (cardW - avS) / 2;
        const avY = cy + 26;
        ctx.fillStyle = unlocked ? makeLinearGradient(ctx, avX, avY, avX, avY + avS, [[0, st.glow[0]], [1, st.glow[1]]]) : "#d2bc9a";
        ctx.strokeStyle = unlocked ? st.border : "#a88e6d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(avX, avY, avS, avS, 11);
        ctx.fill();
        ctx.stroke();
        if (!unlocked) ctx.globalAlpha = 0.6;
        drawNpcIcon(ctx, npcId, avX + avS / 2, avY + avS / 2, 44);
        ctx.globalAlpha = 1;
        if (!unlocked) {
          const lk = 18;
          ctx.fillStyle = "#4a2b13";
          ctx.strokeStyle = "#fcd34d";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(avX + avS - 2, avY + avS - 2, lk / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawVectorIcon(ctx, "lock", avX + avS - 2, avY + avS - 2, 10, "#fde68a", 2);
        }
        ctx.textAlign = "center";
        ctx.font = `900 11px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.fillText(cfg.name, cx + cardW / 2, cy + 91, cardW - 6);
        ctx.font = `700 9px ${FONT_STACK}`;
        ctx.fillStyle = "#7c4d25";
        ctx.fillText(`${stName} \xB7 ${cfg.roleCategory}`, cx + cardW / 2, cy + 104, cardW - 6);
        const barY = cy + cardH - 26;
        const barH = 20;
        const barX = cx + 5;
        const barW = cardW - 10;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (!unlocked) {
          ctx.fillStyle = "#d9c4a3";
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 7);
          ctx.fill();
          ctx.font = `800 9px ${FONT_STACK}`;
          ctx.fillStyle = "#5c3618";
          ctx.fillText(shards > 0 ? `\u788E\u7247 ${shards}` : "\u51FB\u788E\u56DA\u7B3C\u8425\u6551", cx + cardW / 2, barY + barH / 2, barW - 4);
        } else if (isMax) {
          ctx.fillStyle = "#faeed6";
          ctx.strokeStyle = "#cfa97c";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 7);
          ctx.fill();
          ctx.stroke();
          ctx.font = `900 9px ${FONT_STACK}`;
          ctx.fillStyle = "#059669";
          ctx.fillText("\u5DF2\u6EE1\u7EA7", cx + cardW / 2, barY + barH / 2);
        } else {
          ctx.fillStyle = canUpgrade ? makeLinearGradient(ctx, barX, barY, barX, barY + barH, [[0, "#fbbf24"], [1, "#f59e0b"]]) : "#faeed6";
          ctx.strokeStyle = canUpgrade ? "#3d2312" : "#dfc39b";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 7);
          ctx.fill();
          ctx.stroke();
          ctx.font = `900 9px ${FONT_NUM}`;
          ctx.fillStyle = canUpgrade ? "#2b180c" : "#7c4d25";
          ctx.fillText(`\u788E\u7247 ${shards}/${req}`, cx + cardW / 2, barY + barH / 2, barW - 4);
          if (canUpgrade) {
            hitIfVisible(barX, barY, barW, barH, () => lobby.handleUpgradeNpc(npcId));
          }
        }
        ctx.textBaseline = "alphabetic";
        hitIfVisible(cx, cy, cardW, cardH, () => {
          soundFX.playClick();
          hs.inspectNpc = npcId;
        });
      }
    }
    ctx.restore();
    hits.addScroll(viewX, viewY, viewW, viewH, hs.rosterScroll, totalH - viewH);
  }
  function renderInspectNpcModal(ctx, W, H, hits, lobby) {
    const hs = lobby.homelandState;
    const { save } = lobby;
    const npcId = hs.inspectNpc;
    const cfg = NPCS[npcId];
    if (!cfg) return;
    const unlocked = (save.unlockedNpcs || []).includes(npcId);
    const lv = save.npcLevels && save.npcLevels[npcId] || 1;
    const shards = save.npcShards && save.npcShards[npcId] || 0;
    const req = getNpcShardsRequired(lv);
    const isMax = lv >= NPC_MAX_LEVEL;
    const inspectRarity = (r) => {
      if (r === "common") return { label: "\u666E\u901A", border: "#8a6a4b", badge: "#57534e", badgeText: "#ffffff", glow: ["#4a3728", "#2e2016"] };
      if (r === "uncommon") return { label: "\u7CBE\u826F", border: "#10b981", badge: "#059669", badgeText: "#ffffff", glow: ["#064e3b", "#022c22"] };
      if (r === "epic") return { label: "\u53F2\u8BD7", border: "#c084fc", badge: "#9333ea", badgeText: "#ffffff", glow: ["#581c87", "#3b0764"] };
      if (r === "rare") return { label: "\u7A00\u6709", border: "#fbbf24", badge: "#f59e0b", badgeText: "#2b180c", glow: ["#92400e", "#451a03"] };
      return { label: "\u795E\u8BDD", border: "#fb7185", badge: "#e11d48", badgeText: "#ffffff", glow: ["#881337", "#4c0519"] };
    };
    const rst = inspectRarity(cfg.rarity);
    ctx.fillStyle = "rgba(36, 21, 12, 0.75)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      hs.inspectNpc = null;
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const preMw = Math.min(320, Math.max(200, W - 32));
    const preBw = preMw - 32;
    ctx.font = `500 12px ${FONT_STACK}`;
    const preLines = wrapLines(ctx, cfg.description, preBw - 20);
    const descH = 20 + preLines.length * 19 + 3;
    const desiredH = 16 + 72 + 12 + descH + 12 + 44 + 12 + 44 + 16;
    const { mx, my, mw, mh } = computeModalBox(W, H, 320, desiredH, {
      minMarginX: 16,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
    ctx.beginPath();
    ctx.roundRect(mx, my + 6, mw, mh, 18);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 248, 234, 0.96)";
    ctx.strokeStyle = "#5c3618";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 16);
    ctx.fill();
    ctx.stroke();
    const bx = mx + 16;
    const bw = mw - 32;
    let by = my + 16;
    const avS = 60;
    ctx.fillStyle = unlocked ? makeLinearGradient(ctx, bx, by, bx, by + avS, [[0, rst.glow[0]], [1, rst.glow[1]]]) : "#d2bc9a";
    ctx.strokeStyle = unlocked ? rst.border : "#a88e6d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, avS, avS, 12);
    ctx.fill();
    ctx.stroke();
    if (!unlocked) ctx.globalAlpha = 0.55;
    drawNpcIcon(ctx, npcId, bx + avS / 2, by + avS / 2, 52);
    ctx.globalAlpha = 1;
    const tx = bx + avS + 10;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 16px ${FONT_STACK}`;
    ctx.fillStyle = "#2b180c";
    ctx.fillText(cfg.name, tx, by + 19, bw - avS - 50);
    const nameW = ctx.measureText(cfg.name).width;
    ctx.font = `900 9px ${FONT_STACK}`;
    const badgeW = ctx.measureText(rst.label).width + 12;
    const badgeX = Math.min(tx + nameW + 6, bx + bw - 38 - badgeW);
    ctx.fillStyle = rst.badge;
    ctx.beginPath();
    ctx.roundRect(badgeX, by + 5, badgeW, 14, 4);
    ctx.fill();
    ctx.fillStyle = rst.badgeText;
    ctx.textAlign = "center";
    ctx.fillText(rst.label, badgeX + badgeW / 2, by + 15.5);
    ctx.textAlign = "left";
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = "#7c4d25";
    ctx.fillText(`${cfg.title} \xB7 \u300C${getStationName(cfg.stationId)}\u300D`, tx, by + 38, bw - avS - 10);
    ctx.font = `900 11px ${FONT_NUM}`;
    ctx.fillStyle = unlocked ? "#059669" : "#c2410c";
    ctx.fillText(
      unlocked ? `Lv.${lv}/${NPC_MAX_LEVEL} \xB7 \u5DF2\u9A7B\u7559\u57CE\u9547\u4EA7\u51FA` : `\u7B2C ${cfg.unlockStage} \u5173\u8D77\u51FB\u788E\u56DA\u7B3C\u8425\u6551`,
      tx,
      by + 56,
      bw - avS - 10
    );
    const closeX = mx + mw - 16 - 32;
    ctx.fillStyle = makeLinearGradient(ctx, closeX, by, closeX, by + 32, [[0, "#fb7185"], [1, "#e11d48"]]);
    ctx.strokeStyle = "#4a2b13";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(closeX, by, 32, 32, 10);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "close", closeX + 16, by + 16, 15, "#ffffff", 2.4);
    hits.add(closeX - 4, by - 4, 40, 40, () => {
      hs.inspectNpc = null;
    });
    const headLineY = by + 60 + 10;
    ctx.fillStyle = "#dfc39b";
    ctx.fillRect(bx, headLineY, bw, 2);
    by = headLineY + 2 + 12;
    ctx.font = `700 12px ${FONT_STACK}`;
    const descLines = wrapLines(ctx, cfg.description, bw - 20);
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, descH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "left";
    descLines.forEach((ln, li) => ctx.fillText(ln, bx + 10, by + 10 + 12 + li * 19));
    by += descH + 12;
    const statGap = 6;
    const statW = (bw - statGap) / 2;
    const statH = 44;
    const drawStatCard = (sx, label, value, valueColor, valueNum) => {
      ctx.fillStyle = "#faeed6";
      ctx.strokeStyle = "#dfc39b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx, by, statW, statH, 8);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.fillText(label, sx + 10, by + 16);
      ctx.font = `900 11px ${valueNum ? FONT_NUM : FONT_STACK}`;
      ctx.fillStyle = valueColor;
      ctx.fillText(value, sx + 10, by + 34, statW - 16);
    };
    drawStatCard(bx, "\u5C97\u4F4D\u4E13\u957F", cfg.specialty, "#2b180c", false);
    drawStatCard(
      bx + statW + statGap,
      "\u5347\u7EA7\u8FDB\u5EA6",
      isMax ? "\u5DF2\u8FBE\u6EE1\u7EA7" : `\u788E\u7247 ${shards}/${req}`,
      "#c2410c",
      true
    );
    by += statH + 12;
    const btnH = 44;
    if (unlocked) {
      const canUp = !isMax && shards >= req;
      const py = draw3DButton(ctx, bx, by, bw, btnH, {
        radius: 12,
        topColor: isMax ? "#8d7964" : canUp ? "#fbbf24" : "#6b523e",
        bottomColor: isMax ? "#8d7964" : canUp ? "#f59e0b" : "#6b523e",
        borderColor: "#3d2312",
        borderWidth: 2,
        lipColor: canUp ? "#b45309" : null,
        lipDepth: canUp ? 3 : 0
      });
      ctx.font = `900 12px ${FONT_STACK}`;
      ctx.fillStyle = canUp ? "#2b180c" : "#fde68a";
      ctx.textAlign = "center";
      ctx.fillText(
        isMax ? "\u5DF2\u6EE1\u7EA7" : `\u6D88\u8017 ${req} \u788E\u7247\u5347\u7EA7`,
        bx + bw / 2,
        py + btnH / 2
      );
      if (!isMax) hits.add(bx, by, bw, btnH, () => lobby.handleUpgradeNpc(npcId));
    } else {
      const py = draw3DButton(ctx, bx, by, bw, btnH, {
        radius: 12,
        topColor: "#fbbf24",
        bottomColor: "#f59e0b",
        borderColor: "#3d2312",
        borderWidth: 2,
        lipColor: "#b45309",
        lipDepth: 3
      });
      ctx.font = `900 12px ${FONT_STACK}`;
      ctx.fillStyle = "#2b180c";
      ctx.textAlign = "center";
      ctx.fillText("\u524D\u5F80\u5173\u5361\u8425\u6551", bx + bw / 2, py + btnH / 2);
      hits.add(bx, by, bw, btnH, () => {
        hs.inspectNpc = null;
        hs.showRosterModal = false;
        lobby.handleLaunchGame("normal");
      });
    }
  }
  function renderInspectLandmarkModal(ctx, W, H, hits, lobby) {
    const hs = lobby.homelandState;
    const lm = hs.inspectLandmark;
    if (!lm) return;
    ctx.fillStyle = "rgba(2, 6, 23, 0.8)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      hs.inspectLandmark = null;
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const { mx, my, mw, mh } = computeModalBox(W, H, 326, 286, {
      minMarginX: 16,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
      [0, "#1e293b"],
      [0.5, "#0f172a"],
      [1, "#020617"]
    ]);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(6, 182, 212, 0.16)";
    ctx.strokeStyle = "rgba(34, 211, 238, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(mx + 16, my + 16, 42, 42, 12);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "mapPin", mx + 37, my + 37, 20, "#67e8f9", 2);
    ctx.textAlign = "left";
    ctx.font = `800 15px ${FONT_STACK}`;
    ctx.fillStyle = "#fcd34d";
    ctx.fillText(lm.name, mx + 68, my + 27);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(lm.subtitle, mx + 68, my + 45);
    const cx = mx + mw - 40;
    const cy = my + 14;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(cx, cy, 26, 26, 8);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "close", cx + 13, cy + 13, 14, "#cbd5e1", 2.2);
    hits.add(cx - 4, cy - 4, 34, 34, () => {
      hs.inspectLandmark = null;
    });
    ctx.fillStyle = "rgba(51, 65, 85, 0.8)";
    ctx.fillRect(mx + 16, my + 68, mw - 32, 1);
    ctx.font = `500 11.5px ${FONT_STACK}`;
    const descLines = wrapLines(ctx, lm.description, mw - 52);
    const descH = Math.max(48, descLines.length * 17 + 16);
    ctx.fillStyle = "rgba(2, 6, 23, 0.6)";
    ctx.strokeStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(mx + 16, my + 78, mw - 32, descH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.textAlign = "left";
    descLines.forEach((ln, li) => ctx.fillText(ln, mx + 26, my + 92 + li * 17));
    const infoY = my + 78 + descH + 10;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(mx + 16, infoY, mw - 32, 52, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 10.5px ${FONT_STACK}`;
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("\u89C4\u5212\u73A9\u6CD5", mx + 26, infoY + 17);
    ctx.fillText("\u9884\u671F\u6389\u843D", mx + 26, infoY + 37);
    ctx.textAlign = "right";
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(lm.futureGameplay, mx + mw - 26, infoY + 17, mw - 108);
    ctx.fillStyle = "#fde68a";
    ctx.fillText(lm.previewRewards, mx + mw - 26, infoY + 37, mw - 108);
    const btnY = my + mh - 48;
    const py = draw3DButton(ctx, mx + 16, btnY, mw - 32, 36, {
      radius: 12,
      topColor: "#22d3ee",
      bottomColor: "#0284c7",
      borderColor: "#0b0d14",
      borderWidth: 2,
      lipColor: null,
      lipDepth: 0
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = "#020617";
    ctx.textAlign = "center";
    ctx.fillText("\u63A2\u7D22\u533A\u57DF\u5373\u5C06\u5F00\u653E \xB7 \u656C\u8BF7\u671F\u5F85", mx + mw / 2, py + 18.5);
    hits.add(mx + 16, btnY, mw - 32, 36, () => {
      hs.inspectLandmark = null;
    });
  }
  function renderFeatureUnlockOverlay(ctx, W, H, hits, lobby) {
    const hs = lobby.homelandState;
    const anim = hs.unlockAnim;
    if (!anim) return;
    const save = lobby.save;
    const meta = anim.featureId === "upgrade" ? {
      title: "\u4E0A\u9635\u6B66\u5668",
      subtitle: "\u6B66\u5668\u5E97\u4FEE\u590D\u5B8C\u6BD5 \xB7 \u5F3A\u5316\u5B50\u5F39\u5F00\u653E",
      npcId: save.unlockedNpcs && save.unlockedNpcs[0] || "npc_scout"
    } : FEATURE_UNLOCK_CONFIGS[anim.featureId];
    if (!meta) return;
    if (anim.phase === "POPUP") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.38)";
      ctx.fillRect(0, 0, W, H);
      hits.add(0, 0, W, H, () => {
      });
      const centerY = Math.round(H * 0.46);
      const tileCenterY = centerY - 12;
      ctx.save();
      const rg = ctx.createRadialGradient(W / 2, tileCenterY, 12, W / 2, tileCenterY, 130);
      rg.addColorStop(0, "rgba(253, 224, 71, 0.38)");
      rg.addColorStop(0.55, "rgba(251, 191, 36, 0.12)");
      rg.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(W / 2, tileCenterY, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawOutlinedText(ctx, "\u89E3\u9501\u65B0\u529F\u80FD", W / 2, tileCenterY - 62, {
        font: `800 13px ${FONT_STACK}`,
        fill: "#fde68a",
        stroke: "#0b0d14",
        lineWidth: 3
      });
      const floatY = Math.sin(lobby.animTime * 4) * 3;
      const boxSize = 86;
      const bx = W / 2 - boxSize / 2;
      const by = tileCenterY - boxSize / 2 + floatY;
      ctx.save();
      ctx.shadowColor = "rgba(251, 191, 36, 0.75)";
      ctx.shadowBlur = 24;
      draw3DButton(ctx, bx, by, boxSize, boxSize, {
        radius: 22,
        topColor: "#fcd34d",
        midColor: "#fbbf24",
        bottomColor: "#f97316",
        borderColor: "#3b1e0a",
        borderWidth: 3,
        lipColor: "#78350f",
        lipDepth: 5
      });
      ctx.restore();
      drawFeatureHudIcon(ctx, anim.featureId, W / 2, by + boxSize / 2, 42, "#ffffff");
      const npcBx = W / 2 + boxSize / 2 + 4;
      const npcBy = by + boxSize - 6;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#3b1e0a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(npcBx - 22, npcBy - 22, 44, 44, 13);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawNpcHeadIcon(ctx, meta.npcId, npcBx, npcBy, 36);
      drawOutlinedText(ctx, meta.title, W / 2, by + boxSize + 30, {
        font: `800 24px ${FONT_STACK}`,
        fill: "#fcd34d",
        stroke: "#0b0d14",
        lineWidth: 4
      });
      drawOutlinedText(ctx, meta.subtitle, W / 2, by + boxSize + 54, {
        font: `800 12px ${FONT_STACK}`,
        fill: "#a5f3fc",
        stroke: "#020617",
        lineWidth: 2.8
      });
      return;
    }
    const anchor = hs.hudAnchors && hs.hudAnchors[anim.featureId] || null;
    const targetX = anchor ? anchor.x : Number.isFinite(anim.targetX) ? anim.targetX : W / 2;
    const targetY = anchor ? anchor.y : Number.isFinite(anim.targetY) ? anim.targetY : 80;
    const tRaw = Math.min(1, anim.elapsed / 0.54);
    const easeOut = 1 - Math.pow(1 - tRaw, 3);
    const cx = W / 2 + (targetX - W / 2) * easeOut;
    const cy = H / 2 + (targetY - H / 2) * easeOut;
    const scale = 1.25 + (0.26 - 1.25) * easeOut;
    const alpha = Math.max(0.05, 1 - Math.max(0, (tRaw - 0.12) / 0.88) * 0.92);
    const box = 64;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.shadowColor = "rgba(251, 191, 36, 0.9)";
    ctx.shadowBlur = 24;
    draw3DButton(ctx, -box / 2, -box / 2, box, box, {
      radius: 16,
      topColor: "#fcd34d",
      midColor: "#fbbf24",
      bottomColor: "#f97316",
      borderColor: "#3b1e0a",
      borderWidth: 3,
      lipColor: null,
      lipDepth: 0
    });
    drawFeatureHudIcon(ctx, anim.featureId, 0, 0, 32, "#ffffff");
    ctx.restore();
  }
  function renderComicDialogueBubbleCard(ctx, W, H, hits, opts) {
    const {
      topPillText,
      isPlayerBeat,
      speakerName,
      playerStarterId,
      heroClassId,
      npcId,
      text,
      progressLabel,
      btnLabel,
      isActionBtnGreen,
      safeBottom,
      scrimAlpha = 0.36,
      onAdvance
    } = opts;
    hits.add(0, 0, W, H, () => {
    });
    ctx.fillStyle = `rgba(2, 6, 23, ${scrimAlpha})`;
    ctx.fillRect(0, 0, W, H);
    if (topPillText) {
      ctx.save();
      ctx.font = `800 11.5px ${FONT_STACK}`;
      const pillW = Math.min(W - 28, Math.round(ctx.measureText(topPillText).width + 28));
      const pillX = Math.round((W - pillW) / 2);
      const pillY = Math.round(H * 0.14);
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "rgba(59, 30, 10, 0.92)";
      ctx.strokeStyle = "rgba(252, 211, 77, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(topPillText, W / 2, pillY + 14.5, pillW - 16);
      ctx.restore();
    }
    const cardW = Math.min(392, W - 20);
    const avatarW = 64;
    const gap = 10;
    const bubbleW = cardW - avatarW - gap;
    const lineText = `\u300C${text}\u300D`;
    ctx.font = `800 12.5px ${FONT_STACK}`;
    const lines = wrapLines(ctx, lineText, bubbleW - 28);
    const bubbleH = Math.max(92, lines.length * 19 + 58);
    const groupX = Math.round((W - cardW) / 2);
    const bottomY = Math.round(H - safeBottom - 128);
    const bubbleY = bottomY - bubbleH;
    const avX = isPlayerBeat ? groupX + cardW - avatarW : groupX;
    const avY = bottomY - 82;
    const bubbleX = isPlayerBeat ? groupX : groupX + avatarW + gap;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = makeLinearGradient(
      ctx,
      avX,
      avY,
      avX,
      avY + avatarW,
      isPlayerBeat ? [
        [0, "#bae6fd"],
        [1, "#67e8f9"]
      ] : [
        [0, "#fef3c7"],
        [1, "#fde68a"]
      ]
    );
    ctx.strokeStyle = "#3b1e0a";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(avX, avY, avatarW, avatarW, 16);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (isPlayerBeat) {
      const classAvatar = heroClassId ? getHeroClassAvatarImage(heroClassId) : null;
      if (classAvatar) {
        ctx.drawImage(classAvatar, avX + avatarW / 2 - 28, avY + avatarW / 2 - 28, 56, 56);
      } else {
        drawHeroIcon(ctx, playerStarterId, avX + avatarW / 2, avY + avatarW / 2, 48);
      }
    } else {
      drawNpcHeadIcon(ctx, npcId, avX + avatarW / 2, avY + avatarW / 2, 52);
    }
    ctx.fillStyle = isPlayerBeat ? "#0369a1" : "#3b1e0a";
    ctx.strokeStyle = "#3b1e0a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(avX + 2, avY + avatarW + 4, avatarW - 4, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = isPlayerBeat ? "#ffffff" : "#fde047";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(speakerName, avX + avatarW / 2, avY + avatarW + 12.2, avatarW - 10);
    const bubbleBg = isPlayerBeat ? "#e0f2fe" : "#fffbeb";
    const bubbleTextColor = isPlayerBeat ? "#0c4a6e" : "#3b1e0a";
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = bubbleBg;
    ctx.strokeStyle = "#3b1e0a";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 20);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const tailY = bottomY - 30;
    ctx.save();
    ctx.fillStyle = bubbleBg;
    ctx.strokeStyle = "#3b1e0a";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (isPlayerBeat) {
      ctx.moveTo(bubbleX + bubbleW - 1, tailY - 7);
      ctx.lineTo(bubbleX + bubbleW + 9, tailY);
      ctx.lineTo(bubbleX + bubbleW - 1, tailY + 7);
    } else {
      ctx.moveTo(bubbleX + 1, tailY - 7);
      ctx.lineTo(bubbleX - 9, tailY);
      ctx.lineTo(bubbleX + 1, tailY + 7);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.font = `800 12.5px ${FONT_STACK}`;
    ctx.fillStyle = bubbleTextColor;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    lines.forEach((ln, li) => {
      ctx.fillText(ln, bubbleX + 14, bubbleY + 13 + li * 19);
    });
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = isPlayerBeat ? "rgba(12, 74, 110, 0.65)" : "rgba(59, 30, 10, 0.6)";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(progressLabel, bubbleX + 14, bottomY - 22);
    ctx.font = `800 12px ${FONT_STACK}`;
    const btnW = Math.min(bubbleW - 92, Math.max(92, Math.round(ctx.measureText(btnLabel).width + 26)));
    const btnH = 28;
    const btnX = bubbleX + bubbleW - 12 - btnW;
    const btnY = bottomY - 36;
    const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
      radius: 10,
      topColor: isActionBtnGreen ? "#4ade80" : "#fcd34d",
      bottomColor: isActionBtnGreen ? "#16a34a" : "#f59e0b",
      borderColor: "#3b1e0a",
      borderWidth: 2,
      lipColor: "#3b1e0a",
      lipDepth: 2
    });
    if (isActionBtnGreen) {
      drawOutlinedText(ctx, btnLabel, btnX + btnW / 2, py + btnH / 2 + 0.5, {
        font: `800 11.5px ${FONT_STACK}`,
        stroke: "#14532d",
        lineWidth: 2.5,
        maxWidth: btnW - 10
      });
    } else {
      ctx.font = `800 11.5px ${FONT_STACK}`;
      ctx.fillStyle = "#3b1e0a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btnLabel, btnX + btnW / 2, py + btnH / 2 + 0.5, btnW - 10);
    }
    hits.add(bubbleX, bubbleY, bubbleW, bubbleH, onAdvance);
  }
  function renderHomelandTutorialBubble(ctx, W, H, hits, lobby) {
    const { save } = lobby;
    const hs = lobby.homelandState;
    const phase = save.tutorialStep;
    const isH1 = phase === "HOMELAND_1";
    const isH2 = phase === "HOMELAND_2";
    const unlockedNpcs = save.unlockedNpcs || [];
    const primaryNpc = isH1 ? unlockedNpcs[0] || "npc_scout" : isH2 ? unlockedNpcs[unlockedNpcs.length - 1] || "npc_forager" : unlockedNpcs[0] || "npc_scout";
    const speakerCfg = NPCS[primaryNpc] || NPCS.npc_scout;
    const rescuingHeroClass = save.npcRescuedByHero && save.npcRescuedByHero[primaryNpc] || save.activeHeroClass || "gun";
    const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
    const playerStarterId = save.equippedSlots && save.equippedSlots[0] ? save.equippedSlots[0] : getHeroDefaultWeapon(rescuingHeroClass);
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const dialogueBeats = isH1 ? [
      {
        speaker: "npc",
        text: "\u6069\u4EBA\uFF01\u7EC8\u4E8E\u5E73\u5B89\u56DE\u5230\u5C0F\u9547\u4E86\u2026\u2026\u521A\u521A\u68EE\u6797\u91CC\u7684\u866B\u7FA4\u5DEE\u70B9\u628A\u6211\u5413\u574F\u4E86\uFF01\u4EE5\u540E\u6211\u4F1A\u5728\u54E8\u5854\u548C\u77F3\u9053\u4E0A\u5E2E\u60A8\u76EF\u7740\u5BB6\u56ED\uFF0C\u4EA7\u51FA\u91D1\u5E01\u548C\u8D44\u6E90\u7B49\u60A8\u56DE\u6765\u62FF\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "player",
        text: "\u5927\u5BB6\u90FD\u5E73\u5E73\u5B89\u5B89\u5C31\u597D\uFF01\u524D\u9762\u9547\u91CC\u80AF\u5B9A\u8FD8\u6709\u4E61\u4EB2\u88AB\u56F0\u7740\uFF0C\u6211\u8FD9\u5C31\u6574\u987F\u6218\u8F66\u518D\u51FA\u53D1\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u90A3\u8BF7\u60A8\u52A1\u5FC5\u5E26\u4E0A\u8FD9\u4EF6\u8C22\u793C\uFF01\u6211\u628A\u85CF\u5728\u54E8\u5854\u6697\u683C\u91CC\u7684\u300C\u7EA2\u7EBF\u94F6\u9488\u300D\u548C\u65B0\u6512\u7684\u91D1\u5E01\u6574\u7406\u597D\u4E86\uFF0C\u8BF7\u6069\u4EBA\u6536\u4E0B\uFF01",
        btnLabel: "\u6253\u5F00\u8C22\u793C"
      },
      {
        speaker: "npc",
        text: "\u8FD9\u679A\u94F6\u9488\u80FD\u8FDE\u73AF\u7A7F\u900F\u4E00\u6574\u6392\u602A\u7269\uFF01\u6709\u5B83\u88C5\u5728\u6218\u8F66\u4E0A\uFF0C\u7B2C 2 \u5173\u4E00\u5B9A\u987A\u98CE\u987A\u6C34\uFF0C\u5FEB\u51FA\u53D1\u6551\u56DE\u66F4\u591A\u4F19\u4F34\u5427\uFF01",
        btnLabel: "\u7ACB\u5373\u51FA\u51FB \xB7 \u7B2C 2 \u5173"
      }
    ] : isH2 ? [
      {
        speaker: "npc",
        text: "\u98CE\u8F66\u8857\u53E3\u53C8\u542C\u89C1\u4E61\u4EB2\u7684\u7B11\u58F0\u5566\uFF01\u5927\u5BB6\u5DF2\u7ECF\u628A\u8857\u8FB9\u7684\u644A\u4F4D\u548C\u7089\u7076\u70B9\u4EAE\u4E86\uFF0C\u90FD\u4F1A\u4E56\u4E56\u66FF\u6218\u8F66\u6512\u8865\u7ED9\u5462\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "player",
        text: "\u592A\u597D\u4E86\uFF01\u542C\u8BF4\u524D\u9762\u7B2C 3 \u5173\u51FA\u73B0\u4E86\u4E00\u4E2A\u8EAB\u62AB\u91CD\u7532\u7684\u602A\u5934\u9886\uFF0C\u6211\u5F97\u6293\u7D27\u524D\u53BB\u8FCE\u6218\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u60A8\u5FEB\u7B49\u7B49\uFF01\u8FD9\u662F\u5927\u4F19\u51D1\u51FA\u6765\u7684\u538B\u7BB1\u5E95\u8C22\u793C\u2014\u2014\u300C\u8FDE\u53D1\u8C4C\u8C46\u70AE\u300D\u548C\u5DE1\u903B\u6512\u4E0B\u7684\u91D1\u5E01\uFF0C\u8D76\u7D27\u6536\u597D\uFF01",
        btnLabel: "\u6253\u5F00\u8C22\u793C"
      },
      {
        speaker: "npc",
        text: "\u8C4C\u8C46\u70AE\u53EF\u4EE5\u53CC\u53D1\u5E76\u5C04\u538B\u5236\u602A\u7FA4\uFF01\u5148\u6536\u4E0B\u4E0A\u9635\uFF0C\u6211\u4EEC\u5C31\u5728\u9547\u53E3\u7B49\u60A8\u51EF\u65CB\uFF01",
        btnLabel: "\u7ACB\u5373\u8FCE\u6218 \xB7 \u7B2C 3 \u5173"
      }
    ] : [
      {
        speaker: "npc",
        text: "\u5FEB\u6276\u4F4F\uFF01\u521A\u624D\u7B2C 3 \u5173\u90A3\u5934\u9886\u4E3B\u7684\u786C\u7532\u592A\u90AA\u95E8\u4E86\uFF0C\u8FDE\u7A81\u51FB\u51B2\u649E\u90FD\u8FD9\u4E48\u731B\u2026\u2026\u60A8\u6CA1\u53D7\u4F24\u5427\uFF1F",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "player",
        text: "\u6218\u8F66\u6321\u677F\u88AB\u649E\u788E\u4E86\uFF0C\u73B0\u5728\u7684\u706B\u529B\u8FD8\u7A7F\u4E0D\u900F\u5B83\u7684\u91CD\u7532\u2026\u2026\u5F97\u60F3\u529E\u6CD5\u5F3A\u5316\u6B66\u5668\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u522B\u7070\u5FC3\uFF01\u8D81\u60A8\u4E0D\u5728\u7684\u8FD9\u6BB5\u65F6\u95F4\uFF0C\u6211\u5DF2\u7ECF\u628A\u4E4B\u524D\u7834\u635F\u7684\u6B66\u5668\u5E97\u4FEE\u597D\u4E86\uFF0C\u73B0\u5728\u6211\u80FD\u5E2E\u60A8\u5F3A\u5316\u5B50\u5F39\u4E86\uFF01\u8FD8\u4ECE\u5E9F\u589F\u7FFB\u51FA\u4E86\u6574\u5957\u5B50\u5F39\u788E\u7247\u4E0E\u91D1\u5E01\uFF0C\u5FEB\u6536\u4E0B\u5427\uFF01",
        btnLabel: "\u6536\u4E0B\u5F3A\u5316\u8865\u7ED9"
      },
      {
        speaker: "npc",
        text: "\u6B66\u5668\u5E97\u548C\u5F3A\u5316\u53F0\u90FD\u5DF2\u7ECF\u4FEE\u7F2E\u5B8C\u6BD5\u5566\uFF01\u6211\u73B0\u5728\u5C31\u628A\u300C\u4E0A\u9635\u6B66\u5668\u300D\u7684\u5165\u53E3\u5E2E\u60A8\u653E\u5230\u5DE6\u4E0A\u89D2\uFF0C\u5F85\u4F1A\u5C31\u4E00\u8D77\u5F3A\u5316\u5B50\u5F39\u53BB\u6740\u56DE\u7B2C 3 \u5173\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      }
    ];
    const stepIdx = Math.max(0, Math.min(dialogueBeats.length - 1, hs.tutorialBubbleStep || 0));
    const beat = dialogueBeats[stepIdx];
    const isPlayerBeat = beat.speaker === "player";
    const handleAdvance = () => {
      if (stepIdx === 0 || stepIdx === 1) {
        soundFX.playClick();
        const nextStep = stepIdx + 1;
        hs.tutorialBubbleStep = nextStep;
        lobby.handleTutorialSubStepChange(nextStep);
        return;
      }
      if (stepIdx === 2) {
        soundFX.playChestUnlock();
        hs.awaitingTutorialReward = true;
        lobby.handleTriggerTutorialRewardShowcase(phase, () => {
          hs.awaitingTutorialReward = false;
          hs.tutorialBubbleStep = 3;
          lobby.handleTutorialSubStepChange(3);
        });
        return;
      }
      if (phase === "HOMELAND_3_ENCOURAGE") {
        soundFX.playChestUnlock();
        hs.featureCutscene = {
          featureId: "upgrade",
          stage: "UNLOCK_ANIM",
          bubbleIdx: 0
        };
        hs.unlockAnim = {
          featureId: "upgrade",
          phase: "POPUP",
          elapsed: 0,
          targetX: null,
          targetY: null
        };
        return;
      }
      soundFX.playChestUnlock();
      lobby.handleTutorialHomelandAction(phase);
    };
    renderComicDialogueBubbleCard(ctx, W, H, hits, {
      isPlayerBeat,
      speakerName: isPlayerBeat ? rescuingHeroCfg.name : speakerCfg.name,
      playerStarterId,
      heroClassId: rescuingHeroClass,
      npcId: primaryNpc,
      text: beat.text,
      progressLabel: `${stepIdx + 1} / ${dialogueBeats.length}`,
      btnLabel: beat.btnLabel,
      isActionBtnGreen: stepIdx >= 2,
      safeBottom,
      scrimAlpha: 0.35,
      onAdvance: handleAdvance
    });
  }
  function renderFeatureCutsceneBubble(ctx, W, H, hits, lobby) {
    const { save } = lobby;
    const hs = lobby.homelandState;
    const fc = hs.featureCutscene;
    if (!fc) return;
    const fid = fc.featureId;
    const npcIdForFeature = fid === "upgrade" ? save.unlockedNpcs && save.unlockedNpcs[0] || "npc_scout" : FEATURE_UNLOCK_CONFIGS[fid] && FEATURE_UNLOCK_CONFIGS[fid].npcId || "npc_scout";
    const npcCfg = NPCS[npcIdForFeature] || NPCS.npc_scout;
    const rescuingHeroClass = save.npcRescuedByHero && save.npcRescuedByHero[npcIdForFeature] || save.activeHeroClass || "gun";
    const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
    const playerStarterId = save.equippedSlots && save.equippedSlots[0] ? save.equippedSlots[0] : getHeroDefaultWeapon(rescuingHeroClass);
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const FEATURE_SCRIPTS = {
      upgrade: {
        pre: [
          {
            speaker: "npc",
            text: "\u8D81\u60A8\u4E0D\u5728\u7684\u8FD9\u6BB5\u65F6\u95F4\uFF0C\u6211\u5DF2\u7ECF\u628A\u4E4B\u524D\u7834\u635F\u7684\u6B66\u5668\u5E97\u4FEE\u597D\u4E86\uFF0C\u73B0\u5728\u6211\u80FD\u5E2E\u60A8\u5F3A\u5316\u5B50\u5F39\u4E86\uFF01"
          }
        ],
        post: [
          {
            speaker: "npc",
            text: "\u300C\u4E0A\u9635\u6B66\u5668\u300D\u56FE\u6807\u5DF2\u7ECF\u5728\u5DE6\u4E0A\u89D2\u4EAE\u8D77\u5566\uFF01\u6750\u6599\u5168\u90FD\u5907\u9F50\u4E86\uFF0C\u5FEB\u70B9\u5F00\u5B83\u628A\u5B50\u5F39\u5347\u4E00\u7EA7\u518D\u53BB\u8FCE\u6218\u7B2C 3 \u5173\u5427\uFF01"
          }
        ],
        unlockBtn: "\u70B9\u51FB\u7EE7\u7EED",
        finishBtn: "\u53BB\u5F3A\u5316\u5B50\u5F39\uFF01"
      },
      checkin: {
        pre: [
          {
            speaker: "npc",
            text: "\u591A\u4E8F\u60A8\u628A\u5927\u4F19\u4ECE\u68EE\u6797\u6551\u56DE\u8425\u5730\uFF01\u6211\u521A\u6E05\u70B9\u5B8C\u533B\u7597\u7AD9\u548C\u7CAE\u4ED3\uFF0C\u6BCF\u5929\u90FD\u80FD\u7A33\u5B9A\u62E8\u51FA\u4E00\u4EFD\u8865\u7ED9\u5462\uFF01"
          },
          {
            speaker: "player",
            text: "\u8F9B\u82E6\u4F60\u5566\u300C\u96EA\u68A8\u300D\uFF01\u6709\u56FA\u5B9A\u8865\u7ED9\uFF0C\u540E\u7EED\u63A8\u5173\u4F1A\u8E0F\u5B9E\u5F88\u591A\u3002"
          },
          {
            speaker: "npc",
            text: "\u563B\u563B\uFF0C\u6211\u628A\u7269\u8D44\u90FD\u8BB0\u5728\u4E86\u300C\u4E03\u65E5\u7B7E\u5230\u300D\u672C\u4E0A\uFF0C\u8FD9\u5C31\u5E2E\u60A8\u628A\u5165\u53E3\u5B89\u653E\u597D\uFF01"
          }
        ],
        post: [
          {
            speaker: "npc",
            text: "\u8BFA\uFF0C\u300C\u4E03\u65E5\u7B7E\u5230\u300D\u56FE\u6807\u5DF2\u7ECF\u6302\u5230\u53F3\u4E0A\u89D2\u5566\uFF01\u6BCF\u5929\u70B9\u5F00\u90FD\u80FD\u767D\u9886\u91D1\u5E01\u3001\u94BB\u77F3\u548C\u4F53\u529B\uFF0C\u8BB0\u5F97\u5E38\u6765\u54E6\uFF01"
          }
        ],
        unlockBtn: "\u70B9\u51FB\u7EE7\u7EED",
        finishBtn: "\u53BB\u770B\u770B\u7B7E\u5230\u793C\uFF01"
      },
      shop: {
        pre: [
          {
            speaker: "npc",
            text: "\u54C7\uFF0C\u9547\u4E0A\u603B\u7B97\u6062\u590D\u751F\u6C14\u4E86\uFF01\u6211\u4E00\u8DEF\u628A\u62A2\u6551\u51FA\u6765\u7684\u5B9D\u7BB1\u3001\u5B9D\u77F3\u548C\u8D27\u67B6\u90FD\u64E6\u5F97\u4EAE\u6676\u6676\u7684\uFF01"
          },
          {
            speaker: "player",
            text: "\u592A\u53CA\u65F6\u4E86\u300C\u8D1D\u62C9\u300D\uFF01\u5927\u5BB6\u6B63\u597D\u6025\u9700\u6B66\u5668\u788E\u7247\u548C\u989D\u5916\u8865\u7ED9\u5462\uFF01"
          },
          {
            speaker: "npc",
            text: "\u672C\u59D1\u5A18\u7684\u300C\u73CD\u5B9D\u5546\u5E97\u300D\u6B63\u5F0F\u5F00\u5F20\uFF01\u6211\u8FD9\u5C31\u628A\u5546\u94FA\u62DB\u724C\u6302\u8D77\u6765\uFF01"
          }
        ],
        post: [
          {
            speaker: "npc",
            text: "\u5546\u94FA\u56FE\u6807\u5DF2\u5728\u5DE6\u4E0A\u89D2\u4EAE\u8D77\u5566\uFF01\u91CC\u9762\u6709\u666E\u901A\u5B9D\u7BB1\u3001\u53F2\u8BD7\u5B9D\u7BB1\u548C\u6BCF\u65E5\u7279\u60E0\uFF0C\u5FEB\u53BB\u901B\u901B\u6311\u597D\u8D27\u5427\uFF01"
          }
        ],
        unlockBtn: "\u70B9\u51FB\u7EE7\u7EED",
        finishBtn: "\u901B\u901B\u73CD\u5B9D\u5546\u5E97\uFF01"
      }
    };
    const script = FEATURE_SCRIPTS[fid] || FEATURE_SCRIPTS.checkin;
    const isPre = fc.stage === "PRE_BUBBLE";
    const list = isPre ? script.pre : script.post;
    const idx = Math.min(fc.bubbleIdx || 0, list.length - 1);
    const beat = list[idx];
    const isLast = idx >= list.length - 1;
    const isPlayerBeat = beat.speaker === "player";
    const handleAdvance = () => {
      if (!isLast) {
        soundFX.playClick();
        hs.featureCutscene = {
          featureId: fid,
          stage: fc.stage,
          bubbleIdx: idx + 1
        };
        return;
      }
      if (isPre) {
        soundFX.playChestUnlock();
        hs.featureCutscene = {
          featureId: fid,
          stage: "UNLOCK_ANIM",
          bubbleIdx: 0
        };
        hs.unlockAnim = {
          featureId: fid,
          phase: "POPUP",
          elapsed: 0,
          targetX: null,
          targetY: null
        };
        return;
      }
      soundFX.playClick();
      hs.featureCutscene = null;
      if (fid === "upgrade") {
        lobby.handleTutorialHomelandAction("HOMELAND_3_ENCOURAGE");
      } else {
        lobby.handleCompleteFeatureUnlock(fid);
      }
    };
    renderComicDialogueBubbleCard(ctx, W, H, hits, {
      isPlayerBeat,
      speakerName: isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name,
      playerStarterId,
      heroClassId: rescuingHeroClass,
      npcId: npcIdForFeature,
      text: beat.text,
      progressLabel: `${isPre ? "\u5F52\u4E61\u5BF9\u8BDD" : "\u6307\u5F15\u8BF4\u660E"} \xB7 ${idx + 1}/${list.length}`,
      btnLabel: isLast ? isPre ? script.unlockBtn : script.finishBtn : "\u70B9\u51FB\u7EE7\u7EED",
      isActionBtnGreen: isLast,
      safeBottom,
      scrimAlpha: 0.35,
      onAdvance: handleAdvance
    });
  }
  function renderNpcWelcomeCutsceneBubble(ctx, W, H, hits, lobby) {
    const { save } = lobby;
    const hs = lobby.homelandState;
    const wc = hs.npcWelcomeCutscene;
    if (!wc) return;
    const npcId = wc.npcId;
    const npcCfg = NPCS[npcId] || NPCS.npc_scout;
    const rescuingHeroClass = save.npcRescuedByHero && save.npcRescuedByHero[npcId] || save.activeHeroClass || "gun";
    const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
    const playerStarterId = save.equippedSlots && save.equippedSlots[0] ? save.equippedSlots[0] : getHeroDefaultWeapon(rescuingHeroClass);
    const list = NPC_WELCOME_DIALOGUES[npcId] || NPC_WELCOME_DIALOGUES.npc_scout;
    const idx = Math.min(wc.bubbleIdx || 0, list.length - 1);
    const beat = list[idx];
    const isLast = idx >= list.length - 1;
    const isPlayerBeat = beat.speaker === "player";
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const handleAdvance = () => {
      if (!isLast) {
        soundFX.playClick();
        hs.npcWelcomeCutscene = {
          npcId,
          bubbleIdx: idx + 1
        };
        return;
      }
      soundFX.playChestUnlock();
      hs.npcWelcomeCutscene = null;
      lobby.handleCompleteNpcWelcome(npcId);
    };
    renderComicDialogueBubbleCard(ctx, W, H, hits, {
      topPillText: `\u65B0\u4F19\u4F34\u52A0\u5165\u5BB6\u56ED \xB7 ${npcCfg.name}\uFF08${npcCfg.title}\uFF09`,
      isPlayerBeat,
      speakerName: isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name,
      playerStarterId,
      heroClassId: rescuingHeroClass,
      npcId,
      text: beat.text,
      progressLabel: `\u4F19\u4F34\u5F52\u4E61 \xB7 ${idx + 1}/${list.length}`,
      btnLabel: isLast ? "\u6B22\u8FCE\u56DE\u5BB6\uFF01" : "\u70B9\u51FB\u7EE7\u7EED",
      isActionBtnGreen: isLast,
      safeBottom,
      scrimAlpha: 0.38,
      onAdvance: handleAdvance
    });
  }
  function renderEarlyStageHeroEncourageBubble(ctx, W, H, hits, lobby) {
    const { save } = lobby;
    const hs = lobby.homelandState;
    const isStage1 = save.tutorialStep === "STAGE_1";
    const stageNum = isStage1 ? 1 : 2;
    const activeHeroClassId = save.activeHeroClass || "gun";
    const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
    const fallbackWeaponId = save.equippedSlots && save.equippedSlots[0] || getHeroDefaultWeapon(activeHeroClassId);
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const encourageBeats = isStage1 ? [
      {
        text: "\u6307\u6325\u5B98\uFF0C\u522B\u6C14\u9981\uFF01\u521A\u624D\u7B2C 1 \u5173\u7684\u866B\u7FA4\u53EA\u662F\u7A81\u7136\u88AD\u6765\u6253\u4E86\u4E2A\u63AA\u624B\u4E0D\u53CA\uFF0C\u5148\u56DE\u5230\u5BB6\u56ED\u5598\u53E3\u6C14\uFF0C\u6211\u4E00\u76F4\u90FD\u5728\u60A8\u8EAB\u8FB9\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        text: "\u5DE6\u53F3\u6ED1\u52A8\u6218\u8F66\u7075\u6D3B\u8D70\u4F4D\uFF0C\u4F18\u5148\u628A\u706B\u529B\u96C6\u4E2D\u5728\u602A\u7269\u6700\u5BC6\u96C6\u7684\u4E00\u4FA7\u5E76\u51FB\u788E\u8865\u7ED9\u6728\u7BB1\uFF0C\u6211\u4EEC\u5F88\u5FEB\u5C31\u80FD\u51B2\u7834\u9632\u7EBF\u6551\u56DE\u6751\u6C11\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        text: "\u6218\u8F66\u548C\u5F39\u836F\u6211\u5DF2\u7ECF\u66FF\u60A8\u91CD\u65B0\u6821\u51C6\u5B8C\u6BD5\u5566\uFF01\u51C6\u5907\u597D\u4E86\u5C31\u70B9\u51FB\u300C\u7EE7\u7EED\u95EF\u5173\u300D\uFF0C\u8FD9\u6B21\u6211\u4EEC\u4E00\u5B9A\u62FF\u4E0B\u7B2C 1 \u5173\uFF01",
        btnLabel: `\u7EE7\u7EED\u95EF\u5173 \xB7 \u7B2C ${stageNum} \u5173`
      }
    ] : [
      {
        text: "\u8F9B\u82E6\u5566\u6307\u6325\u5B98\uFF01\u7B2C 2 \u5173\u7684\u602A\u6F6E\u6BD4\u4E4B\u524D\u66F4\u5BC6\u96C6\u4E00\u4E9B\uFF0C\u56DE\u8425\u5730\u4F11\u6574\u7247\u523B\u8C03\u6574\u597D\u72B6\u6001\uFF0C\u6211\u4EEC\u968F\u65F6\u90FD\u80FD\u518D\u51FA\u53D1\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        text: "\u522B\u5FD8\u4E86\u6211\u4EEC\u73B0\u5728\u5DF2\u6709\u300C\u5F3A\u5149\u624B\u7535\u7B52\u300D\u534F\u540C\u5F00\u706B\uFF0C\u8BB0\u5F97\u591A\u7528\u6218\u8F66\u6B63\u9762\u8FCE\u654C\uFF0C\u8BA9\u6247\u5F62\u5149\u675F\u6A2A\u626B\u6210\u7FA4\u602A\u7269\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        text: "\u300C\u963F\u6728\u300D\u4E5F\u5728\u8425\u5730\u540E\u65B9\u4E3A\u6211\u4EEC\u52A0\u6CB9\u6253\u6C14\u5462\uFF01\u70B9\u51FB\u300C\u7EE7\u7EED\u95EF\u5173\u300D\uFF0C\u4E00\u8D77\u7A81\u7834\u7B2C 2 \u5173\u5427\uFF01",
        btnLabel: `\u7EE7\u7EED\u95EF\u5173 \xB7 \u7B2C ${stageNum} \u5173`
      }
    ];
    const idx = Math.min(hs.earlyEncourageBeat || 0, encourageBeats.length - 1);
    const beat = encourageBeats[idx] || encourageBeats[0];
    const isLastBeat = idx >= encourageBeats.length - 1;
    const handleAdvanceEncourage = () => {
      if (!isLastBeat) {
        soundFX.playClick();
        hs.earlyEncourageBeat = Math.min(2, idx + 1);
        return;
      }
      soundFX.playChestUnlock();
      hs.earlyEncourageDismissed = true;
      lobby.handleLaunchGame("normal");
    };
    renderComicDialogueBubbleCard(ctx, W, H, hits, {
      isPlayerBeat: true,
      speakerName: heroCfg.name,
      playerStarterId: fallbackWeaponId,
      heroClassId: activeHeroClassId,
      npcId: "npc_scout",
      text: beat.text,
      progressLabel: `${idx + 1} / ${encourageBeats.length}`,
      btnLabel: beat.btnLabel,
      isActionBtnGreen: isLastBeat,
      safeBottom,
      scrimAlpha: 0.42,
      onAdvance: handleAdvanceEncourage
    });
  }
  function renderStage5GuideDialogueBubble(ctx, W, H, hits, lobby) {
    const { save } = lobby;
    const hs = lobby.homelandState;
    const stage5Phase = save.stage5FailGuidePhase || "NONE";
    const stage5GuideNpcId = (save.unlockedNpcs || []).includes("npc_tinker") ? "npc_tinker" : (save.unlockedNpcs || [])[0] || "npc_scout";
    const npcCfg = NPCS[stage5GuideNpcId] || NPCS.npc_scout;
    const activeHeroClassId = save.activeHeroClass || "gun";
    const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
    const fallbackWeaponId = save.equippedSlots && save.equippedSlots[0] || getHeroDefaultWeapon(activeHeroClassId);
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const stage5Beats = stage5Phase === "PRE_UPGRADE_DIALOGUE" ? [
      {
        speaker: "npc",
        text: `\u6307\u6325\u5B98\u3001${heroCfg.name}\uFF0C\u4F60\u4EEC\u5E73\u5B89\u64A4\u56DE\u6765\u4E86\uFF01\u7B2C 5 \u5173\u7684\u300C\u8702\u738B\u67F4\u72AC\u9886\u4E3B\u300D\u62A4\u7532\u539A\u5B9E\u3001\u653B\u52BF\u51F6\u731B\uFF0C\u786C\u62FC\u786E\u5B9E\u592A\u5403\u4E8F\u4E86\u3002`,
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "player",
        text: "\u786E\u5B9E\u5982\u6B64\uFF01\u4E0D\u8FC7\u6211\u521A\u6838\u5BF9\u4E86\u8425\u5730\u5E93\u5B58\uFF0C\u54B1\u4EEC\u624B\u5934\u7684\u91D1\u5E01\u548C\u5F3A\u5316\u6750\u6599\u8DB3\u591F\u8BA9\u5F53\u524D\u51FA\u6218\u82F1\u96C4\u4E0E\u88C5\u5907\u518D\u63D0\u5347\u4E00\u622A\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u90A3\u6B63\u597D\uFF01\u5148\u53BB\u300C\u82F1\u96C4\u51FA\u9635\u300D\u628A\u5F53\u524D\u51FA\u6218\u82F1\u96C4\u4E0E\u6240\u6709\u5E26\u7EA2\u70B9\u6B66\u5668\u5F3A\u5316\u5168\u90E8\u70B9\u6EE1\uFF0C\u7B51\u7262\u6218\u529B\u540E\u54B1\u4EEC\u518D\u8C08\u4E0B\u4E00\u6B65\uFF01",
        btnLabel: "\u524D\u5F80\u5B8C\u6210\u5F3A\u5316"
      }
    ] : stage5Phase === "POST_UPGRADE_DIALOGUE" ? [
      {
        speaker: "npc",
        text: "\u592A\u68D2\u4E86\uFF01\u5F53\u524D\u51FA\u6218\u82F1\u96C4\u548C\u80FD\u5F3A\u5316\u7684\u6B66\u5668\u90FD\u5DF2\u7ECF\u9524\u70BC\u5230\u4F4D\uFF0C\u8FD9\u80A1\u706B\u529B\u63D0\u5347\u7B80\u76F4\u8131\u80CE\u6362\u9AA8\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "player",
        text: "\u4E0D\u4EC5\u6B66\u5668\u5A01\u529B\u5927\u6DA8\uFF0C\u9632\u7EBF\u8010\u4E45\u4E5F\u5145\u5B9E\u4E86\u8BB8\u591A\uFF01\u73B0\u5728\u518D\u78B0\u4E0A\u7B2C 5 \u5173\u7684\u300C\u8702\u738B\u67F4\u72AC\u9886\u4E3B\u300D\uFF0C\u6211\u4EEC\u4E00\u5B9A\u80FD\u7A33\u7A33\u538B\u5236\u5B83\uFF01",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u6211\u5DF2\u5728\u300C\u51FA\u51FB\u300D\u6309\u94AE\u65C1\u4E3A\u60A8\u505A\u597D\u6807\u8BB0\u5566\uFF01\u968F\u65F6\u51C6\u5907\u597D\u4E86\u5C31\u53EF\u4EE5\u51FA\u6218\u7B2C 5 \u5173\uFF0C\u6216\u8005\u5148\u5728\u5BB6\u56ED\u8F6C\u8F6C\uFF0C\u5168\u51ED\u6307\u6325\u5B98\u51B3\u5B9A\uFF01",
        btnLabel: "\u7ED3\u675F\u5BF9\u8BDD"
      }
    ] : [
      {
        speaker: "npc",
        text: "\u6307\u6325\u5B98\u8F9B\u82E6\u4E86\uFF01\u7B2C 5 \u5173\u7684\u300C\u8702\u738B\u67F4\u72AC\u9886\u4E3B\u300D\u786E\u5B9E\u5F88\u5F3A\uFF0C\u6211\u67E5\u8FC7\u5DE5\u574A\u5E93\u5B58\uFF0C\u76EE\u524D\u6682\u65F6\u6CA1\u6709\u53EF\u5F3A\u5316\u7684\u51FA\u6218\u82F1\u96C4\u6216\u6B66\u5668\u4E86\u3002",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u5EFA\u8BAE\u60A8\u591A\u53BB\u6311\u6218\u524D\u9762\u5DF2\u89E3\u9501\u7684\u5173\u5361\uFF0C\u591A\u6536\u96C6\u4E00\u4E9B\u91D1\u5E01\u3001\u7CBE\u94C1\u96F6\u4EF6\u4E0E\u79D8\u94F6\u6838\u5FC3\uFF0C\u9010\u6B65\u628A\u81EA\u8EAB\u548C\u6B66\u5668\u7B49\u7EA7\u517B\u8D77\u6765\u3002",
        btnLabel: "\u70B9\u51FB\u7EE7\u7EED"
      },
      {
        speaker: "npc",
        text: "\u7B49\u6512\u591F\u6750\u6599\u5B8C\u6210\u5347\u7EA7\u5F3A\u5316\uFF0C\u518D\u53BB\u6311\u6218\u7B2C 5 \u5173 Boss \u5C31\u80FD\u987A\u5229\u653B\u514B\u5566\uFF01\u968F\u65F6\u6311\u559C\u6B22\u7684\u5173\u5361\u51FA\u53D1\u79EF\u6512\u8D44\u6E90\u5427\uFF01",
        btnLabel: "\u77E5\u9053\u4E86"
      }
    ];
    const idx = Math.min(hs.stage5DialogueBeat || 0, stage5Beats.length - 1);
    const beat = stage5Beats[idx] || stage5Beats[0];
    const isLastBeat = idx >= stage5Beats.length - 1;
    const isPlayerBeat = beat.speaker === "player";
    const bannerLabel = stage5Phase === "PRE_UPGRADE_DIALOGUE" ? `\u6218\u540E\u6574\u5907 \xB7 ${npcCfg.name} \xD7 ${heroCfg.name}` : stage5Phase === "POST_UPGRADE_DIALOGUE" ? `\u5F3A\u5316\u8FBE\u6210 \xB7 ${npcCfg.name} \xD7 ${heroCfg.name}` : `\u5DE5\u574A\u5EFA\u8BAE \xB7 ${npcCfg.name}`;
    const handleAdvanceStage5Dialogue = () => {
      if (!isLastBeat) {
        soundFX.playClick();
        hs.stage5DialogueBeat = Math.min(2, idx + 1);
        return;
      }
      soundFX.playChestUnlock();
      if (stage5Phase === "PRE_UPGRADE_DIALOGUE") {
        lobby.handleStage5GuideAction("GUIDING_UPGRADES");
      } else if (stage5Phase === "POST_UPGRADE_DIALOGUE") {
        lobby.handleStage5GuideAction("READY_TO_CHALLENGE", { clearPending: true });
      } else {
        lobby.handleStage5GuideAction("COMPLETED", { clearPending: true });
      }
    };
    renderComicDialogueBubbleCard(ctx, W, H, hits, {
      topPillText: bannerLabel,
      isPlayerBeat,
      speakerName: isPlayerBeat ? heroCfg.name : npcCfg.name,
      playerStarterId: fallbackWeaponId,
      heroClassId: activeHeroClassId,
      npcId: stage5GuideNpcId,
      text: beat.text,
      progressLabel: `${idx + 1} / ${stage5Beats.length}`,
      btnLabel: beat.btnLabel,
      isActionBtnGreen: isLastBeat,
      safeBottom,
      scrimAlpha: 0.42,
      onAdvance: handleAdvanceStage5Dialogue
    });
  }

  // src/unified/screens/lobbyModals.js
  function renderLobbyModals(ctx, W, H, hits, lobby) {
    const { save, todayKey } = lobby;
    const modalKey = `${lobby.modal || ""}:${lobby.selectedHeroInspect || ""}:${Boolean(lobby.rewardShowcase)}`;
    if (lobby._lastModalKey !== modalKey) {
      lobby._lastModalKey = modalKey;
      if (lobby.heroInspectScroll) lobby.heroInspectScroll.offset = 0;
      if (lobby.helpModalScroll) lobby.helpModalScroll.offset = 0;
      if (lobby.rewardScroll) lobby.rewardScroll.offset = 0;
    }
    if (lobby.selectedHeroInspect) {
      renderHeroInspectModal(ctx, W, H, hits, lobby);
    }
    if (lobby.modal && lobby.modal !== "NONE" && lobby.modal !== "HERO_CLASS") {
      renderUtilityModal(ctx, W, H, hits, lobby);
    }
    if (lobby.modal === "HERO_CLASS") {
      renderHeroClassModal(ctx, W, H, hits, lobby);
    }
    if (lobby.activeTab === "IDLE") {
      renderHomelandModals(ctx, W, H, hits, lobby);
    }
    if (lobby.pendingDiamondPack) {
      renderDiamondConfirmModal(ctx, W, H, hits, lobby);
    }
    if (ADS_ENABLED && lobby.pendingAdAction) {
      renderAdModal(ctx, W, H, hits, lobby);
    }
    if (lobby.rewardShowcase) {
      renderRewardShowcaseModal(ctx, W, H, hits, lobby);
    }
    if (lobby.toastMsg && lobby.toastTimer > 0) {
      const { minTop } = getLobbyModalBounds(W, H, lobby);
      ctx.save();
      ctx.font = `700 12px ${FONT_STACK}`;
      const tw = Math.min(W - 36, Math.max(140, ctx.measureText(lobby.toastMsg).width + 32));
      const tx = (W - tw) / 2;
      const ty = minTop + 2;
      ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lobby.toastMsg, W / 2, ty + 17, tw - 16);
      ctx.restore();
    }
  }
  function renderHeroClassModal(ctx, W, H, hits, lobby) {
    var _a;
    const { save } = lobby;
    const classId = HERO_CLASS_ORDER.includes(lobby.classModalClass) ? lobby.classModalClass : save.activeHeroClass || "gun";
    const cfg = HERO_CLASSES[classId];
    const unlockedClasses = save.unlockedHeroClasses || ["gun"];
    const classLv = save.heroCharacterLevels && save.heroCharacterLevels[classId] || 1;
    const classBt = save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId] || 0;
    const loadout = getHeroActiveLoadout(save);
    const maxSlots = getHeroMaxSlotCount(save);
    const defaultWeapon = getHeroDefaultWeapon(classId);
    const stats = getHeroCombatStats(
      classId,
      classLv,
      classBt,
      loadout,
      save.heroLevels || {},
      save.weaponBreakthroughs || {}
    );
    const atWall = classLv >= getHeroMaxLevelForBreakthrough(classBt) && classLv < MAX_HERO_LEVEL && classBt < 3;
    const upCost = atWall ? getHeroBreakthroughCost(classId, classBt) : getHeroUpgradeCost(classId, classLv);
    ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      lobby.modal = "NONE";
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const desiredH = Math.min(606, Math.max(420, maxBot - minTop - 8));
    const { mx, my, mw, mh } = computeModalBox(W, H, Math.min(390, W - 20), desiredH, {
      minMarginX: 10,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.clip();
    const stageBg = getImage(GAME_IMAGES2.armoryStageBackdrop);
    if (stageBg) {
      ctx.globalAlpha = 0.5;
      drawCoverImage(ctx, stageBg, mx, my, mw, mh, 1.02);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
      [0, "rgba(30, 41, 59, 0.84)"],
      [1, "rgba(15, 23, 42, 0.94)"]
    ]);
    ctx.fillRect(mx, my, mw, mh);
    ctx.restore();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.stroke();
    drawOutlinedText(ctx, "\u82F1\u96C4\u51FA\u9635 \xB7 \u804C\u4E1A\u4E0E\u914D\u88C5", mx + mw / 2, my + 24, {
      font: `800 15px ${FONT_STACK}`,
      fill: "#fcd34d"
    });
    const closeX = mx + mw - 34;
    hits.add(closeX - 14, my + 10, 28, 28, () => {
      lobby.modal = "NONE";
    });
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(closeX - 13, my + 11, 26, 26, 8);
    ctx.fill();
    drawOutlinedText(ctx, "\xD7", closeX, my + 24, { font: `800 17px ${FONT_NUM}` });
    const tabY = my + 48;
    const tabW = (mw - 32 - 18) / 4;
    HERO_CLASS_ORDER.forEach((cid, idx) => {
      const c = HERO_CLASSES[cid];
      const isUnlocked = unlockedClasses.includes(cid);
      const isActive = cid === classId;
      const tx = mx + 16 + idx * (tabW + 6);
      const ty = tabY;
      draw3DButton(ctx, tx, ty, tabW, 38, {
        radius: 10,
        topColor: isActive ? "#fde047" : isUnlocked ? "#64748b" : "#334155",
        midColor: isActive ? "#fbbf24" : isUnlocked ? "#475569" : "#1e293b",
        bottomColor: isActive ? "#f59e0b" : isUnlocked ? "#334155" : "#0f172a",
        lipDepth: 2
      });
      const tabAvatar = getHeroClassAvatarImage(cid);
      if (tabAvatar) drawCoverImage(ctx, tabAvatar, tx + 4, ty + 9, 20, 20);
      drawOutlinedText(ctx, c.name, tx + tabW / 2 + 8, ty + 14, {
        font: `800 12px ${FONT_STACK}`,
        fill: isUnlocked ? "#ffffff" : "#94a3b8",
        lineWidth: 2.5
      });
      drawOutlinedText(
        ctx,
        isUnlocked ? `Lv.${save.heroCharacterLevels && save.heroCharacterLevels[cid] || 1}` : `${c.unlockStage}\u5173`,
        tx + tabW / 2 + 8,
        ty + 30,
        { font: `700 10px ${FONT_NUM}`, fill: isUnlocked ? "#fef08a" : "#64748b", lineWidth: 2 }
      );
      hits.add(tx, ty, tabW, 38, () => {
        var _a2;
        soundFX.playClick();
        lobby.classModalClass = cid;
        lobby.classModalPage = 0;
        lobby.classSlotIdx = 0;
        if (isUnlocked) (_a2 = lobby.handleSwitchHeroClass) == null ? void 0 : _a2.call(lobby, cid);
      });
    });
    const sumY = tabY + 48;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx + 16, sumY, mw - 32, 92, 12);
    ctx.clip();
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.fillRect(mx + 16, sumY, mw - 32, 92);
    const woodPanel = getImage(GAME_IMAGES2.uiWoodFramePanel);
    if (woodPanel) {
      ctx.globalAlpha = 0.16;
      drawCoverImage(ctx, woodPanel, mx + 16, sumY, mw - 32, 92);
      ctx.globalAlpha = 1;
    }
    const poseImg = getHeroClassPoseImage(classId);
    if (poseImg) {
      const poseW = Math.min(mw * 0.42, 150);
      drawCoverImage(ctx, poseImg, mx + mw - 16 - poseW, sumY, poseW, 92);
      const fade = ctx.createLinearGradient(mx + mw - 16 - poseW - 36, 0, mx + mw - 16 - poseW, 0);
      fade.addColorStop(0, "rgba(15, 23, 42, 1)");
      fade.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = fade;
      ctx.fillRect(mx + mw - 16 - poseW - 36, sumY, 36, 92);
    }
    ctx.restore();
    ctx.strokeStyle = cfg.accentColor || "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx + 16, sumY, mw - 32, 92, 12);
    ctx.stroke();
    drawOutlinedText(ctx, `${cfg.title}`, mx + 28, sumY + 18, {
      font: `800 13px ${FONT_STACK}`,
      fill: "#e2e8f0",
      align: "left",
      maxWidth: mw - 165
    });
    ctx.font = `600 10px ${FONT_STACK}`;
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "left";
    const desc = wrapLines(ctx, cfg.description, mw - 170).slice(0, 3);
    desc.forEach((line, i) => ctx.fillText(line, mx + 28, sumY + 36 + i * 14));
    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = "#fcd34d";
    ctx.fillText(
      `\u6218\u529B ${stats.combatPower}  \u653B\u51FB ${stats.atk}  \u8010\u4E45 ${stats.hp}`,
      mx + 28,
      sumY + 84,
      mw - 170
    );
    const btnY = sumY + 100;
    const btnW = mw - 32;
    const enough = (((_a = save.materials) == null ? void 0 : _a[upCost.tier]) || 0) >= upCost.amount && save.coins >= upCost.coins;
    draw3DButton(ctx, mx + 16, btnY, btnW, 34, {
      radius: 11,
      topColor: enough ? "#fde047" : "#64748b",
      midColor: enough ? "#fbbf24" : "#475569",
      bottomColor: enough ? "#f59e0b" : "#334155",
      lipDepth: 3
    });
    drawOutlinedText(
      ctx,
      atWall ? `\u6781\u9650\u7A81\u7834 ${classBt}\u2192${classBt + 1} \xB7 ${MATERIAL_TIERS[upCost.tier].shortName}\xD7${upCost.amount} / ${upCost.coins}\u91D1\u5E01` : `\u5347\u7EA7 Lv.${classLv}\u2192${classLv + 1} \xB7 ${MATERIAL_TIERS[upCost.tier].shortName}\xD7${upCost.amount} / ${upCost.coins}\u91D1\u5E01`,
      mx + mw / 2,
      btnY + 17,
      { font: `800 12px ${FONT_STACK}` }
    );
    hits.add(mx + 16, btnY, btnW, 34, () => {
      var _a2;
      return (_a2 = lobby.handleUpgradeHeroClass) == null ? void 0 : _a2.call(lobby, classId);
    });
    const slotLabelY = btnY + 48;
    drawOutlinedText(ctx, `\u88C5\u5907\u69FD\uFF08${maxSlots}/4\uFF09\xB7 \u70B9\u51FB\u9009\u4E2D\u540E\u4ECE\u4E0B\u65B9\u9009\u62E9\u6B66\u5668`, mx + 22, slotLabelY, {
      font: `700 11px ${FONT_STACK}`,
      fill: "#cbd5e1",
      align: "left"
    });
    const slotY = slotLabelY + 10;
    const slotW = (mw - 32 - 18) / 4;
    for (let i = 0; i < 4; i++) {
      const sx = mx + 16 + i * (slotW + 6);
      const wid = loadout[i];
      const locked = i >= maxSlots;
      const selected = i === (lobby.classSlotIdx || 0);
      draw3DButton(ctx, sx, slotY, slotW, 62, {
        radius: 10,
        topColor: selected ? "#fde047" : locked ? "#334155" : "#64748b",
        midColor: selected ? "#fbbf24" : locked ? "#1e293b" : "#475569",
        bottomColor: selected ? "#f59e0b" : locked ? "#0f172a" : "#334155",
        lipDepth: 2
      });
      if (locked) {
        drawOutlinedText(ctx, i === 2 ? "4\u5173/\u7834I" : "6\u5173/\u7834II", sx + slotW / 2, slotY + 31, {
          font: `700 10px ${FONT_NUM}`,
          fill: "#94a3b8"
        });
      } else if (wid && HEROES[wid]) {
        drawHeroIcon(ctx, wid, sx + slotW / 2, slotY + 25, 30);
        drawOutlinedText(ctx, HEROES[wid].name, sx + slotW / 2, slotY + 51, {
          font: `700 10px ${FONT_STACK}`,
          lineWidth: 2
        });
      } else {
        drawOutlinedText(ctx, "\u7A7A", sx + slotW / 2, slotY + 31, {
          font: `800 12px ${FONT_STACK}`,
          fill: "#cbd5e1"
        });
      }
      hits.add(sx, slotY, slotW, 62, () => {
        soundFX.playClick();
        lobby.classSlotIdx = i;
        if (wid && HEROES[wid]) {
          lobby.selectedHeroInspect = wid;
          lobby.modal = "NONE";
        }
      });
    }
    const owned = EQUIPPABLE_WEAPON_ORDER.filter((id) => (save.unlockedHeroes || []).includes(id));
    const page = Math.max(0, lobby.classModalPage || 0);
    const perPage = 8;
    const pageCount = Math.max(1, Math.ceil(owned.length / perPage));
    const listY = slotY + 72;
    const rowH = 34;
    const colW = (mw - 32 - 8) / 2;
    owned.slice(page * perPage, page * perPage + perPage).forEach((wid, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = mx + 16 + col * (colW + 8);
      const by = listY + row * rowH;
      const equippedIdx = loadout.indexOf(wid);
      ctx.fillStyle = equippedIdx >= 0 ? "rgba(251, 191, 36, 0.18)" : "rgba(15, 23, 42, 0.65)";
      ctx.strokeStyle = equippedIdx >= 0 ? "#fbbf24" : "#334155";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, colW, 30, 8);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, wid, bx + 17, by + 15, 22);
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = equippedIdx >= 0 ? "#fde68a" : "#e2e8f0";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `${HEROES[wid].name}${equippedIdx >= 0 ? ` \xB7 ${equippedIdx + 1}\u53F7` : ""}`,
        bx + 32,
        by + 15,
        colW - 38
      );
      hits.add(bx, by, colW, 30, () => {
        var _a2;
        return (_a2 = lobby.handleEquipClassWeapon) == null ? void 0 : _a2.call(lobby, wid, lobby.classSlotIdx || 0);
      });
    });
    if (owned.length === 0) {
      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText("\u6682\u65E0\u53EF\u88C5\u5907\u6B66\u5668\uFF0C\u901A\u5173\u6216\u5F00\u7BB1\u89E3\u9501\u540E\u518D\u6765\u914D\u7F6E", mx + mw / 2, listY + 20);
    }
    const pageY = listY + perPage / 2 * rowH + 6;
    drawOutlinedText(ctx, `${page + 1}/${pageCount}`, mx + mw / 2, pageY + 10, {
      font: `800 11px ${FONT_NUM}`,
      fill: "#fcd34d"
    });
    hits.add(mx + 28, pageY, 42, 22, () => {
      lobby.classModalPage = Math.max(0, page - 1);
    });
    drawOutlinedText(ctx, "\u4E0A\u4E00\u9875", mx + 49, pageY + 11, { font: `700 10px ${FONT_STACK}`, fill: "#cbd5e1" });
    hits.add(mx + mw - 70, pageY, 42, 22, () => {
      lobby.classModalPage = Math.min(pageCount - 1, page + 1);
    });
    drawOutlinedText(ctx, "\u4E0B\u4E00\u9875", mx + mw - 49, pageY + 11, { font: `700 10px ${FONT_STACK}`, fill: "#cbd5e1" });
    drawOutlinedText(
      ctx,
      `\u5F53\u524D\u82F1\u96C4\u9ED8\u8BA4\u6B66\u5668\uFF1A${HEROES[defaultWeapon].name}\uFF08\u81EA\u52A8\u51FA\u9635\uFF0C\u4E0D\u5360\u88C5\u5907\u69FD\uFF09`,
      mx + mw / 2,
      my + mh - 14,
      { font: `600 10px ${FONT_STACK}`, fill: "#94a3b8" }
    );
  }
  function renderHeroInspectModal(ctx, W, H, hits, lobby) {
    var _a;
    const { save } = lobby;
    const heroId = lobby.selectedHeroInspect;
    const hero = HEROES[heroId];
    const unlocked = save.unlockedHeroes.includes(heroId);
    const lv = save.heroLevels && save.heroLevels[heroId] || 1;
    const shards = save.weaponShards && save.weaponShards[heroId] || 0;
    const reqShards = getWeaponShardsRequired(1);
    const isDefault = isDefaultHeroWeapon(heroId);
    const bt = save.weaponBreakthroughs && save.weaponBreakthroughs[heroId] || 0;
    const atWall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
    const atMax = lv >= MAX_WEAPON_LEVEL;
    const upCost = isDefault || atMax ? null : atWall ? getWeaponBreakthroughCost(heroId, bt) : getWeaponUpgradeCost(heroId, lv);
    const coinCost = upCost ? upCost.coins : 0;
    const curSlotIdx = save.equippedSlots.indexOf(heroId);
    const canUpgrade = Boolean(
      unlocked && !isDefault && !atMax && upCost && (((_a = save.materials) == null ? void 0 : _a[upCost.tier]) || 0) >= upCost.amount && save.coins >= upCost.coins
    );
    ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      lobby.selectedHeroInspect = null;
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const preMw = Math.min(340, Math.max(200, W - 28));
    ctx.font = `600 12px ${FONT_STACK}`;
    const descLines = wrapLines(ctx, hero.description, preMw - 44);
    const descH = Math.max(38, descLines.length * 17 + 16);
    const showCloseGuide = save.tutorialStep === "FORCE_UPGRADE" && Boolean(save.tutorialUpgradedInForce);
    const desiredH = (unlocked ? 388 : 344) + descH - 38;
    const { mx, my, mw, mh } = computeModalBox(W, H, 340, desiredH, {
      minMarginX: 14,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
      [0, "#1e293b"],
      [1, "#0f172a"]
    ]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(2, 6, 23, 0.7)";
    ctx.strokeStyle = "rgba(251, 191, 36, 0.4)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(mx + 16, my + 16, 56, 56, 14);
    ctx.fill();
    ctx.stroke();
    drawHeroIcon(ctx, heroId, mx + 44, my + 44, 46);
    ctx.font = `800 16px ${FONT_STACK}`;
    ctx.fillStyle = "#fcd34d";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(hero.name, mx + 84, my + 27);
    const rarityLabel = hero.rarity === "mythic" ? "\u795E\u8BDD\u7EA2\u5361" : hero.rarity === "rare" ? "\u7A00\u6709\u91D1\u5361" : hero.rarity === "epic" ? "\u53F2\u8BD7\u7D2B\u5361" : hero.rarity === "uncommon" ? "\u7CBE\u826F\u84DD\u5361" : "\u666E\u901A\u7EFF\u5361";
    const rarityColor = hero.rarity === "mythic" ? "#fda4af" : hero.rarity === "rare" ? "#fcd34d" : hero.rarity === "epic" ? "#d8b4fe" : hero.rarity === "uncommon" ? "#7dd3fc" : "#bef264";
    const cx = mx + mw - 42;
    const cy = my + 14;
    const nameW = ctx.measureText(hero.name).width;
    ctx.font = `800 10px ${FONT_STACK}`;
    const tagX = Math.min(mx + 88 + nameW, cx - 56);
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = rarityColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tagX, my + 18, 52, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rarityColor;
    ctx.textAlign = "center";
    ctx.fillText(rarityLabel, tagX + 26, my + 27);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = "#67e8f9";
    ctx.textAlign = "left";
    ctx.fillText(
      `${hero.role}${unlocked ? ` \xB7 Lv.${lv}` : ""} (${hero.canStarter ? "\u53EF\u9996\u53D1" : "\u975E\u9996\u53D1\xB72~4\u53F7\u4F4D"})`,
      mx + 84,
      my + 53,
      mw - 124
    );
    if (showCloseGuide) {
      const pulse = 0.65 + Math.sin(lobby.animTime * 6) * 0.35;
      ctx.save();
      ctx.fillStyle = `rgba(245, 158, 11, ${0.22 + pulse * 0.14})`;
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.65 + pulse * 0.35})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(cx - 2, cy - 2, 32, 32, 10);
      ctx.fill();
      ctx.stroke();
      const pillBob = Math.sin(lobby.animTime * 6.5) * 3;
      const pillW = 96;
      const pillH = 20;
      const pillX = cx - pillW - 8 + pillBob;
      const pillY = cy + 4;
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#3b1e0a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.fillStyle = "#3b1e0a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u70B9\u6B64\u5173\u95ED\u56DE\u5BB6\u56ED \u2192", pillX + pillW / 2, pillY + pillH / 2 + 0.5);
      ctx.restore();
      drawVectorIcon(ctx, "close", cx + 14, cy + 14, 15, "#fde68a", 2.4);
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(cx, cy, 28, 28, 8);
      ctx.fill();
      drawVectorIcon(ctx, "close", cx + 14, cy + 14, 15, "#94a3b8", 2.2);
    }
    hits.add(cx - 4, cy - 4, 36, 36, () => {
      lobby.selectedHeroInspect = null;
    });
    const bodyViewY = my + 80;
    const bodyViewH = Math.max(80, my + mh - bodyViewY - 12);
    const bodyContentH = desiredH - 92;
    if (!lobby.heroInspectScroll) lobby.heroInspectScroll = { offset: 0, maxScroll: 0 };
    const bodyOffset = bodyContentH > bodyViewH ? lobby.heroInspectScroll.offset : 0;
    const hitIfBodyVisible = (hx, hy, hw, hh, fn) => {
      const t = Math.max(bodyViewY, hy);
      const b = Math.min(bodyViewY + bodyViewH, hy + hh);
      if (b > t) hits.add(hx, t, hw, b - t, fn);
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 4, bodyViewY, mw - 8, bodyViewH);
    ctx.clip();
    let y = my + 84 - bodyOffset;
    ctx.fillStyle = "rgba(2, 6, 23, 0.5)";
    ctx.strokeStyle = "rgba(51, 65, 85, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(mx + 16, y, mw - 32, descH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "left";
    descLines.forEach((ln, idx) => {
      ctx.fillText(ln, mx + 26, y + 15 + idx * 17);
    });
    y += descH + 10;
    const drawInfoRow = (label, val, valColor) => {
      ctx.fillStyle = "rgba(2, 6, 23, 0.6)";
      ctx.strokeStyle = "rgba(51, 65, 85, 0.7)";
      ctx.beginPath();
      ctx.roundRect(mx + 16, y, mw - 32, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText(label, mx + 26, y + 14);
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = valColor;
      ctx.textAlign = "right";
      ctx.fillText(val, mx + mw - 26, y + 14, mw - 110);
      y += 33;
    };
    drawInfoRow("\u653B\u51FB\u673A\u5236", hero.attackSummary, "#fde68a");
    drawInfoRow("\u5347\u7EA7\u6210\u957F", hero.upgradeSummary, "#6ee7b7");
    y += 4;
    const statW = (mw - 40) / 2;
    const statDmg = Math.round(hero.baseDamage * (1 + (lv - 1) * 0.22));
    ctx.fillStyle = "rgba(2, 6, 23, 0.6)";
    ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
    ctx.beginPath();
    ctx.roundRect(mx + 16, y, statW, 46, 12);
    ctx.roundRect(mx + 24 + statW, y, statW, 46, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 10px ${FONT_STACK}`;
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "left";
    ctx.fillText("\u5355\u53D1\u9762\u677F\u4F24\u5BB3", mx + 26, y + 14);
    ctx.font = `800 15px ${FONT_NUM}`;
    ctx.fillStyle = "#fcd34d";
    ctx.fillText(`${statDmg}`, mx + 26, y + 33);
    ctx.font = `600 10px ${FONT_STACK}`;
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("\u7A81\u7834\u9636\u6570", mx + 34 + statW, y + 14);
    ctx.font = `800 15px ${FONT_NUM}`;
    ctx.fillStyle = "#bef264";
    ctx.fillText(`${bt}/3`, mx + 42 + statW, y + 33);
    y += 58;
    if (unlocked) {
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText(
        hero.canStarter ? "\u4E0A\u9635\u4F4D\u90E8\u7F72\uFF081\u53F7\u4F4D\u4E3A\u5C40\u5185\u9996\u53D1\u6B66\u5668\uFF09" : "\u4E0A\u9635\u4F4D\u90E8\u7F72\uFF08\u8F85\u52A9/\u6280\u80FD\u578B\u6B66\u5668\u4E0D\u53EF\u62C5\u4EFB1\u53F7\u9996\u53D1\uFF09",
        mx + 16,
        y
      );
      y += 14;
      const slotW = (mw - 32 - 18) / 4;
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const sx = mx + 16 + sIdx * (slotW + 6);
        const isHere = curSlotIdx === sIdx;
        const blockedStarter = sIdx === 0 && !hero.canStarter;
        const targetId = save.equippedSlots[sIdx];
        const blockedSwap = curSlotIdx === 0 && sIdx > 0 && !!targetId && !HEROES[targetId].canStarter;
        const isBlocked = blockedStarter || blockedSwap;
        ctx.fillStyle = isHere ? "#10b981" : isBlocked ? "rgba(15,23,42,0.75)" : "#1e293b";
        ctx.strokeStyle = isHere ? "#6ee7b7" : isBlocked ? "#334155" : "#475569";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sx, y, slotW, 28, 8);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = isHere ? "#020617" : isBlocked ? "#64748b" : "#e2e8f0";
        ctx.textAlign = "center";
        ctx.fillText(
          blockedStarter ? "\u4E0D\u53EF\u9996\u53D1" : sIdx === 0 ? "1\u53F7\u9996\u53D1" : `${sIdx + 1}\u53F7\u4F4D`,
          sx + slotW / 2,
          y + 14
        );
        hitIfBodyVisible(sx, y, slotW, 28, () => lobby.handleEquipToSlot(heroId, sIdx));
      }
      y += 40;
      const btnX = mx + 16;
      const btnW = mw - 32;
      const btnH = 40;
      const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
        radius: 12,
        topColor: canUpgrade ? "#4ade80" : "#fcd34d",
        bottomColor: canUpgrade ? "#16a34a" : "#f59e0b",
        borderColor: canUpgrade ? "#0b0d14" : "#451a03",
        borderWidth: 2,
        lipColor: canUpgrade ? "#14532d" : "#78350f",
        lipDepth: 3
      });
      if (canUpgrade) {
        drawOutlinedText(
          ctx,
          `${atWall ? "\u6781\u9650\u7A81\u7834" : "\u5347\u7EA7\u6B66\u5668"}  (${upCost ? MATERIAL_TIERS[upCost.tier].shortName + "\xD7" + upCost.amount : "\u5DF2\u6EE1\u7EA7"} / ${coinCost}\u91D1\u5E01)`,
          btnX + btnW / 2,
          py + btnH / 2,
          { font: `800 13px ${FONT_STACK}`, lineWidth: 3 }
        );
      } else {
        ctx.font = `800 13px ${FONT_STACK}`;
        ctx.fillStyle = "#020617";
        ctx.textAlign = "center";
        ctx.fillText(`${atWall ? "\u6781\u9650\u7A81\u7834" : "\u5347\u7EA7\u6B66\u5668"}  (${upCost ? MATERIAL_TIERS[upCost.tier].shortName + "\xD7" + upCost.amount : "\u5DF2\u6EE1\u7EA7"} / ${coinCost}\u91D1\u5E01)`, btnX + btnW / 2, py + btnH / 2);
      }
      hitIfBodyVisible(btnX, y, btnW, btnH, () => lobby.handleUpgradeHero(heroId));
      const showUpgradeArrow = save.tutorialStep === "FORCE_UPGRADE" && !save.tutorialUpgradedInForce && canUpgrade;
      if (showUpgradeArrow) {
        ctx.save();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(btnX - 3, y - 3, btnW + 6, btnH + 6, 14);
        ctx.stroke();
        ctx.restore();
        drawTutorialGuideArrow(ctx, btnX + btnW / 2, y - 4, "\u70B9\u51FB\u5347\u7EA7\u6B66\u5668\uFF01", lobby.animTime, {
          maxW: W
        });
      }
    } else {
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#fcd34d";
      ctx.textAlign = "center";
      ctx.fillText(`\u89E3\u9501\u65B9\u5F0F\uFF1A${hero.unlockNote}\uFF08\u6216\u96C6\u9F50 ${reqShards} \u788E\u7247\u89E3\u9501\uFF09`, W / 2, y + 8, mw - 28);
      y += 26;
      const btnX = mx + 16;
      const btnW = mw - 32;
      const btnH = 40;
      if (shards >= reqShards) {
        const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
          radius: 12,
          topColor: "#4ade80",
          bottomColor: "#16a34a",
          borderColor: "#0b0d14",
          borderWidth: 2,
          lipColor: "#14532d",
          lipDepth: 3
        });
        drawOutlinedText(ctx, `\u6D88\u8017 ${reqShards} \u788E\u7247\u7ACB\u5373\u89E3\u9501`, btnX + btnW / 2, py + btnH / 2, {
          font: `800 14px ${FONT_STACK}`
        });
        hitIfBodyVisible(btnX, y, btnW, btnH, () => lobby.handleUnlockByShards(heroId));
      } else {
        const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
          radius: 12,
          topColor: "#38bdf8",
          bottomColor: "#2563eb",
          borderColor: "#0b0d14",
          borderWidth: 2,
          lipColor: "#1e3a8a",
          lipDepth: 3
        });
        drawOutlinedText(
          ctx,
          hero.unlockStage ? `\u8FD4\u56DE\u5BB6\u56ED\u51FA\u51FB\u7B2C ${hero.unlockStage} \u5173` : lobby.hasShopUnlocked ? "\u524D\u5F80\u5B9D\u7BB1\u5546\u5E97\u62BD\u5361\u89E3\u9501" : "\u901A\u5173\u7B2C 5 \u5173\u89E3\u9501\u73CD\u5B9D\u5546\u5E97\u62BD\u5361",
          btnX + btnW / 2,
          py + btnH / 2,
          { font: `800 13px ${FONT_STACK}` }
        );
        hitIfBodyVisible(btnX, y, btnW, btnH, () => {
          if (!hero.unlockStage && !lobby.hasShopUnlocked) {
            soundFX.playDamage();
            lobby.showToast("\u901A\u5173\u7B2C 5 \u5173\u89E3\u9501\u73CD\u5B9D\u5546\u5E97\u540E\u5373\u53EF\u62BD\u5361\u83B7\u53D6");
            return;
          }
          soundFX.playClick();
          lobby.selectedHeroInspect = null;
          lobby.activeTab = hero.unlockStage ? "IDLE" : "SHOP";
        });
      }
    }
    ctx.restore();
    if (bodyContentH > bodyViewH) {
      hits.addScroll(mx + 4, bodyViewY, mw - 8, bodyViewH, lobby.heroInspectScroll, bodyContentH - bodyViewH);
    }
  }
  function renderUtilityModal(ctx, W, H, hits, lobby) {
    const { save, mapCfg, currentStage, canCheckIn, shopLevel, shopExp, shopExpMax, mapClearedCount, mapProgressPct } = lobby;
    const modal = lobby.modal;
    ctx.fillStyle = "rgba(36, 21, 12, 0.7)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      lobby.modal = "NONE";
    });
    const { minTop, maxBot, availH } = getLobbyModalBounds(W, H, lobby);
    const preMw = Math.min(368, Math.max(200, W - 26));
    const preBw = preMw - 32;
    let chapterLines = null;
    let chapterBoxH = 0;
    let helpBlocksMeasured = null;
    let desiredH = 320;
    if (modal === "SETTINGS") desiredH = 434;
    else if (modal === "CHECKIN") desiredH = 420;
    else if (modal === "CODEX") desiredH = Math.max(260, Math.round(availH * 0.94));
    else if (modal === "PROFILE") desiredH = Math.max(340, Math.round(availH * 0.96) - 100);
    else if (modal === "CHAPTER_INFO") {
      ctx.font = `600 12px ${FONT_STACK}`;
      chapterLines = wrapLines(ctx, mapCfg.description, preBw - 24);
      chapterBoxH = Math.max(40, chapterLines.length * 18 + 20);
      desiredH = 72 + chapterBoxH + 12 + 118 + 18;
    } else if (modal === "SHOP_HELP" || modal === "WEAPON_HELP") {
      const rawBlocks = modal === "SHOP_HELP" ? [
        {
          title: `\u5F53\u524D\u5546\u5E97\u7B49\u7EA7\uFF1ALv.${shopLevel}\uFF08${shopExp}/${shopExpMax}\uFF09`,
          text: "\u6BCF\u6B21\u5F00\u542F\u666E\u901A\u5B9D\u7BB1\u53EF\u83B7\u5F97 +100 \u5546\u5E97\u7ECF\u9A8C\uFF0C\u5F00\u542F\u53F2\u8BD7\u5B9D\u7BB1\u53EF\u83B7\u5F97 +300 \u5546\u5E97\u7ECF\u9A8C\u3002\u5546\u5E97\u7B49\u7EA7\u8D8A\u9AD8\uFF0C\u5B9D\u7BB1\u5185\u5F00\u51FA\u7684\u91D1\u5E01\u6570\u91CF\u8D8A\u591A\uFF01",
          bg: "rgba(30, 41, 59, 0.9)",
          border: "#475569",
          tc: "#6ee7b7",
          padTop: 32
        },
        {
          title: "\u666E\u901A\u5B9D\u7BB1 \xB7 \u5FC5\u51FA\u4F18\u79C0\u8865\u7ED9",
          text: ADS_ENABLED ? "\u5F00\u542F\u53EF\u5F97\u91D1\u5E01\u3001\u8BD5\u70BC\u5165\u573A\u5238\u53CA\u591A\u6B3E\u6B66\u5668\u788E\u7247\uFF0C\u5E76\u6709\u6982\u7387\u76F4\u63A5\u89E3\u9501\u7A00\u6709\u91D1\u8272\u6B66\u5668\uFF08\u6BCF\u65E5\u53EF\u514D\u8D39\u770B\u5E7F\u544A\u5F00\u542F 3 \u6B21\uFF09\u3002" : "\u5F00\u542F\u53EF\u5F97\u91D1\u5E01\u3001\u8BD5\u70BC\u5165\u573A\u5238\u53CA\u591A\u6B3E\u6B66\u5668\u788E\u7247\uFF0C\u5E76\u6709\u6982\u7387\u76F4\u63A5\u89E3\u9501\u7A00\u6709\u91D1\u8272\u6B66\u5668\u3002",
          bg: "rgba(8, 47, 73, 0.55)",
          border: "rgba(14, 165, 233, 0.45)",
          tc: "#7dd3fc",
          padTop: 32
        },
        {
          title: "\u53F2\u8BD7\u5B9D\u7BB1 \xB7 \u5FC5\u51FA\u7CBE\u826F\u5F3A\u5316",
          text: ADS_ENABLED ? "\u5F00\u542F\u53EF\u5F97\u6D77\u91CF\u91D1\u5E01\u3001\u8BD5\u70BC\u5238\u4E0E\u9AD8\u9636\u6B66\u5668\u788E\u7247\uFF0C\u5E76\u6709\u9AD8\u6982\u7387\u76F4\u63A5\u89E3\u9501\u7A00\u6709\u6216\u795E\u8BDD\u7EA2\u8272\u6B66\u5668\uFF08\u6BCF\u65E5\u53EF\u514D\u8D39\u770B\u5E7F\u544A\u5F00\u542F 2 \u6B21\uFF09\u3002" : "\u5F00\u542F\u53EF\u5F97\u6D77\u91CF\u91D1\u5E01\u3001\u8BD5\u70BC\u5238\u4E0E\u9AD8\u9636\u6B66\u5668\u788E\u7247\uFF0C\u5E76\u6709\u9AD8\u6982\u7387\u76F4\u63A5\u89E3\u9501\u7A00\u6709\u6216\u795E\u8BDD\u7EA2\u8272\u6B66\u5668\u3002",
          bg: "rgba(59, 7, 100, 0.55)",
          border: "rgba(168, 85, 247, 0.45)",
          tc: "#d8b4fe",
          padTop: 32
        }
      ] : [
        {
          title: "\u4E0A\u9635\u69FD\u4F4D\u4E0E\u300C\u9996\u53D1\u300D\u89C4\u5219",
          text: "\u6218\u8F66\u5171\u53EF\u914D\u7F6E 4 \u628A\u4E0A\u9635\u6B66\u5668\u3002\u5F00\u5C40\u8FDB\u5165\u6218\u6597\u65F6\uFF0C\u7CFB\u7EDF\u4F1A\u4F18\u5148\u6D3E\u51FA 1 \u53F7\u4F4D\uFF08\u9996\u53D1\uFF09\u6B66\u5668\u4F5C\u6218\uFF1B\u53EA\u6709\u7A33\u5B9A\u76F4\u5C04\u578B\u6B66\u5668\u53EF\u62C5\u4EFB\u9996\u53D1\uFF0C\u53EC\u5524\u3001\u5149\u675F\u3001\u6A2A\u626B\u4E0E\u63A7\u573A\u7C7B\u6B66\u5668\u9700\u914D\u7F6E\u5728 2~4 \u53F7\u4F4D\uFF0C\u5C40\u5185\u51FB\u788E\u9EC4\u91D1\u5B9D\u7BB1\u5373\u53EF\u9646\u7EED\u53EC\u5524\u52A9\u6218\uFF01",
          bg: "rgba(30, 41, 59, 0.9)",
          border: "#475569",
          tc: "#fcd34d",
          padTop: 34
        },
        {
          title: "\u4F24\u5BB3\u589E\u5F3A\u52A0\u6210\u6765\u6E90",
          text: "\u89E3\u9501\u66F4\u591A\u6B66\u5668\u56FE\u9274\u4E0E\u63D0\u5347\u6B66\u5668\u7B49\u7EA7\u90FD\u4F1A\u6C38\u4E45\u63D0\u5347\u5168\u961F \u4F24\u5BB3\u589E\u5F3A%\u3002\u70B9\u51FB\u4EFB\u610F\u6B66\u5668\u5361\u5373\u53EF\u4F7F\u7528\u6B66\u5668\u788E\u7247 + \u91D1\u5E01\u5347\u7EA7\uFF0C\u63D0\u5347\u7A7F\u900F\u6570\u3001\u8303\u56F4\u6216\u5E76\u53D1\u5F39\u5E55\u6570\u91CF\u3002",
          bg: "rgba(59, 7, 100, 0.48)",
          border: "rgba(192, 132, 252, 0.45)",
          tc: "#d8b4fe",
          padTop: 34
        }
      ];
      ctx.font = `500 11px ${FONT_STACK}`;
      let blocksH = 0;
      helpBlocksMeasured = rawBlocks.map((b) => {
        const lines = wrapLines(ctx, b.text, preBw - 24);
        const bh = b.padTop + lines.length * 16;
        blocksH += bh + 10;
        return { ...b, lines, bh };
      });
      desiredH = 72 + blocksH + 6;
    }
    const { mx, my, mw, mh } = computeModalBox(W, H, 368, desiredH, {
      minMarginX: 13,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
    ctx.beginPath();
    ctx.roundRect(mx, my + 6, mw, mh, 22);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 248, 234, 0.96)";
    ctx.strokeStyle = "#5c3618";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3d2312";
    ctx.strokeStyle = "#8b5a2b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx + 16, my + 16, 32, 32, 10);
    ctx.fill();
    ctx.stroke();
    const hIcon = modal === "SETTINGS" ? "settings" : modal === "CHECKIN" ? "gift" : modal === "CHAPTER_INFO" ? "info" : modal === "CODEX" ? "book" : modal === "PROFILE" ? "trophy" : "info";
    drawVectorIcon(ctx, hIcon, mx + 32, my + 32, 16, "#fcd34d", 2);
    const titles = {
      SETTINGS: "\u6E38\u620F\u8BBE\u7F6E",
      CHECKIN: "\u4E03\u65E5\u7B7E\u5230\u597D\u793C",
      CHAPTER_INFO: `${mapCfg.name} \xB7 \u7B2C ${currentStage.globalStage} \u5173`,
      CODEX: `\u5168${HERO_ORDER.length}\u6B3E\u6B66\u5668\u56FE\u9274`,
      PROFILE: "\u6307\u6325\u5B98\u6218\u7EE9",
      SHOP_HELP: "\u5B9D\u7BB1\u4E0E\u5546\u5E97\u7B49\u7EA7\u8BF4\u660E",
      WEAPON_HELP: "\u4E0A\u9635\u6B66\u5668\u4E0E\u4F24\u5BB3\u589E\u5F3A\u8BF4\u660E"
    };
    ctx.font = `900 16px ${FONT_STACK}`;
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(titles[modal] || "", mx + 58, modal === "CHECKIN" ? my + 26 : my + 32, mw - (modal === "PROFILE" ? 148 : 110));
    if (modal === "CHECKIN") {
      const cnt = save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7;
      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.fillText(`\u6BCF\u65E5\u767B\u5F55\u9886\u8865\u7ED9 \xB7 \u5DF2\u7D2F\u8BA1\u7B7E\u5230 ${cnt}/7 \u5929`, mx + 58, my + 43);
    }
    const closeX = mx + mw - 46;
    const closeY = my + 16;
    if (modal === "PROFILE") {
      const setIconX = closeX - 38;
      ctx.fillStyle = "#5c3618";
      ctx.beginPath();
      ctx.roundRect(setIconX, closeY + 2, 30, 30, 10);
      ctx.fill();
      ctx.fillStyle = "#faeed6";
      ctx.beginPath();
      ctx.roundRect(setIconX, closeY, 30, 30, 10);
      ctx.fill();
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(setIconX, closeY, 30, 30, 10);
      ctx.stroke();
      drawVectorIcon(ctx, "settings", setIconX + 15, closeY + 15, 16, "#4a2b13", 2);
      hits.add(setIconX - 4, closeY - 4, 38, 38, () => {
        soundFX.playClick();
        lobby.modal = "SETTINGS";
        lobby.refreshCloudMeta && lobby.refreshCloudMeta();
      });
    }
    ctx.fillStyle = makeLinearGradient(ctx, closeX, closeY, closeX, closeY + 30, [
      [0, "#fb7185"],
      [1, "#e11d48"]
    ]);
    ctx.strokeStyle = "#4a2b13";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(closeX, closeY, 30, 30, 10);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, "close", closeX + 15, closeY + 15, 15, "#ffffff", 2.4);
    hits.add(closeX - 4, closeY - 4, 38, 38, () => {
      lobby.modal = "NONE";
    });
    ctx.fillStyle = "#dfc39b";
    ctx.fillRect(mx + 16, my + 60, mw - 32, 2);
    const bx = mx + 16;
    const bw = mw - 32;
    let by = my + 72;
    if (modal === "SETTINGS") {
      const soundVol = typeof save.soundVolume === "number" ? save.soundVolume : 0.85;
      const musicVol = typeof save.musicVolume === "number" ? save.musicVolume : 0.78;
      const soundActive = Boolean(save.soundEnabled) && soundVol > 1e-3;
      const musicActive = save.musicEnabled !== false && musicVol > 1e-3;
      const soundPct = Math.round((save.soundEnabled ? soundVol : 0) * 100);
      const musicPct = Math.round((save.musicEnabled !== false ? musicVol : 0) * 100);
      const bodyAvail = Math.max(240, my + mh - by - 14);
      const k = Math.min(1, bodyAvail / 348);
      const audioCardH = Math.round(84 * k);
      const gap1 = Math.max(4, Math.round(8 * k));
      const gap2 = Math.max(5, Math.round(10 * k));
      const cloudH = Math.round(104 * k);
      const gap3 = Math.max(6, Math.round(12 * k));
      const resetH = Math.max(30, Math.round(40 * k));
      const drawAudioSliderCard = (opts) => {
        const {
          cardY,
          iconName,
          label,
          active,
          pct,
          accentColor,
          onToggle,
          onSlidePct
        } = opts;
        ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
        ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, cardY, bw, audioCardH, 16);
        ctx.fill();
        ctx.stroke();
        const headerRowY = cardY + Math.round(25 * k);
        drawVectorIcon(
          ctx,
          iconName,
          bx + 22,
          headerRowY,
          17,
          active ? accentColor : "#64748b",
          2
        );
        ctx.font = `700 14px ${FONT_STACK}`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "left";
        ctx.fillText(label, bx + 40, headerRowY);
        ctx.font = `800 12px ${FONT_NUM}`;
        ctx.fillStyle = active ? accentColor : "#64748b";
        ctx.fillText(`${pct}%`, bx + 106, headerRowY);
        const tX = bx + bw - 74;
        const tH = Math.max(24, Math.round(28 * k));
        const tY = cardY + Math.round(10 * k);
        draw3DButton(ctx, tX, tY, 60, tH, {
          radius: 10,
          topColor: active ? "#10b981" : "#334155",
          bottomColor: active ? "#059669" : "#334155",
          borderWidth: 0,
          lipColor: active ? "#065f46" : null,
          lipDepth: active ? 2 : 0
        });
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = active ? "#020617" : "#cbd5e1";
        ctx.textAlign = "center";
        ctx.fillText(active ? "\u5F00\u542F" : "\u5173\u95ED", tX + 30, tY + tH / 2);
        hits.add(tX, tY, 60, tH, onToggle);
        const trackX = bx + 16;
        const trackW = bw - 32;
        const trackY = cardY + Math.round(58 * k);
        const trackH = 8;
        const ratio = Math.max(0, Math.min(1, pct / 100));
        const fillW = Math.max(0, Math.round(trackW * ratio));
        const knobX = trackX + trackW * ratio;
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.roundRect(trackX, trackY - trackH / 2, trackW, trackH, 4);
        ctx.fill();
        if (fillW > 0) {
          ctx.fillStyle = accentColor;
          ctx.beginPath();
          ctx.roundRect(trackX, trackY - trackH / 2, fillW, trackH, 4);
          ctx.fill();
        }
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = active ? accentColor : "#64748b";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(knobX, trackY, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        hits.addSlider(trackX - 10, trackY - 14, trackW + 20, 28, (px) => {
          const r = Math.max(0, Math.min(1, (px - trackX) / trackW));
          const nextPct = Math.round(r * 100);
          if (nextPct !== pct) {
            onSlidePct(nextPct);
          }
        });
      };
      drawAudioSliderCard({
        cardY: by,
        iconName: "volume",
        label: "\u6218\u6597\u97F3\u6548",
        active: soundActive,
        pct: soundPct,
        accentColor: "#22d3ee",
        onToggle: () => {
          const next = !save.soundEnabled;
          const nextVol = next && soundVol <= 0.01 ? 0.85 : soundVol;
          soundFX.setSoundVolume(nextVol);
          soundFX.setSoundEnabled(next);
          if (next) soundFX.playClick();
          lobby.onUpdateSave((prev) => ({
            ...prev,
            soundEnabled: next,
            soundVolume: nextVol
          }));
        },
        onSlidePct: (nextPct) => {
          const vol = nextPct / 100;
          const enabled = nextPct > 0;
          soundFX.setSoundVolume(vol);
          soundFX.setSoundEnabled(enabled);
          lobby.onUpdateSave((prev) => ({
            ...prev,
            soundVolume: vol,
            soundEnabled: enabled
          }));
        }
      });
      by += audioCardH + gap1;
      drawAudioSliderCard({
        cardY: by,
        iconName: "music",
        label: "\u80CC\u666F\u97F3\u4E50",
        active: musicActive,
        pct: musicPct,
        accentColor: "#34d399",
        onToggle: () => {
          const next = !(save.musicEnabled !== false);
          const nextVol = next && musicVol <= 0.01 ? 0.45 : musicVol;
          soundFX.setMusicVolume(nextVol);
          soundFX.setMusicEnabled(next);
          soundFX.playClick();
          lobby.onUpdateSave((prev) => ({
            ...prev,
            musicEnabled: next,
            musicVolume: nextVol
          }));
        },
        onSlidePct: (nextPct) => {
          const vol = nextPct / 100;
          const enabled = nextPct > 0;
          soundFX.setMusicVolume(vol);
          soundFX.setMusicEnabled(enabled);
          lobby.onUpdateSave((prev) => ({
            ...prev,
            musicVolume: vol,
            musicEnabled: enabled
          }));
        }
      });
      by += audioCardH + gap2;
      ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
      ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, cloudH, 16);
      ctx.fill();
      ctx.stroke();
      const cloudTitleY = by + Math.round(22 * k);
      drawVectorIcon(ctx, "cloud", bx + 22, cloudTitleY, 18, "#38bdf8", 2);
      ctx.font = `700 14px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.fillText("\u4E91\u7AEF\u5B58\u6863\u540C\u6B65", bx + 40, cloudTitleY);
      const meta = lobby.cloudMeta;
      const statusLabel = meta && meta.exists ? `\u7B2C${meta.stage || 1}\u5173 \xB7 ${formatCloudTime(meta.updatedAt)}` : "\u5FAE\u4FE1\u4E91\u5F00\u53D1";
      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "right";
      ctx.fillText(statusLabel, bx + bw - 14, cloudTitleY, 145);
      const halfW = Math.floor((bw - 34) / 2);
      const upX = bx + 12;
      const dlX = upX + halfW + 10;
      const cBtnY = by + Math.round(39 * k);
      const cBtnH = Math.max(28, Math.round(34 * k));
      const upBusy = lobby.cloudBusy === "upload";
      const dlBusy = lobby.cloudBusy === "download";
      draw3DButton(ctx, upX, cBtnY, halfW, cBtnH, {
        radius: 10,
        topColor: upBusy ? "#64748b" : "#38bdf8",
        bottomColor: upBusy ? "#475569" : "#0891b2",
        borderWidth: 0,
        lipColor: upBusy ? "#334155" : "#0e7490",
        lipDepth: 2
      });
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = "#020617";
      ctx.textAlign = "center";
      ctx.fillText(upBusy ? "\u4E0A\u4F20\u4E2D..." : "\u4E0A\u4F20\u81F3\u4E91\u7AEF", upX + halfW / 2, cBtnY + cBtnH / 2);
      hits.add(upX, cBtnY, halfW, cBtnH, () => {
        if (lobby.syncUploadCloud) lobby.syncUploadCloud();
      });
      draw3DButton(ctx, dlX, cBtnY, halfW, cBtnH, {
        radius: 10,
        topColor: dlBusy ? "#64748b" : "#fcd34d",
        bottomColor: dlBusy ? "#475569" : "#f59e0b",
        borderWidth: 0,
        lipColor: dlBusy ? "#334155" : "#b45309",
        lipDepth: 2
      });
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = "#020617";
      ctx.textAlign = "center";
      ctx.fillText(dlBusy ? "\u62C9\u53D6\u4E2D..." : "\u4ECE\u4E91\u7AEF\u62C9\u53D6", dlX + halfW / 2, cBtnY + cBtnH / 2);
      hits.add(dlX, cBtnY, halfW, cBtnH, () => {
        if (lobby.syncDownloadCloud) lobby.syncDownloadCloud();
      });
      ctx.font = `600 10.5px ${FONT_STACK}`;
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "left";
      ctx.fillText(
        lobby.cloudNotice || "\u53EF\u968F\u65F6\u5C06\u8FDB\u5EA6\u540C\u6B65\u81F3\u5FAE\u4FE1\u4E91\u6570\u636E\u5E93\u6216\u4ECE\u4E91\u7AEF\u6062\u590D",
        bx + 12,
        by + Math.round(90 * k),
        bw - 24
      );
      by += cloudH + gap3;
      ctx.fillStyle = "rgba(136, 19, 55, 0.55)";
      ctx.strokeStyle = "rgba(244, 63, 94, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, resetH, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#fecdd3";
      ctx.textAlign = "center";
      ctx.fillText("\u91CD\u7F6E\u672C\u5730\u5B58\u6863\u8FDB\u5EA6", bx + bw / 2, by + resetH / 2);
      hits.add(bx, by, bw, resetH, () => {
        lobby.onResetSave();
      });
    } else if (modal === "CHECKIN") {
      const cycleCount = save.checkInCount > 0 && save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7;
      const dotH = 20;
      ctx.fillStyle = "#faeed6";
      ctx.strokeStyle = "#dfc39b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, dotH, 10);
      ctx.fill();
      ctx.stroke();
      const segGap = 6;
      const segW = (bw - 20 - segGap * 6) / 7;
      for (let i = 0; i < 7; i++) {
        const done = i < cycleCount;
        const active = i === cycleCount && canCheckIn;
        ctx.fillStyle = done ? "#059669" : active ? "#f59e0b" : "#dfc39b";
        ctx.beginPath();
        ctx.roundRect(bx + 10 + i * (segW + segGap), by + 7, segW, 6, 3);
        ctx.fill();
      }
      by += dotH + 10;
      const cardGap = 6;
      const cw = (bw - cardGap * 2) / 3;
      const ch = 86;
      const iconTypeOf = (t) => t === "coins" ? "coin" : t === "stamina" ? "meat" : t === "gems" ? "gem" : "ticket";
      const typeNameOf = (t) => t === "coins" ? "\u91D1\u5E01" : t === "stamina" ? "\u4F53\u529B" : t === "gems" ? "\u94BB\u77F3" : "\u5165\u573A\u5238";
      const accentOf = (t) => t === "coins" ? "#c2410c" : t === "stamina" ? "#b45309" : t === "gems" ? "#047857" : "#b45309";
      const glowOf = (t) => t === "coins" ? ["#fef3c7", "#fcd34d"] : t === "stamina" ? ["#ffedd5", "#fdba74"] : t === "gems" ? ["#d1fae5", "#6ee7b7"] : ["#fef9c3", "#fde047"];
      const drawDayPill = (cx, cy, label, isToday, claimed) => {
        ctx.font = `900 9.5px ${FONT_STACK}`;
        const pw = ctx.measureText(label).width + 10;
        ctx.fillStyle = isToday ? "#fbbf24" : claimed ? "#d1fae5" : "#faeed6";
        ctx.beginPath();
        ctx.roundRect(cx + 7, cy + 6, pw, 13, 4);
        ctx.fill();
        ctx.fillStyle = isToday ? "#2b180c" : claimed ? "#047857" : "#7c4d25";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, cx + 12, cy + 12.5);
        return pw;
      };
      let todayGuideTarget = null;
      for (let idx = 0; idx < 6; idx++) {
        const item = CHECK_IN_REWARDS[idx];
        const claimed = idx < cycleCount;
        const isToday = idx === cycleCount && canCheckIn;
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = bx + col * (cw + cardGap);
        const cy = by + row * (ch + cardGap);
        ctx.fillStyle = isToday ? "#3d2312" : claimed ? "#e8f5e9" : "#fffdf7";
        ctx.strokeStyle = isToday ? "#f59e0b" : claimed ? "rgba(16,185,129,0.6)" : "#b78958";
        ctx.lineWidth = isToday ? 2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 11);
        ctx.fill();
        ctx.stroke();
        drawDayPill(cx, cy, isToday ? "\u4ECA\u65E5" : `\u7B2C${item.day}\u5929`, isToday, claimed);
        if (claimed) {
          ctx.fillStyle = "#059669";
          ctx.beginPath();
          ctx.arc(cx + cw - 13, cy + 12.5, 6.5, 0, Math.PI * 2);
          ctx.fill();
          drawVectorIcon(ctx, "check", cx + cw - 13, cy + 12.5, 9, "#ffffff", 2.6);
        }
        const iconType = iconTypeOf(item.type);
        const typeName = typeNameOf(item.type);
        const glow = glowOf(item.type);
        const pedS = 34;
        const pedX = cx + (cw - pedS) / 2;
        const pedY = cy + 23;
        ctx.fillStyle = isToday ? "rgba(251,191,36,0.2)" : glow[0];
        ctx.strokeStyle = isToday ? "rgba(251,191,36,0.6)" : glow[1];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(pedX, pedY, pedS, pedS, 9);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        if (claimed) ctx.globalAlpha = 0.7;
        drawResourceIcon(ctx, iconType, pedX + pedS / 2, pedY + pedS / 2, 22);
        ctx.restore();
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = `900 12.5px ${FONT_NUM}`;
        ctx.fillStyle = isToday ? "#fcd34d" : claimed ? "#7c5e3c" : accentOf(item.type);
        ctx.fillText(`\xD7${item.amount}`, cx + cw / 2, cy + 70);
        ctx.font = `700 9.5px ${FONT_STACK}`;
        ctx.fillStyle = isToday ? "rgba(254,243,199,0.8)" : "#7c4d25";
        ctx.fillText(claimed ? "\u5DF2\u9886\u53D6" : typeName, cx + cw / 2, cy + 81);
        if (isToday) {
          todayGuideTarget = { x: cx + cw / 2, y: cy + 2 };
          hits.add(cx, cy, cw, ch, () => lobby.handleCheckIn());
        }
      }
      by += 2 * ch + cardGap + 8;
      const d7 = CHECK_IN_REWARDS[6];
      const d7Claimed = 6 < cycleCount;
      const d7Today = cycleCount === 6 && canCheckIn;
      const d7H = 116;
      if (!d7Today && !d7Claimed) {
        ctx.fillStyle = "rgba(180, 83, 9, 0.2)";
        ctx.beginPath();
        ctx.roundRect(bx, by + 3, bw, d7H, 16);
        ctx.fill();
        ctx.fillStyle = makeLinearGradient(ctx, bx, by, bx + bw, by + d7H, [
          [0, "#fffdf7"],
          [0.55, "#fff6e0"],
          [1, "#fde8bd"]
        ]);
      } else {
        ctx.fillStyle = d7Today ? "#3d2312" : "#e8f5e9";
      }
      ctx.strokeStyle = d7Today ? "#f59e0b" : d7Claimed ? "rgba(16,185,129,0.7)" : "#d97706";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, d7H, 16);
      ctx.fill();
      ctx.stroke();
      const d7IconS = 66;
      const d7IconX = bx + 14;
      const d7IconY = by + (d7H - d7IconS) / 2;
      ctx.fillStyle = d7Today ? "rgba(251,191,36,0.2)" : "#fff8ea";
      ctx.strokeStyle = d7Today ? "rgba(251,191,36,0.7)" : "#e5b869";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(d7IconX, d7IconY, d7IconS, d7IconS, 14);
      ctx.fill();
      ctx.stroke();
      drawResourceIcon(ctx, "coin", d7IconX + d7IconS / 2, d7IconY + d7IconS / 2, 46);
      drawVectorIcon(ctx, "sparkles", d7IconX + d7IconS - 1, d7IconY - 1, 14, "#fbbf24", 2.2);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const d7Tx = d7IconX + d7IconS + 14;
      ctx.font = `900 14px ${FONT_STACK}`;
      ctx.fillStyle = d7Today ? "#fcd34d" : "#4a2b13";
      ctx.fillText("\u7B2C 7 \u5929", d7Tx, by + 40);
      const gLabel = "\u7EC8\u6781\u5927\u5956";
      ctx.font = `900 10px ${FONT_STACK}`;
      const gW = ctx.measureText(gLabel).width + 14;
      ctx.fillStyle = makeLinearGradient(ctx, d7Tx + 54, by + 27, d7Tx + 54 + gW, by + 27, [[0, "#fbbf24"], [1, "#f59e0b"]]);
      ctx.beginPath();
      ctx.roundRect(d7Tx + 54, by + 27, gW, 17, 5);
      ctx.fill();
      ctx.fillStyle = "#2b180c";
      ctx.textAlign = "center";
      ctx.fillText(gLabel, d7Tx + 54 + gW / 2, by + 39);
      ctx.textAlign = "left";
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = d7Today ? "rgba(254,243,199,0.95)" : "#5c3618";
      ctx.fillText(`\u6D77\u91CF${typeNameOf(d7.type)}\u8865\u7ED9 \xB7 \u52A9\u6218\u51B2\u5173`, d7Tx, by + 64);
      ctx.font = `600 10.5px ${FONT_STACK}`;
      ctx.fillStyle = d7Today ? "rgba(253,230,138,0.75)" : "#8b5a2b";
      ctx.fillText("\u8FDE\u7EED\u7B7E\u5230\u538B\u8F74\u8C6A\u793C", d7Tx, by + 84);
      ctx.textAlign = "right";
      ctx.font = `900 22px ${FONT_NUM}`;
      ctx.fillStyle = d7Today ? "#fcd34d" : "#c2410c";
      ctx.fillText(`\xD7${d7.amount}`, bx + bw - 14, by + 54);
      const tagTxt = d7Claimed ? "\u5DF2\u9886\u53D6" : d7Today ? "\u4ECA\u65E5\u53EF\u9886" : typeNameOf(d7.type);
      ctx.font = `700 10px ${FONT_STACK}`;
      const tagW = Math.max(42, ctx.measureText(tagTxt).width + 16);
      const tagX = bx + bw - 14 - tagW;
      const tagY = by + 66;
      ctx.fillStyle = d7Claimed ? "#d1fae5" : d7Today ? "#fbbf24" : "#faeed6";
      ctx.strokeStyle = d7Claimed ? "#34d399" : d7Today ? "#fbbf24" : "#dfc39b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tagX, tagY, tagW, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = d7Claimed ? "#047857" : d7Today ? "#2b180c" : "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tagTxt, tagX + tagW / 2, tagY + 9);
      ctx.textBaseline = "alphabetic";
      if (d7Today) {
        todayGuideTarget = { x: bx + bw - 54, y: by + 2 };
        hits.add(bx, by, bw, d7H, () => lobby.handleCheckIn());
      }
      if (todayGuideTarget) {
        drawTutorialGuideArrow(
          ctx,
          todayGuideTarget.x,
          todayGuideTarget.y,
          "\u70B9\u51FB\u9886\u53D6",
          lobby.animTime,
          { maxW: W, direction: "down" }
        );
      }
    } else if (modal === "CHAPTER_INFO") {
      const lines = chapterLines || wrapLines(ctx, mapCfg.description, bw - 24);
      const boxH = chapterBoxH || Math.max(40, lines.length * 18 + 20);
      const bodyAvail = Math.max(120, my + mh - by - 14);
      const totalNeeded = boxH + 12 + 118;
      if (!lobby.helpModalScroll) lobby.helpModalScroll = { offset: 0, maxScroll: 0 };
      const scrollOff = totalNeeded > bodyAvail ? lobby.helpModalScroll.offset : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx - 2, by - 4, bw + 4, bodyAvail + 4);
      ctx.clip();
      let cy = by - scrollOff;
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
      ctx.strokeStyle = "rgba(51, 65, 85, 0.7)";
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, boxH, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "left";
      lines.forEach((ln, idx) => ctx.fillText(ln, bx + 12, cy + 16 + idx * 18));
      cy += boxH + 12;
      ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
      ctx.strokeStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, 118, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("\u672C\u5173\u9996\u9886", bx + 14, cy + 22);
      ctx.textAlign = "right";
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = "#fda4af";
      ctx.fillText(`${currentStage.bossName} (${currentStage.isMajorBoss ? "\u5927Boss" : "\u5C0FBoss"})`, bx + bw - 14, cy + 22);
      ctx.textAlign = "left";
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("\u5730\u56FE\u8FDB\u5EA6", bx + 14, cy + 50);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fcd34d";
      ctx.font = `700 12px ${FONT_NUM}`;
      ctx.fillText(`${mapClearedCount}/5 \u5173 (${mapProgressPct}%)`, bx + bw - 14, cy + 50);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(bx + 14, cy + 64, bw - 28, 8, 4);
      ctx.fill();
      if (mapProgressPct > 0) {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.roundRect(bx + 14, cy + 64, (bw - 28) * mapProgressPct / 100, 8, 4);
        ctx.fill();
      }
      ctx.textAlign = "left";
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("\u901A\u5173\u5956\u52B1", bx + 14, cy + 94);
      drawResourceIcon(ctx, "coin", bx + bw - 102, cy + 94, 16);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = "#fcd34d";
      ctx.fillText(`${currentStage.rewardCoins}`, bx + bw - 90, cy + 94);
      drawResourceIcon(ctx, "gem", bx + bw - 48, cy + 94, 16);
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(`${currentStage.rewardGems}`, bx + bw - 36, cy + 94);
      ctx.restore();
      if (totalNeeded > bodyAvail) {
        hits.addScroll(bx, by, bw, bodyAvail, lobby.helpModalScroll, totalNeeded - bodyAvail);
      }
    } else if (modal === "CODEX") {
      const viewX = bx;
      const viewY = by;
      const viewW = bw;
      const viewH = Math.max(80, my + mh - by - 14);
      const rowH = 74;
      const totalH = HERO_ORDER.length * rowH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(viewX, viewY, viewW, viewH);
      ctx.clip();
      const offset = lobby.codexScroll.offset;
      for (let i = 0; i < HERO_ORDER.length; i++) {
        const ry = viewY + i * rowH - offset;
        if (ry + rowH < viewY || ry > viewY + viewH) continue;
        const id = HERO_ORDER[i];
        const h = HEROES[id];
        ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
        ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(viewX, ry, viewW, rowH - 8, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#475569";
        ctx.beginPath();
        ctx.roundRect(viewX + 10, ry + 9, 48, 48, 12);
        ctx.fill();
        ctx.stroke();
        drawHeroIcon(ctx, id, viewX + 34, ry + 33, 38);
        ctx.textAlign = "left";
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = "#fcd34d";
        ctx.fillText(`${h.name} \xB7 ${h.weaponName}`, viewX + 68, ry + 20, viewW - 134);
        ctx.fillStyle = h.canStarter ? "rgba(16,185,129,0.2)" : "rgba(51,65,85,0.7)";
        ctx.beginPath();
        ctx.roundRect(viewX + viewW - 60, ry + 11, 50, 17, 5);
        ctx.fill();
        ctx.font = `800 9px ${FONT_STACK}`;
        ctx.fillStyle = h.canStarter ? "#6ee7b7" : "#cbd5e1";
        ctx.textAlign = "center";
        ctx.fillText(h.canStarter ? "\u53EF\u9996\u53D1" : "2~4\u53F7\u4F4D", viewX + viewW - 35, ry + 20);
        ctx.font = `500 11px ${FONT_STACK}`;
        ctx.fillStyle = "#cbd5e1";
        ctx.textAlign = "left";
        const dl = wrapLines(ctx, h.description, viewW - 80);
        if (dl[0]) ctx.fillText(dl[0], viewX + 68, ry + 38, viewW - 78);
        if (dl[1]) ctx.fillText(dl[1], viewX + 68, ry + 53, viewW - 78);
      }
      ctx.restore();
      hits.addScroll(viewX, viewY, viewW, viewH, lobby.codexScroll, totalH - viewH);
    } else if (modal === "PROFILE") {
      const bodyAvail = Math.max(280, my + mh - by - 14);
      const unlockedClasses = save.unlockedHeroClasses || ["gun"];
      const unlockedNpcs = save.unlockedNpcs || [];
      const avatarId = save.avatarId || save.avatarHeroClass || save.activeHeroClass;
      const avatars = [
        ...HERO_CLASS_ORDER.map((cid) => ({
          id: cid,
          kind: "hero",
          name: HERO_CLASSES[cid] && HERO_CLASSES[cid].name || cid,
          unlocked: unlockedClasses.includes(cid),
          condition: (HERO_CLASSES[cid] && HERO_CLASSES[cid].unlockStage) > 0 ? `\u901A\u5173\u7B2C ${HERO_CLASSES[cid].unlockStage} \u5173\u89E3\u9501\u82F1\u96C4\u300C${HERO_CLASSES[cid] && HERO_CLASSES[cid].name || cid}\u300D` : `\u521D\u59CB\u89E3\u9501\u82F1\u96C4\u300C${HERO_CLASSES[cid] && HERO_CLASSES[cid].name || cid}\u300D`
        })),
        ...NPC_ORDER.filter((nid) => NPCS[nid]).map((nid) => ({
          id: nid,
          kind: "npc",
          name: NPCS[nid].name,
          unlocked: unlockedNpcs.includes(nid),
          condition: `\u524D\u5F80\u7B2C ${NPCS[nid].unlockStage} \u5173\u51FB\u8D25\u5B88\u536B\u5E76\u51FB\u7834\u9B54\u7B3C\uFF0C\u6210\u529F\u89E3\u6551\u300C${NPCS[nid].name}\u300D\u5373\u53EF\u89E3\u9501`
        }))
      ];
      const unlockedAvatarCount = avatars.filter((a) => a.unlocked).length;
      const panelPad = 12;
      const avatarPanelH = Math.min(232, Math.max(160, Math.round(bodyAvail * 0.46)));
      ctx.fillStyle = "#fffdf7";
      ctx.strokeStyle = "#b78958";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, avatarPanelH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = "#4a2b13";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("\u5934\u50CF", bx + panelPad, by + 14);
      ctx.font = `700 10px ${FONT_NUM}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "right";
      ctx.fillText(`${unlockedAvatarCount}/${avatars.length}`, bx + bw - panelPad, by + 14);
      const gridX = bx + panelPad;
      const gridY = by + 28;
      const gridW = bw - panelPad * 2;
      const gridH = avatarPanelH - 38;
      const cellGap = 8;
      const cell = (gridW - cellGap * 4) / 5;
      const cols = 5;
      const rows = Math.ceil(avatars.length / cols);
      const totalGridH = rows * (cell + cellGap);
      if (!lobby.profileAvatarScroll) lobby.profileAvatarScroll = { offset: 0, maxScroll: 0 };
      const scrollOff = totalGridH > gridH ? lobby.profileAvatarScroll.offset : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(gridX, gridY, gridW, gridH);
      ctx.clip();
      avatars.forEach((item, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ax = gridX + col * (cell + cellGap);
        const ay = gridY + row * (cell + cellGap) - scrollOff;
        if (ay + cell < gridY || ay > gridY + gridH) return;
        const selected = avatarId === item.id;
        ctx.fillStyle = selected ? "#fde68a" : item.unlocked ? "#faeed6" : "#e6d5bc";
        ctx.strokeStyle = selected ? "#f59e0b" : item.unlocked ? "#b78958" : "#b99c74";
        ctx.lineWidth = selected ? 2 : 2;
        ctx.beginPath();
        ctx.roundRect(ax, ay, cell, cell, 11);
        ctx.fill();
        ctx.stroke();
        const innerPad = 3;
        const ix = ax + innerPad, iy = ay + innerPad, is = cell - innerPad * 2;
        ctx.fillStyle = makeLinearGradient(ctx, ix, iy, ix, iy + is, [[0, "#fef3c7"], [1, "#fcd34d"]]);
        ctx.strokeStyle = "rgba(146, 64, 14, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ix, iy, is, is, 9);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        if (!item.unlocked) ctx.globalAlpha = 0.65;
        if (item.kind === "hero") {
          const img = getHeroClassAvatarImage(item.id);
          if (img) ctx.drawImage(img, ix + 2, iy + 2, is - 4, is - 4);
          else drawHeroIcon(ctx, "bullet", ix + is / 2, iy + is / 2, is - 8);
        } else {
          const img = getNpcHeadIcon(item.id);
          if (img) ctx.drawImage(img, ix + 2, iy + 2, is - 4, is - 4);
          else drawNpcHeadIcon(ctx, item.id, ix + is / 2, iy + is / 2, is - 8);
        }
        ctx.restore();
        if (!item.unlocked) {
          ctx.fillStyle = "rgba(36, 21, 12, 0.55)";
          ctx.beginPath();
          ctx.roundRect(ix, iy, is, is, 9);
          ctx.fill();
          drawVectorIcon(ctx, "lock", ix + is / 2, iy + is / 2, 15, "#fcd34d", 2);
        }
        if (selected) {
          const bx2 = ax + cell - 4, by2 = ay + cell - 2;
          ctx.fillStyle = "#059669";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(bx2, by2, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawVectorIcon(ctx, "check", bx2, by2, 10, "#ffffff", 2.8);
        }
        const tapTop = Math.max(gridY, ay), tapBot = Math.min(gridY + gridH, ay + cell);
        if (tapBot > tapTop) {
          hits.add(ax, tapTop, cell, tapBot - tapTop, () => {
            soundFX.playClick();
            if (!item.unlocked) {
              if (lobby.showToast) lobby.showToast(item.condition);
              return;
            }
            lobby.onUpdateSave && lobby.onUpdateSave((prev) => ({
              ...prev,
              avatarId: item.id,
              ...item.kind === "hero" ? { avatarHeroClass: item.id } : {}
            }));
          });
        }
      });
      ctx.restore();
      if (totalGridH > gridH) {
        hits.addScroll(gridX, gridY, gridW, gridH, lobby.profileAvatarScroll, totalGridH - gridH);
      }
      let cy = by + avatarPanelH + 10;
      const rowGap = 10;
      const statColW = (bw - 8) / 2;
      const statH = 62;
      [
        { label: "\u5DF2\u89E3\u9501\u5173\u5361", value: `${save.maxUnlockedStage || 1} / 30` },
        { label: "\u7D2F\u8BA1\u51FB\u9000\u602A\u7269", value: `${save.totalKills || 0} \u53EA` }
      ].forEach((s, i) => {
        const sx = bx + i * (statColW + 8);
        ctx.fillStyle = "#faeed6";
        ctx.strokeStyle = "#dfc39b";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(sx, cy, statColW, statH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = `700 11px ${FONT_STACK}`;
        ctx.fillStyle = "#7c4d25";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(s.label, sx + 12, cy + 20);
        ctx.font = `900 18px ${FONT_NUM}`;
        ctx.fillStyle = i === 0 ? "#c2410c" : "#2b180c";
        ctx.fillText(s.value, sx + 12, cy + 43);
      });
      cy += statH + rowGap;
      const resH = 66;
      ctx.fillStyle = "#fffdf7";
      ctx.strokeStyle = "#b78958";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, resH, 12);
      ctx.fill();
      ctx.stroke();
      const resItems = [
        { t: "meat", v: save.stamina || 0, c: "#b45309" },
        { t: "coin", v: save.coins || 0, c: "#c2410c" },
        { t: "gem", v: save.gems || 0, c: "#047857" },
        { t: "ticket", v: save.tickets || 0, c: "#b45309" }
      ];
      resItems.forEach((r, idx) => {
        const rx = bx + (idx + 0.5) * bw / 4;
        drawResourceIcon(ctx, r.t, rx, cy + 21, 22);
        ctx.font = `900 12px ${FONT_NUM}`;
        ctx.fillStyle = r.c;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${r.v}`, rx, cy + 48);
      });
      cy += resH + rowGap;
      const infoH = 44;
      const infoRows = [
        {
          left: "\u4F53\u529B\u5B9A\u65F6\u56DE\u590D",
          right: (() => {
            const st = getStaminaRegenStatus(save, Date.now());
            return st.isFullOrOver ? `\u5DF2\u6EE1 ${save.stamina}/${save.maxStamina}\uFF08\u6682\u505C\uFF09` : `\u6BCF ${STAMINA_REGEN_MINUTES} \u5206\u949F +1\uFF08${st.nextLabel}\uFF09`;
          })()
        }
      ];
      infoRows.forEach((row) => {
        ctx.fillStyle = "#fffdf7";
        ctx.strokeStyle = "#b78958";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, cy, bw, infoH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = `700 11px ${FONT_STACK}`;
        ctx.fillStyle = "#7c4d25";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(row.left, bx + 12, cy + infoH / 2);
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "right";
        ctx.fillText(row.right, bx + bw - 12, cy + infoH / 2, bw - 100);
        cy += infoH + rowGap;
      });
    } else if ((modal === "SHOP_HELP" || modal === "WEAPON_HELP") && helpBlocksMeasured) {
      const viewY = by - 2;
      const viewH = Math.max(80, my + mh - by - 12);
      const totalBlocksH = helpBlocksMeasured.reduce((acc, b) => acc + b.bh + 10, 0);
      if (!lobby.helpModalScroll) lobby.helpModalScroll = { offset: 0, maxScroll: 0 };
      const scrollOff = totalBlocksH > viewH ? lobby.helpModalScroll.offset : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx - 2, viewY, bw + 4, viewH);
      ctx.clip();
      let cy = by - scrollOff;
      helpBlocksMeasured.forEach((b) => {
        ctx.fillStyle = b.bg;
        ctx.strokeStyle = b.border;
        ctx.beginPath();
        ctx.roundRect(bx, cy, bw, b.bh, 14);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = b.tc;
        ctx.textAlign = "left";
        ctx.fillText(b.title, bx + 12, cy + 16);
        ctx.font = `500 11px ${FONT_STACK}`;
        ctx.fillStyle = "#cbd5e1";
        b.lines.forEach((ln, li) => ctx.fillText(ln, bx + 12, cy + 34 + li * 16));
        cy += b.bh + 10;
      });
      ctx.restore();
      if (totalBlocksH > viewH) {
        hits.addScroll(bx, viewY, bw, viewH, lobby.helpModalScroll, totalBlocksH - viewH);
      }
    }
  }
  function renderDiamondConfirmModal(ctx, W, H, hits, lobby) {
    const pack = lobby.pendingDiamondPack;
    const hasBonus = !(lobby.save.firstRechargeClaimed || {})[pack.id];
    ctx.fillStyle = "rgba(2, 6, 23, 0.8)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      lobby.pendingDiamondPack = null;
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const { mx, my, mw, mh } = computeModalBox(W, H, 316, hasBonus ? 286 : 254, {
      minMarginX: 16,
      minTop,
      maxBot
    });
    hits.add(mx, my, mw, mh, () => {
    });
    ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
      [0, "#1e293b"],
      [1, "#020617"]
    ]);
    ctx.strokeStyle = "rgba(52, 211, 153, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 24);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 18px ${FONT_STACK}`;
    ctx.fillStyle = "#6ee7b7";
    ctx.textAlign = "center";
    ctx.fillText("\u94BB\u77F3\u5546\u5E97\u8865\u7ED9\u786E\u8BA4", W / 2, my + 30);
    ctx.font = `500 12px ${FONT_STACK}`;
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("\u5355\u673A\u4F53\u9A8C\u7248\u53EF\u76F4\u63A5\u9886\u53D6\u5BF9\u5E94\u94BB\u77F3\u793C\u5305", W / 2, my + 52);
    const boxH = hasBonus ? 142 : 112;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
    ctx.beginPath();
    ctx.roundRect(mx + 20, my + 70, mw - 40, boxH, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = makeLinearGradient(ctx, W / 2 - 32, my + 84, W / 2 + 32, my + 148, [
      [0, "#c084fc"],
      [1, "#7e22ce"]
    ]);
    ctx.strokeStyle = "#0b0d14";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 32, my + 82, 64, 64, 14);
    ctx.fill();
    ctx.stroke();
    const packGem = getShopGraphic("pack_gem");
    if (packGem) ctx.drawImage(packGem, W / 2 - 22, my + 92, 44, 44);
    ctx.font = `800 20px ${FONT_NUM}`;
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(`${pack.amountLabel} \u94BB\u77F3`, W / 2, my + 165);
    if (hasBonus) {
      ctx.fillStyle = "rgba(244, 63, 94, 0.2)";
      ctx.strokeStyle = "rgba(251, 113, 133, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 96, my + 181, 192, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = "#fecdd3";
      ctx.fillText(`\u9996\u5145\u7279\u60E0 \xB7 \u989D\u5916\u8D60\u9001 ${pack.bonusLabel} \u94BB\u77F3`, W / 2, my + 192);
    }
    const by = my + mh - 56;
    const bw = (mw - 50) / 2;
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(mx + 20, by, bw, 38, 12);
    ctx.fill();
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText("\u53D6\u6D88", mx + 20 + bw / 2, by + 19);
    hits.add(mx + 20, by, bw, 38, () => {
      lobby.pendingDiamondPack = null;
    });
    const bx2 = mx + 30 + bw;
    const py = draw3DButton(ctx, bx2, by, bw, 38, {
      radius: 12,
      topColor: "#4ade80",
      bottomColor: "#16a34a",
      borderColor: "#0b0d14",
      borderWidth: 2,
      lipColor: "#14532d",
      lipDepth: 3
    });
    drawOutlinedText(ctx, `${pack.priceYuan}\u5143 \xB7 \u7ACB\u5373\u9886\u53D6`, bx2 + bw / 2, py + 19, {
      font: `800 12px ${FONT_STACK}`
    });
    hits.add(bx2, by, bw, 38, () => lobby.handleConfirmDiamondPack(pack));
  }
  function renderAdModal(ctx, W, H, hits, lobby) {
    const ad = lobby.pendingAdAction;
    const secLeft = Math.max(0, Math.ceil(ad.secondsLeft));
    const finished = secLeft <= 0;
    ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
    });
    const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
    const { mx, my, mw, mh } = computeModalBox(W, H, 316, 296, {
      minMarginX: 16,
      minTop,
      maxBot
    });
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = "#67e8f9";
    ctx.textAlign = "left";
    ctx.fillText(ad.title, mx + 16, my + 24);
    drawVectorIcon(ctx, "close", mx + mw - 24, my + 24, 16, "#94a3b8", 2.2);
    hits.add(mx + mw - 42, my + 6, 36, 36, () => {
      lobby.pendingAdAction = null;
    });
    const stageH = Math.max(96, mh - 134);
    ctx.fillStyle = makeLinearGradient(ctx, mx + 16, my + 44, mx + mw - 16, my + 44 + stageH, [
      [0, "#1e293b"],
      [0.5, "#083344"],
      [1, "#0f172a"]
    ]);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(mx + 16, my + 44, mw - 32, stageH, 12);
    ctx.fill();
    ctx.stroke();
    if (!finished) {
      drawVectorIcon(ctx, "playCircle", W / 2, my + 98, 48, "#67e8f9", 2);
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText("\u6FC0\u52B1\u89C6\u9891\u64AD\u653E\u4E2D...", W / 2, my + 144);
      ctx.font = `700 12px ${FONT_NUM}`;
      ctx.fillStyle = "#fcd34d";
      ctx.fillText(`${secLeft} \u79D2\u540E\u53EF\u9886\u53D6\u5956\u52B1`, W / 2, my + 168);
    } else {
      ctx.fillStyle = "#fcd34d";
      ctx.beginPath();
      ctx.arc(W / 2, my + 98, 22, 0, Math.PI * 2);
      ctx.fill();
      drawVectorIcon(ctx, "check", W / 2, my + 98, 26, "#020617", 3);
      ctx.font = `800 15px ${FONT_STACK}`;
      ctx.fillStyle = "#fcd34d";
      ctx.textAlign = "center";
      ctx.fillText("\u89C2\u770B\u5B8C\u6210\uFF01", W / 2, my + 142);
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(ad.rewardText, W / 2, my + 168, mw - 52);
    }
    const by = my + mh - 58;
    draw3DButton(ctx, mx + 16, by, mw - 32, 42, {
      radius: 12,
      topColor: finished ? "#fcd34d" : "#334155",
      bottomColor: finished ? "#f59e0b" : "#334155",
      borderWidth: 0,
      lipColor: finished ? "#92400e" : null,
      lipDepth: finished ? 3 : 0
    });
    ctx.font = `800 13px ${FONT_STACK}`;
    ctx.fillStyle = finished ? "#020617" : "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText(
      finished ? `\u7ACB\u5373\u9886\u53D6\uFF08${ad.rewardText}\uFF09` : `\u8BF7\u7B49\u5F85 ${secLeft}s`,
      W / 2,
      by + 21,
      mw - 48
    );
    if (finished) {
      hits.add(mx + 16, by, mw - 32, 42, () => {
        soundFX.playChestUnlock();
        const fn = ad.onClaim;
        lobby.pendingAdAction = null;
        fn();
      });
    }
  }
  function renderRewardShowcaseModal(ctx, W, H, hits, lobby) {
    const rs = lobby.rewardShowcase;
    const safeBottom = lobby._layoutBounds && lobby._layoutBounds.safeBottom || 0;
    const giverCfg = rs.giverNpcId ? NPCS[rs.giverNpcId] : null;
    const itemCount = rs.items && rs.items.length || 0;
    const isCompactGrid = itemCount >= 5;
    ctx.fillStyle = "rgba(2, 6, 23, 0.42)";
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      lobby.dismissRewardShowcase();
    });
    const bannerW = Math.min(304, Math.round(W * 0.86));
    const bannerH = Math.round(bannerW * 9 / 16);
    const perRowMax = isCompactGrid ? 4 : 3;
    const rows = Math.max(1, Math.ceil(itemCount / perRowMax));
    const cardW = isCompactGrid ? 66 : itemCount <= 2 ? 88 : 74;
    const cardH = isCompactGrid ? 62 : 70;
    const cardGap = isCompactGrid ? 8 : 12;
    const gridH = rows * cardH + Math.max(0, rows - 1) * cardGap;
    const extraSubH = rs.subtitle ? 26 : 0;
    const extraChestH = rs.chestTier ? 54 : 0;
    const stackH = bannerH + extraSubH + extraChestH + gridH + 44;
    const bottomReserve = giverCfg ? 94 + safeBottom : 24 + safeBottom;
    const availCenterY = Math.round((H - bottomReserve) * 0.5);
    const startY = Math.max(24, Math.round(availCenterY - stackH * 0.5));
    ctx.save();
    const glowCy = startY + bannerH * 0.56 + extraSubH + gridH * 0.42;
    const rg = ctx.createRadialGradient(W / 2, glowCy, 10, W / 2, glowCy, 155);
    rg.addColorStop(0, "rgba(253, 224, 71, 0.3)");
    rg.addColorStop(0.5, "rgba(251, 191, 36, 0.09)");
    rg.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(W / 2, glowCy, 155, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const bannerX = Math.round((W - bannerW) / 2);
    const bannerY = startY;
    const ribbonImg = getSprite("reward_ribbon_header");
    if (ribbonImg) {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(ribbonImg, bannerX, bannerY, bannerW, bannerH);
      ctx.restore();
    } else {
      draw3DButton(ctx, bannerX + 24, bannerY + bannerH * 0.48, bannerW - 48, bannerH * 0.34, {
        radius: 14,
        topColor: "#fb7185",
        midColor: "#ef4444",
        bottomColor: "#b91c1c",
        borderColor: "#450a0a",
        borderWidth: 2.5,
        lipColor: "#7f1d1d",
        lipDepth: 4
      });
    }
    drawOutlinedText(ctx, rs.title, W / 2, bannerY + bannerH * 0.642, {
      font: `800 18px ${FONT_STACK}`,
      fill: "#fef08a",
      stroke: "#0b0d14",
      lineWidth: 3.8,
      maxWidth: bannerW * 0.58
    });
    let cy = bannerY + bannerH - 2;
    if (rs.subtitle) {
      ctx.save();
      ctx.font = `800 11px ${FONT_STACK}`;
      const subW = Math.min(W - 36, Math.round(ctx.measureText(rs.subtitle).width + 24));
      ctx.fillStyle = "rgba(15, 23, 42, 0.48)";
      ctx.strokeStyle = "rgba(253, 230, 138, 0.38)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect((W - subW) / 2, cy, subW, 21, 10.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(rs.subtitle, W / 2, cy + 10.8, subW - 16);
      ctx.restore();
      cy += 27;
    }
    if (rs.chestTier) {
      const floatY = Math.sin(lobby.animTime * 3.5) * 3;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      drawChestGraphic(ctx, rs.chestTier, W / 2, cy + 22 + floatY, 44);
      ctx.restore();
      cy += 52;
    } else {
      cy += 6;
    }
    for (let row = 0; row < rows; row++) {
      const startIdx = row * perRowMax;
      const rowItems = rs.items.slice(startIdx, startIdx + perRowMax);
      const rowW = rowItems.length * cardW + Math.max(0, rowItems.length - 1) * cardGap;
      const rowStartX = Math.round((W - rowW) / 2);
      const iy = cy + row * (cardH + cardGap);
      rowItems.forEach((it, col) => {
        const ix = rowStartX + col * (cardW + cardGap);
        const tColor = it.type === "coin" ? "#fcd34d" : it.type === "gem" ? "#6ee7b7" : it.type === "meat" ? "#fdba74" : it.type === "ticket" ? "#fef08a" : "#67e8f9";
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = "rgba(15, 23, 42, 0.36)";
        ctx.strokeStyle = "rgba(253, 230, 138, 0.52)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(ix, iy, cardW, cardH, 20);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        const iconY = iy + (isCompactGrid ? 25 : 29);
        const shardReward = it.type === "hero" && ((it.label || "").includes("\u788E\u7247") || (it.amountText || "").includes("\u788E\u7247") || /^\+/.test(it.amountText || ""));
        if (shardReward) {
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
          ctx.shadowBlur = 6;
          drawShardIcon(ctx, ix + cardW / 2, iconY, isCompactGrid ? 42 : 50);
          ctx.restore();
          if (it.heroId) {
            drawHeroIcon(ctx, it.heroId, ix + cardW / 2, iconY, isCompactGrid ? 24 : 28);
          }
        } else if (it.type === "hero" && it.heroId) {
          drawHeroIcon(ctx, it.heroId, ix + cardW / 2, iconY, isCompactGrid ? 30 : 36);
        } else if (it.type !== "hero") {
          drawResourceIcon(ctx, it.type, ix + cardW / 2, iconY, isCompactGrid ? 26 : 32);
        }
        drawOutlinedText(ctx, it.amountText, ix + cardW / 2, iy + cardH - 11, {
          font: `800 ${isCompactGrid ? 12 : 13.5}px ${FONT_NUM}`,
          fill: tColor,
          stroke: "#020617",
          lineWidth: 2.8,
          maxWidth: cardW - 8
        });
      });
    }
    const hintY = cy + gridH + 16;
    const hintAlpha = 0.65 + Math.sin(lobby.animTime * 4) * 0.35;
    ctx.save();
    ctx.globalAlpha = hintAlpha;
    ctx.fillStyle = "rgba(15, 23, 42, 0.52)";
    ctx.strokeStyle = "rgba(253, 230, 138, 0.38)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 64, hintY, 128, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\u8F7B\u89E6\u4EFB\u610F\u4F4D\u7F6E\u6536\u4E0B", W / 2, hintY + 11.5);
    ctx.restore();
    if (giverCfg) {
      const nx = 14;
      const ny = H - safeBottom - 128 - 73;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = makeLinearGradient(ctx, nx, ny, nx, ny + 54, [
        [0, "#fef3c7"],
        [1, "#fde68a"]
      ]);
      ctx.strokeStyle = "#3b1e0a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(nx, ny, 54, 54, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawNpcHeadIcon(ctx, rs.giverNpcId, nx + 27, ny + 27, 44);
      ctx.fillStyle = "#3b1e0a";
      ctx.beginPath();
      ctx.roundRect(nx + 4, ny + 58, 46, 15, 7.5);
      ctx.fill();
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(giverCfg.name, nx + 27, ny + 65.8);
      const bx = nx + 62;
      const by = ny + 12;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "rgba(255, 251, 235, 0.96)";
      ctx.strokeStyle = "#3b1e0a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(bx, by, 132, 30, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.font = `800 11.5px ${FONT_STACK}`;
      ctx.fillStyle = "#3b1e0a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u300C\u8BF7\u60A8\u4E00\u5B9A\u6536\u4E0B\uFF01\u300D", bx + 66, by + 15.5);
    }
  }

  // src/unified/screens/heroDeployPanel.js
  var STATE_KEY = "_heroDeploy";
  var ROMAN = ["I", "II", "III", "IV"];
  function ensureState(lobby) {
    if (!lobby[STATE_KEY]) {
      const activeClass = lobby.save.activeHeroClass || "gun";
      const force = lobby.save.tutorialStep === "FORCE_UPGRADE" && !lobby.save.tutorialUpgradedInForce;
      const firstEquipped = (lobby.save.equippedSlots || []).find((id) => !isDefaultHeroWeapon(id));
      const firstOwned = (lobby.save.unlockedHeroes || []).find((id) => !isDefaultHeroWeapon(id));
      lobby[STATE_KEY] = {
        viewingClass: activeClass,
        sideTab: force ? "ENHANCE" : "EQUIP",
        portraitOnly: false,
        pickingSlotIdx: null,
        selectedWeaponId: firstEquipped || firstOwned || EQUIPPABLE_WEAPON_ORDER[0] || "wukong",
        weaponFilter: "all",
        focusedAffixIdx: null,
        affixTipAnchor: null,
        scrollY: 0
      };
    }
    return lobby[STATE_KEY];
  }
  function fmtCoin(n) {
    return String(n == null ? 0 : n);
  }
  function fmtStat(n) {
    return Number(n == null ? 0 : n).toLocaleString("en-US");
  }
  function clearAffixTip(st) {
    st.focusedAffixIdx = null;
    st.affixTipAnchor = null;
  }
  function drawTopResourcePill(ctx, type, value, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(61,35,18,0.92)";
    ctx.strokeStyle = "#8b5a2b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    drawResourceIcon(ctx, type, x + 12, y + h / 2, 14);
    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = type === "gem" ? "#6ee7b7" : "#fcd34d";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(fmtCoin(value), x + 23, y + h / 2 + 0.5);
    ctx.restore();
  }
  function drawAffixIcon(ctx, affixId, unlocked, cx, cy, size) {
    const color = unlocked ? "#ffffff" : "#7c5e3c";
    switch (affixId) {
      case "gun_firepower":
        drawVectorIcon(ctx, "swords", cx, cy, size, color, 2);
        return;
      case "gun_crit": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(size / 24, size / 24);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(0, 11);
        ctx.moveTo(-11, 0);
        ctx.lineTo(11, 0);
        ctx.stroke();
        ctx.restore();
        return;
      }
      case "gun_volley":
        drawVectorIcon(ctx, "zap", cx, cy, size, color, 2);
        return;
      case "magic_arcane":
        drawVectorIcon(ctx, "sparkles", cx, cy, size, color, 2);
        return;
      case "magic_frost": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(size / 24, size / 24);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI / 3;
          ctx.beginPath();
          ctx.moveTo(-Math.cos(a) * 10, -Math.sin(a) * 10);
          ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      case "magic_burn":
        drawVectorIcon(ctx, "flame", cx, cy, size, color, 2);
        return;
      case "bow_pierce": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(size / 24, size / 24);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        [-6, 0, 6].forEach((dy, i) => {
          ctx.beginPath();
          ctx.moveTo(-10, dy);
          ctx.lineTo(7 - i * 2, dy);
          ctx.stroke();
        });
        ctx.restore();
        return;
      }
      case "bow_siphon":
        drawVectorIcon(ctx, "heart", cx, cy, size, color, 2);
        return;
      case "bow_berserk": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(size / 24, size / 24);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(0, -9);
        ctx.moveTo(0, 9);
        ctx.lineTo(0, 12);
        ctx.moveTo(-12, 0);
        ctx.lineTo(-9, 0);
        ctx.moveTo(9, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.restore();
        return;
      }
      case "cannon_fortify":
        drawVectorIcon(ctx, "shield", cx, cy, size, color, 2);
        return;
      case "cannon_impact":
        drawVectorIcon(ctx, "hammer", cx, cy, size, color, 2);
        return;
      case "cannon_bounty":
        drawVectorIcon(ctx, "coins", cx, cy, size, color, 2);
        return;
      default:
        drawVectorIcon(ctx, "sparkles", cx, cy, size, color, 2);
    }
  }
  function drawMaterialChip(ctx, tier, cx, cy, size) {
    drawMaterialIcon(ctx, tier, cx, cy, size);
  }
  function drawArrowUpCircle(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(0, -6);
    ctx.moveTo(-4, -2);
    ctx.lineTo(0, -6);
    ctx.lineTo(4, -2);
    ctx.stroke();
    ctx.restore();
  }
  function drawAffixLockBadge(ctx, cx, cy, size) {
    const r = size / 2;
    ctx.save();
    ctx.fillStyle = "#4a2b13";
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.08, size * 0.17, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#fcd34d";
    ctx.fillRect(cx - size * 0.22, cy - size * 0.06, size * 0.44, size * 0.3);
    ctx.restore();
  }
  function renderHeroDeployPanel(ctx, W, H, hits, lobby, topInset = 0) {
    const save = lobby.save;
    const st = ensureState(lobby);
    const force = save.tutorialStep === "FORCE_UPGRADE" && !save.tutorialUpgradedInForce;
    const isStage5UpgradeGuide = !force && save.stage5FailGuidePhase === "GUIDING_UPGRADES";
    if (st._prevStage5Phase === void 0) {
      st._prevStage5Phase = save.stage5FailGuidePhase;
    } else {
      const prevPhase = st._prevStage5Phase;
      st._prevStage5Phase = save.stage5FailGuidePhase;
      if (prevPhase === "GUIDING_UPGRADES" && save.stage5FailGuidePhase === "POST_UPGRADE_DIALOGUE" && !st._stage5CloseScheduled) {
        st._stage5CloseScheduled = true;
        lobby.showToast && lobby.showToast("\u5168\u90E8\u53EF\u5F3A\u5316\u9879\u5DF2\u5B8C\u6210\uFF01\u8FD4\u56DE\u5BB6\u56ED\u7EE7\u7EED\u5BF9\u8BDD");
        const finishStage5 = () => {
          st._stage5CloseScheduled = false;
          if (lobby.activeTab === "UPGRADE") {
            lobby.activeTab = "IDLE";
          }
        };
        if (typeof setTimeout !== "undefined") setTimeout(finishStage5, 480);
        else finishStage5();
      }
    }
    ctx.fillStyle = "#24150c";
    ctx.fillRect(0, 0, W, H);
    const backdrop = getImage(GAME_IMAGES2.armoryStageBackdrop) || getShopGraphic("workshop_banner");
    if (backdrop && backdrop.width && backdrop.height) {
      const ir = backdrop.width / backdrop.height;
      const tr = W / H;
      let bw, bh;
      if (ir > tr) {
        bh = H;
        bw = H * ir;
      } else {
        bw = W;
        bh = W / ir;
      }
      const bx = (W - bw) / 2;
      const by = Math.min(0, H - bh);
      ctx.drawImage(backdrop, bx, by, bw, bh);
    }
    ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
      [0, "rgba(20,11,5,0.22)"],
      [0.45, "rgba(20,11,5,0.02)"],
      [1, "rgba(20,11,5,0.16)"]
    ]);
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, topInset);
    const hitsNoInset = {
      add: (x, y, w, h, fn, z = 0) => hits.add(x, y - topInset, w, h, fn, z),
      addScroll: (x, y, w, h, state, max) => hits.addScroll(x, y - topInset, w, h, state, max),
      addSlider: (x, y, w, h, fn) => hits.addSlider(x, y - topInset, w, h, fn),
      addPan: (x, y, w, h, state, minX, maxX, minY, maxY) => hits.addPan(x, y - topInset, w, h, state, minX, maxX, minY, maxY)
    };
    const barY = 8;
    const barH = 24;
    const chipGap = 4;
    const chipW = Math.min(60, Math.floor((W - 16 - 5 * chipGap) / 6));
    const allChipsW = 6 * chipW + 5 * chipGap;
    const barX = (W - allChipsW) / 2;
    MATERIAL_TIER_ORDER.forEach((tier, i) => {
      var _a;
      const mx = barX + i * (chipW + chipGap);
      ctx.save();
      ctx.fillStyle = "rgba(61,35,18,0.92)";
      ctx.strokeStyle = "#8b5a2b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mx, barY, chipW, barH, barH / 2);
      ctx.fill();
      ctx.stroke();
      drawMaterialChip(ctx, tier, mx + 12, barY + barH / 2, 14);
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(fmtCoin(((_a = save.materials) == null ? void 0 : _a[tier]) || 0), mx + 22, barY + barH / 2 + 0.5);
      ctx.restore();
    });
    drawTopResourcePill(ctx, "gem", save.gems, barX + 4 * (chipW + chipGap), barY, chipW, barH);
    drawTopResourcePill(ctx, "coin", save.coins, barX + 5 * (chipW + chipGap), barY, chipW, barH);
    const classId = HERO_CLASS_ORDER.includes(st.viewingClass) ? st.viewingClass : save.activeHeroClass || "gun";
    const cfg = HERO_CLASSES[classId] || HERO_CLASSES.gun;
    const unlockedClasses = save.unlockedHeroClasses || ["gun"];
    const isUnlocked = unlockedClasses.includes(classId);
    const isActive = (save.activeHeroClass || "gun") === classId;
    const heroLv = save.heroCharacterLevels && save.heroCharacterLevels[classId] || 1;
    const heroBt = save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId] || 0;
    const loadout = getHeroActiveLoadout(save);
    const maxSlots = getHeroMaxSlotCount(save);
    const combat = getHeroCombatStats(
      classId,
      heroLv,
      heroBt,
      loadout,
      save.heroLevels || {},
      save.weaponBreakthroughs || {}
    );
    const heroCanUpgradeOrBt = canHeroClassUpgradeOrBreakthrough(save, classId);
    const anyWeaponCanUpgrade = hasAnyWeaponUpgradeAvailable(save);
    const otherHeroCanUpgrade = unlockedClasses.some(
      (cid) => cid !== classId && canHeroClassUpgradeOrBreakthrough(save, cid)
    );
    const activeHeroClassId = save.activeHeroClass || "gun";
    const isViewingActiveHero = classId === activeHeroClassId;
    const activeHeroCanUpgrade = canHeroClassUpgradeOrBreakthrough(save, activeHeroClassId);
    const activeHeroConfig = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
    const showRightArrowDot = isStage5UpgradeGuide ? !isViewingActiveHero && activeHeroCanUpgrade : otherHeroCanUpgrade;
    const topY = barY + barH + 6;
    const headerH = 32;
    const closeSize = 32;
    const closeX = W - 12 - closeSize;
    if (isStage5UpgradeGuide) {
      const guideText = !isViewingActiveHero && activeHeroCanUpgrade ? anyWeaponCanUpgrade ? `\u5DE5\u5320\u6307\u5F15\uFF1A\u8BF7\u5207\u56DE\u51FA\u6218\u82F1\u96C4\u300C${activeHeroConfig.name}\u300D\u5E76\u5B8C\u6210\u82F1\u96C4\u4E0E\u6B66\u5668\u5F3A\u5316` : `\u5DE5\u5320\u6307\u5F15\uFF1A\u8BF7\u5207\u56DE\u51FA\u6218\u82F1\u96C4\u300C${activeHeroConfig.name}\u300D\u5B8C\u6210\u5F3A\u5316` : activeHeroCanUpgrade && anyWeaponCanUpgrade ? "\u5DE5\u5320\u6307\u5F15\uFF1A\u8BF7\u5B8C\u6210\u5F53\u524D\u51FA\u6218\u82F1\u96C4\u4E0E\u6240\u6709\u5E26\u7EA2\u70B9\u6B66\u5668\u5F3A\u5316" : activeHeroCanUpgrade ? "\u5DE5\u5320\u6307\u5F15\uFF1A\u8BF7\u5347\u7EA7\u6216\u7A81\u7834\u5F53\u524D\u51FA\u6218\u82F1\u96C4\uFF08\u5E26\u7EA2\u70B9\uFF09" : "\u5DE5\u5320\u6307\u5F15\uFF1A\u8BF7\u70B9\u51FB\u300C\u5F3A\u5316\u300D\u5B8C\u6210\u6240\u6709\u5E26\u7EA2\u70B9\u6B66\u5668";
      const maxPillW = Math.max(120, closeX - 20);
      ctx.font = `900 10.5px ${FONT_STACK}`;
      const pillW = Math.min(maxPillW, Math.round(ctx.measureText(guideText).width + 32));
      const pillH = 26;
      const pillX = 12;
      const pillY = topY + 3;
      ctx.save();
      ctx.fillStyle = "rgba(251, 191, 36, 0.96)";
      ctx.strokeStyle = "#3b1e0a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, "hammer", pillX + 14, pillY + pillH / 2, 13, "#7c2d12", 2);
      ctx.fillStyle = "#2b180c";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(guideText, pillX + 24, pillY + pillH / 2 + 0.5, pillW - 32);
      ctx.restore();
    }
    if (!force) {
      ctx.save();
      const cg = ctx.createLinearGradient(closeX, topY, closeX, topY + closeSize);
      cg.addColorStop(0, "#fb7185");
      cg.addColorStop(1, "#e11d48");
      ctx.fillStyle = cg;
      ctx.strokeStyle = "#4a2b13";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(closeX, topY, closeSize, closeSize, 11);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      const ccx = closeX + closeSize / 2, ccy = topY + closeSize / 2;
      ctx.beginPath();
      ctx.moveTo(ccx - 5, ccy - 5);
      ctx.lineTo(ccx + 5, ccy + 5);
      ctx.moveTo(ccx + 5, ccy - 5);
      ctx.lineTo(ccx - 5, ccy + 5);
      ctx.stroke();
      ctx.restore();
      hits.add(closeX, topY, closeSize, closeSize, () => {
        soundFX.playClick();
        lobby.activeTab = "IDLE";
      });
    }
    ctx.translate(0, -topInset);
    const stageTop = topY + headerH + 6;
    const stageBottom = H - 8;
    const stageH = stageBottom - stageTop;
    const pose = getHeroClassPoseImage(classId);
    if (pose) {
      const ph = st.portraitOnly ? stageH * 0.82 : stageH * 0.76;
      const pw = ph * 0.72;
      const pxc = st.portraitOnly ? W / 2 : W * 0.32;
      const px = pxc - pw / 2;
      const bottomRatio = st.portraitOnly ? 0.16 : 0.17;
      const py = stageBottom - stageH * bottomRatio - ph;
      ctx.save();
      if (!isUnlocked) ctx.globalAlpha = 0.75;
      ctx.fillStyle = "rgba(22,11,4,0.62)";
      ctx.beginPath();
      ctx.ellipse(pxc, py + ph * 0.98, pw * 0.46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(16,8,3,0.6)";
      ctx.beginPath();
      ctx.ellipse(pxc, py + ph * 0.97, pw * 0.28, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      if (cfg.accentColor) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = cfg.accentColor;
        ctx.beginPath();
        ctx.ellipse(pxc, py + ph * 0.97, pw * 0.52, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.drawImage(pose, px, py, pw, ph);
      ctx.restore();
    }
    if (!force) {
      const arrowW = 32, arrowH = 48;
      const arrowY = stageTop + stageH / 2 - arrowH / 2;
      const pulseAlpha = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
      [-1, 1].forEach((dir) => {
        const ax = dir < 0 ? 6 : W - 6 - arrowW;
        if (dir > 0 && isStage5UpgradeGuide && !isViewingActiveHero && activeHeroCanUpgrade) {
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${pulseAlpha.toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(ax - 3, arrowY - 3, arrowW + 6, arrowH + 6, 13);
          ctx.stroke();
          ctx.restore();
        }
        draw3DButton(ctx, ax, arrowY, arrowW, arrowH, {
          radius: 11,
          topColor: "rgba(74,43,19,0.85)",
          midColor: "#4a2b13",
          bottomColor: "#3d2312",
          borderColor: "#fcd34d",
          borderWidth: 2,
          lipDepth: 2
        });
        ctx.font = `800 24px ${FONT_NUM}`;
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(dir < 0 ? "\u2039" : "\u203A", ax + arrowW / 2, arrowY + arrowH / 2);
        if (dir > 0 && showRightArrowDot) {
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(ax + arrowW, arrowY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        hitsNoInset.add(ax - 2, arrowY - 2, arrowW + 4, arrowH + 4, () => {
          soundFX.playClick();
          const idx = HERO_CLASS_ORDER.indexOf(classId);
          st.viewingClass = HERO_CLASS_ORDER[(idx + dir + HERO_CLASS_ORDER.length) % HERO_CLASS_ORDER.length];
          clearAffixTip(st);
          st.pickingSlotIdx = null;
        });
      });
    }
    ctx.translate(0, topInset);
    const previewW = 92, previewH = 32;
    const previewX = 8;
    const previewY = stageTop + 12;
    draw3DButton(ctx, previewX, previewY, previewW, previewH, {
      radius: 11,
      topColor: "#5e381b",
      midColor: "#4a2b13",
      bottomColor: "#3d2312",
      borderColor: "#fbbf24",
      borderWidth: 2,
      lipDepth: 2
    });
    drawVectorIcon(ctx, st.portraitOnly ? "eye" : "eyeOff", previewX + 12, previewY + previewH / 2, 13, "#fcd34d", 2);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(st.portraitOnly ? "\u663E\u793A\u9762\u677F" : "\u7ACB\u7ED8\u9884\u89C8", previewX + 21, previewY + previewH / 2 + 0.5);
    hits.add(previewX, previewY, previewW, previewH, () => {
      soundFX.playClick();
      st.portraitOnly = !st.portraitOnly;
      clearAffixTip(st);
    });
    ctx.translate(0, -topInset);
    if (!st.portraitOnly) {
      const panelRight = W - 40;
      const panelW = Math.min(285, W - 95 - 40);
      const px = panelRight - panelW;
      const cardW = Math.min(195, panelW);
      const cardX = panelRight - cardW;
      const cardH = 40;
      const cardPanelGap = 6;
      const hudInnerTop = stageTop + 8;
      const hudInnerH = Math.max(0, stageH - 16);
      const panelH = Math.min(376, Math.max(120, hudInnerH - 54));
      const stackH = cardH + cardPanelGap + panelH;
      const cardY = hudInnerTop + Math.max(0, (hudInnerH - stackH) / 2);
      const cardDrawY = cardY - 8;
      ctx.save();
      ctx.fillStyle = "rgba(74,43,19,0.65)";
      ctx.beginPath();
      ctx.roundRect(cardX, cardDrawY + 3, cardW, cardH, 16);
      ctx.fill();
      ctx.fillStyle = "rgba(255,248,234,0.70)";
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardDrawY, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const badgeX = cardX + 10, badgeY = cardDrawY + 6;
      ctx.fillStyle = makeLinearGradient(ctx, badgeX, badgeY, badgeX, badgeY + 28, [
        [0, "#6b4423"],
        [1, "#3d2312"]
      ]);
      ctx.strokeStyle = "#fcd34d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, 28, 28, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 12px ${FONT_NUM}`;
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ROMAN[heroBt] || "I", badgeX + 14, badgeY + 15);
      const depText = isActive ? "\u2713 \u51FA\u9635\u4E2D" : isUnlocked ? "\u8BBE\u4E3A\u51FA\u9635" : `\u{1F48E}${cfg.unlockGems}`;
      ctx.font = `900 10px ${FONT_STACK}`;
      const depW = Math.max(58, Math.min(78, Math.round(ctx.measureText(depText).width + 20)));
      const depH = 24;
      const depX = cardX + cardW - depW - 10;
      const depY = cardDrawY + (cardH - depH) / 2;
      const nameX = badgeX + 28 + 6;
      ctx.font = `900 15px ${FONT_STACK}`;
      const nameMaxW = Math.max(24, depX - 6 - nameX - 32);
      ctx.fillStyle = "#2b180c";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.name, nameX, cardDrawY + cardH / 2, nameMaxW);
      const nameW = Math.min(ctx.measureText(cfg.name).width, nameMaxW);
      const statX = nameX + nameW + 6;
      const statMaxW = Math.max(20, depX - statX - 6);
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.fillText("\u6218\u6597\u529B", statX, cardDrawY + 13, statMaxW);
      ctx.font = `900 16px ${FONT_NUM}`;
      ctx.fillStyle = "#2b180c";
      ctx.fillText(fmtStat(combat.combatPower), statX, cardDrawY + 28, statMaxW);
      draw3DButton(ctx, depX, depY, depW, depH, {
        radius: 10,
        topColor: isActive ? "#4ade80" : isUnlocked ? "#38bdf8" : save.gems >= (cfg.unlockGems || 0) ? "#a855f7" : "#6b523e",
        midColor: isActive ? "#16a34a" : isUnlocked ? "#0284c7" : "#7e22ce",
        bottomColor: isActive ? "#15803d" : isUnlocked ? "#0369a1" : "#6b21a8",
        borderColor: "#3d2312",
        borderWidth: 1.8,
        lipDepth: 2
      });
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(depText, depX + depW / 2, depY + depH / 2, depW - 10);
      hitsNoInset.add(depX, depY, depW, depH, () => {
        if (isActive) return;
        if (!isUnlocked) {
          if (cfg.unlockGems > 0 && save.gems >= cfg.unlockGems) {
            soundFX.playChestUnlock();
            lobby.onUpdateSave((prev) => {
              var _a, _b, _c;
              const next = {
                ...prev,
                gems: prev.gems - cfg.unlockGems,
                unlockedHeroClasses: [.../* @__PURE__ */ new Set([...prev.unlockedHeroClasses || ["gun"], classId])],
                activeHeroClass: classId,
                avatarHeroClass: classId,
                heroCharacterLevels: { ...prev.heroCharacterLevels || {}, [classId]: ((_a = prev.heroCharacterLevels) == null ? void 0 : _a[classId]) || 1 },
                heroCharacterBreakthroughs: { ...prev.heroCharacterBreakthroughs || {}, [classId]: (_c = (_b = prev.heroCharacterBreakthroughs) == null ? void 0 : _b[classId]) != null ? _c : 0 }
              };
              return lobby._applyStage5UpgradeCheck ? lobby._applyStage5UpgradeCheck(prev, next) : next;
            });
            lobby.showToast(`\u5DF2\u62DB\u52DF\u300C${cfg.name}\u300D\uFF01`);
          } else {
            lobby.showToast(`\u901A\u5173\u7B2C ${cfg.unlockStage} \u5173\u6216\u6D88\u8017 ${cfg.unlockGems} \u94BB\u77F3\u89E3\u9501`);
          }
          return;
        }
        lobby.handleSwitchHeroClass(classId);
      });
      const contentTop = cardY + cardH + cardPanelGap;
      const contentBottom = contentTop + panelH;
      const contentH = panelH;
      const tabH = 48, tabGap = 6;
      const tabBottom = contentBottom - 16;
      const tabs = [
        { id: "EQUIP", label: "\u88C5\u5907", icon: "shield", dot: isStage5UpgradeGuide ? isViewingActiveHero && activeHeroCanUpgrade : heroCanUpgradeOrBt },
        { id: "ENHANCE", label: "\u5F3A\u5316", icon: "hammer", dot: anyWeaponCanUpgrade }
      ];
      const tabPulseAlpha = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
      tabs.forEach((t, i) => {
        const active = st.sideTab === t.id;
        const tabW = active ? 46 : 41;
        const tabX = px - tabW + 2;
        const ty = tabBottom - (tabs.length - i) * (tabH + tabGap) + tabGap;
        const lr = [12, 0, 0, 12];
        if (isStage5UpgradeGuide && t.dot && !active) {
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${tabPulseAlpha.toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(tabX - 2, ty - 2, tabW + 2, tabH + 4, lr);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = "rgba(43,24,12,0.7)";
        ctx.beginPath();
        ctx.roundRect(tabX, ty + 3, tabW, tabH, lr);
        ctx.fill();
        ctx.fillStyle = "#5c3618";
        ctx.beginPath();
        ctx.roundRect(tabX, ty, tabW, tabH, lr);
        ctx.fill();
        const grad = ctx.createLinearGradient(tabX, ty, tabX, ty + tabH);
        if (active) {
          grad.addColorStop(0, "#fbbf24");
          grad.addColorStop(1, "#f59e0b");
        } else {
          grad.addColorStop(0, "#4a2b13");
          grad.addColorStop(1, "#3d2312");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(tabX + 2, ty + 2, tabW - 2, tabH - 4, [10, 0, 0, 10]);
        ctx.fill();
        drawVectorIcon(ctx, t.icon, tabX + 2 + tabW / 2 - 1, ty + 12 + 8, 16, active ? "#2b180c" : "#fde68a", 2.2);
        ctx.font = `900 10px ${FONT_STACK}`;
        ctx.fillStyle = active ? "#2b180c" : "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t.label, tabX + 2 + tabW / 2 - 1, ty + 12 + 16 + 2 + 5);
        if (t.dot) {
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(tabX + 1, ty + 1, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        hitsNoInset.add(tabX - 2, ty - 2, tabW + 4, tabH + 4, () => {
          soundFX.playClick();
          st.sideTab = t.id;
          st.pickingSlotIdx = null;
          clearAffixTip(st);
        });
      });
      const bodyX = px, bodyY = contentTop, bodyW = panelW, bodyH = contentH;
      ctx.save();
      ctx.fillStyle = "rgba(255,248,234,0.72)";
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 16);
      ctx.fill();
      ctx.stroke();
      ctx.clip();
      if (st.sideTab === "EQUIP") {
        renderEquipTab(ctx, bodyX, bodyY, bodyW, bodyH, hitsNoInset, lobby, st, {
          classId,
          cfg,
          isUnlocked,
          isActive,
          heroLv,
          heroBt,
          loadout,
          maxSlots,
          combat,
          force,
          isStage5UpgradeGuide
        });
      } else {
        renderEnhanceTab(ctx, bodyX, bodyY, bodyW, bodyH, hitsNoInset, lobby, st, { force, canvasW: W });
      }
      ctx.restore();
      if (st.sideTab === "EQUIP" && st.focusedAffixIdx !== null) {
        renderAffixTip(ctx, W, H, hitsNoInset, lobby, st, cfg, heroLv, heroBt);
      }
      if (st.portraitOnly) {
        const bw = Math.min(W - 60, 320), bx = (W - bw) / 2, by = stageBottom - 60;
        draw3DButton(ctx, bx, by, bw, 48, {
          radius: 14,
          topColor: "rgba(255,248,234,0.92)",
          midColor: "rgba(255,248,234,0.86)",
          bottomColor: "rgba(250,238,214,0.9)",
          borderColor: "#5c3618",
          borderWidth: 2,
          lipDepth: 2
        });
        ctx.font = `900 14px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "center";
        ctx.fillText(`${cfg.title} \xB7 LV.${heroLv}`, W / 2, by + 20);
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = "#6b4423";
        ctx.fillText(cfg.chibiQuote || "", W / 2, by + 36);
      }
    }
    if (st.pickingSlotIdx !== null) {
      renderPickDrawer(ctx, W, H, hitsNoInset, lobby, st);
    }
    ctx.restore();
  }
  function renderAffixTip(ctx, W, H, hits, lobby, st, cfg, heroLv, heroBt) {
    const af = (cfg.affixes || [])[st.focusedAffixIdx];
    if (!af) return;
    const anchor = st.affixTipAnchor;
    const tipW = Math.min(248, Math.max(196, W - 24));
    const tipH = 56;
    const left = anchor ? Math.min(Math.max(12, anchor.iconCenterX - tipW / 2), Math.max(12, W - tipW - 12)) : (W - tipW) / 2;
    const placeBelow = anchor ? anchor.iconTop < 120 : false;
    let top = anchor ? placeBelow ? anchor.iconBottom + 8 : anchor.iconTop - 8 - tipH : 56;
    top = Math.min(Math.max(8, top), Math.max(8, H - tipH - 8));
    ctx.save();
    ctx.fillStyle = "rgba(255,248,234,0.97)";
    ctx.strokeStyle = "#4a2b13";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(left, top, tipW, tipH, 12);
    ctx.fill();
    ctx.stroke();
    if (anchor) {
      const arrowX = Math.min(Math.max(18, anchor.iconCenterX - left), tipW - 18);
      ctx.save();
      ctx.translate(left + arrowX, placeBelow ? top - 1 : top + tipH + 1);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "rgba(255,248,234,0.97)";
      ctx.strokeStyle = "#4a2b13";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(-6, -6, 12, 12);
      ctx.fill();
      ctx.beginPath();
      if (placeBelow) {
        ctx.moveTo(-6, -6);
        ctx.lineTo(6, -6);
        ctx.moveTo(-6, -6);
        ctx.lineTo(-6, 6);
      } else {
        ctx.moveTo(-6, 6);
        ctx.lineTo(6, 6);
        ctx.moveTo(6, -6);
        ctx.lineTo(6, 6);
      }
      ctx.stroke();
      ctx.restore();
    }
    const unlocked = heroBt >= af.unlockBreakthrough;
    ctx.fillStyle = af.color || "#38bdf8";
    ctx.beginPath();
    ctx.arc(left + 13, top + 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = "#2b180c";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(af.name || "", left + 22, top + 16, tipW - 100);
    ctx.font = `800 9px ${FONT_STACK}`;
    ctx.fillStyle = unlocked ? "#15803d" : "#b45309";
    ctx.textAlign = "right";
    const tag = unlocked && typeof af.effectTag === "function" ? af.effectTag(heroLv, heroBt) : `\u7A81\u7834 ${ROMAN[af.unlockBreakthrough] || "I"} \u89E3\u9501`;
    ctx.fillText(String(tag), left + tipW - 10, top + 16, 82);
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "left";
    const desc = typeof af.describe === "function" ? af.describe(heroLv, heroBt) : af.shortTag || "";
    ctx.fillText(String(desc), left + 10, top + 37, tipW - 20);
    ctx.restore();
    hits.add(left, top, tipW, tipH, () => {
      soundFX.playClick();
      clearAffixTip(st);
    });
  }
  function renderEquipTab(ctx, x, y, w, h, hits, lobby, st, info) {
    var _a, _b, _c;
    const { cfg, isUnlocked, heroLv, heroBt, loadout, maxSlots, combat } = info;
    const save = lobby.save;
    const pad = 8;
    const innerW = w - pad * 2;
    let cy = y + pad;
    const statusX = x + pad;
    const statusPad = 6;
    const lvRowH = 14 + 2;
    const lvGap = 4;
    const attrH = 32;
    const statusH = statusPad + lvRowH + lvGap + attrH + statusPad;
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(statusX, cy, innerW, statusH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 10px ${FONT_NUM}`;
    ctx.fillStyle = "#7c4d25";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`LV.${heroLv}/${getHeroMaxLevelForBreakthrough(heroBt)}`, statusX + statusPad, cy + statusPad + 7);
    ctx.strokeStyle = "#e5cfa9";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(statusX + statusPad, cy + statusPad + lvRowH);
    ctx.lineTo(statusX + innerW - statusPad, cy + statusPad + lvRowH);
    ctx.stroke();
    const attrTop = cy + statusPad + lvRowH + lvGap;
    const attrGap = 4;
    const attrW = (innerW - statusPad * 2 - attrGap * 2) / 3;
    [
      { label: "\u653B\u51FB", value: fmtStat(combat.atk) },
      { label: "\u9632\u7EBF", value: fmtStat(combat.hp) },
      { label: "\u66B4\u51FB", value: `${combat.critPct}%` }
    ].forEach((a, i) => {
      const ax = statusX + statusPad + i * (attrW + attrGap);
      ctx.fillStyle = "#faeed6";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(ax, attrTop, attrW, attrH, 8);
      ctx.fill();
      ctx.font = `700 8px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(a.label, ax + attrW / 2, attrTop + 9);
      ctx.font = `900 11px ${FONT_NUM}`;
      ctx.fillStyle = "#2b180c";
      ctx.fillText(a.value, ax + attrW / 2, attrTop + 22);
    });
    cy += statusH + 6;
    const heroCap = getHeroMaxLevelForBreakthrough(heroBt);
    const atWall = heroLv >= heroCap && heroLv < MAX_HERO_LEVEL && heroBt < 3;
    const maxed = heroLv >= MAX_HERO_LEVEL;
    const cost = atWall ? getHeroBreakthroughCost(info.classId, heroBt) : getHeroUpgradeCost(info.classId, heroLv);
    const canAfford = isUnlocked && (((_a = save.materials) == null ? void 0 : _a[cost.tier]) || 0) >= cost.amount && save.coins >= cost.coins;
    const canUp = isUnlocked && !atWall && !maxed && canAfford;
    const canBt = isUnlocked && atWall && canAfford;
    const rainbow = atWall && canBt;
    const btnX = x + pad, btnH = 30;
    ctx.fillStyle = "#3d2312";
    ctx.beginPath();
    ctx.roundRect(btnX, cy + 2, innerW, btnH, 10);
    ctx.fill();
    ctx.fillStyle = maxed ? "#8d7964" : atWall ? canBt ? makeLinearGradient(ctx, btnX, cy, btnX + innerW, cy, [
      [0, "#38bdf8"],
      [0.5, "#6366f1"],
      [1, "#8b5cf6"]
    ]) : makeLinearGradient(ctx, btnX, cy, btnX + innerW, cy, [[0, "#6366f1"], [1, "#4f46e5"]]) : canUp ? makeLinearGradient(ctx, btnX, cy, btnX, cy + btnH, [[0, "#fbbf24"], [1, "#f59e0b"]]) : "#6b523e";
    ctx.beginPath();
    ctx.roundRect(btnX, cy, innerW, btnH, 10);
    ctx.fill();
    ctx.strokeStyle = "#3d2312";
    ctx.lineWidth = 2;
    ctx.stroke();
    const btnTextColor = maxed || atWall ? "#ffffff" : canUp ? "#2b180c" : "#fde68a";
    const btnLabel = maxed ? `\u5DF2\u6EE1\u7EA7 LV.${MAX_HERO_LEVEL}` : atWall ? `\u6781\u9650\u7A81\u7834 \xB7 ${ROMAN[Math.min(3, heroBt + 1)]}\u9636` : "LV. \u5347\u7EA7";
    drawArrowUpCircle(ctx, btnX + 17, cy + btnH / 2, 14, btnTextColor);
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = btnTextColor;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(btnLabel, btnX + 28, cy + btnH / 2 + 0.5);
    if (!maxed) {
      const matStr = `${((_b = save.materials) == null ? void 0 : _b[cost.tier]) || 0}/${cost.amount}`;
      const coinStr = `${cost.coins}`;
      ctx.font = `800 11px ${FONT_NUM}`;
      const matW = ctx.measureText(matStr).width;
      const coinW = ctx.measureText(coinStr).width;
      const iconS = 13;
      const totalW = iconS + 3 + matW + 4 + iconS + 2 + coinW;
      const startX = btnX + innerW - 10 - totalW;
      const midY = cy + btnH / 2;
      drawMaterialChip(ctx, cost.tier, startX + iconS / 2, midY, iconS);
      ctx.fillStyle = btnTextColor;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(matStr, startX + iconS + 3, midY + 0.5);
      drawResourceIcon(ctx, "coin", startX + iconS + 3 + matW + 4 + iconS / 2, midY, iconS);
      ctx.fillText(coinStr, startX + iconS + 3 + matW + 4 + iconS + 2, midY + 0.5);
    }
    if ((canUp || canBt) && (!info.isStage5UpgradeGuide || info.isActive)) {
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(btnX + innerW, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    hits.add(btnX, cy, innerW, btnH, () => {
      soundFX.playClick();
      lobby.handleUpgradeHeroClass(info.classId);
    });
    cy += btnH + 6;
    const affixBorder = 1.5;
    const affixTitleH = 21;
    const iconSize = 44;
    const affixInnerPad = 6;
    const affixH = affixBorder * 2 + affixTitleH + affixInnerPad + iconSize + affixInnerPad;
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = affixBorder;
    ctx.beginPath();
    ctx.roundRect(x + pad, cy, innerW, affixH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4a2b13";
    ctx.beginPath();
    ctx.roundRect(x + pad + affixBorder, cy + affixBorder, innerW - affixBorder * 2, affixTitleH, [10, 10, 0, 0]);
    ctx.fill();
    ctx.font = `800 9px ${FONT_STACK}`;
    ctx.fillStyle = "#fcd34d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\u70B9\u51FB\u8BCD\u6761\u56FE\u6807", x + pad + innerW / 2, cy + affixBorder + affixTitleH / 2);
    const affixes = cfg.affixes || [];
    const affixGap = 8;
    const flexInnerW = innerW - affixInnerPad * 2 - affixBorder * 2;
    const totalIconsW = affixes.length * iconSize + Math.max(0, affixes.length - 1) * affixGap;
    const freeW = Math.max(0, flexInnerW - totalIconsW);
    const aroundShare = affixes.length ? freeW / affixes.length : 0;
    const affixStartX = x + pad + affixBorder + affixInnerPad + aroundShare / 2;
    const iconsTop = cy + affixBorder + affixTitleH + affixInnerPad;
    affixes.forEach((af, i) => {
      const unlocked = heroBt >= af.unlockBreakthrough;
      const ix = affixStartX + i * (iconSize + affixGap + aroundShare);
      const iy = iconsTop;
      const focused = st.focusedAffixIdx === i;
      ctx.save();
      ctx.fillStyle = unlocked ? makeLinearGradient(ctx, ix, iy, ix + iconSize, iy + iconSize, [
        [0, af.color || "#38bdf8"],
        [1, "#3d2312"]
      ]) : "#e6d5bc";
      ctx.strokeStyle = unlocked ? "#3d2312" : "#a88e6d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ix, iy, iconSize, iconSize, 11);
      ctx.fill();
      ctx.stroke();
      if (focused) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ix - 2, iy - 2, iconSize + 4, iconSize + 4, 13);
        ctx.stroke();
      }
      ctx.restore();
      drawAffixIcon(ctx, af.id, unlocked, ix + iconSize / 2, iy + iconSize / 2, 22);
      if (unlocked) {
        ctx.fillStyle = "#fde68a";
        ctx.strokeStyle = "#3d2312";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ix + iconSize - 16, iy - 5, 16, 12, 6);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 7px ${FONT_NUM}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), ix + iconSize - 8, iy + 1);
      } else {
        drawAffixLockBadge(ctx, ix + iconSize - 4, iy + iconSize - 4, 16);
      }
      hits.add(ix, iy, iconSize, iconSize, () => {
        soundFX.playClick();
        if (st.focusedAffixIdx === i) {
          clearAffixTip(st);
          return;
        }
        st.focusedAffixIdx = i;
        st.affixTipAnchor = { iconCenterX: ix + iconSize / 2, iconTop: iy, iconBottom: iy + iconSize };
      });
    });
    cy += affixH + 6;
    const slotH = 56, slotGap = 6;
    const equipInset = 1.5 + 6;
    const equipInnerW = innerW - equipInset * 2;
    const headerH = 14, headerMb = 4;
    const equipH = equipInset * 2 + headerH + headerMb + slotH * 2 + slotGap;
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x + pad, cy, innerW, equipH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `900 10px ${FONT_STACK}`;
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`EQUIP \xB7 \u6B66\u5668 (${loadout.length}/${maxSlots})`, x + pad + equipInset + 2, cy + equipInset + headerH / 2);
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = "#9a6332";
    ctx.textAlign = "right";
    ctx.fillText("\u81EA\u7531\u6DF7\u642D", x + pad + equipInset + equipInnerW - 2, cy + equipInset + headerH / 2);
    const equipGridTop = cy + equipInset + headerH + headerMb;
    const slotW = (equipInnerW - slotGap) / 2;
    for (let i = 0; i < 4; i++) {
      const isLocked = i >= maxSlots;
      const sx = x + pad + equipInset + i % 2 * (slotW + slotGap);
      const sy = equipGridTop + Math.floor(i / 2) * (slotH + slotGap);
      const weaponId = !isLocked ? loadout[i] : void 0;
      const wcfg = weaponId ? HEROES[weaponId] : null;
      ctx.save();
      ctx.fillStyle = isLocked ? "#e6d5bc" : wcfg ? "#ffffff" : "#f8ebd5";
      ctx.strokeStyle = isLocked ? "#b99c74" : wcfg ? "#d97706" : "#b78958";
      ctx.lineWidth = 2;
      if (!wcfg && !isLocked) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.roundRect(sx, sy, slotW, slotH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const badgeText = `0${i + 1}`;
      ctx.font = `900 7px ${FONT_NUM}`;
      const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 8;
      const badgeH = 11, badgeX = sx + slotW - 4 - badgeW, badgeY = sy + 2;
      ctx.fillStyle = "#f5e3c3";
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4);
      ctx.fill();
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2);
      if (isLocked) {
        drawLockBadgeIcon(ctx, sx + slotW / 2, sy + 22, 18);
        ctx.font = `900 8px ${FONT_STACK}`;
        ctx.fillStyle = "#6b4423";
        ctx.fillText(i === 2 ? "4\u5173/\u7834I" : "6\u5173/\u7834II", sx + slotW / 2, sy + 43);
      } else if (wcfg) {
        const iconX = sx + 6, iconY = sy + 12;
        ctx.fillStyle = "#3d2312";
        ctx.strokeStyle = "rgba(252,211,77,0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(iconX, iconY, 32, 32, 8);
        ctx.fill();
        ctx.stroke();
        drawHeroIcon(ctx, weaponId, iconX + 16, iconY + 16, 24);
        ctx.font = `900 10px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(wcfg.name, iconX + 38, sy + 23, slotW - 50);
        const wLv = save.heroLevels[weaponId] || 1;
        const wBt = ((_c = save.weaponBreakthroughs) == null ? void 0 : _c[weaponId]) || 0;
        ctx.font = `900 8px ${FONT_NUM}`;
        ctx.fillStyle = "#c2410c";
        ctx.fillText(`Lv.${wLv}${wBt > 0 ? `\xB7\u7834${wBt}` : ""}`, iconX + 38, sy + 38, slotW - 50);
      } else {
        ctx.font = `900 10px ${FONT_STACK}`;
        ctx.fillStyle = "#7c4d25";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+ \u88C5\u914D", sx + slotW / 2, sy + slotH / 2);
      }
      hits.add(sx, sy, slotW, slotH, () => {
        soundFX.playClick();
        if (isLocked) {
          lobby.showToast(i === 2 ? "\u7B2C3\u88C5\u5907\u69FD\uFF1A\u901A\u5173\u7B2C4\u5173\u6216\u4EFB\u610F\u7A81\u7834 I \u9636\u89E3\u9501" : "\u7B2C4\u88C5\u5907\u69FD\uFF1A\u901A\u5173\u7B2C6\u5173\u6216\u4EFB\u610F\u7A81\u7834 II \u9636\u89E3\u9501");
          return;
        }
        st.pickingSlotIdx = i;
      });
    }
  }
  function rarityMeta(rarity) {
    const map = {
      common: { label: "\u666E\u901A", border: "#8a6a4b", glow0: "#4a3728", glow1: "#2e2016", badgeBg: "#57534e", badgeText: "#ffffff" },
      uncommon: { label: "\u7CBE\u826F", border: "#10b981", glow0: "#064e3b", glow1: "#022c22", badgeBg: "#059669", badgeText: "#ffffff" },
      epic: { label: "\u53F2\u8BD7", border: "#c084fc", glow0: "#581c87", glow1: "#3b0764", badgeBg: "#9333ea", badgeText: "#ffffff" },
      rare: { label: "\u7A00\u6709", border: "#fbbf24", glow0: "#92400e", glow1: "#451a03", badgeBg: "#f59e0b", badgeText: "#2b180c" },
      mythic: { label: "\u795E\u8BDD", border: "#fb7185", glow0: "#881337", glow1: "#4c0519", badgeBg: "#e11d48", badgeText: "#ffffff" }
    };
    return map[rarity] || map.common;
  }
  function renderEnhanceTab(ctx, x, y, w, h, hits, lobby, st, opts) {
    var _a, _b, _c, _d;
    const { force, canvasW } = opts;
    const save = lobby.save;
    const pad = 8;
    const innerW = w - pad * 2;
    let cy = y + pad;
    const sel = HEROES[st.selectedWeaponId] || HEROES.bullet;
    const meta = rarityMeta(sel.rarity);
    const unlocked = (save.unlockedHeroes || []).includes(sel.id);
    const lv = save.heroLevels[sel.id] || 1;
    const bt = ((_a = save.weaponBreakthroughs) == null ? void 0 : _a[sel.id]) || 0;
    const cap = getWeaponMaxLevelForBreakthrough(bt);
    const atWall = lv >= cap && lv < MAX_WEAPON_LEVEL && bt < 3;
    const maxed = lv >= MAX_WEAPON_LEVEL;
    const cost = atWall ? getWeaponBreakthroughCost(sel.id, bt) : getWeaponUpgradeCost(sel.id, lv);
    const canUp = unlocked && !atWall && !maxed && (((_b = save.materials) == null ? void 0 : _b[cost.tier]) || 0) >= cost.amount && save.coins >= cost.coins;
    const canBt = unlocked && atWall && (((_c = save.materials) == null ? void 0 : _c[cost.tier]) || 0) >= cost.amount && save.coins >= cost.coins;
    const curDmg = getWeaponDamageAtLevel(sel.id, lv, bt);
    const nextDmg = maxed ? curDmg : getWeaponDamageAtLevel(sel.id, atWall ? lv : lv + 1, atWall ? bt + 1 : bt);
    const cardX = x + pad, cardY = cy, cardH = 94;
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, innerW, cardH, 12);
    ctx.fill();
    ctx.stroke();
    const ix = cardX + 8, iy = cardY + 8;
    ctx.fillStyle = makeLinearGradient(ctx, ix, iy, ix, iy + 40, [[0, meta.glow0], [1, meta.glow1]]);
    ctx.strokeStyle = meta.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ix, iy, 40, 40, 10);
    ctx.fill();
    ctx.stroke();
    drawHeroIcon(ctx, sel.id, ix + 20, iy + 20, 28, unlocked ? 1 : 0.75);
    if (bt > 0) {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.roundRect(ix + 5, iy + 34, 30, 12, 4);
      ctx.fill();
      ctx.font = `900 8px ${FONT_NUM}`;
      ctx.fillStyle = "#2b180c";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`\u7834${bt}`, ix + 20, iy + 41);
    }
    const textX = cardX + 54;
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const nameW = Math.min(ctx.measureText(sel.name).width, innerW - 150);
    ctx.fillText(sel.name, textX, cardY + 18, nameW);
    ctx.font = `900 7px ${FONT_STACK}`;
    const badgeW = ctx.measureText(meta.label).width + 8;
    ctx.fillStyle = meta.badgeBg;
    ctx.beginPath();
    ctx.roundRect(textX + nameW + 4, cardY + 12, badgeW, 12, 3);
    ctx.fill();
    ctx.fillStyle = meta.badgeText;
    ctx.textAlign = "center";
    ctx.fillText(meta.label, textX + nameW + 4 + badgeW / 2, cardY + 18);
    ctx.font = `900 9px ${FONT_NUM}`;
    ctx.fillStyle = "#b45309";
    ctx.textAlign = "right";
    ctx.fillText(unlocked ? `Lv.${lv}/${cap}` : "\u672A\u89E3\u9501", cardX + innerW - 8, cardY + 18);
    let dx = textX;
    ctx.font = `700 9px ${FONT_NUM}`;
    ctx.textAlign = "left";
    ctx.fillStyle = "#7c4d25";
    const dmgText = `\u4F24\u5BB3 ${curDmg}`;
    ctx.fillText(dmgText, dx, cardY + 36);
    dx += ctx.measureText(dmgText).width;
    if (!maxed) {
      ctx.fillStyle = "#059669";
      const arrowText = ` \u2192 ${nextDmg}`;
      ctx.fillText(arrowText, dx, cardY + 36);
      dx += ctx.measureText(arrowText).width;
    }
    ctx.fillStyle = "#9a6332";
    ctx.fillText(`\u7834${bt}/3`, dx + 6, cardY + 36);
    const uBtnY = cardY + 54, uBtnH = 28, btnGap = 6, eqBtnW = 44;
    const showEquipBtn = !force;
    if (!unlocked) {
      ctx.fillStyle = "#faeed6";
      ctx.strokeStyle = "#dfc39b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cardX + 8, uBtnY, innerW - 16, uBtnH, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`\u89E3\u9501\uFF1A${sel.unlockNote || "\u63A8\u8FDB\u5173\u5361\u6216\u5F00\u542F\u5B9D\u7BB1\u89E3\u9501"}`, cardX + innerW / 2, uBtnY + uBtnH / 2, innerW - 24);
    } else {
      const uBtnX = cardX + 8;
      const uBtnW = innerW - 16 - (showEquipBtn ? eqBtnW + btnGap : 0);
      let c0, c1, textColor;
      if (force) {
        c0 = "#4ade80";
        c1 = "#16a34a";
        textColor = "#0b2b12";
      } else if (maxed) {
        c0 = "#faeed6";
        c1 = "#faeed6";
        textColor = "#9a6332";
      } else if (atWall) {
        c0 = canBt ? "#fbbf24" : "#e6d5bc";
        c1 = canBt ? "#f97316" : "#e6d5bc";
        textColor = canBt ? "#2b180c" : "#7c5e3c";
      } else {
        c0 = canUp ? "#fbbf24" : "#e6d5bc";
        c1 = canUp ? "#f59e0b" : "#e6d5bc";
        textColor = canUp ? "#2b180c" : "#7c5e3c";
      }
      if (!maxed) {
        ctx.fillStyle = "#3d2312";
        ctx.beginPath();
        ctx.roundRect(uBtnX, uBtnY + 2, uBtnW, uBtnH, 8);
        ctx.fill();
      }
      ctx.fillStyle = makeLinearGradient(ctx, uBtnX, uBtnY, uBtnX, uBtnY + uBtnH, [[0, c0], [1, c1]]);
      ctx.strokeStyle = maxed ? "#dfc39b" : "#3d2312";
      ctx.lineWidth = maxed ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(uBtnX, uBtnY, uBtnW, uBtnH, 8);
      ctx.fill();
      ctx.stroke();
      const label = force ? "\u70B9\u51FB\u5F3A\u5316\uFF01" : maxed ? `\u5DF2\u6EE1\u7EA7 Lv.${MAX_WEAPON_LEVEL}` : atWall ? `\u7A81\u7834${bt + 1}\u9636` : "\u5F3A\u5316";
      const matStr = maxed ? "" : `${((_d = save.materials) == null ? void 0 : _d[cost.tier]) || 0}/${cost.amount}`;
      const coinStr = maxed ? "" : `${cost.coins}`;
      const iconS = 13;
      ctx.font = `900 10px ${FONT_STACK}`;
      const labelW = ctx.measureText(label).width;
      ctx.font = `800 11px ${FONT_NUM}`;
      const matW = ctx.measureText(matStr).width;
      const coinW = ctx.measureText(coinStr).width;
      const costW = maxed ? 0 : iconS + 3 + matW + 6 + iconS + 2 + coinW;
      const totalW = labelW + (maxed ? 0 : 8 + costW);
      let tx = uBtnX + Math.max(4, (uBtnW - totalW) / 2);
      const midY = uBtnY + uBtnH / 2;
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = textColor;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tx, midY);
      tx += labelW + 8;
      if (!maxed) {
        drawMaterialChip(ctx, cost.tier, tx + iconS / 2, midY, iconS);
        ctx.font = `800 11px ${FONT_NUM}`;
        ctx.fillText(matStr, tx + iconS + 3, midY);
        tx += iconS + 3 + matW + 6;
        drawResourceIcon(ctx, "coin", tx + iconS / 2, midY, iconS);
        ctx.fillText(coinStr, tx + iconS + 2, midY);
      }
      if (force) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(uBtnX - 2, uBtnY - 2, uBtnW + 4, uBtnH + 4, 10);
        ctx.stroke();
        drawTutorialGuideArrow(ctx, uBtnX + uBtnW / 2, uBtnY - 4, "\u70B9\u51FB\u8FD9\u91CC\u5F3A\u5316\u6B66\u5668\uFF01", lobby.animTime || 0, { maxW: canvasW || 420 });
      }
      if (canUp || canBt) {
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(uBtnX + uBtnW, uBtnY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (!maxed) {
        hits.add(uBtnX, uBtnY, uBtnW, uBtnH, () => {
          soundFX.playClick();
          const wasForce = save.tutorialStep === "FORCE_UPGRADE" && !save.tutorialUpgradedInForce;
          lobby.handleUpgradeHero(sel.id);
          if (wasForce && !atWall && canUp) {
            const finish = () => {
              lobby.activeTab = "IDLE";
              lobby.showToast && lobby.showToast("\u6B66\u5668\u5DF2\u5F3A\u5316\uFF01\u70B9\u51FB\u5E95\u90E8\u300C\u51FA\u51FB\u300D\u6740\u56DE\u7B2C 3 \u5173\uFF01");
            };
            if (typeof setTimeout !== "undefined") setTimeout(finish, 420);
            else finish();
          }
        });
      }
      if (showEquipBtn) {
        const curLoadout = getHeroActiveLoadout(save);
        const isEquipped = curLoadout.includes(sel.id);
        const ebX = uBtnX + uBtnW + btnGap;
        ctx.fillStyle = "#3d2312";
        ctx.beginPath();
        ctx.roundRect(ebX, uBtnY + 2, eqBtnW, uBtnH, 8);
        ctx.fill();
        ctx.fillStyle = isEquipped ? "#e11d48" : "#059669";
        ctx.strokeStyle = "#3d2312";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ebX, uBtnY, eqBtnW, uBtnH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 10px ${FONT_STACK}`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isEquipped ? "\u5378\u4E0B" : "\u88C5\u5907", ebX + eqBtnW / 2, uBtnY + uBtnH / 2);
        hits.add(ebX, uBtnY, eqBtnW, uBtnH, () => {
          soundFX.playClick();
          const eqIdx = curLoadout.indexOf(sel.id);
          if (eqIdx >= 0) {
            lobby.handleUnequipClassSlot(eqIdx);
          } else {
            const maxSlots = getHeroMaxSlotCount(save);
            const nextSlot = curLoadout.length < maxSlots ? curLoadout.length : Math.min(1, maxSlots - 1);
            lobby.handleEquipClassWeapon(sel.id, nextSlot);
          }
        });
      }
    }
    cy += cardH + 6;
    const filters = [
      { id: "all", label: `\u5168\u90E8 (${EQUIPPABLE_WEAPON_ORDER.length})` },
      { id: "owned", label: "\u5DF2\u62E5\u6709" },
      { id: "equipped", label: "\u5DF2\u88C5\u5907" }
    ];
    const fGap = 4, fH = 22, fW = (innerW - fGap * 2) / 3;
    filters.forEach((f, i) => {
      const fx = x + pad + i * (fW + fGap);
      const active = st.weaponFilter === f.id;
      ctx.fillStyle = active ? "#4a2b13" : "#fffdf7";
      ctx.strokeStyle = active ? "#4a2b13" : "#cfa97c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(fx, cy, fW, fH, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 9px ${FONT_STACK}`;
      ctx.fillStyle = active ? "#fde68a" : "#6b4423";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(f.label, fx + fW / 2, cy + fH / 2);
      hits.add(fx, cy, fW, fH, () => {
        soundFX.playClick();
        st.weaponFilter = f.id;
      });
    });
    cy += fH + 6;
    const loadout = getHeroActiveLoadout(save);
    const ownedSet = new Set((save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id)));
    let list = EQUIPPABLE_WEAPON_ORDER.filter((id) => {
      if (st.weaponFilter === "owned") return ownedSet.has(id);
      if (st.weaponFilter === "equipped") return loadout.includes(id);
      return true;
    });
    list = list.slice().sort((a, b) => {
      const aEq = loadout.includes(a) ? -2 : 0, bEq = loadout.includes(b) ? -2 : 0;
      if (aEq !== bEq) return aEq - bEq;
      const aUn = ownedSet.has(a) ? -1 : 0, bUn = ownedSet.has(b) ? -1 : 0;
      return aUn - bUn;
    });
    const gridPad = 1.5 + 6;
    const gridTop = cy, gridBot = y + h - pad, gridH = Math.max(30, gridBot - gridTop);
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = "#b78958";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x + pad, gridTop, innerW, gridH, 12);
    ctx.fill();
    ctx.stroke();
    const gridInnerX = x + pad + gridPad;
    const gridInnerW = innerW - gridPad * 2;
    const gridInnerTop = gridTop + gridPad;
    const gridInnerBot = gridBot - gridPad;
    const gridInnerH = Math.max(30, gridInnerBot - gridInnerTop);
    const colW = (gridInnerW - 8) / 3, cellH = 70, gap = 4;
    const rows = Math.ceil(list.length / 3);
    const maxScroll = Math.max(0, rows * (cellH + gap) - gridInnerH);
    if (!lobby._heroDeployGridScroll) lobby._heroDeployGridScroll = { offset: 0, maxScroll: 0 };
    const scrollState = lobby._heroDeployGridScroll;
    scrollState.offset = Math.max(0, Math.min(maxScroll, scrollState.offset || 0));
    const scrollY = scrollState.offset;
    ctx.save();
    ctx.beginPath();
    ctx.rect(gridInnerX, gridInnerTop, gridInnerW, gridInnerH);
    ctx.clip();
    list.forEach((id, i) => {
      var _a2;
      const col = i % 3, row = Math.floor(i / 3);
      const bx = gridInnerX + col * (colW + gap);
      const by = gridInnerTop + row * (cellH + gap) - scrollY;
      if (by + cellH < gridInnerTop || by > gridInnerBot) return;
      const wcfg = HEROES[id];
      const isSel = id === sel.id;
      const isUnl = ownedSet.has(id);
      const slotIdx = loadout.indexOf(id);
      const wm = rarityMeta(wcfg.rarity);
      ctx.fillStyle = isSel ? "#fef3c7" : isUnl ? "#ffffff" : "#e6d5bc";
      ctx.strokeStyle = isSel ? "#d97706" : isUnl ? wm.border : "#b99c74";
      ctx.lineWidth = isSel ? 2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, colW, cellH, 10);
      ctx.fill();
      ctx.stroke();
      if (isSel) {
        ctx.strokeStyle = "#fcd34d";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx - 1, by - 1, colW + 2, cellH + 2, 11);
        ctx.stroke();
      }
      ctx.font = `900 7px ${FONT_STACK}`;
      const rw = ctx.measureText(wm.label).width + 6;
      ctx.fillStyle = wm.badgeBg;
      ctx.beginPath();
      ctx.roundRect(bx + colW - rw - 2, by + 2, rw, 11, 2);
      ctx.fill();
      ctx.fillStyle = wm.badgeText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(wm.label, bx + colW - rw / 2 - 2, by + 8);
      if (slotIdx >= 0) {
        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.roundRect(bx + 2, by + 2, 12, 11, 2);
        ctx.fill();
        ctx.font = `900 7px ${FONT_NUM}`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(String(slotIdx + 1), bx + 8, by + 8);
      }
      drawHeroIcon(ctx, id, bx + colW / 2, by + 23, 26, isUnl ? 1 : 0.7);
      ctx.font = `900 9px ${FONT_STACK}`;
      ctx.fillStyle = "#2b180c";
      ctx.fillText(wcfg.name, bx + colW / 2, by + 44, colW - 4);
      ctx.font = `900 8px ${FONT_NUM}`;
      ctx.fillStyle = "#7c4d25";
      const wl = save.heroLevels[id] || 1, wb = ((_a2 = save.weaponBreakthroughs) == null ? void 0 : _a2[id]) || 0;
      ctx.fillText(isUnl ? `Lv.${wl}${wb > 0 ? `\xB7\u7834${wb}` : ""}` : "\u672A\u89E3\u9501", bx + colW / 2, by + 57);
      if (canWeaponUpgradeOrBreakthrough(save, id)) {
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx + colW - 5, by + cellH - 5, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      const tapTop = Math.max(gridInnerTop, by), tapBot = Math.min(gridInnerBot, by + cellH);
      if (tapBot > tapTop) {
        hits.add(bx, tapTop, colW, tapBot - tapTop, () => {
          soundFX.playClick();
          st.selectedWeaponId = id;
        });
      }
    });
    ctx.restore();
    if (maxScroll > 0) hits.addScroll(gridInnerX, gridInnerTop, gridInnerW, gridInnerH, scrollState, maxScroll);
    if (list.length === 0) {
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        st.weaponFilter === "equipped" ? "\u6682\u672A\u88C5\u5907\u989D\u5916\u6B66\u5668\uFF0C\u8BF7\u5728\u5DE6\u4FA7\u88C5\u5907\u680F\u88C5\u914D\u5DF2\u89E3\u9501\u6B66\u5668" : "\u6682\u672A\u89E3\u9501\u989D\u5916\u6B66\u5668\uFF0C\u63A8\u8FDB\u5173\u5361\u6216\u5F00\u542F\u5B9D\u7BB1\u5373\u53EF\u89E3\u9501",
        gridInnerX + gridInnerW / 2,
        gridInnerTop + 40,
        gridInnerW - 12
      );
    }
  }
  function renderPickDrawer(ctx, W, H, hits, lobby, st) {
    const save = lobby.save;
    const idx = st.pickingSlotIdx;
    const loadout = getHeroActiveLoadout(save);
    hits.add(0, 0, W, H, () => {
      st.pickingSlotIdx = null;
    });
    const owned = EQUIPPABLE_WEAPON_ORDER.filter((id) => (save.unlockedHeroes || []).includes(id));
    const dw = Math.min(410, W - 16);
    const pad = 12;
    const headerH = pad + 28 + 8;
    const cellH = 92, gap = 8;
    const rows = Math.max(1, Math.ceil(owned.length / 3));
    const gridH = owned.length === 0 ? 80 : rows * cellH + (rows - 1) * gap;
    const drawerH = Math.min(Math.round(H * 0.72), headerH + 8 + gridH + 12 + 5);
    const dx = (W - dw) / 2, dy = (H - drawerH) / 2;
    ctx.fillStyle = "rgba(43,24,12,0.65)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff8ea";
    ctx.strokeStyle = "#4a2b13";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, drawerH, 16);
    ctx.fill();
    ctx.stroke();
    hits.add(dx, dy, dw, drawerH, () => {
    });
    ctx.font = `900 14px ${FONT_STACK}`;
    ctx.fillStyle = "#2b180c";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`\u88C5\u914D 0${idx + 1} \u53F7\u4F4D\u6B66\u5668`, dx + pad, dy + pad + 14);
    ctx.strokeStyle = "#dfc39b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(dx + pad, dy + headerH);
    ctx.lineTo(dx + dw - pad, dy + headerH);
    ctx.stroke();
    const cS = 28, cx = dx + dw - pad - cS, cy = dy + pad;
    ctx.fillStyle = "#3d2312";
    ctx.beginPath();
    ctx.roundRect(cx, cy + 2, cS, cS, 8);
    ctx.fill();
    ctx.fillStyle = "#faeed6";
    ctx.strokeStyle = "#3d2312";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cS, cS, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 14px ${FONT_NUM}`;
    ctx.fillStyle = "#4a2b13";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\xD7", cx + cS / 2, cy + cS / 2);
    hits.add(cx, cy, cS, cS, () => {
      st.pickingSlotIdx = null;
    });
    if (loadout[idx]) {
      const uW = 62, ux = cx - 6 - uW;
      ctx.fillStyle = "#3d2312";
      ctx.beginPath();
      ctx.roundRect(ux, cy + 2, uW, cS, 8);
      ctx.fill();
      ctx.fillStyle = "#ffe4e6";
      ctx.strokeStyle = "#3d2312";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ux, cy, uW, cS, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = "#be123c";
      ctx.fillText("\u5378\u4E0B\u5F53\u524D", ux + uW / 2, cy + cS / 2);
      hits.add(ux, cy, uW, cS, () => {
        soundFX.playClick();
        lobby.handleUnequipClassSlot(idx);
        st.pickingSlotIdx = null;
      });
    }
    const gx = dx + 12, gy = dy + headerH + 8, gw = dw - 24;
    const viewH = Math.max(30, dy + drawerH - 12 - gy);
    const colW = (gw - 16) / 3;
    if (owned.length === 0) {
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u6682\u65E0\u53EF\u88C5\u914D\u7684\u989D\u5916\u6B66\u5668\uFF0C\u63A8\u8FDB\u5173\u5361\u6216\u5F00\u542F\u5B9D\u7BB1\u5373\u53EF\u89E3\u9501\u66F4\u591A\u6B66\u5668\uFF01", dx + dw / 2, gy + 30, dw - 24);
      return;
    }
    const maxScroll = Math.max(0, rows * (cellH + gap) - viewH);
    if (!lobby._heroDeployDrawerScroll) lobby._heroDeployDrawerScroll = { offset: 0, maxScroll: 0 };
    const scrollState = lobby._heroDeployDrawerScroll;
    scrollState.offset = Math.max(0, Math.min(maxScroll, scrollState.offset || 0));
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, viewH);
    ctx.clip();
    owned.forEach((id, i) => {
      var _a;
      const col = i % 3, row = Math.floor(i / 3);
      const bx = gx + col * (colW + gap);
      const by = gy + row * (cellH + gap) - scrollState.offset;
      if (by + cellH < gy || by > gy + viewH) return;
      const wcfg = HEROES[id];
      const curSlot = loadout.indexOf(id);
      const wm = rarityMeta(wcfg.rarity);
      ctx.fillStyle = curSlot === idx ? "#fef3c7" : "#ffffff";
      ctx.strokeStyle = curSlot === idx ? "#d97706" : wm.border;
      ctx.lineWidth = curSlot === idx ? 2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, colW, cellH, 10);
      ctx.fill();
      ctx.stroke();
      if (curSlot >= 0) {
        const eqTag = `\u5DF2\u88C5\u914D ${curSlot + 1}\u53F7`;
        ctx.font = `900 8px ${FONT_STACK}`;
        const eqW = ctx.measureText(eqTag).width + 8;
        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.roundRect(bx + 4, by + 4, eqW, 12, 3);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(eqTag, bx + 4 + eqW / 2, by + 10);
      }
      ctx.font = `900 7px ${FONT_STACK}`;
      const rw = ctx.measureText(wm.label).width + 6;
      ctx.fillStyle = wm.badgeBg;
      ctx.beginPath();
      ctx.roundRect(bx + colW - rw - 4, by + 4, rw, 12, 3);
      ctx.fill();
      ctx.fillStyle = wm.badgeText;
      ctx.fillText(wm.label, bx + colW - rw / 2 - 4, by + 10);
      drawHeroIcon(ctx, id, bx + colW / 2, by + 12 + 17, 34);
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = "#2b180c";
      ctx.fillText(wcfg.name, bx + colW / 2, by + 61, colW - 6);
      const wl = save.heroLevels[id] || 1, wb = ((_a = save.weaponBreakthroughs) == null ? void 0 : _a[id]) || 0;
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.fillStyle = "#7c4d25";
      ctx.fillText(`Lv.${wl}${wb > 0 ? ` \xB7 \u7834${wb}` : ""}`, bx + colW / 2, by + 78);
      const tapTop = Math.max(gy, by), tapBot = Math.min(gy + viewH, by + cellH);
      if (tapBot > tapTop) {
        hits.add(bx, tapTop, colW, tapBot - tapTop, () => {
          soundFX.playClick();
          lobby.handleEquipClassWeapon(id, idx);
          st.pickingSlotIdx = null;
        });
      }
    });
    ctx.restore();
    if (maxScroll > 0) hits.addScroll(gx, gy, gw, viewH, scrollState, maxScroll);
  }

  // src/unified/screens/lobbyScreen.js
  var LobbyScreen = class {
    constructor(save, onUpdateSave, onStartBattle, onResetSave, onReplaceSave, options = {}) {
      this.save = save;
      this.onUpdateSave = onUpdateSave;
      this.onStartBattle = onStartBattle;
      this.onResetSave = onResetSave;
      this.onReplaceSave = onReplaceSave;
      this.onLaunchTutorialStage = options.onLaunchTutorialStage || null;
      const forcedTab = options.forcedTab;
      this.activeTab = forcedTab === "UPGRADE" || forcedTab === "SHOP" ? forcedTab : "IDLE";
      this.modal = "NONE";
      this.selectedHeroInspect = null;
      this.pendingAdAction = null;
      this.pendingDiamondPack = null;
      this.rewardShowcase = null;
      this.showStaminaCountdown = false;
      this.showShopGuideHint = false;
      this.toastMsg = null;
      this.toastTimer = 0;
      this.animTime = 0;
      this.cloudBusy = null;
      this.cloudMeta = null;
      this.cloudNotice = null;
      const currentStage = STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
      this.viewingMapId = currentStage.mapId;
      this.arsenalScroll = { offset: 0, maxScroll: 0 };
      this.shopScroll = { offset: 0, maxScroll: 0 };
      this.codexScroll = { offset: 0, maxScroll: 0 };
      this.idleScroll = { offset: 0, maxScroll: 0 };
      this.heroInspectScroll = { offset: 0, maxScroll: 0 };
      this.helpModalScroll = { offset: 0, maxScroll: 0 };
      this.rewardScroll = { offset: 0, maxScroll: 0 };
      this._lastModalKey = "";
      this.homelandState = {
        pan: { x: 0, y: 0, zoom: 1, zoomDefaulted: false, initialized: false, minX: 0, maxX: 0, minY: 0, maxY: 0 },
        simPositions: {},
        simClockMs: 0,
        nextSurpriseRollMs: 3e4 + Math.floor(Math.random() * 2e4),
        floatingPopups: [],
        unlockAnim: null,
        featureCutscene: null,
        npcWelcomeCutscene: null,
        tutorialBubbleStep: 0,
        lastTutorialStep: null,
        awaitingTutorialReward: false,
        earlyEncourageBeat: 0,
        earlyEncourageDismissed: false,
        stage5DialogueBeat: 0,
        lastStage5Phase: null,
        hudAnchors: {},
        filterMode: "all",
        inspectNpc: null,
        inspectLandmark: null,
        showRosterModal: false,
        rosterScroll: { offset: 0, maxScroll: 0 }
      };
    }
    hasBlockingModal() {
      const hs = this.homelandState;
      return Boolean(
        this.selectedHeroInspect || this.modal && this.modal !== "NONE" || this.pendingDiamondPack || this.pendingAdAction || this.rewardShowcase || this.activeTab === "IDLE" && hs && (hs.showRosterModal || hs.inspectNpc || hs.inspectLandmark || hs.featureCutscene || hs.npcWelcomeCutscene || hs.unlockAnim && (hs.unlockAnim.phase === "POPUP" || hs.unlockAnim.phase === "FLYING"))
      );
    }
    setSave(nextSave) {
      this.save = nextSave;
      if (nextSave && (nextSave.tutorialStep === "HOMELAND_1" || nextSave.tutorialStep === "HOMELAND_2" || nextSave.tutorialStep === "HOMELAND_3_ENCOURAGE")) {
        this.activeTab = "IDLE";
      }
    }
    get todayKey() {
      return getTodayKey();
    }
    get uiFlags() {
      return getTutorialUiFlags(this.save.tutorialStep);
    }
    get isTutorialDone() {
      return this.save.tutorialStep === "DONE";
    }
    get hasShopUnlocked() {
      return this.isTutorialDone && (this.save.unlockedFeatures || []).includes("shop");
    }
    get hasCheckinUnlocked() {
      return this.isTutorialDone && (this.save.unlockedFeatures || []).includes("checkin");
    }
    get canSpawnSurprise() {
      return (this.dailyBought.town_surprise || 0) < 6;
    }
    get currentStage() {
      return STAGES.find((s) => s.globalStage === this.save.selectedStage) || STAGES[0];
    }
    get mapCfg() {
      return MAPS2.find((m) => m.id === this.viewingMapId) || MAPS2[0];
    }
    get mapStages() {
      return STAGES.filter((s) => s.mapId === this.mapCfg.id);
    }
    get mapClearedCount() {
      return this.mapStages.filter((s) => this.save.clearedStages.includes(s.globalStage)).length;
    }
    get mapProgressPct() {
      return Math.round(this.mapClearedCount / 5 * 100);
    }
    get canCheckIn() {
      return this.save.lastCheckInDate !== this.todayKey;
    }
    get dailyBought() {
      return this.save.dailyDate === this.todayKey ? this.save.dailyShopBought || {} : {};
    }
    get shopLevel() {
      return this.save.shopLevel || 1;
    }
    get shopExp() {
      return this.save.shopExp || 0;
    }
    get shopExpMax() {
      return this.shopLevel * 400;
    }
    showToast(msg) {
      this.toastMsg = msg;
      this.toastTimer = 2.4;
    }
    refreshCloudMeta() {
      getCloudMeta().then((res) => {
        if (res && res.ok && res.data) {
          this.cloudMeta = res.data;
          if (!res.data.exists) {
            this.cloudNotice = "\u4E91\u7AEF\u6682\u65E0\u5B58\u6863\uFF0C\u53EF\u70B9\u51FB\u4E0A\u4F20\u540C\u6B65\u5F53\u524D\u8FDB\u5EA6";
          }
        } else if (res && res.message) {
          this.cloudNotice = res.message;
        }
      });
    }
    syncUploadCloud() {
      if (this.cloudBusy) return;
      soundFX.playClick();
      this.cloudBusy = "upload";
      this.cloudNotice = "\u6B63\u5728\u4E0A\u4F20\u5B58\u6863\u5230\u5FAE\u4FE1\u4E91\u7AEF...";
      uploadSave(this.save).then((res) => {
        this.cloudBusy = null;
        this.cloudNotice = res.message;
        if (res.ok) {
          this.cloudMeta = {
            exists: true,
            updatedAt: res.updatedAt,
            stage: res.stage || this.save.selectedStage,
            unlockedCount: res.unlockedCount || this.save.unlockedHeroes.length
          };
        }
        this.showToast(res.message);
      });
    }
    syncDownloadCloud() {
      if (this.cloudBusy) return;
      soundFX.playClick();
      this.cloudBusy = "download";
      this.cloudNotice = "\u6B63\u5728\u4ECE\u5FAE\u4FE1\u4E91\u7AEF\u62C9\u53D6\u5B58\u6863...";
      downloadSave().then((res) => {
        this.cloudBusy = null;
        this.cloudNotice = res.message;
        if (res.ok && res.data) {
          let nextSave = res.data;
          if (this.onReplaceSave) {
            nextSave = this.onReplaceSave(res.data);
          } else {
            this.onUpdateSave((prev) => ({ ...prev, ...res.data }));
          }
          const restoredStage = STAGES.find((s) => s.globalStage === nextSave.selectedStage) || STAGES[0];
          this.viewingMapId = restoredStage.mapId;
          this.cloudMeta = {
            exists: true,
            updatedAt: res.updatedAt,
            stage: restoredStage.globalStage,
            unlockedCount: (nextSave.unlockedHeroes || []).length
          };
          soundFX.playPop();
        }
        this.showToast(res.message);
      });
    }
    update(dt) {
      this.animTime += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.toastMsg = null;
      }
      if (this.pendingAdAction && this.pendingAdAction.secondsLeft > 0) {
        this.pendingAdAction.secondsLeft = Math.max(0, this.pendingAdAction.secondsLeft - dt);
      }
      if (this.activeTab === "IDLE") {
        updateHomelandState(this, dt);
      }
    }
    handleSelectStage(globalStage) {
      if (globalStage > this.save.maxUnlockedStage) {
        soundFX.playDamage();
        this.showToast(`\u8BF7\u5148\u901A\u5173\u7B2C ${globalStage - 1} \u5173\u89E3\u9501`);
        return;
      }
      soundFX.playClick();
      this.onUpdateSave((prev) => ({ ...prev, selectedStage: globalStage }));
    }
    handleCheckIn() {
      if (!this.canCheckIn) {
        this.showToast("\u4ECA\u65E5\u5DF2\u5B8C\u6210\u7B7E\u5230");
        return;
      }
      const rewardIdx = this.save.checkInCount % CHECK_IN_REWARDS.length;
      const reward = CHECK_IN_REWARDS[rewardIdx];
      const today = this.todayKey;
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => ({
        ...prev,
        checkInCount: prev.checkInCount + 1,
        lastCheckInDate: today,
        coins: reward.type === "coins" ? prev.coins + reward.amount : prev.coins,
        gems: reward.type === "gems" ? prev.gems + reward.amount : prev.gems,
        stamina: reward.type === "stamina" ? Math.min(prev.maxStamina + 20, prev.stamina + reward.amount) : prev.stamina,
        tickets: reward.type === "tickets" ? prev.tickets + reward.amount : prev.tickets
      }));
      const iconType = reward.type === "coins" ? "coin" : reward.type === "gems" ? "gem" : reward.type === "stamina" ? "meat" : "ticket";
      const unitLabel = reward.type === "coins" ? "\u91D1\u5E01" : reward.type === "gems" ? "\u94BB\u77F3" : reward.type === "stamina" ? "\u4F53\u529B" : "\u5165\u573A\u5238";
      this.rewardShowcase = {
        title: "\u7B7E\u5230\u5956\u52B1\u5DF2\u5230\u8D26",
        subtitle: `\u4E03\u65E5\u7B7E\u5230 \xB7 \u7B2C ${reward.day} \u5929\u8865\u7ED9`,
        items: [{ type: iconType, label: unitLabel, amountText: `+${reward.amount}` }]
      };
    }
    _applyIdleRewardBundle(rewards, title, subtitle, extraUpdate) {
      const shardDist = rollWeaponShardDistribution(rewards.weaponShards, this.save.unlockedHeroes);
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => {
        const nextShards = { ...prev.weaponShards || {} };
        Object.keys(shardDist).forEach((hid) => {
          nextShards[hid] = (nextShards[hid] || 0) + (shardDist[hid] || 0);
        });
        return {
          ...prev,
          coins: prev.coins + rewards.coins,
          gems: prev.gems + rewards.gems,
          stamina: Math.min(prev.maxStamina + 50, prev.stamina + rewards.stamina),
          tickets: prev.tickets + rewards.tickets,
          weaponShards: nextShards,
          ...extraUpdate ? extraUpdate(prev) : {}
        };
      });
      const items = [];
      if (rewards.coins > 0) items.push({ type: "coin", label: "\u91D1\u5E01", amountText: `+${rewards.coins}` });
      if (rewards.gems > 0) items.push({ type: "gem", label: "\u94BB\u77F3", amountText: `+${rewards.gems}` });
      Object.keys(shardDist).forEach((hid) => {
        const amt = shardDist[hid] || 0;
        if (amt > 0 && HEROES[hid]) {
          items.push({ type: "hero", heroId: hid, label: `${HEROES[hid].name}\u788E\u7247`, amountText: `+${amt}` });
        }
      });
      if (rewards.stamina > 0) items.push({ type: "meat", label: "\u4F53\u529B", amountText: `+${rewards.stamina}` });
      if (rewards.tickets > 0) items.push({ type: "ticket", label: "\u8BD5\u70BC\u5238", amountText: `+${rewards.tickets}` });
      this.rewardShowcase = { title, subtitle, items };
    }
    handleClaimIdle() {
      const now = Date.now();
      const summary = calculateAccumulatedIdleRewards(this.save, now);
      const { rewards } = summary;
      const activeCount = (this.save.unlockedNpcs || []).length;
      const totalRes = rewards.coins + rewards.gems + rewards.weaponShards + rewards.stamina + rewards.tickets;
      if (activeCount === 0) {
        soundFX.playDamage();
        this.showToast("\u8425\u5730\u6682\u65E0\u83B7\u6551\u4F19\u4F34\uFF0C\u8BF7\u5148\u524D\u5F80\u5173\u5361\u8425\u6551\uFF01");
        return;
      }
      if (totalRes <= 0) {
        soundFX.playClick();
        this.showToast("\u5BB6\u56ED\u79EF\u7D2F\u65F6\u95F4\u8F83\u77ED\uFF0C\u6682\u672A\u4EA7\u51FA\u6574\u4EFD\u8D44\u6E90");
        return;
      }
      this._applyIdleRewardBundle(
        rewards,
        "\u5BB6\u56ED\u6536\u76CA\u5DF2\u5230\u8D26",
        `\u5DF2\u6709 ${activeCount} \u540D\u57CE\u9547\u4F19\u4F34\u81EA\u52A8\u4EA7\u51FA`,
        () => ({ idleLastClaimAt: now })
      );
    }
    handleClaimSurpriseBonus(npcId, bonus) {
      soundFX.playChestUnlock();
      const today = this.todayKey;
      this.onUpdateSave((prev) => {
        const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
        const nextShards = { ...prev.weaponShards || {} };
        if (bonus.type === "weaponShard" && bonus.heroId) {
          nextShards[bonus.heroId] = (nextShards[bonus.heroId] || 0) + bonus.amount;
        }
        return {
          ...prev,
          dailyDate: today,
          dailyShopBought: {
            ...prevBought,
            town_surprise: (prevBought.town_surprise || 0) + 1
          },
          coins: bonus.type === "coins" ? prev.coins + bonus.amount : prev.coins,
          gems: bonus.type === "gems" ? prev.gems + bonus.amount : prev.gems,
          stamina: bonus.type === "stamina" ? Math.min(prev.maxStamina + 50, prev.stamina + bonus.amount) : prev.stamina,
          weaponShards: nextShards
        };
      });
      this.showToast(`\u300C${NPCS[npcId].name}\u300D\u5E26\u6765\u60CA\u559C\uFF1A${bonus.label}`);
    }
    handleCompleteFeatureUnlock(featureId) {
      this.onUpdateSave((prev) => ({
        ...prev,
        pendingFeatureUnlocks: (prev.pendingFeatureUnlocks || []).filter((id) => id !== featureId),
        guidedFeature: featureId
      }));
    }
    handleCompleteNpcWelcome(npcId) {
      this.onUpdateSave((prev) => ({
        ...prev,
        pendingNpcWelcomes: (prev.pendingNpcWelcomes || []).filter((id) => id !== npcId)
      }));
    }
    handleDismissFeatureGuide(featureId) {
      if (featureId === "shop") {
        this.showShopGuideHint = true;
      }
      this.onUpdateSave(
        (prev) => prev.guidedFeature === featureId ? { ...prev, guidedFeature: null } : prev
      );
    }
    handleTutorialSubStepChange(subStep) {
      this.onUpdateSave(
        (prev) => prev.tutorialSubStep === subStep ? prev : { ...prev, tutorialSubStep: subStep }
      );
    }
    dismissRewardShowcase() {
      const cb = this.rewardShowcase && this.rewardShowcase.onClose;
      this.rewardShowcase = null;
      if (cb) cb();
    }
    handleTriggerTutorialRewardShowcase(phase, onClosed) {
      soundFX.playChestUnlock();
      if (phase === "HOMELAND_1") {
        this.onUpdateSave((prev) => {
          const claimed = prev.tutorialRewardClaimedSteps || [];
          const alreadyClaimed = claimed.includes("HOMELAND_1");
          const unlocked = prev.unlockedHeroes.includes("flashlight") ? prev.unlockedHeroes : [...prev.unlockedHeroes, "flashlight"];
          const equipped = prev.equippedSlots.includes("flashlight") ? prev.equippedSlots : [...prev.equippedSlots, "flashlight"].slice(0, 4);
          return {
            ...prev,
            coins: alreadyClaimed ? prev.coins : prev.coins + 120,
            unlockedHeroes: unlocked,
            equippedSlots: equipped,
            heroLevels: { ...prev.heroLevels, needle: prev.heroLevels.needle || 1 },
            tutorialSubStep: 3,
            tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, "HOMELAND_1"]
          };
        });
        this.rewardShowcase = {
          title: "\u83B7\u5F97\u5BB6\u56ED\u8C22\u793C",
          subtitle: "\u963F\u6728\u9012\u4E0A\u5854\u697C\u73CD\u85CF\u7684\u65B0\u5B50\u5F39\u4E0E\u91D1\u5E01",
          giverNpcId: this.save.unlockedNpcs && this.save.unlockedNpcs[0] || "npc_scout",
          items: [
            {
              type: "hero",
              heroId: "flashlight",
              label: HEROES.needle.name,
              amountText: "\u65B0\u6B66\u5668\u4E0A\u9635"
            },
            { type: "coin", label: "\u91D1\u5E01", amountText: "+120" }
          ],
          onClose: onClosed
        };
        return;
      }
      if (phase === "HOMELAND_2") {
        this.onUpdateSave((prev) => {
          const claimed = prev.tutorialRewardClaimedSteps || [];
          const alreadyClaimed = claimed.includes("HOMELAND_2");
          const unlocked = prev.unlockedHeroes.includes("sausage") ? prev.unlockedHeroes : [...prev.unlockedHeroes, "sausage"];
          const equipped = prev.equippedSlots.includes("sausage") ? prev.equippedSlots : [...prev.equippedSlots, "sausage"].slice(0, 4);
          return {
            ...prev,
            coins: alreadyClaimed ? prev.coins : prev.coins + 180,
            unlockedHeroes: unlocked,
            equippedSlots: equipped,
            heroLevels: { ...prev.heroLevels, pea: prev.heroLevels.pea || 1 },
            tutorialSubStep: 3,
            tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, "HOMELAND_2"]
          };
        });
        this.rewardShowcase = {
          title: "\u83B7\u5F97\u98CE\u8F66\u9547\u8C22\u793C",
          subtitle: "\u6735\u62C9\u9001\u6765\u8FDE\u53D1\u6B66\u5668\u4E0E\u5DE1\u903B\u8865\u7ED9",
          giverNpcId: this.save.unlockedNpcs && this.save.unlockedNpcs[this.save.unlockedNpcs.length - 1] || "npc_forager",
          items: [
            {
              type: "hero",
              heroId: "sausage",
              label: HEROES.pea.name,
              amountText: "\u65B0\u6B66\u5668\u4E0A\u9635"
            },
            { type: "coin", label: "\u91D1\u5E01", amountText: "+180" }
          ],
          onClose: onClosed
        };
        return;
      }
      this.onUpdateSave((prev) => {
        const claimed = prev.tutorialRewardClaimedSteps || [];
        const alreadyClaimed = claimed.includes("HOMELAND_3_ENCOURAGE");
        const trio = ["bullet", "flashlight", "sausage"];
        const unlocked = [...prev.unlockedHeroes];
        const levels = { ...prev.heroLevels };
        const equipped = [...prev.equippedSlots];
        const materials = { ...prev.materials || {} };
        trio.forEach((hid) => {
          if (!unlocked.includes(hid)) unlocked.push(hid);
          levels[hid] = levels[hid] || 1;
          if (!equipped.includes(hid) && equipped.length < 4) equipped.push(hid);
        });
        materials.green = Math.max(materials.green || 0, 8);
        return {
          ...prev,
          unlockedHeroes: unlocked,
          heroLevels: levels,
          materials,
          equippedSlots: equipped.slice(0, 4),
          coins: Math.max(prev.coins, 240),
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, "HOMELAND_3_ENCOURAGE"]
        };
      });
      this.rewardShowcase = {
        title: "\u83B7\u5F97\u5DE5\u574A\u652F\u63F4",
        subtitle: "\u4E61\u4EB2\u4EEC\u51D1\u9F50\u4E86\u4E09\u6B3E\u6B66\u5668\u7684\u5347\u7EA7\u788E\u7247\u4E0E\u91D1\u5E01\uFF01",
        giverNpcId: this.save.unlockedNpcs && this.save.unlockedNpcs[0] || "npc_scout",
        items: [
          { type: "hero", heroId: "bullet", label: "\u6B66\u5668\u788E\u7247\u7EC4", amountText: "+6" },
          { type: "coin", label: "\u5F3A\u5316\u91D1\u5E01", amountText: "+240" }
        ],
        onClose: onClosed
      };
    }
    handleTutorialHomelandAction(phase) {
      if (phase === "HOMELAND_1") {
        this.onUpdateSave((prev) => {
          const unlocked = prev.unlockedHeroes.includes("flashlight") ? prev.unlockedHeroes : [...prev.unlockedHeroes, "flashlight"];
          const equipped = prev.equippedSlots.includes("flashlight") ? prev.equippedSlots : [...prev.equippedSlots, "flashlight"].slice(0, 4);
          return {
            ...prev,
            tutorialStep: "STAGE_2",
            tutorialSubStep: 0,
            selectedStage: 2,
            maxUnlockedStage: Math.max(2, prev.maxUnlockedStage),
            unlockedHeroes: unlocked,
            equippedSlots: equipped,
            heroLevels: { ...prev.heroLevels, needle: prev.heroLevels.needle || 1 }
          };
        });
        if (this.onLaunchTutorialStage) {
          this.onLaunchTutorialStage(2);
        } else {
          this.onStartBattle("normal");
        }
        return;
      }
      if (phase === "HOMELAND_2") {
        this.onUpdateSave((prev) => {
          const unlocked = prev.unlockedHeroes.includes("sausage") ? prev.unlockedHeroes : [...prev.unlockedHeroes, "sausage"];
          const equipped = prev.equippedSlots.includes("sausage") ? prev.equippedSlots : [...prev.equippedSlots, "sausage"].slice(0, 4);
          return {
            ...prev,
            tutorialStep: "STAGE_3_LOSS",
            tutorialSubStep: 0,
            selectedStage: 3,
            maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
            unlockedHeroes: unlocked,
            equippedSlots: equipped,
            heroLevels: { ...prev.heroLevels, pea: prev.heroLevels.pea || 1 }
          };
        });
        if (this.onLaunchTutorialStage) {
          this.onLaunchTutorialStage(3);
        } else {
          this.onStartBattle("normal");
        }
        return;
      }
      this.onUpdateSave((prev) => {
        const trio = ["bullet", "flashlight", "sausage"];
        const unlocked = [...prev.unlockedHeroes];
        const levels = { ...prev.heroLevels };
        const equipped = [...prev.equippedSlots];
        const materials = { ...prev.materials || {} };
        trio.forEach((hid) => {
          if (!unlocked.includes(hid)) unlocked.push(hid);
          levels[hid] = levels[hid] || 1;
          if (!equipped.includes(hid) && equipped.length < 4) equipped.push(hid);
        });
        materials.green = Math.max(materials.green || 0, 8);
        return {
          ...prev,
          unlockedHeroes: unlocked,
          heroLevels: levels,
          materials,
          equippedSlots: equipped.slice(0, 4),
          coins: Math.max(prev.coins, 240),
          selectedStage: 3,
          maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
          tutorialStep: "FORCE_UPGRADE",
          tutorialSubStep: 0,
          tutorialUpgradedInForce: false
        };
      });
      this.activeTab = "IDLE";
      this.showToast("\u300C\u4E0A\u9635\u6B66\u5668\u300D\u5DF2\u5F00\u653E\uFF01\u8BF7\u70B9\u51FB\u5DE6\u4E0A\u89D2\u9AD8\u4EAE\u6309\u94AE\u8FDB\u5165");
    }
    handleSwitchHeroClass(classId) {
      if (!HERO_CLASSES[classId]) return;
      const unlocked = this.save.unlockedHeroClasses || ["gun"];
      if (!unlocked.includes(classId)) {
        const cfg = HERO_CLASSES[classId];
        this.showToast(`\u901A\u5173\u7B2C ${cfg.unlockStage} \u5173\u540E\u89E3\u9501\u82F1\u96C4\u300C${cfg.name}\u300D`);
        return;
      }
      soundFX.playClick();
      this.onUpdateSave((prev) => {
        const def = getHeroDefaultWeapon(classId);
        const heroLevels = { ...prev.heroLevels || {} };
        const weaponBreakthroughs = { ...prev.weaponBreakthroughs || {} };
        const hLv = prev.heroCharacterLevels && prev.heroCharacterLevels[classId] || 1;
        const hBt = prev.heroCharacterBreakthroughs && prev.heroCharacterBreakthroughs[classId] || 0;
        heroLevels[def] = hLv;
        weaponBreakthroughs[def] = hBt;
        return this._applyStage5UpgradeCheck(prev, {
          ...prev,
          activeHeroClass: classId,
          avatarHeroClass: classId,
          avatarId: classId,
          heroLevels,
          weaponBreakthroughs,
          equippedSlots: getHeroActiveLoadout(prev)
        });
      });
    }
    handleStage5GuideAction(phase, opts) {
      this.onUpdateSave((prev) => ({
        ...prev,
        stage5FailGuidePhase: phase,
        ...opts && opts.clearPending ? { stage5LostPending: false } : {}
      }));
    }
    _applyStage5UpgradeCheck(prev, next) {
      if (prev.stage5FailGuidePhase === "GUIDING_UPGRADES" && !hasStage5FailUpgradeAvailable(next)) {
        return {
          ...next,
          stage5FailGuidePhase: "POST_UPGRADE_DIALOGUE"
        };
      }
      return next;
    }
    handleUpgradeHeroClass(classId) {
      var _a;
      if (!HERO_CLASSES[classId]) return;
      const unlocked = this.save.unlockedHeroClasses || ["gun"];
      if (!unlocked.includes(classId)) return;
      const lv = this.save.heroCharacterLevels && this.save.heroCharacterLevels[classId] || 1;
      const bt = this.save.heroCharacterBreakthroughs && this.save.heroCharacterBreakthroughs[classId] || 0;
      const atWall = lv >= getHeroMaxLevelForBreakthrough(bt) && lv < MAX_HERO_LEVEL && bt < 3;
      const cost = atWall ? getHeroBreakthroughCost(classId, bt) : getHeroUpgradeCost(classId, lv);
      if ((((_a = this.save.materials) == null ? void 0 : _a[cost.tier]) || 0) < cost.amount) {
        this.showToast(`${MATERIAL_TIERS[cost.tier].name}\u4E0D\u8DB3\uFF01`);
        return;
      }
      if (this.save.coins < cost.coins) {
        this.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01");
        return;
      }
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => {
        var _a2, _b;
        const curLv = prev.heroCharacterLevels && prev.heroCharacterLevels[classId] || 1;
        const curBt = prev.heroCharacterBreakthroughs && prev.heroCharacterBreakthroughs[classId] || 0;
        const wall = curLv >= getHeroMaxLevelForBreakthrough(curBt) && curLv < MAX_HERO_LEVEL && curBt < 3;
        const c = wall ? getHeroBreakthroughCost(classId, curBt) : getHeroUpgradeCost(classId, curLv);
        if ((((_a2 = prev.materials) == null ? void 0 : _a2[c.tier]) || 0) < c.amount || prev.coins < c.coins) return prev;
        const nextLv = wall ? curLv : curLv + 1;
        const nextBt = wall ? curBt + 1 : curBt;
        const def = getHeroDefaultWeapon(classId);
        return this._applyStage5UpgradeCheck(prev, {
          ...prev,
          coins: prev.coins - c.coins,
          materials: { ...prev.materials || {}, [c.tier]: (((_b = prev.materials) == null ? void 0 : _b[c.tier]) || 0) - c.amount },
          heroCharacterLevels: { ...prev.heroCharacterLevels || {}, [classId]: nextLv },
          heroCharacterBreakthroughs: { ...prev.heroCharacterBreakthroughs || {}, [classId]: nextBt },
          heroLevels: { ...prev.heroLevels || {}, [def]: nextLv },
          weaponBreakthroughs: { ...prev.weaponBreakthroughs || {}, [def]: nextBt }
        });
      });
      this.showToast(atWall ? `\u7A81\u7834\u81F3 ${bt + 1} \u9636\uFF01` : `${HERO_CLASSES[classId].name} \u5347\u81F3 Lv.${lv + 1}\uFF01`);
    }
    handleEquipClassWeapon(weaponId, slotIdx) {
      if (isDefaultHeroWeapon(weaponId)) return;
      const cap = getHeroMaxSlotCount(this.save);
      if (slotIdx >= cap) {
        this.showToast(slotIdx === 2 ? "3\u53F7\u69FD\uFF1A\u901A\u5173\u7B2C4\u5173\u6216\u7A81\u7834 I \u9636\u89E3\u9501" : "4\u53F7\u69FD\uFF1A\u901A\u5173\u7B2C6\u5173\u6216\u7A81\u7834 II \u9636\u89E3\u9501");
        return;
      }
      if (!(this.save.unlockedHeroes || []).includes(weaponId)) {
        this.showToast(`\u8BF7\u5148\u89E3\u9501\u300C${HEROES[weaponId].name}\u300D`);
        return;
      }
      soundFX.playClick();
      this.onUpdateSave((prev) => {
        const realCap = getHeroMaxSlotCount(prev);
        const cur = [...getHeroActiveLoadout(prev)];
        const existingIdx = cur.indexOf(weaponId);
        if (existingIdx >= 0 && existingIdx !== slotIdx) {
          const displaced = cur[slotIdx];
          cur[slotIdx] = weaponId;
          if (displaced) cur[existingIdx] = displaced;
          else cur.splice(existingIdx, 1);
        } else {
          while (cur.length <= slotIdx && cur.length < realCap) cur.push(weaponId);
          cur[slotIdx] = weaponId;
        }
        const deduped = [];
        cur.forEach((id) => {
          if (HEROES[id] && !isDefaultHeroWeapon(id) && !deduped.includes(id)) deduped.push(id);
        });
        return { ...prev, equippedSlots: deduped.slice(0, realCap) };
      });
      this.showToast(`\u5DF2\u5C06\u300C${HEROES[weaponId].name}\u300D\u88C5\u914D\u81F3 ${slotIdx + 1} \u53F7\u4F4D`);
    }
    // 对齐 H5 HeroDeployModal handleUnequipSlot：卸下指定槽位的武器
    handleUnequipClassSlot(slotIdx) {
      const loadout = getHeroActiveLoadout(this.save);
      const removed = loadout[slotIdx];
      if (!removed) return;
      soundFX.playClick();
      this.onUpdateSave((prev) => {
        const cur = [...getHeroActiveLoadout(prev)];
        cur.splice(slotIdx, 1);
        return { ...prev, equippedSlots: cur };
      });
      this.showToast(`\u5DF2\u5378\u4E0B\u300C${HEROES[removed].name}\u300D`);
    }
    handleUpgradeNpc(npcId) {
      const cfg = NPCS[npcId];
      if (!(this.save.unlockedNpcs || []).includes(npcId)) {
        soundFX.playDamage();
        this.showToast(`\u5C1A\u672A\u8425\u6551\u300C${cfg.name}\u300D`);
        return;
      }
      const lv = this.save.npcLevels && this.save.npcLevels[npcId] || 1;
      if (lv >= NPC_MAX_LEVEL) {
        soundFX.playClick();
        this.showToast(`\u300C${cfg.name}\u300D\u5DF2\u8FBE\u6700\u9AD8\u7B49\u7EA7 Lv.${NPC_MAX_LEVEL}`);
        return;
      }
      const req = getNpcShardsRequired(lv);
      const cur = this.save.npcShards && this.save.npcShards[npcId] || 0;
      if (cur < req) {
        soundFX.playDamage();
        this.showToast(`\u788E\u7247\u4E0D\u8DB3\uFF08\u9700\u8981 ${req} \u4E2A\u300C${cfg.name}\u300D\u788E\u7247\uFF0C\u91CD\u590D\u8425\u6551\u53EF\u83B7\u5F97\uFF09`);
        return;
      }
      soundFX.playGateBuff();
      this.onUpdateSave((prev) => {
        const prevLv = prev.npcLevels && prev.npcLevels[npcId] || 1;
        const prevShards = prev.npcShards && prev.npcShards[npcId] || 0;
        const need = getNpcShardsRequired(prevLv);
        if (prevLv >= NPC_MAX_LEVEL || prevShards < need) return prev;
        return {
          ...prev,
          npcLevels: { ...prev.npcLevels || {}, [npcId]: prevLv + 1 },
          npcShards: { ...prev.npcShards || {}, [npcId]: prevShards - need }
        };
      });
      this.showToast(`\u300C${cfg.name}\u300D\u5347\u81F3 Lv.${lv + 1}\uFF0C\u5BB6\u56ED\u4EA7\u51FA\u6548\u7387\u63D0\u5347\uFF01`);
    }
    handleUpgradeHero(heroId) {
      var _a;
      const hero = HEROES[heroId];
      if (isDefaultHeroWeapon(heroId)) {
        this.showToast("\u9ED8\u8BA4\u6B66\u5668\u8BF7\u901A\u8FC7\u82F1\u96C4\u5347\u7EA7\u4E0E\u7A81\u7834\u6210\u957F");
        return;
      }
      if (!this.save.unlockedHeroes.includes(heroId)) return;
      const lv = this.save.heroLevels && this.save.heroLevels[heroId] || 1;
      const bt = this.save.weaponBreakthroughs && this.save.weaponBreakthroughs[heroId] || 0;
      const atWall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
      const cost = atWall ? getWeaponBreakthroughCost(heroId, bt) : getWeaponUpgradeCost(heroId, lv);
      if ((((_a = this.save.materials) == null ? void 0 : _a[cost.tier]) || 0) < cost.amount) {
        this.showToast(`${MATERIAL_TIERS[cost.tier].name}\u4E0D\u8DB3\uFF01`);
        return;
      }
      if (this.save.coins < cost.coins) {
        this.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01");
        return;
      }
      soundFX.playGateBuff();
      this.onUpdateSave((prev) => {
        var _a2, _b;
        const curLv = prev.heroLevels && prev.heroLevels[heroId] || 1;
        const curBt = prev.weaponBreakthroughs && prev.weaponBreakthroughs[heroId] || 0;
        const wall = curLv >= getWeaponMaxLevelForBreakthrough(curBt) && curLv < MAX_WEAPON_LEVEL && curBt < 3;
        const c = wall ? getWeaponBreakthroughCost(heroId, curBt) : getWeaponUpgradeCost(heroId, curLv);
        if ((((_a2 = prev.materials) == null ? void 0 : _a2[c.tier]) || 0) < c.amount || prev.coins < c.coins) return prev;
        const forceTutorial = prev.tutorialStep === "FORCE_UPGRADE" && !wall;
        return this._applyStage5UpgradeCheck(prev, {
          ...prev,
          coins: prev.coins - c.coins,
          materials: { ...prev.materials || {}, [c.tier]: (((_b = prev.materials) == null ? void 0 : _b[c.tier]) || 0) - c.amount },
          heroLevels: { ...prev.heroLevels || {}, [heroId]: wall ? curLv : curLv + 1 },
          weaponBreakthroughs: { ...prev.weaponBreakthroughs || {}, [heroId]: wall ? curBt + 1 : curBt },
          tutorialUpgradedInForce: forceTutorial ? true : prev.tutorialUpgradedInForce,
          tutorialStep: forceTutorial ? "STAGE_3_REMATCH" : prev.tutorialStep,
          tutorialSubStep: forceTutorial ? 0 : prev.tutorialSubStep
        });
      });
      this.showToast(atWall ? `\u7A81\u7834\u81F3 ${bt + 1} \u9636\uFF01` : `${hero.name} \u5347\u81F3 Lv.${lv + 1}\uFF01`);
    }
    handleUnlockByShards(heroId) {
      const hero = HEROES[heroId];
      if (this.save.unlockedHeroes.includes(heroId)) return;
      const reqShards = getWeaponShardsRequired(1);
      const curShards = this.save.weaponShards && this.save.weaponShards[heroId] || 0;
      if (curShards < reqShards) {
        soundFX.playDamage();
        this.showToast(`\u9700\u8981 ${reqShards} \u4E2A\u788E\u7247\u624D\u80FD\u5408\u6210\u89E3\u9501`);
        return;
      }
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => {
        if (prev.unlockedHeroes.includes(heroId)) return prev;
        return {
          ...prev,
          unlockedHeroes: [...prev.unlockedHeroes, heroId],
          heroLevels: { ...prev.heroLevels, [heroId]: prev.heroLevels[heroId] || 1 },
          weaponShards: {
            ...prev.weaponShards || {},
            [heroId]: Math.max(0, (prev.weaponShards && prev.weaponShards[heroId] || 0) - reqShards)
          }
        };
      });
      this.showToast(`\u606D\u559C\u89E3\u9501\u65B0\u6B66\u5668\u300C${hero.name}\u300D\uFF01`);
    }
    handleEquipToSlot(heroId, targetIdx) {
      this.handleEquipClassWeapon(heroId, targetIdx);
    }
    openAdShopItem(item) {
      if (!ADS_ENABLED) {
        this.showToast("\u5E7F\u544A\u529F\u80FD\u6682\u672A\u5F00\u653E");
        return;
      }
      this.pendingAdAction = {
        title: item.title,
        rewardText: item.subtitle,
        secondsLeft: 3,
        onClaim: () => this.applyShopReward(item)
      };
    }
    applyShopReward(item) {
      const pickedHero = this.save.unlockedHeroes[Math.floor(Math.random() * this.save.unlockedHeroes.length)] || "flashlight";
      const alreadyHasCaishen = this.save.unlockedHeroes.includes("caishen");
      const alreadyHasIcetea = this.save.unlockedHeroes.includes("icetea");
      const today = this.todayKey;
      this.onUpdateSave((prev) => {
        const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
        const nextBought = {
          ...prevBought,
          [item.id]: (prevBought[item.id] || 0) + 1
        };
        const next = {
          ...prev,
          dailyDate: today,
          dailyShopBought: nextBought
        };
        if (item.currency === "coins") next.coins -= item.price;
        if (item.currency === "gems") next.gems -= item.price;
        if (item.rewardType === "coins") {
          next.coins += item.rewardAmount;
        } else if (item.rewardType === "gems") {
          next.gems += item.rewardAmount;
        } else if (item.rewardType === "stamina") {
          next.stamina = Math.min(next.maxStamina + 30, next.stamina + item.rewardAmount);
        } else if (item.rewardType === "tickets") {
          next.tickets += item.rewardAmount;
        } else if (item.rewardType === "hero_upgrade") {
          next.heroLevels = {
            ...next.heroLevels,
            [pickedHero]: (next.heroLevels[pickedHero] || 1) + 1
          };
        } else if (item.rewardType === "icetea_hero") {
          if (!next.unlockedHeroes.includes("icetea")) {
            next.unlockedHeroes = [...next.unlockedHeroes, "icetea"];
            next.heroLevels = { ...next.heroLevels, icetea: 1 };
          } else {
            next.weaponShards = {
              ...next.weaponShards || {},
              icetea: (next.weaponShards && next.weaponShards.icetea || 0) + 20
            };
          }
        } else if (item.rewardType === "caishen_hero") {
          if (!next.unlockedHeroes.includes("caishen")) {
            next.unlockedHeroes = [...next.unlockedHeroes, "caishen"];
            next.heroLevels = { ...next.heroLevels, caishen: 1 };
          } else {
            next.weaponShards = {
              ...next.weaponShards || {},
              caishen: (next.weaponShards && next.weaponShards.caishen || 0) + 20
            };
          }
        }
        return next;
      });
      const showcaseItems = item.rewardType === "icetea_hero" ? [{ type: "hero", heroId: "icetea", label: HEROES.icetea.name, amountText: alreadyHasIcetea ? "\u788E\u7247 +20" : "\u65B0\u6B66\u5668\u89E3\u9501" }] : item.rewardType === "caishen_hero" ? [{ type: "hero", heroId: "caishen", label: HEROES.caishen.name, amountText: alreadyHasCaishen ? "\u788E\u7247 +20" : "\u65B0\u6B66\u5668\u89E3\u9501" }] : item.rewardType === "hero_upgrade" ? [{ type: "hero", heroId: pickedHero, label: HEROES[pickedHero].name, amountText: "\u7B49\u7EA7 +1" }] : [
        {
          type: item.rewardType === "coins" ? "coin" : item.rewardType === "gems" ? "gem" : item.rewardType === "stamina" ? "meat" : "ticket",
          label: item.rewardType === "coins" ? "\u91D1\u5E01" : item.rewardType === "gems" ? "\u94BB\u77F3" : item.rewardType === "stamina" ? "\u4F53\u529B" : "\u5165\u573A\u5238",
          amountText: `+${item.rewardAmount}`
        }
      ];
      this.rewardShowcase = {
        title: "\u606D\u559C\u83B7\u5F97\u8865\u7ED9",
        subtitle: item.title,
        items: showcaseItems
      };
    }
    handleBuyDailyItem(item) {
      this.showShopGuideHint = false;
      const bought = this.dailyBought[item.id] || 0;
      if (bought >= item.dailyLimit) {
        soundFX.playDamage();
        this.showToast("\u4ECA\u65E5\u9650\u8D2D\u6B21\u6570\u5DF2\u7528\u5B8C");
        return;
      }
      if (item.currency === "ad") {
        if (!ADS_ENABLED) return;
        soundFX.playClick();
        this.openAdShopItem(item);
        return;
      }
      if (item.currency === "coins" && this.save.coins < item.price) {
        soundFX.playDamage();
        this.showToast(`\u91D1\u5E01\u4E0D\u8DB3\uFF08\u9700\u8981 ${item.price}\uFF09`);
        return;
      }
      if (item.currency === "gems" && this.save.gems < item.price) {
        soundFX.playDamage();
        this.showToast(
          ADS_ENABLED ? `\u94BB\u77F3\u4E0D\u8DB3\uFF08\u9700\u8981 ${item.price}\uFF0C\u53EF\u770B\u5E7F\u544A\u514D\u8D39\u9886\uFF09` : `\u94BB\u77F3\u4E0D\u8DB3\uFF08\u9700\u8981 ${item.price}\uFF09`
        );
        return;
      }
      soundFX.playChestUnlock();
      this.applyShopReward(item);
    }
    executeOpenChest(variant, viaAd) {
      const gemCost = variant === "normal" ? 100 : 300;
      const expGain = variant === "normal" ? 100 : 300;
      const adKey = variant === "normal" ? "chest_normal_ad" : "chest_epic_ad";
      const coinBonus = variant === "normal" ? 220 + this.shopLevel * 40 : 520 + this.shopLevel * 80;
      const ticketBonus = variant === "normal" ? 1 : 3;
      const lockedPool = HERO_ORDER.filter((id) => !this.save.unlockedHeroes.includes(id));
      const lockedBluePurplePool = lockedPool.filter(
        (id) => HEROES[id].rarity === "uncommon" || HEROES[id].rarity === "epic"
      );
      const lockedRarePool = lockedPool.filter((id) => HEROES[id].rarity === "rare");
      const lockedMythicPool = lockedPool.filter((id) => HEROES[id].rarity === "mythic");
      let unlockedWeapon = null;
      if (variant === "normal" && Math.random() < 0.35) {
        const pool = lockedBluePurplePool.length > 0 ? lockedBluePurplePool : lockedRarePool;
        if (pool.length > 0) unlockedWeapon = pool[Math.floor(Math.random() * pool.length)];
      } else if (variant === "epic" && lockedPool.length > 0) {
        const wantMythic = lockedMythicPool.length > 0 && Math.random() < 0.35;
        const pool = wantMythic ? lockedMythicPool : lockedRarePool.length > 0 ? lockedRarePool : lockedBluePurplePool.length > 0 ? lockedBluePurplePool : lockedPool;
        if (Math.random() < 0.65) unlockedWeapon = pool[Math.floor(Math.random() * pool.length)];
      }
      const equippablePool = (this.save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
      const shardPool = equippablePool.length > 0 ? equippablePool : ["flashlight", "sausage", "wukong", "pea"];
      const shardPick1 = shardPool[Math.floor(Math.random() * shardPool.length)];
      const shardAmt1 = variant === "epic" ? 12 + Math.floor(Math.random() * 8) : 5 + Math.floor(Math.random() * 5);
      const shardPick2Pool = HERO_ORDER.filter(
        (id) => variant === "epic" ? HEROES[id].rarity !== "common" : HEROES[id].rarity !== "mythic"
      );
      const shardPick2 = unlockedWeapon || shardPick2Pool[Math.floor(Math.random() * shardPick2Pool.length)] || "wukong";
      const shardAmt2 = variant === "epic" ? 8 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 4);
      const today = this.todayKey;
      this.onUpdateSave((prev) => {
        const prevLv = prev.shopLevel || 1;
        let nextLv = prevLv;
        let nextExp = (prev.shopExp || 0) + expGain;
        while (nextExp >= nextLv * 400) {
          nextExp -= nextLv * 400;
          nextLv += 1;
        }
        const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
        const nextBought = viaAd ? { ...prevBought, [adKey]: (prevBought[adKey] || 0) + 1 } : prevBought;
        const nextShards = { ...prev.weaponShards || {} };
        nextShards[shardPick1] = (nextShards[shardPick1] || 0) + shardAmt1;
        if (!unlockedWeapon) {
          nextShards[shardPick2] = (nextShards[shardPick2] || 0) + shardAmt2;
        }
        const next = {
          ...prev,
          gems: viaAd ? prev.gems : Math.max(0, prev.gems - gemCost),
          coins: prev.coins + coinBonus,
          tickets: prev.tickets + ticketBonus,
          dailyDate: today,
          dailyShopBought: nextBought,
          shopLevel: nextLv,
          shopExp: nextExp,
          weaponShards: nextShards
        };
        if (unlockedWeapon && !prev.unlockedHeroes.includes(unlockedWeapon)) {
          next.unlockedHeroes = [...prev.unlockedHeroes, unlockedWeapon];
          next.heroLevels = { ...prev.heroLevels, [unlockedWeapon]: 1 };
        }
        return next;
      });
      const unlockedByShards = !unlockedWeapon && !this.save.unlockedHeroes.includes(shardPick2) && (this.save.weaponShards && this.save.weaponShards[shardPick2] || 0) + shardAmt2 >= getWeaponShardsRequired(1);
      soundFX.playChestUnlock();
      const items = [
        { type: "coin", label: "\u91D1\u5E01", amountText: `+${coinBonus}` },
        unlockedWeapon ? { type: "hero", heroId: unlockedWeapon, label: HEROES[unlockedWeapon].name, amountText: "\u65B0\u6B66\u5668\u89E3\u9501!" } : { type: "hero", heroId: shardPick1, label: `${HEROES[shardPick1].name}\u788E\u7247`, amountText: `+${shardAmt1}` },
        unlockedWeapon ? { type: "hero", heroId: shardPick1, label: `${HEROES[shardPick1].name}\u788E\u7247`, amountText: `+${shardAmt1}` } : {
          type: "hero",
          heroId: shardPick2,
          label: unlockedByShards ? `${HEROES[shardPick2].name} (\u96C6\u9F50\u89E3\u9501)` : `${HEROES[shardPick2].name}\u788E\u7247`,
          amountText: `+${shardAmt2}`
        },
        { type: "ticket", label: "\u8BD5\u70BC\u5238", amountText: `+${ticketBonus}` }
      ];
      this.rewardShowcase = {
        title: variant === "normal" ? "\u5F00\u542F\u666E\u901A\u5B9D\u7BB1" : "\u5F00\u542F\u53F2\u8BD7\u5B9D\u7BB1",
        subtitle: `${variant === "normal" ? "\u4F18\u79C0\u6B66\u5668\u8865\u7ED9" : "\u7CBE\u826F/\u4F20\u8BF4\u6B66\u5668\u62BD\u5361"} \xB7 \u5546\u5E97\u7ECF\u9A8C +${expGain}`,
        chestTier: variant === "normal" ? "wood" : "diamond",
        items
      };
    }
    handleOpenChest(variant, viaAd) {
      this.showShopGuideHint = false;
      const adKey = variant === "normal" ? "chest_normal_ad" : "chest_epic_ad";
      const adLimit = variant === "normal" ? 3 : 2;
      const gemCost = variant === "normal" ? 100 : 300;
      if (viaAd) {
        if (!ADS_ENABLED) return;
        const used = this.dailyBought[adKey] || 0;
        if (used >= adLimit) {
          soundFX.playDamage();
          this.showToast(`\u4ECA\u65E5\u514D\u8D39\u5E7F\u544A\u5F00\u542F\u6B21\u6570\u5DF2\u8FBE\u4E0A\u9650 (${adLimit}/${adLimit})`);
          return;
        }
        soundFX.playClick();
        this.pendingAdAction = {
          title: variant === "normal" ? "\u514D\u8D39\u5F00\u542F\u666E\u901A\u5B9D\u7BB1" : "\u514D\u8D39\u5F00\u542F\u53F2\u8BD7\u5B9D\u7BB1",
          rewardText: variant === "normal" ? "\u89C2\u770B\u89C6\u9891\u5373\u53EF\u514D\u8D39\u5F00\u542F\u666E\u901A\u5B9D\u7BB1\uFF0C\u5FC5\u5F97\u91D1\u5E01\u4E0E\u6B66\u5668\u788E\u7247\uFF0C\u6709\u6982\u7387\u89E3\u9501\u7A00\u6709\u6B66\u5668" : "\u89C2\u770B\u89C6\u9891\u5373\u53EF\u514D\u8D39\u5F00\u542F\u53F2\u8BD7\u5B9D\u7BB1\uFF0C\u9AD8\u6982\u7387\u89E3\u9501\u7A00\u6709/\u795E\u8BDD\u6B66\u5668\u4E0E\u6D77\u91CF\u788E\u7247",
          secondsLeft: 3,
          onClaim: () => this.executeOpenChest(variant, true)
        };
        return;
      }
      if (this.save.gems < gemCost) {
        soundFX.playDamage();
        this.showToast(`\u94BB\u77F3\u4E0D\u8DB3\uFF08\u9700\u8981 ${gemCost} \u94BB\u77F3\uFF09`);
        return;
      }
      this.executeOpenChest(variant, false);
    }
    handleConfirmDiamondPack(pack) {
      this.showShopGuideHint = false;
      const isFirstBonus = !(this.save.firstRechargeClaimed || {})[pack.id];
      const totalGems = pack.amount + (isFirstBonus ? pack.bonusAmount : 0);
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => ({
        ...prev,
        gems: prev.gems + totalGems,
        firstRechargeClaimed: {
          ...prev.firstRechargeClaimed || {},
          [pack.id]: true
        }
      }));
      this.pendingDiamondPack = null;
      this.rewardShowcase = {
        title: "\u94BB\u77F3\u8865\u7ED9\u5230\u8D26",
        subtitle: isFirstBonus ? `\u9996\u5145\u53CC\u500D \xB7 \u83B7\u5F97 ${pack.amountLabel} + \u8D60\u9001 ${pack.bonusLabel} \u94BB\u77F3` : `\u83B7\u5F97 ${pack.amountLabel} \u94BB\u77F3`,
        items: [{ type: "gem", label: "\u94BB\u77F3", amountText: `+${totalGems}` }]
      };
    }
    handleBuyCoinPack(pack) {
      this.showShopGuideHint = false;
      const today = this.todayKey;
      if (pack.currency === "ad") {
        if (!ADS_ENABLED) return;
        const used = this.dailyBought[pack.id] || 0;
        const limit = pack.dailyLimit || 5;
        if (used >= limit) {
          soundFX.playDamage();
          this.showToast(`\u4ECA\u65E5\u5E7F\u544A\u91D1\u5E01\u6B21\u6570\u5DF2\u7528\u5B8C (${limit}/${limit})`);
          return;
        }
        soundFX.playClick();
        this.pendingAdAction = {
          title: `\u770B\u5E7F\u544A\u9886 ${pack.amountLabel} \u91D1\u5E01`,
          rewardText: `\u89C2\u770B\u7B80\u77ED\u89C6\u9891\u7ACB\u5373\u9886\u53D6 ${pack.amount} \u91D1\u5E01`,
          secondsLeft: 3,
          onClaim: () => {
            soundFX.playChestUnlock();
            this.onUpdateSave((prev) => {
              const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
              return {
                ...prev,
                coins: prev.coins + pack.amount,
                dailyDate: today,
                dailyShopBought: { ...prevBought, [pack.id]: (prevBought[pack.id] || 0) + 1 }
              };
            });
            this.rewardShowcase = {
              title: "\u606D\u559C\u83B7\u5F97\u91D1\u5E01",
              subtitle: "\u91D1\u5E01\u5546\u5E97\u8865\u7ED9",
              items: [{ type: "coin", label: "\u91D1\u5E01", amountText: `+${pack.amount}` }]
            };
          }
        };
        return;
      }
      if (this.save.gems < pack.price) {
        soundFX.playDamage();
        this.showToast(`\u94BB\u77F3\u4E0D\u8DB3\uFF08\u9700\u8981 ${pack.price} \u94BB\u77F3\uFF09`);
        return;
      }
      soundFX.playChestUnlock();
      this.onUpdateSave((prev) => ({
        ...prev,
        gems: Math.max(0, prev.gems - pack.price),
        coins: prev.coins + pack.amount
      }));
      this.rewardShowcase = {
        title: "\u606D\u559C\u83B7\u5F97\u91D1\u5E01",
        subtitle: "\u91D1\u5E01\u5546\u5E97\u5151\u6362\u6210\u529F",
        items: [{ type: "coin", label: "\u91D1\u5E01", amountText: `+${pack.amount}` }]
      };
    }
    handleLaunchGame(mode = "normal") {
      this.showStaminaCountdown = false;
      if (mode === "normal") {
        if (this.save.tutorialStep === "FORCE_UPGRADE" && !this.save.tutorialUpgradedInForce) {
          soundFX.playDamage();
          this.showToast("\u8BF7\u5148\u524D\u5F80\u300C\u4E0A\u9635\u300D\u5347\u7EA7\u5B50\u5F39\u540E\u518D\u51FA\u6218\uFF01");
          this._heroDeploy = null;
          this.activeTab = "UPGRADE";
          return;
        }
        if (this.save.selectedStage > this.save.maxUnlockedStage) {
          soundFX.playDamage();
          this.showToast(`\u8BF7\u5148\u901A\u5173\u524D\u7F6E\u5173\u5361\u89E3\u9501\u7B2C ${this.save.selectedStage} \u5173`);
          return;
        }
        if (this.save.stamina < BATTLE_STAMINA_COST && this.save.tutorialStep === "DONE") {
          soundFX.playDamage();
          const regen = getStaminaRegenStatus(this.save, Date.now());
          this.showToast(
            regen.isFullOrOver ? `\u4F53\u529B\u4E0D\u8DB3\uFF08\u6BCF\u6B21\u6311\u6218\u9700 ${BATTLE_STAMINA_COST} \u70B9\u4F53\u529B\uFF09` : `\u4F53\u529B\u4E0D\u8DB3\uFF08\u9700 ${BATTLE_STAMINA_COST} \u70B9\uFF09\xB7 ${regen.nextLabel} \u540E\u56DE\u590D +1`
          );
          return;
        }
        soundFX.playClick();
        this.onUpdateSave((prev) => ({
          ...spendBattleStamina(
            prev,
            prev.stamina >= BATTLE_STAMINA_COST ? BATTLE_STAMINA_COST : 0
          ),
          tutorialStep: prev.tutorialStep === "FORCE_UPGRADE" && prev.tutorialUpgradedInForce ? "STAGE_3_REMATCH" : prev.tutorialStep,
          stage5FailGuidePhase: prev.stage5FailGuidePhase === "READY_TO_CHALLENGE" && prev.selectedStage === 5 ? "COMPLETED" : prev.stage5FailGuidePhase,
          stage3VictoryGuidePending: prev.selectedStage >= 4 ? false : prev.stage3VictoryGuidePending
        }));
        this.onStartBattle("normal");
      } else {
        if (!this.uiFlags.allowDungeonTab) return;
        if (this.save.tickets < 1) {
          soundFX.playDamage();
          this.showToast("\u5165\u573A\u5238\u4E0D\u8DB3\uFF0C\u53EF\u5728\u6BCF\u65E5\u5546\u5E97\u8D2D\u4E70");
          return;
        }
        soundFX.playClick();
        this.onUpdateSave((prev) => ({ ...prev, tickets: Math.max(0, prev.tickets - 1) }));
        this.onStartBattle("dungeon");
      }
    }
    render(ctx, W, H, hits, safeTop = 0, safeBottom = 0, renderScale = 1) {
      hits.clear();
      if (this.showStaminaCountdown) {
        hits.add(0, 0, W, H, () => {
          this.showStaminaCountdown = false;
        });
      }
      const mapCfg = this.mapCfg;
      const isUpgrade = this.activeTab === "UPGRADE";
      const isShop = this.activeTab === "SHOP";
      const navH = isUpgrade ? 54 + safeBottom : 0;
      const topBarY = 10 + safeTop;
      const topHeaderH = isShop ? topBarY + 42 : topBarY + 56;
      this._layoutBounds = {
        safeTop,
        safeBottom,
        topBarY,
        topHeaderH,
        navH,
        modalMinTop: topHeaderH + 8,
        modalMaxBot: H - (navH > 0 ? navH + 8 : 12 + safeBottom)
      };
      const isPopup = isUpgrade || isShop;
      ctx.fillStyle = "#1e311c";
      ctx.fillRect(0, 0, W, H);
      if (!isPopup) {
        renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, this);
        this._renderTopBar(ctx, W, topBarY, hits, false);
        renderLobbyModals(ctx, W, H, hits, this);
        return;
      }
      renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, this);
      ctx.fillStyle = "rgba(36, 21, 12, 0.7)";
      ctx.fillRect(0, 0, W, H);
      hits.add(0, 0, W, H, () => {
      });
      if (!isUpgrade) this._renderTopBar(ctx, W, topBarY, hits, true);
      const panelW = isUpgrade ? W : Math.min(410, W - 20);
      const panelX = isUpgrade ? 0 : Math.round((W - panelW) / 2);
      const panelY = isUpgrade ? 0 : topBarY + 52;
      const panelH = isUpgrade ? H : H - panelY - 12 - safeBottom;
      const offW = panelW;
      const offH = panelH;
      const sx = 1;
      const sy = 1;
      const off = this._getPopupCanvas(offW, offH, renderScale);
      const octx = off.getContext("2d");
      octx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      octx.clearRect(0, 0, offW, offH);
      const hitYOff = isUpgrade ? safeTop : 0;
      const popupHits = {
        add: (x, y, w, h, fn, z = 0) => hits.add(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, fn, z),
        addScroll: (x, y, w, h, state, max) => {
          state._popupScrollScale = sy;
          hits.addScroll(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, state, max);
        },
        addSlider: (x, y, w, h, fn) => hits.addSlider(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, fn),
        addPan: (x, y, w, h, state, minX, maxX, minY, maxY) => hits.addPan(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, state, minX, maxX, minY, maxY)
      };
      if (isUpgrade) {
        this._renderUpgradeTab(octx, offW, 0, offH, popupHits, safeTop);
      } else {
        this._renderShopTab(octx, offW, offH, safeTop, popupHits);
      }
      if (isUpgrade) {
        ctx.drawImage(off, 0, 0, off.width, off.height, panelX, panelY, panelW, panelH);
      } else {
        ctx.save();
        ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
        ctx.beginPath();
        ctx.roundRect(panelX, panelY + 6, panelW, panelH, 16);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
        ctx.shadowBlur = 50;
        ctx.shadowOffsetY = 20;
        ctx.fillStyle = "#fff8ea";
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 16);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 16);
        ctx.clip();
        ctx.drawImage(off, 0, 0, off.width, off.height, panelX, panelY, panelW, panelH);
        ctx.restore();
        ctx.strokeStyle = "#5c3618";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 16);
        ctx.stroke();
      }
      if (!isUpgrade) {
        const closeSize = 32;
        const closeX = panelX + panelW - 10 - closeSize;
        const closeY = panelY + 10;
        const ccx = closeX + closeSize / 2;
        const ccy = closeY + closeSize / 2;
        ctx.save();
        ctx.fillStyle = "#1a0d04";
        ctx.beginPath();
        ctx.arc(ccx, ccy + 2, closeSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(59, 30, 10, 0.9)";
        ctx.strokeStyle = "#fcd34d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ccx, ccy, closeSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 14px ${FONT_STACK}`;
        ctx.fillStyle = "#fef3c7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2715", ccx, ccy + 0.5);
        ctx.restore();
        hits.add(closeX - 4, closeY - 4, closeSize + 8, closeSize + 8, () => {
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.activeTab = "IDLE";
        });
      }
      if (isUpgrade && this.save.tutorialStep === "FORCE_UPGRADE" && this.save.tutorialUpgradedInForce && !this.hasBlockingModal()) {
        drawTutorialGuideArrow(ctx, W - 26, panelY + 16, "\u70B9\u51FB\u5173\u95ED\u56DE\u5BB6\u56ED\u53BB\u51FA\u51FB", this.animTime, {
          maxW: W
        });
      }
      renderLobbyModals(ctx, W, H, hits, this);
    }
    _getPopupCanvas(w, h, res = 1) {
      if (!this._popupCanvas) {
        this._popupCanvas = createCanvasElement();
      }
      const physW = Math.max(1, Math.round(w * res));
      const physH = Math.max(1, Math.round(h * res));
      if (this._popupCanvas.width !== physW || this._popupCanvas.height !== physH) {
        this._popupCanvas.width = physW;
        this._popupCanvas.height = physH;
      }
      return this._popupCanvas;
    }
    _renderTopBar(ctx, W, topBarY, hits, popupMode = false) {
      const isShop = this.activeTab === "SHOP" && !popupMode;
      const uiFlags = this.uiFlags;
      let pillsX = 12;
      if (isShop) {
        const backW = 72;
        const backH = 38;
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(12, topBarY, backW, backH, 11);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, "arrowLeft", 26, topBarY + backH / 2, 16, "#fde68a", 2.4);
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("\u5BB6\u56ED", 39, topBarY + backH / 2 + 0.5);
        hits.add(12, topBarY, backW, backH, () => {
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.activeTab = "IDLE";
        });
        pillsX = 90;
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(12, topBarY, 48, 48, 12);
        ctx.fill();
        ctx.stroke();
        const avatarClassId = this.save.avatarHeroClass || this.save.activeHeroClass || "gun";
        const classAvatar = getHeroClassAvatarImage(avatarClassId);
        if (classAvatar) {
          drawCoverImage(ctx, classAvatar, 14, topBarY + 2, 44, 44);
        } else {
          drawHeroIcon(ctx, getHeroDefaultWeapon(this.save.activeHeroClass || "gun"), 36, topBarY + 24, 36);
        }
        hits.add(12, topBarY, 48, 48, () => {
          if (!uiFlags.showSideRails) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.modal = "PROFILE";
        });
        pillsX = 68;
      }
      const pillsW = W - pillsX - 12;
      const gap = 5;
      const pillW = (pillsW - gap * 3) / 4;
      const pillY = isShop ? topBarY + 5 : topBarY + 10;
      const pillH = 28;
      const staminaRegenStatus = getStaminaRegenStatus(this.save, Date.now());
      const showPlusShop = uiFlags.showTopResourceAddBtns && this.hasShopUnlocked;
      const defs = [
        {
          type: "meat",
          text: `${this.save.stamina}/${this.save.maxStamina}`,
          plus: showPlusShop,
          isStamina: true,
          onTapIcon: () => {
            if (!uiFlags.showTopResourceAddBtns) return;
            soundFX.playClick();
            this.showStaminaCountdown = false;
            if (this.activeTab === "SHOP") {
              if (ADS_ENABLED) {
                this.openAdShopItem(DAILY_SHOP_ITEMS[1]);
              } else if (staminaRegenStatus.isFullOrOver) {
                this.showToast(`\u4F53\u529B\u5DF2\u6EE1\uFF08${this.save.stamina}/${this.save.maxStamina}\uFF09\uFF0C\u5B9A\u65F6\u56DE\u590D\u5DF2\u6682\u505C`);
              } else {
                this.showToast(
                  `\u6BCF ${STAMINA_REGEN_MINUTES} \u5206\u949F\u56DE\u590D 1 \u70B9\u4F53\u529B\uFF08${staminaRegenStatus.nextLabel} \u540E +1\uFF09`
                );
              }
            } else if (this.hasShopUnlocked) {
              this.activeTab = "SHOP";
            } else if (staminaRegenStatus.isFullOrOver) {
              this.showToast(`\u4F53\u529B\u5DF2\u6EE1\uFF08${this.save.stamina}/${this.save.maxStamina}\uFF09`);
            } else {
              this.showToast(
                `\u6BCF ${STAMINA_REGEN_MINUTES} \u5206\u949F\u56DE\u590D 1 \u70B9\u4F53\u529B\uFF08${staminaRegenStatus.nextLabel} \u540E +1\uFF09`
              );
            }
          },
          onTapText: () => {
            soundFX.playClick();
            this.showStaminaCountdown = !this.showStaminaCountdown;
          }
        },
        {
          type: "coin",
          text: `${this.save.coins}`,
          plus: showPlusShop,
          onTap: () => {
            if (!uiFlags.showShopTab) return;
            soundFX.playClick();
            this.showStaminaCountdown = false;
            if (!this.hasShopUnlocked) {
              this.showToast("\u901A\u5173\u7B2C 5 \u5173\u89E3\u9501\u73CD\u5B9D\u5546\u5E97\u540E\u53EF\u5151\u6362\u91D1\u5E01");
              return;
            }
            this.activeTab = "SHOP";
          }
        },
        {
          type: "gem",
          text: `${this.save.gems}`,
          plus: showPlusShop,
          onTap: () => {
            if (!uiFlags.showShopTab) return;
            soundFX.playClick();
            this.showStaminaCountdown = false;
            if (!this.hasShopUnlocked) {
              this.showToast("\u901A\u5173\u7B2C 5 \u5173\u89E3\u9501\u73CD\u5B9D\u5546\u5E97\u540E\u53EF\u4F7F\u7528\u94BB\u77F3");
              return;
            }
            if (ADS_ENABLED) this.openAdShopItem(DAILY_SHOP_ITEMS[0]);
            else this.activeTab = "SHOP";
          }
        },
        {
          type: "ticket",
          text: `${this.save.tickets}`,
          plus: false,
          onTap: () => {
            if (!uiFlags.showIdleTab) return;
            soundFX.playClick();
            this.showStaminaCountdown = false;
            this.activeTab = "IDLE";
            this.showToast("\u63A2\u7D22\u5238\u5DF2\u5B58\u5165\u80CC\u5305\uFF0C\u53EF\u7528\u4E8E\u540E\u7EED\u5BB6\u56ED\u63A2\u9669\u73A9\u6CD5");
          }
        }
      ];
      defs.forEach((p, idx) => {
        const px = pillsX + idx * (pillW + gap);
        ctx.fillStyle = "rgba(58, 37, 29, 0.82)";
        ctx.strokeStyle = "rgba(69, 26, 3, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px, pillY, pillW, pillH, 14);
        ctx.fill();
        ctx.stroke();
        drawResourceIcon(ctx, p.type, px + 14, pillY + 14, 18);
        if (p.plus) drawPlusBadge(ctx, px + 20, pillY + 21, 5);
        drawOutlinedText(ctx, p.text, px + 27, pillY + 14.5, {
          font: `800 10.5px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: "#0f172a",
          lineWidth: 2.2,
          align: "left",
          maxWidth: pillW - 31
        });
        if (p.isStamina) {
          hits.add(px, pillY, 26, pillH, p.onTapIcon);
          hits.add(px + 26, pillY, Math.max(18, pillW - 26), pillH, p.onTapText);
        } else {
          hits.add(px, pillY, pillW, pillH, p.onTap);
        }
      });
      if (this.showStaminaCountdown && !this.hasBlockingModal()) {
        const popText = staminaRegenStatus.isFullOrOver ? "\u4F53\u529B\u5DF2\u6EE1 \xB7 \u6682\u505C\u56DE\u590D" : `+1 ${staminaRegenStatus.nextLabel}`;
        ctx.font = `800 11px ${FONT_NUM}`;
        const popW = Math.max(76, Math.round(ctx.measureText(popText).width + 20));
        const popH = 24;
        const staminaCenterX = pillsX + pillW / 2;
        const popX = Math.max(8, Math.min(W - popW - 8, Math.round(staminaCenterX - popW / 2)));
        const popY = pillY + pillH + 6;
        ctx.save();
        ctx.fillStyle = "rgba(58, 37, 29, 0.96)";
        ctx.strokeStyle = "rgba(253, 224, 71, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(popX, popY, popW, popH, 10);
        ctx.fill();
        ctx.stroke();
        if (staminaRegenStatus.isFullOrOver) {
          ctx.font = `800 10.5px ${FONT_STACK}`;
          ctx.fillStyle = "#6ee7b7";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(popText, popX + popW / 2, popY + popH / 2);
        } else {
          drawOutlinedText(ctx, "+1", popX + popW / 2 - 18, popY + popH / 2 + 0.5, {
            font: `800 11px ${FONT_NUM}`,
            fill: "#6ee7b7",
            stroke: "#020617",
            lineWidth: 2,
            align: "center"
          });
          drawOutlinedText(ctx, staminaRegenStatus.nextLabel, popX + popW / 2 + 12, popY + popH / 2 + 0.5, {
            font: `800 11px ${FONT_NUM}`,
            fill: "#fde047",
            stroke: "#020617",
            lineWidth: 2,
            align: "center"
          });
        }
        ctx.restore();
        hits.add(popX, popY, popW, popH, () => {
          this.showStaminaCountdown = false;
        });
      }
    }
    _renderUpgradeTab(ctx, W, topY, H, hits, topInset = 0) {
      renderHeroDeployPanel(ctx, W, H, hits, this, topInset);
    }
    _drawWeaponCard(ctx, x, y, w, h, heroId, isSlot, isStarter) {
      const hero = HEROES[heroId];
      const unlocked = this.save.unlockedHeroes.includes(heroId);
      const lv = this.save.heroLevels[heroId] || 1;
      const shards = this.save.weaponShards && this.save.weaponShards[heroId] || 0;
      const reqShards = getWeaponShardsRequired(lv);
      const pct = Math.min(100, Math.round(shards / reqShards * 100));
      const [c0, c1, c2] = getRarityColors(hero.rarity, unlocked);
      draw3DButton(ctx, x, y, w, h, {
        radius: 12,
        topColor: c0,
        midColor: c1,
        bottomColor: c2,
        borderColor: "#0b0d14",
        borderWidth: 2.5,
        lipColor: "#0b0d14",
        lipDepth: 3
      });
      ctx.save();
      const rg = ctx.createRadialGradient(x + w / 2, y + h * 0.46, 4, x + w / 2, y + h * 0.46, w * 0.6);
      rg.addColorStop(0, "rgba(255,255,255,0.22)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 10);
      ctx.fill();
      ctx.restore();
      drawOutlinedText(ctx, hero.name, x + w / 2, y + 12, {
        font: `800 11px ${FONT_STACK}`,
        lineWidth: 2.5,
        maxWidth: w - 8
      });
      drawHeroIcon(ctx, heroId, x + w / 2, y + 46, 46, unlocked ? 1 : 0.75);
      if (!unlocked) {
        drawLockBadgeIcon(ctx, x + w / 2, y + 46, 30);
      }
      if (unlocked) {
        drawOutlinedText(ctx, `Lv.${lv}`, x + w / 2, y + h - 28, {
          font: `800 11px ${FONT_NUM}`,
          lineWidth: 2.5
        });
        const barX = x + 11;
        const barW = w - 16;
        const barY = y + h - 19;
        ctx.fillStyle = "#1a1d2b";
        ctx.strokeStyle = "#0b0d14";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 13, 6.5);
        ctx.fill();
        ctx.stroke();
        if (pct > 0) {
          ctx.fillStyle = shards >= reqShards ? "#22c55e" : "#4ade80";
          ctx.beginPath();
          ctx.roundRect(barX + 1.5, barY + 1.5, Math.max(4, (barW - 3) * pct / 100), 10, 5);
          ctx.fill();
        }
        drawShardIcon(ctx, x + 10, barY + 6.5, 14);
        drawOutlinedText(ctx, `${shards}/${reqShards}`, barX + barW / 2 + 2, barY + 6.8, {
          font: `800 9px ${FONT_NUM}`,
          lineWidth: 2
        });
      } else if (shards > 0) {
        const barX = x + 11;
        const barW = w - 16;
        const barY = y + h - 19;
        ctx.fillStyle = "#1a1d2b";
        ctx.strokeStyle = "#0b0d14";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 13, 6.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(barX + 1.5, barY + 1.5, Math.max(4, (barW - 3) * pct / 100), 10, 5);
        ctx.fill();
        drawShardIcon(ctx, x + 10, barY + 6.5, 14);
        drawOutlinedText(ctx, `${shards}/${reqShards}`, barX + barW / 2 + 2, barY + 6.8, {
          font: `800 9px ${FONT_NUM}`,
          lineWidth: 2
        });
      } else {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.beginPath();
        ctx.roundRect(x + 4, y + h - 22, w - 8, 17, 4);
        ctx.fill();
        ctx.font = `800 9px ${FONT_STACK}`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(hero.unlockNote, x + w / 2, y + h - 13, w - 12);
      }
      if (isSlot && isStarter) {
        draw3DButton(ctx, x - 6, y - 8, 30, 17, {
          radius: 8.5,
          topColor: "#fb923c",
          bottomColor: "#e11d48",
          borderColor: "#0b0d14",
          borderWidth: 1.8,
          lipColor: null,
          lipDepth: 0
        });
        drawOutlinedText(ctx, "\u9996\u53D1", x + 9, y + 0.8, {
          font: `800 10px ${FONT_STACK}`,
          lineWidth: 2.2
        });
        const pins = [
          [x + w - 2, y + 2],
          [x + 2, y + h - 2],
          [x + w - 2, y + h - 2]
        ];
        pins.forEach(([px, py]) => {
          ctx.fillStyle = "#cbd5e1";
          ctx.strokeStyle = "#0b0d14";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }
    }
    _renderShopTab(ctx, W, bottomLimitY, safeTop, hits) {
      const CREAM = "#fff8ea";
      const CREAM_DEEP = "#faeed6";
      const BROWN = "#3d2312";
      const BROWN_LIGHT = "#5c3618";
      const AMBER = "#fde68a";
      const DARK_STROKE = "#133942";
      const SMALL_STROKE = "#1e293b";
      ctx.fillStyle = CREAM;
      ctx.fillRect(0, 0, W, bottomLimitY);
      const bannerH = 116;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, bannerH);
      ctx.clip();
      const sunset = getShopGraphic("sunset_banner");
      if (sunset) {
        drawCoverImage(ctx, sunset, 0, 0, W, bannerH, 1);
      } else {
        ctx.fillStyle = "#ef7e4d";
        ctx.fillRect(0, 0, W, bannerH);
      }
      const shade = ctx.createLinearGradient(0, bannerH, 0, 0);
      shade.addColorStop(0, "rgba(31, 18, 9, 0.85)");
      shade.addColorStop(0.5, "rgba(31, 18, 9, 0.15)");
      shade.addColorStop(1, "rgba(0, 0, 0, 0.25)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, bannerH);
      ctx.restore();
      const titleText = "\u73CD\u5B9D\u5546\u5E97";
      ctx.font = `800 20px ${FONT_STACK}`;
      const titleW = Math.min(W - 20, Math.ceil(ctx.measureText(titleText).width + 40));
      const titleH = 30;
      const titleX = (W - titleW) / 2;
      const titleY = bannerH - 10 - titleH;
      ctx.fillStyle = "rgba(43, 24, 12, 0.75)";
      ctx.strokeStyle = "rgba(252, 211, 77, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(titleX, titleY, titleW, titleH, titleH / 2);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, titleText, W / 2, titleY + titleH / 2, {
        font: `800 20px ${FONT_STACK}`,
        fill: "#ffffff",
        stroke: DARK_STROKE,
        lineWidth: 3.5
      });
      ctx.fillStyle = "#2b180c";
      ctx.fillRect(0, bannerH - 3, W, 3);
      const viewY = bannerH;
      const viewH = bottomLimitY - bannerH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, viewY, W, viewH);
      ctx.clip();
      const sy0 = viewY - this.shopScroll.offset;
      let y = sy0 + 10;
      const addSectionHeader = (title, topMargin = 16, bottomMargin = 12) => {
        y += topMargin;
        const headerY = y;
        const headerH = 36;
        ctx.fillStyle = BROWN;
        ctx.fillRect(0, headerY, W, headerH);
        ctx.fillStyle = BROWN_LIGHT;
        ctx.fillRect(0, headerY, W, 2);
        ctx.fillRect(0, headerY + headerH - 2, W, 2);
        ctx.font = `800 14px ${FONT_STACK}`;
        ctx.fillStyle = AMBER;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(title, W / 2, headerY + headerH / 2 + 1);
        y = headerY + headerH + bottomMargin;
      };
      const hitIfVisible = (hx, hy, hw, hh, fn) => {
        const t = Math.max(viewY, hy);
        const b = Math.min(viewY + viewH, hy + hh);
        if (b > t) hits.add(hx, t, hw, b - t, fn);
      };
      addSectionHeader("\u5B9D\u7BB1\u5546\u5E97", 0, 8);
      const lvText = `Lv.${this.shopLevel}`;
      ctx.font = `800 12px ${FONT_NUM}`;
      const lvW = Math.max(44, Math.ceil(ctx.measureText(lvText).width + 16));
      const lvH = 22;
      draw3DButton(ctx, 12, y, lvW, lvH, {
        radius: 8,
        topColor: "#4ade80",
        bottomColor: "#16a34a",
        borderColor: BROWN,
        borderWidth: 2,
        lipColor: null,
        lipDepth: 0
      });
      drawOutlinedText(ctx, lvText, 12 + lvW / 2, y + lvH / 2, {
        font: `800 12px ${FONT_NUM}`,
        fill: "#ffffff",
        stroke: DARK_STROKE,
        lineWidth: 2.5
      });
      const expX = 12 + lvW + 8;
      const expW = W - 12 - expX - 24 - 8;
      ctx.fillStyle = CREAM_DEEP;
      ctx.strokeStyle = BROWN_LIGHT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(expX, y + 3, expW, 16, 8);
      ctx.fill();
      ctx.stroke();
      const expPct = Math.min(100, Math.round(this.shopExp / this.shopExpMax * 100));
      if (expPct > 0) {
        ctx.fillStyle = makeLinearGradient(ctx, expX, y + 5, expX + expW, y + 5, [
          [0, "#22c55e"],
          [1, "#4ade80"]
        ]);
        ctx.beginPath();
        ctx.roundRect(expX + 2, y + 5, Math.max(6, (expW - 4) * expPct / 100), 12, 6);
        ctx.fill();
      }
      drawOutlinedText(ctx, `${this.shopExp}/${this.shopExpMax}`, expX + expW / 2, y + 11, {
        font: `800 11px ${FONT_NUM}`,
        fill: "#ffffff",
        stroke: SMALL_STROKE,
        lineWidth: 2
      });
      ctx.fillStyle = CREAM_DEEP;
      ctx.strokeStyle = BROWN_LIGHT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W - 24, y + 11, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 13px ${FONT_NUM}`;
      ctx.fillStyle = "#4a2b13";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", W - 24, y + 11.5);
      hitIfVisible(W - 36, y - 1, 26, 26, () => {
        soundFX.playClick();
        this.modal = "SHOP_HELP";
      });
      y += lvH + 10;
      const chestCardW = (W - 34) / 2;
      const chestCardH = 224;
      [
        {
          variant: "normal",
          title: "\u666E\u901A\u5B9D\u7BB1",
          tagPrefix: "\u5FC5\u51FA ",
          tagHigh: "\u4F18\u79C0",
          tagHighColor: "#a3e635",
          tagSuffix: " \u8865\u7ED9",
          tagBg: "rgba(21, 45, 72, 0.9)",
          topC: "#0ea5e9",
          midC: "#0284c7",
          botC: "#0369a1",
          cost: 100,
          adUsed: this.dailyBought.chest_normal_ad || 0,
          adMax: 3,
          graphic: "chest_normal"
        },
        {
          variant: "epic",
          title: "\u53F2\u8BD7\u5B9D\u7BB1",
          tagPrefix: "\u5FC5\u51FA ",
          tagHigh: "\u7CBE\u826F",
          tagHighColor: "#7dd3fc",
          tagSuffix: " \u5F3A\u5316",
          tagBg: "rgba(52, 23, 84, 0.9)",
          topC: "#a855f7",
          midC: "#9333ea",
          botC: "#6b21a8",
          cost: 300,
          adUsed: this.dailyBought.chest_epic_ad || 0,
          adMax: 2,
          graphic: "chest_epic"
        }
      ].forEach((c, idx) => {
        const cx = 12 + idx * (chestCardW + 10);
        draw3DButton(ctx, cx, y, chestCardW, chestCardH, {
          radius: 12,
          topColor: c.topC,
          midColor: c.midC,
          bottomColor: c.botC,
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: BROWN,
          lipDepth: 4
        });
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx + 2, y + 2, chestCardW - 4, chestCardH - 4, 10);
        ctx.clip();
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        const rcx = cx + chestCardW / 2;
        const rcy = y + chestCardH * 0.58;
        for (let ri = 0; ri < 14; ri++) {
          const a0 = ri * Math.PI / 7;
          const a1 = a0 + Math.PI / 14;
          ctx.beginPath();
          ctx.moveTo(rcx, rcy);
          ctx.lineTo(rcx + Math.cos(a0) * 180, rcy + Math.sin(a0) * 180);
          ctx.lineTo(rcx + Math.cos(a1) * 180, rcy + Math.sin(a1) * 180);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        drawOutlinedText(ctx, c.title, cx + chestCardW / 2, y + 20, {
          font: `800 16px ${FONT_STACK}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 3.5
        });
        if (this.showShopGuideHint && c.variant === "normal") {
          const pulse = 0.75 + Math.sin(this.animTime * 6) * 0.25;
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${pulse})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(cx - 2, y - 2, chestCardW + 4, chestCardH + 4, 14);
          ctx.stroke();
          ctx.fillStyle = "#fbbf24";
          ctx.strokeStyle = BROWN;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(cx + chestCardW - 58, y + 4, 54, 18, 9);
          ctx.fill();
          ctx.stroke();
          ctx.font = `800 9px ${FONT_STACK}`;
          ctx.fillStyle = "#2b180c";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("\u63A8\u8350\u5C1D\u8BD5", cx + chestCardW - 31, y + 13.5);
          ctx.restore();
        }
        const tagY = y + 38;
        ctx.fillStyle = c.tagBg;
        ctx.beginPath();
        ctx.roundRect(cx + 12, tagY, chestCardW - 24, 24, 8);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + chestCardW / 2 - 6, tagY + 24);
        ctx.lineTo(cx + chestCardW / 2 + 6, tagY + 24);
        ctx.lineTo(cx + chestCardW / 2, tagY + 30);
        ctx.closePath();
        ctx.fill();
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const tagText = `${c.tagPrefix}${c.tagHigh}${c.tagSuffix}`;
        const parts = [
          [c.tagPrefix, "#ffffff"],
          [c.tagHigh, c.tagHighColor],
          [c.tagSuffix, "#ffffff"]
        ];
        ctx.font = `800 11px ${FONT_STACK}`;
        const totalW = parts.reduce((sum, p) => sum + ctx.measureText(p[0]).width, 0);
        let tagX = cx + chestCardW / 2 - totalW / 2;
        ctx.textAlign = "left";
        parts.forEach(([txt, color]) => {
          ctx.fillStyle = color;
          ctx.fillText(txt, tagX, tagY + 12.5);
          tagX += ctx.measureText(txt).width;
        });
        const cg = getShopGraphic(c.graphic);
        if (cg) ctx.drawImage(cg, cx + chestCardW / 2 - 46, y + 74, 92, 92);
        const btnY = y + chestCardH - 46;
        const gemBtnW = ADS_ENABLED ? chestCardW - 70 : chestCardW - 20;
        draw3DButton(ctx, cx + 10, btnY, gemBtnW, 36, {
          radius: 9,
          topColor: "#fde047",
          bottomColor: "#eab308",
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: "#78350f",
          lipDepth: 3
        });
        drawResourceIcon(ctx, "gem", ADS_ENABLED ? cx + 28 : cx + chestCardW / 2 - 22, btnY + 18, 18);
        drawOutlinedText(ctx, `${c.cost}`, ADS_ENABLED ? cx + gemBtnW / 2 + 16 : cx + chestCardW / 2 + 12, btnY + 18.5, {
          font: `800 14px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 3
        });
        hitIfVisible(cx + 10, btnY, gemBtnW, 36, () => this.handleOpenChest(c.variant, false));
        if (ADS_ENABLED) {
          const adX = cx + 16 + gemBtnW;
          const adExhausted = c.adUsed >= c.adMax;
          draw3DButton(ctx, adX, btnY, 44, 36, {
            radius: 9,
            topColor: adExhausted ? "#9ca3af" : "#4ade80",
            bottomColor: adExhausted ? "#6b7280" : "#16a34a",
            borderColor: BROWN,
            borderWidth: 2,
            lipColor: adExhausted ? "#4b5563" : "#14532d",
            lipDepth: 3
          });
          drawVectorIcon(ctx, "video", adX + 22, btnY + 18, 20, "#ffffff", 2);
          hitIfVisible(adX, btnY, 44, 36, () => this.handleOpenChest(c.variant, true));
        }
      });
      y += chestCardH + 10;
      addSectionHeader("\u94BB\u77F3\u5546\u5E97", 16, 12);
      y += 4;
      const col3W = (W - 44) / 3;
      const col3H = 122;
      const packGemImg = getShopGraphic("pack_gem");
      for (let i = 0; i < DIAMOND_PACKS.length; i++) {
        const pack = DIAMOND_PACKS[i];
        const col = i % 3;
        const row = Math.floor(i / 3);
        const px = 12 + col * (col3W + 10);
        const py = y + row * (col3H + 10);
        const hasBonus = !(this.save.firstRechargeClaimed || {})[pack.id];
        draw3DButton(ctx, px, py, col3W, col3H, {
          radius: 12,
          topColor: "#4cd964",
          bottomColor: "#4cd964",
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: BROWN,
          lipDepth: 4
        });
        drawOutlinedText(ctx, "\u94BB\u77F3", px + col3W / 2, py + 14, {
          font: `800 12px ${FONT_STACK}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.5
        });
        const boxY = py + 27;
        ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 32, boxY, px + col3W / 2 + 32, boxY + 64, [
          [0, "#c084fc"],
          [0.5, "#a855f7"],
          [1, "#7e22ce"]
        ]);
        ctx.strokeStyle = BROWN;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
        ctx.fill();
        ctx.stroke();
        if (packGemImg) ctx.drawImage(packGemImg, px + col3W / 2 - 22, boxY + 10, 44, 44);
        drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, boxY + 60, {
          font: `800 12px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.5,
          align: "right"
        });
        ctx.fillStyle = "#1e8e4e";
        ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
        ctx.beginPath();
        ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
        ctx.fill();
        drawOutlinedText(ctx, `${pack.priceYuan}\u5143`, px + col3W / 2, py + col3H - 12, {
          font: `800 14px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 3
        });
        if (hasBonus) {
          ctx.fillStyle = "#f43f5e";
          ctx.strokeStyle = BROWN;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px + col3W - 36, py - 10, 42, 28, 12);
          ctx.fill();
          ctx.stroke();
          drawOutlinedText(ctx, "\u518D\u9001", px + col3W - 15, py - 1, {
            font: `800 9px ${FONT_STACK}`,
            fill: "#ffffff",
            stroke: SMALL_STROKE,
            lineWidth: 1.5
          });
          drawOutlinedText(ctx, pack.bonusLabel, px + col3W - 15, py + 9, {
            font: `800 10px ${FONT_NUM}`,
            fill: AMBER,
            stroke: SMALL_STROKE,
            lineWidth: 1.5
          });
        }
        hitIfVisible(px, py, col3W, col3H, () => {
          soundFX.playClick();
          this.pendingDiamondPack = pack;
        });
      }
      y += Math.ceil(DIAMOND_PACKS.length / 3) * (col3H + 10) + 6;
      addSectionHeader("\u91D1\u5E01\u5546\u5E97", 16, 12);
      const packCoinImg = getShopGraphic("pack_coin");
      const visibleCoinPacks = COIN_PACKS.filter((p) => ADS_ENABLED || p.currency !== "ad");
      visibleCoinPacks.forEach((pack, i) => {
        const px = 12 + i * (col3W + 10);
        const py = y;
        const used = this.dailyBought[pack.id] || 0;
        const adExhausted = pack.currency === "ad" && used >= (pack.dailyLimit || 5);
        ctx.save();
        if (adExhausted) ctx.globalAlpha = 0.6;
        draw3DButton(ctx, px, py, col3W, col3H, {
          radius: 12,
          topColor: "#f5b041",
          bottomColor: "#f5b041",
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: BROWN,
          lipDepth: 4
        });
        drawOutlinedText(ctx, "\u91D1\u5E01", px + col3W / 2, py + 14, {
          font: `800 12px ${FONT_STACK}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.5
        });
        const boxY = py + 27;
        ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 32, boxY, px + col3W / 2 + 32, boxY + 64, [
          [0, "#38bdf8"],
          [1, "#0284c7"]
        ]);
        ctx.strokeStyle = BROWN;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
        ctx.fill();
        ctx.stroke();
        if (packCoinImg) ctx.drawImage(packCoinImg, px + col3W / 2 - 22, boxY + 10, 44, 44);
        drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, boxY + 60, {
          font: `800 12px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.5,
          align: "right"
        });
        ctx.fillStyle = "#c27803";
        ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
        ctx.beginPath();
        ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
        ctx.fill();
        if (pack.currency === "ad") {
          drawVectorIcon(ctx, "video", px + col3W / 2 - 20, py + col3H - 12, 14, "#bef264", 2);
          drawOutlinedText(ctx, adExhausted ? "\u5DF2\u9886\u5B8C" : "\u770B\u5E7F\u544A", px + col3W / 2 + 8, py + col3H - 12, {
            font: `800 12px ${FONT_STACK}`,
            fill: "#ffffff",
            stroke: DARK_STROKE,
            lineWidth: 2
          });
        } else {
          drawResourceIcon(ctx, "gem", px + col3W / 2 - 14, py + col3H - 12, 14);
          drawOutlinedText(ctx, `${pack.price}`, px + col3W / 2 + 10, py + col3H - 12, {
            font: `800 12px ${FONT_NUM}`,
            fill: "#ffffff",
            stroke: DARK_STROKE,
            lineWidth: 2
          });
        }
        ctx.restore();
        if (!adExhausted) {
          hitIfVisible(px, py, col3W, col3H, () => this.handleBuyCoinPack(pack));
        }
      });
      y += col3H + 12;
      addSectionHeader("\u6BCF\u65E5\u7279\u60E0", 16, 12);
      const dailySpecials = DAILY_SHOP_ITEMS.filter(
        (i) => i.id !== "ad_gems_pack" && i.id !== "ad_coins_pack" && i.id !== "gem_coins_chest" && (ADS_ENABLED || i.currency !== "ad")
      );
      dailySpecials.forEach((item, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const px = 12 + col * (col3W + 10);
        const py = y + row * (col3H + 10);
        const bought = this.dailyBought[item.id] || 0;
        const soldOut = bought >= item.dailyLimit;
        const cardColor = soldOut ? "#e6d5bc" : item.currency === "ad" ? "#10b981" : item.currency === "gems" ? "#0ea5e9" : "#fbbf24";
        ctx.save();
        if (soldOut) ctx.globalAlpha = 0.75;
        draw3DButton(ctx, px, py, col3W, col3H, {
          radius: 12,
          topColor: cardColor,
          bottomColor: cardColor,
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: BROWN,
          lipDepth: 4
        });
        const titleLabel = item.rewardType === "icetea_hero" ? "\u51B0\u8336\u6B66\u5668" : item.rewardType === "caishen_hero" ? "\u8D22\u795E\u6B66\u5668" : item.rewardType === "hero_upgrade" ? "\u6B66\u5668\u664B\u5347" : item.rewardType === "tickets" ? "\u8BD5\u70BC\u5165\u573A\u5238" : "\u4F53\u529B\u8865\u7ED9";
        drawOutlinedText(ctx, titleLabel, px + col3W / 2, py + 14, {
          font: `800 11px ${FONT_STACK}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.5,
          maxWidth: col3W - 8
        });
        const boxY = py + 27;
        ctx.fillStyle = "rgba(61, 35, 18, 0.9)";
        ctx.strokeStyle = BROWN;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
        ctx.fill();
        ctx.stroke();
        const iconY = boxY + 32;
        if (item.rewardType === "icetea_hero") drawHeroIcon(ctx, "icetea", px + col3W / 2, iconY, 44);
        else if (item.rewardType === "caishen_hero") drawHeroIcon(ctx, "caishen", px + col3W / 2, iconY, 44);
        else if (item.rewardType === "hero_upgrade") drawVectorIcon(ctx, "book", px + col3W / 2, iconY, 32, "#fcd34d", 2.2);
        else if (item.rewardType === "stamina") drawResourceIcon(ctx, "meat", px + col3W / 2, iconY, 38);
        else drawResourceIcon(ctx, "ticket", px + col3W / 2, iconY, 38);
        const amtTag = item.rewardType === "icetea_hero" ? this.save.unlockedHeroes.includes("icetea") ? "x20\u7247" : "\u597D\u793C1" : item.rewardType === "caishen_hero" ? this.save.unlockedHeroes.includes("caishen") ? "x20\u7247" : "\u597D\u793C2" : `+${item.rewardAmount}`;
        drawOutlinedText(ctx, amtTag, px + col3W / 2 + 27, boxY + 60, {
          font: `800 11px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: DARK_STROKE,
          lineWidth: 2.2,
          align: "right"
        });
        ctx.fillStyle = soldOut ? "#cbb38e" : "rgba(61, 35, 18, 0.9)";
        ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
        ctx.beginPath();
        ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
        ctx.fill();
        if (soldOut) {
          ctx.font = `800 12px ${FONT_STACK}`;
          ctx.fillStyle = "#5c3618";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("\u5DF2\u552E\u7F44", px + col3W / 2, py + col3H - 12);
        } else if (item.currency === "ad") {
          drawVectorIcon(ctx, "video", px + col3W / 2 - 20, py + col3H - 12, 14, "#bef264", 2);
          ctx.font = `800 12px ${FONT_STACK}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("\u770B\u5E7F\u544A", px + col3W / 2 + 8, py + col3H - 12);
        } else {
          drawResourceIcon(ctx, item.currency === "coins" ? "coin" : "gem", px + col3W / 2 - 14, py + col3H - 12, 13);
          ctx.font = `800 12px ${FONT_NUM}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${item.price}`, px + col3W / 2 + 9, py + col3H - 12);
        }
        ctx.restore();
        if (!soldOut) {
          hitIfVisible(px, py, col3W, col3H, () => this.handleBuyDailyItem(item));
        }
      });
      y += Math.ceil(dailySpecials.length / 3) * (col3H + 10) + 20;
      const totalContentH = y - sy0;
      ctx.restore();
      hits.addScroll(0, viewY, W, viewH, this.shopScroll, totalContentH - viewH);
    }
    _renderUpgradeReturnBar(ctx, W, H, navH, safeBottom, hits) {
      const barY = H - navH;
      ctx.fillStyle = "#161923";
      ctx.fillRect(0, barY, W, navH);
      ctx.fillStyle = "#0b0d14";
      ctx.fillRect(0, barY, W, 2);
      const isReadyRematch = this.save.tutorialStep === "FORCE_UPGRADE" && Boolean(this.save.tutorialUpgradedInForce);
      const btnX = 10;
      const btnY = barY + 8;
      const btnW = W - 20;
      const btnH = 38;
      const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
        radius: 12,
        topColor: isReadyRematch ? "#fde047" : "#334155",
        midColor: isReadyRematch ? "#fbbf24" : null,
        bottomColor: isReadyRematch ? "#f59e0b" : "#1e293b",
        borderColor: isReadyRematch ? "#451a03" : "#475569",
        borderWidth: 2,
        lipColor: isReadyRematch ? "#451a03" : "#0b0d14",
        lipDepth: 3,
        gloss: isReadyRematch
      });
      const label = isReadyRematch ? "\u5F3A\u5316\u5B8C\u6210 \xB7 \u8FD4\u56DE\u5BB6\u56ED\u53BB\u51FA\u51FB \u2192" : "\u8FD4\u56DE\u5BB6\u56ED";
      drawVectorIcon(
        ctx,
        "arrowLeft",
        W / 2 - (isReadyRematch ? 104 : 38),
        py + btnH / 2,
        16,
        isReadyRematch ? "#0f172a" : "#fde68a",
        2.5
      );
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = isReadyRematch ? "#0f172a" : "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, W / 2 + 10, py + btnH / 2 + 0.5);
      hits.add(btnX, btnY, btnW, btnH + 4, () => {
        soundFX.playClick();
        this.activeTab = "IDLE";
      });
      if (isReadyRematch && !this.hasBlockingModal()) {
        drawTutorialGuideArrow(ctx, btnX + btnW / 2, btnY - 4, "\u70B9\u51FB\u8FD4\u56DE\u5BB6\u56ED\u53BB\u51FA\u51FB", this.animTime, {
          maxW: W
        });
      }
    }
  };

  // src/unified/screens/battleWeapons.js
  var WORLD_W = 420;
  var WORLD_H = 780;
  var ROAD_LEFT = 46;
  var ROAD_RIGHT = 374;
  var DIVIDER_HALF = 11;
  var LEFT_LANE_CENTER = ROAD_LEFT + (WORLD_W / 2 - DIVIDER_HALF - ROAD_LEFT) / 2;
  var RIGHT_LANE_CENTER = WORLD_W / 2 + DIVIDER_HALF + (ROAD_RIGHT - (WORLD_W / 2 + DIVIDER_HALF)) / 2;
  var VEHICLE_Y = 656;
  var BARRICADE_Y = 618;
  var SLOT_OFFSETS = [
    { dx: 0, dy: -22 },
    { dx: 10, dy: -16 },
    { dx: -10, dy: 6 },
    { dx: 10, dy: 6 }
  ];
  function fireHeroWeapon(ctxObj, heroId, slotIdx) {
    const { s, save, now, applyEnemyHit, applyCrateHit, spawnParticles } = ctxObj;
    const cfg = HEROES[heroId];
    if (!cfg) return;
    const activeHeroClass = save.activeHeroClass || "gun";
    const ownerHeroClass = isDefaultHeroWeapon(heroId) ? getHeroClassForDefaultWeapon(heroId) || activeHeroClass : null;
    const lv = ownerHeroClass ? save.heroCharacterLevels && save.heroCharacterLevels[ownerHeroClass] || 1 : save.heroLevels && save.heroLevels[heroId] || 1;
    const btRank = ownerHeroClass ? save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[ownerHeroClass] || 0 : save.weaponBreakthroughs && save.weaponBreakthroughs[heroId] || 0;
    const affixFx = s.affixFx || {};
    const origin = SLOT_OFFSETS[slotIdx] || SLOT_OFFSETS[0];
    const baseX = s.vehicleX + origin.dx;
    const baseY = VEHICLE_Y + origin.dy - 18;
    const lowHpBonus = affixFx.lowHpDamageBonus > 0 && s.barricadeHp <= s.maxBarricadeHp * 0.65 ? 1 + affixFx.lowHpDamageBonus : 1;
    const heroBaseDmg = getWeaponDamageAtLevel(heroId, lv, btRank) * s.modifiers.damageMult * lowHpBonus;
    const extraTurretStreams = slotIdx === 0 ? Math.min(3, s.modifiers.extraStreams) : 0;
    const projSpeed = cfg.projectileSpeed * (affixFx.projSpeedMult || 1);
    const makeBullet = (overrides) => {
      const critChance = Math.min(
        0.9,
        s.modifiers.critChance + (heroId === "cleaver" ? 0.35 + (lv - 1) * 0.03 : 0)
      );
      const isCrit = Math.random() < critChance;
      const critMult = heroId === "cleaver" ? s.modifiers.critDamageMult + 0.45 : s.modifiers.critDamageMult;
      const dmg = (overrides.damage !== void 0 ? overrides.damage : heroBaseDmg) * (isCrit ? critMult : 1);
      s.bullets.push({
        id: s.nextId++,
        damage: dmg,
        heroId,
        pierceLeft: s.modifiers.pierceCount,
        isCrit,
        hitIds: /* @__PURE__ */ new Set(),
        behavior: "normal",
        radius: 6,
        spin: 0,
        ...overrides
      });
    };
    switch (heroId) {
      case "bullet": {
        const streams = 1 + extraTurretStreams;
        for (let i = 0; i < streams; i++) {
          const ox = (i - (streams - 1) / 2) * 14;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            behavior: "normal",
            radius: 6
          });
        }
        break;
      }
      case "wukong": {
        if (s.cudgels.length > 0) break;
        const nearest = s.enemies.filter((e) => e.y > 40 && e.y < BARRICADE_Y - 40).sort((a, b) => b.y - a.y)[0];
        const targetX = nearest ? Math.max(ROAD_LEFT + 36, Math.min(ROAD_RIGHT - 36, nearest.x)) : Math.max(ROAD_LEFT + 44, Math.min(ROAD_RIGHT - 44, baseX));
        const targetY = nearest ? Math.max(110, Math.min(440, nearest.y)) : 240 + Math.random() * 90;
        s.cudgels.push({
          id: s.nextId++,
          x: baseX,
          y: baseY,
          targetX,
          targetY,
          speed: projSpeed,
          arrived: false,
          radius: 46 + Math.min(28, (lv - 1) * 4),
          damage: heroBaseDmg * 0.85,
          heroId,
          life: 2.5 + Math.min(1.5, (lv - 1) * 0.22),
          tickTimer: 0,
          spin: 0
        });
        break;
      }
      case "needle": {
        const needleCount = 1 + Math.floor((lv - 1) / 2) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        const needlePierce = 2 + Math.floor(lv / 2) + s.modifiers.pierceCount;
        for (let i = 0; i < needleCount; i++) {
          const ox = (i - (needleCount - 1) / 2) * 12;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: (i - (needleCount - 1) / 2) * 18,
            vy: -projSpeed,
            pierceLeft: needlePierce,
            behavior: "needle",
            radius: 6
          });
        }
        break;
      }
      case "flashlight": {
        const range = 255 + Math.min(110, (lv - 1) * 15);
        const halfAngle = 0.44 + Math.min(0.24, (lv - 1) * 0.03);
        s.beams.push({
          x: baseX,
          y: baseY + 4,
          range,
          halfAngle,
          life: 0.24,
          maxLife: 0.24
        });
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          const dy = baseY - e.y;
          if (dy > 0 && dy <= range + e.radius) {
            const maxHalfW = Math.tan(halfAngle) * dy + e.radius;
            if (Math.abs(e.x - baseX) <= maxHalfW) {
              const res = applyEnemyHit(ei, heroBaseDmg, heroId, false);
              if (res.bossDefeated) return true;
            }
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          const dy = baseY - c.y;
          if (dy > 0 && dy <= range + c.h / 2) {
            const maxHalfW = Math.tan(halfAngle) * dy + c.w * 0.42;
            if (Math.abs(c.x - baseX) <= maxHalfW) {
              applyCrateHit(ci, heroBaseDmg, heroId);
            }
          }
        }
        break;
      }
      case "caishen": {
        const ingots = 3 + Math.floor((lv - 1) / 3) + extraTurretStreams;
        for (let i = 0; i < ingots; i++) {
          const angleOffset = (i - (ingots - 1) / 2) * 0.16;
          makeBullet({
            x: baseX,
            y: baseY,
            vx: Math.sin(angleOffset) * projSpeed,
            vy: -Math.cos(angleOffset) * projSpeed,
            pierceLeft: 0 + s.modifiers.pierceCount,
            behavior: "caishen",
            radius: 8,
            coinDropChance: 0.22 + (lv - 1) * 0.02
          });
        }
        break;
      }
      case "sword": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 18;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: ox * 2.5,
            vy: -projSpeed,
            pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
            behavior: "sword",
            radius: 7
          });
        }
        break;
      }
      case "icepalm": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 38;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 4 + lv + s.modifiers.pierceCount,
            behavior: "icepalm",
            radius: 24 + Math.min(10, (lv - 1) * 2),
            slowSec: 2.4 + (lv - 1) * 0.2
          });
        }
        break;
      }
      case "wheel": {
        const count = 1 + Math.floor((lv - 1) / 4);
        for (let i = 0; i < count; i++) {
          const dir = i % 2 === 0 ? Math.random() < 0.5 ? -1 : 1 : -1;
          makeBullet({
            x: baseX,
            y: baseY,
            vx: dir * (220 + i * 40),
            vy: -projSpeed * 0.85,
            pierceLeft: 6 + lv + s.modifiers.pierceCount,
            bouncesLeft: 3 + Math.floor(lv / 2),
            behavior: "wheel",
            radius: 13
          });
        }
        break;
      }
      case "boomerang": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const vx = (i - (count - 1) / 2) * 70;
          makeBullet({
            x: baseX,
            y: baseY,
            vx,
            vy: -projSpeed,
            pierceLeft: 10 + lv + s.modifiers.pierceCount,
            behavior: "boomerang",
            radius: 13,
            traveled: 0,
            maxDist: 430 + Math.min(90, (lv - 1) * 15),
            returning: false
          });
        }
        break;
      }
      case "cleaver": {
        const count = 1 + extraTurretStreams;
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 18;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 1 + s.modifiers.pierceCount,
            behavior: "cleaver",
            radius: 12,
            knockback: 10
          });
        }
        break;
      }
      case "droplet": {
        const count = 1 + extraTurretStreams;
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 14;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: s.modifiers.pierceCount,
            behavior: "droplet",
            radius: 8,
            splitCount: 4 + Math.floor((lv - 1) / 2)
          });
        }
        break;
      }
      case "fist": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 20;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 1 + s.modifiers.pierceCount,
            behavior: "fist",
            radius: 14,
            knockback: 34 + Math.min(20, (lv - 1) * 3)
          });
        }
        break;
      }
      case "capsule": {
        makeBullet({
          x: baseX,
          y: baseY,
          vx: (Math.random() - 0.5) * 35,
          vy: -projSpeed,
          pierceLeft: 0,
          behavior: "capsule",
          radius: 9
        });
        break;
      }
      case "plug": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 14;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 0,
            behavior: "plug",
            radius: 8,
            chainCount: 3 + Math.floor((lv - 1) / 2)
          });
        }
        break;
      }
      case "wanbing": {
        const streams = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
        for (let i = 0; i < streams; i++) {
          const spread = (i - (streams - 1) / 2) * 0.085;
          makeBullet({
            x: baseX + (i - (streams - 1) / 2) * 8,
            y: baseY,
            vx: Math.sin(spread) * projSpeed,
            vy: -Math.cos(spread) * projSpeed,
            pierceLeft: 3 + Math.floor(lv / 2) + s.modifiers.pierceCount,
            behavior: "wanbing",
            radius: 7
          });
        }
        break;
      }
      case "relic": {
        const target = [...s.enemies].filter((e) => e.y >= 36 && e.y <= BARRICADE_Y).sort((a, b) => b.hp - a.hp)[0];
        if (target) {
          const idx = s.enemies.findIndex((e) => e.id === target.id);
          const pctDmg = Math.min(heroBaseDmg * 3.2, target.maxHp * (0.04 + (lv - 1) * 5e-3));
          const totalDmg = heroBaseDmg + pctDmg;
          s.judgements.push({
            x: target.x,
            y: target.y,
            life: 0.42,
            maxLife: 0.42
          });
          spawnParticles(s, target.x, target.y, "#60a5fa", 12);
          if (idx !== -1) {
            const res = applyEnemyHit(idx, totalDmg, heroId, true);
            if (res.bossDefeated) return true;
          }
        } else if (s.crates.length > 0) {
          const c = s.crates[0];
          s.judgements.push({ x: c.x, y: c.y, life: 0.42, maxLife: 0.42 });
          applyCrateHit(0, heroBaseDmg * 1.4, heroId);
        }
        break;
      }
      case "vine": {
        const radius = 128 + Math.min(45, (lv - 1) * 7);
        const sweepY = Math.max(220, VEHICLE_Y - 135);
        s.slashes.push({
          kind: "vine",
          x: baseX,
          y: sweepY,
          radius,
          life: 0.34,
          maxLife: 0.34
        });
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          const dx = e.x - baseX;
          const dy = e.y - sweepY;
          if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
            const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
              knockback: 26,
              slowSec: 2.5,
              slowMult: 0.55
            });
            if (res.bossDefeated) return true;
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (Math.abs(c.x - baseX) <= radius && Math.abs(c.y - sweepY) <= 85) {
            applyCrateHit(ci, heroBaseDmg, heroId);
          }
        }
        break;
      }
      case "dragon": {
        const radius = 148 + Math.min(50, (lv - 1) * 8);
        const sweepY = Math.max(180, VEHICLE_Y - 170);
        s.slashes.push({
          kind: "dragon",
          x: baseX,
          y: sweepY,
          radius,
          life: 0.36,
          maxLife: 0.36
        });
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          const dx = e.x - baseX;
          const dy = e.y - sweepY;
          if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
            const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
              burnDps: heroBaseDmg * 0.45,
              burnSec: 2.6
            });
            if (res.bossDefeated) return true;
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (Math.abs(c.x - baseX) <= radius && Math.abs(c.y - sweepY) <= 105) {
            applyCrateHit(ci, heroBaseDmg, heroId);
          }
        }
        break;
      }
      case "luckycat": {
        const count = 1 + extraTurretStreams;
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 14;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: s.modifiers.pierceCount,
            behavior: "luckycat",
            radius: 10
          });
        }
        break;
      }
      case "poop": {
        makeBullet({
          x: baseX,
          y: baseY,
          vx: (Math.random() - 0.5) * 30,
          vy: -projSpeed,
          pierceLeft: 0,
          behavior: "poop",
          radius: 9,
          slowSec: 2.2,
          slowMult: 0.65
        });
        break;
      }
      case "fireman": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 16;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: (i - (count - 1) / 2) * 28,
            vy: -projSpeed,
            pierceLeft: 1 + s.modifiers.pierceCount,
            behavior: "fireman",
            radius: 10,
            burnDps: heroBaseDmg * (0.42 + (lv - 1) * 0.06),
            burnSec: 2.6 + (lv - 1) * 0.25
          });
        }
        break;
      }
      case "pea": {
        const count = 2 + Math.floor((lv - 1) / 2) + extraTurretStreams;
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 10;
          makeBullet({
            x: baseX + ox,
            y: baseY - i % 2 * 8,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: s.modifiers.pierceCount,
            behavior: "pea",
            radius: 6.5
          });
        }
        break;
      }
      case "sausage": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 16;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 2 + Math.floor(lv / 2) + s.modifiers.pierceCount,
            behavior: "sausage",
            radius: 10,
            knockback: 18 + Math.min(14, (lv - 1) * 2)
          });
        }
        break;
      }
      case "laserbeam": {
        const halfW = 14 + Math.min(12, (lv - 1) * 2);
        const range = baseY + (s.topOverflow || 0) + 20;
        s.beams.push({
          kind: "laser",
          x: baseX,
          y: baseY,
          range,
          halfAngle: 0,
          width: halfW * 2,
          life: 0.22,
          maxLife: 0.22
        });
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          if (e.y < baseY && Math.abs(e.x - baseX) <= halfW + e.radius) {
            const res = applyEnemyHit(ei, heroBaseDmg, heroId, false);
            if (res.bossDefeated) return true;
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (c.y < baseY && Math.abs(c.x - baseX) <= halfW + c.w * 0.45) {
            applyCrateHit(ci, heroBaseDmg, heroId);
          }
        }
        break;
      }
      case "fan": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 34;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 6 + lv + s.modifiers.pierceCount,
            behavior: "fan",
            radius: 26 + Math.min(14, (lv - 1) * 2),
            knockback: 26 + Math.min(16, (lv - 1) * 2.5),
            slowSec: 1.4,
            slowMult: 0.72
          });
        }
        break;
      }
      case "icicle": {
        const count = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) / 2) * 0.14;
          makeBullet({
            x: baseX,
            y: baseY,
            vx: Math.sin(spread) * projSpeed,
            vy: -Math.cos(spread) * projSpeed,
            pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
            behavior: "icicle",
            radius: 7,
            slowSec: 2.2 + (lv - 1) * 0.2,
            slowMult: 0.55
          });
        }
        break;
      }
      case "tornado": {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const life = 3.4 + Math.min(1.4, (lv - 1) * 0.2);
        s.tornados.push({
          id: s.nextId++,
          x: baseX,
          y: baseY - 26,
          vx: dir * (72 + Math.random() * 25),
          vy: -135,
          radius: 42 + Math.min(20, (lv - 1) * 3),
          damage: heroBaseDmg * 0.8,
          heroId,
          life,
          maxLife: life,
          tickTimer: 0,
          spin: 0
        });
        break;
      }
      case "icetea": {
        makeBullet({
          x: baseX,
          y: baseY,
          vx: (Math.random() - 0.5) * 24,
          vy: -projSpeed,
          pierceLeft: 0,
          behavior: "icetea",
          radius: 10,
          slowSec: 3.2,
          slowMult: 0.5
        });
        break;
      }
      case "paperplane": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          makeBullet({
            x: baseX + (i - (count - 1) / 2) * 18,
            y: baseY,
            vx: (i % 2 === 0 ? 1 : -1) * 90,
            vy: -projSpeed,
            pierceLeft: 4 + Math.floor(lv / 2) + s.modifiers.pierceCount,
            behavior: "paperplane",
            radius: 9,
            age: 0,
            wavePhase: i * Math.PI
          });
        }
        break;
      }
      case "battery": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          makeBullet({
            x: baseX + (i - (count - 1) / 2) * 16,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 0,
            behavior: "battery",
            radius: 9
          });
        }
        break;
      }
      case "banana": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const vx = (i - (count - 1) / 2) * 85 + (i % 2 === 0 ? 45 : -45);
          makeBullet({
            x: baseX,
            y: baseY,
            vx,
            vy: -projSpeed,
            pierceLeft: 8 + lv + s.modifiers.pierceCount,
            behavior: "banana",
            radius: 12,
            traveled: 0,
            maxDist: 410 + Math.min(80, (lv - 1) * 14),
            returning: false,
            slowSec: 1.6,
            slowMult: 0.65
          });
        }
        break;
      }
      case "tianlong": {
        const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          makeBullet({
            x: baseX + (i - (count - 1) / 2) * 32,
            y: baseY,
            vx: 0,
            vy: -projSpeed,
            pierceLeft: 12 + lv * 2 + s.modifiers.pierceCount,
            behavior: "tianlong",
            radius: 22 + Math.min(10, (lv - 1) * 2),
            knockback: 14
          });
        }
        break;
      }
      case "basketball": {
        const count = 1 + Math.floor((lv - 1) / 4) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const dir = i % 2 === 0 ? Math.random() < 0.5 ? -1 : 1 : -1;
          makeBullet({
            x: baseX,
            y: baseY,
            vx: dir * (210 + i * 35),
            vy: -projSpeed * 0.9,
            pierceLeft: 5 + lv + s.modifiers.pierceCount,
            bouncesLeft: 4 + Math.floor(lv / 2),
            behavior: "basketball",
            radius: 11
          });
        }
        break;
      }
      case "monstereye": {
        const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
        for (let i = 0; i < count; i++) {
          const ox = (i - (count - 1) / 2) * 18;
          makeBullet({
            x: baseX + ox,
            y: baseY,
            vx: ox * 2.5,
            vy: -projSpeed,
            pierceLeft: 0,
            behavior: "monstereye",
            radius: 10
          });
        }
        break;
      }
      case "trieye": {
        const angles = [-0.26, 0, 0.26];
        angles.forEach((ang) => {
          makeBullet({
            x: baseX,
            y: baseY,
            vx: Math.sin(ang) * projSpeed,
            vy: -Math.cos(ang) * projSpeed,
            pierceLeft: 3 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
            behavior: "trieye",
            radius: 8
          });
        });
        break;
      }
      default: {
        makeBullet({
          x: baseX,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          behavior: "normal",
          radius: 6
        });
        break;
      }
    }
    if (s.modifiers.spreadShot && slotIdx === 0 && heroId !== "wukong" && heroId !== "flashlight" && heroId !== "laserbeam" && heroId !== "tornado" && heroId !== "relic" && heroId !== "vine" && heroId !== "dragon") {
      [-115, 115].forEach((vx) => {
        makeBullet({
          x: baseX,
          y: baseY,
          vx,
          vy: -projSpeed * 0.92,
          damage: heroBaseDmg * 0.72,
          pierceLeft: s.modifiers.pierceCount,
          behavior: "normal",
          radius: 5.5
        });
      });
    }
    return false;
  }
  function updateBulletsAndEffects(ctxObj, dt) {
    const { s, save, applyEnemyHit, applyCrateHit, addFloatingText, spawnParticles } = ctxObj;
    const survivingBullets = [];
    const spawnedSplitBullets = [];
    for (let bi = 0; bi < s.bullets.length; bi++) {
      const b = s.bullets[bi];
      b.spin += dt * 14;
      if ((b.behavior === "sword" || b.behavior === "monstereye") && s.enemies.length > 0) {
        const target = s.enemies.find((e) => !b.hitIds.has(e.id) && e.y >= 20);
        if (target) {
          const dx = target.x - b.x;
          const dy = target.y - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          const spd = Math.hypot(b.vx, b.vy) || 680;
          const desiredVx = dx / dist * spd;
          const desiredVy = dy / dist * spd;
          b.vx += (desiredVx - b.vx) * Math.min(1, dt * 8.5);
          b.vy += (desiredVy - b.vy) * Math.min(1, dt * 8.5);
        }
      }
      if (b.behavior === "paperplane") {
        b.age = (b.age || 0) + dt;
        b.vx = Math.sin((b.age || 0) * 9 + (b.wavePhase || 0)) * 220;
      }
      if (b.behavior === "boomerang" || b.behavior === "banana") {
        const stepDist = Math.hypot(b.vx * dt, b.vy * dt);
        b.traveled = (b.traveled || 0) + stepDist;
        if (!b.returning && (b.traveled >= (b.maxDist || 440) || b.y <= 55)) {
          b.returning = true;
          b.hitIds.clear();
        }
        if (b.returning) {
          const dx = s.vehicleX - b.x;
          const dy = VEHICLE_Y - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 28) continue;
          const spd = 640;
          b.vx = dx / dist * spd;
          b.vy = dy / dist * spd;
        }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if ((b.behavior === "wheel" || b.behavior === "basketball") && (b.bouncesLeft || 0) > 0) {
        if (b.x < ROAD_LEFT + b.radius) {
          b.x = ROAD_LEFT + b.radius;
          b.vx = Math.abs(b.vx);
          b.bouncesLeft = (b.bouncesLeft || 1) - 1;
          b.hitIds.clear();
        } else if (b.x > ROAD_RIGHT - b.radius) {
          b.x = ROAD_RIGHT - b.radius;
          b.vx = -Math.abs(b.vx);
          b.bouncesLeft = (b.bouncesLeft || 1) - 1;
          b.hitIds.clear();
        }
        if (b.y < 32 && (b.bouncesLeft || 0) > 0) {
          b.y = 32;
          b.vy = Math.abs(b.vy);
          b.bouncesLeft = (b.bouncesLeft || 1) - 1;
          b.hitIds.clear();
        }
      }
      const topLimit = -(s.topOverflow || 0) - 45;
      const botLimit = WORLD_H + (s.bottomOverflow || 0) + 35;
      if (b.y < topLimit || b.y > botLimit || b.x < ROAD_LEFT - 16 || b.x > ROAD_RIGHT + 16) {
        continue;
      }
      let consumed = false;
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        if (b.hitIds.has(e.id)) continue;
        const isBossUnit = e.kind === "boss" || e.kind === "miniboss";
        if (isBossUnit && e.y < 36) continue;
        const dx = b.x - e.x;
        const dy = b.y - e.y;
        const hitRad = e.radius + b.radius;
        if (dx * dx + dy * dy <= hitRad * hitRad) {
          b.hitIds.add(e.id);
          const res = applyEnemyHit(ei, b.damage, b.heroId, b.isCrit, {
            knockback: b.knockback,
            slowSec: b.slowSec,
            slowMult: b.slowMult !== void 0 ? b.slowMult : 0.62,
            burnDps: b.burnDps,
            burnSec: b.burnSec
          });
          if (res.bossDefeated) return true;
          if (b.coinDropChance && Math.random() < b.coinDropChance) {
            s.coins += 2;
            addFloatingText(s, e.x, e.y - 10, "+2 \u91D1\u5E01", "#facc15", 0.95);
          }
          if (b.behavior === "droplet") {
            const splitCount = b.splitCount || 4;
            for (let si = 0; si < splitCount; si++) {
              const ang = si / splitCount * Math.PI * 2 + Math.PI / 4;
              spawnedSplitBullets.push({
                id: s.nextId++,
                x: b.x,
                y: b.y,
                vx: Math.cos(ang) * 420,
                vy: Math.sin(ang) * 420,
                damage: b.damage * 0.48,
                heroId: b.heroId,
                pierceLeft: 0,
                isCrit: false,
                hitIds: /* @__PURE__ */ new Set([e.id]),
                behavior: "droplet_mini",
                radius: 4.5,
                spin: 0,
                slowSec: 1
              });
            }
            spawnParticles(s, b.x, b.y, "#38bdf8", 6);
          }
          if (b.behavior === "capsule" || b.behavior === "poop" || b.behavior === "icetea") {
            const pKind = b.behavior === "poop" ? "poop" : b.behavior === "icetea" ? "icetea" : "acid";
            const lv = save.heroLevels && save.heroLevels[pKind === "icetea" ? "icetea" : pKind === "poop" ? "poop" : "capsule"] || 1;
            const pRadius = pKind === "icetea" ? 72 + (lv - 1) * 6 : pKind === "poop" ? 46 + (lv - 1) * 4 : 44 + (lv - 1) * 4;
            const pLife = pKind === "icetea" ? 3.8 : pKind === "poop" ? 3 : 3.1;
            s.puddles.push({
              id: s.nextId++,
              kind: pKind,
              x: b.x,
              y: b.y,
              radius: pRadius,
              damage: b.damage * (pKind === "icetea" ? 0.36 : 0.42),
              heroId: b.heroId,
              life: pLife,
              maxLife: pLife,
              tickTimer: 0.1,
              slowMult: pKind === "icetea" ? 0.5 : pKind === "poop" ? 0.65 : void 0
            });
            spawnParticles(
              s,
              b.x,
              b.y,
              pKind === "icetea" ? "#38bdf8" : pKind === "poop" ? "#92400e" : "#4ade80",
              10
            );
          }
          if (b.behavior === "battery") {
            const empRad = 68 + ((save.heroLevels && save.heroLevels.battery || 1) - 1) * 6;
            s.slashes.push({ kind: "battery", x: b.x, y: b.y, radius: empRad, life: 0.24, maxLife: 0.24 });
            spawnParticles(s, b.x, b.y, "#facc15", 10);
            for (let k = s.enemies.length - 1; k >= 0; k--) {
              const cand = s.enemies[k];
              if (cand.id === e.id) continue;
              if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (empRad + cand.radius) ** 2) {
                const empRes = applyEnemyHit(k, b.damage * 0.65, b.heroId, false);
                if (empRes.bossDefeated) return true;
              }
            }
          }
          if (b.behavior === "monstereye") {
            const psiRad = 56 + ((save.heroLevels && save.heroLevels.monstereye || 1) - 1) * 5;
            spawnParticles(s, b.x, b.y, "#a855f7", 12);
            for (let k = s.enemies.length - 1; k >= 0; k--) {
              const cand = s.enemies[k];
              if (cand.id === e.id) continue;
              if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (psiRad + cand.radius) ** 2) {
                const psiRes = applyEnemyHit(k, b.damage * 0.6, b.heroId, false);
                if (psiRes.bossDefeated) return true;
              }
            }
          }
          if (b.behavior === "basketball" && (b.bouncesLeft || 0) > 0 && s.enemies.length > 1) {
            const nextTarget = s.enemies.find(
              (cand) => !b.hitIds.has(cand.id) && (cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= 165 * 165
            );
            if (nextTarget) {
              const dxB = nextTarget.x - b.x;
              const dyB = nextTarget.y - b.y;
              const dB = Math.hypot(dxB, dyB) || 1;
              const spdB = Math.hypot(b.vx, b.vy) || 640;
              b.vx = dxB / dB * spdB;
              b.vy = dyB / dB * spdB;
              b.bouncesLeft = (b.bouncesLeft || 1) - 1;
            }
          }
          if (b.behavior === "plug" && (b.chainCount || 0) > 0) {
            const arcPts = [{ x: b.x, y: b.y }];
            const jumpedIds = /* @__PURE__ */ new Set([e.id]);
            let curX = e.x;
            let curY = e.y;
            for (let ci = 0; ci < (b.chainCount || 3); ci++) {
              let bestIdx = -1;
              let bestDist = 145 * 145;
              for (let k = 0; k < s.enemies.length; k++) {
                const cand = s.enemies[k];
                if (jumpedIds.has(cand.id)) continue;
                const d2 = (cand.x - curX) ** 2 + (cand.y - curY) ** 2;
                if (d2 < bestDist) {
                  bestDist = d2;
                  bestIdx = k;
                }
              }
              if (bestIdx === -1) break;
              const jumpTarget = s.enemies[bestIdx];
              jumpedIds.add(jumpTarget.id);
              arcPts.push({ x: jumpTarget.x, y: jumpTarget.y });
              curX = jumpTarget.x;
              curY = jumpTarget.y;
              const chainRes = applyEnemyHit(bestIdx, b.damage * 0.65, b.heroId, false);
              if (chainRes.bossDefeated) return true;
            }
            if (arcPts.length > 1) {
              s.lightningArcs.push({ points: arcPts, life: 0.22, maxLife: 0.22 });
            }
          }
          if (b.pierceLeft > 0) {
            b.pierceLeft -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) continue;
      for (let ci = s.crates.length - 1; ci >= 0; ci--) {
        const c = s.crates[ci];
        if (b.hitIds.has(c.id)) continue;
        if (b.x > c.x - c.w / 2 - b.radius * 0.4 && b.x < c.x + c.w / 2 + b.radius * 0.4 && b.y > c.y - c.h / 2 - b.radius * 0.4 && b.y < c.y + c.h / 2 + b.radius * 0.4) {
          b.hitIds.add(c.id);
          applyCrateHit(ci, b.damage, b.heroId);
          if (b.behavior === "capsule") {
            s.puddles.push({
              id: s.nextId++,
              kind: "acid",
              x: b.x,
              y: b.y,
              radius: 42,
              damage: b.damage * 0.42,
              heroId: b.heroId,
              life: 3,
              maxLife: 3,
              tickTimer: 0.1
            });
          }
          consumed = true;
          break;
        }
      }
      if (!consumed) {
        survivingBullets.push(b);
      }
    }
    s.bullets = survivingBullets.concat(spawnedSplitBullets);
    const nextCudgels = [];
    for (let i = 0; i < s.cudgels.length; i++) {
      const cud = s.cudgels[i];
      cud.spin += dt * 16;
      if (!cud.arrived) {
        const dx = cud.targetX - cud.x;
        const dy = cud.targetY - cud.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= cud.speed * dt + 8) {
          cud.x = cud.targetX;
          cud.y = cud.targetY;
          cud.arrived = true;
          cud.tickTimer = 0;
        } else {
          cud.x += dx / dist * cud.speed * dt;
          cud.y += dy / dist * cud.speed * dt;
        }
      } else {
        cud.life -= dt;
        cud.tickTimer -= dt;
        if (cud.tickTimer <= 0) {
          cud.tickTimer = 0.28;
          for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
            const e = s.enemies[ei];
            const dx = e.x - cud.x;
            const dy = e.y - cud.y;
            if (dx * dx + dy * dy <= (cud.radius + e.radius) ** 2) {
              const res = applyEnemyHit(ei, cud.damage, cud.heroId, false);
              if (res.bossDefeated) return true;
            }
          }
          for (let ci = s.crates.length - 1; ci >= 0; ci--) {
            const c = s.crates[ci];
            if (Math.abs(c.x - cud.x) <= cud.radius + c.w * 0.4 && Math.abs(c.y - cud.y) <= cud.radius + c.h * 0.4) {
              applyCrateHit(ci, cud.damage, cud.heroId);
            }
          }
        }
      }
      if (cud.life > 0) nextCudgels.push(cud);
    }
    s.cudgels = nextCudgels;
    const nextTornados = [];
    for (let i = 0; i < s.tornados.length; i++) {
      const td = s.tornados[i];
      td.life -= dt;
      td.spin += dt * 18;
      td.x += td.vx * dt;
      td.y += td.vy * dt;
      if (td.x < ROAD_LEFT + td.radius * 0.6) {
        td.x = ROAD_LEFT + td.radius * 0.6;
        td.vx = Math.abs(td.vx);
      } else if (td.x > ROAD_RIGHT - td.radius * 0.6) {
        td.x = ROAD_RIGHT - td.radius * 0.6;
        td.vx = -Math.abs(td.vx);
      }
      if (td.y < 110) {
        td.y = 110;
        td.vy = Math.abs(td.vy) * 0.7;
      } else if (td.y > BARRICADE_Y - 70) {
        td.y = BARRICADE_Y - 70;
        td.vy = -Math.abs(td.vy);
      }
      td.tickTimer -= dt;
      if (td.tickTimer <= 0) {
        td.tickTimer = 0.26;
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          const dx = td.x - e.x;
          const dy = td.y - e.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= td.radius + e.radius + 14) {
            if (e.kind !== "boss" && dist > 6) {
              e.x += dx / dist * 12;
              e.y += dy / dist * 8;
            }
            const res = applyEnemyHit(ei, td.damage, td.heroId, false);
            if (res.bossDefeated) return true;
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (Math.abs(c.x - td.x) <= td.radius + c.w * 0.4 && Math.abs(c.y - td.y) <= td.radius + c.h * 0.4) {
            applyCrateHit(ci, td.damage, td.heroId);
          }
        }
      }
      if (td.life > 0) nextTornados.push(td);
    }
    s.tornados = nextTornados;
    const nextPuddles = [];
    for (let i = 0; i < s.puddles.length; i++) {
      const p = s.puddles[i];
      p.life -= dt;
      p.tickTimer -= dt;
      if (p.tickTimer <= 0) {
        p.tickTimer = 0.3;
        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          if (dx * dx + dy * dy <= (p.radius + e.radius) ** 2) {
            const res = applyEnemyHit(
              ei,
              p.damage,
              p.heroId,
              false,
              p.slowMult ? { slowSec: 0.7, slowMult: p.slowMult } : void 0
            );
            if (res.bossDefeated) return true;
          }
        }
        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (Math.abs(c.x - p.x) <= p.radius + c.w * 0.35 && Math.abs(c.y - p.y) <= p.radius + c.h * 0.35) {
            applyCrateHit(ci, p.damage, p.heroId);
          }
        }
      }
      if (p.life > 0) nextPuddles.push(p);
    }
    s.puddles = nextPuddles;
    s.beams = s.beams.filter((bm) => {
      bm.life -= dt;
      return bm.life > 0;
    });
    s.slashes = s.slashes.filter((sl) => {
      sl.life -= dt;
      return sl.life > 0;
    });
    s.lightningArcs = s.lightningArcs.filter((arc) => {
      arc.life -= dt;
      return arc.life > 0;
    });
    s.judgements = s.judgements.filter((jb) => {
      jb.life -= dt;
      return jb.life > 0;
    });
    void soundFX;
    return false;
  }

  // src/unified/screens/battleRenderer.js
  var HERO_DRAW_SIZE = 69;
  function getBiomeMobSpriteKey(bossType, species) {
    if (bossType === "bee") {
      if (species === "agile") return "monster_forest_wasp";
      if (species === "armored") return "monster_forest_beetle";
      return "monster_forest";
    }
    if (bossType === "pharaoh") {
      if (species === "agile") return "monster_desert_scorpion";
      if (species === "armored") return "monster_desert_scarab";
      return "monster_desert";
    }
    if (species === "agile") return "monster_ocean_jelly";
    if (species === "armored") return "monster_ocean_crab";
    return "monster_ocean";
  }
  function drawSpriteWithFlash(ctx, spriteKey, dx, dy, dw, dh, flashAlpha = 0, forceDark = false) {
    const sprite = forceDark ? getDarkSprite(spriteKey) || getSprite(spriteKey) : getSprite(spriteKey);
    if (!sprite) return false;
    ctx.drawImage(sprite, dx, dy, dw, dh);
    if (flashAlpha > 0) {
      const flash = getFlashSprite(spriteKey);
      if (flash) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.9, flashAlpha);
        ctx.drawImage(flash, dx, dy, dw, dh);
        ctx.restore();
      }
    }
    return true;
  }
  function getBattleTransform(W, H) {
    const scale = Math.max(W / WORLD_W, H / WORLD_H);
    const offsetX = (W - WORLD_W * scale) / 2;
    const offsetY = (H - WORLD_H * scale) / 2;
    return {
      scale,
      scaleX: scale,
      scaleY: scale,
      offsetX,
      offsetY,
      topOverflow: 0,
      bottomOverflow: 0
    };
  }
  function drawBattleBackground(ctx, img, W, H, stretchX) {
    if (!img || !img.width || !img.height || W <= 0 || H <= 0) return;
    const imgRatio = img.width / img.height;
    const targetRatio = W / H;
    let drawW;
    let drawH;
    if (imgRatio > targetRatio) {
      drawH = H;
      drawW = H * imgRatio;
    } else {
      drawW = W;
      drawH = W / imgRatio;
    }
    drawW *= Math.max(1, stretchX || 1);
    drawW *= 1.03;
    drawH *= 1.03;
    ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
  }
  function renderBattleWorld(ctx, s, mapCfg, simNowMs, W, H) {
    const { scale, offsetX, offsetY } = getBattleTransform(W, H);
    ctx.save();
    if (s.screenShake > 0) {
      ctx.translate(
        (Math.random() - 0.5) * s.screenShake * scale,
        (Math.random() - 0.5) * s.screenShake * scale
      );
    }
    const bgImg = getImage(mapCfg.battleBg);
    if (bgImg) {
      const stretchX = mapCfg.bossType === "bee" ? 1.68 : mapCfg.bossType === "pharaoh" ? 1.36 : 1.24;
      drawBattleBackground(ctx, bgImg, W, H, stretchX);
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    const bossSpriteKey = mapCfg.bossType === "bee" ? "boss_forest" : mapCfg.bossType === "pharaoh" ? "boss_desert" : "boss_ocean";
    const bossSprite = getSprite(bossSpriteKey);
    const depthItems = [];
    for (let i = 0; i < s.crates.length; i++) {
      const c = s.crates[i];
      depthItems.push({ kind: "crate", sortY: c.y + c.h * 0.42, id: c.id, crate: c });
    }
    for (let i = 0; i < s.enemies.length; i++) {
      const e = s.enemies[i];
      const isBoss = e.kind === "boss" || e.kind === "miniboss";
      const bossReturning = isBoss && (e.bossState || "patrol") === "returning";
      const sortY = bossReturning ? 9999 : e.y + e.radius * 0.45;
      depthItems.push({ kind: "enemy", sortY, id: e.id, enemy: e });
    }
    if (s.bossVillager) {
      depthItems.push({ kind: "villager", sortY: s.bossVillager.y + 34, id: -1 });
    }
    depthItems.sort((a, b) => a.sortY - b.sortY || a.id - b.id);
    for (let idx = 0; idx < depthItems.length; idx++) {
      const item = depthItems[idx];
      if (item.kind === "villager") continue;
      if (item.kind === "crate") {
        const c = item.crate;
        const drawW = c.isGolden ? 78 : 74;
        const drawH = c.isGolden ? 76 : 72;
        const chestY = c.y + 4;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
        ctx.beginPath();
        ctx.ellipse(c.x, chestY + drawH * 0.36, drawW * 0.42, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        if (c.isRescueCage) {
          const haloAlpha = 0.28 + Math.sin(simNowMs * 8e-3 + c.id) * 0.1;
          const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 56);
          haloGrad.addColorStop(0, `rgba(74, 222, 128, ${haloAlpha})`);
          haloGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(c.x, chestY, 56, 0, Math.PI * 2);
          ctx.fill();
        } else if (c.isGolden) {
          const haloAlpha = 0.28 + Math.sin(simNowMs * 7e-3 + c.id) * 0.1;
          const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 58);
          haloGrad.addColorStop(0, `rgba(253, 224, 71, ${haloAlpha})`);
          haloGrad.addColorStop(1, "rgba(250, 204, 21, 0)");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(c.x, chestY, 58, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }
      const e = item.enemy;
      ctx.save();
      if (e.kind === "boss" || e.kind === "miniboss") {
        const isMajor = e.kind === "boss";
        const drawSize = isMajor ? 124 : 90;
        const isFlyingBoss = mapCfg.bossType === "bee";
        const bossState = e.bossState || "patrol";
        const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
        const hoverBob = bossState === "sieging" ? Math.sin(stepPhase * 0.7) * 2 : bossState === "returning" ? Math.sin(stepPhase * 1.4) * 3 : isFlyingBoss ? Math.sin(stepPhase) * 4.5 : -Math.abs(Math.sin(stepPhase)) * 4.5;
        const retP = bossState === "returning" ? Math.min(1, (e.returnElapsed || 0) / 1.65) : 0;
        const altArc = bossState === "returning" ? Math.sin(retP * Math.PI) : 0;
        const shadowOffsetY = (isFlyingBoss ? drawSize * 0.48 - hoverBob * 0.7 : drawSize * 0.36) + altArc * 44;
        const shadowScale = (isFlyingBoss ? 0.88 - hoverBob * 0.012 : 1 - Math.abs(hoverBob) * 0.015) * (1 - altArc * 0.34);
        ctx.translate(e.x, e.y + hoverBob - altArc * 16);
        ctx.fillStyle = `rgba(15, 23, 42, ${(0.34 * (1 - altArc * 0.35)).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(
          0,
          shadowOffsetY,
          e.radius * 0.92 * shadowScale,
          e.radius * 0.3 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        if (bossState === "sieging") {
          const se = e.siegeElapsed || 0;
          if (se >= 1.3 && se < 2 || se >= 4.9 && se < 5.6) {
            const pulse = 0.5 + 0.5 * Math.sin(s.elapsed * 22);
            ctx.strokeStyle = `rgba(249, 115, 22, ${(0.55 + pulse * 0.4).toFixed(2)})`;
            ctx.fillStyle = `rgba(239, 68, 68, ${(0.12 + pulse * 0.14).toFixed(2)})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(
              0,
              BARRICADE_Y - e.y - hoverBob,
              e.radius * (1.1 + pulse * 0.14),
              16,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.strokeStyle = e.y < 36 ? "rgba(56, 189, 248, 0.85)" : bossState === "returning" ? "rgba(56, 189, 248, 0.72)" : bossState === "sieging" ? "rgba(249, 115, 22, 0.85)" : isMajor ? "rgba(239, 68, 68, 0.75)" : "rgba(250, 204, 21, 0.65)";
        ctx.lineWidth = isMajor ? 4 : 3;
        ctx.beginPath();
        ctx.ellipse(
          0,
          shadowOffsetY,
          e.radius * 1.05 * shadowScale,
          e.radius * 0.36 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      } else {
        const species = e.species || (e.kind === "crab" ? "armored" : "primary");
        const isElite = species === "armored" || e.kind === "crab";
        const drawSize = isElite ? 58 : species === "agile" ? 50 : 48;
        const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
        const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
        const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
        const stepPhase = e.age * (species === "agile" ? 11 : 7.5) + e.wobbleOffset;
        const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === "agile" ? 3.5 : 2.2);
        ctx.translate(e.x, e.y + hopY);
        const shadowAlpha = isSpawning ? 0.16 + 0.14 * spawnP : 0.3;
        const shadowScale = isSpawning ? 0.45 + 0.55 * spawnP : 1;
        ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(
          0,
          drawSize * 0.34 - hopY * 0.65,
          drawSize * 0.34 * shadowScale,
          drawSize * 0.11 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        if (isSpawning) {
          ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - spawnP * 0.55).toFixed(2)})`;
          ctx.fillStyle = `rgba(253, 224, 71, ${(0.28 * (1 - spawnP)).toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(
            0,
            drawSize * 0.34 - hopY * 0.65,
            drawSize * (0.3 + spawnP * 0.24),
            drawSize * (0.1 + spawnP * 0.08),
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();
        }
        if (isElite) {
          ctx.strokeStyle = "rgba(168, 85, 247, 0.78)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(
            0,
            drawSize * 0.32 - hopY * 0.65,
            drawSize * 0.4 * shadowScale,
            drawSize * 0.14 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    for (let idx = 0; idx < depthItems.length; idx++) {
      const item = depthItems[idx];
      if (item.kind === "villager") {
        drawBossVillagerSequence();
        continue;
      }
      if (item.kind === "crate") {
        const c = item.crate;
        ctx.save();
        const chestY = c.y + 4;
        if (c.isRescueCage && c.rescueNpcId) {
          const cageSize = 76;
          ctx.save();
          ctx.translate(c.x, chestY);
          if (c.hitFlash > 0) {
            ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
          }
          ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
          ctx.beginPath();
          ctx.ellipse(0, 32, 34, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          if (!drawSpriteWithFlash(ctx, "rescue_cage", -cageSize / 2, -cageSize / 2 - 2, cageSize, cageSize, c.hitFlash > 0 ? 0.55 : 0)) {
            ctx.fillStyle = c.hitFlash > 0 ? "#92400e" : "#78350f";
            ctx.strokeStyle = "#3b1e0a";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(-34, -27, 68, 54, 18);
            ctx.fill();
            ctx.stroke();
          }
          const bob = Math.sin(simNowMs * 85e-4 + c.id) * 1.9;
          drawNpcIcon(ctx, c.rescueNpcId, 0, 12 + bob, 40);
          [-13, 13].forEach((bx) => {
            ctx.strokeStyle = "rgba(59, 30, 10, 0.85)";
            ctx.lineWidth = 4.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(bx, -2);
            ctx.lineTo(bx, 28);
            ctx.stroke();
            ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx, -2);
            ctx.lineTo(bx, 28);
            ctx.stroke();
          });
          ctx.restore();
          const tagW2 = 82;
          const tagY2 = chestY - 47;
          ctx.fillStyle = "#064e3b";
          ctx.strokeStyle = "#4ade80";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(c.x - tagW2 / 2, tagY2 - 10, tagW2, 20, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#bbf7d0";
          ctx.font = `800 10px ${FONT_STACK}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.badgeLabel, c.x, tagY2 + 0.5);
          const hpStr2 = `${Math.max(0, Math.ceil(c.hp))}`;
          drawOutlinedText(ctx, hpStr2, c.x, chestY + 33, {
            font: `800 16px ${FONT_NUM}`,
            fill: "#fef3c7",
            stroke: "#1c1917",
            lineWidth: 4.5
          });
          const barW2 = 54;
          const barX2 = c.x - barW2 / 2;
          const barY2 = chestY + 44;
          const hpRatio2 = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
          ctx.fillStyle = "#1c1917";
          ctx.beginPath();
          ctx.roundRect(barX2, barY2, barW2, 6, 3);
          ctx.fill();
          ctx.fillStyle = "#4ade80";
          if (hpRatio2 > 0) {
            ctx.beginPath();
            ctx.roundRect(barX2 + 1, barY2 + 1, (barW2 - 2) * hpRatio2, 4, 2);
            ctx.fill();
          }
          ctx.restore();
          continue;
        }
        const spriteKey = c.isGolden ? "chest_gold" : "chest_wood";
        const drawW = c.isGolden ? 78 : 74;
        const drawH = c.isGolden ? 76 : 72;
        ctx.save();
        ctx.translate(c.x, chestY);
        if (c.hitFlash > 0) {
          ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
        }
        if (!drawSpriteWithFlash(ctx, spriteKey, -drawW / 2, -drawH / 2, drawW, drawH, c.hitFlash > 0 ? 0.65 : 0)) {
          ctx.fillStyle = c.hitFlash > 0 ? "#fef08a" : c.isGolden ? "#eab308" : "#b45309";
          ctx.strokeStyle = "#291509";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 8);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        const tagW = c.isGolden && c.rewardHero ? 82 : 68;
        const tagY = chestY - drawH * 0.48;
        ctx.fillStyle = c.isGolden ? "#0f172a" : "#1e293b";
        ctx.strokeStyle = c.isGolden ? "#fde047" : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 7);
        ctx.fill();
        ctx.stroke();
        const rewardIcon = c.isGolden && c.rewardHero ? getHeroIcon(c.rewardHero) : null;
        if (rewardIcon) {
          ctx.drawImage(rewardIcon, c.x - tagW / 2 + 4, tagY - 8, 16, 16);
          ctx.fillStyle = "#fde047";
          ctx.font = `800 10px ${FONT_STACK}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.badgeLabel, c.x + 8, tagY + 0.5);
        } else {
          ctx.fillStyle = c.isGolden ? "#fde047" : "#fef3c7";
          ctx.font = `800 10px ${FONT_STACK}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.badgeLabel, c.x, tagY + 0.5);
        }
        const hpStr = `${Math.max(0, Math.ceil(c.hp))}`;
        drawOutlinedText(ctx, hpStr, c.x, chestY + 14, {
          font: `800 20px ${FONT_NUM}`,
          fill: "#ffffff",
          stroke: "#0f172a",
          lineWidth: 5
        });
        const barW = 54;
        const barX = c.x - barW / 2;
        const barY = chestY + 26;
        const hpRatio = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 6, 3);
        ctx.fill();
        ctx.fillStyle = c.isGolden ? "#fde047" : "#fb923c";
        if (hpRatio > 0) {
          ctx.beginPath();
          ctx.roundRect(barX + 1, barY + 1, (barW - 2) * hpRatio, 4, 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }
      const e = item.enemy;
      ctx.save();
      if (e.kind === "boss" || e.kind === "miniboss") {
        const isMajor = e.kind === "boss";
        const drawSize = isMajor ? 124 : 90;
        const isFlyingBoss = mapCfg.bossType === "bee";
        const bossState = e.bossState || "patrol";
        const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
        const hoverBob = bossState === "sieging" ? Math.sin(stepPhase * 0.7) * 2 : bossState === "returning" ? Math.sin(stepPhase * 1.4) * 3 : isFlyingBoss ? Math.sin(stepPhase) * 4.5 : -Math.abs(Math.sin(stepPhase)) * 4.5;
        const retP = bossState === "returning" ? Math.min(1, (e.returnElapsed || 0) / 1.65) : 0;
        const altArc = bossState === "returning" ? Math.sin(retP * Math.PI) : 0;
        const returnScale = 1 + altArc * 0.24;
        let siegeStretchX = 1;
        let siegeStretchY = 1;
        if (bossState === "sieging") {
          const se = e.siegeElapsed || 0;
          if (se >= 1.3 && se < 2 || se >= 4.9 && se < 5.6) {
            siegeStretchX = 0.94;
            siegeStretchY = 1.07;
          } else if (se >= 2 && se < 2.38 || se >= 5.6 && se < 5.98) {
            siegeStretchX = 1.09;
            siegeStretchY = 0.91;
          }
        }
        const leanTilt = Math.max(
          -0.18,
          Math.min(
            0.18,
            (e.vx || 0) * 18e-4 + Math.sin(stepPhase) * (isFlyingBoss ? 0.03 : 0.05)
          )
        );
        const stretchY = (isFlyingBoss ? 1 : 1 + Math.sin(stepPhase * 2) * 0.035) * siegeStretchY * returnScale;
        const stretchX = (isFlyingBoss ? 1 : 1 - Math.sin(stepPhase * 2) * 0.035) * siegeStretchX * returnScale;
        ctx.translate(e.x, e.y + hoverBob - altArc * 16);
        if (bossState === "returning" && bossSprite) {
          for (const ghostIdx of [2, 1]) {
            ctx.save();
            ctx.globalAlpha = ghostIdx === 2 ? 0.16 : 0.28;
            ctx.translate(0, ghostIdx * 16);
            ctx.rotate(leanTilt * 0.8);
            ctx.scale(stretchX * 0.94, stretchY * 0.94);
            ctx.drawImage(bossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.restore();
          }
        }
        ctx.save();
        ctx.rotate(leanTilt);
        ctx.scale(stretchX, stretchY);
        if (!drawSpriteWithFlash(ctx, bossSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.65 : 0)) {
          ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : isMajor ? "#ef4444" : "#f59e0b";
          ctx.strokeStyle = "#3d2314";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        if (s.scriptedLossPhase >= 1) {
          const shieldPulse = 0.72 + Math.sin(simNowMs * 0.018) * 0.25;
          ctx.save();
          ctx.strokeStyle = s.scriptedLossPhase >= 2 ? "#ef4444" : "#facc15";
          ctx.lineWidth = 4.5;
          ctx.globalAlpha = shieldPulse;
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.48, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(simNowMs * 4e-3);
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2.4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.54, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        const bossBarW = isMajor ? 76 : 64;
        const bossBarH = 7;
        const bossBarY = Math.max(-e.y + 18, -drawSize / 2 - 11);
        const hpRatio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-bossBarW / 2, bossBarY, bossBarW, bossBarH, 3.5);
        ctx.fill();
        ctx.stroke();
        if (hpRatio > 0) {
          const fillW = Math.max(3, (bossBarW - 2) * hpRatio);
          let barFill;
          if (s.scriptedLossPhase >= 1) {
            barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
              [0, "#f59e0b"],
              [1, "#fef08a"]
            ]);
          } else if (isMajor) {
            barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
              [0, "#ef4444"],
              [0.55, "#f97316"],
              [1, "#facc15"]
            ]);
          } else {
            barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
              [0, "#0284c7"],
              [1, "#38bdf8"]
            ]);
          }
          ctx.fillStyle = barFill;
          ctx.beginPath();
          ctx.roundRect(-bossBarW / 2 + 1, bossBarY + 1, fillW, bossBarH - 2, 2.5);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
          ctx.fillRect(-bossBarW / 2 + 2, bossBarY + 1.2, Math.max(0, fillW - 2), 1.6);
        }
        const roleTag = s.scriptedLossPhase >= 2 ? "\u72C2\u66B4\u78BE\u538B" : s.scriptedLossPhase === 1 ? "\u72C2\u66B4\u62A4\u7532 \xB7 \u514D\u75AB" : e.y < 36 ? "\u767B\u573A\u62A4\u76FE" : bossState === "sieging" ? "\u5F3A\u653B\u9632\u7EBF" : bossState === "returning" ? "\u5347\u7A7A\u5F52\u4F4D" : isMajor ? "\u5927Boss" : "\u5C0FBoss";
        const roleColor = s.scriptedLossPhase >= 1 ? "#fda4af" : bossState === "sieging" ? "#fb923c" : bossState === "returning" ? "#7dd3fc" : isMajor ? "#fde047" : "#7dd3fc";
        drawOutlinedText(ctx, roleTag, 0, bossBarY - 4, {
          font: `800 10px ${FONT_STACK}`,
          fill: roleColor,
          stroke: "#0f172a",
          lineWidth: 3
        });
      } else {
        const species = e.species || (e.kind === "crab" ? "armored" : "primary");
        const isElite = species === "armored" || e.kind === "crab";
        const drawSize = isElite ? 58 : species === "agile" ? 50 : 48;
        const mobKey = getBiomeMobSpriteKey(mapCfg.bossType, species);
        const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
        const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
        const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
        const spawnScale = isSpawning ? spawnP < 0.72 ? 0.25 + spawnP / 0.72 * 0.92 : 1.17 - (spawnP - 0.72) / 0.28 * 0.17 : 1;
        const stepPhase = e.age * (species === "agile" ? 11 : 7.5) + e.wobbleOffset;
        const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === "agile" ? 3.5 : 2.2);
        const walkTilt = isSpawning ? (1 - spawnP) * (e.wobbleOffset % 2 === 0 ? -0.35 : 0.35) : Math.max(
          -0.12,
          Math.min(0.12, Math.sin(stepPhase) * 0.07 + (e.vx || 0) * 18e-4)
        );
        const squashY = (1 + Math.sin(stepPhase * 2) * 0.045) * spawnScale;
        const squashX = (1 - Math.sin(stepPhase * 2) * 0.045) * spawnScale;
        ctx.translate(e.x, e.y + hopY);
        ctx.save();
        if (isSpawning) {
          ctx.globalAlpha = Math.min(1, 0.25 + spawnP * 1.4);
        }
        ctx.rotate(walkTilt);
        ctx.scale(squashX, squashY);
        if (!drawSpriteWithFlash(ctx, mobKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.7 : 0)) {
          ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : isElite ? "#a855f7" : "#4ade80";
          ctx.strokeStyle = "#3d2314";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        if (e.hp < e.maxHp) {
          const barW = isElite ? 34 : 30;
          const barY = drawSize * 0.45 + 2;
          ctx.fillStyle = "rgba(15,23,42,0.88)";
          ctx.beginPath();
          ctx.roundRect(-barW / 2, barY, barW, 5, 2.5);
          ctx.fill();
          ctx.fillStyle = isElite ? "#c084fc" : "#22c55e";
          ctx.beginPath();
          ctx.roundRect(
            -barW / 2 + 1,
            barY + 1,
            Math.max(0, (barW - 2) * Math.max(0, e.hp / e.maxHp)),
            3,
            1.5
          );
          ctx.fill();
        }
      }
      ctx.restore();
    }
    for (let i = 0; i < s.puddles.length; i++) {
      const p = s.puddles[i];
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, p.life / p.maxLife);
      if (p.kind === "icetea") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
        ctx.strokeStyle = "#7dd3fc";
      } else if (p.kind === "poop") {
        ctx.fillStyle = "rgba(146, 64, 14, 0.42)";
        ctx.strokeStyle = "#a16207";
      } else {
        ctx.fillStyle = "rgba(34, 197, 94, 0.35)";
        ctx.strokeStyle = "#4ade80";
      }
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < s.tornados.length; i++) {
      const td = s.tornados[i];
      ctx.save();
      ctx.translate(td.x, td.y);
      ctx.globalAlpha = Math.min(0.88, td.life / 0.5);
      ctx.fillStyle = "rgba(148, 163, 184, 0.2)";
      ctx.strokeStyle = "rgba(226, 232, 240, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, td.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let ring = 0; ring < 3; ring++) {
        ctx.rotate(td.spin * (ring % 2 === 0 ? 0.6 : -0.6));
        ctx.strokeStyle = ring === 0 ? "#f8fafc" : "#94a3b8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, td.radius * (0.35 + ring * 0.24), 0, Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < s.beams.length; i++) {
      const bm = s.beams[i];
      ctx.save();
      const alpha = Math.max(0, bm.life / bm.maxLife);
      if (bm.kind === "laser") {
        const halfW = (bm.width || 28) / 2;
        const grad = ctx.createLinearGradient(bm.x - halfW, 0, bm.x + halfW, 0);
        grad.addColorStop(0, "rgba(6, 182, 212, 0)");
        grad.addColorStop(0.5, `rgba(165, 243, 252, ${0.9 * alpha})`);
        grad.addColorStop(1, "rgba(6, 182, 212, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(bm.x - halfW, bm.y - bm.range, halfW * 2, bm.range);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * alpha})`;
        ctx.fillRect(bm.x - 3, bm.y - bm.range, 6, bm.range);
      } else {
        const topHalfW = Math.tan(bm.halfAngle) * bm.range;
        const grad = ctx.createLinearGradient(bm.x, bm.y, bm.x, bm.y - bm.range);
        grad.addColorStop(0, `rgba(254, 240, 138, ${0.55 * alpha})`);
        grad.addColorStop(1, `rgba(56, 189, 248, ${0.06 * alpha})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.lineTo(bm.x - topHalfW, bm.y - bm.range);
        ctx.lineTo(bm.x + topHalfW, bm.y - bm.range);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    for (let i = 0; i < s.slashes.length; i++) {
      const sl = s.slashes[i];
      ctx.save();
      const alpha = Math.max(0, sl.life / sl.maxLife);
      ctx.globalAlpha = alpha;
      if (sl.kind === "battery") {
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.radius * (1.05 - alpha * 0.45), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.radius * (0.7 - alpha * 0.2), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = sl.kind === "vine" ? "#22c55e" : "#ef4444";
        ctx.lineWidth = sl.kind === "vine" ? 10 : 16;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y + 40, sl.radius, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.strokeStyle = sl.kind === "vine" ? "#bbf7d0" : "#fde047";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y + 36, sl.radius - 6, Math.PI * 1.2, Math.PI * 1.8);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < s.judgements.length; i++) {
      const jb = s.judgements[i];
      ctx.save();
      const alpha = Math.max(0, jb.life / jb.maxLife);
      const grad = ctx.createLinearGradient(jb.x - 18, 0, jb.x + 18, 0);
      grad.addColorStop(0, "rgba(96, 165, 250, 0)");
      grad.addColorStop(0.5, `rgba(224, 242, 254, ${0.85 * alpha})`);
      grad.addColorStop(1, "rgba(96, 165, 250, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(jb.x - 20, 0, 40, jb.y + 12);
      ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(jb.x, jb.y, 26 * (1 - alpha * 0.4), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < s.lightningArcs.length; i++) {
      const arc = s.lightningArcs[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      arc.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const mx = (arc.points[idx - 1].x + pt.x) / 2 + (Math.random() - 0.5) * 14;
          const my = (arc.points[idx - 1].y + pt.y) / 2 + (Math.random() - 0.5) * 14;
          ctx.lineTo(mx, my);
          ctx.lineTo(pt.x, pt.y);
        }
      });
      ctx.stroke();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < s.cudgels.length; i++) {
      const cud = s.cudgels[i];
      ctx.save();
      ctx.translate(cud.x, cud.y);
      const halfLen = cud.arrived ? cud.radius : Math.max(24, cud.radius * 0.65);
      const staffH = Math.max(9, Math.round(halfLen * 0.2));
      const capW = Math.max(10, Math.round(halfLen * 0.24));
      if (cud.arrived) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, cud.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.rotate(cud.spin);
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-halfLen, -staffH / 2, halfLen * 2, staffH, staffH / 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
      ctx.strokeRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
      ctx.fillRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
      ctx.strokeRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
      ctx.restore();
    }
    {
      ctx.save();
      const barLeft = ROAD_LEFT - 14;
      const barW = ROAD_RIGHT - ROAD_LEFT + 28;
      const barY = BARRICADE_Y - 12;
      const hpRatio = Math.max(0, s.barricadeHp / Math.max(1, s.maxBarricadeHp));
      const isDamaged = hpRatio < 0.45;
      const mainFill = mapCfg.bossType === "puffer" ? "#0e7490" : mapCfg.bossType === "pharaoh" ? "#d97706" : "#b45309";
      const topHighlight = mapCfg.bossType === "puffer" ? "#22d3ee" : mapCfg.bossType === "pharaoh" ? "#fcd34d" : "#f59e0b";
      ctx.fillStyle = "rgba(15, 23, 42, 0.38)";
      ctx.beginPath();
      ctx.roundRect(barLeft + 2, barY + 11, barW - 4, 16, 8);
      ctx.fill();
      ctx.fillStyle = mainFill;
      ctx.strokeStyle = "#3d2314";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(barLeft, barY + 3, barW, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = topHighlight;
      ctx.globalAlpha = isDamaged ? 0.32 : 0.48;
      ctx.beginPath();
      ctx.roundRect(barLeft + 10, barY + 6, barW - 20, 5, 2.5);
      ctx.fill();
      ctx.globalAlpha = 1;
      const postCount = 5;
      for (let pi = 0; pi < postCount; pi++) {
        const px = barLeft + 10 + (barW - 20) * pi / (postCount - 1);
        ctx.fillStyle = mapCfg.bossType === "puffer" ? "#155e75" : mapCfg.bossType === "pharaoh" ? "#b45309" : "#92400e";
        ctx.strokeStyle = "#3d2314";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.roundRect(px - 8, barY - 6, 16, 28, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = topHighlight;
        ctx.beginPath();
        ctx.arc(px, barY - 1, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (let i = 0; i < s.bullets.length; i++) {
      const b = s.bullets[i];
      ctx.save();
      ctx.translate(b.x, b.y);
      switch (b.behavior) {
        case "needle": {
          const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          ctx.rotate(ang);
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, 8);
          ctx.quadraticCurveTo(5, 16, -2, 22);
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(3, 8);
          ctx.lineTo(-3, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "caishen":
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#92400e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-7, -5, 14, 10, 4);
          ctx.fill();
          ctx.stroke();
          break;
        case "sword":
        case "wanbing": {
          const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          ctx.rotate(ang);
          ctx.fillStyle = b.behavior === "wanbing" ? "#fde047" : "#38bdf8";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.lineTo(4.5, 6);
          ctx.lineTo(-4.5, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(-6, 5, 12, 3);
          break;
        }
        case "icepalm":
          ctx.fillStyle = "rgba(34, 211, 238, 0.72)";
          ctx.strokeStyle = "#ecfeff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.78, Math.PI * 0.9, Math.PI * 2.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case "wheel":
          ctx.rotate(b.spin);
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.55, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "boomerang":
          ctx.rotate(b.spin);
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(4, -4);
          ctx.lineTo(12, 0);
          ctx.lineTo(4, 4);
          ctx.lineTo(0, 12);
          ctx.lineTo(-4, 4);
          ctx.lineTo(-12, 0);
          ctx.lineTo(-4, -4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case "cleaver":
          ctx.rotate(b.spin);
          ctx.fillStyle = "#cbd5e1";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.fillRect(-8, -10, 16, 13);
          ctx.strokeRect(-8, -10, 16, 13);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(-3, 3, 6, 8);
          break;
        case "droplet":
        case "droplet_mini":
          ctx.fillStyle = "#38bdf8";
          ctx.strokeStyle = "#0369a1";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case "fist":
          ctx.fillStyle = "#ea580c";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-11, -11, 22, 22, 6);
          ctx.fill();
          ctx.stroke();
          break;
        case "capsule":
          ctx.rotate(b.spin * 0.5);
          ctx.fillStyle = "#22c55e";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-5, -9, 10, 18, 5);
          ctx.fill();
          ctx.stroke();
          break;
        case "plug":
          ctx.fillStyle = "#60a5fa";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.fillRect(-6, -7, 12, 14);
          ctx.strokeRect(-6, -7, 12, 14);
          ctx.fillStyle = "#fde047";
          ctx.fillRect(-4, -12, 2.5, 5);
          ctx.fillRect(1.5, -12, 2.5, 5);
          break;
        case "luckycat":
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#78350f";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case "poop":
          ctx.rotate(b.spin * 0.4);
          ctx.fillStyle = "#92400e";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case "fireman":
          ctx.fillStyle = "#f97316";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "pea":
          ctx.fillStyle = "#84cc16";
          ctx.strokeStyle = "#14532d";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case "sausage":
          ctx.fillStyle = "#dc2626";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-5, -11, 10, 22, 5);
          ctx.fill();
          ctx.stroke();
          break;
        case "fan":
          ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.85, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
          break;
        case "icicle": {
          const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          ctx.rotate(ang);
          ctx.fillStyle = "#7dd3fc";
          ctx.strokeStyle = "#0369a1";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.lineTo(4.5, 8);
          ctx.lineTo(-4.5, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "icetea":
          ctx.rotate(b.spin * 0.6);
          ctx.fillStyle = "#b45309";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-5, -9, 10, 18, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(-4, -3, 8, 6);
          break;
        case "paperplane": {
          const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          ctx.rotate(ang);
          ctx.fillStyle = "#f8fafc";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(9, 8);
          ctx.lineTo(0, 4);
          ctx.lineTo(-9, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "battery":
          ctx.rotate(b.spin * 0.5);
          ctx.fillStyle = "#2563eb";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.fillRect(-5, -8, 10, 16);
          ctx.strokeRect(-5, -8, 10, 16);
          ctx.fillStyle = "#fde047";
          ctx.fillRect(-5, -8, 10, 5);
          break;
        case "banana":
          ctx.rotate(b.spin);
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0.2, Math.PI * 1.15);
          ctx.lineTo(-2, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case "tianlong":
          ctx.fillStyle = "rgba(250, 204, 21, 0.85)";
          ctx.strokeStyle = "#b45309";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 0.72, Math.PI, Math.PI * 2);
          ctx.lineTo(b.radius * 0.45, 16);
          ctx.lineTo(-b.radius * 0.45, 16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case "basketball":
          ctx.rotate(b.spin);
          ctx.fillStyle = "#ea580c";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-b.radius, 0);
          ctx.lineTo(b.radius, 0);
          ctx.stroke();
          break;
        case "monstereye":
          ctx.fillStyle = "#9333ea";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef2f2";
          ctx.beginPath();
          ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "trieye": {
          const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          ctx.rotate(ang);
          ctx.fillStyle = "#c084fc";
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-3, -12, 6, 24, 3);
          ctx.fill();
          ctx.stroke();
          break;
        }
        default:
          ctx.fillStyle = b.isCrit ? "#fef08a" : "#eab308";
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-4, -9, 8, 17, 4);
          ctx.fill();
          ctx.stroke();
          break;
      }
      ctx.restore();
    }
    if (s.endingAnim && s.endingAnim.type === "boss_death") {
      const anim = s.endingAnim;
      const t = anim.elapsed;
      const drawSize = anim.bossIsMajor ? 128 : 92;
      if (t < 4.8) {
        const rayAlpha = t < 3.12 ? Math.min(0.85, t / 2.2) : Math.max(0, 0.85 * (1 - (t - 3.12) / 1.5));
        const rayLen = t < 3.12 ? 95 + t * 58 : 260 + (t - 3.12) * 40;
        ctx.save();
        ctx.translate(anim.bossX, anim.bossY);
        ctx.rotate(t * (t < 3.12 ? 1.1 : 0.4));
        const rayCount = 12;
        for (let ri = 0; ri < rayCount; ri++) {
          const ang = Math.PI * 2 * ri / rayCount;
          const spread = ri % 2 === 0 ? 0.11 : 0.06;
          ctx.fillStyle = ri % 2 === 0 ? `rgba(253, 224, 71, ${rayAlpha * 0.42})` : `rgba(251, 113, 133, ${rayAlpha * 0.28})`;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang - spread) * rayLen, Math.sin(ang - spread) * rayLen);
          ctx.lineTo(Math.cos(ang + spread) * rayLen, Math.sin(ang + spread) * rayLen);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      if (t < 3.5) {
        ctx.save();
        const jitterAmp = t < 2.85 ? 2.5 + t * 2.2 : 1.5;
        const jx = Math.sin(t * 92) * jitterAmp;
        const jy = Math.cos(t * 78) * jitterAmp;
        let scale2 = 1;
        let alpha = 1;
        if (t < 2.85) {
          scale2 = 1 + 0.16 * (t / 2.85) + Math.sin(t * 24) * 0.03;
        } else if (t < 3.12) {
          const p = (t - 2.85) / 0.27;
          scale2 = 1.16 * (1 - p * 0.64);
        } else {
          const p = (t - 3.12) / 0.38;
          scale2 = 0.42 + p * 1.4;
          alpha = Math.max(0, 1 - p);
        }
        ctx.translate(anim.bossX + jx, anim.bossY + jy);
        ctx.rotate(Math.sin(t * 19) * (t < 2.85 ? 0.12 : 0.35));
        ctx.scale(scale2, scale2);
        ctx.globalAlpha = alpha;
        const strobe = Math.sin(t * 36) > 0.35 || t > 2.65;
        if (!drawSpriteWithFlash(ctx, bossSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, strobe ? 0.85 : 0)) {
          ctx.fillStyle = strobe ? "#fffbeb" : "#ef4444";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, anim.bossRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (t > 0.35 && t < 3.15) {
          const crackCount = Math.min(8, 2 + Math.floor(t * 2.4));
          ctx.strokeStyle = "#fffbeb";
          ctx.lineWidth = 2.6;
          for (let ci = 0; ci < crackCount; ci++) {
            const ca = ci * 0.85 + 0.3;
            const rMid = anim.bossRadius * 0.42;
            const rEnd = anim.bossRadius * 0.88;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ca + 0.18) * rMid, Math.sin(ca + 0.18) * rMid);
            ctx.lineTo(Math.cos(ca) * rEnd, Math.sin(ca) * rEnd);
            ctx.stroke();
          }
        }
        if (t >= 2.85 && t < 3.12) {
          const p = (t - 2.85) / 0.27;
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 5 * (1 - p * 0.4);
          ctx.beginPath();
          ctx.arc(0, 0, anim.bossRadius * (1.7 - p * 1.45), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    function drawBossVillagerSequence() {
      if (!s.bossVillager) return;
      const bv = s.bossVillager;
      const woodenCageSprite = getSprite("wooden_trap_cage") || getSprite("rescue_cage");
      ctx.save();
      if (bv.phase === "running") {
        const isMoving = (bv.moveSpeed || 0) > 8;
        const hop = isMoving ? -Math.abs(Math.sin(bv.stepPhase || 0)) * 7 : -Math.abs(Math.sin(bv.age * 8)) * 2.5;
        const leanAngle = isMoving ? (bv.facingDir || 1) * 0.1 + Math.sin((bv.stepPhase || 0) * 2) * 0.05 : Math.sin(bv.age * 14) * 0.04;
        const shadowScale = 1 - Math.min(0.24, Math.abs(hop) * 0.03);
        ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
        ctx.beginPath();
        ctx.ellipse(bv.x, bv.y + 21, 16 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(bv.x, bv.y + hop);
        ctx.rotate(leanAngle);
        ctx.scale(bv.facingDir || 1, 1);
        drawNpcIcon(ctx, bv.npcId, 0, 0, HERO_DRAW_SIZE);
        ctx.restore();
        [-1, 1].forEach((dropSide) => {
          const dOff = (bv.age * 3 + (dropSide > 0 ? 0.5 : 0)) % 1;
          ctx.save();
          ctx.globalAlpha = 1 - dOff;
          ctx.fillStyle = "#38bdf8";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bv.x + dropSide * (18 + dOff * 9), bv.y + hop - 14 - dOff * 8, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        const bx = bv.x - 4;
        const by = bv.y + hop - 38;
        ctx.fillStyle = "#fffbeb";
        ctx.strokeStyle = "#3b1e0a";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(bx - 36, by - 13, 72, 24, 10);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx - 4, by + 11);
        ctx.lineTo(bx + 2, by + 17);
        ctx.lineTo(bx + 6, by + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u6551\u547D\u554A\uFF01", bx, by - 0.5);
      } else if (bv.phase === "casting" || bv.phase === "trapped") {
        const vx = bv.x;
        const vy = bv.y;
        const sp = bv.phase === "casting" ? bv.spellProgress : 1;
        const fallP = bv.phase === "trapped" ? 1 : Math.max(0, Math.min(1, sp));
        const shadowScale = bv.phase === "trapped" ? 1 : 0.28 + fallP * 0.72;
        const shadowAlpha = bv.phase === "trapped" ? 0.38 : 0.14 + fallP * 0.24;
        ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(vx, vy + 24, 37 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        (bv.groundRings || []).forEach((gr) => {
          const gAlpha = Math.max(0, gr.life / gr.maxLife);
          ctx.save();
          ctx.strokeStyle = `rgba(254, 243, 199, ${gAlpha * 0.85})`;
          ctx.lineWidth = 3.5 * gAlpha + 1;
          ctx.beginPath();
          ctx.ellipse(gr.x, gr.y, gr.r, gr.r * 0.38, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        const villagerBreathe = 0.5 - 0.5 * Math.cos(simNowMs / 2600 * Math.PI * 2);
        const villagerIdleSx = 1 + villagerBreathe * 0.025;
        const villagerIdleSy = 1 - villagerBreathe * 0.025;
        ctx.save();
        ctx.translate(vx, vy + 4 + HERO_DRAW_SIZE / 2);
        ctx.scale(villagerIdleSx, villagerIdleSy);
        ctx.translate(0, -HERO_DRAW_SIZE / 2);
        drawNpcIcon(ctx, bv.npcId, 0, 0, HERO_DRAW_SIZE);
        ctx.restore();
        const dropY = bv.phase === "casting" ? -460 * Math.pow(1 - fallP, 2.15) : 0;
        let bounceY = 0;
        let scaleX = 1;
        let scaleY = 1;
        let tilt = 0;
        if (bv.phase === "casting") {
          scaleX = 0.9 + fallP * 0.1;
          scaleY = 1.12 - fallP * 0.12;
          tilt = (1 - fallP) * -0.08;
        } else if (bv.phase === "trapped" && (bv.slamProgress || 0) < 1) {
          const sl = bv.slamProgress || 0;
          if (sl < 0.34) {
            const sq = Math.sin(sl / 0.34 * Math.PI);
            scaleX = 1 + sq * 0.2;
            scaleY = 1 - sq * 0.18;
            bounceY = sq * 5;
          } else {
            const rb = Math.sin((sl - 0.34) / 0.66 * Math.PI);
            scaleX = 1 - rb * 0.05;
            scaleY = 1 + rb * 0.05;
            bounceY = -rb * 8;
          }
        }
        const cageSize = 92;
        ctx.save();
        ctx.translate(vx, vy + dropY + bounceY);
        ctx.rotate(tilt);
        ctx.scale(scaleX, scaleY);
        ctx.globalAlpha = bv.phase === "casting" ? Math.min(1, 0.72 + fallP * 0.28) : 1;
        if (woodenCageSprite) {
          ctx.drawImage(woodenCageSprite, -cageSize / 2, -cageSize / 2, cageSize, cageSize);
        } else {
          ctx.strokeStyle = "#92400e";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(-32, -34, 64, 68, 21);
          ctx.stroke();
        }
        ctx.restore();
        const badgeY = vy - 52;
        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(vx - 46, badgeY - 10, 92, 20, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          bv.phase === "casting" ? "\u5C0F\u5FC3\u5934\u9876\uFF01" : "\u51FB\u9000\u9996\u9886\u8425\u6551",
          vx,
          badgeY + 0.5
        );
      } else if (bv.phase === "rescued") {
        const jumpY = -Math.abs(Math.sin(simNowMs * 0.012)) * 12;
        if (bv.shatterProgress < 1) {
          ctx.strokeStyle = `rgba(74, 222, 128, ${1 - bv.shatterProgress})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(bv.x, bv.y, 26 + bv.shatterProgress * 54, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(251, 191, 36, ${1 - bv.shatterProgress})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(bv.x, bv.y, 16 + bv.shatterProgress * 42, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
        ctx.beginPath();
        ctx.ellipse(bv.x, bv.y + 22, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        drawNpcIcon(ctx, bv.npcId, bv.x, bv.y + jumpY, HERO_DRAW_SIZE);
        const bx = bv.x - 6;
        const by = bv.y + jumpY - 40;
        ctx.fillStyle = "#ecfdf5";
        ctx.strokeStyle = "#065f46";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(bx - 52, by - 12, 104, 24, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#047857";
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u592A\u611F\u8C22\u4F60\u6551\u4E86\u6211\uFF01", bx, by + 0.5);
      }
      (bv.dustPuffs || []).forEach((dp) => {
        const alpha = Math.max(0, Math.min(1, dp.life / dp.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = dp.color;
        ctx.strokeStyle = "rgba(71, 85, 105, 0.38)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }
    if (s.endingAnim && s.endingAnim.type === "player_death") {
      const t = s.endingAnim.elapsed;
      const breachAlpha = 0.45 + Math.sin(t * 14) * 0.2;
      ctx.save();
      const grad = ctx.createLinearGradient(ROAD_LEFT, BARRICADE_Y - 12, ROAD_LEFT, BARRICADE_Y + 18);
      grad.addColorStop(0, "rgba(239, 68, 68, 0)");
      grad.addColorStop(0.5, `rgba(239, 68, 68, ${breachAlpha})`);
      grad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(ROAD_LEFT, BARRICADE_Y - 12, ROAD_RIGHT - ROAD_LEFT, 30);
      ctx.restore();
    }
    ctx.save();
    const playerAnim = s.endingAnim && s.endingAnim.type === "player_death" ? s.endingAnim : null;
    const bossWinBounce = s.endingAnim && s.endingAnim.type === "boss_death" && s.endingAnim.elapsed >= 3.5 ? -Math.abs(Math.sin((s.endingAnim.elapsed - 3.5) * 6.5)) * 9 : 0;
    const vShakeX = playerAnim && playerAnim.elapsed < 1.3 ? Math.sin(playerAnim.elapsed * 85) * 3.5 : 0;
    const vTilt = playerAnim && playerAnim.elapsed >= 1.15 ? -0.14 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45) : playerAnim ? Math.sin(playerAnim.elapsed * 32) * 0.05 : 0;
    const vDrop = playerAnim && playerAnim.elapsed >= 1.15 ? 6 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45) : 0;
    const moveDelta = s.targetX - s.vehicleX;
    const isHeroMoving = !playerAnim && Math.abs(moveDelta) > 1.2;
    const moveDir = moveDelta < 0 ? -1 : 1;
    const walkPhase = Math.sin(simNowMs * 0.022);
    const breathe = 0.5 - 0.5 * Math.cos(simNowMs / 2600 * Math.PI * 2);
    const poseRot = isHeroMoving ? moveDir * (0.055 + walkPhase * 0.035) : 0;
    const poseSx = isHeroMoving ? 1.01 - Math.abs(walkPhase) * 0.03 : 1 + breathe * 0.025;
    const poseSy = isHeroMoving ? 0.97 + Math.abs(walkPhase) * 0.06 : 1 - breathe * 0.025;
    const poseTy = isHeroMoving ? -Math.abs(walkPhase) * 2.5 : 0;
    ctx.translate(s.vehicleX + vShakeX, VEHICLE_Y + bossWinBounce + vDrop + poseTy);
    if (vTilt !== 0) ctx.rotate(vTilt);
    if (s.endingAnim && s.endingAnim.type === "boss_death" && s.endingAnim.elapsed >= 3.4) {
      ctx.save();
      ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
      ctx.beginPath();
      ctx.ellipse(0, HERO_DRAW_SIZE * 0.2, HERO_DRAW_SIZE * 0.56, HERO_DRAW_SIZE * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, HERO_DRAW_SIZE / 2 - 2, HERO_DRAW_SIZE * 0.28, HERO_DRAW_SIZE * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    const isBurnedHero = Boolean(playerAnim && playerAnim.elapsed >= 1.15);
    const heroFlash = playerAnim && !isBurnedHero && Math.sin(playerAnim.elapsed * 32) > 0.4 ? 0.55 : 0;
    ctx.save();
    ctx.translate(0, HERO_DRAW_SIZE / 2);
    ctx.rotate(poseRot);
    ctx.scale(poseSx, poseSy);
    ctx.translate(0, -HERO_DRAW_SIZE / 2);
    if (!drawSpriteWithFlash(ctx, "hero_battle", -HERO_DRAW_SIZE / 2, -HERO_DRAW_SIZE / 2, HERO_DRAW_SIZE, HERO_DRAW_SIZE, heroFlash, isBurnedHero)) {
      ctx.fillStyle = isBurnedHero ? "#64748b" : "#93c5fd";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -18, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-16, 8, 32, 42, 12);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    if (isBurnedHero) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, -18, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-20, -16);
      ctx.lineTo(-4, -2);
      ctx.lineTo(14, -12);
      ctx.moveTo(-8, 12);
      ctx.lineTo(16, 20);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < s.particles.length; i++) {
      const p = s.particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < s.floaters.length; i++) {
      const f = s.floaters[i];
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life * 2);
      drawOutlinedText(ctx, f.text, f.x, f.y, {
        font: `800 ${Math.round(15 * f.scale)}px ${FONT_STACK}`,
        fill: f.color,
        stroke: "#0f172a",
        lineWidth: 4
      });
      ctx.restore();
    }
    if (s.endingAnim) {
      const anim = s.endingAnim;
      if (anim.vignetteAlpha > 0) {
        ctx.save();
        const vGrad = ctx.createRadialGradient(
          WORLD_W / 2,
          anim.type === "boss_death" ? anim.bossY : VEHICLE_Y,
          70,
          WORLD_W / 2,
          WORLD_H / 2,
          460
        );
        vGrad.addColorStop(0, "rgba(0,0,0,0)");
        vGrad.addColorStop(
          1,
          anim.type === "boss_death" ? `rgba(15, 23, 42, ${anim.vignetteAlpha})` : `rgba(45, 8, 16, ${anim.vignetteAlpha})`
        );
        ctx.fillStyle = vGrad;
        ctx.fillRect(-offsetX / scale, -offsetY / scale, W / scale, H / scale);
        ctx.restore();
      }
      for (let i = 0; i < anim.shockwaves.length; i++) {
        const sw = anim.shockwaves[i];
        const alpha = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.lineWidth * (0.4 + alpha * 0.6);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < anim.debris.length; i++) {
        const d = anim.debris[i];
        const alpha = Math.min(1, d.life / d.maxLife * 2.2);
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.globalAlpha = alpha;
        if (d.shape === "coin") {
          const spinScale = Math.max(0.25, Math.abs(Math.cos(d.rot)));
          ctx.scale(spinScale, 1);
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#78350f";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, d.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(-d.size * 0.25, -d.size * 0.25, d.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.shape === "wheel") {
          ctx.rotate(d.rot);
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-6, -9, 12, 18, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fb923c";
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.shape === "star") {
          ctx.rotate(d.rot);
          ctx.fillStyle = d.color;
          ctx.strokeStyle = d.stroke;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let si = 0; si < 8; si++) {
            const r = si % 2 === 0 ? d.size * 1.25 : d.size * 0.48;
            const sa = Math.PI * si / 4;
            if (si === 0) ctx.moveTo(Math.cos(sa) * r, Math.sin(sa) * r);
            else ctx.lineTo(Math.cos(sa) * r, Math.sin(sa) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (d.shape === "bolt") {
          ctx.rotate(d.rot);
          ctx.fillStyle = d.color;
          ctx.strokeStyle = d.stroke;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-d.size * 0.7, -d.size * 0.4, d.size * 1.4, d.size * 0.8, 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.rotate(d.rot);
          ctx.fillStyle = d.color;
          ctx.strokeStyle = d.stroke;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-d.size, -d.size * 0.5);
          ctx.lineTo(d.size * 0.9, -d.size * 0.3);
          ctx.lineTo(d.size * 0.3, d.size * 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      for (let i = 0; i < anim.ejectedHeroes.length; i++) {
        const eh = anim.ejectedHeroes[i];
        const cfg = HEROES[eh.heroId];
        ctx.save();
        ctx.translate(eh.x, eh.y);
        ctx.rotate(eh.rot);
        if (eh.age >= 0.32) {
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-12, -20);
          ctx.lineTo(-4, -4);
          ctx.moveTo(12, -20);
          ctx.lineTo(4, -4);
          ctx.moveTo(0, -22);
          ctx.lineTo(0, -5);
          ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, -20, 14, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(0, -20, 7, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill();
        }
        const ehIcon = getHeroIcon(eh.heroId);
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#0b0d14";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (ehIcon) {
          ctx.drawImage(ehIcon, -9.5, -9.5, 19, 19);
        } else {
          ctx.fillStyle = cfg && cfg.accentColor || "#38bdf8";
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (anim.flashAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = anim.flashAlpha;
        ctx.fillStyle = anim.flashColor;
        ctx.fillRect(-offsetX / scale, -offsetY / scale, W / scale, H / scale);
        ctx.restore();
      }
      const t = anim.elapsed;
      if (anim.type === "boss_death") {
        let label = "";
        let bannerColor = "#fde047";
        let bannerScale = 1;
        let bannerAlpha = 1;
        if (t >= 0.12 && t < 2.2) {
          label = "\u9996\u9886\u51FB\u7834\uFF01";
          const p = Math.min(1, (t - 0.12) / 0.25);
          bannerScale = p < 1 ? 0.6 + Math.sin(p * Math.PI * 0.7) * 0.52 : 1;
          if (t > 1.8) bannerAlpha = Math.max(0, 1 - (t - 1.8) / 0.4);
        } else if (t >= 3.35 && t < 4.75) {
          label = "\u9632\u7EBF\u5927\u6377 \xB7 \u80DC\u5229\uFF01";
          bannerColor = "#4ade80";
          const p = Math.min(1, (t - 3.35) / 0.28);
          bannerScale = p < 1 ? 0.5 + Math.sin(p * Math.PI * 0.72) * 0.62 : 1;
          if (t > 4.45) bannerAlpha = Math.max(0, 1 - (t - 4.45) / 0.3);
        }
        if (label) {
          ctx.save();
          ctx.translate(WORLD_W / 2, 345);
          ctx.scale(bannerScale, bannerScale);
          ctx.globalAlpha = bannerAlpha;
          drawOutlinedText(ctx, label, 0, 0, {
            font: `800 28px ${FONT_STACK}`,
            fill: bannerColor,
            stroke: "#0b0d14",
            lineWidth: 7
          });
          ctx.restore();
        }
      } else {
        let label = "";
        let bannerAlpha = 1;
        if (t >= 0.15 && t < 1.25) {
          label = "\u26A0 \u9632\u7EBF\u88AB\u653B\u7834\uFF01";
          bannerAlpha = 0.7 + Math.sin(t * 18) * 0.3;
        } else if (t >= 1.55 && t < 2.95) {
          label = "\u6218\u8F66\u635F\u6BC1 \xB7 \u7D27\u6025\u64A4\u79BB";
          bannerAlpha = Math.min(1, (t - 1.55) / 0.3) * (t > 2.65 ? (2.95 - t) / 0.3 : 1);
        }
        if (label) {
          ctx.save();
          ctx.translate(WORLD_W / 2, 370);
          ctx.globalAlpha = Math.max(0, bannerAlpha);
          drawOutlinedText(ctx, label, 0, 0, {
            font: `800 24px ${FONT_STACK}`,
            fill: "#fda4af",
            stroke: "#0b0d14",
            lineWidth: 7
          });
          ctx.restore();
        }
      }
    }
    if (mapCfg.id >= 2 && s.mech) {
      const nowMs = simNowMs;
      for (let i = 0; i < s.enemies.length; i++) {
        const e = s.enemies[i];
        const isBoss = e.kind === "boss" || e.kind === "miniboss";
        if (isBoss && !e.isPhantom && s.mech.bossShieldHp > 0) {
          const pulse = 0.55 + 0.25 * Math.sin(nowMs * 6e-3);
          ctx.save();
          ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(125, 211, 252, ${(pulse * 0.5).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (isBoss && !e.isPhantom && s.mech.reflectUntil > nowMs) {
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(nowMs * 2e-3);
          ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
          ctx.lineWidth = 3;
          for (let k = 0; k < 6; k++) {
            ctx.beginPath();
            ctx.arc(0, 0, e.radius + 16, k * Math.PI / 3, k * Math.PI / 3 + 0.34);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (e.isPhantom) {
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = "rgba(192, 132, 252, 0.8)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (!isBoss && (e.shieldHp || 0) > 0) {
          ctx.save();
          ctx.strokeStyle = "rgba(148, 163, 184, 0.9)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 6, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          ctx.restore();
        }
        if (!isBoss && e.burrowUntil && e.burrowUntil > nowMs) {
          ctx.save();
          ctx.strokeStyle = "rgba(167, 139, 250, 0.5)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(e.x, e.y + 14, e.radius * 1.2, e.radius * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (!isBoss && e.trait === "exploder" && e.y > BARRICADE_Y - 150) {
          const blink = 0.5 + 0.5 * Math.sin(nowMs * 0.03);
          ctx.save();
          ctx.fillStyle = `rgba(251, 146, 60, ${(0.35 + blink * 0.5).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y - e.radius, 4 + blink * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (e.isTotem) {
          const ph = e.healPhase || 0;
          const pulse = 0.6 + 0.3 * Math.sin(ph * 5);
          ctx.save();
          ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 3;
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 6 + k * 6, ph * 1.5 + k * 2, ph * 1.5 + k * 2 + 1.5);
            ctx.stroke();
          }
          const cp = e.channelProgress || 0;
          if (cp > 0) {
            ctx.strokeStyle = "#86efac";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 4, -Math.PI / 2, -Math.PI / 2 + cp * Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = "#86efac";
          for (let k = 0; k < 2; k++) {
            const fy = e.y - (ph * 40 + k * 30) % 60;
            ctx.fillRect(e.x - 2, fy - 6, 4, 12);
            ctx.fillRect(e.x - 6, fy - 2, 12, 4);
          }
          ctx.restore();
        }
        if (e.isRusher) {
          ctx.save();
          ctx.strokeStyle = "rgba(251, 146, 60, 0.7)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.x - 7, e.y - e.radius);
          ctx.lineTo(e.x - 7, e.y - e.radius - 18);
          ctx.moveTo(e.x + 7, e.y - e.radius);
          ctx.lineTo(e.x + 7, e.y - e.radius - 18);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (s.mech.laserPhase && s.mech.laserPhase !== "idle") {
        const m = s.mech;
        const beamTop = -WORLD_H;
        const beamH = WORLD_H * 3;
        const beamBottom = beamTop + beamH;
        ctx.save();
        if (m.laserPhase === "warn") {
          const blink = 0.35 + 0.35 * Math.sin(nowMs * 0.018);
          const grad = ctx.createLinearGradient(m.laserX - 26, 0, m.laserX + 26, 0);
          grad.addColorStop(0, "rgba(239, 68, 68, 0)");
          grad.addColorStop(0.5, `rgba(239, 68, 68, ${blink.toFixed(2)})`);
          grad.addColorStop(1, "rgba(239, 68, 68, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(m.laserX - 26, beamTop, 52, beamH);
          ctx.strokeStyle = `rgba(254, 202, 202, ${(blink + 0.25).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(m.laserX, beamTop);
          ctx.lineTo(m.laserX, beamBottom);
          ctx.stroke();
        } else {
          const grad = ctx.createLinearGradient(m.laserX - 22, 0, m.laserX + 22, 0);
          grad.addColorStop(0, "rgba(239, 68, 68, 0)");
          grad.addColorStop(0.5, "rgba(254, 226, 226, 0.95)");
          grad.addColorStop(1, "rgba(239, 68, 68, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(m.laserX - 22, beamTop, 44, beamH);
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(m.laserX - 3, beamTop, 6, beamH);
        }
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.restore();
  }
  function renderBattleHud(arena, ctx, W, H, safeTop, safeBottom, hits) {
    hits.clear();
    const topY = Math.max(12, safeTop);
    const botBase = H - Math.max(12, safeBottom);
    const { stage, mapCfg } = arena;
    ctx.save();
    ctx.fillStyle = "rgba(51, 65, 85, 0.92)";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(12, topY, 44, 44, 12);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, arena.paused ? "play" : "pause", 34, topY + 22, 20, "#ffffff", 2.2);
    ctx.restore();
    hits.add(12, topY, 44, 44, () => {
      soundFX.playClick();
      arena.togglePause();
    });
    {
      const stageStr = `\u7B2C${stage.globalStage}\u5173${stage.isMajorBoss ? " \xB7 \u5927Boss" : ""}`;
      const coinStr = String(arena.coinsEarned);
      ctx.font = `800 12px ${FONT_STACK}`;
      const stageTextW = ctx.measureText(stageStr).width;
      ctx.font = `800 12px ${FONT_NUM}`;
      const coinTextW = ctx.measureText(coinStr).width;
      const overdriveStr = arena.overdriveSec > 0 ? `\u72C2\u66B4${arena.overdriveSec}s` : "";
      const overdriveW = overdriveStr ? ctx.measureText(overdriveStr).width : 0;
      const contentW = 14 + stageTextW + 12 + 16 + 4 + coinTextW + (overdriveStr ? 12 + overdriveW : 0) + 14;
      const pillW = Math.min(W - 112, contentW);
      const pillH = 30;
      const pillX = (W - pillW) / 2;
      ctx.fillStyle = "rgba(2, 6, 23, 0.75)";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pillX, topY + 4, pillW, pillH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = "#67e8f9";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const stageTextX = pillX + 14;
      ctx.fillText(stageStr, stageTextX, topY + 19);
      const coinIconCx = stageTextX + stageTextW + 12 + 8;
      drawResourceIcon(ctx, "coin", coinIconCx, topY + 19, 16);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = "#fcd34d";
      ctx.textAlign = "left";
      ctx.fillText(coinStr, coinIconCx + 12, topY + 19.5);
      if (overdriveStr) {
        ctx.font = `800 11px ${FONT_NUM}`;
        ctx.fillStyle = "#fda4af";
        ctx.textAlign = "left";
        ctx.fillText(overdriveStr, pillX + pillW - 14 - overdriveW, topY + 19.5);
      }
    }
    {
      ctx.textAlign = "center";
      const rightX = W - 12;
      const tutUi = getTutorialUiFlags(arena.save && arena.save.tutorialStep);
      const stX = rightX - 48;
      const stY = topY + (safeTop > 40 ? 24 : 52);
      const stW = 48;
      const stH = 42;
      if (tutUi.showBattleStatsBtn) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(stX, stY, stW, stH, 11);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, "chart", stX + stW / 2, stY + 14, 16, "#67e8f9", 2);
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText("\u7EDF\u8BA1", stX + stW / 2, stY + 32);
        hits.add(stX, stY, stW, stH, () => {
          soundFX.playClick();
          arena.showStats = !arena.showStats;
        });
      }
      const sqStartY = tutUi.showBattleStatsBtn ? stY + stH + 10 : stY;
      const loadout = arena.equippedLoadout || [];
      const slotCount = Math.max(1, arena.maxLoadoutSlots || 2);
      for (let i = 0; i < slotCount; i++) {
        const sy = sqStartY + i * 50;
        const sx = rightX - 44;
        const heroId = loadout[i];
        if (heroId && HEROES[heroId]) {
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx, sy, 44, 44, 11);
          ctx.fill();
          ctx.stroke();
          drawHeroIcon(ctx, heroId, sx + 22, sy + 22, 30);
          ctx.font = `800 8px ${FONT_NUM}`;
          const badgeText = `${i + 1}\u53F7`;
          const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 8 + 2;
          const badgeH = 12;
          const badgeX = sx + 22 - badgeW / 2;
          const badgeY = sy + 36;
          ctx.fillStyle = "#10b981";
          ctx.strokeStyle = "#020617";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#020617";
          ctx.fillText(badgeText, sx + 22, badgeY + badgeH / 2);
        } else {
          ctx.fillStyle = "rgba(15, 23, 42, 0.6)";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.roundRect(sx, sy, 44, 44, 11);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = `700 9px ${FONT_STACK}`;
          ctx.fillStyle = "#94a3b8";
          ctx.fillText("\u7A7A\u4F4D", sx + 22, sy + 22);
        }
      }
      ctx.textAlign = "left";
    }
    {
      const hpW = 178;
      const hpH = 38;
      const hpX = 12;
      const hpY = botBase - hpH;
      ctx.fillStyle = "rgba(2, 6, 23, 0.7)";
      ctx.strokeStyle = "rgba(51, 65, 85, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(hpX, hpY, hpW, hpH, 11);
      ctx.fill();
      ctx.stroke();
      const filledHearts = Math.ceil(arena.barricadeHp / Math.max(1, arena.maxBarricadeHp) * 5);
      for (let i = 0; i < 5; i++) {
        const hCx = hpX + 16 + i * 18;
        const hCy = hpY + 13;
        drawVectorIcon(
          ctx,
          "heart",
          hCx,
          hCy,
          i < filledHearts ? 16 : 14,
          i < filledHearts ? "#f43f5e" : "#334155",
          2
        );
      }
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(`${arena.barricadeHp}/${arena.maxBarricadeHp}`, hpX + hpW - 10, hpY + 13);
      const ratio = Math.max(0, Math.min(1, arena.barricadeHp / Math.max(1, arena.maxBarricadeHp)));
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(hpX + 10, hpY + 25, hpW - 20, 6, 3);
      ctx.fill();
      if (ratio > 0) {
        ctx.fillStyle = makeLinearGradient(ctx, hpX + 10, hpY, hpX + hpW - 10, hpY, [
          [0, "#f43f5e"],
          [1, "#34d399"]
        ]);
        ctx.beginPath();
        ctx.roundRect(hpX + 10, hpY + 25, (hpW - 20) * ratio, 6, 3);
        ctx.fill();
      }
    }
    if (arena.bannerNotice && !arena.bossWarningActive) {
      const bw = Math.min(W - 36, Math.max(200, arena.bannerNotice.length * 14 + 36));
      const bh = 38;
      const bx = (W - bw) / 2;
      const by = topY + 98;
      ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = "#fcd34d";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(arena.bannerNotice, W / 2, by + bh / 2);
    }
    if (arena.bossWarningActive && !arena.endResult) {
      const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.012);
      ctx.save();
      const vignette = ctx.createRadialGradient(
        W * 0.5,
        H * 0.45,
        Math.min(W, H) * 0.28,
        W * 0.5,
        H * 0.45,
        Math.max(W, H) * 0.72
      );
      vignette.addColorStop(0, "rgba(220, 38, 38, 0)");
      vignette.addColorStop(1, `rgba(220, 38, 38, ${(0.24 + pulse * 0.24).toFixed(2)})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);
      const warnArt = getSprite("boss_warning_art") || getImage(GAME_IMAGES2.bossWarningArt);
      if (warnArt) {
        const iw = warnArt.naturalWidth || warnArt.width || 640;
        const ih = warnArt.naturalHeight || warnArt.height || 360;
        const targetW = Math.min(330, W * 0.84) * (0.97 + pulse * 0.06);
        const targetH = targetW * (ih / Math.max(1, iw));
        ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(warnArt, (W - targetW) / 2, H * 0.21, targetW, targetH);
      }
      ctx.restore();
    }
    if (arena.showStats) {
      const dw = 224;
      const rows = arena.damageStats || [];
      const dh = Math.max(90, 50 + rows.length * 36);
      const dx = W - 70 - dw;
      const dy = topY + 56;
      ctx.fillStyle = "rgba(255, 248, 234, 0.96)";
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, dh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = "#4a2b13";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("\u5B9E\u65F6\u4F24\u5BB3\u7EDF\u8BA1", dx + 12, dy + 18);
      ctx.font = `800 10px ${FONT_NUM}`;
      ctx.fillStyle = "#c2410c";
      ctx.fillText(`${arena.liveDps.toLocaleString()}/s`, dx + 92, dy + 18);
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = "#7c4d25";
      ctx.textAlign = "right";
      ctx.fillText("\u5173\u95ED", dx + dw - 12, dy + 18);
      hits.add(dx + dw - 48, dy, 48, 32, () => {
        arena.showStats = false;
      });
      ctx.strokeStyle = "#dfc39b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dx + 12, dy + 32);
      ctx.lineTo(dx + dw - 12, dy + 32);
      ctx.stroke();
      const maxDmg = Math.max(1, ...rows.map((r) => r.damage));
      rows.forEach((st, idx) => {
        const ry = dy + 44 + idx * 34;
        ctx.font = `700 11px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "left";
        ctx.fillText(HEROES[st.heroId] && HEROES[st.heroId].name || st.heroId, dx + 12, ry);
        ctx.font = `800 11px ${FONT_NUM}`;
        ctx.fillStyle = "#c2410c";
        ctx.textAlign = "right";
        ctx.fillText(`${st.damage.toLocaleString()} \xB7 ${(st.dps || 0).toLocaleString()}/s`, dx + dw - 12, ry);
        ctx.fillStyle = "#faeed6";
        ctx.strokeStyle = "#dfc39b";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(dx + 12, ry + 9, dw - 24, 7, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        const fw = Math.round((dw - 24) * st.damage / maxDmg);
        if (fw > 0) {
          ctx.beginPath();
          ctx.roundRect(dx + 12, ry + 9, fw, 7, 3.5);
          ctx.fill();
        }
      });
    }
    if (arena.paused && !arena.endResult) {
      ctx.fillStyle = "rgba(36, 21, 12, 0.7)";
      ctx.fillRect(0, 0, W, H);
      hits.add(0, 0, W, H, () => {
      });
      const { mx, my, mw, mh } = computeModalBox(W, H, 312, 252, {
        minMarginX: 16,
        minTop: topY,
        maxBot: botBase
      });
      ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
      ctx.beginPath();
      ctx.roundRect(mx, my + 5, mw, mh, 18);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(mx, my, mw, mh, 18);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 20px ${FONT_STACK}`;
      ctx.fillStyle = "#4a2b13";
      ctx.textAlign = "center";
      ctx.fillText("\u6218\u6597\u5DF2\u6682\u505C", W / 2, my + 32);
      ctx.font = `700 12px ${FONT_NUM}`;
      ctx.fillStyle = "#7c4d25";
      const infoStr = `\u7B2C ${stage.globalStage} \u5173 \xB7 \u8FDB\u5EA6 ${arena.progressPct}% \xB7 \u9632\u7EBF\u8010\u4E45 ${arena.barricadeHp}/${arena.maxBarricadeHp}`;
      const infoLines = wrapLines(ctx, infoStr, mw - 44);
      infoLines.forEach((ln, i) => ctx.fillText(ln, W / 2, my + 58 + i * 15));
      const btns = [
        { label: "\u7EE7\u7EED\u6218\u6597", icon: "play", top: "#fbbf24", bot: "#f59e0b", text: "#2b180c", border: "#3d2312", act: () => arena.togglePause() },
        { label: "\u91CD\u65B0\u5F00\u59CB", icon: "rotateCcw", top: "#4a2b13", bot: "#5e381b", text: "#fef3c7", border: "#3d2312", act: () => arena.initSimulation() },
        { label: "\u64A4\u9000\u8FD4\u56DE\u4E3B\u754C\u9762", icon: "home", top: "#881337", bot: "#9f1239", text: "#ffe4e6", border: "#3d2312", act: () => arena.onExitToLobby() }
      ];
      btns.forEach((b, idx) => {
        const by = my + 92 + idx * 48;
        draw3DButton(ctx, mx + 20, by, mw - 40, 40, {
          radius: 12,
          topColor: b.top,
          bottomColor: b.bot,
          borderColor: b.border,
          borderWidth: 2,
          lipDepth: 3
        });
        drawVectorIcon(ctx, b.icon, W / 2 - 52, by + 20, 16, b.text, 2.2);
        ctx.font = `800 14px ${FONT_STACK}`;
        ctx.fillStyle = b.text;
        ctx.textAlign = "center";
        ctx.fillText(b.label, W / 2 + 8, by + 20.5);
        hits.add(mx + 20, by, mw - 40, 40, () => {
          soundFX.playClick();
          b.act();
        });
      });
    }
    if (arena.endResult) {
      const res = arena.endResult;
      if (arena._lastEndResult !== res) {
        arena._lastEndResult = res;
        arena.settlementScroll = { offset: 0, maxScroll: 0 };
      }
      if (!arena.settlementScroll) {
        arena.settlementScroll = { offset: 0, maxScroll: 0 };
      }
      ctx.fillStyle = "rgba(36, 21, 12, 0.78)";
      ctx.fillRect(0, 0, W, H);
      hits.add(0, 0, W, H, () => {
      });
      const stats = arena.damageStats || [];
      const materialEntries = res.materialDrops ? ["green", "blue", "purple", "gold"].filter((t) => (res.materialDrops[t] || 0) > 0) : [];
      const weaponShardEntries = res.victory && res.shardDrops ? Object.entries(res.shardDrops).filter(([, amt]) => amt > 0) : [];
      const rescuedNpcEntries = res.rescuedNpcs || [];
      const npcShardEntries = res.npcShardDrops ? Object.entries(res.npcShardDrops).filter(([, amt]) => amt > 0) : [];
      const itemCount = materialEntries.length + weaponShardEntries.length + rescuedNpcEntries.length + npcShardEntries.length;
      const itemRows = itemCount > 0 ? Math.ceil(itemCount / 4) : 0;
      const itemBoxH = itemCount > 0 ? 36 + itemRows * 60 : 0;
      const desiredH = 268 + stats.length * 22 + (itemBoxH > 0 ? itemBoxH + 10 : 0);
      const { mx, my, mw, mh } = computeModalBox(W, H, 326, desiredH, {
        minMarginX: 12,
        minTop: topY,
        maxBot: botBase
      });
      const cx = W / 2;
      ctx.fillStyle = "rgba(74, 43, 19, 0.55)";
      ctx.beginPath();
      ctx.roundRect(mx, my + 5, mw, mh, 18);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.strokeStyle = "#5c3618";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(mx, my, mw, mh, 18);
      ctx.fill();
      ctx.stroke();
      const headH = 70;
      ctx.fillStyle = res.victory ? "#3d2312" : "#431b1b";
      ctx.strokeStyle = res.victory ? "#8b5a2b" : "#8b3a3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(mx + 12, my + 12, mw - 24, headH, 12);
      ctx.fill();
      ctx.stroke();
      const badgeText = res.victory ? "\u80DC\u5229\u7ED3\u7B97" : "\u5931\u8D25\u7ED3\u7B97";
      ctx.font = `800 10px ${FONT_STACK}`;
      const badgeW = ctx.measureText(badgeText).width + 16;
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.roundRect(cx - badgeW / 2, my + 17, badgeW, 15, 5);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, cx, my + 24.5);
      ctx.font = `900 22px ${FONT_STACK}`;
      ctx.fillStyle = res.victory ? "#fcd34d" : "#fda4af";
      ctx.fillText(res.victory ? "\u9632\u7EBF\u5B88\u62A4\u6210\u529F\uFF01" : "\u9632\u7EBF\u88AB\u653B\u7834\u4E86", cx, my + 48);
      ctx.font = `600 10px ${FONT_NUM}`;
      ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
      const sub = `\u7B2C ${stage.globalStage} \u5173\uFF08${mapCfg.name}\uFF09\xB7 \u8FDB\u5EA6 ${res.progressPct}% \xB7 \u51FB\u9000 ${res.kills} \u602A`;
      const subLines = wrapLines(ctx, sub, mw - 40);
      ctx.fillText(subLines[0] || "", cx, my + 68);
      const rwY = my + 90;
      const rwW = (mw - 44) / 2;
      [
        { type: "coin", val: `+${res.coinsEarned}`, col: "#c2410c", x: mx + 14 },
        { type: "gem", val: `+${res.gemsEarned || 0}`, col: "#047857", x: mx + 14 + rwW + 8 }
      ].forEach((rw) => {
        ctx.fillStyle = "#faeed6";
        ctx.strokeStyle = "#dfc39b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(rw.x, rwY, rwW, 42, 12);
        ctx.fill();
        ctx.stroke();
        drawResourceIcon(ctx, rw.type, rw.x + rwW / 2 - 20, rwY + 21, 22);
        ctx.font = `800 16px ${FONT_NUM}`;
        ctx.fillStyle = rw.col;
        ctx.textAlign = "left";
        ctx.fillText(rw.val, rw.x + rwW / 2 - 2, rwY + 21.5);
      });
      const btnY = my + mh - 54;
      const scrollY = rwY + 50;
      const scrollH = Math.max(60, btnY - 10 - scrollY);
      const totalMiddleH = 20 + stats.length * 21 + (itemBoxH > 0 ? itemBoxH + 10 : 0);
      const scrollOff = totalMiddleH > scrollH ? arena.settlementScroll.offset : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(mx + 10, scrollY, mw - 20, scrollH);
      ctx.clip();
      let curY = scrollY + 6 - scrollOff;
      const dmgBoxH = 36 + stats.length * 22;
      ctx.fillStyle = "#fffdf7";
      ctx.strokeStyle = "#b78958";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mx + 14, curY, mw - 28, dmgBoxH, 12);
      ctx.fill();
      ctx.stroke();
      const dmgCardTop = curY;
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = "#4a2b13";
      ctx.textAlign = "left";
      ctx.fillText("\u6B66\u5668\u8F93\u51FA\u8D21\u732E", mx + 24, dmgCardTop + 23);
      stats.forEach((st, i) => {
        const lineY = dmgCardTop + 46 + i * 22;
        ctx.font = `700 12px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "left";
        ctx.fillText(HEROES[st.heroId] && HEROES[st.heroId].name || st.heroId, mx + 24, lineY);
        ctx.font = `800 12px ${FONT_NUM}`;
        ctx.fillStyle = "#c2410c";
        ctx.textAlign = "right";
        ctx.fillText(`${st.damage} \u4F24\u5BB3`, mx + mw - 24, lineY);
      });
      curY = dmgCardTop + dmgBoxH + 6;
      if (itemCount > 0) {
        ctx.fillStyle = "#fffdf7";
        ctx.strokeStyle = "#b78958";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mx + 14, curY, mw - 28, itemBoxH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = "#4a2b13";
        ctx.textAlign = "left";
        ctx.fillText("\u83B7\u5F97\u7269\u54C1", mx + 24, curY + 17);
        const rarityMap = { green: "common", blue: "uncommon", purple: "epic", gold: "rare" };
        const rarityBg = (rarity) => getRarityColors(rarity || "common", true);
        const cardSize = 52;
        const colGap = 8;
        const rowGap = 8;
        const cols = 4;
        const gridX = mx + 24;
        let idx = 0;
        const drawItemCard = (rarity, drawInner, tag, tagColor) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const bx = gridX + col * (cardSize + colGap);
          const by = curY + 33 + row * (cardSize + rowGap);
          const [topC, midC, botC] = rarityBg(rarity);
          const grad = ctx.createLinearGradient(bx, by, bx, by + cardSize);
          grad.addColorStop(0, topC);
          grad.addColorStop(0.5, midC);
          grad.addColorStop(1, botC);
          ctx.fillStyle = "#0b0d14";
          ctx.beginPath();
          ctx.roundRect(bx, by + 2, cardSize, cardSize, 12);
          ctx.fill();
          ctx.fillStyle = grad;
          ctx.strokeStyle = "#0b0d14";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(bx, by, cardSize, cardSize, 12);
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(bx + 2, by + 2, cardSize - 4, cardSize - 4, 10);
          ctx.clip();
          const hiGrad = ctx.createRadialGradient(
            bx + cardSize / 2,
            by + cardSize * 0.45,
            0,
            bx + cardSize / 2,
            by + cardSize * 0.45,
            cardSize * 0.5
          );
          hiGrad.addColorStop(0, "rgba(255,255,255,0.28)");
          hiGrad.addColorStop(0.68, "rgba(255,255,255,0)");
          hiGrad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = hiGrad;
          ctx.fillRect(bx, by, cardSize, cardSize);
          ctx.restore();
          drawInner(bx, by);
          if (tag) {
            ctx.font = `900 8px ${FONT_STACK}`;
            const tw = ctx.measureText(tag).width + 8;
            const tagY = by;
            const tagGrad = ctx.createLinearGradient(bx + cardSize - tw, tagY, bx + cardSize - tw, tagY + 13);
            tagGrad.addColorStop(0, "#fb7185");
            tagGrad.addColorStop(1, "#dc2626");
            ctx.fillStyle = tagGrad;
            ctx.beginPath();
            ctx.roundRect(bx + cardSize - tw, tagY, tw, 13, [0, 10, 0, 5]);
            ctx.fill();
            ctx.strokeStyle = "#0b0d14";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx + cardSize - tw, tagY + 13);
            ctx.lineTo(bx + cardSize, tagY + 13);
            ctx.moveTo(bx + cardSize - tw, tagY);
            ctx.lineTo(bx + cardSize - tw, tagY + 13);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(tag, bx + cardSize - tw / 2, tagY + 7);
            ctx.textBaseline = "alphabetic";
          }
          idx++;
        };
        const drawCountBadge = (bx, by, amt) => {
          ctx.save();
          ctx.font = `800 11px ${FONT_NUM}`;
          ctx.textAlign = "right";
          ctx.textBaseline = "alphabetic";
          ctx.lineJoin = "round";
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "#133942";
          ctx.strokeText(`\xD7${amt}`, bx + cardSize - 4, by + cardSize - 5);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(`\xD7${amt}`, bx + cardSize - 4, by + cardSize - 5);
          ctx.restore();
        };
        rescuedNpcEntries.forEach((npcId) => {
          const npc = NPCS[npcId];
          drawItemCard(
            npc && npc.rarity || "common",
            (bx, by) => drawNpcIcon(ctx, npcId, bx + cardSize / 2, by + cardSize / 2, 40),
            "NEW",
            "#e11d48"
          );
        });
        weaponShardEntries.forEach(([id, amt]) => {
          const hero = HEROES[id];
          drawItemCard(
            hero && hero.rarity || "common",
            (bx, by) => {
              drawHeroIcon(ctx, id, bx + cardSize / 2, by + cardSize / 2, 36);
              drawShardIcon(ctx, bx + 9, by + 9, 13);
              drawCountBadge(bx, by, amt);
            },
            null
          );
        });
        npcShardEntries.forEach(([npcId, amt]) => {
          const npc = NPCS[npcId];
          drawItemCard(
            npc && npc.rarity || "common",
            (bx, by) => {
              drawNpcIcon(ctx, npcId, bx + cardSize / 2, by + cardSize / 2, 40);
              drawShardIcon(ctx, bx + 9, by + 9, 13);
              drawCountBadge(bx, by, amt);
            },
            null
          );
        });
        materialEntries.forEach((tier) => {
          const amt = res.materialDrops[tier] || 0;
          drawItemCard(
            rarityMap[tier] || "common",
            (bx, by) => {
              drawMaterialIcon(ctx, tier, bx + cardSize / 2, by + cardSize / 2, 34);
              drawCountBadge(bx, by, amt);
            },
            null
          );
        });
        curY += itemBoxH + 10;
      }
      ctx.restore();
      if (totalMiddleH > scrollH) {
        hits.addScroll(mx + 10, scrollY, mw - 20, scrollH, arena.settlementScroll, totalMiddleH - scrollH);
      }
      const tutStep = arena.save && arena.save.tutorialStep || "DONE";
      const isTutPost1 = tutStep === "POST_1_RESCUE_COMIC" || tutStep === "STAGE_1" && res.victory;
      const isTutPost2 = tutStep === "HOMELAND_2" || tutStep === "STAGE_2" && res.victory;
      const isTutEarlyDefeat = (tutStep === "STAGE_1" || tutStep === "STAGE_2") && !res.victory;
      const isTutPost3Loss = tutStep === "HOMELAND_3_ENCOURAGE" || tutStep === "STAGE_3_LOSS" && !res.victory;
      const hasEscort = res.rescuedNpcs && res.rescuedNpcs.length > 0 || arena.save && arena.save.pendingNpcWelcomes && arena.save.pendingNpcWelcomes.length > 0 || arena.save && arena.save.pendingFeatureUnlocks && arena.save.pendingFeatureUnlocks.length > 0;
      if (isTutPost1 || isTutPost2 || isTutEarlyDefeat || isTutPost3Loss || hasEscort) {
        const fullW = mw - 40;
        const singleLabel = isTutPost1 ? "\u56DE\u5230\u5BB6\u56ED\uFF08\u7EE7\u7EED\u5267\u60C5\uFF09" : isTutPost2 ? "\u56DE\u5230\u5BB6\u56ED\u5C0F\u9547" : isTutEarlyDefeat ? "\u56DE\u5230\u5BB6\u56ED" : isTutPost3Loss ? "\u56DE\u9547\u91CD\u6574\u9632\u7EBF" : "\u62A4\u9001\u65B0\u4F19\u4F34\u56DE\u9547";
        const guideArrowLabel = isTutPost1 ? "\u80DC\u5229\uFF01\u70B9\u51FB\u6309\u94AE\u56DE\u5230\u5BB6\u56ED" : isTutPost2 ? "\u80DC\u5229\uFF01\u70B9\u51FB\u6309\u94AE\u56DE\u5230\u5BB6\u56ED" : isTutEarlyDefeat ? "\u522B\u7070\u5FC3\uFF01\u70B9\u51FB\u6309\u94AE\u56DE\u5230\u5BB6\u56ED" : isTutPost3Loss ? "\u70B9\u51FB\u6309\u94AE\u56DE\u5230\u5BB6\u56ED\u91CD\u6574\u9632\u7EBF" : null;
        const useGreen = isTutPost2 || !isTutPost1 && !isTutEarlyDefeat && !isTutPost3Loss && hasEscort;
        if (guideArrowLabel) {
          ctx.save();
          ctx.strokeStyle = isTutPost2 ? "#6ee7b7" : "#fcd34d";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(mx + 18, btnY - 2, fullW + 4, 44, 14);
          ctx.stroke();
          ctx.restore();
        }
        draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
          radius: 12,
          topColor: useGreen ? "#4ade80" : "#fbbf24",
          bottomColor: useGreen ? "#16a34a" : isTutPost3Loss ? "#ea580c" : "#f59e0b",
          borderColor: "#3d2312",
          borderWidth: 2,
          lipDepth: 3
        });
        ctx.font = `800 14px ${FONT_STACK}`;
        ctx.fillStyle = useGreen ? "#ffffff" : "#2b180c";
        ctx.textAlign = "center";
        ctx.fillText(singleLabel, mx + 20 + fullW / 2, btnY + 20);
        if (guideArrowLabel) {
          drawTutorialGuideArrow(ctx, mx + 20 + fullW / 2, btnY - 4, guideArrowLabel, Date.now() / 1e3, {
            maxW: W,
            bgColor: isTutPost2 ? "#6ee7b7" : "#fde047",
            textColor: isTutPost2 ? "#052e16" : "#0b0d14"
          });
        }
        hits.add(mx + 20, btnY, fullW, 40, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      } else {
        const btnW = (mw - 48) / 2;
        const isNext = res.victory && arena.mode === "normal" && stage.globalStage < 30;
        draw3DButton(ctx, mx + 20, btnY, btnW, 40, {
          radius: 12,
          topColor: "#fbbf24",
          bottomColor: "#f59e0b",
          borderColor: "#3d2312",
          borderWidth: 2,
          lipDepth: 3
        });
        ctx.font = `800 14px ${FONT_STACK}`;
        ctx.fillStyle = "#2b180c";
        ctx.textAlign = "center";
        ctx.fillText(isNext ? "\u4E0B\u4E00\u5173" : "\u518D\u6765\u4E00\u5C40", mx + 20 + btnW / 2, btnY + 20);
        hits.add(mx + 20, btnY, btnW, 40, () => {
          soundFX.playClick();
          if (isNext) arena.onNextStage(stage.globalStage + 1);
          else arena.initSimulation();
        });
        draw3DButton(ctx, mx + 20 + btnW + 8, btnY, btnW, 40, {
          radius: 12,
          topColor: "#6b4423",
          bottomColor: "#4a2b13",
          borderColor: "#3d2312",
          borderWidth: 2,
          lipDepth: 3
        });
        ctx.font = `700 14px ${FONT_STACK}`;
        ctx.fillStyle = "#fef3c7";
        ctx.fillText("\u8FD4\u56DE\u4E3B\u754C\u9762", mx + 20 + btnW + 8 + btnW / 2, btnY + 20);
        hits.add(mx + 20 + btnW + 8, btnY, btnW, 40, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      }
    }
  }

  // src/unified/screens/battleArena.js
  function pickMinionTrait(mech) {
    if (!mech) return void 0;
    switch (mech.minionMechanic) {
      case "exploder":
      case "burrower":
      case "splitter":
      case "armor":
        return mech.minionMechanic;
      case "mixed": {
        const pool = ["exploder", "burrower", "splitter", "armor"];
        return pool[Math.floor(Math.random() * pool.length)];
      }
      default:
        return void 0;
    }
  }
  function traitShieldHp(trait, maxHp) {
    return trait === "armor" ? Math.round(maxHp * 1.2) : void 0;
  }
  function stageModifiers(mech) {
    const m = mech && mech.stageModifier;
    return {
      speed: m === "swift" ? 1.25 : 1,
      hp: m === "armored" ? 1.3 : 1,
      count: m === "swarm" ? 1.35 : m === "elite" ? 1.15 : 1,
      bossLead: m === "bossrush" ? 6 : 0
    };
  }
  function getBossVillagerSolidObstacle(bv) {
    if (!bv || bv.phase === "running" || bv.phase === "rescued") return null;
    return { x: bv.targetX, y: bv.targetY, halfW: 42, halfH: 42 };
  }
  function separateCrates(crates) {
    for (let pass = 0; pass < 3; pass++) {
      let changed = false;
      for (let i = 0; i < crates.length; i++) {
        for (let j = i + 1; j < crates.length; j++) {
          const a = crates[i];
          const b = crates[j];
          if (Math.abs(a.x - b.x) >= (a.w + b.w) * 0.5 - 4) continue;
          const minGap = (a.h + b.h) * 0.5 + 2;
          const dy = b.y - a.y;
          if (Math.abs(dy) >= minGap) continue;
          if (dy >= 0) {
            a.y = b.y - minGap;
          } else {
            b.y = a.y - minGap;
          }
          changed = true;
        }
      }
      if (!changed) break;
    }
  }
  function pushEnemyOutOfSolidObstacle(e, box, laneMin, laneMax, slowFactor, dt) {
    const top = box.y - box.halfH;
    const bot = box.y + box.halfH;
    if (e.y < bot && top - e.y < e.radius + 52 && Math.abs(e.x - box.x) < box.halfW + e.radius + 8) {
      const leftRoom = box.x - box.halfW - e.radius - 2 >= laneMin;
      const rightRoom = box.x + box.halfW + e.radius + 2 <= laneMax;
      let dir = e.x < box.x ? -1 : 1;
      if (dir === -1 && !leftRoom && rightRoom) dir = 1;
      if (dir === 1 && !rightRoom && leftRoom) dir = -1;
      e.x += dir * 95 * slowFactor * dt;
    }
    const closestX = Math.max(box.x - box.halfW, Math.min(box.x + box.halfW, e.x));
    const closestY = Math.max(top, Math.min(bot, e.y));
    const dx = e.x - closestX;
    const dy = e.y - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < e.radius * e.radius) {
      const dist = Math.sqrt(distSq);
      if (dist < 1e-3) {
        e.y = top - e.radius;
      } else {
        const overlap = e.radius - dist;
        e.x += dx / dist * overlap;
        e.y += dy / dist * overlap;
      }
    }
  }
  var BattleArena = class {
    constructor(save, mode, onFinish, onNextStage, onExitToLobby) {
      this.save = save;
      this.mode = mode || "normal";
      this.onFinish = onFinish;
      this.onNextStage = onNextStage;
      this.onExitToLobby = onExitToLobby;
      this.lockedStageNum = save.selectedStage || 1;
      this.stage = STAGES.find((s) => s.globalStage === this.lockedStageNum) || STAGES[0];
      this.mapCfg = MAPS2.find((m) => m.id === this.stage.mapId) || MAPS2[0];
      const hid = save.activeHeroClass || "gun";
      const hLv = save.heroCharacterLevels && save.heroCharacterLevels[hid] || 1;
      const hBt = save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[hid] || 0;
      this.maxBarricadeHp = 1e3 + getHeroAffixEffects(hid, hLv, hBt).maxHpBonus;
      this.bgReady = Boolean(getImage(this.mapCfg.battleBg));
      if (!this.bgReady) {
        preloadAsset(this.mapCfg.battleBg).then(() => {
          this.bgReady = true;
        });
      }
      preloadBiomeSprites(this.mapCfg.bossType);
      this.paused = false;
      this.showStats = false;
      this.barricadeHp = this.maxBarricadeHp;
      this.progressPct = 0;
      this.coinsEarned = 0;
      this.activeSquad = [getHeroDefaultWeapon(save.activeHeroClass || "gun")];
      this.equippedLoadout = [];
      this.maxLoadoutSlots = getHeroMaxSlotCount(save);
      this.overdriveSec = 0;
      this.liveDps = 0;
      this.damageStats = [];
      this.endResult = null;
      this.bossWarningActive = false;
      this.bannerNotice = this.mode === "dungeon" ? `\u9996\u9886\u60AC\u8D4F\u8BD5\u70BC \xB7 ${this.stage.bossName}` : `\u7B2C ${this.stage.globalStage} \u5173 (${this.stage.mapId}-${this.stage.stageInMap}) \xB7 ${this.stage.isMajorBoss ? "\u5927Boss\u51B3\u6218" : "\u524D\u54E8\u7A81\u56F4"}`;
      this.bannerTimer = 2.4;
      this.simNowMs = 0;
      this.hudTick = 0;
      this.viewportW = WORLD_W;
      this.viewportH = 780;
      this.sim = null;
      this.initSimulation();
    }
    setViewport(W, H) {
      this.viewportW = W || WORLD_W;
      this.viewportH = H || 780;
      if (this.sim) {
        const tr = getBattleTransform(this.viewportW, this.viewportH);
        this.sim.topOverflow = tr.topOverflow;
        this.sim.bottomOverflow = tr.bottomOverflow;
      }
    }
    togglePause() {
      if (this.endResult) return;
      this.paused = !this.paused;
      if (this.sim) {
        this.sim.paused = this.paused;
      }
      soundFX.setBgmDucked(this.paused);
    }
    setPaused(val) {
      if (this.endResult) return;
      this.paused = Boolean(val);
      if (this.sim) {
        this.sim.paused = this.paused;
      }
      soundFX.setBgmDucked(this.paused);
    }
    initSimulation() {
      soundFX.setBgmDucked(false);
      const curSave = this.save;
      const activeHeroId = curSave.activeHeroClass || "gun";
      const heroLv = curSave.heroCharacterLevels && curSave.heroCharacterLevels[activeHeroId] || 1;
      const heroBt = curSave.heroCharacterBreakthroughs && curSave.heroCharacterBreakthroughs[activeHeroId] || 0;
      const affixFx = getHeroAffixEffects(activeHeroId, heroLv, heroBt);
      const defaultWeapon = getHeroDefaultWeapon(activeHeroId);
      const loadout = getHeroActiveLoadout(curSave);
      const squad = [defaultWeapon, ...loadout.filter((id) => id !== defaultWeapon)];
      this.activeSquad = [...squad];
      this.equippedLoadout = [...loadout.filter((id) => id !== defaultWeapon)];
      this.maxLoadoutSlots = getHeroMaxSlotCount(curSave);
      const isStage1Tutorial = this.stage.globalStage === 1 && (curSave.tutorialStep === "STAGE_1" || curSave.tutorialStep === "INTRO_COMIC");
      const isStage3LossTutorial = this.mode === "normal" && this.stage.globalStage === 3 && curSave.tutorialStep === "STAGE_3_LOSS";
      const duration = Math.max(
        20,
        (this.mode === "dungeon" ? 62 : isStage3LossTutorial ? 13 : this.stage.durationSec) - stageModifiers(this.stage.mechanic).bossLead
      );
      const initialModifiers = {
        damageMult: affixFx.damageMult,
        fireRateMult: affixFx.fireRateMult,
        extraStreams: affixFx.extraStreamsBonus,
        pierceCount: affixFx.pierceBonus,
        critChance: 0.08 + affixFx.critChanceBonus,
        critDamageMult: 1.75 + affixFx.critDamageBonus,
        crateDamageMult: affixFx.crateDamageMult,
        spreadShot: false
      };
      const s = {
        vehicleX: WORLD_W / 2,
        targetX: WORLD_W / 2,
        keys: { left: false, right: false },
        barricadeHp: this.maxBarricadeHp,
        maxBarricadeHp: this.maxBarricadeHp,
        elapsed: 0,
        battleActiveSec: 0,
        totalDuration: duration,
        bossWarningShown: false,
        bossWarningUntil: 0,
        bossSpawnAt: 0,
        bossSpawned: false,
        bossDefeated: false,
        kills: 0,
        coins: 0,
        overdriveUntil: 0,
        muzzleFlash: 0,
        screenShake: 0,
        squad,
        affixFx,
        heroLastFire: {},
        heroDamage: Object.fromEntries(squad.map((id) => [id, 0])),
        lastSampledHeroDamage: Object.fromEntries(squad.map((id) => [id, 0])),
        dpsSamples: [],
        heroKills: Object.fromEntries(squad.map((id) => [id, 0])),
        modifiers: initialModifiers,
        bullets: [],
        cudgels: [],
        tornados: [],
        beams: [],
        puddles: [],
        slashes: [],
        lightningArcs: [],
        judgements: [],
        enemies: [],
        crates: [],
        particles: [],
        floaters: [],
        nextId: 1,
        waveTimer: 0.5,
        bossSummonTimer: 4.5,
        crateTimer: 1,
        rescueSpawnedCount: 0,
        spawnedRescueNpcs: [],
        rescuedNpcs: [],
        npcShardDrops: {},
        bossVillager: null,
        scriptedLossPhase: 0,
        scriptedLossTimer: 0,
        scriptedLossSlamIndex: 0,
        scriptedLossImmuneHintAt: 0,
        mech: {
          bossShieldHp: 0,
          bossShieldMax: 0,
          shieldSkillTimer: 9,
          reflectUntil: 0,
          reflectTimer: 7,
          phantomAlive: false,
          gauntletPhase: 0,
          lastPhaseAnnouncedAt: 0,
          modifierAnnounced: false,
          laserPhase: "idle",
          laserTimer: 0,
          laserX: 210,
          laserCycle: 6.5,
          rushCycle: 5,
          totemId: -1,
          totemTimer: 3
        },
        paused: false,
        ended: false,
        endingAnim: null,
        topOverflow: getBattleTransform(this.viewportW, this.viewportH).topOverflow,
        bottomOverflow: getBattleTransform(this.viewportW, this.viewportH).bottomOverflow
      };
      const openRows = this.stage.globalStage <= 2 ? 2 : 3;
      const openSm = stageModifiers(this.stage.mechanic);
      for (let row = 0; row < openRows; row++) {
        for (let col = 0; col < 3; col++) {
          const species = row === 0 && col !== 1 ? "agile" : "primary";
          const hpVal = Math.round((species === "agile" ? 38 : 44) * this.stage.mobHpMult * openSm.hp);
          const openTrait = this.stage.globalStage >= 4 ? pickMinionTrait(this.stage.mechanic) : void 0;
          s.enemies.push({
            id: s.nextId++,
            kind: "puffer",
            species,
            lane: 0,
            x: LEFT_LANE_CENTER + (col - 1) * 42,
            y: 36 + row * 40,
            radius: 17,
            hp: hpVal,
            maxHp: hpVal,
            speed: (species === "agile" ? 42 : 36) * this.stage.mobSpeedMult * openSm.speed,
            hitFlash: 0,
            wobbleOffset: row * 0.7 + col * 0.5,
            coinValue: 4,
            age: 0,
            nextActionAt: 0,
            vx: 0,
            stepDustTimer: 0.25 + (row + col) * 0.14,
            trait: openTrait,
            shieldHp: traitShieldHp(openTrait, hpVal)
          });
        }
      }
      const recruitCandidate = !isStage1Tutorial ? loadout.find((id) => id !== defaultWeapon && HEROES[id]) || null : null;
      s.crates.push({
        id: s.nextId++,
        lane: 1,
        x: RIGHT_LANE_CENTER,
        y: 255,
        w: 68,
        h: 46,
        hp: Math.round(160 * this.stage.crateHpMult),
        maxHp: Math.round(160 * this.stage.crateHpMult),
        speed: 24,
        hitFlash: 0,
        isGolden: false,
        rewardType: "stream",
        badgeLabel: "\u5F39\u9053+1"
      });
      if (recruitCandidate) {
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 145,
          w: 72,
          h: 48,
          hp: Math.round(280 * this.stage.crateHpMult),
          maxHp: Math.round(280 * this.stage.crateHpMult),
          speed: 24,
          hitFlash: 0,
          isGolden: true,
          rewardHero: recruitCandidate,
          rewardType: "hero",
          badgeLabel: HEROES[recruitCandidate] && HEROES[recruitCandidate].name || recruitCandidate
        });
      } else {
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 145,
          w: 68,
          h: 46,
          hp: Math.round(170 * this.stage.crateHpMult),
          maxHp: Math.round(170 * this.stage.crateHpMult),
          speed: 24,
          hitFlash: 0,
          isGolden: false,
          rewardType: "damage",
          badgeLabel: "\u706B\u529B+12%"
        });
      }
      this.sim = s;
      this.simNowMs = 0;
      this.hudTick = 0;
      this.barricadeHp = this.maxBarricadeHp;
      this.progressPct = 0;
      this.coinsEarned = 0;
      this.activeSquad = [...squad];
      this.overdriveSec = 0;
      this.liveDps = 0;
      this.damageStats = [];
      this.endResult = null;
      this.bossWarningActive = false;
      this.paused = false;
      this.showStats = false;
    }
    handlePointerX(logicalX, viewportW = this.viewportW, viewportH = this.viewportH) {
      if (!this.sim || this.sim.paused || this.sim.endingAnim || this.endResult) return;
      const { scale, offsetX } = getBattleTransform(viewportW, viewportH);
      const relX = (logicalX - offsetX) / Math.max(1e-3, scale);
      this.sim.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, relX));
    }
    _addFloatingText(s, x, y, text, color, scale = 1) {
      if (s.floaters.length > 36) s.floaters.shift();
      s.floaters.push({ x, y, text, color, life: 0.72, scale });
    }
    _spawnParticles(s, x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 130;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 3 + Math.random() * 3.5
        });
      }
    }
    _finishBattle(s, victory) {
      if (s.ended) return;
      const pct = victory ? 100 : Math.min(99, Math.round(s.elapsed / s.totalDuration * 100));
      const curSave = this.save;
      const luckyCatBonus = s.squad.includes("luckycat") ? 1.2 : 1;
      const lootMult = luckyCatBonus * (s.affixFx && s.affixFx.lootMult || 1);
      const baseWinCoins = Math.round(this.stage.rewardCoins * (this.mode === "dungeon" ? 1.6 : 1));
      const totalCoins = Math.round(
        (victory ? s.coins + baseWinCoins : Math.round(s.coins * 0.65)) * lootMult
      );
      const gems = victory ? Math.round(this.stage.rewardGems * (this.mode === "dungeon" ? 1.4 : 1)) : 0;
      const shardDrops = {};
      if (victory) {
        const dropCount = (this.mode === "dungeon" ? 5 : 3) + this.stage.mapId;
        const equippableOwned = (curSave.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
        const pool = equippableOwned.length > 0 ? equippableOwned : ["flashlight", "sausage", "wukong", "pea"];
        for (let i = 0; i < dropCount; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          shardDrops[pick] = (shardDrops[pick] || 0) + 1;
        }
      }
      const rawMaterialDrops = getStageMaterialDrops(
        this.stage.globalStage,
        this.mode === "dungeon" ? "boss_dungeon" : "campaign",
        victory
      );
      const materialDrops = {};
      Object.keys(rawMaterialDrops).forEach((t) => {
        const amt = rawMaterialDrops[t];
        if (amt > 0) materialDrops[t] = Math.max(1, Math.round(amt * lootMult));
      });
      soundFX.setBgmDucked(true);
      if (victory) soundFX.playVictory();
      else soundFX.playDefeat();
      const summary = {
        victory,
        globalStage: this.stage.globalStage,
        progressPct: pct,
        coinsEarned: totalCoins,
        gemsEarned: gems,
        kills: s.kills,
        shardDrops: victory ? shardDrops : void 0,
        materialDrops: victory || Object.keys(materialDrops).length > 0 ? materialDrops : void 0,
        rescuedNpcs: s.rescuedNpcs && s.rescuedNpcs.length > 0 ? [...s.rescuedNpcs] : void 0,
        npcShardDrops: s.npcShardDrops && Object.keys(s.npcShardDrops).length > 0 ? { ...s.npcShardDrops } : void 0
      };
      this.endResult = summary;
      this.onFinish(summary);
    }
    _startBossDeathAnimation(s, boss) {
      if (s.endingAnim || s.ended) return;
      s.bossDefeated = true;
      s.screenShake = 14;
      soundFX.playExplosion(false);
      for (let i = 0; i < s.enemies.length; i++) {
        const mob = s.enemies[i];
        if (mob.id !== boss.id) {
          this._spawnParticles(s, mob.x, mob.y, "#fde047", 6);
        }
      }
      s.enemies = [];
      s.bullets = [];
      const debris = [];
      for (let i = 0; i < 10; i++) {
        const ang = Math.PI * 2 * i / 10 + Math.random() * 0.3;
        const spd = 90 + Math.random() * 140;
        debris.push({
          x: boss.x,
          y: boss.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 12,
          size: 6 + Math.random() * 5,
          color: i % 2 === 0 ? "#fde047" : "#fb7185",
          stroke: "#0f172a",
          life: 1.4,
          maxLife: 1.4,
          shape: "shard",
          gravity: 260
        });
      }
      s.endingAnim = {
        type: "boss_death",
        elapsed: 0,
        duration: 5,
        modalTriggerAt: 4.65,
        resultShown: false,
        bossX: boss.x,
        bossY: boss.y,
        bossRadius: boss.radius,
        bossIsMajor: boss.kind === "boss",
        beatIndex: 0,
        shockwaves: [
          {
            x: boss.x,
            y: boss.y,
            radius: 12,
            maxRadius: 150,
            life: 0.45,
            maxLife: 0.45,
            color: "#fde047",
            lineWidth: 6
          }
        ],
        debris,
        ejectedHeroes: [],
        flashAlpha: 0.72,
        flashColor: "#fffbeb",
        vignetteAlpha: 0
      };
    }
    _startPlayerDeathAnimation(s) {
      if (s.endingAnim || s.ended) return;
      s.barricadeHp = 0;
      this.barricadeHp = 0;
      s.screenShake = 16;
      s.bullets = [];
      soundFX.playExplosion(true);
      const debris = [];
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * (0.1 + Math.random() * 0.8);
        const spd = 80 + Math.random() * 170;
        debris.push({
          x: s.vehicleX + (Math.random() - 0.5) * 50,
          y: BARRICADE_Y + Math.random() * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          size: 5 + Math.random() * 5,
          color: i % 2 === 0 ? "#94a3b8" : "#b45309",
          stroke: "#0f172a",
          life: 1.8,
          maxLife: 1.8,
          shape: i % 3 === 0 ? "bolt" : "shard",
          gravity: 340,
          bounceY: VEHICLE_Y + 34
        });
      }
      s.endingAnim = {
        type: "player_death",
        elapsed: 0,
        duration: 3,
        modalTriggerAt: 3,
        resultShown: false,
        bossX: WORLD_W / 2,
        bossY: 160,
        bossRadius: 48,
        bossIsMajor: false,
        beatIndex: 0,
        shockwaves: [
          {
            x: s.vehicleX,
            y: BARRICADE_Y,
            radius: 14,
            maxRadius: 175,
            life: 0.5,
            maxLife: 0.5,
            color: "#ef4444",
            lineWidth: 6
          }
        ],
        debris,
        ejectedHeroes: [],
        flashAlpha: 0.62,
        flashColor: "#ef4444",
        vignetteAlpha: 0.15
      };
    }
    _updateEndingAnimation(s, dt) {
      const anim = s.endingAnim;
      if (!anim) return;
      anim.elapsed += dt;
      if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 22);
      if (anim.flashAlpha > 0) anim.flashAlpha = Math.max(0, anim.flashAlpha - dt * 1.9);
      s.particles = s.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      s.floaters = s.floaters.filter((f) => {
        f.y -= 34 * dt;
        f.life -= dt;
        return f.life > 0;
      });
      anim.shockwaves = anim.shockwaves.filter((sw) => {
        sw.life -= dt;
        const progress = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.radius = 10 + (sw.maxRadius - 10) * (1 - Math.pow(1 - progress, 2.2));
        return sw.life > 0;
      });
      anim.debris = anim.debris.filter((d) => {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += d.gravity * dt;
        d.rot += d.vRot * dt;
        if (d.bounceY && d.y > d.bounceY && d.vy > 0) {
          d.y = d.bounceY;
          d.vy = -d.vy * 0.42;
          d.vx *= 0.78;
        }
        d.life -= dt;
        return d.life > 0;
      });
      for (let i = 0; i < anim.ejectedHeroes.length; i++) {
        const eh = anim.ejectedHeroes[i];
        eh.age += dt;
        eh.x += eh.vx * dt;
        eh.y += eh.vy * dt;
        if (eh.age < 0.35) {
          eh.vy += 460 * dt;
        } else {
          eh.vy = Math.min(48, eh.vy + 140 * dt);
          eh.vx *= Math.pow(0.25, dt);
          eh.x += Math.sin(eh.age * 5.5) * 26 * dt;
        }
        eh.rot = Math.sin(eh.age * 5) * 0.22;
      }
      if (anim.type === "boss_death") {
        const t = anim.elapsed;
        if (t < 2.85) {
          anim.bossX += (WORLD_W / 2 - anim.bossX) * Math.min(1, dt * 3.2);
          anim.bossY += (205 - anim.bossY) * Math.min(1, dt * 3.2);
        }
        anim.vignetteAlpha = t < 3.12 ? Math.min(0.58, t * 0.32) : Math.max(0, 0.58 * (1 - (t - 3.12) / 1.2));
        const beatTimes = [0.42, 0.82, 1.22, 1.62, 1.98, 2.34, 2.66];
        while (anim.beatIndex < beatTimes.length && t >= beatTimes[anim.beatIndex]) {
          const bIdx = anim.beatIndex++;
          const ang = bIdx * 2.25 + 0.4;
          const dist = anim.bossRadius * (0.28 + bIdx % 3 * 0.22);
          const bx = anim.bossX + Math.cos(ang) * dist;
          const by = anim.bossY + Math.sin(ang) * dist;
          const ringColors = ["#fde047", "#fb7185", "#38bdf8", "#f97316"];
          const col = ringColors[bIdx % ringColors.length];
          soundFX.playExplosion(bIdx >= 4);
          s.screenShake = Math.max(s.screenShake, 7 + bIdx * 1.1);
          this._spawnParticles(s, bx, by, col, 14);
          anim.shockwaves.push({
            x: bx,
            y: by,
            radius: 8,
            maxRadius: 72 + bIdx * 8,
            life: 0.38,
            maxLife: 0.38,
            color: col,
            lineWidth: 4.5
          });
          for (let k = 0; k < 6; k++) {
            const sa = Math.random() * Math.PI * 2;
            const ss = 95 + Math.random() * 145;
            anim.debris.push({
              x: bx,
              y: by,
              vx: Math.cos(sa) * ss,
              vy: Math.sin(sa) * ss - 35,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 14,
              size: 5 + Math.random() * 4.5,
              color: k % 2 === 0 ? "#fde047" : col,
              stroke: "#0f172a",
              life: 1.1,
              maxLife: 1.1,
              shape: k % 3 === 0 ? "star" : "shard",
              gravity: 220
            });
          }
        }
        if (anim.beatIndex === 7 && t >= 2.85) {
          anim.beatIndex = 8;
          soundFX.playGateBuff();
          anim.shockwaves.push({
            x: anim.bossX,
            y: anim.bossY,
            radius: 10,
            maxRadius: 95,
            life: 0.26,
            maxLife: 0.26,
            color: "#e0f2fe",
            lineWidth: 5
          });
        }
        if (anim.beatIndex === 8 && t >= 3.12) {
          anim.beatIndex = 9;
          soundFX.playBossShatter();
          s.screenShake = 20;
          anim.flashAlpha = 0.92;
          anim.flashColor = "#ffffff";
          this._spawnParticles(s, anim.bossX, anim.bossY, "#fde047", 40);
          this._spawnParticles(s, anim.bossX, anim.bossY, "#f97316", 24);
          const superRings = [
            { maxRadius: 260, life: 0.72, color: "#ffffff", lineWidth: 9 },
            { maxRadius: 210, life: 0.62, color: "#fde047", lineWidth: 7 },
            { maxRadius: 150, life: 0.5, color: "#f97316", lineWidth: 5 }
          ];
          superRings.forEach((sr) => {
            anim.shockwaves.push({
              x: anim.bossX,
              y: anim.bossY,
              radius: 14,
              maxRadius: sr.maxRadius,
              life: sr.life,
              maxLife: sr.life,
              color: sr.color,
              lineWidth: sr.lineWidth
            });
          });
          for (let i = 0; i < 32; i++) {
            const ang = -Math.PI + Math.random() * Math.PI * 2;
            const spd = 80 + Math.random() * 210;
            const isCoin = i < 18;
            anim.debris.push({
              x: anim.bossX + (Math.random() - 0.5) * 28,
              y: anim.bossY + (Math.random() - 0.5) * 28,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 110,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 12,
              size: isCoin ? 8 : 6 + Math.random() * 4,
              color: isCoin ? "#facc15" : i % 2 === 0 ? "#fde047" : "#38bdf8",
              stroke: "#0f172a",
              life: 2.2,
              maxLife: 2.2,
              shape: isCoin ? "coin" : "star",
              gravity: 250,
              bounceY: VEHICLE_Y + 32
            });
          }
        }
        if (anim.beatIndex === 9 && t >= 3.85) {
          anim.beatIndex = 10;
          soundFX.playChestUnlock();
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y - 12,
            radius: 10,
            maxRadius: 120,
            life: 0.55,
            maxLife: 0.55,
            color: "#4ade80",
            lineWidth: 4
          });
          for (let i = 0; i < 16; i++) {
            const ang = -Math.PI * (0.15 + Math.random() * 0.7);
            const spd = 120 + Math.random() * 140;
            anim.debris.push({
              x: s.vehicleX + (Math.random() - 0.5) * 32,
              y: VEHICLE_Y - 24,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 10,
              size: 6.5,
              color: i % 2 === 0 ? "#fde047" : "#4ade80",
              stroke: "#0f172a",
              life: 1.6,
              maxLife: 1.6,
              shape: "star",
              gravity: 220
            });
          }
        }
        if (t >= 2.95 && s.bossVillager && s.bossVillager.phase !== "rescued") {
          const bv = s.bossVillager;
          bv.phase = "rescued";
          bv.shatterProgress = 0;
          soundFX.playChestUnlock();
          this._spawnParticles(s, bv.x, bv.y, "#4ade80", 24);
          this._spawnParticles(s, bv.x, bv.y, "#fbbf24", 16);
          anim.shockwaves.push({
            x: bv.x,
            y: bv.y,
            radius: 10,
            maxRadius: 96,
            life: 0.45,
            maxLife: 0.45,
            color: "#4ade80",
            lineWidth: 4.5
          });
          if (!bv.rescueGranted) {
            bv.rescueGranted = true;
            const npcId = bv.npcId;
            const npcCfg = NPCS[npcId];
            const alreadyOwned = (this.save.unlockedNpcs || []).includes(npcId) || s.rescuedNpcs.includes(npcId);
            if (!alreadyOwned) {
              s.rescuedNpcs.push(npcId);
              s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 100);
              this._addFloatingText(
                s,
                bv.x,
                bv.y - 38,
                `\u6210\u529F\u8425\u6551 ${npcCfg && npcCfg.name || "\u6751\u6C11"}\uFF01`,
                "#4ade80",
                1.3
              );
            } else {
              const shardGain = this.stage.isMajorBoss ? 3 : 2;
              s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
              this._addFloatingText(
                s,
                bv.x,
                bv.y - 38,
                `${npcCfg && npcCfg.name || "\u6751\u6C11"} \u788E\u7247 +${shardGain}\uFF01`,
                "#38bdf8",
                1.2
              );
            }
          }
        }
        if (s.bossVillager) {
          const bv = s.bossVillager;
          if (bv.phase === "rescued") {
            bv.shatterProgress = Math.min(1, bv.shatterProgress + dt * 2.1);
          }
          if (bv.dustPuffs) {
            for (let i = bv.dustPuffs.length - 1; i >= 0; i--) {
              const dp = bv.dustPuffs[i];
              dp.life -= dt;
              if (dp.life <= 0) {
                bv.dustPuffs.splice(i, 1);
                continue;
              }
              dp.x += dp.vx * dt;
              dp.y += dp.vy * dt;
              dp.vx *= Math.pow(0.12, dt);
              dp.vy *= Math.pow(0.28, dt);
              const p = 1 - dp.life / dp.maxLife;
              dp.r = dp.r + (dp.maxR - dp.r) * Math.min(1, dt * 6 * (0.4 + p));
            }
          }
          if (bv.groundRings) {
            for (let i = bv.groundRings.length - 1; i >= 0; i--) {
              const gr = bv.groundRings[i];
              gr.life -= dt;
              if (gr.life <= 0) {
                bv.groundRings.splice(i, 1);
                continue;
              }
              const p = 1 - gr.life / gr.maxLife;
              gr.r = 12 + (gr.maxR - 12) * (1 - Math.pow(1 - p, 2.2));
            }
          }
        }
        if (t >= anim.modalTriggerAt && !anim.resultShown) {
          anim.resultShown = true;
          this._finishBattle(s, true);
        }
        if (t >= anim.duration) {
          s.ended = true;
        }
      } else {
        const t = anim.elapsed;
        anim.vignetteAlpha = Math.min(0.68, 0.18 + t / 2.2 * 0.5);
        if (Math.random() < 0.55) {
          s.particles.push({
            x: s.vehicleX + (Math.random() - 0.5) * 44,
            y: VEHICLE_Y - 8 + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 28,
            vy: -35 - Math.random() * 48,
            life: 0.65 + Math.random() * 0.35,
            maxLife: 1,
            color: Math.random() < 0.6 ? "#475569" : "#1e293b",
            size: 6 + Math.random() * 6
          });
        }
        if (t < 2.2 && Math.random() < 0.38) {
          s.particles.push({
            x: s.vehicleX + (Math.random() - 0.5) * 48,
            y: VEHICLE_Y + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 120,
            vy: -50 - Math.random() * 90,
            life: 0.32,
            maxLife: 0.32,
            color: Math.random() < 0.5 ? "#fb923c" : "#38bdf8",
            size: 2.8 + Math.random() * 2.2
          });
        }
        if (anim.beatIndex === 0 && t >= 0.55) {
          anim.beatIndex = 1;
          soundFX.playExplosion(false);
          s.screenShake = 13;
          this._spawnParticles(s, s.vehicleX - 32, VEHICLE_Y + 8, "#f97316", 16);
          this._spawnParticles(s, s.vehicleX + 32, VEHICLE_Y + 8, "#38bdf8", 12);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y + 6,
            radius: 12,
            maxRadius: 110,
            life: 0.4,
            maxLife: 0.4,
            color: "#fb923c",
            lineWidth: 5
          });
          [-1, 1].forEach((dir) => {
            anim.debris.push({
              x: s.vehicleX + dir * 36,
              y: VEHICLE_Y - 10,
              vx: dir * (120 + Math.random() * 65),
              vy: -140 - Math.random() * 60,
              rot: 0,
              vRot: dir * 11,
              size: 10,
              color: "#1e293b",
              stroke: "#0f172a",
              life: 2.4,
              maxLife: 2.4,
              shape: "wheel",
              gravity: 420,
              bounceY: VEHICLE_Y + 34
            });
          });
        }
        if (anim.beatIndex === 1 && t >= 1.15) {
          anim.beatIndex = 2;
          soundFX.playExplosion(true);
          s.screenShake = 18;
          anim.flashAlpha = 0.58;
          anim.flashColor = "#fb923c";
          this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, "#ef4444", 24);
          this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, "#fde047", 16);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y - 12,
            radius: 14,
            maxRadius: 165,
            life: 0.5,
            maxLife: 0.5,
            color: "#ef4444",
            lineWidth: 6.5
          });
          for (let i = 0; i < 12; i++) {
            const ang = -Math.PI * (0.08 + Math.random() * 0.84);
            const spd = 110 + Math.random() * 170;
            anim.debris.push({
              x: s.vehicleX,
              y: VEHICLE_Y - 16,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 14,
              size: 6 + Math.random() * 4.5,
              color: i % 2 === 0 ? "#64748b" : "#f97316",
              stroke: "#0f172a",
              life: 1.8,
              maxLife: 1.8,
              shape: i % 3 === 0 ? "bolt" : "shard",
              gravity: 340,
              bounceY: VEHICLE_Y + 36
            });
          }
          s.squad.forEach((heroId, idx) => {
            const spread = (idx - (s.squad.length - 1) / 2) * 58;
            anim.ejectedHeroes.push({
              heroId,
              x: s.vehicleX + (idx % 2 === 0 ? -14 : 14),
              y: VEHICLE_Y - 16,
              vx: spread + (Math.random() - 0.5) * 28,
              vy: -220 - idx * 22,
              rot: 0,
              vRot: 0,
              age: 0
            });
          });
        }
        if (anim.beatIndex === 2 && t >= 1.85) {
          anim.beatIndex = 3;
          soundFX.playExplosion(false);
          s.screenShake = 9;
          this._spawnParticles(s, s.vehicleX, VEHICLE_Y, "#f97316", 14);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y,
            radius: 10,
            maxRadius: 95,
            life: 0.4,
            maxLife: 0.4,
            color: "#f59e0b",
            lineWidth: 4
          });
        }
        if (t >= anim.modalTriggerAt && !anim.resultShown) {
          anim.resultShown = true;
          this._finishBattle(s, false);
          s.ended = true;
        }
      }
    }
    _updateSimulation(s, dt) {
      var _a, _b, _c, _d;
      const now = this.simNowMs;
      s.battleActiveSec += dt;
      if (!s.bossSpawned) {
        s.elapsed += dt;
      }
      const moveSpeed = 350;
      if (s.keys.left) s.targetX -= moveSpeed * dt;
      if (s.keys.right) s.targetX += moveSpeed * dt;
      s.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, s.targetX));
      s.vehicleX += (s.targetX - s.vehicleX) * Math.min(1, dt * 16);
      if (s.muzzleFlash > 0) s.muzzleFlash = Math.max(0, s.muzzleFlash - dt * 8);
      if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 28);
      if (this.stage.globalStage === 6 && !s.scriptedLossPhase && !s.endingAnim) {
        const m = s.mech;
        const top = s.topOverflow || 0;
        const totemEnemy = s.enemies.find((en) => en.isTotem && en.hp > 0);
        if (s.bossSpawned && !totemEnemy) {
          m.totemTimer -= dt;
          if (m.totemTimer <= 0) {
            m.totemTimer = 12;
            const lane = Math.random() < 0.5 ? 0 : 1;
            const cx = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
            const hpVal = Math.round(420 * this.stage.mobHpMult);
            s.enemies.push({
              id: s.nextId++,
              kind: "puffer",
              species: "armored",
              lane,
              x: cx,
              y: 300,
              radius: 24,
              hp: hpVal,
              maxHp: hpVal,
              speed: 0,
              hitFlash: 0,
              wobbleOffset: 0,
              coinValue: 12,
              age: 0,
              nextActionAt: 0,
              isTotem: true
            });
            this._addFloatingText(s, cx, 268, "\u6CBB\u7597\u56FE\u817E\uFF01\u5BF9\u9F50\u5F15\u5BFC\u9A71\u6563", "#4ade80", 1.15);
            this._spawnParticles(s, cx, 300, "#4ade80", 16);
          }
        }
        if (totemEnemy && s.bossSpawned) {
          const boss = s.enemies.find(
            (en) => (en.kind === "boss" || en.kind === "miniboss") && !en.isPhantom
          );
          if (Math.abs(s.vehicleX - totemEnemy.x) < 44) {
            totemEnemy.channelProgress = Math.min(1, ((_a = totemEnemy.channelProgress) != null ? _a : 0) + dt / 1.5);
            if (Math.random() < 0.3) this._spawnParticles(s, totemEnemy.x, totemEnemy.y, "#86efac", 1);
          } else {
            totemEnemy.channelProgress = Math.max(0, ((_b = totemEnemy.channelProgress) != null ? _b : 0) - dt / 2.2);
          }
          if (((_c = totemEnemy.channelProgress) != null ? _c : 0) >= 1) {
            this._addFloatingText(s, totemEnemy.x, totemEnemy.y - 20, "\u56FE\u817E\u9A71\u6563\uFF01", "#86efac", 1.2);
            this._spawnParticles(s, totemEnemy.x, totemEnemy.y, "#4ade80", 20);
            const tidx = s.enemies.findIndex((en) => en.id === totemEnemy.id);
            if (tidx >= 0) s.enemies.splice(tidx, 1);
            m.totemTimer = 12;
          } else if (boss && boss.hp < boss.maxHp) {
            boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * 0.012 * dt);
            totemEnemy.healPhase = ((_d = totemEnemy.healPhase) != null ? _d : 0) + dt;
          }
        }
        m.rushCycle -= dt;
        if (m.rushCycle <= 0) {
          m.rushCycle = 7.5;
          [LEFT_LANE_CENTER, RIGHT_LANE_CENTER].forEach((cx) => {
            const hpVal = Math.round(70 * this.stage.mobHpMult);
            s.enemies.push({
              id: s.nextId++,
              kind: "crab",
              species: "agile",
              x: cx,
              y: -top - 30,
              radius: 15,
              hp: hpVal,
              maxHp: hpVal,
              speed: 118 * this.stage.mobSpeedMult,
              hitFlash: 0,
              wobbleOffset: 0,
              coinValue: 4,
              age: 0,
              nextActionAt: 0,
              isRusher: true
            });
          });
          this._addFloatingText(s, WORLD_W / 2, 92, "\u4E24\u8DEF\u51B2\u950B \xB7 \u5DE6\u53F3\u62E6\u622A\uFF01", "#fb923c", 1.1);
        }
        if (m.laserPhase === "idle") {
          m.laserCycle -= dt;
          if (m.laserCycle <= 0) {
            m.laserPhase = "warn";
            m.laserTimer = 1.7;
            m.laserX = s.vehicleX;
            this._addFloatingText(s, s.vehicleX, 236, "\u6FC0\u5149\u9501\u5B9A \xB7 \u5FEB\u95EA\u5F00\uFF01", "#ef4444", 1.2);
          }
        } else if (m.laserPhase === "warn") {
          m.laserTimer -= dt;
          if (m.laserTimer <= 0) {
            m.laserPhase = "fire";
            m.laserTimer = 0.45;
            if (Math.abs(s.vehicleX - m.laserX) < 46) {
              const dmg = 190;
              s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
              s.screenShake = 16;
              soundFX.playDamage();
              this._spawnParticles(s, m.laserX, BARRICADE_Y - 10, "#ef4444", 24);
              this._addFloatingText(s, m.laserX, 470, `\u6FC0\u5149\u547D\u4E2D -${dmg}`, "#fca5a5", 1.3);
              if (s.barricadeHp <= 0) this._startPlayerDeathAnimation(s);
            } else {
              this._addFloatingText(s, s.vehicleX, 470, "\u5B8C\u7F8E\u95EA\u907F\uFF01", "#86efac", 1.15);
            }
          }
        } else if (m.laserPhase === "fire") {
          m.laserTimer -= dt;
          if (m.laserTimer <= 0) {
            m.laserPhase = "idle";
            m.laserCycle = 7;
          }
        }
      }
      const isOverdrive = now < s.overdriveUntil;
      const overdriveBonus = isOverdrive ? 1.45 : 1;
      const applyCrateHit = (crateIdx, rawDamage, heroId) => {
        const c = s.crates[crateIdx];
        if (!c) return;
        const crateDmg = rawDamage * s.modifiers.crateDamageMult;
        c.hp -= crateDmg;
        c.hitFlash = 1;
        s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + crateDmg;
        soundFX.playHit();
        if (c.hp <= 0) {
          s.crates.splice(crateIdx, 1);
          s.coins += c.isRescueCage ? 24 : c.isGolden ? 32 : 16;
          this._spawnParticles(
            s,
            c.x,
            c.y,
            c.isRescueCage ? "#4ade80" : c.isGolden ? "#facc15" : "#d97706",
            16
          );
          if (c.isRescueCage && c.rescueNpcId) {
            soundFX.playChestUnlock();
            const npcId = c.rescueNpcId;
            const npcCfg = NPCS[npcId];
            const alreadyOwned = (this.save.unlockedNpcs || []).includes(npcId) || s.rescuedNpcs.includes(npcId);
            if (!alreadyOwned) {
              s.rescuedNpcs.push(npcId);
              s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 60);
              this._addFloatingText(
                s,
                c.x,
                c.y,
                `\u6210\u529F\u89E3\u6551 ${npcCfg && npcCfg.name || "NPC"}\uFF01`,
                "#4ade80",
                1.35
              );
            } else {
              const shardGain = this.stage.isMajorBoss ? 3 : 2;
              s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
              this._addFloatingText(
                s,
                c.x,
                c.y,
                `${npcCfg && npcCfg.name || "NPC"} \u788E\u7247 +${shardGain}\uFF01`,
                "#38bdf8",
                1.25
              );
            }
          } else if (c.isGolden && c.rewardHero) {
            soundFX.playChestUnlock();
            if (!s.squad.includes(c.rewardHero) && s.squad.length < 4) {
              s.squad = [...s.squad, c.rewardHero];
              this.activeSquad = [...s.squad];
              if (!this.equippedLoadout.includes(c.rewardHero)) {
                this.equippedLoadout = [...this.equippedLoadout, c.rewardHero];
              }
              this._addFloatingText(
                s,
                c.x,
                c.y,
                `${HEROES[c.rewardHero] && HEROES[c.rewardHero].name || c.rewardHero} \u4E0A\u8F66\u52A9\u6218\uFF01`,
                "#fde047",
                1.3
              );
            } else {
              s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.14).toFixed(2));
              this._addFloatingText(s, c.x, c.y, "\u5168\u961F\u706B\u529B +14%\uFF01", "#fde047", 1.25);
            }
          } else {
            soundFX.playCrateBreak();
            switch (c.rewardType) {
              case "stream":
                s.modifiers.extraStreams = Math.min(2, s.modifiers.extraStreams + 1);
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u4E3B\u70AE\u5F39\u9053 +1\uFF01", "#38bdf8", 1.25);
                break;
              case "firerate":
                s.modifiers.fireRateMult = Number((s.modifiers.fireRateMult * 1.12).toFixed(2));
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u5C04\u901F +12%\uFF01", "#fde047", 1.25);
                break;
              case "damage":
                s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.12).toFixed(2));
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u653B\u51FB +12%\uFF01", "#fca5a5", 1.25);
                break;
              case "pierce":
                s.modifiers.pierceCount += 1;
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u7A7F\u900F +1\uFF01", "#c4b5fd", 1.25);
                break;
              case "crit":
                s.modifiers.critChance = Math.min(0.75, s.modifiers.critChance + 0.1);
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u66B4\u51FB +10%\uFF01", "#fde047", 1.25);
                break;
              case "spread":
                s.modifiers.spreadShot = true;
                s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.08).toFixed(2));
                this._addFloatingText(s, c.x, c.y, "\u5B9D\u7BB1\u5F3A\u5316\uFF1A\u53CC\u7FFC\u6563\u5C04\uFF01", "#6ee7b7", 1.25);
                break;
              case "heal": {
                const healVal = Math.round(s.maxBarricadeHp * 0.25);
                s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + healVal);
                this._addFloatingText(s, c.x, c.y, `\u9632\u7EBF\u4FEE\u590D +${healVal}\uFF01`, "#fda4af", 1.25);
                break;
              }
              default:
                this._addFloatingText(s, c.x, c.y, "\u91D1\u5E01 +16", "#fbbf24", 1.15);
            }
          }
        }
      };
      const applyEnemyHit = (enemyIdx, damage, heroId, isCrit, opts) => {
        const e = s.enemies[enemyIdx];
        if (!e) return { killed: false, bossDefeated: false };
        const isBoss = e.kind === "boss" || e.kind === "miniboss";
        if (isBoss && e.y < 36) return { killed: false, bossDefeated: false };
        if (e.isRusher && (e.y < 480 || Math.abs(s.vehicleX - e.x) > 44)) {
          e.hitFlash = 0.35;
          if (Math.random() < 0.12) this._addFloatingText(s, e.x, e.y - 20, "\u51B2\u950B\u94E0\u7532\uFF01", "#fb923c", 0.9);
          return { killed: false, bossDefeated: false };
        }
        if (e.isTotem) {
          e.hitFlash = 0.35;
          if (Math.random() < 0.1) this._addFloatingText(s, e.x, e.y - 24, "\u9700\u5F15\u5BFC\u9A71\u6563\uFF01", "#4ade80", 0.9);
          return { killed: false, bossDefeated: false };
        }
        if (isBoss && s.scriptedLossPhase >= 1) {
          e.hitFlash = 0.65;
          this._spawnParticles(s, e.x + (Math.random() - 0.5) * 28, e.y + 12, "#fde047", 3);
          if (now - s.scriptedLossImmuneHintAt > 650) {
            s.scriptedLossImmuneHintAt = now;
            this._addFloatingText(s, e.x, e.y - 36, "\u72C2\u66B4\u94C1\u7532 \xB7 \u514D\u75AB\uFF01", "#fde047", 1.05);
          }
          return { killed: false, bossDefeated: false };
        }
        let actualDamage = damage;
        const mech = s.mech;
        if (isBoss && mech.bossShieldHp > 0) {
          const absorb = Math.min(mech.bossShieldHp, damage * 0.85);
          mech.bossShieldHp -= absorb;
          actualDamage = damage - absorb;
          if (mech.bossShieldHp <= 0 && now - mech.lastPhaseAnnouncedAt > 400) {
            mech.lastPhaseAnnouncedAt = now;
            this._addFloatingText(s, e.x, e.y - 40, "\u62A4\u76FE\u51FB\u7834\uFF01", "#38bdf8", 1.2);
            this._spawnParticles(s, e.x, e.y, "#38bdf8", 16);
          }
        }
        if (isBoss && mech.reflectUntil > now && mech.bossShieldHp <= 0) {
          actualDamage *= 0.18;
          if (Math.random() < 0.22) {
            this._addFloatingText(s, e.x, e.y - 30, "\u5F39\u53CD\uFF01", "#fde047", 1.05);
          }
        }
        if (isBoss && mech.phantomAlive && mech.bossShieldHp <= 0) {
          actualDamage *= 0.4;
        }
        if (!isBoss && e.burrowUntil && e.burrowUntil > now) {
          actualDamage = 0;
        }
        if (!isBoss && (e.shieldHp || 0) > 0) {
          const pierceBypass = Math.min(1, (s.modifiers.pierceCount || 0) * 0.34);
          actualDamage *= 0.25 + pierceBypass * 0.75;
          e.shieldHp = Math.max(0, e.shieldHp - damage * (0.3 + pierceBypass));
        }
        if (e.isPhantom) actualDamage = damage;
        e.hp -= actualDamage;
        e.hitFlash = 1;
        s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + actualDamage;
        soundFX.playHit();
        if (isCrit) {
          this._addFloatingText(s, e.x, e.y - 14, `${Math.round(damage)}!`, "#fde047", 1.15);
        }
        if (opts && opts.knockback && !isBoss) {
          e.y = Math.max(24, e.y - opts.knockback * (s.affixFx && s.affixFx.knockbackMult || 1));
        }
        const affixFx = s.affixFx || {};
        if (opts && opts.slowSec) {
          e.slowUntil = Math.max(e.slowUntil || 0, now + opts.slowSec * 1e3);
          e.slowMult = Math.min(e.slowMult || 1, opts.slowMult || 0.62);
        } else if (affixFx.slowPct > 0) {
          e.slowUntil = Math.max(e.slowUntil || 0, now + 2200);
          e.slowMult = Math.min(e.slowMult || 1, 1 - affixFx.slowPct);
        }
        if (affixFx.burnRatio > 0) {
          e.burnUntil = Math.max(e.burnUntil || 0, now + 2e3);
          e.burnDps = Math.max(e.burnDps || 0, damage * affixFx.burnRatio);
          e.burnHeroId = heroId;
        }
        if (opts && opts.burnDps && opts.burnSec) {
          e.burnUntil = Math.max(e.burnUntil || 0, now + opts.burnSec * 1e3);
          e.burnDps = Math.max(e.burnDps || 0, opts.burnDps);
          e.burnHeroId = heroId;
        }
        if (e.hp <= 0) {
          s.kills += 1;
          s.heroKills[heroId] = (s.heroKills[heroId] || 0) + 1;
          s.coins += e.coinValue;
          if (affixFx.killHeal > 0) {
            s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + affixFx.killHeal);
          }
          soundFX.playPop();
          this._spawnParticles(
            s,
            e.x,
            e.y,
            isBoss ? "#f59e0b" : "#4ade80",
            isBoss ? 30 : 8
          );
          s.enemies.splice(enemyIdx, 1);
          if (isBoss) {
            this._startBossDeathAnimation(s, e);
            return { killed: true, bossDefeated: true };
          }
          if (e.isPhantom) {
            const phantomsLeft = s.enemies.some((x) => x.isPhantom);
            if (!phantomsLeft) {
              s.mech.phantomAlive = false;
              this._addFloatingText(s, e.x, e.y - 30, "\u5206\u8EAB\u6D88\u6563\uFF01\u771F\u8EAB\u66B4\u9732", "#c084fc", 1.15);
            }
          } else if (e.trait === "splitter" && !e.isSplit && s.enemies.length < 30) {
            for (let k = 0; k < 2; k++) {
              const childLane = k === 0 ? 0 : 1;
              const childCenter = childLane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              s.enemies.push({
                id: s.nextId++,
                kind: "puffer",
                species: "agile",
                x: e.x + (k === 0 ? -16 : 16),
                y: e.y - 8,
                radius: 12,
                hp: Math.max(12, Math.round(e.maxHp * 0.22)),
                maxHp: Math.max(12, Math.round(e.maxHp * 0.22)),
                speed: e.speed * 1.35,
                hitFlash: 0,
                wobbleOffset: Math.random() * 6,
                coinValue: 2,
                age: 0,
                nextActionAt: 0,
                lane: childLane,
                isSplit: true
              });
            }
            this._addFloatingText(s, e.x, e.y - 12, "\u5206\u88C2\uFF01", "#a3e635", 0.95);
          } else if (e.trait === "exploder" && !e.isSplit) {
            this._spawnParticles(s, e.x, e.y, "#fb923c", 12);
            this._addFloatingText(s, e.x, e.y - 18, "\u523A\u8C5A\u51FB\u7834\uFF01", "#fdba74", 0.95);
          }
          return { killed: true, bossDefeated: false };
        }
        return { killed: false, bossDefeated: false };
      };
      const weaponCtx = {
        s,
        save: this.save,
        now,
        applyEnemyHit,
        applyCrateHit,
        addFloatingText: (sim, x, y, text, color, scale) => this._addFloatingText(sim, x, y, text, color, scale),
        spawnParticles: (sim, x, y, color, count) => this._spawnParticles(sim, x, y, color, count)
      };
      for (let slotIdx = 0; slotIdx < s.squad.length; slotIdx++) {
        const heroId = s.squad[slotIdx];
        const cfg = HEROES[heroId];
        if (!cfg) continue;
        if (heroId === "wukong" && s.cudgels.length > 0) continue;
        const interval = cfg.fireIntervalMs / (s.modifiers.fireRateMult * overdriveBonus);
        const lastFire = s.heroLastFire[heroId];
        if (lastFire === void 0 || now - lastFire >= interval) {
          s.heroLastFire[heroId] = now;
          s.muzzleFlash = 1;
          if (slotIdx === 0) soundFX.playShoot();
          if (fireHeroWeapon(weaponCtx, heroId, slotIdx)) return;
        }
      }
      let estimatedDps = 0;
      s.squad.forEach((heroId, slotIdx) => {
        const cfg = HEROES[heroId];
        if (!cfg) return;
        const lv = this.save.heroLevels && this.save.heroLevels[heroId] || 1;
        const intervalSec = cfg.fireIntervalMs / 1e3 / Math.max(0.5, s.modifiers.fireRateMult);
        const baseDmg = cfg.baseDamage * (1 + (lv - 1) * 0.28) * s.modifiers.damageMult;
        const critFactor = 1 + s.modifiers.critChance * (s.modifiers.critDamageMult - 1);
        const streams = slotIdx === 0 ? Math.min(3, 1 + s.modifiers.extraStreams) : 1;
        const spreadFactor = slotIdx === 0 && s.modifiers.spreadShot ? 1.35 : 1;
        const pierceFactor = 1 + Math.min(0.45, s.modifiers.pierceCount * 0.12);
        estimatedDps += baseDmg * streams * spreadFactor * critFactor * pierceFactor / Math.max(0.08, intervalSec);
      });
      const baselineDps = Math.max(85, 130 * this.stage.mobHpMult);
      const dpsRatio = estimatedDps / baselineDps;
      const dpsCountScale = Math.min(2.35, Math.max(0.75, 0.55 + Math.sqrt(dpsRatio) * 0.5));
      const dpsHpScale = Math.min(1.75, Math.max(0.85, 0.72 + Math.sqrt(dpsRatio) * 0.32));
      const progress = s.elapsed / s.totalDuration;
      const activeMobsNow = s.enemies.length;
      if (!s.bossSpawned && !s.bossWarningShown && s.elapsed >= s.totalDuration && activeMobsNow === 0) {
        s.bossWarningShown = true;
        s.bossSpawnAt = s.battleActiveSec + 2.8;
        s.bossWarningUntil = s.battleActiveSec + 2.5;
        soundFX.playBossWarning();
        this.bossWarningActive = true;
        s.screenShake = Math.max(s.screenShake, 5);
        if (this.mode === "normal" && !s.bossVillager) {
          const knownOwned = [
            ...this.save.unlockedNpcs || [],
            ...s.rescuedNpcs
          ];
          const pickedNpc = pickStageRescueNpc(this.stage.globalStage, knownOwned, []);
          const startX = ROAD_LEFT + 28;
          const startY = -(s.topOverflow || 0) - 22;
          s.bossVillager = {
            npcId: pickedNpc,
            phase: "running",
            x: startX,
            y: startY,
            startX,
            startY,
            ctrlX: WORLD_W * 0.42,
            ctrlY: 220,
            targetX: ROAD_RIGHT - 62,
            targetY: 312,
            facingDir: 1,
            moveSpeed: 180,
            stepPhase: 0,
            age: 0,
            spellProgress: 0,
            slamProgress: 0,
            dustTimer: 0.07,
            shatterProgress: 0,
            rescueGranted: false,
            dustPuffs: [],
            groundRings: []
          };
          this._addFloatingText(s, ROAD_LEFT + 64, 52, "\u26A0 \u53D1\u73B0\u53D7\u56F0\u6751\u6C11\uFF01", "#fef08a", 1.15);
        }
      }
      if (s.bossWarningUntil > 0 && s.battleActiveSec >= s.bossWarningUntil) {
        s.bossWarningUntil = 0;
        this.bossWarningActive = false;
      }
      if (!s.bossSpawned && s.bossWarningShown && s.battleActiveSec >= s.bossSpawnAt) {
        s.bossSpawned = true;
        s.bossSummonTimer = 3.8;
        const bossHp = Math.round(this.stage.bossHp * (this.mode === "dungeon" ? 1.35 : 1));
        const initLane = Math.random() < 0.5 ? 0 : 1;
        const startLaneX = this.mapCfg.bossType === "bee" ? WORLD_W / 2 : initLane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
        s.enemies.push({
          id: s.nextId++,
          kind: this.stage.isMajorBoss ? "boss" : "miniboss",
          lane: initLane,
          x: startLaneX,
          y: -(s.topOverflow || 0) - 70,
          radius: this.stage.isMajorBoss ? 48 : 36,
          hp: bossHp,
          maxHp: bossHp,
          speed: (this.stage.isMajorBoss ? 14 : 18) * Math.min(1.25, this.stage.mobSpeedMult),
          hitFlash: 0,
          wobbleOffset: 0,
          coinValue: this.stage.isMajorBoss ? 140 : 60,
          age: 0,
          nextActionAt: 3.6,
          vx: 0,
          targetX: startLaneX,
          targetY: 162,
          stepDustTimer: 0.35,
          bossState: "patrol"
        });
        if (this.stage.globalStage >= 4 && this.stage.mechanic) {
          const bm = this.stage.mechanic.bossMechanic;
          s.mech.gauntletPhase = 0;
          s.mech.shieldSkillTimer = 6.5;
          s.mech.reflectTimer = 5.5;
          s.mech.reflectUntil = 0;
          s.mech.bossShieldHp = 0;
          s.mech.bossShieldMax = 0;
          s.mech.phantomAlive = false;
          if (bm === "phantom") {
            s.mech.phantomAlive = true;
            for (let k = 0; k < 2; k++) {
              const phantomLane = k === 0 ? 0 : 1;
              const px = phantomLane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              s.enemies.push({
                id: s.nextId++,
                kind: "miniboss",
                x: px,
                y: 150,
                radius: 30,
                hp: Math.round(bossHp * 0.16),
                maxHp: Math.round(bossHp * 0.16),
                speed: 0,
                hitFlash: 0,
                wobbleOffset: k * 2,
                coinValue: 20,
                age: 0,
                nextActionAt: 0,
                lane: phantomLane,
                isPhantom: true,
                bossState: "patrol"
              });
            }
            this._addFloatingText(s, startLaneX, 120, "\u6BD2\u96FE\u5206\u8EAB \xB7 \u51FB\u4E2D\u771F\u8EAB\uFF01", "#c084fc", 1.2);
          }
          if (bm === "shield" || bm === "gauntlet") {
            s.mech.bossShieldMax = Math.round(bossHp * 0.14);
            s.mech.bossShieldHp = s.mech.bossShieldMax;
            this._addFloatingText(s, startLaneX, 120, "\u6F6E\u6C50\u62A4\u76FE\u5C55\u5F00\uFF01", "#38bdf8", 1.15);
          }
        }
        if (s.bossVillager) {
          s.bossVillager.phase = "casting";
          s.bossVillager.spellProgress = 0;
        }
      } else if (s.bossSpawned) {
        const activeBoss = s.enemies.find((e) => e.kind === "boss" || e.kind === "miniboss");
        if (activeBoss && this.mode === "normal" && this.save.tutorialStep === "STAGE_3_LOSS" && this.stage.globalStage === 3 && activeBoss.y >= 36) {
          if (s.scriptedLossPhase === 0) {
            s.scriptedLossPhase = 1;
            s.scriptedLossTimer = 0;
            s.scriptedLossSlamIndex = 0;
            if (s.bossVillager) s.bossVillager.scriptedLossTriggered = true;
            soundFX.playBossWarning();
            this.bannerNotice = "\u26A0 \u9886\u4E3B\u5F00\u542F\u72C2\u66B4\u94C1\u7532\uFF01\u6B66\u5668\u706B\u529B\u65E0\u6CD5\u51FB\u7A7F\uFF01";
            this.bannerTimer = 2.4;
            this._addFloatingText(s, activeBoss.x, activeBoss.y - 44, "\u72C2\u66B4\u94C1\u7532\u542F\u52A8\uFF01", "#fde047", 1.3);
            this._spawnParticles(s, activeBoss.x, activeBoss.y, "#fbbf24", 20);
          } else {
            s.scriptedLossTimer += dt;
            const st = s.scriptedLossTimer;
            if (s.scriptedLossPhase === 1) {
              activeBoss.x += (WORLD_W / 2 - activeBoss.x) * Math.min(1, dt * 4);
              activeBoss.y += (156 - activeBoss.y) * Math.min(1, dt * 4);
              if (st >= 1.75) {
                s.scriptedLossPhase = 2;
                activeBoss.bossState = "sieging";
                soundFX.playBossWarning();
                s.screenShake = 6;
                this.bannerNotice = "\u26A0 \u9886\u4E3B\u8FDB\u5165\u72C2\u66B4\u78BE\u538B\u51B2\u950B\uFF01";
                this.bannerTimer = 2.4;
                this._addFloatingText(s, activeBoss.x, activeBoss.y - 44, "\u72C2\u66B4\u78BE\u538B\u59FF\u6001\uFF01", "#fb7185", 1.35);
                this._spawnParticles(s, activeBoss.x, activeBoss.y, "#ef4444", 22);
              }
            } else if (s.scriptedLossPhase === 2) {
              const chargeAnchorY = BARRICADE_Y - activeBoss.radius - 14;
              activeBoss.x += (s.vehicleX - activeBoss.x) * Math.min(1, dt * 4.5);
              activeBoss.y += (chargeAnchorY - activeBoss.y) * Math.min(1, dt * 5.2);
              if (Math.random() < 0.7) {
                s.particles.push({
                  x: activeBoss.x + (Math.random() - 0.5) * 44,
                  y: activeBoss.y - 12,
                  vx: (Math.random() - 0.5) * 40,
                  vy: -75 - Math.random() * 60,
                  life: 0.4,
                  maxLife: 0.4,
                  color: Math.random() < 0.5 ? "#ef4444" : "#fde047",
                  size: 4.5
                });
              }
              if (st >= 2.65) {
                s.scriptedLossPhase = 3;
              }
            } else if (s.scriptedLossPhase === 3) {
              const chargeAnchorY = BARRICADE_Y - activeBoss.radius - 14;
              const localT = st - 2.65;
              const slamOffset = Math.sin(localT / 0.55 * Math.PI * 2) * (localT < 1.6 ? 12 : 0);
              activeBoss.y = chargeAnchorY + Math.max(-18, slamOffset);
              activeBoss.x += (s.vehicleX - activeBoss.x) * Math.min(1, dt * 3);
              if (s.scriptedLossSlamIndex === 0 && st >= 2.8) {
                s.scriptedLossSlamIndex = 1;
                s.barricadeHp = Math.round(s.maxBarricadeHp * 0.62);
                s.screenShake = 11;
                soundFX.playDamage();
                this._spawnParticles(s, activeBoss.x, BARRICADE_Y, "#ef4444", 20);
                this._addFloatingText(s, activeBoss.x, BARRICADE_Y - 34, "\u91CD\u7532\u731B\u51FB\uFF01-380", "#fca5a5", 1.3);
              } else if (s.scriptedLossSlamIndex === 1 && st >= 3.55) {
                s.scriptedLossSlamIndex = 2;
                s.barricadeHp = Math.round(s.maxBarricadeHp * 0.24);
                s.screenShake = 13;
                soundFX.playDamage();
                this._spawnParticles(s, activeBoss.x, BARRICADE_Y, "#f97316", 24);
                this._addFloatingText(s, activeBoss.x, BARRICADE_Y - 34, "\u706B\u529B\u4E0D\u8DB3\u4EE5\u62B5\u6321\uFF01-380", "#fda4af", 1.3);
              } else if (s.scriptedLossSlamIndex === 2 && st >= 4.25) {
                s.scriptedLossSlamIndex = 3;
                this.bannerNotice = null;
                this._addFloatingText(s, activeBoss.x, activeBoss.y - 40, "\u72C2\u66B4\u94C1\u7532\u78BE\u538B\uFF01", "#ef4444", 1.4);
                s.barricadeHp = 0;
                this._startPlayerDeathAnimation(s);
                return;
              }
            }
          }
        }
        const bossCanSummon = Boolean(
          activeBoss && s.scriptedLossPhase === 0 && (activeBoss.bossState || "patrol") !== "sieging"
        );
        if (bossCanSummon) {
          s.bossSummonTimer -= dt;
        }
        const activeMinionCount = s.enemies.filter(
          (e) => e.kind !== "boss" && e.kind !== "miniboss"
        ).length;
        if (bossCanSummon && s.bossSummonTimer <= 0 && activeBoss && activeBoss.y >= 45) {
          const reviving = this.stage.mechanic && this.stage.mechanic.bossMechanic === "revive" || this.stage.mechanic && this.stage.mechanic.bossMechanic === "gauntlet" && s.mech.gauntletPhase === 1;
          s.bossSummonTimer = reviving ? 4.4 : this.stage.isMajorBoss ? 6.4 : 8;
          if (activeMinionCount < (reviving ? 18 : 14)) {
            const summonCount = Math.min(reviving ? 8 : 6, Math.max(3, Math.round((reviving ? 4.5 : 3) * dpsCountScale)));
            const summonBaseHp = Math.round(92 * this.stage.mobHpMult * dpsHpScale);
            this._spawnParticles(s, activeBoss.x, activeBoss.y + 18, reviving ? "#a78bfa" : "#fbbf24", 16);
            this._addFloatingText(s, activeBoss.x, activeBoss.y - 36, reviving ? "\u4EA1\u7075\u590D\u751F\uFF01" : "\u9996\u9886\u53EC\u5524\u589E\u63F4\uFF01", reviving ? "#c084fc" : "#fde047", 1.15);
            for (let idx = 0; idx < summonCount; idx++) {
              const isArmored = idx % 3 === 1;
              const species = isArmored ? "armored" : "agile";
              const lane = idx % 2 === 0 ? 0 : 1;
              const laneCenter = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              const colShift = (Math.floor(idx / 2) - 0.5) * 42;
              const landX = Math.max(
                lane === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18,
                Math.min(
                  lane === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22,
                  laneCenter + colShift
                )
              );
              const landY = Math.min(BARRICADE_Y - 56, activeBoss.y + 34 + idx % 2 * 28);
              const originX = activeBoss.x + (Math.random() - 0.5) * 16;
              const originY = activeBoss.y + 10;
              const spawnDur = 0.44 + idx % 3 * 0.06;
              const hpVal = Math.round(summonBaseHp * (isArmored ? 1.85 : 0.92));
              const summonTrait = this.stage.globalStage >= 4 ? pickMinionTrait(this.stage.mechanic) : void 0;
              this._spawnParticles(s, originX, originY, "#fde047", 4);
              s.enemies.push({
                id: s.nextId++,
                kind: isArmored ? "crab" : "puffer",
                species,
                lane,
                x: originX,
                y: originY,
                radius: isArmored ? 21 : 17,
                hp: hpVal,
                maxHp: hpVal,
                speed: (isArmored ? 33 : 48) * this.stage.mobSpeedMult,
                hitFlash: 0,
                wobbleOffset: idx * 0.75,
                coinValue: isArmored ? 9 : 5,
                age: 0,
                nextActionAt: 0,
                vx: 0,
                stepDustTimer: 0.3 + idx * 0.12,
                spawnAnimTimer: spawnDur,
                spawnAnimDuration: spawnDur,
                spawnOriginX: originX,
                spawnOriginY: originY,
                spawnLandX: landX,
                spawnLandY: landY,
                trait: summonTrait,
                shieldHp: traitShieldHp(summonTrait, hpVal)
              });
            }
          }
        }
      } else if (!s.bossSpawned && !s.bossWarningShown && s.elapsed < s.totalDuration - 2) {
        s.waveTimer -= dt;
        const activeMobs = s.enemies.length;
        if (s.waveTimer <= 0 && activeMobs < 28) {
          s.waveTimer = Math.max(1.75, 3.05 - progress * 0.95) / (this.mode === "dungeon" ? 1.15 : 1);
          const wm = stageModifiers(this.stage.mechanic);
          const baseCount = progress > 0.45 ? 7 : 5;
          const spawnCount = Math.min(16, Math.max(4, Math.round(baseCount * dpsCountScale * wm.count)));
          const mobHp = Math.round(
            (70 + progress * 85) * this.stage.mobHpMult * dpsHpScale * wm.hp * (this.mode === "dungeon" ? 1.25 : 1)
          );
          const splitLanes = spawnCount >= 9;
          const primaryLane = Math.random() < 0.5 ? 0 : 1;
          for (let idx = 0; idx < spawnCount; idx++) {
            const lane = splitLanes ? idx % 2 === 0 ? 0 : 1 : primaryLane;
            const center = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
            const localIdx = splitLanes ? Math.floor(idx / 2) : idx;
            const col = localIdx % 3;
            const row = Math.floor(localIdx / 3);
            const isArmored = (this.stage.globalStage >= 2 || progress > 0.35) && row === 0 && col === 1;
            const isAgile = !isArmored && (row > 0 || col !== 1) && (idx + row) % 3 === 0;
            const species = isArmored ? "armored" : isAgile ? "agile" : "primary";
            const hpVal = isArmored ? Math.round(mobHp * 1.95) : isAgile ? Math.round(mobHp * 0.85) : mobHp;
            const waveTrait = this.stage.globalStage >= 4 ? pickMinionTrait(this.stage.mechanic) : void 0;
            s.enemies.push({
              id: s.nextId++,
              kind: isArmored ? "crab" : "puffer",
              species,
              lane,
              x: center + (col - 1) * 42,
              y: -(s.topOverflow || 0) - 32 - row * 40,
              radius: isArmored ? 21 : 17,
              hp: hpVal,
              maxHp: hpVal,
              speed: (isArmored ? 33 : isAgile ? 49 : 42) * this.stage.mobSpeedMult * wm.speed,
              hitFlash: 0,
              wobbleOffset: Math.random() * 4,
              coinValue: isArmored ? 9 : 4,
              age: 0,
              nextActionAt: 0,
              vx: 0,
              stepDustTimer: 0.25 + Math.random() * 0.35,
              trait: waveTrait,
              shieldHp: traitShieldHp(waveTrait, hpVal)
            });
          }
        }
      }
      const isLaneTopBusy = (checkLane) => s.crates.some((c) => c.lane === checkLane && c.y < 105);
      if (!s.bossWarningShown || s.bossSpawned) {
        s.crateTimer -= dt;
      }
      if ((!s.bossWarningShown || s.bossSpawned) && s.crateTimer <= 0) {
        let lane = Math.random() < 0.5 ? 0 : 1;
        if (isLaneTopBusy(lane)) {
          const alt = lane === 0 ? 1 : 0;
          if (!isLaneTopBusy(alt)) {
            lane = alt;
          } else {
            s.crateTimer = 1.4;
          }
        }
        if (s.crateTimer <= 0) {
          s.crateTimer = s.bossSpawned ? 8.5 : this.mode === "dungeon" ? 4.4 : 5.4;
          const center = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
          const isStage1Tutorial = this.stage.globalStage === 1 && (this.save.tutorialStep === "STAGE_1" || this.save.tutorialStep === "INTRO_COMIC");
          const unequipped = this.save.equippedSlots.filter((id) => !s.squad.includes(id));
          const shouldDropHero = !isStage1Tutorial && s.squad.length < 4 && unequipped.length > 0 && Math.random() < 0.48;
          const hp = Math.round(
            (shouldDropHero ? 360 + progress * 340 : 210 + progress * 240) * this.stage.crateHpMult
          );
          const rewardHero = unequipped[0] || ["wukong", "needle", "flashlight", "bullet"][Math.floor(Math.random() * 4)];
          const crateBuffPool = [
            { type: "stream", label: "\u5F39\u9053+1" },
            { type: "firerate", label: "\u653B\u901F+12%" },
            { type: "damage", label: "\u706B\u529B+12%" },
            { type: "pierce", label: "\u7A7F\u900F+1" },
            { type: "crit", label: "\u66B4\u51FB+10%" },
            { type: "spread", label: "\u6563\u5C04\u9635\u578B" }
          ];
          const chosen = s.barricadeHp < s.maxBarricadeHp * 0.75 && Math.random() < 0.25 ? { type: "heal", label: "\u9632\u7EBF\u4FEE\u590D" } : crateBuffPool[Math.floor(Math.random() * crateBuffPool.length)];
          s.crates.push({
            id: s.nextId++,
            lane,
            x: center,
            y: -(s.topOverflow || 0) - 45,
            w: shouldDropHero ? 72 : 68,
            h: shouldDropHero ? 48 : 46,
            hp,
            maxHp: hp,
            speed: 25,
            hitFlash: 0,
            isGolden: shouldDropHero,
            rewardHero: shouldDropHero ? rewardHero : void 0,
            rewardType: shouldDropHero ? "hero" : chosen.type,
            badgeLabel: shouldDropHero ? HEROES[rewardHero] && HEROES[rewardHero].name || rewardHero : chosen.label
          });
        }
      }
      if (s.bossVillager) {
        const bv = s.bossVillager;
        bv.age += dt;
        if (bv.phase === "running") {
          const prevX = bv.x;
          const prevY = bv.y;
          const runDur = 2.35;
          const u = Math.min(1, bv.age / runDur);
          const easeT = 1 - Math.pow(1 - u, 1.55);
          const oneMinus = 1 - easeT;
          const weave = Math.sin(u * Math.PI * 2.2) * 16 * (1 - u);
          bv.x = oneMinus * oneMinus * bv.startX + 2 * oneMinus * easeT * bv.ctrlX + easeT * easeT * bv.targetX + weave;
          bv.y = oneMinus * oneMinus * bv.startY + 2 * oneMinus * easeT * bv.ctrlY + easeT * easeT * bv.targetY;
          const dx = bv.x - prevX;
          const dy = bv.y - prevY;
          bv.moveSpeed = dt > 1e-4 ? Math.hypot(dx, dy) / dt : 0;
          if (u < 0.995) {
            if (Math.abs(dx) > 0.15) {
              bv.facingDir = dx >= 0 ? 1 : -1;
            }
            bv.stepPhase += Math.min(24, Math.max(9, bv.moveSpeed * 0.12)) * dt;
            bv.dustTimer -= dt;
            if (bv.dustTimer <= 0 && bv.y > 16) {
              bv.dustTimer = 0.085;
              const backDirX = bv.moveSpeed > 1 ? -dx / Math.max(1, Math.hypot(dx, dy)) : -bv.facingDir;
              bv.dustPuffs.push({
                x: bv.x + backDirX * 10 + (Math.random() - 0.5) * 8,
                y: bv.y + 19,
                vx: backDirX * (22 + Math.random() * 18),
                vy: -10 - Math.random() * 12,
                r: 4,
                maxR: 10 + Math.random() * 4.5,
                life: 0.4,
                maxLife: 0.4,
                color: "rgba(254, 243, 199, 0.78)"
              });
            }
          } else {
            bv.moveSpeed = 0;
            bv.facingDir = Math.sin((bv.age - runDur) * 10) >= 0 ? -1 : 1;
          }
        } else if (bv.phase === "casting") {
          bv.moveSpeed = 0;
          bv.x += (bv.targetX - bv.x) * Math.min(1, dt * 8);
          bv.y += (bv.targetY - bv.y) * Math.min(1, dt * 8);
          bv.spellProgress = Math.min(1, bv.spellProgress + dt * 1.45);
          if (bv.spellProgress >= 1) {
            bv.phase = "trapped";
            bv.slamProgress = 0;
            s.screenShake = Math.max(s.screenShake, 10);
            soundFX.playCrateBreak();
            bv.groundRings.push(
              { x: bv.x, y: bv.y + 24, r: 14, maxR: 86, life: 0.48, maxLife: 0.48 },
              { x: bv.x, y: bv.y + 24, r: 10, maxR: 62, life: 0.36, maxLife: 0.36 }
            );
            const dustPalette = [
              "rgba(254, 243, 199, 0.92)",
              "rgba(241, 245, 249, 0.88)",
              "rgba(226, 232, 240, 0.86)",
              "rgba(253, 230, 138, 0.84)"
            ];
            for (let di = 0; di < 18; di++) {
              const side = di % 2 === 0 ? -1 : 1;
              const spreadX = (0.35 + Math.random() * 0.65) * side;
              const speed = 55 + Math.random() * 115;
              bv.dustPuffs.push({
                x: bv.x + spreadX * 18,
                y: bv.y + 20 + (Math.random() - 0.5) * 10,
                vx: spreadX * speed,
                vy: -12 - Math.random() * 44,
                r: 7 + Math.random() * 5,
                maxR: 18 + Math.random() * 13,
                life: 0.55 + Math.random() * 0.38,
                maxLife: 0.9,
                color: dustPalette[di % dustPalette.length]
              });
            }
            this._spawnParticles(s, bv.x, bv.y + 14, "#fde68a", 14);
            this._addFloatingText(s, bv.x - 16, bv.y - 54, "\u6728\u7B3C\u7838\u843D\uFF01\u51FB\u8D25\u9996\u9886\u8425\u6551", "#fef08a", 1.05);
          }
        } else if (bv.phase === "trapped") {
          bv.slamProgress = Math.min(1, bv.slamProgress + dt * 3.4);
          if (bv.slamProgress < 0.45 && Math.random() < 0.4) {
            const side = Math.random() < 0.5 ? -1 : 1;
            bv.dustPuffs.push({
              x: bv.x + side * (20 + Math.random() * 14),
              y: bv.y + 22,
              vx: side * (28 + Math.random() * 36),
              vy: -14 - Math.random() * 20,
              r: 6,
              maxR: 16 + Math.random() * 7,
              life: 0.48,
              maxLife: 0.48,
              color: "rgba(241, 245, 249, 0.78)"
            });
          }
        }
        if (bv.dustPuffs) {
          for (let i = bv.dustPuffs.length - 1; i >= 0; i--) {
            const dp = bv.dustPuffs[i];
            dp.life -= dt;
            if (dp.life <= 0) {
              bv.dustPuffs.splice(i, 1);
              continue;
            }
            dp.x += dp.vx * dt;
            dp.y += dp.vy * dt;
            dp.vx *= Math.pow(0.12, dt);
            dp.vy *= Math.pow(0.28, dt);
            const p = 1 - dp.life / dp.maxLife;
            dp.r = dp.r + (dp.maxR - dp.r) * Math.min(1, dt * 6 * (0.4 + p));
          }
        }
        if (bv.groundRings) {
          for (let i = bv.groundRings.length - 1; i >= 0; i--) {
            const gr = bv.groundRings[i];
            gr.life -= dt;
            if (gr.life <= 0) {
              bv.groundRings.splice(i, 1);
              continue;
            }
            const p = 1 - gr.life / gr.maxLife;
            gr.r = 12 + (gr.maxR - 12) * (1 - Math.pow(1 - p, 2.2));
          }
        }
      }
      if (updateBulletsAndEffects(weaponCtx, dt)) return;
      for (let i = s.enemies.length - 1; i >= 0; i--) {
        const e = s.enemies[i];
        e.age += dt;
        const isBossUnit = e.kind === "boss" || e.kind === "miniboss";
        if (e.burnUntil && e.burnUntil > now && e.burnDps && e.burnHeroId) {
          const burnDmg = e.burnDps * dt;
          e.hp -= burnDmg;
          s.heroDamage[e.burnHeroId] = (s.heroDamage[e.burnHeroId] || 0) + burnDmg;
          if (e.hp <= 0) {
            s.kills += 1;
            s.heroKills[e.burnHeroId] = (s.heroKills[e.burnHeroId] || 0) + 1;
            s.coins += e.coinValue;
            soundFX.playPop();
            this._spawnParticles(s, e.x, e.y, "#ef4444", isBossUnit ? 30 : 8);
            s.enemies.splice(i, 1);
            if (isBossUnit) {
              this._startBossDeathAnimation(s, e);
              return;
            }
            continue;
          }
        }
        const slowFactor = e.slowUntil && e.slowUntil > now ? e.slowMult || 0.62 : 1;
        if (isBossUnit) {
          if (s.scriptedLossPhase >= 1) {
            e.vx = 0;
            if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
            continue;
          }
          if (!e.isPhantom && this.stage.globalStage >= 4 && this.stage.mechanic) {
            const bm = this.stage.mechanic.bossMechanic;
            const hpRatio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
            let activeSkill = bm;
            if (bm === "gauntlet") {
              const phase = hpRatio > 0.66 ? 0 : hpRatio > 0.33 ? 1 : 2;
              if (phase !== s.mech.gauntletPhase && now - s.mech.lastPhaseAnnouncedAt > 600) {
                s.mech.gauntletPhase = phase;
                s.mech.lastPhaseAnnouncedAt = now;
                s.mech.bossShieldHp = 0;
                s.mech.reflectUntil = 0;
                const phaseName = phase === 0 ? "\u6F6E\u6C50\u62A4\u76FE" : phase === 1 ? "\u4EA1\u7075\u590D\u751F" : "\u6676\u58F3\u5F39\u53CD";
                this._addFloatingText(s, e.x, e.y - 46, `\u8F6E\u8F66\u6218 \xB7 ${phaseName}\uFF01`, "#fbbf24", 1.2);
              }
              activeSkill = phase === 0 ? "shield" : phase === 1 ? "revive" : "reflect";
            }
            if (activeSkill === "shield") {
              if (s.mech.bossShieldHp <= 0) {
                s.mech.shieldSkillTimer -= dt;
                if (s.mech.shieldSkillTimer <= 0) {
                  s.mech.shieldSkillTimer = 11;
                  s.mech.bossShieldMax = Math.round(e.maxHp * 0.14);
                  s.mech.bossShieldHp = s.mech.bossShieldMax;
                  this._addFloatingText(s, e.x, e.y - 40, "\u62A4\u76FE\u91CD\u5F00\uFF01", "#38bdf8", 1.1);
                  this._spawnParticles(s, e.x, e.y, "#38bdf8", 12);
                }
              }
            }
            if (activeSkill === "reflect") {
              if (s.mech.reflectUntil <= now) {
                s.mech.reflectTimer -= dt;
                if (s.mech.reflectTimer <= 0) {
                  s.mech.reflectTimer = 8;
                  s.mech.reflectUntil = now + 3e3;
                  this._addFloatingText(s, e.x, e.y - 42, "\u6676\u58F3\u5F39\u53CD \xB7 \u6682\u505C\u8F93\u51FA\uFF01", "#fde047", 1.15);
                  this._spawnParticles(s, e.x, e.y, "#fde047", 12);
                }
              }
            }
          }
          const prevX = e.x;
          const bossState = e.bossState || "patrol";
          const trailColor = this.mapCfg.bossType === "bee" ? "#fde047" : this.mapCfg.bossType === "puffer" ? "#67e8f9" : "#fef08a";
          if (bossState === "sieging") {
            e.siegeElapsed = (e.siegeElapsed || 0) + dt;
            const se = e.siegeElapsed;
            const anchorY = e.siegeAnchorY !== void 0 ? e.siegeAnchorY : BARRICADE_Y - e.radius - 16;
            const strikesDone = e.siegeStrikesDone || 0;
            const approachT = Math.min(1, se / 0.65);
            const approachEase = 1 - Math.pow(1 - approachT, 2);
            const entryY = e.returnStartY !== void 0 ? e.returnStartY : anchorY;
            const baseAnchorY = entryY + (anchorY - entryY) * approachEase;
            if (strikesDone === 0 && se >= 2) {
              e.siegeStrikesDone = 1;
              const strikeDmg = e.kind === "boss" ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              this._spawnParticles(s, e.x, BARRICADE_Y - 2, "#ef4444", 18);
              this._spawnParticles(s, e.x, BARRICADE_Y - 4, "#fde047", 10);
              this._addFloatingText(s, e.x, BARRICADE_Y - 28, `\u9632\u7EBF -${strikeDmg}`, "#fca5a5", 1.25);
              if (s.barricadeHp <= 0) {
                this._startPlayerDeathAnimation(s);
                return;
              }
            } else if (strikesDone === 1 && se >= 5.6) {
              e.siegeStrikesDone = 2;
              const strikeDmg = e.kind === "boss" ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              this._spawnParticles(s, e.x, BARRICADE_Y - 2, "#ef4444", 18);
              this._spawnParticles(s, e.x, BARRICADE_Y - 4, "#fde047", 10);
              this._addFloatingText(s, e.x, BARRICADE_Y - 28, `\u9632\u7EBF -${strikeDmg}`, "#fca5a5", 1.25);
              if (s.barricadeHp <= 0) {
                this._startPlayerDeathAnimation(s);
                return;
              }
            }
            let slamOffsetY = 0;
            if (se >= 1.3 && se < 2) {
              slamOffsetY = -14 * Math.sin((se - 1.3) / 0.7 * Math.PI * 0.5);
            } else if (se >= 2 && se < 2.38) {
              slamOffsetY = 16 * (1 - (se - 2) / 0.38);
            } else if (se >= 4.9 && se < 5.6) {
              slamOffsetY = -14 * Math.sin((se - 4.9) / 0.7 * Math.PI * 0.5);
            } else if (se >= 5.6 && se < 5.98) {
              slamOffsetY = 16 * (1 - (se - 5.6) / 0.38);
            }
            e.y = baseAnchorY + slamOffsetY;
            e.x += Math.sin(se * 3.4) * 14 * dt;
            e.x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, e.x));
            if (se >= 7.6) {
              e.bossState = "returning";
              e.returnElapsed = 0;
              e.returnStartX = e.x;
              e.returnStartY = e.y;
              e.lane = e.lane === 0 ? 1 : 0;
              e.returnEndX = this.mapCfg.bossType === "bee" ? WORLD_W / 2 : e.lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              e.returnEndY = 152;
              s.bossSummonTimer = Math.min(s.bossSummonTimer, 0.8);
              const returnCallout = this.mapCfg.bossType === "bee" ? "\u8702\u738B\u632F\u7FC5\u5347\u7A7A\uFF01" : this.mapCfg.bossType === "puffer" ? "\u55B7\u6D41\u8DC3\u56DE\u4E0A\u8DEF\uFF01" : "\u6C99\u66B4\u817E\u7A7A\u5F52\u4F4D\uFF01";
              this._addFloatingText(s, e.x, e.y - 44, returnCallout, "#7dd3fc", 1.15);
              this._spawnParticles(s, e.x, e.y + 18, trailColor, 18);
            }
          } else if (bossState === "returning") {
            const returnDur = 1.65;
            e.returnElapsed = (e.returnElapsed || 0) + dt;
            const rawT = Math.min(1, e.returnElapsed / returnDur);
            const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
            const startX = e.returnStartX !== void 0 ? e.returnStartX : e.x;
            const startY = e.returnStartY !== void 0 ? e.returnStartY : e.y;
            const endX = e.returnEndX !== void 0 ? e.returnEndX : WORLD_W / 2;
            const endY = e.returnEndY !== void 0 ? e.returnEndY : 152;
            const arcDir = startX < WORLD_W / 2 ? 1 : -1;
            const curveOffset = Math.sin(rawT * Math.PI) * arcDir * 36;
            e.x = Math.max(
              ROAD_LEFT + 34,
              Math.min(ROAD_RIGHT - 34, startX + (endX - startX) * ease + curveOffset)
            );
            e.y = startY + (endY - startY) * ease;
            e.stepDustTimer = (e.stepDustTimer || 0) - dt;
            if (e.stepDustTimer <= 0) {
              e.stepDustTimer = 0.045;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 32,
                y: e.y + 22 + Math.random() * 14,
                vx: (Math.random() - 0.5) * 34,
                vy: 38 + Math.random() * 34,
                life: 0.45,
                maxLife: 0.45,
                color: trailColor,
                size: 4.4
              });
            }
            if (rawT >= 1) {
              e.bossState = "patrol";
              e.age = 2;
              e.nextActionAt = e.age + 3.2;
              e.targetX = endX;
              this._spawnParticles(s, e.x, e.y + 18, trailColor, 18);
            }
          } else {
            if (e.y < 116 && e.age < 1.6) {
              e.y += 120 * dt;
              e.vx = 0;
            } else {
              const t = Math.max(0, e.age - 1.2);
              if (this.mapCfg.bossType === "bee") {
                const desiredX = WORLD_W / 2 + Math.sin(t * 1.28) * (RIGHT_LANE_CENTER - WORLD_W / 2 + 8);
                e.x += (desiredX - e.x) * Math.min(1, dt * 4.2 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 160 + Math.sin(t * 2.4) * 38;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 3.4 * slowFactor);
                } else {
                  e.y += (21 * dt + Math.sin(t * 2.2) * 12 * dt) * slowFactor;
                }
              } else if (this.mapCfg.bossType === "puffer") {
                if (e.age >= e.nextActionAt) {
                  e.nextActionAt = e.age + 4.2;
                  e.lane = e.lane === 0 ? 1 : 0;
                  this._spawnParticles(s, e.x, e.y + 22, "#67e8f9", 12);
                }
                const activeLaneCenter = (e.lane || 0) === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
                const desiredX = activeLaneCenter + Math.sin(t * 2) * 14;
                e.x += (desiredX - e.x) * Math.min(1, dt * 3.4 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 166 + Math.sin(t * 1.05) * 36;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 2.8 * slowFactor);
                } else {
                  e.y += (22 * dt + Math.cos(t * 1.8) * 10 * dt) * slowFactor;
                }
              } else {
                if (e.age >= e.nextActionAt) {
                  e.nextActionAt = e.age + 4;
                  this._spawnParticles(s, e.x, e.y + 18, "#fcd34d", 16);
                  e.lane = e.lane === 0 ? 1 : 0;
                  e.targetX = e.lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
                  this._addFloatingText(s, e.x, e.y - 42, "\u6C99\u66B4\u6A2A\u79FB\uFF01", "#fde047", 1.15);
                }
                const laneCenter = (e.lane || 0) === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
                const desiredX = (e.targetX !== void 0 ? e.targetX : laneCenter) + Math.sin(t * 2.6) * 12;
                e.x += (desiredX - e.x) * Math.min(1, dt * 7.5 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 162 + Math.sin(t * 1.45) * 32;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 2.8 * slowFactor);
                } else {
                  e.y += 23 * dt * slowFactor;
                }
              }
              e.x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, e.x));
            }
            if (e.y + e.radius >= BARRICADE_Y - 125) {
              e.bossState = "sieging";
              e.siegeElapsed = 0;
              e.siegeStrikesDone = 0;
              e.returnStartY = e.y;
              e.siegeAnchorY = BARRICADE_Y - e.radius - 16;
              this._addFloatingText(s, e.x, e.y - 44, "\u8FEB\u8FD1\u5F3A\u653B\uFF01", "#fb923c", 1.15);
              this._spawnParticles(s, e.x, e.y + e.radius * 0.5, "#fb923c", 14);
            }
          }
          e.vx = (e.x - prevX) / Math.max(1e-3, dt);
          if ((e.bossState || "patrol") === "patrol") {
            e.stepDustTimer = (e.stepDustTimer !== void 0 ? e.stepDustTimer : 0.35) - dt;
            if (e.stepDustTimer <= 0 && e.y > 40) {
              e.stepDustTimer = this.mapCfg.bossType === "bee" ? 0.24 : 0.36;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 26,
                y: e.y + (this.mapCfg.bossType === "bee" ? 38 : 28),
                vx: -e.vx * 0.12 + (Math.random() - 0.5) * 14,
                vy: -10 - Math.random() * 14,
                life: 0.42,
                maxLife: 0.42,
                color: trailColor,
                size: this.mapCfg.bossType === "bee" ? 3.2 : 4.2
              });
            }
          }
        } else {
          const prevX = e.x;
          const mobLane = e.lane !== void 0 ? e.lane : e.x < WORLD_W / 2 ? 0 : 1;
          const laneMin = mobLane === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
          const laneMax = mobLane === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
          if ((e.spawnAnimTimer || 0) > 0 && e.spawnAnimDuration) {
            e.spawnAnimTimer = Math.max(0, (e.spawnAnimTimer || 0) - dt);
            const p = 1 - e.spawnAnimTimer / e.spawnAnimDuration;
            const easeOut = 1 - Math.pow(1 - p, 2);
            const sx = e.spawnOriginX !== void 0 ? e.spawnOriginX : e.x;
            const sy = e.spawnOriginY !== void 0 ? e.spawnOriginY : e.y;
            const lx = e.spawnLandX !== void 0 ? e.spawnLandX : e.x;
            const ly = e.spawnLandY !== void 0 ? e.spawnLandY : e.y;
            e.x = sx + (lx - sx) * easeOut;
            e.y = sy + (ly - sy) * easeOut;
            if (e.spawnAnimTimer <= 0) {
              this._spawnParticles(s, e.x, e.y + 12, "#fde047", 6);
            }
          } else {
            let burrowSpeedMult = 1;
            if (e.trait === "burrower" && !e.isSplit) {
              const cycle = (e.age + e.wobbleOffset) % 5.2;
              const wasBurrowed = (e.burrowUntil || 0) > now;
              const isBurrowed = cycle >= 2.4 && cycle < 3.8;
              if (isBurrowed && !wasBurrowed) {
                e.burrowUntil = now + 1400;
                if (now - (e.traitAnnouncedAt || 0) > 900) {
                  e.traitAnnouncedAt = now;
                  this._addFloatingText(s, e.x, e.y - 12, "\u94BB\u5730\uFF01", "#a78bfa", 0.9);
                }
              } else if (!isBurrowed) {
                e.burrowUntil = 0;
              }
              burrowSpeedMult = (e.burrowUntil || 0) > now ? 1.9 : 1;
            }
            e.y += e.speed * slowFactor * burrowSpeedMult * dt;
            if (e.kind === "crab") {
              e.x += Math.sin(e.age * 3.4 + e.wobbleOffset) * 24 * slowFactor * dt;
            } else if (e.species === "agile") {
              e.x += Math.sin(e.age * 4.4 + e.wobbleOffset) * 14 * slowFactor * dt;
            }
            for (let ci = 0; ci < s.crates.length; ci++) {
              const c = s.crates[ci];
              const halfW = c.w * 0.48;
              const halfH = c.h * 0.46;
              const cTop = c.y - halfH;
              const cBot = c.y + halfH;
              if (e.y < cBot && cTop - e.y < e.radius + 52 && Math.abs(e.x - c.x) < halfW + e.radius + 8) {
                const leftRoom = c.x - halfW - e.radius - 2 >= laneMin;
                const rightRoom = c.x + halfW + e.radius + 2 <= laneMax;
                let dir = e.x < c.x ? -1 : 1;
                if (dir === -1 && !leftRoom && rightRoom) dir = 1;
                if (dir === 1 && !rightRoom && leftRoom) dir = -1;
                e.x += dir * 95 * slowFactor * dt;
              }
              const closestX = Math.max(c.x - halfW, Math.min(c.x + halfW, e.x));
              const closestY = Math.max(cTop, Math.min(cBot, e.y));
              const dx = e.x - closestX;
              const dy = e.y - closestY;
              const distSq = dx * dx + dy * dy;
              if (distSq < e.radius * e.radius) {
                const dist = Math.sqrt(distSq);
                if (dist < 1e-3) {
                  e.y = cTop - e.radius;
                } else {
                  const overlap = e.radius - dist;
                  e.x += dx / dist * overlap;
                  e.y += dy / dist * overlap;
                }
              }
            }
            const villagerObstacle = getBossVillagerSolidObstacle(s.bossVillager);
            if (villagerObstacle) {
              pushEnemyOutOfSolidObstacle(
                e,
                villagerObstacle,
                laneMin,
                laneMax,
                slowFactor,
                dt
              );
            }
          }
          e.x = Math.max(laneMin, Math.min(laneMax, e.x));
          e.vx = (e.x - prevX) / Math.max(1e-3, dt);
          e.stepDustTimer = (e.stepDustTimer !== void 0 ? e.stepDustTimer : 0.5) - dt;
          if (e.stepDustTimer <= 0 && e.y > 24 && e.y < BARRICADE_Y - 12 && (e.spawnAnimTimer || 0) <= 0) {
            e.stepDustTimer = e.species === "agile" ? 0.55 : 0.72;
            const dustColor = this.mapCfg.bossType === "puffer" ? "rgba(186, 230, 253, 0.75)" : this.mapCfg.bossType === "pharaoh" ? "rgba(253, 230, 138, 0.72)" : "rgba(217, 198, 152, 0.7)";
            s.particles.push({
              x: e.x + (Math.random() - 0.5) * 10,
              y: e.y + 18,
              vx: (Math.random() - 0.5) * 10,
              vy: -12,
              life: 0.32,
              maxLife: 0.32,
              color: dustColor,
              size: 2.6
            });
          }
        }
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 8);
        if (!isBossUnit && e.y + e.radius >= BARRICADE_Y) {
          const isExploder = e.trait === "exploder" && !e.isSplit;
          const dmg = e.kind === "crab" ? Math.round(120 * this.stage.mobHpMult) : isExploder ? Math.round(120 * this.stage.mobHpMult) : Math.round(60 * this.stage.mobHpMult);
          s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
          s.screenShake = isExploder ? 12 : 8;
          soundFX.playDamage();
          this._spawnParticles(s, e.x, BARRICADE_Y, isExploder ? "#fb923c" : "#ef4444", isExploder ? 20 : 12);
          this._addFloatingText(s, e.x, BARRICADE_Y - 22, isExploder ? `\u81EA\u7206 -${dmg}` : `\u9632\u7EBF -${dmg}`, isExploder ? "#fdba74" : "#fca5a5", 1.15);
          s.enemies.splice(i, 1);
          if (s.barricadeHp <= 0) {
            this._startPlayerDeathAnimation(s);
            return;
          }
        }
      }
      for (let i = 0; i < s.enemies.length; i++) {
        const a = s.enemies[i];
        if (a.kind === "boss" || a.kind === "miniboss" || (a.spawnAnimTimer || 0) > 0) continue;
        for (let j = i + 1; j < s.enemies.length; j++) {
          const b = s.enemies[j];
          if (b.kind === "boss" || b.kind === "miniboss" || (b.spawnAnimTimer || 0) > 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = (a.radius + b.radius) * 0.92;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1e-3 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const push = (minDist - dist) * 0.42;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
            const laneA = a.lane !== void 0 ? a.lane : a.x < WORLD_W / 2 ? 0 : 1;
            const minA = laneA === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
            const maxA = laneA === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
            a.x = Math.max(minA, Math.min(maxA, a.x));
            const laneB = b.lane !== void 0 ? b.lane : b.x < WORLD_W / 2 ? 0 : 1;
            const minB = laneB === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
            const maxB = laneB === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
            b.x = Math.max(minB, Math.min(maxB, b.x));
          }
        }
      }
      const villagerCrateBlocker = getBossVillagerSolidObstacle(s.bossVillager);
      const orderedCrates = s.crates.slice().sort((a, b) => b.y - a.y);
      for (const c of orderedCrates) {
        if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt * 8);
        const nextY = c.y + c.speed * dt;
        let stopY = Infinity;
        if (villagerCrateBlocker && c.y < villagerCrateBlocker.y && Math.abs(c.x - villagerCrateBlocker.x) < c.w * 0.5 + villagerCrateBlocker.halfW) {
          const blockerTop = villagerCrateBlocker.y - villagerCrateBlocker.halfH;
          stopY = Math.min(stopY, blockerTop - c.h / 2 - 2);
        }
        for (const other of orderedCrates) {
          if (other === c || other.y <= c.y) continue;
          if (Math.abs(c.x - other.x) >= (c.w + other.w) * 0.5 - 4) continue;
          stopY = Math.min(stopY, other.y - (c.h + other.h) * 0.5 - 2);
        }
        c.y = Number.isFinite(stopY) && nextY >= stopY - 1 ? stopY : nextY;
      }
      separateCrates(s.crates);
      for (let i = s.crates.length - 1; i >= 0; i--) {
        if (s.crates[i].y - s.crates[i].h / 2 > BARRICADE_Y + 20) {
          s.crates.splice(i, 1);
        }
      }
      s.particles = s.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      s.floaters = s.floaters.filter((f) => {
        f.y -= 38 * dt;
        f.life -= dt;
        return f.life > 0;
      });
    }
    update(dt) {
      if (this.bannerNotice) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.bannerNotice = null;
        }
      }
      const s = this.sim;
      if (!s) return;
      s.paused = this.paused || this.endResult !== null && !s.endingAnim;
      if (!s.paused && !s.ended && this.bgReady) {
        this.simNowMs += dt * 1e3;
        if (s.endingAnim) {
          this._updateEndingAnimation(s, dt);
        } else {
          this._updateSimulation(s, dt);
        }
      }
      this.hudTick += dt;
      if (this.hudTick > 0.12) {
        this.hudTick = 0;
        const pct = s.bossDefeated ? 100 : Math.min(99, Math.round(s.elapsed / s.totalDuration * 100));
        this.progressPct = pct;
        this.barricadeHp = Math.max(0, Math.round(s.barricadeHp));
        this.coinsEarned = s.coins;
        this.overdriveSec = Math.max(0, Math.ceil((s.overdriveUntil - this.simNowMs) / 1e3));
        let deltaTotal = 0;
        const deltaByHero = {};
        Object.keys(s.heroDamage).forEach((heroId) => {
          const cur = s.heroDamage[heroId] || 0;
          const prev = s.lastSampledHeroDamage[heroId] || 0;
          const diff = Math.max(0, cur - prev);
          if (diff > 0) {
            deltaByHero[heroId] = diff;
            deltaTotal += diff;
          }
          s.lastSampledHeroDamage[heroId] = cur;
        });
        s.dpsSamples.push({
          t: s.battleActiveSec,
          total: deltaTotal,
          perHero: deltaByHero
        });
        const cutoff = s.battleActiveSec - 2.5;
        while (s.dpsSamples.length > 0 && s.dpsSamples[0].t < cutoff) {
          s.dpsSamples.shift();
        }
        const windowSpan = Math.min(2.5, Math.max(0.5, s.battleActiveSec));
        let windowTotal = 0;
        const windowPerHero = {};
        for (let i = 0; i < s.dpsSamples.length; i++) {
          const sample = s.dpsSamples[i];
          windowTotal += sample.total;
          Object.keys(sample.perHero).forEach((heroId) => {
            windowPerHero[heroId] = (windowPerHero[heroId] || 0) + (sample.perHero[heroId] || 0);
          });
        }
        this.liveDps = Math.round(windowTotal / windowSpan);
        this.damageStats = s.squad.map((id) => ({
          heroId: id,
          damage: Math.round(s.heroDamage[id] || 0),
          kills: s.heroKills[id] || 0,
          dps: Math.round((windowPerHero[id] || 0) / windowSpan)
        }));
      }
    }
    render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
      this.viewportW = W;
      this.viewportH = H;
      if (this.sim) {
        const tr = getBattleTransform(W, H);
        this.sim.topOverflow = tr.topOverflow;
        this.sim.bottomOverflow = tr.bottomOverflow;
        renderBattleWorld(ctx, this.sim, this.mapCfg, this.simNowMs, W, H);
      }
      renderBattleHud(this, ctx, W, H, safeTop, safeBottom, hits);
    }
  };

  // src/unified/gameRuntime.ts
  var SAVE_KEY = "home_defense_save_v2";
  var SAVE_RESET_TOKEN = "home_defense_reset_20261207_fresh_v5";
  var VALID_TUTORIAL_STEPS = [
    "INTRO_COMIC",
    "STAGE_1",
    "POST_1_RESCUE_COMIC",
    "HOMELAND_1",
    "STAGE_2",
    "HOMELAND_2",
    "STAGE_3_LOSS",
    "HOMELAND_3_ENCOURAGE",
    "FORCE_UPGRADE",
    "STAGE_3_REMATCH",
    "DONE"
  ];
  var VALID_STAGE5_GUIDE_PHASES2 = [
    "NONE",
    "PRE_UPGRADE_DIALOGUE",
    "GUIDING_UPGRADES",
    "POST_UPGRADE_DIALOGUE",
    "READY_TO_CHALLENGE",
    "NO_UPGRADE_DIALOGUE",
    "COMPLETED"
  ];
  function sanitizeStage5FailGuidePhase2(raw) {
    if (typeof raw === "string" && VALID_STAGE5_GUIDE_PHASES2.includes(raw)) return raw;
    return "NONE";
  }
  function sanitizeTutorialStep(raw, clearedStages, unlockedHeroes) {
    if (typeof raw === "string" && VALID_TUTORIAL_STEPS.includes(raw)) return raw;
    return clearedStages.length > 0 || unlockedHeroes.length > 1 ? "DONE" : "INTRO_COMIC";
  }
  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }
  function sanitizeHeroId2(id) {
    return id && Object.prototype.hasOwnProperty.call(HEROES, id) ? id : null;
  }
  function sanitizeNpcId2(id) {
    return id && Object.prototype.hasOwnProperty.call(NPCS, id) ? id : null;
  }
  function syncHeroClassLoadouts(save) {
    const unlockedClasses = Array.from(
      /* @__PURE__ */ new Set([
        "gun",
        ...(save.unlockedHeroClasses || []).filter((cid) => cid in HERO_CLASSES)
      ])
    );
    const activeHeroClass = save.activeHeroClass && unlockedClasses.includes(save.activeHeroClass) ? save.activeHeroClass : "gun";
    const unlockedHeroes = Array.from(
      new Set((save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id)))
    );
    const heroCharacterLevels = { ...save.heroCharacterLevels || {} };
    const heroCharacterBreakthroughs = {
      ...save.heroCharacterBreakthroughs || {}
    };
    const heroLevels = { ...save.heroLevels || {} };
    const weaponBreakthroughs = { ...save.weaponBreakthroughs || {} };
    let heroMetaChanged = false;
    unlockedClasses.forEach((cid) => {
      var _a;
      if (!heroCharacterLevels[cid]) {
        heroCharacterLevels[cid] = 1;
        heroMetaChanged = true;
      }
      if (heroCharacterBreakthroughs[cid] === void 0) {
        heroCharacterBreakthroughs[cid] = 0;
        heroMetaChanged = true;
      }
      const defWep = getHeroDefaultWeapon(cid);
      const targetLv = heroCharacterLevels[cid] || 1;
      const targetBt = (_a = heroCharacterBreakthroughs[cid]) != null ? _a : 0;
      if (heroLevels[defWep] !== targetLv) {
        heroLevels[defWep] = targetLv;
        heroMetaChanged = true;
      }
      if (weaponBreakthroughs[defWep] !== targetBt) {
        weaponBreakthroughs[defWep] = targetBt;
        heroMetaChanged = true;
      }
    });
    const equippedSlots = getHeroActiveLoadout({
      equippedSlots: save.equippedSlots || [],
      unlockedHeroes,
      clearedStages: save.clearedStages || [],
      maxUnlockedStage: save.maxUnlockedStage || 1,
      weaponBreakthroughs,
      heroCharacterBreakthroughs
    });
    const avatarHeroClass = save.avatarHeroClass && unlockedClasses.includes(save.avatarHeroClass) ? save.avatarHeroClass : void 0;
    const rawAvatarId = save.avatarId;
    const avatarId = rawAvatarId && (rawAvatarId in HERO_CLASSES && unlockedClasses.includes(rawAvatarId) || rawAvatarId in NPCS && (save.unlockedNpcs || []).includes(rawAvatarId)) ? rawAvatarId : avatarHeroClass;
    const slotsChanged = equippedSlots.length !== (save.equippedSlots || []).length || equippedSlots.some((id, idx) => {
      var _a;
      return ((_a = save.equippedSlots) == null ? void 0 : _a[idx]) !== id;
    });
    const classesChanged = activeHeroClass !== save.activeHeroClass || avatarHeroClass !== save.avatarHeroClass || avatarId !== save.avatarId || unlockedClasses.length !== (save.unlockedHeroClasses || []).length;
    const unlockedChanged = unlockedHeroes.length !== (save.unlockedHeroes || []).length;
    if (!slotsChanged && !classesChanged && !unlockedChanged && !heroMetaChanged) return save;
    return {
      ...save,
      activeHeroClass,
      unlockedHeroClasses: unlockedClasses,
      avatarHeroClass,
      avatarId,
      heroCharacterLevels,
      heroCharacterBreakthroughs,
      heroLevels,
      weaponBreakthroughs,
      unlockedHeroes,
      equippedSlots
    };
  }
  function sanitizeFeatureId2(id) {
    return FEATURE_UNLOCK_ORDER.includes(id) ? id : null;
  }
  function checkFeatureQualified(featureId, clearedStages, unlockedNpcs) {
    const cleared = Array.isArray(clearedStages) ? clearedStages : [];
    const npcs = Array.isArray(unlockedNpcs) ? unlockedNpcs : [];
    const maxCleared = cleared.length > 0 ? Math.max(...cleared) : 0;
    switch (featureId) {
      case "checkin":
        return cleared.includes(4) || maxCleared >= 4 || npcs.includes("npc_medic");
      case "shop":
        return cleared.includes(5) || maxCleared >= 5 || npcs.includes("npc_pearl");
      default:
        return false;
    }
  }
  function applyShardUnlocks(save) {
    if (save.tutorialStep && save.tutorialStep !== "DONE") {
      return syncHeroClassLoadouts(save);
    }
    const unlockReq = getWeaponShardsRequired(1);
    let changed = false;
    const unlockedHeroes = [...save.unlockedHeroes || []];
    const heroLevels = { ...save.heroLevels || {} };
    const weaponShards = { ...save.weaponShards || {} };
    const unlockedHeroClasses = Array.from(/* @__PURE__ */ new Set(["gun", ...save.unlockedHeroClasses || []]));
    const heroCharacterLevels = { ...save.heroCharacterLevels || {} };
    const heroCharacterBreakthroughs = { ...save.heroCharacterBreakthroughs || {} };
    const cleared = save.clearedStages || [];
    const maxCleared = cleared.length > 0 ? Math.max(...cleared) : 0;
    HERO_CLASS_ORDER.forEach((cid) => {
      var _a;
      const reqStage = HERO_CLASSES[cid].unlockStage;
      if (reqStage > 0 && !unlockedHeroClasses.includes(cid) && (cleared.includes(reqStage) || maxCleared >= reqStage)) {
        unlockedHeroClasses.push(cid);
        heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
        heroCharacterBreakthroughs[cid] = (_a = heroCharacterBreakthroughs[cid]) != null ? _a : 0;
        changed = true;
      }
    });
    EQUIPPABLE_WEAPON_ORDER.forEach((heroId) => {
      if (unlockedHeroes.includes(heroId)) return;
      const cfg = HEROES[heroId];
      const stageReached = typeof (cfg == null ? void 0 : cfg.unlockStage) === "number" && (cleared.includes(cfg.unlockStage) || maxCleared >= cfg.unlockStage);
      const shards = weaponShards[heroId] || 0;
      if (stageReached) {
        unlockedHeroes.push(heroId);
        heroLevels[heroId] = heroLevels[heroId] || 1;
        changed = true;
      } else if (shards >= unlockReq) {
        unlockedHeroes.push(heroId);
        heroLevels[heroId] = heroLevels[heroId] || 1;
        weaponShards[heroId] = shards - unlockReq;
        changed = true;
      }
    });
    const nextSave = syncHeroClassLoadouts({
      ...save,
      unlockedHeroClasses,
      heroCharacterLevels,
      heroCharacterBreakthroughs,
      unlockedHeroes,
      heroLevels,
      weaponShards
    });
    if (!changed && nextSave === save) return save;
    return nextSave;
  }
  function repairTutorialProgress(save) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
    const step = save.tutorialStep || "DONE";
    const tutorialSubStep = typeof save.tutorialSubStep === "number" ? Math.max(0, Math.min(3, Math.floor(save.tutorialSubStep))) : 0;
    const tutorialComicPage = typeof save.tutorialComicPage === "number" ? Math.max(0, Math.floor(save.tutorialComicPage)) : 0;
    const tutorialRewardClaimedSteps = Array.isArray(save.tutorialRewardClaimedSteps) ? Array.from(new Set(save.tutorialRewardClaimedSteps.map(String))) : [];
    if (step === "DONE") {
      return { ...save, tutorialSubStep, tutorialComicPage, tutorialRewardClaimedSteps };
    }
    const unlockedHeroes = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
    const heroLevels = { ...save.heroLevels || {} };
    const weaponShards = { ...save.weaponShards || {} };
    const gunLoadout = [];
    const materials = {
      green: (_b = (_a = save.materials) == null ? void 0 : _a.green) != null ? _b : 4,
      blue: (_d = (_c = save.materials) == null ? void 0 : _c.blue) != null ? _d : 0,
      purple: (_f = (_e = save.materials) == null ? void 0 : _e.purple) != null ? _f : 0,
      gold: (_h = (_g = save.materials) == null ? void 0 : _g.gold) != null ? _h : 0
    };
    const unlockedNpcs = [...save.unlockedNpcs || []];
    const npcLevels = { ...save.npcLevels || {} };
    const ensureGunWeapon = (hid, equip) => {
      if (isDefaultHeroWeapon(hid)) return;
      if (!unlockedHeroes.includes(hid)) unlockedHeroes.push(hid);
      heroLevels[hid] = heroLevels[hid] || 1;
      if (equip && !gunLoadout.includes(hid) && gunLoadout.length < 2) gunLoadout.push(hid);
    };
    const ensureNpc = (nid) => {
      if (!unlockedNpcs.includes(nid)) unlockedNpcs.push(nid);
      npcLevels[nid] = npcLevels[nid] || 1;
    };
    let selectedStage = save.selectedStage;
    let maxUnlockedStage = Math.max(1, save.maxUnlockedStage);
    let coins = save.coins;
    let tutorialUpgradedInForce = Boolean(save.tutorialUpgradedInForce);
    if (step === "INTRO_COMIC" || step === "STAGE_1") {
      selectedStage = 1;
      unlockedHeroes.length = 0;
    } else if (step === "POST_1_RESCUE_COMIC" || step === "HOMELAND_1") {
      selectedStage = 2;
      maxUnlockedStage = Math.max(2, maxUnlockedStage);
      ensureNpc("npc_scout");
      if (step === "HOMELAND_1" && tutorialRewardClaimedSteps.includes("HOMELAND_1")) {
        ensureGunWeapon("flashlight", true);
      }
    } else if (step === "STAGE_2") {
      selectedStage = 2;
      maxUnlockedStage = Math.max(2, maxUnlockedStage);
      ensureGunWeapon("flashlight", true);
      ensureNpc("npc_scout");
    } else if (step === "HOMELAND_2") {
      selectedStage = 3;
      maxUnlockedStage = Math.max(3, maxUnlockedStage);
      ensureGunWeapon("flashlight", true);
      ensureNpc("npc_scout");
      ensureNpc("npc_forager");
      if (tutorialRewardClaimedSteps.includes("HOMELAND_2")) ensureGunWeapon("sausage", false);
    } else if (step === "STAGE_3_LOSS" || step === "HOMELAND_3_ENCOURAGE") {
      selectedStage = 3;
      maxUnlockedStage = Math.max(3, maxUnlockedStage);
      ensureGunWeapon("flashlight", true);
      ensureGunWeapon("sausage", false);
      ensureNpc("npc_scout");
      ensureNpc("npc_forager");
    } else if (step === "FORCE_UPGRADE") {
      selectedStage = 3;
      maxUnlockedStage = Math.max(3, maxUnlockedStage);
      ensureGunWeapon("flashlight", true);
      ensureGunWeapon("sausage", false);
      ensureNpc("npc_scout");
      ensureNpc("npc_forager");
      if (!tutorialUpgradedInForce) {
        materials.green = Math.max(materials.green, 8);
        coins = Math.max(coins, 240);
      }
    } else if (step === "STAGE_3_REMATCH") {
      selectedStage = 3;
      maxUnlockedStage = Math.max(3, maxUnlockedStage);
      tutorialUpgradedInForce = true;
      ensureGunWeapon("flashlight", true);
      ensureGunWeapon("sausage", false);
      ensureNpc("npc_scout");
      ensureNpc("npc_forager");
    }
    const existingSlot0 = (save.equippedSlots || [])[0];
    if (!["INTRO_COMIC", "STAGE_1", "POST_1_RESCUE_COMIC"].includes(step) && existingSlot0 && !isDefaultHeroWeapon(existingSlot0) && HEROES[existingSlot0] && unlockedHeroes.includes(existingSlot0)) {
      gunLoadout[0] = existingSlot0;
    }
    return {
      ...save,
      selectedStage,
      maxUnlockedStage,
      coins,
      materials,
      activeHeroClass: "gun",
      unlockedHeroClasses: ["gun"],
      heroCharacterLevels: {
        ...save.heroCharacterLevels || {},
        gun: ((_i = save.heroCharacterLevels) == null ? void 0 : _i.gun) || 1
      },
      heroCharacterBreakthroughs: {
        ...save.heroCharacterBreakthroughs || {},
        gun: (_k = (_j = save.heroCharacterBreakthroughs) == null ? void 0 : _j.gun) != null ? _k : 0
      },
      unlockedHeroes,
      heroLevels,
      weaponShards,
      equippedSlots: step === "INTRO_COMIC" || step === "STAGE_1" ? [] : gunLoadout.slice(0, 2),
      unlockedNpcs,
      npcLevels,
      idleAssignedNpcs: [...unlockedNpcs],
      tutorialStep: step,
      tutorialUpgradedInForce,
      tutorialSubStep,
      tutorialComicPage,
      tutorialRewardClaimedSteps
    };
  }
  function sanitizeSaveObject(parsed) {
    if (!parsed || typeof parsed !== "object") {
      const def = cloneObj(DEFAULT_SAVE);
      def.idleLastClaimAt = Date.now();
      return applyTimedStaminaRegen(syncHeroClassLoadouts(def));
    }
    const heroLevels = { ...DEFAULT_SAVE.heroLevels };
    Object.entries(parsed.heroLevels || {}).forEach(([k, v]) => {
      const mapped = sanitizeHeroId2(k);
      if (mapped && typeof v === "number" && v > 0) {
        heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
      }
    });
    const weaponShards = { ...DEFAULT_SAVE.weaponShards };
    Object.entries(parsed.weaponShards || {}).forEach(([k, v]) => {
      const mapped = sanitizeHeroId2(k);
      if (mapped && typeof v === "number" && v >= 0) weaponShards[mapped] = v;
    });
    const unlockedList = Array.isArray(parsed.unlockedHeroes) ? parsed.unlockedHeroes.map((id) => sanitizeHeroId2(String(id))).filter((id) => id !== null && !isDefaultHeroWeapon(id)) : DEFAULT_SAVE.unlockedHeroes;
    const unlockedHeroes = Array.from(/* @__PURE__ */ new Set([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList]));
    const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses) ? parsed.unlockedHeroClasses.filter((id) => id in HERO_CLASSES) : [];
    const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
    const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
    const unlockedHeroClasses = Array.from(
      /* @__PURE__ */ new Set([
        "gun",
        ...rawUnlockedClasses,
        ...HERO_CLASS_ORDER.filter((cid) => {
          const req = HERO_CLASSES[cid].unlockStage;
          return req > 0 && (clearedList.includes(req) || maxCleared >= req);
        })
      ])
    );
    const activeHeroClass = parsed.activeHeroClass && parsed.activeHeroClass in HERO_CLASSES && unlockedHeroClasses.includes(parsed.activeHeroClass) ? parsed.activeHeroClass : "gun";
    const heroCharacterLevels = { gun: 1 };
    Object.entries(parsed.heroCharacterLevels || {}).forEach(([k, v]) => {
      if (k in HERO_CLASSES && typeof v === "number" && v >= 1) {
        heroCharacterLevels[k] = Math.min(25, Math.floor(v));
      }
    });
    unlockedHeroClasses.forEach((cid) => {
      heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
    });
    const heroCharacterBreakthroughs = { gun: 0 };
    Object.entries(parsed.heroCharacterBreakthroughs || {}).forEach(([k, v]) => {
      if (k in HERO_CLASSES && typeof v === "number" && v >= 0) {
        heroCharacterBreakthroughs[k] = Math.min(3, Math.floor(v));
      }
    });
    unlockedHeroClasses.forEach((cid) => {
      var _a;
      heroCharacterBreakthroughs[cid] = (_a = heroCharacterBreakthroughs[cid]) != null ? _a : 0;
    });
    const weaponBreakthroughs = {};
    Object.entries(parsed.weaponBreakthroughs || {}).forEach(([k, v]) => {
      const mapped = sanitizeHeroId2(k);
      if (mapped && typeof v === "number" && v >= 0) {
        weaponBreakthroughs[mapped] = Math.min(3, Math.floor(v));
      }
    });
    const materials = { ...DEFAULT_SAVE.materials };
    const rawMats = parsed.materials || {};
    MATERIAL_TIER_ORDER.forEach((tier) => {
      const val = rawMats[tier];
      if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
        materials[tier] = Math.floor(val);
      }
    });
    const rawEquipped = Array.isArray(parsed.equippedSlots) ? parsed.equippedSlots.map((id) => sanitizeHeroId2(String(id))).filter((id) => id !== null && !isDefaultHeroWeapon(id) && unlockedHeroes.includes(id)) : [];
    const maxUnlockedStage = typeof parsed.maxUnlockedStage === "number" ? parsed.maxUnlockedStage : 1;
    const equippedSlots = getHeroActiveLoadout({
      equippedSlots: rawEquipped,
      unlockedHeroes,
      clearedStages: clearedList,
      maxUnlockedStage,
      weaponBreakthroughs,
      heroCharacterBreakthroughs
    });
    const unlockedNpcs = Array.from(
      new Set(
        Array.isArray(parsed.unlockedNpcs) ? parsed.unlockedNpcs.map((id) => sanitizeNpcId2(String(id))).filter(Boolean) : []
      )
    );
    const npcLevels = {};
    Object.entries(parsed.npcLevels || {}).forEach(([k, v]) => {
      const mapped = sanitizeNpcId2(k);
      if (mapped && typeof v === "number" && v >= 1) {
        npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
      }
    });
    unlockedNpcs.forEach((id) => {
      npcLevels[id] = npcLevels[id] || 1;
    });
    const npcShards = {};
    Object.entries(parsed.npcShards || {}).forEach(([k, v]) => {
      const mapped = sanitizeNpcId2(k);
      if (mapped && typeof v === "number" && v >= 0) npcShards[mapped] = Math.floor(v);
    });
    const npcRescuedByHero = {};
    Object.entries(parsed.npcRescuedByHero || {}).forEach(([k, v]) => {
      const mapped = sanitizeNpcId2(k);
      if (mapped && typeof v === "string" && v in HERO_CLASSES) npcRescuedByHero[mapped] = v;
    });
    const idleAssignedNpcs = [...unlockedNpcs];
    const idleLastClaimAt = typeof parsed.idleLastClaimAt === "number" && parsed.idleLastClaimAt > 0 ? parsed.idleLastClaimAt : Date.now();
    const idleQuickUsedToday = typeof parsed.idleQuickUsedToday === "number" && parsed.idleQuickUsedToday >= 0 ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday)) : 0;
    const migratedTutorialStep = sanitizeTutorialStep(parsed.tutorialStep, clearedList, unlockedHeroes);
    const unlockedFeatures = Array.isArray(parsed.unlockedFeatures) ? Array.from(
      new Set(parsed.unlockedFeatures.map((id) => sanitizeFeatureId2(String(id))).filter(Boolean))
    ) : FEATURE_UNLOCK_ORDER.filter((fid) => checkFeatureQualified(fid, clearedList, unlockedNpcs));
    const pendingFeatureUnlocks = Array.isArray(parsed.pendingFeatureUnlocks) ? Array.from(
      new Set(
        parsed.pendingFeatureUnlocks.map((id) => sanitizeFeatureId2(String(id))).filter((id) => id && unlockedFeatures.includes(id))
      )
    ) : [];
    const guidedFeature = parsed.guidedFeature && sanitizeFeatureId2(String(parsed.guidedFeature)) ? sanitizeFeatureId2(String(parsed.guidedFeature)) : null;
    const pendingNpcWelcomes = Array.isArray(parsed.pendingNpcWelcomes) ? Array.from(
      new Set(
        parsed.pendingNpcWelcomes.map((id) => sanitizeNpcId2(String(id))).filter((id) => id && unlockedNpcs.includes(id))
      )
    ) : [];
    const rawStage5Phase = sanitizeStage5FailGuidePhase2(parsed.stage5FailGuidePhase);
    const prelimSave = applyTimedStaminaRegen(
      repairTutorialProgress(
        applyShardUnlocks({
          ...cloneObj(DEFAULT_SAVE),
          ...parsed,
          tutorialStep: migratedTutorialStep,
          tutorialUpgradedInForce: Boolean(parsed.tutorialUpgradedInForce),
          heroLevels,
          weaponShards,
          unlockedHeroes,
          equippedSlots,
          activeHeroClass,
          unlockedHeroClasses,
          heroCharacterLevels,
          heroCharacterBreakthroughs,
          weaponBreakthroughs,
          materials,
          unlockedNpcs,
          npcLevels,
          npcShards,
          npcRescuedByHero,
          idleAssignedNpcs,
          unlockedFeatures,
          pendingFeatureUnlocks,
          guidedFeature,
          pendingNpcWelcomes,
          stage5LostPending: Boolean(parsed.stage5LostPending),
          stage5FailGuidePhase: rawStage5Phase,
          stage3VictoryGuidePending: Boolean(parsed.stage3VictoryGuidePending),
          staminaLastRegenAt: typeof parsed.staminaLastRegenAt === "number" && parsed.staminaLastRegenAt > 0 ? parsed.staminaLastRegenAt : 0,
          idleLastClaimAt,
          idleQuickUsedToday,
          claimedMapMilestones: {
            ...DEFAULT_SAVE.claimedMapMilestones,
            ...parsed.claimedMapMilestones || {}
          },
          dailyShopBought: parsed.dailyShopBought || {},
          firstRechargeClaimed: parsed.firstRechargeClaimed || {}
        })
      )
    );
    const hasClearedStage5 = prelimSave.clearedStages.includes(5);
    let reconciledStage5Pending = Boolean(prelimSave.stage5LostPending) && !hasClearedStage5;
    let reconciledStage5Phase = prelimSave.stage5FailGuidePhase || "NONE";
    if (hasClearedStage5) {
      reconciledStage5Pending = false;
      reconciledStage5Phase = reconciledStage5Phase === "NONE" || reconciledStage5Phase === "COMPLETED" ? reconciledStage5Phase : "COMPLETED";
    } else if (reconciledStage5Pending) {
      const hasUpgradesNow = hasStage5FailUpgradeAvailable(prelimSave);
      if (reconciledStage5Phase !== "POST_UPGRADE_DIALOGUE" && reconciledStage5Phase !== "READY_TO_CHALLENGE") {
        if (hasUpgradesNow) {
          reconciledStage5Phase = "PRE_UPGRADE_DIALOGUE";
        } else if (reconciledStage5Phase === "GUIDING_UPGRADES") {
          reconciledStage5Phase = "POST_UPGRADE_DIALOGUE";
        } else {
          reconciledStage5Phase = "NO_UPGRADE_DIALOGUE";
        }
      }
    }
    return {
      ...prelimSave,
      stage5LostPending: reconciledStage5Pending,
      stage5FailGuidePhase: reconciledStage5Phase,
      stage3VictoryGuidePending: Boolean(prelimSave.stage3VictoryGuidePending) && !prelimSave.clearedStages.includes(4)
    };
  }
  function loadSaveData() {
    try {
      if (!getStorage(SAVE_RESET_TOKEN)) {
        removeStorage(SAVE_KEY);
        setStorage(SAVE_RESET_TOKEN, "1");
        return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
      }
      const raw = getStorage(SAVE_KEY);
      if (!raw) {
        return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
      }
      return sanitizeSaveObject(JSON.parse(raw));
    } catch (e) {
      return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
    }
  }
  function startUnifiedGame(container) {
    var _a, _b, _c, _d, _e, _f;
    const mg = getMiniGameApi();
    const isMiniGame = isMiniGameRuntime();
    const canvas = isMiniGame && mg && mg.createCanvas ? mg.createCanvas() : document.createElement("canvas");
    if (!isMiniGame && typeof document !== "undefined") {
      canvas.style.display = "block";
      canvas.style.touchAction = "none";
      canvas.style.userSelect = "none";
      if (container) {
        container.innerHTML = "";
        container.appendChild(canvas);
      } else if (!canvas.parentElement) {
        document.body.appendChild(canvas);
      }
    }
    const ctx = canvas.getContext("2d");
    ensureRoundRectPolyfill(ctx);
    let viewport = computeViewport(container == null ? void 0 : container.clientWidth, container == null ? void 0 : container.clientHeight);
    let screenState = "SPLASH";
    let loadingTarget = "LOBBY";
    let lobbyForcedTab = null;
    let battleMode = "normal";
    let activeScreen = null;
    const hits = makeHitRegistry();
    function applyCanvasSize() {
      viewport = computeViewport(container == null ? void 0 : container.clientWidth, container == null ? void 0 : container.clientHeight);
      canvas.width = Math.max(1, Math.round(viewport.screenW * viewport.dpr));
      canvas.height = Math.max(1, Math.round(viewport.screenH * viewport.dpr));
      if (canvas.style) {
        canvas.style.width = `${viewport.screenW}px`;
        canvas.style.height = `${viewport.screenH}px`;
      }
      if (screenState === "BATTLE" && activeScreen && activeScreen.setViewport) {
        activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
      }
    }
    applyCanvasSize();
    let save = loadSaveData();
    soundFX.setSoundEnabled(save.soundEnabled !== false);
    soundFX.setSoundVolume(typeof save.soundVolume === "number" ? save.soundVolume : 0.85);
    soundFX.setMusicEnabled(save.musicEnabled !== false);
    soundFX.setMusicVolume(typeof save.musicVolume === "number" ? save.musicVolume : 0.78);
    function persistSave(nextSave) {
      save = applyTimedStaminaRegen(applyShardUnlocks(nextSave));
      soundFX.setSoundEnabled(save.soundEnabled !== false);
      soundFX.setSoundVolume(typeof save.soundVolume === "number" ? save.soundVolume : 0.85);
      soundFX.setMusicEnabled(save.musicEnabled !== false);
      soundFX.setMusicVolume(typeof save.musicVolume === "number" ? save.musicVolume : 0.78);
      try {
        setStorage(SAVE_KEY, JSON.stringify(save));
      } catch (e) {
      }
      if (screenState === "LOBBY" && activeScreen && activeScreen.setSave) {
        activeScreen.setSave(save);
      } else if (screenState === "BATTLE" && activeScreen) {
        activeScreen.save = save;
      }
    }
    function updateSave(updater) {
      const next = updater(save);
      persistSave(next);
    }
    function resetSave() {
      removeStorage(SAVE_KEY);
      const fresh = syncHeroClassLoadouts({
        ...cloneObj(DEFAULT_SAVE),
        idleLastClaimAt: Date.now()
      });
      lobbyForcedTab = null;
      persistSave(fresh);
      enterScreen("SPLASH");
    }
    function replaceSaveFromCloud(rawCloudSave) {
      const sanitized = sanitizeSaveObject(rawCloudSave);
      persistSave(sanitized);
      return sanitized;
    }
    function launchTutorialStage(stageNum) {
      const clampedStage = Math.min(30, Math.max(1, stageNum));
      updateSave((prev) => ({
        ...prev,
        selectedStage: clampedStage,
        maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
        stamina: prev.stamina >= BATTLE_STAMINA_COST ? prev.stamina - BATTLE_STAMINA_COST : prev.stamina
      }));
      battleMode = "normal";
      loadingTarget = "BATTLE";
      enterScreen("LOADING");
    }
    function enterScreen(nextState) {
      screenState = nextState;
      hits.clear();
      if (nextState === "SPLASH") {
        soundFX.setBgmDucked(false);
        soundFX.playBgm("lobby");
        activeScreen = new SplashScreen(
          () => {
            if (save.tutorialStep === "INTRO_COMIC" || save.tutorialStep === "POST_1_RESCUE_COMIC") {
              enterScreen("COMIC");
              return;
            }
            lobbyForcedTab = save.tutorialStep !== "DONE" || save.stage5LostPending && !(save.clearedStages || []).includes(5) ? "IDLE" : null;
            loadingTarget = "LOBBY";
            enterScreen("LOADING");
          },
          { selectedStage: save.selectedStage }
        );
        return;
      }
      if (nextState === "LOADING") {
        soundFX.setBgmDucked(false);
        soundFX.playBgm(loadingTarget === "BATTLE" ? "battle" : "lobby");
        const targetStage = STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
        const targetMap = MAPS2.find((m) => m.id === targetStage.mapId) || MAPS2[0];
        activeScreen = new LoadingScreen({
          label: loadingTarget === "BATTLE" ? `\u6B63\u5728\u90E8\u7F72\u7B2C ${save.selectedStage} \u5173\u82F1\u96C4\u4E0E\u602A\u6F6E` : "\u6B63\u5728\u8FDB\u5165\u6E38\u620F\u4E3B\u754C\u9762",
          durationMs: loadingTarget === "BATTLE" ? 950 : 1100,
          preloadUrls: [loadingTarget === "BATTLE" ? targetMap.battleBg : GAME_IMAGES2.campWorldMap],
          biomeType: loadingTarget === "BATTLE" ? targetMap.bossType : void 0,
          onComplete: () => {
            enterScreen(loadingTarget);
          }
        });
        return;
      }
      if (nextState === "COMIC") {
        soundFX.setBgmDucked(false);
        soundFX.playBgm("lobby");
        const storyId = save.tutorialStep === "POST_1_RESCUE_COMIC" ? "rescue" : "intro";
        activeScreen = new ComicScreen(
          storyId,
          () => {
            if (save.tutorialStep === "POST_1_RESCUE_COMIC") {
              updateSave((prev) => ({
                ...prev,
                tutorialStep: "HOMELAND_1",
                tutorialSubStep: 0,
                tutorialComicPage: 0
              }));
              lobbyForcedTab = "IDLE";
              enterScreen("LOBBY");
              return;
            }
            updateSave(
              (prev) => syncHeroClassLoadouts({
                ...prev,
                tutorialStep: "STAGE_1",
                tutorialSubStep: 0,
                tutorialComicPage: 0,
                selectedStage: 1,
                maxUnlockedStage: Math.max(1, prev.maxUnlockedStage),
                unlockedHeroes: [],
                equippedSlots: [],
                stamina: Math.max(BATTLE_STAMINA_COST, prev.stamina) - BATTLE_STAMINA_COST
              })
            );
            battleMode = "normal";
            loadingTarget = "BATTLE";
            enterScreen("LOADING");
          },
          {
            initialPage: save.tutorialComicPage || 0,
            onPageChange: (pageIdx) => {
              updateSave((prev) => ({
                ...prev,
                tutorialComicPage: pageIdx
              }));
            }
          }
        );
        return;
      }
      if (nextState === "LOBBY") {
        soundFX.setBgmDucked(false);
        soundFX.playBgm("lobby");
        const initialTab = lobbyForcedTab || "IDLE";
        lobbyForcedTab = null;
        activeScreen = new LobbyScreen(
          save,
          updateSave,
          (mode) => {
            battleMode = mode || "normal";
            loadingTarget = "BATTLE";
            enterScreen("LOADING");
          },
          resetSave,
          replaceSaveFromCloud,
          {
            forcedTab: initialTab,
            onLaunchTutorialStage: launchTutorialStage
          }
        );
        return;
      }
      if (nextState === "BATTLE") {
        soundFX.setBgmDucked(false);
        soundFX.playBgm("battle");
        activeScreen = new BattleArena(
          save,
          battleMode,
          (result) => {
            updateSave((prev) => {
              var _a2, _b2, _c2, _d2, _e2, _f2, _g, _h;
              const cleared = result.victory && !prev.clearedStages.includes(result.globalStage) ? [...prev.clearedStages, result.globalStage] : prev.clearedStages;
              const nextUnlock = result.victory ? Math.min(30, Math.max(prev.maxUnlockedStage, result.globalStage + 1)) : prev.maxUnlockedStage;
              const nextSelected = result.victory && battleMode === "normal" ? Math.min(30, result.globalStage + 1) : prev.selectedStage;
              const nextShards = { ...prev.weaponShards || {} };
              if (result.shardDrops) {
                Object.entries(result.shardDrops).forEach(([id, amt]) => {
                  if (amt > 0) {
                    nextShards[id] = (nextShards[id] || 0) + amt;
                  }
                });
              }
              const nextMaterials = {
                green: (_b2 = (_a2 = prev.materials) == null ? void 0 : _a2.green) != null ? _b2 : 0,
                blue: (_d2 = (_c2 = prev.materials) == null ? void 0 : _c2.blue) != null ? _d2 : 0,
                purple: (_f2 = (_e2 = prev.materials) == null ? void 0 : _e2.purple) != null ? _f2 : 0,
                gold: (_h = (_g = prev.materials) == null ? void 0 : _g.gold) != null ? _h : 0
              };
              if (result.materialDrops) {
                Object.entries(result.materialDrops).forEach(([tier, amt]) => {
                  if (amt > 0 && tier in nextMaterials) nextMaterials[tier] += amt;
                });
              }
              const prevUnlockedSet = new Set(prev.unlockedNpcs || []);
              const nextUnlockedNpcs = [...prev.unlockedNpcs || []];
              const nextNpcLevels = { ...prev.npcLevels || {} };
              const nextNpcRescuedByHero = { ...prev.npcRescuedByHero || {} };
              const rescuingHeroClass = prev.activeHeroClass || "gun";
              const newlyRescuedNpcs = [];
              if (result.rescuedNpcs) {
                result.rescuedNpcs.forEach((npcId) => {
                  if (NPCS[npcId] && !nextUnlockedNpcs.includes(npcId)) {
                    nextUnlockedNpcs.push(npcId);
                    nextNpcLevels[npcId] = nextNpcLevels[npcId] || 1;
                    nextNpcRescuedByHero[npcId] = rescuingHeroClass;
                    if (!prevUnlockedSet.has(npcId)) {
                      newlyRescuedNpcs.push(npcId);
                    }
                  }
                });
              }
              const nextNpcShards = { ...prev.npcShards || {} };
              if (result.npcShardDrops) {
                Object.entries(result.npcShardDrops).forEach(([id, amt]) => {
                  if (NPCS[id] && amt > 0) {
                    nextNpcShards[id] = (nextNpcShards[id] || 0) + amt;
                  }
                });
              }
              let nextTutorialStep = prev.tutorialStep || "DONE";
              if (nextTutorialStep === "STAGE_1" && result.victory && result.globalStage === 1) {
                nextTutorialStep = "POST_1_RESCUE_COMIC";
              } else if (nextTutorialStep === "STAGE_2" && result.victory && result.globalStage === 2) {
                nextTutorialStep = "HOMELAND_2";
              } else if (nextTutorialStep === "STAGE_3_LOSS" && !result.victory && result.globalStage === 3) {
                nextTutorialStep = "HOMELAND_3_ENCOURAGE";
              } else if (nextTutorialStep === "STAGE_3_REMATCH" && result.victory && result.globalStage === 3) {
                nextTutorialStep = "DONE";
              }
              const nextUnlockedFeatures = [...prev.unlockedFeatures || []];
              const nextPendingUnlocks = [...prev.pendingFeatureUnlocks || []];
              if (nextTutorialStep === "DONE") {
                FEATURE_UNLOCK_ORDER.forEach((fid) => {
                  if (!nextUnlockedFeatures.includes(fid) && checkFeatureQualified(fid, cleared, nextUnlockedNpcs)) {
                    nextUnlockedFeatures.push(fid);
                    if (!nextPendingUnlocks.includes(fid)) {
                      nextPendingUnlocks.push(fid);
                    }
                  }
                });
              }
              const nextPendingNpcWelcomes = [...prev.pendingNpcWelcomes || []];
              newlyRescuedNpcs.forEach((npcId) => {
                const coveredByTutorial = nextTutorialStep === "POST_1_RESCUE_COMIC" && npcId === "npc_scout" || nextTutorialStep === "HOMELAND_2" && npcId === nextUnlockedNpcs[nextUnlockedNpcs.length - 1];
                const coveredByFeatureUnlock = nextPendingUnlocks.some(
                  (fid) => FEATURE_UNLOCK_CONFIGS[fid] && FEATURE_UNLOCK_CONFIGS[fid].npcId === npcId
                );
                if (!coveredByTutorial && !coveredByFeatureUnlock && !nextPendingNpcWelcomes.includes(npcId)) {
                  nextPendingNpcWelcomes.push(npcId);
                }
              });
              const tutorialStepChanged = nextTutorialStep !== (prev.tutorialStep || "DONE");
              const tutorialSelectedStage = nextTutorialStep === "HOMELAND_3_ENCOURAGE" ? 3 : nextSelected;
              const nextBaseSave = applyTimedStaminaRegen(
                applyShardUnlocks({
                  ...prev,
                  coins: prev.coins + result.coinsEarned,
                  gems: prev.gems + result.gemsEarned,
                  totalKills: prev.totalKills + result.kills,
                  clearedStages: cleared,
                  maxUnlockedStage: nextUnlock,
                  selectedStage: tutorialSelectedStage,
                  weaponShards: nextShards,
                  materials: nextMaterials,
                  unlockedNpcs: nextUnlockedNpcs,
                  npcLevels: nextNpcLevels,
                  npcRescuedByHero: nextNpcRescuedByHero,
                  npcShards: nextNpcShards,
                  idleAssignedNpcs: nextUnlockedNpcs,
                  idleLastClaimAt: prev.idleLastClaimAt > 0 ? prev.idleLastClaimAt : Date.now(),
                  tutorialStep: nextTutorialStep,
                  tutorialSubStep: tutorialStepChanged ? 0 : prev.tutorialSubStep,
                  tutorialComicPage: tutorialStepChanged ? 0 : prev.tutorialComicPage,
                  unlockedFeatures: nextUnlockedFeatures,
                  pendingFeatureUnlocks: nextPendingUnlocks,
                  pendingNpcWelcomes: nextPendingNpcWelcomes
                })
              );
              let nextStage5LostPending = Boolean(prev.stage5LostPending);
              let nextStage5FailGuidePhase = prev.stage5FailGuidePhase || "NONE";
              if (result.globalStage === 5 && result.victory) {
                nextStage5LostPending = false;
                nextStage5FailGuidePhase = "COMPLETED";
              } else if (result.globalStage === 5 && !result.victory && !cleared.includes(5)) {
                const hasUpgradesNow = hasStage5FailUpgradeAvailable(nextBaseSave);
                nextStage5LostPending = true;
                nextStage5FailGuidePhase = hasUpgradesNow ? "PRE_UPGRADE_DIALOGUE" : "NO_UPGRADE_DIALOGUE";
              }
              let nextStage3VictoryGuidePending = Boolean(prev.stage3VictoryGuidePending);
              if (result.globalStage === 3 && result.victory && !cleared.includes(4)) {
                nextStage3VictoryGuidePending = true;
              } else if (result.globalStage >= 4 && result.victory) {
                nextStage3VictoryGuidePending = false;
              }
              return {
                ...nextBaseSave,
                stage5LostPending: nextStage5LostPending,
                stage5FailGuidePhase: nextStage5FailGuidePhase,
                stage3VictoryGuidePending: nextStage3VictoryGuidePending
              };
            });
          },
          (nextStageNum) => {
            const clampedStage = Math.min(30, Math.max(1, nextStageNum));
            updateSave((prev) => ({
              ...spendBattleStamina(prev, BATTLE_STAMINA_COST),
              selectedStage: clampedStage,
              maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage)
            }));
            battleMode = "normal";
            loadingTarget = "BATTLE";
            enterScreen("LOADING");
          },
          () => {
            if (save.tutorialStep === "POST_1_RESCUE_COMIC") {
              enterScreen("COMIC");
              return;
            }
            lobbyForcedTab = "IDLE";
            enterScreen("LOBBY");
          }
        );
        if (activeScreen && activeScreen.setViewport) {
          activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
        }
      }
    }
    enterScreen("SPLASH");
    const touchState = {
      active: false,
      touchId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
      sliderTarget: null,
      scrollTarget: null,
      scrollStartOffset: 0,
      panTarget: null,
      panStartX: 0,
      panStartY: 0,
      downOnButton: false,
      draggingBattle: false,
      pinch: {
        active: false,
        startDist: 0,
        startZoom: 1,
        centerX: 0,
        centerY: 0,
        panX: 0,
        panY: 0,
        target: null
      }
    };
    function getCanvasClientOffset(clientX, clientY) {
      if (!isMiniGame && canvas.getBoundingClientRect) {
        const rect = canvas.getBoundingClientRect();
        return {
          cx: clientX - rect.left,
          cy: clientY - rect.top
        };
      }
      return { cx: clientX, cy: clientY };
    }
    function toLogical(clientX, clientY) {
      const { cx, cy } = getCanvasClientOffset(clientX, clientY);
      return {
        x: (cx - viewport.offsetX) / viewport.scale,
        y: (cy - viewport.offsetY) / viewport.scale
      };
    }
    function extractTouchCoords(t) {
      if (!t) return null;
      const x = typeof t.clientX === "number" ? t.clientX : typeof t.x === "number" ? t.x : t.pageX;
      const y = typeof t.clientY === "number" ? t.clientY : typeof t.y === "number" ? t.y : t.pageY;
      if (typeof x !== "number" || typeof y !== "number") return null;
      return { x, y };
    }
    function touchDistanceAndCenter(a, b) {
      const ca = extractTouchCoords(a);
      const cb = extractTouchCoords(b);
      if (!ca || !cb) return { dist: 0, cx: 0, cy: 0 };
      const pa = toLogical(ca.x, ca.y);
      const pb = toLogical(cb.x, cb.y);
      return {
        dist: Math.hypot(pa.x - pb.x, pa.y - pb.y),
        cx: (pa.x + pb.x) / 2,
        cy: (pa.y + pb.y) / 2
      };
    }
    function beginPinch(touches) {
      if (!touches || touches.length < 2) return false;
      const panTarget = touchState.panTarget;
      if (!panTarget || !panTarget.state || !Number.isFinite(panTarget.state.zoomFloor)) return false;
      const info = touchDistanceAndCenter(touches[0], touches[1]);
      const st = panTarget.state;
      const pinch = touchState.pinch;
      pinch.active = true;
      pinch.target = panTarget;
      pinch.startDist = info.dist;
      pinch.startZoom = Number.isFinite(st.zoom) ? st.zoom : 1;
      pinch.centerX = info.cx;
      pinch.centerY = info.cy;
      pinch.panX = Number.isFinite(st.x) ? st.x : 0;
      pinch.panY = Number.isFinite(st.y) ? st.y : 0;
      touchState.sliderTarget = null;
      touchState.scrollTarget = null;
      touchState.draggingBattle = false;
      touchState.moved = true;
      return true;
    }
    function movePinch(touches) {
      const pinch = touchState.pinch;
      if (!pinch.active || !pinch.target || !touches || touches.length < 2) return false;
      const info = touchDistanceAndCenter(touches[0], touches[1]);
      if (pinch.startDist <= 0) return true;
      const st = pinch.target.state;
      const floor = st.zoomFloor || 1;
      const nextZoom = Math.max(floor, Math.min(1, pinch.startZoom * (info.dist / pinch.startDist)));
      const mapX = (pinch.centerX - pinch.panX) / pinch.startZoom;
      const mapY = (pinch.centerY - pinch.panY) / pinch.startZoom;
      st.zoom = nextZoom;
      const sw = (st.baseMapW || 0) * nextZoom;
      const sh = (st.baseMapH || 0) * nextZoom;
      const minX = viewport.logicalW - sw;
      const minY = viewport.logicalH - sh;
      st.x = Math.max(Math.min(0, minX), Math.min(0, pinch.centerX - mapX * nextZoom));
      st.y = Math.max(Math.min(0, minY), Math.min(0, pinch.centerY - mapY * nextZoom));
      return true;
    }
    function endPinch() {
      const pinch = touchState.pinch;
      if (!pinch.active) return;
      pinch.active = false;
      pinch.target = null;
      touchState.moved = true;
      touchState.active = false;
      touchState.touchId = null;
      touchState.sliderTarget = null;
      touchState.scrollTarget = null;
      touchState.panTarget = null;
    }
    function onPointerDown(clientX, clientY) {
      soundFX.unlock();
      const pt = toLogical(clientX, clientY);
      touchState.active = true;
      touchState.startX = pt.x;
      touchState.startY = pt.y;
      touchState.lastX = pt.x;
      touchState.lastY = pt.y;
      touchState.moved = false;
      const slider = hits.findSlider(pt.x, pt.y);
      if (slider) {
        touchState.sliderTarget = slider;
        touchState.scrollTarget = null;
        touchState.panTarget = null;
        touchState.draggingBattle = false;
        if (slider.onDrag) slider.onDrag(pt.x);
        return;
      }
      touchState.sliderTarget = null;
      touchState.scrollTarget = hits.findScroll(pt.x, pt.y);
      touchState.scrollStartOffset = touchState.scrollTarget ? touchState.scrollTarget.state.offset : 0;
      touchState.downOnButton = Boolean(hits.hitTest(pt.x, pt.y));
      touchState.panTarget = touchState.scrollTarget ? null : hits.findPan(pt.x, pt.y);
      touchState.panStartX = touchState.panTarget && Number.isFinite(touchState.panTarget.state.x) ? touchState.panTarget.state.x : 0;
      touchState.panStartY = touchState.panTarget && Number.isFinite(touchState.panTarget.state.y) ? touchState.panTarget.state.y : 0;
      if (screenState === "BATTLE" && activeScreen && !activeScreen.paused && !activeScreen.endResult) {
        const hitBtn = hits.hitTest(pt.x, pt.y);
        if (!hitBtn) {
          touchState.draggingBattle = true;
          activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
        } else {
          touchState.draggingBattle = false;
        }
      } else {
        touchState.draggingBattle = false;
      }
    }
    function onPointerMove(clientX, clientY) {
      if (!touchState.active) return;
      const pt = toLogical(clientX, clientY);
      touchState.lastX = pt.x;
      touchState.lastY = pt.y;
      const dist = Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY);
      if (dist > 6) touchState.moved = true;
      if (touchState.sliderTarget) {
        if (touchState.sliderTarget.onDrag) {
          touchState.sliderTarget.onDrag(pt.x);
        }
        return;
      }
      if (touchState.draggingBattle && screenState === "BATTLE" && activeScreen) {
        activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
        return;
      }
      if (touchState.scrollTarget && Math.abs(pt.y - touchState.startY) > 6) {
        const sc = touchState.scrollTarget;
        const dy = pt.y - touchState.startY;
        const scale = sc.state._popupScrollScale || 1;
        sc.state.offset = Math.max(
          0,
          Math.min(sc.state.maxScroll || 0, touchState.scrollStartOffset - dy / scale)
        );
        return;
      }
      if (touchState.panTarget && !touchState.downOnButton && dist > 4) {
        touchState.moved = true;
        const pn = touchState.panTarget;
        const minX = Number.isFinite(pn.minX) ? pn.minX : Number.isFinite(pn.state && pn.state.minX) ? pn.state.minX : 0;
        const maxX = Number.isFinite(pn.maxX) ? pn.maxX : Number.isFinite(pn.state && pn.state.maxX) ? pn.state.maxX : 0;
        const minY = Number.isFinite(pn.minY) ? pn.minY : Number.isFinite(pn.state && pn.state.minY) ? pn.state.minY : 0;
        const maxY = Number.isFinite(pn.maxY) ? pn.maxY : Number.isFinite(pn.state && pn.state.maxY) ? pn.state.maxY : 0;
        const dx = pt.x - touchState.startX;
        const dy = pt.y - touchState.startY;
        pn.state.x = Math.max(minX, Math.min(maxX, touchState.panStartX + dx));
        pn.state.y = Math.max(minY, Math.min(maxY, touchState.panStartY + dy));
      }
    }
    function onPointerUp(clientX, clientY) {
      if (!touchState.active) return;
      const pt = toLogical(clientX, clientY);
      const wasSlider = Boolean(touchState.sliderTarget);
      const wasTap = !wasSlider && !touchState.moved && Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY) <= 10;
      touchState.active = false;
      touchState.touchId = null;
      touchState.sliderTarget = null;
      touchState.draggingBattle = false;
      touchState.scrollTarget = null;
      touchState.panTarget = null;
      if (wasTap) {
        const hit = hits.hitTest(pt.x, pt.y);
        if (hit && hit.onTap) {
          hit.onTap();
        }
      }
    }
    function findTouchById(list, touchId) {
      if (!list || !list.length) return null;
      if (touchId === null || touchId === void 0) return list[0];
      for (let i = 0; i < list.length; i++) {
        if (list[i] && list[i].identifier === touchId) return list[i];
      }
      return null;
    }
    function refreshStaminaOnResume() {
      if (save.stamina < save.maxStamina) {
        const refreshed = applyTimedStaminaRegen(save, Date.now());
        if (refreshed !== save) persistSave(refreshed);
      }
    }
    const cleanups = [];
    if (isMiniGame && mg && mg.onTouchStart) {
      mg.onTouchStart((e) => {
        const touches = e && e.touches;
        if (touches && touches.length >= 2) {
          beginPinch(touches);
          return;
        }
        const t = e && e.changedTouches && e.changedTouches[0] || touches && touches[0];
        const coords = extractTouchCoords(t);
        if (coords) {
          touchState.touchId = t && typeof t.identifier === "number" ? t.identifier : null;
          onPointerDown(coords.x, coords.y);
        }
      });
      mg.onTouchMove((e) => {
        if (touchState.pinch.active) {
          movePinch(e && e.touches);
          return;
        }
        const t = findTouchById(e && e.touches, touchState.touchId) || findTouchById(e && e.changedTouches, touchState.touchId) || touchState.touchId === null && e && e.touches && e.touches[0];
        const coords = extractTouchCoords(t);
        if (coords) onPointerMove(coords.x, coords.y);
      });
      mg.onTouchEnd((e) => {
        if (touchState.pinch.active) {
          if (!e || !e.touches || e.touches.length < 2) endPinch();
          return;
        }
        const t = findTouchById(e && e.changedTouches, touchState.touchId) || findTouchById(e && e.touches, touchState.touchId) || touchState.touchId === null && (e && e.changedTouches && e.changedTouches[0] || e && e.touches && e.touches[0]);
        if (!t) {
          if (e && e.touches && e.touches.length === 0) {
            onPointerUp(
              touchState.lastX * viewport.scale + viewport.offsetX,
              touchState.lastY * viewport.scale + viewport.offsetY
            );
          }
          return;
        }
        const coords = extractTouchCoords(t);
        if (coords) onPointerUp(coords.x, coords.y);
      });
      (_a = mg.onTouchCancel) == null ? void 0 : _a.call(mg, () => {
        endPinch();
        touchState.active = false;
        touchState.touchId = null;
        touchState.sliderTarget = null;
        touchState.draggingBattle = false;
        touchState.scrollTarget = null;
        touchState.panTarget = null;
      });
      (_b = mg.onHide) == null ? void 0 : _b.call(mg, () => {
        soundFX.handleAppHide();
        if (screenState === "BATTLE" && activeScreen && !activeScreen.endResult) {
          activeScreen.setPaused(true);
        }
      });
      (_c = mg.onShow) == null ? void 0 : _c.call(mg, () => {
        soundFX.handleAppShow();
        refreshStaminaOnResume();
      });
      (_d = mg.onAudioInterruptionBegin) == null ? void 0 : _d.call(mg, () => {
        soundFX.handleAppHide();
      });
      (_e = mg.onAudioInterruptionEnd) == null ? void 0 : _e.call(mg, () => {
        soundFX.handleAppShow();
      });
      (_f = mg.onWindowResize) == null ? void 0 : _f.call(mg, () => {
        applyCanvasSize();
      });
    } else if (typeof window !== "undefined") {
      const onDown = (e) => {
        if (e.pointerType === "touch" && touchState.pinch.active) return;
        onPointerDown(e.clientX, e.clientY);
      };
      const onMove = (e) => {
        if (e.pointerType === "touch" && touchState.pinch.active) return;
        onPointerMove(e.clientX, e.clientY);
      };
      const onUp = (e) => {
        if (e.pointerType === "touch" && touchState.pinch.active) return;
        onPointerUp(e.clientX, e.clientY);
      };
      const onTouchStart = (e) => {
        if (e.touches && e.touches.length >= 2) {
          if (!touchState.panTarget) {
            const coords = extractTouchCoords(e.touches[0]);
            if (coords) {
              const pt = toLogical(coords.x, coords.y);
              touchState.panTarget = hits.findPan(pt.x, pt.y);
            }
          }
          beginPinch(e.touches);
        }
      };
      const onTouchMove = (e) => {
        if (touchState.pinch.active) {
          movePinch(e.touches);
          e.preventDefault();
        }
      };
      const onTouchEnd = (e) => {
        if (touchState.pinch.active && (!e.touches || e.touches.length < 2)) {
          endPinch();
        }
      };
      const onWheel = (e) => {
        const pt = toLogical(e.clientX, e.clientY);
        const sc = hits.findScroll(pt.x, pt.y);
        if (sc) {
          e.preventDefault();
          const scale = sc.state._popupScrollScale || 1;
          sc.state.offset = Math.max(
            0,
            Math.min(sc.state.maxScroll || 0, (sc.state.offset || 0) + e.deltaY / scale)
          );
          return;
        }
        const pn = hits.findPan(pt.x, pt.y);
        if (pn && pn.state && Number.isFinite(pn.state.zoomFloor)) {
          e.preventDefault();
          const st = pn.state;
          const floor = st.zoomFloor || 1;
          const curZoom = Number.isFinite(st.zoom) ? st.zoom : 1;
          const factor = e.deltaY < 0 ? 1.08 : 0.92;
          const nextZoom = Math.max(floor, Math.min(1, curZoom * factor));
          const mapX = (pt.x - (st.x || 0)) / curZoom;
          const mapY = (pt.y - (st.y || 0)) / curZoom;
          st.zoom = nextZoom;
          const sw = (st.baseMapW || 0) * nextZoom;
          const sh = (st.baseMapH || 0) * nextZoom;
          const minX = viewport.logicalW - sw;
          const minY = viewport.logicalH - sh;
          st.x = Math.max(Math.min(0, minX), Math.min(0, pt.x - mapX * nextZoom));
          st.y = Math.max(Math.min(0, minY), Math.min(0, pt.y - mapY * nextZoom));
        }
      };
      const onVisChange = () => {
        if (document.hidden) {
          soundFX.handleAppHide();
          if (screenState === "BATTLE" && activeScreen && !activeScreen.endResult) {
            activeScreen.setPaused(true);
          }
        } else {
          soundFX.handleAppShow();
          refreshStaminaOnResume();
        }
      };
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      canvas.addEventListener("touchstart", onTouchStart, { passive: true });
      canvas.addEventListener("touchmove", onTouchMove, { passive: false });
      canvas.addEventListener("touchend", onTouchEnd, { passive: true });
      canvas.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("resize", applyCanvasSize);
      document.addEventListener("visibilitychange", onVisChange);
      let ro = null;
      if (container && typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => applyCanvasSize());
        ro.observe(container);
      }
      const unsubBack = registerAndroidBackHandler(() => {
        if (screenState === "BATTLE" && activeScreen && !activeScreen.endResult) {
          activeScreen.setPaused(!activeScreen.paused);
          return true;
        }
        if (screenState === "LOBBY" && activeScreen) {
          if (activeScreen.modal && activeScreen.modal !== "NONE") {
            activeScreen.modal = "NONE";
            return true;
          }
          if (activeScreen.activeTab !== "IDLE") {
            activeScreen.activeTab = "IDLE";
            return true;
          }
        }
        return false;
      });
      cleanups.push(() => {
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("touchstart", onTouchStart);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
        canvas.removeEventListener("wheel", onWheel);
        window.removeEventListener("resize", applyCanvasSize);
        document.removeEventListener("visibilitychange", onVisChange);
        ro == null ? void 0 : ro.disconnect();
        unsubBack();
      });
    }
    let destroyed = false;
    let rafId = 0;
    let timeoutId = 0;
    let lastTime = Date.now();
    let staminaCheckAccum = 0;
    function tick() {
      if (destroyed) return;
      const now = Date.now();
      const dt = Math.min(0.05, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      staminaCheckAccum += dt;
      if (staminaCheckAccum >= 1) {
        staminaCheckAccum = 0;
        if (save.stamina < save.maxStamina) {
          const refreshed = applyTimedStaminaRegen(save, now);
          if (refreshed !== save) {
            persistSave(refreshed);
          }
        }
      }
      if (activeScreen && activeScreen.update) {
        activeScreen.update(dt);
      }
      ctx.save();
      ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, viewport.screenW, viewport.screenH);
      ctx.beginPath();
      ctx.rect(viewport.offsetX, viewport.offsetY, viewport.frameW, viewport.frameH);
      ctx.clip();
      ctx.translate(viewport.offsetX, viewport.offsetY);
      ctx.scale(viewport.scale, viewport.scale);
      if (activeScreen && activeScreen.render) {
        activeScreen.render(
          ctx,
          viewport.logicalW,
          viewport.logicalH,
          hits,
          viewport.safeTopLogical,
          viewport.safeBottomLogical,
          Math.max(1, Math.min(3, viewport.dpr * viewport.scale))
        );
      }
      ctx.restore();
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(tick);
      } else {
        timeoutId = setTimeout(tick, 16);
      }
    }
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(tick);
    } else {
      timeoutId = setTimeout(tick, 16);
    }
    return {
      destroy() {
        destroyed = true;
        if (rafId && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(rafId);
        }
        if (timeoutId) clearTimeout(timeoutId);
        soundFX.stopBgm();
        cleanups.forEach((fn) => fn());
        if (!isMiniGame && canvas.parentElement) {
          canvas.parentElement.removeChild(canvas);
        }
      }
    };
  }

  // src/unified/minigameEntry.ts
  startUnifiedGame(null);
})();
