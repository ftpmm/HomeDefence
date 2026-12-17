import { HEROES, getHeroClassForDefaultWeapon, getWeaponDamageAtLevel, isDefaultHeroWeapon } from "../data/gameData";
import { soundFX } from "../utils/sound";

const WORLD_W = 420;
const WORLD_H = 780;
const ROAD_LEFT = 46;
const ROAD_RIGHT = 374;
const DIVIDER_HALF = 11;
const LEFT_LANE_CENTER = ROAD_LEFT + (WORLD_W / 2 - DIVIDER_HALF - ROAD_LEFT) / 2;
const RIGHT_LANE_CENTER = WORLD_W / 2 + DIVIDER_HALF + (ROAD_RIGHT - (WORLD_W / 2 + DIVIDER_HALF)) / 2;
const VEHICLE_Y = 656;
const BARRICADE_Y = 618;

const SLOT_OFFSETS = [
  { dx: 0, dy: -22 },
  { dx: 10, dy: -16 },
  { dx: -10, dy: 6 },
  { dx: 10, dy: 6 },
];

function fireHeroWeapon(ctxObj, heroId, slotIdx) {
  const { s, save, now, applyEnemyHit, applyCrateHit, applyTrapHit, spawnParticles } = ctxObj;
  const cfg = HEROES[heroId];
  if (!cfg) return;
  const activeHeroClass = save.activeHeroClass || 'gun';
  const ownerHeroClass = isDefaultHeroWeapon(heroId)
    ? getHeroClassForDefaultWeapon(heroId) || activeHeroClass
    : null;
  const lv = ownerHeroClass
    ? (save.heroCharacterLevels && save.heroCharacterLevels[ownerHeroClass]) || 1
    : (save.heroLevels && save.heroLevels[heroId]) || 1;
  const btRank = ownerHeroClass
    ? (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[ownerHeroClass]) || 0
    : (save.weaponBreakthroughs && save.weaponBreakthroughs[heroId]) || 0;
  const affixFx = s.affixFx || {};
  const origin = SLOT_OFFSETS[slotIdx] || SLOT_OFFSETS[0];
  const baseX = s.vehicleX + origin.dx;
  const baseY = VEHICLE_Y + origin.dy - 18;
  const lowHpBonus = affixFx.lowHpDamageBonus > 0 && s.barricadeHp <= s.maxBarricadeHp * 0.65
    ? 1 + affixFx.lowHpDamageBonus
    : 1;
  const heroBaseDmg = getWeaponDamageAtLevel(heroId, lv, btRank) * s.modifiers.damageMult * lowHpBonus;
  const extraTurretStreams = slotIdx === 0 ? Math.min(3, s.modifiers.extraStreams) : 0;
  const projSpeed = cfg.projectileSpeed * (affixFx.projSpeedMult || 1);

  const makeBullet = (overrides) => {
    const critChance = Math.min(
      0.9,
      s.modifiers.critChance + (heroId === 'cleaver' ? 0.35 + (lv - 1) * 0.03 : 0)
    );
    const isCrit = Math.random() < critChance;
    const critMult =
      heroId === 'cleaver'
        ? s.modifiers.critDamageMult + 0.45
        : s.modifiers.critDamageMult;
    const dmg = (overrides.damage !== undefined ? overrides.damage : heroBaseDmg) * (isCrit ? critMult : 1);
    s.bullets.push({
      id: s.nextId++,
      damage: dmg,
      heroId,
      pierceLeft: s.modifiers.pierceCount,
      isCrit,
      hitIds: new Set(),
      behavior: 'normal',
      radius: 6,
      spin: 0,
      ...overrides,
    });
  };

  switch (heroId) {
    case 'bullet': {
      const streams = 1 + extraTurretStreams;
      for (let i = 0; i < streams; i++) {
        const ox = (i - (streams - 1) / 2) * 14;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          behavior: 'normal',
          radius: 6,
        });
      }
      break;
    }

    case 'windarrow': {
      const arrowCount =
        1 + Math.floor((lv - 1) / 4) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      const arrowPierce = 1 + Math.floor(lv / 4) + s.modifiers.pierceCount;
      for (let i = 0; i < arrowCount; i++) {
        const ox = (i - (arrowCount - 1) / 2) * 14;
        const spreadVx = (i - (arrowCount - 1) / 2) * 32;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: spreadVx,
          vy: -projSpeed,
          pierceLeft: arrowPierce,
          behavior: 'windarrow',
          radius: 7,
        });
      }
      break;
    }

    case 'wukong': {
      if (s.cudgels.length > 0) break;
      const nearest = s.enemies
        .filter((e) => e.y > 40 && e.y < BARRICADE_Y - 40)
        .sort((a, b) => b.y - a.y)[0];
      const targetX = nearest
        ? Math.max(ROAD_LEFT + 36, Math.min(ROAD_RIGHT - 36, nearest.x))
        : Math.max(ROAD_LEFT + 44, Math.min(ROAD_RIGHT - 44, baseX));
      const targetY = nearest
        ? Math.max(110, Math.min(440, nearest.y))
        : 240 + Math.random() * 90;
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
        spin: 0,
      });
      break;
    }

    case 'needle': {
      const needleCount =
        1 + Math.floor((lv - 1) / 2) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      const needlePierce = 2 + Math.floor(lv / 2) + s.modifiers.pierceCount;
      for (let i = 0; i < needleCount; i++) {
        const ox = (i - (needleCount - 1) / 2) * 12;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: (i - (needleCount - 1) / 2) * 18,
          vy: -projSpeed,
          pierceLeft: needlePierce,
          behavior: 'needle',
          radius: 6,
        });
      }
      break;
    }

    case 'caishen': {
      const ingots = 3 + Math.floor((lv - 1) / 3) + extraTurretStreams;
      for (let i = 0; i < ingots; i++) {
        const angleOffset = (i - (ingots - 1) / 2) * 0.16;
        makeBullet({
          x: baseX,
          y: baseY,
          vx: Math.sin(angleOffset) * projSpeed,
          vy: -Math.cos(angleOffset) * projSpeed,
          pierceLeft: 0 + s.modifiers.pierceCount,
          behavior: 'caishen',
          radius: 8,
          coinDropChance: 0.22 + (lv - 1) * 0.02,
        });
      }
      break;
    }

    case 'sword': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 18;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: ox * 2.5,
          vy: -projSpeed,
          homeSpeed: projSpeed,
          pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
          behavior: 'sword',
          radius: 7,
        });
      }
      break;
    }

    case 'icepalm': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 38;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 4 + lv + s.modifiers.pierceCount,
          behavior: 'icepalm',
          radius: 24 + Math.min(10, (lv - 1) * 2),
          slowSec: 2.4 + (lv - 1) * 0.2,
        });
      }
      break;
    }

    case 'wheel': {
      const count = 1 + Math.floor((lv - 1) / 4);
      for (let i = 0; i < count; i++) {
        const dir = i % 2 === 0 ? (Math.random() < 0.5 ? -1 : 1) : -1;
        makeBullet({
          x: baseX,
          y: baseY,
          vx: dir * (220 + i * 40),
          vy: -projSpeed * 0.85,
          pierceLeft: 6 + lv + s.modifiers.pierceCount,
          bouncesLeft: 3 + Math.floor(lv / 2),
          behavior: 'wheel',
          radius: 13,
        });
      }
      break;
    }

    case 'boomerang': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const vx = (i - (count - 1) / 2) * 70;
        makeBullet({
          x: baseX,
          y: baseY,
          vx,
          vy: -projSpeed,
          pierceLeft: 10 + lv + s.modifiers.pierceCount,
          behavior: 'boomerang',
          radius: 13,
          traveled: 0,
          maxDist: 430 + Math.min(90, (lv - 1) * 15),
          returning: false,
        });
      }
      break;
    }

    case 'cleaver': {
      const count = 1 + extraTurretStreams;
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 18;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 1 + s.modifiers.pierceCount,
          behavior: 'cleaver',
          radius: 12,
          knockback: 10,
        });
      }
      break;
    }

    case 'droplet': {
      const count = 1 + extraTurretStreams;
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 14;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: s.modifiers.pierceCount,
          behavior: 'droplet',
          radius: 8,
          splitCount: 4 + Math.floor((lv - 1) / 2),
        });
      }
      break;
    }

    case 'fist': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 20;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 1 + s.modifiers.pierceCount,
          behavior: 'fist',
          radius: 14,
          knockback: 34 + Math.min(20, (lv - 1) * 3),
        });
      }
      break;
    }

    case 'capsule': {
      makeBullet({
        x: baseX,
        y: baseY,
        vx: (Math.random() - 0.5) * 35,
        vy: -projSpeed,
        pierceLeft: 0,
        behavior: 'capsule',
        radius: 9,
      });
      break;
    }

    case 'plug': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 14;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 0,
          behavior: 'plug',
          radius: 8,
          chainCount: 3 + Math.floor((lv - 1) / 2),
        });
      }
      break;
    }

    case 'wanbing': {
      const streams = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
      for (let i = 0; i < streams; i++) {
        const spread = (i - (streams - 1) / 2) * 0.085;
        makeBullet({
          x: baseX + (i - (streams - 1) / 2) * 8,
          y: baseY,
          vx: Math.sin(spread) * projSpeed,
          vy: -Math.cos(spread) * projSpeed,
          pierceLeft: 3 + Math.floor(lv / 2) + s.modifiers.pierceCount,
          behavior: 'wanbing',
          radius: 7,
        });
      }
      break;
    }

    case 'relic': {
      const target = [...s.enemies]
        .filter((e) => e.y >= 36 && e.y <= BARRICADE_Y)
        .sort((a, b) => b.hp - a.hp)[0];
      if (target) {
        const idx = s.enemies.findIndex((e) => e.id === target.id);
        const pctDmg = Math.min(heroBaseDmg * 3.2, target.maxHp * (0.04 + (lv - 1) * 0.005));
        const totalDmg = heroBaseDmg + pctDmg;
        s.judgements.push({
          x: target.x,
          y: target.y,
          life: 0.42,
          maxLife: 0.42,
        });
        spawnParticles(s, target.x, target.y, '#60a5fa', 12);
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

    case 'vine': {
      const radius = 128 + Math.min(45, (lv - 1) * 7);
      const sweepY = Math.max(220, VEHICLE_Y - 135);
      s.slashes.push({
        kind: 'vine',
        x: baseX,
        y: sweepY,
        radius,
        life: 0.34,
        maxLife: 0.34,
      });
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        const dx = e.x - baseX;
        const dy = e.y - sweepY;
        if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
          const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
            knockback: 26,
            slowSec: 2.5,
            slowMult: 0.55,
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
      if (applyTrapHit && s.traps) {
        for (let ti = s.traps.length - 1; ti >= 0; ti--) {
          const tr = s.traps[ti];
          if (!tr.destructible) continue;
          if (Math.abs(tr.x - baseX) <= radius && Math.abs(tr.y - sweepY) <= 85) {
            applyTrapHit(ti, heroBaseDmg, heroId);
          }
        }
      }
      break;
    }

    case 'dragon': {
      const radius = 148 + Math.min(50, (lv - 1) * 8);
      const sweepY = Math.max(180, VEHICLE_Y - 170);
      s.slashes.push({
        kind: 'dragon',
        x: baseX,
        y: sweepY,
        radius,
        life: 0.36,
        maxLife: 0.36,
      });
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        const dx = e.x - baseX;
        const dy = e.y - sweepY;
        if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
          const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
            burnDps: heroBaseDmg * 0.45,
            burnSec: 2.6,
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
      if (applyTrapHit && s.traps) {
        for (let ti = s.traps.length - 1; ti >= 0; ti--) {
          const tr = s.traps[ti];
          if (!tr.destructible) continue;
          if (Math.abs(tr.x - baseX) <= radius && Math.abs(tr.y - sweepY) <= 105) {
            applyTrapHit(ti, heroBaseDmg, heroId);
          }
        }
      }
      break;
    }

    case 'luckycat': {
      const count = 1 + extraTurretStreams;
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 14;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: s.modifiers.pierceCount,
          behavior: 'luckycat',
          radius: 10,
        });
      }
      break;
    }

    case 'poop': {
      makeBullet({
        x: baseX,
        y: baseY,
        vx: (Math.random() - 0.5) * 30,
        vy: -projSpeed,
        pierceLeft: 0,
        behavior: 'poop',
        radius: 9,
        slowSec: 2.2,
        slowMult: 0.65,
      });
      break;
    }

    case 'fireman': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 16;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: (i - (count - 1) / 2) * 28,
          vy: -projSpeed,
          pierceLeft: 1 + s.modifiers.pierceCount,
          behavior: 'fireman',
          radius: 10,
          burnDps: heroBaseDmg * (0.42 + (lv - 1) * 0.06),
          burnSec: 2.6 + (lv - 1) * 0.25,
        });
      }
      break;
    }

    case 'pea': {
      const count = 2 + Math.floor((lv - 1) / 2) + extraTurretStreams;
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 10;
        makeBullet({
          x: baseX + ox,
          y: baseY - (i % 2) * 8,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: s.modifiers.pierceCount,
          behavior: 'pea',
          radius: 6.5,
        });
      }
      break;
    }

    case 'sausage': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 16;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 2 + Math.floor(lv / 2) + s.modifiers.pierceCount,
          behavior: 'sausage',
          radius: 10,
          knockback: 18 + Math.min(14, (lv - 1) * 2),
        });
      }
      break;
    }

    case 'laserbeam': {
      const halfW = 14 + Math.min(12, (lv - 1) * 2);
      const range = baseY + (s.topOverflow || 0) + 20;
      s.beams.push({
        kind: 'laser',
        x: baseX,
        y: baseY,
        range,
        halfAngle: 0,
        width: halfW * 2,
        life: 0.22,
        maxLife: 0.22,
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
      if (applyTrapHit && s.traps) {
        for (let ti = s.traps.length - 1; ti >= 0; ti--) {
          const tr = s.traps[ti];
          if (!tr.destructible) continue;
          if (tr.y < baseY && Math.abs(tr.x - baseX) <= halfW + (tr.radius || 22)) {
            applyTrapHit(ti, heroBaseDmg, heroId);
          }
        }
      }
      break;
    }

    case 'fan': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 34;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 6 + lv + s.modifiers.pierceCount,
          behavior: 'fan',
          radius: 26 + Math.min(14, (lv - 1) * 2),
          knockback: 26 + Math.min(16, (lv - 1) * 2.5),
          slowSec: 1.4,
          slowMult: 0.72,
        });
      }
      break;
    }

    case 'icicle': {
      const count = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.14;
        makeBullet({
          x: baseX,
          y: baseY,
          vx: Math.sin(spread) * projSpeed,
          vy: -Math.cos(spread) * projSpeed,
          pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
          behavior: 'icicle',
          radius: 7,
          slowSec: 2.2 + (lv - 1) * 0.2,
          slowMult: 0.55,
        });
      }
      break;
    }

    case 'tornado': {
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
        spin: 0,
      });
      break;
    }

    case 'icetea': {
      makeBullet({
        x: baseX,
        y: baseY,
        vx: (Math.random() - 0.5) * 24,
        vy: -projSpeed,
        pierceLeft: 0,
        behavior: 'icetea',
        radius: 10,
        slowSec: 3.2,
        slowMult: 0.5,
      });
      break;
    }

    case 'paperplane': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        makeBullet({
          x: baseX + (i - (count - 1) / 2) * 18,
          y: baseY,
          vx: (i % 2 === 0 ? 1 : -1) * 90,
          vy: -projSpeed,
          pierceLeft: 4 + Math.floor(lv / 2) + s.modifiers.pierceCount,
          behavior: 'paperplane',
          radius: 9,
          age: 0,
          wavePhase: i * Math.PI,
        });
      }
      break;
    }

    case 'battery': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        makeBullet({
          x: baseX + (i - (count - 1) / 2) * 16,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 0,
          behavior: 'battery',
          radius: 9,
        });
      }
      break;
    }

    case 'banana': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const vx = (i - (count - 1) / 2) * 85 + (i % 2 === 0 ? 45 : -45);
        makeBullet({
          x: baseX,
          y: baseY,
          vx,
          vy: -projSpeed,
          pierceLeft: 8 + lv + s.modifiers.pierceCount,
          behavior: 'banana',
          radius: 12,
          traveled: 0,
          maxDist: 410 + Math.min(80, (lv - 1) * 14),
          returning: false,
          slowSec: 1.6,
          slowMult: 0.65,
        });
      }
      break;
    }

    case 'tianlong': {
      const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        makeBullet({
          x: baseX + (i - (count - 1) / 2) * 32,
          y: baseY,
          vx: 0,
          vy: -projSpeed,
          pierceLeft: 12 + lv * 2 + s.modifiers.pierceCount,
          behavior: 'tianlong',
          radius: 22 + Math.min(10, (lv - 1) * 2),
          knockback: 14,
        });
      }
      break;
    }

    case 'basketball': {
      const count = 1 + Math.floor((lv - 1) / 4) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const dir = i % 2 === 0 ? (Math.random() < 0.5 ? -1 : 1) : -1;
        makeBullet({
          x: baseX,
          y: baseY,
          vx: dir * (210 + i * 35),
          vy: -projSpeed * 0.9,
          pierceLeft: 5 + lv + s.modifiers.pierceCount,
          bouncesLeft: 4 + Math.floor(lv / 2),
          behavior: 'basketball',
          radius: 11,
        });
      }
      break;
    }

    case 'monstereye': {
      const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
      for (let i = 0; i < count; i++) {
        const ox = (i - (count - 1) / 2) * 18;
        makeBullet({
          x: baseX + ox,
          y: baseY,
          vx: ox * 2.5,
          vy: -projSpeed,
          homeSpeed: projSpeed,
          pierceLeft: 0,
          behavior: 'monstereye',
          radius: 10,
        });
      }
      break;
    }

    case 'trieye': {
      const angles = [-0.26, 0, 0.26];
      angles.forEach((ang) => {
        makeBullet({
          x: baseX,
          y: baseY,
          vx: Math.sin(ang) * projSpeed,
          vy: -Math.cos(ang) * projSpeed,
          pierceLeft: 3 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
          behavior: 'trieye',
          radius: 8,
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
        behavior: 'normal',
        radius: 6,
      });
      break;
    }
  }

  if (
    s.modifiers.spreadShot &&
    slotIdx === 0 &&
    heroId !== 'wukong' &&
    heroId !== 'laserbeam' &&
    heroId !== 'tornado' &&
    heroId !== 'relic' &&
    heroId !== 'vine' &&
    heroId !== 'dragon'
  ) {
    [-115, 115].forEach((vx) => {
      makeBullet({
        x: baseX,
        y: baseY,
        vx,
        vy: -projSpeed * 0.92,
        damage: heroBaseDmg * 0.72,
        pierceLeft: s.modifiers.pierceCount,
        behavior: 'normal',
        radius: 5.5,
      });
    });
  }

  return false;
}

