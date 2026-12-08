/**
 * Trilha a partir de um arquivo (public/audio/...). Mesma interface do SoundEngine.
 * Entra em fade, fica baixa e para em fade.
 */
const VOLUME = 0.22;

export class FileTrack {
  private el: HTMLAudioElement | null = null;
  private raf = 0;
  running = false;

  constructor(private src: string) {}

  private fade(to: number, ms: number, done?: () => void) {
    const el = this.el;
    if (!el) return;
    cancelAnimationFrame(this.raf);
    const from = el.volume;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = from + (to - from) * k;
      if (k < 1) this.raf = requestAnimationFrame(step);
      else done?.();
    };
    this.raf = requestAnimationFrame(step);
  }

  async start() {
    if (this.running) return;
    this.el ??= Object.assign(new Audio(this.src), { loop: true, preload: "auto", volume: 0 });
    this.running = true;
    try {
      await this.el.play();
      this.fade(VOLUME, 2500);
    } catch {
      this.running = false;
    }
  }

  // O arquivo já tem os próprios impactos; nada a fazer quando a cortina sobe.
  hit() {}

  stop() {
    if (!this.running) return;
    this.running = false;
    this.fade(0, 900, () => this.el?.pause());
  }
}
