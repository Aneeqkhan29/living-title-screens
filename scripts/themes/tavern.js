// "Tavern": a taproom on a rainy night. Everything is drawn by code.
//
// The room is painted once, fully lit. Every frame it is multiplied by a small
// light map (hearth, lantern, candles, window), then flames, rain and sparks
// are added on top. That keeps the lighting alive at a low cost.

import { archPath, candleStick, Fire, flicker, glow, glowSprite, H, layer, LightMap, plank, rgb, seeded, stoneWall, W, warmGlow } from "./kit.js";

const HEARTH = { x: 1575, y: 850 };
const WINDOW = { x: 170, y: 210, w: 300, h: 430 };
const LANTERN = { x: 1130, y: 0, length: 175 };
const CANDLES = [{ x: 505, y: 846, s: 1 }, { x: 1118, y: 868, s: 0.85 }, { x: 1392, y: 446, s: 0.6 }, { x: 1772, y: 440, s: 0.65 }];

function bottle(c, x, base, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - w / 2, base);
  c.lineTo(x - w / 2, base - h * 0.55);
  c.quadraticCurveTo(x - w / 2, base - h * 0.7, x - w * 0.16, base - h * 0.76);
  c.lineTo(x - w * 0.16, base - h);
  c.lineTo(x + w * 0.16, base - h);
  c.lineTo(x + w * 0.16, base - h * 0.76);
  c.quadraticCurveTo(x + w / 2, base - h * 0.7, x + w / 2, base - h * 0.55);
  c.lineTo(x + w / 2, base);
  c.fill();
  c.fillStyle = "#b08a58";
  c.fillRect(x - w * 0.13, base - h - 5, w * 0.26, 8);
  c.fillStyle = rgb(255, 255, 255, 0.28);
  c.fillRect(x - w * 0.34, base - h * 0.52, w * 0.1, h * 0.42);
  c.fillStyle = rgb(226, 203, 160, 0.85);
  c.fillRect(x - w * 0.4, base - h * 0.36, w * 0.8, h * 0.2);
}

function mug(c, x, base, s = 1) {
  const w = 74 * s;
  const h = 92 * s;
  c.strokeStyle = "#5a5046";
  c.lineWidth = 11 * s;
  c.beginPath();
  c.ellipse(x + w * 0.56, base - h * 0.5, w * 0.3, h * 0.28, 0, -1.7, 1.7);
  c.stroke();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, "#5d3416");
  g.addColorStop(0.4, "#b87a3f");
  g.addColorStop(1, "#4b2810");
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(x - w / 2, base - h, w, h, 6 * s);
  c.fill();
  c.strokeStyle = rgb(25, 10, 3, 0.55);
  c.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    c.beginPath();
    c.moveTo(x - w / 2 + (w * i) / 5, base - h);
    c.lineTo(x - w / 2 + (w * i) / 5, base);
    c.stroke();
  }
  c.fillStyle = "#8b8175";
  c.fillRect(x - w / 2 - 2, base - h * 0.84, w + 4, 9 * s);
  c.fillRect(x - w / 2 - 2, base - h * 0.2, w + 4, 9 * s);
  c.fillStyle = "#fff0d0";
  for (const [dx, dy, r] of [[-0.36, 0, 14], [-0.12, -5, 17], [0.14, -3, 16], [0.37, 1, 13], [-0.46, 10, 8]]) {
    c.beginPath();
    c.arc(x + dx * w, base - h + dy * s, r * s, 0, 7);
    c.fill();
  }
}

