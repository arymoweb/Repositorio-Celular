// Gera os MP4 dos vídeos virais da Égide (1080 × 1920, 30 fps, H.264 + efeitos sonoros).
// Precisa de Node.js, Playwright (Chromium) e ffmpeg.
//
//   node render.cjs                         todos os vídeos
//   node render.cjs quiz                    só os que contêm "quiz" no nome
//   node render.cjs --quadros 1,6,12 quiz   só imagens de conferência (pasta videos/quadros)
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const RAIZ = __dirname;
const SAIDA = path.join(RAIZ, 'videos');
const FPS = 30;
const TAXA = 48000;
const args = process.argv.slice(2);
let quadros = null;
const qi = args.indexOf('--quadros');
if (qi >= 0) { quadros = args[qi + 1].split(',').map(Number); args.splice(qi, 2); }
const filtro = args[0] || '';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

function servidor() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const p = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// ---------- efeitos sonoros sintetizados (nada de música com direito autoral) ----------
function rng(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function sintetizar(sons, dur) {
  const n = Math.ceil(dur * TAXA);
  const L = new Float32Array(n);
  const soma = (t0, len, f) => {
    const i0 = Math.round(t0 * TAXA);
    for (let i = 0; i < len * TAXA && i0 + i < n; i++) if (i0 + i >= 0) L[i0 + i] += f(i / TAXA);
  };
  const sino = (t0, freq, len, vol, decai, parciais = [[1, 1], [2, 0.35], [3, 0.12], [4.2, 0.06]]) =>
    soma(t0, len, (t) => vol * Math.exp(-t * decai) * Math.min(1, t * 400) * parciais.reduce((a, [m, g]) => a + g * Math.sin(2 * Math.PI * freq * m * t), 0));
  const r = rng(12345);
  for (const s of sons) {
    const v = s.vol;
    switch (s.tipo) {
      case 'clique': soma(s.t, 0.03, (t) => v * 0.22 * Math.exp(-t * 260) * Math.sin(2 * Math.PI * 2600 * t)); break;
      case 'tick': soma(s.t, 0.08, (t) => v * 0.42 * Math.exp(-t * 70) * Math.sin(2 * Math.PI * 1400 * t)); break;
      case 'tick2': soma(s.t, 0.09, (t) => v * 0.48 * Math.exp(-t * 60) * Math.sin(2 * Math.PI * 2000 * t)); break;
      case 'pop': soma(s.t, 0.1, (t) => v * 0.4 * Math.sin(Math.PI * t / 0.1) * Math.sin(2 * Math.PI * (380 * t + 3500 * t * t))); break;
      case 'ding': sino(s.t, 1046.5, 1.2, v * 0.3, 5); sino(s.t + 0.11, 1568, 1.4, v * 0.3, 4.5); break;
      case 'tada': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sino(s.t + i * 0.06, f, 1.6, v * 0.2, 2.6)); break;
      case 'brilho': for (let i = 0; i < 16; i++) sino(s.t + r() * 0.55, 2400 + r() * 3200, 0.18, v * 0.07, 28, [[1, 1]]); break;
      case 'chacoalha': for (let i = 0; i < 6; i++) soma(s.t + i * 0.06, 0.05, (t) => v * 0.16 * Math.exp(-t * 90) * (r() * 2 - 1)); break;
      case 'whoosh': {
        let y = 0;
        const len = 0.42;
        soma(s.t, len, (t) => {
          const p = t / len, corte = 0.04 + 0.3 * Math.sin(Math.PI * p);
          y += corte * ((r() * 2 - 1) - y);
          return v * 0.55 * Math.sin(Math.PI * p) * y;
        });
        break;
      }
    }
  }
  // limitador suave e WAV estéreo 16 bits
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(TAXA, 24);
  buf.writeUInt32LE(TAXA * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const x = Math.round(Math.tanh(L[i] * 1.1) * 30000);
    buf.writeInt16LE(x, 44 + i * 4); buf.writeInt16LE(x, 46 + i * 4);
  }
  return buf;
}

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const srv = await servidor();
  const base = `http://127.0.0.1:${srv.address().port}/video.html`;
  const browser = await chromium.launch();
  const p0 = await browser.newPage();
  await p0.goto(`${base}?render=1`);
  await p0.waitForFunction(() => document.documentElement.dataset.pronto === '1');
  const lista = (await p0.evaluate(() => window.LISTA)).filter((id) => id.includes(filtro));
  await p0.close();

  for (const id of lista) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(`${base}?video=${id}&render=1`);
    await page.waitForFunction(() => document.documentElement.dataset.pronto === '1');
    const { dur, capa, sons } = await page.evaluate(() => ({ dur: window.DURACAO, capa: window.CAPA, sons: window.SONS }));
    const palco = await page.$('#palco');

    if (quadros) {
      const dir = path.join(SAIDA, 'quadros');
      fs.mkdirSync(dir, { recursive: true });
      for (const t of quadros) {
        await page.evaluate((t) => window.renderAt(t), t);
        await palco.screenshot({ path: path.join(dir, `${id}-${String(t).replace('.', '_')}s.jpg`), type: 'jpeg', quality: 85 });
      }
      console.log(`${id}: quadros ${quadros.join(', ')}`);
      await page.close();
      continue;
    }

    const wav = path.join(os.tmpdir(), `egide-${id}.wav`);
    fs.writeFileSync(wav, sintetizar(sons, dur));
    const total = Math.round(dur * FPS);
    const mp4 = path.join(SAIDA, `${id}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-i', wav, '-map', '0:v', '-map', '1:a', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
      '-r', String(FPS), '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fim = new Promise((ok, err) => ff.on('close', (c) => (c === 0 ? ok() : err(new Error('ffmpeg ' + c)))));
    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.renderAt(t), i / FPS);
      const jpg = await palco.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once('drain', ok));
    }
    ff.stdin.end();
    await fim;
    await page.evaluate((t) => window.renderAt(t), capa);
    await palco.screenshot({ path: path.join(SAIDA, `${id}-capa.jpg`), type: 'jpeg', quality: 90 });
    fs.unlinkSync(wav);
    console.log(`${id}.mp4  ${dur}s  ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    await page.close();
  }
  await browser.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
