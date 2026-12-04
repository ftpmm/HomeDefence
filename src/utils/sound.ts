export type BgmTrack = 'lobby' | 'battle' | 'none';

interface ScheduledEvent {
  beat: number;
  kind: 'melody' | 'chime' | 'bass' | 'stab' | 'kick' | 'snare' | 'hat' | 'shaker';
  midi?: number;
  durBeats?: number;
  vol: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 120 BPM Sunny C Major Lobby Loop (32 beats = 8 bars)
const LOBBY_BPM = 120;
const LOBBY_BEATS = 32;
const LOBBY_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const C3 = 48, G2 = 43, A2 = 45, F2 = 41;
  const B3 = 59, C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69;
  const G4n = 67, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81, B5 = 83, C6 = 84;

  const chords: Array<[number, [number, number, number]]> = [
    [C3, [C4, E4, G4]],
    [G2, [B3, D4, G4]],
    [A2, [C4, E4, A4]],
    [F2, [C4, F4, A4]],
    [C3, [C4, E4, G4]],
    [G2, [B3, D4, G4]],
    [F2, [C4, F4, A4]],
    [G2, [B3, D4, G4]],
  ];

  chords.forEach(([root, triad], barIdx) => {
    const b0 = barIdx * 4;
    events.push({ beat: b0, kind: 'bass', midi: root, durBeats: 0.9, vol: 0.28 });
    events.push({ beat: b0 + 1.5, kind: 'bass', midi: root + 7, durBeats: 0.45, vol: 0.16 });
    events.push({ beat: b0 + 2.0, kind: 'bass', midi: root, durBeats: 0.85, vol: 0.24 });
    if (barIdx % 2 === 1) {
      events.push({ beat: b0 + 3.5, kind: 'bass', midi: root + 12, durBeats: 0.42, vol: 0.15 });
    }
    const arpOffsets: Array<[number, number]> = [
      [0.5, triad[0]],
      [1.0, triad[1]],
      [1.5, triad[2]],
      [2.5, triad[1]],
      [3.0, triad[2]],
      [3.5, triad[0]],
    ];
    arpOffsets.forEach(([off, midi]) => {
      events.push({ beat: b0 + off, kind: 'chime', midi, durBeats: 0.55, vol: 0.11 });
    });
    events.push({ beat: b0, kind: 'kick', vol: 0.14 });
    events.push({ beat: b0 + 1.0, kind: 'shaker', vol: 0.09 });
    events.push({ beat: b0 + 2.0, kind: 'kick', vol: 0.11 });
    events.push({ beat: b0 + 3.0, kind: 'shaker', vol: 0.09 });
  });

  const melody: Array<[number, number, number]> = [
    [0.0, E5, 0.5], [0.5, G5, 0.5], [1.0, C6, 0.75], [2.0, G5, 0.5], [2.5, E5, 0.5], [3.0, C5, 0.75],
    [4.0, D5, 0.5], [4.5, G5, 0.5], [5.0, B5, 0.75], [6.0, A5, 0.5], [6.5, G5, 0.5], [7.0, D5, 0.75],
    [8.0, E5, 0.5], [8.5, A5, 0.5], [9.0, C6, 0.75], [10.0, A5, 0.5], [10.5, G5, 0.5], [11.0, E5, 0.75],
    [12.0, F5, 0.5], [12.5, A5, 0.5], [13.0, G5, 0.5], [13.5, F5, 0.5], [14.0, E5, 0.75], [15.0, D5, 0.75],
    [16.0, G5, 0.5], [16.5, E5, 0.5], [17.0, C5, 0.5], [17.5, E5, 0.5], [18.0, G5, 0.75], [19.0, C6, 0.75],
    [20.0, B5, 0.5], [20.5, A5, 0.5], [21.0, G5, 0.75], [22.0, D5, 0.5], [22.5, E5, 0.5], [23.0, G5, 0.75],
    [24.0, A5, 0.5], [24.5, G5, 0.5], [25.0, F5, 0.5], [25.5, E5, 0.5], [26.0, D5, 0.5], [26.5, F5, 0.5], [27.0, A5, 0.75],
    [28.0, G5, 0.75], [29.0, F5, 0.5], [29.5, E5, 0.5], [30.0, D5, 0.75], [31.0, G4n, 0.5], [31.5, D5, 0.45],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.28 });
  });

  events.sort((a, b) => a.beat - b.beat);
  return events;
})();

