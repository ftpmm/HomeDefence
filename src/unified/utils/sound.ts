import { getMiniGameApi } from '../platform';
import {
  ensureAsset,
  getImmediateAssetSrc,
  hasCachedLocalAsset,
  isCdnEnabled,
  isLocalBundledAsset,
} from './cdnAssetManager';

const AUDIO_FILES: Record<string, string> = {
  click: 'assets/audio/click.mp3',
  shoot: 'assets/audio/shoot.mp3',
  hit: 'assets/audio/hit.mp3',
  pop: 'assets/audio/pop.mp3',
  crate_break: 'assets/audio/crate_break.mp3',
  chest_unlock: 'assets/audio/chest_unlock.mp3',
  buff: 'assets/audio/buff.mp3',
  damage: 'assets/audio/damage.mp3',
  victory: 'assets/audio/victory.mp3',
  defeat: 'assets/audio/defeat.mp3',
  explosion: 'assets/audio/explosion.mp3',
  explosion_heavy: 'assets/audio/explosion_heavy.mp3',
  boss_shatter: 'assets/audio/boss_shatter.mp3',
  boss_warning: 'assets/audio/boss_warning.mp3',
  talk_hero: 'assets/audio/talk_hero.mp3',
  talk_npc: 'assets/audio/talk_npc.mp3',
  talk_boss: 'assets/audio/talk_boss.mp3',
};

const BGM_FILES: Record<string, string> = {
  lobby: 'assets/audio/bgm_lobby.mp3',
  battle: 'assets/audio/bgm_battle.mp3',
};

export const AUDIO_ASSET_PATHS = Array.from(
  new Set([...Object.values(BGM_FILES), ...Object.values(AUDIO_FILES)])
);

const BGM_BASE_VOLUME: Record<string, number> = {
  lobby: 0.56,
  battle: 0.52,
};

