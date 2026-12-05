// Textures for the v1.1 expansion, rebuilt from references with the Codixel core.
//
// Method (see docs/DECISIONS.md, "v1.1 textures"):
//  - Every ramp is measured from a reference with P.quantize + P.hueRampFrom
//    (refs/palettes.json, made by measure_refs.js): Hubble eXtreme Deep Field
//    crops for galaxies, stars and nebula colours, vanilla Bedrock textures for
//    iron, wood, cookie, glass and brass.
//  - Space details are pixelated straight from the photos: the spiral galaxy in
//    the Astral Core and the tonic, the diffraction-spike star as the star motif,
//    the deep field as starfields, the lunar surface as the comet crust relief.
//  - Shapes are lit from one light (top left) by their slope, banded with
//    P.band (dither only where two bands meet), then P.rimLight + P.selout.
const { P, R, over, save, withAlpha } = require("./tex_common.js");
const PAL = require("./refs/palettes.json");
const REF = (n) => P.load(__dirname + "/refs/" + n);
const RP = __dirname + "/../packs/StarfallRP/";
const IT = RP + "textures/items/starfall/", BL = RP + "textures/blocks/starfall/";

// ---------------------------------------------------------------- palettes
const hueOf = (cols) => P.toHsl(P.hueRampFrom(cols, 3)[1])[0];
const pickHue = (cols, h0, h1) => cols.filter((c) => { const [h, s] = P.toHsl(c); return s > 0.12 && h >= h0 && h <= h1; });
const S = R.gold; // the add-on's gold, shared with v1.0 so accents match
const N = R.night; // v1.0 starstone
// Starmetal: lightness and saturation of vanilla iron, hue of the blue deep-field galaxy (meteoric iron sheen).
const M = P.hueRampFrom(PAL.van_iron_ingot, 7, { hue: hueOf(PAL.hxdf_bluegal), sat: 0.26, shift: 26, satDrop: 0.3, light: [0.09, 0.78] });
const GAL = P.hueRampFrom(PAL.hxdf_spiral, 7, { sat: 0.55, shift: 50, light: [0.1, 0.95] }); // spiral galaxy
const ICE = P.hueRampFrom(PAL.hxdf_bluegal, 7, { sat: 0.62, shift: 30, light: [0.14, 0.94] }); // blue galaxy
const ROSE = P.hueRampFrom(PAL.hxdf_pinkgal, 7, { sat: 0.52, shift: 30, light: [0.16, 0.93] }); // pink spiral
const EMB = P.hueRampFrom(PAL.hxdf_orange, 7, { shift: 32, light: [0.14, 0.92] }); // orange elliptical
const VOID = P.hueRampFrom([...PAL.hxdf_pinkgal, ...PAL.hxdf_redgal], 7, { hue: 286, sat: 0.5, shift: 34, light: [0.06, 0.62] }); // nebula, cooled to violet
const WOOD = P.hueRampFrom(PAL.van_oak_planks, 6, { shift: 26, light: [0.14, 0.62] });
const DOUGH = P.hueRampFrom(PAL.van_cookie, 6, { shift: 26, light: [0.16, 0.66] });
const BRASS = P.hueRampFrom(pickHue(PAL.van_spyglass, 10, 50), 6, { shift: 28, light: [0.16, 0.8] });
const GLASS = P.hueRampFrom(PAL.van_glass.concat(PAL.van_potion_bottle), 5, { shift: 16, light: [0.42, 0.95] });
// Comet crust: lightness range of the lunar photo, near-black with a faint red tint (67P albedo ~6 %).
const CRUST = P.hueRampFrom(PAL.moon, 6, { hue: 18, sat: 0.13, shift: 18, light: [0.05, 0.42] });

// ---------------------------------------------------------------- helpers
const LIGHT = (() => { const v = [-1, -1, 1.25], l = Math.hypot(...v); return v.map((a) => a / l); })();
const lum = (c) => { const [r, g, b] = P.unpack(c); return (0.3 * r + 0.55 * g + 0.15 * b) / 255; };

/** Parse a grid into a mask plus a char map. '.' is empty. */
function parse(rows) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const ch = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => rows[y][x] || "."));
  return { w, h, ch, in: (x, y) => x >= 0 && y >= 0 && x < w && y < h && ch[y][x] !== "." };
}

/** Distance to the outside of the shape (chamfer 3-4), in pixels. */
function distField(w, h, inside) {
  const d = new Float32Array(w * h), INF = 1e6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = inside(x, y) ? INF : 0;
  const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x])
    d[y * w + x] = Math.min(d[y * w + x], g(x - 1, y) + 1, g(x, y - 1) + 1, g(x - 1, y - 1) + 1.4, g(x + 1, y - 1) + 1.4);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (d[y * w + x])
    d[y * w + x] = Math.min(d[y * w + x], g(x + 1, y) + 1, g(x, y + 1) + 1, g(x + 1, y + 1) + 1.4, g(x - 1, y + 1) + 1.4);
  return d;
}

