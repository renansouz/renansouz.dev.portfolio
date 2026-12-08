/**
 * Trilha de abertura gerada no navegador (Web Audio), sem arquivo de música.
 * Um drone grave, um acorde que cresce devagar e um "boom" quando a cortina sobe.
 * Volume baixo de propósito: é ambiente, não música de fundo de loja.
 */

type Voice = { osc: OscillatorNode[]; gain: GainNode };

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// Progressão em ré menor, voicings abertos: Dm(add9) → B♭maj7 → F/A → C(sus2)
const CHORDS = [
  [50, 57, 62, 64, 65],
  [46, 53, 57, 62, 69],
  [45, 53, 60, 65, 69],
  [48, 55, 62, 64, 67],
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private pads: Voice[] = [];
  private timer: number | null = null;
  private chord = 0;
  running = false;

  private impulse(ctx: AudioContext, seconds = 4.5, decay = 2.6) {
    const rate = ctx.sampleRate;
    const len = rate * seconds;
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  async start() {
    if (this.running) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = this.ctx ?? new Ctx();
    this.ctx = ctx;
    if (ctx.state === "suspended") await ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.ratio.value = 3;
    comp.connect(master);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    reverb.connect(wet).connect(comp);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 380;
    filter.Q.value = 0.6;

    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(filter);
    filter.connect(comp);
    filter.connect(reverb);

    // Abre o filtro devagar: a sensação de "algo está chegando"
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 9);
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.085, now + 3.5);

    // Drone grave (ré)
    const drone = ctx.createGain();
    drone.gain.value = 0.35;
    drone.connect(bus);
    for (const [f, type, det] of [
      [NOTE(38), "sine", 0],
      [NOTE(26), "sine", 0],
      [NOTE(50), "sawtooth", -6],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = det;
      const g = ctx.createGain();
      g.gain.value = type === "sawtooth" ? 0.12 : 0.5;
      o.connect(g).connect(drone);
      o.start();
    }

    // LFO lento no filtro, para o som "respirar"
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    this.master = master;
    this.bus = bus;
    this.filter = filter;
    this.running = true;
    this.playChord();
    this.timer = window.setInterval(() => this.playChord(), 7000);
  }

  private playChord() {
    const ctx = this.ctx;
    const bus = this.bus;
    if (!ctx || !bus) return;
    const t = ctx.currentTime;
    // solta o acorde anterior
    for (const v of this.pads) {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(0, t, 1.4);
      v.osc.forEach((o) => o.stop(t + 6));
    }
    this.pads = [];
    const notes = CHORDS[this.chord % CHORDS.length];
    this.chord++;
    for (const n of notes) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.055, t, 1.8);
      g.connect(bus);
      const osc: OscillatorNode[] = [];
      for (const det of [-9, 0, 8]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = NOTE(n);
        o.detune.value = det;
        o.connect(g);
        o.start(t);
        osc.push(o);
      }
      this.pads.push({ osc, gain: g });
    }
  }

  /** Impacto grave para o momento em que a cortina sobe. */
  hit() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.running) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(34, t + 1.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 2.5);

    // sopro de ruído filtrado
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(1800, t);
    f.frequency.exponentialRampToValueAtTime(200, t + 1.6);
    const ng = ctx.createGain();
    ng.gain.value = 0.18;
    src.connect(f).connect(ng).connect(master);
    src.start(t);

    this.filter?.frequency.setTargetAtTime(2200, t, 0.8);
  }

  stop() {
    const ctx = this.ctx;
    if (!ctx || !this.running) return;
    const t = ctx.currentTime;
    this.master?.gain.cancelScheduledValues(t);
    this.master?.gain.setTargetAtTime(0, t, 0.5);
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.running = false;
    const old = ctx;
    window.setTimeout(() => {
      old.close();
      if (this.ctx === old) this.ctx = null;
    }, 2500);
    this.pads = [];
  }
}
