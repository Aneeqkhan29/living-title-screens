// "Dungeon": a torchlit vault. Something watches from the cell on the left, and
// a stair on the right leads to a strange light.

import { archPath, Fire, flicker, glow, glowSprite, H, layer, LightMap, rgb, seeded, stoneWall, W, warmGlow } from "./kit.js";

const CELL = { x: 120, y: 330, w: 290, h: 510 };
const STAIR = { x: 1500, y: 300, w: 310, h: 540 };
const TORCHES = [{ x: 480, y: 330 }, { x: 1430, y: 330 }];
const CHEST = { x: 960, y: 905 };
const FLOOR = 840;
const DRIP = { x: 700, floor: 985 };

function paintFloor(c, rnd) {
  c.fillStyle = "#14161b";
  c.fillRect(0, FLOOR, W, H - FLOOR);
  const rows = [840, 868, 908, 968, 1080];
  for (let r = 0; r < 4; r++) {
    const [y0, y1] = [rows[r], rows[r + 1]];
    const spread = (y) => 1 + ((y - FLOOR) / 240) * 1.1;
    const size = 150;
    const shift = (r % 2) * 75;
    for (let i = -10; i < 11; i++) {
      const a = i * size + shift;
      const b = a + size;
      const k = 0.72 + rnd() * 0.4;
      c.fillStyle = rgb(112 * k, 114 * k, 124 * k);
      c.beginPath();
      c.moveTo(W / 2 + a * spread(y0) + 2, y0 + 2);
      c.lineTo(W / 2 + b * spread(y0) - 2, y0 + 2);
      c.lineTo(W / 2 + b * spread(y1) - 3, y1 - 2);
      c.lineTo(W / 2 + a * spread(y1) + 3, y1 - 2);
      c.fill();
      c.strokeStyle = rgb(230, 235, 255, 0.12);
      c.lineWidth = 2;
      c.stroke();
    }
  }
  // Puddle under the drip.
  c.fillStyle = "#1b2a3a";
  c.beginPath();
  c.ellipse(DRIP.x, DRIP.floor, 120, 24, 0, 0, 7);
  c.fill();
  c.fillStyle = "rgba(150,190,220,.3)";
  c.beginPath();
  c.ellipse(DRIP.x - 25, DRIP.floor - 6, 62, 8, 0, 0, 7);
  c.fill();
}

function doorway(c, rnd, arch, fill) {
  const frame = { x: arch.x - 44, y: arch.y - 44, w: arch.w + 88, h: arch.h + 44 };
  c.save();
  archPath(c, frame);
  c.shadowColor = "#000";
  c.shadowBlur = 40;
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  stoneWall(c, rnd, frame.x, frame.y, frame.w, frame.h, 54);
  c.fillStyle = rgb(255, 255, 255, 0.07);
  c.fillRect(frame.x, frame.y, frame.w, frame.h);
  c.restore();
  c.save();
  archPath(c, arch);
  c.clip();
  fill();
  c.restore();
  archPath(c, arch);
  c.strokeStyle = "#0c0d11";
  c.lineWidth = 10;
  c.stroke();
}

function skull(c, x, y, s, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(s, s);
  c.fillStyle = "#d9cfb6";
  c.beginPath();
  c.arc(0, -18, 24, 0, 7);
  c.fill();
  c.beginPath();
  c.roundRect(-14, -6, 28, 22, 5);
  c.fill();
  c.fillStyle = "#17120e";
  for (const dx of [-9, 9]) {
    c.beginPath();
    c.ellipse(dx, -15, 6.5, 7.5, 0, 0, 7);
    c.fill();
  }
  c.beginPath();
  c.moveTo(0, -8);
  c.lineTo(-4, 0);
  c.lineTo(4, 0);
  c.fill();
  for (const dx of [-7, 0, 7]) c.fillRect(dx - 1, 6, 2, 9);
  c.restore();
}

function bone(c, x, y, len, turn) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = "#c9bea2";
  c.fillRect(-len / 2, -4, len, 8);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      c.beginPath();
      c.arc((sx * len) / 2, sy * 5, 6.5, 0, 7);
      c.fill();
    }
  }
  c.restore();
}

