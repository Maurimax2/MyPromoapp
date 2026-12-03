// A Deep Zoom pyramid (OpenSeadragon's format) from one big field.
//   node dzi.mjs <in.jpg> <out-without-extension>
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/hcn/Documents/projects/MyPromoapp/package.json');
const sharp = require('sharp');
sharp.cache(false);
const [, , input, out] = process.argv;
const info = await sharp(input, { limitInputPixels: false })
  .jpeg({ quality: 80, mozjpeg: true })
  .tile({ size: 256, overlap: 1, layout: 'dz' })
  .toFile(`${out}.dz`);
console.log(info);
