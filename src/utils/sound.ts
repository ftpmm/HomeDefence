class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio failures
    }
  }

  playClick() {
    this.playTone(540, 720, 0.06, 'triangle', 0.07);
  }

  playShoot() {
    this.playTone(620, 260, 0.055, 'square', 0.028);
  }

  playHit() {
    this.playTone(220, 140, 0.045, 'triangle', 0.035);
  }

  playPop() {
    this.playTone(340, 680, 0.08, 'sine', 0.06);
  }

  playCrateBreak() {
    this.playTone(180, 90, 0.14, 'sawtooth', 0.07);
  }

  playChestUnlock() {
    const ctx = this.getContext();
    if (!ctx) return;
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq * 1.05, 0.14, 'triangle', 0.09), idx * 55);
    });
  }

  playGateBuff() {
    this.playTone(440, 920, 0.16, 'sine', 0.08);
  }

  playDamage() {
    this.playTone(150, 65, 0.22, 'sawtooth', 0.1);
  }

  playVictory() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq, 0.2, 'triangle', 0.1), idx * 90);
    });
  }

  playDefeat() {
    [320, 260, 210, 150].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq * 0.9, 0.22, 'sawtooth', 0.08), idx * 110);
    });
  }

  playExplosion(heavy = false) {
    this.playTone(heavy ? 130 : 190, 36, heavy ? 0.36 : 0.2, 'sawtooth', heavy ? 0.12 : 0.08);
    this.playTone(heavy ? 260 : 340, 55, heavy ? 0.24 : 0.14, 'triangle', heavy ? 0.09 : 0.06);
  }

  playBossShatter() {
    this.playTone(180, 38, 0.55, 'sawtooth', 0.13);
    this.playTone(740, 120, 0.35, 'triangle', 0.09);
    setTimeout(() => this.playTone(980, 1520, 0.28, 'sine', 0.08), 160);
  }
}

export const soundFX = new SoundEngine();
