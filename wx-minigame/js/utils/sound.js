const {
  ensureAsset,
  getImmediateAssetSrc,
  hasCachedLocalAsset,
  isCdnEnabled,
  isLocalBundledAsset,
} = require('./cdnAssetManager');

const AUDIO_FILES = {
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
};

const BGM_FILES = {
  lobby: 'assets/audio/bgm_lobby.mp3',
  battle: 'assets/audio/bgm_battle.mp3',
};

const AUDIO_ASSET_PATHS = Array.from(
  new Set([...Object.values(BGM_FILES), ...Object.values(AUDIO_FILES)])
);

// Synced with Web SoundEngine BGM gain levels
const BGM_BASE_VOLUME = {
  lobby: 0.56,
  battle: 0.52,
};

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

class SoundEngine {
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

  _ensureAudioOption() {
    if (this.audioOptionReady) return;
    this.audioOptionReady = true;
    try {
      if (typeof wx !== 'undefined' && wx.setInnerAudioOption) {
        wx.setInnerAudioOption({
          obeyMuteSwitch: true,
          mixWithOther: false,
        });
      }
    } catch (e) {
      // ignore unsupported option
    }
  }

  _getBgmVolume(track) {
    if (!this.musicEnabled || this.musicVolume <= 0.001) return 0;
    const base = BGM_BASE_VOLUME[track] || 0.28;
    const vol = base * clamp01(this.musicVolume);
    return this.bgmDucked ? vol * 0.36 : vol;
  }

  _createBgmContextWithSrc(track, src) {
    if (!src) return null;
    if (this.bgmContexts[track]) return this.bgmContexts[track];
    this._ensureAudioOption();

    if (typeof wx !== 'undefined' && wx.createInnerAudioContext) {
      try {
        const ctx = wx.createInnerAudioContext();
        ctx.src = src;
        ctx.loop = true;
        ctx.volume = this._getBgmVolume(track);
        if (ctx.onPlay) {
          ctx.onPlay(() => {
            this.bgmPlaying[track] = true;
          });
        }
        if (ctx.onPause) {
          ctx.onPause(() => {
            this.bgmPlaying[track] = false;
          });
        }
        if (ctx.onStop) {
          ctx.onStop(() => {
            this.bgmPlaying[track] = false;
          });
        }
        if (ctx.onError) {
          ctx.onError(() => {
            this.bgmPlaying[track] = false;
          });
        }
        this.bgmContexts[track] = ctx;
        return ctx;
      } catch (e) {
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

    // If CDN is enabled and audio file isn't cached locally yet, download & cache first before playing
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

  _applyBgmVolumes() {
    Object.keys(this.bgmContexts).forEach((track) => {
      const ctx = this.bgmContexts[track];
      if (!ctx) return;
      try {
        ctx.volume = this._getBgmVolume(track);
      } catch (e) {
        // ignore
      }
    });
  }

  _pauseTrack(track, resetPos = false) {
    const ctx = this.bgmContexts[track];
    if (!ctx) return;
    try {
      ctx.pause();
      if (resetPos && typeof ctx.seek === 'function') {
        ctx.seek(0);
      } else if (resetPos && 'currentTime' in ctx) {
        ctx.currentTime = 0;
      }
    } catch (e) {
      // ignore
    }
    this.bgmPlaying[track] = false;
  }

  _startTrack(track) {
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
    } catch (e) {
      this.bgmPlaying[track] = false;
    }
  }

  playBgm(track) {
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
          } catch (e) {
            // ignore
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

  setMusicVolume(volume) {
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

  handleAppHide() {
    this.appHidden = true;
    Object.keys(this.bgmContexts).forEach((k) => {
      this._pauseTrack(k, false);
    });
  }

  handleAppShow() {
    this.appHidden = false;
    if (this.musicEnabled && this.musicVolume > 0.001 && this.currentBgm) {
      this._startTrack(this.currentBgm);
    }
  }

  _play(key, volume = 0.85, cooldownMs = 35) {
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
      if (typeof wx !== 'undefined' && wx.createInnerAudioContext) {
        this._ensureAudioOption();
        if (!this.pools[key]) {
          const poolSize = key === 'shoot' || key === 'hit' ? 3 : 1;
          this.pools[key] = [];
          this.poolIdx[key] = 0;
          for (let i = 0; i < poolSize; i++) {
            const ctx = wx.createInnerAudioContext();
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
        } catch (e) {
          // ignore
        }
        ctx.play();
      }
    } catch (e) {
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
    this._play('crate_break', 0.90, 60);
  }
  playChestUnlock() {
    this._play('chest_unlock', 0.95, 100);
  }
  playGateBuff() {
    this._play('buff', 0.90, 80);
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
}

const soundFX = new SoundEngine();

module.exports = {
  AUDIO_ASSET_PATHS,
  soundFX,
};
