export type BgmTrack = 'lobby' | 'battle' | 'none';

interface ScheduledEvent {
  beat: number;
  kind: 'melody' | 'sparkle' | 'pad' | 'harp' | 'bass' | 'thump' | 'brush';
  midi?: number;
  durBeats?: number;
  vol: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 118 BPM Bright, Cheerful & Uplifting C-Major Camp Adventure Loop (32 beats = 8 bars)
const LOBBY_BPM = 118;
const LOBBY_BEATS = 32;
const LOBBY_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const C3 = 48, D3 = 50, E3 = 52, F3 = 53, G3 = 55, A3 = 57, B3 = 59;
  const G4 = 67, A4 = 69, B4 = 71;
  const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81, C6 = 84;

  // Uplifting pop-adventure progression: C -> G/B -> Am7 -> Fmaj7 -> C -> G -> F -> G
  const chords: Array<[number, [number, number, number, number]]> = [
    [C3, [64, 67, 72, 76]], // C
    [G3, [62, 67, 71, 74]], // G
    [A3, [64, 67, 72, 76]], // Am7
    [F3, [65, 69, 72, 76]], // Fmaj7
    [C3, [64, 67, 72, 76]], // C
    [G3, [62, 67, 71, 74]], // G
    [F3, [65, 69, 72, 77]], // F
    [G3, [62, 67, 71, 74]], // G
  ];

  chords.forEach(([root, notes], barIdx) => {
    const b0 = barIdx * 4;
    // Bouncy upbeat bassline
    events.push({ beat: b0, kind: 'bass', midi: root - 12, durBeats: 0.9, vol: 0.38 });
    events.push({ beat: b0 + 1.5, kind: 'bass', midi: root - 5, durBeats: 0.55, vol: 0.28 });
    events.push({ beat: b0 + 2.0, kind: 'bass', midi: root, durBeats: 0.9, vol: 0.34 });
    events.push({ beat: b0 + 3.5, kind: 'bass', midi: root - 5, durBeats: 0.45, vol: 0.24 });

    // Warm bright pad foundation
    notes.slice(0, 3).forEach((cn) => {
      events.push({ beat: b0, kind: 'pad', midi: cn - 12, durBeats: 3.6, vol: 0.11 });
    });

    // Bouncy off-beat chord plucks & marimba sparkle
    const arp: Array<[number, number]> = [
      [0.0, notes[0]],
      [0.5, notes[1]],
      [1.0, notes[2]],
      [1.5, notes[3]],
      [2.0, notes[1]],
      [2.5, notes[2]],
      [3.0, notes[3]],
      [3.5, notes[2]],
    ];
    arp.forEach(([off, midi], idx) => {
      events.push({
        beat: b0 + off,
        kind: 'harp',
        midi,
        durBeats: idx % 2 === 1 ? 0.55 : 0.75,
        vol: idx % 2 === 1 ? 0.16 : 0.12,
      });
    });

    // Light cheerful acoustic pop beat
    events.push({ beat: b0, kind: 'thump', vol: 0.24 });
    events.push({ beat: b0 + 2.0, kind: 'thump', vol: 0.21 });
    if (barIdx % 2 === 1) {
      events.push({ beat: b0 + 2.5, kind: 'thump', vol: 0.16 });
    }
    events.push({ beat: b0 + 1.0, kind: 'brush', vol: 0.13 });
    events.push({ beat: b0 + 3.0, kind: 'brush', vol: 0.14 });
    events.push({ beat: b0 + 3.5, kind: 'brush', vol: 0.08 });
  });

