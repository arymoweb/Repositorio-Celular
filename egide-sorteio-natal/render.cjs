// Gera os MP4 dos vídeos da Égide (1080 × 1920, 30 fps, H.264).
// Precisa de Node.js, Playwright (Chromium) e ffmpeg.
//
//   node egide-sorteio-natal/render.cjs                 todos os vídeos do config.js
//   node egide-sorteio-natal/render.cjs brinde          só os que contêm "brinde" no nome
//   node egide-sorteio-natal/render.cjs --quadros 1,6,11,16 sorteio   só imagens de conferência
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const RAIZ = __dirname;
const SAIDA = path.join(RAIZ, 'videos');
const FPS = 30;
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

function lerVideos() {
  const src = fs.readFileSync(path.join(RAIZ, 'config.js'), 'utf8');
  return new Function(src + '; return VIDEOS;')();
}

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const srv = await servidor();
  const base = `http://127.0.0.1:${srv.address().port}/video.html`;
  const browser = await chromium.launch();
  const lista = lerVideos().filter((v) => v.arquivo.includes(filtro));

  for (const v of lista) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(`${base}?video=${v.arquivo}&render=1`);
    await page.waitForFunction(() => document.documentElement.dataset.pronto === '1');
    const dur = await page.evaluate(() => window.DURACAO);
    const palco = await page.$('#palco');

    if (quadros) {
      const dir = path.join(SAIDA, 'quadros');
      fs.mkdirSync(dir, { recursive: true });
      for (const t of quadros) {
        await page.evaluate((t) => window.renderAt(t), t);
        await palco.screenshot({ path: path.join(dir, `${v.arquivo}-${String(t).replace('.', '_')}s.jpg`), type: 'jpeg', quality: 85 });
      }
      console.log(`${v.arquivo}: quadros ${quadros.join(', ')}`);
      await page.close();
      continue;
    }

    const total = Math.round(dur * FPS);
    const mp4 = path.join(SAIDA, `${v.arquivo}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
      '-map', '0:v', '-map', '1:a', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
      '-r', String(FPS), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fim = new Promise((ok, err) => ff.on('close', (c) => (c === 0 ? ok() : err(new Error('ffmpeg ' + c)))));

    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.renderAt(t), i / FPS);
      const buf = await palco.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
      if (i % 90 === 0) process.stdout.write(`\r${v.arquivo}: ${i}/${total}`);
    }
    ff.stdin.end();
    await fim;
    // capa (quadro de destaque) para usar como thumbnail
    await page.evaluate((t) => window.renderAt(t), v.capa || 3.6);
    await palco.screenshot({ path: path.join(SAIDA, `${v.arquivo}-capa.jpg`), type: 'jpeg', quality: 92 });
    console.log(`\r${v.arquivo}: ${total} quadros, ${dur}s → ${path.relative(process.cwd(), mp4)} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    await page.close();
  }
  await browser.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
