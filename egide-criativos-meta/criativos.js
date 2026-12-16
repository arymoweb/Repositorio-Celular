// Motor dos criativos Meta Ads da Égide.
// Desenha o vídeo UGC quadro a quadro num canvas e monta por cima legendas,
// etiquetas, ofertas e cartão final. Cada quadro é calculado pelo tempo t,
// então o render sai igual à prévia.
//   criativo.html?criativo=<arquivo>          prévia animada
//   criativo.html?criativo=<arquivo>&t=6.5    quadro parado
(function () {
  'use strict';
  const P = new URLSearchParams(location.search);
  const C = CRIATIVOS.find((c) => c.arquivo === P.get('criativo')) || CRIATIVOS[0];
  const palco = document.getElementById('palco');
  const ANIMS = [];
  const FX = [];
  const FONTE_DUR = 15.04, FONTE_FPS = 24, ULTIMO = 360;

  // ---------- utilidades ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const E = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    back: (p) => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  };
  const ESTRELA = '<svg class="estrela" viewBox="-10 -10 20 20"><path d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z" fill="currentColor"/></svg>';
  const est = () => `<span class="est-i">${ESTRELA}</span>`;
  const SETA = '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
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
    const ei = E.out(pi), eo = E.in(po);
    let op = ei * (1 - eo), tf = '', fl = '';
    const dist = a.dist || 50;
    switch (a.fx) {
      case 'fade': break;
      case 'up': tf = `translateY(${(1 - ei) * dist - eo * 30}px)`; break;
      case 'down': tf = `translateY(${-(1 - ei) * dist - eo * 30}px)`; break;
      case 'left': tf = `translateX(${-(1 - ei) * 120}px)`; break;
      case 'blur':
        tf = `translateY(${(1 - ei) * 30 - eo * 24}px) scale(${1 + (1 - ei) * 0.05})`;
        fl = `blur(${(1 - ei) * 16 + eo * 10}px)`; break;
      case 'zoom': tf = `scale(${0.86 + 0.14 * ei + eo * 0.06})`; break;
      case 'pop': {
        const b = E.back(pi);
        op = clamp(pi * 4) * (1 - eo);
        tf = `scale(${Math.max(0, 0.35 + 0.65 * b - eo * 0.2)}) rotate(${(a.rot || 0) * (1 - pi)}deg)`; break;
      }
    }
    s.opacity = op.toFixed(3);
    if (!a.semTransform) s.transform = tf;
    s.filter = fl;
  }
  function bloco(pai, top, html, cls, fx, t, d, out, extra) {
    const e = h('div', 'bloco ' + (cls || ''), html);
    e.style.top = top + 'px';
    pai.appendChild(e);
    anim(e, fx || 'up', t, d, out, extra);
    return e;
  }
  // posição do pingente no tempo t (interpolada)
  function pomba(t) {
    const L = POMBA;
    if (t <= L[0][0]) return { x: L[0][1], y: L[0][2], s: L[0][3] };
    for (let i = 1; i < L.length; i++) {
      if (t <= L[i][0]) {
        const a = L[i - 1], b = L[i], p = (t - a[0]) / (b[0] - a[0]);
        return { x: lerp(a[1], b[1], p), y: lerp(a[2], b[2], p), s: lerp(a[3], b[3], p) };
      }
    }
    const z = L[L.length - 1];
    return { x: z[1], y: z[2], s: z[3] };
  }
  // zoom rápido ("punch in") que volta ao normal
  const punch = (t, t0, amp, dur) => (t >= t0 && t < t0 + dur ? amp * (1 - E.out((t - t0) / dur)) : 0);

  // ---------- vídeo ----------
  const cvV = h('canvas', 'cheio');
  cvV.width = 1080; cvV.height = 1920;
  palco.appendChild(cvV);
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

  // desenha o quadro cobrindo o retângulo de destino (zoom e centro em fração do quadro)
  function cobrir(ctx, img, x, y, w, hh, cam) {
    const A = w / hh;
    let sw, sh;
    if (1080 / 1920 > A) { sh = 1920; sw = sh * A; } else { sw = 1080; sh = sw / A; }
    sw /= cam.zoom; sh /= cam.zoom;
    const sx = clamp(cam.fx * 1080 - sw / 2, 0, 1080 - sw);
    const sy = clamp(cam.fy * 1920 - sh / 2, 0, 1920 - sh);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, hh);
  }
  let desenharVideo = (t, img, cam) => {
    vctx.save();
    vctx.clearRect(0, 0, 1080, 1920);
    if (t >= FONTE_DUR) {
      // cartão final: último quadro congelado e desfocado
      vctx.filter = 'blur(22px) brightness(0.55)';
      cobrir(vctx, img, -40, -40, 1160, 2000, { zoom: 1, fx: 0.5, fy: 0.5 });
      vctx.filter = 'none';
    } else {
      cobrir(vctx, img, 0, 0, 1080, 1920, cam);
    }
    vctx.restore();
  };
  let camera = () => ({ zoom: 1, fx: 0.5, fy: 0.5 });

  // ---------- fundo da marca (brilhos e moldura) ----------
  function fundoMarca(pai, { moldura = true } = {}) {
    const el = h('div', 'camada fundo-marca');
    const cv = h('canvas', 'cheio');
    cv.width = 1080; cv.height = 1920;
    el.appendChild(cv);
    el.appendChild(h('div', 'grao'));
    pai.appendChild(el);
    const ctx = cv.getContext('2d');
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const BOKEH = Array.from({ length: 22 }, () => ({ x: rnd() * 1080, y: rnd() * 1920, r: 26 + rnd() * 80, a: 0.05 + rnd() * 0.1, sp: 0.3 + rnd() * 0.6, ph: rnd() * 6.3, vy: 8 + rnd() * 22 }));
    const ESTR = Array.from({ length: 30 }, (_, i) => {
      const lado = i % 3;
      return { x: lado === 0 ? 70 + rnd() * 80 : lado === 1 ? 930 + rnd() * 80 : 90 + rnd() * 900, y: lado === 2 ? 1600 + rnd() * 250 : 90 + rnd() * 1760, s: 5 + rnd() * 10, ph: rnd() * 6.3, f: 0.7 + rnd() * 1.5 };
    });
    const estrela = (x, y, r, cor) => {
      const k = 0.15;
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor; ctx.beginPath();
      ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * k, -r * k, r, 0); ctx.quadraticCurveTo(r * k, r * k, 0, r);
      ctx.quadraticCurveTo(-r * k, r * k, -r, 0); ctx.quadraticCurveTo(-r * k, -r * k, 0, -r); ctx.fill(); ctx.restore();
    };
    const mold = (ins, R, gap, cor, lw) => {
      const x0 = ins, y0 = ins, x1 = 1080 - ins, y1 = 1920 - ins, cx = 540;
      ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath();
      ctx.moveTo(cx + gap, y0); ctx.arcTo(x1, y0, x1, y0 + R, R); ctx.arcTo(x1, y1, x1 - R, y1, R); ctx.lineTo(cx + gap, y1);
      ctx.moveTo(cx - gap, y1); ctx.arcTo(x0, y1, x0, y1 - R, R); ctx.arcTo(x0, y0, x0 + R, y0, R); ctx.lineTo(cx - gap, y0);
      ctx.stroke();
    };
    FX.push((t) => {
      if (el.style.visibility === 'hidden' || getComputedStyle(el).opacity === '0') return;
      ctx.clearRect(0, 0, 1080, 1920);
      for (const b of BOKEH) {
        const y = (((b.y - b.vy * t) % 2100) + 2100) % 2100 - 90;
        const x = b.x + Math.sin(t * b.sp + b.ph) * 24;
        const al = b.a * (0.65 + 0.35 * Math.sin(t * b.sp * 2 + b.ph));
        const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
        g.addColorStop(0, `rgba(241,212,154,${al})`); g.addColorStop(0.55, `rgba(217,180,103,${al * 0.45})`); g.addColorStop(1, 'rgba(217,180,103,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.3); ctx.fill();
      }
      for (const s of ESTR) {
        const tw = Math.pow(Math.max(0, Math.sin(t * s.f + s.ph)), 5);
        if (tw > 0.02) estrela(s.x, s.y, s.s * (0.45 + 0.75 * tw), `rgba(246,223,166,${(0.8 * tw).toFixed(3)})`);
      }
      if (moldura) {
        mold(34, 34, 30, 'rgba(217,180,103,0.34)', 1.6);
        mold(45, 26, 30, 'rgba(217,180,103,0.13)', 1);
        estrela(540, 34, 15, 'rgba(233,196,122,0.95)');
        estrela(540, 1886, 15, 'rgba(233,196,122,0.95)');
      }
    });
    return el;
  }

  // ---------- arco com joia ----------
  let uid = 0;
  function arco(pai, { top, w, hgt, joias, trocas, ini, fim }) {
    const id = ++uid, r = w / 2;
    const a = h('div', 'arco');
    Object.assign(a.style, { top: top + 'px', width: w + 'px', height: hgt + 'px', marginLeft: -r + 'px' });
    a.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:${r}px ${r}px 0 0;overflow:hidden;background:radial-gradient(70% 55% at 50% 50%, #27497f 0%, #162d52 50%, #0c1829 100%)">
        <div class="raios" style="position:absolute;left:50%;top:50%;width:${hgt * 1.6}px;height:${hgt * 1.6}px;margin:${-hgt * 0.8}px 0 0 ${-hgt * 0.8}px;opacity:.55;
          background:repeating-conic-gradient(from 0deg, rgba(241,212,154,.10) 0deg 4deg, transparent 4deg 18deg);
          -webkit-mask-image:radial-gradient(closest-side,#000 20%,transparent 85%);mask-image:radial-gradient(closest-side,#000 20%,transparent 85%)"></div>
        <div style="position:absolute;left:50%;top:55%;width:120%;height:80%;transform:translate(-50%,-50%);background:radial-gradient(closest-side, rgba(233,196,122,.3), rgba(233,196,122,.08) 55%, transparent 75%)"></div>
      </div>
      <svg viewBox="0 0 ${w} ${hgt}"><defs><linearGradient id="ga${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6dfa6"/><stop offset=".35" stop-color="#d9b467"/><stop offset=".7" stop-color="#a8792f"/><stop offset="1" stop-color="#7a5619"/></linearGradient></defs>
        <path d="M1.5,${hgt - 1.5} L1.5,${r} A${r - 1.5},${r - 1.5} 0 0 1 ${w - 1.5},${r} L${w - 1.5},${hgt - 1.5} Z" fill="none" stroke="url(#ga${id})" stroke-width="3.5"/>
        <path d="M16,${hgt - 16} L16,${r} A${r - 16},${r - 16} 0 0 1 ${w - 16},${r} L${w - 16},${hgt - 16} Z" fill="none" stroke="rgba(217,180,103,.28)" stroke-width="1.5"/>
        <circle cx="${r}" cy="-23" r="21" fill="none" stroke="url(#ga${id})" stroke-width="7"/></svg>`;
    pai.appendChild(a);
    const raios = a.querySelector('.raios');
    FX.push((t) => { raios.style.transform = `rotate(${t * 6}deg)`; });
    joias.forEach((jo, i) => {
      const bw = w * 0.8, bh = hgt * 0.8;
      const box = h('div', 'joia-box');
      Object.assign(box.style, { width: bw + 'px', height: bh + 'px', left: (w - bw) / 2 + 'px', bottom: hgt * 0.07 + 'px' });
      if (jo.corrente) box.style.webkitMaskImage = box.style.maskImage = 'linear-gradient(to bottom, transparent 0%, #000 28%)';
      const inn = h('div', '', `<img src="${jo.img}">`);
      Object.assign(inn.style, { position: 'absolute', inset: 0 });
      box.appendChild(inn);
      a.appendChild(box);
      const t0 = trocas ? trocas[i] : ini;
      const t1 = trocas && trocas[i + 1] != null ? trocas[i + 1] - 0.08 : fim;
      anim(box, 'zoom', t0, trocas && i > 0 ? 0.35 : 0.8, t1, { od: 0.2 });
      FX.push((t) => { inn.style.transform = `translateY(${Math.sin(t * 1.7) * 8}px) rotate(${Math.sin(t * 1.1 + 0.6) * 1.3}deg)`; });
    });
    return a;
  }

  // ---------- legenda palavra a palavra ----------
  function legenda(pai, estilo, topo) {
    const box = h('div', 'legenda ' + estilo);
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
      g.fim = !prox ? FONTE_DUR : prox.ini - g.ultimo < 0.6 ? prox.ini - 0.01 : g.ultimo + 0.4;
      g.ws.forEach((w, j) => { w.ate = g.ws[j + 1] ? g.ws[j + 1].ini : g.fim; });
    });
    FX.push((t) => {
      box.style.top = (typeof topo === 'function' ? topo(t) : topo) + 'px';
      for (const g of grupos) {
        const vis = t >= g.ini - 0.04 && t < g.fim;
        g.el.classList.toggle('vis', vis);
        if (!vis) continue;
        const p = clamp((t - g.ini + 0.04) / 0.2);
        g.el.style.transform = `scale(${0.82 + 0.18 * E.back(p)})`;
        g.el.style.opacity = clamp(p * 3).toFixed(2);
        for (const w of g.ws) w.s.classList.toggle('on', t >= w.ini && t < w.ate);
      }
    });
    return box;
  }

  // ---------- cartões finais ----------
  function finalMarca(pai, ini, opc = {}) {
    const f = h('div', 'final');
    pai.appendChild(f);
    const bg = fundoMarca(f);
    bg.style.opacity = 0.94;
    anim(f, 'fade', ini, 0.35);
    // conteúdo montado de cima (y = 0) e depois centralizado na área segura 300–1520
    const cx = h('div', 'abs');
    Object.assign(cx.style, { left: 0, right: 0, height: 0 });
    f.appendChild(cx);
    const T = (dt) => ini + dt;
    bloco(cx, 0, `${est()}${opc.kicker || 'Natal Égide'}${est()}`, 'kicker', 'fade', T(0.1), 0.5);
    if (opc.logo) {
      const lg = bloco(cx, 50, '<img src="../egide-sorteio-natal/assets/marca/logo-clara.png" style="width:400px">', '', 'blur', T(0.1), 0.6);
      lg.style.lineHeight = 0;
    }
    const y0 = opc.logo ? 300 : 60;
    bloco(cx, y0, opc.titulo || 'Compre acima de R$ 100', 'titulo', 'up', T(0.2), 0.5).style.fontSize = '84px';
    bloco(cx, y0 + 92, opc.ouro || 'e ganhe um brinco', 'ouro', 'blur', T(0.3), 0.6).style.fontSize = '100px';
    let y = y0 + 240;
    if (opc.foto) {
      const ft = h('div', 'abs', `<img src="${opc.foto}" style="width:100%;height:100%;object-fit:cover;display:block">`);
      Object.assign(ft.style, { left: '170px', top: y + 'px', width: '740px', height: '360px', borderRadius: '28px', overflow: 'hidden', border: '1.5px solid rgba(217,180,103,.5)', boxShadow: '0 20px 50px rgba(0,0,0,.45)' });
      cx.appendChild(ft); anim(ft, 'zoom', T(0.35), 0.5);
      y += 400;
    } else if (opc.brinco !== false) {
      const br = h('div', 'abs', `<img src="${BRINCO_BRINDE}" style="width:100%;filter:drop-shadow(0 18px 24px rgba(0,0,0,.5))">`);
      Object.assign(br.style, { left: '340px', top: y + 'px', width: '400px' });
      cx.appendChild(br); anim(br, 'pop', T(0.35), 0.5);
      bloco(cx, y + 190, 'imagem ilustrativa', 'ilustrativa', 'fade', T(0.5), 0.4);
      y += 250;
    }
    const itens = opc.itens || [`${OFERTA.brinde} ${OFERTA.regra}`];
    const col = h('div', 'abs');
    Object.assign(col.style, { left: '110px', right: '110px', top: y + 'px', display: 'flex', flexDirection: 'column', gap: '14px' });
    itens.forEach((s, i) => { const c = h('div', 'chip', `${est()}<span>${s}</span>`); col.appendChild(c); anim(c, 'up', T(0.45 + i * 0.12), 0.4, null, { dist: 30 }); });
    cx.appendChild(col);
    y += itens.length * 86 + 46;
    bloco(cx, y, `<span class="botao ${opc.botaoOuro ? 'ouro-bg' : ''}">${SITE}${SETA}</span>`, '', 'pop', T(0.7), 0.5);
    const total = y + 104;
    cx.style.top = 300 + Math.max(0, (1220 - total) / 2) + 'px';
    return f;
  }
  function finalBranco(pai, ini) {
    const f = h('div', 'final');
    pai.appendChild(f);
    anim(f, 'fade', ini, 0.25);
    const c = h('div', 'cartao-branco', `
      <img class="l" src="../egide-sorteio-natal/assets/marca/egide-logo-header.png">
      <div class="t">Ganhe um <span>brinco<br>de brinde</span></div>
      <div class="s">nas compras acima de R$ 100<br>só até 25/12</div>
      <div class="b">${SITE} →</div>`);
    c.style.top = '640px';
    f.appendChild(c);
    anim(c, 'pop', ini + 0.05, 0.5);
    return f;
  }

  // ======================================================
  //  MODELOS
  // ======================================================
  const MODELOS = {
    // 1 · UGC nativo: parece post orgânico. Legenda estilo CapCut, gancho POV e etiqueta de produto.
    nativo() {
      camera = (t) => ({ zoom: 1 + punch(t, 0, 0.12, 0.8) + punch(t, 11.8, 0.07, 0.5), fx: 0.5, fy: 0.5 });
      const ov = h('div', 'camada'); palco.appendChild(ov);
      bloco(ov, 300, '<span class="sticker">POV: você achou o presente<br>de Natal perfeito 🕊️</span>', '', 'pop', 0.15, 0.5, 4.75);
      // etiqueta de produto presa ao colar
      const pt = h('div', 'abs ponto'), ln = h('div', 'abs linha-tag'),
        tg = h('div', 'abs tag-prod', `<div>${PRODUTO.nome}<small>${PRODUTO.preco}</small></div><span class="seta">›</span>`);
      [ln, pt, tg].forEach((e) => ov.appendChild(e));
      const T0 = 6.1, T1 = 10.9;
      FX.push((t) => {
        const vis = t >= T0 && t < T1;
        const a = vis ? Math.min(clamp((t - T0) / 0.3), clamp((T1 - t) / 0.25)) : 0;
        const z = camera(t).zoom;
        const p = pomba(t), x = 540 + (p.x - 540) * z, y = 960 + (p.y - 960) * z;
        const tw = tg.offsetWidth, th = tg.offsetHeight;
        const ty = y - 70 - 70 * p.s - th;
        const pop = E.back(clamp((t - T0) / 0.35));
        pt.style.cssText += `;left:${x}px;top:${y}px;opacity:${a};transform:scale(${pop})`;
        tg.style.cssText += `;left:${clamp(x - tw / 2, 70, 1010 - tw)}px;top:${ty}px;opacity:${a};transform:scale(${0.6 + 0.4 * pop})`;
        ln.style.cssText += `;left:${x - 1.5}px;top:${ty + th}px;width:3px;height:${Math.max(0, y - ty - th - 12)}px;opacity:${a}`;
      });
      legenda(ov, 'nativo', 1395);
      bloco(ov, 1500, `<span class="pilula-branca">🛍️ ${SITE}</span>`, '', 'pop', 13.25, 0.45, FONTE_DUR);
      finalBranco(palco, FONTE_DUR);
      return 16.5;
    },

    // 2 · Oferta de Natal: faixa vinho com o brinde, preço preso ao colar, cupom e frete no final.
    oferta() {
      camera = (t) => ({ zoom: 1 + punch(t, 0, 0.1, 0.8) + punch(t, 11.8, 0.06, 0.5), fx: 0.5, fy: 0.5 });
      const ov = h('div', 'camada'); palco.appendChild(ov);
      const fx = h('div', 'faixa-natal', `<div class="brilho"></div>
        <div class="k">${est()}Natal Égide${est()}</div>
        <div class="t">${OFERTA.brinde}</div>
        <div class="s">${OFERTA.regra.replace('R$ 100', '<b>R$ 100</b>')} · só ${OFERTA.prazo}</div>`);
      ov.appendChild(fx);
      // a faixa sai nos closes (para não cobrir o rosto) e volta no fim
      anim(fx, 'down', 0.1, 0.5, 4.8, { dist: 60 });
      const fx2 = fx.cloneNode(true); ov.appendChild(fx2);
      anim(fx2, 'down', 11.7, 0.5, FONTE_DUR, { dist: 60 });
      [fx, fx2].forEach((el) => { const b = el.querySelector('.brilho'); FX.push((t) => { b.style.backgroundPosition = `${100 - ((t * 45) % 200)}% 0`; }); });
      // preço preso ao colar + brinde
      const pt = h('div', 'abs ponto-ouro'), ln = h('div', 'abs linha-ouro'),
        cp = h('div', 'abs cartao-preco', `<div class="n">${PRODUTO.nome}</div><div class="p">${PRODUTO.preco}</div><div class="d">${PRODUTO.detalhe}</div>`),
        sb = h('div', 'abs selo-brinde', '🎁 + brinco de brinde');
      [ln, pt, cp, sb].forEach((e) => ov.appendChild(e));
      const T0 = 6.1, T1 = 10.95, TB = 8.3;
      FX.push((t) => {
        const vis = t >= T0 && t < T1;
        const a = vis ? Math.min(clamp((t - T0) / 0.3), clamp((T1 - t) / 0.25)) : 0;
        const z = camera(t).zoom;
        const p = pomba(t), x = 540 + (p.x - 540) * z, y = 960 + (p.y - 960) * z;
        const cw = cp.offsetWidth, ch = cp.offsetHeight;
        const cx = clamp(x + 60, 70, 1010 - cw), cy = y - 90 - 80 * p.s - ch;
        const pop = E.back(clamp((t - T0) / 0.4));
        pt.style.cssText += `;left:${x}px;top:${y}px;opacity:${a}`;
        cp.style.cssText += `;left:${cx}px;top:${cy}px;opacity:${a};transform:scale(${0.6 + 0.4 * pop});transform-origin:0 100%`;
        const dx = cx + 30 - x, dy = cy + ch - y, len = Math.hypot(dx, dy);
        ln.style.cssText += `;left:${x}px;top:${y}px;width:${len}px;opacity:${a};transform:rotate(${Math.atan2(dy, dx)}rad)`;
        const b = t >= TB ? E.back(clamp((t - TB) / 0.4)) : 0;
        sb.style.cssText += `;left:${cx}px;top:${cy - 84}px;opacity:${Math.min(a, clamp(b * 3))};transform:scale(${b});transform-origin:0 100%`;
      });
      legenda(ov, 'marca', 1395);
      bloco(ov, 1500, `<span class="botao ouro-bg">Compre no site ↓</span>`, '', 'pop', 13.25, 0.45, FONTE_DUR);
      finalMarca(palco, FONTE_DUR, {
        botaoOuro: true,
        itens: [`10% OFF na 1ª compra: cupom ${OFERTA.cupom}`, OFERTA.frete, 'Garantia de 2 anos · envio em 1 dia útil'],
      });
      return 16.9;
    },

    // 3 · Híbrido: gancho UGC -> vitrine de estúdio (detalhes, significado, outras joias) -> fechamento UGC.
    hibrido() {
      const E0 = 4.85, E1 = 11.65;
      // câmera mergulha no pingente antes de virar estúdio e "volta" depois
      camera = (t) => {
        let zoom = 1 + punch(t, 0, 0.12, 0.8) + punch(t, E1, 0.25, 0.6), fx = 0.5, fy = 0.5;
        if (t > 4.3 && t < E0 + 0.05) {
          const p = E.in(clamp((t - 4.3) / (E0 - 4.3))), d = pomba(t);
          zoom += 1.3 * p; fx = lerp(0.5, d.x / 1080, p); fy = lerp(0.5, d.y / 1920, p);
        }
        return { zoom, fx, fy };
      };
      const est1 = h('div', 'camada'); palco.appendChild(est1);
      fundoMarca(est1);
      anim(est1, 'blur', E0 - 0.1, 0.35, E1, { od: 0.3 });
      bloco(est1, 300, `${est()}Joias de fé Égide${est()}`, 'kicker', 'fade', E0 + 0.1, 0.4, E1);
      const W = 600, H = 700, TOP = 400;
      arco(est1, { top: TOP, w: W, hgt: H, joias: [{ img: PRODUTO.img, corrente: true }].concat(VITRINE), trocas: [E0 + 0.15, 9.7, 10.25, 10.8], ini: E0, fim: E1 });
      // detalhes com linhas-guia: px/py = ponto na joia, lx/ly = rótulo
      const det = [
        { txt: 'Zircônias nas asas', lx: 70, ly: 700, px: 462, py: 858, t: 5.3 },
        { txt: 'Banho de ouro 24k', lx: 690, ly: 930, px: 690, py: 838, t: 5.9 },
        { txt: 'Pomba do Espírito Santo', lx: 250, ly: 1075, px: 528, py: 1000, t: 6.5 },
      ];
      det.forEach((d) => {
        const r = h('div', 'rotulo', d.txt), ln = h('div', 'linha-ouro'), pt = h('div', 'ponto-ouro');
        [ln, pt, r].forEach((e) => est1.appendChild(e));
        Object.assign(r.style, { left: d.lx + 'px', top: d.ly + 'px' });
        anim(r, 'pop', d.t, 0.4, 7.8, { od: 0.25 });
        anim(pt, 'pop', d.t - 0.1, 0.35, 7.8, { od: 0.25 });
        FX.push((t) => {
          const by = Math.sin(t * 1.7) * 8 * 0.714; // acompanha a flutuação da joia
          const py = d.py + by;
          pt.style.left = d.px + 'px'; pt.style.top = py + 'px';
          const rw = r.offsetWidth, rh = r.offsetHeight;
          const ax = clamp(d.px, d.lx + 18, d.lx + rw - 18), ay = clamp(py, d.ly, d.ly + rh);
          const dx = d.px - ax, dy = py - ay, len = Math.hypot(dx, dy);
          const ent = E.out(clamp((t - d.t) / 0.4)), sai = 1 - clamp((t - 7.8) / 0.25);
          Object.assign(ln.style, { left: ax + 'px', top: ay + 'px', width: len * ent + 'px', opacity: t < d.t ? 0 : ent * sai, transform: `rotate(${Math.atan2(dy, dx)}rad)` });
        });
      });
      bloco(est1, 1150, 'Símbolo do Espírito Santo', 'ouro', 'blur', 7.95, 0.5, 9.55).style.fontSize = '74px';
      bloco(est1, 1150, '+ de 40 joias de fé no site', 'ouro', 'blur', 9.7, 0.5, E1).style.fontSize = '74px';
      const nome = bloco(est1, 1250, `${PRODUTO.nome} · <b>${PRODUTO.preco}</b>`, '', 'up', 8.15, 0.45, 9.55);
      nome.style.cssText += ';font-size:34px;font-weight:500;letter-spacing:.04em;color:#F1D49A';
      legenda(palco, 'marca', 1395);
      bloco(palco, 1500, `<span class="botao ouro-bg">Compre no site ↓</span>`, '', 'pop', 13.25, 0.45, FONTE_DUR);
      finalMarca(palco, FONTE_DUR, { logo: true, kicker: 'Joias de fé', titulo: 'Brinco de brinde', ouro: 'acima de R$ 100', brinco: false,
        itens: ['Banho de ouro 24k e prata 925', 'Garantia de 2 anos', `Só ${OFERTA.prazo}`] });
      return 16.6;
    },

    // 4 · Moldura da marca: vídeo dentro do arco da logo, "O presente que fala de fé" e selos de confiança.
    moldura() {
      const bg = fundoMarca(palco);
      palco.insertBefore(bg, cvV);
      const AX = 150, AY = 592, AW = 780, AH = 640, R = AW / 2;
      // nos closes (≈5,5 s a 11 s) o enquadramento desce até o pingente
      camera = (t) => {
        const w = E.inOut(clamp((t - 5.4) / 0.9)) * (1 - E.inOut(clamp((t - 10.6) / 0.8)));
        const d = pomba(t);
        return { zoom: 1 + 0.05 * clamp(t / FONTE_DUR) + 0.08 * w, fx: 0.5, fy: lerp(0.42, d.y / 1920, w * 0.55) };
      };
      desenharVideo = (t, img, cam) => {
        vctx.clearRect(0, 0, 1080, 1920);
        vctx.save();
        vctx.globalAlpha = 1 - clamp((t - FONTE_DUR) / 0.3);
        vctx.beginPath();
        vctx.moveTo(AX, AY + AH); vctx.lineTo(AX, AY + R); vctx.arc(AX + R, AY + R, R, Math.PI, 0); vctx.lineTo(AX + AW, AY + AH); vctx.closePath();
        vctx.clip();
        cobrir(vctx, img, AX, AY, AW, AH, cam);
        vctx.restore();
      };
      const ov = h('div', 'camada'); palco.appendChild(ov);
      anim(ov, 'fade', 0, 0.01, FONTE_DUR, { od: 0.3, semTransform: true });
      const moldura = h('div', 'abs', `<svg viewBox="0 0 ${AW} ${AH}" style="width:100%;height:100%;overflow:visible">
        <defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dfa6"/><stop offset=".4" stop-color="#d9b467"/><stop offset="1" stop-color="#7a5619"/></linearGradient></defs>
        <path d="M0,${AH} L0,${R} A${R},${R} 0 0 1 ${AW},${R} L${AW},${AH} Z" fill="none" stroke="url(#gm)" stroke-width="5"/>
        <circle cx="${R}" cy="-26" r="23" fill="none" stroke="url(#gm)" stroke-width="8"/></svg>`);
      Object.assign(moldura.style, { left: AX + 'px', top: AY + 'px', width: AW + 'px', height: AH + 'px', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.5))' });
      ov.appendChild(moldura);
      bloco(ov, 300, `${est()}Natal Égide${est()}`, 'kicker', 'fade', 0.05, 0.5);
      bloco(ov, 348, 'O presente de Natal', 'titulo', 'up', 0.1, 0.5).style.fontSize = '82px';
      bloco(ov, 428, 'que fala de fé', 'ouro', 'blur', 0.3, 0.6).style.fontSize = '96px';
      legenda(ov, 'marca peq', 1252);
      const grade = h('div', 'grade-chips peq');
      grade.style.top = '1388px';
      ['Banho de ouro 24k', 'Antialérgica', 'Garantia de 2 anos', 'Caixinha de presente'].forEach((s, i) => {
        const c = h('div', 'chip', `${est()}<span>${s}</span>`);
        grade.appendChild(c);
        anim(c, 'pop', 4.9 + i * 0.9, 0.45, 11.7, { od: 0.25 });
      });
      ov.appendChild(grade);
      bloco(ov, 1392, `<span class="botao ouro-bg">Comprar no site${SETA}</span>`, '', 'pop', 11.95, 0.5, FONTE_DUR);
      bloco(ov, 1512, `🎁 Brinco de brinde acima de R$ 100 · ${OFERTA.prazo}`, '', 'fade', 12.3, 0.5, FONTE_DUR).style.cssText += ';font-size:28px;font-weight:500;color:#F1D49A';
      finalMarca(palco, FONTE_DUR, { kicker: 'Pronto para presentear', titulo: 'Chega na caixinha Égide', ouro: '+ brinco de brinde', foto: '../egide-sorteio-natal/assets/marca/caixinha-egide.jpg',
        itens: [`Nas compras acima de R$ 100 · ${OFERTA.prazo}`] });
      return 16.6;
    },
  };

  const DURACAO = MODELOS[C.modelo]();
  if (typeof AVISO_IA !== 'undefined' && AVISO_IA) {
    const av = h('div', 'aviso-ia', AVISO_IA);
    av.style.top = '1606px';
    palco.appendChild(av);
    anim(av, 'fade', 0, 0.01, FONTE_DUR, { od: 0.2 });
  }

  async function renderAt(t) {
    const img = await carregar(idx(Math.min(t, FONTE_DUR - 0.001)));
    desenharVideo(t, img, camera(t));
    for (const a of ANIMS) aplicar(a, t);
    for (const f of FX) f(t);
    document.querySelectorAll('.ouro').forEach((o) => { o.style.backgroundPosition = `${50 + 50 * Math.sin(t * 0.9)}% 0`; });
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
