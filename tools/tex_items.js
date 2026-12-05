// Item icons (16x16): drawn at 14x14, then rim light + selective outline.
const { P, R, grid, finish, over, save } = require("./tex_common.js");

/** A faceted crystal along an axis. Returns a 14x14 buffer. */
function crystal(ramp, { ax, ay, bx, by, w0, w1, ridge = -0.25, tipBright = 1.2 }) {
  const b = new P.Buf(14, 14);
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux; // n points to the "upper-left" side when axis goes up-right
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++) {
      const px = x + 0.5 - ax, py = y + 0.5 - ay;
      const u = (px * ux + py * uy) / L;
      const v = px * nx + py * ny;
      if (u < -0.02 || u > 1.02) continue;
      // Width: pointed at both ends, widest at 45% (w0 = base bluntness).
      const w = u < 0.45 ? w0 + (w1 - w0) * Math.sqrt(u / 0.45) : w1 * (1 - (u - 0.45) / 0.57);
      if (Math.abs(v) > w) continue;
      const vn = v / Math.max(w, 0.01); // -1..1, negative = lit side
      let val;
      if (vn < ridge) val = 0.6 + 0.2 * u;               // lit facet
      else if (vn < ridge + 0.3) val = 0.95;              // ridge highlight
      else if (vn < 0.45) val = 0.42 + 0.15 * u;          // middle facet
      else val = 0.18 + 0.1 * u;                          // shaded facet
      val *= 0.9 + 0.1 * tipBright;
      b.pset(x, y, ramp[P.band(val, ramp.length, x, y, 0.25)]);
    }
  return P.smoothEdge(b);
}

function sparkle(b, x, y, c, cHot, big = false) {
  b.pset(x, y, cHot);
  b.pset(x - 1, y, c); b.pset(x + 1, y, c); b.pset(x, y - 1, c); b.pset(x, y + 1, c);
  if (big) { b.pset(x - 2, y, c); b.pset(x + 2, y, c); b.pset(x, y - 2, c); b.pset(x, y + 2, c); }
}

const G = R.gold, I = R.ice;
// Paler, whiter gold for star matter.
const S = P.hueRamp(7, { hue: 46, shift: 28, sat: 0.85, satDrop: 0.35, light: [0.26, 0.95] });

function starShard() {
  // Hand-placed facets: lit top face, bright ridge, front face, shaded side.
  const b = grid([
    "...........6..",
    "..........665.",
    ".........66544",
    "........665443",
    ".......6654432",
    "......66544321",
    ".....665443321",
    "....665443321.",
    "...66544321...",
    "..6654321.....",
    ".6654321......",
    ".554321.......",
    ".44321........",
    "..321.........",
  ], S);
  // A glint near the tip.
  b.pset(10, 3, S[6]);
  return finish(b, S, 1, 0);
}

function stardust() {
  const b = new P.Buf(14, 14);
  // Pile of round grains, back to front; each grain lit from the top left.
  const grains = [
    [4, 9, 2.2], [9, 9, 2.2], [6.5, 7, 2.4], [3, 11, 2.0], [11, 11, 2.0], [6.5, 10.5, 2.6], [8.5, 12, 1.8], [4.8, 12.2, 1.8],
  ];
  for (const [cx, cy, r] of grains)
    for (let y = 0; y < 14; y++)
      for (let x = 0; x < 14; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
        if (d > r) continue;
        const lit = P.clamp(0.55 - (dx + dy) / (r * 2.6) + 0.15 * (1 - d / r));
        b.pset(x, y, S[1 + P.band(lit, 5, x, y, 0.3)]);
      }
  // Glints on top of the pile and a sparkle drifting above it.
  b.pset(5, 6, S[6]); b.pset(9, 8, S[6]); b.pset(3, 10, I[5]); b.pset(11, 11, I[5]); b.pset(7, 10, S[6]);
  sparkle(b, 10, 2, S[4], S[6]);
  b.pset(4, 2, I[4]);
  return finish(P.smoothEdge(b), S, 1, 0);
}

function starseed() {
  const b = new P.Buf(14, 14);
  const seed = ["..4.", ".453", "4532", "3321", ".21."];
  const stamp = (ox, oy) => over(b, grid(seed, I), ox, oy);
  stamp(1, 6); stamp(6, 2); stamp(8, 8); stamp(3, 1);
  // Each seed carries a speck of starlight.
  b.pset(3, 8, G[6]); b.pset(8, 4, G[6]); b.pset(10, 10, G[6]); b.pset(5, 3, G[6]);
  return finish(b, I, 1, 0);
}

