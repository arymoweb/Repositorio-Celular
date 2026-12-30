// Vídeos virais da Égide (joguinhos para o orgânico). Cada quadro é desenhado em função do tempo t
// (segundos), então o render quadro a quadro sai idêntico à prévia no navegador.
//   video.html?video=tire-um-print        prévia em loop
//   video.html?video=tire-um-print&t=6.5  quadro parado no segundo 6,5
(function () {
  'use strict';
  const P = new URLSearchParams(location.search);
  const palco = document.getElementById('palco');
  const ANIMS = [];
  const CADA = [];
  const SONS = [];

  // ---------- utilidades ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const pr = (t, a, b) => clamp((t - a) / (b - a));
  const E = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    back: (p) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  };
  const som = (t, tipo, vol = 1) => SONS.push({ t: Math.round(t * 1000) / 1000, tipo, vol });
  const J = (f) => `assets/joias/${f}`;
  const ICONE = 'assets/marca/egide-icone.svg';
  const LOGO_CLARA = 'assets/marca/egide-logo-horizontal-clara.svg';
  const LOGO_ESCURA = 'assets/marca/egide-logo-horizontal.svg';
  function aleatorio(s) { s = (s * 9301 + 49297) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

  function h(tag, cls, html, pai) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    (pai || palco).appendChild(e);
    return e;
  }
  const pos = (e, css) => { Object.assign(e.style, css); return e; };

  // entrada a partir de t (duração d) e saída a partir de out (duração od)
  function anim(e, fx, t, d = 0.4, out = null, od = 0.3) { ANIMS.push({ e, fx, t, d, out, od }); return e; }
  function aplicar(a, t) {
    const s = a.e.style;
    if (t < a.t) { s.visibility = 'hidden'; return; }
    const pi = a.d ? clamp((t - a.t) / a.d) : 1;
    const po = a.out == null ? 0 : clamp((t - a.out) / a.od);
    if (po >= 1) { s.visibility = 'hidden'; return; }
    s.visibility = 'visible';
    const ei = E.out(pi), eo = E.in(po);
    let op = ei * (1 - eo), tf = '';
    switch (a.fx) {
      case 'nada': op = 1 - eo; break;
      case 'fade': break;
      case 'up': tf = `translateY(${(1 - ei) * 50 - eo * 30}px)`; break;
      case 'pop': { const b = pi < 1 ? E.back(pi) : 1; tf = `scale(${(0.55 + 0.45 * b) * (1 - eo * 0.2)})`; op = clamp(pi * 3) * (1 - eo); break; }
      case 'zoom': tf = `scale(${0.86 + 0.14 * ei + eo * 0.1})`; break;
      case 'slide': tf = `translateX(${(1 - ei) * 160 - eo * 160}px)`; break;
      case 'queda': tf = `translateY(${-(1 - ei) * 90}px) scale(${1 + (1 - ei) * 0.25})`; break;
    }
    s.opacity = op;
    s.transform = tf;
  }

  function fundo(semente) {
    const c = h('div', 'estrelas');
    const r = aleatorio(semente);
    const lista = [];
    for (let i = 0; i < 150; i++) {
      const s = h('span', null, null, c), t = 1 + r() * r() * 4.5;
      pos(s, { left: r() * 1080 + 'px', top: r() * 1920 + 'px', width: t + 'px', height: t + 'px', boxShadow: t > 3 ? `0 0 ${t * 3}px rgba(246,223,166,.8)` : 'none' });
      lista.push([s, 0.2 + r() * 0.6, 0.8 + r() * 2.2, r() * 6.28]);
    }
    CADA.push((t) => { for (const [s, b, v, f] of lista) s.style.opacity = (b * (0.65 + 0.35 * Math.sin(t * v + f))).toFixed(3); });
  }

  // brilho de estrelinhas em volta de um ponto (cx, cy) entre t0 e t0 + dur
  function faiscas(cx, cy, t0, raio = 260, n = 18, semente = 3, dur = 1.1) {
    const r = aleatorio(semente);
    const ps = [];
    for (let i = 0; i < n; i++) {
      const e = h('div', 'abs', '<svg viewBox="-10 -10 20 20" width="100%" height="100%"><path d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z" fill="#F6E2AE"/></svg>');
      const tam = 18 + r() * 30;
      pos(e, { width: tam + 'px', height: tam + 'px', zIndex: 9, filter: 'drop-shadow(0 0 8px rgba(246,226,174,.9))' });
      ps.push({ e, a: r() * 6.283, d: raio * (0.45 + r() * 0.55), atraso: r() * 0.25, tam });
    }
    CADA.push((t) => {
      for (const p of ps) {
        const q = (t - t0 - p.atraso) / dur;
        if (q < 0 || q > 1) { p.e.style.visibility = 'hidden'; continue; }
        const k = E.out(q);
        p.e.style.visibility = 'visible';
        p.e.style.left = cx + Math.cos(p.a) * p.d * k - p.tam / 2 + 'px';
        p.e.style.top = cy + Math.sin(p.a) * p.d * k - p.tam / 2 + 'px';
        p.e.style.opacity = Math.sin(Math.PI * q).toFixed(3);
        p.e.style.transform = `rotate(${q * 120}deg) scale(${0.4 + Math.sin(Math.PI * q)})`;
      }
    });
  }

  const VIDEOS = {};

  // =====================================================================
  // 1. TIRE UM PRINT: versículo + joia trocando rápido; a pessoa pausa ou tira print
  // =====================================================================
  VIDEOS['tire-um-print'] = () => {
    fundo(11);
    const CARTAS = [
      ['pingente-pomba.png', 'Colar Pentecostes', 'Todos ficaram cheios do Espírito Santo.', 'Atos 2:4'],
      ['pingente-fe.png', 'Colar Fé que Brilha', 'A fé é a certeza de coisas que se esperam.', 'Hebreus 11:1'],
      ['pingente-sao-miguel.png', 'Colar São Miguel Arcanjo', 'Aos seus anjos dará ordens a teu respeito, para que te guardem.', 'Salmos 91:11'],
      ['brinco-nossa-senhora-zirconias-azuis-prata-925.png', 'Brinco Manto de Maria', 'Alegra-te, muito favorecida! O Senhor é contigo.', 'Lucas 1:28'],
      ['pingente-crucifixo.png', 'Colar Crucifixo', 'Deus amou o mundo de tal maneira que deu o seu Filho unigênito.', 'João 3:16'],
      ['pingente-cruz-radiante.png', 'Colar Cruz Radiante', 'Eu sou a luz do mundo.', 'João 8:12'],
      ['pingente-ponto-de-luz.png', 'Colar Ponto de Luz', 'Vós sois a luz do mundo.', 'Mateus 5:14'],
      ['brinco-coracao-ponto-de-luz-prata-925.png', 'Brinco Coração de Luz', 'O amor jamais acaba.', '1 Coríntios 13:8'],
      ['brinco-cruz-luz-do-mundo-prata-925.png', 'Brinco Luz do Mundo', 'Não temas, porque eu sou contigo.', 'Isaías 41:10'],
      ['colar-sao-jorge.png', 'Colar São Jorge', 'Sê forte e corajoso; não temas.', 'Josué 1:9'],
      ['brinco-argolinha-medalha-sao-bento.png', 'Argolinha Bendita', 'Deus é o nosso refúgio e fortaleza.', 'Salmos 46:1'],
      ['pulseira-nossa-senhora-espirito-santo-cruz.png', 'Pulseira Fé Inteira', 'O Senhor é o meu pastor; nada me faltará.', 'Salmos 23:1'],
      ['kit-fe-completa.png', 'Kit Fé Completa', 'Tudo posso naquele que me fortalece.', 'Filipenses 4:13'],
    ];
    const T0 = 0.6, PASSO = 0.16, FIM = 12.6, DUR = 15;
    anim(pos(h('div', 'gancho', 'Tire um <em>print</em> 📸'), { top: '228px', fontSize: '108px' }), 'nada', 0);
    anim(pos(h('div', 'sub', 'O versículo que parar na sua tela é a palavra de Deus pra você hoje 🙏'), { top: '360px' }), 'nada', 0);
    const cartao = h('div', 'cartao');
    const faces = CARTAS.map(([img, nome, vers, ref]) => h('div', 'face',
      `<div class="foto"><img src="${J(img)}"></div><div class="nome">${nome}</div><div class="linha"></div><div class="vers">“${vers}”</div><div class="ref">${ref}</div>`, cartao));
    const fim = h('div', 'face fim',
      `<img class="icone" src="${ICONE}"><div class="pergunta">Qual versículo<br>saiu pra você?</div><div class="cta">Comenta aqui 👇</div><img class="logo" src="${LOGO_ESCURA}">`, cartao);
    const dica = pos(h('div', 'ctr dica', '👆 segura a tela ou tira print'), { top: '1428px' });
    for (let k = 1; T0 + (k - 1) * PASSO < FIM; k++) som(T0 + (k - 1) * PASSO, 'clique', 0.6);
    som(FIM, 'whoosh', 0.9);
    som(FIM + 0.2, 'ding', 0.7);
    CADA.push((t) => {
      let idx = t < T0 ? 0 : (Math.floor((Math.min(t, FIM - 0.001) - T0) / PASSO) + 1) % faces.length;
      const noFim = t >= FIM + 0.15;
      faces.forEach((f, i) => { f.style.visibility = !noFim && i === idx ? 'visible' : 'hidden'; });
      fim.style.visibility = noFim ? 'visible' : 'hidden';
      let sx = 1;
      if (t >= FIM && t < FIM + 0.15) sx = 1 - E.in(pr(t, FIM, FIM + 0.15));
      else if (t >= FIM + 0.15 && t < FIM + 0.32) sx = E.out(pr(t, FIM + 0.15, FIM + 0.32));
      cartao.style.transform = `scaleX(${Math.max(0.001, sx)})`;
      dica.style.opacity = t < FIM ? (0.55 + 0.45 * Math.sin(t * 6)).toFixed(3) : 0;
    });
    return { dur: DUR, capa: 0.3 };
  };

  // =====================================================================
  // 2. ESCOLHA UMA CAIXINHA: 1, 2 ou 3, depois abre uma por uma
  // =====================================================================
  VIDEOS['escolha-uma-caixinha'] = () => {
    fundo(23);
    const ITENS = [
      ['colar-espirito-santo-asas-abertas.png', 'Colar Pentecostes', 'Você é luz por onde passa ✨'],
      ['colar-fe-cravejado-zirconia.png', 'Colar Fé que Brilha', 'Sua fé brilha mais que tudo 💛'],
      ['kit-fe-completa.png', 'Kit Fé Completa', 'Você tirou o kit completo 😱'],
    ];
    const CX = [190, 510, 830], TOPO = 1070;
    const R = [4.9, 8.3, 11.7], FIM = 15.3, DUR = 18;
    const PALCO_C = [540, 712], SLOT_Y = TOPO + 30;

    anim(pos(h('div', 'gancho', 'Escolha uma<br><em>caixinha</em> 🎁'), { top: '222px' }), 'nada', 0, 0, FIM, 0.3);
    anim(pos(h('div', 'gancho', 'Qual você<br><em>escolheu?</em>'), { top: '222px' }), 'up', FIM + 0.25, 0.4);
    anim(pos(h('div', 'sub', '1, 2 ou 3? Escolhe <span class="destaque">antes</span> de abrir 👀'), { top: '444px' }), 'nada', 0, 0, 2.9, 0.25);
    ['3', '2', '1'].forEach((n, i) => {
      const t = 3.0 + i * 0.62;
      anim(pos(h('div', 'ctr contagem', n), { top: '560px' }), 'pop', t, 0.3, t + 0.5, 0.12);
      som(t, i === 2 ? 'tick2' : 'tick', 0.9);
    });

    const caixas = CX.map((cx, i) => {
      const slot = pos(h('div', 'caixa-slot'), { left: cx - 120 + 'px', top: TOPO + 'px' });
      anim(slot, 'nada', 0);
      const brilho = pos(h('div', 'brilho', null, slot), { left: '-110px', top: '-150px', width: '460px', height: '460px' });
      const caixa = h('div', 'caixa', null, slot);
      h('div', 'base', null, caixa);
      const tampa = h('div', 'tampa', `<img src="${ICONE}">`, caixa);
      h('div', 'num', String(i + 1), caixa);
      return { slot, caixa, tampa, brilho };
    });

    const joias = ITENS.map(([img], i) => {
      const e = h('div', 'joia-voa', `<img src="${J(img)}">`);
      return e;
    });
    const rotulos = ITENS.map(([, nome, frase], i) => {
      const fim = i < 2 ? R[i + 1] : FIM;
      return anim(pos(h('div', 'ctr rotulo', `<div class="n">${i + 1} · ${nome}</div><div class="frase">${frase}</div>`), { top: '918px' }), 'up', R[i] + 0.95, 0.4, fim - 0.05, 0.25);
    });

    R.forEach((r, i) => {
      som(r, 'chacoalha', 0.7);
      som(r + 0.35, 'whoosh', 0.9);
      som(r + 0.55, 'brilho', 0.8);
      som(r + 0.62, i === 2 ? 'tada' : 'ding', 0.8);
      faiscas(PALCO_C[0], PALCO_C[1], r + 0.55, 300, i === 2 ? 26 : 18, 7 + i);
    });
    som(FIM, 'whoosh', 0.6);
    som(FIM + 0.3, 'ding', 0.6);

    // confete no kit
    const rc = aleatorio(41);
    const CORES = ['#F1D29A', '#FBF7EF', '#C99A4A', '#6F8FC9', '#E9C987'];
    const confetes = [];
    for (let i = 0; i < 80; i++) {
      const e = pos(h('div', 'confete'), { background: CORES[i % CORES.length] });
      const ang = -Math.PI / 2 + (rc() - 0.5) * 2.4;
      confetes.push({ e, vx: Math.cos(ang) * (500 + rc() * 900), vy: Math.sin(ang) * (900 + rc() * 900), rot: rc() * 720 - 360, atraso: rc() * 0.12 });
    }
    const TC = R[2] + 0.6;

    CADA.push((t) => {
      // caixas: chacoalham, a tampa voa e brilha por trás
      caixas.forEach((c, i) => {
        const r = R[i];
        let rot = 0;
        if (t >= r && t < r + 0.38) rot = Math.sin((t - r) * 44) * 6 * (1 - pr(t, r, r + 0.38));
        const bob = t < R[0] ? Math.sin(2 * Math.PI * (t * 0.9 + i * 0.33)) * 10 : 0;
        c.caixa.style.transform = `translateY(${bob.toFixed(2)}px) rotate(${rot}deg)`;
        const ativa = R.findIndex((x, k) => t >= x && t < (k < 2 ? R[k + 1] : FIM));
        c.slot.style.filter = ativa >= 0 && ativa !== i ? 'brightness(.55)' : 'none';
        const pt = pr(t, r + 0.35, r + 0.8);
        c.tampa.style.transform = `translate(${-40 * E.out(pt)}px, ${-300 * E.out(pt)}px) rotate(${-32 * E.out(pt)}deg)`;
        c.tampa.style.opacity = (1 - pt).toFixed(3);
        const b = pr(t, r + 0.4, r + 0.9);
        const depois = t > (i < 2 ? R[i + 1] : FIM) ? 0.45 : 1;
        c.brilho.style.opacity = (b * depois * (0.85 + 0.15 * Math.sin(t * 5))).toFixed(3);
      });
      // joias: saem da caixa, crescem no centro e depois voltam para cima da caixa
      joias.forEach((e, i) => {
        const r = R[i], volta = i < 2 ? R[i + 1] : FIM;
        if (t < r + 0.5) { e.style.visibility = 'hidden'; return; }
        e.style.visibility = 'visible';
        const slot = [CX[i], SLOT_Y], esc0 = 0.34;
        let p;
        if (t < r + 1.05) p = E.back(pr(t, r + 0.5, r + 1.05));
        else if (t < volta) p = 1;
        else p = 1 - E.inOut(pr(t, volta, volta + 0.45));
        const x = lerp(slot[0], PALCO_C[0], p), y = lerp(slot[1], PALCO_C[1], p);
        const s = lerp(esc0, 1, p) * (p === 1 ? 1 + 0.02 * Math.sin(t * 3) : 1);
        e.style.left = x - 220 + 'px';
        e.style.top = y - 200 + 'px';
        e.style.transform = `scale(${s})`;
        e.style.opacity = clamp((t - r - 0.5) * 6).toFixed(3);
      });
      // confete
      for (const c of confetes) {
        const q = t - TC - c.atraso;
        if (q < 0 || q > 2.6) { c.e.style.visibility = 'hidden'; continue; }
        c.e.style.visibility = 'visible';
        c.e.style.left = PALCO_C[0] + c.vx * q * 0.55 + 'px';
        c.e.style.top = PALCO_C[1] + c.vy * q + 900 * q * q + 'px';
        c.e.style.transform = `rotate(${c.rot * q}deg) scaleY(${Math.cos(q * 9 + c.rot)})`;
        c.e.style.opacity = (1 - pr(q, 1.8, 2.6)).toFixed(3);
      }
    });

    // final
    anim(pos(h('div', 'ctr', `<img src="${ICONE}" style="height:150px">`), { top: '540px' }), 'pop', FIM + 0.45, 0.45);
    anim(pos(h('div', 'ctr final-medio', 'Comenta o número 👇'), { top: '730px' }), 'up', FIM + 0.6, 0.4);
    anim(pos(h('div', 'ctr final-peq', 'egidejoias.com.br'), { top: '820px' }), 'up', FIM + 0.75, 0.4);
    return { dur: DUR, capa: 1.2 };
  };

  // =====================================================================
  // 3. ACHE A JOIA DIFERENTE: 3 fases de 5 segundos
  // =====================================================================
  VIDEOS['ache-a-diferente'] = () => {
    fundo(37);
    const FASES = [
      { chip: 'Fase 1 · fácil', img: 'pingente-fe.png', alvo: 26, estilo: 'grayscale(1) brightness(1.18) contrast(1.05)', tf: '' },
      { chip: 'Fase 2 · média', img: 'brinco-manto-um.png', alvo: 10, estilo: '', tf: 'scaleX(-1)' },
      { chip: 'Fase 3 · difícil', img: 'pingente-pomba.png', alvo: 33, estilo: '', tf: 'rotate(15deg)' },
    ];
    // [entra, timer início, revela, sai]
    const TEMPOS = [[0, 1.0, 6.0, 7.6], [7.75, 8.2, 13.2, 14.8], [14.95, 15.4, 20.4, 22.0]];
    const FIM = 22.15, DUR = 25.5;
    anim(pos(h('div', 'gancho', 'Ache a joia<br><em>diferente</em> 👀'), { top: '214px' }), 'nada', 0, 0, FIM - 0.1, 0.3);

    const barra = h('div', 'barra');
    const fill = h('i', null, null, barra);
    anim(barra, 'nada', 0, 0, FIM - 0.1, 0.3);

    FASES.forEach((f, k) => {
      const [ent, t0, rev, sai] = TEMPOS[k];
      anim(h('div', 'chip-linha', `<span class="chip">${f.chip}</span>`), k === 0 ? 'nada' : 'pop', ent, k === 0 ? 0 : 0.35, sai, 0.2).style.top = '440px';
      const g = h('div', 'grade');
      const cels = [];
      for (let i = 0; i < 42; i++) {
        const c = h('div', 'cel', `<img src="${J(f.img)}">`, g);
        const img = c.firstChild;
        if (i === f.alvo) { img.style.filter = (f.estilo ? f.estilo + ' ' : '') + 'drop-shadow(0 6px 8px rgba(0,0,0,.45))'; img.style.transform = f.tf; }
        cels.push(c);
      }
      anim(g, k === 0 ? 'nada' : 'zoom', ent, k === 0 ? 0 : 0.35, sai, 0.25);
      // anel dourado em volta da diferente
      const col = f.alvo % 6, lin = Math.floor(f.alvo / 6);
      const cx = 120 + col * 140 + 70, cy = 572 + lin * 126 + 63;
      const anel = pos(h('div', 'anel', '<svg viewBox="0 0 200 200" width="200" height="200"><circle cx="100" cy="100" r="88" fill="none" stroke="#F6E2AE" stroke-width="9" stroke-linecap="round" stroke-dasharray="553" stroke-dashoffset="553" transform="rotate(-90 100 100)"/></svg>'), { left: cx - 100 + 'px', top: cy - 100 + 'px' });
      const circ = anel.querySelector('circle');
      faiscas(cx, cy, rev + 0.15, 170, 14, 13 + k, 0.9);
      if (k > 0) som(ent, 'whoosh', 0.8);
      for (let s = 0; s < 5; s++) som(t0 + s, s < 3 ? 'tick' : 'tick2', 0.85);
      som(t0 + 3.5, 'tick2', 0.85); som(t0 + 4.5, 'tick2', 0.85);
      som(rev, 'ding', 0.9); som(rev + 0.1, 'brilho', 0.7);
      CADA.push((t) => {
        const vis = t >= ent && t < sai + 0.25;
        anel.style.visibility = vis && t >= rev ? 'visible' : 'hidden';
        circ.setAttribute('stroke-dashoffset', (553 * (1 - E.out(pr(t, rev, rev + 0.45)))).toFixed(1));
        anel.style.opacity = (1 - pr(t, sai, sai + 0.2)).toFixed(3);
        const d = pr(t, rev, rev + 0.3);
        cels.forEach((c, i) => {
          if (i === f.alvo) c.style.transform = `scale(${1 + 0.35 * E.back(d)})`;
          else c.style.opacity = (1 - 0.8 * d).toFixed(3);
        });
        if (t >= t0 - 0.3 && t < sai) {
          const p = pr(t, t0, rev);
          fill.style.transform = `scaleX(${(1 - p).toFixed(4)})`;
          fill.style.background = p > 0.7 ? 'linear-gradient(90deg,#E2654A,#F09A6B)' : '';
        }
      });
    });

    anim(pos(h('div', 'ctr final-grande', 'Achou as 3? 🏆'), { top: '560px' }), 'pop', FIM + 0.2, 0.45);
    anim(pos(h('div', 'ctr final-medio', 'Comenta <span class="destaque">ACHEI</span> 👇'), { top: '760px' }), 'up', FIM + 0.45, 0.4);
    anim(pos(h('div', 'ctr final-peq', 'e marca a amiga mais atenta 😅'), { top: '860px' }), 'up', FIM + 0.6, 0.4);
    anim(pos(h('div', 'ctr', `<img class="logo-clara" src="${LOGO_CLARA}">`), { top: '1060px' }), 'fade', FIM + 0.8, 0.5);
    som(FIM + 0.2, 'tada', 0.7);
    return { dur: DUR, capa: 0.5 };
  };

  // =====================================================================
  // 4. QUIZ BÍBLICO: 3 perguntas, 4 segundos cada
  // =====================================================================
  VIDEOS['quiz-biblico'] = () => {
    fundo(53);
    const QS = [
      { img: 'pingente-pomba.png', q: 'Em que dia o Espírito Santo desceu sobre os apóstolos?', ops: ['Páscoa', 'Pentecostes', 'Natal'], certa: 1,
        ref: '📖 Atos 2:1-4', p: 'inspirou o nosso Colar Pentecostes 🕊️' },
      { img: 'pingente-sao-miguel.png', q: 'Qual anjo lutou contra o dragão no Apocalipse?', ops: ['Gabriel', 'Rafael', 'Miguel'], certa: 2,
        ref: '📖 Apocalipse 12:7', p: 'é ele no nosso Colar São Miguel Arcanjo ⚔️' },
      { img: 'pingente-cruz-radiante.png', q: 'Quantos livros tem o Novo Testamento?', ops: ['27', '33', '39'], certa: 0,
        ref: '📖 De Mateus ao Apocalipse', p: 'são 27 livros, na Bíblia católica e na evangélica' },
    ];
    const INI = 1.9, BLOCO = 7.2, FIM = INI + 3 * BLOCO, DUR = FIM + 3.6;
    anim(pos(h('div', 'gancho', 'Só quem conhece a <em>Bíblia</em> acerta as 3 📖'), { top: '560px', fontSize: '106px' }), 'nada', 0, 0, INI - 0.25, 0.25);
    anim(pos(h('div', 'sub', 'conta quantas você acertou ✍️'), { top: '1060px' }), 'nada', 0, 0, INI - 0.25, 0.25);

    QS.forEach((Q, k) => {
      const q0 = INI + k * BLOCO, rev = q0 + 4.8, sai = q0 + 6.85;
      som(q0, 'whoosh', 0.7);
      anim(pos(h('div', 'chip-linha', `<span class="chip">Pergunta ${k + 1} de 3</span>`), { top: '236px' }), 'slide', q0, 0.35, sai, 0.3);
      anim(h('div', 'pergunta-img', `<img src="${J(Q.img)}">`), 'pop', q0 + 0.05, 0.45, sai, 0.3);
      anim(h('div', 'pergunta-txt', Q.q), 'slide', q0 + 0.05, 0.35, sai, 0.3);
      const ops = Q.ops.map((o, i) => {
        const e = pos(h('div', 'opcao', `<span class="letra">${'ABC'[i]}</span><span>${o}</span><span class="marca">✅</span>`), { top: 828 + i * 138 + 'px' });
        anim(e, 'slide', q0 + 0.3 + i * 0.12, 0.35, sai, 0.3);
        som(q0 + 0.3 + i * 0.12, 'pop', 0.45);
        return e;
      });
      // relógio de 4 segundos
      const rel = h('div', 'relogio', '<svg viewBox="0 0 150 150" width="150" height="150"><circle cx="75" cy="75" r="64" fill="rgba(10,19,34,.55)" stroke="rgba(251,247,239,.15)" stroke-width="10"/><circle class="v" cx="75" cy="75" r="64" fill="none" stroke="#F1D29A" stroke-width="10" stroke-linecap="round" stroke-dasharray="402" transform="rotate(-90 75 75)"/></svg><b>4</b>');
      anim(rel, 'pop', q0 + 0.7, 0.3, rev, 0.2);
      const arco = rel.querySelector('.v'), num = rel.querySelector('b');
      for (let s = 0; s < 4; s++) som(q0 + 0.8 + s, s < 3 ? 'tick' : 'tick2', 0.85);
      som(rev, 'ding', 0.9); som(rev + 0.08, 'brilho', 0.6);
      anim(pos(h('div', 'ctr fato', `<div class="r">${Q.ref}</div><div class="p">${Q.p}</div>`), { top: '1268px' }), 'up', rev + 0.25, 0.4, sai, 0.3);
      CADA.push((t) => {
        const p = pr(t, q0 + 0.8, rev);
        arco.setAttribute('stroke-dashoffset', (402 * p).toFixed(1));
        num.textContent = String(clamp(4 - Math.floor(t - q0 - 0.8), 1, 4));
        arco.setAttribute('stroke', p > 0.74 ? '#F09A6B' : '#F1D29A');
        ops.forEach((e, i) => {
          const revelado = t >= rev;
          e.classList.toggle('certa', revelado && i === Q.certa);
          if (revelado) {
            if (i === Q.certa) {
              const b = pr(t, rev, rev + 0.35);
              const base = e.style.transform.replace(/scale\([^)]*\)/, '');
              e.style.transform = `${base} scale(${1 + 0.06 * Math.sin(Math.PI * b)})`;
            } else e.style.opacity = String(Math.min(+e.style.opacity || 1, 0.35));
          }
        });
      });
    });

    anim(pos(h('div', 'ctr final-medio', 'Quantas você acertou?'), { top: '520px', fontSize: '76px' }), 'up', FIM + 0.1, 0.4);
    anim(pos(h('div', 'ctr keycaps', '0️⃣1️⃣2️⃣3️⃣'), { top: '650px' }), 'pop', FIM + 0.3, 0.45);
    anim(pos(h('div', 'ctr final-medio', 'Comenta aqui 👇'), { top: '840px' }), 'up', FIM + 0.5, 0.4);
    anim(pos(h('div', 'ctr final-peq', 'e manda pra quem diz que<br>sabe tudo da Bíblia 😅'), { top: '950px' }), 'up', FIM + 0.65, 0.4);
    anim(pos(h('div', 'ctr', `<img class="logo-clara" src="${LOGO_CLARA}">`), { top: '1160px' }), 'fade', FIM + 0.85, 0.5);
    som(FIM + 0.3, 'tada', 0.6);
    return { dur: DUR, capa: 0.4 };
  };

  // =====================================================================
  // 5. SEU MÊS DE ANIVERSÁRIO ESCOLHE SUA JOIA
  // =====================================================================
  VIDEOS['mes-de-aniversario'] = () => {
    fundo(71);
    const MESES = [
      ['Janeiro', 'pingente-fe.png', 'Colar Fé que Brilha'],
      ['Fevereiro', 'brinco-coracao-ponto-de-luz-prata-925.png', 'Brinco Coração de Luz'],
      ['Março', 'brinco-cruz-luz-do-mundo-prata-925.png', 'Brinco Luz do Mundo'],
      ['Abril', 'pingente-crucifixo.png', 'Colar Crucifixo'],
      ['Maio', 'pulseira-nossa-senhora-espirito-santo-cruz.png', 'Pulseira Fé Inteira'],
      ['Junho', 'pingente-pomba.png', 'Colar Pentecostes'],
      ['Julho', 'pingente-ponto-de-luz.png', 'Colar Ponto de Luz'],
      ['Agosto', 'brinco-argolinha-medalha-sao-bento.png', 'Argolinha Bendita'],
      ['Setembro', 'pingente-sao-miguel.png', 'Colar São Miguel'],
      ['Outubro', 'brinco-nossa-senhora-zirconias-azuis-prata-925.png', 'Brinco Manto de Maria'],
      ['Novembro', 'pingente-cruz-radiante.png', 'Colar Cruz Radiante'],
      ['Dezembro', 'kit-fe-completa.png', 'Kit Fé Completa'],
    ];
    const FIM = 11.8, DUR = 14.5;
    anim(pos(h('div', 'gancho', 'Seu mês de aniversário<br>escolhe sua <em>joia</em> 🎂'), { top: '222px', fontSize: '70px', lineHeight: '1.06' }), 'nada', 0, 0, FIM, 0.35);
    anim(pos(h('div', 'chip-linha', '<span class="chip cheio">Comenta o seu mês 👇</span>'), { top: '392px' }), 'pop', 4.4, 0.4, FIM, 0.3);
    som(4.4, 'ding', 0.6);
    anim(pos(h('div', 'ctr', `<img src="${LOGO_CLARA}" style="height:120px">`), { top: '250px' }), 'up', FIM + 0.3, 0.45);
    const grade = h('div', 'meses');
    const reflexos = [];
    MESES.forEach(([m, img, nome], i) => {
      const t = i === 0 ? 0 : 0.45 + i * 0.3;
      const e = h('div', 'mes', `<div class="m">${m.toUpperCase()}</div><div class="f"><img src="${J(img)}"></div><div class="j">${nome}</div>`, grade);
      anim(e, i === 0 ? 'nada' : 'pop', t, 0.35);
      if (i > 0) som(t, 'pop', 0.55);
      reflexos.push([h('div', 'reflexo', null, e), (i % 3) + Math.floor(i / 3)]);
    });
    CADA.push((t) => {
      for (const [r, ordem] of reflexos) {
        const ciclo = ((t - 4.6 - ordem * 0.12) % 2.6 + 2.6) % 2.6;
        const p = t < 4.6 ? 0 : clamp(ciclo / 0.9);
        r.style.backgroundPosition = `${100 - p * 100}% 0`;
        r.style.opacity = t < 4.6 || ciclo > 0.9 ? 0 : 1;
      }
    });
    return { dur: DUR, capa: 6 };
  };

  // ---------- montagem ----------
  const ID = VIDEOS[P.get('video')] ? P.get('video') : Object.keys(VIDEOS)[0];
  const cfg = VIDEOS[ID]();
  window.LISTA = Object.keys(VIDEOS);
  window.DURACAO = cfg.dur;
  window.CAPA = cfg.capa;
  window.SONS = SONS.sort((a, b) => a.t - b.t);
  window.renderAt = (t) => { for (const a of ANIMS) aplicar(a, t); for (const f of CADA) f(t); };

  const imgs = [...palco.querySelectorAll('img')];
  Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode().catch(() => null))]).then(() => {
    window.renderAt(P.has('t') ? +P.get('t') : 0);
    document.documentElement.dataset.pronto = '1';
    if (P.has('render') || P.has('t')) return;
    const t0 = performance.now();
    const loop = (now) => { window.renderAt(((now - t0) / 1000) % cfg.dur); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
})();
