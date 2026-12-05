// Entity textures (box UV), particle sprites and pack icons.
const { P, R, grid, finish, over, save, withAlpha } = require("./tex_common.js");
const S = P.hueRamp(7, { hue: 46, shift: 28, sat: 0.85, satDrop: 0.35, light: [0.26, 0.95] });
const N = R.night, I = R.ice, V = R.violet;
const RP = "../packs/StarfallRP/";

/** Fill a face rect with a ramp: lit toward top-left, darker rim at the far edges. */
function face(b, x0, y0, w, h, ramp, base, opt = {}) {
  const alpha = opt.alpha ?? 255;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = base + (opt.grad ?? 0.15) * (0.5 - (x + y) / Math.max(1, w + h - 2));
      if (x === w - 1 || y === h - 1) v -= 0.18; // shaded edge
      if ((x === 0 || y === 0) && opt.rim !== false) v += 0.14; // rim light
      if (opt.noise) v += (P.fbm((x0 + x) / 3, (y0 + y) / 3, 2, opt.seed ?? 1) - 0.5) * opt.noise;
      const c = ramp[P.band(P.clamp(v), ramp.length, x0 + x, y0 + y, 0.3)];
      b.pset(x0 + x, y0 + y, withAlpha(c, alpha));
    }
}

/** Fill the 6 faces of a box-UV cube. */
function boxFaces(b, u, v, w, h, d, ramp, base, opt = {}) {
  face(b, u + d, v, w, d, ramp, base + 0.15, opt); // top
  face(b, u + d + w, v, w, d, ramp, base - 0.2, opt); // bottom
  face(b, u, v + d, d, h, ramp, base - 0.05, opt); // west
  face(b, u + d, v + d, w, h, ramp, base, opt); // north (front)
  face(b, u + d + w, v + d, d, h, ramp, base - 0.12, opt); // east
  face(b, u + 2 * d + w, v + d, w, h, ramp, base - 0.08, opt); // south
}

function glimmer() {
  const b = new P.Buf(32, 32);
  const GLOW = 24; // low alpha = emissive with entity_emissive_alpha
  boxFaces(b, 0, 0, 5, 5, 5, S, 0.7, { alpha: GLOW });
  boxFaces(b, 0, 10, 2, 2, 2, S, 0.85, { alpha: GLOW, rim: false, grad: 0 });
  // Face on the front: two dark eyes and warm cheeks (not emissive).
  b.pset(6, 7, N[0]); b.pset(8, 7, N[0]);
  b.pset(6, 6, withAlpha(S[6], GLOW)); b.pset(8, 6, withAlpha(S[6], GLOW));
  b.pset(5, 8, withAlpha(P.col([255, 170, 120]), GLOW)); b.pset(9, 8, withAlpha(P.col([255, 170, 120]), GLOW));
  b.pset(7, 8, S[2]);
  return b;
}

function voidMoth() {
  const b = new P.Buf(64, 32);
  const fur = { noise: 0.25, seed: 4 };
  boxFaces(b, 0, 0, 4, 4, 6, V, 0.35, fur); // thorax
  boxFaces(b, 0, 10, 3, 3, 5, V, 0.28, { noise: 0.2, seed: 6 }); // abdomen
  // Abdomen stripes of faint starlight.
  for (const x of [1, 3]) for (let y = 15; y < 18; y++) b.pset(x, y, V[4]);
  for (const x of [9, 11]) for (let y = 15; y < 18; y++) b.pset(x, y, V[4]);
  boxFaces(b, 20, 0, 4, 4, 3, V, 0.32, fur); // head
  // Glowing eyes (emissive): two 1x2 slits.
  const EYE = withAlpha(P.col([235, 200, 255]), 20);
  b.pset(23, 4, EYE); b.pset(23, 5, EYE); b.pset(26, 4, EYE); b.pset(26, 5, EYE);
  // Antennae: feathery fronds on both side faces.
  for (const ox of [34, 37]) {
    b.pset(ox + 1, 3, V[4]); b.pset(ox + 1, 4, V[3]); b.pset(ox + 1, 5, V[2]);
    b.pset(ox, 3, V[3]); b.pset(ox + 2, 4, V[3]); b.pset(ox, 5, V[2]);
  }
  // Wings: top (10,18) and bottom (22,18), 12x10 each. Row 0 = leading edge.
  for (const [ox, dim] of [[10, 0], [22, 0.12]]) {
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 12; x++) {
        // Inner edge is x = 11 (attached to the body). Veins radiate from (11, 0).
        const dx = 11 - x, dy = y, ang = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
        const vein = Math.abs(((ang / (Math.PI / 2)) * 4) % 1 - 0.5) > 0.42 && r > 2;
        let v = 0.42 - r * 0.02 - dim;
        if (y === 0) v += 0.22; // leading edge catches light
        if (y === 9 || x === 0) v -= 0.2; // trailing edge / tip
        if (vein) v -= 0.16;
        b.pset(ox + x, 18 + y, V[P.band(P.clamp(v), 6, x, y, 0.25)]);
      }
    // Eye-spot: gold ring around a deep void center.
    const ex = ox + 5, ey = 18 + 5;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
      const d = Math.hypot(x, y);
      if (d <= 0.9) b.pset(ex + x, ey + y, N[0]);
      else if (d <= 2.1 && !(Math.abs(x) === 2 && Math.abs(y) === 2)) b.pset(ex + x, ey + y, dim ? S[2] : S[3 + (x + y < 0 ? 1 : 0)]);
    }
    // Stolen starlight speckles.
    for (const [sx, sy] of [[2, 2], [8, 7], [3, 7], [9, 2], [1, 5]]) b.pset(ox + sx, 18 + sy, dim ? I[3] : S[6]);
  }
  return b;
}

