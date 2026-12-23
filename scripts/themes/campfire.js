// "Campfire Night": a camp under the stars, with mountains behind it.

import { Fire, flicker, glow, glowSprite, H, layer, rgb, seeded, W, warmGlow } from "./kit.js";

const FIRE = { x: 960, y: 935 };

function paintSky(c) {
  const rnd = seeded(5);
  const g = c.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, "#070b1f");
  g.addColorStop(0.45, "#182652");
  g.addColorStop(0.8, "#4a4680");
  g.addColorStop(1, "#8a5f86");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // Milky Way: soft clouds and dense stars along a diagonal.
  const violet = glowSprite(256, [[0, "rgba(150,140,230,.2)"], [0.5, "rgba(95,105,200,.08)"], [1, "rgba(60,70,160,0)"]]);
  const rose = glowSprite(256, [[0, "rgba(235,165,205,.15)"], [0.5, "rgba(170,110,190,.05)"], [1, "rgba(100,60,140,0)"]]);
  for (let i = 0; i < 95; i++) {
    const k = rnd();
    glow(c, rnd() < 0.7 ? violet : rose, 250 + k * 1500 + (rnd() - 0.5) * 160, 640 - k * 640 + (rnd() - 0.5) * 170, 160 + rnd() * 330, 0.75);
  }
  c.globalAlpha = 1;
  const star = (x, y, r, a) => {
    c.fillStyle = rgb(215 + rnd() * 40, 225 + rnd() * 25, 255, a);
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  for (let i = 0; i < 520; i++) star(rnd() * W, rnd() * 700, 0.4 + rnd() * 1.1, 0.25 + rnd() * 0.6);
  for (let i = 0; i < 700; i++) {
    const k = rnd();
    star(250 + k * 1500 + (rnd() + rnd() - 1) * 210, 640 - k * 640 + (rnd() + rnd() - 1) * 180, 0.3 + rnd() * 0.9, 0.2 + rnd() * 0.6);
  }
}

function ridge(c, rnd, base, height, step, color, snow) {
  const points = [];
  for (let x = -step; x <= W + step; x += step) points.push([x + (rnd() - 0.5) * step * 0.5, base - (points.length % 2 ? 1 : 0.42) * height * (0.65 + rnd() * 0.5)]);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-step, H);
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(W + step, H);
  c.fill();
  if (!snow) return;
  c.fillStyle = snow;
  points.forEach(([x, y], i) => {
    const [l, r] = [points[i - 1], points[i + 1]];
    if (!l || !r || l[1] < y || r[1] < y) return;
    const at = (p, k) => [x + (p[0] - x) * k, y + (p[1] - y) * k];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(...at(r, 0.36));
    c.lineTo(x + 12, y + 30);
    c.lineTo(x - 4, y + 52);
    c.lineTo(x - 16, y + 30);
    c.lineTo(...at(l, 0.3));
    c.fill();
  });
}

function pine(c, x, base, height, color) {
  c.fillStyle = color;
  c.fillRect(x - height * 0.015, base - height * 0.1, height * 0.03, height * 0.12);
  for (let i = 0; i < 8; i++) {
    const y = base - height + (height * 0.95 * (i + 1)) / 8;
    const w = height * (0.035 + i * 0.026);
    c.beginPath();
    c.moveTo(x, y - height * 0.2);
    c.quadraticCurveTo(x + w * 0.35, y - height * 0.03, x + w, y + height * 0.012);
    c.quadraticCurveTo(x, y - height * 0.02, x - w, y + height * 0.012);
    c.quadraticCurveTo(x - w * 0.35, y - height * 0.03, x, y - height * 0.2);
    c.fill();
  }
}

function paintFar(c) {
  const rnd = seeded(23);
  ridge(c, rnd, 770, 340, 170, "#343c70", "rgba(190,200,240,.42)");
  ridge(c, rnd, 800, 200, 120, "#232c58");
  for (let x = -20; x < W + 40; x += 22 + rnd() * 24) pine(c, x, 850, 90 + rnd() * 80, "#141d40");
  c.fillStyle = "#141d40";
  c.fillRect(0, 800, W, 98);
}