function paintNight(c) {
  const { x, y, w, h } = WINDOW;
  c.save();
  archPath(c, WINDOW);
  c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#14264a");
  sky.addColorStop(0.65, "#3a5f8e");
  sky.addColorStop(1, "#5c7fa3");
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  c.drawImage(glowSprite(260, [[0, "rgba(235,244,255,1)"], [0.17, "rgba(225,238,255,.95)"], [0.2, "rgba(170,200,240,.4)"], [1, "rgba(120,160,220,0)"]]), x + 90, y + 5);
  c.fillStyle = "#1c3050";
  c.beginPath();
  c.moveTo(x, y + h * 0.72);
  c.bezierCurveTo(x + 80, y + h * 0.52, x + 150, y + h * 0.8, x + w, y + h * 0.6);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.fill();
  // A keep on the hill and the village below it.
  c.fillStyle = "#0f1d35";
  c.fillRect(x + 212, y + h * 0.42, 24, 110);
  c.fillRect(x + 236, y + h * 0.5, 40, 80);
  for (const [dx, dy, bw] of [[208, 0.4, 32], [234, 0.485, 44]]) {
    for (let i = 0; i < bw; i += 11) c.fillRect(x + dx + i, y + h * dy, 6, 12);
  }
  for (const [dx, dy, s] of [[10, 0.8, 1.1], [78, 0.84, 0.95], [142, 0.79, 1.15], [214, 0.83, 1.05]]) {
    const bx = x + dx;
    const by = y + h * dy;
    c.fillStyle = "#0a1528";
    c.fillRect(bx, by, 58 * s, 110);
    c.beginPath();
    c.moveTo(bx - 7, by + 2);
    c.lineTo(bx + 29 * s, by - 34 * s);
    c.lineTo(bx + 58 * s + 7, by + 2);
    c.fill();
    c.fillStyle = "#ffc466";
    c.fillRect(bx + 13 * s, by + 16, 10, 14);
    if (dx !== 78) c.fillRect(bx + 35 * s, by + 16, 10, 14);
  }
  c.restore();
}

