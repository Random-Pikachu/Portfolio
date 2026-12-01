// Shared helpers for the design scripts (shoot + gate).
// Starts a local server when no --url is given, so the scripts are one command.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Tiny argv parser: --key value, --flag, positional. */
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

async function waitFor(url, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await sleep(300);
  }
  throw new Error(`server at ${url} did not come up in ${timeoutMs}ms`);
}

/**
 * Resolve the URL to test. With --url, use it as-is. With --build, serve the
 * production build (dist/) through `vite preview`. Otherwise start the Vite dev
 * server. Returns { url, stop }.
 */
export async function resolveServer(args) {
  if (args.url) return { url: String(args.url), stop: async () => {} };
  const port = Number(args.port || (args.build ? 4319 : 5319));
  const vite = path.join(ROOT, 'node_modules', '.bin', 'vite');
  const cmd = args.build ? ['preview', '--port', String(port), '--strictPort'] : ['--port', String(port), '--strictPort'];
  if (args.build && !existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    throw new Error('--build needs dist/. Run `npm run build` first.');
  }
  const child = spawn(vite, cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, BROWSER: 'none' } });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  const url = `http://localhost:${port}/`;
  try {
    await waitFor(url);
  } catch (err) {
    child.kill('SIGTERM');
    throw new Error(`${err.message}\n${log}`);
  }
  return {
    url,
    stop: async () => { child.kill('SIGTERM'); await sleep(100); },
  };
}

/**
 * Bring a page to a settled, fully-revealed state: scroll through it so
 * IntersectionObserver reveals fire and lazy images load, then return to top.
 */
export async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(async () => {
    // Half-viewport steps with a pause long enough for IntersectionObserver
    // callbacks and entrance transitions to start at every position.
    const step = Math.max(200, Math.floor(window.innerHeight * 0.5));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 160)));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await document.fonts?.ready;
  });
  await page.waitForTimeout(1200);
}

export function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}