function starCompass() {
  const N = R.night, b = new P.Buf(14, 14);
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++) {
      const dx = x + 0.5 - 7, dy = y + 0.5 - 7, d = Math.hypot(dx, dy);
      if (d > 6.6) continue;
      if (d > 5.0) {
        // Gold rim, lit top-left.
        const lit = P.clamp(0.55 - (dx + dy) / 14);
        b.pset(x, y, G[1 + P.band(lit, 5, x, y, 0.3)]);
      } else {
        // Night-sky face, darker toward the bottom right.
        const v = P.clamp(0.45 - (dx + dy) / 16);
        b.pset(x, y, N[1 + P.band(v, 3, x, y, 0.3)]);
      }
    }
  // Little background stars on the face.
  b.pset(4, 5, N[5]); b.pset(9, 4, N[5]); b.pset(10, 9, N[5]); b.pset(4, 9, N[4]);
  // Needle: a gold 4-point star with a red-gold north tip.
  for (let k = -3; k <= 3; k++) {
    const t = Math.abs(k);
    b.pset(7 + k, 7 - k, t === 0 ? G[6] : G[5 - Math.min(2, t - 1)]);
  }
  b.pset(10, 4, G[6]); b.pset(9, 5, G[5]);
  b.pset(6, 6, G[4]); b.pset(8, 8, G[3]); b.pset(6, 8, G[3]); b.pset(8, 6, G[4]);
  return finish(b, N, 2, 0);
}

function shootingStar() {
  const b = new P.Buf(14, 14);
  // Tail: three streaks fading from gold to icy blue toward the bottom left.
  const tail = [
    [[2, 11], [8, 5]], [[1, 9], [6, 4]], [[4, 12], [9, 7]],
  ];
  tail.forEach(([[x0, y0], [x1, y1]], k) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
      const c = t < 0.35 ? I[2] : t < 0.7 ? I[4] : G[4];
      if (k === 0 || t > 0.15) b.pset(x, y, c);
    }
  });
  // The star head: chunky 4-point star.
  const head = grid([
    "....6....",
    "....6....",
    "...565...",
    "..56665..",
    "666666654",
    "..46654..",
    "...454...",
    "....4....",
    "....3....",
  ], S);
  over(b, head, 5, 0);
  return finish(b, G, 1, 0);
}

function starJournal() {
  const L = R.leather, Pp = R.paper;
  const b = grid([
    "..............",
    ".2444444444441",
    ".2455555555431",
    ".2454444444431",
    ".245444G444431",
    ".24544GHG44431",
    ".2454444G44431",
    ".2454444444431",
    ".2454444444431",
    ".2454444444431",
    ".2444444444431",
    ".1abbbbbbbbbb1",
    ".1aaaaaaaaaaa1",
    "..11111111111.",
  ], L, { G: G[4], H: G[6], a: Pp[1], b: Pp[3] });
  // Gold corner caps.
  b.pset(1, 1, G[3]); b.pset(13, 1, G[2]); b.pset(1, 10, G[2]);
  return finish(b, L, 1, 0);
}

/** Inventory icons for blocks used in UI buttons. */
function fallenStarIcon() {
  const b = grid([
    "......6.......",
    "......65......",
    ".....6654.....",
    "..5..6654..4..",
    "...566665444..",
    "...66666655...",
    "6666666666544.",
    ".44566665443..",
    "...45666543...",
    "...4.6554.4...",
    "..4..5443..3..",
    ".....543......",
    "......43......",
    "......3.......",
  ], G);
  return finish(b, G, 1, 0);
}

function starLanternIcon() {
  const Ir = R.iron;
  const b = grid([
    "......44......",
    ".....4..3.....",
    ".....3..2.....",
    "....455542....",
    "....444432....",
    "...44444432...",
    "...4IJJJI31...",
    "...4JKHKJ31...",
    "...4JHHHJ31...",
    "...4JKHKJ31...",
    "...4IJJJI31...",
    "...44444321...",
    "...33322211...",
    "..............",
  ], Ir, { I: I[3], J: I[4], K: I[5], H: G[6] });
  return finish(b, Ir, 2, 0);
}

const OUT = process.argv[2] || "../packs/StarfallRP/textures/items/starfall";
const items = {
  star_shard: starShard(),
  stardust: stardust(),
  starseed: starseed(),
  star_compass: starCompass(),
  shooting_star: shootingStar(),
  star_journal: starJournal(),
  fallen_star: fallenStarIcon(),
  star_lantern: starLanternIcon(),
};
for (const [k, v] of Object.entries(items)) save(v, `${OUT}/${k}.png`);
module.exports = { items };
if (require.main === module) {
  const ref = "/tmp/ref/bedrock-samples/resource_pack/textures/items/";
  const refs = ["amethyst_shard", "glowstone_dust", "seeds_wheat", "compass_item", "nether_star", "book_normal"].map((n) => ({ buf: P.load(ref + n + ".png"), label: "ref " + n.slice(0, 9), scale: 8 }));
  const sheet = P.sheet([...Object.entries(items).map(([k, v]) => ({ buf: v, label: k.slice(0, 12), scale: 8 })), ...refs,
    ...Object.entries(items).map(([k, v]) => ({ buf: v, label: "1x", scale: 1 }))], { cols: 8 });
  save(sheet, "../docs/previews/items.png");
  for (const [k, v] of Object.entries(items)) {
    const e = P.edgeCheck(v);
    const cc = P.colorCount(v);
    console.log(k, v.w + "x" + v.h, "nubs", e.nubs.length, "strips", e.strips.length, "holes", e.holes.length, "colors", cc.length, "top share", cc[0].share.toFixed(2));
  }
}
