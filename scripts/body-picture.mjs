// «Anatomie 3D» on الرئيسية: what each year studies, whole, from the viewer itself.
//   BASE=http://localhost:3008 node scripts/body-picture.mjs [names…]    → public/home/ana-<part>.webp
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const BASE = process.env.BASE || 'http://localhost:3005';
// name, who looks, the address, and how far the picture is turned to fill a card.
const ALL = [
  ['membre-sup', 'premiere@test.mr', '/anatomie/corps?s=S1', 38],
  ['tete-cou', 'etudiant@test.mr', '/anatomie/corps?s=S1', 0],
  ['thorax', 'premiere@test.mr', '/anatomie/corps?s=S2', 0],
  ['abdomen', 'etudiant@test.mr', '/anatomie/corps?s=S2', 0],
  ['dents', 'owner@unem.mr', '/anatomie/pced2/s1/dents', 0],
];
const want = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
for (const [name, who, url, turn] of ALL.filter(([n]) => !want.length || want.includes(n))) {
  const p = await (await b.newContext({ viewport: { width: 1500, height: 1700 }, deviceScaleFactor: 1 })).newPage();
  p.setDefaultTimeout(180000);
  await p.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await p.locator('input').first().pressSequentially(who);
  await p.locator('input[type=password]').first().pressSequentially('mock-test-pass');
  await p.keyboard.press('Enter');
  await p.waitForURL((u) => !u.pathname.startsWith('/login'));
  await p.goto(BASE + url, { waitUntil: 'domcontentloaded' });
  await p.addStyleTag({ content: 'html,body,body *{background:transparent!important} .m3d-top,.bd-foot,.bd-tip,.bd-busy,.bd-regions,nav,nextjs-portal{display:none!important}' });
  await p.waitForTimeout(9000);
  const png = await sharp(await p.locator('.bd-canvas').screenshot({ omitBackground: true })).trim({ threshold: 1 }).toBuffer();
  const turned = turn ? await sharp(await sharp(png).rotate(turn, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()).trim({ threshold: 1 }).toBuffer() : png;
  const out = await sharp(turned).resize({ width: 620, height: 620, fit: 'inside' })
    .modulate({ saturation: 0.94 }).webp({ quality: 88, alphaQuality: 95 }).toFile(`public/home/ana-${name}.webp`);
  console.log(name, out.width, out.height, Math.round(out.size / 1024), 'KB');
  await p.close();
}
await b.close();
