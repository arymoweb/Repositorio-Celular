// Estúdio Égide · vídeos com movimento, feitos no navegador (sem IA, sem custo, sem limite)
// Cada estilo desenha um quadro a partir do tempo t, então a prévia e o arquivo final são iguais.
(function () {
  'use strict';
  const COR = { azul: '#0E1A2B', creme: '#FBF7EF', bege: '#F3EADB', ouro: '#E9C987', ouroEsc: '#A8792F', vinho: '#6E1323' };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (p) => 1 - Math.pow(1 - clamp(p), 3);
  const easeInOut = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const janela = (t, a, b, d = 0.45) => Math.min(ease((t - a) / d), 1 - ease((t - (b - d)) / d));

  const FORMATOS = { '9x16': [1080, 1920], '4x5': [1080, 1350], '1x1': [1080, 1080] };

  const ESTILOS = {
    brilho: { nome: 'Brilho', desc: '1 foto, zoom lento e reflexo dourado', min: 1 },
    carrossel: { nome: 'Carrossel', desc: '2 a 4 fotos com transições suaves', min: 2 },
    oferta: { nome: 'Oferta', desc: 'Faixa de oferta e preço em destaque', min: 1 },
    revelacao: { nome: 'Revelação', desc: 'Começa no escuro e a joia aparece', min: 1 },
  };

  let logoClaro = null;
  function carregarLogo() {
    if (logoClaro) return Promise.resolve(logoClaro);
    return new Promise((ok) => { const i = new Image(); i.onload = () => ok((logoClaro = i)); i.onerror = () => ok(null); i.src = 'assets/egide-logo-horizontal-clara.png'; });
  }

  // ---------- desenho ----------
  function cobrir(ctx, img, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const r = Math.max(w / iw, h / ih) * zoom;
    const sw = w / r, sh = h / r;
    const sx = clamp(fx * iw - sw / 2, 0, iw - sw), sy = clamp(fy * ih - sh / 2, 0, ih - sh);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function caixa(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function texto(ctx, s, x, y, { fonte, cor = '#fff', alinhar = 'center', espaco = 0, sombra = true, alfa = 1, max = 0 }) {
    if (!s || alfa <= 0) return 0;
    ctx.save();
    ctx.globalAlpha *= alfa;
    ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = alinhar; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = espaco + 'px';
    if (sombra) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3; }
    let tam = parseFloat(/(\d+)px/.exec(fonte)[1]);
    if (max) while (ctx.measureText(s).width > max && tam > 20) { tam -= 2; ctx.font = fonte.replace(/\d+px/, tam + 'px'); }
    ctx.fillText(s, x, y);
    const w = ctx.measureText(s).width;
    ctx.restore();
    return w;
  }
  function estrela(ctx, x, y, r, alfa) {
    if (alfa <= 0) return;
    ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(x, y); ctx.fillStyle = '#fff8e6';
    ctx.shadowColor = 'rgba(255,230,170,.9)'; ctx.shadowBlur = r * 1.6;
    ctx.beginPath(); ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0); ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
    ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0); ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
    ctx.fill(); ctx.restore();
  }
  // faixa de luz diagonal que atravessa a imagem
  function reflexo(ctx, W, H, p, forca = 0.22) {
    if (p <= 0 || p >= 1) return;
    const x = -W * 0.6 + p * W * 2.2;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(x - 260, 0, x + 260, H * 0.35);
    g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(0.5, `rgba(255,240,210,${forca})`); g.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function degrades(ctx, W, H, topo = 0.55, base = 0.75) {
    let g = ctx.createLinearGradient(0, 0, 0, H * 0.32);
    g.addColorStop(0, `rgba(8,14,24,${topo})`); g.addColorStop(1, 'rgba(8,14,24,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.32);
    g = ctx.createLinearGradient(0, H * 0.55, 0, H);
    g.addColorStop(0, 'rgba(8,14,24,0)'); g.addColorStop(1, `rgba(8,14,24,${base})`);
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  }
  // posições de brilhos fixas por vídeo (sem aleatório a cada quadro)
  function brilhos(seed, n) {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: n }, () => ({ x: 0.2 + rnd() * 0.6, y: 0.3 + rnd() * 0.4, r: 14 + rnd() * 18, t: rnd() * 0.8, f: 0.6 + rnd() * 0.9 }));
  }

  // zona segura: no 9:16 evita os 14% de cima e os 20% de baixo (nome do perfil, legenda e botões do Reels)
  function zonas(W, H) {
    if (H / W > 1.6) return { topo: H * 0.15, base: H * 0.78 };
    if (H / W > 1.15) return { topo: H * 0.07, base: H * 0.9 };
    return { topo: H * 0.07, base: H * 0.9 };
  }

  function blocoTitulo(ctx, W, H, o, t, t0, y) {
    const a1 = ease((t - t0) / 0.6), a2 = ease((t - t0 - 0.25) / 0.7), a3 = ease((t - t0 - 0.6) / 0.6);
    // cartão escuro translúcido atrás do texto: lê bem em foto clara ou escura
    if (a1 > 0 && (o.nome || o.chamada || o.preco)) {
      ctx.save();
      ctx.font = '600 84px Cormorant';
      const wNome = Math.min(W - 140, ctx.measureText(o.nome || '').width);
      ctx.font = '500 34px Jost';
      const wLinha = ctx.measureText([o.preco, o.detalhe].filter(Boolean).join('  ·  ')).width;
      const cw = Math.min(W - 80, Math.max(wNome, wLinha, 360) + 110);
      const topo = y - 150, alt = (o.preco || o.detalhe ? 250 : 200);
      ctx.globalAlpha *= a1;
      ctx.fillStyle = 'rgba(14,26,43,.62)';
      ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 30;
      caixa(ctx, (W - cw) / 2, topo + (1 - a1) * 18, cw, alt, 36); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(233,201,135,.45)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    texto(ctx, (o.chamada || '').toUpperCase(), W / 2, y - 92 + (1 - a1) * 16, { fonte: '500 26px Jost', cor: COR.ouro, espaco: 9, alfa: a1 });
    texto(ctx, o.nome, W / 2, y + (1 - a2) * 22, { fonte: '600 84px Cormorant', alfa: a2, max: W - 140 });
    let yy = y + 64;
    if (o.preco || o.detalhe) {
      const s = [o.preco, o.detalhe].filter(Boolean).join('  ·  ');
      texto(ctx, s, W / 2, yy + (1 - a3) * 14, { fonte: '500 34px Jost', cor: COR.creme, alfa: a3, max: W - 140 });
      yy += 50;
    }
    return yy;
  }

  function cartaoFinal(ctx, W, H, o, t, t0) {
    const a = ease((t - t0) / 0.6);
    if (a <= 0) return;
    const z = zonas(W, H);
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
    g.addColorStop(0, 'rgba(14,26,43,0)'); g.addColorStop(0.55, 'rgba(14,26,43,.82)'); g.addColorStop(1, 'rgba(14,26,43,.96)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.45, W, H * 0.55);
    ctx.restore();
    const yb = z.base;
    if (logoClaro) {
      const lw = 330, lh = lw * logoClaro.height / logoClaro.width;
      ctx.save(); ctx.globalAlpha = a; ctx.drawImage(logoClaro, (W - lw) / 2, yb - 230 - lh + (1 - a) * 20, lw, lh); ctx.restore();
    }
    const a2 = ease((t - t0 - 0.35) / 0.6);
    texto(ctx, o.final || 'egidejoias.com.br', W / 2, yb - 120 + (1 - a2) * 14, { fonte: '600 44px Jost', alfa: a2, max: W - 120 });
    // botão
    const a3 = ease((t - t0 - 0.7) / 0.5);
    if (a3 > 0) {
      const bw = 380, bh = 84, bx = (W - bw) / 2, by = yb - 80;
      const pulso = 1 + 0.03 * Math.sin((t - t0) * 5) * a3;
      ctx.save(); ctx.globalAlpha = a3; ctx.translate(W / 2, by + bh / 2); ctx.scale(pulso, pulso); ctx.translate(-W / 2, -(by + bh / 2));
      const gb = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      gb.addColorStop(0, '#E2C089'); gb.addColorStop(0.5, '#F6DFA6'); gb.addColorStop(1, '#C99A4B');
      ctx.fillStyle = gb; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; caixa(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
      ctx.restore();
      texto(ctx, 'COMPRAR AGORA', W / 2, by + 54, { fonte: '600 32px Jost', cor: COR.azul, espaco: 3, sombra: false, alfa: a3 });
    }
  }

  function faixaOferta(ctx, W, H, s, t, t0, y) {
    if (!s) return;
    const a = ease((t - t0) / 0.55);
    if (a <= 0) return;
    ctx.save(); ctx.font = '600 46px Cormorant';
    const w = Math.min(W - 100, ctx.measureText(s).width + 90), h = 92, x = (W - w) / 2, yy = y + (1 - a) * -30;
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#5E0F1E'); g.addColorStop(0.5, '#8A1A2E'); g.addColorStop(1, '#5E0F1E');
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 26; caixa(ctx, x, yy, w, h, 22); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(233,201,135,.85)'; ctx.lineWidth = 2; ctx.stroke();
    // brilho correndo
    ctx.save(); caixa(ctx, x, yy, w, h, 22); ctx.clip();
    const px = x - 200 + (((t - t0) * 420) % (w + 400));
    const gl = ctx.createLinearGradient(px - 120, 0, px + 120, 0);
    gl.addColorStop(0, 'rgba(255,240,210,0)'); gl.addColorStop(0.5, 'rgba(255,240,210,.28)'); gl.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = gl; ctx.fillRect(x, yy, w, h); ctx.restore();
    ctx.restore();
    texto(ctx, s, W / 2, yy + 60, { fonte: '600 46px Cormorant', cor: '#fff', sombra: false, alfa: a, max: w - 50 });
  }

  // ---------- estilos ----------
  function desenhar(ctx, o, t) {
    t = Math.max(0, t || 0);
    const [W, H] = FORMATOS[o.formato] || FORMATOS['9x16'];
    const T = o.duracao, fotos = o.fotos, TF = T - 2.6; // TF: começo do cartão final
    const z = zonas(W, H);
    ctx.save();
    ctx.fillStyle = COR.azul; ctx.fillRect(0, 0, W, H);
    if (!fotos.length) { texto(ctx, 'Adicione uma foto', W / 2, H / 2, { fonte: '500 44px Jost', cor: COR.creme }); ctx.restore(); return; }

    const yTitulo = z.base - (o.estilo === 'oferta' ? 170 : 150);
    if (o.estilo === 'carrossel' && fotos.length > 1) {
      const n = fotos.length, dur = TF / n, tr = 0.7;
      const i = Math.min(n - 1, Math.floor(t / dur));
      const loc = t - i * dur;
      const z0 = 1.04 + 0.06 * (loc / dur);
      cobrir(ctx, fotos[i], 0, 0, W, H, z0);
      if (i + 1 < n && loc > dur - tr) {
        const p = easeInOut((loc - (dur - tr)) / tr);
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * W * 0.08, 0); cobrir(ctx, fotos[i + 1], 0, 0, W, H, 1.04); ctx.restore();
      }
      if (t >= TF) { ctx.save(); ctx.globalAlpha = ease((t - TF) / 0.6); cobrir(ctx, fotos[0], 0, 0, W, H, 1.04 + 0.04 * ((t - TF) / 2.6)); ctx.restore(); }
    } else {
      const zoom = o.estilo === 'revelacao' ? 1.18 - 0.14 * easeInOut(t / T) : 1.0 + 0.1 * (t / T);
      cobrir(ctx, fotos[0], 0, 0, W, H, zoom);
      if (fotos.length > 1 && o.estilo !== 'revelacao') {
        // segunda foto entra na metade, com fusão
        const p = easeInOut((t - T * 0.42) / 0.8);
        if (p > 0) { ctx.save(); ctx.globalAlpha = p; cobrir(ctx, fotos[1], 0, 0, W, H, 1.06 + 0.06 * (t / T)); ctx.restore(); }
      }
    }

    if (o.estilo === 'revelacao') {
      const luz = ease((t - 0.3) / 2.2);
      ctx.fillStyle = `rgba(4,8,14,${0.92 * (1 - luz)})`; ctx.fillRect(0, 0, W, H);
      reflexo(ctx, W, H, (t - 0.6) / 2.0, 0.35);
    } else {
      reflexo(ctx, W, H, (t - 0.8) / 1.8);
      reflexo(ctx, W, H, (t - T * 0.55) / 1.8, 0.16);
    }
    degrades(ctx, W, H, 0.22, 0.45);

    // brilhos
    for (const b of brilhos(o.semente || 7, 7)) {
      const ciclo = ((t * b.f + b.t) % 1.6) / 1.6;
      const a = Math.sin(clamp(ciclo / 0.5) * Math.PI) * (t > 0.5 ? 1 : 0) * (t < TF ? 1 : 0.4);
      estrela(ctx, b.x * W, b.y * H, b.r, a * 0.9);
    }

    // textos
    const tTitulo = o.estilo === 'revelacao' ? 2.0 : 0.5;
    const aTxt = 1 - ease((t - TF) / 0.4);
    ctx.save(); ctx.globalAlpha = aTxt;
    if (o.estilo === 'oferta') faixaOferta(ctx, W, H, o.oferta || 'Oferta especial', t, 0.3, z.topo);
    else if (o.oferta) faixaOferta(ctx, W, H, o.oferta, t, 1.2, z.topo);
    blocoTitulo(ctx, W, H, o, t, tTitulo, yTitulo);
    if (o.estilo === 'oferta' && o.preco) {
      const a = ease((t - 1.4) / 0.5), pop = 0.6 + 0.4 * ease((t - 1.4) / 0.35);
      if (a > 0) {
        const cx = W - 190, cy = z.topo + 260;
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.rotate(-0.12);
        ctx.fillStyle = COR.creme; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.strokeStyle = COR.ouroEsc; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.stroke();
        texto(ctx, 'POR', 0, -30, { fonte: '600 22px Jost', cor: COR.ouroEsc, espaco: 5, sombra: false });
        texto(ctx, o.preco.replace(/\s+/g, ' '), 0, 26, { fonte: '600 44px Jost', cor: COR.azul, sombra: false, max: 190 });
        ctx.restore();
      }
    }
    ctx.restore();

    if (t >= TF) cartaoFinal(ctx, W, H, o, t, TF);

    // entrada e saída em fade
    const fade = Math.max(1 - ease(t / 0.35), ease((t - (T - 0.25)) / 0.25));
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  // ---------- prévia e gravação ----------
  let animacao = 0, gravando = false;
  function preparar(canvas, o) {
    const [W, H] = FORMATOS[o.formato] || FORMATOS['9x16'];
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    return canvas.getContext('2d');
  }
  async function tocar(canvas, o) {
    if (gravando) return;
    cancelAnimationFrame(animacao);
    await carregarLogo();
    await document.fonts.ready;
    const ctx = preparar(canvas, o);
    const ini = performance.now();
    const loop = (agora) => {
      if (gravando) return;
      const t = (Math.max(0, agora - ini) / 1000) % (o.duracao + 0.6);
      desenhar(ctx, o, Math.min(t, o.duracao));
      animacao = requestAnimationFrame(loop);
    };
    animacao = requestAnimationFrame(loop);
  }
  function parar() { cancelAnimationFrame(animacao); }

  function tipoArquivo() {
    const opcoes = ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    return opcoes.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }

  // grava em tempo real (a duração do vídeo) e devolve o arquivo
  async function gravar(canvas, o, progresso) {
    parar();
    gravando = true;
    try { return await gravarAgora(canvas, o, progresso); } finally { gravando = false; }
  }
  async function gravarAgora(canvas, o, progresso) {
    await carregarLogo();
    await document.fonts.ready;
    const ctx = preparar(canvas, o);
    const mime = tipoArquivo();
    if (!mime) throw new Error('Este navegador não grava vídeo. Use o Chrome.');
    desenhar(ctx, o, 0);
    const fluxo = canvas.captureStream(30);
    const rec = new MediaRecorder(fluxo, { mimeType: mime, videoBitsPerSecond: 10_000_000 });
    const partes = [];
    rec.ondataavailable = (e) => e.data && e.data.size && partes.push(e.data);
    const fim = new Promise((ok) => { rec.onstop = ok; });
    rec.start(250);
    const ini = performance.now();
    await new Promise((ok) => {
      const loop = (agora) => {
        const t = Math.max(0, agora - ini) / 1000;
        desenhar(ctx, o, Math.min(t, o.duracao));
        if (progresso) progresso(Math.min(1, t / o.duracao));
        if (t < o.duracao + 0.1) requestAnimationFrame(loop); else ok();
      };
      requestAnimationFrame(loop);
    });
    rec.stop();
    await fim;
    fluxo.getTracks().forEach((k) => k.stop());
    const blob = new Blob(partes, { type: mime.split(';')[0] });
    return { blob, ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm' };
  }

  window.VIDEO = { ESTILOS, FORMATOS, desenhar, tocar, parar, gravar, tipoArquivo, carregarLogo };
})();
