export type BgmTrack = 'lobby' | 'battle' | 'none';

interface ScheduledEvent {
  beat: number;
  kind: 'melody' | 'pad' | 'harp' | 'bass' | 'thump' | 'brush';
  midi?: number;
  durBeats?: number;
  vol: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 80 BPM Warm & Gentle Cmaj9/Fmaj9 Lobby Loop (32 beats = 8 bars)
const LOBBY_BPM = 80;
const LOBBY_BEATS = 32;
const LOBBY_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const D2 = 38, E2 = 40, F2 = 41, G2 = 43, A2 = 45, C3 = 48;
  const G4 = 67, A4 = 69, B4 = 71;
  const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;

  const chords: Array<[number, [number, number, number, number]]> = [
    [F2, [65, 69, 72, 76]], // Fmaj7
    [G2, [67, 71, 74, 76]], // G6
    [E2, [64, 67, 71, 74]], // Em7
    [A2, [64, 67, 69, 72]], // Am7
    [D2, [65, 69, 72, 76]], // Dm9
    [G2, [65, 69, 71, 74]], // G13
    [C3, [64, 67, 71, 74]], // Cmaj9
    [C3, [64, 67, 71, 76]], // Cmaj7
  ];

  chords.forEach(([root, notes], barIdx) => {
    const b0 = barIdx * 4;
    events.push({ beat: b0, kind: 'bass', midi: root, durBeats: 2.1, vol: 0.24 });
    events.push({ beat: b0 + 2.0, kind: 'bass', midi: root + 12, durBeats: 1.75, vol: 0.14 });
    notes.slice(0, 3).forEach((cn) => {
      events.push({ beat: b0, kind: 'pad', midi: cn - 12, durBeats: 3.7, vol: 0.08 });
    });
    const arp: Array<[number, number]> = [
      [0.0, notes[0]], [0.5, notes[1]], [1.0, notes[2]], [1.5, notes[3]],
      [2.0, notes[2]], [2.5, notes[1]], [3.0, notes[2]], [3.5, notes[1]],
    ];
    arp.forEach(([off, midi]) => {
      events.push({ beat: b0 + off, kind: 'harp', midi, durBeats: 1.1, vol: 0.085 });
    });
  });

  const melody: Array<[number, number, number]> = [
    [0.0, E5, 1.5], [1.5, C5, 0.5], [2.0, A4, 1.5], [3.5, C5, 0.5],
    [4.0, D5, 1.5], [5.5, B4, 0.5], [6.0, G4, 1.75],
    [8.0, B4, 1.0], [9.0, D5, 1.0], [10.0, E5, 1.5], [11.5, D5, 0.5],
    [12.0, C5, 2.0], [14.0, A4, 1.75],
    [16.0, A4, 1.0], [17.0, C5, 1.0], [18.0, E5, 1.5], [19.5, F5, 0.5],
    [20.0, E5, 1.0], [21.0, D5, 1.0], [22.0, B4, 1.75],
    [24.0, C5, 1.5], [25.5, D5, 0.5], [26.0, E5, 1.75],
    [28.0, G5, 1.25], [29.5, E5, 1.0], [30.5, D5, 1.25],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.22 });
  });

  events.sort((a, b) => a.beat - b.beat);
  return events;
})();