/** Light a height function by its slope with the scene light. Returns 0..1 (0.5 = flat). */
function slopeLight(hf, x, y, gain = 1) {
  const dx = (hf(x + 1, y) - hf(x - 1, y)) / 2, dy = (hf(x, y + 1) - hf(x, y - 1)) / 2;
  const n = [-dx * gain, -dy * gain, 1], l = Math.hypot(...n);
  const d = (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l;
  return P.clamp(0.5 + (d - LIGHT[2]) * 1.6);
}

/**
 * Codixel sprite from a designed grid: the grid's digits are the designer's
 * value plan (0 dark .. 6 light). It is softened, mixed with slope light from a
 * bevel height field, banded into `ramp` with dither only at band edges,
 * accents are set from `extra`, then rim light + selective outline.
 */
function sprite(rows, ramp, extra = {}, opt = {}) {
  const g = parse(rows), { w, h } = g, cap = opt.cap ?? 2;
  const dist = distField(w, h, (x, y) => g.in(x, y));
  const hf = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Math.min(dist[y * w + x], cap) / cap);
  const plan = (x, y) => { const c = g.ch[y]?.[x]; return c && /[0-9]/.test(c) ? +c / 6 : null; };
  const b = new P.Buf(w, h), n = ramp.length;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!g.in(x, y)) continue;
    const c = g.ch[y][x];
    if (extra[c] !== undefined) { b.pset(x, y, typeof extra[c] === "function" ? extra[c](x, y) : extra[c]); continue; }
    let s = 0, k = 0; // soften the plan inside the shape only
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = plan(x + i, y + j); if (p !== null) { const wt = i || j ? 1 : 2; s += p * wt; k += wt; } }
    const v = P.clamp((s / k) * (1 - (opt.light ?? 0.35)) + slopeLight(hf, x, y, opt.gain ?? 1.4) * (opt.light ?? 0.35));
    b.pset(x, y, ramp[P.band(v, n, x, y, opt.strip ?? 0.3)]);
  }
  if (opt.post) opt.post(b, g, dist);
  const sm = opt.smooth === true ? P.smoothEdge(b, { fill: false }) : b; // designed grids are already clean (edgeCheck below)
  return P.selout(P.rimLight(sm, ramp), ramp[opt.lit ?? 2], ramp[opt.shade ?? 0]);
}

/**
 * Widmanstätten etch (iron meteorites): three families of thin lines at 0/60/120
 * degrees, the kamacite/taenite lattice. Lines are one ramp step darker, drawn
 * only away from edges and as a hint, not on every plate.
 */
function etch(b, ramp, inside, opt = {}) {
  const per = opt.period ?? 5, off = opt.offset ?? 0, cols = ramp.map(P.col);
  const fam = [0, 60, 120].map((a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]);
  const m = new Uint8Array(b.w * b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!inside(x, y)) continue;
    for (let f = 0; f < 3; f++) {
      const u = x * fam[f][0] + y * fam[f][1] + off + f * 1.7;
      if (((u % per) + per) % per < 0.75) m[y * b.w + x] = 1;
    }
  }
  const pp = P.pixelPerfect(m, b.w, b.h);
  for (let i = 0; i < pp.length; i++) if (pp[i]) {
    const k = cols.indexOf(b.px[i]);
    if (k >= 2) b.px[i] = cols[k - 1]; // etched groove: one step darker
  }
  return b;
}

/** Max-pool downscale (keeps thin bright features such as diffraction spikes). */
function maxPool(src, w, h) {
  const out = new P.Buf(w, h), sx = src.w / w, sy = src.h / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = 0, bl = -1;
    for (let j = Math.floor(y * sy); j < Math.floor((y + 1) * sy); j++) for (let i = Math.floor(x * sx); i < Math.floor((x + 1) * sx); i++) {
      const c = src.px[j * src.w + i], l = lum(c);
      if (l > bl) (bl = l), (best = c);
    }
    out.px[y * w + x] = best;
  }
  return out;
}

/** Pixelate a reference into ramp indices by luminance (keeps the ramp's hue shift). */
function pixelate(name, w, h, ramp, opt = {}) {
  const src = REF(name), small = opt.max ? maxPool(src, w, h) : P.resize(src, w, h);
  const ls = Array.from(small.px, lum), lo = Math.min(...ls), hi = Math.max(...ls);
  const b = new P.Buf(w, h), val = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.pow((ls[y * w + x] - lo) / (hi - lo || 1), opt.gamma ?? 1);
    val[y * w + x] = v;
    b.pset(x, y, ramp[P.band(v, ramp.length, x, y, opt.strip ?? 0.3)]);
  }
  b.val = val;
  return b;
}

