// Gera os criativos Meta Ads da Égide a partir do vídeo UGC.
// Saída por criativo: 9:16 (1080 × 1920, Reels/Stories), 4:5 (1080 × 1350, Feed, com layout próprio) e uma capa.
// Precisa de Node.js, Playwright (Chromium) e ffmpeg.
//
//   node egide-criativos-meta/render.cjs                        os 4 criativos
//   node egide-criativos-meta/render.cjs oferta                 só os que contêm "oferta" no nome
//   node egide-criativos-meta/render.cjs --quadros 1,6.5,9 m1   só imagens de conferência (acrescente --45 para o 4:5)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');

const PASTA = __dirname;
const RAIZ = path.dirname(PASTA); // o servidor serve o repositório inteiro (fontes e joias vêm de egide-sorteio-natal)
const SAIDA = path.join(PASTA, 'videos');
const FONTE = path.join(PASTA, 'fonte', 'ugc-colar-pentecostes.mp4');
const QUADROS = path.join(PASTA, 'quadros-fonte');
const FPS = 30;

const args = process.argv.slice(2);
let quadros = null;
const qi = args.indexOf('--quadros');
if (qi >= 0) { quadros = args[qi + 1].split(',').map(Number); args.splice(qi, 2); }
const so45 = args.includes('--45');
if (so45) args.splice(args.indexOf('--45'), 1);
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

function ffmpeg(a) {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg falhou: ' + a.join(' '));
}

// quadros do vídeo original em 1080 × 1920 (não vão para o git: são recriados aqui)
function prepararQuadros() {
  if (fs.existsSync(path.join(QUADROS, '0360.jpg'))) return;
  console.log('Extraindo quadros do vídeo original…');
  fs.mkdirSync(QUADROS, { recursive: true });
  ffmpeg(['-i', FONTE, '-vf', 'scale=1080:1920:flags=lanczos,unsharp=5:5:0.6', '-q:v', '2', '-start_number', '0', path.join(QUADROS, '%04d.jpg')]);
}

function lerCriativos() {
  const src = fs.readFileSync(path.join(PASTA, 'config.js'), 'utf8');
  return new Function(src + '; return CRIATIVOS;')();
}

(async () => {
  prepararQuadros();
  fs.mkdirSync(SAIDA, { recursive: true });
  const srv = await servidor();
  const base = `http://127.0.0.1:${srv.address().port}/${path.basename(PASTA)}/criativo.html`;
  const browser = await chromium.launch();
  const lista = lerCriativos().filter((c) => c.arquivo.includes(filtro));

  for (const c of lista) {
    for (const fmt of quadros ? [so45 ? '4x5' : '9x16'] : ['9x16', '4x5']) {
      const alt = fmt === '4x5' ? 1350 : 1920;
      const page = await browser.newPage({ viewport: { width: 1080, height: alt }, deviceScaleFactor: 1 });
      page.on('pageerror', (e) => console.error(`[${c.arquivo}] erro na página:`, e.message));
      await page.goto(`${base}?criativo=${c.arquivo}&formato=${fmt}&render=1`);
      await page.waitForFunction(() => document.documentElement.dataset.pronto === '1');
      const dur = await page.evaluate(() => window.DURACAO);
      const palco = await page.$('#palco');

      if (quadros) {
        const dir = path.join(SAIDA, 'quadros');
        fs.mkdirSync(dir, { recursive: true });
        for (const t of quadros) {
          await page.evaluate((t) => window.renderAt(t), t);
          await palco.screenshot({ path: path.join(dir, `${c.arquivo}-${fmt}-${String(t).replace('.', '_')}s.jpg`), type: 'jpeg', quality: 85 });
        }
        console.log(`${c.arquivo} ${fmt}: quadros ${quadros.join(', ')}`);
        await page.close();
        continue;
      }

      const total = Math.round(dur * FPS);
      const mp4 = path.join(SAIDA, `${c.arquivo}-${fmt}.mp4`);
      // vídeo vem do navegador; o áudio (voz original) vem do arquivo-fonte
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-i', FONTE,
        '-map', '0:v', '-map', '1:a', '-af', 'apad,afade=t=out:st=' + (dur - 0.3).toFixed(2) + ':d=0.3', '-t', dur.toFixed(3),
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
        '-r', String(FPS), '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fim = new Promise((ok, err) => ff.on('close', (k) => (k === 0 ? ok() : err(new Error('ffmpeg ' + k)))));

      const t0 = Date.now();
      for (let i = 0; i < total; i++) {
        await page.evaluate((t) => window.renderAt(t), i / FPS);
        const buf = await palco.screenshot({ type: 'jpeg', quality: 95 });
        if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
        if (i % 90 === 0) process.stdout.write(`\r${c.arquivo} ${fmt}: ${i}/${total}`);
      }
      ff.stdin.end();
      await fim;

      if (fmt === '9x16') {
        // capa (quadro de destaque) para usar como thumbnail
        await page.evaluate((t) => window.renderAt(t), c.capa || 6.5);
        await palco.screenshot({ path: path.join(SAIDA, `${c.arquivo}-capa.jpg`), type: 'jpeg', quality: 92 });
      }
      console.log(`\r${c.arquivo} ${fmt}: ${total} quadros, ${dur}s → ${path.relative(process.cwd(), mp4)} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
      await page.close();
    }
  }
  await browser.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
