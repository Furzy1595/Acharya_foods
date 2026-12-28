// Last step of "npm run build": writes one finished HTML file per page
// (so every address works on GitHub Pages and search engines read real text),
// plus 404.html and sitemap.xml.
import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, routes } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);
const site = JSON.parse(await fs.readFile(path.join(root, 'content/site.json'), 'utf8'));
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

// Fonts used above the fold: fetched early so the headline does not jump.
const assets = await fs.readdir(path.join(dist, 'assets'));
const pick = (re) => assets.find((f) => re.test(f));
const fonts = [/^baloo-2-latin-wght-normal-.*.woff2$/, /^mukta-latin-400-normal-.*.woff2$/]
  .map(pick)
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`);
const media = JSON.parse(await fs.readFile(path.join(root, 'src/generated/media.json'), 'utf8'));

// Which places a page may load from or send to. GitHub Pages cannot send security headers, so the
// rules travel in the page itself: scripts only from this site, forms only to our own services.
const origin = (u) => (u && /^https?:/.test(u) ? new URL(u).origin : '');
const sendTo = [
  site.api?.baseUrl,
  process.env.VITE_API_BASE,
  site.forms?.relay,
  site.forms?.gmailScript,
  process.env.VITE_GMAIL_SCRIPT,
  'https://cloudflareinsights.com', // the visitor counter reports here
  'https://script.google.com',
  'https://script.googleusercontent.com', // Google answers Apps Script posts from here
].map(origin).filter(Boolean);
const policy = [
  "default-src 'self'",
  // Cloudflare, in front of the site, adds its visitor counter to every page.
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self' ${[...new Set(sendTo)].join(' ')}`,
  'frame-src https://maps.google.com https://www.google.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const security = `<meta http-equiv="Content-Security-Policy" content="${policy}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`;

const page = (url) => {
  const { html, head } = render(url);
  const preloads = [security, ...fonts].join('\n    ');
  return template.replace('<!--app-head-->', `${preloads}\n    ${head}`).replace('<!--app-html-->', html);
};

// "[Owner: …]" marks a gap in the policies that only the owner can fill. Such a draft may be built and
// looked at anywhere, but never published: on main the build stops and the live site stays as it is.
const gaps = [...new Set(JSON.stringify(site).match(/\[Owner:[^\]]*\]/g) ?? [])];
if (gaps.length) {
  const message = `${gaps.length} gaps left for the owner in content/site.json:\n  ${gaps.join('\n  ')}`;
  if (process.env.GITHUB_REF === 'refs/heads/main') throw new Error(message);
  console.warn(`prerender: DRAFT, not for publishing. ${message}`);
}

const list = routes();
for (const url of list) {
  const file = path.join(dist, url, 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, page(url));
}
// Working pages that are built but kept out of the sitemap (and marked noindex).
for (const url of ['/cart/']) {
  const file = path.join(dist, url, 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, page(url));
}
await fs.writeFile(path.join(dist, '404.html'), page('/page-not-found/'));

const base = site.site.url.replace(/\/$/, '');
// <lastmod>: the later of the day the content was published from the business system and the day
// the site's code last changed (git). Google trusts it only when it moves with real changes,
// not with every build.
const published = /^\d{4}-\d{2}-\d{2}/.test(site.publishedAt ?? '') ? site.publishedAt.slice(0, 10) : '';
let changed = '';
try {
  changed = execSync('git log -1 --format=%cs -- .', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
} catch {
  /* not a git checkout */
}
const day = [published, changed].filter(Boolean).sort().pop() ?? new Date().toISOString().slice(0, 10);
// Sitemap with the photos of each page, so they can appear in image search.
const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const imagesFor = (url) => {
  const files = [];
  if (url === '/') files.push('range', ...site.products.map((p) => p.image));
  const slug = url.match(/^\/products\/([^/]+)\/$/)?.[1];
  const product = site.products.find((p) => p.slug === slug);
  if (product) files.push(product.image);
  const cat = url.match(/^\/products\/category\/([^/]+)\/$/)?.[1];
  if (cat) files.push(...site.products.filter((p) => p.category === cat).map((p) => p.image));
  if (url === '/products/') files.push(...site.products.map((p) => p.image));
  return [...new Set(files)].filter((f) => media[f]).map((f) => base + (media[f].square ?? media[f].variants[media[f].variants.length - 1].src));
};
const priority = (url) => (url === '/' ? '1.0' : url.startsWith('/products/') ? '0.8' : '0.6');
await fs.writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    list
      .map(
        (url) =>
          `  <url><loc>${base}${url}</loc><lastmod>${day}</lastmod><priority>${priority(url)}</priority>` +
          imagesFor(url).map((src) => `<image:image><image:loc>${xml(src)}</image:loc></image:image>`).join('') +
          `</url>`,
      )
      .join('\n') +
    `\n</urlset>\n`,
);
// GitHub Pages: serve the files as they are.
await fs.writeFile(path.join(dist, '.nojekyll'), '');
await fs.rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerender: ${list.length} pages + 404.html + sitemap.xml`);
