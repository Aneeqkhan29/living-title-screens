// "Snowy Village": cottages with lit windows, a frozen pond and falling snow.

import { flicker, glow, glowSprite, H, layer, LightMap, plank, rgb, seeded, stoneWall, W, warmGlow } from "./kit.js";

const MOON = { x: 1405, y: 175, r: 62 };
const LAMP = { x: 1175, y: 735 };
const HOUSES = [
  { x: 335, base: 905, w: 430, h: 215, roof: 235, wall: "#d8c3a0", tiles: "#7a4434", chimney: 105, seed: 3 },
  { x: 1600, base: 890, w: 400, h: 205, roof: 225, wall: "#c9b8a4", tiles: "#4f5b78", chimney: -95, seed: 8 },
  { x: 745, base: 800, w: 190, h: 92, roof: 108, wall: "#cdb592", tiles: "#6d4a3a", chimney: 45, seed: 14 },
  { x: 1330, base: 795, w: 170, h: 85, roof: 98, wall: "#bfae98", tiles: "#59506b", chimney: -40, seed: 21 }
];
const SNOW = "#eaf1ff";

function paintSky(c) {
  const rnd = seeded(12);
  const g = c.createLinearGradient(0, 0, 0, 760);
  g.addColorStop(0, "#0a1233");
  g.addColorStop(0.5, "#22336a");
  g.addColorStop(0.85, "#5a67a2");
  g.addColorStop(1, "#8d8fbd");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = rgb(220, 230, 255, 0.2 + rnd() * 0.65);
    c.beginPath();
    c.arc(rnd() * W, rnd() * 560, 0.5 + rnd() * 1.2, 0, 7);
    c.fill();
  }
  const halo = glowSprite(256, [[0, "rgba(235,240,255,.75)"], [0.25, "rgba(200,215,255,.3)"], [1, "rgba(150,175,255,0)"]]);
  glow(c, halo, MOON.x, MOON.y, 620, 0.8);
  c.globalAlpha = 1;
  c.fillStyle = "#f4f3e6";
  c.beginPath();
  c.arc(MOON.x, MOON.y, MOON.r, 0, 7);
  c.fill();
  c.fillStyle = "rgba(170,175,190,.4)";
  for (const [x, y, r] of [[-20, -14, 14], [18, 12, 18], [-12, 26, 9], [26, -24, 8]]) {
    c.beginPath();
    c.arc(MOON.x + x, MOON.y + y, r, 0, 7);
    c.fill();
  }
}

function mountains(c, rnd, base, height, step, color, snow) {
  const points = [];
  for (let x = -step; x <= W + step; x += step) points.push([x + (rnd() - 0.5) * step * 0.4, base - (points.length % 2 ? 1 : 0.4) * height * (0.7 + rnd() * 0.45)]);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-step, H);
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(W + step, H);
  c.fill();
  c.fillStyle = snow;
  points.forEach(([x, y], i) => {
    const [l, r] = [points[i - 1], points[i + 1]];
    if (!l || !r || l[1] < y || r[1] < y) return;
    const at = (p, k) => [x + (p[0] - x) * k, y + (p[1] - y) * k];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(...at(r, 0.62));
    c.lineTo(x + 34, y + height * 0.3);
    c.lineTo(x + 8, y + height * 0.42);
    c.lineTo(x - 22, y + height * 0.27);
    c.lineTo(...at(l, 0.55));
    c.fill();
  });
}

/** A pine whose branches carry snow. */
function pine(c, rnd, x, base, height) {
  c.fillStyle = "#4b3527";
  c.fillRect(x - height * 0.022, base - height * 0.12, height * 0.044, height * 0.13);
  for (let i = 0; i < 8; i++) {
    const y = base - height + (height * 0.93 * (i + 1)) / 8;
    const w = height * (0.05 + i * 0.03);
    const top = y - height * 0.17;
    c.fillStyle = i % 2 ? "#2f6355" : "#2a584d";
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x + w * 0.35, y - height * 0.035, x + w, y + height * 0.014);
    c.quadraticCurveTo(x, y - height * 0.012, x - w, y + height * 0.014);
    c.quadraticCurveTo(x - w * 0.35, y - height * 0.035, x, top);
    c.fill();
    // Snow lies along the upper side of each branch, thicker towards the tip.
    c.fillStyle = SNOW;
    for (const side of [-1, 1]) {
      const from = 0.18 + rnd() * 0.2;
      c.beginPath();
      c.moveTo(x + side * w * from, y - height * 0.052);
      c.quadraticCurveTo(x + side * w * 0.62, y - height * 0.03, x + side * w, y + height * 0.012);
      c.quadraticCurveTo(x + side * w * 0.8, y - height * 0.002, x + side * w * 0.68, y - height * 0.002);
      c.quadraticCurveTo(x + side * w * 0.52, y - height * (0.012 + rnd() * 0.012), x + side * w * from, y - height * 0.052);
      c.fill();
    }
  }
  c.fillStyle = SNOW;
  c.beginPath();
  c.moveTo(x, base - height * 1.055);
  c.lineTo(x + height * 0.016, base - height * 0.97);
  c.lineTo(x - height * 0.016, base - height * 0.97);
  c.fill();
}