// 140 BPM Upbeat G Major Battle Loop (32 beats = 8 bars)
const BATTLE_BPM = 140;
const BATTLE_BEATS = 32;
const BATTLE_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const G2 = 43, C3 = 48, D3 = 50, E3 = 52;
  const Fs4 = 66, G4 = 67, A4 = 69, B4 = 71;
  const C5 = 72, D5 = 74, E5 = 76, Fs5 = 78, G5 = 79, A5 = 81, B5 = 83;

  const chords: Array<[number, [number, number, number]]> = [
    [G2, [G4, B4, D5]],
    [D3, [Fs4, A4, D5]],
    [E3, [G4, B4, E5]],
    [C3, [G4, C5, E5]],
    [G2, [G4, B4, D5]],
    [D3, [Fs4, A4, D5]],
    [C3, [G4, C5, E5]],
    [D3, [Fs4, A4, D5]],
  ];

  chords.forEach(([root, triad], barIdx) => {
    const b0 = barIdx * 4;
    for (let step = 0; step < 8; step++) {
      const midi = step % 2 === 0 ? root : root + 12;
      const vol = step % 2 === 0 ? 0.24 : 0.16;
      events.push({ beat: b0 + step * 0.5, kind: 'bass', midi, durBeats: 0.42, vol });
    }
    [0.5, 1.5, 2.5, 3.5].forEach((off) => {
      triad.forEach((cn) => {
        events.push({ beat: b0 + off, kind: 'stab', midi: cn, durBeats: 0.32, vol: 0.07 });
      });
    });
    events.push({ beat: b0, kind: 'kick', vol: 0.25 });
    events.push({ beat: b0 + 2.0, kind: 'kick', vol: 0.25 });
    if (barIdx % 2 === 1) {
      events.push({ beat: b0 + 2.5, kind: 'kick', vol: 0.18 });
    }
    events.push({ beat: b0 + 1.0, kind: 'snare', vol: 0.16 });
    events.push({ beat: b0 + 3.0, kind: 'snare', vol: 0.16 });
    for (let h = 0; h < 8; h++) {
      events.push({ beat: b0 + h * 0.5, kind: 'hat', vol: h % 2 === 1 ? 0.08 : 0.045 });
    }
  });

  const melody: Array<[number, number, number]> = [
    [0.0, D5, 0.5], [0.5, G5, 0.5], [1.0, B5, 0.75], [1.75, A5, 0.25], [2.0, G5, 0.5], [2.5, D5, 0.5], [3.0, E5, 0.75],
    [4.0, Fs5, 0.5], [4.5, A5, 0.5], [5.0, G5, 0.5], [5.5, Fs5, 0.5], [6.0, D5, 1.0], [7.0, A4, 0.5], [7.5, D5, 0.5],
    [8.0, E5, 0.5], [8.5, G5, 0.5], [9.0, B5, 0.75], [9.75, A5, 0.25], [10.0, G5, 0.5], [10.5, E5, 0.5], [11.0, G5, 0.75],
    [12.0, A5, 0.5], [12.5, G5, 0.5], [13.0, E5, 0.5], [13.5, C5, 0.5], [14.0, D5, 1.0], [15.0, E5, 0.5], [15.5, Fs5, 0.5],
    [16.0, G5, 0.5], [16.5, B5, 0.5], [17.0, D5, 0.5], [17.5, G5, 0.5], [18.0, B5, 0.75], [19.0, A5, 0.5], [19.5, G5, 0.5],
    [20.0, Fs5, 0.5], [20.5, D5, 0.5], [21.0, A4, 0.5], [21.5, D5, 0.5], [22.0, Fs5, 0.75], [23.0, G5, 0.5], [23.5, A5, 0.5],
    [24.0, G5, 0.5], [24.5, E5, 0.5], [25.0, C5, 0.5], [25.5, E5, 0.5], [26.0, G5, 0.5], [26.5, A5, 0.5], [27.0, G5, 0.75],
    [28.0, Fs5, 0.5], [28.5, G5, 0.5], [29.0, A5, 0.75], [30.0, D5, 0.75], [31.0, B4, 0.5], [31.5, D5, 0.45],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.28 });
  });

  events.sort((a, b) => a.beat - b.beat);
  return events;
})();

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;

  public enabled = true;
  public musicEnabled = true;

  private currentBgm: 'lobby' | 'battle' | null = null;
  private bgmDucked = false;
  private appHidden = false;
  private loopOriginTime = 0;
  private loopCount = 0;
  private eventCursor = 0;
  private lastScheduledTime = 0;

  private ensureContext(forMusic = false): AudioContext | null {
    if (!forMusic && !this.enabled) return null;
    if (forMusic && !this.musicEnabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (!this.ctx) return null;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.getTargetBgmGain(), this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);
      }
      if (!this.noiseBuffer) {
        const sr = this.ctx.sampleRate;
        const len = Math.max(1, Math.floor(sr * 0.12));
        const buf = this.ctx.createBuffer(1, len, sr);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getTargetBgmGain(): number {
    if (!this.musicEnabled || this.appHidden || !this.currentBgm) return 0;
    const base = this.currentBgm === 'lobby' ? 0.34 : 0.3;
    return this.bgmDucked ? base * 0.35 : base;
  }

  private updateBgmGain() {
    if (!this.ctx || !this.bgmGain) return;
    try {
      const target = this.getTargetBgmGain();
      this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    } catch {
      // ignore
    }
  }

  private stopScheduler() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private startScheduler() {
    if (!this.musicEnabled || this.appHidden || !this.currentBgm) return;
    const ctx = this.ensureContext(true);
    if (!ctx || ctx.state !== 'running') return;

    this.stopScheduler();
    this.loopOriginTime = ctx.currentTime + 0.03;
    this.loopCount = 0;
    this.eventCursor = 0;
    this.lastScheduledTime = ctx.currentTime;
    this.updateBgmGain();

    this.scheduleAhead();
    this.schedulerId = window.setInterval(() => {
      this.scheduleAhead();
    }, 35);
  }

  private scheduleAhead() {
    if (!this.musicEnabled || this.appHidden || !this.currentBgm) {
      this.stopScheduler();
      return;
    }
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.bgmGain) return;

    const events = this.currentBgm === 'lobby' ? LOBBY_EVENTS : BATTLE_EVENTS;
    const bpm = this.currentBgm === 'lobby' ? LOBBY_BPM : BATTLE_BPM;
    const totalBeats = this.currentBgm === 'lobby' ? LOBBY_BEATS : BATTLE_BEATS;
    const secPerBeat = 60 / bpm;
    const loopDur = totalBeats * secPerBeat;
    const horizon = ctx.currentTime + 0.16;

    // Catch up cleanly if browser throttled timers while running
    if (ctx.currentTime - this.lastScheduledTime > 1.0) {
      this.loopOriginTime = ctx.currentTime + 0.02;
      this.loopCount = 0;
      this.eventCursor = 0;
    }
    this.lastScheduledTime = ctx.currentTime;

    let guard = 0;
    while (guard < 96) {
      guard++;
      const ev = events[this.eventCursor];
      const evTime = this.loopOriginTime + this.loopCount * loopDur + ev.beat * secPerBeat;
      if (evTime > horizon) break;
      if (evTime >= ctx.currentTime - 0.02) {
        this.triggerBgmEvent(ctx, this.bgmGain, ev, Math.max(ctx.currentTime, evTime), secPerBeat);
      }
      this.eventCursor++;
      if (this.eventCursor >= events.length) {
        this.eventCursor = 0;
        this.loopCount++;
      }
    }
  }

  private triggerBgmEvent(
    ctx: AudioContext,
    dest: GainNode,
    ev: ScheduledEvent,
    time: number,
    secPerBeat: number
  ) {
    try {
      if (ev.kind === 'kick') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, time);
        osc.frequency.exponentialRampToValueAtTime(52, time + 0.09);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.connect(g);
        g.connect(dest);
        osc.start(time);
        osc.stop(time + 0.13);
        return;
      }

      if (ev.kind === 'snare' || ev.kind === 'hat' || ev.kind === 'shaker') {
        if (!this.noiseBuffer) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(ev.kind === 'snare' ? 1400 : 4200, time);
        const g = ctx.createGain();
        const dur = ev.kind === 'snare' ? 0.09 : ev.kind === 'shaker' ? 0.045 : 0.032;
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, time + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(dest);
        src.start(time);
        src.stop(time + dur + 0.01);
        return;
      }

      if (typeof ev.midi !== 'number') return;
      const freq = midiToFreq(ev.midi);
      const dur = Math.max(0.08, (ev.durBeats || 0.5) * secPerBeat * 0.95);

      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      if (ev.kind === 'melody') {
        osc.type = this.currentBgm === 'lobby' ? 'triangle' : 'triangle';
        // Bright soft overtone ping for marimba/pluck warmth
        const over = ctx.createOscillator();
        const overG = ctx.createGain();
        over.type = 'sine';
        over.frequency.setValueAtTime(freq * 2, time);
        overG.gain.setValueAtTime(ev.vol * 0.22, time);
        overG.gain.exponentialRampToValueAtTime(0.001, time + Math.min(dur, 0.14));
        over.connect(overG);
        overG.connect(dest);
        over.start(time);
        over.stop(time + Math.min(dur, 0.16));
      } else if (ev.kind === 'bass') {
        osc.type = 'triangle';
      } else {
        osc.type = 'sine';
      }

      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(ev.vol, time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + dur + 0.015);
    } catch {
      // ignore scheduling error
    }
  }

  public playBgm(track: BgmTrack) {
    if (track === 'none') {
      this.stopBgm();
      return;
    }
    const changed = this.currentBgm !== track;
    this.currentBgm = track;
    if (!this.musicEnabled || this.appHidden) {
      this.stopScheduler();
      this.updateBgmGain();
      return;
    }
    if (changed || this.schedulerId === null) {
      this.ensureContext(true);
      this.startScheduler();
    } else {
      this.updateBgmGain();
    }
  }

  public stopBgm() {
    this.currentBgm = null;
    this.stopScheduler();
    this.updateBgmGain();
  }

  public setMusicEnabled(enabled: boolean) {
    const next = Boolean(enabled);
    if (this.musicEnabled === next && (!next || this.schedulerId !== null)) return;
    this.musicEnabled = next;
    if (!this.musicEnabled) {
      this.stopScheduler();
      this.updateBgmGain();
    } else if (this.currentBgm && !this.appHidden) {
      const ctx = this.ensureContext(true);
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().then(() => this.startScheduler()).catch(() => {});
      } else {
        this.startScheduler();
      }
    }
  }

  public setBgmDucked(ducked: boolean) {
    this.bgmDucked = Boolean(ducked);
    this.updateBgmGain();
  }

  public unlock() {
    if (!this.enabled && !this.musicEnabled) return;
    const ctx = this.ensureContext(this.musicEnabled);
    if (!ctx) return;
    const tryStart = () => {
      if (this.musicEnabled && this.currentBgm && !this.appHidden && this.schedulerId === null) {
        this.startScheduler();
      }
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(tryStart).catch(() => {});
    } else {
      tryStart();
    }
  }

  public handleAppHide() {
    this.appHidden = true;
    this.stopScheduler();
    this.updateBgmGain();
  }

  public handleAppShow() {
    this.appHidden = false;
    if (this.musicEnabled && this.currentBgm) {
      const ctx = this.ensureContext(true);
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().then(() => this.startScheduler()).catch(() => {});
      } else {
        this.startScheduler();
      }
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08
  ) {
    const ctx = this.ensureContext(false);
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
    if (!this.ensureContext(false)) return;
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