// 96 BPM Smooth & Gentle Am/C/F/G Battle Loop (32 beats = 8 bars)
const BATTLE_BPM = 96;
const BATTLE_BEATS = 32;
const BATTLE_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const D2 = 38, F2 = 41, G2 = 43, A2 = 45, C3 = 48;
  const A4 = 69, B4 = 71;
  const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;

  const chords: Array<[number, [number, number, number, number]]> = [
    [A2, [69, 72, 76, 79]], // Am7
    [F2, [69, 72, 76, 77]], // Fmaj7
    [C3, [67, 71, 74, 76]], // Cmaj9
    [G2, [67, 71, 74, 76]], // G6
    [A2, [69, 72, 76, 79]], // Am7
    [F2, [69, 72, 76, 77]], // Fmaj7
    [D2, [65, 69, 72, 76]], // Dm9
    [G2, [67, 71, 74, 77]], // G7sus
  ];

  chords.forEach(([root, notes], barIdx) => {
    const b0 = barIdx * 4;
    events.push({ beat: b0, kind: 'bass', midi: root, durBeats: 1.35, vol: 0.22 });
    events.push({ beat: b0 + 1.5, kind: 'bass', midi: root + 7, durBeats: 0.85, vol: 0.14 });
    events.push({ beat: b0 + 2.5, kind: 'bass', midi: root + 12, durBeats: 1.25, vol: 0.16 });
    notes.slice(0, 3).forEach((cn) => {
      events.push({ beat: b0, kind: 'pad', midi: cn - 12, durBeats: 3.7, vol: 0.075 });
    });
    for (let idx = 0; idx < 8; idx++) {
      events.push({
        beat: b0 + idx * 0.5,
        kind: 'harp',
        midi: notes[idx % 4],
        durBeats: 0.9,
        vol: 0.08,
      });
    }
    events.push({ beat: b0, kind: 'thump', vol: 0.13 });
    events.push({ beat: b0 + 2.0, kind: 'thump', vol: 0.11 });
    events.push({ beat: b0 + 1.0, kind: 'brush', vol: 0.07 });
    events.push({ beat: b0 + 3.0, kind: 'brush', vol: 0.07 });
  });

  const melody: Array<[number, number, number]> = [
    [0.0, E5, 1.0], [1.0, D5, 0.5], [1.5, C5, 1.0], [2.5, E5, 1.25],
    [4.0, C5, 1.0], [5.0, A4, 0.5], [5.5, C5, 1.0], [6.5, D5, 1.25],
    [8.0, E5, 1.5], [9.5, G5, 0.5], [10.0, E5, 1.0], [11.0, D5, 0.75],
    [12.0, D5, 1.5], [13.5, C5, 0.5], [14.0, B4, 1.75],
    [16.0, A4, 0.75], [16.75, C5, 0.75], [17.5, E5, 1.0], [18.5, G5, 1.25],
    [20.0, F5, 1.0], [21.0, E5, 0.5], [21.5, C5, 1.0], [22.5, A4, 1.25],
    [24.0, D5, 1.0], [25.0, E5, 1.0], [26.0, F5, 1.0], [27.0, E5, 0.75],
    [28.0, D5, 1.5], [29.5, C5, 1.0], [30.5, B4, 1.25],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.22 });
  });

  events.sort((a, b) => a.beat - b.beat);
  return events;
})();

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;

  public enabled = true;
  public musicEnabled = true;
  public soundVolume = 0.85;
  public musicVolume = 0.45;

  private currentBgm: 'lobby' | 'battle' | null = null;
  private bgmDucked = false;
  private appHidden = false;
  private loopOriginTime = 0;
  private loopCount = 0;
  private eventCursor = 0;
  private lastScheduledTime = 0;

  private ensureContext(forMusic = false): AudioContext | null {
    if (!forMusic && (!this.enabled || this.soundVolume <= 0.001)) return null;
    if (forMusic && (!this.musicEnabled || this.musicVolume <= 0.001)) return null;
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
      if (!this.bgmGain || !this.bgmFilter) {
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.setValueAtTime(1900, this.ctx.currentTime);
        this.bgmFilter.Q.setValueAtTime(0.4, this.ctx.currentTime);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.getTargetBgmGain(), this.ctx.currentTime);

        this.bgmFilter.connect(this.bgmGain);
        this.bgmGain.connect(this.ctx.destination);
      }
      if (!this.sfxGain) {
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.setValueAtTime(this.getTargetSfxGain(), this.ctx.currentTime);
        this.sfxGain.connect(this.ctx.destination);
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
    if (!this.musicEnabled || this.appHidden || !this.currentBgm || this.musicVolume <= 0.001) {
      return 0;
    }
    const base = this.currentBgm === 'lobby' ? 0.24 : 0.21;
    const vol = base * clamp01(this.musicVolume);
    return this.bgmDucked ? vol * 0.35 : vol;
  }

  private getTargetSfxGain(): number {
    if (!this.enabled || this.soundVolume <= 0.001) return 0;
    return clamp01(this.soundVolume);
  }

  private updateBgmGain() {
    if (!this.ctx || !this.bgmGain) return;
    try {
      this.bgmGain.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.045);
    } catch {
      // ignore
    }
  }

  private updateSfxGain() {
    if (!this.ctx || !this.sfxGain) return;
    try {
      this.sfxGain.gain.setTargetAtTime(this.getTargetSfxGain(), this.ctx.currentTime, 0.02);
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
    if (!this.musicEnabled || this.musicVolume <= 0.001 || this.appHidden || !this.currentBgm) {
      return;
    }
    const ctx = this.ensureContext(true);
    if (!ctx || ctx.state !== 'running') return;

    this.stopScheduler();
    this.loopOriginTime = ctx.currentTime + 0.04;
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
    if (!this.musicEnabled || this.musicVolume <= 0.001 || this.appHidden || !this.currentBgm) {
      this.stopScheduler();
      return;
    }
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.bgmFilter) return;

    const events = this.currentBgm === 'lobby' ? LOBBY_EVENTS : BATTLE_EVENTS;
    const bpm = this.currentBgm === 'lobby' ? LOBBY_BPM : BATTLE_BPM;
    const totalBeats = this.currentBgm === 'lobby' ? LOBBY_BEATS : BATTLE_BEATS;
    const secPerBeat = 60 / bpm;
    const loopDur = totalBeats * secPerBeat;
    const horizon = ctx.currentTime + 0.18;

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
        this.triggerBgmEvent(ctx, this.bgmFilter, ev, Math.max(ctx.currentTime, evTime), secPerBeat);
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
    dest: AudioNode,
    ev: ScheduledEvent,
    time: number,
    secPerBeat: number
  ) {
    try {
      if (ev.kind === 'thump') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(88, time);
        osc.frequency.exponentialRampToValueAtTime(46, time + 0.12);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
        osc.connect(g);
        g.connect(dest);
        osc.start(time);
        osc.stop(time + 0.16);
        return;
      }

      if (ev.kind === 'brush') {
        if (!this.noiseBuffer) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(650, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.022);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
        src.connect(lp);
        lp.connect(g);
        g.connect(dest);
        src.start(time);
        src.stop(time + 0.1);
        return;
      }

      if (typeof ev.midi !== 'number') return;
      const freq = midiToFreq(ev.midi);
      const dur = Math.max(0.14, (ev.durBeats || 0.5) * secPerBeat * 0.96);

      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      if (ev.kind === 'melody' || ev.kind === 'harp') {
        const over = ctx.createOscillator();
        const overG = ctx.createGain();
        over.type = 'sine';
        over.frequency.setValueAtTime(freq * 2, time);
        overG.gain.setValueAtTime(0.001, time);
        overG.gain.linearRampToValueAtTime(ev.vol * 0.15, time + 0.024);
        overG.gain.exponentialRampToValueAtTime(0.001, time + Math.min(dur, 0.25));
        over.connect(overG);
        overG.connect(dest);
        over.start(time);
        over.stop(time + Math.min(dur, 0.27));
      }

      const attack = ev.kind === 'pad' ? Math.min(0.16, dur * 0.28) : ev.kind === 'melody' ? 0.032 : 0.022;
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(ev.vol, time + attack);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + dur + 0.02);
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
    if (!this.musicEnabled || this.musicVolume <= 0.001 || this.appHidden) {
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
    if (!this.musicEnabled || this.musicVolume <= 0.001) {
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

  public setMusicVolume(volume: number) {
    this.musicVolume = clamp01(volume);
    if (!this.musicEnabled || this.musicVolume <= 0.001) {
      this.stopScheduler();
      this.updateBgmGain();
      return;
    }
    this.updateBgmGain();
    if (this.currentBgm && !this.appHidden && this.schedulerId === null) {
      const ctx = this.ensureContext(true);
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().then(() => this.startScheduler()).catch(() => {});
      } else {
        this.startScheduler();
      }
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.enabled = Boolean(enabled);
    this.updateSfxGain();
  }

  public setSoundVolume(volume: number) {
    this.soundVolume = clamp01(volume);
    this.updateSfxGain();
  }

  public setBgmDucked(ducked: boolean) {
    this.bgmDucked = Boolean(ducked);
    this.updateBgmGain();
  }

  public unlock() {
    const canSfx = this.enabled && this.soundVolume > 0.001;
    const canMusic = this.musicEnabled && this.musicVolume > 0.001;
    if (!canSfx && !canMusic) return;
    const ctx = this.ensureContext(canMusic);
    if (!ctx) return;
    const tryStart = () => {
      if (this.musicEnabled && this.musicVolume > 0.001 && this.currentBgm && !this.appHidden && this.schedulerId === null) {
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
    if (this.musicEnabled && this.musicVolume > 0.001 && this.currentBgm) {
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
    volume = 0.14
  ) {
    const ctx = this.ensureContext(false);
    if (!ctx || !this.sfxGain) return;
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
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio failures
    }
  }

  playClick() {
    this.playTone(540, 720, 0.06, 'triangle', 0.18);
  }

  playShoot() {
    this.playTone(620, 260, 0.055, 'square', 0.085);
  }

  playHit() {
    this.playTone(220, 140, 0.045, 'triangle', 0.095);
  }

  playPop() {
    this.playTone(340, 680, 0.08, 'sine', 0.16);
  }

  playCrateBreak() {
    this.playTone(180, 90, 0.14, 'sawtooth', 0.18);
  }

  playChestUnlock() {
    if (!this.ensureContext(false)) return;
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq * 1.05, 0.14, 'triangle', 0.21), idx * 55);
    });
  }

  playGateBuff() {
    this.playTone(440, 920, 0.16, 'sine', 0.2);
  }

  playDamage() {
    this.playTone(150, 65, 0.22, 'sawtooth', 0.24);
  }

  playVictory() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq, 0.2, 'triangle', 0.24), idx * 90);
    });
  }

  playDefeat() {
    [320, 260, 210, 150].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq * 0.9, 0.22, 'sawtooth', 0.22), idx * 110);
    });
  }

  playExplosion(heavy = false) {
    this.playTone(heavy ? 130 : 190, 36, heavy ? 0.36 : 0.2, 'sawtooth', heavy ? 0.26 : 0.19);
    this.playTone(heavy ? 260 : 340, 55, heavy ? 0.24 : 0.14, 'triangle', heavy ? 0.21 : 0.15);
  }

  playBossShatter() {
    this.playTone(180, 38, 0.55, 'sawtooth', 0.28);
    this.playTone(740, 120, 0.35, 'triangle', 0.21);
    setTimeout(() => this.playTone(980, 1520, 0.28, 'sine', 0.19), 160);
  }
}

export const soundFX = new SoundEngine();