function tent(c, x, y, s, light, dark) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = dark;
  c.beginPath();
  c.moveTo(0, -225);
  c.lineTo(-250, 0);
  c.lineTo(-30, 14);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.moveTo(0, -225);
  c.quadraticCurveTo(95, -95, 215, 6);
  c.lineTo(-30, 14);
  c.fill();
  c.fillStyle = "#2a1510";
  c.beginPath();
  c.moveTo(10, -165);
  c.quadraticCurveTo(66, -72, 122, 8);
  c.lineTo(28, 12);
  c.fill();
  c.fillStyle = "#f1cf94";
  c.beginPath();
  c.moveTo(10, -165);
  c.quadraticCurveTo(22, -60, 0, 12);
  c.lineTo(30, 12);
  c.quadraticCurveTo(38, -70, 10, -165);
  c.fill();
  c.strokeStyle = "rgba(60,30,14,.5)";
  c.lineWidth = 3;
  for (const k of [0.35, 0.68]) {
    c.beginPath();
    c.moveTo(-10 * k, -225 * (1 - k));
    c.lineTo(-250 * k - 4, -225 * (1 - k));
    c.stroke();
  }
  c.strokeStyle = "#b89a6d";
  c.lineWidth = 2.5;
  for (const [ax, ay] of [[-335, 22], [285, 24]]) {
    c.beginPath();
    c.moveTo(0, -222);
    c.lineTo(ax, ay);
    c.stroke();
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(ax, ay - 12);
    c.lineTo(ax + Math.sign(ax) * 6, ay + 10);
    c.stroke();
    c.lineWidth = 2.5;
  }
  c.strokeStyle = "#7a5230";
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(0, -250);
  c.lineTo(0, -215);
  c.stroke();
  c.fillStyle = "#d1493a";
  c.beginPath();
  c.moveTo(2, -250);
  c.lineTo(48, -238);
  c.lineTo(2, -224);
  c.fill();
  c.restore();
}

function log(c, x, y, len, r, turn) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, "#a8713f");
  g.addColorStop(1, "#4b2a14");
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(-len / 2, -r, len, r * 2, r * 0.8);
  c.fill();
  c.strokeStyle = "rgba(40,18,6,.45)";
  c.lineWidth = 2;
  for (let i = -2; i < 3; i++) {
    c.beginPath();
    c.moveTo(-len / 2 + r, (i * r) / 3);
    c.lineTo(len / 2 - r, (i * r) / 3 + 2);
    c.stroke();
  }
  for (const [k, color] of [[1, "#d9a566"], [0.68, "#b98146"], [0.36, "#d9a566"]]) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(-len / 2 + r * 0.5, 0, r * 0.55 * k, r * 0.98 * k, 0, 0, 7);
    c.fill();
  }
  c.restore();
}

