// Estúdio Égide · servidor (Cloudflare Worker)
// As telas ficam em public/. Este arquivo só responde às rotas /api/*:
//   GET  /api/status            confere a senha e diz se a IA está ligada
//   GET  /api/produtos          joias do site (egidejoias.com.br/products.json)
//   GET  /api/imagem?url=…      repassa uma foto do site (para o navegador poder editar)
//   POST /api/gerar             gera uma imagem com FLUX.2 [klein] 4B a partir da foto da joia
//
// Gratuito: a Cloudflare dá 10.000 "neurons" por dia no Workers AI (zera às 21h de Brasília).
// Uma imagem de ~1 megapixel com 1 foto de referência gasta perto de 110 neurons.

const MODELO = '@cf/black-forest-labs/flux-2-klein-4b';
const LOJA = 'https://egidejoias.com.br';
const TAMANHOS = new Set(['1024x1024', '896x1120', '768x1360', '864x1152', '1120x896']);

const json = (dados, status = 200) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const erro = (status, codigo, mensagem) => json({ erro: codigo, mensagem }, status);

// Compara a senha sem vazar o tamanho pelo tempo de resposta
function senhaConfere(recebida, certa) {
  if (!certa) return false;
  const a = new TextEncoder().encode(recebida || ''), b = new TextEncoder().encode(certa);
  let dif = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) dif |= (a[i] || 0) ^ b[i];
  return dif === 0;
}

// Fotos do Shopify: usa o endereço da própria loja (mesmo arquivo, sem depender do cdn.shopify.com)
function fotoDaLoja(src) {
  const u = new URL(src.startsWith('//') ? 'https:' + src : src);
  if (!u.pathname.includes('/files/')) return u.toString();
  return `${LOJA}/cdn/shop/files/${u.pathname.split('/').pop()}`;
}

function tipoDaJoia(p) {
  const t = `${p.product_type || ''} ${p.title || ''}`.toLowerCase();
  if (t.includes('brinco')) return 'brinco';
  if (t.includes('anel')) return 'anel';
  if (t.includes('pulseira') || t.includes('tornozeleira')) return 'pulseira';
  if (t.includes('kit') || t.includes('conjunto')) return 'conjunto';
  return 'colar';
}

async function produtos() {
  const r = await fetch(`${LOJA}/products.json?limit=250`, { cf: { cacheTtl: 600, cacheEverything: true } });
  if (!r.ok) return erro(502, 'loja', 'Não consegui ler os produtos do site agora.');
  const { products = [] } = await r.json();
  return json(products.map((p) => ({
    id: p.id,
    nome: p.title,
    link: `${LOJA}/products/${p.handle}`,
    preco: p.variants?.[0]?.price ? 'R$ ' + Number(p.variants[0].price).toFixed(2).replace('.', ',') : '',
    tipo: tipoDaJoia(p),
    prata: /prata|925|ródio|rodio/i.test(`${p.title} ${(p.tags || []).join(' ')}`),
    fotos: (p.images || []).slice(0, 6).map((i) => fotoDaLoja(i.src)),
  })));
}