/**
 * Star motif, built from the deep-field star's structure (refs/hxdf_star.png): a hot core,
 * four long axis spikes (teal in the photo) and four short diagonal spikes (magenta).
 * Pixelating the photo directly at 5-11 px only keeps the bloom, so the shape is
 * rebuilt and coloured with the add-on's gold core and the measured ice / rose ramps.
 */
function starMotif(size, core = S, thr) {
  const b = new P.Buf(size, size), c = (size - 1) / 2, half = size / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - c, dy = y - c, r = Math.hypot(dx, dy);
    if (r <= Math.max(0.8, size * 0.12)) { b.pset(x, y, core[r < 0.6 ? 6 : 5]); continue; }
    const axis = (Math.abs(dx) < 0.5 || Math.abs(dy) < 0.5) && r < half;
    const diag = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.5 && r < half * 0.62;
    if (axis) b.pset(x, y, r < half * 0.45 ? core[4] : ICE[r < half * 0.75 ? 5 : 3]);
    else if (diag) b.pset(x, y, r < 1.6 ? core[4] : ROSE[4]);
  }
  return b;
}

/** Starfield from the deep-field patch: bright pixels only, snapped to `cols` by their own colour. */
function starfield(w, h, cols, thr = 0.42, seedX = 0, seedY = 0) {
  const src = REF("hxdf_field.png"), sub = P.crop(src, seedX, seedY, Math.min(src.w - seedX, w * 8), Math.min(src.h - seedY, h * 8));
  const small = maxPool(sub, w, h), out = new P.Buf(w, h), pal = cols.map(P.unpack);
  for (let i = 0; i < small.px.length; i++) {
    const c = small.px[i];
    if (lum(c) < thr) continue;
    out.px[i] = P.col(pal[P.nearest(pal, P.unpack(c))]);
  }
  return out;
}

/** Seamless 16x16 value noise. */
const tileNoise = (seed, scale = 6) => {
  const f = (x, y) => P.fbm(x / scale + 50, y / scale + 50, 3, seed), T = 16;
  return (x, y) => (f(x, y) * (T - x) * (T - y) + f(x - T, y) * x * (T - y) + f(x, y - T) * (T - x) * y + f(x - T, y - T) * x * y) / (T * T);
};
/** Make a reference crop seamless at size T by blending it with its half-offset copy. */
function seamless(vals, T) {
  const out = new Float32Array(T * T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const wx = Math.min(x, T - 1 - x) / (T / 2), wy = Math.min(y, T - 1 - y) / (T / 2), wt = Math.min(wx, wy);
    const a = vals[y * T + x], b = vals[((y + T / 2) % T) * T + ((x + T / 2) % T)];
    out[y * T + x] = a * wt + b * (1 - wt);
  }
  return out;
}

// ---------------------------------------------------------------- items
const items = {};
const gold = (k) => S[k];

items.starmetal_ingot = sprite([
  "..............",
  "..............",
  "..............",
  "......666665..",
  "....66555554..",
  "..665555S5443.",
  ".6655555544432",
  ".5444444444322",
  ".4333333333221",
  ".3222222222211",
  "..11111111111.",
  "..............",
  "..............",
  "..............",
], M, { S: gold(6) }, { post: (b, g) => etch(b, M, (x, y) => y >= 4 && y <= 6 && g.ch[y][x] !== "." && /[56]/.test(g.ch[y][x]), { period: 4, offset: 1 }) });

items.starmetal_helmet = sprite([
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
], M, { G: gold(6) }, { post: (b, g) => etch(b, M, (x, y) => y >= 3 && y <= 4 && x >= 3 && x <= 10 && g.ch[y][x] === "5", { period: 4 }) });

items.starmetal_chestplate = sprite([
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
], M, { G: gold(4), H: gold(6) }, { post: (b, g, d) => etch(b, M, (x, y) => d[y * 14 + x] >= 2 && !/[GH]/.test(g.ch[y][x]), { period: 4, offset: 2 }) });

items.starmetal_leggings = sprite([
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
], M, { G: (x) => gold(x % 3 === 0 ? 5 : 4) }, { post: (b, g, d) => etch(b, M, (x, y) => y >= 2 && d[y * 14 + x] >= 1.4, { period: 4, offset: 1 }) });

items.starmetal_boots = sprite([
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
], M, { G: gold(5) });

// Sword: the blade's two faces meet at a ridge; the lit face is a step lighter (a fold, not a dome).
items.starmetal_sword = sprite([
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
], M, { G: gold(4), H: gold(6), w: (x, y) => WOOD[(x + y) % 2 ? 2 : 3] }, { light: 0.25, smooth: false });

