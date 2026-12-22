// Estúdio Égide · telas
(function () {
  'use strict';
  const { TIPOS, METAIS, PELES, ROUPAS, CENAS, montar, tipoPeloNome } = window.ESTUDIO;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  const FORMATOS_FOTO = {
    '1x1': { nome: 'Quadrada 1:1', tamanho: '1024x1024', w: 14, h: 14 },
    '4x5': { nome: 'Feed 4:5', tamanho: '896x1120', w: 12, h: 15 },
    '9x16': { nome: 'Stories 9:16', tamanho: '768x1360', w: 9, h: 16 },
  };
  const CORES_PELE = { clara: '#f1d3bd', morena: '#c99a74', parda: '#a8764f', negra: '#5e3b27' };

  const estado = {
    ref: null,          // { blob, url, nome }
    tipo: 'colar', metal: 'foto', grupo: 'modelo', cena: 'estudio', pele: 'morena', roupa: 'preta', homem: false,
    formato: '4x5', qtd: 2,
    gerando: false,
    video: { fotos: [], estilo: 'brilho', formato: '9x16', duracao: 10 },
  };
  try { Object.assign(estado, JSON.parse(localStorage.getItem('egide-escolhas') || '{}'), { ref: null, gerando: false }); } catch { /* sem escolhas salvas */ }
  estado.video.fotos = [];
  const salvarEscolhas = () => {
    const { tipo, metal, grupo, cena, pele, roupa, homem, formato, qtd } = estado;
    localStorage.setItem('egide-escolhas', JSON.stringify({ tipo, metal, grupo, cena, pele, roupa, homem, formato, qtd, video: { ...estado.video, fotos: [] } }));
  };

  // ---------- avisos ----------
  let tAviso;
  function aviso(msg, ruim = false) {
    const a = $('#aviso');
    a.textContent = msg; a.classList.toggle('ruim', ruim); a.classList.add('ver');
    clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), ruim ? 5200 : 2800);
  }

  // ---------- servidor ----------
  const senha = () => localStorage.getItem('egide-senha') || '';
  async function api(rota, opcoes = {}) {
    const r = await fetch(rota, { ...opcoes, headers: { ...(opcoes.headers || {}), 'x-senha': senha() } });
    if (r.status === 401) { abrir('#jan-ajustes'); throw new Error('Senha errada ou não cadastrada. Coloque a senha em Ajustes.'); }
    return r;
  }

  // ---------- abas ----------
  function irPara(aba) {
    document.querySelectorAll('.aba').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === aba));
    document.querySelectorAll('.painel').forEach((p) => p.classList.toggle('ativo', p.id === 'aba-' + aba));
    if (aba === 'video') atualizarVideo(); else VIDEO.parar();
    if (aba === 'galeria') mostrarGaleria();
  }
  document.querySelectorAll('.aba').forEach((b) => b.addEventListener('click', () => irPara(b.dataset.aba)));

  // ---------- janelas ----------
  function abrir(s) { const d = $(s); if (!d.open) d.showModal(); }
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fechar]')) d.close(); });
  });

  // ---------- chips genéricos ----------
  function chips(alvo, itens, atual, aoEscolher, desenho) {
    const box = $(alvo);
    box.innerHTML = '';
    for (const [k, v] of Object.entries(itens)) {
      const b = el('button', 'chip' + (k === atual ? ' ativo' : ''), desenho ? desenho(k, v) : v.nome || v);
      b.type = 'button';
      b.addEventListener('click', () => { aoEscolher(k); box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('ativo', c === b)); });
      box.appendChild(b);
    }
  }
  function opcoes(sel, itens, atual) {
    const s = $(sel);
    s.innerHTML = Object.entries(itens).map(([k, v]) => `<option value="${k}"${k === atual ? ' selected' : ''}>${v.nome}</option>`).join('');
  }

  // ---------- passo 1: joia ----------
  opcoes('#tipo', TIPOS, estado.tipo);
  opcoes('#metal', METAIS, estado.metal);
  $('#tipo').addEventListener('change', (e) => { estado.tipo = e.target.value; atualizarModelo(); salvarEscolhas(); });
  $('#metal').addEventListener('change', (e) => { estado.metal = e.target.value; salvarEscolhas(); });

  function carregarImagem(src) {
    return new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('Não consegui abrir essa imagem.')); i.src = src; });
  }

  // recorta o fundo vazio em volta da joia e reduz para até 512 px (limite do modelo grátis)
  async function prepararReferencia(blob) {
    const url = URL.createObjectURL(blob);
    const img = await carregarImagem(url);
    URL.revokeObjectURL(url);
    const W = img.naturalWidth, H = img.naturalHeight;
    const esc = Math.min(1, 1600 / Math.max(W, H));
    const c = document.createElement('canvas');
    c.width = Math.round(W * esc); c.height = Math.round(H * esc);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y += 2) {
      for (let xx = 0; xx < c.width; xx += 2) {
        const i = (y * c.width + xx) * 4;
        const mn = Math.min(d[i], d[i + 1], d[i + 2]), mx = Math.max(d[i], d[i + 1], d[i + 2]);
        if (mn < 232 || mx - mn > 18) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    }
    if (x1 < 0 || (x1 - x0) * (y1 - y0) > 0.92 * c.width * c.height) { x0 = 0; y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
    const m = Math.round(0.07 * Math.max(x1 - x0, y1 - y0));
    x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(c.width - 1, x1 + m); y1 = Math.min(c.height - 1, y1 + m);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const r = Math.min(1, 512 / Math.max(cw, ch));
    const o = document.createElement('canvas');
    o.width = Math.max(16, Math.round(cw * r)); o.height = Math.max(16, Math.round(ch * r));
    const ox = o.getContext('2d');
    ox.fillStyle = '#fff'; ox.fillRect(0, 0, o.width, o.height);
    ox.imageSmoothingQuality = 'high';
    ox.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height);
    const pronto = await new Promise((ok) => o.toBlob(ok, 'image/jpeg', 0.93));
    const detalhe = await recorteDetalhe(c, d, x0, y0, x1, y1);
    return { blob: pronto, url: URL.createObjectURL(pronto), largura: o.width, altura: o.height, detalhe };
  }

  // em colares a corrente ocupa quase toda a foto e o pingente fica pequeno:
  // acha as linhas "cheias" (pingente, pedras) e manda um close delas como 2ª referência
  async function recorteDetalhe(c, d, x0, y0, x1, y1) {
    const W = c.width, bw = x1 - x0 + 1;
    let r0 = -1, r1 = -1, cx0 = W, cx1 = -1;
    for (let y = y0; y <= y1; y += 2) {
      let n = 0, a = W, b = -1;
      for (let x = x0; x <= x1; x += 2) {
        const i = (y * W + x) * 4;
        const mn = Math.min(d[i], d[i + 1], d[i + 2]), mx = Math.max(d[i], d[i + 1], d[i + 2]);
        if (mn < 232 || mx - mn > 18) { n++; if (x < a) a = x; if (x > b) b = x; }
      }
      if (n * 2 > 0.12 * bw) { if (r0 < 0) r0 = y; r1 = y; if (a < cx0) cx0 = a; if (b > cx1) cx1 = b; }
    }
    if (r0 < 0) return null;
    const lado = Math.round(Math.max(cx1 - cx0, r1 - r0) * 1.2);
    const area = lado * lado, total = (x1 - x0) * (y1 - y0);
    if (lado < 60 || area > 0.45 * total) return null; // a peça já está grande na foto
    const cx = (cx0 + cx1) / 2, cy = (r0 + r1) / 2;
    const o = document.createElement('canvas');
    o.width = o.height = Math.min(512, lado);
    const ox = o.getContext('2d');
    ox.fillStyle = '#fff'; ox.fillRect(0, 0, o.width, o.height);
    ox.imageSmoothingQuality = 'high';
    ox.drawImage(c, cx - lado / 2, cy - lado / 2, lado, lado, 0, 0, o.width, o.height);
    return new Promise((ok) => o.toBlob(ok, 'image/jpeg', 0.93));
  }

  async function usarFoto(blob, nome, extra = {}) {
    try {
      const ref = await prepararReferencia(blob);
      if (estado.ref) URL.revokeObjectURL(estado.ref.url);
      estado.ref = { ...ref, nome };
      const box = $('#ref');
      box.innerHTML = '';
      box.appendChild(el('img', null)).src = ref.url;
      if (nome) box.appendChild(el('span', 'nome-ref', nome));
      if (ref.detalhe) {
        const d = el('img', 'detalhe-ref');
        d.src = URL.createObjectURL(ref.detalhe); d.title = 'Close do pingente (vai junto para a IA copiar os detalhes)';
        box.appendChild(d);
      }
      if (extra.tipo) { estado.tipo = extra.tipo; $('#tipo').value = extra.tipo; atualizarModelo(); }
      if (extra.metal) { estado.metal = extra.metal; $('#metal').value = extra.metal; }
      if (extra.nome) $('#v-nome').value = extra.nome;
      if (extra.preco) $('#v-preco').value = extra.preco;
      if (extra.metal === 'prata') $('#v-detalhe').value = 'Prata 925';
      else if (extra.metal === 'ouro') $('#v-detalhe').value = 'Banho de ouro 24k';
      salvarEscolhas();
    } catch (e) { aviso(e.message, true); }
  }

  $('#arquivo').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (f) usarFoto(f, f.name.replace(/\.[^.]+$/, ''), { tipo: tipoPeloNome(f.name) !== 'colar' ? tipoPeloNome(f.name) : undefined });
    e.target.value = '';
  });

  // produtos do site
  let produtos = null;
  $('#bt-site').addEventListener('click', async () => {
    abrir('#jan-site');
    if (produtos) return listarProdutos();
    try {
      const r = await api('/api/produtos');
      if (!r.ok) throw new Error((await r.json()).mensagem);
      produtos = await r.json();
      listarProdutos();
    } catch (e) { $('#grade-site').innerHTML = `<p class="dica">${e.message}</p>`; }
  });
  $('#busca-site').addEventListener('input', () => listarProdutos());
  function listarProdutos() {
    const q = $('#busca-site').value.trim().toLowerCase();
    const g = $('#grade-site');
    g.innerHTML = '';
    for (const p of produtos.filter((p) => !q || p.nome.toLowerCase().includes(q))) {
      if (!p.fotos.length) continue;
      const b = el('button', 'produto', `<img loading="lazy" alt=""><div>${p.nome}<b>${p.preco}</b></div>`);
      b.querySelector('img').src = p.fotos[0].split('?')[0] + '?width=300';
      b.addEventListener('click', async () => {
        $('#jan-site').close();
        aviso('Baixando a foto da joia…');
        try {
          const r = await api('/api/imagem?url=' + encodeURIComponent(p.fotos[0]));
          if (!r.ok) throw new Error('Não consegui baixar a foto.');
          await usarFoto(await r.blob(), p.nome, { tipo: p.tipo, metal: p.prata ? 'prata' : 'ouro', nome: p.nome, preco: p.preco });
        } catch (e) { aviso(e.message, true); }
      });
      g.appendChild(b);
    }
    if (!g.children.length) g.innerHTML = '<p class="dica">Nenhuma joia encontrada.</p>';
  }

  // ---------- passo 2: cena ----------
  function atualizarGrupos() {
    const box = $('#grupos');
    box.innerHTML = '';
    for (const [k, g] of Object.entries(CENAS)) {
      const b = el('button', 'grupo' + (k === estado.grupo ? ' ativo' : ''), g.nome);
      b.type = 'button';
      b.addEventListener('click', () => {
        estado.grupo = k;
        if (!CENAS[k].lista[estado.cena]) estado.cena = Object.keys(CENAS[k].lista)[0];
        atualizarGrupos(); salvarEscolhas();
      });
      box.appendChild(b);
    }
    if (!CENAS[estado.grupo].lista[estado.cena]) estado.cena = Object.keys(CENAS[estado.grupo].lista)[0];
    $('#dica-grupo').textContent = CENAS[estado.grupo].dica;
    const cenas = $('#cenas');
    cenas.innerHTML = '';
    for (const [k, c] of Object.entries(CENAS[estado.grupo].lista)) {
      const b = el('button', 'cena' + (k === estado.cena ? ' ativo' : ''), `<i style="background:${c.cor}"></i>${c.nome}`);
      b.type = 'button';
      b.addEventListener('click', () => { estado.cena = k; cenas.querySelectorAll('.cena').forEach((x) => x.classList.toggle('ativo', x === b)); salvarEscolhas(); });
      cenas.appendChild(b);
    }
    $('#opcoes-modelo').hidden = estado.grupo !== 'modelo';
    atualizarModelo();
  }
  function atualizarModelo() {
    const comRoupa = estado.tipo === 'colar' || estado.tipo === 'conjunto';
    $('#rot-roupa').hidden = !comRoupa; $('#roupas').hidden = !comRoupa;
  }
  chips('#peles', PELES, estado.pele, (k) => { estado.pele = k; salvarEscolhas(); }, (k, v) => `<i class="pele" style="background:${CORES_PELE[k]}"></i>${v.nome}`);
  chips('#roupas', ROUPAS, estado.roupa, (k) => { estado.roupa = k; salvarEscolhas(); });
  $('#homem').checked = !!estado.homem;
  $('#homem').addEventListener('change', (e) => { estado.homem = e.target.checked; salvarEscolhas(); });

  // ---------- passo 3: formato ----------
  chips('#formatos', FORMATOS_FOTO, estado.formato, (k) => { estado.formato = k; salvarEscolhas(); },
    (k, v) => `<i class="forma" style="width:${v.w}px;height:${v.h}px"></i>${v.nome}`);
  chips('#quantidades', { 1: '1', 2: '2', 3: '3', 4: '4' }, String(estado.qtd), (k) => { estado.qtd = Number(k); salvarEscolhas(); });

  const promptAtual = () => montar({ ...estado, extra: $('#extra').value, detalhe: !!(estado.ref && estado.ref.detalhe) });
  $('#bt-ver-prompt').addEventListener('click', () => {
    const p = $('#prompt-txt');
    p.textContent = promptAtual();
    p.hidden = !p.hidden;
  });

  // ---------- gerar ----------
  const b64ParaUrl = (b64) => {
    const mime = b64.startsWith('iVBOR') ? 'image/png' : b64.startsWith('UklGR') ? 'image/webp' : 'image/jpeg';
    return `data:${mime};base64,${b64}`;
  };
  const nomeArquivo = (f) => `egide-${f.tipo}-${f.cena}-${f.seed}.${f.url.startsWith('data:image/png') ? 'png' : 'jpg'}`;

  function cartaoFoto(f, { naGaleria = false } = {}) {
    const c = el('div', 'foto');
    const caixa = el('div', 'img');
    const img = el('img');
    img.src = f.url; img.alt = f.titulo || '';
    caixa.appendChild(img);
    caixa.addEventListener('click', () => { $('#foto-grande').src = f.url; abrir('#jan-foto'); });
    c.appendChild(caixa);
    const acoes = el('div', 'acoes');
    const baixar = el('a', 'botao suave', 'Baixar');
    baixar.href = f.url; baixar.download = nomeArquivo(f);
    acoes.appendChild(baixar);
    const usar = el('button', 'botao suave', 'Usar no vídeo');
    usar.addEventListener('click', () => adicionarAoVideo(f.url));
    acoes.appendChild(usar);
    if (!naGaleria && f.pedido) {
      const outra = el('button', 'botao suave', 'Outra igual');
      outra.title = 'Mesma cena, outra versão';
      outra.addEventListener('click', () => gerar(1, f.pedido));
      acoes.appendChild(outra);
    }
    if (naGaleria) {
      const apagar = el('button', 'botao suave', 'Apagar');
      apagar.addEventListener('click', async () => { await galeria.apagar(f.id); c.remove(); contarGaleria(); });
      acoes.appendChild(apagar);
    }
    c.appendChild(acoes);
    c.appendChild(el('div', 'info', f.titulo || ''));
    return c;
  }

  async function gerarUma(pedido, vaga) {
    const fd = new FormData();
    fd.append('prompt', pedido.prompt);
    fd.append('tamanho', pedido.tamanho);
    fd.append('seed', String(Math.floor(Math.random() * 2 ** 31)));
    fd.append('ref0', pedido.ref, 'joia.jpg');
    if (pedido.ref1) fd.append('ref1', pedido.ref1, 'detalhe.jpg');
    const ini = Date.now();
    const relogio = setInterval(() => { const f = vaga.querySelector('.fase'); if (f) f.textContent = `${Math.round((Date.now() - ini) / 1000)} s`; }, 1000);
    try {
      const r = await api('/api/gerar', { method: 'POST', body: fd });
      const dados = await r.json().catch(() => ({ mensagem: 'Resposta inválida do servidor.' }));
      if (!r.ok) throw Object.assign(new Error(dados.mensagem || 'Falhou.'), { codigo: dados.erro });
      const foto = { url: b64ParaUrl(dados.imagem), seed: dados.seed, tipo: pedido.tipo, cena: pedido.cena, titulo: pedido.titulo, pedido, criado: Date.now() };
      foto.id = await galeria.salvar({ ...foto, pedido: { ...pedido, ref: null, ref1: null } });
      vaga.replaceWith(cartaoFoto(foto));
      contarGaleria();
      return true;
    } catch (e) {
      vaga.innerHTML = '';
      vaga.appendChild(el('div', 'falhou', e.message)).style.aspectRatio = pedido.proporcao;
      if (e.codigo === 'cota') aviso(e.message, true);
      return e.codigo === 'ia'; // só insiste se foi uma falha passageira
    } finally { clearInterval(relogio); }
  }

  async function gerar(qtd, pedidoBase) {
    if (estado.gerando) return;
    if (!pedidoBase && !estado.ref) { aviso('Primeiro envie a foto da joia ou escolha uma do site.', true); return; }
    const fmt = FORMATOS_FOTO[estado.formato];
    const g = CENAS[estado.grupo];
    const pedido = pedidoBase || {
      prompt: promptAtual(), tamanho: fmt.tamanho, proporcao: `${fmt.w} / ${fmt.h}`, ref: estado.ref.blob, ref1: estado.ref.detalhe,
      tipo: estado.tipo, cena: estado.cena, titulo: `${TIPOS[estado.tipo].nome} · ${g.nome} · ${g.lista[estado.cena].nome}`,
    };
    if (!pedido.ref) { aviso('A foto original dessa imagem não está mais aqui. Envie a joia de novo.', true); return; }
    estado.gerando = true;
    const bt = $('#bt-gerar');
    bt.disabled = true;
    const res = $('#resultados');
    res.querySelector('.vazio-res')?.remove();
    const vagas = Array.from({ length: qtd }, (_, i) => {
      const v = el('div', 'foto');
      const ph = el('div', 'carregando', `<div><b>Gerando ${i + 1} de ${qtd}…</b><div class="fase">na fila</div></div>`);
      ph.style.aspectRatio = pedido.proporcao;
      v.appendChild(ph);
      res.prepend(v);
      return v;
    }).reverse();
    for (const v of vagas) {
      const segue = await gerarUma(pedido, v);
      if (!segue) { vagas.slice(vagas.indexOf(v) + 1).forEach((x) => x.remove()); break; }
    }
    estado.gerando = false;
    bt.disabled = false;
  }
  $('#bt-gerar').addEventListener('click', () => gerar(estado.qtd));

  // ---------- galeria (fica salva no aparelho) ----------
  const galeria = (() => {
    let db;
    const abrirDb = () => db || (db = new Promise((ok, erro) => {
      const r = indexedDB.open('egide-estudio', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id', autoIncrement: true });
      r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
    }));
    const loja = async (modo) => (await abrirDb()).transaction('fotos', modo).objectStore('fotos');
    const pedir = (req) => new Promise((ok, erro) => { req.onsuccess = () => ok(req.result); req.onerror = () => erro(req.error); });
    return {
      async salvar(f) { try { return await pedir((await loja('readwrite')).add(f)); } catch { return null; } },
      async todas() { try { return (await pedir((await loja('readonly')).getAll())).reverse(); } catch { return []; } },
      async apagar(id) { try { await pedir((await loja('readwrite')).delete(id)); } catch { /* ignora */ } },
      async contar() { try { return await pedir((await loja('readonly')).count()); } catch { return 0; } },
    };
  })();
  async function contarGaleria() { const n = await galeria.contar(); $('#cont-galeria').textContent = n ? n : ''; }
  async function mostrarGaleria() {
    const g = $('#galeria');
    const fotos = await galeria.todas();
    g.innerHTML = '';
    if (!fotos.length) { g.innerHTML = '<div class="vazio-res"><p>Nada por aqui ainda.</p></div>'; return; }
    fotos.forEach((f) => g.appendChild(cartaoFoto(f, { naGaleria: true })));
  }
  contarGaleria();

  // ---------- vídeo ----------
  const tela = $('#tela-video');
  const imagensVideo = []; // HTMLImageElement na ordem
  async function adicionarAoVideo(url) {
    if (imagensVideo.length >= 4) { aviso('O vídeo aceita até 4 fotos.', true); return; }
    try {
      imagensVideo.push(await carregarImagem(url));
      if (imagensVideo.length > 1 && estado.video.estilo === 'brilho') estado.video.estilo = 'carrossel';
      aviso(`Foto adicionada ao vídeo (${imagensVideo.length}/4).`);
      montarFotosVideo();
      if ($('#aba-video').classList.contains('ativo')) atualizarVideo();
    } catch (e) { aviso(e.message, true); }
  }
  function montarFotosVideo() {
    const box = $('#fotos-video');
    box.innerHTML = '';
    if (!imagensVideo.length) { box.innerHTML = '<div class="vazio">Nenhuma foto ainda.</div>'; return; }
    imagensVideo.forEach((img, i) => {
      const m = el('div', 'mini');
      m.appendChild(el('img')).src = img.src;
      const x = el('button', null, '×');
      x.title = 'Tirar do vídeo';
      x.addEventListener('click', () => { imagensVideo.splice(i, 1); montarFotosVideo(); atualizarVideo(); });
      m.appendChild(x);
      box.appendChild(m);
    });
    montarEstilos();
  }
  $('#arquivo-video').addEventListener('change', async (e) => {
    for (const f of [...e.target.files].slice(0, 4 - imagensVideo.length)) await adicionarAoVideo(URL.createObjectURL(f));
    e.target.value = '';
  });
  function montarEstilos() {
    const box = $('#modelos-video');
    box.innerHTML = '';
    for (const [k, v] of Object.entries(VIDEO.ESTILOS)) {
      const b = el('button', 'modelo-video' + (k === estado.video.estilo ? ' ativo' : ''), `<b>${v.nome}</b><span>${v.desc}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => { estado.video.estilo = k; montarEstilos(); atualizarVideo(); salvarEscolhas(); });
      box.appendChild(b);
    }
  }
  chips('#formatos-video', { '9x16': { nome: 'Reels 9:16' }, '4x5': { nome: 'Feed 4:5' }, '1x1': { nome: 'Quadrado 1:1' } }, estado.video.formato,
    (k) => { estado.video.formato = k; atualizarVideo(); salvarEscolhas(); });
  chips('#duracoes', { 8: '8 s', 10: '10 s', 15: '15 s' }, String(estado.video.duracao), (k) => { estado.video.duracao = Number(k); atualizarVideo(); salvarEscolhas(); });
  ['#v-chamada', '#v-nome', '#v-preco', '#v-detalhe', '#v-oferta', '#v-final'].forEach((s) => $(s).addEventListener('input', () => atualizarVideo()));

  const opcoesVideo = () => ({
    ...estado.video,
    fotos: imagensVideo,
    chamada: $('#v-chamada').value.trim(), nome: $('#v-nome').value.trim(), preco: $('#v-preco').value.trim(),
    detalhe: $('#v-detalhe').value.trim(), oferta: $('#v-oferta').value.trim(), final: $('#v-final').value.trim(),
    semente: 11,
  });
  let tPrevia;
  function atualizarVideo() {
    clearTimeout(tPrevia);
    tPrevia = setTimeout(() => {
      const o = opcoesVideo();
      const min = VIDEO.ESTILOS[o.estilo].min;
      $('#status-video').textContent = o.fotos.length && o.fotos.length < min ? `Esse estilo pede ${min} fotos ou mais.` : '';
      VIDEO.tocar(tela, o);
    }, 120);
  }
  $('#bt-video').addEventListener('click', async () => {
    const o = opcoesVideo();
    if (!o.fotos.length) { aviso('Adicione pelo menos uma foto ao vídeo.', true); return; }
    const bt = $('#bt-video');
    bt.disabled = true;
    $('#acoes-video').innerHTML = '';
    try {
      const { blob, ext } = await VIDEO.gravar(tela, o, (p) => { $('#status-video').textContent = `Gravando… ${Math.round(p * 100)}%`; });
      const url = URL.createObjectURL(blob);
      const a = el('a', 'botao principal', `Baixar vídeo (${ext.toUpperCase()}, ${(blob.size / 1e6).toFixed(1)} MB)`);
      a.href = url; a.download = `egide-video-${o.estilo}-${o.formato}.${ext}`;
      $('#acoes-video').appendChild(a);
      $('#status-video').textContent = ext === 'mp4' ? 'Pronto!' : 'Pronto (WEBM). Para MP4, use o Chrome atualizado.';
    } catch (e) { aviso(e.message, true); $('#status-video').textContent = ''; }
    bt.disabled = false;
    atualizarVideo();
  });

  // ---------- ajustes ----------
  $('#senha').value = senha();
  $('#bt-ajustes').addEventListener('click', () => abrir('#jan-ajustes'));
  $('#bt-salvar-senha').addEventListener('click', async () => {
    localStorage.setItem('egide-senha', $('#senha').value);
    const s = $('#status-servidor');
    s.textContent = 'Testando…';
    try {
      const r = await fetch('/api/status', { headers: { 'x-senha': senha() } });
      const d = await r.json();
      s.textContent = r.ok ? (d.ia ? 'Tudo certo: servidor e IA funcionando.' : 'Senha certa, mas a IA não está ligada no servidor.') : d.mensagem;
      if (r.ok) setTimeout(() => $('#jan-ajustes').close(), 900);
    } catch { s.textContent = 'Não consegui falar com o servidor.'; }
  });

  // primeira visita: confere a senha
  fetch('/api/status', { headers: { 'x-senha': senha() } }).then((r) => { if (r.status === 401) abrir('#jan-ajustes'); }).catch(() => {});

  atualizarGrupos();
  montarFotosVideo();
  montarEstilos();
  VIDEO.carregarLogo();
})();
