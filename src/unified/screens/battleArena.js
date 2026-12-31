import { ALTAR_COLOR_META, ALTAR_TRIAL_FLOORS, GAME_IMAGES, HEROES, HERO_CLASSES, HERO_CLASS_ORDER, MAPS, MATERIAL_ECONOMY_MULTIPLIER, MATERIAL_TIERS, MINE_ACTIVITY_TIERS, NPCS, STAGES, computeLandmarkCombatBonuses, getBarricadeMaxHp, getHeroActiveLoadout, getHeroAffixEffects, getHeroClassForDefaultWeapon, getHeroDefaultWeapon, isDefaultHeroWeapon } from "../data/gameData";
import { pickStageRescueNpc } from "../utils/idleSystem";
import { soundFX } from "../utils/sound";
import { getImage, preloadAsset, preloadBiomeSprites } from "../utils/spriteLoader";
import { BARRICADE_Y, DIVIDER_HALF, LEFT_LANE_CENTER, RIGHT_LANE_CENTER, ROAD_LEFT, ROAD_RIGHT, VEHICLE_Y, WORLD_H, WORLD_W, fireHeroWeapon, updateBulletsAndEffects } from "./battleWeapons";
import { getBattleTransform, renderBattleHud, renderBattleWorld } from "./battleRenderer";

function randIntInclusive(min, max) {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function getAltarSecondaryColors(primary) {
  if (primary === 'red') return ['gold', 'blue'];
  if (primary === 'blue') return ['red', 'gold'];
  return ['red', 'blue'];
}

// ===== 章节生态词缀与小怪变种库（第 6~30 关启用，第 1~5 关保持原生节奏）=====
const CHAPTER_MOB_VARIANTS = {
  2: [
    { variant: 'hermit_crab', label: '寄居蟹', kind: 'crab', species: 'armored', hpMult: 1.55, speedMult: 0.85, shieldMult: 1.15 },
    { variant: 'giant_crab', label: '巨蟹', kind: 'crab', species: 'armored', hpMult: 1.85, speedMult: 0.78, armorMult: 0.35, shieldMult: 0.8 },
    { variant: 'electric_eel', label: '电鳗', kind: 'puffer', species: 'agile', hpMult: 0.88, speedMult: 1.22, shooter: true, bulletColor: '#38bdf8' },
    { variant: 'split_jelly', label: '水母', kind: 'puffer', species: 'agile', hpMult: 0.92, speedMult: 1.05, trait: 'splitter' },
    { variant: 'puffer_bomb', label: '刺豚', kind: 'puffer', species: 'primary', hpMult: 1.0, speedMult: 1.08, trait: 'exploder' },
    { variant: 'ink_octopus', label: '章鱼', kind: 'puffer', species: 'primary', hpMult: 1.15, speedMult: 0.96 },
  ],
  3: [
    { variant: 'dune_scarab', label: '甲虫', kind: 'crab', species: 'armored', hpMult: 1.55, speedMult: 0.88, armorMult: 0.32, shieldMult: 0.9 },
    { variant: 'sand_shielder', label: '盾兵', kind: 'crab', species: 'armored', hpMult: 1.75, speedMult: 0.80, shieldMult: 1.35 },
    { variant: 'venom_scorpion', label: '毒蝎', kind: 'puffer', species: 'agile', hpMult: 0.95, speedMult: 1.18, shooter: true, bulletColor: '#a3e635' },
    { variant: 'sand_gargoyle', label: '石像鬼', kind: 'puffer', species: 'agile', hpMult: 1.05, speedMult: 1.10, trait: 'burrower' },
    { variant: 'bandaged_mummy', label: '木乃伊', kind: 'puffer', species: 'primary', hpMult: 1.12, speedMult: 0.94, canRevive: true },
    { variant: 'dune_priest', label: '祭司', kind: 'puffer', species: 'primary', hpMult: 1.10, speedMult: 0.90, healer: true },
  ],
  4: [
    { variant: 'hive_guard', label: '蜂卫', kind: 'crab', species: 'armored', hpMult: 1.65, speedMult: 0.86, armorMult: 0.36, shieldMult: 1.0 },
    { variant: 'venom_wasp', label: '毒蜂', kind: 'puffer', species: 'agile', hpMult: 0.90, speedMult: 1.24, swooper: true },
    { variant: 'night_bat', label: '蝙蝠', kind: 'puffer', species: 'agile', hpMult: 0.86, speedMult: 1.26 },
    { variant: 'shadow_moth', label: '幽影蝶', kind: 'puffer', species: 'agile', hpMult: 1.02, speedMult: 1.12, cloaked: true },
    { variant: 'split_slime', label: '史莱姆', kind: 'puffer', species: 'primary', hpMult: 1.08, speedMult: 0.98, trait: 'splitter' },
    { variant: 'parasite_fey', label: '寄生妖', kind: 'puffer', species: 'primary', hpMult: 1.12, speedMult: 0.96, healer: true },
  ],
  5: [
    { variant: 'abyss_heavy_crab', label: '重甲蟹', kind: 'crab', species: 'armored', hpMult: 1.95, speedMult: 0.80, armorMult: 0.52, shieldMult: 1.25 },
    { variant: 'devour_conch', label: '吞噬螺', kind: 'crab', species: 'armored', hpMult: 1.65, speedMult: 0.85, devourer: true },
    { variant: 'stealth_ray', label: '潜行鳐', kind: 'puffer', species: 'agile', hpMult: 1.00, speedMult: 1.18, trait: 'burrower' },
    { variant: 'ice_jelly', label: '冰水母', kind: 'puffer', species: 'agile', hpMult: 0.95, speedMult: 1.10, shooter: true, bulletColor: '#7dd3fc', chillShot: true },
    { variant: 'lantern_fish', label: '灯笼鱼', kind: 'puffer', species: 'primary', hpMult: 1.14, speedMult: 1.02 },
    { variant: 'twin_coral', label: '双生珊瑚', kind: 'puffer', species: 'primary', hpMult: 1.12, speedMult: 0.96, trait: 'splitter' },
  ],
  6: [
    { variant: 'gold_guard', label: '金甲禁卫', kind: 'crab', species: 'armored', hpMult: 2.05, speedMult: 0.84, armorMult: 0.50, shieldMult: 1.40 },
    { variant: 'stone_lion', label: '石狮', kind: 'crab', species: 'armored', hpMult: 1.85, speedMult: 0.92, armorMult: 0.42 },
    { variant: 'sand_wraith', label: '沙魂', kind: 'puffer', species: 'agile', hpMult: 1.02, speedMult: 1.22, trait: 'burrower', cloaked: true },
    { variant: 'scarab_swarm', label: '虫群', kind: 'puffer', species: 'agile', hpMult: 0.92, speedMult: 1.20, trait: 'splitter' },
    { variant: 'necromancer', label: '死灵师', kind: 'puffer', species: 'primary', hpMult: 1.20, speedMult: 0.88, healer: true },
    { variant: 'cursed_mummy', label: '诅咒木乃伊', kind: 'puffer', species: 'primary', hpMult: 1.18, speedMult: 0.96, canRevive: true, trait: 'exploder' },
  ],
};

function pickChapterMobTemplate(mapId, preferSpecies, seqIndex) {
  const list = CHAPTER_MOB_VARIANTS[mapId];
  if (!list || list.length === 0) return null;
  if (preferSpecies === 'armored') {
    const pool = list.filter((m) => m.species === 'armored');
    return pool[seqIndex % pool.length] || list[0];
  }
  if (preferSpecies === 'agile') {
    const pool = list.filter((m) => m.species === 'agile');
    return pool[seqIndex % pool.length] || list[0];
  }
  const pool = list.filter((m) => m.species === 'primary');
  return pool[seqIndex % pool.length] || list[seqIndex % list.length];
}

function pickMinionTrait(mech) {
  if (!mech) return undefined;
  switch (mech.minionMechanic) {
    case 'exploder':
    case 'burrower':
    case 'splitter':
    case 'armor':
      return mech.minionMechanic;
    case 'mixed': {
      const pool = ['exploder', 'burrower', 'splitter', 'armor'];
      return pool[Math.floor(Math.random() * pool.length)];
    }
    default:
      return undefined;
  }
}
function traitShieldHp(trait, maxHp) {
  return trait === 'armor' ? Math.round(maxHp * 1.2) : undefined;
}
function stageModifiers(mech) {
  const m = mech && mech.stageModifier;
  return {
    speed: m === 'swift' ? 1.12 : 1,
    hp: m === 'armored' ? 1.18 : 1,
    count: m === 'swarm' ? 1.24 : m === 'elite' ? 1.12 : 1,
    bossLead: m === 'bossrush' ? 6 : 0,
  };
}

// 估算武器自带多弹道数量（与 battleWeapons.js 保持同一口诀），用于自适应难度估算
function getWeaponIntrinsicStreamCount(heroId, lv) {
  switch (heroId) {
    case 'wanbing':
    case 'icicle':
      return 3 + Math.floor((lv - 1) / 2);
    case 'caishen':
      return 3 + Math.floor((lv - 1) / 3);
    case 'trieye':
      return 3;
    case 'pea':
      return 2 + Math.floor((lv - 1) / 2);
    case 'needle':
      return 1 + Math.floor((lv - 1) / 2);
    case 'sword':
    case 'boomerang':
    case 'fireman':
    case 'banana':
    case 'monstereye':
    case 'paperplane':
      return 1 + Math.floor((lv - 1) / 3);
    case 'wheel':
    case 'basketball':
    case 'windarrow':
      return 1 + Math.floor((lv - 1) / 4);
    default:
      return 1;
  }
}

const NO_CRIT_AOE_WEAPONS = new Set(['laserbeam', 'vine', 'dragon']);

function estimateSquadAdaptedDps(squad, save, modifiers) {
  let estimatedDps = 0;
  const activeHeroClass = (save && save.activeHeroClass) || 'gun';

  squad.forEach((heroId, slotIdx) => {
    const cfg = HEROES[heroId];
    if (!cfg) return;

    const ownerHeroClass = isDefaultHeroWeapon(heroId)
      ? getHeroClassForDefaultWeapon(heroId) || activeHeroClass
      : null;
    const lv = ownerHeroClass
      ? (save.heroCharacterLevels && save.heroCharacterLevels[ownerHeroClass]) || 1
      : (save.heroLevels && save.heroLevels[heroId]) || 1;
    const btRank = ownerHeroClass
      ? (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[ownerHeroClass]) || 0
      : (save.weaponBreakthroughs && save.weaponBreakthroughs[heroId]) || 0;

    const intervalSec = cfg.fireIntervalMs / 1000 / Math.max(0.5, modifiers.fireRateMult);
    // 保留成长红利：武器突破实际每阶 +22%，自适应估算只折半按 +11% 计入
    const btAdaptBonus = 1 + Math.max(0, btRank) * 0.11;
    const baseDmg =
      cfg.baseDamage *
      (1 + Math.max(0, lv - 1) * 0.28) *
      btAdaptBonus *
      modifiers.damageMult;

    // 暴击修正：即时 AoE 武器不触发暴击；圣器必暴；菜刀计入自带暴击（减半折算保留红利）
    let critFactor = 1;
    if (heroId === 'relic') {
      critFactor = modifiers.critDamageMult;
    } else if (!NO_CRIT_AOE_WEAPONS.has(heroId)) {
      const extraCrit = heroId === 'cleaver' ? (0.35 + Math.max(0, lv - 1) * 0.03) * 0.5 : 0;
      const critChance = Math.min(0.9, modifiers.critChance + extraCrit);
      const critDamageMult =
        heroId === 'cleaver' ? modifiers.critDamageMult + 0.22 : modifiers.critDamageMult;
      critFactor = 1 + critChance * (critDamageMult - 1);
    }

    // 多发弹道用开方阻尼计入（保留多发/神话武器的爽感红利）
    const intrinsicStreams = getWeaponIntrinsicStreamCount(heroId, lv);
    const slotExtraStreams = slotIdx === 0 ? Math.min(3, modifiers.extraStreams) : 0;
    const streamFactor = Math.sqrt(intrinsicStreams) + slotExtraStreams * 0.9;

    const spreadFactor =
      slotIdx === 0 &&
      modifiers.spreadShot &&
      heroId !== 'wukong' &&
      heroId !== 'tornado' &&
      heroId !== 'relic' &&
      !NO_CRIT_AOE_WEAPONS.has(heroId)
        ? 1.35
        : 1;
    const pierceFactor = 1 + Math.min(0.45, modifiers.pierceCount * 0.12);

    estimatedDps +=
      (baseDmg * streamFactor * spreadFactor * critFactor * pierceFactor) /
      Math.max(0.08, intervalSec);
  });

  return estimatedDps;
}

function getBossVillagerSolidObstacle(bv) {
  if (!bv || bv.phase === 'running' || bv.phase === 'rescued') return null;
  // 用木笼最终落点作为固定碰撞盒（半宽 24、半高 26 贴合 74px 木笼主体）
  return { x: bv.targetX, y: bv.targetY, halfW: 24, halfH: 26 };
}

function pickWeightedMineDrop(tierCfg) {
  const pool = (tierCfg && tierCfg.dropPool) || [];
  if (pool.length === 0) return { tier: 'green', amount: 1 };
  const totalWeight = pool.reduce((sum, entry) => sum + Math.max(1, entry.weight || 1), 0);
  let r = Math.random() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    const entry = pool[i];
    r -= Math.max(1, entry.weight || 1);
    if (r <= 0 || i === pool.length - 1) {
      const min = Math.max(1, entry.min || 1);
      const max = Math.max(min, entry.max || min);
      const amount = min + Math.floor(Math.random() * (max - min + 1));
      return { tier: entry.tier, amount };
    }
  }
  return { tier: 'green', amount: 1 };
}

function pickBossVillagerRoute(topOverflow = 0) {
  const randRange = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // 始终从战场上方道路入口跑下来，水平位置在左/右两条车道上方随机选择
  const startInLeftLane = Math.random() < 0.5;
  const startX = startInLeftLane
    ? randRange(ROAD_LEFT + 24, 176)
    : randRange(244, ROAD_RIGHT - 24);
  const startY = -topOverflow - randRange(10, 26);

  // 落点区域同时满足：
  // 1) 牢笼素材近乎撑满 74px 画布，落地砸击阶段 scaleX 峰值 1.14，实际视觉半宽约 42px
  //    （旧注释按 32px 估算偏小，导致最外侧落点压到左右石栏）。这里统一按 44px 留余量：
  //    牢笼左右边缘严格落在石板路内，不压两侧石头护栏 46/374，也不压中间绿地 188~232
  // 2) 每条车道内侧/外侧始终保留 >=33px 怪物中心通行通道（75px+ 物理净宽），确保怪物不会被完全挡住
  const targetZones = [
    [94, 102],  // 左道靠外侧（左缘 >=52 不压左石栏，右侧留 >=46px 通道）
    [128, 136], // 左道靠内侧（右缘 <=180 不压中间绿地，左侧留 >=38px 通道）
    [284, 292], // 右道靠内侧（左缘 >=240 不压中间绿地，右侧留 >=38px 通道）
    [318, 326], // 右道靠外侧（右缘 <=370 不压右石栏，左侧留 >=46px 通道）
  ];
  const distantZones = targetZones.filter(([lo, hi]) => Math.abs((lo + hi) * 0.5 - startX) >= 70);
  const pool = distantZones.length > 0 ? distantZones : targetZones;
  const chosenZone = pool[Math.floor(Math.random() * pool.length)];

  const targetX = randRange(chosenZone[0], chosenZone[1]);
  // 被困落点定在画面上部的石头路面区（world y≈400~440，中心 420）。
  // 牢笼以落点为中心半高 37px，顶部"击退首领营救"提示在 y-45（≈375，仍在可见区内）；
  // 之前 490~550 偏下、248~352 又太靠上（几乎在可见区外），取中间值后再整体上移 40px。
  const targetY = randRange(400, 440);

  const midX = (startX + targetX) * 0.5;
  const swingDir = midX < WORLD_W * 0.5 ? 1 : -1;
  const ctrlX = clamp(
    midX + swingDir * randRange(20, 52) + randRange(-14, 14),
    ROAD_LEFT + 34,
    ROAD_RIGHT - 34
  );
  const ctrlY = clamp(randRange(140, 230), 120, targetY - 24);

  return { startX, startY, ctrlX, ctrlY, targetX, targetY };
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

        // 只把后方（更靠上）的宝箱往上推，前方宝箱保持被牢笼/前车挡住的位置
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
  const leftRoom = box.x - box.halfW - e.radius - 2 >= laneMin;
  const rightRoom = box.x + box.halfW + e.radius + 2 <= laneMax;
  const leftSpace = box.x - box.halfW - laneMin;
  const rightSpace = laneMax - (box.x + box.halfW);

  const pickBypassDir = () => {
    if (leftRoom && !rightRoom) return -1;
    if (rightRoom && !leftRoom) return 1;
    if (Math.abs(e.x - box.x) < 10) {
      return leftSpace >= rightSpace ? -1 : 1;
    }
    return e.x < box.x ? -1 : 1;
  };

  // 与宝箱一致的提前侧移，让小怪能自然绕过木笼而不是顶在正上方卡住
  if (
    e.y < bot &&
    top - e.y < e.radius + 76 &&
    Math.abs(e.x - box.x) < box.halfW + e.radius + 10
  ) {
    const dir =
      e.y <= top + 6
        ? pickBypassDir()
        : e.x < box.x
          ? leftRoom
            ? -1
            : 1
          : rightRoom
            ? 1
            : -1;
    e.x += dir * 135 * slowFactor * dt;
  }

  // 硬碰撞兜底：即使来不及侧移，也不能穿进木笼，并在顶住上沿时主动滑向可通行侧
  const closestX = Math.max(box.x - box.halfW, Math.min(box.x + box.halfW, e.x));
  const closestY = Math.max(top, Math.min(bot, e.y));
  const dx = e.x - closestX;
  const dy = e.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq < e.radius * e.radius) {
    const dist = Math.sqrt(distSq);
    if (dist < 0.001) {
      e.y = top - e.radius;
      if (leftRoom || rightRoom) {
        e.x += pickBypassDir() * 145 * slowFactor * dt;
      }
    } else {
      const overlap = e.radius - dist;
      e.x += (dx / dist) * overlap;
      e.y += (dy / dist) * overlap;
      if (dy < 0 && Math.abs(dx / dist) < 0.35 && (leftRoom || rightRoom)) {
        e.x += pickBypassDir() * 115 * slowFactor * dt;
      }
    }
  }
}

class BattleArena {
  constructor(save, mode, onFinish, onNextStage, onExitToLobby, options = {}) {
    this.save = save;
    this.mode = mode || 'normal';
    this.options = options || {};
    this.onFinish = onFinish;
    this.onNextStage = onNextStage;
    this.onExitToLobby = onExitToLobby;
    this.onReplayMine = this.options.onReplayMine || null;
    this.onRetryTrial = this.options.onRetryTrial || null;
    this.altarFloorCfg = this.options.altarFloorCfg || null;
    this.altarCostStamina = Number(this.options.altarCostStamina || 0);
    this.altarCostGems = Number(this.options.altarCostGems || 0);

    this.lockedStageNum = save.selectedStage || 1;
    if (this.mode === 'mine') {
      const reqTierId = this.options.mineTierId || save.mineActivitySelectedTier || 1;
      this.mineTier = MINE_ACTIVITY_TIERS.find((t) => t.id === reqTierId) || MINE_ACTIVITY_TIERS[0];
      this.mapCfg = MAPS[0];
      this.stage = {
        globalStage: 5,
        mapId: 1,
        stageInMap: this.mineTier.id,
        isMajorBoss: false,
        durationSec: this.mineTier.durationSec,
        mobHpMult: this.mineTier.mobHpMult,
        mobSpeedMult: this.mineTier.mobSpeedMult,
        crateHpMult: this.mineTier.crateHpMult,
        bossName: this.mineTier.bossName,
        bossHp: this.mineTier.bossHp,
        rewardCoins: this.mineTier.rewardCoins,
        rewardGems: 0,
        mechanic: MAPS[0].mechanic,
      };
    } else if (this.mode === 'altar_trial') {
      this.mineTier = null;
      const floorNum = Math.max(1, Math.min(20, (this.altarFloorCfg && this.altarFloorCfg.floor) || save.altarSelectedFloor || 1));
      this.altarFloorCfg = this.altarFloorCfg || ALTAR_TRIAL_FLOORS[floorNum - 1] || ALTAR_TRIAL_FLOORS[0];
      this.mapCfg = {
        ...MAPS[0],
        id: 99,
        name: '守卫圣门',
        battleBg: GAME_IMAGES.guardianTrialArenaBg,
        bossType: 'stone_guardian',
      };
      this.stage = {
        globalStage: this.altarFloorCfg.floor,
        mapId: 1,
        stageInMap: this.altarFloorCfg.floor,
        isMajorBoss: true,
        durationSec: 1,
        mobHpMult: 1,
        mobSpeedMult: 1,
        crateHpMult: Math.max(1, 0.85 + this.altarFloorCfg.floor * 0.14),
        bossName: this.altarFloorCfg.guardianTitle || '石头守卫',
        bossHp: this.altarFloorCfg.hp,
        rewardCoins: 80 + this.altarFloorCfg.floor * 28,
        rewardGems: 0,
        mechanic: null,
      };
    } else {
      this.mineTier = null;
      this.stage = STAGES.find((s) => s.globalStage === this.lockedStageNum) || STAGES[0];
      this.mapCfg = MAPS.find((m) => m.id === this.stage.mapId) || MAPS[0];
    }

    // 第 5 关首次挑战：未通关且未失败过，则 Boss 血量锁在 20%，无法击杀（需经历一次失败）。
    this.stage5HpLock =
      this.mode === 'normal' &&
      this.stage.globalStage === 5 &&
      !(save.clearedStages || []).includes(5) &&
      !save.stage5LostPending;

    const hid = save.activeHeroClass || 'gun';
    const hLv = (save.heroCharacterLevels && save.heroCharacterLevels[hid]) || 1;
    const hBt = (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[hid]) || 0;
    this.landmarkBonuses = computeLandmarkCombatBonuses(
      save,
      this.mode === 'mine' || this.mode === 'altar_trial' ? 1 : this.stage.mapId
    );
    this.maxBarricadeHp = getBarricadeMaxHp(save, hid, hLv, hBt);
    this.bgReady = Boolean(getImage(this.mapCfg.battleBg));
    if (!this.bgReady) {
      preloadAsset(this.mapCfg.battleBg).then(() => {
        this.bgReady = true;
      });
    }
    if (this.mode === 'altar_trial') {
      preloadAsset('assets/ruins/guardian_boss_stone.jpg');
      preloadAsset('assets/ruins/guardian_minion_stone.jpg');
      preloadAsset('assets/ruins/guardian_boulder_fx.jpg');
      preloadAsset('assets/ruins/guardian_laser_beam_fx.jpg');
      preloadAsset('assets/ruins/guardian_dust_burst_fx.jpg');
    } else {
      preloadBiomeSprites(this.mapCfg.bossType);
    }

    this.paused = false;
    this.showStats = false;
    this.barricadeHp = this.maxBarricadeHp;
    this.progressPct = 0;
    this.coinsEarned = 0;
    this.activeSquad = [getHeroDefaultWeapon(save.activeHeroClass || 'gun')];
    this.overdriveSec = 0;
    this.liveDps = 0;
    this.damageStats = [];
    this.endResult = null;
    this.bossWarningActive = false;
    this.bannerNotice =
      this.mode === 'mine' && this.mineTier
        ? `废弃矿洞 · ${this.mineTier.name}（击碎晶矿箱收集材料）`
        : this.mode === 'altar_trial' && this.altarFloorCfg
          ? `守卫圣门 · 第 ${this.altarFloorCfg.floor} 层 · ${this.stage.bossName}`
          : this.mode === 'dungeon'
            ? `首领悬赏试炼 · ${this.stage.bossName}`
            : `第 ${this.stage.globalStage} 关 (${this.stage.mapId}-${this.stage.stageInMap}) · ${
                this.stage.isMajorBoss ? '大Boss决战' : '前哨突围'
              }`;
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
    const activeHeroId = curSave.activeHeroClass || 'gun';
    const heroLv = (curSave.heroCharacterLevels && curSave.heroCharacterLevels[activeHeroId]) || 1;
    const heroBt = (curSave.heroCharacterBreakthroughs && curSave.heroCharacterBreakthroughs[activeHeroId]) || 0;
    const affixFx = getHeroAffixEffects(activeHeroId, heroLv, heroBt);
    const defaultWeapon = getHeroDefaultWeapon(activeHeroId);
    const loadout = getHeroActiveLoadout(curSave);
    const squad = [defaultWeapon, ...loadout.filter((id) => id !== defaultWeapon)];
    this.activeSquad = [...squad];
    const isStage1Tutorial =
      this.stage.globalStage === 1 &&
      (curSave.tutorialStep === 'STAGE_1' || curSave.tutorialStep === 'INTRO_COMIC');
    const duration =
      this.mode === 'altar_trial'
        ? 0.01
        : Math.max(
            20,
            (this.mode === 'dungeon' ? 62 : this.stage.durationSec) -
              stageModifiers(this.stage.mechanic).bossLead
          );

    const lm = computeLandmarkCombatBonuses(
      curSave,
      this.mode === 'mine' || this.mode === 'altar_trial' ? 1 : this.stage.mapId
    );
    this.landmarkBonuses = lm;
    this.maxBarricadeHp = getBarricadeMaxHp(curSave, activeHeroId, heroLv, heroBt);

    const initialModifiers = {
      damageMult: affixFx.damageMult + lm.damageMultBonus + lm.chapterDmgBonus,
      fireRateMult: affixFx.fireRateMult + lm.fireRateBonus,
      extraStreams: affixFx.extraStreamsBonus,
      pierceCount: affixFx.pierceBonus + lm.pierceBonus,
      critChance: Math.min(0.88, 0.08 + affixFx.critChanceBonus + lm.critChanceBonus),
      critDamageMult: 1.75 + affixFx.critDamageBonus + lm.critDamageBonus,
      crateDamageMult: affixFx.crateDamageMult,
      spreadShot: false,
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
      frenzyUntil: lm.frenzyOpeningRate > 0 ? 22000 : 0,
      heroSlowUntil: 0,
      invincibleUntil: 0,
      hourglassUsed: false,
      thornsReflectCooldownUntil: 0,
      crateBreaksCount: 0,
      landmarkBonuses: lm,
      mobSeq: 0,
      traps: [],
      bubbleVfx: [],
      trapSpawnTimer:
        this.mode !== 'mine' && this.mode !== 'altar_trial' && this.stage.mapId >= 2 ? 3.2 : 999,
      muzzleFlash: 0,
      heroHitFlash: 0,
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
      enemyBullets: [],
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
      oceanVfx: [],
      tidalWaves: [],
      stoneBoulders: [],
      guardianLasers: [],
      groundDustVfx: [],
      nextId: 1,
      waveTimer: 0.5,
      bossSummonTimer: 4.5,
      crateTimer: 1.0,
      rescueSpawnedCount: 0,
      spawnedRescueNpcs: [],
      rescuedNpcs: [],
      npcShardDrops: {},
      materialDrops: { green: 0, blue: 0, purple: 0, gold: 0 },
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
        laserPhase: 'idle',
        laserTimer: 0,
        laserX: 210,
        laserCycle: 6.5,
        rushCycle: 5.0,
        totemId: -1,
        totemTimer: 3.0,
      },
      paused: false,
      ended: false,
      endingAnim: null,
      topOverflow: getBattleTransform(this.viewportW, this.viewportH).topOverflow,
      bottomOverflow: getBattleTransform(this.viewportW, this.viewportH).bottomOverflow,
    };

