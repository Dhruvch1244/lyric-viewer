#!/usr/bin/env node
/*
  Render the ☰ Browse previews for every Overlay, Shaders and Prism look, from
  the real engines, into src/renderer/previews/.

  WHY PRE-RENDERED. MilkDrop previews come from an offscreen renderer of its
  own (milkdrop-frame.js). The other three engines draw straight into the live
  canvases and have no offscreen path, so until now a look's card was a
  coloured gradient until that look had been on screen for a few seconds and
  was snapshotted. The gradient said nothing about the look. Building an
  offscreen path per engine would put three more renderers on the GPU that is
  drawing the visual, so the pictures are made once, here, and shipped.

  HOW. The renderer page is loaded, unmodified, in headless Chrome with a stub
  `window.__TAURI__` (every backend call rejects, which tauri-shim.js already
  survives). A synthesised beat (kick, clap, hats, bass, pad — generated below,
  no recorded audio) plays through an <audio> element and is captured by
  AudioReactive.startFromElement, the same path local playback uses, so each
  look is reacting to real sound when it is photographed. Each look is chosen
  with the app's own chooseLook / setShaderPick / setPrismMode, allowed to
  settle, and the visible engine canvases are composited exactly the way
  looks-browser.js's live snapshot does.

  Mix (Shaders) and Remix (Prism) are rotations, so their card is a 2x2 of
  four of the looks they rotate through. The Cover looks are drawn around a
  stand-in cover (generated below), since the real one is the song's.

  Usage:
    node scripts/render-look-previews.mjs                  # everything
    node scripts/render-look-previews.mjs --only overlay   # overlay|shaders|prism
    node scripts/render-look-previews.mjs --missing        # skip existing files

  Needs Google Chrome or Chromium (CHROME=/path/to/binary to choose one).
  Renders on the GPU by default; --software uses SwiftShader instead (slow,
  but needs no GPU — e.g. on a headless build box).
*/
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync, mkdtempSync } from 'node:fs';
import { join, extname, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CdpSession } from './perf/cdp.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RENDERER = join(REPO, 'src', 'renderer');
const OUT = join(RENDERER, 'previews');
const W = 240;
const H = 135;
const QUALITY = 0.72;
/** Long enough for a look's fade-in and a shader's first compile. */
const SETTLE_MS = { overlay: 9000, shaders: 2500, prism: 900 };
const DEBUG_PORT = 9341;

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const missingOnly = args.includes('--missing');
const software = args.includes('--software');

/** File-safe name for a look key ("Hex Pulse" -> "hex-pulse"). */
export function slug(key) {
  return String(key).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'look';
}

/* ---------------------------------------------------------------- the beat */

/**
 * A 16-second, 124 BPM loop as 16-bit mono WAV: four-on-the-floor kick, clap
 * on 2 and 4, offbeat hats, a sidechained bass line and a chord pad, with a
 * filter rise and a crash into bar 5 so the drop detector has something to
 * find. Deterministic (seeded noise), so two runs hear the same thing.
 */