function paintChest(c) {
  const wood = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
    c.strokeStyle = "rgba(20,8,2,.55)";
    c.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      c.beginPath();
      c.moveTo(x, y + (h * i) / 3);
      c.lineTo(x + w, y + (h * i) / 3);
      c.stroke();
    }
  };
  c.save();
  c.translate(CHEST.x, CHEST.y);
  c.fillStyle = "rgba(0,0,0,.5)";
  c.beginPath();
  c.ellipse(0, 72, 165, 20, 0, 0, 7);
  c.fill();
  // Open lid, leaning back.
  c.beginPath();
  c.moveTo(-120, -24);
  c.lineTo(-112, -78);
  c.quadraticCurveTo(0, -128, 112, -78);
  c.lineTo(120, -24);
  c.closePath();
  c.fillStyle = "#6b3f20";
  c.fill();
  c.strokeStyle = "#b08a45";
  c.lineWidth = 8;
  c.stroke();
  c.fillStyle = "#2b1408";
  c.beginPath();
  c.moveTo(-102, -24);
  c.lineTo(-96, -66);
  c.quadraticCurveTo(0, -106, 96, -66);
  c.lineTo(102, -24);
  c.fill();
  // Gold.
  const rnd = seeded(44);
  for (let i = 0; i < 90; i++) {
    const x = (rnd() + rnd() - 1) * 104;
    const y = -12 - rnd() * 32 * (1 - Math.abs(x) / 115);
    c.fillStyle = rnd() < 0.5 ? "#ffd76a" : "#e0a531";
    c.beginPath();
    c.ellipse(x, y, 10, 6, (rnd() - 0.5) * 1.2, 0, 7);
    c.fill();
    c.strokeStyle = "#8d5f12";
    c.lineWidth = 1.2;
    c.stroke();
  }
  for (const [x, y, color] of [[-46, -34, "#e23c4e"], [34, -40, "#43b6e8"], [70, -20, "#50cf7c"]]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - 13);
    c.lineTo(x + 11, y - 3);
    c.lineTo(x, y + 12);
    c.lineTo(x - 11, y - 3);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.5)";
    c.beginPath();
    c.moveTo(x, y - 13);
    c.lineTo(x, y - 3);
    c.lineTo(x - 11, y - 3);
    c.fill();
  }
  wood(-122, -10, 244, 84, "#7b4a26");
  c.fillStyle = "#b08a45";
  for (const x of [-124, -66, 52, 110]) c.fillRect(x, -12, 14, 88);
  c.fillRect(-124, -14, 248, 10);
  c.fillRect(-124, 66, 248, 10);
  c.fillStyle = "#d9b362";
  c.fillRect(-17, -8, 34, 38);
  c.fillStyle = "#1a0d05";
  c.beginPath();
  c.arc(0, 8, 5, 0, 7);
  c.fill();
  c.fillRect(-2.5, 9, 5, 12);
  c.restore();
}