function updateBulletsAndEffects(ctxObj, dt) {
  const { s, save, applyEnemyHit, applyCrateHit, applyTrapHit, addFloatingText, spawnParticles } = ctxObj;
  const survivingBullets = [];
  const spawnedSplitBullets = [];

  for (let bi = 0; bi < s.bullets.length; bi++) {
    const b = s.bullets[bi];
    b.spin += dt * 14;

    if (b.behavior === 'sword' || b.behavior === 'monstereye') {
      const spd = b.homeSpeed || Math.hypot(b.vx, b.vy) || 680;
      b.age = (b.age || 0) + dt;

      // 选最近的未命中敌人；原实现取「第一个未命中」，目标忽前忽后导致追踪速度被反复抵消
      let target = null;
      let bestD2 = Infinity;
      for (const e of s.enemies) {
        if (b.hitIds.has(e.id) || e.y < 20) continue;
        const d2 = (e.x - b.x) ** 2 + (e.y - b.y) ** 2;
        if (d2 < bestD2) {
          bestD2 = d2;
          target = e;
        }
      }

      if (target) {
        const dx = target.x - b.x;
        const dy = target.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        const desiredVx = (dx / dist) * spd;
        const desiredVy = (dy / dist) * spd;
        const steer = Math.min(1, dt * 8.5);
        b.vx += (desiredVx - b.vx) * steer;
        b.vy += (desiredVy - b.vy) * steer;
      } else {
        // 无可追目标（全部命中或清场）：平滑转向正上方，自然飞出边界
        b.vx += (0 - b.vx) * Math.min(1, dt * 4);
        if (b.vy > -spd * 0.4) b.vy = -spd * 0.4;
      }

      // 关键：插值会缩短速度向量（反向追踪时每帧约 ×0.72），必须归一化回恒定速率，
      // 否则飞剑十几帧内速度衰减到个位数，看起来像停在原地且永不飞出边界。
      const curSpd = Math.hypot(b.vx, b.vy);
      if (curSpd > 0.001) {
        b.vx = (b.vx / curSpd) * spd;
        b.vy = (b.vy / curSpd) * spd;
      } else {
        b.vx = 0;
        b.vy = -spd;
      }

      // 寿命兜底：追踪弹最多存活 3.2 秒，杜绝任何情况下的永久滞留
      if (b.age > 3.2) continue;
    }

    if (b.behavior === 'paperplane') {
      b.age = (b.age || 0) + dt;
      b.vx = Math.sin((b.age || 0) * 9 + (b.wavePhase || 0)) * 220;
    }

    if (b.behavior === 'boomerang' || b.behavior === 'banana') {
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
        b.vx = (dx / dist) * spd;
        b.vy = (dy / dist) * spd;
      }
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if ((b.behavior === 'wheel' || b.behavior === 'basketball') && (b.bouncesLeft || 0) > 0) {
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
    if (
      b.y < topLimit ||
      b.y > botLimit ||
      b.x < ROAD_LEFT - 16 ||
      b.x > ROAD_RIGHT + 16
    ) {
      continue;
    }

    let consumed = false;

    for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
      const e = s.enemies[ei];
      if (b.hitIds.has(e.id)) continue;
      const isBossUnit = e.kind === 'boss' || e.kind === 'miniboss';
      if (isBossUnit && e.y < 36) continue;
      const dx = b.x - e.x;
      const dy = b.y - e.y;
      const hitRad = e.radius + b.radius;
      if (dx * dx + dy * dy <= hitRad * hitRad) {
        b.hitIds.add(e.id);
        const res = applyEnemyHit(ei, b.damage, b.heroId, b.isCrit, {
          knockback: b.knockback,
          slowSec: b.slowSec,
          slowMult: b.slowMult !== undefined ? b.slowMult : 0.62,
          burnDps: b.burnDps,
          burnSec: b.burnSec,
        });
        if (res.bossDefeated) return true;

        if (b.coinDropChance && Math.random() < b.coinDropChance) {
          s.coins += 2;
          addFloatingText(s, e.x, e.y - 10, '+2 金币', '#facc15', 0.95);
        }

        if (b.behavior === 'droplet') {
          const splitCount = b.splitCount || 4;
          for (let si = 0; si < splitCount; si++) {
            const ang = (si / splitCount) * Math.PI * 2 + Math.PI / 4;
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
              hitIds: new Set([e.id]),
              behavior: 'droplet_mini',
              radius: 4.5,
              spin: 0,
              slowSec: 1.0,
            });
          }
          spawnParticles(s, b.x, b.y, '#38bdf8', 6);
        }

        if (b.behavior === 'capsule' || b.behavior === 'poop' || b.behavior === 'icetea') {
          const pKind = b.behavior === 'poop' ? 'poop' : b.behavior === 'icetea' ? 'icetea' : 'acid';
          const lv = (save.heroLevels && save.heroLevels[pKind === 'icetea' ? 'icetea' : pKind === 'poop' ? 'poop' : 'capsule']) || 1;
          const pRadius =
            pKind === 'icetea'
              ? 72 + (lv - 1) * 6
              : pKind === 'poop'
                ? 46 + (lv - 1) * 4
                : 44 + (lv - 1) * 4;
          const pLife = pKind === 'icetea' ? 3.8 : pKind === 'poop' ? 3.0 : 3.1;
          s.puddles.push({
            id: s.nextId++,
            kind: pKind,
            x: b.x,
            y: b.y,
            radius: pRadius,
            damage: b.damage * (pKind === 'icetea' ? 0.36 : 0.42),
            heroId: b.heroId,
            life: pLife,
            maxLife: pLife,
            tickTimer: 0.1,
            slowMult: pKind === 'icetea' ? 0.5 : pKind === 'poop' ? 0.65 : undefined,
          });
          spawnParticles(
            s,
            b.x,
            b.y,
            pKind === 'icetea' ? '#38bdf8' : pKind === 'poop' ? '#92400e' : '#4ade80',
            10
          );
        }

        if (b.behavior === 'battery') {
          const empRad = 68 + (((save.heroLevels && save.heroLevels.battery) || 1) - 1) * 6;
          s.slashes.push({ kind: 'battery', x: b.x, y: b.y, radius: empRad, life: 0.24, maxLife: 0.24 });
          spawnParticles(s, b.x, b.y, '#facc15', 10);
          for (let k = s.enemies.length - 1; k >= 0; k--) {
            const cand = s.enemies[k];
            if (cand.id === e.id) continue;
            if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (empRad + cand.radius) ** 2) {
              const empRes = applyEnemyHit(k, b.damage * 0.65, b.heroId, false);
              if (empRes.bossDefeated) return true;
            }
          }
        }

        if (b.behavior === 'monstereye') {
          const psiRad = 56 + (((save.heroLevels && save.heroLevels.monstereye) || 1) - 1) * 5;
          spawnParticles(s, b.x, b.y, '#a855f7', 12);
          for (let k = s.enemies.length - 1; k >= 0; k--) {
            const cand = s.enemies[k];
            if (cand.id === e.id) continue;
            if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (psiRad + cand.radius) ** 2) {
              const psiRes = applyEnemyHit(k, b.damage * 0.6, b.heroId, false);
              if (psiRes.bossDefeated) return true;
            }
          }
        }

        if (b.behavior === 'basketball' && (b.bouncesLeft || 0) > 0 && s.enemies.length > 1) {
          const nextTarget = s.enemies.find(
            (cand) => !b.hitIds.has(cand.id) && (cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= 165 * 165
          );
          if (nextTarget) {
            const dxB = nextTarget.x - b.x;
            const dyB = nextTarget.y - b.y;
            const dB = Math.hypot(dxB, dyB) || 1;
            const spdB = Math.hypot(b.vx, b.vy) || 640;
            b.vx = (dxB / dB) * spdB;
            b.vy = (dyB / dB) * spdB;
            b.bouncesLeft = (b.bouncesLeft || 1) - 1;
          }
        }

        if (b.behavior === 'plug' && (b.chainCount || 0) > 0) {
          const arcPts = [{ x: b.x, y: b.y }];
          const jumpedIds = new Set([e.id]);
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
      if (
        b.x > c.x - c.w / 2 - b.radius * 0.4 &&
        b.x < c.x + c.w / 2 + b.radius * 0.4 &&
        b.y > c.y - c.h / 2 - b.radius * 0.4 &&
        b.y < c.y + c.h / 2 + b.radius * 0.4
      ) {
        b.hitIds.add(c.id);
        applyCrateHit(ci, b.damage, b.heroId);
        if (b.behavior === 'capsule') {
          s.puddles.push({
            id: s.nextId++,
            kind: 'acid',
            x: b.x,
            y: b.y,
            radius: 42,
            damage: b.damage * 0.42,
            heroId: b.heroId,
            life: 3.0,
            maxLife: 3.0,
            tickTimer: 0.1,
          });
        }
        consumed = true;
        break;
      }
    }

    if (!consumed && applyTrapHit && s.traps && s.traps.length > 0) {
      for (let ti = s.traps.length - 1; ti >= 0; ti--) {
        const tr = s.traps[ti];
        if (!tr.destructible || b.hitIds.has(tr.id)) continue;
        const trRad = (tr.radius || 22) + b.radius;
        const dxT = b.x - tr.x;
        const dyT = b.y - tr.y;
        if (dxT * dxT + dyT * dyT <= trRad * trRad) {
          b.hitIds.add(tr.id);
          applyTrapHit(ti, b.damage, b.heroId);
          if (b.pierceLeft > 0) {
            b.pierceLeft -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }
    }

    if (!consumed) {
      survivingBullets.push(b);
    }
  }
  s.bullets = survivingBullets.concat(spawnedSplitBullets);

  // Update 金箍棒 (wukong)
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
        cud.x += (dx / dist) * cud.speed * dt;
        cud.y += (dy / dist) * cud.speed * dt;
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
          if (
            Math.abs(c.x - cud.x) <= cud.radius + c.w * 0.4 &&
            Math.abs(c.y - cud.y) <= cud.radius + c.h * 0.4
          ) {
            applyCrateHit(ci, cud.damage, cud.heroId);
          }
        }
        if (applyTrapHit && s.traps) {
          for (let ti = s.traps.length - 1; ti >= 0; ti--) {
            const tr = s.traps[ti];
            if (!tr.destructible) continue;
            if ((tr.x - cud.x) ** 2 + (tr.y - cud.y) ** 2 <= (cud.radius + (tr.radius || 22)) ** 2) {
              applyTrapHit(ti, cud.damage, cud.heroId);
            }
          }
        }
      }
    }
    if (cud.life > 0) nextCudgels.push(cud);
  }
  s.cudgels = nextCudgels;

  // Update 龙卷风 (tornado)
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
          if (e.kind !== 'boss' && dist > 6) {
            e.x += (dx / dist) * 12;
            e.y += (dy / dist) * 8;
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
      if (applyTrapHit && s.traps) {
        for (let ti = s.traps.length - 1; ti >= 0; ti--) {
          const tr = s.traps[ti];
          if (!tr.destructible) continue;
          if ((tr.x - td.x) ** 2 + (tr.y - td.y) ** 2 <= (td.radius + (tr.radius || 22)) ** 2) {
            applyTrapHit(ti, td.damage, td.heroId);
          }
        }
      }
    }
    if (td.life > 0) nextTornados.push(td);
  }
  s.tornados = nextTornados;

  // Update puddles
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
            p.slowMult ? { slowSec: 0.7, slowMult: p.slowMult } : undefined
          );
          if (res.bossDefeated) return true;
        }
      }
      for (let ci = s.crates.length - 1; ci >= 0; ci--) {
        const c = s.crates[ci];
        if (
          Math.abs(c.x - p.x) <= p.radius + c.w * 0.35 &&
          Math.abs(c.y - p.y) <= p.radius + c.h * 0.35
        ) {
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

export {
  WORLD_W,
  WORLD_H,
  ROAD_LEFT,
  ROAD_RIGHT,
  DIVIDER_HALF,
  LEFT_LANE_CENTER,
  RIGHT_LANE_CENTER,
  VEHICLE_Y,
  BARRICADE_Y,
  fireHeroWeapon,
  updateBulletsAndEffects
};
