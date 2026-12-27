// Gera o PDF do organizador.  Uso: node cuidando-em-casa/organizador/gerar.cjs
// Com --previa DIR também salva cada página em PNG (em branco e preenchida com dados fictícios).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const paginas = require('./paginas.cjs');
const html = (ex) => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cuidando em Casa: Organizador Completo do Cuidado</title><link rel="stylesheet" href="estilo.css"></head><body>${paginas(ex).filter(Boolean).join('\n')}</body></html>`;
const previa = process.argv.includes('--previa') && process.argv[process.argv.indexOf('--previa') + 1];

(async () => {
  const b = await chromium.launch();
  let erros = 0;
  for (const ex of [false, true]) {
    if (ex && !previa) break;
    const tmp = path.join(__dirname, ex ? '.exemplo.html' : '.organizador.html');
    fs.writeFileSync(tmp, html(ex));
    const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    // confere se algo ficou cortado: conteúdo maior que a folha, que o bloco ou que a célula
    const cortes = await p.evaluate(() => [...document.querySelectorAll('.pg')].flatMap((s) => {
      const r = [], lim = s.querySelector('.pe')?.getBoundingClientRect().top ?? s.getBoundingClientRect().bottom, dir = s.getBoundingClientRect().right - 40;
      for (const e of s.querySelectorAll('.corpo *, .campos *')) { if (e.closest('svg')) continue; const q = e.getBoundingClientRect(); if (q.bottom > lim + 1 || q.right > dir) r.push(`${s.id}: passa da folha <${e.tagName}.${e.className}> ${(e.textContent || '').slice(0, 40)}`); }
      for (const e of s.querySelectorAll('.c, td, .c i')) if (e.scrollWidth > e.clientWidth + 2) r.push(`${s.id}: texto cortado "${e.textContent.slice(0, 50)}"`);
      for (const e of s.querySelectorAll('.corpo, .corpo > *, .cresce > *')) if (!e.matches('.c,.linha') && e.scrollHeight > e.clientHeight + 3) r.push(`${s.id}: conteúdo maior que o bloco (${e.scrollHeight - e.clientHeight}px) ${(e.textContent || '').trim().slice(0, 40)}`);
      return r;
    }));
    cortes.forEach((x) => console.log(ex ? '[exemplo]' : '[pdf]', x)); erros += cortes.length;
    if (!ex) await p.pdf({ path: path.join(__dirname, '..', 'Cuidando-em-Casa-Organizador.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    if (previa) { fs.mkdirSync(previa, { recursive: true }); for (const s of await p.$$('.pg')) await s.screenshot({ path: path.join(previa, `${ex ? 'ex' : 'pg'}-${(await s.getAttribute('id')).slice(1).padStart(2, '0')}.png`) }); }
    fs.unlinkSync(tmp); await p.close();
  }
  await b.close();
  console.log(erros ? `${erros} aviso(s) de corte` : 'PDF gerado, nenhum texto cortado');
})();
