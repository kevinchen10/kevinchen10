// The site's icon as files (home/site/): favicon.svg is the drawing (the same one the pages carried inline as a
// data: URL); this renders it to favicon.ico (16, 32 and 48 px; Google wants a multiple of 48) and
// apple-touch-icon.png (180 px, a phone's home screen). Run it after changing favicon.svg, and commit all three:
//   node lessons/home/tools/make-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = path.join(path.dirname(new URL(import.meta.url).pathname), '../site');
const svg = fs.readFileSync(path.join(SITE, 'favicon.svg'), 'utf8');
const browser = await chromium.launch();
const png = async size => {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<!DOCTYPE html><style>html,body{margin:0;background:#0e0e0e}img{display:block;width:${size}px;height:${size}px}</style>`
    + `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`);
  await page.waitForFunction(() => document.querySelector('img').complete);
  const buf = await page.screenshot({ clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
  return buf;
};
// an .ico of PNG images: a 6-byte header, a 16-byte entry per image, then the images
const sizes = [16, 32, 48], images = [];
for (const s of sizes) images.push(await png(s));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(images[i].length, e + 8); head.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
fs.writeFileSync(path.join(SITE, 'favicon.ico'), Buffer.concat([head, ...images]));
fs.writeFileSync(path.join(SITE, 'apple-touch-icon.png'), await png(180));
await browser.close();
console.log('favicon.ico (16, 32, 48) and apple-touch-icon.png (180) written to', SITE);
