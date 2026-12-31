import { MelodyNote, midiToFreq } from "@/shared/lib/music";

export interface PlayOpts {
  bpm?: number;
  instrument?: "bell" | "box";
  volume?: number;
  onStep?: (index: number) => void; // -1 = конец подсветки
  onEnd?: () => void;
}

const AMB_BARS = [
  [69, 72, 76, 72, 69, 72, 76, 72],
  [65, 69, 72, 69, 65, 69, 72, 69],
  [67, 72, 76, 72, 67, 72, 76, 72],
  [67, 71, 74, 71, 67, 71, 74, 71],
];
const AMB_ROOTS = [57, 53, 60, 55];
const AMB_EIGHTH = 60 / 72 / 2;
const AMB_BAR = AMB_EIGHTH * 8;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private melodyNodes = new Set<OscillatorNode>();
  private melodyTimeouts: number[] = [];
  private ambienceNodes = new Set<OscillatorNode>();
  private ambTimer: number | null = null;
  private nextBar = 0;
  private barIdx = 0;
  private muted = false;
  unlocked = false;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const C =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!C) return;
      this.ctx = new C();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.9;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.9;
      this.sfxBus.connect(this.master);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.unlocked = true;
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {
      /* звук недоступен — игра продолжается молча */
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.03);
  }

  suspend() {
    this.ctx?.suspend().catch(() => {});
  }
  resume() {
    if (this.unlocked) this.ctx?.resume().catch(() => {});
  }

  private osc(
    bus: GainNode,
    freq: number,
    when: number,
    dur: number,
    vol: number,
    type: OscillatorType,
    set?: Set<OscillatorNode>,
  ) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    g.connect(bus);
    o.start(when);
    o.stop(when + dur + 0.05);
    set?.add(o);
    o.onended = () => {
      set?.delete(o);
      o.disconnect();
      g.disconnect();
    };
  }

  private bellAt(
    freq: number,
    when: number,
    vol: number,
    dur: number,
    set?: Set<OscillatorNode>,
  ) {
    if (!this.ctx || !this.sfxBus) return;
    const bus = set === this.ambienceNodes ? this.musicBus! : this.sfxBus;
    const partials: Array<[number, number, number]> = [
      [1, 1, dur],
      [2.76, 0.35, dur * 0.6],
      [5.4, 0.12, dur * 0.35],
    ];
    for (const [ratio, gain, d] of partials) {
      this.osc(
        bus,
        freq * ratio,
        when,
        Math.max(0.12, d),
        vol * gain,
        "sine",
        set,
      );
    }
  }

  private boxAt(
    freq: number,
    when: number,
    vol: number,
    dur: number,
    set?: Set<OscillatorNode>,
  ) {
    if (!this.ctx || !this.sfxBus) return;
    const bus = set === this.ambienceNodes ? this.musicBus! : this.sfxBus;
    this.osc(bus, freq, when, dur, vol, "sine", set);
    this.osc(bus, freq * 4, when, dur * 0.4, vol * 0.16, "sine", set);
  }

  private blip(
    f0: number,
    f1: number,
    dur: number,
    vol: number,
    type: OscillatorType = "triangle",
    delay = 0,
  ) {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  private noise(
    when: number,
    dur: number,
    vol: number,
    f0: number,
    f1: number,
    type: BiquadFilterType,
  ) {
    if (!this.ctx || !this.noiseBuf || !this.sfxBus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = type;
    flt.Q.value = 1;
    flt.frequency.setValueAtTime(f0, when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), when + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxBus);
    src.start(when);
    src.stop(when + dur + 0.05);
    src.onended = () => {
      src.disconnect();
      flt.disconnect();
      g.disconnect();
    };
  }

  playBell(midi: number) {
    if (!this.ctx) return;
    this.bellAt(midiToFreq(midi), this.ctx.currentTime, 0.26, 1.2);
  }

  // ---- SFX ----
  click() {
    this.blip(700, 480, 0.07, 0.1);
  }
  navTick() {
    this.blip(880, 880, 0.035, 0.045, "sine");
  }
  correct() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [72, 76, 79, 84].forEach((m, i) =>
      this.boxAt(midiToFreq(m), t + i * 0.07, 0.16, 0.55),
    );
  }
  wrong() {
    this.blip(300, 220, 0.18, 0.11);
    this.blip(220, 165, 0.22, 0.09, "triangle", 0.12);
  }
  star() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [1568, 2093, 2637].forEach((f, i) =>
      this.bellAt(f, t + i * 0.05, 0.1, 0.5),
    );
  }
  sleigh() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++)
      this.noise(t + i * 0.09, 0.07, 0.11, 6000, 7000, "highpass");
  }
  whoosh() {
    if (!this.ctx) return;
    this.noise(this.ctx.currentTime, 0.3, 0.08, 400, 1600, "bandpass");
  }
  fanfare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const chords = [
      [60, 64, 67],
      [65, 69, 72],
      [67, 71, 74],
    ];
    chords.forEach((ch, i) =>
      ch.forEach((m) => this.boxAt(midiToFreq(m), t + i * 0.18, 0.11, 0.5)),
    );
    [72, 76, 79, 84].forEach((m) =>
      this.bellAt(midiToFreq(m), t + 0.6, 0.14, 1.3),
    );
    for (let i = 0; i < 3; i++)
      this.noise(t + 0.6 + i * 0.09, 0.07, 0.1, 6000, 7000, "highpass");
  }
  pop() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.25, 0.14, 900, 150, "lowpass");
    this.blip(140, 60, 0.2, 0.12, "sine");
  }
  chime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.bellAt(midiToFreq(52), t, 0.42, 3.0);
    this.noise(t, 0.1, 0.08, 300, 120, "lowpass");
  }

  // ---- Мелодии ----
  playMelody(notes: MelodyNote[], opts: PlayOpts = {}) {
    this.stopMelody();
    const {
      bpm = 120,
      instrument = "bell",
      volume = 0.22,
      onStep,
      onEnd,
    } = opts;
    const beat = 60 / bpm;
    let acc = 0;
    const timeouts: number[] = [];
    notes.forEach((note, i) => {
      const at = acc;
      if (this.ctx && note.m > 0) {
        const when = this.ctx.currentTime + 0.06 + at;
        const dur = Math.min(1.6, beat * note.d * 1.4);
        if (instrument === "bell")
          this.bellAt(midiToFreq(note.m), when, volume, dur, this.melodyNodes);
        else
          this.boxAt(
            midiToFreq(note.m),
            when,
            volume,
            Math.min(1.1, dur),
            this.melodyNodes,
          );
      }
      timeouts.push(window.setTimeout(() => onStep?.(i), (at + 0.06) * 1000));
      acc += beat * note.d;
    });
    const endMs = (acc + 0.15) * 1000;
    timeouts.push(
      window.setTimeout(() => {
        onStep?.(-1);
        onEnd?.();
      }, endMs),
    );
    this.melodyTimeouts = timeouts;
    return { durationMs: endMs, stop: () => this.stopMelody() };
  }

  stopMelody() {
    this.melodyTimeouts.forEach((id) => clearTimeout(id));
    this.melodyTimeouts = [];
    this.melodyNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        /* уже остановлен */
      }
    });
    this.melodyNodes.clear();
  }

  // ---- Фоновая музыка ----
  startAmbience() {
    if (!this.ctx || this.ambTimer !== null) return;
    this.nextBar = this.ctx.currentTime + 0.15;
    this.barIdx = 0;
    this.ambTimer = window.setInterval(() => {
      if (!this.ctx) return;
      while (this.nextBar < this.ctx.currentTime + 0.9) {
        this.scheduleBar(this.nextBar, this.barIdx);
        this.barIdx++;
        this.nextBar += AMB_BAR;
      }
    }, 250);
  }

  stopAmbience() {
    if (this.ambTimer !== null) {
      clearInterval(this.ambTimer);
      this.ambTimer = null;
    }
    this.ambienceNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        /* noop */
      }
    });
    this.ambienceNodes.clear();
  }

  private scheduleBar(t: number, idx: number) {
    if (!this.ctx || !this.musicBus) return;
    const bar = AMB_BARS[idx % 4];
    this.osc(
      this.musicBus,
      midiToFreq(AMB_ROOTS[idx % 4] - 12),
      t,
      AMB_BAR * 0.95,
      0.05,
      "sine",
      this.ambienceNodes,
    );
    bar.forEach((m, i) =>
      this.boxAt(
        midiToFreq(m),
        t + i * AMB_EIGHTH,
        0.045,
        0.5,
        this.ambienceNodes,
      ),
    );
    if (idx % 4 === 3) {
      [76, 74, 72, 69].forEach((m, i) =>
        this.bellAt(
          midiToFreq(m),
          t + i * AMB_EIGHTH * 2,
          0.03,
          1.2,
          this.ambienceNodes,
        ),
      );
    }
  }
}

export const engine = new AudioEngine();
