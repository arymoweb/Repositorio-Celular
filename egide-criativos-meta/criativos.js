// Motor dos criativos Meta Ads da Égide (versão 2).
// O vídeo da apresentadora fica SEMPRE inteiro, em tela cheia. Cada modelo muda só as camadas
// animadas por cima: gancho, legenda, etiquetas que seguem o pingente, selos e cartão de compra.
// Cada quadro é calculado pelo tempo t, então o render sai igual à prévia.
//   criativo.html?criativo=<arquivo>          prévia animada
//   criativo.html?criativo=<arquivo>&t=6.5    quadro parado
(function () {
  'use strict';
  const P = new URLSearchParams(location.search);
  const C = CRIATIVOS.find((c) => c.arquivo === P.get('criativo')) || CRIATIVOS[0];
  const palco = document.getElementById('palco');
  // 4:5 (Feed) é renderizado à parte: mesma cena 1080 × 1920, janela de 1350 px de altura e posições próprias
  const F45 = P.get('formato') === '4x5';
  const L = F45
    ? { off: 180, topo: 226, leg: 1290, cta: 1328, chips: 1366, legAteCta: true }
    : { off: 0, topo: 284, leg: 1290, cta: 1392, chips: 1384, legAteCta: false };
  if (F45) palco.style.height = '1350px';
  const mundo = document.createElement('div');
  mundo.className = 'camada';
  mundo.style.cssText = `height:1920px;transform:translateY(${-L.off}px)`;
  palco.appendChild(mundo);
  const ANIMS = [];
  const FX = [];
  const FONTE_DUR = 15.04, FONTE_FPS = 24, ULTIMO = 360;
  const DURACAO = 15.0;
  const T_CTA = 12.3;          // entrada do cartão de compra
  const T_TOQUE = 13.9;        // "toque" no botão
  const MINI = 'assets/miniaturas/';

  // ---------- utilidades ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const E = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    out5: (p) => 1 - Math.pow(1 - p, 5),
    in: (p) => p * p * p,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  };
  const ESTRELA = '<svg class="estrela" viewBox="-10 -10 20 20"><path d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z" fill="currentColor"/></svg>';
  const est = () => `<span class="est-i">${ESTRELA}</span>`;
  const ICONE = {
    estrela: '<svg viewBox="-12 -12 24 24"><path d="M0,-11 Q1.6,-1.6 11,0 Q1.6,1.6 0,11 Q-1.6,1.6 -11,0 Q-1.6,-1.6 0,-11Z" fill="currentColor"/></svg>',
    escudo: '<svg viewBox="0 0 24 24"><path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.3 7.5 10 4.3-1.7 7.5-5.4 7.5-10v-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.6 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    folha: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 19c3-4 6-7 10-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    presente: '<svg viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 9h19M12 9v11.5M12 9c-1.5-3.5-6-4.5-6-1.6C6 9 9 9 12 9c3 0 6 0 6-1.6 0-2.9-4.5-1.9-6 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  };

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  // animação de entrada (t, duração d) e saída (out, duração od)
  function anim(e, fx, t, d = 0.6, out = null, extra = {}) {
    ANIMS.push(Object.assign({ e, fx, t, d, out, od: 0.35 }, extra));
    return e;
  }
  function aplicar(a, t) {
    const s = a.e.style;
    if (t < a.t) { s.opacity = 0; s.visibility = 'hidden'; return; }
    const pi = clamp((t - a.t) / a.d);
    const po = a.out == null ? 0 : clamp((t - a.out) / a.od);
    if (po >= 1) { s.opacity = 0; s.visibility = 'hidden'; return; }
    s.visibility = 'visible';
    const ei = E.out5(pi), eo = E.in(po);
    const op = clamp(pi * 2.2) * (1 - eo);
    const dist = a.dist || 36;
    let tf = '', fl = '', cp = '';
    switch (a.fx) {
      case 'fade': break;
      case 'rise': tf = `translateY(${(1 - ei) * dist - eo * 16}px)`; fl = `blur(${(1 - ei) * 10 + eo * 6}px)`; break;
      case 'down': tf = `translateY(${-(1 - ei) * dist - eo * 16}px)`; break;
      case 'soft': tf = `translateY(${(1 - ei) * 16}px) scale(${0.94 + 0.06 * ei - eo * 0.03})`; break;
      case 'reveal': cp = `inset(-20px ${(1 - ei) * 100}% -20px -20px)`; tf = `translateX(${(1 - ei) * -18}px)`; break;
    }
    s.opacity = op.toFixed(3);
    if (!a.semTransform) s.transform = tf;
    s.filter = fl;
    s.clipPath = cp;
  }
  function bloco(pai, top, html, cls, fx, t, d, out, extra) {
    const e = h('div', 'bloco ' + (cls || ''), html);
    e.style.top = top + 'px';
    pai.appendChild(e);
    anim(e, fx || 'rise', t, d, out, extra);
    return e;
  }
  // 0 → 1 → 0 com entrada e saída suaves
  const janela = (t, t0, t1, din = 0.3, dout = 0.25) =>
    t < t0 || t >= t1 ? 0 : Math.min(E.out(clamp((t - t0) / din)), 1 - E.in(clamp((t - (t1 - dout)) / dout)));

  // posição do pingente no tempo t (x, y no topo do corpo da pomba; w = largura aproximada da pomba)
  function pomba(t) {
    const L = POMBA;
    let r;
    if (t <= L[0][0]) r = L[0];
    else {
      r = L[L.length - 1];
      for (let i = 1; i < L.length; i++) {
        if (t <= L[i][0]) {
          const a = L[i - 1], b = L[i], p = (t - a[0]) / (b[0] - a[0]);
          r = [t, lerp(a[1], b[1], p), lerp(a[2], b[2], p), lerp(a[3], b[3], p)];
          break;
        }
      }
    }
    const z = camera(t);
    return { x: 540 + (r[1] - 540) * z.zoom, y: 960 + (r[2] - 960) * z.zoom, w: 560 * r[3] * z.zoom };
  }

  // ---------- vídeo em tela cheia ----------
  const cvV = h('canvas', 'cheio');
  cvV.width = 1080; cvV.height = 1920;
  mundo.appendChild(cvV);
  const vctx = cvV.getContext('2d');
  const cache = new Map();
  function carregar(i) {
    if (cache.has(i)) return cache.get(i);
    const img = new Image();
    img.src = `quadros-fonte/${String(i).padStart(4, '0')}.jpg`;
    const p = img.decode().then(() => img);
    cache.set(i, p);
    if (cache.size > 16) cache.delete(cache.keys().next().value);
    return p;
  }
  const idx = (t) => Math.max(0, Math.min(ULTIMO, Math.floor(clamp(t, 0, FONTE_DUR) * FONTE_FPS + 1e-6)));
  // aproximação lenta e contínua (3% em 15 s): a mulher continua inteira no quadro
  const camera = (t) => ({ zoom: 1 + 0.03 * clamp(t / DURACAO) });
  function desenharVideo(t, img) {
    const z = camera(t).zoom, sw = 1080 / z, sh = 1920 / z;
    vctx.save();
    vctx.filter = 'contrast(1.05) saturate(1.06)';
    vctx.drawImage(img, (1080 - sw) / 2, (1920 - sh) / 2, sw, sh, 0, 0, 1080, 1920);
    vctx.restore();
  }

  // ---------- tratamento por cima do vídeo ----------
  function tratamento(topoForte) {
    const topo = h('div', 'scrim-topo');
    [topo, h('div', 'scrim-base'), h('div', 'vinheta'), h('div', 'grao')].forEach((e) => mundo.appendChild(e));
    FX.push((t) => {
      const f = Math.max(0, ...topoForte.map(([a, b]) => janela(t, a, b, 0.4, 0.4)));
      topo.style.opacity = (0.35 + 0.65 * f).toFixed(3);
    });
  }
  const camadaOv = () => { const c = h('div', 'camada'); mundo.appendChild(c); return c; };

  // gancho no topo: sobrelinha + título
  function gancho(pai, k, titulo, t0, t1) {
    const g = h('div', 'gancho', `<div class="k">${k}</div><div class="t">${titulo}</div>`);
    g.style.top = L.topo + 'px';
    pai.appendChild(g);
    anim(g.querySelector('.k'), 'fade', t0, 0.5, t1, { od: 0.3 });
    anim(g.querySelector('.t'), 'rise', t0 + 0.12, 0.7, t1, { od: 0.3 });
    return g;
  }
  function marcaTopo(pai, t0) {
    const m = h('div', 'marca-topo', '<img src="../egide-marca/egide-logo-horizontal-clara.png" alt="Égide">');
    m.style.top = L.topo + 'px';
    pai.appendChild(m);
    anim(m, 'rise', t0, 0.7);
    return m;
  }

  // legenda palavra a palavra
  // pausa: [ini, fim] em que a legenda some (para não disputar espaço com rótulos)
  function legenda(pai, pausa) {
    const box = h('div', 'legenda pro');
    box.style.top = L.leg + 'px';
    pai.appendChild(box);
    const grupos = LEGENDA.grupos.map((g) => {
      const el = h('div', 'grupo');
      const ws = g.map((i) => {
        const [p, ini, fim] = PALAVRAS[i];
        const s = h('span', 'w' + (LEGENDA.destaque.includes(i) ? ' dest' : ''), LEGENDA.troca[i] || p);
        el.appendChild(s);
        return { s, ini, fim };
      });
      box.appendChild(el);
      return { el, ws, ini: ws[0].ini, ultimo: ws[ws.length - 1].fim };
    });
    grupos.forEach((g, i) => {
      const prox = grupos[i + 1];
      g.fim = !prox ? DURACAO + 1 : prox.ini - g.ultimo < 0.6 ? prox.ini - 0.01 : g.ultimo + 0.45;
      if (L.legAteCta) g.fim = Math.min(g.fim, T_CTA);
    });
    FX.push((t) => {
      for (const g of grupos) {
        const vis = t >= g.ini - 0.05 && t < g.fim && !(pausa && t >= pausa[0] && t < pausa[1]);
        g.el.classList.toggle('vis', vis);
        if (!vis) continue;
        const p = E.out(clamp((t - g.ini + 0.05) / 0.22));
        g.el.style.transform = `translateY(${(1 - p) * 12}px)`;
        g.el.style.opacity = p.toFixed(2);
        for (const w of g.ws) {
          const q = E.out(clamp((t - w.ini + 0.04) / 0.16));
          w.s.style.opacity = (0.32 + 0.68 * q).toFixed(2);
          w.s.style.transform = `translateY(${(1 - q) * 6}px)`;
        }
      }
    });
    return box;
  }

  // ponto + anel pulsando + fio até o cartão
  function conector(pai) {
    const fio = h('div', 'fio'), anel = h('div', 'anel'), pt = h('div', 'ponto-alvo');
    [fio, anel, pt].forEach((e) => pai.appendChild(e));
    return (t, a, ax, ay, bx, by, desenho) => {
      pt.style.cssText = `left:${ax}px;top:${ay}px;opacity:${a};transform:scale(${0.4 + 0.6 * E.out(clamp(desenho * 3))})`;
      const ph = (t * 1.1) % 1;
      anel.style.cssText = `left:${ax}px;top:${ay}px;opacity:${a * (1 - ph)};transform:scale(${1 + ph * 1.6})`;
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      fio.style.cssText = `left:${ax}px;top:${ay - 1}px;width:${len * E.out(clamp(desenho))}px;opacity:${a};transform:rotate(${Math.atan2(dy, dx)}rad)`;
    };
  }
  // cartão de compra no fim, com o "toque" no botão
  function cartaoCompra(pai, html, cls, top) {
    const c = h('div', 'cta vidro ' + (cls || ''), html);
    c.style.top = top + 'px';
    pai.appendChild(c);
    anim(c, 'soft', T_CTA, 0.6);
    const bt = c.querySelector('.bt');
    const toque = h('div', 'toque');
    pai.appendChild(toque);
    FX.push((t) => {
      const p = clamp((t - T_TOQUE) / 0.55);
      const aperta = t >= T_TOQUE - 0.08 && t < T_TOQUE + 0.25 ? Math.sin(clamp((t - T_TOQUE + 0.08) / 0.33) * Math.PI) : 0;
      if (bt) bt.style.transform = `scale(${1 - 0.05 * aperta})`;
      if (!bt || t < T_TOQUE || p >= 1) { toque.style.opacity = 0; return; }
      const r = bt.getBoundingClientRect(), pr = mundo.getBoundingClientRect();
      toque.style.cssText = `left:${r.left - pr.left + r.width * 0.55}px;top:${r.top - pr.top + r.height * 0.55}px;opacity:${0.65 * (1 - p)};transform:scale(${0.3 + 1.5 * E.out(p)})`;
    });
    return c;
  }
  const mini = (img, alt) => `<div class="mini"><img src="${img}" alt="${alt || ''}"></div>`;

  // ======================================================
  //  MODELOS (o vídeo é o mesmo; muda só o que vai por cima)
  // ======================================================
  const MODELOS = {
    // 1 · Produto em destaque: gancho POV, etiqueta de compra que segue o pingente e barra de compra no fim.
    etiqueta() {
      tratamento([[0, 4.9], [11.8, 99]]);
      const ov = camadaOv();
      gancho(ov, `${est()}Égide · Joias de fé${est()}`, 'POV: você achou o<br><i>presente perfeito</i>', 0.15, 4.6);
      const tag = h('div', 'abs etiqueta vidro', `${mini(MINI + 'colar-espirito-santo-asas-abertas.png')}
        <div><div class="n">${PRODUTO.nome}</div><div class="p">${PRODUTO.preco}</div><div class="v">Ver produto ›</div></div>`);
      const liga = conector(ov);
      ov.appendChild(tag);
      const T0 = 6.1, T1 = 10.9;
      FX.push((t) => {
        const a = janela(t, T0, T1, 0.35, 0.3);
        const d = pomba(t), tw = tag.offsetWidth, th = tag.offsetHeight;
        const x = clamp(d.x + 0.3 * d.w, 70, 1010 - tw), base = d.y - 0.3 * d.w - 30, y = base - th;
        const ent = clamp((t - T0 - 0.25) / 0.6);
        tag.style.cssText += `;left:${x}px;top:${y}px;opacity:${a * clamp(ent * 2)};transform:translateY(${(1 - E.out5(ent)) * 16}px) scale(${0.94 + 0.06 * E.out5(ent)})`;
        liga(t, a, d.x + 0.06 * d.w, d.y + 0.02 * d.w, x + 34, base, (t - T0) / 0.45);
      });
      legenda(ov);
      cartaoCompra(ov, `${mini(MINI + 'colar-espirito-santo-asas-abertas.png')}
        <div class="txt"><div class="l1">${PRODUTO.nome}</div><div class="l2"><b>${PRODUTO.preco}</b> · ${PRODUTO.detalhe.toLowerCase()}</div></div>
        <div class="bt">Comprar</div>`, '', L.cta);
    },

    // 2 · Oferta de Natal: faixa vinho com o brinde, preço preso ao pingente e cartão com cupom no fim.
    oferta() {
      tratamento([[0, 4.9], [11.7, 99]]);
      const ov = camadaOv();
      const faixa = (t0, t1) => {
        const f = h('div', 'faixa', `<div class="brilho"></div>
          <div class="k">${est()}Natal Égide · só até ${OFERTA.prazo.replace('até ', '')}${est()}</div>
          <div class="t">Brinco de brinde <i>acima de R$ 100</i></div>`);
        f.style.top = L.topo + 'px';
        ov.appendChild(f);
        anim(f, 'down', t0, 0.6, t1, { od: 0.3, dist: 40 });
        const b = f.querySelector('.brilho');
        FX.push((t) => { b.style.backgroundPosition = `${110 - ((t * 40) % 220)}% 0`; });
      };
      faixa(0.15, 4.75);
      faixa(11.75, null);
      const card = h('div', 'abs cartao-preco vidro', `<div class="n">${PRODUTO.nome}</div><div class="p">${PRODUTO.preco}</div><div class="d">${PRODUTO.detalhe}</div>`);
      const pil = h('div', 'abs pilula-ouro', '🎁 + brinco de brinde');
      const liga = conector(ov);
      ov.appendChild(card); ov.appendChild(pil);
      const T0 = 6.1, T1 = 10.95, TB = 8.2;
      FX.push((t) => {
        const a = janela(t, T0, T1, 0.35, 0.3);
        const d = pomba(t), cw = card.offsetWidth, ch = card.offsetHeight;
        const x = clamp(d.x - 0.3 * d.w - cw, 70, 1010 - cw), base = d.y - 0.24 * d.w - 30, y = base - ch;
        const ent = clamp((t - T0 - 0.25) / 0.6);
        card.style.cssText += `;left:${x}px;top:${y}px;opacity:${a * clamp(ent * 2)};transform:translateY(${(1 - E.out5(ent)) * 16}px) scale(${0.94 + 0.06 * E.out5(ent)})`;
        liga(t, a, d.x - 0.06 * d.w, d.y + 0.02 * d.w, x + cw - 34, base, (t - T0) / 0.45);
        const eb = clamp((t - TB) / 0.5);
        pil.style.cssText += `;left:${x}px;top:${y - 78}px;opacity:${a * clamp(eb * 2)};transform:translateY(${(1 - E.out5(eb)) * 14}px)`;
      });
      legenda(ov);
      cartaoCompra(ov, `<div class="mini" style="font-size:58px">🎁</div>
        <div class="txt"><div class="l1">Brinco de brinde</div><div class="l2">nas compras acima de <b>R$ 100</b><br>+ 10% OFF na 1ª compra: <b>${OFERTA.cupom}</b></div></div>
        <div class="bt">Comprar</div>`, '', L.cta);
    },

    // 3 · Detalhes da joia: três rótulos com fio dourado presos ao pingente e vitrine de outras joias no fim.
    detalhes() {
      tratamento([[0, 4.9], [11.8, 99]]);
      const ov = camadaOv();
      gancho(ov, `${est()}Égide · Joias de fé${est()}`, 'Cada detalhe<br><i>tem um significado</i>', 0.15, 4.6);
      const DET = [
        { txt: 'Banho de ouro 24k', t: 6.2, ax: -0.28, ay: 0.06, lado: 'esq', sobe: 0.34 },
        { txt: 'Zircônias cravejadas', t: 6.9, ax: 0.28, ay: 0.02, lado: 'dir', sobe: 0.5 },
        { txt: 'Pomba do Espírito Santo', t: 7.6, ax: 0, ay: 0.36, lado: 'baixo', sobe: 0 },
      ];
      const T1 = 10.9;
      DET.forEach((dd) => {
        const r = h('div', 'rotulo vidro', `<b></b>${dd.txt}`);
        const liga = conector(ov);
        ov.appendChild(r);
        FX.push((t) => {
          const a = janela(t, dd.t, T1, 0.35, 0.3);
          const d = pomba(t), rw = r.offsetWidth, rh = r.offsetHeight;
          const ax = d.x + dd.ax * d.w, ay = d.y + dd.ay * d.w;
          let x, y, bx, by;
          if (dd.lado === 'esq') { x = clamp(ax - 70 - rw, 70, 1010 - rw); y = ay - dd.sobe * d.w - rh - 20; bx = x + rw - 26; by = y + rh; }
          else if (dd.lado === 'dir') { x = clamp(ax + 70, 70, 1010 - rw); y = ay - dd.sobe * d.w - rh - 20; bx = x + 26; by = y + rh; }
          else { x = clamp(ax - rw / 2, 70, 1010 - rw); y = Math.min(ay + 0.1 * d.w + 34, L.leg + 10); bx = ax; by = y; }
          const ent = clamp((t - dd.t - 0.25) / 0.55);
          r.style.cssText += `;left:${x}px;top:${y}px;opacity:${a * clamp(ent * 2)};transform:translateY(${(1 - E.out5(ent)) * 14}px)`;
          liga(t, a, ax, ay, bx, by, (t - dd.t) / 0.45);
        });
      });
      legenda(ov, [6.15, 10.95]);
      const minis = ['colar-espirito-santo-asas-abertas', 'colar-fe-cravejado-zirconia', 'colar-medalha-sao-miguel-arcanjo', 'colar-cruz-cravejada-prata-925']
        .map((n) => mini(MINI + n + '.png')).join('');
      cartaoCompra(ov, `<div class="l1">+ de 40 joias de fé no site</div><div class="linha">${minis}<div class="bt">Ver todas</div></div>`, 'coluna', L.cta - 24);
    },

    // 4 · Presente com significado: título de Natal, selos de confiança e caixinha Égide no fim.
    presente() {
      tratamento([[0, 4.9], [11.8, 99]]);
      const ov = camadaOv();
      gancho(ov, `${est()}Natal Égide${est()}`, 'O presente de Natal<br><i>que fala de fé</i>', 0.15, 4.6);
      const selos = h('div', 'selos');
      selos.style.top = L.chips + 'px';
      [['estrela', 'Banho de<br>ouro 24k'], ['escudo', 'Garantia<br>de 2 anos'], ['folha', 'Anti-<br>alérgica'], ['presente', 'Caixinha<br>de presente']].forEach(([ic, s], i) => {
        const el = h('div', 'selo vidro', `${ICONE[ic]}<span>${s}</span>`);
        selos.appendChild(el);
        anim(el, 'soft', 5.4 + i * 0.55, 0.55, 11.9, { od: 0.3 });
      });
      ov.appendChild(selos);
      legenda(ov);
      cartaoCompra(ov, `<div class="foto"><img src="../egide-sorteio-natal/assets/marca/caixinha-egide.jpg" alt=""></div>
        <div class="txt"><div class="l1">Chega pronta para presentear</div><div class="l2">na caixinha Égide · <b>brinco de brinde</b> acima de R$ 100</div></div>
        <div class="bt">Comprar</div>`, '', L.cta);
    },
  };

  MODELOS[C.modelo]();
  // linha opcional de aviso (config.js: AVISO_IA = '' para não mostrar)
  if (typeof AVISO_IA !== 'undefined' && AVISO_IA) {
    const av = bloco(mundo, L.off + (F45 ? 1300 : 1840), AVISO_IA, '', 'fade', 0, 0.01);
    av.style.cssText += ';font-size:20px;color:rgba(255,255,255,.7)';
  }

  async function renderAt(t) {
    const img = await carregar(idx(Math.min(t, FONTE_DUR - 0.001)));
    desenharVideo(t, img);
    for (const a of ANIMS) aplicar(a, t);
    for (const f of FX) f(t);
  }
  window.CRIATIVO = C;
  window.DURACAO = DURACAO;
  window.renderAt = renderAt;

  Promise.all([document.fonts.ready, carregar(0), ...[...document.images].map((i) => i.decode().catch(() => {}))]).then(async () => {
    document.documentElement.dataset.pronto = '1';
    if (P.has('render')) { document.body.classList.add('render'); await renderAt(0); return; }
    if (P.has('t')) { await renderAt(parseFloat(P.get('t'))); return; }
    const ini = performance.now();
    const loop = async (agora) => { await renderAt(((agora - ini) / 1000) % (DURACAO + 0.5)); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
})();