const windowsOf = ({ x, base, w, h, roof }) => {
  const s = w / 430;
  return [
    { x: x - w * 0.3, y: base - h * 0.62, w: 78 * s, h: 88 * s },
    { x: x + w * 0.31, y: base - h * 0.62, w: 78 * s, h: 88 * s },
    { x, y: base - h - roof * 0.36, w: 62 * s, h: 66 * s }
  ];
};

function litWindow(c, { x, y, w, h }) {
  c.fillStyle = "#4a2d1a";
  c.fillRect(x - w / 2 - w * 0.1, y - h * 0.09, w * 1.2, h * 1.18);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#ffe9ad");
  g.addColorStop(1, "#ffb255");
  c.fillStyle = g;
  c.fillRect(x - w / 2, y, w, h);
  c.fillStyle = "#5b371f";
  c.fillRect(x - w * 0.04, y, w * 0.08, h);
  c.fillRect(x - w / 2, y + h * 0.44, w, h * 0.07);
  c.fillStyle = SNOW;
  c.beginPath();
  c.roundRect(x - w * 0.68, y + h * 1.03, w * 1.36, h * 0.17, h * 0.08);
  c.fill();
}

function cottage(c, house) {
  const { x, base, w, h, roof, wall, tiles, chimney, seed } = house;
  const rnd = seeded(seed);
  const s = w / 430;
  const left = x - w / 2;
  const top = base - h;

  stoneWall(c, rnd, x + chimney * 1 - 24 * s, top - roof * 1.06, 48 * s, roof * 0.8, 17 * s);
  c.fillStyle = SNOW;
  c.beginPath();
  c.roundRect(x + chimney - 30 * s, top - roof * 1.06 - 13 * s, 60 * s, 20 * s, 9 * s);
  c.fill();

  c.fillStyle = wall;
  c.fillRect(left, top, w, h);
  for (let i = 0; i < w * 1.6; i++) {
    c.fillStyle = rnd() < 0.5 ? rgb(90, 60, 35, rnd() * 0.13) : rgb(255, 245, 225, rnd() * 0.16);
    c.beginPath();
    c.arc(left + rnd() * w, top + rnd() * h, (1 + rnd() * 5) * s, 0, 7);
    c.fill();
  }
  // Timber frame.
  c.strokeStyle = "#583722";
  c.lineWidth = 15 * s;
  for (const k of [0.018, 0.355, 0.645, 0.982]) {
    c.beginPath();
    c.moveTo(left + w * k, top);
    c.lineTo(left + w * k, base);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(left, top + 7 * s);
  c.lineTo(left + w, top + 7 * s);
  c.moveTo(left, base - h * 0.17);
  c.lineTo(left + w * 0.355, base - h * 0.17);
  c.moveTo(left + w * 0.645, base - h * 0.17);
  c.lineTo(left + w, base - h * 0.17);
  c.stroke();
  // Door with a wreath.
  for (let i = 0; i < 4; i++) plank(c, rnd, x - 46 * s + i * 23 * s, base - h * 0.7, 23 * s, h * 0.7, [118, 66, 40]);
  c.strokeStyle = "#3f7a4f";
  c.lineWidth = 9 * s;
  c.beginPath();
  c.arc(x, base - h * 0.48, 19 * s, 0, 7);
  c.stroke();
  c.fillStyle = "#d8423a";
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.arc(x + Math.cos(i * 1.26) * 19 * s, base - h * 0.48 + Math.sin(i * 1.26) * 19 * s, 3.6 * s, 0, 7);
    c.fill();
  }

  // Gable and roof.
  c.fillStyle = wall;
  c.beginPath();
  c.moveTo(left, top + 2);
  c.lineTo(x, top - roof);
  c.lineTo(left + w, top + 2);
  c.fill();
  const eave = 52 * s;
  for (const side of [-1, 1]) {
    const tip = [x, top - roof - 26 * s];
    const end = [x + side * (w / 2 + eave), top + 34 * s];
    c.strokeStyle = tiles;
    c.lineCap = "butt";
    c.lineWidth = 40 * s;
    c.beginPath();
    c.moveTo(...tip);
    c.lineTo(...end);
    c.stroke();
    // A thick, uneven blanket of snow.
    const nx = side * 0.7 * s;
    c.fillStyle = SNOW;
    c.beginPath();
    c.moveTo(tip[0], tip[1] - 34 * s);
    for (let i = 1; i <= 8; i++) {
      const k = i / 8;
      c.lineTo(tip[0] + (end[0] - tip[0]) * k + nx * 14, tip[1] + (end[1] - tip[1]) * k - (32 + Math.sin(i * 1.7 + seed) * 5) * s);
    }
    c.lineTo(end[0] + side * 16 * s, end[1] + 6 * s);
    for (let i = 8; i >= 0; i--) {
      const k = i / 8;
      c.lineTo(tip[0] + (end[0] - tip[0]) * k, tip[1] + (end[1] - tip[1]) * k + (i % 2 ? 6 : -4) * s);
    }
    c.fill();
    // Icicles along the eave.
    c.fillStyle = "rgba(214,232,255,.85)";
    for (let i = 0; i < 7; i++) {
      const k = 0.62 + i * 0.055;
      const ix = tip[0] + (end[0] - tip[0]) * k;
      const iy = tip[1] + (end[1] - tip[1]) * k + 16 * s;
      c.beginPath();
      c.moveTo(ix - 4 * s, iy);
      c.lineTo(ix, iy + (16 + rnd() * 22) * s);
      c.lineTo(ix + 4 * s, iy);
      c.fill();
    }
  }
  c.fillStyle = SNOW;
  c.beginPath();
  c.moveTo(x - 44 * s, top - roof - 18 * s);
  c.quadraticCurveTo(x, top - roof - 88 * s, x + 44 * s, top - roof - 18 * s);
  c.quadraticCurveTo(x, top - roof - 40 * s, x - 44 * s, top - roof - 18 * s);
  c.fill();
  windowsOf(house).forEach((w2) => litWindow(c, w2));
  // Snow drifts against the wall.
  c.fillStyle = SNOW;
  c.beginPath();
  c.moveTo(left - 60 * s, base + 14 * s);
  c.quadraticCurveTo(left + w * 0.12, base - 34 * s, left + w * 0.37, base + 8 * s);
  c.lineTo(left + w * 0.63, base + 8 * s);
  c.quadraticCurveTo(left + w * 0.88, base - 30 * s, left + w + 60 * s, base + 14 * s);
  c.quadraticCurveTo(x, base + 58 * s, left - 60 * s, base + 14 * s);
  c.fill();
}

