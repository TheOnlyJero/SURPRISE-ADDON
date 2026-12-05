// Textures for the v1.1 expansion: starmetal gear, comet, boss, decor, food, gadgets.
const { P, R, grid, finish, over, save, withAlpha } = require("./tex_common.js");
const S = P.hueRamp(7, { hue: 46, shift: 28, sat: 0.85, satDrop: 0.35, light: [0.26, 0.95] });
const M = P.hueRamp(7, { hue: 222, shift: 22, sat: 0.38, satDrop: 0.3, light: [0.1, 0.8] }); // starmetal
const N = R.night, I = R.ice, V = R.violet, W = P.hueRamp(6, { hue: 30, shift: 25, sat: 0.5, light: [0.14, 0.55] }); // wood
const RP = "../packs/StarfallRP/";
const IT = RP + "textures/items/starfall/", BL = RP + "textures/blocks/starfall/";

const CK = P.hueRamp(6, { hue: 28, shift: 25, sat: 0.62, satDrop: 0.3, light: [0.14, 0.52] }); // baked dough
// ---------------- Items (14x14 + outline) ----------------
const items = {};
items.starmetal_ingot = finish(grid([
  "..............",
  "..............",
  "..............",
  "......666665..",
  "....66555554..",
  "..66555S55443.",
  ".6655555544432",
  ".5444444444322",
  ".4333333333221",
  ".3222222222211",
  "..11111111111.",
  "..............",
  "..............",
  "..............",
], M, { S: S[6] }), M, 1, 0);

items.starmetal_helmet = finish(grid([
  "..............",
  "..............",
  "....666665....",
  "..6655G55543..",
  ".655555555543.",
  ".654444444433.",
  ".643......332.",
  ".54........32.",
  ".53........21.",
  "..............",
  "..............",
  "..............",
  "..............",
  "..............",
], M, { G: S[6] }), M, 1, 0);

items.starmetal_chestplate = finish(grid([
  "..665....554..",
  ".66553..45543.",
  ".655543345543.",
  ".6555544555432",
  "..55554G55443.",
  "...555GHG543..",
  "...5555G5443..",
  "...55555544...",
  "...54444443...",
  "...54444433...",
  "...44333332...",
  "...33222221...",
  "..............",
  "..............",
], M, { G: S[5], H: S[6] }), M, 1, 0);

items.starmetal_leggings = finish(grid([
  "..6666666654..",
  "..5GGGGGGG43..",
  "..5555555543..",
  "..555544.543..",
  "..55543..443..",
  "..5544...433..",
  "..5543...332..",
  "..5443...332..",
  "..5443...322..",
  "..4433...322..",
  "..4332...221..",
  "..3221...211..",
  "..............",
  "..............",
], M, { G: S[4] }), M, 1, 0);

items.starmetal_boots = finish(grid([
  "..............",
  "..............",
  "..............",
  "..............",
  "..............",
  "..654....654..",
  "..543....543..",
  "..543....543..",
  "..543....543..",
  ".G5432..G5432.",
  ".55443..55443.",
  ".33221..33221.",
  "..............",
  "..............",
], M, { G: S[5] }), M, 1, 0);

items.starmetal_sword = finish(grid([
  "...........66.",
  "..........6654",
  ".........66543",
  "........66543.",
  ".......66543..",
  "......66543...",
  ".....66543....",
  "..G.66543.....",
  "...GH543......",
  "...HG43.......",
  "..wwGHG.......",
  ".ww..G........",
  "ww............",
  "w.............",
], M, { G: S[4], H: S[6], w: W[2] }), M, 1, 0);

items.starmetal_pickaxe = finish(grid([
  "...566665.....",
  ".5664444666...",
  "654.....w4654.",
  "53.....w...663",
  "4.....w.....54",
  ".....w......43",
  "....w.......3.",
  "...w..........",
  "..w...........",
  ".w............",
  "w.............",
  "..............",
  "..............",
  "..............",
], M, { w: W[3] }), M, 1, 0);

// Astral Core: an icy orb with a gold star burning inside it.
(() => {
  const b = new P.Buf(14, 14);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
    const dx = x + 0.5 - 7, dy = y + 0.5 - 7, d = Math.hypot(dx, dy);
    if (d > 6) continue;
    const v = P.clamp(0.75 - d / 9 - (dx + dy) / 22);
    b.pset(x, y, I[1 + P.band(v, 5, x, y, 0.3)]);
  }
  over(b, grid(["..6..", ".565.", "66666", ".565.", "..6.."], S), 5, 5);
  b.pset(4, 3, I[5]); b.pset(3, 4, I[5]);
  items.astral_core = finish(b, I, 1, 0);
})();

