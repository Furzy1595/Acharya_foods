// Turns the photos in content/media into small web pictures in public/media
// and writes src/generated/media.json (sizes, so the pages never jump while loading).
// Runs before every build; pictures that did not change are skipped.
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'content/media');
const outDir = path.join(root, 'public/media');
const manifestFile = path.join(root, 'src/generated/media.json');
const WIDTHS = [480, 960, 1600];
const SHARE_WIDTH = 1200; // JPEG for link previews (WhatsApp, Facebook)

await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(path.dirname(manifestFile), { recursive: true });

const manifest = {};
const wanted = new Set();
const files = (await fs.readdir(srcDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();

for (const file of files) {
  const src = path.join(srcDir, file);
  const stat = await fs.stat(src);
  const base = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const image = sharp(src, { failOn: 'none' }).rotate(); // .rotate() applies the phone's orientation
  const meta = await image.metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  const width = turned ? meta.height : meta.width;
  const height = turned ? meta.width : meta.height;
  const widths = WIDTHS.filter((w) => w <= width);
  if (widths.length === 0) widths.push(width);

  const variants = [];
  for (const w of widths) {
    const name = `${base}-${w}.webp`;
    wanted.add(name);
    variants.push({ w, src: `/media/${name}` });
    const out = path.join(outDir, name);
    if (await fresh(out, stat)) continue;
    await image.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
  }
  const shareName = `${base}-share.jpg`;
  wanted.add(shareName);
  const shareOut = path.join(outDir, shareName);
  if (!(await fresh(shareOut, stat))) {
    await image.clone().resize({ width: SHARE_WIDTH, height: 630, fit: 'cover', position: 'attention' }).flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toFile(shareOut);
  }
  manifest[file] = { width, height, variants, share: `/media/${shareName}` };
}

// Product cut-outs: content/cutouts/<photo name>.png, the product alone on a clear background.
// The site places them on coloured backgrounds; a product without one shows its photo instead.
const cutDir = path.join(root, 'content/cutouts');
const cutouts = {};
const cutFiles = (await fs.readdir(cutDir).catch(() => [])).filter((f) => /\.png$/i.test(f)).sort();
for (const file of cutFiles) {
  const src = path.join(cutDir, file);
  const stat = await fs.stat(src);
  const base = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const image = sharp(src, { failOn: 'none' });
  const { width, height } = await image.metadata();
  const widths = [240, 400, 600, 900].filter((w) => w <= width);
  if (widths.length === 0) widths.push(width);
  const variants = [];
  for (const w of widths) {
    const name = `${base}-cut-${w}.webp`;
    wanted.add(name);
    variants.push({ w, src: `/media/${name}` });
    const out = path.join(outDir, name);
    if (await fresh(out, stat)) continue;
    await image.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(out);
  }
  cutouts[base] = { width, height, variants };
}
// Link previews and search pictures: the product on its own colour (1200 x 630), the product alone
// on white (1000 x 1000), and the first photo of the home page for pages about no single product.
// The colours match --color-label-* and --color-stage-* in src/styles.css.
const site = JSON.parse(await fs.readFile(path.join(root, 'content/site.json'), 'utf8'));
const COLOR = {
  'mango-pickle': '#f9bd1e', 'chilli-pickle': '#8cc63f', 'mixed-vegetable-pickle': '#ef8a3c',
  pickles: '#f9bd1e', spices: '#c9d66a', flour: '#dccdb4', snacks: '#f2c987', seasoning: '#f3a992',
};
const baseOf = (file) => path.parse(file ?? '').name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cutFile = (base) => path.join(cutDir, `${base}.png`);
const standing = async (base, height, floor, centre) => {
  const { data, info } = await sharp(cutFile(base)).resize({ height }).png().toBuffer({ resolveWithObject: true });
  return { input: data, left: Math.round(centre - info.width / 2), top: floor - info.height };
};
const jpeg = (img, name) => img.jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(outDir, name));
for (const p of site.products ?? []) {
  const base = baseOf(p.image);
  if (!cutouts[base] || !manifest[p.image]) continue;
  const square = `${base}-square.jpg`;
  wanted.add(square);
  manifest[p.image].square = `/media/${square}`;
  const white = sharp({ create: { width: 1000, height: 1000, channels: 3, background: '#ffffff' } });
  await jpeg(white.composite([await standing(base, 880, 940, 500)]), square);
  await jpeg(sharp({ create: { width: 1200, height: 630, channels: 3, background: COLOR[p.slug] ?? COLOR[p.category] ?? '#f1f5ec' } }).composite([await standing(base, 540, 585, 600)]), `${base}-share.jpg`);
}
const heroFile = site.home?.hero?.image;
if (manifest[heroFile]) {
  // The right-hand part of the photo, where the jar and the plate are.
  const { width, height } = manifest[heroFile];
  const w = Math.min(width, Math.round(width * 0.68));
  const h = Math.min(height, Math.round((w * 630) / 1200));
  wanted.add('range-share.jpg');
  await jpeg(sharp(path.join(srcDir, heroFile)).extract({ left: width - w, top: height - h, width: w, height: h }).resize(1200, 630, { fit: 'cover' }), 'range-share.jpg');
  manifest.range = { width: 1200, height: 630, variants: [{ w: 1200, src: '/media/range-share.jpg' }], share: '/media/range-share.jpg' };
}

await fs.writeFile(path.join(path.dirname(manifestFile), 'cutouts.json'), JSON.stringify(cutouts, null, 2) + '\n');

// Remove pictures that are no longer in content/media or content/cutouts.
for (const f of await fs.readdir(outDir)) if (!wanted.has(f)) await fs.rm(path.join(outDir, f));

await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
console.log(`images: ${files.length} photos -> ${wanted.size} files`);

async function fresh(out, srcStat) {
  try {
    return (await fs.stat(out)).mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false;
  }
}
