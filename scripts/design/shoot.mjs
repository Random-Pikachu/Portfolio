#!/usr/bin/env node
// Screenshot the site at the shipping widths.
//
//   npm run design:shoot                          # dev server, 1440 + 390
//   npm run design:shoot -- --build               # production build via vite preview
//   npm run design:shoot -- --url https://random-pikachu.dev --label live
//   npm run design:shoot -- --path /photography --widths 1440,768,390
//
// Writes <out>/<label>-<width>.png (first viewport) and <label>-<width>-full.png
// (full page). Default out dir: design/shots/ (gitignored).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, parseArgs, resolveServer, settle } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const widths = String(args.widths || '1440,390').split(',').map(Number);
const label = String(args.label || 'current');
const out = path.resolve(ROOT, String(args.out || 'design/shots'));
const scale = Number(args.scale || 1);
const urlPath = String(args.path || '/');
mkdirSync(out, { recursive: true });

const server = await resolveServer(args);
const browser = await chromium.launch();
const written = [];
try {
  for (const width of widths) {
    const height = width <= 480 ? 844 : width <= 1024 ? 1024 : 900;
    const ctx = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: args.motion ? 'no-preference' : 'reduce',
      isMobile: width <= 480,
      hasTouch: width <= 480,
    });
    const page = await ctx.newPage();
    await page.goto(new URL(urlPath, server.url).toString(), { waitUntil: 'load' });
    await settle(page);
    const first = path.join(out, `${label}-${width}.png`);
    const full = path.join(out, `${label}-${width}-full.png`);
    await page.screenshot({ path: first });
    await page.screenshot({ path: full, fullPage: true });
    written.push(first, full);
    await ctx.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
for (const f of written) console.log(path.relative(ROOT, f));
