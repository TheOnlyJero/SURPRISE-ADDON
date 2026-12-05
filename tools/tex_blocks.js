// Block textures (16x16). Tiling blocks use bevel shading like vanilla stone;
// cut-out plants get rim light + selective outline.
const { P, R, grid, finish, over, save, withAlpha } = require("./tex_common.js");
const N = R.night, G = R.gold, I = R.ice, L = R.leaf, Ir = R.iron;
const S = P.hueRamp(7, { hue: 46, shift: 28, sat: 0.85, satDrop: 0.35, light: [0.26, 0.95] });

/** Seamless 16x16 value noise. */
const tileNoise = (seed, scale = 4) => {
  const f = (x, y) => P.fbm(x / scale + 50, y / scale + 50, 3, seed), T = 16;
  // Blend four shifted copies so the noise wraps on both axes.
  return (x, y) =>
    (f(x, y) * (T - x) * (T - y) + f(x - T, y) * x * (T - y) + f(x, y - T) * (T - x) * y + f(x - T, y - T) * x * y) / (T * T);
};

function starstone() {
  const b = new P.Buf(16, 16), n = tileNoise(7, 7);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const v = P.clamp((n(x, y) - 0.3) * 2.0);
      b.pset(x, y, N[1 + P.band(v, 4, x, y, 0.3)]);
    }
  // Starlight trapped in the stone: a few small flecks.
  const fleck = (x, y, big) => {
    b.pset(x, y, big ? S[6] : I[4]);
    if (big) { b.pset(x + 1, y, S[4]); b.pset(x, y + 1, S[3]); }
  };
  fleck(3, 4, true); fleck(10, 11, true); fleck(13, 3, false);
  return b;
}

/** Bricks laid like vanilla stone bricks: 8px rows, offset every other row. */
function bricks(fill, opt = {}) {
  const b = new P.Buf(16, 16), n = tileNoise(opt.seed ?? 3, 4);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const row = y >> 3, yy = y & 7;
      const xx = (x + (row ? 8 : 0)) & 15; // column inside a 16-wide brick
      const mortar = yy === 7 || xx === 15;
      if (mortar) { b.pset(x, y, fill[0]); continue; }
      let v = 0.45 + (n(x, y) - 0.5) * 0.5;
      if (yy === 0 || xx === 0) v = 0.78; // lit bevel (top/left)
      else if (yy === 6 || xx === 14) v = 0.12; // shaded bevel (bottom/right)
      b.pset(x, y, fill[1 + P.band(P.clamp(v), fill.length - 1, x, y, 0.25)]);
    }
  return b;
}

function starstoneBricks() {
  const b = bricks(N.slice(0, 5));
  b.pset(12, 11, I[3]);
  return b;
}

function altarTop() {
  const b = bricks(N.slice(0, 5), { seed: 9 });
  // Inlaid disc of night sky with an eight-pointed gold star.
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      if (d > 5.3) { b.pset(x, y, G[2 + (dx + dy < 0 ? 2 : 0)]); continue; } // gold ring, lit top-left
      b.pset(x, y, N[0]);
    }
  const star = grid([
    "....6....",
    "....5....",
    ".4..5..4.",
    "..4565...",
    "556666655",
    "...5654..",
    ".4..5..4.",
    "....5....",
    "....4....",
  ], S);
  over(b, star, 4, 4);
  // Constellation dots in the dark ring.
  b.pset(4, 5, I[3]); b.pset(11, 10, I[3]); b.pset(10, 4, I[2]); b.pset(5, 11, I[2]);
  return b;
}

function altarSide() {
  const b = bricks(N.slice(0, 5), { seed: 5 });
  // Gold trim along the top and a carved star glyph.
  for (let x = 0; x < 16; x++) { b.pset(x, 0, G[4]); b.pset(x, 1, G[2]); }
  for (let x = 0; x < 16; x++) b.pset(x, 2, N[0]);
  const glyph = grid([
    "..5..",
    ".464.",
    "56665",
    ".363.",
    "..3..",
  ], S);
  over(b, glyph, 6, 7);
  return b;
}

/** Molten star surface: bright cells split by amber cracks, pulsing over 4 frames. */
function fallenStarFrames() {
  const rnd = P.rng(42), pts = [];
  for (let i = 0; i < 11; i++) pts.push([rnd() * 16, rnd() * 16, rnd() * Math.PI * 2]);
  const frames = [];
  for (let f = 0; f < 4; f++) {
    const b = new P.Buf(16, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        let d1 = 1e9, d2 = 1e9, ph = 0;
        for (const [px, py, p] of pts)
          for (let ox = -16; ox <= 16; ox += 16)
            for (let oy = -16; oy <= 16; oy += 16) {
              const d = Math.hypot(x + 0.5 - px - ox, y + 0.5 - py - oy);
              if (d < d1) { d2 = d1; d1 = d; ph = p; } else if (d < d2) d2 = d;
            }
        const edge = d2 - d1; // small near cracks
        const pulse = 0.08 * Math.sin(ph + (f * Math.PI) / 2);
        let v = P.clamp(0.35 + edge * 0.28 - d1 * 0.05 + pulse);
        if (edge < 0.7) v = 0.14 + pulse * 0.5; // crack
        b.pset(x, y, S[P.band(v, 7, x, y, 0.3)]);
      }
    frames.push(b);
  }
  return frames;
}