function paintRoom(c) {
  const rnd = seeded(20);

  for (let x = 0; x < W; ) {
    const w = 84 + rnd() * 48;
    plank(c, rnd, x, 0, w, 880, [142, 90, 52]);
    x += w;
  }

  // Floor boards run toward the viewer.
  c.fillStyle = "#2b1609";
  c.fillRect(0, 880, W, 200);
  for (let i = -14; i < 34; i++) {
    const k = 0.75 + rnd() * 0.45;
    c.fillStyle = rgb(116 * k, 70 * k, 38 * k);
    c.beginPath();
    c.moveTo(W / 2 + (i * 96 - W / 2) * 0.75 + 2, 880);
    c.lineTo(W / 2 + ((i + 1) * 96 - W / 2) * 0.75 - 2, 880);
    c.lineTo(W / 2 + ((i + 1) * 96 - W / 2) * 1.5 - 3, H);
    c.lineTo(W / 2 + (i * 96 - W / 2) * 1.5 + 3, H);
    c.fill();
  }

  // Window: stone surround, night outside, lead bars.
  const frame = { x: WINDOW.x - 34, y: WINDOW.y - 34, w: WINDOW.w + 68, h: WINDOW.h + 40 };
  c.save();
  archPath(c, frame);
  c.shadowColor = "#000";
  c.shadowBlur = 30;
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  stoneWall(c, rnd, frame.x, frame.y, frame.w, frame.h, 46);
  c.restore();
  paintNight(c);
  plank(c, rnd, frame.x - 22, WINDOW.y + WINDOW.h, frame.w + 44, 30, [150, 98, 56], false);

  // Chimney breast.
  c.save();
  c.shadowColor = "#000";
  c.shadowBlur = 45;
  c.fillRect(1335, 0, 480, 890);
  c.restore();
  stoneWall(c, rnd, 1375, 80, 400, 440, 58);
  stoneWall(c, rnd, 1315, 520, 520, 370, 62);

  // Firebox.
  const box = { x: 1422, y: 590, w: 306, h: 300 };
  c.fillStyle = "#2a211c";
  archPath(c, { x: box.x - 14, y: box.y - 14, w: box.w + 28, h: box.h + 14 });
  c.fill();
  archPath(c, box);
  const inside = c.createRadialGradient(HEARTH.x, 850, 20, HEARTH.x, 800, 230);
  inside.addColorStop(0, "#8d3f16");
  inside.addColorStop(0.5, "#3a170a");
  inside.addColorStop(1, "#0d0604");
  c.fillStyle = inside;
  c.fill();
  for (const [x, y, a, len] of [[1575, 862, 0, 210], [1530, 838, 0.22, 150], [1622, 838, -0.25, 150]]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.fillStyle = "#6b3a1c";
    c.beginPath();
    c.roundRect(-len / 2, -16, len, 32, 14);
    c.fill();
    c.fillStyle = "#c98f55";
    c.beginPath();
    c.ellipse(-len / 2 + 9, 0, 9, 15, 0, 0, 7);
    c.fill();
    c.restore();
  }
  c.save();
  c.shadowColor = "#000";
  c.shadowBlur = 18;
  c.shadowOffsetY = 12;
  plank(c, rnd, 1290, 496, 570, 40, [165, 106, 60], false);
  c.restore();
  stoneWall(c, rnd, 1290, 880, 570, 44, 44);

  // Mantel: bottles, and a shield with crossed swords above.
  bottle(c, 1452, 496, 34, 92, "#2f6b4c");
  bottle(c, 1494, 496, 42, 76, "#8a3324");
  bottle(c, 1664, 496, 38, 84, "#35597f");
  bottle(c, 1707, 496, 32, 100, "#75551f");
  for (const side of [-1, 1]) {
    c.save();
    c.translate(1575, 262);
    c.rotate(side * 0.72);
    c.fillStyle = "#c3c9cf";
    c.beginPath();
    c.moveTo(-9, 95);
    c.lineTo(-9, -165);
    c.lineTo(0, -190);
    c.lineTo(9, -165);
    c.lineTo(9, 95);
    c.fill();
    c.fillStyle = rgb(40, 48, 56, 0.5);
    c.fillRect(0, -180, 9, 275);
    c.fillStyle = "#a9823f";
    c.fillRect(-36, 95, 72, 12);
    c.fillStyle = "#4a2a15";
    c.fillRect(-7, 107, 14, 46);
    c.fillStyle = "#a9823f";
    c.beginPath();
    c.arc(0, 160, 11, 0, 7);
    c.fill();
    c.restore();
  }
  c.save();
  c.translate(1575, 262);
  c.shadowColor = "#000";
  c.shadowBlur = 16;
  const shield = () => {
    c.beginPath();
    c.moveTo(-78, -88);
    c.quadraticCurveTo(0, -112, 78, -88);
    c.quadraticCurveTo(86, 48, 0, 108);
    c.quadraticCurveTo(-86, 48, -78, -88);
    c.closePath();
  };
  shield();
  c.fillStyle = "#8c2c20";
  c.fill();
  c.shadowBlur = 0;
  c.save();
  c.clip();
  c.fillStyle = "#d8b35c";
  c.fillRect(0, -120, 100, 240);
  // A tankard, half gold and half red, for the house.
  for (const [side, color] of [[-1, "#d8b35c"], [1, "#8c2c20"]]) {
    c.save();
    c.beginPath();
    c.rect(side < 0 ? -90 : 0, -120, 90, 240);
    c.clip();
    c.fillStyle = c.strokeStyle = color;
    c.fillRect(-28, -42, 56, 76);
    c.lineWidth = 9;
    c.beginPath();
    c.arc(30, -4, 19, -1.5, 1.5);
    c.stroke();
    for (const x of [-22, 0, 22]) { c.beginPath(); c.arc(x, -46, 15, 0, 7); c.fill(); }
    c.restore();
  }
  c.restore();
  shield();
  c.strokeStyle = "#a6a29a";
  c.lineWidth = 10;
  c.stroke();
  c.restore();
  candleStick(c, CANDLES[2]);
  candleStick(c, CANDLES[3]);

  // Ceiling beam with braces.
  c.save();
  c.shadowColor = "#000";
  c.shadowBlur = 40;
  c.shadowOffsetY = 14;
  c.fillRect(0, 0, W, 84);
  c.restore();
  plank(c, rnd, 0, 0, W, 88, [112, 68, 38], false);
  for (const x of [58, 1240]) {
    plank(c, rnd, x, 84, 48, 800, [118, 72, 40]);
  }
}

