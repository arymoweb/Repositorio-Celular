const fs = require('fs'); const { chromium } = require('playwright');
// Gera o ícone da caixinha (só o símbolo, sem o nome):
//   node ferramentas/icone.cjs assets/marca/egide-logo-caixinha.svg assets/marca/egide-icone.svg
const src = process.argv[2], dst = process.argv[3];
(async () => {
  let svg = fs.readFileSync(src, 'utf8');
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(svg);
  const box = await p.evaluate(() => {
    const s = document.querySelector('svg');
    ['palavra', 'tagline'].forEach((id) => s.getElementById ? null : null);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of ['icone']) {
      const g = document.getElementById(id); if (!g) continue;
      const r = g.getBBox(); const m = g.getCTM();
      const pts = [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].map(([x, y]) => {
        const pt = s.createSVGPoint(); pt.x = x; pt.y = y; return pt.matrixTransform(m).matrixTransform(s.getScreenCTM().inverse());
      });
      for (const q of pts) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
    }
    return [x0, y0, x1 - x0, y1 - y0];
  });
  await b.close();
  svg = svg.replace(/<g id="(palavra|tagline|faisca)"[\s\S]*?<\/g>(?=\s*(<g id=|<\/svg>))/g, '');
  const pad = box[2] * 0.03;
  svg = svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, `viewBox="${(box[0] - pad).toFixed(2)} ${(box[1] - pad).toFixed(2)} ${(box[2] + 2 * pad).toFixed(2)} ${(box[3] + 2 * pad).toFixed(2)}" width="${Math.round(box[2])}" height="${Math.round(box[3])}"`);
  fs.writeFileSync(dst, svg);
  console.log(box, svg.length, /id="palavra"/.test(svg));
})();