function paintVault(c) {
  const rnd = seeded(91);
  stoneWall(c, rnd, 0, 0, W, FLOOR, 76);
  c.fillStyle = "rgba(70,95,150,.16)";
  c.fillRect(0, 0, W, FLOOR);
  // Damp and moss.
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W;
    const y = 60 + rnd() * 700;
    for (let k = 0; k < 24; k++) {
      c.fillStyle = rgb(58 + rnd() * 30, 92 + rnd() * 34, 52, 0.28);
      c.beginPath();
      c.arc(x + (rnd() - 0.5) * 110, y + rnd() * 26, 2 + rnd() * 6, 0, 7);
      c.fill();
    }
  }
  paintFloor(c, rnd);

  doorway(c, rnd, CELL, () => {
    const g = c.createLinearGradient(0, CELL.y, 0, CELL.y + CELL.h);
    g.addColorStop(0, "#050508");
    g.addColorStop(1, "#1c1b22");
    c.fillStyle = g;
    c.fillRect(CELL.x, CELL.y, CELL.w, CELL.h);
  });

  doorway(c, rnd, STAIR, () => {
    c.fillStyle = "#0f2b2c";
    c.fillRect(STAIR.x, STAIR.y, STAIR.w, STAIR.h);
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const k = i / steps;
      const inset = (1 - k) * 78;
      const y = STAIR.y + 250 + k * k * 290 + k * 10;
      c.fillStyle = rgb(95 + k * 50, 130 + k * 25, 128 + k * 25);
      c.fillRect(STAIR.x + inset, y, STAIR.w - inset * 2, 60);
      c.fillStyle = rgb(215, 255, 245, 0.4);
      c.fillRect(STAIR.x + inset, y, STAIR.w - inset * 2, 4);
      c.fillStyle = rgb(0, 12, 14, 0.55);
      c.fillRect(STAIR.x + inset, y + 14, STAIR.w - inset * 2, 60);
    }
    for (const side of [0, 1]) {
      c.fillStyle = "#2a3a3f";
      c.beginPath();
      const x = side ? STAIR.x + STAIR.w : STAIR.x;
      const d = side ? -1 : 1;
      c.moveTo(x, STAIR.y);
      c.lineTo(x + d * 80, STAIR.y + 120);
      c.lineTo(x + d * 80, STAIR.y + 250);
      c.lineTo(x, STAIR.y + STAIR.h);
      c.fill();
    }
  });

  // Pillars frame the title.
  for (const x of [428, 1378]) {
    c.save();
    c.shadowColor = "#000";
    c.shadowBlur = 35;
    c.fillRect(x, 0, 104, FLOOR);
    c.restore();
    stoneWall(c, rnd, x, 0, 104, FLOOR, 92);
    stoneWall(c, rnd, x - 20, 0, 144, 74, 74);
    stoneWall(c, rnd, x - 22, FLOOR - 62, 148, 74, 74);
  }

  // Torch brackets.
  for (const { x, y } of TORCHES) {
    c.fillStyle = "#24262c";
    c.fillRect(x - 24, y + 112, 48, 14);
    c.fillRect(x - 5, y + 70, 10, 78);
    c.fillStyle = "#6a4325";
    c.beginPath();
    c.moveTo(x - 15, y + 6);
    c.lineTo(x + 15, y + 6);
    c.lineTo(x + 7, y + 135);
    c.lineTo(x - 7, y + 135);
    c.fill();
    c.fillStyle = "#30333b";
    c.fillRect(x - 21, y + 2, 42, 13);
    c.fillRect(x - 17, y + 34, 34, 8);
  }

  paintChest(c);
  skull(c, 560, 950, 1.35, -0.12);
  skull(c, 1310, 1000, 1.6, 0.2);
  bone(c, 640, 938, 78, 0.35);
  bone(c, 1225, 1018, 92, -0.25);
  bone(c, 1395, 950, 66, 0.8);
  skull(c, 226, 868, 1.05, 0.25);

  // A sword that somebody left behind.
  c.save();
  c.translate(1190, 905);
  c.rotate(1.28);
  c.fillStyle = "#aeb6bf";
  c.beginPath();
  c.moveTo(-6, 45);
  c.lineTo(-6, -120);
  c.lineTo(0, -140);
  c.lineTo(6, -120);
  c.lineTo(6, 45);
  c.fill();
  c.fillStyle = "#a07b3a";
  c.fillRect(-28, 45, 56, 9);
  c.fillStyle = "#40241a";
  c.fillRect(-5, 54, 10, 36);
  c.restore();

  // The ceiling is lost in the dark.
  const dark = c.createLinearGradient(0, 0, 0, 260);
  dark.addColorStop(0, "rgba(4,5,9,.94)");
  dark.addColorStop(1, "rgba(4,5,9,0)");
  c.fillStyle = dark;
  c.fillRect(0, 0, W, 260);
}

