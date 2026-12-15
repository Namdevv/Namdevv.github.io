// Darkens the left side of a scene plate (deeper blue-hour sky behind copy).
// Usage: node tools/grade_left.mjs in.png out.png [strength 0..1] [fadeEnd 0..1]
import { createRequire } from 'node:module';
const require = createRequire('/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/package.json');
const sharp = require('sharp');
const [, , src, out, k = '0.5', end = '0.68'] = process.argv;
const meta = await sharp(src).metadata();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${meta.width}" height="${meta.height}">
<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
<stop offset="0" stop-color="rgb(5,12,34)" stop-opacity="${k}"/>
<stop offset="${(+end * 0.55).toFixed(2)}" stop-color="rgb(5,12,34)" stop-opacity="${(k * 0.8).toFixed(2)}"/>
<stop offset="${end}" stop-color="rgb(5,12,34)" stop-opacity="0"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/></svg>`;
await sharp(src).composite([{ input: Buffer.from(svg), blend: 'over' }]).png().toFile(out);
console.log('graded', out);