export function synthBeat() {
  const sr = 44100;
  const bpm = 124;
  const beat = 60 / bpm;
  const seconds = beat * 4 * 8; // 8 bars
  const n = Math.floor(sr * seconds);
  const out = new Float32Array(n);
  let seed = 1;
  const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  const bassNotes = [41.2, 41.2, 49.0, 55.0]; // E1 E1 G1 A1
  const chords = [[164.8, 196.0, 246.9], [130.8, 164.8, 196.0], [146.8, 174.6, 220.0], [123.5, 155.6, 185.0]];
  for (let i = 0; i < n; i += 1) {
    const t = i / sr;
    const b = t / beat;
    const inBeat = (b % 1) * beat;
    const bar = Math.floor(b / 4);
    const build = bar === 3; // bar 4 builds, bar 5 drops
    let s = 0;
    // Kick: pitch-swept sine with a fast decay (dropped out in the build's last beat).
    if (!(build && b % 4 >= 3)) {
      const f = 50 + 120 * Math.exp(-inBeat * 30);
      s += Math.sin(2 * Math.PI * f * inBeat) * Math.exp(-inBeat * 7) * 0.9;
    }
    // Sidechain duck for everything melodic.
    const duck = 0.35 + 0.65 * Math.min(1, inBeat / (beat * 0.45));
    // Clap on 2 and 4.
    const beatInBar = Math.floor(b % 4);
    if (beatInBar === 1 || beatInBar === 3) s += noise() * Math.exp(-inBeat * 22) * 0.35;
    // Hats on the offbeat; 16ths during the build.
    const sub = build ? 0.25 : 0.5;
    const ph = (b % sub) * beat;
    if (build || (b % 1) >= 0.5) s += noise() * Math.exp(-ph * 90) * 0.18;
    // Bass: one note per bar, octave-jumping eighths.
    const bf = bassNotes[bar % 4] * ((Math.floor(b * 2) % 2) ? 2 : 1);
    s += Math.tanh(Math.sin(2 * Math.PI * bf * t) * 2.5) * 0.28 * duck;
    // Pad: detuned saws, brighter through the build.
    const ch = chords[bar % 4];
    let pad = 0;
    for (const f of ch) {
      pad += ((t * f) % 1) * 2 - 1;
      pad += ((t * f * 1.007) % 1) * 2 - 1;
    }
    s += pad * (build ? 0.045 + 0.04 * (b % 4) / 4 : 0.04) * duck;
    // Crash into the drop.
    if (bar === 4 || bar === 0) {
      const ct = t - bar * 4 * beat;
      if (ct < 1.5) s += noise() * Math.exp(-ct * 3) * 0.2;
    }
    out[i] = Math.max(-1, Math.min(1, s * 0.8));
  }
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) buf.writeInt16LE(Math.round(out[i] * 32767), 44 + i * 2);
  return buf;
}

/* ------------------------------------------------------------------ server */

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.fs': 'text/plain', '.woff2': 'font/woff2', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.wasm': 'application/wasm', '.wav': 'audio/wav',
};

function serve(beat) {
  const srv = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/__beat.wav') {
      res.writeHead(200, { 'content-type': 'audio/wav', 'content-length': beat.length });
      res.end(beat);
      return;
    }
    const file = join(RENDERER, path.endsWith('/') ? `${path}index.html` : path);
    if (!file.startsWith(RENDERER)) { res.writeHead(403); res.end(); return; }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404); res.end();
    }
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const c of ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser']) {
    if (spawnSync('which', [c]).status === 0) return c;
  }
  const win = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if (existsSync(win)) return win;
  throw new Error('no Chrome/Chromium found — set CHROME=/path/to/chrome');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* -------------------------------------------------------------- page code */

/* Runs in the page. Same compositing as looks-browser.js snapshot(). */
const PAGE_HELPERS = `
window.__shot = function (w, h, q) {
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  for (const id of ['swirl', 'shaderfx', 'backdrop']) {
    const el = document.getElementById(id);
    if (!el || el.hidden || !el.width || !el.height) continue;
    const cs = getComputedStyle(el);
    const alpha = Number(cs.opacity);
    if (cs.display === 'none' || cs.visibility === 'hidden' || !(alpha > 0)) continue;
    const scale = Math.max(w / el.width, h / el.height);
    const sw = w / scale, sh = h / scale;
    ctx.globalAlpha = alpha;
    ctx.drawImage(el, (el.width - sw) / 2, (el.height - sh) / 2, sw, sh, 0, 0, w, h);
  }
  return out.toDataURL('image/webp', q);
};
window.__shotNextFrame = function (w, h, q) {
  window.__lastShot = null;
  requestAnimationFrame(() => { window.__lastShot = window.__shot(w, h, q); });
};
/* A stand-in album cover for the Cover looks: bold shapes, not a gradient
   wash, so depth and edges in those looks have something to work on. */
window.__fakeCover = function () {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1b1035'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#ff4f7b'; g.beginPath(); g.arc(256, 230, 150, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(256, 230, 80, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0d0a1e';
  for (let i = 0; i < 9; i += 1) g.fillRect(0, 300 + i * 24, 512, 10 + i);
  g.fillStyle = '#2ee6d6'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center';
  g.fillText('LYRIC', 256, 470);
  return c.toDataURL('image/png');
};
`;

/* Bring the page to "a song is playing and the app can hear it". The page's
   CSP allows media only from blob: (local playback hands it files that way),
   so the beat is fetched and played from a blob URL, as a local file is. */
