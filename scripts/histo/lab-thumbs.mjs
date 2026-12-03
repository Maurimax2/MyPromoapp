// The lab cards' pictures (public/histo/thumbs/<id>.webp), rendered from each
// lab's first level, cut out with nothing behind it, against a local build or dev server
// with the mock signed in as its owner.
//
//   node scripts/histo/lab-thumbs.mjs [id …]      (BASE=http://localhost:3005)

import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const BASE = process.env.BASE || 'http://localhost:3005';
const BROWSER = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const OUT = new URL('../../public/histo/thumbs/', import.meta.url);
const LABS = {
  urinaire: 'pcem2/s1/urinaire', digestif: 'pcem2/s1/digestif', respiratoire: 'pcem2/s1/respiratoire',
  glandes: 'pcem2/s1/glandes', peau: 'pcem2/s1/peau', lymphoide: 'pcem2/s1/lymphoide', endocrine: 'pcem2/s1/endocrine',
  epithelial: 'pcem1/s1/epithelial', conjonctif: 'pcem1/s1/conjonctif', osseux: 'pcem1/s1/osseux', sang: 'pcem1/s1/sang', musculaire: 'pcem1/s1/musculaire', nerveux: 'pcem1/s1/nerveux',
};
const only = process.argv.slice(2);

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: BROWSER, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 440, height: 330 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { try { localStorage.setItem('mypromo.welcome', '1'); } catch { /* none */ } });
const page = await ctx.newPage();
page.setDefaultTimeout(180000);
await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
await page.locator('input[type=password]').waitFor();
await page.waitForTimeout(4000);
await page.locator('input[type=email]').pressSequentially('owner@unem.mr');
await page.locator('input[type=password]').pressSequentially('x');
await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/login')).catch(() => {}), page.locator('form button.btn.p').click()]);

for (const [id, path] of Object.entries(LABS)) {
  if (only.length && !only.includes(id)) continue;
  await page.goto(`${BASE}/histologie/${path}`, { waitUntil: 'domcontentloaded' });
  // Only the model: no bars, no names, the stage filling the frame.
  await page.addStyleTag({ content: '.hl-top, .hl-rail, .hl-labels, .hl-credit, .hl-turn, .hl-legend, nextjs-portal { display: none !important; } .hl { padding: 0 !important; } .hl-body { padding: 0 !important; } html, body, .app, .hl-page.m3d-page, .hl, .hl-body, .hl-stage { background: transparent !important; } .hl-stage, canvas { box-shadow: none !important; border: 0 !important; }' });
  await page.waitForFunction(() => document.querySelector('.hl-stage canvas') && !document.querySelector('.hl-busy'));
  // Past the intro sway, where the view is the level's own.
  await page.waitForTimeout(9000);
  const png = await page.screenshot({ timeout: 180000, omitBackground: true });
  await sharp(png).trim({ threshold: 12 }).resize(480, 400, { fit: 'inside' }).webp({ quality: 86, alphaQuality: 90 }).toFile(new URL(`${id}.webp`, OUT).pathname.replace(/^\/([A-Z]:)/, '$1'));
  console.log(id);
}
await browser.close();