  // Joyful, singable, energetic sunshine melody
  const melody: Array<[number, number, number]> = [
    [0.0, E5, 0.75], [0.75, G5, 0.75], [1.5, C6, 0.9], [2.5, G5, 0.75], [3.25, E5, 0.7],
    [4.0, D5, 0.75], [4.75, E5, 0.75], [5.5, G5, 1.0], [6.75, D5, 1.0],
    [8.0, C5, 0.75], [8.75, E5, 0.75], [9.5, A5, 0.9], [10.5, G5, 0.75], [11.25, E5, 0.7],
    [12.0, F5, 0.75], [12.75, G5, 0.75], [13.5, A5, 0.9], [14.5, G5, 1.2],
    [16.0, G5, 0.75], [16.75, E5, 0.75], [17.5, C5, 0.75], [18.25, D5, 0.75], [19.0, E5, 0.9],
    [20.0, D5, 0.75], [20.75, G5, 0.75], [21.5, B4, 0.75], [22.25, D5, 0.75], [23.0, G5, 0.9],
    [24.0, A5, 0.75], [24.75, G5, 0.75], [25.5, F5, 0.75], [26.25, E5, 0.75], [27.0, F5, 0.9],
    [28.0, G5, 1.0], [29.0, A5, 0.5], [29.5, G5, 0.5], [30.0, E5, 0.75], [30.75, D5, 1.0],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.36 });
  });

  // Bright glockenspiel sparkle accents on phrase starts
  [0, 8, 16, 24].forEach((b) => {
    events.push({ beat: b + 1.5, kind: 'sparkle', midi: C6, durBeats: 0.65, vol: 0.14 });
    events.push({ beat: b + 3.5, kind: 'sparkle', midi: G5, durBeats: 0.55, vol: 0.11 });
  });

  // Keep unused imports referenced cleanly
  void D3;
  void E3;
  void B3;
  void G4;
  void A4;

  events.sort((a, b) => a.beat - b.beat);
  return events;
})();

