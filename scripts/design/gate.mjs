#!/usr/bin/env node
// Deterministic design gate. Predicate checks only, no LLM judgement.
//
//   npm run design:gate                    # dev server
//   npm run design:gate -- --build         # production build (run `npm run build` first)
//   npm run design:gate -- --url http://localhost:5173
//   npm run design:gate -- --path /        # one page only
//
// Checks (per page): horizontal overflow 360→1920, axe-core WCAG 2.2 AA,
// font-size / font-family budget, banned faces, tap targets at 390,
// visible keyboard focus, reduced-motion honoured, gradient text, console
// errors, failed requests, placeholder copy, image hygiene.
// Exit 0 = pass (warnings allowed), 1 = at least one failure.
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, parseArgs, resolveServer, settle } from './lib.mjs';
import config from './gate.config.mjs';

const require = createRequire(import.meta.url);
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const args = parseArgs(process.argv.slice(2));
const paths = args.path ? [String(args.path)] : config.paths;

const results = [];
const add = (level, page, width, rule, message, detail) => results.push({ level, page, width, rule, message, detail });

async function checkOverflow(browser, base, p) {
  for (const width of config.overflowWidths) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(new URL(p, base).toString(), { waitUntil: 'load' });
    await settle(page);
    const res = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const sw = document.documentElement.scrollWidth;
      if (sw <= vw + 1) return null;
      const clipped = (el) => {
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const o = getComputedStyle(a).overflowX;
          if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') return true;
        }
        return false;
      };
      const culprits = [];
      for (const el of document.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && !clipped(el)) {
          culprits.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''} (right=${Math.round(r.right)})`);
          if (culprits.length >= 5) break;
        }
      }
      return { vw, sw, culprits };
    });
    if (res) add('fail', p, width, 'overflow', `horizontal overflow: scrollWidth ${res.sw} > ${res.vw}`, res.culprits);
    await ctx.close();
  }
}

async function auditWidth(browser, base, p, width) {
  const mobile = width <= 480;
  const ctx = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 900 },
    reducedMotion: 'reduce',
    isMobile: mobile,
    hasTouch: mobile,
  });
  const page = await ctx.newPage();
  const origin = new URL(base).origin;
  page.on('console', (m) => { if (m.type() === 'error') add('fail', p, width, 'console-error', m.text().slice(0, 300)); });
  page.on('pageerror', (e) => add('fail', p, width, 'page-error', String(e).slice(0, 300)));
  page.on('response', (r) => {
    if (r.status() < 400) return;
    const sameOrigin = r.url().startsWith(origin);
    add(sameOrigin ? 'fail' : 'warn', p, width, 'failed-request', `${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', (r) => {
    const sameOrigin = r.url().startsWith(origin);
    add(sameOrigin ? 'fail' : 'warn', p, width, 'failed-request', `${r.failure()?.errorText} ${r.url()}`);
  });

  await page.goto(new URL(p, base).toString(), { waitUntil: 'load' });
  await settle(page);

  // ── axe-core ───────────────────────────────────────────────
  await page.addScriptTag({ content: AXE_SOURCE });
  const axe = await page.evaluate(async (tags) => {
    const r = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) }));
  }, config.axeTags);
  for (const v of axe) {
    add(config.axeWarnOnly.includes(v.id) ? 'warn' : 'fail', p, width, `axe:${v.id}`, `${v.help} (${v.impact})`, v.nodes);
  }

  // ── computed-style predicates ──────────────────────────────
  const facts = await page.evaluate(({ bannedDisplayFonts, bannedFonts }) => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
    };
    const firstFamily = (stack) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '');
    const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const sizes = new Map();
    const families = new Map();
    const bannedUse = [];
    const gradientText = [];
    let backdrop = 0;
    const placeholders = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!visible(el)) continue;
      const s = getComputedStyle(el);
      if (s.backdropFilter && s.backdropFilter !== 'none') backdrop++;
      if ((s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') && /gradient/.test(s.backgroundImage)) {
        gradientText.push(el.tagName.toLowerCase() + ': ' + el.textContent.trim().slice(0, 40));
      }
      if (!hasOwnText(el)) continue;
      const size = Math.round(parseFloat(s.fontSize) * 2) / 2;
      sizes.set(size, (sizes.get(size) || 0) + 1);
      const fam = firstFamily(s.fontFamily);
      families.set(fam, (families.get(fam) || 0) + 1);
      const isHeading = /^H[1-3]$/.test(el.tagName) || el.closest('h1,h2,h3');
      if (isHeading && bannedDisplayFonts.some((b) => b.toLowerCase() === fam.toLowerCase())) {
        bannedUse.push({ kind: 'display', fam, text: el.textContent.trim().slice(0, 40) });
      } else if (bannedFonts.some((b) => b.toLowerCase() === fam.toLowerCase())) {
        bannedUse.push({ kind: 'any', fam, text: el.textContent.trim().slice(0, 40) });
      }
      const t = el.textContent;
      if (/lorem ipsum|john doe|jane doe|acme (inc|corp)|placeholder text/i.test(t) || /\bTODO\b|\bTBD\b|\bFIXME\b/.test(t)) placeholders.push(t.trim().slice(0, 60));
    }
    // Images
    const images = [...document.images].filter(visible).map((img) => {
      const r = img.getBoundingClientRect();
      return {
        src: img.currentSrc || img.src,
        hasDims: img.hasAttribute('width') && img.hasAttribute('height'),
        oversize: img.naturalWidth > r.width * window.devicePixelRatio * 2.5 && img.naturalWidth > 600,
      };
    });
    // Infinite animations still running under prefers-reduced-motion: reduce
    const infinite = document.getAnimations()
      .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
      .map((a) => (a.animationName || a.constructor.name) + ' on ' + (a.effect?.target?.tagName?.toLowerCase() || '?'));
    return {
      sizes: [...sizes.entries()].sort((a, b) => b[0] - a[0]),
      families: [...families.entries()].sort((a, b) => b[1] - a[1]),
      bannedUse: bannedUse.slice(0, 8),
      gradientText,
      backdrop,
      placeholders: [...new Set(placeholders)].slice(0, 5),
      images,
      infinite,
    };
  }, { bannedDisplayFonts: config.bannedDisplayFonts, bannedFonts: config.bannedFonts });

  if (facts.sizes.length > config.maxFontSizes) {
    add('fail', p, width, 'type-scale', `${facts.sizes.length} distinct font sizes (max ${config.maxFontSizes})`, facts.sizes.map(([s, n]) => `${s}px ×${n}`));
  }
  if (facts.families.length > config.maxFontFamilies) {
    add('fail', p, width, 'font-families', `${facts.families.length} font families (max ${config.maxFontFamilies})`, facts.families.map(([f, n]) => `${f} ×${n}`));
  }
  for (const b of facts.bannedUse) {
    add('fail', p, width, b.kind === 'display' ? 'banned-display-font' : 'banned-font', `${b.fam} on "${b.text}"`);
  }
  for (const g of facts.gradientText) add('fail', p, width, 'gradient-text', g);
  if (facts.backdrop > 2) add('warn', p, width, 'glass', `${facts.backdrop} elements use backdrop-filter (glassmorphism budget is 2)`);
  for (const t of facts.placeholders) add('fail', p, width, 'placeholder-copy', t);
  for (const a of facts.infinite) add('fail', p, width, 'reduced-motion', `infinite animation still running under reduced motion: ${a}`);
  for (const img of facts.images) {
    if (!img.hasDims) add('warn', p, width, 'img-dimensions', `no width/height attributes (layout shift): ${img.src}`);
    if (img.oversize) add('warn', p, width, 'img-oversize', `image much larger than rendered size: ${img.src}`);
  }

  // ── tap targets (mobile only) ─────────────────────────────
  if (mobile) {
    const taps = await page.evaluate(() => {
      const out = [];
      const sel = 'a[href], button, [role="button"], input:not([type="hidden"]), select, textarea, summary';
      for (const el of document.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        if (!r.width || !r.height || s.visibility === 'hidden' || s.display === 'none') continue;
        // Visually-hidden until focused (skip links, sr-only): not a tap target.
        if (r.width <= 1 && r.height <= 1) continue;
        // Inline link inside running text: exempt (WCAG 2.5.8).
        const parent = el.parentElement;
        const inline = el.tagName === 'A' && s.display === 'inline' && parent &&
          [...parent.childNodes].some((n) => n !== el && n.nodeType === 3 && n.textContent.trim().length > 2);
        if (inline) continue;
        out.push({ w: Math.round(r.width), h: Math.round(r.height), label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30) });
      }
      return out;
    });
    for (const t of taps) {
      const m = Math.min(t.w, t.h);
      if (m < config.minTap) add('fail', p, width, 'tap-target', `${t.w}×${t.h} "${t.label}" (min ${config.minTap})`);
      else if (m < config.warnTap) add('warn', p, width, 'tap-target', `${t.w}×${t.h} "${t.label}" (recommended ${config.warnTap})`);
    }
  }

  // ── keyboard focus visibility (desktop only) ──────────────
  if (!mobile) {
    await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur?.(); });
    const before = await page.evaluate(() => {
      const keys = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'backgroundColor', 'color', 'textDecorationLine', 'borderColor'];
      const sel = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
      return [...document.querySelectorAll(sel)].slice(0, 40).map((el, i) => {
        el.setAttribute('data-gate-focus', String(i));
        const s = getComputedStyle(el);
        return Object.fromEntries(keys.map((k) => [k, s[k]]));
      });
    });
    const unfocusable = [];
    for (let i = 0; i < Math.min(15, before.length); i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(60);
      const now = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const keys = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'backgroundColor', 'color', 'textDecorationLine', 'borderColor'];
        const s = getComputedStyle(el);
        return { idx: el.getAttribute('data-gate-focus'), label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), style: Object.fromEntries(keys.map((k) => [k, s[k]])) };
      });
      if (!now || now.idx === null) continue;
      const prev = before[Number(now.idx)];
      const outline = now.style.outlineStyle !== 'none' && parseFloat(now.style.outlineWidth) > 0;
      const changed = Object.keys(prev).some((k) => prev[k] !== now.style[k]);
      if (!outline && !changed) unfocusable.push(now.label);
    }
    for (const l of unfocusable) add('fail', p, width, 'focus-visible', `no visible focus indicator on "${l}"`);
  }

  await ctx.close();
}

