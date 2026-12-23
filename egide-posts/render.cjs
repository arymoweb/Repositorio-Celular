// Gera os PNGs de cada arte de artes.html em png/<id>.png
// Uso: node render.cjs            (todas)
//      node render.cjs aparecida  (só as que têm "aparecida" no nome)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const filtro = process.argv[2] || '';
  const saida = path.join(__dirname, 'png');
  fs.mkdirSync(saida, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'artes.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await p.waitForTimeout(300);
  const ids = (await p.$$eval('.arte', (els) => els.map((e) => e.id))).filter((id) => id.includes(filtro));
  for (const id of ids) {
    await (await p.$('#' + id)).screenshot({ path: path.join(saida, id + '.png') });
    console.log('png/' + id + '.png');
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
