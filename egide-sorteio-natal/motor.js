// Motor dos vídeos da Égide: monta as cenas a partir do config.js e desenha
// cada quadro em função do tempo t (segundos). Assim o render quadro a quadro
// sai idêntico à prévia no navegador.
//   video.html?video=<arquivo>          prévia animada (loop)
//   video.html?video=<arquivo>&t=6.5    quadro parado no segundo 6,5
(function () {
  'use strict';
  const P = new URLSearchParams(location.search);
  const V = VIDEOS.find((v) => v.arquivo === P.get('video')) || VIDEOS[0];
  const palco = document.getElementById('palco');
  const ANIMS = [];
  const FX = [];
  let uid = 0;

  // ---------- utilidades ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const E = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    back: (p) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  };
  const ESTRELA = '<svg class="estrela" viewBox="-10 -10 20 20"><path d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z" fill="currentColor"/></svg>';
  const est = () => `<span class="est-i">${ESTRELA}</span>`;
  const SETA = '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const J = (id) => Object.assign({ id, img: `assets/joias/${id}.png` }, JOIAS[id]);

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // anim: efeito de entrada a partir de t (dur d) e saída a partir de out
  function anim(e, fx, t, d = 0.7, out = null, extra = {}) {
    ANIMS.push(Object.assign({ e, fx, t, d, out, od: 0.45 }, extra));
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
    const dist = a.dist || 60;
    switch (a.fx) {
      case 'fade': break;
      case 'up': tf = `translateY(${(1 - ei) * dist - eo * 40}px)`; break;
      case 'blur':
        tf = `translateY(${(1 - ei) * 34 - eo * 30}px) scale(${1 + (1 - ei) * 0.05})`;
        fl = `blur(${(1 - ei) * 18 + eo * 12}px)`; break;
      case 'zoom': tf = `scale(${0.84 + 0.16 * ei + eo * 0.08})`; break;
      case 'rise': tf = `translateY(${(1 - ei) * 160 - eo * 60}px) scale(${0.93 + 0.07 * ei})`; break;
      case 'pop': {
        const b = E.back(pi);
        op = clamp(pi * 4) * (1 - eo);
        tf = `scale(${Math.max(0, 0.3 + 0.7 * b - eo * 0.25)}) rotate(${(a.rot || 0) * (1 - pi * 0.4)}deg)`; break;
      }
      case 'wipe': {
        op = 1 - eo;
        s.clipPath = `inset(-20% ${(1 - E.inOut(pi)) * 100}% -20% 0)`; break;
      }
    }
    s.opacity = op.toFixed(3);
    s.transform = tf;
    s.filter = fl;
  }

  // cena: tudo que entra nela sai junto no fim
  function cena(ini, fim) {
    const el = h('section', 'cena');
    palco.appendChild(el);
    return {
      el, ini, fim,
      bloco(top, html, cls = '', fx = 'up', dt = 0, d = 0.8, extra = {}) {
        const e = h('div', 'bloco ' + cls, html);
        e.style.top = top + 'px';
        el.appendChild(e);
        anim(e, fx, ini + dt, d, fim, extra);
        return e;
      },
      // palavra grande letra por letra
      letras(top, txt, cls, dt, passo = 0.05, size) {
        const e = h('div', 'bloco ' + cls);
        e.style.top = top + 'px';
        if (size) e.style.fontSize = size + 'px';
        [...txt].forEach((c, i) => {
          const s = h('span', 'letra', c === ' ' ? '&nbsp;' : c);
          e.appendChild(s);
          anim(s, 'blur', ini + dt + i * passo, 0.75, fim == null ? null : fim + i * 0.015);
        });
        el.appendChild(e);
        return e;
      },
    };
  }

  // arco no formato da logo, com a joia dentro
  function arco(c, { top, w, hgt, joias, dt = 0, troca = null, ilustrativa = false, faiscas = [] }) {
    const id = ++uid;
    const r = w / 2;
    const a = h('div', 'arco');
    Object.assign(a.style, { top: top + 'px', width: w + 'px', height: hgt + 'px', marginLeft: -r + 'px' });
    a.innerHTML = `
      <div class="interior" style="position:absolute;inset:0;border-radius:${r}px ${r}px 0 0;overflow:hidden;
           background:radial-gradient(70% 55% at 50% 50%, #27497f 0%, #162d52 50%, #0c1829 100%)">
        <div class="raios" style="position:absolute;left:50%;top:50%;width:${hgt * 1.6}px;height:${hgt * 1.6}px;
             margin:${-hgt * 0.8}px 0 0 ${-hgt * 0.8}px;opacity:.55;
             background:repeating-conic-gradient(from 0deg, rgba(241,212,154,.10) 0deg 4deg, transparent 4deg 18deg);
             -webkit-mask-image:radial-gradient(closest-side, #000 20%, transparent 85%);mask-image:radial-gradient(closest-side, #000 20%, transparent 85%)"></div>
        <div class="halo"></div>
      </div>
      <svg class="arco-svg" viewBox="0 0 ${w} ${hgt}">
        <defs>
          <linearGradient id="ga${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f6dfa6"/><stop offset=".35" stop-color="#d9b467"/>
            <stop offset=".7" stop-color="#a8792f"/><stop offset="1" stop-color="#7a5619"/>
          </linearGradient>
        </defs>
        <path d="M1.5,${hgt - 1.5} L1.5,${r} A${r - 1.5},${r - 1.5} 0 0 1 ${w - 1.5},${r} L${w - 1.5},${hgt - 1.5} Z"
              fill="none" stroke="url(#ga${id})" stroke-width="3.5"/>
        <path d="M16,${hgt - 16} L16,${r} A${r - 16},${r - 16} 0 0 1 ${w - 16},${r} L${w - 16},${hgt - 16} Z"
              fill="none" stroke="rgba(217,180,103,.28)" stroke-width="1.5"/>
        <circle cx="${r}" cy="-23" r="21" fill="none" stroke="url(#ga${id})" stroke-width="7"/>
      </svg>`;
    c.el.appendChild(a);
    anim(a, 'rise', c.ini + dt, 1.0, c.fim);

    const raios = a.querySelector('.raios');
    FX.push((t) => { raios.style.transform = `rotate(${t * 6}deg)`; });

    const caixas = joias.map((jo, i) => {
      const bw = w * (jo.largura || 0.8), bh = hgt * (jo.altura || 0.8);
      const box = h('div', 'joia-box');
      Object.assign(box.style, { width: bw + 'px', height: bh + 'px', left: (w - bw) / 2 + 'px', bottom: hgt * (jo.base || 0.07) + 'px' });
      const fade = jo.corrente ? `-webkit-mask-image:linear-gradient(to bottom, transparent 0%, #000 ${jo.fade || 30}%);mask-image:linear-gradient(to bottom, transparent 0%, #000 ${jo.fade || 30}%);` : '';
      box.innerHTML = `<div class="joia-in" style="${fade}">
          <img class="joia" src="${jo.img}" style="object-position:center bottom">
          <div class="brilho" style="-webkit-mask-image:url(${jo.img});mask-image:url(${jo.img});-webkit-mask-position:center bottom;mask-position:center bottom"></div>
        </div>`;
      a.appendChild(box);
      const ini = troca ? troca[i] : c.ini + dt + 0.35;
      const out = troca ? (troca[i + 1] != null ? troca[i + 1] - 0.12 : c.fim) : c.fim;
      anim(box, 'zoom', ini, troca ? 0.5 : 1.1, out, { od: 0.3 });
      // flutuação + brilho passando
      const inn = box.querySelector('.joia-in');
      const bri = box.querySelector('.brilho');
      const sweeps = [ini + 0.5, ini + 2.4, ini + 4.3];
      FX.push((t) => {
        inn.style.transform = `translateY(${Math.sin(t * 1.7) * 9}px) rotate(${Math.sin(t * 1.1 + 0.6) * 1.4}deg)`;
        let pos = 100;
        for (const s of sweeps) if (t >= s && t < s + 1.0) pos = 100 * (1 - E.inOut((t - s) / 1.0));
        bri.style.backgroundPosition = `${pos}% 0`;
      });
      return box;
    });

    if (ilustrativa) {
      const il = h('div', 'ilustrativa', 'imagem ilustrativa');
      a.appendChild(il);
    }
    // faíscas (estrelinhas que piscam sobre a joia)
    faiscas.forEach(([x, y, t0, s = 1]) => {
      const f = h('div', 'faisca', ESTRELA);
      Object.assign(f.style, { left: x * w + 'px', top: y * hgt + 'px' });
      a.appendChild(f);
      FX.push((t) => {
        const T = c.ini + t0;
        const p = clamp((t - T) / 0.9);
        const v = t < T || p >= 1 ? 0 : Math.sin(Math.PI * p);
        f.style.opacity = v.toFixed(3);
        f.style.transform = `scale(${v * s}) rotate(${p * 90}deg)`;
      });
    });
    return { a, caixas };
  }

  // ---------- fundo (canvas): brilhos, estrelas e moldura ----------
  const cv = h('canvas', 'fundo-cv');
  cv.width = 1080; cv.height = 1920;
  palco.appendChild(cv);
  const ctx = cv.getContext('2d');
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const BOKEH = Array.from({ length: 24 }, () => ({ x: rnd() * 1080, y: rnd() * 1920, r: 26 + rnd() * 80, a: 0.05 + rnd() * 0.1, sp: 0.3 + rnd() * 0.6, ph: rnd() * 6.3, vy: 8 + rnd() * 22 }));
  const ESTRELAS = Array.from({ length: 40 }, (_, i) => {
    const lado = i % 3; // 0 = esquerda, 1 = direita, 2 = rodapé
    const x = lado === 0 ? 70 + rnd() * 90 : lado === 1 ? 920 + rnd() * 90 : 90 + rnd() * 900;
    const y = lado === 2 ? 1560 + rnd() * 290 : 90 + rnd() * 1760;
    return { x, y, s: 5 + rnd() * 11, ph: rnd() * 6.3, f: 0.7 + rnd() * 1.5 };
  });

  function estrela(x, y, r, cor) {
    const k = 0.15;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor; ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * k, -r * k, r, 0); ctx.quadraticCurveTo(r * k, r * k, 0, r);
    ctx.quadraticCurveTo(-r * k, r * k, -r, 0); ctx.quadraticCurveTo(-r * k, -r * k, 0, -r); ctx.fill(); ctx.restore();
  }
  function moldura(ins, R, gap, cor, lw) {
    const x0 = ins, y0 = ins, x1 = 1080 - ins, y1 = 1920 - ins, cx = 540;
    ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.beginPath();
    ctx.moveTo(cx + gap, y0); ctx.arcTo(x1, y0, x1, y0 + R, R); ctx.arcTo(x1, y1, x1 - R, y1, R); ctx.lineTo(cx + gap, y1);
    ctx.moveTo(cx - gap, y1); ctx.arcTo(x0, y1, x0, y1 - R, R); ctx.arcTo(x0, y0, x0 + R, y0, R); ctx.lineTo(cx - gap, y0);
    ctx.stroke();
  }
  function fundo(t) {
    ctx.clearRect(0, 0, 1080, 1920);
    for (const b of BOKEH) {
      const y = (((b.y - b.vy * t) % 2100) + 2100) % 2100 - 90;
      const x = b.x + Math.sin(t * b.sp + b.ph) * 24;
      const al = b.a * (0.65 + 0.35 * Math.sin(t * b.sp * 2 + b.ph));
      const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
      g.addColorStop(0, `rgba(241,212,154,${al})`); g.addColorStop(0.55, `rgba(217,180,103,${al * 0.45})`); g.addColorStop(1, 'rgba(217,180,103,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.3); ctx.fill();
    }
    for (const s of ESTRELAS) {
      const tw = Math.pow(Math.max(0, Math.sin(t * s.f + s.ph)), 5);
      if (tw < 0.02) continue;
      estrela(s.x, s.y, s.s * (0.45 + 0.75 * tw), `rgba(246,223,166,${(0.8 * tw).toFixed(3)})`);
    }
    moldura(34, 34, 30, 'rgba(217,180,103,0.34)', 1.6);
    moldura(45, 26, 30, 'rgba(217,180,103,0.13)', 1);
    estrela(540, 34, 15, 'rgba(233,196,122,0.95)');
    estrela(540, 1886, 15, 'rgba(233,196,122,0.95)');
  }
  const rodape = h('div', 'rodape', `<img src="assets/marca/egide-favicon.png"><span>Égide &nbsp;·&nbsp; Joias de fé &nbsp;·&nbsp; ${SITE}</span>`);
  palco.appendChild(rodape);
  anim(rodape, 'fade', 0.4, 1.0);
  palco.appendChild(h('div', 'grao'));
  palco.appendChild(h('div', 'vinheta'));

  // ---------- roteiros ----------
  const ROTEIROS = {
    sorteio(v) {
      const premio = J(v.premio);
      const brinco = J(BRINCO_BRINDE);

      // 1 · gancho: o prêmio
      const c1 = cena(0, 4.7);
      c1.bloco(232, `${est()}Natal Égide${est()}`, 'kicker', 'fade', 0.1, 0.8);
      c1.letras(272, 'Sorteio', 'titulo', 0.25, 0.06, 206);
      c1.bloco(450, 'de Natal', 'ouro', 'blur', 0.75, 0.9).style.fontSize = '158px';
      arco(c1, {
        top: 652, w: 570, hgt: 630, joias: [premio], dt: 0.9,
        faiscas: [[0.62, 0.70, 2.0, 1.1], [0.36, 0.80, 2.35, 0.7], [0.55, 0.88, 3.2, 0.8]],
      });
      c1.bloco(1310, premio.nome, 'nome-joia', 'up', 1.6, 0.8);
      c1.bloco(1396, `${premio.detalhe} &nbsp;·&nbsp; ${premio.preco}`, 'etiqueta', 'up', 1.8, 0.8);
      c1.bloco(1454, `<span class="pilula">${est()}Concorra a esta joia${est()}</span>`, '', 'pop', 2.3, 0.7);

      // 2 · quem somos (marca nova, sem desconfiança)
      const c2 = cena(4.7, 9.3);
      const lg = c2.bloco(250, '<img src="assets/marca/logo-clara.png" style="width:430px">', '', 'blur', 0.15, 1.0);
      lg.style.lineHeight = 0;
      c2.bloco(530, 'Prazer, somos a Égide', 'kicker', 'fade', 0.45, 0.8);
      c2.bloco(590, 'Uma marca de joias', 'titulo', 'up', 0.6, 0.8).style.fontSize = '90px';
      c2.bloco(682, 'nascendo agora', 'ouro', 'blur', 0.85, 0.9).style.fontSize = '104px';
      c2.bloco(842, 'Este sorteio é o nosso jeito de chegar<br>até você e mostrar de perto o cuidado<br>que colocamos em cada peça.', 'texto', 'up', 1.2, 0.8);
      const selos = h('div', 'selos');
      selos.style.top = '1040px';
      ['Banho de ouro 24k e prata 925', 'Garantia de 2 anos', 'Joias antialérgicas'].forEach((s, i) => {
        const e = h('div', 'selo', `${est()}<span>${s}</span>`);
        selos.appendChild(e);
        anim(e, 'up', c2.ini + 1.7 + i * 0.25, 0.7, c2.fim);
      });
      c2.el.appendChild(selos);

      // 3 · como participar
      const c3 = cena(9.3, 14.8);
      c3.bloco(232, 'Como participar', 'kicker', 'fade', 0.1, 0.8);
      c3.bloco(282, 'Para concorrer,', 'titulo', 'up', 0.25, 0.8).style.fontSize = '100px';
      c3.bloco(384, 'é só isso', 'ouro', 'blur', 0.5, 0.9).style.fontSize = '112px';
      const p1 = h('div', 'cartao', `<div class="passo"><div class="num">1</div><div><div class="linha1">Siga o perfil</div><div class="linha2">${PERFIL}</div></div></div>`);
      Object.assign(p1.style, { top: '575px', height: '250px' });
      c3.el.appendChild(p1); anim(p1, 'up', c3.ini + 0.8, 0.8, c3.fim, { dist: 90 });
      const p2 = h('div', 'cartao', `<div class="passo" style="height:250px"><div class="num">2</div><div><div class="linha1">Nos comentários deste post,</div><div class="linha2 menor">marque 5 amigas</div></div></div>`);
      Object.assign(p2.style, { top: '855px', height: '370px' });
      const marcas = h('div', 'marcas');
      marcas.style.top = '262px';
      for (let i = 0; i < 5; i++) {
        const m = h('div', 'marca', '<b>@</b>amiga');
        marcas.appendChild(m);
        anim(m, 'pop', c3.ini + 2.0 + i * 0.28, 0.55, c3.fim, { rot: i % 2 ? 8 : -8 });
      }
      p2.appendChild(marcas);
      c3.el.appendChild(p2); anim(p2, 'up', c3.ini + 1.25, 0.8, c3.fim, { dist: 90 });
      c3.bloco(1262, `<span class="pilula">${est()}Resultado: ${RESULTADO}, aqui no perfil</span>`, '', 'pop', 3.6, 0.7);
      c3.bloco(1356, 'Sorteio gratuito. <b>Nunca pedimos pagamento, senha<br>ou dados de cartão.</b> Desconfie de perfis falsos.', 'aviso', 'fade', 4.0, 0.8);

      // 4 · brinde de inauguração + chamada para o site
      const c4 = cena(14.8, null);
      c4.bloco(232, `${est()}Presente de inauguração${est()}`, 'kicker', 'fade', 0.1, 0.8);
      c4.bloco(282, 'Comprou acima de', 'titulo', 'up', 0.25, 0.8).style.fontSize = '92px';
      c4.bloco(372, `${VALOR_BRINDE} no site?`, 'ouro', 'blur', 0.5, 0.9).style.fontSize = '124px';
      arco(c4, {
        top: 590, w: 400, hgt: 410, dt: 0.7, ilustrativa: true,
        joias: [Object.assign({}, brinco, { largura: 0.84, altura: 0.6, base: 0.2 })],
        faiscas: [[0.3, 0.45, 1.6, 0.8], [0.72, 0.5, 2.1, 0.9]],
      });
      c4.bloco(1040, 'Ganha um brinco', 'titulo', 'up', 1.2, 0.8).style.fontSize = '96px';
      c4.bloco(1128, 'de brinde', 'ouro', 'blur', 1.4, 0.9).style.fontSize = '104px';
      c4.bloco(1262, 'Só até o Natal &nbsp;·&nbsp; inauguração da loja', 'etiqueta', 'up', 1.8, 0.8);
      const bt = c4.bloco(1325, `<span class="botao">${SITE}${SETA}</span>`, '', 'pop', 2.2, 0.7);
      const btn = bt.querySelector('.botao');
      FX.push((t) => { const T = t - c4.ini - 3; btn.style.transform = T > 0 ? `scale(${1 + 0.03 * Math.sin(T * 4)})` : ''; });
      return 19.6;
    },

    brinde(v) {
      const brinco = J(BRINCO_BRINDE);
      const vitrine = v.vitrine.map(J);

      // 1 · gancho
      const c1 = cena(0, 4.2);
      c1.bloco(232, `${est()}Inauguração Égide${est()}`, 'kicker', 'fade', 0.1, 0.8);
      c1.letras(274, 'Presente', 'titulo', 0.25, 0.055, 196);
      c1.bloco(452, 'em dobro', 'ouro', 'blur', 0.75, 0.9).style.fontSize = '166px';
      c1.bloco(668, `Até o Natal, toda compra acima de<br><b>${VALOR_BRINDE} no site</b> ganha <span class="dourado">um brinco de brinde</span>.`, 'texto', 'up', 1.1, 0.8);
      arco(c1, {
        top: 880, w: 460, hgt: 470, dt: 1.3, ilustrativa: true,
        joias: [Object.assign({}, brinco, { largura: 0.84, altura: 0.6, base: 0.22 })],
        faiscas: [[0.3, 0.45, 2.3, 0.9], [0.72, 0.52, 2.8, 1]],
      });

      // 2 · vitrine: as joias vão trocando
      const c2 = cena(4.2, 11.4);
      c2.bloco(232, 'Escolha a sua', 'kicker', 'fade', 0.1, 0.8);
      c2.bloco(276, 'Uma joia de fé', 'titulo', 'up', 0.2, 0.8).style.fontSize = '100px';
      c2.bloco(376, 'para o seu Natal', 'ouro', 'blur', 0.4, 0.9).style.fontSize = '104px';
      const passo = 0.72, t0 = c2.ini + 0.7;
      const troca = vitrine.map((_, i) => t0 + i * passo);
      const fimTroca = t0 + vitrine.length * passo;
      // a última joia fica até o fim da cena
      arco(c2, { top: 600, w: 540, hgt: 620, dt: 0.3, joias: vitrine, troca: troca.concat([null]) });
      vitrine.forEach((jo, i) => {
        const out = i < vitrine.length - 1 ? troca[i + 1] - 0.12 : c2.fim;
        const n = h('div', 'bloco nome-joia', jo.nome); n.style.top = '1262px';
        const d = h('div', 'bloco etiqueta', `${jo.detalhe} &nbsp;·&nbsp; ${jo.preco}`); d.style.top = '1346px';
        c2.el.appendChild(n); c2.el.appendChild(d);
        anim(n, 'up', troca[i] + 0.05, 0.45, out, { dist: 30, od: 0.25 });
        anim(d, 'up', troca[i] + 0.12, 0.45, out, { dist: 30, od: 0.25 });
      });
      const mais = h('div', 'mais', `<img src="${brinco.img}"><div class="tag">+ brinde</div>`);
      Object.assign(mais.style, { left: '700px', top: '1010px' });
      c2.el.appendChild(mais);
      anim(mais, 'pop', fimTroca - 0.3, 0.7, c2.fim, { rot: -10 });
      c2.bloco(1412, `<span class="pilula">${est()}Acima de ${VALOR_BRINDE}: brinco de brinde</span>`, '', 'pop', fimTroca - 0.1 - c2.ini, 0.6);

      // 3 · confiança + chamada
      const c3 = cena(11.4, null);
      const lg = c3.bloco(240, '<img src="assets/marca/logo-clara.png" style="width:360px">', '', 'blur', 0.1, 1.0);
      lg.style.lineHeight = 0;
      c3.bloco(470, 'Uma marca nova,', 'titulo', 'up', 0.35, 0.8).style.fontSize = '92px';
      c3.bloco(560, 'feita com cuidado', 'ouro', 'blur', 0.55, 0.9).style.fontSize = '100px';
      const foto = h('div', 'foto', '<img src="assets/marca/caixinha-egide.jpg">');
      Object.assign(foto.style, { top: '715px', width: '820px', height: '400px', marginLeft: '-410px' });
      c3.el.appendChild(foto); anim(foto, 'rise', c3.ini + 0.8, 0.9, null);
      const selos = h('div', 'selos grade');
      selos.style.top = '1150px';
      ['Garantia de 2 anos', 'Envio em 1 dia útil', 'Ouro 24k e prata 925', 'Caixinha de presente'].forEach((s, i) => {
        const e = h('div', 'selo', `${est()}<span>${s}</span>`);
        selos.appendChild(e);
        anim(e, 'up', c3.ini + 1.2 + i * 0.18, 0.6, null);
      });
      c3.el.appendChild(selos);
      const bt = c3.bloco(1372, `<span class="botao">${SITE}${SETA}</span>`, '', 'pop', 2.2, 0.7);
      const btn = bt.querySelector('.botao');
      FX.push((t) => { const T = t - c3.ini - 3; btn.style.transform = T > 0 ? `scale(${1 + 0.03 * Math.sin(T * 4)})` : ''; });
      return 16.0;
    },
  };

  const DURACAO = ROTEIROS[V.tipo](V);

  // ---------- quadro ----------
  function renderAt(t) {
    fundo(t);
    for (const a of ANIMS) aplicar(a, t);
    for (const f of FX) f(t);
    document.querySelectorAll('.ouro').forEach((o) => { o.style.backgroundPosition = `${50 + 50 * Math.sin(t * 0.9)}% 0`; });
  }

  window.VIDEO = V;
  window.DURACAO = DURACAO;
  window.renderAt = renderAt;

  const imgs = [...document.images];
  Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode().catch(() => {}))]).then(() => {
    document.documentElement.dataset.pronto = '1';
    if (P.has('render')) { document.body.classList.add('render'); renderAt(0); return; }
    if (P.has('t')) { renderAt(parseFloat(P.get('t'))); return; }
    const ini = performance.now();
    const loop = (agora) => { renderAt(((agora - ini) / 1000) % (DURACAO + 0.8)); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
})();