const server = await resolveServer(args);
const browser = await chromium.launch();
try {
  for (const p of paths) {
    await checkOverflow(browser, server.url, p);
    for (const w of config.auditWidths) await auditWidth(browser, server.url, p, w);
  }
} finally {
  await browser.close();
  await server.stop();
}

// ── report ───────────────────────────────────────────────────
const outDir = path.join(ROOT, 'design', 'shots');
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'gate-report.json'), JSON.stringify({ url: server.url, paths, results }, null, 2));

// De-duplicate identical messages across widths for the console summary.
const grouped = new Map();
for (const r of results) {
  const key = `${r.level}|${r.page}|${r.rule}|${r.message}`;
  if (!grouped.has(key)) grouped.set(key, { ...r, widths: [r.width] });
  else grouped.get(key).widths.push(r.width);
}
const fails = [...grouped.values()].filter((r) => r.level === 'fail');
const warns = [...grouped.values()].filter((r) => r.level === 'warn');
const line = (r) => {
  const head = `  ${r.page} @${[...new Set(r.widths)].join(',')}  [${r.rule}] ${r.message}`;
  const det = r.detail ? '\n' + [].concat(r.detail).map((d) => `      · ${d}`).join('\n') : '';
  return head + det;
};
if (fails.length) console.log(`\nFAIL (${fails.length})\n` + fails.map(line).join('\n'));
if (warns.length) console.log(`\nWARN (${warns.length})\n` + warns.map(line).join('\n'));
console.log(`\ndesign gate: ${fails.length ? 'FAILED' : 'PASSED'} — ${fails.length} failure(s), ${warns.length} warning(s). Report: design/shots/gate-report.json`);
process.exit(fails.length ? 1 : 0);
