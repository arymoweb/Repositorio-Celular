// Servidor de teste local do Estúdio Égide (sem Cloudflare).
// Serve public/ e passa /api/* para o mesmo código do Worker. A "IA" aqui é falsa:
// devolve a própria foto da joia depois de 2 s, só para testar as telas.
//   node dev/servidor-teste.mjs        → http://localhost:8787   (senha: teste)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../src/index.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PORTA = Number(process.env.PORTA || 8787);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const IA_FALSA = {
  async run(modelo, { multipart }) {
    const form = await new Response(multipart.body, { headers: { 'content-type': multipart.contentType } }).formData();
    if (String(form.get('prompt')).includes('FALHAR')) throw new Error('3030: flagged by safety filter');
    await new Promise((ok) => setTimeout(ok, 2000));
    const ref = form.get('input_image_0');
    return { image: Buffer.from(await ref.arrayBuffer()).toString('base64') };
  },
};
const env = { AI: IA_FALSA, SENHA: process.env.SENHA ?? 'teste' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORTA}`);
  if (url.pathname.startsWith('/api/')) {
    const corpo = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise((ok) => { const p = []; req.on('data', (c) => p.push(c)); req.on('end', () => ok(Buffer.concat(p))); });
    const r = await worker.fetch(new Request(url, { method: req.method, headers: req.headers, body: corpo }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let p = path.join(RAIZ, decodeURIComponent(url.pathname));
  if (p.endsWith(path.sep)) p = path.join(p, 'index.html');
  if (!p.startsWith(RAIZ) || !fs.existsSync(p)) p = path.join(RAIZ, 'index.html');
  res.writeHead(200, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(PORTA, () => console.log(`Estúdio Égide (teste) em http://localhost:${PORTA}  ·  senha: ${env.SENHA || '(nenhuma)'}`));
