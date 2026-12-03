// Screenshots of the histology mock-up, one screen at a time, at phone size.
//   node .claude/serve-design.mjs   (serves design/ on :4000)
//   node design/histo/shoot.mjs
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BROWSER = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const OUT = new URL('./shots/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const SHOTS = [
  ['1-laboratoire', 's=1'],
  ['2-microscope', 's=2'],
  ['3-osteone', 's=3'],
  ['4-ossification-5', 's=4&step=5'],
  ['5-ossification-7', 's=4&step=7'],
];
const browser = await chromium.launch({ executablePath: BROWSER, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
for (const [name, q] of SHOTS) {
  await page.goto(`http://localhost:4000/histo/index.html?${q}`);
  await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 60000 });
  await page.waitForTimeout(q.startsWith('s=4') ? 4500 : 1200);
  await page.screenshot({ path: new URL(`${name}.png`, OUT).pathname.slice(1) });
  console.log(name);
}
await browser.close();