function hill(c, points, from, to) {
  const g = c.createLinearGradient(0, points[0][1] - 40, 0, points[0][1] + 260);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(...points[0]);
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    c.bezierCurveTo(px + (x - px) / 2, py, px + (x - px) / 2, y, x, y);
  }
  c.lineTo(W, H);
  c.fill();
}

function paintFar(c) {
  const rnd = seeded(77);
  mountains(c, rnd, 700, 330, 215, "#3f4d83", "rgba(214,224,255,.75)");
  mountains(c, rnd, 740, 190, 150, "#33406f", "rgba(196,208,248,.5)");
}

function paintVillage(c) {
  const rnd = seeded(31);
  hill(c, [[0, 742], [430, 716], [980, 752], [1500, 712], [W, 748]], "#d5e0fb", "#a9bbe6");
  for (let x = 20; x < W; x += 60 + rnd() * 70) if (Math.abs(x - 960) > 130 && Math.abs(x - LAMP.x) > 75) pine(c, rnd, x, 752 + rnd() * 14, 95 + rnd() * 70);
  cottage(c, HOUSES[2]);
  cottage(c, HOUSES[3]);
  hill(c, [[0, 868], [480, 846], [960, 806], [1420, 842], [W, 862]], "#eef4ff", "#b9c9ef");
  // Frozen pond.
  const ice = c.createLinearGradient(0, 850, 0, 960);
  ice.addColorStop(0, "#8fb1e2");
  ice.addColorStop(1, "#c4dcff");
  c.fillStyle = "#f6f9ff";
  c.beginPath();
  c.ellipse(960, 915, 352, 66, 0, 0, 7);
  c.fill();
  c.fillStyle = ice;
  c.beginPath();
  c.ellipse(960, 911, 330, 54, 0, 0, 7);
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = "rgba(255,255,255,.5)";
  c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const x = 660 + rnd() * 600;
    const y = 870 + rnd() * 85;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 40, y - 12 + rnd() * 24, x + 90, y - 10, x + 130 + rnd() * 60, y + rnd() * 14);
    c.stroke();
  }
  c.restore();
  cottage(c, HOUSES[0]);
  cottage(c, HOUSES[1]);

  // Lamp post by the pond.
  c.fillStyle = "#27303f";
  c.fillRect(LAMP.x - 5, LAMP.y + 24, 10, 150);
  c.fillRect(LAMP.x - 13, LAMP.y + 160, 26, 14);
  c.beginPath();
  c.moveTo(LAMP.x - 17, LAMP.y - 24);
  c.lineTo(LAMP.x + 17, LAMP.y - 24);
  c.lineTo(LAMP.x + 11, LAMP.y + 26);
  c.lineTo(LAMP.x - 11, LAMP.y + 26);
  c.fill();
  c.fillStyle = "#ffe3a0";
  c.beginPath();
  c.moveTo(LAMP.x - 12, LAMP.y - 19);
  c.lineTo(LAMP.x + 12, LAMP.y - 19);
  c.lineTo(LAMP.x + 7, LAMP.y + 21);
  c.lineTo(LAMP.x - 7, LAMP.y + 21);
  c.fill();
  c.fillStyle = SNOW;
  c.beginPath();
  c.ellipse(LAMP.x, LAMP.y - 27, 23, 10, 0, 0, 7);
  c.fill();

  // Foreground: snow, a fence, a snowman and tall pines at the edges.
  hill(c, [[0, 968], [420, 1000], [960, 1012], [1480, 992], [W, 962]], "#f8fbff", "#c8d6f6");
  c.fillStyle = "#6b4a33";
  for (let i = 0; i < 9; i++) {
    const x = 505 + i * 62;
    const y = 1024 + Math.sin(i) * 4;
    c.fillRect(x - 6, y - 54, 12, 60);
    if (i < 8) for (const dy of [-42, -20]) c.fillRect(x, y + dy, 62, 8);
  }
  c.fillStyle = SNOW;
  for (let i = 0; i < 9; i++) {
    const y = 1024 + Math.sin(i) * 4;
    c.beginPath();
    c.ellipse(505 + i * 62, y - 55, 11, 6, 0, 0, 7);
    c.fill();
    if (i < 8) c.fillRect(511 + i * 62, y - 46, 50, 5);
  }
  snowman(c, 1330, 1030);
  for (const [x, y, h] of [[70, 1040, 700], [-25, 1070, 860], [1862, 1030, 720], [1948, 1070, 900]]) pine(c, rnd, x, y, h);
  // Sparkle on the snow.
  c.fillStyle = "#ffffff";
  for (let i = 0; i < 260; i++) {
    c.globalAlpha = 0.3 + rnd() * 0.7;
    c.fillRect(rnd() * W, 985 + rnd() * 95, 1.6, 1.6);
  }
  c.globalAlpha = 1;
}

