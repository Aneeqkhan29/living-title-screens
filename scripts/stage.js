// Runs a theme on a canvas: sizing, frame rate, pausing and clean-up.

const WIDTH = 1920;
const HEIGHT = 1080;
const FRAME_MS = 1000 / 30;

export class Stage {
  #canvas;
  #ctx;
  #scene;
  #still;
  #raf = 0;
  #last = 0;
  #time = 0;
  #observer;

  constructor(canvas, theme, { still = false, alpha = false } = {}) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext("2d", { alpha });
    this.#scene = theme.create();
    this.#still = still;
    this.#observer = new ResizeObserver(() => this.#resize());
    this.#observer.observe(canvas);
    // Let fire and rain fill in before the first visible frame.
    this.#resize(false);
    for (let i = 0; i < 60; i++) this.#paint(1 / 30, i < 59);
    if (!still) this.#raf = requestAnimationFrame(this.#tick);
  }

  #resize(repaint = true) {
    const { clientWidth: w, clientHeight: h } = this.#canvas;
    if (!w || !h) return;
    // Never render more pixels than the artwork needs.
    const k = Math.min(1, WIDTH / w, HEIGHT / h);
    this.#canvas.width = Math.round(w * k);
    this.#canvas.height = Math.round(h * k);
    if (repaint) this.#paint(0);
  }

  #paint(dt, simulateOnly = false) {
    this.#time += dt;
    const { width: w, height: h } = this.#canvas;
    const scale = Math.max(w / WIDTH, h / HEIGHT);
    this.#ctx.setTransform(scale, 0, 0, scale, (w - WIDTH * scale) / 2, (h - HEIGHT * scale) / 2);
    this.#scene.draw(this.#ctx, this.#time, dt, simulateOnly);
  }

  #tick = (now) => {
    this.#raf = requestAnimationFrame(this.#tick);
    const elapsed = now - this.#last;
    if (elapsed < FRAME_MS - 2) return;
    this.#last = now;
    this.#paint(Math.min(elapsed / 1000, 0.1));
  };

  destroy() {
    cancelAnimationFrame(this.#raf);
    this.#observer.disconnect();
    this.#canvas.width = this.#canvas.height = 0;
  }
}
