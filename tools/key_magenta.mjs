// Removes a flat magenta (#FF00FF) background and writes an RGBA PNG.
// Usage: node tools/key_magenta.mjs <in.png> <out.png>
import { createRequire } from 'node:module';
const require = createRequire('/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/package.json');
const sharp = require('sharp');

const [, , src, out] = process.argv;
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const LO = 50, HI = 150; // magenta-ness thresholds (min(r,b) - g)
let cleared = 0;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const m = Math.min(r, b) - g;
  let a = 1 - Math.min(1, Math.max(0, (m - LO) / (HI - LO)));
  // Estimate coverage from how far the pixel sits from pure magenta, then un-mix the
  // magenta so blurred, semi-transparent edges keep the subject's own colour.
  const cov = Math.min(1, Math.max(0, 1 - m / 255));
  a = Math.min(a, Math.max(cov, a < 1 ? 0 : 1));
  if (a > 0 && a < 1) {
    const k = 1 - a;
    data[i] = Math.max(0, Math.min(255, (r - k * 255) / a));
    data[i + 1] = Math.max(0, Math.min(255, g / a));
    data[i + 2] = Math.max(0, Math.min(255, (b - k * 255) / a));
  } else if (m > 8) {
    const spill = m - 8;
    data[i] = Math.max(g, r - spill);
    data[i + 2] = Math.max(g, b - spill);
  }
  data[i + 3] = Math.round(data[i + 3] * a);
  if (a === 0) cleared++;
}
await sharp(data, { raw: info }).png().toFile(out);
console.log(`keyed ${out}: ${(100 * cleared / (data.length / 4)).toFixed(1)}% transparent`);