function paintCamp(c) {
  const rnd = seeded(64);
  const g = c.createLinearGradient(0, 850, 0, H);
  g.addColorStop(0, "#6f8a52");
  g.addColorStop(1, "#465c37");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 880);
  c.bezierCurveTo(420, 836, 760, 868, 1000, 862);
  c.bezierCurveTo(1350, 852, 1640, 842, W, 884);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.fill();
  // Trodden earth around the fire.
  c.fillStyle = "#97774c";
  c.beginPath();
  c.ellipse(FIRE.x, 985, 520, 78, 0, 0, 7);
  c.fill();
  for (let i = 0; i < 520; i++) {
    const x = rnd() * W;
    const y = 880 + rnd() * 200;
    const inside = ((x - FIRE.x) / 520) ** 2 + ((y - 985) / 78) ** 2 < 1;
    c.fillStyle = inside ? rgb(120 + rnd() * 60, 95 + rnd() * 45, 62, 0.6) : rgb(80 + rnd() * 50, 115 + rnd() * 50, 60, 0.7);
    if (inside) {
      c.beginPath();
      c.ellipse(x, y, 2 + rnd() * 6, 1 + rnd() * 3, 0, 0, 7);
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(x - 3, y);
      c.lineTo(x + (rnd() - 0.5) * 12, y - 10 - rnd() * 16);
      c.lineTo(x + 3, y);
      c.fill();
    }
  }

  tent(c, 430, 912, 1.05, "#d69a52", "#9a6431");
  tent(c, 1590, 905, 0.86, "#5f97a8", "#3c6777");

  log(c, 690, 992, 250, 27, -0.05);
  log(c, 1240, 1000, 260, 28, 0.06);

  // Backpack and bedroll by the left log.
  c.fillStyle = "#8b4f2b";
  c.beginPath();
  c.roundRect(556, 898, 78, 92, 18);
  c.fill();
  c.fillStyle = "#a9653a";
  c.beginPath();
  c.roundRect(552, 892, 86, 44, 16);
  c.fill();
  c.fillStyle = "#d6b16b";
  c.fillRect(588, 928, 14, 16);
  c.fillStyle = "#6f8f6a";
  c.beginPath();
  c.roundRect(546, 868, 98, 28, 14);
  c.fill();
  c.fillStyle = "#4c6a4a";
  c.beginPath();
  c.arc(560, 882, 12, 0, 7);
  c.fill();

  // Lute against the right log.
  c.save();
  c.translate(1352, 958);
  c.rotate(0.42);
  c.fillStyle = "#5b3218";
  c.fillRect(-7, -150, 14, 110);
  c.fillRect(-13, -172, 26, 26);
  c.fillStyle = "#c98645";
  c.beginPath();
  c.moveTo(0, -62);
  c.bezierCurveTo(62, -22, 50, 48, 0, 50);
  c.bezierCurveTo(-50, 48, -62, -22, 0, -62);
  c.fill();
  c.fillStyle = "#3a1d0c";
  c.beginPath();
  c.arc(0, -2, 13, 0, 7);
  c.fill();
  c.fillRect(-18, 26, 36, 5);
  c.strokeStyle = "rgba(255,240,210,.75)";
  c.lineWidth = 1.2;
  for (const x of [-4.5, -1.5, 1.5, 4.5]) {
    c.beginPath();
    c.moveTo(x, -160);
    c.lineTo(x, 28);
    c.stroke();
  }
  c.restore();

  // Ring of stones and the wood.
  log(c, FIRE.x - 36, FIRE.y + 6, 150, 14, 0.3);
  log(c, FIRE.x + 36, FIRE.y + 6, 150, 14, -0.3);
  log(c, FIRE.x, FIRE.y + 14, 170, 15, 0);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2;
    const y = FIRE.y + 24 + Math.sin(a) * 27;
    if (Math.sin(a) < -0.3) continue;
    const k = 0.8 + rnd() * 0.4;
    c.fillStyle = rgb(140 * k, 134 * k, 128 * k);
    c.beginPath();
    c.ellipse(FIRE.x + Math.cos(a) * 122, y, 24 + rnd() * 8, 16 + rnd() * 5, 0, 0, 7);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.2)";
    c.beginPath();
    c.ellipse(FIRE.x + Math.cos(a) * 122 - 4, y - 6, 13, 5, 0, 0, 7);
    c.fill();
  }

  for (const [x, y, h] of [[60, 1010, 860], [205, 965, 600], [1868, 1010, 900], [1742, 960, 560], [-30, 1040, 700], [1950, 1050, 740]]) pine(c, x, y, h, "#40633f");
}