function particles() {
  const b = new P.Buf(32, 8);
  // 0: big four-point star
  over(b, grid(["...6....", "...6....", "..565...", "6666666.", "..565...", "...6....", "...6....", "........"], S.map((c) => c)), 0, 0);
  // 1: small star
  over(b, grid(["........", "........", "...5....", "..565...", "...5....", "........", "........", "........"], S), 8, 0);
  // 2: soft round mote
  over(b, grid(["........", "........", "..455...", "..566...", "..455...", "........", "........", "........"], S), 16, 0);
  // 3: moth scale (white so it tints to violet)
  over(b, grid(["........", "........", "...56...", "..5665..", "...55...", "........", "........", "........"], S), 24, 0);
  // Particles are tinted in the effect files, so store them near-white.
  for (let i = 0; i < b.px.length; i++) {
    const c = b.px[i];
    if (!(c >>> 24)) continue;
    const [r, g, bl] = P.unpack(c), l = Math.max(r, g, bl);
    b.px[i] = P.col([l, l, l]);
  }
  return b;
}

/** Pack icon: night sky, a falling star, a starbloom silhouette. 64x64. */
function packIcon() {
  const b = new P.Buf(64, 64);
  const sky = P.hueRamp(6, { hue: 240, shift: 25, sat: 0.5, light: [0.06, 0.34] });
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) b.pset(x, y, sky[P.band(y / 70, 6, x, y, 0.3)]);
  const rnd = P.rng(5);
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(rnd() * 64), y = Math.floor(rnd() * 44);
    b.pset(x, y, rnd() < 0.3 ? S[6] : I[3 + Math.floor(rnd() * 2)]);
  }
  // Trail.
  for (let i = 0; i < 30; i++) {
    const t = i / 29, x = Math.round(6 + t * 32), y = Math.round(4 + t * 22);
    const c = t < 0.4 ? I[2] : t < 0.75 ? I[4] : S[5];
    b.pset(x, y, c); if (t > 0.3) b.pset(x, y + 1, t < 0.75 ? I[3] : S[4]);
  }
  // Star head.
  const head = grid([
    ".....6.....", ".....6.....", "....565....", "...56665...", "..5666665..",
    "66666666666", "..5666665..", "...56665...", "....565....", ".....6.....", ".....6.....",
  ], S);
  over(b, head, 33, 21);
  // Ground and a little starbloom.
  const ground = P.hueRamp(4, { hue: 250, shift: 20, sat: 0.3, light: [0.04, 0.14] });
  for (let x = 0; x < 64; x++) {
    const h = 52 + Math.round(Math.sin(x / 9) * 2);
    for (let y = h; y < 64; y++) b.pset(x, y, ground[y === h ? 3 : 1]);
  }
  const bloom = P.load(RP + "textures/blocks/starfall/starbloom_3.png");
  over(b, bloom.scaled(1), 6, 38);
  return b;
}

save(glimmer(), RP + "textures/entity/starfall/glimmer.png");
save(voidMoth(), RP + "textures/entity/starfall/void_moth.png");
save(particles(), RP + "textures/particle/starfall_particles.png");
const icon = packIcon();
save(icon.scaled(2), RP + "pack_icon.png");
save(icon.scaled(2), "../packs/StarfallBP/pack_icon.png");

if (require.main === module) {
  const opaque = (buf) => { const o = new P.Buf(buf.w, buf.h); for (let i = 0; i < buf.px.length; i++) if (buf.px[i] >>> 24) o.px[i] = (buf.px[i] | 0xff000000) >>> 0; return o; };
  save(P.sheet([
    { buf: opaque(glimmer()), label: "glimmer (alpha off)", scale: 8 },
    { buf: opaque(voidMoth()), label: "void moth (alpha off)", scale: 6 },
    { buf: particles(), label: "particles", scale: 8 },
    { buf: icon, label: "pack icon", scale: 3 },
  ], { cols: 2 }), "../docs/previews/entities.png");
}