function clamp01(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

class SoundEngine {
  enabled = true;
  musicEnabled = true;
  soundVolume = 0.85;
  musicVolume = 0.78;
  private lastPlayed: Record<string, number> = {};
  private pools: Record<string, any[]> = {};
  private poolIdx: Record<string, number> = {};

  private currentBgm: string | null = null;
  private bgmContexts: Record<string, any> = {};
  private bgmPlaying: Record<string, boolean> = {};
  private bgmPendingLoads: Record<string, Promise<void>> = {};
  private bgmDucked = false;
  private appHidden = false;
  private audioOptionReady = false;
  private webAudioCtx: any = null;
  private webAudioFailed = false;

  getAudioAssetPaths(): string[] {
    return AUDIO_ASSET_PATHS.slice();
  }

  resetPoolsForPaths(paths?: string[] | null): void {
    const pathSet = paths ? new Set(paths.map((p) => String(p || '').replace(/^\.\//, '').replace(/^\/+/, ''))) : null;
    Object.keys(AUDIO_FILES).forEach((key) => {
      if (!pathSet || pathSet.has(AUDIO_FILES[key])) {
        const pool = this.pools[key];
        if (Array.isArray(pool)) {
          pool.forEach((ctx) => {
            try {
              ctx?.destroy?.();
            } catch {
              // ignore
            }
          });
        }
        delete this.pools[key];
        delete this.poolIdx[key];
      }
    });
    Object.keys(BGM_FILES).forEach((track) => {
      if (!pathSet || pathSet.has(BGM_FILES[track])) {
        const ctx = this.bgmContexts[track];
        if (ctx) {
          try {
            ctx.pause?.();
            ctx.destroy?.();
          } catch {
            // ignore
          }
        }
        delete this.bgmContexts[track];
        delete this.bgmPlaying[track];
      }
    });
  }

  private _ensureAudioOption(): void {
    if (this.audioOptionReady) return;
    this.audioOptionReady = true;
    try {
      const mg = getMiniGameApi();
      if (mg && mg.setInnerAudioOption) {
        mg.setInnerAudioOption({
          obeyMuteSwitch: true,
          mixWithOther: false,
        });
      }
    } catch {
      // ignore
    }
  }

  private _getWebAudioContext(): any | null {
    if (this.webAudioFailed) return null;
    if (this.webAudioCtx) {
      if (this.webAudioCtx.state === 'suspended' && typeof this.webAudioCtx.resume === 'function') {
        try {
          const r = this.webAudioCtx.resume();
          if (r && typeof r.catch === 'function') r.catch(() => {});
        } catch {
          // ignore
        }
      }
      return this.webAudioCtx;
    }
    try {
      const mg = getMiniGameApi();
      if (mg && typeof mg.createWebAudioContext === 'function') {
        this.webAudioCtx = mg.createWebAudioContext();
        return this.webAudioCtx;
      }
      const g: any = typeof globalThis !== 'undefined' ? globalThis : null;
      const Ctor = g && (g.AudioContext || g.webkitAudioContext);
      if (typeof Ctor === 'function') {
        this.webAudioCtx = new Ctor();
        return this.webAudioCtx;
      }
    } catch {
      this.webAudioFailed = true;
    }
    return null;
  }

  private _getBgmVolume(track: string): number {
    if (!this.musicEnabled || this.musicVolume <= 0.001) return 0;
    const base = BGM_BASE_VOLUME[track] || 0.28;
    const vol = base * clamp01(this.musicVolume);
    return this.bgmDucked ? vol * 0.36 : vol;
  }

  private _createBgmContextWithSrc(track: string, src: string): any | null {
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
        ctx.onPlay?.(() => {
          this.bgmPlaying[track] = true;
        });
        ctx.onPause?.(() => {
          this.bgmPlaying[track] = false;
        });
        ctx.onStop?.(() => {
          this.bgmPlaying[track] = false;
        });
        ctx.onError?.(() => {
          this.bgmPlaying[track] = false;
        });
        this.bgmContexts[track] = ctx;
        return ctx;
      } catch {
        return null;
      }
    }

    if (typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(src);
        audio.loop = true;
        audio.volume = this._getBgmVolume(track);
        audio.addEventListener('play', () => {
          this.bgmPlaying[track] = true;
        });
        audio.addEventListener('pause', () => {
          this.bgmPlaying[track] = false;
        });
        this.bgmContexts[track] = audio;
        return audio;
      } catch {
        return null;
      }
    }

    return null;
  }

  private _ensureBgmContext(track: string): any | null {
    const rawPath = BGM_FILES[track];
    if (!rawPath) return null;
    if (this.bgmContexts[track]) return this.bgmContexts[track];

    if (isCdnEnabled() && !isLocalBundledAsset(rawPath) && !hasCachedLocalAsset(rawPath)) {
      if (!this.bgmPendingLoads[track]) {
        this.bgmPendingLoads[track] = ensureAsset(rawPath)
          .then((res) => {
            delete this.bgmPendingLoads[track];
            if (res && res.ok && res.src) {
              this._createBgmContextWithSrc(track, res.src);
              if (
                this.currentBgm === track &&
                this.musicEnabled &&
                this.musicVolume > 0.001 &&
                !this.appHidden
              ) {
                this._startTrack(track);
              }
            }
          })
          .catch(() => {
            delete this.bgmPendingLoads[track];
          });
      }
      return null;
    }

    return this._createBgmContextWithSrc(track, getImmediateAssetSrc(rawPath));
  }

  private _applyBgmVolumes(): void {
    Object.keys(this.bgmContexts).forEach((track) => {
      const ctx = this.bgmContexts[track];
      if (!ctx) return;
      try {
        ctx.volume = this._getBgmVolume(track);
      } catch {
        // ignore
      }
    });
  }

  private _pauseTrack(track: string, resetPos = false): void {
    const ctx = this.bgmContexts[track];
    if (!ctx) return;
    try {
      ctx.pause();
      if (resetPos && typeof ctx.seek === 'function') {
        ctx.seek(0);
      } else if (resetPos && 'currentTime' in ctx) {
        ctx.currentTime = 0;
      }
    } catch {
      // ignore
    }
    this.bgmPlaying[track] = false;
  }

  private _startTrack(track: string): void {
    if (!this.musicEnabled || this.musicVolume <= 0.001 || this.appHidden) return;
    const ctx = this._ensureBgmContext(track);
    if (!ctx) return;
    try {
      ctx.loop = true;
      ctx.volume = this._getBgmVolume(track);
      const res = ctx.play();
      if (res && typeof res.catch === 'function') {
        res.catch(() => {
          this.bgmPlaying[track] = false;
        });
      }
      this.bgmPlaying[track] = true;
    } catch {
      this.bgmPlaying[track] = false;
    }
  }

  playBgm(track: string): void {
    if (!track || track === 'none') {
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

    if (!this.musicEnabled || this.musicVolume <= 0.001 || this.appHidden) {
      this._pauseTrack(track, false);
      return;
    }

    if (changed || !this.bgmPlaying[track]) {
      if (changed) {
        const ctx = this._ensureBgmContext(track);
        if (ctx) {
          try {
            if (typeof ctx.seek === 'function') ctx.seek(0);
            else if ('currentTime' in ctx) ctx.currentTime = 0;
          } catch {
            // ignore
          }
        }
      }
      this._startTrack(track);
    } else {
      this._applyBgmVolumes();
    }
  }

  stopBgm(): void {
    this.currentBgm = null;
    Object.keys(this.bgmContexts).forEach((k) => {
      this._pauseTrack(k, true);
    });
  }

  setMusicEnabled(enabled: boolean): void {
    const next = Boolean(enabled);
    if (
      this.musicEnabled === next &&
      (!next || this.musicVolume <= 0.001 || (this.currentBgm && this.bgmPlaying[this.currentBgm]))
    ) {
      return;
    }
    this.musicEnabled = next;
    if (!next || this.musicVolume <= 0.001) {
      Object.keys(this.bgmContexts).forEach((k) => {
        this._pauseTrack(k, false);
      });
    } else if (this.currentBgm && !this.appHidden) {
      this._startTrack(this.currentBgm);
    }
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = clamp01(volume);
    if (!this.musicEnabled || this.musicVolume <= 0.001) {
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

  setSoundEnabled(enabled: boolean): void {
    this.enabled = Boolean(enabled);
  }

  setSoundVolume(volume: number): void {
    this.soundVolume = clamp01(volume);
  }

  setBgmDucked(ducked: boolean): void {
    const next = Boolean(ducked);
    if (this.bgmDucked === next) return;
    this.bgmDucked = next;
    this._applyBgmVolumes();
  }

  unlock(): void {
    const wa = this._getWebAudioContext();
    if (wa && wa.state === 'suspended' && typeof wa.resume === 'function') {
      try {
        const r = wa.resume();
        if (r && typeof r.catch === 'function') r.catch(() => {});
      } catch {
        // ignore
      }
    }
    if (
      this.musicEnabled &&
      this.musicVolume > 0.001 &&
      this.currentBgm &&
      !this.appHidden &&
      !this.bgmPlaying[this.currentBgm]
    ) {
      this._startTrack(this.currentBgm);
    }
  }

  handleAppHide(): void {
    this.appHidden = true;
    Object.keys(this.bgmContexts).forEach((k) => {
      this._pauseTrack(k, false);
    });
  }

  handleAppShow(): void {
    this.appHidden = false;
    if (this.musicEnabled && this.musicVolume > 0.001 && this.currentBgm) {
      this._startTrack(this.currentBgm);
    }
  }

  private _play(key: string, volume = 0.85, cooldownMs = 35): void {
    const finalVol = Math.max(0, Math.min(1, volume * clamp01(this.soundVolume)));
    if (!this.enabled || finalVol <= 0.001) return;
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
          const poolSize =
  key === 'shoot' || key === 'hit' || key.startsWith('talk_') ? 3 : 1;
          this.pools[key] = [];
          this.poolIdx[key] = 0;
          for (let i = 0; i < poolSize; i++) {
            const ctx = mg.createInnerAudioContext();
            ctx.src = src;
            ctx.volume = finalVol;
            this.pools[key].push(ctx);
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
        } catch {
          // ignore
        }
        ctx.play();
        return;
      }

      if (typeof Audio !== 'undefined') {
        if (!this.pools[key]) {
          const poolSize = key === 'shoot' || key === 'hit' ? 4 : 2;
          this.pools[key] = [];
          this.poolIdx[key] = 0;
          for (let i = 0; i < poolSize; i++) {
            const audio = new Audio(src);
            audio.preload = 'auto';
            audio.volume = finalVol;
            this.pools[key].push(audio);
          }
        }
        const pool = this.pools[key] as HTMLAudioElement[];
        const idx = (this.poolIdx[key] || 0) % pool.length;
        this.poolIdx[key] = idx + 1;
        const audio = pool[idx];
        audio.volume = finalVol;
        try {
          audio.currentTime = 0;
        } catch {
          // ignore if not yet seekable
        }
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    } catch {
      // ignore audio errors
    }
  }

  playClick() {
    this._play('click', 0.85, 40);
  }
  playShoot() {
    this._play('shoot', 0.55, 70);
  }
  playHit() {
    this._play('hit', 0.58, 55);
  }
  playPop() {
    this._play('pop', 0.82, 45);
  }
  playCrateBreak() {
    this._play('crate_break', 0.9, 60);
  }
  playChestUnlock() {
    this._play('chest_unlock', 0.95, 100);
  }
  playGateBuff() {
    this._play('buff', 0.9, 80);
  }
  playDamage() {
    this._play('damage', 0.95, 80);
  }
  playVictory() {
    this._play('victory', 1.0, 200);
  }
  playDefeat() {
    this._play('defeat', 0.95, 200);
  }
  playExplosion(heavy = false) {
    this._play(heavy ? 'explosion_heavy' : 'explosion', 1.0, 90);
  }
  playBossShatter() {
    this._play('boss_shatter', 1.0, 200);
  }
  playBossWarning() {
    this._play('boss_warning', 1.0, 350);
  }
  playTalkBlip(role: 'hero' | 'player' | 'npc' | 'villager' | 'boss' = 'npc', charIndex = 0) {
    if (!this.enabled || this.appHidden) return;
    const baseVol = clamp01(this.soundVolume);
    if (baseVol <= 0.001) return;

    const now = Date.now();
    const cooldownMs = role === 'boss' ? 68 : 54;
    if (this.lastPlayed.talk_blip && now - this.lastPlayed.talk_blip < cooldownMs) return;
    this.lastPlayed.talk_blip = now;

    // Playful Mario/Paper-Mario-style syllable inflection pattern
    const stepPattern = [0, 2, 4, 1, 5, 3, 2, 4, 0, 3];
    const step = stepPattern[Math.abs(Math.floor(charIndex)) % stepPattern.length];
    const semitoneRatio = Math.pow(2, step / 12);

    const wa = this._getWebAudioContext();
    if (
      wa &&
      wa.state !== 'closed' &&
      typeof wa.createOscillator === 'function' &&
      typeof wa.createGain === 'function'
    ) {
      try {
        if (wa.state === 'suspended' && typeof wa.resume === 'function') {
          const r = wa.resume();
          if (r && typeof r.catch === 'function') r.catch(() => {});
        }
        const t0 = wa.currentTime || 0;
        const osc = wa.createOscillator();
        const gain = wa.createGain();
        const dur = role === 'boss' ? 0.062 : role === 'hero' || role === 'player' ? 0.052 : 0.046;

        let startFreq = 580 * semitoneRatio;
        let endFreq = startFreq * 1.16;
        let peakGain = 0.16 * baseVol;
        if (role === 'hero' || role === 'player') {
          osc.type = 'triangle';
          startFreq = 450 * semitoneRatio;
          endFreq = startFreq * 1.22;
          peakGain = 0.2 * baseVol;
        } else if (role === 'boss') {
          osc.type = 'sawtooth';
          startFreq = 195 * (0.94 + step * 0.035);
          endFreq = startFreq * 0.78;
          peakGain = 0.15 * baseVol;
        } else {
          osc.type = 'square';
          startFreq = 610 * semitoneRatio;
          endFreq = startFreq * 1.14;
          peakGain = 0.1 * baseVol;
        }

        osc.frequency.setValueAtTime(startFreq, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(Math.max(0.001, peakGain), t0 + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

        osc.connect(gain);
        gain.connect(wa.destination);
        osc.onended = () => {
          try {
            osc.disconnect();
            gain.disconnect();
          } catch {
            // ignore
          }
        };
        osc.start(t0);
        osc.stop(t0 + dur + 0.008);
        return;
      } catch {
        // Fallback to pre-rendered MP3 blip pool below
      }
    }

    const fileKey =
      role === 'hero' || role === 'player'
        ? 'talk_hero'
        : role === 'boss'
          ? 'talk_boss'
          : 'talk_npc';
    this._play(fileKey, 0.42, 0);
  }
}

export const soundFX = new SoundEngine();