items.starmetal_pickaxe = sprite([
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
], M, { w: WOOD[3] }, { light: 0.25, smooth: false });

// Astral Core: a crystal orb; inside, the deep-field spiral galaxy pixelated to 10 px.
(() => {
  const gal = pixelate("hxdf_spiral.png", 10, 10, GAL, { gamma: 1.3 });
  const b = new P.Buf(14, 14);
  const hf = (x, y) => { const d = Math.hypot(x + 0.5 - 7, y + 0.5 - 7); return d > 6 ? 0 : Math.sqrt(1 - (d / 6) ** 2); };
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
    const d = Math.hypot(x + 0.5 - 7, y + 0.5 - 7);
    if (d > 6) continue;
    if (d > 5.1) { b.pset(x, y, ICE[1 + P.band(slopeLight(hf, x, y, 3), 5, x, y, 0.3)]); continue; } // glass shell, lit by slope
    const gx = x - 2, gy = y - 2, v = gal.val[gy * 10 + gx] ?? 0;
    // the galaxy fills the orb: its dark sky takes the low end of the galaxy ramp
    b.pset(x, y, GAL[P.band(Math.pow(v, 0.8), 7, x, y, 0.3)]);
  }
  b.pset(4, 3, ICE[6]); b.pset(3, 4, ICE[5]); // glint where the light hits the glass
  items.astral_core = P.selout(P.rimLight(b, ICE), ICE[2], ICE[0]);
})();

// Void Heart: two round lobes with a notch and a point, lit as a volume; the deep field glimmers inside.
(() => {
  const rows = [
    "..............",
    "..............",
    "..####..####..",
    ".############.",
    ".############.",
    ".############.",
    "..##########..",
    "..##########..",
    "...########...",
    "....######....",
    ".....####.....",
    "......##......",
    "..............",
    "..............",
  ];
  const W = 14, H = 14, g = parse(rows), d = distField(W, H, (x, y) => g.in(x, y));
  const hf = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : Math.sqrt(Math.min(d[y * W + x], 3.5) / 3.5));
  const b = new P.Buf(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!g.in(x, y)) continue;
    const v = P.clamp(slopeLight(hf, x, y, 2.2) * 0.7 + (1 - y / H) * 0.3);
    b.pset(x, y, VOID[P.band(v, 7, x, y, 0.3)]);
  }
  const field = starfield(W, H, [ROSE[5], ICE[5], S[6]], 0.5, 40, 30);
  for (let i = 0; i < field.px.length; i++) if (field.px[i] >>> 24 && g.in(i % W, (i / W) | 0) && d[i] >= 2) b.px[i] = field.px[i];
  b.pset(3, 3, VOID[6]); b.pset(4, 3, VOID[6]); // highlight on the lit lobe
  items.void_heart = P.selout(P.rimLight(b, VOID), VOID[3], VOID[0]);
})();

// Starcaller Staff: oak-coloured shaft, starmetal claw, the deep-field star caught in it.
(() => {
  const base = sprite([
    "..............",
    "..........M...",
    ".........M.M..",
    "........M...M.",
    ".......cM...M.",
    "......c..MMM..",
    ".....w........",
    "....w.........",
    "...w..........",
    "..w...........",
    ".w............",
    "w.............",
    "..............",
    "..............",
  ], M, { M: (x, y) => M[x + y < 13 ? 5 : 3], c: M[4], w: (x, y) => WOOD[(x + y) % 2 ? 2 : 3] }, { smooth: false });
  const star = starMotif(7);
  over(base, star, 8, 1); // after the outline, so the star's spikes glow past the claw
  items.starcaller_staff = base;
})();

// Comet Cookie: vanilla cookie colours, round and lit as a low dome; chips are stardust.
(() => {
  const W = 14, b = new P.Buf(W, W), hf = (x, y) => { const r = Math.hypot(x + 0.5 - 7, y + 0.5 - 7.5); return r > 5.6 ? 0 : 0.5 * Math.sqrt(1 - (r / 5.6) ** 2); };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    if (Math.hypot(x + 0.5 - 7, y + 0.5 - 7.5) > 5.6) continue;
    b.pset(x, y, DOUGH[1 + P.band(slopeLight(hf, x, y, 2.4), 5, x, y, 0.3)]);
  }
  for (const [x, y, c] of [[5, 5, S[6]], [9, 6, ICE[5]], [4, 9, ICE[5]], [8, 10, S[5]], [7, 7, S[6]]]) { b.pset(x, y, c); b.pset(x + 1, y + 1, DOUGH[1]); }
  items.comet_cookie = P.selout(P.rimLight(b, DOUGH), DOUGH[2], DOUGH[0]);
})();