    const openRows = this.mode === 'altar_trial' ? 0 : this.stage.globalStage <= 2 ? 2 : 3;
    const openSm = stageModifiers(this.stage.mechanic);
    const isPost5Map = this.mode !== 'mine' && this.mode !== 'altar_trial' && this.stage.mapId >= 2;
    for (let row = 0; row < openRows; row++) {
      for (let col = 0; col < 3; col++) {
        const prefSpecies = row === 0 && col !== 1 ? 'agile' : 'primary';
        const tpl = isPost5Map ? pickChapterMobTemplate(this.stage.mapId, prefSpecies, s.mobSeq++) : null;
        const species = tpl ? tpl.species : prefSpecies;
        const hpVal = Math.round(
          (species === 'agile' ? 38 : 44) *
            this.stage.mobHpMult *
            openSm.hp *
            (tpl ? tpl.hpMult : 1) *
            this._getSmallMobHpScale()
        );
        const openTrait = tpl
          ? tpl.trait
          : this.stage.globalStage >= 4
            ? pickMinionTrait(this.stage.mechanic)
            : undefined;
        s.enemies.push({
          id: s.nextId++,
          kind: tpl ? tpl.kind : 'puffer',
          species,
          mobVariant: tpl ? tpl.variant : undefined,
          variantLabel: tpl ? tpl.label : undefined,
          armorMult: tpl && tpl.armorMult ? tpl.armorMult : 0,
          canRevive: Boolean(tpl && tpl.canRevive),
          cloaked: Boolean(tpl && tpl.cloaked),
          healer: Boolean(tpl && tpl.healer),
          shooter: Boolean(tpl && tpl.shooter),
          bulletColor: tpl && tpl.bulletColor ? tpl.bulletColor : undefined,
          devourer: Boolean(tpl && tpl.devourer),
          swooper: Boolean(tpl && tpl.swooper),
          lane: 0,
          x: LEFT_LANE_CENTER + (col - 1) * 42,
          y: 36 + row * 40,
          radius: species === 'armored' ? 20 : 17,
          hp: hpVal,
          maxHp: hpVal,
          speed:
            (species === 'agile' ? 42 : 36) *
            this.stage.mobSpeedMult *
            openSm.speed *
            (tpl ? tpl.speedMult : 1),
          hitFlash: 0,
          wobbleOffset: row * 0.7 + col * 0.5,
          coinValue: 4,
          age: 0,
          nextActionAt: 1.5 + (row + col) * 0.6,
          vx: 0,
          stepDustTimer: 0.25 + (row + col) * 0.14,
          trait: openTrait,
          shieldHp: tpl && tpl.shieldMult ? Math.round(hpVal * tpl.shieldMult) : traitShieldHp(openTrait, hpVal),
        });
      }
    }

    const recruitCandidate = !isStage1Tutorial
      ? loadout.find((id) => id !== defaultWeapon && HEROES[id]) || null
      : null;