// Void Heart: a dark violet heart with a starving gold ember.
items.void_heart = finish(grid([
  "..............",
  "..............",
  "..4443..4443..",
  ".454432454432.",
  ".4543322433321",
  ".4433222322221",
  ".3332221222211",
  "..33221G12211.",
  "...221GHG211..",
  "....2211G11...",
  ".....21111....",
  "......111.....",
  ".......1......",
  "..............",
], V, { G: S[3], H: S[5] }), V, 2, 0);

items.starcaller_staff = finish(grid([
  "..........6...",
  ".........565..",
  "........56I65.",
  "........6IJI6.",
  ".......c56I65.",
  "......c..565..",
  ".....w....6...",
  "....w.........",
  "...w..........",
  "..w...........",
  ".w............",
  "w.............",
  "..............",
  "..............",
], S, { w: W[3], c: M[4], I: I[4], J: I[5] }), S, 1, 0);

items.comet_cookie = finish(grid([
  "..............",
  "..............",
  "....44444.....",
  "...4555554....",
  "..455G55554...",
  ".4555555H554..",
  ".45H5555555b..",
  ".455555G5553..",
  ".4555555553b..",
  "..455H55533...",
  "...4555333....",
  "....33333.....",
  "..............",
  "..............",
], CK, { G: S[6], H: I[5], b: CK[2] }), CK, 1, 0);

items.starlight_tonic = finish(grid([
  "......44......",
  ".....4ww4.....",
  "......ww......",
  ".....5..5.....",
  "....5....5....",
  "...5.JKJ..4...",
  "..5.JKHKJ..4..",
  "..5JKHHHKJ.4..",
  "..5JJKHKJJ.4..",
  "..4JJJKJJJJ3..",
  "...4JJJJJJ3...",
  "....33333.....",
  "..............",
  "..............",
], P.hueRamp(6, { hue: 200, shift: 10, sat: 0.25, light: [0.3, 0.85] }), { w: W[3], J: I[2], K: I[4], H: S[6] }), R.iron, 2, 0);

for (const [k, v] of Object.entries(items)) save(v, IT + k + ".png");