// Starlight Tonic: vanilla-proportioned bottle; the liquid is the spiral galaxy, swirled.
(() => {
  const rows = [
    "......ww......",
    ".....wwww.....",
    "......GG......",
    "......GG......",
    ".....GGGG.....",
    "....GLLLLG....",
    "...GLLLLLLG...",
    "...GLLLLLLG...",
    "...GLLLLLLG...",
    "...GLLLLLLG...",
    "....GLLLLG....",
    ".....GGGG.....",
    "..............",
    "..............",
  ];
  const gal = pixelate("hxdf_spiral.png", 6, 6, GAL, { gamma: 0.8 });
  const b = new P.Buf(14, 14);
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === "w") b.pset(x, y, WOOD[x < 7 ? 4 : 2]);
    else if (c === "G") b.pset(x, y, GLASS[x < 7 ? (y < 6 ? 4 : 3) : 1]);
    else if (c === "L") {
      const v = gal.val[Math.min(5, y - 5) * 6 + (x - 4)] ?? 0;
      b.pset(x, y, GAL[1 + P.band(v, 6, x, y, 0.3)]);
    }
  }));
  b.pset(4, 6, GLASS[4]); b.pset(4, 7, GLASS[4]); // glass glint
  items.starlight_tonic = P.selout(P.rimLight(b, GLASS), GLASS[1], GLASS[0]);
})();

for (const [k, v] of Object.entries(items)) save(v, IT + k + ".png");

// ---------------------------------------------------------------- blocks
const blocks = {};
/** Slab lit from a bevel height field plus low relief, banded. */
function slab(hfun, ramp, gain = 1.6, base = (x, y) => 0) {
  const b = new P.Buf(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = P.clamp(slopeLight(hfun, x, y, gain) + base(x, y));
    b.pset(x, y, ramp[P.band(v, ramp.length, x, y, 0.3)]);
  }
  return b;
}
const wrap = (f) => (x, y) => f(((x % 16) + 16) % 16, ((y % 16) + 16) % 16);

// Polished starstone: one bevelled panel (like vanilla polished blackstone) with soft, wide relief.
(() => {
  const n = tileNoise(11, 7);
  const hf = wrap((x, y) => {
    const e = Math.min(x, y, 15 - x, 15 - y);
    return (e === 0 ? 0 : e === 1 ? 0.6 : 1) + (n(x, y) - 0.5) * 0.9;
  });
  const b = slab(hf, N.slice(0, 5), 1.5);
  b.pset(4, 5, ICE[4]); b.pset(11, 10, S[5]); b.pset(12, 10, S[3]);
  blocks.polished_starstone = b;
})();

// Chiseled: polished frame, recessed square, the diffraction-spike star carved in and glowing.
(() => {
  const n = tileNoise(12, 7);
  const hf = wrap((x, y) => {
    const e = Math.min(x, y, 15 - x, 15 - y);
    if (e === 0) return 0;
    if (e === 1) return 0.6;
    if (e <= 2) return 1;
    return 0.35 + (n(x, y) - 0.5) * 0.3; // recess
  });
  const b = slab(hf, N.slice(0, 5), 1.6);
  over(b, starMotif(9), 4, 4);
  blocks.chiseled_starstone = b;
})();

// Pillar: fluted column lit by the slope of its flutes; gold band at mid height. Top: ring + star.
(() => {
  const hf = wrap((x, y) => 0.5 + 0.5 * Math.cos(((x + 0.5) / 4) * Math.PI * 2) * 0.8 + (y === 0 || y === 15 ? -0.4 : 0));
  const b = slab(hf, N.slice(0, 5), 2.2);
  for (let x = 0; x < 16; x++) { b.pset(x, 7, S[x % 4 === 1 ? 5 : 4]); b.pset(x, 8, S[2]); }
  blocks.starstone_pillar = b;
  const n = tileNoise(13, 7);
  const ht = wrap((x, y) => {
    const e = Math.min(x, y, 15 - x, 15 - y), r = Math.hypot(x - 7.5, y - 7.5);
    return (e === 0 ? 0 : 1) - (r > 4.5 && r < 5.7 ? 0.5 : 0) + (n(x, y) - 0.5) * 0.3;
  });
  const t = slab(ht, N.slice(0, 5), 1.6);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const r = Math.hypot(x - 7.5, y - 7.5);
    if (r > 4.6 && r < 5.6) t.pset(x, y, S[x + y < 15 ? 4 : 2]);
  }
  over(t, starMotif(5), 6, 6);
  blocks.starstone_pillar_top = t;
})();

