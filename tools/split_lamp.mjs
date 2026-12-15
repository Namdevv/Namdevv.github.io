// One-off: separate the pendant lamp (shape mask) from the fig leaves in s2_near.
import { createRequire } from 'node:module';
const require = createRequire('/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/package.json');
const sharp = require('sharp');
const [, , src, outLamp, outPlant] = process.argv;
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const lamp = Buffer.from(data), plant = Buffer.from(data);
const sm = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const fx = x / W, fy = y / H, i = (y * W + x) * 4 + 3;
  // lamp shape: cord, neck, dome (half-ellipse) + brim
  const cord = Math.abs(fx - 0.740) < 0.010 && fy < 0.20;
  const neck = fx > 0.705 && fx < 0.778 && fy >= 0.18 && fy < 0.33;
  const dx = (fx - 0.743) / 0.142, dy = (fy - 0.47) / 0.165;
  const dome = fy >= 0.30 && fy < 0.545 && dx * dx + dy * dy < 1;
  const brim = fy >= 0.43 && fy < 0.545 && fx > 0.60 && fx < 0.885;
  const inLamp = cord || neck || dome || brim;
  if (!inLamp) lamp[i] = 0;
  // plant: below the lamp, feathered top edge
  const keep = inLamp ? 0 : sm(0.50, 0.60, fy) + (fx > 0.90 && fy > 0.05 ? 1 : 0);
  plant[i] = Math.round(plant[i] * Math.min(1, keep));
}
await sharp(lamp, { raw: info }).png().toFile(outLamp);
await sharp(plant, { raw: info }).png().toFile(outPlant);
console.log('ok');