function snowman(c, x, y) {
  for (const [dy, r] of [[0, 46], [-62, 34], [-110, 24]]) {
    const g = c.createRadialGradient(x - r * 0.35, y + dy - r * 0.4, r * 0.1, x, y + dy, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#c3d3f5");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y + dy, r, 0, 7);
    c.fill();
  }
  c.fillStyle = "#1c2230";
  for (const [dx, dy, r] of [[-8, -115, 3.4], [8, -115, 3.4], [0, -72, 3.6], [0, -56, 3.6]]) {
    c.beginPath();
    c.arc(x + dx, y + dy, r, 0, 7);
    c.fill();
  }
  c.fillStyle = "#ef8a3c";
  c.beginPath();
  c.moveTo(x - 2, y - 110);
  c.lineTo(x - 27, y - 104);
  c.lineTo(x - 2, y - 102);
  c.fill();
  c.fillStyle = "#c93d3d";
  c.beginPath();
  c.roundRect(x - 27, y - 94, 54, 13, 6);
  c.fill();
  c.fillRect(x + 10, y - 86, 13, 38);
  c.fillStyle = "#2b2f3f";
  c.fillRect(x - 27, y - 133, 54, 7);
  c.fillRect(x - 17, y - 164, 34, 34);
  c.fillStyle = "#c93d3d";
  c.fillRect(x - 17, y - 141, 34, 7);
  c.strokeStyle = "#5a3d29";
  c.lineWidth = 5;
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + s * 30, y - 68);
    c.lineTo(x + s * 72, y - 94);
    c.lineTo(x + s * 84, y - 88);
    c.moveTo(x + s * 72, y - 94);
    c.lineTo(x + s * 80, y - 108);
    c.stroke();
  }
}

