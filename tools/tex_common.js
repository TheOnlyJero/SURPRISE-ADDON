// Shared helpers for Starfall texture generation (uses the Codixel core).
const path = require("path");
const P = require(process.env.CODIXEL || "/root/.claude/skills/synced/547df550-5b71-4947-9e87-61eac555a421_ee658baa-2251-454f-9b45-f063aca6b258/codixel/core/pixel.js");

// Palette: every ramp is hue-shifted (cool shadows, warm lights).
const R = {
  gold: P.hueRamp(7, { hue: 44, shift: 30, sat: 0.9, satDrop: 0.3, light: [0.22, 0.9] }),
  ice: P.hueRamp(6, { hue: 200, shift: 25, sat: 0.65, satDrop: 0.3, light: [0.2, 0.86] }),
  night: P.hueRamp(6, { hue: 245, shift: 20, sat: 0.38, satDrop: 0.3, light: [0.1, 0.5] }),
  leaf: P.hueRamp(6, { hue: 165, shift: 35, sat: 0.5, satDrop: 0.3, light: [0.12, 0.58] }),
  iron: P.hueRamp(6, { hue: 230, shift: 15, sat: 0.12, satDrop: 0.2, light: [0.12, 0.72] }),
  violet: P.hueRamp(6, { hue: 280, shift: 30, sat: 0.55, satDrop: 0.3, light: [0.08, 0.6] }),
  leather: P.hueRamp(6, { hue: 250, shift: 25, sat: 0.45, satDrop: 0.3, light: [0.1, 0.48] }),
  paper: P.hueRamp(4, { hue: 45, shift: 20, sat: 0.35, satDrop: 0.2, light: [0.6, 0.9] }),
};

/**
 * Paint a grid of ramp indices. Each row is a string; '.' is empty,
 * '0'-'9' index `ramp`, letters map through `extra` {char: color}.
 */
function grid(rows, ramp, extra = {}, w, h) {
  w = w || Math.max(...rows.map((r) => r.length));
  h = h || rows.length;
  const b = new P.Buf(w, h);
  rows.forEach((row, y) => {
    if (row.length > w) throw new Error(`row ${y} too long (${row.length}>${w}): ${row}`);
    [...row].forEach((ch, x) => {
      if (ch === "." || ch === " ") return;
      if (extra[ch] !== undefined) b.pset(x, y, extra[ch]);
      else if (/[0-9]/.test(ch)) {
        const c = ramp[+ch];
        if (c === undefined) throw new Error(`ramp index ${ch} out of range`);
        b.pset(x, y, c);
      } else throw new Error(`unknown char ${ch}`);
    });
  });
  return b;
}

/** Codixel finish for sprites: rim light toward the light, then a two-tone selective outline. */
function finish(buf, ramp, litIdx = 1, shadeIdx = 0) {
  return P.selout(P.rimLight(buf, ramp), ramp[litIdx], ramp[shadeIdx]);
}

/** Composite b over a at (x, y). */
function over(a, b, x = 0, y = 0) {
  for (let j = 0; j < b.h; j++)
    for (let i = 0; i < b.w; i++) {
      const c = b.px[j * b.w + i];
      if (c >>> 24) a.pset(x + i, y + j, c);
    }
  return a;
}

function withAlpha(c, a) {
  return ((c & 0x00ffffff) | ((a & 255) << 24)) >>> 0;
}

function save(buf, file) {
  require("fs").mkdirSync(path.dirname(file), { recursive: true });
  P.save(buf, file);
}

module.exports = { P, R, grid, finish, over, withAlpha, save };
