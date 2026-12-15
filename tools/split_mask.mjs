// Splits an RGBA layer into two by rectangles (fractions of width/height).
// Usage: node tools/split_mask.mjs in.png outA.png outB.png "x0,y0,x1,y1;..."  (A = inside rects, B = rest)
import { createRequire } from 'node:module';
const require = createRequire('/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/package.json');
const sharp = require('sharp');
const [, , src, outA, outB, spec] = process.argv;
const rects = spec.split(';').map(r => r.split(',').map(Number));
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const a = Buffer.from(data), b = Buffer.from(data);
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
  const fx = x / info.width, fy = y / info.height;
  const j = (y * info.width + x) * 4, i = j + 3;
  const r = data[j], g = data[j + 1], bl = data[j + 2];
  const leafy = g > r * 1.04 + 2 && g >= bl; // greenish pixels belong to the plant
  const inside = !leafy && rects.some(([x0, y0, x1, y1]) => fx >= x0 && fx < x1 && fy >= y0 && fy < y1);
  if (inside) b[i] = 0; else a[i] = 0;
}
await sharp(a, { raw: info }).png().toFile(outA);
await sharp(b, { raw: info }).png().toFile(outB);
console.log('split ok');