async function imagem(url) {
  let u;
  try { u = new URL(url); } catch { return erro(400, 'url', 'Endereço inválido.'); }
  if (!['egidejoias.com.br', 'www.egidejoias.com.br', 'cdn.shopify.com'].includes(u.hostname)) return erro(403, 'url', 'Só fotos do site da Égide.');
  const r = await fetch(u.toString(), { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok) return erro(502, 'foto', 'Não consegui baixar essa foto.');
  return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
}

// Lê a resposta do modelo, que pode vir como { image: base64 } ou como bytes
async function paraBase64(saida) {
  if (saida && typeof saida.image === 'string') return saida.image;
  let bytes;
  if (saida instanceof ReadableStream) bytes = new Uint8Array(await new Response(saida).arrayBuffer());
  else if (saida instanceof ArrayBuffer) bytes = new Uint8Array(saida);
  else if (saida instanceof Uint8Array) bytes = saida;
  else throw new Error('resposta inesperada do modelo');
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function rodar(env, campos, referencias, comSeed) {
  const form = new FormData();
  form.append('prompt', campos.prompt);
  form.append('width', campos.largura);
  form.append('height', campos.altura);
  if (comSeed) form.append('seed', campos.seed);
  referencias.forEach((ref, i) => form.append(`input_image_${i}`, ref, `referencia-${i}.jpg`));
  const corpo = new Response(form); // gera o Content-Type com o boundary
  return env.AI.run(MODELO, { multipart: { body: corpo.body, contentType: corpo.headers.get('content-type') } });
}

async function gerar(request, env) {
  if (!env.AI) return erro(500, 'sem-ia', 'O Workers AI não está ligado neste servidor (falta o "ai" no wrangler.jsonc).');
  let dados;
  try { dados = await request.formData(); } catch { return erro(400, 'pedido', 'Pedido inválido.'); }
  const prompt = String(dados.get('prompt') || '').trim();
  const tamanho = String(dados.get('tamanho') || '1024x1024');
  if (prompt.length < 10 || prompt.length > 4000) return erro(400, 'prompt', 'Descrição da cena vazia ou longa demais.');
  if (!TAMANHOS.has(tamanho)) return erro(400, 'tamanho', 'Formato de imagem não suportado.');
  const referencias = [dados.get('ref0'), dados.get('ref1')].filter((f) => f && typeof f !== 'string' && f.size > 0);
  if (!referencias.length) return erro(400, 'foto', 'Envie a foto da joia.');
  if (referencias.some((f) => f.size > 2_000_000)) return erro(400, 'foto', 'Foto grande demais.');
  const [largura, altura] = tamanho.split('x');
  const seed = String(Number.parseInt(dados.get('seed'), 10) || Math.floor(Math.random() * 2 ** 31));
  const campos = { prompt, largura, altura, seed };

  try {
    let saida;
    try { saida = await rodar(env, campos, referencias, true); }
    catch (e) {
      // se o modelo não aceitar "seed", tenta de novo sem ele
      if (!/seed|additional|propert/i.test(String(e && e.message))) throw e;
      saida = await rodar(env, campos, referencias, false);
    }
    return json({ imagem: await paraBase64(saida), seed: Number(seed), tamanho });
  } catch (e) {
    const msg = String((e && e.message) || e);
    console.error('gerar:', msg);
    if (/3036|4006|neuron|quota|limit|capacity exceeded|daily/i.test(msg))
      return erro(429, 'cota', 'A cota grátis de hoje acabou. Ela volta às 21h (horário de Brasília).');
    if (/3030|nsfw|safety|moderat|flagged/i.test(msg))
      return erro(422, 'filtro', 'O filtro de segurança da IA bloqueou essa imagem. Tente outra cena ou outro pedido.');
    return erro(502, 'ia', 'A IA não respondeu agora. Tente de novo em instantes.');
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Não encontrado', { status: 404 });
    // sem senha, qualquer pessoa com o link gastaria a sua cota grátis
    if (!env.SENHA) return erro(401, 'senha', 'Cadastre a SENHA do estúdio na Cloudflare (Settings → Variables and Secrets).');
    if (!senhaConfere(request.headers.get('x-senha'), env.SENHA)) return erro(401, 'senha', 'Senha errada.');

    if (url.pathname === '/api/status' && request.method === 'GET')
      return json({ ok: true, ia: Boolean(env.AI), modelo: MODELO, senha: Boolean(env.SENHA) });
    if (url.pathname === '/api/produtos' && request.method === 'GET') return produtos();
    if (url.pathname === '/api/imagem' && request.method === 'GET') return imagem(url.searchParams.get('url') || '');
    if (url.pathname === '/api/gerar' && request.method === 'POST') return gerar(request, env);
    return erro(404, 'rota', 'Rota não encontrada.');
  },
};