const unlit = (scene) => layer(W, H, (c) => {
  c.drawImage(scene, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(9,14,40,.8)";
  c.fillRect(0, 0, W, H);
});

// The same picture, visible only where the firelight reaches.
const firelit = (scene) => layer(W, H, (c) => {
  c.drawImage(scene, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(255,120,30,.2)";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "destination-in";
  c.translate(FIRE.x, FIRE.y);
  c.scale(1, 0.55);
  const g = c.createRadialGradient(0, 0, 40, 0, 0, 900);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.35, "rgba(0,0,0,.8)");
  g.addColorStop(0.7, "rgba(0,0,0,.28)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(-W, -H * 3, W * 2, H * 6);
});

class Campfire {
  #sky = layer(W, H, paintSky);
  #far = layer(W, H, paintFar);
  #camp;
  #lit;
  #warm = warmGlow();
  #mist = glowSprite(256, [[0, "rgba(150,160,215,.26)"], [0.5, "rgba(120,130,190,.1)"], [1, "rgba(90,100,160,0)"]]);
  #smoke = glowSprite(128, [[0, "rgba(190,180,200,.13)"], [1, "rgba(150,150,190,0)"]]);
  #fire = new Fire(FIRE.x, FIRE.y + 4, 1.1, 62);
  #twinkle = [...Array(60)].map(() => ({ x: Math.random() * W, y: Math.random() * 560, p: Math.random() * 7, v: 0.6 + Math.random() * 1.8, r: 1.2 + Math.random() * 1.3 }));
  #fog = [...Array(9)].map((_, i) => ({ x: i * 310, y: 800 + Math.random() * 60, w: 700 + Math.random() * 400, v: 6 + Math.random() * 9 }));

  constructor() {
    const camp = layer(W, H, paintCamp);
    this.#camp = unlit(camp);
    this.#lit = firelit(camp);
  }

  draw(c, time, dt, simulateOnly) {
    this.#fire.step(dt);
    if (simulateOnly) return;
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#sky, 0, 0);
    this.#drawStars(c, time);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#far, 0, 0);
    c.globalCompositeOperation = "screen";
    for (const f of this.#fog) glow(c, this.#mist, ((f.x + time * f.v) % 2800) - 440, f.y, f.w, 0.9, 190);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#camp, 0, 0);
    c.globalAlpha = 0.55 + 0.45 * ((flicker(time) - 0.8) / 0.2);
    c.drawImage(this.#lit, 0, 0);

    for (let i = 0; i < 9; i++) {
      const k = (time * 0.09 + i / 9) % 1;
      glow(c, this.#smoke, FIRE.x + Math.sin(k * 5 + i) * 40 * k + k * 90, FIRE.y - 130 - k * 620, 120 + k * 330, Math.sin(k * Math.PI) * 0.8);
    }
    c.globalCompositeOperation = "lighter";
    glow(c, this.#warm, FIRE.x, FIRE.y - 30, 1150, 0.3 * flicker(time), 760);
    glow(c, this.#warm, FIRE.x, FIRE.y - 40, 420, 0.4 * flicker(time, 2));
    this.#fire.draw(c);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  #drawStars(c, time) {
    c.globalCompositeOperation = "lighter";
    c.fillStyle = "#e6ecff";
    for (const s of this.#twinkle) {
      c.globalAlpha = 0.25 + 0.75 * Math.sin(time * s.v + s.p) ** 2;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, 7);
      c.fill();
    }
    // A shooting star every nine seconds, each on a new path.
    const k = (time % 9) / 0.9;
    if (k >= 1) return;
    const n = Math.floor(time / 9);
    const x = 300 + ((n * 547) % 1200) + k * 420;
    const y = 70 + ((n * 131) % 170) + k * 150;
    const g = c.createLinearGradient(x, y, x - 190, y - 68);
    g.addColorStop(0, "rgba(255,255,255,.95)");
    g.addColorStop(1, "rgba(160,180,255,0)");
    c.globalAlpha = Math.sin(k * Math.PI);
    c.strokeStyle = g;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 190, y - 68);
    c.stroke();
  }
}

export const campfire = {
  id: "campfire",
  label: "LTS.Theme.Campfire",
  accent: "#ffab5e",
  create: () => new Campfire()
};