// Starglass: vanilla-glass frame and streaks (measured glass colours); stars from the deep field.
(() => {
  const b = new P.Buf(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const edge = x === 0 || y === 0 || x === 15 || y === 15;
    if (edge) b.pset(x, y, withAlpha(GLASS[x === 0 || y === 0 ? 4 : 2], 235));
    else b.pset(x, y, withAlpha(N[2], 34));
  }
  for (const [x, y] of [[2, 3], [3, 2], [4, 1], [11, 13], [12, 12], [13, 11]]) b.pset(x, y, withAlpha(GLASS[4], 150)); // streaks like vanilla glass
  const field = starfield(14, 14, [ICE[5], ICE[6], S[6], ROSE[5]], 0.48, 10, 60);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const c = field.px[y * 14 + x]; if (c >>> 24) b.pset(x + 1, y + 1, withAlpha(c, 255)); }
  blocks.starglass = b;
})();

// Comet core: the lunar crater (refs/moon_craters.png, lit from the left like every other
// texture: the near wall is in shadow, the far wall lit) pixelated to 16 px gives the crater; the crust around it is
// charcoal (67P reflects ~6 % of light) with soft tiling relief. Ice glows in the crater floor
// and in thin cracks, pulsing over 4 frames (flipbook).
(() => {
  const moon = P.resize(REF("moon_craters.png"), 16, 16);
  const raw = Array.from({ length: 256 }, (_, i) => lum(moon.px[i])); // the photo is already lit from the left
  const mean = raw.reduce((a, v) => a + v, 0) / 256, dev = Math.sqrt(raw.reduce((a, v) => a + (v - mean) ** 2, 0) / 256);
  const crater = raw.map((v) => P.clamp(0.5 + (v - mean) / (dev * 4))); // photo shading, contrast-stretched
  let cx = 0, cy = 0, wsum = 0;
  crater.forEach((v, i) => { const w = Math.abs(v - 0.5) ** 2; cx += (i & 15) * w; cy += (i >> 4) * w; wsum += w; });
  cx /= wsum; cy /= wsum;
  const n = tileNoise(21, 4), crack = tileNoise(22, 8);
  const hf = wrap((x, y) => n(x, y));
  // Cracks: the zero line of a tiling noise, thinned to 1 px pixel-perfect lines.
  const cm = new Uint8Array(256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const a = crack(x, y) - 0.5, bR = crack((x + 1) % 16, y) - 0.5, bD = crack(x, (y + 1) % 16) - 0.5;
    if ((a < 0) !== (bR < 0) || (a < 0) !== (bD < 0)) cm[y * 16 + x] = 1;
  }
  const cracks = P.pixelPerfect(cm, 16, 16);
  const strip = new P.Buf(16, 64);
  for (let f = 0; f < 4; f++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const i = y * 16 + x, r = Math.hypot(x - cx, y - cy);
    const pulse = 0.5 + 0.5 * Math.sin((f / 4) * Math.PI * 2 + (x * 0.6 + y * 0.35));
    const isCrack = cracks[y * 16 + x] === 1 && r > 4.5;
    if (r < 1.7 || isCrack) {
      const v = P.clamp((r < 1.7 ? 0.75 - r * 0.25 : 0.35) + pulse * 0.35);
      strip.pset(x, y + f * 16, ICE[1 + P.band(v, 6, x, y, 0.3)]);
      continue;
    }
    const v = P.clamp((crater[i] - 0.5) * 1.2 + (slopeLight(hf, x, y, 3) - 0.5) * 0.8 + 0.5);
    strip.pset(x, y + f * 16, CRUST[P.band(v, 6, x, y, 0.3)]);
  }
  blocks.comet_core = strip;
})();

// Telescope atlas (UVs in geometry.starfall.telescope): starmetal tube with brass rings, ice lens, oak legs.
(() => {
  const b = new P.Buf(32, 32);
  const tube = [5, 4, 3, 1]; // cylinder: lit top row, dark underside
  for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) {
    const ring = x === 0 || x === 11 || x === 5;
    b.pset(x, y, ring ? BRASS[[5, 4, 2, 1][y]] : M[tube[y]]);
  }
  for (const x of [2, 8]) b.pset(x, 0, M[6]); // specular glints along the top
  // Lens end (12,0) and eyepiece end (16,0).
  const lens = [[BRASS[4], BRASS[4], BRASS[3], BRASS[2]], [BRASS[4], ICE[6], ICE[4], BRASS[2]], [BRASS[3], ICE[4], ICE[2], BRASS[1]], [BRASS[2], BRASS[2], BRASS[1], BRASS[1]]];
  lens.forEach((r, y) => r.forEach((c, x) => b.pset(12 + x, y, c)));
  const eye = [[M[5], M[5], M[4], M[3]], [M[5], M[0], M[0], M[2]], [M[4], M[0], M[0], M[2]], [M[3], M[2], M[2], M[1]]];
  eye.forEach((r, y) => r.forEach((c, x) => b.pset(16 + x, y, c)));
  for (let y = 0; y < 12; y++) b.pset(0, 8 + y, WOOD[(y % 4 === 3) ? 2 : 3]); // leg (1px wide UV column)
  const mount = [[BRASS[5], BRASS[4], BRASS[3]], [BRASS[4], BRASS[3], BRASS[2]], [BRASS[3], BRASS[2], BRASS[1]]];
  mount.forEach((r, y) => r.forEach((c, x) => b.pset(4 + x, 8 + y, c)));
  blocks.telescope = b;
})();
for (const [k, v] of Object.entries(blocks)) save(v, BL + k + ".png");