const PAGE_SETUP = `
  const el = document.createElement('audio');
  el.loop = true; el.volume = 1;
  document.body.appendChild(el);
  return fetch('/__beat.wav').then((r) => r.blob()).then((b) => {
  el.src = URL.createObjectURL(b);
  return el.play();
  }).then(() => {
  audioEnabled = window.AudioReactive.startFromElement(el);
  currentTrack = { title: 'Preview', artist: 'Lyric Overlay', album: '', durationMs: 240000 };
  durationMs = 240000;
  playbackStatus = 'Playing';
  // Photograph the look that was asked for. The FPS governor swaps a heavy
  // look for a cheap one when frames run long — right in the app, wrong
  // here, where a slow software-GL frame would make every ISF card Liquid.
  window.VisualPresets.affordable = (p) => p;
  anchorPositionMs = 30000; anchorAt = performance.now();
  return audioEnabled === true && !el.paused;
  });
`;

/* ---------------------------------------------------------------- driving */

async function shoot(session) {
  await session.evaluate(`window.__shotNextFrame(${W}, ${H}, ${QUALITY});`);
  for (let i = 0; i < 50; i += 1) {
    const url = await session.evaluate('return window.__lastShot;');
    if (url) return Buffer.from(url.split(',')[1], 'base64');
    await sleep(40);
  }
  throw new Error('no frame captured');
}