function paintTable(c) {
  const rnd = seeded(7);
  c.save();
  c.shadowColor = "#000";
  c.shadowBlur = 50;
  c.fillStyle = "#2b1507";
  const top = () => { c.beginPath(); c.moveTo(300, 925); c.lineTo(1290, 925); c.lineTo(1400, 1085); c.lineTo(190, 1085); c.closePath(); };
  top();
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  for (let i = 0; i < 4; i++) plank(c, rnd, 180, 925 + i * 40, 1230, 40, [176, 112, 62], false);
  top();
  c.strokeStyle = "rgba(255,205,140,.35)";
  c.lineWidth = 5;
  c.stroke();
  c.restore();

  // Map, with a route to a red cross.
  c.save();
  c.translate(790, 985);
  c.rotate(-0.04);
  c.shadowColor = "#000";
  c.shadowBlur = 10;
  c.fillStyle = "#e2c48e";
  c.beginPath();
  c.moveTo(-205, -36);
  c.lineTo(188, -40);
  c.lineTo(238, 62);
  c.lineTo(-252, 66);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = "#7a5527";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-170, 30);
  c.bezierCurveTo(-120, -30, -70, 40, -10, 0);
  c.stroke();
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(20 + i * 24, 12);
    c.lineTo(32 + i * 24, -12);
    c.lineTo(44 + i * 24, 12);
    c.stroke();
  }
  c.setLineDash([9, 8]);
  c.strokeStyle = "#8f2417";
  c.beginPath();
  c.moveTo(-120, 38);
  c.bezierCurveTo(-20, 60, 60, 20, 152, 26);
  c.stroke();
  c.setLineDash([]);
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(150, 14);
  c.lineTo(178, 38);
  c.moveTo(178, 14);
  c.lineTo(150, 38);
  c.stroke();
  c.restore();

  mug(c, 372, 985, 1.15);
  mug(c, 1222, 968, 0.95);

  // A twenty-sided die.
  c.save();
  c.translate(612, 978);
  const point = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const outer = [...Array(6)].map((_, i) => point((i * Math.PI) / 3 - Math.PI / 2, 38));
  const inner = [...Array(3)].map((_, i) => point((i * Math.PI * 2) / 3 - Math.PI / 2, 23));
  const face = (points, color) => {
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = "#f0c77b";
    c.lineWidth = 1.6;
    c.stroke();
  };
  face(outer, "#5f1b26");
  for (let i = 0; i < 3; i++) {
    const o = outer[i * 2];
    face([inner[i], o, outer[(i * 2 + 1) % 6]], "#8a2a38");
    face([inner[i], o, outer[(i * 2 + 5) % 6]], "#74212e");
  }
  face(inner, "#a83646");
  c.fillStyle = "#ffe7b5";
  c.font = "bold 17px Georgia, serif";
  c.textAlign = "center";
  c.fillText("20", 0, 8);
  c.restore();

  candleStick(c, CANDLES[0]);
  candleStick(c, CANDLES[1]);
}

function paintWindowBars(c) {
  const { x, y, w, h } = WINDOW;
  c.save();
  archPath(c, WINDOW);
  c.clip();
  c.strokeStyle = "#1a120d";
  c.lineWidth = 9;
  c.beginPath();
  for (const dx of [1 / 3, 2 / 3]) { c.moveTo(x + w * dx, y); c.lineTo(x + w * dx, y + h); }
  for (const dy of [0.33, 0.56, 0.79]) { c.moveTo(x, y + h * dy); c.lineTo(x + w, y + h * dy); }
  c.stroke();
  c.restore();
  archPath(c, WINDOW);
  c.strokeStyle = "#2a1a10";
  c.lineWidth = 12;
  c.stroke();
}

function paintLantern(c) {
  c.fillStyle = "#2c2119";
  c.beginPath();
  c.moveTo(-34, 0);
  c.lineTo(0, -32);
  c.lineTo(34, 0);
  c.fill();
  c.fillRect(-38, -2, 76, 9);
  c.fillRect(-34, 82, 68, 11);
  c.fillStyle = "rgba(255,176,78,.5)";
  c.fillRect(-27, 7, 54, 76);
  c.fillStyle = "#2c2119";
  for (const x of [-29, -2, 24]) c.fillRect(x, 5, 5, 80);
}

class Tavern {
  #room = layer(W, H, (c) => { paintRoom(c); paintTable(c); });
  #bars = layer(W, H, paintWindowBars);
  #lantern = layer(100, 150, (c) => { c.translate(50, 40); paintLantern(c); });
  #light = new LightMap("#33242a");
  #warm = warmGlow();
  #cool = glowSprite(256, [[0, "rgba(120,165,235,.85)"], [0.5, "rgba(70,110,185,.3)"], [1, "rgba(30,60,120,0)"]]);
  #fire = new Fire(HEARTH.x, HEARTH.y);
  #dust = [...Array(45)].map(() => ({ x: Math.random() * W, y: 120 + Math.random() * 760, p: Math.random() * 7, v: 4 + Math.random() * 9 }));
  #rain = [...Array(80)].map(() => ({ x: Math.random(), y: Math.random(), v: 1.5 + Math.random(), l: 14 + Math.random() * 20 }));