// ---------------- Blocks ----------------
const tileNoise = (seed, scale = 6) => {
  const f = (x, y) => P.fbm(x / scale + 50, y / scale + 50, 3, seed), T = 16;
  return (x, y) => (f(x, y) * (T - x) * (T - y) + f(x - T, y) * x * (T - y) + f(x, y - T) * (T - x) * y + f(x - T, y - T) * x * y) / (T * T);
};
const blocks = {};
// Polished: smooth slab with a bevelled border.
(() => {
  const b = new P.Buf(16, 16), n = tileNoise(11);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let v = 0.5 + (n(x, y) - 0.5) * 1.3;
    if (x === 0 || y === 0) v = 0.8; else if (x === 15 || y === 15) v = 0.1;
    else if (x === 1 || y === 1) v = 0.62; else if (x === 14 || y === 14) v = 0.3;
    b.pset(x, y, N[P.band(P.clamp(v), 5, x, y, 0.25)]);
  }
  blocks.polished_starstone = b;
})();
// Chiseled: polished frame with a carved eight-point star that glows.
(() => {
  const b = new P.Buf(16, 16);
  over(b, blocks.polished_starstone);
  for (let y = 3; y < 13; y++) for (let x = 3; x < 13; x++) b.pset(x, y, N[1]);
  over(b, grid([
    "....5.....",
    "....5.....",
    ".4..5..4..",
    "..4565....",
    "5556665555",
    "...5654...",
    ".4..5..4..",
    "....5.....",
    "....4.....",
    "..........",
  ], S), 3, 3);
  for (let i = 3; i < 13; i++) { b.pset(i, 3, N[0]); b.pset(3, i, N[0]); b.pset(i, 12, N[3]); b.pset(12, i, N[3]); }
  blocks.chiseled_starstone = b;
})();
// Pillar side: vertical fluting with a gold band at mid-height.
(() => {
  const b = new P.Buf(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const f = x % 4;
    let v = f === 0 ? 0.75 : f === 3 ? 0.18 : 0.45;
    if (y === 0) v += 0.2; if (y === 15) v -= 0.2;
    b.pset(x, y, N[P.band(P.clamp(v), 5, x, y, 0.25)]);
  }
  for (let x = 0; x < 16; x++) { b.pset(x, 7, S[4]); b.pset(x, 8, S[2]); }
  blocks.starstone_pillar = b;
  const t = new P.Buf(16, 16);
  over(t, blocks.polished_starstone);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 4.5 && d < 5.6) t.pset(x, y, S[x + y < 15 ? 4 : 2]);
  }
  t.pset(7, 7, S[6]); t.pset(8, 8, S[4]); t.pset(7, 8, S[5]); t.pset(8, 7, S[5]);
  blocks.starstone_pillar_top = t;
})();
// Starglass: pale frame, mostly clear, a few drifting sparkles.
(() => {
  const b = new P.Buf(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const edge = x === 0 || y === 0 || x === 15 || y === 15;
    if (edge) b.pset(x, y, withAlpha(x === 0 || y === 0 ? I[5] : I[3], 230));
    else b.pset(x, y, withAlpha(N[3], 40));
  }
  for (const [x, y, c] of [[3, 4, S[6]], [11, 3, I[5]], [7, 9, S[5]], [12, 12, I[4]], [4, 12, I[5]]]) b.pset(x, y, withAlpha(c, 255));
  b.pset(2, 3, withAlpha(I[5], 200)); b.pset(3, 2, withAlpha(I[5], 200));
  blocks.starglass = b;
})();
// Comet core: icy-blue molten cells with a white heart, 4 pulsing frames.
(() => {
  const C = P.hueRamp(7, { hue: 200, shift: 30, sat: 0.7, satDrop: 0.35, light: [0.25, 0.96] });
  const rnd = P.rng(77), pts = [];
  for (let i = 0; i < 9; i++) pts.push([rnd() * 16, rnd() * 16, rnd() * 6.28]);
  const strip = new P.Buf(16, 64);
  for (let f = 0; f < 4; f++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let d1 = 1e9, d2 = 1e9, ph = 0;
    for (const [px, py, p] of pts) for (let ox = -16; ox <= 16; ox += 16) for (let oy = -16; oy <= 16; oy += 16) {
      const d = Math.hypot(x + 0.5 - px - ox, y + 0.5 - py - oy);
      if (d < d1) { d2 = d1; d1 = d; ph = p; } else if (d < d2) d2 = d;
    }
    const pulse = 0.1 * Math.sin(ph + (f * Math.PI) / 2);
    let v = P.clamp(0.4 + (d2 - d1) * 0.25 - d1 * 0.05 + pulse);
    if (d2 - d1 < 0.7) v = 0.12;
    strip.pset(x, y + f * 16, C[P.band(v, 7, x, y, 0.3)]);
  }
  blocks.comet_core = strip;
})();
// Telescope atlas (see geometry.starfall.telescope for UVs).
(() => {
  const b = new P.Buf(32, 32);
  // Tube sides 12x4 at (0,0): starmetal with gold rings.
  for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) {
    let c = M[[5, 4, 3, 2][y]];
    if (x === 0 || x === 11 || x === 5) c = S[[5, 4, 3, 2][y]];
    b.pset(x, y, c);
  }
  // Tube end caps 4x4 at (12,0): lens / eyepiece.
  over(b, grid(["4554", "5JK4", "5KJ3", "4332"], M, { J: I[4], K: I[5] }), 12, 0);
  over(b, grid(["4554", "5113", "5113", "4332"], M), 16, 0);
  // Tripod legs 1x12 at (0,8): wood.
  for (let y = 0; y < 12; y++) for (let x = 0; x < 3; x++) b.pset(x, 8 + y, W[[4, 3, 2][x]]);
  // Mount 3x3 at (4,8).
  over(b, grid(["454", "545", "343"], M), 4, 8);
  blocks.telescope = b;
})();
for (const [k, v] of Object.entries(blocks)) save(v, BL + k + ".png");

// ---------------- Armor layers (64x32, vanilla humanoid layout) ----------------
function armorLayer(parts) {
  const b = new P.Buf(64, 32);
  const face = (x0, y0, w, h, base, trim) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = base - 0.2 * (y / h) + 0.08 * (1 - x / w);
      if (y === 0 || x === 0) v += 0.15;
      if (y === h - 1 || x === w - 1) v -= 0.15;
      b.pset(x0 + x, y0 + y, M[P.band(P.clamp(v), 7, x0 + x, y0 + y, 0.25)]);
    }
    if (trim) for (let x = 0; x < w; x++) b.pset(x0 + x, y0 + h - 1, S[3]);
  };
  const box = (u, v, w, h, d, base, opt = {}) => {
    face(u + d, v, w, d, base + 0.15);
    face(u + d + w, v, w, d, base - 0.15);
    face(u, v + d, d, h, base - 0.05, opt.trim);
    face(u + d, v + d, w, h, base, opt.trim);
    face(u + d + w, v + d, d, h, base - 0.1, opt.trim);
    face(u + 2 * d + w, v + d, w, h, base - 0.08, opt.trim);
  };
  parts(box, b);
  return b;
}
const layer1 = armorLayer((box, b) => {
  box(0, 0, 8, 8, 8, 0.6, { trim: true }); // helmet
  // Visor slit and crest star on the helmet front (8,8)-(16,16).
  for (let x = 9; x < 15; x++) b.pset(x, 12, N[0]);
  b.pset(11, 9, S[6]); b.pset(12, 9, S[5]); b.pset(11, 10, S[4]);
  box(16, 16, 8, 12, 4, 0.55, { trim: true }); // chest
  // Gold star on the breastplate (front face at (20,20) 8x12).
  over(b, grid(["..5..", ".464.", "56665", ".363.", "..3.."], S), 21, 22);
  box(40, 16, 4, 12, 4, 0.5, { trim: true }); // arms
  box(0, 16, 4, 12, 4, 0.5, { trim: true }); // boots (leg box, lower part is used)
});
// Helmet: hollow out the face area so the player's face shows like vanilla visors? Keep full plate.
const layer2 = armorLayer((box) => {
  box(16, 16, 8, 12, 4, 0.5); // leggings waist
  box(0, 16, 4, 12, 4, 0.48); // legs
});
// Gold belt on the leggings waist front.
for (let x = 20; x < 28; x++) layer2.pset(x, 20, S[4]);
save(layer1, RP + "textures/models/armor/starmetal_1.png");
save(layer2, RP + "textures/models/armor/starmetal_2.png");