async function main() {
  const beat = synthBeat();
  const srv = await serve(beat);
  const port = srv.address().port;
  const profile = mkdtempSync(join(tmpdir(), 'look-previews-'));
  const chrome = spawn(findChrome(), [
    '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`,
    ...(software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu', '--ignore-gpu-blocklist']),
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio', '--window-size=1280,720', '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore' });

  let session;
  try {
    let target;
    for (let i = 0; i < 60 && !target; i += 1) {
      await sleep(250);
      try {
        const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
        target = list.find((t) => t.type === 'page');
      } catch { /* not up yet */ }
    }
    if (!target) throw new Error('Chrome did not open its debugging port');
    session = await CdpSession.connect(target.webSocketDebuggerUrl);
    await session.send('Page.enable');
    await session.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__TAURI__ = { core: { invoke: (c) => Promise.reject('preview stub: ' + c) },
                                    event: { listen: async () => () => {} } };
               try { localStorage.clear(); } catch (e) {}`,
    });
    await session.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 80; i += 1) {
      await sleep(250);
      const up = await session.evaluate('return typeof chooseLook === "function" && !!window.VisualPresets && !!window.AudioReactive;').catch(() => false);
      if (up) break;
    }
    await session.evaluate(PAGE_HELPERS + 'return true;');
    if (!(await session.evaluate(PAGE_SETUP, { awaitPromise: true }))) throw new Error('audio capture did not start in the page');
    await sleep(1500);
    // Checked rather than trusted: a page that cannot hear the beat renders
    // every look at rest and they all come out alike.
    const heard = await session.evaluate('return audioEnv && audioEnv.active ? audioEnv.level || audioEnv.bass || 0 : 0;');
    if (!(heard > 0)) throw new Error(`the page is not hearing the beat (level ${heard})`);

    const families = only ? [only] : ['overlay', 'shaders', 'prism'];
    const index = existsSync(join(OUT, 'index.json'))
      ? JSON.parse(await readFile(join(OUT, 'index.json'), 'utf8')) : {};

    for (const fam of families) {
      const dir = join(OUT, fam);
      if (!missingOnly) await rm(dir, { recursive: true, force: true });
      await mkdir(dir, { recursive: true });
      // The shader catalogue loads asynchronously: wait for it, or the list
      // comes back empty and nothing is rendered.
      const items = await session.evaluate(`
        const fam = ${JSON.stringify(fam)};
        if (fam === 'overlay') return window.VisualPresets.looksIn('overlay').map((p) => p.id);
        if (fam === 'shaders') return window.ShaderFX.ready().then(() => window.ShaderFX.catalogue().filter((c) => !c.library).map((c) => c.name));
        return window.PrismLibrary.MODES.map((m) => m.id);
      `, { awaitPromise: true });
      if (!items.length) throw new Error(`no ${fam} looks to render — did the page load?`);
      // The Cover looks go last and only they get the stand-in cover: on any
      // other look the art tints the whole backdrop and every card would come
      // out the same colour.
      if (fam === 'overlay') {
        const covers = await session.evaluate(`return ${JSON.stringify(items)}.filter((k) => window.VisualPresets.byId(k).coverArt);`);
        items.sort((a, b) => covers.includes(a) - covers.includes(b));
      }
      const done = {};
      let n = 0;
      for (const key of items) {
        if (fam === 'overlay') {
          await session.evaluate(`
            if (window.VisualPresets.byId(${JSON.stringify(key)}).coverArt && !window.__artOn) {
              loadArtImage(window.__fakeCover()); window.__artOn = true;
            }
            return true;`);
        }
        n += 1;
        const file = `${slug(key)}.webp`;
        if (missingOnly && existsSync(join(dir, file))) { done[key] = `${fam}/${file}`; continue; }
        await session.evaluate(`
          const fam = ${JSON.stringify(fam)}, key = ${JSON.stringify(key)};
          if (fam === 'overlay') chooseLook(key);
          else if (fam === 'shaders') { setShaderPick(key); chooseLook('shaders'); }
          else { setPrismMode(key); chooseLook('prism'); }
          return true;
        `);
        // An ISF look is not on screen until its shader has been fetched and
        // compiled, which under software GL can take seconds; until then the
        // previous shader (or nothing) is drawn. Wait for renderer.js to say
        // the right one is loaded, then let it settle.
        const wantShader = await session.evaluate(`
          const fam = ${JSON.stringify(fam)}, key = ${JSON.stringify(key)};
          if (fam === 'shaders') return key;
          if (fam === 'prism') return 'Prism';
          return window.VisualPresets.byId(key).shader || null;`);
        if (wantShader) {
          let loaded = false;
          for (let i = 0; i < 100 && !loaded; i += 1) {
            loaded = await session.evaluate(`return shaderName === ${JSON.stringify(wantShader)} && !shaderLoading;`);
            if (!loaded) await sleep(200);
          }
          if (!loaded) console.warn(`\n${fam} ${key}: shader ${wantShader} never loaded — preview may be wrong`);
        }
        // Spectrograms draw the song's history across the frame, so they
        // start black and need time to fill.
        await sleep(/spectrogram/i.test(key) ? 12000 : SETTLE_MS[fam]);
        const img = await shoot(session);
        await writeFile(join(dir, file), img);
        done[key] = `${fam}/${file}`;
        process.stdout.write(`\r${fam} ${n}/${items.length} ${key.slice(0, 40).padEnd(40)}`);
      }
      process.stdout.write('\n');
      // Mix and Remix rotate through the family, so their card is four of
      // the looks they rotate through, 2x2 — spread across the list rather
      // than the first four, which in Prism are all one form.
      if (fam === 'shaders' || fam === 'prism') {
        const keys = Object.keys(done);
        const pick = [0, 1, 2, 3].map((i) => done[keys[Math.floor((i + 0.5) * keys.length / 4)]]);
        const url = await session.evaluate(`
          const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
          return Promise.all(${JSON.stringify(pick)}.map((p) => load('/previews/' + p))).then((imgs) => {
            const c = document.createElement('canvas'); c.width = ${W}; c.height = ${H};
            const g = c.getContext('2d');
            imgs.forEach((im, i) => g.drawImage(im, (i % 2) * ${W / 2}, Math.floor(i / 2) * ${H / 2}, ${W / 2}, ${H / 2}));
            g.fillStyle = '#000'; g.fillRect(${W / 2 - 1}, 0, 2, ${H}); g.fillRect(0, ${H / 2 - 1}, ${W}, 2);
            return c.toDataURL('image/webp', ${QUALITY});
          });`, { awaitPromise: true });
        const key = fam === 'shaders' ? '__mix' : await session.evaluate('return window.PrismLibrary.REMIX_ID;');
        await writeFile(join(dir, `${slug(key)}.webp`), Buffer.from(url.split(',')[1], 'base64'));
        done[key] = `${fam}/${slug(key)}.webp`;
      }
      index[fam] = done;
    }
    await writeFile(join(OUT, 'index.json'), `${JSON.stringify(index, null, 1)}\n`);
    console.log(`wrote ${Object.values(index).reduce((a, f) => a + Object.keys(f).length, 0)} previews to ${OUT}`);
  } finally {
    session?.close();
    chrome.kill();
    srv.close();
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(err); process.exitCode = 1; });
}