    if (this.mode !== 'altar_trial') {
      const crateHpMultAdj = 1 - Math.min(0.45, lm.crateHpReduction || 0);
      if (this.mode === 'mine' && this.mineTier) {
        const oreDrop = pickWeightedMineDrop(this.mineTier);
        const oreTierCfg = MATERIAL_TIERS[oreDrop.tier];
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 255,
          w: 70,
          h: 48,
          hp: Math.round(145 * this.stage.crateHpMult * crateHpMultAdj),
          maxHp: Math.round(145 * this.stage.crateHpMult * crateHpMultAdj),
          speed: 24,
          hitFlash: 0,
          isGolden: false,
          isMineOre: true,
          dropTier: oreDrop.tier,
          dropAmount: oreDrop.amount,
          rewardType: 'material',
          badgeLabel: `${(oreTierCfg && oreTierCfg.shortName) || oreDrop.tier}+${oreDrop.amount}`,
        });
      } else {
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 255,
          w: 68,
          h: 46,
          hp: Math.round(160 * this.stage.crateHpMult * crateHpMultAdj),
          maxHp: Math.round(160 * this.stage.crateHpMult * crateHpMultAdj),
          speed: 24,
          hitFlash: 0,
          isGolden: false,
          rewardType: 'stream',
          badgeLabel: '弹道+1',
        });
      }

      if (recruitCandidate) {
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 145,
          w: 72,
          h: 48,
          hp: Math.round(280 * this.stage.crateHpMult * crateHpMultAdj),
          maxHp: Math.round(280 * this.stage.crateHpMult * crateHpMultAdj),
          speed: 24,
          hitFlash: 0,
          isGolden: true,
          rewardHero: recruitCandidate,
          rewardType: 'hero',
          badgeLabel: (HEROES[recruitCandidate] && HEROES[recruitCandidate].name) || recruitCandidate,
        });
      } else if (this.mode === 'mine' && this.mineTier) {
        const oreDrop2 = pickWeightedMineDrop(this.mineTier);
        const oreTierCfg2 = MATERIAL_TIERS[oreDrop2.tier];
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 145,
          w: 70,
          h: 48,
          hp: Math.round(160 * this.stage.crateHpMult * crateHpMultAdj),
          maxHp: Math.round(160 * this.stage.crateHpMult * crateHpMultAdj),
          speed: 24,
          hitFlash: 0,
          isGolden: false,
          isMineOre: true,
          dropTier: oreDrop2.tier,
          dropAmount: oreDrop2.amount,
          rewardType: 'material',
          badgeLabel: `${(oreTierCfg2 && oreTierCfg2.shortName) || oreDrop2.tier}+${oreDrop2.amount}`,
        });
      } else {
        s.crates.push({
          id: s.nextId++,
          lane: 1,
          x: RIGHT_LANE_CENTER,
          y: 145,
          w: 68,
          h: 46,
          hp: Math.round(170 * this.stage.crateHpMult * crateHpMultAdj),
          maxHp: Math.round(170 * this.stage.crateHpMult * crateHpMultAdj),
          speed: 24,
          hitFlash: 0,
          isGolden: false,
          rewardType: 'damage',
          badgeLabel: '火力+12%',
        });
      }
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
    const relX = (logicalX - offsetX) / Math.max(0.001, scale);
    this.sim.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, relX));
  }

  // 测试用：跳过战斗过程，直接进入胜/负结算（走与正常结束相同的结算与存档链路）。
  debugForceFinish(victory) {
    const s = this.sim;
    if (!s || s.ended || s.endingAnim || this.endResult) return;

    // 正常胜利时，本关营救 NPC 由 Boss 木笼在击败动画里写入 s.rescuedNpcs / s.npcShardDrops。
    // 测试胜利跳过了战斗，这里按同一规则补发，保证结算/存档能拿到 NPC（含已拥有则发碎片）。
    if (victory && this.mode === 'normal') {
      const bv = s.bossVillager;
      if (!bv || !bv.rescueGranted) {
        const knownOwned = [...(this.save.unlockedNpcs || []), ...s.rescuedNpcs];
        const npcId =
          bv && bv.npcId
            ? bv.npcId
            : pickStageRescueNpc(this.stage.globalStage, knownOwned, []);
        if (npcId && NPCS[npcId]) {
          if (!knownOwned.includes(npcId)) {
            s.rescuedNpcs.push(npcId);
          } else {
            const shardGain = this.stage.isMajorBoss ? 3 : 2;
            s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
          }
          if (bv) bv.rescueGranted = true;
        }
      }
    }

    if (victory && this.mode === 'mine' && this.mineTier) {
      const totalOre = Object.values(s.materialDrops || {}).reduce((a, b) => a + Number(b || 0), 0);
      if (totalOre === 0) {
        const bonus = pickWeightedMineDrop(this.mineTier);
        s.materialDrops[bonus.tier] = (s.materialDrops[bonus.tier] || 0) + bonus.amount;
      }
    }

    this._finishBattle(s, !!victory);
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
        size: 3 + Math.random() * 3.5,
      });
    }
  }

  // 第 5 关首次挑战：把 Boss 血量静默钳制在 20% 下限，不显示锁血文字。
  _applyStage5HpLock(_s, e) {
    if (!this.stage5HpLock) return false;
    if (e.kind !== 'boss' && e.kind !== 'miniboss') return false;
    const floor = e.maxHp * 0.2;
    if (e.hp >= floor) return false;
    e.hp = floor;
    return true;
  }

  _finishBattle(s, victory) {
    if (s.ended) return;
    const activeBossForPct = s.enemies.find((e) => e.kind === 'boss' || e.kind === 'miniboss');
    const pct = victory
      ? 100
      : this.mode === 'altar_trial'
        ? activeBossForPct
          ? Math.min(99, Math.max(0, Math.round((1 - activeBossForPct.hp / Math.max(1, activeBossForPct.maxHp)) * 100)))
          : s.bossSpawned
            ? 100
            : 0
        : Math.min(99, Math.round((s.elapsed / s.totalDuration) * 100));
    const luckyCatBonus = s.squad.includes('luckycat') ? 1.2 : 1;
    const lootMult = luckyCatBonus * ((s.affixFx && s.affixFx.lootMult) || 1);
    const baseWinCoins = Math.round(this.stage.rewardCoins * (this.mode === 'dungeon' ? 1.6 : 1));
    const prevDefeatCoins = Math.round(Math.round(s.coins * 0.65) * lootMult);
    const totalCoins = victory
      ? Math.round((s.coins + baseWinCoins) * lootMult)
      : this.mode === 'normal'
        ? Math.round(prevDefeatCoins / 5)
        : prevDefeatCoins;
    const gems = victory
      ? Math.round(this.stage.rewardGems * (this.mode === 'dungeon' ? 1.4 : 1))
      : 0;

    // 常规关卡不再掉落武器碎片与强化材料；废弃矿洞玩法稳定结算晶矿箱掉落与通关保底材料。
    let materialDrops;
    if (this.mode === 'mine' && this.mineTier) {
      const drops = {
        green: (s.materialDrops && s.materialDrops.green) || 0,
        blue: (s.materialDrops && s.materialDrops.blue) || 0,
        purple: (s.materialDrops && s.materialDrops.purple) || 0,
        gold: (s.materialDrops && s.materialDrops.gold) || 0,
      };
      if (victory && this.mineTier.guaranteedMaterials) {
        Object.entries(this.mineTier.guaranteedMaterials).forEach(([tier, amt]) => {
          if (amt > 0) {
            drops[tier] = (drops[tier] || 0) + amt;
          }
        });
      } else if (!victory) {
        const total = Object.values(drops).reduce((a, b) => a + b, 0);
        if (total === 0) {
          drops.green = MATERIAL_ECONOMY_MULTIPLIER;
        }
      }
      materialDrops = drops;
    }

    soundFX.setBgmDucked(true);
    if (victory) soundFX.playVictory();
    else soundFX.playDefeat();

    let bossCoreDrop;
    if (this.mode === 'normal' && victory) {
      const cores = (this.save && this.save.mineBossCores) || {};
      const pickTier = (this.save && this.save.minePickaxeTier) || 1;
      if (this.stage.globalStage === 5 && pickTier < 2 && !(cores.stage5_bee > 0)) {
        bossCoreDrop = 'stage5_bee';
      } else if (this.stage.globalStage === 10 && pickTier < 3 && !(cores.stage10_puffer > 0)) {
        bossCoreDrop = 'stage10_puffer';
      }
    }

    let unlockedHeroClasses;
    if (this.mode === 'normal' && victory) {
      const prevClasses = (this.save && this.save.unlockedHeroClasses) || ['gun'];
      const newlyUnlocked = HERO_CLASS_ORDER.filter(
        (cid) =>
          HERO_CLASSES[cid].unlockStage === this.stage.globalStage &&
          !prevClasses.includes(cid)
      );
      if (newlyUnlocked.length > 0) unlockedHeroClasses = newlyUnlocked;
    }

    let altarTrialRewards;
    if (this.mode === 'altar_trial' && victory && this.altarFloorCfg) {
      const fc = this.altarFloorCfg;
      const isFirstClear = fc.floor > (this.save.altarDeepestFloor || 0);
      const dustGain =
        randIntInclusive(fc.rewardDust[0], fc.rewardDust[1]) +
        (isFirstClear ? fc.firstClearDust : 0);
      const mainShards =
        randIntInclusive(fc.rewardShards[0], fc.rewardShards[1]) +
        (isFirstClear ? fc.firstClearShards : 0);
      const secColors = getAltarSecondaryColors(fc.guardianColor);
      const sideColor = secColors[Math.floor(Math.random() * secColors.length)];
      const sideShards = Math.max(2, Math.floor(mainShards * 0.45));
      const rolledCore = Math.random() < fc.coreChance ? 1 : 0;
      const coreGain = rolledCore + (isFirstClear ? fc.firstClearCores : 0);
      altarTrialRewards = {
        floor: fc.floor,
        isFirstClear,
        mainColor: fc.guardianColor,
        mainColorName: (ALTAR_COLOR_META[fc.guardianColor] && ALTAR_COLOR_META[fc.guardianColor].name) || '符文',
        mainShards,
        sideColor,
        sideColorName: (ALTAR_COLOR_META[sideColor] && ALTAR_COLOR_META[sideColor].name) || '符文',
        sideShards,
        dustGain,
        coreGain,
        costStamina: this.altarCostStamina,
        costGems: this.altarCostGems,
      };
    }

    const summary = {
      victory,
      globalStage: this.stage.globalStage,
      progressPct: pct,
      coinsEarned: totalCoins,
      gemsEarned: gems,
      kills: s.kills,
      rescuedNpcs: s.rescuedNpcs && s.rescuedNpcs.length > 0 ? [...s.rescuedNpcs] : undefined,
      npcShardDrops:
        s.npcShardDrops && Object.keys(s.npcShardDrops).length > 0
          ? { ...s.npcShardDrops }
          : undefined,
      materialDrops,
      bossCoreDrop,
      unlockedHeroClasses,
      altarTrialRewards,
      altarTrialFloor: this.mode === 'altar_trial' && this.altarFloorCfg ? this.altarFloorCfg.floor : undefined,
      mineTierId: this.mineTier ? this.mineTier.id : undefined,
      mineTierName: this.mineTier ? this.mineTier.name : undefined,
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
        this._spawnParticles(s, mob.x, mob.y, '#fde047', 6);
      }
    }
    s.enemies = [];
    s.bullets = [];
    s.enemyBullets = [];
    s.traps = [];
    s.oceanVfx = [];
    s.tidalWaves = [];
    s.stoneBoulders = [];
    s.guardianLasers = [];
    s.groundDustVfx = [];

    const debris = [];
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
      const spd = 90 + Math.random() * 140;
      debris.push({
        x: boss.x,
        y: boss.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        size: 6 + Math.random() * 5,
        color: i % 2 === 0 ? '#fde047' : '#fb7185',
        stroke: '#0f172a',
        life: 1.4,
        maxLife: 1.4,
        shape: 'shard',
        gravity: 260,
      });
    }

    s.endingAnim = {
      type: 'boss_death',
      elapsed: 0,
      duration: 5.0,
      modalTriggerAt: 4.65,
      resultShown: false,
      bossX: boss.x,
      bossY: boss.y,
      bossRadius: boss.radius,
      bossIsMajor: boss.kind === 'boss',
      bossSpriteKey: boss.bossSpriteKey,
      beatIndex: 0,
      shockwaves: [
        {
          x: boss.x,
          y: boss.y,
          radius: 12,
          maxRadius: 150,
          life: 0.45,
          maxLife: 0.45,
          color: '#fde047',
          lineWidth: 6,
        },
      ],
      debris,
      ejectedHeroes: [],
      flashAlpha: 0.72,
      flashColor: '#fffbeb',
      vignetteAlpha: 0,
    };
  }

  _startPlayerDeathAnimation(s) {
    if (s.endingAnim || s.ended) return;
    s.barricadeHp = 0;
    this.barricadeHp = 0;
    s.screenShake = 16;
    s.bullets = [];
    s.enemyBullets = [];
    s.oceanVfx = [];
    s.tidalWaves = [];
    s.stoneBoulders = [];
    s.guardianLasers = [];
    s.groundDustVfx = [];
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
        color: i % 2 === 0 ? '#94a3b8' : '#b45309',
        stroke: '#0f172a',
        life: 1.8,
        maxLife: 1.8,
        shape: i % 3 === 0 ? 'bolt' : 'shard',
        gravity: 340,
        bounceY: VEHICLE_Y + 34,
      });
    }

    s.endingAnim = {
      type: 'player_death',
      elapsed: 0,
      duration: 3.0,
      modalTriggerAt: 3.0,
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
          color: '#ef4444',
          lineWidth: 6,
        },
      ],
      debris,
      ejectedHeroes: [],
      flashAlpha: 0.62,
      flashColor: '#ef4444',
      vignetteAlpha: 0.15,
    };
  }

  _applyEnemyVuln(s, e, stacks, now, durationSec = 4.0) {
    if (!e || e.hp <= 0 || !stacks || stacks <= 0) return false;
    const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
    if (e.bossInvulnerable || (isBoss && (s.scriptedLossPhase >= 1 || e.y < 36))) return false;

    const prevStacks = (e.vulnUntil || 0) > now ? e.vulnStacks || 0 : 0;
    const nextStacks = Math.min(5, prevStacks + stacks);
    const potencyMult =
      ((s.affixFx && s.affixFx.knockbackMult) || 1) +
      ((s.landmarkBonuses && s.landmarkBonuses.knockbackMultBonus) || 0);
    e.vulnStacks = nextStacks;
    e.vulnPotencyMult = Math.max(e.vulnPotencyMult || 1, potencyMult);
    e.vulnUntil = Math.max(e.vulnUntil || 0, now + durationSec * 1000);

    if (nextStacks > prevStacks && now - (e.lastVulnFloatAt || 0) > 650) {
      e.lastVulnFloatAt = now;
      const pct = Math.round(Math.min(0.65, nextStacks * 0.05 * e.vulnPotencyMult) * 100);
      this._addFloatingText(
        s,
        e.x,
        e.y - (isBoss ? 44 : 22),
        nextStacks >= 5 ? `易伤满层 +${pct}%` : `易伤 +${pct}%`,
        '#e879f9',
        nextStacks >= 5 ? 1.06 : 0.96
      );
    }
    return true;
  }

  _damageBarricade(s, rawDmg, label, isTrap = false, color = '#fca5a5', shake = 9) {
    const now = this.simNowMs;
    const lm = s.landmarkBonuses || {};
    if (now < (s.invincibleUntil || 0)) {
      if (Math.random() < 0.25) {
        this._addFloatingText(s, s.vehicleX, VEHICLE_Y - 40, '沙漏护盾免疫！', '#34d399', 1.05);
      }
      return false;
    }

    let mult = 1;
    if (isTrap) {
      const resist = Math.min(
        0.75,
        (lm.trapDamageReduction || 0) +
          (this.stage.mapId === 4 || this.stage.mapId === 6 ? lm.chapterTrapResist || 0 : 0)
      );
      mult *= 1 - resist;
    }
    const dmg = Math.max(1, Math.round(rawDmg * mult));
    s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
    s.heroHitFlash = 1;
    s.screenShake = Math.max(s.screenShake, shake);
    soundFX.playDamage();
    this._spawnParticles(s, s.vehicleX, BARRICADE_Y - 4, color, 12);
    this._addFloatingText(s, s.vehicleX, BARRICADE_Y - 26, `${label} -${dmg}`, color, 1.18);

    // 荆棘铁壁灵液：受击反震全屏易伤 + 反伤
    if (lm.thornsReflect && now >= (s.thornsReflectCooldownUntil || 0)) {
      s.thornsReflectCooldownUntil = now + 1500;
      s.slashes.push({ kind: 'vuln_pulse', x: WORLD_W / 2, y: BARRICADE_Y - 40, radius: 195, life: 0.36, maxLife: 0.36 });
      const reflectDmg = Math.max(40, Math.round(dmg * 1.35 + s.maxBarricadeHp * 0.04));
      s.enemies.forEach((en) => {
        en.hp -= reflectDmg;
        en.hitFlash = 0.8;
        this._applyEnemyVuln(s, en, 3, now, 4.5);
      });
      this._addFloatingText(s, s.vehicleX, BARRICADE_Y - 54, '荆棘反震 · 易伤!', '#e879f9', 1.15);
    }

    // 不朽秘银沙漏：濒死触发无敌与回血
    if (s.barricadeHp <= 0 && (lm.emergencyShieldSec || 0) > 0 && !s.hourglassUsed) {
      s.hourglassUsed = true;
      s.invincibleUntil = now + lm.emergencyShieldSec * 1000;
      s.barricadeHp = Math.max(120, Math.round(s.maxBarricadeHp * (lm.emergencyHealPct || 0.25)));
      s.screenShake = 12;
      soundFX.playChestUnlock();
      this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#34d399', 26);
      this._addFloatingText(s, WORLD_W / 2, VEHICLE_Y - 64, '秘银沙漏触发 · 绝境无敌！', '#34d399', 1.3);
      return false;
    }

    if (s.barricadeHp <= 0) {
      this._startPlayerDeathAnimation(s);
      return true;
    }
    return false;
  }

  _getSmallMobHpScale() {
    if (this.mode === 'mine') return 1;
    const stageNum = this.stage.globalStage;
    if (stageNum === 6) return 2.5 * 0.85;
    if (stageNum >= 7 && stageNum <= 10) return 2.5;
    if (stageNum >= 11 && stageNum <= 13) return 2;
    return 1;
  }

  _spawnFireLizardFromBrazier(s, tr) {
    const lane = tr.x < WORLD_W * 0.5 ? 0 : 1;
    const laneMin = lane === 0 ? ROAD_LEFT + 26 : WORLD_W / 2 + DIVIDER_HALF + 22;
    const laneMax = lane === 0 ? WORLD_W / 2 - DIVIDER_HALF - 22 : ROAD_RIGHT - 26;
    const spreadX = (Math.random() - 0.5) * 96;
    const landX = Math.max(laneMin, Math.min(laneMax, tr.x + spreadX));
    const landY = Math.min(BARRICADE_Y - 120, tr.y + 52 + Math.random() * 28);
    // Fire lizard is noticeably tankier (~2.9x base mob HP) and quicker than regular mobs
    const baseMobHp = Math.round(
      115 *
        Math.max(1, this.stage.mobHpMult || 1) *
        (this.mode === 'dungeon' ? 1.25 : 1) *
        this._getSmallMobHpScale()
    );
    const hp = Math.max(260, Math.round(baseMobHp * 2.9));

    s.enemies.push({
      id: s.nextId++,
      kind: 'mob',
      species: 'fire_lizard',
      isFireLizard: true,
      lane,
      x: tr.x,
      y: tr.y,
      vx: 0,
      radius: 20,
      hp,
      maxHp: hp,
      coinValue: 10,
      speed: 78 + Math.random() * 12,
      hitFlash: 0,
      age: 0,
      wobbleOffset: Math.random() * Math.PI * 2,
      spawnOriginX: tr.x,
      spawnOriginY: tr.y - 6,
      spawnLandX: landX,
      spawnLandY: landY,
      spawnAnimDuration: 0.52,
      spawnAnimTimer: 0.52,
    });
    this._spawnParticles(s, tr.x, tr.y - 8, '#fb923c', 8);
    this._spawnParticles(s, tr.x, tr.y - 8, '#fef08a', 5);
  }

  _spawnDesertHedgehog(s, forcedLane = null, opts = null) {
    const stageNum = this.stage.globalStage;
    const hasBoss = s.enemies.some((en) => en.kind === 'boss' || en.kind === 'miniboss');
    // Strict Map 3 stage rules:
    // Stages 11-13: no hedgehog; Stage 14 during Boss: no hedgehog
    if (this.stage.mapId === 3) {
      if (stageNum === 11 || stageNum === 12 || stageNum === 13) return false;
      if (stageNum === 14 && hasBoss) return false;
    }
    // Keep at most 1 active hedgehog on screen for fair readability
    if (s.enemies.some((en) => en.isHedgehog)) return false;

    const now = this.simNowMs || 0;
    const bypassLimits = Boolean(opts && opts.bypassLimits);
    if (!bypassLimits) {
      if (now < (s.hedgehogNextSpawnAt || 0)) return false;
    }

    const lane = typeof forcedLane === 'number' ? forcedLane : Math.random() < 0.5 ? 0 : 1;
    const laneX = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
    const x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, laneX + (Math.random() - 0.5) * 44));
    // Hedgehog has 15% of current boss HP (matching the fire brazier)
    const bossEntity = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
    const bossRefHp = bossEntity
      ? Math.max(1, Math.round(bossEntity.maxHp || bossEntity.hp || this.stage.bossHp || 200000))
      : Math.max(1, Math.round(this.stage.bossHp || 200000));
    const hp = Math.max(1, Math.round(bossRefHp * 0.15));

    s.hedgehogSpawnedCount = (s.hedgehogSpawnedCount || 0) + 1;
    s.hedgehogNextSpawnAt = now + 11000;

    s.enemies.push({
      id: s.nextId++,
      kind: 'mob',
      species: 'desert_hedgehog',
      isHedgehog: true,
      hedgehogState: 'normal', // normal | enraged | rebound | stunned
      hedgehogStunTimer: 0,
      hedgehogReboundTimer: 0,
      hedgehogStartY: 0,
      hedgehogTargetY: 0,
      lane,
      x,
      y: 42,
      vx: 0,
      radius: 24,
      hp,
      maxHp: hp,
      coinValue: 28,
      speed: 34,
      hitFlash: 0,
      age: 0,
      wobbleOffset: Math.random() * Math.PI * 2,
    });
    this._spawnParticles(s, x, 54, '#fcd34d', 10);
    this._addFloatingText(
      s,
      x,
      74,
      (opts && opts.label) || '沙漠刺猬现身 · 受击狂暴！',
      '#fbbf24',
      1.08
    );
    return true;
  }

  _spawnBrazierPair(s, spawnHedgehogOnClear = false) {
    const waveId = (s.brazierWaveId || 0) + 1;
    s.brazierWaveId = waveId;
    this._spawnMapTrap(s, 'desert_fire_brazier', {
      lane: 0,
      maxBraziers: 2,
      waveId,
      spawnHedgehogOnClear,
      label: spawnHedgehogOnClear ? '双火盆！全毁后刺猬现身' : '双砂焰火盆！击碎反爆',
    });
    this._spawnMapTrap(s, 'desert_fire_brazier', {
      lane: 1,
      maxBraziers: 2,
      waveId,
      spawnHedgehogOnClear,
      quiet: true,
    });
  }

  _spawnMapTrap(s, forcedKind, opts = null) {
    if (!s.traps) s.traps = [];
    if (!forcedKind && s.traps.length >= 2) return;
    const mapId = this.stage.mapId;
    if (mapId < 2) return;
    const stageNum = this.stage.globalStage;
    const hasBoss = s.enemies.some((en) => en.kind === 'boss' || en.kind === 'miniboss');

    // Map 3 (stages 11-15) strict per-stage rules
    if (!forcedKind && mapId === 3) {
      const brazierCount = s.traps.filter((x) => x.kind === 'desert_fire_brazier').length;
      if (stageNum === 11 || stageNum === 12) {
        if (brazierCount >= 1) return;
        forcedKind = 'desert_fire_brazier';
      } else if (stageNum === 13) {
        if (brazierCount >= 1) return;
        this._spawnBrazierPair(s, false);
        return;
      } else if (stageNum === 14) {
        if (brazierCount >= 1) return;
        if (!hasBoss && s.enemies.some((en) => en.isHedgehog)) return;
        this._spawnBrazierPair(s, !hasBoss);
        return;
      } else if (stageNum === 15) {
        if (hasBoss) {
          // Stage 15 Boss phase: no braziers, only desert hedgehog
          this._spawnDesertHedgehog(s, null, { bypassLimits: true });
          return;
        }
        if (brazierCount >= 1 || s.enemies.some((en) => en.isHedgehog)) return;
        this._spawnBrazierPair(s, true);
        return;
      } else {
        if (brazierCount >= 1) return;
        forcedKind = 'desert_fire_brazier';
      }
    }

    // Never allow braziers during Stage 15 Boss phase
    if (mapId === 3 && stageNum === 15 && hasBoss && forcedKind === 'desert_fire_brazier') {
      return;
    }

    const pools = {
      4: ['forest_venom_pod', 'forest_briar_wheel'],
      5: ['ocean_depth_mine'],
      6: ['tomb_solar_cannon'],
    };
    const pool = pools[mapId];
    if (!forcedKind && !pool) return;
    const kind = forcedKind || pool[Math.floor(Math.random() * pool.length)];
    const maxBubbles = (opts && opts.maxBubbles) || 1;
    if (
      kind === 'heal_bubble' &&
      s.traps.filter((x) => x.kind === 'heal_bubble').length >= maxBubbles
    ) {
      return;
    }
    const maxBraziers = (opts && opts.maxBraziers) || 1;
    if (
      kind === 'desert_fire_brazier' &&
      s.traps.filter((x) => x.kind === 'desert_fire_brazier').length >= maxBraziers
    ) {
      return;
    }
    if (
      !forcedKind &&
      kind === 'tomb_solar_cannon' &&
      s.traps.some((x) => x.kind === 'tomb_solar_cannon')
    ) {
      return;
    }
    const heroLane = s.vehicleX < WORLD_W * 0.5 ? 0 : 1;
    const lane =
      opts && typeof opts.lane === 'number'
        ? opts.lane
        : kind === 'tomb_solar_cannon'
          ? heroLane
          : Math.random() < 0.5 ? 0 : 1;
    const laneX = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
    const x =
      kind === 'heal_bubble' || kind === 'tomb_solar_cannon'
        ? laneX
        : Math.max(ROAD_LEFT + 44, Math.min(ROAD_RIGHT - 44, laneX + (Math.random() - 0.5) * 38));

    const bossEntity = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
    const bossRefHp = bossEntity
      ? Math.max(1, Math.round(bossEntity.maxHp || bossEntity.hp || this.stage.bossHp || 200000))
      : Math.max(1, Math.round(this.stage.bossHp || 200000));
    const isDestructible =
      kind === 'heal_bubble' ||
      kind === 'desert_fire_brazier' ||
      kind === 'forest_venom_pod' ||
      kind === 'ocean_depth_mine' ||
      kind === 'tomb_solar_cannon';
    // Both heal_bubble and desert_fire_brazier use 15% of boss HP
    const baseHp =
      kind === 'heal_bubble' || kind === 'desert_fire_brazier'
        ? Math.max(1, Math.round(bossRefHp * 0.15))
        : Math.round((130 + mapId * 68) * Math.sqrt(Math.max(1, this.stage.mobHpMult)));
    const isPatrolMine = kind === 'ocean_depth_mine' && Math.random() < 0.45;
    const maxTimer =
      kind === 'heal_bubble' || kind === 'desert_fire_brazier'
        ? 999
        : kind === 'tomb_solar_cannon'
          ? 2.85
          : kind === 'forest_briar_wheel'
            ? 7.2
            : kind === 'forest_venom_pod'
              ? 5.4
              : 5.8;

    const trap = {
      id: s.nextId++,
      kind,
      mapId,
      lane,
      x,
      y:
        kind === 'heal_bubble'
          ? 244 + Math.random() * 44 + ((opts && opts.yOffset) || 0)
          : kind === 'desert_fire_brazier'
            ? 195 + Math.random() * 48
            : kind === 'forest_briar_wheel'
              ? 64 // Always enters from the top so player sees it rolling down early!
              : kind === 'tomb_solar_cannon'
                ? 172 + Math.random() * 44
                : 195 + Math.random() * 68,
      targetY:
        kind === 'forest_briar_wheel'
          ? VEHICLE_Y - 46
          : 0,
      enterFromTop: kind === 'forest_briar_wheel',
      dropInTimer: kind === 'forest_venom_pod' || kind === 'ocean_depth_mine' ? 0.55 : 0,
      dropInDuration: kind === 'forest_venom_pod' || kind === 'ocean_depth_mine' ? 0.55 : 0,
      radius:
        kind === 'heal_bubble'
          ? 34
          : kind === 'desert_fire_brazier'
            ? 36
            : kind === 'tomb_solar_cannon'
              ? 36
              : kind === 'forest_briar_wheel'
                ? 30
                : 33,
      destructible: isDestructible,
      hp: baseHp,
      maxHp: baseHp,
      phase: kind === 'forest_briar_wheel' ? 'entering' : 'warn',
      timer: maxTimer,
      maxTimer,
      age: 0,
      tickTimer: kind === 'heal_bubble' ? 1.8 : 0.1,
      // Brazier specific: shoots random flame bullets + bursts 3 fire lizards every cycle at 0.5s intervals
      flameShotTimer: kind === 'desert_fire_brazier' ? 1.45 : 0,
      lizardCycleTimer: kind === 'desert_fire_brazier' ? 2.8 : 0,
      waveId: opts && typeof opts.waveId === 'number' ? opts.waveId : null,
      spawnHedgehogOnClear: Boolean(opts && opts.spawnHedgehogOnClear),
      lizardCycleMax: 6.5,
      lizardPending: 0,
      lizardIntervalTimer: 0,
      stunSec: kind === 'heal_bubble' ? ((opts && opts.stunSec) || 5.0) : 0,
      healPct: kind === 'heal_bubble' ? ((opts && opts.healPct) || 0.05) : 0,
      minHeal: kind === 'heal_bubble' ? ((opts && opts.minHeal) || 240) : 0,
      isPatrol: isPatrolMine,
      vx:
        kind === 'forest_briar_wheel'
          ? (Math.random() < 0.5 ? 128 : -128)
          : isPatrolMine
            ? (Math.random() < 0.5 ? 72 : -72)
            : 0,
      rotAngle: 0,
      hitFlash: 0,
      speed: 0,
    };

    s.traps.push(trap);
    if (!s.bubbleVfx) s.bubbleVfx = [];
    if (kind === 'heal_bubble') {
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 12, maxR: 62, color: '#5eead4', lw: 4, life: 0.55, maxLife: 0.55 });
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 8, maxR: 46, color: '#fef08a', lw: 2.5, life: 0.42, maxLife: 0.42 });
      this._spawnParticles(s, trap.x, trap.y, '#99f6e4', 14);
      this._spawnParticles(s, trap.x, trap.y, '#e9d5ff', 8);
    } else if (kind === 'desert_fire_brazier') {
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 12, maxR: 62, color: '#fb923c', lw: 4, life: 0.48, maxLife: 0.48 });
      this._spawnParticles(s, trap.x, trap.y, '#fdba74', 14);
    } else if (kind === 'forest_venom_pod') {
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 10, maxR: 54, color: '#d946ef', lw: 3.5, life: 0.45, maxLife: 0.45 });
      this._spawnParticles(s, trap.x, trap.y, '#f0abfc', 10);
    } else if (kind === 'ocean_depth_mine') {
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 10, maxR: 54, color: '#38bdf8', lw: 3.5, life: 0.45, maxLife: 0.45 });
      this._spawnParticles(s, trap.x, trap.y, '#7dd3fc', 10);
    } else if (kind === 'tomb_solar_cannon') {
      s.bubbleVfx.push({ kind: 'ring', x: trap.x, y: trap.y, r: 12, maxR: 60, color: '#f43f5e', lw: 4, life: 0.5, maxLife: 0.5 });
      this._spawnParticles(s, trap.x, trap.y, '#fbbf24', 12);
    }
    const labelMap = {
      heal_bubble: '海妖治愈气泡 · 击破眩晕首领5秒！',
      desert_fire_brazier: '砂焰火盆！击碎反爆敌群',
      forest_venom_pod: '剧毒孢囊！击碎反毒敌群',
      forest_briar_wheel: '荆棘滚轮 · 闪避空隙！',
      ocean_depth_mine: isPatrolMine ? '巡游水雷！击碎清弹反爆' : '深渊水雷！击碎引爆反伤',
      tomb_solar_cannon: '王陵日轮炮 · 换道或击碎反制！',
    };
    const colMap = {
      heal_bubble: '#34d399',
      desert_fire_brazier: '#fb923c',
      forest_venom_pod: '#e879f9',
      forest_briar_wheel: '#fb7185',
      ocean_depth_mine: '#38bdf8',
      tomb_solar_cannon: '#fde047',
    };
    if (!(opts && opts.quiet)) {
      this._addFloatingText(
        s,
        Math.max(ROAD_LEFT + 76, Math.min(ROAD_RIGHT - 76, x)),
        Math.min(BARRICADE_Y - 56, Math.max(88, trap.y - 34)),
        (opts && opts.label) || labelMap[kind] || '机关陷阱！',
        colMap[kind] || '#fb7185',
        1.05
      );
    }
  }

  _updateMapTraps(s, dt, now, applyEnemyHit) {
    if (this.mode === 'mine' || this.stage.mapId < 2 || s.endingAnim || s.scriptedLossPhase >= 1) return;
    if (!s.traps) s.traps = [];

    s.trapSpawnTimer -= dt;
    if (s.trapSpawnTimer <= 0) {
      const stNum = this.stage.globalStage;
      if (this.stage.mapId === 3) {
        const hasBossNow = s.enemies.some((en) => en.kind === 'boss' || en.kind === 'miniboss');
        s.trapSpawnTimer =
          stNum === 11
            ? 8.5
            : stNum === 12
              ? 4.6
              : stNum === 13
                ? 7.2
                : stNum === 14
                  ? 7.4
                  : stNum === 15
                    ? hasBossNow
                      ? 11.5
                      : 7.4
                    : 6.4;
      } else {
        s.trapSpawnTimer = Math.max(4.6, 7.6 - this.stage.mapId * 0.42);
      }
      this._spawnMapTrap(s);
    }

    for (let ti = s.traps.length - 1; ti >= 0; ti--) {
      const tr = s.traps[ti];
      tr.age += dt;
      if (tr.hitFlash > 0) tr.hitFlash = Math.max(0, tr.hitFlash - dt * 6);

      if (tr.kind === 'desert_fire_brazier') {
        // 1. Randomly release flame bullets aimed across the barricade line
        tr.flameShotTimer -= dt;
        if (tr.flameShotTimer <= 0) {
          tr.flameShotTimer = 1.65 + Math.random() * 0.85;
          const targetX = ROAD_LEFT + 34 + Math.random() * (ROAD_RIGHT - ROAD_LEFT - 68);
          const ang = Math.atan2(BARRICADE_Y - tr.y, targetX - tr.x);
          const spd = 210 + Math.random() * 45;
          const dmg = Math.round(58 + this.stage.mapId * 18);
          s.enemyBullets.push({
            id: s.nextId++,
            x: tr.x + (Math.random() - 0.5) * 14,
            y: tr.y - 8,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            radius: 8,
            damage: dmg,
            color: '#fb923c',
            coreColor: '#fef08a',
            isTrap: true,
            age: 0,
          });
          this._spawnParticles(s, tr.x, tr.y - 14, '#fb923c', 6);
        }

        // 2. Periodically leap out 3 fire lizards at 0.5s intervals
        if ((tr.lizardPending || 0) > 0) {
          tr.lizardIntervalTimer -= dt;
          if (tr.lizardIntervalTimer <= 0) {
            tr.lizardIntervalTimer = 0.5;
            tr.lizardPending -= 1;
            this._spawnFireLizardFromBrazier(s, tr);
          }
        } else {
          tr.lizardCycleTimer -= dt;
          if (tr.lizardCycleTimer <= 0) {
            tr.lizardCycleTimer = tr.lizardCycleMax || 6.5;
            tr.lizardPending = 2; // 1 spawns immediately + 2 more every 0.5s = 3 total
            tr.lizardIntervalTimer = 0.5;
            this._spawnFireLizardFromBrazier(s, tr);
            this._addFloatingText(s, tr.x, tr.y - 42, '火蜥蜴涌出！', '#fdba74', 1.02);
          }
        }
      } else if (tr.kind === 'forest_briar_wheel') {
        if (tr.phase === 'entering') {
          // Clearly rolls straight down from the top of the screen so player can anticipate and dodge!
          const fallSpeed = 320;
          tr.y += fallSpeed * dt;
          tr.rotAngle = (tr.rotAngle || 0) + (fallSpeed * dt) / 22;
          if (Math.random() < 0.35) {
            s.particles.push({
              x: tr.x + (Math.random() - 0.5) * 20,
              y: tr.y - 18,
              vx: (Math.random() - 0.5) * 20,
              vy: -40 - Math.random() * 20,
              life: 0.25,
              maxLife: 0.25,
              color: '#a3e635',
              size: 3.4,
            });
          }
          if (tr.y >= (tr.targetY || VEHICLE_Y - 46)) {
            tr.y = tr.targetY || VEHICLE_Y - 46;
            tr.phase = 'patrol';
            s.screenShake = Math.max(s.screenShake || 0, 3.5);
            this._spawnParticles(s, tr.x, tr.y + 18, '#a3e635', 10);
          }
        } else {
          tr.timer -= dt;
          tr.x += tr.vx * dt;
          tr.rotAngle = (tr.rotAngle || 0) + (tr.vx * dt) / 26;
          if (tr.x < ROAD_LEFT + 32) {
            tr.x = ROAD_LEFT + 32;
            tr.vx = Math.abs(tr.vx);
            this._spawnParticles(s, tr.x - 16, tr.y, '#a3e635', 5);
          } else if (tr.x > ROAD_RIGHT - 32) {
            tr.x = ROAD_RIGHT - 32;
            tr.vx = -Math.abs(tr.vx);
            this._spawnParticles(s, tr.x + 16, tr.y, '#a3e635', 5);
          }
        }
        tr.tickTimer -= dt;
        if (tr.tickTimer <= 0 && Math.abs(s.vehicleX - tr.x) < 38 && Math.abs(VEHICLE_Y - 22 - tr.y) < 42) {
          tr.tickTimer = 1.05;
          this._spawnParticles(s, s.vehicleX, tr.y + 8, '#fb7185', 12);
          if (this._damageBarricade(s, 108 + this.stage.mapId * 18, '荆棘割伤', true, '#fb7185', 10)) return;
        }
        if (tr.timer <= 0) s.traps.splice(ti, 1);
      } else if (tr.kind === 'forest_venom_pod' || tr.kind === 'ocean_depth_mine') {
        if ((tr.dropInTimer || 0) > 0) {
          tr.dropInTimer = Math.max(0, tr.dropInTimer - dt);
        }
        tr.timer -= dt;
        if (tr.isPatrol && tr.vx) {
          tr.x += tr.vx * dt;
          if (tr.x < ROAD_LEFT + 40) {
            tr.x = ROAD_LEFT + 40;
            tr.vx = Math.abs(tr.vx);
          } else if (tr.x > ROAD_RIGHT - 40) {
            tr.x = ROAD_RIGHT - 40;
            tr.vx = -Math.abs(tr.vx);
          }
        }
        if (tr.timer <= 0) {
          if (!s.bubbleVfx) s.bubbleVfx = [];
          const col = tr.kind === 'forest_venom_pod' ? '#e879f9' : '#f43f5e';
          const title = tr.kind === 'forest_venom_pod' ? '孢囊爆裂' : '水雷引爆';
          const dmg = tr.kind === 'forest_venom_pod' ? 135 + this.stage.mapId * 24 : 145 + this.stage.mapId * 25;
          s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 16, maxR: 120, color: col, lw: 5, life: 0.55, maxLife: 0.55 });
          this._spawnParticles(s, tr.x, tr.y, col, 20);
          s.traps.splice(ti, 1);
          if (this._damageBarricade(s, dmg, title, true, col, 13)) return;
        }
      } else if (tr.kind === 'tomb_solar_cannon') {
        tr.timer -= dt;
        if (tr.phase === 'warn' && tr.timer <= 0) {
          tr.phase = 'active';
          tr.timer = 0.55;
          tr.destructible = false;
          s.screenShake = Math.max(s.screenShake || 0, 8);
          this._spawnParticles(s, tr.x, tr.y + 30, '#f43f5e', 18);
          this._spawnParticles(s, tr.x, VEHICLE_Y, '#fbbf24', 16);
          if (Math.abs(s.vehicleX - tr.x) <= 50) {
            const raw = 165 + this.stage.mapId * 24;
            if (this._damageBarricade(s, raw, '日轮炮击', true, '#f43f5e', 14)) return;
          } else {
            this._addFloatingText(s, s.vehicleX, VEHICLE_Y - 48, '完美闪避！', '#86efac', 1.12);
          }
        } else if (tr.phase === 'active' && tr.timer <= 0) {
          s.traps.splice(ti, 1);
        }
      } else if (tr.kind === 'heal_bubble') {
        const activeBoss = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
        if (!activeBoss || activeBoss.hp <= 0) {
          s.traps.splice(ti, 1);
          continue;
        }
        tr.tickTimer -= dt;
        if (tr.tickTimer <= 0) {
          tr.tickTimer = 1.8;
          if ((activeBoss.bossState || 'patrol') !== 'stunned' && activeBoss.hp < activeBoss.maxHp) {
            const healPct = tr.healPct || 0.05;
            const minHeal = tr.minHeal || 240;
            const healAmt = Math.max(minHeal, Math.round(activeBoss.maxHp * healPct));
            activeBoss.hp = Math.min(activeBoss.maxHp, activeBoss.hp + healAmt);
            if (!s.bubbleVfx) s.bubbleVfx = [];
            s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 18, maxR: 58, color: '#34d399', lw: 3, life: 0.5, maxLife: 0.5 });
            s.bubbleVfx.push({ kind: 'ring', x: activeBoss.x, y: activeBoss.y, r: 16, maxR: 54, color: '#6ee7b7', lw: 3.2, life: 0.52, maxLife: 0.52 });
            this._spawnParticles(s, tr.x, tr.y, '#5eead4', 10);
            this._spawnParticles(s, activeBoss.x, activeBoss.y, '#4ade80', 12);
            this._addFloatingText(s, activeBoss.x, activeBoss.y - 36, `+${healAmt}`, '#4ade80', 1.15);
          }
        }
      }
    }
    void applyEnemyHit;
    void now;
  }

  _fireOceanSirenVolley(s, boss, muzzleX, muzzleY, aimAng, speed, dmg) {
    const shotCycle = (boss.sirenShotCycle || 0) % 3;
    boss.sirenShotCycle = shotCycle + 1;
    if (shotCycle === 0) {
      // 交叉双浪弹（4 颗紫青色珍珠弹）
      [-0.28, -0.09, 0.09, 0.28].forEach((angOff, idx) => {
        const ang = aimAng + angOff;
        s.enemyBullets.push({
          id: s.nextId++,
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          radius: 8.5,
          damage: dmg,
          color: idx % 2 === 0 ? '#c084fc' : '#2dd4bf',
          coreColor: '#fef08a',
          isOceanOrb: true,
          chillShot: false,
          age: 0,
        });
      });
    } else if (shotCycle === 1) {
      // 珍珠大泡·散射（1 颗高速巨型珠 + 2 颗侧翼泡）
      s.enemyBullets.push({
        id: s.nextId++,
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(aimAng) * speed * 1.18,
        vy: Math.sin(aimAng) * speed * 1.18,
        radius: 12.5,
        damage: Math.round(dmg * 1.25),
        color: '#a855f7',
        coreColor: '#e0f2fe',
        isOceanOrb: true,
        chillShot: false,
        age: 0,
      });
      [-0.24, 0.24].forEach((angOff) => {
        const ang = aimAng + angOff;
        s.enemyBullets.push({
          id: s.nextId++,
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * speed * 0.92,
          vy: Math.sin(ang) * speed * 0.92,
          radius: 9.5,
          damage: dmg,
          color: '#38bdf8',
          coreColor: '#fef08a',
          isOceanOrb: true,
          chillShot: false,
          age: 0,
        });
      });
    } else {
      // 珊瑚扇形泡雨（6 颗慢速宽扇珍珠水泡，可走位穿梭）
      [-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].forEach((angOff, idx) => {
        const ang = aimAng + angOff;
        s.enemyBullets.push({
          id: s.nextId++,
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * speed * 0.84,
          vy: Math.sin(ang) * speed * 0.84,
          radius: 8,
          damage: Math.round(dmg * 0.88),
          color: idx % 2 === 0 ? '#5eead4' : '#c084fc',
          coreColor: '#fef9c3',
          isOceanOrb: true,
          chillShot: false,
          age: 0,
        });
      });
    }
    this._spawnParticles(s, muzzleX, muzzleY, '#c084fc', 12);
    if (s.bubbleVfx) {
      s.bubbleVfx.push({ kind: 'ring', x: muzzleX, y: muzzleY, r: 8, maxR: 46, color: '#5eead4', lw: 3, life: 0.36, maxLife: 0.36 });
    }
  }

  _updateBossChapterMechanics(s, boss, dt, now) {
    const mapId = this.stage.mapId;
    if (this.mode === 'mine' || mapId < 2 || boss.isPhantom || boss.bossArchetype === 'beetle' || boss.bossArchetype === 'ocean_diver') return;
    if (s.scriptedLossPhase >= 1 || boss.y < 46) return;
    if ((boss.bossState || 'patrol') === 'stunned') return;

    const slot = boss.bossSlot || this.stage.bossSlot || 'A';
    const slowFactor = boss.slowUntil && boss.slowUntil > now ? boss.slowMult || 0.62 : 1;

    const isOceanSiren = mapId === 2 && slot === 'B';

    boss.bossShotTimer = (boss.bossShotTimer !== undefined ? boss.bossShotTimer : 2.6) - dt * slowFactor;
    if (boss.bossShotTimer <= 0 && (boss.bossState || 'patrol') === 'patrol') {
      boss.bossShotTimer = isOceanSiren ? 2.9 : slot === 'C' ? 2.8 : 3.2;
      const muzzleX = boss.x;
      const muzzleY = boss.y + boss.radius * 0.52;
      const aimAng = Math.atan2(VEHICLE_Y - 8 - muzzleY, s.vehicleX - muzzleX);
      const speed = 220 + mapId * 14 + (slot === 'C' ? 20 : 0);
      const dmg = Math.round(58 + mapId * 22 + (slot === 'C' ? 18 : 0));

      let color = '#38bdf8';
      let chillShot = false;
      let offsets = [0];

      if (isOceanSiren) {
        this._fireOceanSirenVolley(s, boss, muzzleX, muzzleY, aimAng, speed, dmg);
      } else {
        if (mapId === 2) {
          color = '#38bdf8';
          chillShot = false;
          offsets = slot === 'C' ? [-0.26, -0.13, 0, 0.13, 0.26] : [-0.18, 0, 0.18];
        } else if (mapId === 3) {
          color = slot === 'A' ? '#a3e635' : slot === 'B' ? '#fb923c' : '#4ade80';
          offsets = slot === 'A' ? [-0.1, 0.1] : slot === 'B' ? [-0.2, 0, 0.2] : [-0.24, -0.08, 0.08, 0.24];
        } else if (mapId === 4) {
          color = slot === 'A' ? '#f43f5e' : slot === 'B' ? '#a3e635' : '#c084fc';
          chillShot = slot === 'C';
          offsets = slot === 'B' ? [-0.22, 0, 0.22] : [-0.15, 0.15];
        } else if (mapId === 5) {
          color = slot === 'A' ? '#38bdf8' : '#22d3ee';
          chillShot = slot === 'B' || slot === 'C';
          offsets = slot === 'C' ? [-0.24, -0.1, 0.1, 0.24] : [-0.14, 0.14];
        } else {
          color = slot === 'A' ? '#fbbf24' : slot === 'B' ? '#e879f9' : '#facc15';
          offsets = slot === 'C' ? [-0.28, -0.14, 0, 0.14, 0.28] : [-0.18, 0, 0.18];
        }

        for (const angOff of offsets) {
          const ang = aimAng + angOff;
          s.enemyBullets.push({
            id: s.nextId++,
            x: muzzleX,
            y: muzzleY,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            radius: slot === 'C' ? 9.5 : 8,
            damage: dmg,
            color,
            coreColor: '#fef08a',
            chillShot,
            age: 0,
          });
        }
        this._spawnParticles(s, muzzleX, muzzleY, color, 10);
      }
    }

    const isStage10Boss = this.stage.globalStage === 10;
    let hasHealBubble =
      mapId === 2 &&
      (slot === 'B' || isStage10Boss) &&
      (s.traps || []).some((x) => x.kind === 'heal_bubble');

    // 8-10 关海妖/海皇 Boss：血量第一次低于 75%、50%、25% 时各释放一次治愈气泡（其他时候不释放）
    if ((isOceanSiren || isStage10Boss) && !hasHealBubble && (boss.bossState || 'patrol') === 'patrol' && boss.maxHp > 0) {
      if (!boss.sirenHealTriggered) {
        boss.sirenHealTriggered = { 75: false, 50: false, 25: false };
      }
      const hpRatio = boss.hp / boss.maxHp;
      const hitThreshold = [75, 50, 25].find((pct) => hpRatio < pct / 100 && !boss.sirenHealTriggered[pct]);
      if (hitThreshold !== undefined) {
        boss.sirenHealTriggered[hitThreshold] = true;
        if (isStage10Boss) {
          this._spawnMapTrap(s, 'heal_bubble', {
            maxBubbles: 2,
            lane: 0,
            yOffset: -6,
            stunSec: 3.0,
            healPct: 0.05,
            minHeal: 240,
            label: '治愈双气泡 · 击破眩晕首领3秒！',
          });
          this._spawnMapTrap(s, 'heal_bubble', {
            maxBubbles: 2,
            lane: 1,
            yOffset: 28,
            stunSec: 3.0,
            healPct: 0.05,
            minHeal: 240,
            quiet: true,
          });
        } else {
          this._spawnMapTrap(s, 'heal_bubble', { healPct: 0.05, minHeal: 240 });
        }
        if (!s.bubbleVfx) s.bubbleVfx = [];
        s.bubbleVfx.push({ kind: 'ring', x: boss.x, y: boss.y, r: 18, maxR: 96, color: '#5eead4', lw: 4, life: 0.52, maxLife: 0.52 });
        hasHealBubble = true;
      }
    }

    if (!hasHealBubble) {
      boss.bossSkillTimer = (boss.bossSkillTimer !== undefined ? boss.bossSkillTimer : 5.2) - dt;
    }
    if (!hasHealBubble && boss.bossSkillTimer <= 0 && (boss.bossState || 'patrol') === 'patrol') {
      boss.bossSkillTimer = isOceanSiren ? 7.6 : slot === 'C' ? 7.2 : 8.8;
      let forcedTrap = null;
      let forcedTrapOpts = undefined;
      if (isOceanSiren) {
        const skillCycle = (boss.sirenSkillCycle || 0) % 2;
        boss.sirenSkillCycle = skillCycle + 1;
        if (!s.bubbleVfx) s.bubbleVfx = [];
        if (skillCycle === 0) {
          // 技能 1：潮汐珍珠波（横排带双安全缺口的闪避弹幕墙）
          const cols = 7;
          const spanW = ROAD_RIGHT - ROAD_LEFT - 44;
          const gapCenter = 1 + Math.floor(Math.random() * (cols - 3));
          const waveY = boss.y + boss.radius * 0.6;
          const waveSpeed = 165;
          const waveDmg = Math.round(78 + mapId * 18);
          for (let ci = 0; ci < cols; ci++) {
            if (ci === gapCenter || ci === gapCenter + 1) continue;
            const px = ROAD_LEFT + 22 + (ci / (cols - 1)) * spanW;
            s.enemyBullets.push({
              id: s.nextId++,
              x: px,
              y: waveY,
              vx: 0,
              vy: waveSpeed,
              radius: 10.5,
              damage: waveDmg,
              color: ci % 2 === 0 ? '#38bdf8' : '#c084fc',
              coreColor: '#fef08a',
              isOceanOrb: true,
              chillShot: false,
              age: 0,
            });
            this._spawnParticles(s, px, waveY, '#5eead4', 4);
          }
          s.bubbleVfx.push({ kind: 'ring', x: boss.x, y: boss.y, r: 14, maxR: 112, color: '#c084fc', lw: 4.5, life: 0.55, maxLife: 0.55 });
          s.bubbleVfx.push({ kind: 'ring', x: boss.x, y: boss.y, r: 10, maxR: 78, color: '#5eead4', lw: 3, life: 0.42, maxLife: 0.42 });
          this._addFloatingText(s, boss.x, boss.y - 46, '潮汐音爆 · 闪避缺口！', '#67e8f9', 1.18);
        } else {
          // 技能 3：海妖歌谣 · 唤潮护卫（左右双线召唤水母/小怪 + 双侧冰缓魔泡）
          const nonBossCount = s.enemies.filter((en) => en.kind !== 'boss' && en.kind !== 'miniboss').length;
          const toSpawn = Math.max(0, Math.min(2, 6 - nonBossCount));
          const escortHp = Math.max(120, Math.round(boss.maxHp * 0.08));
          for (let mi = 0; mi < toSpawn; mi++) {
            const side = mi === 0 ? -1 : 1;
            const mx = Math.max(ROAD_LEFT + 32, Math.min(ROAD_RIGHT - 32, boss.x + side * 78));
            const my = Math.min(BARRICADE_Y - 150, boss.y + 42);
            const tpl = pickChapterMobTemplate(mapId, 'agile', s.mobSeq++);
            const mobKind = tpl ? tpl.kind : 'jelly';
            s.bubbleVfx.push({ kind: 'ring', x: mx, y: my, r: 10, maxR: 48, color: '#5eead4', lw: 3.5, life: 0.48, maxLife: 0.48 });
            this._spawnParticles(s, mx, my, '#5eead4', 10);
            s.enemies.push({
              id: s.nextId++,
              kind: mobKind,
              species: tpl ? tpl.species : 'agile',
              mobVariant: tpl ? tpl.variant : undefined,
              variantLabel: tpl ? tpl.label : undefined,
              lane: mx < WORLD_W * 0.5 ? 0 : 1,
              x: mx,
              y: my,
              radius: mobKind === 'crab' ? 21 : 18,
              hp: escortHp,
              maxHp: escortHp,
              speed: 68 * Math.min(1.25, this.stage.mobSpeedMult || 1),
              hitFlash: 0.25,
              wobbleOffset: Math.random() * 4,
              coinValue: 6,
              age: 0,
              nextActionAt: 0,
              vx: 0,
              stepDustTimer: 0.3,
            });
          }
          // 同步丢出 2 颗慢速大号魔泡
          const orbAim = Math.atan2(VEHICLE_Y - 8 - (boss.y + 24), s.vehicleX - boss.x);
          [-0.36, 0.36].forEach((off) => {
            const ang = orbAim + off;
            s.enemyBullets.push({
              id: s.nextId++,
              x: boss.x,
              y: boss.y + 24,
              vx: Math.cos(ang) * 185,
              vy: Math.sin(ang) * 185,
              radius: 11.5,
              damage: Math.round(72 + mapId * 16),
              color: '#a855f7',
              coreColor: '#f5d0fe',
              isOceanOrb: true,
              chillShot: false,
              age: 0,
            });
          });
          s.bubbleVfx.push({ kind: 'ring', x: boss.x, y: boss.y, r: 16, maxR: 88, color: '#e879f9', lw: 4, life: 0.5, maxLife: 0.5 });
          this._addFloatingText(s, boss.x, boss.y - 46, '海妖歌谣 · 唤潮护卫！', '#e879f9', 1.16);
        }
      } else if (mapId === 3) {
        const stNum = this.stage.globalStage;
        if (stNum === 11 || stNum === 12) {
          forcedTrap = 'desert_fire_brazier';
        } else if (stNum === 13 || stNum === 14) {
          if (!s.traps.some((x) => x.kind === 'desert_fire_brazier')) {
            this._spawnBrazierPair(s, false);
          }
        } else if (stNum === 15) {
          // Stage 15 Boss phase: no braziers, spawn desert hedgehog
          this._spawnDesertHedgehog(s, null, { bypassLimits: true });
        } else {
          forcedTrap = 'desert_fire_brazier';
        }
      } else if (mapId === 4) {
        forcedTrap = slot === 'B' ? 'forest_briar_wheel' : 'forest_venom_pod';
      } else if (mapId === 5) {
        forcedTrap = 'ocean_depth_mine';
      } else if (mapId === 6) {
        forcedTrap = 'tomb_solar_cannon';
      }
      if (forcedTrap) {
        this._spawnMapTrap(s, forcedTrap, forcedTrapOpts);
      }
      if (mapId === 4 && slot === 'A' && s.barricadeHp > 80) {
        boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * 0.04);
        this._addFloatingText(s, boss.x, boss.y - 42, '血蝠嗜血吸灵！', '#fb7185', 1.1);
      }
    }
  }

  _triggerDestroyedTrapEffect(s, tr, heroId, applyEnemyHit) {
    const now = this.simNowMs;
    soundFX.playCrateBreak();
    this._spawnParticles(s, tr.x, tr.y, '#fde047', 18);
    if (!s.bubbleVfx) s.bubbleVfx = [];
    if (tr.kind === 'heal_bubble') {
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 18, maxR: 92, color: '#5eead4', lw: 5, life: 0.56, maxLife: 0.56 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 10, maxR: 68, color: '#fef08a', lw: 3.2, life: 0.44, maxLife: 0.44 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 22, maxR: 112, color: '#d8b4fe', lw: 2.2, life: 0.65, maxLife: 0.65 });
      this._spawnParticles(s, tr.x, tr.y, '#5eead4', 18);
      this._spawnParticles(s, tr.x, tr.y, '#e9d5ff', 12);
      this._spawnParticles(s, tr.x, tr.y, '#facc15', 10);
      for (let bi = 0; bi < 10; bi++) {
        const ang = (Math.PI * 2 * bi) / 10 + (Math.random() - 0.5) * 0.35;
        const spd = 65 + Math.random() * 115;
        s.bubbleVfx.push({
          kind: 'droplet',
          x: tr.x + Math.cos(ang) * 14,
          y: tr.y + Math.sin(ang) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 4.5 + Math.random() * 5,
          color: bi % 3 === 0 ? '#99f6e4' : bi % 3 === 1 ? '#fde68a' : '#e9d5ff',
          life: 0.48 + Math.random() * 0.28,
          maxLife: 0.76,
        });
      }
      s.screenShake = Math.max(s.screenShake || 0, 7);
      const activeBoss = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
      if (activeBoss) {
        if ((activeBoss.bossState || 'patrol') !== 'stunned') {
          activeBoss.preStunState = activeBoss.bossState || 'patrol';
        }
        const stunSec = tr.stunSec || 5.0;
        activeBoss.bossState = 'stunned';
        activeBoss.bubbleStun = true;
        activeBoss.stunTimer = stunSec;
        activeBoss.vx = 0;
        s.bubbleVfx.push({ kind: 'ring', x: activeBoss.x, y: activeBoss.y, r: 16, maxR: 78, color: '#fde047', lw: 4.5, life: 0.55, maxLife: 0.55 });
        this._spawnParticles(s, activeBoss.x, activeBoss.y, '#fde047', 22);
        this._spawnParticles(s, activeBoss.x, activeBoss.y, '#38bdf8', 16);
        this._addFloatingText(
          s,
          activeBoss.x,
          activeBoss.y - 46,
          `气泡击破 · 首领眩晕 ${stunSec}秒！`,
          '#fde047',
          1.28
        );
      }
    } else if (tr.kind === 'desert_fire_brazier') {
      const blastR = 165;
      const blastDmg = Math.round(tr.maxHp * 1.15);
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 18, maxR: blastR, color: '#fb923c', lw: 5.5, life: 0.5, maxLife: 0.5 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 10, maxR: 98, color: '#fef08a', lw: 3.5, life: 0.38, maxLife: 0.38 });
      this._spawnParticles(s, tr.x, tr.y, '#fb923c', 22);
      this._spawnParticles(s, tr.x, tr.y, '#fef08a', 14);
      s.screenShake = Math.max(s.screenShake || 0, 8);
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const en = s.enemies[ei];
        if (Math.hypot(en.x - tr.x, en.y - tr.y) <= blastR + (en.radius || 18)) {
          applyEnemyHit(ei, blastDmg, heroId, true);
        }
      }
      this._addFloatingText(s, tr.x, tr.y - 26, '火盆反爆！', '#fdba74', 1.25);
      // Stages 14-15 (non-boss): once BOTH braziers in this wave are destroyed, spawn 1 desert hedgehog
      if (tr.spawnHedgehogOnClear && tr.waveId !== null && tr.waveId !== undefined) {
        const stillUp = s.traps.some(
          (x) => x.kind === 'desert_fire_brazier' && x.waveId === tr.waveId
        );
        const hasBossNow = s.enemies.some((en) => en.kind === 'boss' || en.kind === 'miniboss');
        if (!stillUp && !hasBossNow) {
          this._spawnDesertHedgehog(s, null, {
            bypassLimits: true,
            label: '双火盆已毁 · 沙漠刺猬现身！',
          });
        }
      }
    } else if (tr.kind === 'forest_venom_pod') {
      const blastR = 175;
      const blastDmg = Math.round(tr.maxHp * 0.95);
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 16, maxR: blastR, color: '#e879f9', lw: 5, life: 0.52, maxLife: 0.52 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 10, maxR: 108, color: '#86efac', lw: 3.2, life: 0.42, maxLife: 0.42 });
      this._spawnParticles(s, tr.x, tr.y, '#e879f9', 20);
      this._spawnParticles(s, tr.x, tr.y, '#4ade80', 14);
      s.screenShake = Math.max(s.screenShake || 0, 7);
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const en = s.enemies[ei];
        if (Math.hypot(en.x - tr.x, en.y - tr.y) <= blastR + (en.radius || 18)) {
          en.markedUntil = now + 4500;
          applyEnemyHit(ei, blastDmg, heroId, true);
        }
      }
      this._addFloatingText(s, tr.x, tr.y - 26, '孢囊反毒 · 敌群易伤！', '#f0abfc', 1.22);
    } else if (tr.kind === 'ocean_depth_mine') {
      const blastR = 185;
      const blastDmg = Math.round(tr.maxHp * 1.25);
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 18, maxR: blastR, color: '#38bdf8', lw: 5.5, life: 0.54, maxLife: 0.54 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 10, maxR: 112, color: '#fef08a', lw: 3.5, life: 0.42, maxLife: 0.42 });
      this._spawnParticles(s, tr.x, tr.y, '#7dd3fc', 24);
      this._spawnParticles(s, tr.x, tr.y, '#facc15', 12);
      s.screenShake = Math.max(s.screenShake || 0, 9);
      // Clear nearby enemy projectiles inside shockwave
      if (s.enemyBullets && s.enemyBullets.length > 0) {
        s.enemyBullets = s.enemyBullets.filter((eb) => Math.hypot(eb.x - tr.x, eb.y - tr.y) > blastR);
      }
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const en = s.enemies[ei];
        if (Math.hypot(en.x - tr.x, en.y - tr.y) <= blastR + (en.radius || 18)) {
          applyEnemyHit(ei, blastDmg, heroId, true);
        }
      }
      this._addFloatingText(s, tr.x, tr.y - 26, '水雷引爆 · 震波清弹！', '#7dd3fc', 1.25);
    } else if (tr.kind === 'tomb_solar_cannon') {
      const sweepDmg = Math.round(tr.maxHp * 1.2);
      s.beams.push({ kind: 'laser', x: LEFT_LANE_CENTER, y: tr.y + 80, range: 460, halfAngle: 0, width: 42, life: 0.4, maxLife: 0.4 });
      s.beams.push({ kind: 'laser', x: RIGHT_LANE_CENTER, y: tr.y + 80, range: 460, halfAngle: 0, width: 42, life: 0.4, maxLife: 0.4 });
      s.bubbleVfx.push({ kind: 'ring', x: tr.x, y: tr.y, r: 16, maxR: 130, color: '#facc15', lw: 5, life: 0.52, maxLife: 0.52 });
      s.screenShake = Math.max(s.screenShake || 0, 10);
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        applyEnemyHit(ei, sweepDmg, heroId, true);
      }
      this._addFloatingText(s, WORLD_W / 2, tr.y - 26, '日轮反制 · 双路光束清屏！', '#facc15', 1.3);
    }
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

    if (anim.type === 'boss_death') {
      const t = anim.elapsed;
      if (t < 2.85) {
        anim.bossX += (WORLD_W / 2 - anim.bossX) * Math.min(1, dt * 3.2);
        anim.bossY += (205 - anim.bossY) * Math.min(1, dt * 3.2);
      }
      anim.vignetteAlpha =
        t < 3.12
          ? Math.min(0.58, t * 0.32)
          : Math.max(0, 0.58 * (1 - (t - 3.12) / 1.2));

      const beatTimes = [0.42, 0.82, 1.22, 1.62, 1.98, 2.34, 2.66];
      while (anim.beatIndex < beatTimes.length && t >= beatTimes[anim.beatIndex]) {
        const bIdx = anim.beatIndex++;
        const ang = bIdx * 2.25 + 0.4;
        const dist = anim.bossRadius * (0.28 + (bIdx % 3) * 0.22);
        const bx = anim.bossX + Math.cos(ang) * dist;
        const by = anim.bossY + Math.sin(ang) * dist;
        const ringColors = ['#fde047', '#fb7185', '#38bdf8', '#f97316'];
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
          lineWidth: 4.5,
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
            color: k % 2 === 0 ? '#fde047' : col,
            stroke: '#0f172a',
            life: 1.1,
            maxLife: 1.1,
            shape: k % 3 === 0 ? 'star' : 'shard',
            gravity: 220,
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
          color: '#e0f2fe',
          lineWidth: 5,
        });
      }

      if (anim.beatIndex === 8 && t >= 3.12) {
        anim.beatIndex = 9;
        soundFX.playBossShatter();
        s.screenShake = 20;
        anim.flashAlpha = 0.92;
        anim.flashColor = '#ffffff';
        this._spawnParticles(s, anim.bossX, anim.bossY, '#fde047', 40);
        this._spawnParticles(s, anim.bossX, anim.bossY, '#f97316', 24);

        const superRings = [
          { maxRadius: 260, life: 0.72, color: '#ffffff', lineWidth: 9 },
          { maxRadius: 210, life: 0.62, color: '#fde047', lineWidth: 7 },
          { maxRadius: 150, life: 0.5, color: '#f97316', lineWidth: 5 },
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
            lineWidth: sr.lineWidth,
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
            color: isCoin ? '#facc15' : i % 2 === 0 ? '#fde047' : '#38bdf8',
            stroke: '#0f172a',
            life: 2.2,
            maxLife: 2.2,
            shape: isCoin ? 'coin' : 'star',
            gravity: 250,
            bounceY: VEHICLE_Y + 32,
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
          color: '#4ade80',
          lineWidth: 4,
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
            color: i % 2 === 0 ? '#fde047' : '#4ade80',
            stroke: '#0f172a',
            life: 1.6,
            maxLife: 1.6,
            shape: 'star',
            gravity: 220,
          });
        }
      }

      // Shatter wooden cage & free trapped villager once Boss finishes bursting
      if (t >= 2.95 && s.bossVillager && s.bossVillager.phase !== 'rescued') {
        const bv = s.bossVillager;
        bv.phase = 'rescued';
        bv.shatterProgress = 0;
        soundFX.playChestUnlock();
        this._spawnParticles(s, bv.x, bv.y, '#4ade80', 24);
        this._spawnParticles(s, bv.x, bv.y, '#fbbf24', 16);
        anim.shockwaves.push({
          x: bv.x,
          y: bv.y,
          radius: 10,
          maxRadius: 96,
          life: 0.45,
          maxLife: 0.45,
          color: '#4ade80',
          lineWidth: 4.5,
        });
        if (!bv.rescueGranted) {
          bv.rescueGranted = true;
          const npcId = bv.npcId;
          const npcCfg = NPCS[npcId];
          const alreadyOwned =
            (this.save.unlockedNpcs || []).includes(npcId) ||
            s.rescuedNpcs.includes(npcId);
          if (!alreadyOwned) {
            s.rescuedNpcs.push(npcId);
            s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 100);
            this._addFloatingText(
              s,
              bv.x,
              bv.y - 38,
              `成功营救 ${(npcCfg && npcCfg.name) || '村民'}！`,
              '#4ade80',
              1.3
            );
          } else {
            const shardGain = this.stage.isMajorBoss ? 3 : 2;
            s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
            this._addFloatingText(
              s,
              bv.x,
              bv.y - 38,
              `${(npcCfg && npcCfg.name) || '村民'} 碎片 +${shardGain}！`,
              '#38bdf8',
              1.2
            );
          }
        }
      }
      if (s.bossVillager) {
        const bv = s.bossVillager;
        if (bv.phase === 'rescued') {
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
      anim.vignetteAlpha = Math.min(0.68, 0.18 + (t / 2.2) * 0.5);

      if (Math.random() < 0.55) {
        s.particles.push({
          x: s.vehicleX + (Math.random() - 0.5) * 44,
          y: VEHICLE_Y - 8 + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 28,
          vy: -35 - Math.random() * 48,
          life: 0.65 + Math.random() * 0.35,
          maxLife: 1.0,
          color: Math.random() < 0.6 ? '#475569' : '#1e293b',
          size: 6 + Math.random() * 6,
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
          color: Math.random() < 0.5 ? '#fb923c' : '#38bdf8',
          size: 2.8 + Math.random() * 2.2,
        });
      }

      if (anim.beatIndex === 0 && t >= 0.55) {
        anim.beatIndex = 1;
        soundFX.playExplosion(false);
        s.screenShake = 13;
        this._spawnParticles(s, s.vehicleX - 32, VEHICLE_Y + 8, '#f97316', 16);
        this._spawnParticles(s, s.vehicleX + 32, VEHICLE_Y + 8, '#38bdf8', 12);
        anim.shockwaves.push({
          x: s.vehicleX,
          y: VEHICLE_Y + 6,
          radius: 12,
          maxRadius: 110,
          life: 0.4,
          maxLife: 0.4,
          color: '#fb923c',
          lineWidth: 5,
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
            color: '#1e293b',
            stroke: '#0f172a',
            life: 2.4,
            maxLife: 2.4,
            shape: 'wheel',
            gravity: 420,
            bounceY: VEHICLE_Y + 34,
          });
        });
      }

      if (anim.beatIndex === 1 && t >= 1.15) {
        anim.beatIndex = 2;
        soundFX.playExplosion(true);
        s.screenShake = 18;
        anim.flashAlpha = 0.58;
        anim.flashColor = '#fb923c';
        this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#ef4444', 24);
        this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#fde047', 16);
        anim.shockwaves.push({
          x: s.vehicleX,
          y: VEHICLE_Y - 12,
          radius: 14,
          maxRadius: 165,
          life: 0.5,
          maxLife: 0.5,
          color: '#ef4444',
          lineWidth: 6.5,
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
            color: i % 2 === 0 ? '#64748b' : '#f97316',
            stroke: '#0f172a',
            life: 1.8,
            maxLife: 1.8,
            shape: i % 3 === 0 ? 'bolt' : 'shard',
            gravity: 340,
            bounceY: VEHICLE_Y + 36,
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
            age: 0,
          });
        });
      }

      if (anim.beatIndex === 2 && t >= 1.85) {
        anim.beatIndex = 3;
        soundFX.playExplosion(false);
        s.screenShake = 9;
        this._spawnParticles(s, s.vehicleX, VEHICLE_Y, '#f97316', 14);
        anim.shockwaves.push({
          x: s.vehicleX,
          y: VEHICLE_Y,
          radius: 10,
          maxRadius: 95,
          life: 0.4,
          maxLife: 0.4,
          color: '#f59e0b',
          lineWidth: 4,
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
    const now = this.simNowMs;
    s.battleActiveSec += dt;
    if (!s.bossSpawned) {
      s.elapsed += dt;
    }

    const isHeroSlowed = now < (s.heroSlowUntil || 0);
    const moveSpeed = isHeroSlowed ? 140 : 350;
    if (s.keys.left) s.targetX -= moveSpeed * dt;
    if (s.keys.right) s.targetX += moveSpeed * dt;
    s.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, s.targetX));
    const desiredStep = (s.targetX - s.vehicleX) * Math.min(1, dt * (isHeroSlowed ? 5.5 : 16));
    if (isHeroSlowed) {
      const maxStep = 140 * dt;
      s.vehicleX += Math.max(-maxStep, Math.min(maxStep, desiredStep));
    } else {
      s.vehicleX += desiredStep;
    }

    if (s.muzzleFlash > 0) s.muzzleFlash = Math.max(0, s.muzzleFlash - dt * 8);
    if (s.heroHitFlash > 0) s.heroHitFlash = Math.max(0, s.heroHitFlash - dt * 5);
    if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 28);

    const lm = s.landmarkBonuses || {};
    const isFrenzy = now < (s.frenzyUntil || 0);
    const isOverdrive = now < s.overdriveUntil;
    const slowFirePenalty = isHeroSlowed ? 0.72 : 1;
    const overdriveBonus = (isOverdrive ? 1.45 : 1) * (isFrenzy ? 1 + (lm.frenzyOpeningRate || 0.28) : 1) * slowFirePenalty;

    const applyCrateHit = (crateIdx, rawDamage, heroId) => {
      const c = s.crates[crateIdx];
      if (!c) return;
      const frenzyCrateBonus = isFrenzy ? 1.35 : 1;
      const crateDmg = rawDamage * s.modifiers.crateDamageMult * frenzyCrateBonus;
      c.hp -= crateDmg;
      c.hitFlash = 1;
      s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + crateDmg;
      soundFX.playHit();

      if (c.hp <= 0) {
        s.crates.splice(crateIdx, 1);
        s.coins += c.isRescueCage ? 24 : c.isGolden ? 32 : c.isMineOre ? 18 : 16;
        s.crateBreaksCount = (s.crateBreaksCount || 0) + 1;
        // 藏品：蓄能七彩珊瑚（每击破2个木箱释放全屏冲击波）
        if ((lm.crateShockwave || 0) > 0 && s.crateBreaksCount % 2 === 0) {
          const waveDmg = Math.round(
            (180 + this.stage.mobHpMult * 55) * lm.crateShockwave
          );
          s.slashes.push({ kind: 'battery', x: WORLD_W / 2, y: 340, radius: 220, life: 0.4, maxLife: 0.4 });
          s.enemies.forEach((en) => {
            if (en.kind !== 'boss' && en.kind !== 'miniboss') {
              en.y = Math.max(36, en.y - 34);
              en.hp -= waveDmg;
              en.hitFlash = 0.8;
            }
          });
          this._addFloatingText(s, c.x, c.y - 34, '七彩珊瑚 · 全屏震荡波！', '#fb7185', 1.2);
        }
        const oreParticleColor =
          c.isMineOre && c.dropTier && MATERIAL_TIERS[c.dropTier]
            ? MATERIAL_TIERS[c.dropTier].color
            : '#38bdf8';
        this._spawnParticles(
          s,
          c.x,
          c.y,
          c.isRescueCage
            ? '#4ade80'
            : c.isMineOre
              ? oreParticleColor
              : c.isGolden
                ? '#facc15'
                : '#d97706',
          16
        );

        if (c.isRescueCage && c.rescueNpcId) {
          soundFX.playChestUnlock();
          const npcId = c.rescueNpcId;
          const npcCfg = NPCS[npcId];
          const alreadyOwned =
            (this.save.unlockedNpcs || []).includes(npcId) ||
            s.rescuedNpcs.includes(npcId);
          if (!alreadyOwned) {
            s.rescuedNpcs.push(npcId);
            s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 60);
            this._addFloatingText(
              s,
              c.x,
              c.y,
              `成功解救 ${(npcCfg && npcCfg.name) || 'NPC'}！`,
              '#4ade80',
              1.35
            );
          } else {
            const shardGain = this.stage.isMajorBoss ? 3 : 2;
            s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
            this._addFloatingText(
              s,
              c.x,
              c.y,
              `${(npcCfg && npcCfg.name) || 'NPC'} 碎片 +${shardGain}！`,
              '#38bdf8',
              1.25
            );
          }
        } else if (c.isGolden && c.rewardHero) {
          soundFX.playChestUnlock();
          if (!s.squad.includes(c.rewardHero) && s.squad.length < 4) {
            s.squad = [...s.squad, c.rewardHero];
            this.activeSquad = [...s.squad];
            this._addFloatingText(
              s,
              c.x,
              c.y,
              `${(HEROES[c.rewardHero] && HEROES[c.rewardHero].name) || c.rewardHero} 上车助战！`,
              '#fde047',
              1.3
            );
          } else {
            s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.14).toFixed(2));
            this._addFloatingText(s, c.x, c.y, '全队火力 +14%！', '#fde047', 1.25);
          }
        } else if (c.rewardType === 'material' && c.dropTier) {
          soundFX.playChestUnlock();
          const tier = c.dropTier;
          const amt = Math.max(1, c.dropAmount || 1);
          if (!s.materialDrops) s.materialDrops = { green: 0, blue: 0, purple: 0, gold: 0 };
          s.materialDrops[tier] = (s.materialDrops[tier] || 0) + amt;
          const matCfg = MATERIAL_TIERS[tier];
          this._addFloatingText(
            s,
            c.x,
            c.y,
            `${(matCfg && matCfg.name) || tier} +${amt}！`,
            (matCfg && matCfg.color) || '#67e8f9',
            1.3
          );
        } else {
          soundFX.playCrateBreak();
          switch (c.rewardType) {
            case 'stream':
              s.modifiers.extraStreams = Math.min(2, s.modifiers.extraStreams + 1);
              this._addFloatingText(s, c.x, c.y, '宝箱强化：主炮弹道 +1！', '#38bdf8', 1.25);
              break;
            case 'firerate':
              s.modifiers.fireRateMult = Number((s.modifiers.fireRateMult * 1.12).toFixed(2));
              this._addFloatingText(s, c.x, c.y, '宝箱强化：射速 +12%！', '#fde047', 1.25);
              break;
            case 'damage':
              s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.12).toFixed(2));
              this._addFloatingText(s, c.x, c.y, '宝箱强化：攻击 +12%！', '#fca5a5', 1.25);
              break;
            case 'pierce':
              s.modifiers.pierceCount += 1;
              this._addFloatingText(s, c.x, c.y, '宝箱强化：穿透 +1！', '#c4b5fd', 1.25);
              break;
            case 'crit':
              s.modifiers.critChance = Math.min(0.75, s.modifiers.critChance + 0.1);
              this._addFloatingText(s, c.x, c.y, '宝箱强化：暴击 +10%！', '#fde047', 1.25);
              break;
            case 'spread':
              s.modifiers.spreadShot = true;
              s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.08).toFixed(2));
              this._addFloatingText(s, c.x, c.y, '宝箱强化：双翼散射！', '#6ee7b7', 1.25);
              break;
            default:
              this._addFloatingText(s, c.x, c.y, '金币 +16', '#fbbf24', 1.15);
          }
        }
      }
    };

    const applyEnemyHit = (enemyIdx, damage, heroId, isCrit, opts) => {
      const e = s.enemies[enemyIdx];
      if (!e) return { killed: false, bossDefeated: false };
      const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
      if (e.bossInvulnerable || (isBoss && e.y < 36)) return { killed: false, bossDefeated: false };

      if (isBoss && s.scriptedLossPhase >= 1) {
        e.hitFlash = 0.65;
        this._spawnParticles(s, e.x + (Math.random() - 0.5) * 28, e.y + 12, '#fde047', 3);
        if (now - s.scriptedLossImmuneHintAt > 650) {
          s.scriptedLossImmuneHintAt = now;
          this._addFloatingText(s, e.x, e.y - 36, '狂暴铁甲 · 免疫！', '#fde047', 1.05);
        }
        return { killed: false, bossDefeated: false };
      }

      // ===== 章节机制、地标强化 & 小怪抗性判定 =====
      let actualDamage = damage;
      if (isBoss && (lm.bossDamageBonus || 0) > 0) {
        actualDamage *= 1 + lm.bossDamageBonus;
      }
      if (!isBoss && e.markedUntil && e.markedUntil > now) {
        actualDamage *= 1.28;
      }
      if (!isBoss && e.cloaked) {
        actualDamage *= 0.65;
        e.cloaked = false;
      }
      const mech = s.mech;
      if (isBoss && mech.bossShieldHp > 0) {
        const shieldBreakMult = (lm.shieldDamageMult || 1) + (this.stage.mapId === 2 ? lm.chapterShieldBonus || 0 : 0);
        const absorb = Math.min(mech.bossShieldHp, actualDamage * 0.85 * shieldBreakMult);
        mech.bossShieldHp -= absorb;
        actualDamage = Math.max(actualDamage * 0.25, actualDamage - absorb / shieldBreakMult);
        if (mech.bossShieldHp <= 0 && now - mech.lastPhaseAnnouncedAt > 400) {
          mech.lastPhaseAnnouncedAt = now;
          this._addFloatingText(s, e.x, e.y - 40, '护盾击破！', '#38bdf8', 1.2);
          this._spawnParticles(s, e.x, e.y, '#38bdf8', 16);
        }
      }
      if (isBoss && mech.reflectUntil > now && mech.bossShieldHp <= 0) {
        actualDamage *= 0.28;
        if (Math.random() < 0.22) {
          this._addFloatingText(s, e.x, e.y - 30, '晶壳弹反！', '#fde047', 1.05);
        }
      }
      if (isBoss && mech.phantomAlive && mech.bossShieldHp <= 0) {
        actualDamage *= 0.45;
      }
      if (!isBoss && e.burrowUntil && e.burrowUntil > now) {
        actualDamage = this.stage.mapId === 3 && ((this.save.mistResearchLevels && this.save.mistResearchLevels.map3) || 0) >= 2 ? damage * 0.35 : 0;
      }
      if (!isBoss && (e.shieldHp || 0) > 0) {
        const shieldBreakMult = (lm.shieldDamageMult || 1) + (this.stage.mapId === 2 ? lm.chapterShieldBonus || 0 : 0);
        const pierceBypass = Math.min(1, (s.modifiers.pierceCount || 0) * 0.28 + (lm.armorBypassBonus || 0));
        actualDamage *= 0.32 + pierceBypass * 0.68;
        e.shieldHp = Math.max(0, e.shieldHp - damage * (0.35 + pierceBypass) * shieldBreakMult);
      }
      if (!isBoss && (e.armorMult || 0) > 0) {
        const effArmor = Math.max(0, e.armorMult * (1 - Math.min(0.9, lm.armorBypassBonus || 0)));
        actualDamage *= 1 - effArmor;
      }
      if (this.stage.mapId >= 3 && this.mode !== 'mine') {
        const chapterArmor = (this.stage.mapId - 2) * 0.08;
        const mitigated = Math.max(0, chapterArmor * (1 - Math.min(0.85, (lm.armorBypassBonus || 0) + (lm.chapterDmgBonus || 0) * 0.5)));
        actualDamage *= 1 - mitigated;
      }
      if (e.isPhantom) actualDamage = damage;
      if ((e.vulnUntil || 0) > now && (e.vulnStacks || 0) > 0) {
        const vulnPct = Math.min(0.65, e.vulnStacks * 0.05 * (e.vulnPotencyMult || 1));
        actualDamage *= 1 + vulnPct;
      }

      e.hp -= actualDamage;
      this._applyStage5HpLock(s, e);
      e.hitFlash = 1;
      // Desert hedgehog enters berserk sprint toward barricade when struck
      if (e.isHedgehog && e.hp > 0 && e.hedgehogState === 'normal') {
        e.hedgehogState = 'enraged';
        s.screenShake = Math.max(s.screenShake || 0, 4);
        this._spawnParticles(s, e.x, e.y, '#ef4444', 12);
        this._spawnParticles(s, e.x, e.y, '#fbbf24', 8);
        this._addFloatingText(s, e.x, e.y - 30, '刺猬狂暴！疾速冲撞！', '#f87171', 1.16);
      }
      s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + actualDamage;
      soundFX.playHit();

      if (isCrit) {
        this._addFloatingText(s, e.x, e.y - 14, `${Math.round(actualDamage)}!`, '#fde047', 1.15);
        // 祭坛共鸣：红符文爆裂 / 金符文连锁闪电
        if ((lm.blastSplashChance || 0) > 0 && Math.random() < lm.blastSplashChance) {
          this._spawnParticles(s, e.x, e.y, '#fb7185', 8);
          s.enemies.forEach((other) => {
            if (other.id !== e.id && Math.hypot(other.x - e.x, other.y - e.y) <= 78) {
              other.hp -= actualDamage * 0.35;
              other.hitFlash = 0.6;
            }
          });
        }
        if ((lm.chainLightningChance || 0) > 0 && Math.random() < lm.chainLightningChance && s.enemies.length > 1) {
          const arcTarget = s.enemies.find((other) => other.id !== e.id && Math.hypot(other.x - e.x, other.y - e.y) <= 130);
          if (arcTarget) {
            arcTarget.hp -= actualDamage * 0.42;
            arcTarget.hitFlash = 0.7;
            s.lightningArcs.push({ points: [{ x: e.x, y: e.y }, { x: arcTarget.x, y: arcTarget.y }], life: 0.2, maxLife: 0.2 });
          }
        }
      }
      if (opts && opts.vuln && e.hp > 0) {
        this._applyEnemyVuln(s, e, opts.vuln, now, 4.0);
      }
      const affixFx = s.affixFx || {};
      const totalSlowPct = Math.max(affixFx.slowPct || 0, lm.slowPct || 0);
      if (opts && opts.slowSec) {
        e.slowUntil = Math.max(e.slowUntil || 0, now + opts.slowSec * 1000);
        e.slowMult = Math.min(e.slowMult || 1, opts.slowMult || 0.62);
      } else if (totalSlowPct > 0) {
        e.slowUntil = Math.max(e.slowUntil || 0, now + 2200);
        e.slowMult = Math.min(e.slowMult || 1, 1 - totalSlowPct);
      }
      if (affixFx.burnRatio > 0) {
        e.burnUntil = Math.max(e.burnUntil || 0, now + 2000);
        e.burnDps = Math.max(e.burnDps || 0, actualDamage * affixFx.burnRatio);
        e.burnHeroId = heroId;
      }
      if (opts && opts.burnDps && opts.burnSec) {
        e.burnUntil = Math.max(e.burnUntil || 0, now + opts.burnSec * 1000);
        e.burnDps = Math.max(e.burnDps || 0, opts.burnDps);
        e.burnHeroId = heroId;
      }

      if (e.hp <= 0) {
        // 第 3/6 章木乃伊：复活一次（被灼烧或研究 >= 3 可抑制）
        const map3Research = (this.save && this.save.mistResearchLevels && this.save.mistResearchLevels.map3) || 0;
        if (!isBoss && e.canRevive && !e.revived && !(e.burnUntil && e.burnUntil > now) && map3Research < 4) {
          e.revived = true;
          e.hp = Math.round(e.maxHp * (map3Research >= 2 ? 0.18 : 0.35));
          this._spawnParticles(s, e.x, e.y, '#a3e635', 10);
          this._addFloatingText(s, e.x, e.y - 18, '亡灵复苏！', '#a3e635', 1.0);
          return { killed: false, bossDefeated: false };
        }
        // 第 3 章 Boss C 翡翠法老木乃伊：濒死半血复活 1 次
        if (isBoss && this.stage.mapId === 3 && this.stage.bossSlot === 'C' && !e.pharaohRevived) {
          e.pharaohRevived = true;
          e.hp = Math.round(e.maxHp * 0.24);
          this._spawnParticles(s, e.x, e.y, '#4ade80', 26);
          this._addFloatingText(s, e.x, e.y - 44, '法老不朽复苏！', '#4ade80', 1.3);
          return { killed: false, bossDefeated: false };
        }

        s.kills += 1;
        s.heroKills[heroId] = (s.heroKills[heroId] || 0) + 1;
        s.coins = (Number.isFinite(s.coins) ? s.coins : 0) + (Number.isFinite(e.coinValue) ? e.coinValue : 0);
        const totalKillHeal = (affixFx.killHeal || 0) + (lm.killHealBonus || 0);
        if (totalKillHeal > 0) {
          s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + totalKillHeal);
        }
        soundFX.playPop();
        this._spawnParticles(
          s,
          e.x,
          e.y,
          isBoss ? '#f59e0b' : '#4ade80',
          isBoss ? 30 : 8
        );
        s.enemies.splice(enemyIdx, 1);
        if (isBoss) {
          this._startBossDeathAnimation(s, e);
          return { killed: true, bossDefeated: true };
        }
        // 吞噬螺回血
        s.enemies.forEach((other) => {
          if (other.devourer && Math.hypot(other.x - e.x, other.y - e.y) < 120) {
            other.hp = Math.min(other.maxHp, other.hp + other.maxHp * 0.14);
          }
        });

        if (e.isPhantom) {
          const phantomsLeft = s.enemies.some((x) => x.isPhantom);
          if (!phantomsLeft) {
            s.mech.phantomAlive = false;
            this._addFloatingText(s, e.x, e.y - 30, '分身消散！真身暴露', '#c084fc', 1.15);
          }
        } else if (e.trait === 'splitter' && !e.isSplit && s.enemies.length < 30) {
          for (let k = 0; k < 2; k++) {
            const childLane = k === 0 ? 0 : 1;
            s.enemies.push({
              id: s.nextId++,
              kind: 'puffer',
              species: 'agile',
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
              isSplit: true,
            });
          }
          this._addFloatingText(s, e.x, e.y - 12, '分裂！', '#a3e635', 0.95);
        } else if (e.trait === 'exploder' && !e.isSplit) {
          this._spawnParticles(s, e.x, e.y, '#fb923c', 12);
          this._addFloatingText(s, e.x, e.y - 18, '刺豚击破！', '#fdba74', 0.95);
        }
        return { killed: true, bossDefeated: false };
      }
      return { killed: false, bossDefeated: false };
    };

    const applyTrapHit = (trapIdx, rawDmg, heroId) => {
      const tr = s.traps && s.traps[trapIdx];
      if (!tr || !tr.destructible) return;
      tr.hp -= rawDmg;
      tr.hitFlash = 1;
      if (tr.kind === 'heal_bubble') {
        if (!s.bubbleVfx) s.bubbleVfx = [];
        if (s.bubbleVfx.length < 36) {
          s.bubbleVfx.push({
            kind: 'droplet',
            x: tr.x + (Math.random() - 0.5) * 32,
            y: tr.y + (Math.random() - 0.5) * 32,
            vx: (Math.random() - 0.5) * 90,
            vy: -30 - Math.random() * 55,
            r: 3 + Math.random() * 3.2,
            color: Math.random() < 0.6 ? '#99f6e4' : '#f5d0fe',
            life: 0.38,
            maxLife: 0.38,
          });
        }
      }
      s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + rawDmg;
      soundFX.playHit();
      if (tr.hp <= 0) {
        s.traps.splice(trapIdx, 1);
        this._triggerDestroyedTrapEffect(s, tr, heroId, applyEnemyHit);
      }
    };

    this._updateMapTraps(s, dt, now, applyEnemyHit);
    if (s.ended || s.endingAnim) return;

    const weaponCtx = {
      s,
      save: this.save,
      now,
      applyEnemyHit,
      applyCrateHit,
      applyTrapHit,
      addFloatingText: (sim, x, y, text, color, scale) => this._addFloatingText(sim, x, y, text, color, scale),
      spawnParticles: (sim, x, y, color, count) => this._spawnParticles(sim, x, y, color, count),
    };

    for (let slotIdx = 0; slotIdx < s.squad.length; slotIdx++) {
      const heroId = s.squad[slotIdx];
      const cfg = HEROES[heroId];
      if (!cfg) continue;
      if (heroId === 'wukong' && s.cudgels.length > 0) continue;
      const interval = cfg.fireIntervalMs / (s.modifiers.fireRateMult * overdriveBonus);
      const lastFire = s.heroLastFire[heroId];
      if (lastFire === undefined || now - lastFire >= interval) {
        s.heroLastFire[heroId] = now;
        s.muzzleFlash = 1;
        if (slotIdx === 0) soundFX.playShoot();
        if (fireHeroWeapon(weaponCtx, heroId, slotIdx)) return;
      }
    }

    // Live squad DPS adaptation (第 1~5 关维持原规则；第 6~30 关大幅减弱反向膨胀，确保跨系统强化能明显拉开压制力)
    const estimatedDps = estimateSquadAdaptedDps(s.squad, this.save, s.modifiers);
    const baselineDps = Math.max(85, 130 * this.stage.mobHpMult);
    const dpsRatio = estimatedDps / baselineDps;
    const isChapter2Plus = this.stage.mapId >= 2 && this.mode !== 'mine';
    const dpsCountScale = isChapter2Plus
      ? Math.min(1.55, Math.max(0.85, 0.72 + Math.sqrt(dpsRatio) * 0.28))
      : Math.min(2.35, Math.max(0.75, 0.55 + Math.sqrt(dpsRatio) * 0.5));
    const dpsHpScale = isChapter2Plus
      ? Math.min(1.32, Math.max(0.88, 0.8 + Math.sqrt(dpsRatio) * 0.22))
      : Math.min(1.75, Math.max(0.85, 0.72 + Math.sqrt(dpsRatio) * 0.32));

    // Spawn waves & Pre-Boss Warning (only after first half ends AND all small mobs are cleared) -> Boss
    const isAltarTrial = this.mode === 'altar_trial';
    const progress = s.elapsed / s.totalDuration;
    const activeMobsNow = s.enemies.length;
    const readyForBossWarning = isAltarTrial
      ? s.battleActiveSec >= 0.12
      : s.elapsed >= s.totalDuration && activeMobsNow === 0;
    if (!s.bossSpawned && !s.bossWarningShown && readyForBossWarning) {
      s.bossWarningShown = true;
      s.bossSpawnAt = s.battleActiveSec + (isAltarTrial ? 2.25 : 2.8);
      s.bossWarningUntil = s.battleActiveSec + (isAltarTrial ? 2.05 : 2.5);
      soundFX.playBossWarning();
      this.bossWarningActive = true;
      s.screenShake = Math.max(s.screenShake, isAltarTrial ? 6.5 : 5);

      if (this.mode === 'normal' && !s.bossVillager) {
        const knownOwned = [
          ...(this.save.unlockedNpcs || []),
          ...s.rescuedNpcs,
        ];
        const pickedNpc = pickStageRescueNpc(this.stage.globalStage, knownOwned, []);
        const route = pickBossVillagerRoute(s.topOverflow || 0);
        s.bossVillager = {
          npcId: pickedNpc,
          phase: 'running',
          x: route.startX,
          y: route.startY,
          startX: route.startX,
          startY: route.startY,
          ctrlX: route.ctrlX,
          ctrlY: route.ctrlY,
          targetX: route.targetX,
          targetY: route.targetY,
          facingDir: route.targetX >= route.startX ? 1 : -1,
          moveSpeed: 180,
          stepPhase: 0,
          age: 0,
          spellProgress: 0,
          slamProgress: 0,
          dustTimer: 0.07,
          shatterProgress: 0,
          rescueGranted: false,
          dustPuffs: [],
          groundRings: [],
        };
        const alertX = Math.max(ROAD_LEFT + 62, Math.min(ROAD_RIGHT - 62, route.startX));
        const alertY = Math.max(54, Math.min(300, route.startY + 24));
        this._addFloatingText(s, alertX, alertY, '⚠ 发现受困村民！', '#fef08a', 1.15);
      }
    }
    if (s.bossWarningUntil > 0 && s.battleActiveSec >= s.bossWarningUntil) {
      s.bossWarningUntil = 0;
      this.bossWarningActive = false;
    }

    if (!s.bossSpawned && s.bossWarningShown && s.battleActiveSec >= s.bossSpawnAt) {
      s.bossSpawned = true;
      s.bossSummonTimer = 3.8;
      const bossHp = Math.round(this.stage.bossHp * (this.mode === 'dungeon' ? 1.35 : 1));
      const initLane = Math.random() < 0.5 ? 0 : 1;
      const isStoneGuardianBoss = this.mode === 'altar_trial';
      const isBeetleBoss =
        !isStoneGuardianBoss &&
        (this.stage.globalStage === 1 || this.stage.globalStage === 2);
      const isOceanDiverBoss =
        !isStoneGuardianBoss &&
        this.mode !== 'mine' &&
        (this.stage.globalStage === 6 || this.stage.globalStage === 7 || this.stage.globalStage === 10);
      const isOceanSirenBoss =
        !isStoneGuardianBoss && this.stage.mapId === 2 && this.stage.bossSlot === 'B';
      const isOceanEmperorBoss =
        !isStoneGuardianBoss && this.stage.mapId === 2 && this.stage.bossSlot === 'C';
      const beetleVariant = this.stage.globalStage === 2 ? 2 : 1;
      const startLaneX =
        isStoneGuardianBoss || isBeetleBoss || isOceanDiverBoss || this.mapCfg.bossType === 'bee'
          ? WORLD_W / 2
          : initLane === 0
            ? LEFT_LANE_CENTER
            : RIGHT_LANE_CENTER;
      s.enemies.push({
        id: s.nextId++,
        kind: this.stage.isMajorBoss ? 'boss' : 'miniboss',
        lane: initLane,
        x: startLaneX,
        y: -(s.topOverflow || 0) - 70,
        radius: isStoneGuardianBoss ? 68 : this.stage.isMajorBoss ? 48 : isBeetleBoss ? 42 : isOceanDiverBoss ? 42 : 36,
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
        targetY: isOceanDiverBoss ? 166 : isStoneGuardianBoss ? 176 : 162,
        stepDustTimer: 0.35,
        bossState: isOceanDiverBoss || isStoneGuardianBoss ? 'entering' : 'patrol',
        bossInvulnerable: isOceanDiverBoss ? true : false,
        bossArchetype: isStoneGuardianBoss
          ? 'stone_guardian'
          : isBeetleBoss
            ? 'beetle'
            : isOceanDiverBoss
              ? 'ocean_diver'
              : undefined,
        bossSpriteKey: isStoneGuardianBoss
          ? 'guardian_boss_stone'
          : isBeetleBoss
            ? beetleVariant === 2
              ? 'boss_beetle_cobalt'
              : 'boss_beetle_emerald'
            : isOceanSirenBoss
              ? 'boss_ocean_siren'
              : isOceanEmperorBoss
                ? 'boss_ocean_emperor'
                : undefined,
        beetleVariant: isBeetleBoss ? beetleVariant : 0,
        enteredArena: false,
        patrolPhase: 0,
        shootTimer: isBeetleBoss ? 2.0 : 0,
        shotCount: 0,
        chargeTimer: isBeetleBoss ? (beetleVariant === 2 ? 6.0 : 6.5) : 0,
        stunTimer: 0,
        bossSlot: this.stage.bossSlot || 'A',
        mapId: this.stage.mapId,
        bossShotTimer: isOceanDiverBoss ? 0.9 : 2.5,
        bossSkillTimer: 4.8,
        // Stone Guardian Boss ability cooldowns
        boulderTimer: 2.3,
        laserTimer: 4.6,
        summonTimer: 6.2,
        castAnimTimer: 0,
        castAnimKind: '',
        trialFloor: isStoneGuardianBoss && this.altarFloorCfg ? this.altarFloorCfg.floor : 1,
        diverTimer: isOceanDiverBoss ? 2.6 : 0,
        diverCyclesDone: 0,
        diverPendingWaveReset: false,
        diverEmergeMarked: false,
        diverEmergeX: startLaneX,
        diverEmergeY: 166,
        diverSubmergeProgress: 0,
        diverWaveTotal: this.stage.globalStage === 6 ? 1 : this.stage.globalStage === 10 ? 3 : 2,
        diverWavesLaunched: 0,
        diverWaveCooldown: 0,
        diverWaveSide: 0,
        diverVortexSpawned: false,
      });
      if (isStoneGuardianBoss) {
        s.groundDustVfx.push({
          x: startLaneX,
          y: 185,
          age: 0,
          life: 0.95,
          scale: 1.35,
          seed: Math.random() * 6.28,
        });
        this._spawnParticles(s, startLaneX, 150, '#fbbf24', 18);
        this._addFloatingText(
          s,
          startLaneX,
          122,
          `${this.stage.bossName} 降临！`,
          '#fde047',
          1.25
        );
      }
      // ===== 七日新鲜感：Boss 登场初始化机制（与 H5 一致）=====
      if (!isStoneGuardianBoss && this.stage.globalStage >= 4 && this.stage.mechanic) {
        const bm = this.stage.mechanic.bossMechanic;
        s.mech.gauntletPhase = 0;
        s.mech.shieldSkillTimer = 6.5;
        s.mech.reflectTimer = 5.5;
        s.mech.reflectUntil = 0;
        s.mech.bossShieldHp = 0;
        s.mech.bossShieldMax = 0;
        s.mech.phantomAlive = false;
        if (bm === 'phantom') {
          s.mech.phantomAlive = true;
          for (let k = 0; k < 2; k++) {
            const phantomLane = k === 0 ? 0 : 1;
            const px = phantomLane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
            s.enemies.push({
              id: s.nextId++,
              kind: 'miniboss',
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
              bossState: 'patrol',
            });
          }
          this._addFloatingText(s, startLaneX, 120, '\u6BD2\u96FE\u5206\u8EAB \u00B7 \u51FB\u4E2D\u771F\u8EAB\uFF01', '#c084fc', 1.2);
        }
        if (bm === 'shield' || bm === 'gauntlet') {
          s.mech.bossShieldMax = Math.round(bossHp * 0.14);
          s.mech.bossShieldHp = s.mech.bossShieldMax;
          this._addFloatingText(s, startLaneX, 120, '\u6F6E\u6C50\u62A4\u76FE\u5C55\u5F00\uFF01', '#38bdf8', 1.15);
        }
      }
      if (s.bossVillager) {
        s.bossVillager.phase = 'casting';
        s.bossVillager.spellProgress = 0;
      }
    } else if (s.bossSpawned) {
      const activeBoss = s.enemies.find((e) => e.kind === 'boss' || e.kind === 'miniboss');
      const bossCanSummon = Boolean(
        activeBoss &&
          activeBoss.bossArchetype !== 'beetle' &&
          activeBoss.bossArchetype !== 'stone_guardian' &&
          this.stage.globalStage <= 5 &&
          s.scriptedLossPhase === 0 &&
          (activeBoss.bossState || 'patrol') === 'patrol'
      );
      if (bossCanSummon) {
        s.bossSummonTimer -= dt;
      }
      const activeMinionCount = s.enemies.filter(
        (e) => e.kind !== 'boss' && e.kind !== 'miniboss'
      ).length;

      if (bossCanSummon && s.bossSummonTimer <= 0 && activeBoss && activeBoss.y >= 45) {
        const reviving =
          (this.stage.mechanic && this.stage.mechanic.bossMechanic === 'revive') ||
          (this.stage.mechanic && this.stage.mechanic.bossMechanic === 'gauntlet' && s.mech.gauntletPhase === 1);
        s.bossSummonTimer = reviving ? 4.4 : this.stage.isMajorBoss ? 6.4 : 8.0;
        if (activeMinionCount < (reviving ? 18 : 14)) {
          const summonCount = Math.min(reviving ? 8 : 6, Math.max(3, Math.round((reviving ? 4.5 : 3) * dpsCountScale)));
          const summonBaseHp = Math.round(
            92 * this.stage.mobHpMult * dpsHpScale * this._getSmallMobHpScale()
          );
          this._spawnParticles(s, activeBoss.x, activeBoss.y + 18, reviving ? '#a78bfa' : '#fbbf24', 16);
          this._addFloatingText(s, activeBoss.x, activeBoss.y - 36, reviving ? '\u4EA1\u7075\u590D\u751F\uFF01' : '首领召唤增援！', reviving ? '#c084fc' : '#fde047', 1.15);

          for (let idx = 0; idx < summonCount; idx++) {
            const isArmored = idx % 3 === 1;
            const tpl = isChapter2Plus
              ? pickChapterMobTemplate(this.stage.mapId, isArmored ? 'armored' : 'agile', s.mobSeq++)
              : null;
            const species = tpl ? tpl.species : isArmored ? 'armored' : 'agile';
            const mobKind = tpl ? tpl.kind : isArmored ? 'crab' : 'puffer';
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
            const landY = Math.min(BARRICADE_Y - 56, activeBoss.y + 34 + (idx % 2) * 28);
            const originX = activeBoss.x + (Math.random() - 0.5) * 16;
            const originY = activeBoss.y + 10;
            const spawnDur = 0.44 + (idx % 3) * 0.06;
            const hpVal = Math.round(
              summonBaseHp * (tpl ? tpl.hpMult || 1 : isArmored ? 1.85 : 0.92)
            );
            const summonTrait = (tpl && tpl.trait) || (this.stage.globalStage >= 4 ? pickMinionTrait(this.stage.mechanic) : undefined);
            const shieldVal = Math.max(
              traitShieldHp(summonTrait, hpVal) || 0,
              tpl && tpl.shieldMult ? Math.round(hpVal * 0.45 * tpl.shieldMult) : 0
            );

            this._spawnParticles(s, originX, originY, '#fde047', 4);

            s.enemies.push({
              id: s.nextId++,
              kind: mobKind,
              species,
              lane,
              x: originX,
              y: originY,
              radius: mobKind === 'crab' ? 21 : 17,
              hp: hpVal,
              maxHp: hpVal,
              speed: (mobKind === 'crab' ? 33 : 48) * (tpl ? tpl.speedMult || 1 : 1) * this.stage.mobSpeedMult,
              hitFlash: 0,
              wobbleOffset: idx * 0.75,
              coinValue: mobKind === 'crab' ? 9 : 5,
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
              shieldHp: shieldVal > 0 ? shieldVal : undefined,
              mobVariant: tpl ? tpl.variant : undefined,
              variantLabel: tpl ? tpl.label : undefined,
              armorMult: tpl ? tpl.armorMult : 0,
              canRevive: tpl ? Boolean(tpl.canRevive) : false,
              cloaked: tpl ? Boolean(tpl.cloaked) : false,
              healer: tpl ? Boolean(tpl.healer) : false,
              shooter: tpl ? Boolean(tpl.shooter) : false,
              bulletColor: tpl ? tpl.bulletColor : undefined,
              chillShot: tpl ? Boolean(tpl.chillShot) : false,
              devourer: tpl ? Boolean(tpl.devourer) : false,
              swooper: tpl ? Boolean(tpl.swooper) : false,
              healTimer: 2.2,
              shotTimer: 2.0 + Math.random() * 1.4,
            });
          }
        }
      }
    } else if (this.mode !== 'altar_trial' && !s.bossSpawned && !s.bossWarningShown && s.elapsed < s.totalDuration - 2.0) {
      s.waveTimer -= dt;
      const activeMobs = s.enemies.length;
      if (s.waveTimer <= 0 && activeMobs < 28) {
        s.waveTimer =
          Math.max(1.75, 3.05 - progress * 0.95) / (this.mode === 'dungeon' ? 1.15 : 1);

        const wm = stageModifiers(this.stage.mechanic);
        const baseCount = progress > 0.45 ? 7 : 5;
        const spawnCount = Math.min(16, Math.max(4, Math.round(baseCount * dpsCountScale * wm.count)));
        const mobHp = Math.round(
          (70 + progress * 85) *
            this.stage.mobHpMult *
            dpsHpScale *
            wm.hp *
            (this.mode === 'dungeon' ? 1.25 : 1) *
            this._getSmallMobHpScale()
        );

        const splitLanes = spawnCount >= 9;
        const primaryLane = Math.random() < 0.5 ? 0 : 1;

        for (let idx = 0; idx < spawnCount; idx++) {
          const lane = splitLanes ? (idx % 2 === 0 ? 0 : 1) : primaryLane;
          const center = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
          const localIdx = splitLanes ? Math.floor(idx / 2) : idx;
          const col = localIdx % 3;
          const row = Math.floor(localIdx / 3);

          const isArmored =
            (this.stage.globalStage >= 2 || progress > 0.35) && row === 0 && col === 1;
          const isAgile = !isArmored && (row > 0 || col !== 1) && (idx + row) % 3 === 0;
          const prefSpecies = isArmored ? 'armored' : isAgile ? 'agile' : 'primary';
          const tpl = isChapter2Plus
            ? pickChapterMobTemplate(this.stage.mapId, prefSpecies, s.mobSeq++)
            : null;
          const species = tpl ? tpl.species : prefSpecies;
          const mobKind = tpl ? tpl.kind : isArmored ? 'crab' : 'puffer';
          const hpVal = tpl
            ? Math.round(mobHp * (tpl.hpMult || 1))
            : isArmored
              ? Math.round(mobHp * 1.95)
              : isAgile
                ? Math.round(mobHp * 0.85)
                : mobHp;
          const waveTrait = (tpl && tpl.trait) || (this.stage.globalStage >= 4 ? pickMinionTrait(this.stage.mechanic) : undefined);
          const shieldVal = Math.max(
            traitShieldHp(waveTrait, hpVal) || 0,
            tpl && tpl.shieldMult ? Math.round(hpVal * 0.45 * tpl.shieldMult) : 0
          );

          s.enemies.push({
            id: s.nextId++,
            kind: mobKind,
            species,
            lane,
            x: center + (col - 1) * 42,
            y: -(s.topOverflow || 0) - 32 - row * 40,
            radius: mobKind === 'crab' ? 21 : 17,
            hp: hpVal,
            maxHp: hpVal,
            speed:
              (species === 'armored' ? 33 : species === 'agile' ? 49 : 42) *
              (tpl ? tpl.speedMult || 1 : 1) *
              this.stage.mobSpeedMult *
              wm.speed,
            hitFlash: 0,
            wobbleOffset: Math.random() * 4,
            coinValue: mobKind === 'crab' ? 9 : 4,
            age: 0,
            nextActionAt: 0,
            vx: 0,
            stepDustTimer: 0.25 + Math.random() * 0.35,
            trait: waveTrait,
            shieldHp: shieldVal > 0 ? shieldVal : undefined,
            mobVariant: tpl ? tpl.variant : undefined,
            variantLabel: tpl ? tpl.label : undefined,
            armorMult: tpl ? tpl.armorMult : 0,
            canRevive: tpl ? Boolean(tpl.canRevive) : false,
            cloaked: tpl ? Boolean(tpl.cloaked) : false,
            healer: tpl ? Boolean(tpl.healer) : false,
            shooter: tpl ? Boolean(tpl.shooter) : false,
            bulletColor: tpl ? tpl.bulletColor : undefined,
            chillShot: tpl ? Boolean(tpl.chillShot) : false,
            devourer: tpl ? Boolean(tpl.devourer) : false,
            swooper: tpl ? Boolean(tpl.swooper) : false,
            healTimer: 2.2,
            shotTimer: 2.0 + Math.random() * 1.4,
          });
        }
      }
    }

    // Crates spawning (pause during pre-boss warning banner)
    const isLaneTopBusy = (checkLane) =>
      s.crates.some((c) => c.lane === checkLane && c.y < 105);

    if (this.mode !== 'altar_trial' && (!s.bossWarningShown || s.bossSpawned)) {
      s.crateTimer -= dt;
    }
    if (this.mode !== 'altar_trial' && (!s.bossWarningShown || s.bossSpawned) && s.crateTimer <= 0) {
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
        s.crateTimer =
          this.mode === 'mine'
            ? s.bossSpawned
              ? 6.4
              : 3.7
            : s.bossSpawned
              ? 8.5
              : this.mode === 'dungeon'
                ? 4.4
                : 5.4;
        const center = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
        const isStage1Tutorial =
          this.stage.globalStage === 1 &&
          (this.save.tutorialStep === 'STAGE_1' || this.save.tutorialStep === 'INTRO_COMIC');
        const unequipped = this.save.equippedSlots.filter((id) => !s.squad.includes(id));

        if (this.mode === 'mine' && this.mineTier && Math.random() < 0.62) {
          const oreDrop = pickWeightedMineDrop(this.mineTier);
          const oreTierCfg = MATERIAL_TIERS[oreDrop.tier];
          const oreHp = Math.round((165 + progress * 170) * this.stage.crateHpMult);
          s.crates.push({
            id: s.nextId++,
            lane,
            x: center,
            y: -(s.topOverflow || 0) - 45,
            w: 70,
            h: 48,
            hp: oreHp,
            maxHp: oreHp,
            speed: 25,
            hitFlash: 0,
            isGolden: false,
            isMineOre: true,
            dropTier: oreDrop.tier,
            dropAmount: oreDrop.amount,
            rewardType: 'material',
            badgeLabel: `${(oreTierCfg && oreTierCfg.shortName) || oreDrop.tier}+${oreDrop.amount}`,
          });
        } else {
          const shouldDropHero =
            !isStage1Tutorial &&
            s.squad.length < 4 &&
            unequipped.length > 0 &&
            Math.random() < 0.48;
          const crateHpMultByRelic = Math.max(0.55, 1 - Math.min(0.45, lm.crateHpReduction || 0));
          const hp = Math.round(
            (shouldDropHero ? 360 + progress * 340 : 210 + progress * 240) *
              this.stage.crateHpMult *
              crateHpMultByRelic
          );
          const rewardHero =
            unequipped[0] ||
            ['wukong', 'needle', 'pea', 'bullet'][Math.floor(Math.random() * 4)];

          const crateBuffPool = [
            { type: 'stream', label: '弹道+1' },
            { type: 'firerate', label: '攻速+12%' },
            { type: 'damage', label: '火力+12%' },
            { type: 'pierce', label: '穿透+1' },
            { type: 'crit', label: '暴击+10%' },
            { type: 'spread', label: '散射阵型' },
          ];
          // 已移除回血宝箱：宝箱只提供增益，不再随机产出「防线修复」。
          const chosen = crateBuffPool[Math.floor(Math.random() * crateBuffPool.length)];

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
            rewardHero: shouldDropHero ? rewardHero : undefined,
            rewardType: shouldDropHero ? 'hero' : chosen.type,
            badgeLabel: shouldDropHero ? ((HEROES[rewardHero] && HEROES[rewardHero].name) || rewardHero) : chosen.label,
          });
        }
      }
    }

    // Advance Boss-phase villager rescue sprint -> sky-drop wooden cage -> slam dust clouds
    if (s.bossVillager) {
      const bv = s.bossVillager;
      bv.age += dt;
      if (bv.phase === 'running') {
        const prevX = bv.x;
        const prevY = bv.y;
        const runDur = 2.35;
        const u = Math.min(1, bv.age / runDur);
        const easeT = 1 - Math.pow(1 - u, 1.55);
        const oneMinus = 1 - easeT;
        const weave = Math.sin(u * Math.PI * 2.2) * 16 * (1 - u);
        bv.x =
          oneMinus * oneMinus * bv.startX +
          2 * oneMinus * easeT * bv.ctrlX +
          easeT * easeT * bv.targetX +
          weave;
        bv.y =
          oneMinus * oneMinus * bv.startY +
          2 * oneMinus * easeT * bv.ctrlY +
          easeT * easeT * bv.targetY;

        const dx = bv.x - prevX;
        const dy = bv.y - prevY;
        bv.moveSpeed = dt > 0.0001 ? Math.hypot(dx, dy) / dt : 0;

        if (u < 0.995) {
          if (Math.abs(dx) > 0.15) {
            bv.facingDir = dx >= 0 ? 1 : -1;
          }
          bv.stepPhase += Math.min(24, Math.max(9, bv.moveSpeed * 0.12)) * dt;
          bv.dustTimer -= dt;
          if (bv.dustTimer <= 0 && bv.y > 16) {
            bv.dustTimer = 0.085;
            const backDirX =
              bv.moveSpeed > 1 ? -dx / Math.max(1, Math.hypot(dx, dy)) : -bv.facingDir;
            bv.dustPuffs.push({
              x: bv.x + backDirX * 10 + (Math.random() - 0.5) * 8,
              y: bv.y + 19,
              vx: backDirX * (22 + Math.random() * 18),
              vy: -10 - Math.random() * 12,
              r: 4,
              maxR: 10 + Math.random() * 4.5,
              life: 0.4,
              maxLife: 0.4,
              color: 'rgba(254, 243, 199, 0.78)',
            });
          }
        } else {
          bv.moveSpeed = 0;
          bv.facingDir = Math.sin((bv.age - runDur) * 10) >= 0 ? -1 : 1;
        }
      } else if (bv.phase === 'casting') {
        bv.moveSpeed = 0;
        bv.x += (bv.targetX - bv.x) * Math.min(1, dt * 8);
        bv.y += (bv.targetY - bv.y) * Math.min(1, dt * 8);
        bv.spellProgress = Math.min(1, bv.spellProgress + dt * 1.45);
        if (bv.spellProgress >= 1) {
          bv.phase = 'trapped';
          bv.slamProgress = 0;
          s.screenShake = Math.max(s.screenShake, 10);
          soundFX.playCrateBreak();

          bv.groundRings.push(
            { x: bv.x, y: bv.y + 24, r: 14, maxR: 86, life: 0.48, maxLife: 0.48 },
            { x: bv.x, y: bv.y + 24, r: 10, maxR: 62, life: 0.36, maxLife: 0.36 }
          );

          const dustPalette = [
            'rgba(254, 243, 199, 0.92)',
            'rgba(241, 245, 249, 0.88)',
            'rgba(226, 232, 240, 0.86)',
            'rgba(253, 230, 138, 0.84)',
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
              color: dustPalette[di % dustPalette.length],
            });
          }

          this._spawnParticles(s, bv.x, bv.y + 14, '#fde68a', 14);
          const cageLabelX = Math.max(ROAD_LEFT + 60, Math.min(ROAD_RIGHT - 60, bv.x));
          this._addFloatingText(s, cageLabelX, bv.y - 54, '木笼砸落！击败首领营救', '#fef08a', 1.05);
        }
      } else if (bv.phase === 'trapped') {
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
            color: 'rgba(241, 245, 249, 0.78)',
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

    // Update enemy projectiles (Beetle Boss shots targeting the hero)
    if (s.enemyBullets && s.enemyBullets.length > 0) {
      for (let bi = s.enemyBullets.length - 1; bi >= 0; bi--) {
        const eb = s.enemyBullets[bi];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.age = (eb.age || 0) + dt;
        const hitRadius = 22 + (eb.radius || 8);
        if (Math.hypot(eb.x - s.vehicleX, eb.y - (VEHICLE_Y - 6)) <= hitRadius) {
          s.enemyBullets.splice(bi, 1);
          const hitDmg = Math.max(1, Math.round(eb.damage || 65));
          if (eb.chillShot) {
            s.heroSlowUntil = Math.max(s.heroSlowUntil || 0, now + 2200);
            this._spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#7dd3fc', 10);
            this._addFloatingText(s, s.vehicleX, VEHICLE_Y - 46, '寒冰减速！', '#7dd3fc', 1.1);
          }
          if (this._damageBarricade(s, hitDmg, '英雄', Boolean(eb.isTrap), eb.color || '#fda4af', 7.5)) {
            return;
          }
          continue;
        }
        if (
          eb.y > WORLD_H + 50 ||
          eb.y < -80 ||
          eb.x < ROAD_LEFT - 32 ||
          eb.x > ROAD_RIGHT + 32
        ) {
          s.enemyBullets.splice(bi, 1);
        }
      }
    }

    // Update Ocean Boss AI VFX (bubble vortexes & splash crowns)
    if (s.oceanVfx && s.oceanVfx.length > 0) {
      for (let vi = s.oceanVfx.length - 1; vi >= 0; vi--) {
        const vf = s.oceanVfx[vi];
        vf.age += dt;
        if (vf.age >= vf.life) {
          s.oceanVfx.splice(vi, 1);
        }
      }
    }

    // Update Ocean Boss Giant Tidal Waves
    if (s.tidalWaves && s.tidalWaves.length > 0) {
      for (let wi = s.tidalWaves.length - 1; wi >= 0; wi--) {
        const wv = s.tidalWaves[wi];
        wv.y += wv.vy * dt;
        wv.age += dt;
        const crestY = wv.y + wv.h * 0.24;
        if (!wv.hitHero && crestY >= VEHICLE_Y - 20 && wv.y - wv.h * 0.35 <= VEHICLE_Y + 12) {
          const halfW = wv.w * 0.5;
          if (s.vehicleX >= wv.x - halfW - 6 && s.vehicleX <= wv.x + halfW + 6) {
            wv.hitHero = true;
            s.oceanVfx.push({
              kind: 'splash',
              x: s.vehicleX,
              y: VEHICLE_Y - 10,
              size: 158,
              age: 0,
              life: 0.72,
              rotation: 0,
            });
            soundFX.playDamage();
            if (this._damageBarricade(s, wv.damage, '巨浪', false, '#38bdf8', 11.5)) {
              return;
            }
          }
        }
        if (wv.y - wv.h > WORLD_H + 60) {
          s.tidalWaves.splice(wi, 1);
        }
      }
    }

    // Update Stone Guardian Ground-Eruption Dust VFX
    if (s.groundDustVfx && s.groundDustVfx.length > 0) {
      for (let di = s.groundDustVfx.length - 1; di >= 0; di--) {
        const dv = s.groundDustVfx[di];
        dv.age += dt;
        if (dv.age >= dv.life) {
          s.groundDustVfx.splice(di, 1);
        }
      }
    }

    // Update Stone Guardian Giant Straight-Rolling Runic Boulder
    if (s.stoneBoulders && s.stoneBoulders.length > 0) {
      let rollingBoulderRumble = 0;
      for (let bi = s.stoneBoulders.length - 1; bi >= 0; bi--) {
        const bd = s.stoneBoulders[bi];
        bd.age += dt;
        const dy = bd.vy * dt;
        bd.y += dy;
        // Exact rolling kinematics: 1 full turn (2*PI rad) per circumference (2*PI*R) traveled
        bd.rollAngle = (bd.rollAngle || 0) + dy / Math.max(1, bd.radius);
        rollingBoulderRumble = Math.max(
          rollingBoulderRumble,
          2.25 + Math.sin(bd.rollAngle * 4) * 0.65
        );
        bd.trailTimer = (bd.trailTimer || 0) - dt;
        if (bd.trailTimer <= 0) {
          bd.trailTimer = 0.04;
          const side = Math.random() < 0.5 ? -1 : 1;
          s.particles.push({
            x: bd.x + side * bd.radius * (0.42 + Math.random() * 0.52),
            y: bd.y - bd.radius * (0.28 + Math.random() * 0.28),
            vx: side * (16 + Math.random() * 28),
            vy: -38 - Math.random() * 34,
            life: 0.44,
            maxLife: 0.44,
            color: Math.random() < 0.28 ? '#fde047' : '#d6c29a',
            size: 5 + Math.random() * 4,
          });
        }
        if (bd.y + bd.radius >= BARRICADE_Y) {
          s.groundDustVfx.push({
            x: bd.x,
            y: BARRICADE_Y - 2,
            age: 0,
            life: 0.95,
            scale: 1.45,
            seed: Math.random() * 6.28,
          });
          this._spawnParticles(s, bd.x, BARRICADE_Y - 2, '#fbbf24', 24);
          this._spawnParticles(s, bd.x, BARRICADE_Y, '#a8a29e', 18);
          s.stoneBoulders.splice(bi, 1);
          soundFX.playDamage();
          if (this._damageBarricade(s, bd.damage, '巨石撞击', false, '#fde047', 15.5)) {
            return;
          }
        }
      }
      if (rollingBoulderRumble > 0) {
        s.screenShake = Math.max(s.screenShake, rollingBoulderRumble);
      }
    }

    // Update Stone Guardian Energy Laser Beams (Warning Corridor -> Active Damage Beam)
    if (s.guardianLasers && s.guardianLasers.length > 0) {
      const liveBoss = s.enemies.find((en) => en.bossArchetype === 'stone_guardian');
      for (let li = s.guardianLasers.length - 1; li >= 0; li--) {
        const lz = s.guardianLasers[li];
        lz.age += dt;
        lz.phaseTimer -= dt;
        if (liveBoss) {
          lz.originX = liveBoss.x;
          lz.x = liveBoss.x;
          lz.originY = liveBoss.y + 18;
        }
        if (lz.phase === 'warn') {
          if (lz.phaseTimer <= 0) {
            lz.phase = 'fire';
            lz.phaseTimer = lz.fireDuration;
            lz.damageTickTimer = 0;
            s.screenShake = Math.max(s.screenShake, 8.5);
            soundFX.playExplosion(false);
            this._spawnParticles(s, lz.x, VEHICLE_Y, '#67e8f9', 14);
            this._spawnParticles(s, lz.x, VEHICLE_Y, '#fde047', 12);
          }
        } else if (lz.phase === 'fire') {
          lz.damageTickTimer -= dt;
          if (Math.random() < 0.65) {
            s.particles.push({
              x: lz.x + (Math.random() - 0.5) * lz.halfWidth * 1.4,
              y: VEHICLE_Y + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.5) * 90,
              vy: -50 - Math.random() * 65,
              life: 0.28,
              maxLife: 0.28,
              color: Math.random() < 0.5 ? '#fde047' : '#67e8f9',
              size: 3.8,
            });
          }
          if (lz.damageTickTimer <= 0) {
            lz.damageTickTimer = 0.24;
            if (Math.abs(s.vehicleX - lz.x) <= lz.halfWidth + 16) {
              soundFX.playDamage();
              if (this._damageBarricade(s, lz.tickDamage, '符文激光', false, '#67e8f9', 7)) {
                return;
              }
            }
          }
          if (lz.phaseTimer <= 0) {
            s.guardianLasers.splice(li, 1);
          }
        }
      }
    }

    // Move enemies & Boss patterns
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const e = s.enemies[i];
      e.age += dt;
      const isBossUnit = e.kind === 'boss' || e.kind === 'miniboss';

      if (e.hp <= 0) {
        s.kills += 1;
        const creditHero = s.squad[0] || 'needle';
        s.heroKills[creditHero] = (s.heroKills[creditHero] || 0) + 1;
        s.coins = (Number.isFinite(s.coins) ? s.coins : 0) + (Number.isFinite(e.coinValue) ? e.coinValue : 0);
        soundFX.playPop();
        this._spawnParticles(s, e.x, e.y, isBossUnit ? '#f59e0b' : '#4ade80', isBossUnit ? 30 : 8);
        s.enemies.splice(i, 1);
        if (isBossUnit) {
          this._startBossDeathAnimation(s, e);
          return;
        }
        continue;
      }

      if (e.burnUntil && e.burnUntil > now && e.burnDps && e.burnHeroId) {
        const burnDmg = e.burnDps * dt;
        e.hp -= burnDmg;
        this._applyStage5HpLock(s, e);
        s.heroDamage[e.burnHeroId] = (s.heroDamage[e.burnHeroId] || 0) + burnDmg;
        if (e.hp <= 0) {
          s.kills += 1;
          s.heroKills[e.burnHeroId] = (s.heroKills[e.burnHeroId] || 0) + 1;
          s.coins = (Number.isFinite(s.coins) ? s.coins : 0) + (Number.isFinite(e.coinValue) ? e.coinValue : 0);
          soundFX.playPop();
          this._spawnParticles(s, e.x, e.y, '#ef4444', isBossUnit ? 30 : 8);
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
        // 第 3 关脚本演出期间由脚本接管 Boss 位置，避免常规 AI 覆盖冲锋与重击
        if (s.scriptedLossPhase >= 1) {
          e.vx = 0;
          if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
          continue;
        }
        this._updateBossChapterMechanics(s, e, dt, now);
        // ===== 七日新鲜感：Boss 机制每帧 tick（仅真身，与 H5 一致）=====
        if (!e.isPhantom && !e.bossInvulnerable && this.stage.globalStage >= 4 && this.stage.mechanic) {
          const bm = this.stage.mechanic.bossMechanic;
          const hpRatio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
          let activeSkill = bm;
          if (bm === 'gauntlet') {
            const phase = hpRatio > 0.5 ? 0 : 1;
            if (phase !== s.mech.gauntletPhase && now - s.mech.lastPhaseAnnouncedAt > 600) {
              s.mech.gauntletPhase = phase;
              s.mech.lastPhaseAnnouncedAt = now;
              s.mech.bossShieldHp = 0;
              s.mech.reflectUntil = 0;
              const phaseName = phase === 0 ? '\u6F6E\u6C50\u62A4\u76FE' : '\u6676\u58F3\u5F39\u53CD';
              this._addFloatingText(s, e.x, e.y - 46, `\u8F6E\u8F66\u6218 \u00B7 ${phaseName}\uFF01`, '#fbbf24', 1.2);
            }
            activeSkill = phase === 0 ? 'shield' : 'reflect';
          }
          if (activeSkill === 'shield' && (e.bossState || 'patrol') !== 'stunned') {
            if (s.mech.bossShieldHp <= 0) {
              s.mech.shieldSkillTimer -= dt;
              if (s.mech.shieldSkillTimer <= 0) {
                s.mech.shieldSkillTimer = 11;
                s.mech.bossShieldMax = Math.round(e.maxHp * 0.14);
                s.mech.bossShieldHp = s.mech.bossShieldMax;
                this._addFloatingText(s, e.x, e.y - 40, '\u62A4\u76FE\u91CD\u5F00\uFF01', '#38bdf8', 1.1);
                this._spawnParticles(s, e.x, e.y, '#38bdf8', 12);
              }
            }
          }
          if (activeSkill === 'reflect') {
            if (s.mech.reflectUntil <= now) {
              s.mech.reflectTimer -= dt;
              if (s.mech.reflectTimer <= 0) {
                s.mech.reflectTimer = 8;
                s.mech.reflectUntil = now + 3000;
                this._addFloatingText(s, e.x, e.y - 42, '\u6676\u58F3\u5F39\u53CD \u00B7 \u6682\u505C\u8F93\u51FA\uFF01', '#fde047', 1.15);
                this._spawnParticles(s, e.x, e.y, '#fde047', 12);
              }
            }
          }
        }
        const prevX = e.x;
        const bossState = e.bossState || 'patrol';
        const isBeetle = e.bossArchetype === 'beetle';
        const isOceanDiver = e.bossArchetype === 'ocean_diver';
        const isStoneGuardian = e.bossArchetype === 'stone_guardian';
        const trailColor = isStoneGuardian
          ? '#d6c29a'
          : isBeetle
            ? '#d6c29a'
            : this.mapCfg.bossType === 'bee'
              ? '#fde047'
              : this.mapCfg.bossType === 'puffer'
                ? '#67e8f9'
                : '#fef08a';

        if (isStoneGuardian) {
          if (e.castAnimTimer > 0) {
            e.castAnimTimer = Math.max(0, e.castAnimTimer - dt);
            if (e.castAnimTimer <= 0) e.castAnimKind = '';
          }
          if (bossState === 'entering') {
            const targetY = e.targetY || 176;
            const enterStep = 64 * dt;
            e.y = Math.min(targetY, e.y + enterStep);
            e.stepDustTimer = (e.stepDustTimer !== undefined ? e.stepDustTimer : 0.4) - dt;
            if (e.stepDustTimer <= 0 && e.y > 10) {
              e.stepDustTimer = 0.65;
              s.screenShake = Math.max(s.screenShake, 2.8);
              this._spawnParticles(s, e.x + (Math.random() - 0.5) * 58, e.y + 58, '#d6c29a', 10);
            }
            if (Math.abs(e.y - targetY) < 2) {
              e.y = targetY;
              e.bossState = 'patrol';
              e.enteredArena = true;
              e.stepDustTimer = 0.85;
              s.screenShake = Math.max(s.screenShake, 13);
              this._spawnParticles(s, e.x, e.y + 56, '#d6c29a', 26);
              this._spawnParticles(s, e.x, e.y + 38, '#fde047', 14);
            }
          } else {
            const floorNum = e.trialFloor || 1;
            const enrage = e.hp / Math.max(1, e.maxHp) < 0.55;
            const isLaserActive = Boolean(s.guardianLasers && s.guardianLasers.length > 0);

            if (isLaserActive || bossState === 'laser_cast') {
              // Lock boss completely still while laser warning line and beam are active
              e.vx = 0;
              if (!isLaserActive) {
                e.bossState = 'patrol';
              }
            } else if (bossState === 'laser_aim') {
              const aimX = Math.max(
                ROAD_LEFT + 72,
                Math.min(ROAD_RIGHT - 72, e.laserAimTargetX !== undefined ? e.laserAimTargetX : e.x)
              );
              const dx = aimX - e.x;
              const maxStep = 64 * dt; // Ponderous heavy stone shuffle into firing lane
              e.laserAimTimer = Math.max(0, (e.laserAimTimer || 0) - dt);
              e.stepDustTimer = (e.stepDustTimer !== undefined ? e.stepDustTimer : 0.4) - dt;
              if (e.stepDustTimer <= 0 && Math.abs(dx) > 4) {
                e.stepDustTimer = 0.52;
                s.screenShake = Math.max(s.screenShake, 2.4);
                this._spawnParticles(s, e.x + (Math.random() - 0.5) * 60, e.y + 58, '#d6c29a', 8);
              }
              if (Math.abs(dx) <= maxStep || e.laserAimTimer <= 0) {
                if (Math.abs(dx) <= maxStep) e.x = aimX;
                e.vx = 0;
                e.bossState = 'laser_cast';
                e.castAnimTimer = 2.15;
                e.castAnimKind = 'laser';
                s.screenShake = Math.max(s.screenShake, 4.8);
                const tickDmg = Math.min(
                  Math.round(s.maxBarricadeHp * 0.09),
                  Math.round(46 + floorNum * 7)
                );
                s.guardianLasers.push({
                  id: s.nextId++,
                  originX: e.x,
                  originY: e.y + 18,
                  x: e.x,
                  halfWidth: 28,
                  phase: 'warn',
                  phaseTimer: 1.18,
                  warnDuration: 1.18,
                  fireDuration: 0.96,
                  damageTickTimer: 0,
                  tickDamage: tickDmg,
                  age: 0,
                });
                soundFX.playBossWarning();
                this._addFloatingText(s, e.x, e.y - 78, '⚠ 符文激光锁定！', '#fca5a5', 1.22);
              } else {
                e.x += Math.sign(dx) * maxStep;
              }
            } else {
              const swaySpeed = enrage ? 0.34 : 0.24;
              const targetX = WORLD_W / 2 + Math.sin(e.age * swaySpeed) * 56;
              const targetY = 176 + Math.sin(e.age * 0.72) * 3.5;
              const dx = targetX - e.x;
              const dy = targetY - e.y;
              const maxPatrolX = (enrage ? 26 : 18) * slowFactor * dt;
              const maxPatrolY = 10 * slowFactor * dt;
              e.x += Math.max(-maxPatrolX, Math.min(maxPatrolX, dx));
              e.y += Math.max(-maxPatrolY, Math.min(maxPatrolY, dy));
              e.x = Math.max(ROAD_LEFT + 72, Math.min(ROAD_RIGHT - 72, e.x));
              if (Math.abs(dx) > 1.2) {
                e.stepDustTimer = (e.stepDustTimer !== undefined ? e.stepDustTimer : 0.8) - dt;
                if (e.stepDustTimer <= 0) {
                  e.stepDustTimer = enrage ? 0.78 : 1.05;
                  s.screenShake = Math.max(s.screenShake, 2.0);
                  this._spawnParticles(s, e.x + (Math.random() - 0.5) * 62, e.y + 58, '#d6c29a', 7);
                }
              }

              // Skill 1: Single Giant Straight-Rolling Runic Boulder crashing into barricade
              e.boulderTimer = (e.boulderTimer !== undefined ? e.boulderTimer : 2.8) - dt;
              if (e.boulderTimer <= 0) {
                e.boulderTimer = Math.max(3.8, 5.2 - floorNum * 0.08 - (enrage ? 0.55 : 0));
                e.castAnimTimer = 0.55;
                e.castAnimKind = 'boulder';
                const boulderR = 52;
                const baseDmg = Math.min(
                  Math.round(s.maxBarricadeHp * 0.18),
                  Math.round(115 + floorNum * 14)
                );
                const spawnX = Math.max(
                  ROAD_LEFT + boulderR + 6,
                  Math.min(ROAD_RIGHT - boulderR - 6, e.x)
                );
                const spawnY = e.y + 58;
                const rollSpeed = Math.min(250, 178 + floorNum * 4 + (enrage ? 18 : 0));
                s.stoneBoulders.push({
                  id: s.nextId++,
                  x: spawnX,
                  y: spawnY,
                  vx: 0,
                  vy: rollSpeed,
                  radius: boulderR,
                  rollAngle: 0,
                  damage: baseDmg,
                  age: 0,
                  trailTimer: 0.02,
                });
                s.screenShake = Math.max(s.screenShake, 6.2);
                this._spawnParticles(s, spawnX, spawnY + 12, '#d6c29a', 14);
                this._spawnParticles(s, spawnX, spawnY + 6, '#fde047', 12);
                this._addFloatingText(s, e.x, e.y - 78, '巨石滚袭！', '#fde047', 1.22);
              }

              // Skill 2: Warning-Line Energy Laser (shuffle into lane -> stop & fire straight down)
              e.laserTimer = (e.laserTimer !== undefined ? e.laserTimer : 5.2) - dt;
              if (e.laserTimer <= 0) {
                e.laserTimer = Math.max(5.4, 7.2 - floorNum * 0.1 - (enrage ? 0.6 : 0));
                e.bossState = 'laser_aim';
                e.laserAimTargetX = Math.max(ROAD_LEFT + 72, Math.min(ROAD_RIGHT - 72, s.vehicleX));
                e.laserAimTimer = 1.45;
                e.castAnimTimer = 1.45;
                e.castAnimKind = 'laser';
              }

              // Skill 3: Ground-Emerging High-HP Stone Golems with Dust Burst VFX
              e.summonTimer = (e.summonTimer !== undefined ? e.summonTimer : 6.4) - dt;
              const liveGolems = s.enemies.filter((en) => en.isStoneGolem).length;
              if (e.summonTimer <= 0 && liveGolems < 3 && bossState === 'patrol') {
                e.summonTimer = Math.max(7.2, 9.2 - (enrage ? 0.9 : 0));
                e.castAnimTimer = 0.62;
                e.castAnimKind = 'summon';
                const maxCanSpawn = 3 - liveGolems;
                const desired = enrage || floorNum >= 3 ? 2 : 1;
                const spawnCount = Math.min(maxCanSpawn, desired);
                const golemHp = Math.round(e.maxHp * 0.25);
                for (let gi = 0; gi < spawnCount; gi++) {
                  const lane = spawnCount === 1 ? (Math.random() < 0.5 ? 0 : 1) : gi % 2;
                  const laneCenter = lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
                  const gx = laneCenter + (Math.random() - 0.5) * 32;
                  const gy = 278 + Math.random() * 54;
                  s.enemies.push({
                    id: s.nextId++,
                    kind: 'crab',
                    species: 'armored',
                    spriteKey: 'guardian_minion_stone',
                    isStoneGolem: true,
                    emergeFromGround: true,
                    lane,
                    x: gx,
                    y: gy,
                    radius: 36,
                    hp: golemHp,
                    maxHp: golemHp,
                    speed: 20,
                    hitFlash: 0,
                    wobbleOffset: Math.random() * 6.28,
                    coinValue: 18,
                    age: 0,
                    vx: 0,
                    stepDustTimer: 0.48,
                    spawnAnimTimer: 2.35,
                    spawnAnimDuration: 2.35,
                    spawnOriginX: gx,
                    spawnOriginY: gy,
                    spawnLandX: gx,
                    spawnLandY: gy,
                    emergeShakeTick: 0.18,
                  });
                  this._spawnParticles(s, gx, gy + 22, '#e8d5b0', 12);
                  this._spawnParticles(s, gx, gy + 20, '#8d6540', 8);
                }
                s.screenShake = Math.max(s.screenShake, 5.5);
                this._addFloatingText(s, e.x, e.y - 78, '石人破土召唤！', '#f5e6c8', 1.2);
              }
            }
          }
        } else if (isBeetle) {
          if (bossState === 'charge_warn') {
            e.chargeWarnTimer = Math.max(0, (e.chargeWarnTimer || 0) - dt);
            const warnDur = 0.65;
            const warnP = 1 - e.chargeWarnTimer / warnDur;
            const baseY = e.chargeStartY !== undefined ? e.chargeStartY : e.y;
            e.y = Math.max(68, baseY - Math.sin(warnP * Math.PI * 0.5) * 10);
            e.x = Math.max(
              ROAD_LEFT + 38,
              Math.min(ROAD_RIGHT - 38, (e.chargeTargetX || e.x) + Math.sin(warnP * 42) * 3.5)
            );
            if (e.chargeWarnTimer <= 0) {
              e.bossState = 'charge';
              e.stepDustTimer = 0;
              this._spawnParticles(s, e.x, e.y + 26, '#d6c29a', 10);
            }
          } else if (bossState === 'charge') {
            const dashSpeed = e.beetleVariant === 2 ? 660 : 580;
            e.y += dashSpeed * dt;
            e.stepDustTimer = (e.stepDustTimer || 0) - dt;
            if (e.stepDustTimer <= 0) {
              e.stepDustTimer = 0.032;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 34,
                y: e.y + 24,
                vx: (Math.random() - 0.5) * 42,
                vy: -38 - Math.random() * 28,
                life: 0.34,
                maxLife: 0.34,
                color: trailColor,
                size: 4.5,
              });
            }
            const impactY = BARRICADE_Y - e.radius - 4;
            if (e.y >= impactY) {
              e.y = impactY;
              const ramDmg = e.beetleVariant === 2 ? 195 : 140;
              s.barricadeHp = Math.max(0, s.barricadeHp - ramDmg);
              s.screenShake = 12.5;
              soundFX.playDamage();
              this._spawnParticles(s, e.x, BARRICADE_Y - 2, '#ef4444', 22);
              this._spawnParticles(s, e.x, BARRICADE_Y - 4, '#fde047', 12);
              this._addFloatingText(s, e.x, BARRICADE_Y - 28, `护栏撞击 -${ramDmg}`, '#fca5a5', 1.28);
              if (s.barricadeHp <= 0) {
                this._startPlayerDeathAnimation(s);
                return;
              }
              e.bossState = 'stunned';
              e.stunTimer = 3.0;
              e.stunElapsed = 0;
              e.stunImpactY = impactY;
              this._addFloatingText(s, e.x, e.y - 48, '撞击眩晕 3秒！', '#fde047', 1.25);
            }
          } else if (bossState === 'stunned') {
            e.stunElapsed = (e.stunElapsed || 0) + dt;
            e.stunTimer = Math.max(0, (e.stunTimer || 0) - dt);
            const recoilT = Math.min(1, e.stunElapsed / 0.24);
            const impactY = e.stunImpactY !== undefined ? e.stunImpactY : BARRICADE_Y - e.radius - 4;
            e.y = impactY - Math.sin(recoilT * Math.PI * 0.5) * 10;
            if (e.stunTimer <= 0) {
              e.bossState = 'returning';
              e.returnElapsed = 0;
              e.returnStartX = e.x;
              e.returnStartY = e.y;
              e.returnEndX = WORLD_W / 2;
              e.returnEndY = 148;
              s.bossSummonTimer = Math.min(s.bossSummonTimer, 1.0);
              this._addFloatingText(s, e.x, e.y - 44, '甲虫爬回上方！', '#fde047', 1.15);
              this._spawnParticles(s, e.x, e.y + 30, trailColor, 14);
            }
          } else if (bossState === 'returning') {
            const returnDur = 1.35;
            e.returnElapsed = (e.returnElapsed || 0) + dt;
            const rawT = Math.min(1, e.returnElapsed / returnDur);
            const ease =
              rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
            const startX = e.returnStartX !== undefined ? e.returnStartX : e.x;
            const startY = e.returnStartY !== undefined ? e.returnStartY : e.y;
            const endX = e.returnEndX !== undefined ? e.returnEndX : WORLD_W / 2;
            const endY = e.returnEndY !== undefined ? e.returnEndY : 148;
            const arcDir = startX < WORLD_W / 2 ? 1 : -1;
            const curveOffset = Math.sin(rawT * Math.PI) * arcDir * 24;

            e.x = Math.max(
              ROAD_LEFT + 38,
              Math.min(ROAD_RIGHT - 38, startX + (endX - startX) * ease + curveOffset)
            );
            e.y = startY + (endY - startY) * ease;

            e.stepDustTimer = (e.stepDustTimer || 0) - dt;
            if (e.stepDustTimer <= 0) {
              e.stepDustTimer = 0.055;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 34,
                y: e.y + 30 + Math.random() * 6,
                vx: (Math.random() - 0.5) * 28,
                vy: -10 - Math.random() * 14,
                life: 0.36,
                maxLife: 0.36,
                color: trailColor,
                size: 4.0,
              });
            }

            if (rawT >= 1) {
              e.bossState = 'patrol';
              e.enteredArena = true;
              e.patrolPhase = 0;
              e.shootTimer = e.beetleVariant === 2 ? 1.5 : 1.7;
              e.chargeTimer = e.beetleVariant === 2 ? 6.2 : 7.0;
              this._spawnParticles(s, e.x, e.y + 30, trailColor, 12);
            }
          } else {
            // Beetle Patrol: move left/right in upper area while slowly descending, fire periodic shots, periodic charge
            if (!e.enteredArena && e.y < 128) {
              e.y += 145 * dt;
              e.vx = 0;
              if (e.y >= 128) {
                e.y = 128;
                e.enteredArena = true;
                e.patrolPhase = 0;
              }
            } else {
              e.enteredArena = true;
              e.patrolPhase =
                (e.patrolPhase || 0) +
                dt * (e.beetleVariant === 2 ? 1.48 : 1.25) * slowFactor;
              const swingAmp = RIGHT_LANE_CENTER - WORLD_W / 2 + 24;
              const desiredX = WORLD_W / 2 + Math.sin(e.patrolPhase) * swingAmp;
              e.x += (desiredX - e.x) * Math.min(1, dt * 5.2 * slowFactor);
              e.x = Math.max(ROAD_LEFT + 38, Math.min(ROAD_RIGHT - 38, e.x));
              e.y += (e.beetleVariant === 2 ? 22 : 19) * dt * slowFactor;

              // Periodic aimed projectile attack at hero
              e.shootTimer = (e.shootTimer !== undefined ? e.shootTimer : 1.8) - dt * slowFactor;
              if (e.shootTimer <= 0 && e.y >= 72 && e.y < BARRICADE_Y - 135) {
                e.shootTimer = e.beetleVariant === 2 ? 2.2 : 2.55;
                e.shotCount = (e.shotCount || 0) + 1;
                const muzzleX = e.x;
                const muzzleY = e.y + e.radius * 0.55;
                const aimAngle = Math.atan2(VEHICLE_Y - 8 - muzzleY, s.vehicleX - muzzleX);
                const bulletSpeed = e.beetleVariant === 2 ? 285 : 245;
                const bulletDmg = e.beetleVariant === 2 ? 90 : 65;
                const bulletColor = e.beetleVariant === 2 ? '#38bdf8' : '#4ade80';
                const spreadOffsets =
                  e.beetleVariant === 2 && e.shotCount % 2 === 0 ? [-0.18, 0.18] : [0];
                for (const angOff of spreadOffsets) {
                  const ang = aimAngle + angOff;
                  s.enemyBullets.push({
                    id: s.nextId++,
                    x: muzzleX,
                    y: muzzleY,
                    vx: Math.cos(ang) * bulletSpeed,
                    vy: Math.sin(ang) * bulletSpeed,
                    radius: e.beetleVariant === 2 ? 8.5 : 8,
                    damage: bulletDmg,
                    color: bulletColor,
                    coreColor: '#fef08a',
                    variant: e.beetleVariant || 1,
                    age: 0,
                  });
                }
                this._spawnParticles(s, muzzleX, muzzleY, bulletColor, 8);
              }

              // Periodic charge toward barricade
              e.chargeTimer = (e.chargeTimer !== undefined ? e.chargeTimer : 6.5) - dt * slowFactor;
              if (
                (e.chargeTimer <= 0 && e.y >= 115) ||
                e.y + e.radius >= BARRICADE_Y - 125
              ) {
                e.bossState = 'charge_warn';
                e.chargeWarnTimer = 0.65;
                e.chargeStartY = e.y;
                e.chargeTargetX = Math.max(ROAD_LEFT + 38, Math.min(ROAD_RIGHT - 38, e.x));
                this._addFloatingText(s, e.x, e.y - 46, '甲虫蓄力冲撞！', '#fb923c', 1.2);
                this._spawnParticles(s, e.x, e.y + 10, '#fb923c', 14);
              }
            }
          }
        } else if (isOceanDiver) {
          e.vx = 0;
          const isStage7 = this.stage.globalStage === 7;
          const isStage10 = this.stage.globalStage === 10;
          const spawnOceanVfx = (kind, vx, vy, size, life, extra = {}) => {
            s.oceanVfx.push({ kind, x: vx, y: vy, size, age: 0, life, rotation: Math.random() * Math.PI * 2, ...extra });
          };
          if (isStage10 && (bossState === 'surfaced' || bossState === 'wave_cast') && e.maxHp > 0) {
            const hasHealBubble = (s.traps || []).some((x) => x.kind === 'heal_bubble');
            if (!hasHealBubble) {
              if (!e.sirenHealTriggered) {
                e.sirenHealTriggered = { 75: false, 50: false, 25: false };
              }
              const hpRatio = e.hp / e.maxHp;
              const hitThreshold = [75, 50, 25].find((pct) => hpRatio < pct / 100 && !e.sirenHealTriggered[pct]);
              if (hitThreshold !== undefined) {
                e.sirenHealTriggered[hitThreshold] = true;
                this._spawnMapTrap(s, 'heal_bubble', {
                  maxBubbles: 2,
                  lane: 0,
                  yOffset: -6,
                  stunSec: 3.0,
                  healPct: 0.05,
                  minHeal: 240,
                  label: '治愈双气泡 · 击破眩晕首领3秒！',
                });
                this._spawnMapTrap(s, 'heal_bubble', {
                  maxBubbles: 2,
                  lane: 1,
                  yOffset: 28,
                  stunSec: 3.0,
                  healPct: 0.05,
                  minHeal: 240,
                  quiet: true,
                });
                if (!s.bubbleVfx) s.bubbleVfx = [];
                s.bubbleVfx.push({ kind: 'ring', x: e.x, y: e.y, r: 18, maxR: 96, color: '#5eead4', lw: 4, life: 0.52, maxLife: 0.52 });
              }
            }
          }
          const spawnDiveMinions = (bx, by) => {
            const count = 3;
            const mHp = Math.max(100, Math.round(e.maxHp * 0.09));
            const spread = 46;
            for (let mi = 0; mi < count; mi++) {
              const offset = (mi - (count - 1) / 2) * spread;
              const mx = Math.max(ROAD_LEFT + 28, Math.min(ROAD_RIGHT - 28, bx + offset));
              const my = Math.min(BARRICADE_Y - 120, by + 18 + (mi % 2) * 20);
              const tpl = pickChapterMobTemplate(this.stage.mapId, mi % 2 === 0 ? 'agile' : 'primary', s.mobSeq++);
              const mobKind = tpl ? tpl.kind : mi % 2 === 0 ? 'jelly' : 'puffer';
              spawnOceanVfx('splash', mx, my + 8, 86, 0.56);
              s.enemies.push({
                id: s.nextId++,
                kind: mobKind,
                species: tpl ? tpl.species : 'agile',
                mobVariant: tpl ? tpl.variant : undefined,
                variantLabel: tpl ? tpl.label : undefined,
                lane: mx < WORLD_W * 0.5 ? 0 : 1,
                x: mx,
                y: my,
                radius: mobKind === 'crab' ? 21 : 18,
                hp: mHp,
                maxHp: mHp,
                speed: (isStage7 ? 74 : 66) * Math.min(1.25, this.stage.mobSpeedMult || 1),
                hitFlash: 0.25,
                wobbleOffset: Math.random() * 4,
                coinValue: 6,
                age: 0,
                nextActionAt: 0,
                vx: 0,
                stepDustTimer: 0.3,
              });
            }
          };

          if (bossState === 'stunned') {
            e.bossInvulnerable = false;
            e.diverSubmergeProgress = 0;
            e.stunTimer = Math.max(0, (e.stunTimer || 0) - dt);
            if (e.stunTimer <= 0) {
              const prev = e.preStunState;
              const safePrev =
                prev && prev !== 'stunned' && prev !== 'submerging' && prev !== 'submerged' && prev !== 'emerging'
                  ? prev
                  : 'surfaced';
              e.bossState = safePrev;
              e.bubbleStun = false;
              if (safePrev === 'surfaced' && (!e.diverTimer || e.diverTimer <= 0)) {
                e.diverTimer = 2.6;
              }
              this._addFloatingText(s, e.x, e.y - 44, '首领苏醒！', '#f472b6', 1.15);
            }
          } else if (bossState === 'entering') {
            e.bossInvulnerable = true;
            e.diverSubmergeProgress = 0;
            e.y += 145 * dt;
            if (e.y >= 166) {
              e.y = 166;
              e.bossState = 'surfaced';
              e.bossInvulnerable = false;
              e.diverTimer = 2.4;
              e.bossShotTimer = 0.85;
              spawnOceanVfx('vortex', e.x, e.y + 30, 140, 0.85);
            }
          } else if (bossState === 'surfaced') {
            e.bossInvulnerable = false;
            e.diverSubmergeProgress = 0;
            e.diverTimer -= dt;
            e.bossShotTimer = (e.bossShotTimer ?? 1.0) - dt;
            if (e.bossShotTimer <= 0) {
              e.bossShotTimer = isStage10 ? 2.9 : isStage7 ? 0.95 : 1.15;
              const muzzleX = e.x;
              const muzzleY = e.y + 20;
              const aimAng = Math.atan2(VEHICLE_Y - 8 - muzzleY, s.vehicleX - muzzleX);
              const speed = isStage10 ? 268 : isStage7 ? 265 : 242;
              const dmg = Math.round(isStage10 ? 120 : isStage7 ? 102 : 88);
              if (isStage10) {
                this._fireOceanSirenVolley(s, e, muzzleX, muzzleY, aimAng, speed, dmg);
              } else {
                const offsets = isStage7 ? [-0.18, 0, 0.18] : [-0.14, 0, 0.14];
                for (const off of offsets) {
                  const ang = aimAng + off;
                  s.enemyBullets.push({
                    id: s.nextId++,
                    x: muzzleX,
                    y: muzzleY,
                    vx: Math.cos(ang) * speed,
                    vy: Math.sin(ang) * speed,
                    radius: 10.5,
                    damage: dmg,
                    color: '#38bdf8',
                    coreColor: '#fef08a',
                    isOceanOrb: true,
                    chillShot: false,
                    age: 0,
                  });
                }
                spawnOceanVfx('vortex', muzzleX, muzzleY, 64, 0.34);
              }
            }
            if (e.diverTimer <= 0) {
              if ((e.diverCyclesDone || 0) >= 2) {
                e.bossState = 'wave_cast';
                e.diverTimer = 0.72;
                e.diverWaveTotal = this.stage.globalStage === 6 ? 1 : isStage10 ? 3 : 2;
                e.diverWavesLaunched = 0;
                e.diverWaveCooldown = 0;
                e.diverWaveSide = Math.random() < 0.5 ? 0 : 1;
                spawnOceanVfx('vortex', e.x, e.y + 28, 198, 1.35);
                this._addFloatingText(
                  s,
                  e.x,
                  e.y - 48,
                  this.stage.globalStage === 6
                    ? '怒涛巨浪 · 来袭！'
                    : isStage10
                      ? '三连巨浪 · 来袭！'
                      : '双连巨浪 · 几乎无法躲避！',
                  '#38bdf8',
                  1.22
                );
                s.screenShake = Math.max(s.screenShake || 0, 6);
              } else {
                e.bossState = 'submerge_warn';
                e.diverTimer = 0.85;
                e.diverPendingWaveReset = false;
                spawnOceanVfx('vortex', e.x, e.y + 30, 168, 1.75);
                this._addFloatingText(s, e.x, e.y - 46, '气泡翻涌 · 潜入深海！', '#7dd3fc', 1.15);
              }
            }
          } else if (bossState === 'submerge_warn') {
            e.bossInvulnerable = false;
            e.diverTimer -= dt;
            if (e.diverTimer <= 0) {
              e.bossState = 'submerging';
              e.bossInvulnerable = true;
              e.diverTimer = 0.72;
              e.diverSubmergeProgress = 0;
              spawnOceanVfx('splash', e.x, e.y + 18, 174, 0.78);
              spawnOceanVfx('vortex', e.x, e.y + 30, 172, 1.6);
            }
          } else if (bossState === 'submerging') {
            e.bossInvulnerable = true;
            e.diverTimer -= dt;
            e.diverSubmergeProgress = Math.max(0, Math.min(1, 1 - e.diverTimer / 0.72));
            if (e.diverTimer <= 0) {
              spawnDiveMinions(e.x, e.y + 18);
              e.bossState = 'submerged';
              e.bossInvulnerable = true;
              e.diverSubmergeProgress = 1;
              e.diverTimer = 5.0;
              e.diverEmergeMarked = false;
              this._addFloatingText(s, e.x, e.y - 10, '潜海隐匿 · 召唤海妖兵！', '#67e8f9', 1.12);
            }
          } else if (bossState === 'submerged') {
            e.bossInvulnerable = true;
            e.diverSubmergeProgress = 1;
            e.diverTimer -= dt;
            if (!e.diverEmergeMarked && e.diverTimer <= 1.25) {
              e.diverEmergeMarked = true;
              const rx = ROAD_LEFT + 66 + Math.random() * (ROAD_RIGHT - ROAD_LEFT - 132);
              const ry = 122 + Math.random() * 126;
              e.diverEmergeX = rx;
              e.diverEmergeY = ry;
              spawnOceanVfx('vortex', rx, ry + 30, 182, 2.35, { isEmergeTelegraph: true });
            }
            if (e.diverTimer <= 0) {
              e.x = e.diverEmergeX;
              e.y = e.diverEmergeY;
              e.bossState = 'emerging';
              e.bossInvulnerable = true;
              e.diverTimer = 1.05;
              e.diverSubmergeProgress = 1;
              spawnOceanVfx('splash', e.x, e.y + 18, 188, 0.92);
              spawnOceanVfx('vortex', e.x, e.y + 30, 168, 1.25);
              this._addFloatingText(s, e.x, e.y - 44, '破水而出 · 暂不可攻击', '#7dd3fc', 1.1);
            }
          } else if (bossState === 'emerging') {
            e.bossInvulnerable = true;
            e.diverTimer -= dt;
            e.diverSubmergeProgress = Math.max(0, Math.min(1, e.diverTimer / 1.05));
            if (e.diverTimer <= 0) {
              e.bossState = 'surfaced';
              e.bossInvulnerable = false;
              e.diverSubmergeProgress = 0;
              e.diverTimer = isStage7 ? 3.5 : 3.9;
              e.bossShotTimer = 0.65;
              if (e.diverPendingWaveReset) {
                e.diverCyclesDone = 0;
                e.diverPendingWaveReset = false;
              } else {
                e.diverCyclesDone = (e.diverCyclesDone || 0) + 1;
              }
            }
          } else if (bossState === 'wave_cast') {
            e.bossInvulnerable = false;
            e.diverSubmergeProgress = 0;
            if (e.diverWavesLaunched < e.diverWaveTotal) {
              e.diverTimer -= dt;
              if (e.diverTimer <= 0) {
                const roadW = ROAD_RIGHT - ROAD_LEFT;
                // 92% road width = tiny 26px gap on one edge (~95% dodge difficulty!)
                const waveW = Math.round(roadW * 0.92);
                const side = (e.diverWaveSide + e.diverWavesLaunched) % 2;
                const waveX = side === 0 ? ROAD_RIGHT - waveW / 2 : ROAD_LEFT + waveW / 2;
                s.tidalWaves.push({
                  id: s.nextId++,
                  x: waveX,
                  y: e.y + 24,
                  w: waveW,
                  h: 112,
                  vy: isStage10 ? 345 : isStage7 ? 335 : 295,
                  damage: Math.round(this.maxBarricadeHp * (isStage10 ? 0.2 : isStage7 ? 0.21 : 0.26)),
                  age: 0,
                  hitHero: false,
                });
                spawnOceanVfx('splash', e.x, e.y + 28, 176, 0.72);
                s.screenShake = Math.max(s.screenShake || 0, 8.5);
                soundFX.playExplosion?.(false) || soundFX.playDamage();
                e.diverWavesLaunched += 1;
                e.diverTimer = e.diverWavesLaunched < e.diverWaveTotal ? 1.18 : 0.65;
              }
            } else {
              e.diverTimer -= dt;
              if (e.diverTimer <= 0) {
                // Immediately dive again & spawn 9%-HP minions at bubble spot, resetting cycle!
                e.bossState = 'submerge_warn';
                e.diverTimer = 0.72;
                e.diverPendingWaveReset = true;
                spawnOceanVfx('vortex', e.x, e.y + 30, 168, 1.6);
                this._addFloatingText(s, e.x, e.y - 46, '再次潜海 · 召唤海妖兵！', '#7dd3fc', 1.15);
              }
            }
          }
        } else if (bossState === 'stunned') {
          e.stunTimer = Math.max(0, (e.stunTimer || 0) - dt);
          e.vx = 0;
          if (e.stunTimer <= 0) {
            e.bossState = e.preStunState && e.preStunState !== 'stunned' ? e.preStunState : 'patrol';
            e.bubbleStun = false;
            this._addFloatingText(
              s,
              e.x,
              e.y - 44,
              this.stage.globalStage === 10 ? '首领苏醒！' : '海妖苏醒！',
              '#f472b6',
              1.15
            );
          }
        } else if (bossState === 'sieging') {
          e.siegeElapsed = (e.siegeElapsed || 0) + dt;
          const se = e.siegeElapsed;
          const anchorY = e.siegeAnchorY !== undefined ? e.siegeAnchorY : (BARRICADE_Y - e.radius - 16);
          const strikesDone = e.siegeStrikesDone || 0;

          // Smooth automatic close-in surge from approach zone to barricade strike distance
          const approachT = Math.min(1, se / 0.65);
          const approachEase = 1 - Math.pow(1 - approachT, 2);
          const entryY = e.returnStartY !== undefined ? e.returnStartY : anchorY;
          const baseAnchorY = entryY + (anchorY - entryY) * approachEase;

          // 2 heavy strikes (第 1~5 关维持原规则；第 6~30 关按章节阶梯伤害并接入沙漏/荆棘减免)
          if (strikesDone === 0 && se >= 2.0) {
            e.siegeStrikesDone = 1;
            if (isChapter2Plus) {
              const strikeDmg =
                e.kind === 'boss' ? 190 + this.stage.mapId * 32 : 135 + this.stage.mapId * 22;
              if (this._damageBarricade(s, strikeDmg, '防线', false, '#fca5a5', 10.5)) return;
            } else {
              const strikeDmg = e.kind === 'boss' ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              this._spawnParticles(s, e.x, BARRICADE_Y - 2, '#ef4444', 18);
              this._spawnParticles(s, e.x, BARRICADE_Y - 4, '#fde047', 10);
              this._addFloatingText(s, e.x, BARRICADE_Y - 28, `防线 -${strikeDmg}`, '#fca5a5', 1.25);
              if (s.barricadeHp <= 0) {
                this._startPlayerDeathAnimation(s);
                return;
              }
            }
          } else if (strikesDone === 1 && se >= 5.6) {
            e.siegeStrikesDone = 2;
            if (isChapter2Plus) {
              const strikeDmg =
                e.kind === 'boss' ? 190 + this.stage.mapId * 32 : 135 + this.stage.mapId * 22;
              if (this._damageBarricade(s, strikeDmg, '防线', false, '#fca5a5', 10.5)) return;
            } else {
              const strikeDmg = e.kind === 'boss' ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              this._spawnParticles(s, e.x, BARRICADE_Y - 2, '#ef4444', 18);
              this._spawnParticles(s, e.x, BARRICADE_Y - 4, '#fde047', 10);
              this._addFloatingText(s, e.x, BARRICADE_Y - 28, `防线 -${strikeDmg}`, '#fca5a5', 1.25);
              if (s.barricadeHp <= 0) {
                this._startPlayerDeathAnimation(s);
                return;
              }
            }
          }

          let slamOffsetY = 0;
          if (se >= 1.3 && se < 2.0) {
            slamOffsetY = -14 * Math.sin(((se - 1.3) / 0.7) * Math.PI * 0.5);
          } else if (se >= 2.0 && se < 2.38) {
            slamOffsetY = 16 * (1 - (se - 2.0) / 0.38);
          } else if (se >= 4.9 && se < 5.6) {
            slamOffsetY = -14 * Math.sin(((se - 4.9) / 0.7) * Math.PI * 0.5);
          } else if (se >= 5.6 && se < 5.98) {
            slamOffsetY = 16 * (1 - (se - 5.6) / 0.38);
          }

          e.y = baseAnchorY + slamOffsetY;
          e.x += Math.sin(se * 3.4) * 14 * dt;
          e.x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, e.x));

          if (se >= 7.6) {
            e.bossState = 'returning';
            e.returnElapsed = 0;
            e.returnStartX = e.x;
            e.returnStartY = e.y;
            e.lane = e.lane === 0 ? 1 : 0;
            e.returnEndX =
              this.mapCfg.bossType === 'bee'
                ? WORLD_W / 2
                : e.lane === 0
                  ? LEFT_LANE_CENTER
                  : RIGHT_LANE_CENTER;
            e.returnEndY = 152;
            s.bossSummonTimer = Math.min(s.bossSummonTimer, 0.8);
            const returnCallout =
              this.mapCfg.bossType === 'bee'
                ? '蜂王振翅升空！'
                : this.mapCfg.bossType === 'puffer'
                  ? '喷流跃回上路！'
                  : '沙暴腾空归位！';
            this._addFloatingText(s, e.x, e.y - 44, returnCallout, '#7dd3fc', 1.15);
            this._spawnParticles(s, e.x, e.y + 18, trailColor, 18);
          }
        } else if (bossState === 'returning') {
          const returnDur = 1.65;
          e.returnElapsed = (e.returnElapsed || 0) + dt;
          const rawT = Math.min(1, e.returnElapsed / returnDur);
          const ease =
            rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
          const startX = e.returnStartX !== undefined ? e.returnStartX : e.x;
          const startY = e.returnStartY !== undefined ? e.returnStartY : e.y;
          const endX = e.returnEndX !== undefined ? e.returnEndX : WORLD_W / 2;
          const endY = e.returnEndY !== undefined ? e.returnEndY : 152;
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
              size: 4.4,
            });
          }

          if (rawT >= 1) {
            e.bossState = 'patrol';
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
            if (this.mapCfg.bossType === 'bee') {
              const desiredX =
                WORLD_W / 2 + Math.sin(t * 1.28) * (RIGHT_LANE_CENTER - WORLD_W / 2 + 8);
              e.x += (desiredX - e.x) * Math.min(1, dt * 4.2 * slowFactor);
              if (e.age < 10) {
                const desiredY = 160 + Math.sin(t * 2.4) * 38;
                e.y += (desiredY - e.y) * Math.min(1, dt * 3.4 * slowFactor);
              } else {
                e.y += (21 * dt + Math.sin(t * 2.2) * 12 * dt) * slowFactor;
              }
            } else if (this.mapCfg.bossType === 'puffer') {
              if (e.age >= e.nextActionAt) {
                e.nextActionAt = e.age + 4.2;
                e.lane = e.lane === 0 ? 1 : 0;
                this._spawnParticles(s, e.x, e.y + 22, '#67e8f9', 12);
              }
              const activeLaneCenter = (e.lane || 0) === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              const desiredX = activeLaneCenter + Math.sin(t * 2.0) * 14;
              e.x += (desiredX - e.x) * Math.min(1, dt * 3.4 * slowFactor);
              if (e.age < 10) {
                const desiredY = 166 + Math.sin(t * 1.05) * 36;
                e.y += (desiredY - e.y) * Math.min(1, dt * 2.8 * slowFactor);
              } else {
                e.y += (22 * dt + Math.cos(t * 1.8) * 10 * dt) * slowFactor;
              }
            } else {
              if (e.age >= e.nextActionAt) {
                e.nextActionAt = e.age + 4.0;
                this._spawnParticles(s, e.x, e.y + 18, '#fcd34d', 16);
                e.lane = e.lane === 0 ? 1 : 0;
                e.targetX = e.lane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
                this._addFloatingText(s, e.x, e.y - 42, '沙暴横移！', '#fde047', 1.15);
              }
              const laneCenter = (e.lane || 0) === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              const desiredX = (e.targetX !== undefined ? e.targetX : laneCenter) + Math.sin(t * 2.6) * 12;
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
            e.bossState = 'sieging';
            e.siegeElapsed = 0;
            e.siegeStrikesDone = 0;
            e.returnStartY = e.y;
            e.siegeAnchorY = BARRICADE_Y - e.radius - 16;
            this._addFloatingText(s, e.x, e.y - 44, '迫近强攻！', '#fb923c', 1.15);
            this._spawnParticles(s, e.x, e.y + e.radius * 0.5, '#fb923c', 14);
          }
        }
        e.vx = (e.x - prevX) / Math.max(0.001, dt);

        if ((e.bossState || 'patrol') === 'patrol') {
          e.stepDustTimer = (e.stepDustTimer !== undefined ? e.stepDustTimer : 0.35) - dt;
          if (e.stepDustTimer <= 0 && e.y > 40) {
            const isFlyingBeeDust = !isBeetle && this.mapCfg.bossType === 'bee';
            e.stepDustTimer = isFlyingBeeDust ? 0.24 : isBeetle ? 0.28 : 0.36;
            s.particles.push({
              x: e.x + (Math.random() - 0.5) * (isBeetle ? 34 : 26),
              y: e.y + (isFlyingBeeDust ? 38 : isBeetle ? 32 : 28),
              vx: -e.vx * 0.14 + (Math.random() - 0.5) * 14,
              vy: -8 - Math.random() * 12,
              life: 0.38,
              maxLife: 0.38,
              color: trailColor,
              size: isFlyingBeeDust ? 3.2 : 4.0,
            });
          }
        }
      } else {
        const prevX = e.x;
        const mobLane = e.lane !== undefined ? e.lane : (e.x < WORLD_W / 2 ? 0 : 1);
        const laneMin = mobLane === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
        const laneMax = mobLane === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;

        if ((e.spawnAnimTimer || 0) > 0 && e.spawnAnimDuration) {
          e.spawnAnimTimer = Math.max(0, (e.spawnAnimTimer || 0) - dt);
          const p = 1 - e.spawnAnimTimer / e.spawnAnimDuration;
          if (e.emergeFromGround) {
            // Continuous lively sandstone dust, rubble chips, and subtle tremors during the entire crawl
            const rimY = e.y + 30;
            e.emergeShakeTick = (e.emergeShakeTick !== undefined ? e.emergeShakeTick : 0.25) - dt;
            if (e.emergeShakeTick <= 0) {
              e.emergeShakeTick = p < 0.82 ? 0.34 : 0.5;
              s.screenShake = Math.max(s.screenShake, p < 0.16 ? 2.2 : 1.75);
            }
            if (Math.random() < (p < 0.88 ? 0.72 : 0.35)) {
              const side = Math.random() < 0.5 ? -1 : 1;
              const isChip = Math.random() < 0.26;
              s.particles.push({
                x: e.x + side * (8 + Math.random() * 34),
                y: rimY + (Math.random() - 0.5) * 10,
                vx: side * (16 + Math.random() * 38),
                vy: isChip ? -58 - Math.random() * 44 : -18 - Math.random() * 24,
                life: isChip ? 0.52 : 0.58,
                maxLife: isChip ? 0.52 : 0.58,
                color: isChip
                  ? Math.random() < 0.5
                    ? '#a68863'
                    : '#7b5838'
                  : Math.random() < 0.18
                    ? '#fde68a'
                    : '#f0dfbe',
                size: isChip ? 3.2 + Math.random() * 2.2 : 5 + Math.random() * 4.5,
              });
            }
            if (e.spawnAnimTimer <= 0) {
              s.screenShake = Math.max(s.screenShake, 4.5);
              this._spawnParticles(s, e.x, rimY - 2, '#f0dfbe', 14);
              this._spawnParticles(s, e.x, rimY - 4, '#a68863', 10);
              s.groundDustVfx.push({
                x: e.x,
                y: rimY,
                age: 0,
                life: 0.72,
                scale: 0.95,
                seed: Math.random() * 6.28,
              });
            }
          } else {
            const easeOut = 1 - Math.pow(1 - p, 2);
            const sx = e.spawnOriginX !== undefined ? e.spawnOriginX : e.x;
            const sy = e.spawnOriginY !== undefined ? e.spawnOriginY : e.y;
            const lx = e.spawnLandX !== undefined ? e.spawnLandX : e.x;
            const ly = e.spawnLandY !== undefined ? e.spawnLandY : e.y;
            e.x = sx + (lx - sx) * easeOut;
            e.y = sy + (ly - sy) * easeOut;
            if (e.spawnAnimTimer <= 0) {
              this._spawnParticles(s, e.x, e.y + 12, '#fde047', 6);
            }
          }
        } else if (e.isHedgehog && (e.hedgehogState === 'rebound' || e.hedgehogState === 'stunned')) {
          if (e.hedgehogState === 'rebound') {
            e.hedgehogReboundTimer = Math.max(0, (e.hedgehogReboundTimer || 0) - dt);
            const p = 1 - e.hedgehogReboundTimer / 0.42;
            const easeOut = 1 - Math.pow(1 - p, 2);
            e.y = e.hedgehogStartY + (e.hedgehogTargetY - e.hedgehogStartY) * easeOut;
            if (e.hedgehogReboundTimer <= 0) {
              e.hedgehogState = 'stunned';
              e.hedgehogStunTimer = 5.0;
              this._spawnParticles(s, e.x, e.y, '#fde047', 10);
              this._addFloatingText(s, e.x, e.y - 32, '撞晕 5 秒！', '#fde047', 1.12);
            }
          } else {
            e.hedgehogStunTimer = Math.max(0, (e.hedgehogStunTimer || 0) - dt);
            if (e.hedgehogStunTimer <= 0) {
              e.hedgehogState = 'normal';
              this._addFloatingText(s, e.x, e.y - 26, '恢复清醒', '#fdba74', 0.96);
            }
          }
        } else {
          // 钻地行为：周期性潜地 1.4 秒（免伤且加速）
          let burrowSpeedMult = 1;
          if (e.trait === 'burrower' && !e.isSplit) {
            const cycle = (e.age + e.wobbleOffset) % 5.2;
            const wasBurrowed = (e.burrowUntil || 0) > now;
            const isBurrowed = cycle >= 2.4 && cycle < 3.8;
            if (isBurrowed && !wasBurrowed) {
              e.burrowUntil = now + 1400;
              if (now - (e.traitAnnouncedAt || 0) > 900) {
                e.traitAnnouncedAt = now;
                this._addFloatingText(s, e.x, e.y - 12, '\u94BB\u5730\uFF01', '#a78bfa', 0.9);
              }
            } else if (!isBurrowed) {
              e.burrowUntil = 0;
            }
            burrowSpeedMult = (e.burrowUntil || 0) > now ? 1.9 : 1;
          }
          const hedgehogSpeedMult = e.isHedgehog && e.hedgehogState === 'enraged' ? 3.85 : 1;
          const speedBoostMult = e.speedBoostUntil && e.speedBoostUntil > now ? 1.28 : 1;
          e.y += e.speed * slowFactor * burrowSpeedMult * speedBoostMult * hedgehogSpeedMult * dt;
          if (e.isHedgehog && e.hedgehogState === 'enraged' && Math.random() < 0.42) {
            s.particles.push({
              x: e.x + (Math.random() - 0.5) * 18,
              y: e.y - 14,
              vx: (Math.random() - 0.5) * 26,
              vy: -38 - Math.random() * 28,
              life: 0.28,
              maxLife: 0.28,
              color: Math.random() < 0.5 ? '#ef4444' : '#fde047',
              size: 4.2,
            });
          }
          if (e.swooper) {
            e.x += Math.sin(e.age * 4.8 + e.wobbleOffset) * 58 * slowFactor * dt;
          } else if (e.kind === 'crab') {
            e.x += Math.sin(e.age * 3.4 + e.wobbleOffset) * 24 * slowFactor * dt;
          } else if (e.species === 'agile') {
            e.x += Math.sin(e.age * 4.4 + e.wobbleOffset) * 14 * slowFactor * dt;
          }

          if (e.healer && e.y > 40 && e.y < BARRICADE_Y - 60) {
            e.healTimer = (e.healTimer !== undefined ? e.healTimer : 2.5) - dt;
            if (e.healTimer <= 0) {
              e.healTimer = 3.6;
              let healedAny = false;
              let healedCount = 0;
              for (let hi = 0; hi < s.enemies.length && healedCount < 4; hi++) {
                const ally = s.enemies[hi];
                if (ally.id !== e.id && ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - e.x, ally.y - e.y) <= 125) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.12);
                  this._spawnParticles(s, ally.x, ally.y, '#4ade80', 4);
                  healedCount++;
                  healedAny = true;
                }
              }
              if (healedAny) {
                this._addFloatingText(s, e.x, e.y - 18, '治愈！', '#86efac', 0.9);
              }
            }
          }

          if (e.shooter && e.y >= 110 && e.y <= BARRICADE_Y - 110) {
            e.shotTimer = (e.shotTimer !== undefined ? e.shotTimer : 2.4) - dt * slowFactor;
            if (e.shotTimer <= 0) {
              e.shotTimer = 3.7;
              const ang = Math.atan2(VEHICLE_Y - 8 - e.y, s.vehicleX - e.x);
              const spd = 225;
              s.enemyBullets.push({
                id: s.nextId++,
                x: e.x,
                y: e.y + 10,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: 6.5,
                damage: Math.round(44 + this.stage.mapId * 14),
                color: e.bulletColor || '#38bdf8',
                coreColor: '#fef08a',
                chillShot: Boolean(e.chillShot),
                age: 0,
              });
              this._spawnParticles(s, e.x, e.y + 8, e.bulletColor || '#38bdf8', 5);
            }
          }

          for (let ci = 0; ci < s.crates.length; ci++) {
            const c = s.crates[ci];
            const halfW = c.w * 0.48;
            const halfH = c.h * 0.46;
            const cTop = c.y - halfH;
            const cBot = c.y + halfH;

            if (
              e.y < cBot &&
              cTop - e.y < e.radius + 52 &&
              Math.abs(e.x - c.x) < halfW + e.radius + 8
            ) {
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
              if (dist < 0.001) {
                e.y = cTop - e.radius;
              } else {
                const overlap = e.radius - dist;
                e.x += (dx / dist) * overlap;
                e.y += (dy / dist) * overlap;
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

          if (s.traps && s.traps.length > 0) {
            for (let ti = 0; ti < s.traps.length; ti++) {
              const tr = s.traps[ti];
              let box = null;
              if (tr.kind === 'desert_fire_brazier') {
                box = { x: tr.x, y: tr.y + 4, halfW: 28, halfH: 24 };
              } else if (tr.kind === 'tomb_solar_cannon') {
                box = { x: tr.x, y: tr.y + 4, halfW: 28, halfH: 26 };
              } else if (tr.kind === 'forest_venom_pod') {
                box = { x: tr.x, y: tr.y + 2, halfW: 24, halfH: 20 };
              } else if (tr.kind === 'ocean_depth_mine' && !tr.isPatrol) {
                box = { x: tr.x, y: tr.y + 2, halfW: 24, halfH: 20 };
              }
              if (box) {
                pushEnemyOutOfSolidObstacle(e, box, laneMin, laneMax, slowFactor, dt);
              }
            }
          }
        }

        e.x = Math.max(laneMin, Math.min(laneMax, e.x));
        e.vx = (e.x - prevX) / Math.max(0.001, dt);

        e.stepDustTimer = (e.stepDustTimer !== undefined ? e.stepDustTimer : 0.5) - dt;
        if (e.stepDustTimer <= 0 && e.y > 24 && e.y < BARRICADE_Y - 12 && (e.spawnAnimTimer || 0) <= 0) {
          e.stepDustTimer = e.species === 'agile' ? 0.55 : 0.72;
          const dustColor =
            this.mapCfg.bossType === 'puffer'
              ? 'rgba(186, 230, 253, 0.75)'
              : this.mapCfg.bossType === 'pharaoh'
                ? 'rgba(253, 230, 138, 0.72)'
                : 'rgba(217, 198, 152, 0.7)';
          s.particles.push({
            x: e.x + (Math.random() - 0.5) * 10,
            y: e.y + 18,
            vx: (Math.random() - 0.5) * 10,
            vy: -12,
            life: 0.32,
            maxLife: 0.32,
            color: dustColor,
            size: 2.6,
          });
        }
      }

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 8);

      if (!isBossUnit && e.y + e.radius >= BARRICADE_Y) {
        if (e.isHedgehog && (e.hedgehogState === 'normal' || e.hedgehogState === 'enraged')) {
          const ramDmg = Math.min(
            Math.round(s.maxBarricadeHp * 0.22),
            Math.round(
              (e.hedgehogState === 'enraged' ? 145 : 95) *
                Math.sqrt(Math.max(1, this.stage.mobHpMult)) *
                (1 + this.stage.mapId * 0.14)
            )
          );
          e.y = BARRICADE_Y - e.radius - 4;
          e.hedgehogState = 'rebound';
          e.hedgehogReboundTimer = 0.42;
          e.hedgehogStartY = e.y;
          e.hedgehogTargetY = Math.max(185, e.y - 175);
          s.screenShake = Math.max(s.screenShake || 0, 12);
          this._spawnParticles(s, e.x, BARRICADE_Y, '#fbbf24', 18);
          this._spawnParticles(s, e.x, BARRICADE_Y, '#ef4444', 12);
          if (this._damageBarricade(s, ramDmg, '刺猬冲撞', false, '#fb923c', 12)) {
            return;
          }
          continue;
        }
        const isExploder = e.trait === 'exploder' && !e.isSplit;
        s.enemies.splice(i, 1);
        if (isChapter2Plus) {
          const isHeavy = e.kind === 'crab' || isExploder;
          const rawLeak = Math.min(
            Math.round(s.maxBarricadeHp * (isHeavy ? 0.24 : 0.14)),
            Math.round(
              (isHeavy ? 120 : 60) *
                Math.sqrt(Math.max(1, this.stage.mobHpMult)) *
                (1 + this.stage.mapId * 0.18)
            )
          );
          if (
            this._damageBarricade(
              s,
              rawLeak,
              isExploder ? '自爆' : '防线',
              false,
              isExploder ? '#fdba74' : '#fca5a5',
              isExploder ? 12 : 8
            )
          ) {
            return;
          }
        } else {
          const dmg =
            e.kind === 'crab'
              ? Math.round(120 * this.stage.mobHpMult)
              : isExploder
                ? Math.round(120 * this.stage.mobHpMult)
                : Math.round(60 * this.stage.mobHpMult);
          s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
          s.screenShake = isExploder ? 12 : 8;
          soundFX.playDamage();
          this._spawnParticles(s, e.x, BARRICADE_Y, isExploder ? '#fb923c' : '#ef4444', isExploder ? 20 : 12);
          this._addFloatingText(s, e.x, BARRICADE_Y - 22, isExploder ? `自爆 -${dmg}` : `防线 -${dmg}`, isExploder ? '#fdba74' : '#fca5a5', 1.15);

          if (s.barricadeHp <= 0) {
            this._startPlayerDeathAnimation(s);
            return;
          }
        }
      }
    }

    // Soft mob-to-mob separation
    for (let i = 0; i < s.enemies.length; i++) {
      const a = s.enemies[i];
      if (a.kind === 'boss' || a.kind === 'miniboss' || (a.spawnAnimTimer || 0) > 0) continue;
      for (let j = i + 1; j < s.enemies.length; j++) {
        const b = s.enemies[j];
        if (b.kind === 'boss' || b.kind === 'miniboss' || (b.spawnAnimTimer || 0) > 0) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = (a.radius + b.radius) * 0.92;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const push = (minDist - dist) * 0.42;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;

          const laneA = a.lane !== undefined ? a.lane : (a.x < WORLD_W / 2 ? 0 : 1);
          const minA = laneA === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
          const maxA = laneA === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
          a.x = Math.max(minA, Math.min(maxA, a.x));

          const laneB = b.lane !== undefined ? b.lane : (b.x < WORLD_W / 2 ? 0 : 1);
          const minB = laneB === 0 ? ROAD_LEFT + 22 : WORLD_W / 2 + DIVIDER_HALF + 18;
          const maxB = laneB === 0 ? WORLD_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
          b.x = Math.max(minB, Math.min(maxB, b.x));
        }
      }
    }

    // Move crates - front crates move first; cage and other crates are solid blockers
    const villagerCrateBlocker = getBossVillagerSolidObstacle(s.bossVillager);
    const orderedCrates = s.crates.slice().sort((a, b) => b.y - a.y);
    for (const c of orderedCrates) {
      if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt * 8);

      const nextY = c.y + c.speed * dt;
      let stopY = Infinity;

      if (
        villagerCrateBlocker &&
        c.y < villagerCrateBlocker.y &&
        Math.abs(c.x - villagerCrateBlocker.x) < c.w * 0.36 + villagerCrateBlocker.halfW
      ) {
        const blockerTop = villagerCrateBlocker.y - villagerCrateBlocker.halfH;
        stopY = Math.min(stopY, blockerTop - c.h / 2 - 2);
      }

      for (const other of orderedCrates) {
        if (other === c || other.y <= c.y) continue;
        if (Math.abs(c.x - other.x) >= (c.w + other.w) * 0.5 - 4) continue;
        stopY = Math.min(stopY, other.y - (c.h + other.h) * 0.5 - 2);
      }

      // 容差 1px：到站后保持在精确停止点，不再出现“前进一步又被拉回”的抖动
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
    if (Array.isArray(s.bubbleVfx) && s.bubbleVfx.length > 0) {
      s.bubbleVfx = s.bubbleVfx.filter((fx) => {
        fx.life -= dt;
        if (fx.kind === 'droplet') {
          fx.x += fx.vx * dt;
          fx.y += fx.vy * dt;
          fx.vx *= 0.94;
          fx.vy *= 0.94;
        }
        return fx.life > 0;
      });
    }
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

    s.paused = this.paused || (this.endResult !== null && !s.endingAnim);

    if (!s.paused && !s.ended && this.bgReady) {
      this.simNowMs += dt * 1000;
      if (s.endingAnim) {
        this._updateEndingAnimation(s, dt);
      } else {
        this._updateSimulation(s, dt);
      }
    }

    this.hudTick += dt;
    if (this.hudTick > 0.12) {
      this.hudTick = 0;
      let pct;
      if (s.bossDefeated) {
        pct = 100;
      } else if (this.mode === 'altar_trial') {
        const b = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
        pct = b
          ? Math.min(99, Math.max(0, Math.round((1 - b.hp / Math.max(1, b.maxHp)) * 100)))
          : 0;
      } else {
        pct = Math.min(99, Math.round((s.elapsed / s.totalDuration) * 100));
      }
      this.progressPct = pct;
      this.barricadeHp = Math.max(0, Math.round(s.barricadeHp));
      this.coinsEarned = s.coins;
      this.overdriveSec = Math.max(0, Math.ceil((s.overdriveUntil - this.simNowMs) / 1000));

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
        perHero: deltaByHero,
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
        dps: Math.round((windowPerHero[id] || 0) / windowSpan),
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
}

export {
  BattleArena
};