// ---------------- Entities ----------------
// Matriarch: same layout as the Void Moth, deeper colours, constellation wings.
(() => {
  const base = P.load(RP + "textures/entity/starfall/void_moth.png");
  const b = new P.Buf(64, 32);
  const VV = P.hueRamp(6, { hue: 270, shift: 35, sat: 0.6, light: [0.05, 0.5] });
  for (let i = 0; i < base.px.length; i++) {
    const c = base.px[i];
    if (!(c >>> 24)) continue;
    const [r, g, bl] = P.unpack(c), a = c >>> 24;
    if (a < 255) { b.px[i] = withAlpha(P.col([255, 140, 120]), a); continue; } // eyes glow red-gold
    const l = (Math.max(r, g, bl) + Math.min(r, g, bl)) / 510;
    b.px[i] = VV[Math.min(5, Math.floor(l * 9))];
  }
  // Constellation lines across both wing faces.
  for (const ox of [10, 22]) {
    const pts = [[1, 2], [4, 1], [6, 4], [9, 3], [10, 7], [7, 8], [3, 7]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let t = 0; t <= n; t++) b.pset(ox + Math.round(x0 + (x1 - x0) * t / n), 18 + Math.round(y0 + (y1 - y0) * t / n), I[2]);
    }
    for (const [x, y] of pts) b.pset(ox + x, 18 + y, S[6]);
  }
  save(b, RP + "textures/entity/starfall/void_matriarch.png");
})();
// Glimmer colour variants (hue-shifted from the gold one, keeping emissive alpha).
(() => {
  const base = P.load(RP + "textures/entity/starfall/glimmer.png");
  for (const [name, hue] of [["glimmer_ice", 195], ["glimmer_rose", 335]]) {
    const ramp = P.hueRamp(7, { hue, shift: 28, sat: 0.7, satDrop: 0.35, light: [0.26, 0.95] });
    const b = new P.Buf(32, 32);
    for (let i = 0; i < base.px.length; i++) {
      const c = base.px[i];
      if (!(c >>> 24)) continue;
      const k = S.indexOf(((c & 0x00ffffff) | 0xff000000) >>> 0);
      b.px[i] = k >= 0 ? withAlpha(ramp[k], c >>> 24) : c;
    }
    save(b, RP + `textures/entity/starfall/${name}.png`);
  }
})();

if (require.main === module) {
  const tile = (t) => { const b = new P.Buf(32, 32); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) over(b, t, i * 16, j * 16); return b; };
  const opaque = (buf) => { const o = new P.Buf(buf.w, buf.h); for (let i = 0; i < buf.px.length; i++) if (buf.px[i] >>> 24) o.px[i] = (buf.px[i] | 0xff000000) >>> 0; return o; };
  save(P.sheet([
    ...Object.entries(items).map(([k, v]) => ({ buf: v, label: k.replace("starmetal_", "sm ").slice(0, 12), scale: 6 })),
    ...["polished_starstone", "chiseled_starstone", "starstone_pillar", "starstone_pillar_top", "starglass"].map((k) => ({ buf: tile(blocks[k]), label: k.replace("starstone", "ss").slice(0, 12), scale: 3 })),
    { buf: P.crop(blocks.comet_core, 0, 0, 16, 16), label: "comet core", scale: 6 },
    { buf: blocks.telescope, label: "telescope", scale: 3 },
    { buf: layer1, label: "armor 1", scale: 3 },
    { buf: layer2, label: "armor 2", scale: 3 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/void_matriarch.png")), label: "matriarch", scale: 3 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/glimmer_ice.png")), label: "glimmer ice", scale: 3 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/glimmer_rose.png")), label: "glimmer rose", scale: 3 },
  ], { cols: 7 }), "../docs/previews/expansion.png");
}