// ---------------------------------------------------------------- armor (64x32, vanilla humanoid layout)
function armorLayer(parts) {
  const b = new P.Buf(64, 32);
  const face = (x0, y0, w, h, tilt, trim) => {
    const hf = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / 1.5));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = P.clamp(slopeLight(hf, x, y, 1.6) * 0.6 + tilt + 0.25 * (1 - y / h));
      b.pset(x0 + x, y0 + y, M[P.band(v, 7, x0 + x, y0 + y, 0.3)]);
    }
    if (w >= 4 && h >= 4) etch(b, M, (x, y) => x > x0 && y > y0 && x < x0 + w - 1 && y < y0 + h - 1, { period: 5, offset: x0 + y0 });
    if (trim) for (let x = 0; x < w; x++) b.pset(x0 + x, y0 + h - 1, S[x % 3 === 0 ? 4 : 3]);
  };
  const box = (u, v, w, h, d, opt = {}) => {
    face(u + d, v, w, d, 0.2); // top
    face(u + d + w, v, w, d, -0.15); // bottom
    face(u, v + d, d, h, 0.0, opt.trim); // right
    face(u + d, v + d, w, h, 0.08, opt.trim); // front
    face(u + d + w, v + d, d, h, -0.05, opt.trim); // left
    face(u + 2 * d + w, v + d, w, h, -0.08, opt.trim); // back
  };
  parts(box, b);
  return b;
}
const layer1 = armorLayer((box, b) => {
  box(0, 0, 8, 8, 8, { trim: true }); // helmet
  for (let x = 9; x < 15; x++) b.pset(x, 12, M[0]); // visor slit
  over(b, starMotif(5), 10, 8); // crest
  box(16, 16, 8, 12, 4, { trim: true }); // chest
  over(b, starMotif(7), 20, 22); // star on the breastplate
  box(40, 16, 4, 12, 4, { trim: true }); // arms
  box(0, 16, 4, 12, 4, { trim: true }); // boots
});
const layer2 = armorLayer((box) => {
  box(16, 16, 8, 12, 4); // waist
  box(0, 16, 4, 12, 4); // legs
});
for (let x = 20; x < 28; x++) layer2.pset(x, 20, S[x % 3 === 0 ? 5 : 4]); // gold belt
save(layer1, RP + "textures/models/armor/starmetal_1.png");
save(layer2, RP + "textures/models/armor/starmetal_2.png");

// ---------------------------------------------------------------- entities
// Void Matriarch: Void Moth layout, recoloured with the nebula ramp; the wing faces carry
// a starfield pixelated from the deep field, so she looks cut out of the night sky.
(() => {
  const base = P.load(RP + "textures/entity/starfall/void_moth.png");
  const b = new P.Buf(base.w, base.h);
  for (let i = 0; i < base.px.length; i++) {
    const c = base.px[i];
    if (!(c >>> 24)) continue;
    const a = c >>> 24;
    if (a < 255) { b.px[i] = withAlpha(EMB[5], a); continue; } // emissive eyes: ember of the orange galaxy
    const x = i % base.w, y = (i / base.w) | 0;
    b.px[i] = VOID[P.band(Math.min(1, lum(c) * 1.6), 6, x, y, 0.3)];
  }
  // Wing faces (same rectangles the moth uses: 12x10 at (10,18) and (22,18)).
  for (const [ox, sx] of [[10, 0], [22, 90]]) {
    const field = starfield(12, 10, [ICE[5], ROSE[5], S[6], ICE[6]], 0.68, sx, 20);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) {
      const c = field.px[y * 12 + x], i = (18 + y) * base.w + ox + x;
      if (c >>> 24 && b.px[i] >>> 24 && (b.px[i] === VOID[0] || b.px[i] === VOID[1])) b.px[i] = c; // stars only on the dark wing membrane
    }
  }
  save(b, RP + "textures/entity/starfall/void_matriarch.png");
})();