/** Starbloom growth stages (cross-plant cutouts). */
function starbloom(stage) {
  const B = I; // petals: icy blue-white
  const rows = [
    [ // 0: sprout
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      ".....4..4.....",
      "....453453....",
      ".....3223.....",
      "......22......",
      "......21......",
    ],
    [ // 1: young plant
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "......a.......",
      "......2.......",
      "..45..2..54...",
      "..3452325432..",
      "...33.22.33...",
      "......21......",
      "...45.22.54...",
      "....3422433...",
      "......21......",
    ],
    [ // 2: bud
      "..............",
      "..............",
      "......bc......",
      ".....bccd.....",
      ".....bcdd.....",
      "......dd......",
      "......2.......",
      "..45..2..54...",
      "..3452325432..",
      "...33.22.33...",
      "......21......",
      "...45.22.54...",
      "....3422433...",
      "......21......",
    ],
    [ // 3: open star flower
      "......e.......",
      ".....efe......",
      "..dc.efe.cd...",
      "..cefegefec...",
      "...cfegfec....",
      ".eeffgHgffee..",
      "...cfegfec....",
      "..cefe2efec...",
      "..dc..2..cd...",
      "..45..2..54...",
      "..3452325432..",
      "...33.22.33...",
      "....3422433...",
      "......21......",
    ],
  ][stage];
  const b = grid(rows, L, { a: B[3], b: B[5], c: B[4], d: B[2], e: B[4], f: B[5], g: S[5], H: S[6] }, 14, 14);
  const out = finish(b, L, 1, 0);
  return out;
}

/** Lantern atlas used by geometry.starfall.star_lantern (UVs documented there). */
function starLantern() {
  const b = new P.Buf(16, 16);
  // Body side 6x8 at (0,0): iron frame, glowing glass, star inside.
  const side = grid([
    "455554",
    "4IJJI3",
    "4JKKJ3",
    "4JHHJ2",
    "4JHHJ2",
    "4JKKJ2",
    "4IJJI2",
    "322221",
  ], Ir, { I: I[3], J: I[4], K: I[5], H: S[6] });
  over(b, side, 0, 0);
  // Body top/bottom 6x6 at (0,8).
  over(b, grid(["455554", "544443", "543343", "543343", "544443", "433332"], Ir), 0, 8);
  // Cap side 4x2 at (6,0) and cap top 4x4 at (6,2).
  over(b, grid(["5554", "3332"], Ir), 6, 0);
  over(b, grid(["5554", "5443", "5443", "4332"], Ir), 6, 2);
  // Ring 3x3 at (10,0) (drawn as a frame).
  over(b, grid(["444", "4.3", "332"], Ir), 10, 0);
  return b;
}

const OUT = process.argv[2] || "../packs/StarfallRP/textures/blocks/starfall";
const fs = fallenStarFrames();
const strip = new P.Buf(16, 64);
fs.forEach((f, i) => over(strip, f, 0, i * 16));
const blocks = {
  starstone: starstone(),
  starstone_bricks: starstoneBricks(),
  altar_top: altarTop(),
  altar_side: altarSide(),
  fallen_star: strip,
  starbloom_0: starbloom(0),
  starbloom_1: starbloom(1),
  starbloom_2: starbloom(2),
  starbloom_3: starbloom(3),
  star_lantern: starLantern(),
};
for (const [k, v] of Object.entries(blocks)) save(v, `${OUT}/${k}.png`);
module.exports = { blocks };

if (require.main === module) {
  const tile = (t) => { const b = new P.Buf(48, 48); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) over(b, t, i * 16, j * 16); return b; };
  const ref = "/tmp/ref/bedrock-samples/resource_pack/textures/blocks/";
  const items = [
    { buf: tile(blocks.starstone), label: "starstone x3", scale: 3 },
    { buf: tile(blocks.starstone_bricks), label: "bricks x3", scale: 3 },
    { buf: blocks.altar_top, label: "altar top", scale: 9 },
    { buf: blocks.altar_side, label: "altar side", scale: 9 },
    ...fs.map((f, i) => ({ buf: f, label: "star f" + i, scale: 9 })),
    ...[0, 1, 2, 3].map((i) => ({ buf: blocks["starbloom_" + i], label: "bloom " + i, scale: 9 })),
    { buf: blocks.star_lantern, label: "lantern atlas", scale: 9 },
    { buf: tile(P.load(ref + "stonebrick.png")), label: "ref stonebrick", scale: 3 },
    { buf: P.load(ref + "sweet_berry_bush_stage3.png"), label: "ref berry", scale: 9 },
    { buf: P.load(ref + "glowstone.png"), label: "ref glowstone", scale: 9 },
  ];
  save(P.sheet(items, { cols: 6 }), "../docs/previews/blocks.png");
}
