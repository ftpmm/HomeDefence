import React, { useEffect, useState } from 'react';
import {
  ArrowUpCircle,
  Check,
  Clock,
  Lock,
  Sparkles,
  Users,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  MAX_DAILY_QUICK_IDLE,
  MAX_IDLE_HOURS,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  getNpcShardsRequired,
} from '../data/gameData';
import { NpcId, NpcRarity, PlayerSaveData } from '../types/game';
import {
  calculateAccumulatedIdleRewards,
  calculateQuickIdleRewards,
  formatIdleDuration,
  getNpcRarityLabel,
  getRemainingQuickIdle,
} from '../utils/idleSystem';
import { HeroAvatar, ResourceIcon, ShardIcon } from './HeroAvatar';
import { NpcAvatar } from './NpcAvatar';

interface IdleModalProps {
  save: PlayerSaveData;
  todayKey: string;
  onClose: () => void;
  onClaimIdle: () => void;
  onQuickIdle: () => void;
  onToggleAssignNpc: (npcId: NpcId) => void;
  onAutoAssignNpcs: () => void;
  onUpgradeNpc: (npcId: NpcId) => void;
}

const RARITY_STYLES: Record<
  NpcRarity,
  { border: string; bg: string; badge: string; text: string }
> = {
  common: {
    border: 'border-lime-500/50',
    bg: 'bg-lime-950/35',
    badge: 'bg-lime-500/20 text-lime-300 border-lime-400/40',
    text: 'text-lime-300',
  },
  uncommon: {
    border: 'border-sky-400/55',
    bg: 'bg-sky-950/35',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    text: 'text-sky-300',
  },
  epic: {
    border: 'border-purple-400/60',
    bg: 'bg-purple-950/35',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    text: 'text-purple-300',
  },
  rare: {
    border: 'border-amber-400/65',
    bg: 'bg-amber-950/35',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-400/45',
    text: 'text-amber-300',
  },
  mythic: {
    border: 'border-rose-400/70',
    bg: 'bg-rose-950/40',
    badge: 'bg-rose-500/25 text-rose-300 border-rose-400/50',
    text: 'text-rose-300',
  },
};

