// Recolours an RGBA layer as a dark night silhouette (keeps alpha and light/shade detail).
// Usage: node tools/silhouette.mjs in.png out.png
import { createRequire } from 'node:module';
const require = createRequire('/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/package.json');
const sharp = require('sharp');
const [, , src, out] = process.argv;
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const L = 0.3 * data[i] + 0.55 * data[i + 1] + 0.15 * data[i + 2];
  data[i] = Math.round(6 + L * 0.16);
  data[i + 1] = Math.round(12 + L * 0.2);
  data[i + 2] = Math.round(24 + L * 0.26);
}
await sharp(data, { raw: info }).png().toFile(out);
console.log('silhouette', out);