function paintBars(c) {
  c.save();
  archPath(c, CELL);
  c.clip();
  for (let i = 1; i < 7; i++) {
    const x = CELL.x + (CELL.w * i) / 7;
    const g = c.createLinearGradient(x - 7, 0, x + 7, 0);
    g.addColorStop(0, "#23262e");
    g.addColorStop(0.45, "#8f97a3");
    g.addColorStop(1, "#1b1d23");
    c.fillStyle = g;
    c.fillRect(x - 7, CELL.y, 14, CELL.h);
  }
  c.fillStyle = "#4b515c";
  for (const y of [0.34, 0.7]) c.fillRect(CELL.x, CELL.y + CELL.h * y, CELL.w, 16);
  c.fillStyle = "#33373f";
  c.fillRect(CELL.x + CELL.w * 0.71, CELL.y + CELL.h * 0.5, 62, 74);
  c.fillStyle = "#08090b";
  c.beginPath();
  c.arc(CELL.x + CELL.w * 0.71 + 31, CELL.y + CELL.h * 0.5 + 30, 8, 0, 7);
  c.fill();
  c.fillRect(CELL.x + CELL.w * 0.71 + 28, CELL.y + CELL.h * 0.5 + 32, 6, 20);
  c.restore();
}

function chain(c, x, length, angle) {
  c.save();
  c.translate(x, 0);
  c.rotate(angle);
  c.lineWidth = 5;
  for (let i = 0, y = 0; y < length; i++, y += 21) {
    c.strokeStyle = i % 2 ? "#4a505b" : "#6a717d";
    c.beginPath();
    c.ellipse(0, y, i % 2 ? 3 : 8, 13, 0, 0, 7);
    c.stroke();
  }
  c.strokeStyle = "#5d6470";
  c.lineWidth = 8;
  c.beginPath();
  c.arc(0, length + 22, 22, 0, 7);
  c.stroke();
  c.restore();
}

class Dungeon {
  #room = layer(W, H, paintVault);
  #bars = layer(W, H, paintBars);
  #light = new LightMap("#272b3b");
  #warm = warmGlow();
  #gold = glowSprite(256, [[0, "rgba(255,226,130,.9)"], [0.4, "rgba(255,190,70,.35)"], [1, "rgba(200,130,20,0)"]]);
  #teal = glowSprite(256, [[0, "rgba(120,255,225,.95)"], [0.45, "rgba(45,190,170,.4)"], [1, "rgba(10,90,90,0)"]]);
  #mist = glowSprite(256, [[0, "rgba(150,185,205,.3)"], [0.5, "rgba(120,155,180,.12)"], [1, "rgba(100,130,160,0)"]]);
  #fires = TORCHES.map(({ x, y }) => new Fire(x, y, 0.5, 60));
  #fog = [...Array(16)].map((_, i) => ({ x: (i / 16) * 2500, y: 900 + Math.random() * 170, w: 560 + Math.random() * 480, v: 12 + Math.random() * 20, p: Math.random() * 7 }));