  draw(c, time, dt, simulateOnly) {
    this.#fire.step(dt);
    for (const r of this.#rain) {
      r.y += r.v * dt;
      if (r.y > 1.1) { r.y = -0.1; r.x = Math.random(); }
    }
    if (simulateOnly) return;

    const swing = Math.sin(time * 0.9) * 0.045;
    const lamp = { x: LANTERN.x - Math.sin(swing) * LANTERN.length, y: LANTERN.y + 88 + LANTERN.length };
    const warm = this.#warm;
    const cool = this.#cool;

    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#room, 0, 0);
    this.#drawRain(c);
    c.drawImage(this.#bars, 0, 0);

    this.#light.apply(c, (l) => {
      glow(l, warm, HEARTH.x, HEARTH.y - 60, 1750, 0.95 * flicker(time));
      glow(l, warm, HEARTH.x, HEARTH.y, 700, 0.6 * flicker(time, 0.6));
      glow(l, warm, lamp.x, lamp.y, 1050, 0.6 * flicker(time, 4));
      glow(l, cool, WINDOW.x + 150, WINDOW.y + 200, 860, 0.95);
      CANDLES.forEach(({ x, y, s }, i) => glow(l, warm, x, y, 640 * s, 0.95 * flicker(time, i * 2.1 + 1)));
      glow(l, warm, 790, 1000, 1100, 0.5 * flicker(time, 1));
    });

    c.save();
    c.translate(LANTERN.x, 84);
    c.rotate(swing);
    c.strokeStyle = "#1b130d";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, LANTERN.length - 30);
    c.stroke();
    c.drawImage(this.#lantern, -50, LANTERN.length - 70);
    c.restore();

    c.globalCompositeOperation = "lighter";
    glow(c, warm, lamp.x, lamp.y, 150, 0.85 * flicker(time, 4));
    glow(c, warm, lamp.x, lamp.y, 430, 0.28 * flicker(time, 4));
    glow(c, warm, HEARTH.x, HEARTH.y - 40, 760, 0.3 * flicker(time));
    glow(c, cool, WINDOW.x + 150, WINDOW.y + 190, 560, 0.16);
    this.#fire.draw(c, [1422, 560, 306, 330]);
    CANDLES.forEach((candle, i) => this.#drawCandle(c, candle, time, i, flicker(time, i * 2.1 + 1)));
    this.#drawDust(c, time);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  #drawRain(c) {
    c.save();
    archPath(c, WINDOW);
    c.clip();
    c.strokeStyle = "rgba(205,225,255,.5)";
    c.lineWidth = 1.6;
    c.beginPath();
    for (const r of this.#rain) {
      const x = WINDOW.x + r.x * (WINDOW.w + 60) - r.y * 50;
      const y = WINDOW.y + r.y * WINDOW.h;
      c.moveTo(x, y);
      c.lineTo(x - r.l * 0.12, y + r.l);
    }
    c.stroke();
    c.restore();
  }

  #drawCandle(c, { x, y, s }, time, i, power) {
    const sway = Math.sin(time * 3.1 + i * 2) * 2.2 * s;
    const h = (44 + Math.sin(time * 11 + i) * 3) * s;
    glow(c, this.#warm, x, y - 14 * s, 210 * s, 0.72 * power);
    for (const [color, k] of [["rgba(255,140,40,.85)", 1], ["rgba(255,225,150,.9)", 0.62]]) {
      c.globalAlpha = 1;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x + sway, y - h * k);
      c.bezierCurveTo(x + 11 * s * k, y - h * 0.45 * k, x + 10 * s * k, y + 3 * s, x, y + 3 * s);
      c.bezierCurveTo(x - 10 * s * k, y + 3 * s, x - 11 * s * k, y - h * 0.45 * k, x + sway, y - h * k);
      c.fill();
    }
  }

  #drawDust(c, time) {
    c.fillStyle = "#ffd9a0";
    for (const d of this.#dust) {
      const x = (d.x + time * d.v + Math.sin(time * 0.4 + d.p) * 30) % W;
      c.globalAlpha = 0.12 + 0.12 * Math.sin(time * 0.8 + d.p);
      c.beginPath();
      c.arc(x, d.y + Math.sin(time * 0.5 + d.p) * 22, 1.8, 0, 7);
      c.fill();
    }
  }
}

export const tavern = {
  id: "tavern",
  label: "LTS.Theme.Tavern",
  accent: "#ffb35c",
  create: () => new Tavern()
};
