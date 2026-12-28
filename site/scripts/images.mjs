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
// Link previews and search pictures made from the cut-outs: the product standing on its shelf
// (1200 x 630), the product alone on white (1000 x 1000), and the range side by side.
const site = JSON.parse(await fs.readFile(path.join(root, 'content/site.json'), 'utf8'));
const STAGE = { pickles: '#d3ecc6', spices: '#ffe08f', flour: '#efe2c8', snacks: '#fbd9a5', seasoning: '#ffd3c2' };
const SUN = '#ffc928';
const GREEN = '#0f7d0d';
const baseOf = (file) => path.parse(file ?? '').name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cutFile = (base) => path.join(cutDir, `${base}.png`);
const standing = async (base, height, floor, centre) => {
  const { data, info } = await sharp(cutFile(base)).resize({ height }).png().toBuffer({ resolveWithObject: true });
  return { input: data, left: Math.round(centre - info.width / 2), top: floor - info.height };
};
const shelf = (color, width, height, floor) =>
  sharp({ create: { width, height, channels: 3, background: color } }).composite([
    { input: { create: { width, height: height - floor, channels: 3, background: SUN } }, left: 0, top: floor },
  ]).png().toBuffer();
const jpeg = (img, name) => img.jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(outDir, name));
for (const p of site.products ?? []) {
  const base = baseOf(p.image);
  if (!cutouts[base] || !manifest[p.image]) continue;
  const square = `${base}-square.jpg`;
  wanted.add(square);
  manifest[p.image].square = `/media/${square}`;
  const white = sharp({ create: { width: 1000, height: 1000, channels: 3, background: '#ffffff' } });
  await jpeg(white.composite([await standing(base, 880, 940, 500)]), square);
  await jpeg(sharp(await shelf(STAGE[p.category] ?? '#e7f4e1', 1200, 630, 590)).composite([await standing(base, 530, 592, 600)]), `${base}-share.jpg`);
}
const row = [...(site.products ?? [])].map((p) => ({ base: baseOf(p.image), pickle: p.category === 'pickles' })).filter((p) => cutouts[p.base]);
const jars = row.filter((p) => p.pickle).slice(0, 3);
const packs = row.filter((p) => !p.pickle).slice(0, 2);
if (jars.length === 3 && packs.length === 2) {
  const at = [[packs[0], 440, 190], [packs[1], 440, 1010], [jars[1], 470, 400], [jars[2], 470, 800], [jars[0], 530, 600]];
  const layers = [];
  for (const [p, h, x] of at) layers.push(await standing(p.base, h, 592, x));
  wanted.add('range-share.jpg');
  await jpeg(sharp(await shelf(GREEN, 1200, 630, 590)).composite(layers), 'range-share.jpg');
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