  draw(c, time, dt, simulateOnly) {
    this.#fires.forEach((fire) => fire.step(dt));
    if (simulateOnly) return;

    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.drawImage(this.#room, 0, 0);
    c.drawImage(this.#bars, 0, 0);
    chain(c, 640, 190, Math.sin(time * 0.7) * 0.035);
    chain(c, 1265, 130, Math.sin(time * 0.8 + 2) * 0.045);

    const pulse = 0.8 + 0.2 * Math.sin(time * 1.1);
    this.#light.apply(c, (l) => {
      TORCHES.forEach(({ x, y }, i) => {
        glow(l, this.#warm, x, y - 20, 1250, 0.95 * flicker(time, i * 3));
        glow(l, this.#warm, x, y, 520, 0.6 * flicker(time, i * 3 + 1));
      });
      glow(l, this.#teal, STAIR.x + 155, STAIR.y + 270, 900, 0.8 * pulse);
      glow(l, this.#gold, CHEST.x, CHEST.y - 40, 900, 0.85);
      glow(l, this.#warm, W / 2, 1010, 1700, 0.4, 500);
    });

    this.#drawEyes(c, time);
    this.#drawDrip(c, time);
    c.globalCompositeOperation = "lighter";
    glow(c, this.#teal, STAIR.x + 155, STAIR.y + 235, 420, 0.5 * pulse);
    glow(c, this.#gold, CHEST.x, CHEST.y - 40, 420, 0.32 + 0.05 * Math.sin(time * 2));
    TORCHES.forEach(({ x, y }, i) => glow(c, this.#warm, x, y - 30, 420, 0.32 * flicker(time, i * 3)));
    this.#fires.forEach((fire) => fire.draw(c));
    this.#drawRunes(c, time);
    this.#drawGlints(c, time);

    c.globalCompositeOperation = "screen";
    for (const f of this.#fog) {
      const x = ((f.x + time * f.v) % 2700) - 390;
      glow(c, this.#mist, x, f.y + Math.sin(time * 0.3 + f.p) * 14, f.w, 0.75, 210);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  // Two pairs of eyes that blink in the gaps between the bars.
  #drawEyes(c, time) {
    for (const [x, y, s, offset] of [[244, 560, 1, 0], [286, 748, 0.8, 3.4]]) {
      const cycle = (time + offset) % 6.8;
      const open = cycle < 0.16 || cycle > 6.64 ? 0.1 : cycle > 4.9 && cycle < 5.05 ? 0.1 : 1;
      const dx = x + Math.sin(time * 0.35 + offset) * 2;
      c.fillStyle = "#ffe23c";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(dx + side * 19 * s, y, 11 * s, 8 * s * open, side * 0.25, 0, 7);
        c.fill();
      }
      if (open < 1) continue;
      c.fillStyle = "#120c02";
      for (const side of [-1, 1]) c.fillRect(dx + side * 19 * s - 2 * s, y - 7 * s, 4 * s, 14 * s);
    }
  }

  #drawRunes(c, time) {
    c.lineWidth = 4;
    c.lineCap = "round";
    const shapes = [[[-8, 14], [0, -14], [8, 14]], [[-8, -14], [8, 0], [-8, 14]], [[0, -14], [0, 14], [9, 2]], [[-9, -10], [9, 10], [9, -10]], [[-8, 14], [-8, -14], [8, -2]]];
    shapes.forEach((points, i) => {
      const a = Math.PI * (1.16 + i * 0.17);
      const r = STAIR.w / 2 + 23;
      c.save();
      c.translate(STAIR.x + STAIR.w / 2 + Math.cos(a) * r, STAIR.y + STAIR.w / 2 + Math.sin(a) * r);
      c.rotate(a + Math.PI / 2);
      c.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.4 + i * 0.9);
      c.strokeStyle = "#5cf0d2";
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.stroke();
      c.restore();
    });
    c.lineCap = "butt";
  }

  #drawGlints(c, time) {
    c.fillStyle = "#fff6cf";
    for (const [dx, dy, p] of [[-60, -30, 0], [-12, -42, 1.7], [30, -26, 3.1], [72, -18, 4.6]]) {
      const k = Math.max(0, Math.sin(time * 1.6 + p)) ** 8;
      if (k < 0.02) continue;
      c.globalAlpha = k;
      const x = CHEST.x + dx;
      const y = CHEST.y + dy;
      const r = 15 * k;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.lineTo(x + Math.cos(a) * (i % 2 ? r * 0.16 : r), y + Math.sin(a) * (i % 2 ? r * 0.16 : r));
      }
      c.fill();
    }
  }

  #drawDrip(c, time) {
    const cycle = time % 2.6;
    if (cycle < 0.72) {
      c.globalAlpha = 0.8;
      c.fillStyle = "#bfe0f2";
      c.beginPath();
      c.ellipse(DRIP.x, 60 + (DRIP.floor - 60) * (cycle / 0.72) ** 2, 2.5, 9, 0, 0, 7);
      c.fill();
    } else {
      const k = (cycle - 0.72) / 1.88;
      c.strokeStyle = "#bfe0f2";
      c.lineWidth = 2;
      for (const delay of [0, 0.18]) {
        const r = k - delay;
        if (r <= 0) continue;
        c.globalAlpha = 0.6 * (1 - r) ** 2;
        c.beginPath();
        c.ellipse(DRIP.x, DRIP.floor, 10 + r * 95, 2 + r * 18, 0, 0, 7);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }
}

export const dungeon = {
  id: "dungeon",
  label: "LTS.Theme.Dungeon",
  accent: "#ff9d4a",
  create: () => new Dungeon()
};
