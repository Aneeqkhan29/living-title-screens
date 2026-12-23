// Drawing tools shared by the themes. Scenes are painted in a 1920x1080 space.

export const W = 1920;
export const H = 1080;
const LIGHT_SCALE = 1 / 6;

export function layer(w, h, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d"));
  return canvas;
}

// Seeded, so the room looks the same for every player.
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

export function glowSprite(size, stops) {
  return layer(size, size, (c) => {
    const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, color] of stops) g.addColorStop(at, color);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  });
}

export function plank(c, rnd, x, y, w, h, [r, g, b], vertical = true) {
  const k = 0.8 + rnd() * 0.4;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = rgb(r * k, g * k, b * k);
  c.fillRect(x, y, w, h);
  const across = vertical ? w : h;
  const along = vertical ? h : w;
  for (let i = 0; i < across / 3; i++) {
    const p = rnd() * across;
    const bend = (rnd() - 0.5) * 14;
    c.strokeStyle = rnd() < 0.7 ? rgb(20, 8, 2, 0.1 + rnd() * 0.22) : rgb(255, 205, 140, 0.05 + rnd() * 0.08);
    c.lineWidth = 0.6 + rnd() * 1.6;
    c.beginPath();
    if (vertical) {
      c.moveTo(x + p, y);
      c.bezierCurveTo(x + p + bend, y + along * 0.33, x + p - bend, y + along * 0.66, x + p + bend * 0.4, y + along);
    } else {
      c.moveTo(x, y + p);
      c.bezierCurveTo(x + along * 0.33, y + p + bend * 0.5, x + along * 0.66, y + p - bend * 0.5, x + along, y + p);
    }
    c.stroke();
  }
  if (rnd() < 0.55) {
    const kx = x + w * (0.3 + rnd() * 0.4);
    const ky = y + h * (0.15 + rnd() * 0.7);
    for (let i = 4; i > 0; i--) {
      c.strokeStyle = rgb(25, 10, 3, 0.35);
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(kx, ky, i * (vertical ? 2.4 : 4.5), i * (vertical ? 5 : 2), 0, 0, 7);
      c.stroke();
    }
  }
  c.fillStyle = rgb(255, 215, 160, 0.12);
  vertical ? c.fillRect(x, y, 2, h) : c.fillRect(x, y, w, 2);
  c.fillStyle = rgb(8, 3, 1, 0.75);
  vertical ? c.fillRect(x + w - 3, y, 3, h) : c.fillRect(x, y + h - 3, w, 3);
  c.restore();
}

export function stone(c, rnd, x, y, w, h) {
  const k = 0.75 + rnd() * 0.45;
  const warm = rnd() * 16;
  c.save();
  c.beginPath();
  c.roundRect(x + 2, y + 2, w - 4, h - 4, 7 + rnd() * 6);
  c.fillStyle = rgb(122 * k + warm, 112 * k + warm * 0.5, 102 * k);
  c.fill();
  c.clip();
  for (let i = 0; i < (w * h) / 110; i++) {
    c.fillStyle = rnd() < 0.5 ? rgb(0, 0, 0, rnd() * 0.16) : rgb(255, 240, 215, rnd() * 0.12);
    c.beginPath();
    c.arc(x + rnd() * w, y + rnd() * h, 0.6 + rnd() * 2.6, 0, 7);
    c.fill();
  }
  c.strokeStyle = rgb(255, 235, 205, 0.22);
  c.lineWidth = 3;
  c.strokeRect(x + 3, y + 4, w + 9, h + 9);
  c.fillStyle = rgb(0, 0, 0, 0.28);
  c.fillRect(x, y + h - 9, w, 9);
  c.restore();
}

export function stoneWall(c, rnd, x, y, w, h, row) {
  c.fillStyle = "#1c1714";
  c.fillRect(x, y, w, h);
  for (let ry = y; ry < y + h; ry += row) {
    let rx = x;
    while (rx < x + w) {
      let sw = row * (1 + rnd() * 1.1);
      if (x + w - rx - sw < row * 0.7) sw = x + w - rx;
      stone(c, rnd, rx, ry, sw, Math.min(row, y + h - ry));
      rx += sw;
    }
  }
}

export function archPath(c, { x, y, w, h }) {
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + w / 2);
  c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  c.lineTo(x + w, y + h);
  c.closePath();
}

export function candleStick(c, { x, y, s }) {
  const h = 78 * s;
  c.fillStyle = "#6d5330";
  c.beginPath();
  c.ellipse(x, y + h, 38 * s, 10 * s, 0, 0, 7);
  c.fill();
  const g = c.createLinearGradient(x - 14 * s, 0, x + 14 * s, 0);
  g.addColorStop(0, "#c9b083");
  g.addColorStop(0.5, "#fff0cd");
  g.addColorStop(1, "#b79a6b");
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(x - 13 * s, y + 6, 26 * s, h - 4, 5 * s);
  c.fill();
  c.beginPath();
  c.ellipse(x - 8 * s, y + 22 * s, 6 * s, 16 * s, 0, 0, 7);
  c.fill();
  c.strokeStyle = "#1a0e07";
  c.lineWidth = 2.5 * s;
  c.beginPath();
  c.moveTo(x, y + 8);
  c.lineTo(x, y - 4 * s);
  c.stroke();
}

