// Render a record-mode sequence to a sharp 1080x1920 MP4, frame by frame (no screen recorder needed).
//
//   node scripts/render-reel.mjs slot              -> reels/out/island-slot.mp4   (last winner -> empty spot -> comment CTA)
//   node scripts/render-reel.mjs build             -> reels/out/island-build.mp4  (newest build assembling)
//   node scripts/render-reel.mjs build --reel 1    -> film an older build
//   options: --fps 30|60 (default 60)  --night  --out path.mp4
//
// Needs Chrome or Edge, and ffmpeg on PATH. Output is silent (add voice/music in the edit).
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const argv = process.argv.slice(2);
const mode = argv[0] === 'build' ? 'build' : 'slot';
const opt = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i < 0 ? d : argv[i + 1];
};
const fps = Number(opt('fps', 60));
const out = resolve(opt('out', `reels/out/island-${mode}.mp4`));
const PORT = 5199, DBG = 9333;

const browsers = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const browserPath = browsers.find(existsSync);
if (!browserPath) throw new Error('Chrome/Edge not found');

const server = await createServer({ server: { port: PORT, strictPort: true }, logLevel: 'error' });
await server.listen();
const profile = mkdtempSync(join(tmpdir(), 'bbi-render-'));
const browser = spawn(browserPath, [
  '--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${profile}`,
  '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=default', '--hide-scrollbars', '--mute-audio',
  '--no-first-run', '--window-size=540,960', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pageWs;
for (let i = 0; i < 100 && !pageWs; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${DBG}/json`)).json();
    pageWs = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
  if (!pageWs) await sleep(150);
}
if (!pageWs) throw new Error('could not connect to the browser');

const ws = new WebSocket(pageWs);
await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  }
};
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    pending.set(++id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
const js = async (expr) => {
  const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

// phone-sized layout (540x960 CSS px) rendered at 2x = 1080x1920
await cdp('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 2, mobile: false });
await cdp('Page.enable');
const q = new URLSearchParams({ record: mode === 'slot' ? 'slot' : '', capture: '', nomusic: '', fps: String(fps) });
if (opt('reel')) q.set('reel', opt('reel'));
if (argv.includes('--night')) q.set('night', '');
const url = `http://localhost:${PORT}/?${q.toString().replace(/=(&|$)/g, '$1')}`;
await cdp('Page.navigate', { url });
for (let i = 0; i < 200; i++) {
  if (await js('!!window.__capture').catch(() => false)) break;
  await sleep(150);
}
if (!(await js('!!window.__capture'))) throw new Error('page did not load: ' + url);
console.log(`gpu: ${await js(`(() => { const gl = __island.renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })()`)}`);

await js('__capture.step(20)'); // warm up shaders + shadows
await js('__capture.start()');
const duration = await js('__capture.duration');
const total = Math.ceil((duration + 0.4) * fps);

mkdirSync(dirname(out), { recursive: true });
const ff = spawn('ffmpeg', [
  '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const t0 = Date.now();
for (let f = 0; f < total; f++) {
  if (f > 0) await js('__capture.step()');
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % fps === 0) process.stdout.write(`\r${mode}: ${(f / fps).toFixed(0)}s / ${duration.toFixed(1)}s  (${((Date.now() - t0) / 1000).toFixed(0)}s elapsed)`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
console.log(`\nsaved ${out}`);

ws.close();
browser.kill();
await server.close();
await sleep(300);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {}
process.exit(0);