export const IdleModal: React.FC<IdleModalProps> = ({
  save,
  todayKey,
  onClose,
  onClaimIdle,
  onQuickIdle,
  onToggleAssignNpc,
  onAutoAssignNpcs,
  onUpgradeNpc,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rates, rewards, cappedSec, isFull } = summary;
  const { teamStats } = rates;
  const quickSummary = calculateQuickIdleRewards(save);
  const quickLeft = getRemainingQuickIdle(save, todayKey);
  const assigned = save.idleAssignedNpcs || [];
  const unlockedSet = new Set(save.unlockedNpcs || []);

  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;

  const maxAllowedSharePct = (teamStats.chapter1Coeff * 40).toFixed(1);

  const sortedNpcs = [...NPC_ORDER].sort((a, b) => {
    const au = unlockedSet.has(a) ? 0 : 1;
    const bu = unlockedSet.has(b) ? 0 : 1;
    if (au !== bu) return au - bu;
    const aa = assigned.includes(a) ? 0 : 1;
    const ba = assigned.includes(b) ? 0 : 1;
    if (aa !== ba) return aa - ba;
    return NPCS[b].unlockStage - NPCS[a].unlockStage;
  });

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-slate-600/80 p-3.5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.75)] max-h-[88vh] flex flex-col relative overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-300 to-cyan-400" />

        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-700/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-extrabold text-base text-amber-300 leading-tight">
                  营地挂机派遣
                </h3>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-extrabold text-emerald-300 tabular-nums">
                  {teamStats.dailyPowerSharePct}% / {maxAllowedSharePct}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {teamStats.clearedCount < 5
                  ? `第一章进度系数 ×${teamStats.chapter1Coeff.toFixed(2)} · 满配不超免费日产 40%`
                  : `已解锁高阶巡逻 · 满配严格封顶免费日产 40%`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition shrink-0"
            aria-label="关闭挂机面板"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="mt-2.5 overflow-y-auto game-scroll space-y-3 pr-0.5">
          {/* Accumulation & Action Summary Card */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-300">累计挂机</span>
                <span
                  className={`font-num text-sm font-extrabold tabular-nums ${
                    isFull ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {formatIdleDuration(cappedSec)}
                </span>
                <span className="text-[10px] text-slate-500 font-num">
                  / {MAX_IDLE_HOURS}h
                </span>
              </div>
              <div className="text-[11px] font-bold text-cyan-300 tabular-nums">
                队效 {Math.round(teamStats.efficiency * 100)}%
              </div>
            </div>

            {/* 5-Resource Yield Preview */}
            <div className="grid grid-cols-5 gap-1.5 text-center">
              <div className="rounded-xl bg-slate-950/75 border border-amber-400/25 py-1.5 px-1 flex flex-col items-center">
                <ResourceIcon type="coin" size={20} />
                <span className="font-num text-xs font-extrabold text-amber-300 mt-1 tabular-nums">
                  {rewards.coins}
                </span>
                <span className="text-[9px] text-slate-400 tabular-nums">
                  {rates.coinsPerHour}/h
                </span>
              </div>
              <div className="rounded-xl bg-slate-950/75 border border-emerald-400/25 py-1.5 px-1 flex flex-col items-center">
                <ResourceIcon type="gem" size={20} />
                <span className="font-num text-xs font-extrabold text-emerald-300 mt-1 tabular-nums">
                  {rewards.gems}
                </span>
                <span className="text-[9px] text-slate-400 tabular-nums">
                  {rates.gemsPerHour}/h
                </span>
              </div>
              <div className="rounded-xl bg-slate-950/75 border border-cyan-400/25 py-1.5 px-1 flex flex-col items-center">
                <ShardIcon size={20} />
                <span className="font-num text-xs font-extrabold text-cyan-300 mt-1 tabular-nums">
                  {rewards.weaponShards}
                </span>
                <span className="text-[9px] text-slate-400 tabular-nums">
                  {rates.shardsPerHour}/h
                </span>
              </div>
              <div className="rounded-xl bg-slate-950/75 border border-orange-400/25 py-1.5 px-1 flex flex-col items-center">
                <ResourceIcon type="meat" size={20} />
                <span className="font-num text-xs font-extrabold text-orange-300 mt-1 tabular-nums">
                  {rewards.stamina}
                </span>
                <span className="text-[9px] text-slate-400 tabular-nums">
                  {rates.staminaPerHour}/h
                </span>
              </div>
              <div className="rounded-xl bg-slate-950/75 border border-yellow-300/25 py-1.5 px-1 flex flex-col items-center">
                <ResourceIcon type="ticket" size={20} />
                <span className="font-num text-xs font-extrabold text-yellow-200 mt-1 tabular-nums">
                  {rewards.tickets}
                </span>
                <span className="text-[9px] text-slate-400 tabular-nums">
                  {rates.ticketsPerHour}/h
                </span>
              </div>
            </div>

            {/* Claim + Quick Idle Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={onClaimIdle}
                className={`py-2.5 px-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition active:translate-y-0.5 ${
                  hasClaimable
                    ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-amber-950 text-slate-950 shadow-[0_3px_0_#78350f] hover:brightness-105'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>领取收益</span>
              </button>

              <button
                type="button"
                onClick={onQuickIdle}
                className={`py-2.5 px-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1 border-2 transition active:translate-y-0.5 ${
                  quickLeft > 0 && teamStats.assignedCount > 0
                    ? 'bg-gradient-to-b from-emerald-400 to-teal-600 border-emerald-950 text-slate-950 shadow-[0_3px_0_#064e3b] hover:brightness-105'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>
                  快速挂机 ({quickLeft}/{MAX_DAILY_QUICK_IDLE})
                </span>
              </button>
            </div>
            <div className="text-[10px] text-center text-slate-400 tabular-nums">
              每次快速挂机立即获得 2 小时产出（约 {quickSummary.rewards.coins} 金币 ·{' '}
              {quickSummary.rewards.gems} 钻石 · {quickSummary.rewards.weaponShards} 武器碎片）
            </div>
          </div>

          {/* 6 Dispatch Slots */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/80 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-cyan-300" />
                <span className="text-xs font-extrabold text-slate-200">
                  巡逻编制 ({assigned.length}/{MAX_IDLE_SLOTS})
                </span>
              </div>
              <button
                type="button"
                onClick={onAutoAssignNpcs}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 text-[11px] font-extrabold flex items-center gap-1 transition"
              >
                <Wand2 className="w-3 h-3" />
                <span>一键最优</span>
              </button>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: MAX_IDLE_SLOTS }).map((_, slotIdx) => {
                const npcId = assigned[slotIdx];
                if (!npcId) {
                  return (
                    <div
                      key={slotIdx}
                      className="h-16 rounded-xl border border-dashed border-slate-600 bg-slate-950/60 flex flex-col items-center justify-center text-slate-500"
                    >
                      <span className="text-xs font-bold">+</span>
                      <span className="text-[9px]">空位</span>
                    </div>
                  );
                }
                const cfg = NPCS[npcId];
                const lv = save.npcLevels?.[npcId] || 1;
                const st = RARITY_STYLES[cfg.rarity];
                return (
                  <button
                    key={npcId}
                    type="button"
                    onClick={() => onToggleAssignNpc(npcId)}
                    title={`点击下阵 ${cfg.name}`}
                    className={`h-16 rounded-xl border ${st.border} ${st.bg} flex flex-col items-center justify-center p-0.5 hover:brightness-110 active:scale-95 transition`}
                  >
                    <NpcAvatar npcId={npcId} size={34} />
                    <span className="text-[9px] font-extrabold text-white leading-none truncate w-full text-center mt-0.5">
                      {cfg.name}
                    </span>
                    <span className="font-num text-[8px] font-bold text-amber-300 leading-none mt-0.5">
                      Lv.{lv}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 14 NPC Roster */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-extrabold text-slate-300">
                可营救 NPC 名录 ({save.unlockedNpcs.length}/{NPC_ORDER.length})
              </span>
              <span className="text-[10px] text-slate-400">
                关内击碎囚笼营救 · 重复营救得碎片
              </span>
            </div>

            {sortedNpcs.map((npcId) => {
              const cfg = NPCS[npcId];
              const unlocked = unlockedSet.has(npcId);
              const isAssigned = assigned.includes(npcId);
              const lv = save.npcLevels?.[npcId] || 1;
              const shards = save.npcShards?.[npcId] || 0;
              const isMaxLv = lv >= NPC_MAX_LEVEL;
              const reqShards = getNpcShardsRequired(lv);
              const canUpgrade = unlocked && !isMaxLv && shards >= reqShards;
              const st = RARITY_STYLES[cfg.rarity];

              return (
                <div
                  key={npcId}
                  className={`rounded-2xl border p-2.5 flex items-center gap-2.5 transition ${
                    unlocked
                      ? `${st.border} ${st.bg}`
                      : 'border-slate-800 bg-slate-900/55 opacity-80'
                  }`}
                >
                  <div className="relative w-12 h-12 rounded-xl bg-slate-950/75 border border-slate-700/80 flex items-center justify-center shrink-0">
                    <div className={!unlocked ? 'grayscale opacity-50' : ''}>
                      <NpcAvatar npcId={npcId} size={42} />
                    </div>
                    {!unlocked && (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-600 flex items-center justify-center text-slate-400">
                        <Lock className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-extrabold text-white">
                        {cfg.name}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${st.badge}`}
                      >
                        {getNpcRarityLabel(cfg.rarity)}
                      </span>
                      {unlocked && (
                        <span className="font-num text-[10px] font-extrabold text-amber-300">
                          Lv.{lv}/{NPC_MAX_LEVEL}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-300 truncate mt-0.5">
                      {cfg.title} · {cfg.specialty}
                    </div>
                    {unlocked ? (
                      <div className="text-[10px] font-num font-bold text-emerald-300 mt-0.5">
                        {isMaxLv ? '已满级（产出巅峰）' : `碎片 ${shards}/${reqShards}`}
                      </div>
                    ) : (
                      <div className="text-[10px] font-bold text-amber-300/90 mt-0.5">
                        第 {cfg.unlockStage} 关起可营救{shards > 0 ? ` · 碎片 ${shards}` : ''}
                      </div>
                    )}
                  </div>

                  {unlocked && (
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleAssignNpc(npcId)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 border transition ${
                          isAssigned
                            ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                            : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border-sky-400/50'
                        }`}
                      >
                        {isAssigned ? (
                          <>
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>已上阵</span>
                          </>
                        ) : (
                          <span>上阵</span>
                        )}
                      </button>

                      {!isMaxLv && (
                        <button
                          type="button"
                          onClick={() => onUpgradeNpc(npcId)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 border transition ${
                            canUpgrade
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          <ArrowUpCircle className="w-3 h-3" />
                          <span>升级</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Transparent Cap Explanation */}
          <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-2.5 text-[10px] text-slate-400 leading-relaxed space-y-1">
            <div className="font-bold text-slate-300 flex items-center gap-1">
              <HeroAvatar heroId={save.equippedSlots[0] || 'bullet'} size={14} />
              <span>挂机规则说明</span>
            </div>
            <p>
              • 战斗关卡出现绿色囚笼，击碎即可营救新 NPC；已拥有的 NPC 重复出现将转化为该 NPC 碎片用于升级（满级 Lv.{NPC_MAX_LEVEL}）。
            </p>
            <p>
              • 最多可上阵 {MAX_IDLE_SLOTS} 名 NPC，当前最高可产出「{getNpcRarityLabel(teamStats.maxAttainableRarity)}」品质 NPC。当 6 槽均配置当前最高品质满级 NPC 时收益达到当前阶段上限。
            </p>
            <p>
              • 经济平衡保护：24 小时满额挂机收益（折算等值战力）及每日 {MAX_DAILY_QUICK_IDLE} 次 2 小时快速挂机，严格不超过当前进度免费玩家日产资源的 40%（第一章未通关前按通关数系数折算）。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
