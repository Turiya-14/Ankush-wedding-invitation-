import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gateMarkup } from './src/sections/gate-markup.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const contentPath = path.join(root, 'src', 'content.json');
const publicDir = path.join(root, 'public');

const readContent = () => JSON.parse(fs.readFileSync(contentPath, 'utf8'));

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const pick = (v, lang) => (v == null ? '' : typeof v === 'string' ? v : v[lang] ?? v.en ?? '');

const absUrl = (siteUrl, p) => {
  if (!p) return '';
  if (/^https?:\/\//i.test(p)) return p;
  return `${String(siteUrl || '').replace(/\/+$/, '')}/${String(p).replace(/^\/+/, '')}`;
};

const publicFileExists = (p) => !!p && !/^https?:/i.test(p) && fs.existsSync(path.join(publicDir, p.replace(/^\/+/, '')));

/** Music counts as available if it is a remote URL or the local file is present in /public. */
const hasMusic = (c) => {
  const src = c.music?.src;
  if (!c.music?.enabled || !src) return false;
  return /^https?:/i.test(src) || publicFileExists(src);
};

/** SVG favicon generated from couple.monogram and the theme colours. */
const faviconSvg = (c) => {
  const letters = String(c.couple?.monogram || '').replace(/\s+/g, '').slice(0, 3);
  const size = letters.length > 2 ? 19 : 25;
  const { maroon = '#5A0F1E', gold = '#C9A14A' } = c.theme || {};
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<circle cx="32" cy="32" r="31" fill="${maroon}"/>
<circle cx="32" cy="32" r="27" fill="none" stroke="${gold}" stroke-width="2"/>
<circle cx="32" cy="32" r="23.5" fill="none" stroke="${gold}" stroke-width="0.8" stroke-dasharray="1.5 2.5"/>
<text x="32" y="${32 + size * 0.36}" text-anchor="middle" font-family="Poppins, 'Segoe UI', Arial, sans-serif" font-size="${size}" font-weight="600" letter-spacing="0.5" fill="${gold}">${esc(letters)}</text>
</svg>`;
};

const themeCss = (theme = {}) => {
  const decl = Object.entries(theme)
    .map(([k, v]) => `--${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}:${v}`)
    .join(';');
  return `:root{${decl}}`;
};

function headTags(c) {
  const lang = c.meta?.defaultLang || 'en';
  const title = c.meta?.siteTitle || '';
  const desc = c.meta?.description || '';
  const siteUrl = c.meta?.siteUrl || '';
  const ogImage = absUrl(siteUrl, c.meta?.ogImage || c.images?.ogImage);
  const groom = pick(c.couple?.groom, 'en');
  const bride = pick(c.couple?.bride, 'en');
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<meta name="theme-color" content="${esc(c.meta?.themeColor || c.theme?.maroon)}" />`,
    siteUrl && `<link rel="canonical" href="${esc(siteUrl)}" />`,
    `<meta property="og:type" content="website" />`,
    c.brand?.name && `<meta property="og:site_name" content="${esc(c.brand.name)}" />`,
    `<meta property="og:locale" content="${lang === 'mr' ? 'mr_IN' : 'en_IN'}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    siteUrl && `<meta property="og:url" content="${esc(siteUrl)}" />`,
    ogImage && `<meta property="og:image" content="${esc(ogImage)}" />`,
    ogImage && /^https:/i.test(ogImage) && `<meta property="og:image:secure_url" content="${esc(ogImage)}" />`,
    ogImage && `<meta property="og:image:type" content="image/jpeg" />`,
    ogImage && `<meta property="og:image:width" content="1200" />`,
    ogImage && `<meta property="og:image:height" content="630" />`,
    ogImage && `<meta property="og:image:alt" content="${esc(`${groom} & ${bride}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    ogImage && `<meta name="twitter:image" content="${esc(ogImage)}" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    publicFileExists('/apple-touch-icon.png') && `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    // fetched early (it is on screen the moment the doors open) but after the script
    c.images?.cover && `<link rel="preload" as="image" href="${esc(c.images.cover)}" fetchpriority="low" />`,
    `<style id="theme-vars">${themeCss(c.theme)}</style>`,
  ];
  return tags.filter(Boolean).join('\n    ');
}

/**
 * Fills <title>, Open Graph / Twitter tags, theme colours, favicon and the html lang
 * attribute from src/content.json, so link previews (WhatsApp, CPaaS panels) work
 * without JavaScript.
 */
function inviteContentPlugin() {
  return {
    name: 'vivah-sandesh-content',
    configureServer(server) {
      server.watcher.add(contentPath);
      server.watcher.on('change', (file) => {
        if (path.resolve(file) === contentPath) server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use('/favicon.svg', (_req, res) => {
        res.setHeader('Content-Type', 'image/svg+xml');
        res.end(faviconSvg(readContent()));
      });
    },
    transformIndexHtml(html, ctx) {
      const c = readContent();
      // In the production build the opening gate is written into the HTML, so it paints before
      // any JavaScript arrives (src/main.js wires it up). The dev server injects CSS through JS,
      // so there the gate is rendered by main.js instead, avoiding a flash of unstyled doors.
      const staticGate = !ctx.server;
      return html
        .replace(
          /<html[^>]*>/,
          `<html lang="${esc(c.meta?.defaultLang || 'en')}" data-music="${hasMusic(c) ? 'on' : 'off'}"${
            staticGate ? ' class="is-locked is-gated"' : ''
          }>`
        )
        .replace('<!--app-head-->', headTags(c))
        .replace('<!--app-gate-->', staticGate ? gateMarkup(c) : '');
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'favicon.svg', source: faviconSvg(readContent()) });
    },
  };
}

/**
 * Build only: put the (small, ~9 kB gzipped) stylesheet inline instead of a render-blocking
 * <link>, so the first paint needs a single request.
 */
function inlineCssPlugin() {
  return {
    name: 'vivah-sandesh-inline-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        for (const [fileName, asset] of Object.entries(ctx.bundle)) {
          if (asset.type !== 'asset' || !fileName.endsWith('.css')) continue;
          const tag = new RegExp(`<link[^>]+href="[^"]*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
          if (!tag.test(html)) continue;
          const css = String(asset.source).replace(/<\/style/gi, '<\\/style');
          html = html.replace(tag, () => `<style>${css}</style>`);
          delete ctx.bundle[fileName];
        }
        return html;
      },
    },
  };
}

export default defineConfig({
  plugins: [inviteContentPlugin(), inlineCssPlugin()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
  },
  server: { host: true },
  preview: { host: true },
});