// 132 BPM Energetic, Heroic & Positive Defense March Loop (32 beats = 8 bars)
const BATTLE_BPM = 132;
const BATTLE_BEATS = 32;
const BATTLE_EVENTS: ScheduledEvent[] = (() => {
  const events: ScheduledEvent[] = [];
  const C2 = 36, D2 = 38, E2 = 40, F2 = 41, G2 = 43, A2 = 45;
  const G4 = 67, A4 = 69, B4 = 71;
  const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81, C6 = 84;

  // Bright heroic anime-arcade progression: C -> G -> Am -> F -> Dm7 -> G -> F -> G
  const chords: Array<[number, [number, number, number, number]]> = [
    [C2, [64, 67, 72, 76]],
    [G2, [62, 67, 71, 74]],
    [A2, [64, 67, 72, 76]],
    [F2, [65, 69, 72, 77]],
    [D2, [65, 69, 72, 76]],
    [G2, [62, 67, 71, 74]],
    [F2, [65, 69, 72, 77]],
    [G2, [67, 71, 74, 79]],
  ];

  chords.forEach(([root, notes], barIdx) => {
    const b0 = barIdx * 4;
    // Driving octave-bounce bass
    for (let i = 0; i < 8; i++) {
      const midi = i % 2 === 0 ? root : root + 12;
      events.push({
        beat: b0 + i * 0.5,
        kind: 'bass',
        midi,
        durBeats: 0.42,
        vol: i % 2 === 0 ? 0.34 : 0.24,
      });
    }

    // Energetic pad
    notes.slice(0, 3).forEach((cn) => {
      events.push({ beat: b0, kind: 'pad', midi: cn - 12, durBeats: 3.6, vol: 0.1 });
    });

    // Fast rhythmic arcade arpeggio
    for (let idx = 0; idx < 8; idx++) {
      events.push({
        beat: b0 + idx * 0.5,
        kind: 'harp',
        midi: notes[idx % 4],
        durBeats: 0.48,
        vol: idx % 2 === 0 ? 0.14 : 0.11,
      });
    }

    // Driving pop-rock rhythm
    events.push({ beat: b0, kind: 'thump', vol: 0.28 });
    events.push({ beat: b0 + 1.5, kind: 'thump', vol: 0.2 });
    events.push({ beat: b0 + 2.0, kind: 'thump', vol: 0.26 });
    events.push({ beat: b0 + 1.0, kind: 'brush', vol: 0.17 });
    events.push({ beat: b0 + 3.0, kind: 'brush', vol: 0.18 });
    events.push({ beat: b0 + 0.5, kind: 'brush', vol: 0.08 });
    events.push({ beat: b0 + 2.5, kind: 'brush', vol: 0.08 });
    events.push({ beat: b0 + 3.5, kind: 'brush', vol: 0.09 });
  });

  // Heroic uplifting lead melody
  const melody: Array<[number, number, number]> = [
    [0.0, C5, 0.5], [0.5, E5, 0.5], [1.0, G5, 0.9], [2.0, C6, 0.9], [3.0, G5, 0.85],
    [4.0, B4, 0.5], [4.5, D5, 0.5], [5.0, G5, 0.9], [6.0, A5, 0.5], [6.5, G5, 0.5], [7.0, D5, 0.85],
    [8.0, E5, 0.5], [8.5, G5, 0.5], [9.0, A5, 0.9], [10.0, G5, 0.5], [10.5, E5, 0.5], [11.0, C5, 0.85],
    [12.0, F5, 0.75], [12.75, G5, 0.75], [13.5, A5, 0.9], [14.5, G5, 1.2],
    [16.0, D5, 0.5], [16.5, F5, 0.5], [17.0, A5, 0.9], [18.0, G5, 0.5], [18.5, F5, 0.5], [19.0, E5, 0.85],
    [20.0, D5, 0.5], [20.5, G5, 0.5], [21.0, B4, 0.75], [21.75, D5, 0.75], [22.5, G5, 1.2],
    [24.0, F5, 0.5], [24.5, A5, 0.5], [25.0, C6, 0.9], [26.0, A5, 0.5], [26.5, G5, 0.5], [27.0, F5, 0.85],
    [28.0, G5, 0.75], [28.75, A5, 0.75], [29.5, B4, 0.5], [30.0, G5, 0.75], [30.75, C6, 1.0],
  ];
  melody.forEach(([beat, midi, durBeats]) => {
    events.push({ beat, kind: 'melody', midi, durBeats, vol: 0.36 });
  });

  [0, 16, 24].forEach((b) => {
    events.push({ beat: b + 2.0, kind: 'sparkle', midi: C6, durBeats: 0.5, vol: 0.14 });
  });

  void E2;
  void G4;
  void A4;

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
  private bgmCompressor: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;

  public enabled = true;
  public musicEnabled = true;
  public soundVolume = 0.85;
  public musicVolume = 0.78;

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
      if (!this.bgmGain || !this.bgmFilter || !this.bgmCompressor) {
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.setValueAtTime(5800, this.ctx.currentTime);
        this.bgmFilter.Q.setValueAtTime(0.45, this.ctx.currentTime);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.getTargetBgmGain(), this.ctx.currentTime);

        this.bgmCompressor = this.ctx.createDynamicsCompressor();
        this.bgmCompressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        this.bgmCompressor.knee.setValueAtTime(14, this.ctx.currentTime);
        this.bgmCompressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        this.bgmCompressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
        this.bgmCompressor.release.setValueAtTime(0.16, this.ctx.currentTime);

        this.bgmFilter.connect(this.bgmGain);
        this.bgmGain.connect(this.bgmCompressor);
        this.bgmCompressor.connect(this.ctx.destination);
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
    const base = this.currentBgm === 'lobby' ? 0.56 : 0.52;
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
        osc.frequency.setValueAtTime(118, time);
        osc.frequency.exponentialRampToValueAtTime(48, time + 0.11);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
        osc.connect(g);
        g.connect(dest);
        osc.start(time);
        osc.stop(time + 0.15);
        return;
      }

      if (ev.kind === 'brush') {
        if (!this.noiseBuffer) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(2400, time);
        hp.Q.setValueAtTime(0.8, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(ev.vol, time + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
        src.connect(hp);
        hp.connect(g);
        g.connect(dest);
        src.start(time);
        src.stop(time + 0.09);
        return;
      }

      if (typeof ev.midi !== 'number') return;
      const freq = midiToFreq(ev.midi);
      const dur = Math.max(0.12, (ev.durBeats || 0.5) * secPerBeat * 0.92);

      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type =
        ev.kind === 'melody' || ev.kind === 'bass'
          ? 'triangle'
          : 'sine';
      osc.frequency.setValueAtTime(freq, time);

      if (ev.kind === 'melody' || ev.kind === 'harp' || ev.kind === 'sparkle') {
        const over = ctx.createOscillator();
        const overG = ctx.createGain();
        over.type = 'sine';
        over.frequency.setValueAtTime(freq * 2, time);
        overG.gain.setValueAtTime(0.001, time);
        overG.gain.linearRampToValueAtTime(
          ev.vol * (ev.kind === 'sparkle' ? 0.32 : 0.22),
          time + 0.015
        );
        overG.gain.exponentialRampToValueAtTime(0.001, time + Math.min(dur, 0.24));
        over.connect(overG);
        overG.connect(dest);
        over.start(time);
        over.stop(time + Math.min(dur, 0.26));
      }

      const attack =
        ev.kind === 'pad' ? Math.min(0.12, dur * 0.25) : ev.kind === 'melody' ? 0.014 : 0.012;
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

  playBossWarning() {
    [0, 360].forEach((delay) => {
      setTimeout(() => {
        this.playTone(580, 420, 0.22, 'sawtooth', 0.16);
        this.playTone(880, 660, 0.22, 'triangle', 0.18);
      }, delay);
    });
  }
}

export const soundFX = new SoundEngine();
