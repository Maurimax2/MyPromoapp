// The subjects' pictures: one drawn object per field, in the family of
// components/ProArt.js (light from the top left, a soft gradient, white
// glints). Never a 3D render: the owner does not want those on subjects.
//
//   node scripts/subject-art.mjs       writes public/subjects/<glyph>.svg
//
// Files rather than a component: a phone fetches the nine it needs once, and
// no screen's code carries all forty-four.

import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../public/subjects/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// `c` names gradients: two colours run top left to bottom right, three make a ball.
const draw = (name, c, body) => {
  const defs = Object.entries(c).map(([id, v]) => (v.length === 3
    ? `<radialGradient id="${id}" cx=".34" cy=".3" r=".75"><stop stop-color="${v[0]}"/><stop offset=".5" stop-color="${v[1]}"/><stop offset="1" stop-color="${v[2]}"/></radialGradient>`
    : `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${v[0]}"/><stop offset="1" stop-color="${v[1]}"/></linearGradient>`)).join('');
  const filled = body.replace(/@(\w+)/g, 'url(#$1)').replace(/\s*\n\s*/g, '');
  writeFileSync(new URL(`${name}.svg`, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${filled}</svg>\n`);
};
const ball = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="@${f}"/>`;
const glint = (d, w = 2.4, o = 0.55) => `<path d="${d}" stroke="#fff" stroke-opacity="${o}" stroke-width="${w}"/>`;
const line = (d, s, w) => `<path d="${d}" stroke="${s}" stroke-width="${w}"/>`;

// ---------------------------------------------------------------- first years
draw('skull', { a: ['#FFFDF5', '#DCCBA0'], b: ['#F3E6C6', '#CDB988'] }, `
  <path d="M19 47h26v7a6 6 0 0 1-6 6H25a6 6 0 0 1-6-6z" fill="@b"/>
  <path d="M32 4C17 4 7 14.500 7 28c0 7 3 11.500 8 14v5a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-5c5-2.500 8-7 8-14C57 14.500 47 4 32 4z" fill="@a"/>
  <ellipse cx="22" cy="31" rx="6.700" ry="7" fill="#3A3226"/><ellipse cx="42" cy="31" rx="6.700" ry="7" fill="#3A3226"/>
  <path d="M32 36.500c-1.600 2-3.400 4.300-3.400 5.800 0 1.300 2 1.200 3.400.2 1.400 1 3.400 1.100 3.400-.2 0-1.500-1.800-3.800-3.400-5.800z" fill="#3A3226"/>
  ${line('M25 47v8M32 47v9M39 47v8', '#A8946A', 1.8)}${line('M20 51.500h24', '#A8946A', 1.4)}
  ${glint('M14.500 21c2.200-5 6.500-8.800 12-10', 3, 0.9)}`);

draw('molecule', { c: ['#7C8798', '#3A4352', '#1B212B'], o: ['#FF9C8A', '#E2483A', '#9C2018'], h: ['#FFFFFF', '#E4ECF2', '#AAB9C6'] }, `
  ${line('M32 14 47 23v17L32 49 17 40V23z', '#B9A27E', 4)}${line('M47 23l9-6M17 40l-9 6M32 49v9M32 14V6', '#B9A27E', 3.4)}
  ${ball(32, 14, 6, 'c')}${ball(47, 23, 6, 'c')}${ball(47, 40, 6.600, 'o')}${ball(32, 49, 6, 'c')}${ball(17, 40, 6, 'c')}${ball(17, 23, 6, 'c')}
  ${ball(56, 17, 5, 'o')}${ball(8, 46, 5, 'o')}${ball(32, 59, 4, 'h')}${ball(32, 5.500, 4, 'h')}`);

draw('atom', { n: ['#FFB27A', '#F26B1D', '#A93D06'], m: ['#A9D3FF', '#3F86E8', '#1B47A6'], e: ['#BFF3FF', '#2BA7CF', '#0D5F80'] }, `
  <g stroke="#3F86C8" stroke-width="2.800"><ellipse cx="32" cy="32" rx="28" ry="11"/><ellipse cx="32" cy="32" rx="28" ry="11" transform="rotate(60 32 32)" stroke="#6AA9DE"/><ellipse cx="32" cy="32" rx="28" ry="11" transform="rotate(120 32 32)" stroke="#2A6BAA"/></g>
  ${ball(28.500, 29.500, 5.500, 'n')}${ball(36, 30, 5.500, 'm')}${ball(31.500, 35.800, 5.500, 'm')}${ball(36, 35.500, 4.500, 'n')}
  ${ball(59, 29, 4, 'e')}${ball(18.500, 8.500, 4, 'e')}${ball(20.500, 56.500, 4, 'e')}`);

draw('cell', { a: ['#FFE3F1', '#F3A5CE', '#CF6BA5'], n: ['#B58BF0', '#6B3FC2', '#3B1C82'], m: ['#FFC98A', '#EF8A3C'] }, `
  <path d="M33 4c15-1 26 10 27 25 1 17-10 31-28 31C15 60 4 48 4 32 4 16 17 5 33 4z" fill="@a"/>
  <path d="M33 4c15-1 26 10 27 25 1 17-10 31-28 31C15 60 4 48 4 32 4 16 17 5 33 4z" stroke="#B3508C" stroke-opacity=".55" stroke-width="2"/>
  ${ball(35, 29, 13, 'n')}<circle cx="38.500" cy="32.500" r="4" fill="#2A1163"/>${glint('M27 24.500c1.500-3 4-4.700 7-5', 2.6)}
  <g transform="rotate(-28 18 45)"><rect x="10" y="41" width="16" height="8.500" rx="4.200" fill="@m"/>${line('M14 43v4.500M18 43v4.500M22 43v4.500', '#B9560F', 1.6)}</g>
  <g transform="rotate(35 45 50)"><rect x="39" y="47" width="13" height="7" rx="3.500" fill="@m"/>${line('M43 48.700v3.600M47.500 48.700v3.600', '#B9560F', 1.5)}</g>
  <circle cx="13" cy="26" r="3" fill="#8E57D8"/><circle cx="18" cy="18" r="2" fill="#8E57D8"/><circle cx="53" cy="39" r="2.400" fill="#8E57D8"/>`);

draw('wave', { a: ['#2EA5AE', '#0D4F5E'], b: ['#133A46', '#061B22'] }, `
  <path d="M25 50h14l3 8H22z" fill="#0B4350"/><rect x="17" y="56" width="30" height="5" rx="2.500" fill="@a"/>
  <rect x="3" y="6" width="58" height="45" rx="9" fill="@a"/><rect x="8" y="11" width="48" height="31" rx="5" fill="@b"/>
  ${line('M8 21.500h48M8 32h48M20 11v31M32 11v31M44 11v31', '#1F5563', 0.8)}
  ${line('M10 29h9l3-5 3.500 5H29l4-13 5 22 4-9h12', '#7CF5B4', 3)}
  <circle cx="13" cy="46.500" r="1.900" fill="#7CF5B4"/><circle cx="19.500" cy="46.500" r="1.900" fill="#FFB25C"/>${glint('M11 9.200h16', 1.8)}`);

const berry = [[24, 22], [40, 21], [47, 34], [39, 46], [24, 46], [16, 34], [32, 33]];
draw('morula', { z: ['#FFF5F0', '#FAD9D3'], a: ['#FFE1D2', '#F29A86', '#C75B58'] }, `
  <circle cx="32" cy="33" r="28" fill="@z" stroke="#E79A94" stroke-width="2"/>
  ${berry.map(([x, y]) => `${ball(x, y, 9.800, 'a')}<circle cx="${x + 0.5}" cy="${y + 0.5}" r="3" fill="#A13C48" fill-opacity=".55"/>`).join('')}
  ${glint('M11 24c2-5 5.500-9 10-11.500', 2.6, 0.95)}`);

const rung = [[9, '#E8693D'], [16, '#2E9AD0'], [26, '#3DB98A'], [33, '#E9B02E'], [40, '#E8693D'], [50, '#2E9AD0'], [56, '#3DB98A']];
const hx = (y) => 32 + 15 * Math.cos((y - 4) / 56 * Math.PI * 2.4);
const strand = (s) => Array.from({ length: 57 }, (_, i) => `${i ? 'L' : 'M'}${(32 + s * (hx(4 + i) - 32)).toFixed(1)} ${4 + i}`).join('');
draw('dna', { a: ['#A77BF0', '#5A2FB5'], b: ['#D9C2FF', '#8D5FDC'] }, `<g transform="rotate(18 32 32) translate(32 32) scale(.92) translate(-32 -32)">
  ${line(strand(-1), '@b', 5.4)}
  ${rung.map(([y, c]) => line(`M${hx(y).toFixed(1)} ${y}H${(64 - hx(y)).toFixed(1)}`, c, 3.2)).join('')}
  ${line(strand(1), '@a', 5.4)}</g>`);

draw('language', { a: ['#3FB7B2', '#0F5E66'], b: ['#FFB27A', '#EA6418'] }, `
  <path d="M28 22h26a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7h-2v8l-9-8H28a7 7 0 0 1-7-7V29a7 7 0 0 1 7-7z" fill="@b"/>
  ${line('M55.500 44.500a5.200 5.200 0 1 1 1-5.500H46.500M52.500 28.500l-2.500 2.800', '#fff', 2.8)}
  <path d="M10 4h24a7 7 0 0 1 7 7v17a7 7 0 0 1-7 7H21l-9 8v-8h-2a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7z" fill="@a" stroke="#fff" stroke-width="2"/>
  ${line('M14.500 28 22 10.500 29.500 28M17 22.500h10', '#fff', 3.2)}`);

draw('chart', { a: ['#4FC496', '#14684D'], b: ['#FFB766', '#EC6E16'], c: ['#8ED0FF', '#2B6FC0'] }, `
  <rect x="3" y="54" width="58" height="6" rx="3" fill="#8A6B4C"/>
  <rect x="7" y="35" width="11" height="20" rx="3" fill="@a"/><rect x="21" y="24" width="11" height="31" rx="3" fill="@b"/>
  <rect x="35" y="14" width="11" height="41" rx="3" fill="@c"/><rect x="49" y="29" width="9" height="26" rx="3" fill="@a"/>
  ${line('M8 27 25 14l14-8 16 12', '#5A3418', 3)}<circle cx="8" cy="27" r="3.200" fill="#fff" stroke="#5A3418" stroke-width="2"/><circle cx="39" cy="6.500" r="3.200" fill="#fff" stroke="#5A3418" stroke-width="2"/><circle cx="55" cy="18" r="3.200" fill="#fff" stroke="#5A3418" stroke-width="2"/>`);

draw('firstaid', { a: ['#FFFFFF', '#CFE6DC'], b: ['#3DB98A', '#0F5A43'] }, `
  ${line('M22 17v-5a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v5', '#0F5A43', 4.4)}
  <rect x="3" y="16" width="58" height="42" rx="9" fill="@b"/><rect x="3" y="16" width="58" height="36" rx="9" fill="@a"/>
  <path d="M27.500 23h9v7h7v9h-7v7h-9v-7h-7v-9h7z" fill="@b"/>${glint('M9 21.500h10', 2.2, 1)}`);

// ---------------------------------------------------------------- organs
draw('heart', { a: ['#FF8A7C', '#B31F2C'], v: ['#FF7A68', '#C22C33'], b: ['#7FA8F0', '#2E55B5'] }, `
  ${line('M27 22c-1-9 3-15 10-15s10 5 9 12', '@v', 8)}${line('M20 20c-2-5-2-9-2-14', '@b', 7)}${line('M36 9V3.500M42 9.500l2-5', '@v', 4)}
  <path d="M17 18c9-4 14 1 18 1s11-3 17 3c9 9 4 25-13 38-2 1.500-4 1.500-6 .2C17 50 6 39 8 28c.8-4.800 4.500-8 9-10z" fill="@a"/>
  ${line('M34 22c-3 10 0 20 6 29M33 33c-5 2-9 2-13-1M36 42c4-2 7-6 8-11', '#FFD0A0', 2)}${glint('M14.500 30c.5-3 2-5 4.500-6', 3)}`);

draw('lungs', { a: ['#FFC4C2', '#D8626E'], b: ['#FFD3CF', '#E27781'] }, `
  <path d="M25 18c-10 1-19 18-20 34-.4 6 4 8 9 6.500 7-2 14-4 14-12V23c0-3-.6-5.200-3-5z" fill="@a"/><path d="M39 18c10 1 19 18 20 34 .4 6-4 8-9 6.500-7-2-14-4-14-12V23c0-3 .6-5.200 3-5z" fill="@b"/>
  ${line('M32 4v17M32 21c0 5-4 8-9 10M32 21c0 5 4 8 9 10M23 31l-6 7M23 31l1 10M41 31l6 7M41 31l-1 10', '#F7E7DA', 3.4)}${line('M28.500 7h7M28.500 12h7M28.500 17h7', '#B79C88', 1.8)}
  ${glint('M10.500 43c.8-5 2.500-10 5-14', 2.6)}`);

draw('brain', { a: ['#FFD0D6', '#DB7C95'], b: ['#E88FA4', '#A94A6C'] }, `
  <path d="M34 44c6 0 14 2 16 7 1 5-5 8-11 7-3 0-4 4-9 4-2-6-1-12 4-18z" fill="@b"/>
  <path d="M30 6c-6-3-13 0-14 5-7 0-11 7-8 12-6 4-6 13 0 16 0 7 8 11 14 8 5 4 12 3 15-1 5 4 13 2 15-4 8-1 11-10 6-15 3-7-2-14-9-14C46 6 36 2 30 6z" fill="@a"/>
  ${line('M16 11c2 4 6 5 9 3M8 23c5-2 10 0 11 5M8 39c4 1 8-1 9-5M22 47c-1-4 2-8 6-8M30 6c-2 5 1 9 5 9M49 13c-5 0-8 3-8 7M58 27c-5-2-10 0-12 4M37 46c-3-4-2-9 2-11M27 24c5-2 9 1 10 5M52 42c-3-1-5-3-5-6', '#B55173', 2.4)}
  ${glint('M20.500 10.500c1-1.800 2.800-2.600 5-2.500', 2.4, 0.85)}`);

draw('mind', { a: ['#B58BF0', '#5A2FB5'], b: ['#FFE08A', '#F2A11D'] }, `
  <path d="M30 4C16 4 6 14 6 27c0 8 4 13 8 17v16h23v-9h7c4 0 6-2 6-6v-8h5c2 0 2.600-1.500 1.700-3L51 24C49 12 41 4 30 4z" fill="@a"/>
  ${line('M29 28a3.500 3.500 0 1 1 3.500-3.500 8 8 0 1 1-8-8 12.500 12.500 0 0 1 12.500 12.500', '@b', 3.6)}${glint('M11 24c.8-5 3.500-9 7.500-11.500', 2.6)}`);

draw('eye', { i: ['#7FE0D8', '#1C8F93', '#0A4650'], w: ['#FFFFFF', '#D9E8EA'] }, `
  <path d="M2 33C10 19 20 12 32 12s22 7 30 21c-8 13-18 20-30 20S10 46 2 33z" fill="@w" stroke="#1F6A70" stroke-width="2.600"/>
  ${ball(32, 32.500, 14.500, 'i')}<circle cx="32" cy="32.500" r="6.500" fill="#062429"/><circle cx="27.500" cy="27" r="3.600" fill="#fff"/><circle cx="37" cy="38" r="1.700" fill="#fff" fill-opacity=".7"/>
  ${line('M14 13l-4-6M26 8l-1.500-6M39 8l1.500-6M50 13l4-6', '#1F6A70', 3)}`);

draw('ear', { a: ['#FFD9B8', '#E09B6C'], b: ['#D98B62', '#A85C3C'] }, `
  <path d="M32 3C18 3 9 13 9 27c0 6 2 9 4 13 3 6 2 11 6 17 5 7 17 5 18-5 .7-7 5-9 10-14 4-4 7-9 7-15C54 11 45 3 32 3z" fill="@a"/>
  ${line('M18 27c0-9 6-15 14-15s13 5 13 12c0 6-4 8-8 12', '@b', 5)}${line('M25 29c0-5 3-8 7-8s6 3 5 6c-1 4-6 4-6 9 0 3-1 5-4 6', '@b', 4.4)}${glint('M14 24c.6-6 3.500-10.500 8-13', 2.8, 0.8)}`);

draw('tooth', { a: ['#FFFFFF', '#C3DDE0'], g: ['#FF9FA6', '#DE5F70'] }, `
  <path d="M17 5c6-2 10 2 15 2s9-4 15-2c8 2 11 10 9 19-2 8-4 10-5 18-1 7-2 18-8 18s-5-17-11-17-5 17-11 17-7-11-8-18c-1-8-3-10-5-18C6 15 9 7 17 5z" fill="@a" stroke="#8FB9BF" stroke-width="2"/>
  ${line('M24 14c5 3 11 3 16 0', '#A9CBD0', 2.6)}${glint('M14 22c-.6-5 1-9 5-10.500', 4, 1)}`);

draw('skin', { a: ['#FFD9B8', '#E8A478'], b: ['#F7A89C', '#D96A66'], c: ['#FFE79A', '#F0B73A'] }, `
  <path d="M5 47h54v6a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill="@c"/><path d="M5 25h54v23c-7 4-11-2-18 1s-11 2-18-1-11 3-18 0z" fill="@b"/>
  <path d="M5 22a6 6 0 0 1 6-6h42a6 6 0 0 1 6 6v7c-5 5-9-1-14 1s-8 4-13 0-9 3-14 0-9 2-13-1z" fill="@a"/>
  ${line('M22 42C21 28 25 14 32 3M43 40c0-12 2-22 8-31', '#6B3B1E', 3)}<ellipse cx="22" cy="43" rx="4" ry="5" fill="#8E3B3F"/><ellipse cx="43" cy="41" rx="4" ry="5" fill="#8E3B3F"/>
  <circle cx="14" cy="54" r="2.600" fill="#fff" fill-opacity=".6"/><circle cx="33" cy="55" r="2.600" fill="#fff" fill-opacity=".6"/><circle cx="50" cy="54" r="2.600" fill="#fff" fill-opacity=".6"/>`);

draw('stomach', { a: ['#FFB9A0', '#D25E4C'], b: ['#FFA28A', '#C24F42'] }, `
  ${line('M25 4c0 8 2 12 3 17', '@b', 8)}
  <path d="M25 21c2-8 8-13 17-12 12 1 19 13 16 27-3 13-14 22-27 21-7 0-10-5-15-5-4 0-5 4-5 9H4c-1-13 4-20 13-20 7 0 13-1 12-9-.5-4-5-6-4-11z" fill="@a"/>
  ${line('M40 18c7 2 9 10 6 18-2 6-7 10-13 11M36 27c3 3 2 9-2 12', '#A93F3A', 2.4)}${glint('M47 15c4 2.500 6 6 6.500 10', 3)}`);

draw('kidney', { a: ['#E98A72', '#8E2B2C'], b: ['#FFD9B0', '#EBA56A'], u: ['#FFE9A8', '#E2B33F'] }, `
  <path d="M38 5C20 0 8 15 8 33s12 30 28 26c10-2 13-11 8-17-4-4-4-9 0-13 8-7 8-21-6-24z" fill="@a"/>
  <path d="M34 13c-10-2-17 8-17 20s7 20 17 18c5-1 6-5 3-8-5-6-5-14 0-20 3-4 2-9-3-10z" fill="@b"/>
  ${[[25, 20, 20], [22, 32, 0], [25, 43, -20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5.500" ry="3.600" fill="#C2513F" transform="rotate(${r} ${x} ${y})"/>`).join('')}
  ${line('M33 24c5 4 6 12 1 18M36 33h9c6 0 9 4 9 10v17', '@u', 5)}${line('M40 28.500h18', '#D8392F', 3.4)}${glint('M12.500 27c.8-6 3-11 6.500-14.500', 2.6)}`);

draw('female', { a: ['#FFA9B8', '#CF4A6E'], o: ['#FFF0D0', '#EBC07A', '#B9853C'] }, `
  ${line('M23 17C16 8 7 12 8 24M41 17c7-9 16-5 15 7', '#E5748F', 5)}${ball(10, 31, 6.500, 'o')}${ball(54, 31, 6.500, 'o')}
  <path d="M32 9c10 0 15 5 14 13-1 7-7 11-8 18v15a6 6 0 0 1-12 0V40c-1-7-7-11-8-18-1-8 4-13 14-13z" fill="@a"/>
  <path d="M32 17c5 0 7 2 6 5-2 5-5 8-6 14-1-6-4-9-6-14-1-3 1-5 6-5z" fill="#8E2245" fill-opacity=".65"/>${glint('M22 20c.4-3 2.500-5 5.500-5.600', 2.4)}`);

draw('bone', { a: ['#FFFDF4', '#D9C79A'] }, `<g transform="rotate(42 32 32)">
  <path d="M26 17a8 8 0 1 1 6-12 8 8 0 1 1 6 12c-1 9-1 21 0 30a8 8 0 1 1-6 12 8 8 0 1 1-6-12c1-9 1-21 0-30z" fill="@a" stroke="#BFA972" stroke-width="1.600"/>${glint('M29.500 19v26', 3, 1)}</g>`);

// ---------------------------------------------------------------- microbes and blood
const spikes = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return [32 + 28 * Math.cos(a), 32 + 28 * Math.sin(a)]; });
draw('virus', { a: ['#D7F07A', '#7FAE2A', '#436A10'], k: ['#FFCF7A', '#EE8A2A', '#A9540C'] }, `
  ${spikes.map(([x, y]) => line(`M32 32 ${x.toFixed(1)} ${y.toFixed(1)}`, '#6D9420', 3)).join('')}${spikes.map(([x, y]) => ball(x.toFixed(1), y.toFixed(1), 3.6, 'k')).join('')}
  ${ball(32, 32, 19, 'a')}<circle cx="38" cy="26" r="3.500" fill="#4E7A12" fill-opacity=".6"/><circle cx="26" cy="38" r="4.500" fill="#4E7A12" fill-opacity=".6"/><circle cx="40" cy="39" r="2.600" fill="#4E7A12" fill-opacity=".6"/>`);

draw('bacteria', { a: ['#A6E58F', '#2F8F57'], b: ['#FFD48A', '#E88B23'] }, `
  ${line('M15 45c-6 1-4 7-9 8s-3 6-3 6M20 50c-4 3-1 7-5 10', '#2F8F57', 3)}
  <rect x="8" y="17" width="46" height="23" rx="11.500" fill="@a" transform="rotate(-38 31 29)"/>
  <g transform="rotate(-38 31 29)">${glint('M18 22.500h19', 3)}${line('M19 31c4-4 7 4 11 0s7 4 11 0', '#14613A', 2.6)}</g>
  <rect x="34" y="42" width="25" height="13" rx="6.500" fill="@b" transform="rotate(14 46 48)"/>`);

draw('bug', { a: ['#E8C15A', '#9A6A12'], b: ['#B07A1A', '#5F3E08'] }, `
  ${line('M18 26 6 20M16 36H4M18 45 7 53M46 26l12-6M48 36h12M46 45l11 8', '#6B4710', 3.4)}${line('M27 12 22 4M37 12l5-8', '#6B4710', 3)}
  <circle cx="32" cy="16" r="9" fill="@b"/><ellipse cx="32" cy="38" rx="17" ry="21" fill="@a"/>${line('M32 18v40', '#6B4710', 2.4)}
  <circle cx="24" cy="32" r="3.200" fill="#6B4710"/><circle cx="40" cy="32" r="3.200" fill="#6B4710"/><circle cx="24.500" cy="44" r="2.600" fill="#6B4710"/><circle cx="39.500" cy="44" r="2.600" fill="#6B4710"/>${glint('M19.500 33c.8-4.500 2.800-8 5.500-10', 2.4)}`);

draw('drop', { a: ['#FF8D84', '#B0182A'], c: ['#FF9D90', '#D8323A', '#8E1020'] }, `
  <path d="M34 3c10 14 19 23 19 36a20 20 0 0 1-40 0C13 26 24 17 34 3z" fill="@a"/>${glint('M19.500 40c0 6 3 10.500 8 12.500', 4)}
  <ellipse cx="12" cy="14" rx="9" ry="7.500" fill="@c"/><ellipse cx="12" cy="14.500" rx="4" ry="3" fill="#8E1020" fill-opacity=".45"/>
  <ellipse cx="54" cy="54" rx="8" ry="6.500" fill="@c"/><ellipse cx="54" cy="54.500" rx="3.600" ry="2.600" fill="#8E1020" fill-opacity=".45"/>`);

draw('shield', { a: ['#5CD0DE', '#0F6378'], b: ['#2E9DB0', '#0A4758'] }, `
  <path d="M32 3 56 12v18c0 15-9 26-24 31C17 56 8 45 8 30V12z" fill="@a"/><path d="M32 3 56 12v18c0 15-9 26-24 31z" fill="@b"/>
  <path d="M28 19h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff"/>${glint('M13 16.500 25 12', 2.4)}`);

draw('hazard', { a: ['#FFE07A', '#EBA117'] }, `
  <path d="M27 7a6 6 0 0 1 10 0l23 43a6 6 0 0 1-5 9H9a6 6 0 0 1-5-9z" fill="@a" stroke="#8A5A06" stroke-width="2.400"/>
  <path d="M32 22v16" stroke="#3A2704" stroke-width="6"/><circle cx="32" cy="48.500" r="3.600" fill="#3A2704"/>`);

// ---------------------------------------------------------------- the clinic
draw('stethoscope', { a: ['#3DB98A', '#0F5A43'], m: ['#FFFFFF', '#A9BDB5'] }, `
  ${line('M13 7H9v15a14 14 0 0 0 28 0V7h-4M23 36v8a13 13 0 0 0 26 0v-9', '@a', 5)}${line('M13 7h3M30 7h3', '#7C9389', 5)}
  <circle cx="49" cy="27" r="10" fill="@a"/><circle cx="49" cy="27" r="6.500" fill="@m"/>${glint('M11 12v9', 1.6)}`);

draw('scan', { a: ['#3C6280', '#0D1D2B'] }, `
  <rect x="5" y="3" width="54" height="58" rx="8" fill="@a"/><rect x="9" y="7" width="46" height="50" rx="5" fill="#0B1A27"/>
  ${line('M32 11v42', '#EAF6FF', 5)}${line('M30 19c-9-3-15 1-15 8M30 27c-9-3-15 2-15 9M30 35c-8-3-14 2-14 9M34 19c9-3 15 1 15 8M34 27c9-3 15 2 15 9M34 35c8-3 14 2 14 9', '#B9DDF5', 3)}${line('M32 14v2M32 21v2M32 28v2M32 35v2M32 42v2M32 49v2', '#0B1A27', 2)}`);

draw('pill', { a: ['#4FC496', '#0F6B4C'], w: ['#FFFFFF', '#D3E3DB'], o: ['#FFC078', '#EC6E16'] }, `
  <g transform="rotate(-42 28 27)"><rect x="2" y="16" width="52" height="22" rx="11" fill="@w"/><path d="M28 16h15a11 11 0 0 1 0 22H28z" fill="@a"/>${glint('M33 21h11', 2.8)}${line('M28 16v22', '#0F6B4C', 1.2)}</g>
  <circle cx="48" cy="48" r="13" fill="@o"/>${line('M40 52l16-8', '#B34D08', 2.6)}`);

draw('scissors', { m: ['#FFFFFF', '#8FA3BC'], a: ['#6C8FD6', '#274A90'] }, `
  <path d="M14 3c2-1 4 0 5 2l21 37-7 4L12 9c-1-2 0-5 2-6z" fill="@m"/><path d="M50 3c-2-1-4 0-5 2L24 42l7 4L52 9c1-2 0-5-2-6z" fill="@m" stroke="#7C90AA" stroke-width="1"/>
  <circle cx="32" cy="33" r="2.800" fill="#274A90"/><circle cx="20" cy="50" r="8.500" stroke="@a" stroke-width="6"/><circle cx="44" cy="50" r="8.500" stroke="@a" stroke-width="6"/>`);

draw('syringe', { a: ['#FFFFFF', '#C7DDEB'], l: ['#FFC870', '#E88B23'], m: ['#8FA9BC', '#4A657A'] }, `<g transform="rotate(45 32 32)">
  ${line('M32 55v11', '#7C90A0', 2.6)}${line('M32 -2v12', '#4A657A', 5)}<rect x="22" y="-5" width="20" height="6" rx="3" fill="@m"/>
  <rect x="17" y="8" width="30" height="6" rx="3" fill="@m"/><rect x="21" y="13" width="22" height="37" rx="5" fill="@a" stroke="#8FB1C6" stroke-width="1.600"/><path d="M22 27h20v18a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="@l"/><rect x="22" y="23" width="20" height="5" rx="1.500" fill="#4A657A"/><path d="M27 50h10l-2 6h-6z" fill="@m"/>${line('M35 33h5M35 38h5M35 43h5', '#fff', 1.8)}</g>`);

draw('baby', { a: ['#FFE3CC', '#F0B48C'], b: ['#FF9DB4', '#D84F78'] }, `
  <circle cx="8" cy="35" r="6" fill="@a"/><circle cx="56" cy="35" r="6" fill="@a"/><circle cx="32" cy="33" r="25" fill="@a"/>
  ${line('M32 8c-5 0-6 7-1 7 4 0 4-5 1-5', '#8A5230', 3)}<circle cx="22" cy="31" r="3" fill="#4A2A18"/><circle cx="42" cy="31" r="3" fill="#4A2A18"/><circle cx="16" cy="39" r="4" fill="#FF8F8F" fill-opacity=".55"/><circle cx="48" cy="39" r="4" fill="#FF8F8F" fill-opacity=".55"/>
  <rect x="22" y="39" width="20" height="10" rx="5" fill="@b"/><circle cx="32" cy="49" r="5" stroke="#D84F78" stroke-width="3"/><circle cx="32" cy="44" r="2.600" fill="#fff"/>`);

draw('ambulance', { a: ['#FFFFFF', '#D5DFE2'], r: ['#FF8A5C', '#D8421E'], g: ['#A9DCF5', '#3F86B8'] }, `
  <rect x="20" y="8" width="11" height="6" rx="3" fill="@r"/><path d="M2 20a7 7 0 0 1 7-7h29v34H2z" fill="@a"/><path d="M38 21h10c3 0 5 1 6.500 4l6 11c.8 1.500 1 2.500 1 4v7H38z" fill="@a"/>
  <path d="M42 25h6c1.500 0 2.500.6 3.200 2l4 8H42z" fill="@g"/><path d="M2 39h60v6H2z" fill="@r"/><path d="M17 18h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#1F9A6C"/>
  <circle cx="15" cy="49" r="7.500" fill="#25333A"/><circle cx="15" cy="49" r="3" fill="#C9D6DA"/><circle cx="48" cy="49" r="7.500" fill="#25333A"/><circle cx="48" cy="49" r="3" fill="#C9D6DA"/>`);

draw('people', { a: ['#A5D9C4', '#5FB191'], b: ['#36AD80', '#0F5A43'] }, `
  <circle cx="16" cy="22" r="7.500" fill="@a"/><path d="M2 50c0-10 5-16 14-16s14 6 14 16z" fill="@a"/><circle cx="48" cy="22" r="7.500" fill="@a"/><path d="M34 50c0-10 5-16 14-16s14 6 14 16z" fill="@a"/>
  <circle cx="32" cy="20" r="10" fill="@b" stroke="#fff" stroke-width="2.400"/><path d="M13 58c0-13 7-21 19-21s19 8 19 21z" fill="@b" stroke="#fff" stroke-width="2.400"/>`);

draw('briefcase', { a: ['#D9A15A', '#8A5420'], b: ['#B87B38', '#6B3D12'] }, `
  ${line('M22 18v-5a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v5', '#6B3D12', 4.600)}<rect x="3" y="17" width="58" height="41" rx="8" fill="@b"/><path d="M3 25a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v7c-8 5-18 7-29 7S11 37 3 32z" fill="@a"/><rect x="26" y="33" width="12" height="10" rx="3" fill="#FFE08A"/>${glint('M10 21.500h12', 2.2)}`);

draw('scales', { a: ['#FFE08A', '#D9971C'], b: ['#8C8CD6', '#3D3D86'] }, `
  <rect x="17" y="55" width="30" height="6" rx="3" fill="@b"/><path d="M29.500 8h5v48h-5z" fill="@b"/><circle cx="32" cy="8" r="5" fill="@a"/>${line('M9 15c9 0 14-3 23-3s14 3 23 3', '#3D3D86', 4)}
  ${line('M12 16 4 37M12 16l8 21M52 16l-8 21M52 16l8 21', '#8C8CB8', 1.8)}<path d="M2 36h20c0 7-4 11-10 11S2 43 2 36z" fill="@a"/><path d="M42 36h20c0 7-4 11-10 11s-10-4-10-11z" fill="@a"/>`);

// ---------------------------------------------------------------- the bench
draw('flask', { g: ['#FFFFFF', '#CFE3EC'], l: ['#FFC06A', '#E0661A'] }, `
  <path d="M24 8h16v15l16 27c3 5 0 10-6 10H14c-6 0-9-5-6-10l16-27z" fill="@g" stroke="#8FB1C6" stroke-width="2.200"/><path d="M16 41c6-4 10 3 16 0s10-3 16 0l6 10c2 3 0 6-4 6H14c-4 0-6-3-4-6z" fill="@l"/>
  <rect x="20" y="3" width="24" height="7" rx="3.500" fill="#6F93A8"/><circle cx="26" cy="49" r="3" fill="#fff" fill-opacity=".65"/><circle cx="38" cy="51" r="2.200" fill="#fff" fill-opacity=".65"/><circle cx="33" cy="34" r="2" fill="#F2A04A"/>${glint('M27.500 14v10l-6 10', 2.4, 1)}`);

const tube = (x, y, f) => `<path d="M${x} ${y}h12v36a6 6 0 0 1-12 0z" fill="@g" stroke="#8FB1C6" stroke-width="1.600"/><path d="M${x + 1} ${y + 16}h10v20a5 5 0 0 1-10 0z" fill="@${f}"/><rect x="${x - 2}" y="${y - 3}" width="16" height="5" rx="2.500" fill="#6F93A8"/>`;
draw('testtube', { g: ['#FFFFFF', '#D3E6EC'], a: ['#5CD6C6', '#0F7F80'], b: ['#FFB27A', '#EA5F18'], c: ['#C79BF2', '#6B35B5'], r: ['#C99A62', '#8A5E2E'] }, `
  <rect x="3" y="28" width="58" height="6" rx="3" fill="@r"/>${tube(8, 8, 'a')}${tube(26, 8, 'b')}${tube(44, 8, 'c')}<rect x="3" y="53" width="58" height="7" rx="3.500" fill="@r"/><path d="M3 29h5v28H3zM56 29h5v28h-5z" fill="#8A5E2E"/>`);

draw('crystal', { a: ['#BDEBFF', '#3E9AD6'], b: ['#7FCBF2', '#1C5FA0'], c: ['#E6F8FF', '#8CD2F5'] }, `
  <path d="M17 6h30l14 18-29 36L3 24z" fill="@a"/><path d="M3 24h18l11 36z" fill="@b"/><path d="M61 24H43L32 60z" fill="@b" fill-opacity=".75"/><path d="M17 6 3 24h18L32 6zM47 6l14 18H43L32 6z" fill="@c" fill-opacity=".75"/><path d="M21 24 32 6l11 18z" fill="#fff" fill-opacity=".7"/>`);

draw('leaf', { a: ['#A9E070', '#2E7D32'], b: ['#7CC24F', '#1D5F26'] }, `
  ${line('M7 60c5-12 14-24 28-35', '#1D5F26', 4)}<path d="M59 4C32 3 12 13 11 33c0 7 3 12 8 16 22 2 41-15 40-45z" fill="@a"/><path d="M59 4C44 18 29 33 19 49c22 2 41-15 40-45z" fill="@b"/>
  ${line('M19 49C29 33 42 19 54 9M28 36V22M36 27V15M29 35h15M38 25h12', '#DDF5B8', 2.2)}`);

draw('microscope', { a: ['#E08A62', '#9C3A1E'], b: ['#7A4433', '#3A1810'] }, `
  ${line('M35 17c13 2 18 12 16 22-1 6-4 10-9 13', '@b', 7)}<rect x="8" y="52" width="46" height="8" rx="4" fill="@b"/><rect x="8" y="41" width="28" height="5" rx="2.500" fill="@b"/><rect x="14" y="37.500" width="16" height="4" rx="1.500" fill="#FF8FC2"/>
  <g transform="rotate(-18 28 20)"><rect x="23" y="2" width="10" height="7" rx="2" fill="#3A1810"/><rect x="20" y="7" width="16" height="21" rx="4" fill="@a"/><rect x="24" y="28" width="8" height="6" rx="1.500" fill="#3A1810"/>${glint('M24.500 11.500v11', 2.4)}</g>`);

draw('book', { a: ['#4FC496', '#1F8A63'], b: ['#2E9E74', '#0F5A43'] }, `
  <path d="M4 15a4 4 0 0 1 4-4h14c6 0 10 3 10 8v36c-3-3-6-4-10-4H8a4 4 0 0 1-4-4z" fill="@a"/><path d="M60 15a4 4 0 0 0-4-4H42c-6 0-10 3-10 8v36c3-3 6-4 10-4h14a4 4 0 0 0 4-4z" fill="@b"/>
  ${line('M11 22h12M11 30h12M11 38h8', '#fff', 3)}${glint('M41 22h12M41 30h12M41 38h8', 3)}`);