/** Smooth, irregular flicker between about 0.8 and 1. */
export function flicker(time, seed = 0) {
  return 0.9 + 0.05 * Math.sin(time * 7.3 + seed) + 0.03 * Math.sin(time * 13.7 + seed * 2) + 0.02 * Math.sin(time * 23 + seed * 3);
}

export function glow(c, sprite, x, y, size, alpha, height = size) {
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.drawImage(sprite, x - size / 2, y - height / 2, size, height);
}

export const warmGlow = () => glowSprite(256, [[0, "rgba(255,206,140,1)"], [0.25, "rgba(255,158,82,.72)"], [0.6, "rgba(205,88,34,.25)"], [1, "rgba(120,40,10,0)"]]);

/** A small canvas that is multiplied over a fully lit scene. */
export class LightMap {
  #canvas = layer(W * LIGHT_SCALE, H * LIGHT_SCALE, () => {});
  #ctx = this.#canvas.getContext("2d");
  #ambient;

  constructor(ambient) { this.#ambient = ambient; }

  apply(target, paint) {
    const c = this.#ctx;
    c.setTransform(LIGHT_SCALE, 0, 0, LIGHT_SCALE, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = this.#ambient;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    paint(c);
    target.globalAlpha = 1;
    target.globalCompositeOperation = "multiply";
    target.drawImage(this.#canvas, 0, 0, W, H);
    target.globalCompositeOperation = "source-over";
  }
}

const flameSprites = () => [
  glowSprite(64, [[0, "rgba(255,225,150,.5)"], [0.4, "rgba(255,170,65,.26)"], [1, "rgba(255,140,30,0)"]]),
  glowSprite(64, [[0, "rgba(255,150,45,.5)"], [0.5, "rgba(250,100,20,.22)"], [1, "rgba(220,60,5,0)"]]),
  glowSprite(64, [[0, "rgba(225,75,18,.42)"], [0.5, "rgba(170,35,6,.17)"], [1, "rgba(110,15,0,0)"]])
];

/** Particle fire. `scale` 1 is a hearth; torches are about 0.45. */
export class Fire {
  #x; #y; #s; #rate;
  #sprites = flameSprites();
  #flames = [];
  #sparks = [];
  #spawn = 0;

  constructor(x, y, scale = 1, rate = 95) {
    this.#x = x;
    this.#y = y;
    this.#s = scale;
    this.#rate = rate;
  }

  step(dt) {
    this.#spawn += dt * this.#rate;
    for (; this.#spawn >= 1; this.#spawn--) {
      const spread = (Math.random() + Math.random() - 1) * 95;
      this.#flames.push({
        x: spread, y: -4 + Math.random() * 12, vx: -spread * 0.45,
        vy: -(95 + Math.random() * 125) * (1.15 - Math.abs(spread) / 130), age: 0,
        life: 0.65 + Math.random() * 0.75, size: 58 + Math.random() * 52, p: Math.random() * 7
      });
      if (Math.random() < 0.07) {
        this.#sparks.push({ x: spread, y: -40, vx: (Math.random() - 0.5) * 60, vy: -110 - Math.random() * 130, age: 0, life: 1 + Math.random() * 1.2 });
      }
    }
    for (const f of this.#flames) {
      f.age += dt;
      f.x += (f.vx + Math.sin(f.age * 9 + f.p) * 26) * dt;
      f.y += f.vy * dt;
    }
    for (const k of this.#sparks) {
      k.age += dt;
      k.x += (k.vx + Math.sin(k.age * 6 + k.vy) * 45) * dt;
      k.y += k.vy * dt;
    }
    this.#flames = this.#flames.filter((f) => f.age < f.life);
    this.#sparks = this.#sparks.filter((k) => k.age < k.life);
  }

  /** Draw with the "lighter" composite mode. `clip` keeps flames inside a rectangle. */
  draw(c, clip) {
    c.save();
    if (clip) {
      c.beginPath();
      c.rect(...clip);
      c.clip();
    }
    c.translate(this.#x, this.#y);
    c.scale(this.#s, this.#s);
    for (const f of this.#flames) {
      const k = f.age / f.life;
      const size = f.size * (1 - k * 0.68);
      c.globalAlpha = Math.min(1, k * 7) * (1 - k);
      c.drawImage(this.#sprites[k < 0.3 ? 0 : k < 0.62 ? 1 : 2], f.x - size * 0.36, f.y - size * 0.8, size * 0.72, size * 1.5);
    }
    c.restore();
    c.fillStyle = "#ffb04a";
    for (const k of this.#sparks) {
      c.globalAlpha = 1 - k.age / k.life;
      c.fillRect(this.#x + k.x * this.#s, this.#y + k.y * this.#s, 3, 3);
    }
  }
}