// Glimmer colour variants: the gold glimmer's ramp swapped step for step with ramps measured from
// the blue galaxy (ice) and the pink spiral (rose); emissive alpha kept.
(() => {
  const base = P.load(RP + "textures/entity/starfall/glimmer.png");
  const SV = P.hueRamp(7, { hue: 46, shift: 28, sat: 0.85, satDrop: 0.35, light: [0.26, 0.95] }); // v1.0 glimmer ramp
  for (const [name, ramp] of [["glimmer_ice", ICE], ["glimmer_rose", ROSE]]) {
    const b = new P.Buf(base.w, base.h);
    for (let i = 0; i < base.px.length; i++) {
      const c = base.px[i];
      if (!(c >>> 24)) continue;
      const k = SV.indexOf(((c & 0x00ffffff) | 0xff000000) >>> 0);
      b.px[i] = k >= 0 ? withAlpha(ramp[k], c >>> 24) : c;
    }
    save(b, RP + `textures/entity/starfall/${name}.png`);
  }
})();

module.exports = { items, blocks, layer1, layer2, ramps: { M, GAL, ICE, ROSE, EMB, VOID, WOOD, DOUGH, BRASS, GLASS, CRUST } };

// ---------------------------------------------------------------- preview + checks
if (require.main === module) {
  const VAN = "/tmp/ref/bedrock-samples/resource_pack/textures/";
  const van = (f) => { try { return P.load(VAN + f); } catch { return new P.Buf(16, 16); } };
  const tile = (t) => { const b = new P.Buf(32, 32); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) over(b, t, i * 16, j * 16); return b; };
  const opaque = (buf) => { const o = new P.Buf(buf.w, buf.h); for (let i = 0; i < buf.px.length; i++) if (buf.px[i] >>> 24) o.px[i] = (buf.px[i] | 0xff000000) >>> 0; return o; };
  const ramp = (r) => { const b = new P.Buf(r.length, 1); r.forEach((c, i) => (b.px[i] = c)); return b; };
  const refThumb = (n) => P.resize(REF(n), 32, 32);
  // Checks: silhouettes and ramp use.
  for (const [k, v] of Object.entries(items)) {
    const e = P.edgeCheck(v), cc = P.colorCount(v);
    const flag = e.nubs.length + e.strips.length + e.holes.length;
    console.log(`${k.padEnd(22)} colours ${String(cc.length).padStart(2)}  top share ${(cc[0].share * 100).toFixed(0)}%  edge issues ${flag}`);
  }
  save(P.sheet([
    { buf: refThumb("hxdf_spiral.png"), label: "ref galaxy", scale: 2 }, { buf: refThumb("hxdf_star.png"), label: "ref star", scale: 2 },
    { buf: refThumb("hxdf_bluegal.png"), label: "ref blue", scale: 2 }, { buf: refThumb("hxdf_pinkgal.png"), label: "ref pink", scale: 2 },
    { buf: P.resize(REF("moon_craters.png"), 32, 32), label: "ref moon", scale: 2 }, { buf: P.resize(REF("hxdf_field.png"), 32, 32), label: "ref field", scale: 2 },
    { buf: van("items/iron_ingot.png"), label: "van ingot", scale: 4 }, { buf: van("items/iron_chestplate.png"), label: "van chest", scale: 4 },
    { buf: van("items/iron_sword.png"), label: "van sword", scale: 4 }, { buf: van("items/cookie.png"), label: "van cookie", scale: 4 },
    { buf: van("items/potion_bottle_empty.png"), label: "van bottle", scale: 4 }, { buf: van("items/nether_star.png"), label: "van star", scale: 4 },
    ...Object.entries(items).map(([k, v]) => ({ buf: v, label: k.replace("starmetal_", "sm ").slice(0, 12), scale: 4 })),
    ...["polished_starstone", "chiseled_starstone", "starstone_pillar", "starstone_pillar_top", "starglass"].map((k) => ({ buf: tile(blocks[k]), label: k.replace("starstone", "ss").slice(0, 12), scale: 2 })),
    { buf: P.crop(blocks.comet_core, 0, 0, 16, 16), label: "comet f0", scale: 4 }, { buf: P.crop(blocks.comet_core, 0, 32, 16, 16), label: "comet f2", scale: 4 },
    { buf: van("blocks/polished_blackstone.png"), label: "van pol bs", scale: 4 }, { buf: van("blocks/glass.png"), label: "van glass", scale: 4 },
    { buf: blocks.telescope, label: "telescope", scale: 2 },
    { buf: layer1, label: "armor 1", scale: 2 }, { buf: layer2, label: "armor 2", scale: 2 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/void_matriarch.png")), label: "matriarch", scale: 2 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/glimmer_ice.png")), label: "glimmer ice", scale: 2 },
    { buf: opaque(P.load(RP + "textures/entity/starfall/glimmer_rose.png")), label: "glimmer rose", scale: 2 },
    ...Object.entries({ M, GAL, ICE, ROSE, VOID, CRUST, WOOD, DOUGH, BRASS, GLASS }).map(([k, r]) => ({ buf: ramp(r), label: k, scale: 8 })),
  ], { cols: 6 }), __dirname + "/../docs/previews/expansion.png");
}