class Village {
  #sky = layer(W, H, paintSky);
  #far = layer(W, H, paintFar);
  #village = layer(W, H, paintVillage);
  #scene = layer(W, H, () => {});
  #light = new LightMap("#7484bd");
  #warm = warmGlow();
  #smoke = glowSprite(128, [[0, "rgba(215,222,245,.3)"], [0.5, "rgba(190,200,235,.13)"], [1, "rgba(170,185,230,0)"]]);
  #flake = glowSprite(32, [[0, "rgba(255,255,255,1)"], [0.4, "rgba(245,249,255,.8)"], [1, "rgba(225,236,255,0)"]]);
  #twinkle = Array.from({ length: 45 }, () => ({ x: Math.random() * W, y: Math.random() * 430, p: Math.random() * 7, v: 0.6 + Math.random() * 1.6 }));
  #flakes = Array.from({ length: 230 }, () => {
    const depth = Math.random() ** 2;
    return { x: Math.random() * W, y: Math.random() * H, v: 26 + depth * 80, s: 4 + depth * 14, p: Math.random() * 7, a: 0.4 + depth * 0.5 };
  });

  draw(c, time, dt, simulateOnly) {
    if (simulateOnly) return;
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#sky, 0, 0);
    c.fillStyle = "#eef3ff";
    for (const s of this.#twinkle) {
      c.globalAlpha = 0.15 + 0.8 * Math.sin(time * s.v + s.p) ** 2;
      c.beginPath();
      c.arc(s.x, s.y, 1.7, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.drawImage(this.#far, 0, 0);
    this.#drawVillage(c, time);
    this.#drawSmoke(c, time);
    this.#drawLights(c, time);
    c.globalCompositeOperation = "source-over";
    for (const f of this.#flakes) {
      const x = (f.x + time * f.v * 0.25 + Math.sin(time * 0.8 + f.p) * 26) % (W + 40);
      glow(c, this.#flake, x - 20, ((f.y + time * f.v) % (H + 40)) - 20, f.s, f.a);
    }
    c.globalAlpha = 1;
  }

  /** The village is lit on its own canvas, so the light does not touch the sky. */
  #drawVillage(c, time) {
    const s = this.#scene.getContext("2d");
    s.globalCompositeOperation = "copy";
    s.drawImage(this.#village, 0, 0);
    this.#light.apply(s, (l) => {
      HOUSES.forEach((house, i) => {
        for (const w of windowsOf(house)) glow(l, this.#warm, w.x, w.y + w.h * 0.6, w.w * 4.4, 0.95 * flicker(time * 0.5, i));
        glow(l, this.#warm, house.x, house.base + 34, house.w * 1.5, 0.55, house.w * 0.42);
      });
      glow(l, this.#warm, LAMP.x, LAMP.y, 430, 0.6);
      glow(l, this.#warm, LAMP.x - 20, 925, 720, 0.75, 210);
    });
    s.globalCompositeOperation = "destination-in";
    s.drawImage(this.#village, 0, 0);
    c.drawImage(this.#scene, 0, 0);
  }

  #drawSmoke(c, time) {
    for (const { x, base, h, roof, w, chimney } of HOUSES) {
      const s = w / 430;
      const top = base - h - roof * 1.06 - 14 * s;
      for (let i = 0; i < 8; i++) {
        const k = (time * 0.06 + i / 8) % 1;
        glow(c, this.#smoke, x + chimney + Math.sin(k * 6 + i) * 20 * k * s + k * k * 130 * s, top - k * 300 * s, (60 + k * 210) * s, Math.sin(k * Math.PI) * 0.95);
      }
    }
  }

  #drawLights(c, time) {
    c.globalCompositeOperation = "lighter";
    HOUSES.forEach((house, i) => {
      for (const w of windowsOf(house)) glow(c, this.#warm, w.x, w.y + w.h / 2, w.w * 3.6, 0.34 * flicker(time * 0.6, i * 3));
    });
    glow(c, this.#warm, LAMP.x, LAMP.y, 280, 0.5 * flicker(time * 0.7, 2));
    glow(c, this.#warm, 1080, 915, 300, 0.24 * flicker(time * 0.7, 2), 70);
  }
}

export const village = {
  id: "village",
  label: "LTS.Theme.Village",
  accent: "#ffc677",
  create: () => new Village()
};
