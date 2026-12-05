// Measures colour palettes from the reference images with Codixel and caches
// them in refs/palettes.json, so the texture build does not need the vanilla
// pack on disk. Run: node measure_refs.js [path to bedrock-samples resource_pack]
const fs = require("fs");
const { P } = require("./tex_common.js");
const VAN = (process.argv[2] || "/tmp/ref/bedrock-samples/resource_pack") + "/textures/";
const ref = (n) => P.load(__dirname + "/refs/" + n);
const lum = (c) => { const [r, g, b] = P.unpack(c); return (r + g + b) / 3; };

/** Main colours of an image, skipping near-black sky and transparent pixels. */
function measure(buf, n, minLum = 28) {
  const b = new P.Buf(buf.w, buf.h);
  for (let i = 0; i < buf.px.length; i++) if (buf.px[i] >>> 24 && lum(buf.px[i]) >= minLum) b.px[i] = buf.px[i];
  return P.quantize(b, n).palette.map((c) => P.col(c));
}
const out = {};
// Hubble eXtreme Deep Field crops (public domain, via scikit-image sample data).
for (const k of ["spiral", "star", "bluegal", "orange", "redgal", "pinkgal"]) out["hxdf_" + k] = measure(ref(`hxdf_${k}.png`), 6, 40);
out.moon = measure(ref("moon_craters.png"), 5, 0);
// Vanilla Bedrock textures (Mojang/bedrock-samples): style references only.
const van = { iron_ingot: "items/iron_ingot.png", iron_chestplate: "items/iron_chestplate.png", iron_sword: "items/iron_sword.png",
  cookie: "items/cookie.png", spyglass: "items/spyglass.png", potion_bottle: "items/potion_bottle_empty.png",
  oak_planks: "blocks/planks_oak.png", stick: "items/stick.png", glass: "blocks/glass.png",
  polished_blackstone: "blocks/polished_blackstone.png", amethyst: "items/amethyst_shard.png", echo_shard: "items/echo_shard.png" };
for (const [k, f] of Object.entries(van)) {
  try { out["van_" + k] = measure(P.load(VAN + f), 6, 0); } catch (e) { console.warn("skip", k, e.message); }
}
fs.writeFileSync(__dirname + "/refs/palettes.json", JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "palettes measured");
